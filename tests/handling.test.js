import test from 'node:test';
import assert from 'node:assert/strict';
import {generate} from '../engine/generate.js';
import {validate} from '../engine/validate.js';
import {begin,view,play} from '../engine/quiet.js';
import {replay} from './explorer.js';
import {desks} from '../engine/second/handling.js';
import {KINDS} from '../engine/settings.js';

const mill={v:'2',seed:'9055C704B6',kinds:['keys','maps','order'],level:'classic',length:'regular'};

test('the Whitebrook trail can be read from the public side of each receipt',()=>{
  const s=begin(generate(mill)),opening=view(s);
  assert.equal(opening.case.venue,'Whitebrook Paper Mill');
  assert.match(opening.case.intro,/signed agreement/);
  assert.doesNotMatch(JSON.stringify(opening),/wax|impression|capsule|stamp of|drawer|pass |Look around|returnNote/i);
  const prints=new Map(),records=new Map(),notes=new Set();
  const {game}=replay(opening,a=>play(s,a),(a,r)=>{
    assert(!['hint','journal'].includes(a.cmd));
    const b=r.game?.focus?.board,z=r.event?.paper;
    if(b){
      records.set(b.mode,b);
      assert(b.inscription&&!b.prompt&&!b.title);
      assert.doesNotMatch(JSON.stringify(b),/Look around|next room|go to|lift tile|removable tile|expected|correct|solution/i);
    }
    if(z?.office){
      const slip=z.returnNote;
      assert.match(slip.mark,/^(Original|Check copy) · signed loan agreement$/);
      assert(slip.returned>z.office.at);
      notes.add(z.id);
      assert(!opening.rooms.some(x=>JSON.stringify(slip).includes(x.name)));
      if(z.facts.some(q=>q.t==='view'))prints.set(z.name,slip.mark);
    }
  });
  assert.equal(notes.size,6);
  assert.equal(records.size,6);
  assert.equal(new Set(prints.values()).size,2);
  assert.deepEqual([...prints.keys()].sort(),['East view','South view']);
  assert.match(records.get('split').inscription,/two thin slots/i);
  assert.match(records.get('sight').action,/drawer/);
  assert.match(records.get('docket').inscription,/starting stamp/);
  const receipt=game.ending.archive.timeline;
  assert.deepEqual(receipt.map(x=>x.original),[true,true,true,false,true,true]);
  assert.match(receipt[0].quote,/striped wrapper/);
  assert.match(receipt[1].quote,/wax print/);
  assert.match(receipt[2].quote,/mailbag/);
  assert.match(receipt[3].quote,/check copy/);
  assert.match(receipt[4].quote,/side view/);
  assert.match(game.ending.explanation,/covers.*signed agreement.*banded case.*Drying Room/);
});

test('reject returns with wrong time, path, stock, copy, fixture or actual holder',()=>{
  const original=generate(mill);
  for(const change of [
    w=>{w.history.events[1].work.after=0;},
    w=>{w.history.events[2].work.round.reverse();},
    w=>{w.history.events[2].work.mode='sight';},
    w=>{w.history.events[3].work.storage='original';},
    w=>{w.history.events[4].work.contents.pop();},
    w=>{w.items[0].impression.mark='Check copy · corrected programme';},
    w=>{w.items[0].impression.time++;},
    w=>{w.items[0].impression.medium=['nozzle'];},
    w=>{w.items[0].impression.kind='copy';},
    w=>{w.history.events[4].work.pass=false;}
  ]){
    const w=structuredClone(original);
    change(w);
    assert.throws(()=>validate(w),/Invalid transfer/);
  }
});

test('neighboring seeds, different buildings and each mechanism preserve the chain',()=>{
  const keys=Object.keys(KINDS),seen=new Set(),buildings=new Set(),stories=new Set();
  for(let i=0;i<188;i++){
    const cfg=i<4?{...mill,seed:['9055C704B5','9055C704B7','MARIGOLD','JETTY'][i]}:
      {v:'2',seed:'PROVENANCE-'+i,kinds:i%9===8?keys:[keys[i%9]],
        level:['gentle','classic','expert'][Math.floor(i/9)%3],length:'long'};
    const w=generate(cfg),s=begin(w);
    buildings.add(w.setting.venue.id);stories.add(w.setting.story);
    const {game}=replay(view(s),a=>play(s,a),(a,r)=>{
      const b=r.game?.focus?.board;
      if(b){seen.add(b.mode);assert(b.inscription);}
      const stub=r.event?.paper?.returnNote;
      if(stub)assert.doesNotMatch(JSON.stringify(stub),/undefined|solution|go to|look around|use the|you need|must be/i);
    });
    assert(game.ending.archive.timeline.every(t=>t.fixture&&t.caption));
  }
  assert(buildings.size>=70);
  assert.equal(stories.size,8);
  assert.deepEqual([...seen].sort(),[...desks.keys()].sort());
});

test('independent records exist before the courier arrives and travel as enclosures',()=>{
  for(const seed of ['9055C704B5','JETTY']){
    const w=generate({...mill,seed}),s=begin(w);
    const entries=w.history.events.filter(e=>e.i&&!e.incoming.length);
    assert.equal(entries.length,2);
    assert.equal(new Set(entries.map(e=>e.work.document)).size,2);
    const sources=new Set();
    const {game}=replay(view(s),a=>play(s,a),(a,r)=>{
      const enclosure=r.event?.paper?.returnNote?.enclosure;
      if(enclosure)sources.add(enclosure);
    });
    for(const event of entries){
      const {document}=event.work;
      assert(sources.has(document));
      assert(game.ending.archive.timeline.some(t=>t.original&&t.quote.includes(document)));
    }
    for(const note of game.ending.archive.timeline){
      assert.doesNotMatch(note.quote,/I made a check copy|undefined|@@/);
    }
    if(seed==='JETTY'){
      assert.match(game.ending.archive.timeline.at(-1).quote,/jammed/);
      assert.match(game.ending.explanation,/message capsule had jammed/);
      assert.doesNotMatch(game.ending.explanation,/had filed/);
    }
    const broken=structuredClone(w);
    broken.items.find(x=>x.impression?.enclosure).impression.enclosure='Another document';
    assert.throws(()=>validate(broken),/enclosure/);
  }
});
