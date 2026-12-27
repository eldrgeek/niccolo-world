'use strict';
const $ = id => document.getElementById(id);
const roman = 'I II III IV V VI VII VIII'.split(' ');
const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const chapterName = e => typeof e.chapter==='number'?'Chapter '+e.chapter:e.chapter;
const eventLabel = e => 'Book '+roman[e.book-1]+' · '+chapterName(e);
function available(data, cap) {
  return data.events.filter(e=>cap===0 ? e.book===1 && e.chapter===1 : e.book<=cap);
}
function searchEvents(items,places,book,query) {
  const terms=normalize(query.trim()).split(/\s+/);
  return items.filter(e=>{
    const words=normalize([e.date,e.place,places[e.place].also,e.note,eventLabel(e)].join(' '));
    return (!book||book===e.book) && terms.every(t=>words.includes(t));
  });
}
function readCap(value) {
  return /^[0-8]$/.test(value)?Number(value):8;
}
function init(data) {
  const {books,places}=data;
  let cap=8, single=false, timer, current, position, items, flat=false, filteredByPin='';
  try {cap=readCap(localStorage.getItem('niccolo-book-limit'));}catch{}
  const chart=createChart($('earth'),places,name=>{
    pause();
    const matches=visible().filter(e=>e.place===name);
    if(matches.length===1)go(matches[0]);
    else if(matches.length)openIndex(name);
  },({percent,factor})=>{
    const display=Number(factor.toFixed(factor<10?1:0))+'×';
    $('zoom').value=percent;
    $('zoom').setAttribute('aria-valuetext',display);
    $('zoom').style.setProperty('--filled',percent+'%');
    $('level').textContent=display;
    $('minus').disabled=percent<=0;
    $('plus').disabled=percent>=100;
  },pause);
  const visible=()=>single?items.filter(e=>e.book===current.book):items;
  const bookName=i=>roman[i]+' · '+books[i].title;
  const tell=message=>{$('announce').textContent=message;};
  const option=(id,label,value)=>$(id).add(new Option(label,value));
  const setMode=()=>{
    $('round').setAttribute('aria-pressed',String(!flat));
    $('flat').setAttribute('aria-pressed',String(flat));
    document.querySelector('.help').textContent='Drag to '+(flat?'pan':'turn')+' · Scroll or pinch to zoom';
    $('near').disabled=false;
    $('earth').setAttribute('aria-label','Interactive '+(flat?'map':'globe')+'. Arrow keys pan. Plus and minus zoom. Home resets. Use Timeline for all stops.');
    $('legend').textContent='Scene changes, approximate';
  };
  function mode(isFlat,near=false,pair=null) {
    pause();flat=isFlat;setMode();chart.map(flat,near,pair);
  }
  function setLimit() {
    items=available(data,cap);
    $('books').replaceChildren();
    $('filter').replaceChildren();
    option('filter','All visible books',0);
    books.forEach((b,i)=>{
      const first=items.find(e=>e.book===i+1);
      if(!first)return;
      option('filter',bookName(i),i+1);
      const btn=document.createElement('button'), tag=document.createElement('b');
      tag.textContent=roman[i]+' · '+(cap===0?'Ch. 1':b.period);
      btn.append(tag,b.title);
      btn.onclick=()=>{pause();go(first);};
      $('books').append(btn);
    });
    $('limit').lastElementChild.textContent=cap===8?'All books · spoilers':cap===0?'Chapter 1 only':'Through Book '+roman[cap-1];
    $('scrub').max=items.length-1;
    $('from').replaceChildren();$('to').replaceChildren();
    [...new Set(items.map(e=>e.place))].sort((a,b)=>a.localeCompare(b)).forEach(name=>{
      option('from',name,name);option('to',name,name);
    });
    $('scope').hidden=cap<2;
    if(cap<2)single=false;
    $('scope').setAttribute('aria-pressed',String(single));
    $('scope').textContent=single?'✓ This book only':'This book only';
    // Clear formerly visible text as well as filtering the next dialog.
    $('details').replaceChildren();$('results').replaceChildren();$('find').value='';
    cabinet=[];$('objectList').replaceChildren();
    for(const id of ['objectDate','objectTitle','objectText','objectQuestion','visitObject','collection'])$(id).textContent='';
    for(const id of ['collection','objectAI'])$(id).removeAttribute('href');
    $('status').textContent='';$('distance').textContent='';
    filteredByPin='';
  }
  function go(e,move=true) {
    current=e;position=items.indexOf(e);
    const book=books[e.book-1], index=e.book-1;
    const tag='#stop='+e.id;
    if(location.hash!==tag)history.replaceState(null,'',tag);
    $('painting').style.backgroundPosition=(index%2*100)+'% '+Math.floor(index/2)*100/3+'%';
    $('painting').setAttribute('aria-label','Imagined illustration for this volume. '+book.plate);
    $('caption').textContent=book.plate+' · Book '+roman[index];
    $('date').textContent=e.date;
    $('chapter').textContent=eventLabel(e);
    $('town').textContent=e.place;
    $('near').lastElementChild.textContent='Zoom to '+e.place;
    $('town').classList.toggle('long',e.place.length>13);
    $('story').textContent=e.note;
    $('inside').hidden=e.book!==1||e.chapter!==1;
    $('local').hidden=!$('inside').hidden;
    $('local').firstChild.textContent='Map nearby stops ';
    $('share').lastElementChild.textContent='Copy link';
    $('glassObject').href='murano.html?stop='+e.id;
    $('workshopObject').href=$('workshop').href='dye-works.html?stop='+e.id;
    $('join').href=$('correct').href='contribute.html'+tag;
    $('prev').disabled=position===0;
    $('next').disabled=position===items.length-1;
    $('scrub').value=position;
    $('scrub').setAttribute('aria-valuetext',e.date+', '+e.place+', '+eventLabel(e));
    $('scrub').style.setProperty('--filled',(position/Math.max(1,items.length-1)*100)+'%');
    $('volume').textContent=bookName(index);
    $('count').textContent=(position+1)+' / '+items.length;
    [...$('books').children].forEach((btn,i)=>btn.setAttribute('aria-current',String(i===index)));
    document.title=e.place+' · '+book.title+' · The World of Niccolò';
    tell(e.date+', '+e.place+', '+eventLabel(e)+'. '+e.note);
    setMode();chart.set(visible(),e,move);
  }
  function followHash(){
    const id=new URLSearchParams(location.hash.slice(1)).get('stop');
    const e=items.find(e=>e.id===id);
    go(e||items[0],false);
    if(id&&!e) {
      $('through').value=cap;
      $('reading').showModal();
      tell('This stop is unavailable at your reading limit.');
    }
  }
  function pause() {
    clearInterval(timer);timer=null;
    $('play').classList.remove('playing');$('play').setAttribute('aria-label','Play journey');$('play').title='Play journey';
  }
  function playback(){
    if(timer){pause();return;}
    if(position===items.length-1)go(items[0]);
    $('play').classList.add('playing');$('play').setAttribute('aria-label','Pause journey');$('play').title='Pause journey';
    timer=setInterval(()=>{go(items[position+1]);if(position===items.length-1)pause();},8500);
  }
  function jump(e){
    pause();go(e);
    if(matchMedia('(max-width: 810px)').matches)$('earth').scrollIntoView({block:'start'});
  }
  function search(){
    const filter=Number($('filter').value);
    const found=filteredByPin?visible().filter(e=>e.place===filteredByPin):searchEvents(items,places,filter,$('find').value);
    $('status').textContent=found.length?found.length+' stops · '+(filteredByPin?'Visits to '+filteredByPin+' · ':'')+'Select a scene to go there.':'No matches. Try a different place, year or book.';
    const results=$('results'); results.replaceChildren();
    for(const e of found){
      const row=document.createElement('button'), title=document.createElement('strong'), date=document.createElement('small');
      date.textContent=e.date+' · '+eventLabel(e)+(e.source==='web'?' · Web addition':'');
      title.textContent=e.place;
      row.append(date,title,e.note);
      if(e===current)row.setAttribute('aria-current','true');
      row.onclick=()=>{$('timeline').close();jump(e);$('scene').focus({preventScroll:true});};
      results.append(row);
    }
    results.scrollTop=0;
  }
  function openIndex(name=''){
    pause();filteredByPin=name;
    $('filter').value=single?current.book:0;$('find').value=name;
    search();$('timeline').showModal();$('find').focus();$('find').select();
  }
  let cabinet=[];
  function objectDetails(){
    const item=cabinet.find(o=>o.id===$('objectList').value);
    const scene=items.find(e=>e.id===item.stop);
    $('objectTitle').textContent=item.title;
    $('objectDate').textContent=item.date;
    $('objectText').textContent=item.text;
    $('objectQuestion').textContent=item.question;
    $('collection').href=item.url;
    $('collection').textContent='View at '+item.collection+' ↗';
    $('objectAI').href='contribute.html?object='+item.id+'#stop='+item.stop;
    $('visitObject').textContent='Go to '+scene.place+' · '+chapterName(scene)+' →';
    $('visitObject').onclick=()=>{$('cabinet').close();jump(scene);};
  }
  $('objects').onclick=()=>{
    pause();
    cabinet=data.objects.filter(o=>items.some(e=>e.id===o.stop));
    $('objectList').replaceChildren();
    const scene=o=>items.find(e=>e.id===o.stop);
    cabinet.forEach(o=>option('objectList',roman[scene(o).book-1]+' · '+o.title,o.id));
    $('objectList').value=(cabinet.find(o=>scene(o).book===current.book)||cabinet[0]).id;
    objectDetails();$('cabinet').showModal();
  };
  $('objectList').onchange=objectDetails;
  function source(){
    pause();
    const entry=$('details'), place=places[current.place], book=books[current.book-1];
    const add=message=>{const p=document.createElement('p');p.textContent=message;entry.append(p);return p;};
    entry.replaceChildren();
    add(book.title+' · '+chapterName(current)+' · '+current.date).className='kicker';
    add([current.place,place.also].filter(Boolean).join(' · ')+
      ' ('+Math.abs(place.lat).toFixed(2)+'° '+(place.lat<0?'S':'N')+', '+Math.abs(place.lon).toFixed(2)+'° '+(place.lon<0?'W':'E')+'). '+
      (place.regional?'Approximate regional marker.':'A location reference for the scene.'));
    add(current.source==='contributor'?'Contributor · '+current.credit:current.source==='web'?'Web addition from the '+(current.book===4?'continuation of the reading group’s timeline.':'reading group’s chapter discussion.'):
      'Adapted from the reader compilation of Outlander Book Club timelines.'+(current.book===8?' The second chronology, credited to Viviana, also informs the dates and places.':''));
    const link=document.createElement('a');
    link.href=current.url||book.timeline;link.target='_blank';link.rel='noopener noreferrer';
    link.textContent=current.source==='contributor'?'Contribution source ↗':'Outlander Book Club '+(current.url?'chapter discussion':'timeline')+' ↗';
    add('').append(link,' · May contain later spoilers.');
    $('notes').showModal();
  }
  function measure(){
    const a=$('from').value,b=$('to').value;
    const coord=n=>[places[n].lon,places[n].lat];
    const km=d3.geo.distance(coord(a),coord(b))*6371.0088;
    const fmt=n=>n.toLocaleString('en-US',{maximumFractionDigits:1});
    $('distance').textContent=fmt(km)+' km · '+fmt(km/1.609344)+' mi · '+fmt(km/1.852)+' nautical miles';
    $('trace').disabled=a===b;
  }
  $('dividers').onclick=()=>{
    pause();
    $('from').value=current.place;
    $('to').value=items.find(e=>e.place==='Timbuktu'&&e.place!==current.place)?.place||items.find(e=>e.place!==current.place).place;
    measure();$('measurements').showModal();
  };
  $('from').onchange=$('to').onchange=measure;
  $('trace').onclick=()=>{
    const pair=[$('from').value,$('to').value];
    $('measurements').close();mode(true,false,pair);
    $('near').disabled=true;
    $('legend').textContent=$('distance').textContent.split(' · ')[0]+' · direct arc';
    document.querySelector('.help').textContent='Select Map to return';
  };
  $('source').onclick=source;
  $('share').onclick=async()=>{
    try{await navigator.clipboard.writeText(location.href);$('share').lastElementChild.textContent='Link copied';tell('Scene link copied.');}
    catch{prompt('Copy this scene link',location.href);}
  };
  $('index').onclick=()=>openIndex();
  $('find').oninput=$('filter').onchange=()=>{filteredByPin='';search();};
  $('round').onclick=()=>mode(false);
  $('flat').onclick=()=>mode(true);
  $('local').onclick=()=>{mode(true,true);$('earth').scrollIntoView({block:'nearest'});$('earth').focus({preventScroll:true});};
  $('scope').onclick=()=>{
    pause();single=!single;
    $('scope').setAttribute('aria-pressed',String(single));
    $('scope').textContent=single?'✓ This book only':'This book only';
    go(current,false);
  };
  $('plus').onclick=()=>chart.magnify(1.75);
  $('minus').onclick=()=>chart.magnify(1/1.75);
  $('zoom').oninput=()=>chart.setZoom(Number($('zoom').value));
  $('near').onclick=()=>chart.focusPlace();
  $('recenter').onclick=()=>mode(flat);
  $('prev').onclick=()=>{pause();go(items[position-1]);};
  $('next').onclick=()=>{pause();go(items[position+1]);};
  $('play').onclick=playback;
  $('scrub').oninput=()=>{pause();go(items[Number($('scrub').value)]);};
  option('through','Niccolò Rising · Chapter 1 only',0);
  books.forEach((b,i)=>option('through',bookName(i)+(i===7?' · All spoilers':''),i+1));
  $('limit').onclick=()=>{pause();$('through').value=cap;$('reading').showModal();};
  $('apply').onclick=()=>{
    cap=readCap($('through').value);
    try{localStorage.setItem('niccolo-book-limit',String(cap));}catch{}
    $('reading').close();setLimit();go(items.includes(current)?current:items[0],false);
  };
  document.querySelectorAll('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  window.addEventListener('hashchange',()=>{pause();followHash();});
  setLimit();followHash();
}
if(typeof module==='object')module.exports={available,searchEvents,readCap};
else fetch('content/atlas.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Atlas data unavailable');return r.json();}).then(data=>{
  $('reader').hidden=false;
  init(data);
  $('notice').hidden=true;
}).catch(error=>{
  console.error(error);$('reader').hidden=true;
  $('notice').innerHTML='The atlas could not load. <a href="atlas.html">Retry</a> or <a href="damme.html">visit Damme</a>. For downloaded copies, serve this folder over HTTP as described in the README.';
});
