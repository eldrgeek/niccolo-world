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
const chapter=e=>typeof e.chapter==='number'?'chapter '+e.chapter:e.chapter;
const citation=p=>p.title+' · '+chapter(p.stop)+' · '+p.stop.place+' · '+p.stop.date;
function beginnings(packet){
  const p=packet?.stop.place;
  const first=packet?.stop.book===1 && packet.stop.chapter===1;
  const object=packet?.object;
  const reader=first?'I wonder if Claes makes us laugh so we won’t watch him too closely.':
    'I’d like to read this scene again knowing only what one character knows. Whose version would change it most?';
  const writer=first?'Imagine the lock keeper telling his family about the Duke’s bath over supper. What would he leave out?':
    p?'I’d like to write a letter from someone in '+p+' who saw just the end of this scene and got it quite wrong.':
      'I’d like to imagine a letter that a character wrote, thought better of, and never sent.';
  const detail=first?'How long would word of the mishap take to reach Bruges? Could the news get there before the boat?':
    p?'What sound would someone arriving in '+p+' have heard first? Can we find a traveller who described it?':
      'I’m curious about the cost of a journey. What would a night’s lodging have cost a merchant and a servant?';
  return [
    ['On a second reading',reader],['A novelist’s thought',writer],
    [object?'From the collection':'A detail worth chasing',object?.question||detail]
  ];
}
function taskText(packet,idea) {
  const object=packet?.object;
  const request=idea.trim()||object?.question||'I’m still looking for my question. Ask me what caught my attention.';
  return [
    'I’d like to contribute to The World of Niccolò, a readers’ atlas of Dorothy Dunnett’s novels. Here’s what I’m thinking about.',
    request,
    packet ? 'I’m reading '+citation(packet)+'.\n'+packet.stop.note+'\n'+packet.scene : 'I’m thinking about the series as a whole. '+root,
    object && [object.title+' · '+object.date,object.question===request?'':object.question,object.collection+' · '+object.url].filter(Boolean).join('\n'),
    packet?'Please avoid spoilers beyond this chapter.':'Ask how far I’ve read before discussing the story.',
    'Talk this through with me, one question at a time. If I’m writing a scene, help me find my own words. If I’m chasing a fact, help me check it. Say what is in the novel, what is history, what is a guess and what we invented. Give sources I can check and tell me if you couldn’t see them.',
    packet && 'This reading group discussion may include later spoilers. Treat it as a lead only. '+packet.reference,
    'When I’m ready, help me make a short note for other readers in my voice. Mention how you helped. If a change to the site would help and you can prepare it, the instructions are at '+repo+'/blob/main/AGENTS.md. Explain it in plain language. Show me the draft and ask my permission before sharing anything.'
  ].filter(Boolean).join('\n\n');
}
function noteText(packet,idea) {
  return [packet?citation(packet):'The World of Niccolò',packet?.scene,packet?.object?.url,'\n'+idea.trim()].filter(Boolean).join('\n');
}
function formFor(packet,idea='',detailed=false){
  const form=new URL(repo+'/issues/new');
  form.searchParams.set('template',detailed?'atlas.yml':'reader.yml');
  form.searchParams.set('title',(detailed?'Atlas note':'A reader’s note')+(packet?' · '+packet.stop.id:''));
  if(packet)form.searchParams.set('scene',[citation(packet),packet.scene,packet.object?.url].filter(Boolean).join(' · '));
  if(!detailed && idea.trim())form.searchParams.set('note',idea.trim());
  // Long URLs can be cut off during sign-in. Leave the note intact for copy and paste.
  const tooLong=form.href.length>1900;
  if(tooLong)form.searchParams.delete('note');
  return {href:form.href,tooLong};
}
function start(data) {
  let cap=8,packet=null,lastBeginning='',packetURL;
  try{const value=localStorage.getItem('niccolo-book-limit');if(/^[0-8]$/.test(value))cap=Number(value);}catch{}
  const requested=new URLSearchParams(location.hash.slice(1)).get('stop');
  const objectId=new URLSearchParams(location.search).get('object');
  const note=el('idea'),choice=el('choice'),workspace=el('workspace');
  const revise=()=>{
    el('brief').value=taskText(packet,note.value);
    el('feedback').textContent=el('saved').textContent='';
    el('longNote').hidden=!formFor(packet,note.value).tooLong;
    // Personal text is added only on explicit navigation, never to the page URL.
    el('draft').href=formFor(packet).href;
  };
  function choose(id) {
    packet=data&&packetFor(data,id,cap);
    const object=packet&&data.objects.find(o=>o.id===objectId&&o.stop===id);
    if(object)packet.object=object;
    el('object').hidden=!object;
    el('objectLink').textContent=object?object.title+' ↗':'';
    if(object)el('objectLink').href=object.url;
    else el('objectLink').removeAttribute('href');
    if(!note.value || note.value===lastBeginning)note.value=lastBeginning=object?.question||'';
    el('context').textContent=packet?citation(packet):'About the series';
    el('change').textContent=packet?'Change scene':'Choose a scene';
    el('return').href=packet?'atlas.html#stop='+id:'atlas.html';
    el('suggest').href=formFor(packet,'',true).href;
    choice.value=packet?id:'';
    const index=packet?packet.stop.book-1:0;
    const book=data?.books[index];
    if(book){
      el('painting').style.backgroundPosition=(index%2*100)+'% '+Math.floor(index/2)*100/3+'%';
      el('painting').setAttribute('aria-label','Imagined illustration. '+book.plate);
      el('caption').textContent=book.plate+' · '+book.title;
    }
    const download=el('packet');
    if(packetURL)URL.revokeObjectURL(packetURL);
    download.removeAttribute('href');
    download.hidden=el('fileHelp').hidden=!packet;
    if(packet){
      packetURL=URL.createObjectURL(new Blob([JSON.stringify(packet,null,2)+'\n'],{type:'application/json'}));
      download.href=packetURL;download.download='niccolo-'+id+'.json';
    }
    el('ideas').replaceChildren();
    for(const [title,text] of beginnings(packet)){
      const button=document.createElement('button'),label=document.createElement('span');
      label.className='kicker';label.textContent=title;
      button.append(label,'“'+text+'”');
      button.onclick=()=>{
        const own=note.value.trim();
        if(!own||note.value===lastBeginning){note.value=text;lastBeginning=text;}
        else if(!own.includes(text)){note.value=own+'\n\n'+text;}
        revise();note.focus();note.setSelectionRange(note.value.length,note.value.length);
      };
      el('ideas').append(button);
    }
    revise();
  }
  choice.add(new Option('About the series as a whole',''));
  if(data) {
    data.books.forEach((book,i)=>{
      const group=document.createElement('optgroup');
      group.label=book.title;
      data.events.filter(e=>e.book===i+1&&(cap===0?i===0&&e.chapter===1:e.book<=cap)).forEach(e=>{
        group.append(new Option(chapter(e)+' · '+e.place+' · '+e.date,e.id));
      });
      if(group.children.length)choice.append(group);
    });
  }
  choose(location.hash==='#series'?'':requested||data?.events[0]?.id);
  if(!data || (requested&&!packet))el('context').textContent='Scene unavailable · You can still write about the series';
  el('change').hidden=!data;
  function picker(open){
    el('choose').hidden=!open;
    el('change').setAttribute('aria-expanded',String(open));
    (open?choice:el('change')).focus();
  }
  el('change').onclick=()=>picker(el('choose').hidden);
  choice.onchange=()=>{
    choose(choice.value);
    const url=new URL(location.href);
    url.hash=packet?'stop='+packet.stop.id:'series';
    if(!packet?.object)url.searchParams.delete('object');
    history.replaceState(null,'',url.href);
    picker(false);
  };
  note.oninput=revise;
  function needsNote(){
    if(note.value.trim())return false;
    note.focus();el('feedback').textContent='Write a few words or choose a beginning first.';
    return true;
  }
  async function copy(toAI){
    if(!toAI&&needsNote())return;
    const status=el(toAI?'feedback':'saved');
    try {
      await navigator.clipboard.writeText(toAI?el('brief').value:noteText(packet,note.value));
      status.textContent=toAI?'Message copied. Paste it into your usual AI chat to begin.':'Your note is copied. You can paste it into a message.';
    }catch{
      const field=toAI?el('brief'):note;
      if(toAI)el('preview').open=true;
      field.focus();field.select();
      el('feedback').textContent='Text selected. Use Copy on your device, then paste it where you’d like.';
    }
  }
  el('copy').onclick=()=>copy(true);
  el('plain').onclick=()=>copy(false);
  el('save').onclick=()=>{
    if(needsNote())return;
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([noteText(packet,note.value)+'\n'],{type:'text/plain;charset=utf-8'}));
    link.download='Niccolo-note'+(packet?'-'+packet.stop.id:'')+'.txt';
    link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    el('saved').textContent='Look for '+link.download+' in your downloads.';
  };
  el('edit').onclick=()=>note.focus();
  el('how').onclick=el('ready').onclick=()=>{
    el('shareTitle').focus({preventScroll:true});
    el('shareTitle').scrollIntoView({block:'start'});
  };
  el('draft').onclick=event=>{
    if(needsNote()){event.preventDefault();return;}
    el('draft').href=formFor(packet,note.value).href;
    setTimeout(()=>{el('draft').href=formFor(packet).href;},0);
  };
  workspace.hidden=false;
}
if(typeof module==='object')module.exports={packetFor,taskText,beginnings,noteText,formFor};
else fetch('content/atlas.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null).then(start);
