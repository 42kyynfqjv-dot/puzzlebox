// Only sees the same projection the browser receives. The runner has no
// access to the world, dependency graph, answers, hints or internal ids.
import {solve} from '../engine/solve.js';
export function* exploreGame(opening){
  let game=opening,steps=0;
  const seen=new Map(),papers=new Map(),worked=new Set();
  const tried=new Set(),modes=[],areas=new Set(),cut=x=>x?.edge?.join('');
  function* send(cmd,data={}){
    if(++steps>380)throw new Error('Too many moves');
    const response=yield {cmd,...data,revision:game.revision};
    if(response.error)return {type:'blocked'};
    game=response.game;
    return response.event;
  }
  function* go(id){
    if(game.location!==id)yield* send('go',{id});
    return game.location===id;
  }
  function* check(id){
    if(game.focus?.id!==id)yield* send('inspect',{id});
    const f=game.focus;
    if(f.id!==id)throw new Error('Cannot reach object');
    seen.set(id,{room:game.location,edge:cut(f.cut),usable:!!f.board||!!f.inside?.length});
  }
  function* visit(id){
    yield* check(id);
    const place=seen.get(id);
    if(place.edge){
      for(const [paper,profile] of papers){
        if(profile!==place.edge)continue;
        const result=yield* send('place',{id:paper});
        if(result.type!=='fit')throw new Error('False seam');
        papers.delete(paper);
      }
    }
    let board=game.focus?.board;
    if(board){
      if(board.mode==='rake'){
        for(let side=0;side<4;side++)yield* send('sample',{id,index:-1,side});
      }
      if(['dust','hollow','powder','lining'].includes(board.mode)){
        for(let index=0;index<board.options.length;index++)yield* send('sample',{id,index});
      }
      board=game.focus.board;
      const solutions=solve(board);
      if(solutions.length!==1)throw new Error('Cannot read '+board.mode);
      const event=yield* send('try',{id,choice:solutions[0]});
      if(event.type!=='opened')throw new Error('Could not open '+board.mode);
      modes.push(board.mode);
    }
    if(game.focus?.sealed){yield* send('recover');return;}
    if(game.focus?.inside){
      const contents=[...game.focus.inside];
      for(const object of contents){
        yield* send('take',{id:object.id});
        const {paper}=yield* send('read',{id:object.id});
        if(paper.cut)papers.set(object.id,cut(paper.cut));else tried.clear();
      }
      worked.add(id);
    }
    if(game.focus?.cut)place.edge=cut(game.focus.cut);
    else worked.add(id);
  }
  while(!game.ending){
    const todo=game.spots.find(x=>!seen.has(x.id));
    if(todo){
      yield* visit(todo.id);
      continue;
    }
    areas.add(game.location);
    const ready=[...seen].find(([id,a])=>!worked.has(id)&&a.edge&&[...papers.values()].includes(a.edge));
    if(ready){
      const [id,a]=ready;
      if(!(yield* go(a.room)))throw new Error('A room relocked');
      yield* visit(id);continue;
    }
    const next=game.rooms.find(r=>!areas.has(r.id)&&!tried.has(r.id));
    if(!next)throw new Error('Stranded with no available action in '+game.case.venue);
    tried.add(next.id);
    yield* go(next.id);
  }
  return {modes,steps,game};
}
export function replay(opening,act,watch=()=>{}){
  const agent=exploreGame(structuredClone(opening));
  let move=agent.next();
  while(!move.done){
    let rsp;
    try{rsp=act(move.value);}
    catch(e){if(e.status!==409||move.value.cmd!=='go')throw e;rsp={error:e.message};}
    watch(move.value,rsp);
    move=agent.next(rsp);
  }
  return move.value;
}
