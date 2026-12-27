'use strict';
// Static paths and labels below are authored diagrams. No markup comes from the URL.
const lessons=[
  {id:'cut',name:'Cut',title:'Find a clear circle',lead:'A bubble smaller than a grain of wheat. Would you want to read around it all winter?',
   text:'Leave the hot shop for the spectacle maker’s bench. In one early method, a worker cuts a disc from a cooled globe of blown glass. Seen from above, the disc looks flat. In profile, it still has two curved faces.',
   aside:'Move the brass circle across the glass. Find a place to cut a blank without taking a bubble with it.',
   label:'Position of the cut',ends:['Left','Right'],refs:['craft','grind'],draw:cutBlank},
  {id:'grind',name:'Grind',title:'Keep the outside curve',lead:'How do you turn part of a hollow sphere into a lens that is thicker in the middle?',
   text:'Rub the hollow side against a flat tool charged with wet abrasive. The high edges wear away first. Stop when that face is flat. The other side still bulges out. You’ve made a plano-convex lens.',
   aside:'Watch the cross-section. The curvature of the original globe determines the curve you keep. Other methods use a shaped grinding tool to make the curve itself.',
   label:'Grinding progress',ends:['Hollow face','Flat face'],refs:['craft','grind'],draw:grindLens},
  {id:'polish',name:'Polish',title:'Take out the scratches',lead:'The curve is right. Why can’t you read through it?',
   text:'Coarse grit leaves a field of little scratches that scatter the light. Clean the tool. Switch to a finer abrasive and repeat. Finish with a polishing powder. A single coarse grain left behind can score the surface again.',
   aside:'Try the lens over a place name. The improvement here comes from a smoother surface. We haven’t changed the curve.',
   label:'Finish the surface',ends:['Coarse grind','Polished'],refs:['grind'],draw:polishLens},
  {id:'fit',name:'Fit',title:'Join the two rims',lead:'The bridge of your nose is about to become part of the mechanism.',
   text:'Make a second lens. Seat each in the groove of a split rim and bind the split with wire. Overlap the two handles and pass an iron rivet through them. The rims pivot to grip the nose.',
   aside:'We’ve borrowed the construction of a bone frame found in London. Its maker left the faint circles of the dividers on it.',
   label:'Assemble the spectacles',ends:['Separate parts','Riveted pair'],refs:['frame','craft'],draw:fitFrames},
  {id:'read',name:'Read',title:'Send the clerk away',lead:'Remember the letter? You needn’t ask anyone to read it to you now.',
   text:'A convex lens helps an eye that has lost some of its ability to focus on nearby writing. Try several pairs at the same reading distance. Stronger isn’t always better.',
   aside:'This is an imagined reader, not an eye test. In the fifteenth century, spectacle makers were already selling lenses of different strengths.',
   label:'Choose a pair for this reader',ends:['Unaided','Strongest pair'],max:5,refs:['craft','grind','order'],draw:readLetter}
];
const parchment='My love, I miss the sound of you turning a page.';
const settings=new Map();
function openLesson(i){navigate('#make/'+lessons[i].id,true);}
function showLesson(l){
  const i=lessons.indexOf(l);
  mark('steps',i);
  byId('metadata').textContent='Spectacle maker’s bench · '+(i+1)+' of '+lessons.length;
  for(const [key,value] of Object.entries({title:l.title,lead:l.lead,storyText:l.text,aside:l.aside,workLabel:l.label,low:l.ends[0],high:l.ends[1]})){
    byId(key).textContent=value;
  }
  byId('aside').hidden=false;
  const work=byId('work');
  work.max=l.max||100;
  work.value=settings.get(l.id)||0;
  work.oninput=()=>{
    const n=Number(work.value);
    settings.set(l.id,n);
    const [art,feedback]=l.draw(n);
    byId('diagram').innerHTML=art;
    byId('feedback').textContent=feedback===parchment?'You can read it yourself.':feedback;
    work.style.setProperty('--filled',(n/work.max*100)+'%');
    work.setAttribute('aria-valuetext',(l.max?(n?'Pair '+n:'Unaided'):n+'%')+'. '+feedback);
  };
  work.oninput();
  const back=byId('backStep'),next=byId('nextStep');
  back.textContent=i?'← '+lessons[i-1].name:'← Glassworks';
  back.onclick=()=>i?openLesson(i-1):visit(object);
  next.textContent=i===lessons.length-1?'Back to the glassworks →':lessons[i+1].name+' →';
  next.onclick=()=>i===lessons.length-1?visit(object):openLesson(i+1);
}

function plate(label,body){
  return `<svg viewBox="0 0 720 360" role="img" aria-label="${label}">
    <defs>
      <linearGradient id="glaze" x1="0" y1="0" x2=".8" y2="1">
        <stop stop-color="#d3ffff" stop-opacity=".7"/><stop offset=".34" stop-color="#66c1c7" stop-opacity=".15"/><stop offset=".72" stop-color="#a3f3f6" stop-opacity=".29"/><stop offset="1" stop-color="#5dbabf" stop-opacity=".63"/>
      </linearGradient>
      <pattern id="ticks" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#95c5ca" opacity=".12"/></pattern>
    </defs>
    <rect width="720" height="360" fill="url(#ticks)"/>${body}
  </svg>`;
}
function cutBlank(n){
  const x=173+3.74*n;
  const air=[[145,168,15],[197,222,7],[258,132,10],[464,233,8],[543,139,14],[597,193,6]];
  const clear=air.every(([a,b,r])=>Math.hypot(x-a,180-b)>79+r);
  const bubbles=air.map(([a,b,r])=>`<circle cx="${a}" cy="${b}" r="${r}" fill="#123745" stroke="#9bc7cb" stroke-width="2"/><circle cx="${a-2}" cy="${b-3}" r="3" fill="#fff"/>`).join('');
  return [plate('Overhead view of a round cutting guide among six bubbles',`
    <path d="M48 154L187 56 464 39 682 121 626 285 288 322 80 253Z" fill="url(#glaze)" stroke="#a0d6d9" stroke-width="3"/>
    ${bubbles}<circle cx="${x}" cy="180" r="79" fill="${clear?'#c8f8bd26':'#071e2835'}" stroke="${clear?'#bdffe2':'#f7cf82'}" stroke-width="5" stroke-dasharray="10 5"/>
    <path d="M${x-12} 180h24m-12 -12v24" stroke="#ffe3ac" stroke-width="2"/>`),
    clear?'Clear all the way around. Cut here.':x<360?'A bubble is inside the cut. Move right.':'A bubble is inside the cut. Move left.'];
}
function grindLens(n){
  // Intersect a constant-thickness curved shell with a progressively lower plane.
  const y=100+n*.85, edge=224*Math.sqrt(1-n/100);
  const top=Array.from({length:161},(_,i)=>{const x=(i-80)*2.8;return (360+x)+','+Math.max(y,185-85*(x/224)**2);}).join(' ');
  return [plate('Cross-section of the hollow face being ground flat. The lower face stays convex.',`
    <path d="M136 100Q360 270 584 100" fill="none" stroke="#bad8cf" stroke-width="2" stroke-dasharray="5 6"/>
    <path d="M${top} L584 201 Q360 371 136 201Z" stroke="#ace9ed" stroke-width="3" fill="url(#glaze)"/>
    <rect x="99" y="${y-55}" width="522" height="49" rx="4" fill="#ba9966" stroke="#ffe2a5" stroke-width="2"/>
    <path d="M136 ${y-3}H${360-edge}M${360+edge} ${y-3}H584" stroke="#ffe4a6" stroke-width="5" stroke-dasharray="3 4"/>
    <text x="360" y="${y-22}" fill="#0a2530">Flat tool</text><text x="360" y="331" fill="#d9ffff">Outer curve</text>`),
    n===100?'One flat face, one convex face. Ready to polish.':n?'The tool is removing the raised edges first.':'The flat tool touches only the edges.'];
}
function polishLens(n){
  const scratches=Array.from({length:58},(_,i)=>`<path d="M${190+(i*137)%316} ${37+(i*67)%284}l57 -43" stroke="#e5fcfa" stroke-width="${1+i%3}"/>`).join('');
  return [plate('A disc with fine scratches over lettering. Polishing makes the letters clear.',`
    <defs><clipPath id="disc"><circle cx="360" cy="180" r="149"/></clipPath></defs>
    <circle cx="360" cy="180" r="151" fill="url(#glaze)" stroke="#cfedeb" stroke-width="4"/>
    <g clip-path="url(#disc)">
      <text x="360" y="198" fill="#fff3d4" style="font:italic 64px Georgia,serif;filter:blur(${(100-n)*.095}px)">Venezia</text>
      <g opacity="${.65*(1-n/100)}">${scratches}</g>
    </g><path d="M244 139Q272 66 344 56" fill="none" stroke="white" opacity=".45" stroke-width="6"/>`),
    n===100?'The name is clear. Venezia.':n<45?'The surface scatters light in many directions.':'Finer grit removes the marks of the coarser grit.'];
}
function fitFrames(n){
  const t=Math.min(1,n/48),join=Math.min(1,Math.max(0,(n-48)/42));
  const halves=[-1,1].map(side=>`<g transform="translate(${360+side*(125+68*(1-join))} 207) scale(${-side} 1)">
    <path d="M72 -68L125 -124" stroke="#d7b37e" stroke-width="32" stroke-linecap="round"/>
    <circle cx="125" cy="-124" r="8" fill="#112932"/>
    <circle r="98" stroke="#f3deae" stroke-width="21" fill="none"/>
    <circle r="87" stroke="#b79568" stroke-width="3" fill="none"/>
    <path d="M-66 65l-19 19" stroke="#172f34" stroke-width="4"/>
    <g opacity="${t}"><path d="M-83 64l19 19m-24 -14l19 19" stroke="#ce8657" stroke-width="5"/></g>
    <g transform="translate(0 ${-95*(1-t)})">
      <circle r="86" fill="url(#glaze)" stroke="#b7e7ee" stroke-width="3"/>
      <path d="M-68 -15Q-52 -66 -8 -69" fill="none" stroke="white" opacity=".6" stroke-width="4"/>
    </g></g>`).join('');
  return [plate('Two lenses settling into rims with short handles that meet at one rivet',halves+
    `<circle cx="360" cy="${26+57*Math.max(0,(n-90)/10)}" r="12" fill="#849297" stroke="#e4f0f2" stroke-width="3"/>`),
    n<48?'Set each lens into its groove.':n<90?'Bind the rims and line up the holes.':n<100?'Insert the rivet through both handles.':'The joint can pivot. No arms behind the ears.'];
}
function readLetter(n){
  const difference=Math.abs(3-n);
  return [`<div class="paper" aria-hidden="true"><div style="filter:blur(${difference*1.6}px)">My love,<br>I miss the sound of you<br>turning a page.</div></div>`,
    n===3?parchment:n===0?'The ink runs together. Try a pair.':n<3?'Still a little soft. Try a stronger pair.':'Too strong. Try a weaker pair.'];
}
