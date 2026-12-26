'use strict';
const byId = id => document.getElementById(id);
const panel = byId('panel');
const reader = {chapter:1, map:false, path:null, step:0, place:1, clerk:false};
const current = () => readAt(reader.chapter,reader.path,reader.step);
const icon = name => '<svg class="icon" aria-hidden="true"><use href="#'+name+'"/></svg>';
const label = s => '<div class="label">'+s+'</div>';
const choice = (action,name,s,alt=false) => '<button class="choice'+(alt?' ghost':'')+'" data-go="'+action+'">'+(name?icon(name):'')+'<span>'+s+'</span>'+icon('arrow')+'</button>';
const link = (name,action) => '<button class="under" data-go="'+action+'">'+name+'</button>';
const toggle = (action,name,on) => '<button aria-pressed="'+on+'" data-go="'+action+'">'+name+'</button>';
function opening(){
  const text = reader.chapter ?
    label('Niccolò Rising &nbsp; / &nbsp; Chapter one')+
    '<h1>Follow the <em>bath.</em></h1><p class="prelude">The Duke of Burgundy’s bath has crossed the sea from England. Now it’s at the lock in Damme, with Claes, Felix and Julius inside. Your boat is next in line.</p>':
    label('The Zwin &nbsp; / &nbsp; An imagined working day')+
    '<h1>Waiting at <em>Damme.</em></h1><p class="prelude">Cloth has come ashore at Sluys. It travels inland by smaller boat, through the lock at Damme and on to Bruges. Your boat is next in line.</p>';
  return text+'<div class="label rule">Your turn &nbsp; · &nbsp; An invented incident</div>'+
    '<p class="prompt">Rain has soaked a bale of cloth. Unless the clerk in Bruges keeps the crew past the bell, it will sit wet all night. How will you get word to him?</p>'+
    choice('rider','mail','Pay a rider to go ahead')+choice('boat','boat','Trust the note to the boatman',true);
}
function placeView(place){
  const p = current().places[place];
  return label('The waterway &nbsp; / &nbsp; '+(place+1)+' of 3')+'<h1>'+p.name+'</h1>'+
    '<p>'+p.history+'</p>'+(p.novel?'<div class="label rule">Niccolò Rising &nbsp; · &nbsp; Chapter one</div><p>'+p.novel+'</p>':'')+
    '<p class="small">Select a port below the chart to explore it. The stops are known. The lines are a sketch of their connections.</p>'+
    choice('visit',null,'Step into the scene at Damme')+link('Why change boats?','port');
}
function journey(){
  const s = current().scene;
  const stage = dispatch.paths[reader.path].map((v,i)=>toggle('time'+i,'<span>0'+(i+1)+'</span> '+v[0],reader.step===i)).join('');
  return label('An invented incident &nbsp; / &nbsp; '+(reader.clerk?'Bruges':reader.path==='rider'?'By rider':'By boat'))+
    '<div class="timeline" role="group" aria-label="Time in the scene">'+stage+'</div>'+
    '<div class="tabs" role="group" aria-label="Viewpoint">'+toggle('above','God’s-eye view',!reader.clerk)+toggle('inside','The clerk’s desk',reader.clerk)+'</div>'+
    (reader.clerk?'<h1>Bruges</h1><blockquote>“'+s.clerk+'”</blockquote><p class="small">'+(s.knows?'Entered in the daybook. A note from Damme.':'No entry from Damme in the daybook.')+'</p>':
      '<h1>'+s.title+'</h1><p>'+s.view+'</p>')+
    (reader.step<2?choice('next',null,reader.step===0?'Advance to closing time':'See the boat arrive'):choice('compare',null,'Try the other decision'))+
    link(reader.clerk?'Return to the atlas':'Read the clerk’s note',reader.clerk?'above':'inside')+link('Start again','visit');
}
const moveMark = (id,coords) => {
  const el=byId(id);
  el.setAttribute('visibility',coords?'visible':'hidden');
  if(coords) el.setAttribute('transform','translate('+coords.join(' ')+')');
};
function paintMap(){
  const {step,path,place,chapter} = reader;
  const ride = path==='rider';
  const desk=path && reader.clerk;
  const at = [[515,148],[330,277],[124,401]];
  if(path)lockView.reset();
  else lockView.focus(...at[place]);
  moveMark('here',desk&&step<2?at[2]:!path?at[place]:null);
  moveMark('freight',path&&(!desk||step===2)?[[330,277],[233,336],[124,401]][step]:null);
  moveMark('message',path&&(!desk||current().scene.knows)?(ride?[[294,313],[116,443],[116,443]]:[[351,310],[254,369],[145,434]])[step]:null);
  byId('road').setAttribute('visibility',ride&&!desk?'visible':'hidden');
  byId('firstLeg').setAttribute('opacity',path?'0.35':'1');
  byId('canalLine').setAttribute('stroke-dasharray',path||!chapter?'none':'7 8');
  byId('places').hidden=!!desk;
  byId('places').innerHTML = current().places.map((v,i)=>toggle('place'+i,v.name,place===i&&!path)).join('');
  byId('mapKey').textContent=desk?'Only arrivals witnessed in Bruges appear on this chart.':path?'Blue boat · Red letter · Imagined routes, not to scale':
    (chapter?'Solid line to the lock · Dashed onward to the intended destination':'Sluys to Bruges via Damme · Schematic route');
}
function render(focus=false){
  const {map,path,place,chapter}=reader;
  byId('visit').setAttribute('aria-pressed',!map);
  byId('chart').setAttribute('aria-pressed',map);
  byId('art').hidden=map;
  byId('mapBox').hidden=!map;
  byId('question').textContent=chapter?'The lock-keeper’s beer ↗':'Letters and cargo ↗';
  if(map)paintMap();
  panel.innerHTML=map?(path?journey():placeView(place)):opening();
  if(saved&&!path&&map)panel.insertAdjacentHTML('beforeend',link('Resume my dispatch','resume'));
  if(focus){
    const head=panel.querySelector('h1');
    head.tabIndex=-1;
    head.focus({preventScroll:true});
    if(matchMedia('(max-width:860px)').matches) byId('spread').scrollIntoView({block:'start'});
  }
}
let saved=null;
function act(a){
  if(['port','cloth','news','ale'].includes(a))return detail(a);
  if(a==='chart'){ reader.map=true;reader.clerk=false; }
  if(a==='visit'){ Object.assign(reader,{map:false,path:null,step:0,place:1,clerk:false});saved=null; }
  if(a==='boat'||a==='rider'||a==='compare'){
    const path=a==='compare'?(reader.path==='boat'?'rider':'boat'):a;
    Object.assign(reader,{map:true,path,step:a==='compare'?1:0,clerk:false});saved=null;
  }
  if(a.startsWith('time')) reader.step=Number(a.at(-1));
  if(a==='next') reader.step=Math.min(reader.step+1,2);
  if(a==='inside'||a==='above') reader.clerk=a==='inside';
  if(a.startsWith('place')){
    if(reader.path)saved={...reader};
    reader.place=Number(a.at(-1));reader.path=null;
  }
  if(a==='resume'&&saved){Object.assign(reader,saved);saved=null;}

  if(reader.map&&audioOn) toggleSound();
  render(true);

}
byId('chapter').onchange=e=>{reader.chapter=Number(e.target.value);render();if(saved)saved.chapter=reader.chapter;};
byId('visit').onclick=()=>act('visit');
byId('chart').onclick=byId('showMap').onclick=()=>act('chart');
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-go],[data-detail]');
  if(!el)return;
  if(el.dataset.detail)detail(el.dataset.detail);
  else act(el.dataset.go);
});
const dialog=byId('folio');
const ref = key => {
  const [title,url] = dispatch.citations[key];
  return '<div class="source"><a target="_blank" rel="noopener noreferrer" href="'+url+'">'+title+' ↗</a></div>';
};
const start = (k,h) => label(k)+'<h2 id="dt">'+h+'</h2>';
function openPage(html){
  byId('text').innerHTML=html;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;byId('close').focus({preventScroll:true});
}
byId('close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
function detail(id){
  const rows=current().notes.filter(n=>!id||n.id===id);
  const entry = n=>'<section class="entry">'+label(n.label)+'<h3>'+n.title+'</h3><p>'+n.text+'</p>'+n.refs.map(ref).join('')+'</section>';
  openPage((id?start(rows[0].label,rows[0].title)+'<p>'+rows[0].text+'</p>'+rows[0].refs.map(ref).join(''):
    start('Notes from the reading room','What’s documented?')+'<p class="fine">The links open external sources. Publisher pages and archive catalogues may give away later developments.</p>'+rows.map(entry).join(''))+
    '<br><button class="choice" id="contribute">Bring a clue to the project '+icon('arrow')+'</button>');
  byId('contribute').onclick=build;
}
byId('question').onclick=()=>detail(reader.chapter?'ale':'news');
byId('evidence').onclick=()=>detail();
byId('build').onclick=build;
const drafts={};
function build(){
  const book=reader.chapter===1;
  const q=book?'Did a boat carrying a bath owe beer, too?':'How did boatmen work with the tide at Damme?';
  const note=current().notes.find(n=>n.id===(book?'ale':'port'));
  openPage(start('An open invitation','Bring one clue.')+
    '<p>We’re building a fifteenth century that readers can explore together. Start with a single detail you find hard to believe. Bring a translation, a drawing, a recording you made, or a better question.</p>'+
    '<section class="entry">'+label('Our first investigation')+'<h3>'+q+'</h3><p>'+note.text+'</p>'+note.refs.map(ref).join('')+'</section>'+
    '<section class="entry"><h3>Ask your own AI</h3><p class="fine">Take this prompt to another conversation. Check the sources yourself, then add your own reading.</p><textarea id="ask" aria-label="Prompt to take to your AI" readonly></textarea>'+
    '<button id="copy" class="under">Copy the research prompt</button><div id="status" role="status" class="fine"></div></section>'+
    '<section class="entry"><h3>Draft a contribution</h3><p class="fine">Write in your own words. Save the note to share with a reading group or attach to a GitHub issue. Drafts stay in this tab until you reload or close it. Nothing is sent.</p><textarea id="draft" aria-label="Your proposed contribution"></textarea>'+
    '<button class="choice" id="save">Save my note as a text file '+icon('arrow')+'</button>'+
    '<p class="fine">Ready to share? <a href="https://github.com/eldrgeek/niccolo-world/issues/new?template=research.yml" target="_blank" rel="noopener noreferrer">Open the research form on GitHub ↗</a> and paste your note there. Submitted issues are public.</p>'+
    '<a href="https://github.com/eldrgeek/niccolo-world" target="_blank" rel="noopener noreferrer">Explore the project on GitHub ↗</a></section>'+
    '<section class="entry"><h3>What would make this grow?</h3><p>Imagine a reading group tracing one letter from hand to hand. Another group in a different city could chart the same week from a local point of view. Each can challenge the other’s dates. Both can leave an interpretation on the map.</p><p>We’d credit the contributor and the person who checked the evidence. Every new detail would carry a place, a date or range, and a first safe chapter.</p></section>');
  const refs=note.refs.map(k=>dispatch.citations[k][1]).join(' ');
  byId('ask').value='Investigate one question in Damme in 1459. '+q+' '+(book?'Stay within chapter 1 of Niccolò Rising. Distinguish a beer shipment from payment on other cargo. Compare the toll text with its editor’s note.':'Use only historical sources. Distinguish the traveller’s account from modern reconstruction.')+' Start with '+refs+' Seek independent evidence. Give source titles, dates, page numbers and links. Tell me what you could actually check and what is still conjecture. Draft a short note for my review. Do not post it.';
  byId('draft').value=drafts[q]||[q,'Damme, 1459','Safe through '+(book?'Niccolò Rising, chapter 1':'history only'),'','My finding or question — ','Kind of evidence — ','Source, date, page and link — ','What I checked — ','What remains open — ','AI assistance, if any — ','Credit and permission to share — '].join('\n');
  byId('draft').oninput=e=>{drafts[q]=e.target.value};
  byId('copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(byId('ask').value);byId('status').textContent='Prompt copied.';}
    catch{byId('ask').select();byId('status').textContent='Prompt selected. Use your Copy command.';}
  };
  byId('save').onclick=()=>{
    const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([byId('draft').value],{type:'text/plain;charset=utf-8'}));
    l.download='Damme-research-note.txt';l.click();setTimeout(()=>URL.revokeObjectURL(l.href),5000);
  };
}
// A short, user-initiated sketch of water and a distant bell.
let context=null, audioOn=false, timer;
function toggleSound(){
  clearTimeout(timer);
  if(audioOn){
    audioOn=false;
    const old=context,t=old.currentTime;
    old.mix.gain.setTargetAtTime(0,t,.05);
    setTimeout(()=>old.close(),350);
    context=null;
  } else {
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio){byId('listen').querySelector('span').textContent='Sound unavailable';return;}
    const c=context=new Audio();c.resume();audioOn=true;
    const mix=c.mix=c.createGain();mix.connect(c.destination);mix.gain.value=0;
    mix.gain.linearRampToValueAtTime(.38,c.currentTime+1);
    const buffer=c.createBuffer(1,c.sampleRate*5,c.sampleRate);
    const wave=buffer.getChannelData(0);
    for(let i=0;i<wave.length;i++)wave[i]=(Math.random()*2-1)*(.55+.24*Math.sin(4*Math.PI*i/wave.length)+.15*Math.cos(14*Math.PI*i/wave.length));
    const stream=c.createBufferSource();stream.buffer=buffer;stream.loop=true;
    const filter=c.createBiquadFilter();filter.type='lowpass';filter.frequency.value=650;
    stream.connect(filter);filter.connect(mix);stream.start();
    function tone(f,delay,gain,duration,bubble=false){
      const osc=c.createOscillator(),gainNode=c.createGain(),t=c.currentTime+delay;
      osc.frequency.setValueAtTime(f,t);
      if(bubble)osc.frequency.exponentialRampToValueAtTime(f*1.52,t+.08);
      gainNode.gain.setValueAtTime(0,t);
      gainNode.gain.linearRampToValueAtTime(gain,t+.03);
      gainNode.gain.exponentialRampToValueAtTime(.00001,t+duration);
      osc.connect(gainNode);gainNode.connect(mix);osc.start(t);osc.stop(t+duration+.03);
    }
    for(let n=0;n<65;n++)tone(260+Math.random()*510,Math.random()*23,.008+Math.random()*.019,.11+Math.random()*.3,true);
    for(const offset of [1.2,4,13.7]) [1,2,2.39,3.02,4.14,5.43].forEach((r,i)=>tone(174*r,offset,.112/(i+1),8-i*.75));
    timer=setTimeout(()=>{if(audioOn)toggleSound()},24500);
  }
  byId('listen').setAttribute('aria-pressed',audioOn);
  byId('listen').querySelector('span').textContent=audioOn?'Stop listening':'Listen at the quay';
}
byId('listen').onclick=toggleSound;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&audioOn)toggleSound()});
render();
byId('vision').onclick=()=>{
  const projects=[
    ['Dorothy Dunnett Society','https://dorothydunnett.org/research/','The volunteer wiki covers more than 2,000 pages. We can send readers straight from a scene to that work.'],
    ['Hidden Florence','https://hiddenflorence.org/stories/','A city changes when a silk weaver shows you around. Imagine learning what a bale is worth to the person who wove it.'],
    ['Lost Ports of the Zwin','https://www.timemachine.eu/ltm-projects/lost-ports-of-the-zwin/','Ghent researchers reconstructed these medieval harbours. Try to imagine the water where there are now fields.'],
    ['MapDruid','https://mapdruid.com/about','A reader’s bookmark governs which places and paths can appear. We would extend it to aliases, questions and AI answers.'],
    ['Datini Letters','https://docuracy.github.io/datini/','Explore earlier merchants’ correspondence. What changes if you measure distance in days of silence?'],
    ['Obrecht Mass','https://sites.williams.edu/obrechtmass/','An annotated performance evokes a particular morning in Bruges in 1487. A singer could contribute a phrase and tell us who paid to hear it.'],
    ['The Roshar map on GitHub','https://github.com/17thshard/roshar-map','Follow an individual’s timeline. Help by translating a small piece of the world.']
  ];
  openPage(start('The larger project','Who could have known?')+
    '<p>A boatman sees wet cloth. The clerk in Bruges sees an empty quay. Across eight novels, the distance between those two views could be the difference between an accident and a plot.</p>'+
    '<h3>Three different times</h3><p>Keep track of when something happens, when each person can learn of it, and when Dunnett lets you in on it. Revisit the same day after finishing another chapter and see what has changed.</p>'+
    '<h3>Meanwhile, elsewhere</h3><p>Hold the date still. Move from a workshop in Bruges to a scribe’s desk in Timbuktu. Follow a manuscript to its next reader. Local contributors choose the questions that matter there, even when the novelist never takes us down that street.</p>'+
    (reader.chapter?'<h3>A welcome back</h3><p>Dunnett once introduced readers to her series through an invented exchange of letters. We could send you back into the book with a dispatch containing only the news that had reached your city by your chapter.</p>'+ref('dossier'):'')+
    '<section class="entry">'+label('Seven projects to explore')+'<p class="fine">External sites have their own spoiler policies.</p>'+projects.map(([n,u,d])=>'<h3><a href="'+u+'" rel="noopener noreferrer" target="_blank">'+n+' ↗</a></h3><p>'+d+'</p>').join('')+'</section>'+
    '<button class="choice" id="join">Bring a clue to the project '+icon('arrow')+'</button>');
  byId('join').onclick=build;
};
