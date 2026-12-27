'use strict';
const byId=id=>document.getElementById(id);
// Both workshops use the same room, source panel, journey controls and map.
const hasBench=typeof murano!=='undefined';
const {objects,routes,sources}=hasBench?murano:dyeWorks;
const mapView=tradeMap(byId('sea'),byId('labels'));
let object,route,step;
const returnId=new URLSearchParams(location.search).get('stop');
if(returnId && /^[a-z0-9-]+$/.test(returnId))byId('atlas').href='atlas.html#stop='+returnId;

function button(parent,text,click){
  const b=document.createElement('button');
  b.textContent=text;
  b.onclick=click;
  byId(parent).append(b);
  return b;
}
function mark(parent,index){
  [...byId(parent).children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
}
function visit(item,routeId='',stop=0){
  navigate('#'+item.id+(routeId?'/'+routeId+'/'+(stop+1):''),!!route!==!!routeId||!!lesson);
}
function navigate(tag,focusNotes){
  if(location.hash!==tag){
    try{history.pushState(null,'',tag);}catch{location.hash=tag;}
  }

  render();
  if(focusNotes)byId(lesson?'work':'title').focus({preventScroll:true});
  if(matchMedia('(max-width:810px)').matches){
    document.querySelector('.display').scrollIntoView({block:'start'});
  }
}
objects.forEach((item,i)=>{
  for(const group of ['pins','selection']){
    const b=button(group,group==='pins'?'':item.name,()=>visit(item));
    const number=document.createElement('b');
    number.textContent=i+1;
    b.prepend(number);
    if(group==='pins'){
      b.setAttribute('aria-label',item.name);
      b.style.left=item.at[0]+'%';b.style.top=item.at[1]+'%';
    }
  }
});
for(const [id,r] of Object.entries(routes)){
  button('goods',r.name,()=>visit(objects.find(o=>o.routes[0]===id),id));
}
let lesson=null;
if(hasBench){
  byId('make').onclick=()=>openLesson(0);
  lessons.forEach((l,i)=>button('steps',(i+1)+' · '+l.name,()=>openLesson(i)));
}
byId('insideRoom').onclick=()=>visit(object);
byId('goMap').onclick=()=>visit(object,route||object.routes[0]);
byId('marks').onclick=()=>{
  const hidden=byId('pins').hidden=!byId('pins').hidden;
  byId('marks').textContent=hidden?'Show numbers':'Hide numbers';
  byId('marks').setAttribute('aria-pressed',String(!hidden));
};
byId('enlarge').onclick=()=>byId('lightbox').showModal();
byId('magnify').onclick=()=>{
  const full=byId('lightbox').querySelector('img').classList.toggle('full');
  byId('magnify').textContent=full?'Fit picture':'Show full size';
};
for(const dialog of document.querySelectorAll('dialog')){
  dialog.querySelector('.close').onclick=()=>dialog.close();
}
byId('sources').onclick=()=>{
  const list=byId('citations');
  list.replaceChildren();
  for(const id of (lesson||(route?routes[route]:object)).refs){
    const [title,note,url]=sources[id];
    const a=document.createElement('a'), p=document.createElement('p');
    a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=title+' ↗';
    p.className='fine';p.textContent=note;
    list.append(a,p);
  }
  byId('references').showModal();
};
byId('copy').onclick=async()=>{
  try{
    await navigator.clipboard.writeText(location.href);
    byId('copy').textContent='Link copied';
    byId('spoken').textContent='Link copied';
  }catch{prompt('Copy this link',location.href);}
};
byId('plus').onclick=()=>mapView.zoomAt(1.7);
byId('minus').onclick=()=>mapView.zoomAt(1/1.7);
byId('reset').onclick=mapView.fit;

function showObject(){
  const i=objects.indexOf(object);
  mark('pins',i);mark('selection',i);
  byId('metadata').textContent='Object '+(i+1)+' of '+objects.length+'  ·  '+object.craft;
  byId('title').textContent=object.title;
  byId('lead').textContent=object.lead;
  byId('storyText').textContent=object.text;
  byId('aside').textContent=object.aside||'';
  byId('aside').hidden=!object.aside;
  byId('experiment').hidden=!object.trial;
  if(object.trial){
    const [action,answer,before,after]=object.trial;
    const control=byId('trial');
    function trial(done){
      control.setAttribute('aria-pressed',String(done));
      control.querySelector('i').style.backgroundColor=done?after:before;
      control.querySelector('span').textContent=done?'Reset the sample':action+' →';
      byId('result').textContent=done?answer:'';
    }
    trial(false);
    control.onclick=()=>trial(control.getAttribute('aria-pressed')==='false');
  }
  byId('trace').replaceChildren();
  if(hasBench)button('trace','Make spectacles →',()=>openLesson(0)).className='cta';
  object.routes.forEach((id,index)=>{
    const b=button('trace','Trace the '+routes[id].name.toLowerCase()+' →',()=>visit(object,id));
    if(!index&&!hasBench)b.className='cta';
  });
}
function showRoute(){
  const journey=routes[route], stops=journey.stops, stop=stops[step];
  mark('goods',Object.keys(routes).indexOf(route));
  byId('metadata').textContent=journey.name+'  ·  '+journey.period;
  byId('title').textContent=stop.name;
  byId('lead').textContent=stop.tag;
  byId('storyText').textContent=stop.text;
  byId('evidence').textContent=journey.note;
  const last=step===stops.length-1;
  byId('previous').textContent=step?'← Back':'← Workshop';
  byId('previous').onclick=()=>step?visit(object,route,step-1):visit(object);
  byId('next').textContent=last?'Return to '+object.name.toLowerCase()+' →':stops[step+1].name+' →';
  byId('next').onclick=()=>last?visit(object):visit(object,route,step+1);
  for(const group of ['stops','labels']){
    const container=byId(group);
    if(container.dataset.route!==route){
      container.dataset.route=route;
      container.replaceChildren();
      stops.forEach((s,i)=>button(group,(group==='stops'?(i+1)+' · ':'')+s.name,()=>visit(object,route,i)));
    }
    mark(group,step);
  }
  mapView.show(stops,step,journey.regions);
}
function render(){
  const [item,id,n]=location.hash.slice(1).split('/');
  object=objects.find(o=>o.id===item)||objects[0];
  route=object.routes.includes(id)?id:'';
  step=route&&Number.isInteger(+n)&&+n>0&&+n<=routes[route].stops.length?+n-1:0;
  lesson=hasBench&&item==='make'?lessons.find(l=>l.id===id):null;
  if(lesson)object=objects.find(o=>o.id==='rivet');
  const travel=!!route;
  if(hasBench){
    for(const el of ['bench','steps','lesson'])byId(el).hidden=!lesson;
    byId('make').setAttribute('aria-pressed',String(!!lesson));
  }
  for(const el of ['chart','journey','mapTools','goods'])byId(el).hidden=!travel;
  for(const el of ['room','trace','roomTools','selection','experiment','aside'])byId(el).hidden=travel||!!lesson;
  byId('insideRoom').setAttribute('aria-pressed',String(!travel&&!lesson));
  byId('goMap').setAttribute('aria-pressed',String(travel));
  byId('copy').textContent='Copy link';
  if(lesson)showLesson(lesson);else if(travel)showRoute();else showObject();
  byId('spoken').textContent=byId('metadata').textContent+' · '+byId('title').textContent+'. '+byId('lead').textContent;

}
window.addEventListener('hashchange',render);
render();
