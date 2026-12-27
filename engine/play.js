import {transition} from './discovery.js';
import {UserError} from './settings.js';

export function begin(world) {
  return {
    world, location:0, bag:new Set(), solved:new Set(), visited:new Set([0]), hints:new Map(),
    revision:0, mistakes:0, closed:false
  };
}
const requireMove=(ok,reason='That action is unavailable.')=>{if(!ok) throw new UserError(reason,409);};
function accessible(s) {
  const rooms=s.world.rooms;
  const open=new Set([0]);
  for(const i of open) {
    for(const j of rooms[i].doors) if(!rooms[j].gate||s.bag.has(rooms[j].gate)) open.add(j);
  }
  return open;
}
const ready=(s,p)=>p.need.every(id=>s.bag.has(id));
const getItem=(w,id)=>w.items.find(x=>x.id===id);
function inventoryItem(w,item,includeFacts) {
  const pass=item.type==='pass';
  const room=w.rooms[pass?item.to:w.puzzles[item.to].room];
  const target=pass?room.name:w.puzzles[item.to].board.title;
  const source=item.from===null?null:w.puzzles[item.from];
  return {id:item.id,name:item.label,kind:item.kind,room:room.id,target,
    ...(includeFacts?{foundAt:item.room,source:source?.board.title}:{}),
    ...(includeFacts?{facts:item.facts}:{}),...(!pass?{station:w.puzzles[item.to].id}:{})};
}
function record(w,i) {
  const p=w.puzzles[i];
  return {id:p.id,title:p.board.title,discovery:transition(p.board.mode),...w.history.events[i].summary};
}
function spot(s,id) {
  const w=s.world,p=w.puzzles.find(x=>x.id===id);
  if(!p) {
    const item=getItem(w,id);
    return {type:'pickup',...inventoryItem(w,item,false),done:s.bag.has(id)};
  }
  const done=s.solved.has(p.id);
  const base={type:'puzzle',id,name:p.board.title,kind:p.board.kind,ready:ready(s,p),done};
  if(done) return {...base,entry:record(w,w.puzzles.indexOf(p))};
  const missing=p.need.filter(k=>!s.bag.has(k)).map(k=>{
    const item=getItem(w,k);
    return {name:item.label,room:item.room,source:item.from===null?'Look around':w.puzzles[item.from].board.title};
  });
  if(missing.length) return {...base,missing};
  const facts=[...p.local,...p.need.flatMap(k=>getItem(w,k).facts)];
  return {...base,board:{...p.board,facts},used:p.need,hints:p.hints.slice(0,s.hints.get(id)??0)};
}
export function view(s) {
  const w=s.world,{venue,date,title,object,intro,icon,courier,people,collect,archiveDate}=w.setting,open=accessible(s);
  const here=w.rooms[s.location];
  const rooms=w.rooms.map(({id,name,x,y,doors,gate,spots})=>{
    const available=open.has(id), visited=s.visited.has(id);
    const availableSpots=spots.filter(id=>!s.bag.has(id)&&!s.solved.has(id));
    const actionable=availableSpots.filter(id=>{
      const p=w.puzzles.find(x=>x.id===id);
      return !p||ready(s,p);
    });
    const row={id,name,x,y,doors,available,visited,remaining:availableSpots.length,playable:available?actionable.length:0};
    if(!available&&gate&&!s.bag.has(gate)) {
      const source=w.puzzles[getItem(w,gate).from];
      row.passAt={room:source.room,title:source.board.title};
    }
    return row;
  });
  return {
    config:w.config,revision:s.revision,
    case:{title,object,icon,date,intro,courier,people,collect,archiveDate,venue:venue.name,place:venue.locale,scene:venue.cover},
    total:w.puzzles.length,location:s.location,rooms,look:here.look,detail:here.detail,spots:here.spots.map(id=>spot(s,id)),
    inventory:[...s.bag].map(id=>{
      const item=getItem(w,id);
      const used=item.type==='pass'?s.visited.has(item.to):s.solved.has(w.puzzles[item.to].id);
      return {...inventoryItem(w,item,true),used};
    }),
    journal:w.puzzles.flatMap((p,i)=>s.solved.has(p.id)?[record(w,i)]:[]),
    hintCount:[...s.hints.values()].reduce((a,b)=>a+b,0),mistakes:s.mistakes,
    ...(s.solved.has(w.puzzles[w.goal].id)?{recovery:w.puzzles[w.goal].room}:{}),
    ...(s.closed?{ending:w.history.ending}:{})
  };
}

export function play(s,input) {
  if(!input||typeof input!=='object'||Array.isArray(input)) throw new UserError('Use a case action.');
  const w=s.world;
  const {cmd,id,revision,choice}=input;
  if(cmd==='resume') return {event:{type:'resume'},game:view(s)};
  requireMove(revision===s.revision,'This case has changed. Reopen it to continue.');
  requireMove(!s.closed,'This case has been closed.');
  let event={type:cmd};
  if(cmd==='go') {
    requireMove(accessible(s).has(id),'That room is still locked.');
    s.location=id;
    s.visited.add(id);
  } else if(cmd==='take') {
    const item=getItem(w,id);
    requireMove(item && item.from===null && item.room===s.location && !s.bag.has(id));
    s.bag.add(id);
    event.found=[id];
  } else if(cmd==='recover') {
    const goal=w.puzzles[w.goal];
    requireMove(s.location===goal.room && s.solved.has(goal.id) && s.solved.size===w.puzzles.length,'There are still records to find.');
    s.closed=true;
  } else if(cmd==='hint'||cmd==='try') {
    const p=w.puzzles.find(x=>x.id===id);
    requireMove(p && p.room===s.location&&!s.solved.has(id)&&ready(s,p),'Look for the relevant evidence first.');
    if(cmd==='hint') {
      const n=s.hints.get(id)??0;
      requireMove(n<p.hints.length,'All hints for this object are open.');
      s.hints.set(id,n+1);
    } else {
      const {selection,options,count}=p.board;
      if(!Array.isArray(choice)||!choice.length||choice.length>options.length||
        (selection!=='set'&&count!==choice.length)||(selection!=='turns'&&new Set(choice).size!==choice.length)||
        choice.some((i,j)=>!Number.isInteger(i)||i<0||i>=(selection==='turns'?(options[j].straight?2:4):options.length))) throw new UserError('Finish arranging the pieces first.');
      const indices=selection==='set'?[...choice].sort((a,b)=>a-b):choice;
      if (indices.length===p.expected.length && p.expected.every((v,i)=>indices[i]===v)) {
        s.solved.add(id);
        for(const key of p.gives) s.bag.add(key);
        event={type:'found',id,found:p.gives};
      } else {
        s.mistakes++;
        event={type:'retry',id};
      }
    }
  } else throw new UserError('Unknown case action.');
  s.revision++;
  return {event,game:view(s)};
}
