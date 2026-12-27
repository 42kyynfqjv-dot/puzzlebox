import test from 'node:test';
import assert from 'node:assert/strict';
import {incidents} from '../engine/second/incidents.js';
import {places} from '../engine/second/places.js';
import {plans,venues,venueById,atlas} from '../engine/second/catalog.js';

test('every abridged plan connects through walls or stairs',()=>{
  for(const path of Object.values(plans)){
    assert.equal(path.length,6);
    assert.equal(new Set(path).size,6);
    path.forEach((cell,i)=>{
      assert.match(cell,/^[0-2][0-2][01]$/);
      if(i) assert(path.slice(0,i).some(c=>[...cell].reduce((a,x,j)=>a+Math.abs(x-c[j]),0)===1),cell);
    });
  }
});

test('review every location, avoid unsafe subjects, and expose only its address',()=>{
  assert.equal(venueById.size,venues.length);
  assert.equal(venues.length,100);
  for(const t of ['name','piece','occasion','coda','detail','job','sense']){
    assert.equal(new Set(venues.map(v=>v[t])).size,venues.length,t);
  }
  assert.equal(incidents.size,venues.length);
  for(const field of ['title','start','end','cause'])assert.equal(new Set([...incidents.values()].map(q=>q[field])).size,venues.length);
  for(const rows of Object.values(places)){
    assert.equal(rows.trim().split('\n').length,10);
    for(const row of rows.trim().split('\n')){
      assert.equal(row.split('|').filter(x=>x.trim()).length,15,row.slice(0,25));
      assert.doesNotMatch(row,/\b(?:gore|corpse|murder\w*|dead|blood\w*|kill\w*|naked|nude|porn\w*|sexual\w*|gun|weapon\w*|stab(?:s|bed|bing)?|shoot\w*|horror|violent|die[ds]?)\b/i);
    }
  }
  for(const v of venues){
    const local=incidents.get(v.id);
    assert.equal(local.id,'local-'+v.id);
    assert(local.title&&local.cause&&local.wrap&&local.start.endsWith('.')&&local.end.endsWith('.'));
    assert.doesNotMatch(Object.values(local).join(' '),/\b(?:gore|corpse|murder\w*|dead|blood\w*|kill\w*|naked|nude|porn\w*|sexual\w*|gun|weapon\w*|stab\w*|shoot\w*|horror|violent|die[ds]?)\b/i);
    assert.match(v.id,/^[a-z]{2,12}$/);
    assert(plans[v.plan]);
    assert.equal(new Set(v.staff).size,5);
    assert.equal(new Set([v.entry,...v.rooms.map(x=>x.name)]).size,6,v.id);
    assert(v.rooms.every(x=>x.interior&&x.name.length>3));
    assert(v.sense.endsWith('.')&&v.coda.endsWith('.')&&v.detail.endsWith('.'),v.id);
    assert.deepEqual(Object.keys(atlas.find(q=>q.id===v.id)),['id','name','locale','family']);
  }
});

import {random} from '../engine/random.js';
import {dependencies} from '../engine/layout.js';
import {arrange,walk} from '../engine/second/building.js';
test('every building can host every case size without impossible stairs or lost sources',()=>{
  for(const v of venues)for(const d of [0,1,2])for(let n=3;n<=10;n++){
    const rng=random(v.id+'-'+d+'-'+n);
    const parents=dependencies(rng,n,d),{rooms,positions,loose}=arrange(rng,v,parents,d);
    assert.equal(positions.length,n);
    const before=x=>rooms.filter(a=>a.pass===null||a.pass<x).map(a=>a.id);
    for(const a of rooms){
      const i=positions.indexOf(a.id);
      assert(i!==-1&&before(i).includes(a.id));
      assert(a.doors.length>0&&a.doors.every(b=>rooms[b].doors.includes(a.id)));
      assert(positions.filter(j=>j===a.id).length+loose.filter(x=>x.room===a.id).length<=4);
      if(/Loft|Upper|Attic/.test(a.name))assert.equal(a.z,1,a.name);
      const path=walk(rooms,0,a.id);
      assert(path[0]===0&&path.at(-1)===a.id&&path.length<=rooms.length);
      assert(path.every((j,k)=>!k||rooms[j].doors.includes(path[k-1])));
    }
    loose.forEach(x=>assert(before(x.target).includes(x.room)));
  }
});
