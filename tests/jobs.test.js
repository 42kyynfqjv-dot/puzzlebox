import assert from 'node:assert/strict';
import test from 'node:test';
import {venues} from '../engine/second/catalog.js';
import {repairs} from '../engine/third/repairs.js';

const rating=/\b(gore|corpse|murder\w*|dead|blood\w*|kill\w*|naked|nude|porn\w*|sexual\w*|gun|weapon\w*|stab\w*|shoot\w*|horror|violent|die[ds]?|knife|rifle|frighten\w*)\b/i;
const parts=['piece','hinge','gear','stick','cap','glass','plate','cloth','coil'];
function complete(entries,shapes) {
  assert.equal(entries.size,100);
  assert.deepEqual([...entries.keys()].sort(),venues.map(x=>x.id).sort());
  const observed=new Set();
  for(const v of venues) {
    const entry=entries.get(v.id);
    assert.equal(entry.id,v.id);
    observed.add(entry.shape);assert(shapes.includes(entry.shape));
    for(const key of ['scene','observation','trace'])
      assert(!entry[key].toLowerCase().includes(entry.object.toLowerCase()),v.id+' '+key);
    assert(!entry.after.includes(entry.observation));
    for(const [key,limit] of Object.entries({title:36,scene:176,object:30,trace:95,observation:90,action:30,after:168})){
      const s=entry[key];
      assert(s&&s.trim()===s&&s.length<=limit,v.id+' '+key+' '+s);
      assert.doesNotMatch(s,rating);
      assert.doesNotMatch(s,/\b(undefined|todo|example)\b|[<>{}$]|look around|go to the|click on|you need to|next room|missing evidence/i);
      if(['scene','trace','observation','after'].includes(key))assert(/[.!?]$/.test(s));
    }
  }
  assert.equal(observed.size,shapes.length);
  for(const key of ['title','scene','object','trace','observation','action','after']){
    const rows=[...entries.values()].map(x=>x[key].toLowerCase());
    assert.equal(new Set(rows).size,venues.length,key);
  }
}
test('each location has a specific fault, observation, replacement and outcome',()=>{
  complete(repairs,parts);
});

import {witnesses} from '../engine/third/witnesses.js';
test('each location has a different local question with a material witness',()=>{
  complete(witnesses,['token','photo','print','cloth','book','model','view']);
  for(const key of ['title','object','scene','trace','observation','after']){
    const all=[...repairs.values(),...witnesses.values()].map(a=>a[key].toLowerCase());
    assert.equal(new Set(all).size,200,key);
  }
});
