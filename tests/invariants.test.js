import test from 'node:test';
import assert from 'node:assert/strict';
import {generate} from '../engine/generate.js';
import {count, normalize, KINDS, LEVELS, LENGTHS} from '../engine/settings.js';
import {validate,explore} from '../engine/validate.js';
import {solve} from '../engine/solve.js';
import {begin,view,play} from '../engine/play.js';
import {nextAction} from './player.js';
import {canonical,fingerprints} from '../scripts/fingerprint.js';
import {random,range} from '../engine/random.js';

const cfg={kinds:Object.keys(KINDS),seed:'OSPREY',level:'expert',length:'long'};
const asPublic=v=>JSON.parse(JSON.stringify(v));
const attempt=(s,extra)=>play(s,{revision:s.revision,...extra});
const chosen=(c)=>Object.keys(KINDS).filter((_,i)=>c>>i&1);

test('all 255 nonempty subsets constrain every challenge and are independently playable',()=>{
  for(let mask=1;mask<256;mask++) {
    const config={kinds:chosen(mask),length:Object.keys(LENGTHS)[mask%3],level:LEVELS[Math.floor(mask/3)%3],seed:'CHECK-'+mask};
    const w=generate(config),s=begin(w), encountered=[];
    assert.equal(w.puzzles.length,count(config));
    assert(view(s).rooms[0].playable>0);
    const modesPerKind={};
    for(let steps=0;steps<64&&!s.closed;steps++) {
      const page=asPublic(view(s));
      assert.equal(page.revision,steps);
      const move=nextAction(page,mask%2);
      if(move.cmd==='try') {
        const b=page.spots.find(x=>x.id===move.id).board;
        (modesPerKind[b.kind]??=[]).push(b.mode);
        encountered.push(b.kind);
      }
      const {event}=attempt(s,move);
      assert.notEqual(event.type,'retry','accepted solution failed on '+config.seed);
    }
    assert.equal(s.closed,true,config.seed);
    assert.equal(s.visited.size,w.rooms.length);
    assert.deepEqual([...new Set(encountered)].sort(),[...config.kinds].sort());
    for(const modes of Object.values(modesPerKind)) {
      if(modes.length>=3) assert(new Set(modes).size>=3);
    }
  }
});
test('the same seed, selections and settings completely reproduce a world',()=>{
  const a=generate(cfg), b=generate({...cfg,kinds:[...cfg.kinds].reverse(),seed:'osprey'});
  assert.deepEqual(a,b);
  assert.notDeepEqual(a,generate({...cfg,seed:'OSPREY-2'}));
  assert.equal(normalize(cfg).seed,'OSPREY');
});
test('invalid and empty choices cannot select a hidden default',()=>{
  for(const change of [{kinds:[]},{kinds:['logic','logic']},{kinds:['prototype']},{kinds:['toString']},
    {kinds:null},{kinds:[['maps']]},{seed:'bad seed'},{seed:''},{seed:'A'.repeat(33)},
    {seed:'<img>'},{seed:51},{seed:'𝓪'},{level:'hard'},{length:'__proto__'},{v:'999'}])
    assert.throws(()=>generate({...cfg,...change}));
});
test('an in-progress game rejects blind attempts, wrong rooms, early endings and forged moves',()=>{
  const w=generate(cfg),s=begin(w),g=w.puzzles[w.goal],before=asPublic(view(s));
  const locked=w.rooms.find(r=>r.gate);
  for(const m of [
    {cmd:'recover'},{cmd:'go',id:locked.id},{cmd:'go',id:'0'},{cmd:'go',id:1024},
    {cmd:'try',id:g.id,choice:g.expected},{cmd:'hint',id:g.id},{cmd:'win'},
    {cmd:'take',id:g.need[0]},{cmd:'take',id:w.items.find(x=>x.from!==null).id},
    {cmd:'go',id:1,revision:12}
  ]) {
    assert.throws(()=>attempt(s,m));assert.deepEqual(asPublic(view(s)),before);
  }
  assert(!before.ending&&!before.journal.length&&!before.inventory.length);
  assert(!JSON.stringify(before).includes(w.history.ending.returnText));
});
test('mistakes and hints are local, bounded and recoverable. A completed game is immutable',()=>{
  const w=generate(cfg),a=begin(w),b=begin(w),initial=view(b);
  let spot;
  while(!(spot=view(a).spots.find(x=>x.ready&&!x.done))) attempt(a,nextAction(asPublic(view(a))));
  const {id,board}=spot,expected=solve(board)[0];
  for(const invalid of [[],[true],['1'],[1,1],[-1],[board.options.length],null,{},[1.5]]) {
    const revision=a.revision;
    assert.throws(()=>attempt(a,{cmd:'try',id,choice:invalid}));
    assert.equal(a.revision,revision);
  }
  const alt=(expected[0]+1)%board.options.length;
  const choice=board.selection==='series'?[expected[1],expected[0],...expected.slice(2)]:[alt];
  assert.equal(attempt(a,{cmd:'try',id,choice}).event.type,'retry');
  assert.equal(a.solved.size,0);assert.equal(a.mistakes,1);
  for(let n=1;n<=3;n++) {
    const {game}=attempt(a,{cmd:'hint',id});
    assert.equal(game.hintCount,n);
    assert.equal(game.spots.find(x=>x.id===id).hints.length,n);
  }
  assert.throws(()=>attempt(a,{cmd:'hint',id}));
  const success={cmd:'try',id,choice:expected};
  assert.equal(attempt(a,success).event.type,'found');
  assert.throws(()=>attempt(a,success));
  for(let i=0;i<65&&!a.closed;i++)attempt(a,nextAction(asPublic(view(a))));
  assert(a.closed&&view(a).ending);
  assert.throws(()=>attempt(a,{cmd:'go',id:1}));
  assert.deepEqual(view(b),initial);
});
test('adversarial mutations of worlds are rejected before play',()=>{
  const bad=mutate=>{
    const w=generate(cfg);mutate(w);
    assert.throws(()=>validate(w));
  };
  bad(w=>{w.puzzles[0].expected=[-1];});
  bad(w=>{w.puzzles[0].board.kind='other';});
  bad(w=>{w.puzzles[0].room=800;});
  bad(w=>{w.puzzles[0].gives=[];});
  bad(w=>{w.puzzles[2].id=w.puzzles[1].id;});
  bad(w=>{w.rooms[0].doors=[];});
  bad(w=>{w.rooms[1].x=w.rooms[0].x;w.rooms[1].y=w.rooms[0].y;});
  bad(w=>{w.rooms[1].spots=[];});
  bad(w=>{w.history.events[0].after.custodian='nobody';});
  bad(w=>{w.history.events[2].minute=w.history.events[0].minute;});
  bad(w=>{w.history.events.at(-1).path=[];});
  bad(w=>{w.history.events.at(-1).actor='nobody';});
  bad(w=>{w.history.ending.explanation='An unrelated explanation.';});
  bad(w=>{delete w.history.events.find(q=>q.summary.exhibit).summary.exhibit;});
  bad(w=>{w.items[0].room=-1;});
});
test('independent public solver distinguishes zero, one and several interpretations',()=>{
  const board={mode:'register',options:[{label:'One',bow:'oval'},{label:'Two',bow:'round'}],
    count:1,selection:'one',facts:[{t:'attribute',field:'bow',negative:false,values:['oval']}]};
  assert.deepEqual(solve(board),[[0]]);
  board.facts[0].values=['square'];
  assert.deepEqual(solve(board),[]);
  board.facts[0].values=['oval','round'];
  assert.deepEqual(solve(board),[[0],[1]]);
  const w=generate({...cfg,kinds:['keys']});
  const p=w.puzzles.find(p=>p.board.mode==='register');
  const copy={...p.board.options[p.expected[0]],label:'Other'};
  p.board.options.push(copy);
  assert.throws(()=>validate(w),/ambiguous/);
});
test('the reachability checker detects real cyclic locks and early exits',()=>{
  const world=generate(cfg);
  const root=world.puzzles.findIndex(p=>p.need.length===0||p.need.every(id=>world.items.find(x=>x.id===id).from===null));
  assert(root>=0);
  assert.throws(()=>explore({...world,goal:root}),/shortcut/);
  const cyclic=structuredClone(world);
  cyclic.puzzles[root].need.push('loop');
  cyclic.items.push({from:world.goal,id:'loop',to:root});
  assert.throws(()=>explore(cyclic),/cycle/);
  const locked=structuredClone(world);
  locked.rooms[1].gate='self-pass';
  locked.items.push({id:'self-pass',from:1});
  assert.throws(()=>explore(locked),/inaccessible/);
});
test('canonical fingerprints survive 100 relabellings, including equal-degree nodes',()=>{
  const colors=['r','r','a','a','b','b','c'];
  const edges=[[0,2],[0,3],[1,2],[1,3],[2,4],[3,5],[4,6],[5,6]];
  const key=canonical(colors,edges),r=random('relabel');
  for(let i=0;i<100;i++) {
    const order=r.shuffle(range(colors.length));
    const adjusted=r.shuffle(edges).map(([x,y])=>[order.indexOf(x),order.indexOf(y)]);
    assert.equal(key,canonical(order.map(x=>colors[x]),adjusted));
  }
  const bipartite=[[0,4],[0,5],[1,5],[1,6],[2,6],[2,7],[3,7],[3,4]];
  const disconnected=[[0,4],[0,5],[1,4],[1,5],[2,6],[2,7],[3,6],[3,7]];
  assert.notEqual(canonical(Array(8).fill('x'),bipartite),canonical(Array(8).fill('x'),disconnected));
  const w=generate(cfg), fp=fingerprints(w);
  w.setting.title='Cosmetic change';w.rooms.forEach(r=>r.name='room');
  w.puzzles.forEach(p=>p.board.title='name');
  assert.deepEqual(fp,fingerprints(w));
});

test('every Deduction case closes with earlier exhibits, including the three-puzzle length',()=>{
  const victories=new Set();
  for(let i=0;i<72;i++) {
    const w=generate({kinds:['logic','keys','paper'],seed:'STUB-'+i,level:LEVELS[i%3],length:'short'});
    const goal=w.puzzles[w.goal];
    assert.equal(goal.board.kind,'logic');
    victories.add(goal.board.mode);
    const records=w.history.events.slice(0,-1).map(e=>e.summary.exhibit);
    assert.equal(records.filter(Boolean).length,2);
    const g=begin(w);
    let current=view(g);
    for(let moves=0;moves<20&&current.journal.length<2;moves++) {
      assert(!current.ending&&!current.recovery);
      assert(!current.spots.some(p=>p.id===goal.id&&p.board));
      current=attempt(g,nextAction(current)).game;
    }
    assert.deepEqual(current.journal.map(r=>r.exhibit),records);
    const tampered=structuredClone(w);
    tampered.history.events[0].summary.exhibit.place='The Moon';
    assert.throws(()=>validate(tampered),/unavailable premise/);
  }
  assert.deepEqual([...victories].sort(),['cabinets','certify','donor','manifest']);
});

test('physical shortcuts, incorrect reconstructed words and contradictions in maps are rejected',()=>{
  const fixture=(key,mode)=>{
    const world=generate({...cfg,kinds:[key]});
    const station=world.puzzles.find(p=>p.board.mode===mode);
    const facts=[...station.local,...station.need.flatMap(id=>world.items.find(o=>o.id===id).facts)];
    return {world,station,board:station.board,facts};
  };
  const tubes=fixture('order','tubes');
  tubes.board.options.forEach((tile,i)=>tile.angle=tubes.station.expected[i]);
  assert.throws(()=>validate(tubes.world));
  const drawer=fixture('keys','cupboard');
  drawer.board.options.find(o=>o.label===drawer.board.target).lock=drawer.facts.find(q=>q.t==='firstKey').key;
  assert.equal(solve({...drawer.board,facts:drawer.facts})[0].length,1);
  assert.throws(()=>validate(drawer.world));
  const paper=fixture('paper','tear');
  for(const f of paper.facts) for(const slip of f.slips) slip.text=' unrelated ';
  assert.throws(()=>validate(paper.world),/unrelated torn text/);
  const map=fixture('maps','porter');
  map.board.options[0].doors=[];
  assert.throws(()=>validate(map.world),/false map/);
  const dust=fixture('objects','dust');
  for(const x of dust.board.options) x.details=dust.board.options[0].details;
  assert.throws(()=>validate(dust.world),/ambiguous/);
});

test('branch counts use distinct solve orders, with travel and automatic grants commuted',()=>{
  const root={room:0,need:[]};
  const rooms=[{doors:[],gate:null}];
  const items=[0,1,2].map(from=>({from,id:'item'+from}));
  const group={puzzles:[root,root,root,{room:0,need:items.map(x=>x.id)}],items,rooms,goal:3};
  assert.equal(explore(group).orders,6);
  const fork=structuredClone(group);
  fork.puzzles[1]={room:0,need:['item0']};
  assert.equal(explore(fork).orders,3);
  fork.puzzles[2]={room:0,need:['item1']};
  assert.equal(explore(fork).orders,1);
});
