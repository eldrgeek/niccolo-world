// Exercise the UI logic without a browser or third-party packages.
// This intentionally checks state and output, not CSS or native controls.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const dir = require('node:path').resolve(__dirname,'..');
const read = name => fs.readFileSync(dir+'/'+name,'utf8');
const html=read('damme.html');

function screen() {
  const dom=new Map();
  function add(id){
    const el={hidden:false,innerHTML:'',attributes:{},setAttribute(k,v){this.attributes[k]=v},
      insertAdjacentHTML(where,s){this.innerHTML+=s},querySelector(){return {focus(){}}},focus(){},showModal(){this.open=true}};
    dom.set(id,el);
    return el;
  }
  const nodes=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(nodes).size,nodes.length);
  nodes.forEach(add);
  function get(id) {
    if(!dom.has(id)) {
      assert.ok(dom.get('text').innerHTML.includes('id="'+id+'"'),id+' is present');
      add(id);
    }
    return dom.get(id);
  }
  const env={document:{getElementById:get,addEventListener(){}},matchMedia:()=>({matches:false})};
  vm.runInNewContext(read('content/dispatch.js')+'\n'+read('map-input.js')+'\n'+read('lock-map.js')+'\n'+read('app.js'),env);
  return {get,go:env.act,read:()=>get('panel').innerHTML,cap:n=>get('chapter').onchange({target:{value:String(n)}})};
}
test('Rider and boat, going back to the lock and examining a port',()=>{
  const {get,go,read,cap}=screen();
  assert.match(read(),/Follow the/);
  go('rider');go('next');go('inside');
  assert.match(read(),/Hold the men/);
  assert.equal(get('message').attributes.visibility,'visible');
  assert.equal(get('freight').attributes.visibility,'hidden');
  go('above');go('place0');assert.match(read(),/caravel/);
  cap(0);assert.doesNotMatch(read(),/caravel/);
  go('resume');go('next');assert.match(read(),/unrolled/);
  go('compare');go('inside');assert.match(read(),/sent them off/);
  assert.equal(get('message').attributes.visibility,'hidden');
  assert.equal(get('road').attributes.visibility,'hidden');
  go('next');assert.match(read(),/no one here/);
  go('visit');assert.doesNotMatch(read(),/bath/);assert.ok(get('mapBox').hidden);
});
test('History-only mode excludes the chapter in sources and research prompts',()=>{
  const {get,cap}=screen();
  get('evidence').onclick();assert.match(get('text').innerHTML,/Julius/);
  get('build').onclick();assert.match(get('ask').value,/1459/);
  get('draft').oninput({target:{value:'Question about the bath'}});
  cap(0);get('evidence').onclick();assert.doesNotMatch(get('text').innerHTML,/Julius|bath/);
  get('build').onclick();assert.doesNotMatch(get('ask').value+get('draft').value,/Julius|bath/);
  cap(1);get('build').onclick();assert.equal(get('draft').value,'Question about the bath');
});
test('The tour includes comparisons and a way in for a contributor',()=>{
  const {get,cap}=screen();
  get('vision').onclick();
  assert.match(get('text').innerHTML,/Hidden Florence/);
  assert.match(get('text').innerHTML,/Dossiers/);
  cap(0);get('vision').onclick();
  assert.doesNotMatch(get('text').innerHTML,/Dossiers/);
  get('join').onclick();
  assert.match(get('text').innerHTML,/Draft a contribution/);
});
test('The Damme map enlarges, follows the selected port and resets to the full route',()=>{
  const {go,get}=screen();
  const box=()=>get('map').attributes.viewBox.split(' ').map(Number);
  go('chart');
  get('lockIn').onclick();
  assert.ok(box()[2]<640);
  const left=box()[0];
  go('place0');
  assert.ok(box()[0]>left);
  get('lockZoom').value='4';
  get('lockZoom').oninput();
  assert.equal(box()[2],160);
  get('lockReset').onclick();
  assert.deepEqual(box(),[0,0,640,510]);
});
