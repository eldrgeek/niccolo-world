'use strict';
const el=id=>document.getElementById(id);
const root='https://eldrgeek.github.io/niccolo-world/';
const repo='https://github.com/eldrgeek/niccolo-world';
function packetFor(data,id,cap){
  const stop=data.events.find(e=>e.id===id && (cap===0?e.book===1&&e.chapter===1:e.book<=cap));
  if(!stop)return null;
  const volume=data.books[stop.book-1];
  return {
    scene:root+'#stop='+stop.id, title:volume.title, stop,
    location:data.places[stop.place], reference:stop.url||volume.timeline,
    warning:'Reader chronology. The linked discussion may spoil later events. Verify against a named edition before proposing changes.',
    instructions:repo+'/blob/main/AGENTS.md'
  };
}
function taskText(packet,task) {
  const where=packet ? [
    'Selected stop '+packet.stop.id+' in '+packet.title+', '+(typeof packet.stop.chapter==='number'?'chapter ':'')+packet.stop.chapter+'.',
    packet.stop.date+' · '+packet.stop.place+'. '+packet.stop.note,
    packet.scene,
    'Reader source (may contain spoilers) '+packet.reference
  ] : ['Pick one small change with me on '+root];
  return [
    'Help me contribute to The World of Niccolò. '+task+'.',
    ...where,
    'Keep your response within the selected chapter unless I ask for later material. Check the original evidence if accessible. Separate the story, history, inference and invention. Give precise citations and mark anything you cannot verify. Use original wording and flag any rights or spoiler issues.',
    'For a code change, read '+repo+'/blob/main/AGENTS.md and CONTRIBUTING.md. Work on a branch of my fork, preserve scene IDs and run node --test tests/*.test.js. Include how I can check the change.',
    'Prepare a short note or a patch for me to review. Disclose AI assistance. Wait for me to approve before posting or pushing anything.'
  ].join('\n\n');
}
function start(data) {
  let cap=8;
  try{const value=localStorage.getItem('niccolo-book-limit');if(/^[0-8]$/.test(value))cap=Number(value);}catch{}
  const id=new URLSearchParams(location.hash.slice(1)).get('stop')||data.events[0].id;
  const packet=packetFor(data,id,cap);
  const objectId=new URLSearchParams(location.search).get('object');
  const object=packet && data.objects.find(o=>o.id===objectId&&o.stop===id);
  if(object) {
    packet.object=object;
    el('kind').add(new Option('Investigate this historical object','object'));
    el('kind').value='object';
  }
  if(packet) {
    const {stop}=packet;
    el('return').href='./#stop='+stop.id;
    const chapter=typeof stop.chapter==='number'?'chapter '+stop.chapter:stop.chapter;
    el('context').textContent=packet.title+' · '+chapter+' · '+stop.place+' · '+stop.date;
    const download=el('packet');
    download.href=URL.createObjectURL(new Blob([JSON.stringify(packet,null,2)+'\n'],{type:'application/json'}));
    download.download='niccolo-'+stop.id+'.json';download.hidden=false;
    const form=new URL(repo+'/issues/new');
    form.searchParams.set('template','atlas.yml');
    form.searchParams.set('title','Atlas note · '+stop.id);
    form.searchParams.set('scene',packet.scene+' · '+packet.title+' · '+chapter+' · '+stop.place);
    el('suggest').href=el('draft').href=form.href;
  }
  function update(){
    const task=object && el('kind').value==='object'
      ? 'Investigate '+object.title+' ('+object.date+'). '+object.question+' Start with '+object.url+' and find an independent source. Check rights before suggesting any reuse of an image'
      : el('kind').value;
    el('brief').value=taskText(packet,task);
    el('feedback').textContent='';
  }
  el('kind').onchange=update;update();
}
if(typeof module==='object')module.exports={packetFor,taskText};
else {
  el('copy').onclick=async()=>{
    try{
      await navigator.clipboard.writeText(el('brief').value);
      el('feedback').textContent='Copied. Paste this into your AI.';
    }catch{
      el('brief').focus();el('brief').select();el('feedback').textContent='Brief selected. Use Copy on your device.';
    }
  };
  fetch('content/atlas.json',{cache:'no-cache'}).then(r=>r.json()).then(start).catch(()=>{
    el('feedback').textContent='Scene details unavailable. You can still open the guide and contribute on GitHub.';
  });
}
