'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const data=require('../content/atlas.json');
const {packetFor,taskText,beginnings,noteText,formFor}=require('../contribute');
const read=file=>fs.readFileSync(path.resolve(__dirname,'..',file),'utf8');

test('Reader, novelist and research suggestions support ordinary notes and object visits',()=>{
  const first=packetFor(data,'1-01',0);
  assert.equal(beginnings(first).length,3);
  assert.ok(beginnings(first).some(x=>x[1].includes('lock keeper')));
  assert.doesNotMatch(taskText(first,''),/Timbuktu|Edinburgh|branch|fork|pull request/);
  const object=data.objects.find(o=>o.id==='crane');
  const packet=packetFor(data,object.stop,7);
  packet.object=object;
  const question='I keep wondering about the workers. Who could tell their story?';
  const text=taskText(packet,question);
  for(const str of [packet.scene,question,object.url,object.question,'chapter 3','permission'])assert.ok(text.includes(str));
  assert.ok(noteText(packet,question).includes(question));
  assert.doesNotMatch(noteText(packet,question),/AGENTS|github.com\/|undefined/);
  assert.ok(taskText(null,question).includes('Ask how far'));
  assert.doesNotMatch(taskText(null,question),/undefined|null/);
  assert.equal(packetFor(data,object.stop,4),null);
});
test('The public form preserves line breaks, accents and scene, keeps the title spoiler-free and avoids truncated notes',()=>{
  const packet=packetFor(data,'4-15',4);
  const idea='A manuscript, a pair of spectacles & a question…\nWhat would Niccolò have carried? #book';
  const form=formFor(packet,idea);
  const q=new URL(form.href).searchParams;
  assert.equal(form.tooLong,false);
  assert.equal(q.get('note'),idea);
  assert.equal(q.get('template'),'reader.yml');
  assert.ok(q.get('scene').includes(packet.scene));
  assert.ok(!q.get('title').includes(packet.stop.place));
  assert.equal(new URL(formFor(null,'Hello').href).searchParams.has('scene'),false);
  const long=formFor(packet,'é'.repeat(2500));
  assert.equal(long.tooLong,true);
  assert.equal(new URL(long.href).searchParams.has('note'),false);
  for(const id of ['scene','note'])assert.match(read('.github/ISSUE_TEMPLATE/reader.yml'),new RegExp('id: '+id+'\\b'));
});

function rig(){
  const d3=require('../vendor/d3.v3.min.js'), noop=()=>{};
  let queue=[], zoom, selectedPin, clicks=0;
  const factory=()=>({addColorStop:noop});
  const context=new Proxy({
    arc(x,y,r){if(r===5.9)selectedPin={x,y};},
    lineTo(x,y){assert.ok(Number.isFinite(x)&&Number.isFinite(y));},
    measureText(s){return {width:s.length*8};},
    createLinearGradient:factory,createRadialGradient:factory
  },{get:(o,k)=>o[k]||noop});
  const canvas={clientWidth:690,clientHeight:510,style:{},getContext:()=>context,
    setPointerCapture:noop,getBoundingClientRect:()=>({left:40,top:30})};
  const box={d3,window:{devicePixelRatio:2},document:{createElement:()=>canvas},matchMedia:()=>({matches:true}),ResizeObserver:class{observe(){}},
    requestAnimationFrame:fn=>queue.push(fn),cancelAnimationFrame:noop};
  vm.runInNewContext(read('content/land.js')+'\n'+read('map-input.js')+'\n'+read('chart.js'),box);
  const chart=box.createChart(canvas,data.places,()=>clicks++,z=>zoom=z);
  const redraw=()=>{
    selectedPin=undefined;
    while(queue.length)queue.shift()();
    return {pin:selectedPin,zoom,clicks};
  };
  const evt=(p,id=1)=>({clientX:p.x+40,clientY:p.y+30,pointerId:id,button:0,pointerType:'touch'});
  const wheel=(p,delta,ctrlKey=false)=>{
    let prevented=false;
    canvas.onwheel({...evt(p),deltaY:delta,deltaMode:0,ctrlKey,preventDefault(){prevented=true;}});
    assert.equal(prevented,true);
    return redraw();
  };
  chart.set(data.events,data.events[0],false);
  return {canvas,chart,redraw,wheel,evt};
}
function closeTo(p,q,tolerance=.01){
  assert.ok(p&&q);
  assert.ok(Math.hypot(p.x-q.x,p.y-q.y)<tolerance,JSON.stringify([p,q]));
}
for(const flat of [false,true]){
  const mode=flat?'flat map':'globe';
  test(mode+' keeps the geographic point under a wheel or trackpad pinch',()=>{
    const {chart,redraw,wheel}=rig();
    chart.map(flat);
    const start=redraw();
    const step=wheel(start.pin,-140);
    assert.ok(step.zoom.factor>start.zoom.factor);
    closeTo(step.pin,start.pin);
    const pinch=wheel(start.pin,-24,true);
    closeTo(pinch.pin,start.pin);
    const back=wheel(start.pin,24,true);
    closeTo(back.pin,start.pin);
    chart.reset();
    closeTo(redraw().pin,start.pin);
  });
  test(mode+' handles a moving two-finger pinch without activating a pin',()=>{
    const {chart,canvas,redraw,evt}=rig();
    chart.map(flat);
    const {pin,zoom}=redraw();
    canvas.onpointerdown(evt({x:pin.x-35,y:pin.y},1));
    canvas.onpointerdown(evt({x:pin.x+35,y:pin.y},2));
    canvas.onpointermove(evt({x:pin.x-55,y:pin.y+4},1));
    canvas.onpointermove(evt({x:pin.x+75,y:pin.y+4},2));
    const after=redraw();
    closeTo(after.pin,{x:pin.x+10,y:pin.y+4});
    assert.ok(after.zoom.factor>zoom.factor);
    canvas.onpointerup(evt(after.pin,2));
    canvas.onpointerup(evt(after.pin,1));
    assert.equal(redraw().clicks,0);
    canvas.onpointerdown(evt(after.pin,1));
    canvas.onpointerup(evt(after.pin,1));
    assert.equal(redraw().clicks,1);
  });
  test(mode+' supports the slider, focus, projection switch and keyboard reset',()=>{
    const {chart,redraw,canvas}=rig();
    chart.map(flat);
    const start=redraw();
    chart.setZoom(100);
    assert.equal(redraw().zoom.percent,100);
    canvas.onkeydown({key:'Home',preventDefault(){}});
    closeTo(redraw().pin,start.pin);
    chart.focusPlace();
    let focused=redraw();
    closeTo(focused.pin,{x:345,y:255});
    assert.ok(focused.zoom.factor>10);
    chart.map(!flat);
    focused=redraw();
    closeTo(focused.pin,{x:345,y:255});
    assert.ok(focused.zoom.factor>10);
    chart.setZoom(0);
    assert.ok(redraw().zoom.percent<.00001);
  });
}
