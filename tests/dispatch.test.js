const test = require('node:test');
const assert = require('node:assert/strict');
const {dispatch,readAt} = require('../content/dispatch.js');

test('The default safe view never infers permission from a bad bookmark', () => {
  for(const cap of [0,undefined, -1, 7,'1']) {
    const rendered=readAt(cap,'rider',1);
    assert.ok(rendered.notes.every(n=>n.chapter===0));
    assert.ok(rendered.places.every(p=>p.novel===null));
    assert.doesNotMatch(JSON.stringify(rendered),/Claes|Julius|Felix|Duke|bath\b/i);
  }
});
test('The three places have a reading and a historical layer',()=>{
  const view=readAt(1,null,0);
  assert.deepEqual(view.places.map(x=>x.name),['Sluys','Damme','Bruges']);
  assert.ok(view.places.every(x=>x.novel && x.history));
  assert.equal(view.notes.find(x=>x.id==='ale').kind,'question');
});
test('By closing time, only a separate rider has warned the clerk', () => {
  for(const path of ['rider','boat']){
    const stages=[0,1,2].map(n=>readAt(1,path,n).scene);
    assert.deepEqual(stages.map(s=>s.knows),[false,path==='rider',true]);
    assert.deepEqual(stages.map(s=>s.moment),['At the lock','Closing time','At the quay']);
    assert.equal(stages[0].clerk,readAt(1,'boat',0).scene.clerk);
    for(const step of [0,1,2])assert.deepEqual(stages[step],readAt(0,path,step).scene);
  }
});
test('Documented claims have references, and all note IDs are unique',()=>{
  assert.equal(new Set(dispatch.notes.map(n=>n.id)).size,dispatch.notes.length);
  for (const note of dispatch.notes) {
    if(note.kind!=='invention')assert.ok(note.refs.length);
    for(const key of note.refs)assert.ok(new URL(dispatch.citations[key][1]).protocol==='https:');
  }
});
