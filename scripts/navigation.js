/*
 * Differential test of the reduced state-space validator against the game.
 *
 * Explore room, collected-item and puzzle-state transitions via the actual
 * reducer. The only inputs for choosing actions are public views. Merge moves
 * differing only in order, visit badges, revision, hints or failed guesses,
 * which cannot change the legal moves. Keep every loose-item subset and room.
 */
import assert from 'node:assert/strict';
import {readFileSync, writeFileSync} from 'node:fs';
import {begin, view, play} from '../engine/play.js';
import {generate} from '../engine/generate.js';
import {solve} from '../engine/solve.js';

function exploreGame(cfg) {
  const initial=begin(generate(cfg));
  const nodes=[], seen=new Map(), bySolveSet=new Map(), moves=new Map();
  let edges=0, finish=0;
  const admission=(s,g)=>{
    const solved=[...s.solved].sort().join('.');
    const key=[g.location,solved,[...s.bag].sort().join('.'),s.closed].join('/');
    if(seen.has(key)) return seen.get(key);
    assert(nodes.length<100000,'State budget exhausted');
    const node={s,g,solved,incoming:[],winning:false};
    nodes.push(node);
    seen.set(key,node);
    if(!bySolveSet.has(solved)) bySolveSet.set(solved,new Set());
    return node;
  };
  admission(initial,view(initial));
  const winners=new Set();
  for(const node of nodes) {
    const {s,g,solved}=node;
    assert.equal(g.journal.length,s.solved.size);
    assert.equal(g.recovery!==undefined,g.journal.length===g.total,'wrong recovery boundary');
    if(g.ending) {
      assert(s.closed && g.journal.length===g.total);
      assert(g.rooms.every(room=>room.remaining===0),'A clue can be skipped');
      finish++;
      winners.add(node);
      continue;
    }
    const next=action=>{
      const copy={...s,bag:new Set(s.bag),solved:new Set(s.solved),visited:new Set(s.visited),hints:new Map(s.hints)};
      const result=play(copy,{...action,revision:g.revision});
      assert.notEqual(result.event.type,'retry');
      const dest=admission(copy,result.game);
      dest.incoming.push(node);
      edges++;
      if(action.cmd==='try') {
        assert.notEqual(dest.solved,solved);
        bySolveSet.get(solved).add(dest.solved);
      } else assert.equal(dest.solved,solved);
    };
    // The UI permits express travel to any connected room. Check that each
    // such room can also be reached by walking the actual open doors.
    const here=g.rooms[g.location], walk=new Set([g.location]);
    for(const room of walk) {
      for(const id of g.rooms[room].doors) if(g.rooms[id].available) walk.add(id);
    }
    assert.equal(walk.size,g.rooms.filter(x=>x.available).length);
    for(const id of here.doors) if(g.rooms[id].available) next({cmd:'go',id});
    for(const spot of g.spots) {
      if(spot.done) continue;
      if(spot.type==='pickup') next({cmd:'take',id:spot.id});
      else if(spot.ready) {
        if(!moves.has(spot.id)) {
          const proposals=solve(spot.board);
          assert.equal(proposals.length,1);
          moves.set(spot.id,proposals[0]);
        }
        next({cmd:'try',id:spot.id,choice:moves.get(spot.id)});
      }
    }
    if(g.location===g.recovery) next({cmd:'recover'});
    // Only links between states are needed for the reverse traversal.
    node.s=null;node.g=null;
  }
  assert.equal(finish,1);
  for(const final of winners) for(const parent of final.incoming) winners.add(parent);
  assert.equal(winners.size,seen.size,'Accessible progress state cannot reach the conclusion');
  const ways=new Map();
  function count(solved) {
    if(ways.has(solved)) return ways.get(solved);
    const more=bySolveSet.get(solved);
    const n=more.size?[...more].reduce((sum,k)=>sum+count(k),0):1;
    ways.set(solved,n);
    return n;
  }
  return {states:seen.size,edges,subsets:bySolveSet.size,orders:count('')};
}

const rows=readFileSync('reports/fingerprints.csv','utf8').trim().split('\n').slice(1);
const quick=process.argv.includes('--quick');
const summary={games:0,states:0,transitions:0,maxStates:0,solvedSubsets:0,orders:0};
for(const [i,row] of rows.entries()) {
  if(quick && i%47!==0) continue;
  const [seed,,level,length,kinds,states,,orders]=row.split(',');
  try {
    const result=exploreGame({seed,level,length,kinds:kinds.split('+')});
    assert.equal(result.subsets,Number(states),'disagree on reachable subsets');
    assert.equal(result.orders,Number(orders),'disagree on available puzzle orders');
    summary.games++;
    summary.states+=result.states;
    summary.maxStates=Math.max(summary.maxStates,result.states);
    summary.transitions+=result.edges;
    summary.solvedSubsets+=result.subsets;
    summary.orders+=result.orders;
  } catch(err) {console.error('Navigation failed at',seed);throw err;}
  if(summary.games%500===0) console.log('Verified movement and collection in',summary.games,'games');
}
const json=JSON.stringify(summary,null,2);
console.log(json);
if(!quick&&process.argv.includes('--save')) writeFileSync('reports/navigation.json',json+'\n');
