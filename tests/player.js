// Black-box player. Its only input is the serialized projection and solver.
// Does not import the generator, game reducer, hint mechanism or evaluator.
import {solve} from '../engine/solve.js';
import assert from 'node:assert/strict';

export function nextAction(game,preferLast=false) {
  const actions=game.spots.filter(p=>!p.done&&(p.type==='pickup'||p.ready));
  const select=xs=>preferLast?xs.at(-1):xs[0];
  const spot=select(actions);
  if(game.recovery!==undefined) return game.location===game.recovery?
    {cmd:'recover'}:{cmd:'go',id:game.recovery};
  if(!spot) {
    const dest=select(game.rooms.filter(r=>r.available&&r.playable>0));
    assert(dest&&dest.id!==game.location,'No visible way forward');
    return {cmd:'go',id:dest.id};
  }
  if(spot.type==='pickup') return {cmd:'take',id:spot.id};
  const choices=solve(spot.board);
  assert.equal(choices.length,1,'A puzzle must have exactly one public solution');
  return {cmd:'try',id:spot.id,choice:choices[0]};
}

export async function playOverHTTP(url,config,preferLast=false) {
  let calls=0,bytes=0;
  const post=async (path,body,token)=>{
    const headers={'Content-Type':'application/json'};
    if(token) headers['X-Case-Token']=token;
    const response=await fetch(url+path,{method:'POST',headers,body:JSON.stringify(body)});
    const raw=await response.text();
    calls++;bytes+=Buffer.byteLength(raw);
    assert(response.ok,'HTTP '+response.status+' '+(response.ok?'':raw));
    assert(!/"(?:solution|correct|secret|expected|answers?|history|gives|roster)"\s*:/i.test(raw),'Private state in a response');
    return JSON.parse(raw);
  };
  const start=await post('/api/start',config);
  let {token,game}=start;
  assert(game.revision===0&&game.inventory.length===0&&!game.journal.length&&!game.hintCount&&!game.mistakes&&!game.ending);
  assert(game.rooms[0].playable>0,'No starting lead');
  const solved=[],modes=[],kinds=new Set(),visited=new Set();
  let branchPoints=0,found=0,moves=0;
  for(let turn=0;turn<65&&!game.ending;turn++) {
    assert.equal(game.revision,turn);
    visited.add(game.location);
    if(game.rooms.reduce((n,r)=>n+r.playable,0)>1) branchPoints++;
    const action=nextAction(game,preferLast);
    if(action.cmd==='try') {
      const obj=game.spots.find(p=>p.id===action.id);
      assert(config.kinds.includes(obj.board.kind));
      solved.push(action.id);
      modes.push(obj.board.mode);
      kinds.add(obj.board.kind);
    } else if (action.cmd==='take') found++;
    else if (action.cmd==='go') moves++;
    const result=await post('/api/play',{...action,revision:game.revision},token);
    if(action.cmd==='try') assert.equal(result.event.type,'found','Server disagrees with independent player');
    game=result.game;
  }
  assert(game.ending&&game.journal.length===game.total,'Missing ending');
  assert(game.mistakes===0&&!game.hintCount);
  assert.equal(visited.size,game.rooms.length,'An entire room was bypassed');
  assert.deepEqual([...kinds].sort(),[...config.kinds].sort());
  assert.equal(modes.length,game.total);
  return {calls,bytes,branchPoints,found,moves,modes,solved,story:JSON.stringify([game.journal,game.ending])};
}
