// Black-box player. Its only input is the serialized projection and solver.
// Does not import the generator, game reducer, hint mechanism or evaluator.
import {exploreGame} from './explorer.js';
import {solve} from '../engine/solve.js';
import assert from 'node:assert/strict';

export function nextAction(game,preferLast=false) {
  if(!game.journal)return {cmd:'inspect',id:game.spots[0].id};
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

const families={
  keys:'register ring imprint cupboard ward split pins aperture floret ringline boltbank keytrail keywheel',
  objects:'dust toolkit hollow slide rake slider lookingglass lining powder lantern compass threadpath shifted',
  paper:'postcard tear carbon patch fold panorama folios overprint cyanotype binding insets flipbook washes',
  logic:'manifest cabinets donor certify dispute hooks alibi roster table credit circuit chain relief photoqueue badges shifts crews routing counterfoils testimony parcels',
  maps:'trail sight missing sweep docket porter skyline mirrors compassrose alley drains awning banquette crossing',
  order:'latches relay tubes braid sorter procedure pulleys barrel hoppers rails paddles grilles carousel interchange',
  words:'acrostic wheel stencil telegram ribbon typecase proof cancellation flags weave carriage compounds punchcard',
  numbers:'freight weigh ledger clockwork scale postage cordial connections gearing tesserae till ribboncut reminders'
};
export async function playOverHTTP(url,config,preferLast=false) {
  let calls=0,bytes=0,found=0,moves=0,leaves;
  const solved=[],visited=new Set(),kinds=new Set();
  const post=async (path,body,token)=>{
    const headers={'Content-Type':'application/json'};
    if(token)headers['X-Case-Token']=token;
    const response=await fetch(url+path,{method:'POST',headers,body:JSON.stringify(body)});
    const raw=await response.text();
    calls++;bytes+=Buffer.byteLength(raw);
    if(response.status===409&&body.cmd==='go')return {error:'closed'};
    assert(response.ok,'HTTP '+response.status+' '+(response.ok?'':raw));
    assert(!/"(?:solution|correct|secret|expected|answers?|history|gives|roster|missing|ready|passAt|hints|playable)"\s*:/i.test(raw),'Private state in a response');
    const data=JSON.parse(raw);
    if(preferLast&&data.game){data.game.spots.reverse();data.game.rooms.reverse();}
    return data;
  };
  const {token,game}=await post('/api/start',config);
  assert(!game.revision&&!game.inventory.length&&!game.ending&&!game.focus);
  const player=exploreGame(game);
  let move=player.next();
  while(!move.done){
    const a=move.value;
    if(a.cmd==='recover'){
      const state=await post('/api/play',{cmd:'journal',revision:a.revision},token);
      leaves=state.event.leaves.sort((a,b)=>a.time.localeCompare(b.time));
      a.revision++;
    }
    const response=await post('/api/play',a,token);
    if(a.cmd==='try'){assert.equal(response.event.type,'opened');solved.push(a.id);}
    if(a.cmd==='take')found++;
    if(a.cmd==='go'&&!response.error)moves++;
    if(response.game)visited.add(response.game.location);
    move=player.next(response);
  }
  const {modes,game:end}=move.value;
  assert(end.ending&&leaves.length===solved.length);
  assert.equal(visited.size,game.rooms.length);
  for(const m of modes)kinds.add(Object.keys(families).find(k=>families[k].split(' ').includes(m)));
  assert.deepEqual([...kinds].sort(),[...config.kinds].sort());
  return {calls,bytes,found,moves,modes,solved,story:JSON.stringify([leaves,end.ending])};
}
