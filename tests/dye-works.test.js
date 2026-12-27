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
function room(width=340,hash='',search='?stop=1-01'){
  class Element {
    children=[];dataset={};style={};hidden=false;attrs={};offsetHeight=26;offsetWidth=85;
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
  const nodes=new Map([...html.matchAll(/\sid="([^"]+)"/g)].map(m=>[m[1],new Element()]));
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
  const scripts=[...html.matchAll(/<script defer src="([^"]+)"/g)].map(m=>read(m[1].split('?')[0]));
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
