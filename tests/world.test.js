import assert from 'node:assert/strict';
import test from 'node:test';
import {generate} from '../engine/generate.js';
import {KINDS,normalize} from '../engine/settings.js';
import {validate,explore} from '../engine/validate.js';
const input={v:'2',kinds:Object.keys(KINDS),level:'expert',length:'long',seed:'BUNTING'};

test('the seed chooses a location, selecting a location does not set the seed',()=>{
  const original=generate(input),venue=original.setting.venue.id;
  const again=generate({...input,venue});
  assert.deepEqual(original.history,again.history);
  assert.deepEqual(original.puzzles,again.puzzles);
  const other=generate({...input,venue,seed:'CITY'});
  assert.equal(other.setting.venue.id,venue);
  assert.notDeepEqual(other.history,again.history);
  assert.equal(generate({...input,length:'short',level:'gentle',kinds:['maps']}).setting.venue.id,venue);
  for(const place of [false,'toString','',true,null,{},[],'SECRET','unknown','*'])
    assert.throws(()=>normalize({...input,venue:place}));
  assert.throws(()=>normalize({...input,v:'1',venue:'garden'}));
});

test('v2 checks actual provenance, geometry, identity, reachability and evidence',()=>{
  const original=generate(input);
  for(const mutation of [
    w=>w.rooms[0].doors=[],
    w=>w.rooms[1].z+=1,
    w=>w.rooms[0].spots=[],
    w=>w.history.closed+=1,
    w=>w.history.filing.pop(),
    w=>w.history.trips[0].arrival=w.history.events[0].minute,
    w=>w.history.trips[0].path.push(1000),
    w=>w.history.trips[0].collect.push(1000),
    w=>w.history.events[1].actor='Someone else',
    w=>w.history.events[0].copies+=2,
    w=>w.history.events[2].at='unbuilt office',
    w=>w.history.events[0].sheet='counterfeit',
    w=>w.history.events[0].record='counterfeit',
    w=>w.setting.incident.id='local-wrong',
    w=>w.history.events.at(-1).summary.quote='This page has been substituted.',
    w=>w.puzzles[0].expected=[99],
    w=>w.puzzles.at(-1).need=[],
    w=>w.puzzles[0].board.kind='nonexistent',
    w=>w.items.find(x=>x.type==='evidence').facts=[],
    w=>w.items[0].room=999,
    w=>w.items[1].id=w.items[0].id,
    w=>w.puzzles.at(-1).board.options=[],
    w=>w.setting.people[1].name=w.setting.people[0].name
  ]){
    const changed=structuredClone(original);mutation(changed);
    assert.throws(()=>validate(changed),mutation.toString());
  }
  const loop=structuredClone(original);
  for(const p of loop.puzzles)p.need=['unobtainable'];
  assert.throws(()=>explore(loop),/cycle/);
  const skip=structuredClone(original);
  skip.puzzles.at(-1).need=[];skip.puzzles.at(-1).room=0;
  assert.throws(()=>explore(skip),/shortcut/);
  for(let n=0;n<50;n++){
    const w=generate({...input,seed:'AMBIGUOUS-'+n,kinds:['objects']});
    const panel=w.puzzles.find(p=>p.board.mode==='hollow');
    if(!panel)continue;
    const replacement=(panel.expected[0]+1)%panel.board.options.length;
    const opts=panel.board.options;
    opts[replacement]={...opts[panel.expected[0]],label:opts[replacement].label};
    assert.throws(()=>validate(w),/ambiguous/);return;
  }
  assert.fail('missing target for deliberate ambiguity');
});

test('all 255 mixes, contiguous coverage and independent replay',()=>{
  const modes=new Set(),categories=Object.keys(KINDS);
  for(let mask=1;mask<256;mask++){
    const kinds=categories.filter((_,j)=>(mask>>j)&1);
    const cfg={...input,kinds,seed:'MIX-'+mask};
    const world=generate(cfg);
    assert.deepEqual(new Set(world.puzzles.map(p=>p.board.kind)),new Set(kinds));
    for(const {board} of world.puzzles)modes.add(board.mode);
    const trace=structuredClone(world.history);
    world.history.events[0].actor='Changed';
    world.setting.venue.rooms[0].name='Changed';
    assert.notEqual(generate(cfg).setting.venue.rooms[0].name,'Changed');
    assert.deepEqual(generate({...cfg,kinds:kinds.reverse()}).history,trace);
    assert(world.trials<=32*world.puzzles.length);
  }
  assert.equal(modes.size,49);
});

test('a bird hide sighting card keeps the same identity at every desk',()=>{
  const w=generate({v:'2',seed:'DOLPHIN',length:'short',level:'classic',kinds:['objects','logic','maps']});
  assert.equal(w.setting.venue.id,'birds');
  const [first,next]=w.history.events;
  assert.equal(first.sheet,'sighting card');
  assert.equal(first.record,first.sheet);
  assert.match(next.summary.quote,/sighting card/);
  assert.doesNotMatch(next.summary.quote,/during cleaning|counterfoil/);
});
