import assert from 'node:assert/strict';
import test from 'node:test';
import {generate} from '../engine/generate.js';
import {KINDS} from '../engine/settings.js';
import {begin,view,play} from '../engine/quiet.js';
import {replay} from './explorer.js';
import {finale} from '../public/desk.js';

const minutes=s=>s.split(':').reduce((a,b)=>a*60+Number(b),0);
test('the closed files account for every stamp, courier leg and signature',()=>{
  const outcomes=new Map(),releases=new Set();
  const kinds=Object.keys(KINDS);
  for(let i=0;i<190;i++){
    const w=generate({v:'2',level:['gentle','classic','expert'][i%3],
      kinds:i%9===8?kinds:[kinds[i%9]],length:['short','regular','long'][Math.floor(i/3)%3],seed:'FOLD-'+i});
    const s=begin(w),{setting:spec,history:h}=w;
    const {game}=replay(view(s),a=>play(s,a),(a,r)=>{
      if(!r.game||a.cmd==='recover')return;
      assert(!r.game.ending&&!r.game.archive);
      assert(!JSON.stringify(r).includes('"timeline"'));
      if(r.game.focus?.sealed)releases.add(r.game.focus.release);
      else assert(!r.game.focus?.release);
    });
    const {timeline,paper,exhibit,stamp,clerk}=game.ending.archive;
    assert.equal(clerk,spec.courier);
    assert.equal(minutes(stamp),h.closed);
    assert.equal(exhibit,spec.venue.exhibit);
    assert.equal(timeline.length,w.puzzles.length);
    assert.equal(paper.issued,timeline.at(-1).time);
    assert.equal(paper.title,spec.object);
    assert.equal(paper.occasion,spec.venue.occasion);
    assert(paper.piece.includes(spec.venue.piece));
    assert(timeline[0].quote.includes(spec.incident.start));
    assert(timeline.at(-1).quote.includes(spec.incident.end));
    let carried=0;
    for(const [index,leaf] of timeline.entries()){
      const p=w.puzzles[index];
      assert.equal(leaf.time,p.board.stamp);
      assert.equal(leaf.place,w.rooms[p.room].name);
      assert(spec.people.some(x=>x.name===leaf.who&&x.job===leaf.job));
      assert.equal(leaf.quote,h.events[index].summary.quote);
      assert.equal(leaf.original,h.master.includes(index));
      for(const leg of leaf.receipts){
        const packet=h.trips.find(t=>t.to===index&&t.departure===minutes(leg.left));
        assert(packet);
        assert.equal(leg.author,timeline[packet.from].who);
        assert.equal(leg.carried,clerk);
        assert.equal(minutes(leg.arrived),packet.arrival);
        assert.equal(leg.original,packet.kind==='original');
        assert.deepEqual(leg.route,packet.path.map(j=>w.rooms[j].name));
        assert(minutes(leg.arrived)<minutes(leaf.time));
        carried++;
      }
    }
    assert.equal(carried,h.trips.length);
    if(h.truth){
      const p=w.puzzles.at(-1);
      const expected=p.expected.map(n=>p.board.options[n].label).sort();
      const result=paper.people?.map(x=>x.name)||[...paper.marks];
      assert.deepEqual(result.sort(),expected);
    }
    assert(!outcomes.has(spec.story)||outcomes.get(spec.story)===paper.seal);
    outcomes.set(spec.story,paper.seal);
    const html=finale(game);
    assert.match(html,/<details class="archive">/);
    assert.doesNotMatch(html,/undefined|NaN|<details open/);
  }
  assert.equal(outcomes.size,8);
  assert.equal(new Set(outcomes.values()).size,8);
  assert.equal(releases.size,8);
});
