import test from 'node:test';
import assert from 'node:assert/strict';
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
  for(const rows of Object.values(places)){
    assert.equal(rows.trim().split('\n').length,10);
    for(const row of rows.trim().split('\n')){
      assert.equal(row.split('|').filter(x=>x.trim()).length,15,row.slice(0,25));
      assert.doesNotMatch(row,/\b(?:gore|corpse|murder\w*|dead|blood\w*|kill\w*|naked|nude|porn\w*|sexual\w*|gun|weapon\w*|stab(?:s|bed|bing)?|shoot\w*|horror|violent|die[ds]?)\b/i);
    }
  }
  for(const v of venues){
    assert.match(v.id,/^[a-z]{2,12}$/);
    assert(plans[v.plan]);
    assert.equal(new Set(v.staff).size,5);
    assert.equal(new Set([v.entry,...v.rooms.map(x=>x.name)]).size,6,v.id);
    assert(v.rooms.every(x=>x.interior&&x.name.length>3));
    assert(v.sense.endsWith('.')&&v.coda.endsWith('.')&&v.detail.endsWith('.'),v.id);
    assert.deepEqual(Object.keys(atlas.find(q=>q.id===v.id)),['id','name','locale','family']);
  }
});
