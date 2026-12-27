import assert from 'node:assert/strict';
import test from 'node:test';
import {random} from '../engine/random.js';
import {time} from '../engine/history.js';
import {venues} from '../engine/second/catalog.js';
import {dependencies} from '../engine/layout.js';
import {arrange} from '../engine/second/building.js';
import {prepare,passage,closeStory} from '../engine/third/journey.js';

test('carried exhibits follow one continuous route through every house and situation',()=>{
  let moves=0,stories=0;
  const scenes=new Set(),goals=new Set();
  for(const venue of venues){
    const kinds=new Set();
    for(let i=0;i<12;i++){
      const seed='F123456ABCD-A'+i.toString(36).padStart(3,'0').toUpperCase();
      const config={seed,venue:venue.id};
      const key=seed+'/'+venue.id,d=i%3,logic=i%2===0;
      const s=prepare(config,key,d,logic);
      assert.equal(s.venue.id,venue.id);
      if(!s.mission)continue;
      const r=random(key),graph=dependencies(r,10,d),layout=arrange(r,venue,graph,d);
      const h=passage(config,key,s,layout,graph);
      const ending=closeStory({setting:s,history:h},[],time(h.closed));
      assert.equal(ending.returnText,s.mission.after);
      assert(!s.intro.includes(s.mission.object));
      assert(h.events[0].summary.quote.includes(s.mission.trace));
      assert.equal(h.events.at(-1).after,layout.positions.at(-1));
      assert.equal(ending.archive.object,s.mission.object);
      assert(ending.archive.summary.includes(h.events.at(-1).at));
      const words=JSON.stringify([s.intro,h.events.map(e=>e.summary),ending,s.mission]);
      assert(!/\bNaN\b|undefined|\[object Object\]|[<>{}]@|@|%|go to the|you need to|look around|next puzzle/i.test(words),venue.id);
      let room=0;
      for(const e of h.events){
        assert.equal(e.before,room);
        const arrivals=h.trips.filter(t=>t.to===e.i&&t.kind==='original');
        if(e.i&&e.master){
          assert.equal(arrivals.length,1);moves++;
          const path=arrivals[0].path;
          assert.equal(path[0],room);
          assert.equal(path.at(-1),e.room);
          room=e.room;
        }else assert.equal(arrivals.length,0);
        assert.equal(e.after,room);
        assert(!e.summary.quote.includes(s.mission.object),s.story+' leaked the object');
      }
      kinds.add(s.story);scenes.add(s.intro);goals.add(s.mission.action);stories++;
    }
    assert.equal(kinds.size,10);
  }
  assert.equal(stories,1000);assert(moves>2000);
  assert(scenes.size>600);assert(goals.size>200);
});
