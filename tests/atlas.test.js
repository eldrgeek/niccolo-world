'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const data=require('../content/atlas.json');
const {available,searchEvents,readCap}=require('../reader');
const {packetFor,taskText}=require('../contribute');
const read=file=>fs.readFileSync(path.resolve(__dirname,'..',file),'utf8');
const {books,events,places}=data;
const nonempty=s=>typeof s==='string'&&s.trim().length>0;
test('The atlas preserves eight ordered volumes and distinct permanent links',()=>{
  assert.equal(books.length,8);
  assert.deepEqual([...new Set(events.map(e=>e.book))],[1,2,3,4,5,6,7,8]);
  assert.equal(new Set(events.map(e=>e.id)).size,events.length);
  for (const [i,e] of events.entries()){
    assert.match(e.id,/^[a-z0-9]+(?:-[a-z0-9]+)+$/);
    assert.ok(Number.isInteger(e.book)&&e.book>=1&&e.book<=8);
    if(i)assert.ok(e.book>=events[i-1].book);
    assert.ok((Number.isInteger(e.chapter)&&e.chapter>0)||(e.chapter==='Epilogue'&&e.book===8));
    assert.ok(nonempty(e.note)&&nonempty(e.date));
    assert.ok(['compilation','web','contributor'].includes(e.source));
    if(e.source==='contributor')assert.ok(e.url&&nonempty(e.credit));
    assert.ok(Object.hasOwn(places,e.place),e.place);
    assert.equal(new URL(e.url||books[e.book-1].timeline).protocol,'https:');
  }
  for(const b of books){
    assert.ok(nonempty(b.title)&&nonempty(b.period)&&nonempty(b.plate));
    assert.equal(new URL(b.timeline).protocol,'https:');
  }
});
test('Coordinates fit the chart, and regions and aliases are explicit',()=>{
  for(const [name,p] of Object.entries(places)){
    assert.ok(nonempty(name)&&Number.isFinite(p.lon)&&Math.abs(p.lon)<=180);
    assert.ok(Number.isFinite(p.lat)&&Math.abs(p.lat)<=84);
    if(p.regional!==undefined)assert.equal(typeof p.regional,'boolean');
    if(p.also)assert.ok(nonempty(p.also));
  }
  assert.equal(places.Sevigny.regional,true);
});
test('Book limits, search and single-scene AI exports stay in sync',()=>{
  assert.equal(readCap(null),8);assert.equal(readCap('0'),0);
  for(let cap=0;cap<=8;cap++){
    const list=available(data,cap);
    assert.equal(list.length,searchEvents(list,places,0,'').length);
    assert.ok(list.length>0);
    for(const e of events){
      const packet=packetFor(data,e.id,cap);
      assert.equal(!!packet,list.includes(e));
      if(packet){
        assert.equal(packet.stop,e);
        assert.equal(packet.reference,e.url||books[e.book-1].timeline);
        assert.equal(packet.scene.split('=').pop(),e.id);
        assert.ok(!('events' in packet));
        assert.match(taskText(packet,'Check a date'),/AGENTS\.md/);
      }
    }
  }
  const first=available(data,0);
  assert.ok(first.every(e=>e.book===1&&e.chapter===1));
  assert.equal(searchEvents(first,places,0,'Timbuktu').length,0);
  assert.ok(searchEvents(events,places,7,'gdansk 1474').length>0);
  assert.equal(packetFor(data,'#unknown',8),null);
});
test('Web continuations and the undated epilogue have explicit provenance',()=>{
  for(const e of events.filter(e=>e.source!=='contributor'&&(e.book===4&&e.chapter>21||e.book===6&&e.chapter>35))){
    assert.equal(e.source,'web');
    if(e.book===6)assert.ok(e.url);
  }
  assert.doesNotMatch(events.find(e=>e.chapter==='Epilogue').date,/\d{4}/);
});
test('Every script control has a unique HTML target',()=>{
  for(const [page,js,lookup] of [['atlas.html','reader.js',/\$\('([^']+)'\)/g],['contribute.html','contribute.js',/\bel\('([^']+)'\)/g]]){
    const html=read(page), ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(new Set(ids).size,ids.length);
    for(const [,id] of read(js).matchAll(lookup))assert.ok(ids.includes(id),id);
    for(const [,file] of html.matchAll(/(?:src|href)="([a-z][^":]+\.(?:html|css|js|json|txt))(?:\?[^"]*)?"/g))assert.ok(read(file).length>0,file);
  }
});
test('Both projections, local zoom and the dividers run with the bundled land data',()=>{
  const d3=require('../vendor/d3.v3.min.js');
  let paths=0,queue=[];
  const noop=()=>{};
  const factory=()=>({addColorStop:noop});
  const context=new Proxy({
    lineTo(x,y){assert.ok(Number.isFinite(x)&&Number.isFinite(y));paths++;},
    measureText(s){return {width:s.length*8};}, createLinearGradient:factory,createRadialGradient:factory
  },{get:(o,k)=>o[k]||noop});
  const canvas={clientWidth:370,clientHeight:417,getContext:()=>context};
  const box={d3,window:{},document:{createElement:()=>canvas},matchMedia:()=>({matches:true}),ResizeObserver:class{observe(){}},
    requestAnimationFrame:fn=>queue.push(fn),cancelAnimationFrame:noop};
  vm.runInNewContext(read('content/land.js')+'\n'+read('map-input.js')+'\n'+read('chart.js'),box);
  const chart=box.createChart(canvas,places,noop);
  const draw=()=>{paths=0;while(queue.length)queue.shift()();assert.ok(paths>0);};
  chart.set(events,events[0],false);draw();
  chart.map(true);draw();chart.map(true,true);draw();
  chart.map(true,false,['Sluys','Timbuktu']);draw();
  chart.map(false);chart.set(available(data,0),events[0],false);chart.magnify(1.5);draw();
});
test('Museum objects are sourced, linked to visible scenes and cover all eight volumes',()=>{
  assert.equal(new Set(data.objects.map(o=>o.id)).size,data.objects.length);
  const bookSet=new Set();
  for(const object of data.objects){
    assert.match(object.id,/^[a-z0-9-]+$/);
    assert.equal(new URL(object.url).protocol,'https:');
    for(const k of ['title','date','collection','text','question'])assert.ok(nonempty(object[k]));
    const scene=events.find(e=>e.id===object.stop);
    assert.ok(scene);
    bookSet.add(scene.book);
  }
  assert.equal(bookSet.size,8);
  for(let cap=0;cap<=8;cap++)assert.ok(data.objects.some(o=>available(data,cap).some(e=>o.stop===e.id)));
});

test('The introduction keeps old bookmarks and reader notes pointing at the atlas',()=>{
  const home=read('index.html');
  for(const file of ['atlas.html','damme.html','contribute.html','welcome.css']){
    assert.ok(home.includes('href="'+file+'"') && read(file).length>0,file);
  }
  let onHashChange;
  const redirects=[];
  const location={hash:'',search:'',replace:url=>redirects.push(url)};
  const window={addEventListener:(name,fn)=>{if(name==='hashchange')onHashChange=fn;}};
  const script=home.split('<script>')[1].split('</script>')[0];
  const visit=()=>vm.runInNewContext(script,{location,window,URLSearchParams});
  visit();
  location.hash='#letter';
  onHashChange();
  assert.deepEqual(redirects,[]);
  location.hash=new URL(packetFor(data,'1-01',0).scene).hash;
  onHashChange();
  assert.equal(redirects.pop(),'atlas.html#stop=1-01');
  location.search='?via=group';
  location.hash='#stop='+events.at(-1).id;
  visit();
  assert.equal(redirects.pop(),'atlas.html?via=group'+location.hash);
});
