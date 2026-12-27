'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const {objects,routes,sources}=require('../content/dye-works');
const html=read('dye-works.html');
test('Each workshop object reaches a sourced journey without loading the chronology',()=>{
  assert.equal(new Set(objects.map(o=>o.id)).size,objects.length);
  assert.doesNotMatch(html,/atlas\.json|reader\.js/);
  assert.match(read('index.html'),/href="dye-works.html#crystals"/);
  assert.match(read('atlas.html'),/href="dye-works.html"/);
  assert.match(html,/href="atlas.html"/);
  for(const o of objects){
    assert.ok(o.routes.length && o.routes.every(id=>routes[id]));
    assert.ok(o.at.every(v=>v>0&&v<100));
  }
  for(const [id,r] of Object.entries(routes)){
    assert.ok(objects.some(o=>o.routes[0]===id));
    assert.ok(r.note && r.period);
    assert.equal(r.stops[0].name,'Bruges');
    for(const s of r.stops){
      assert.ok(s.text&&s.name&&s.tag);
      for(const [x,y] of [s.at,...(s.via||[])])assert.ok(Math.abs(x)<180&&Math.abs(y)<90);
    }
  }
  for(const o of [...objects,...Object.values(routes)]){
    assert.ok(o.refs.length);
    for(const id of o.refs)assert.equal(new URL(sources[id][2]).protocol,'https:');
  }
});

// Exercise the actual scripts with the same small DOM technique used for the Damme pilot.
function room(width=340,hash='',search='?stop=1-01',page=html){
  class Element {
    children=[];dataset={};style={setProperty(){}};hidden=false;attrs={};offsetHeight=26;offsetWidth=85;
    setAttribute(k,v){this.attrs[k]=v;}
    getAttribute(k){return this.attrs[k];}
    append(...nodes){this.children.push(...nodes);}
    prepend(n){this.children.unshift(n);}
    replaceChildren(){this.children=[];}
    querySelector(tag){return this[tag]??=new Element();}
    focus(){}
    scrollIntoView(){}
    showModal(){this.open=true;}
  }
  const nodes=new Map([...page.matchAll(/\sid="([^"]+)"/g)].map(m=>[m[1],new Element()]));
  const get=id=>{assert.ok(nodes.has(id),id);return nodes.get(id);};
  const location={hash,search};
  get('atlas').href='atlas.html';
  const document={getElementById:get,createElement:()=>new Element(),querySelectorAll:()=>[],querySelector:()=>new Element()};
  const env={document,location,history:{pushState(a,b,tag){location.hash=tag;}},URLSearchParams,
    devicePixelRatio:1,matchMedia:()=>({matches:width<=810}),ResizeObserver:class{observe(){}},window:{addEventListener(){}}
  };
  let drawing=0;
  const ctx=new Proxy({measureText:t=>({width:t.length*8}),lineTo(x,y){
    assert.ok(Number.isFinite(x+y));drawing++;
  }},{get:(t,k)=>t[k]||(()=>{})});
  Object.assign(get('sea'),{clientWidth:width,clientHeight:Math.round(width*.75),getContext:()=>ctx});
  const scripts=[...page.matchAll(/<script defer src="([^"]+)"/g)].map(m=>read(m[1].split('?')[0]));
  vm.runInNewContext(scripts.join('\n'),env);
  return {get,location,drawn:()=>drawing};
}
test('Each marker, swatch and source panel works. Each journey returns to its object.',()=>{
  const {get,location}=room();
  assert.equal(get('atlas').href,'atlas.html#stop=1-01');
  objects.forEach((o,i)=>{
    get('pins').children[i].onclick();
    assert.equal(get('title').textContent,o.title);
    get('sources').onclick();
    assert.equal(get('citations').children.length,o.refs.length*2);
    if(o.trial){
      get('trial').onclick();assert.equal(get('result').textContent,o.trial[1]);
      get('trial').onclick();assert.equal(get('result').textContent,'');
    }
    o.routes.forEach((id,j)=>{
      get('trace').children[j].onclick();
      for(const s of routes[id].stops){
        assert.equal(get('title').textContent,s.name);
        assert.equal(get('room').hidden,true);
        get('next').onclick();
      }
      assert.equal(location.hash,'#'+o.id);
      assert.equal(get('room').hidden,false);
    });
  });
});
test('Map deep links, place controls and keyboard redraw at narrow and wide sizes',()=>{
  for(const width of [310,820]){
    const {get,drawn}=room(width,'#black/alum/3');
    assert.equal(get('title').textContent,'Port-de-Bouc');
    assert.equal(get('labels').children.length,5);
    for(const label of get('labels').children)assert.ok(parseFloat(label.style.left)<width);
    for(const key of ['+','ArrowRight','ArrowDown','-','Home']){
      const before=drawn();
      get('sea').onkeydown({key,preventDefault(){}});
      assert.ok(drawn()>before);
    }
    get('labels').children[4].onclick();
    assert.equal(get('title').textContent,'Tolfa');
    get('previous').onclick();
    assert.equal(get('title').textContent,'Civitavecchia');
    get('insideRoom').onclick();
    assert.equal(get('title').textContent,'Burgundian black');
  }
  assert.equal(room(340,'#bogus/constructor/900').get('title').textContent,objects[0].title);
});

test('The letter opens the room directly and the Atlas link works without a scene',()=>{
  assert.ok(read('index.html').includes('<a href="dye-works.html">Charetty dye works</a>'));
  for(const hash of ['', '#crystals', '#crystals/alum/5']){
    assert.equal(room(390,hash,'').get('atlas').href,'atlas.html');
  }
});

const glass=read('murano.html');
const workshop=require('../content/murano');
test('Venetian glass opens a separate room with eight objects and four sourced routes',()=>{
  assert.match(read('index.html'),/href="murano.html">Venetian glass<\/a>/);
  assert.ok(glass.includes('href="./#venetian-glass"'));
  assert.doesNotMatch(glass,/atlas\.json|reader\.js/);
  const {get,location}=room(365,'','',glass);
  assert.equal(get('atlas').href,'atlas.html');
  assert.equal(get('pins').children.length,8);
  assert.equal(get('goods').children.length,4);
  for(const [i,o] of workshop.objects.entries()){
    get('pins').children[i].onclick();
    assert.equal(location.hash,'#'+o.id);
    assert.equal(get('title').textContent,o.title);
    assert.ok(o.at.every(n=>n>0&&n<100));
    get('sources').onclick();
    assert.equal(get('citations').children.length,2*o.refs.length);
    for(const [j,key] of o.routes.entries()){
      get('trace').children[j+1].onclick();
      const r=workshop.routes[key];
      get('sources').onclick();
      for(const stop of r.stops){
        assert.equal(get('title').textContent,stop.name);
        assert.ok(get('bench').hidden);
        get('next').onclick();
      }
      assert.equal(get('title').textContent,o.title);
    }
  }
  for(const button of get('goods').children)button.onclick();
});
test('The bench works through all five stages, keyboard slider limits and bookmark entry',()=>{
  for(const width of [320,850]){
    const {get,location}=room(width,'','?stop=1-01',glass);
    assert.equal(get('atlas').href,'atlas.html#stop=1-01');
    get('make').onclick();
    for(const name of ['cut','grind','polish','fit','read']){
      assert.equal(location.hash,'#make/'+name);
      assert.ok(get('room').hidden&&get('chart').hidden&&!get('bench').hidden);
      get('sources').onclick();
      const work=get('work');
      for(let value=0;value<=work.max;value++){
        work.value=value;
        work.oninput();
        assert.doesNotMatch(get('diagram').innerHTML,/undefined|NaN|Infinity/);
        assert.ok(get('feedback').textContent.length);
        if(name==='cut'&&value===50)assert.match(get('feedback').textContent,/Clear/);
        if(name==='read'&&value===3)assert.match(work.getAttribute('aria-valuetext'),/turning a page/);
      }
      get('nextStep').onclick();
    }
    assert.equal(location.hash,'#rivet');
    assert.equal(get('room').hidden,false);
    get('steps').children[2].onclick();
    get('backStep').onclick();
    assert.equal(location.hash,'#make/grind');
    get('goMap').onclick();
    assert.equal(get('title').textContent,'Milan');
    assert.equal(get('bench').hidden,true);
    get('insideRoom').onclick();
    assert.equal(get('title').textContent,'Two rims and a rivet');
    assert.equal(room(width,'#make/read','',glass).get('title').textContent,'Send the clerk away');
    assert.equal(room(width,'#ashes/ash/2','',glass).get('title').textContent,'Alexandria');
  }
});
