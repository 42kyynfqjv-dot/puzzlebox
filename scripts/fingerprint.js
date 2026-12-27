/*
 * Exact canonical form of a directed, edge-coloured graph of <= 16 vertices.
 * Equitable refinement narrows the search. Individualise all remaining ties,
 * skipping only vertices exchangeable by a literal transposition. The least
 * encoding among leaves is invariant to input numbering. Names are not colours.
 */
import {createHash} from 'node:crypto';
export function canonical(colors,edges) {
  const n=colors.length;
  if(n>16||n<1) throw new Error('Graph outside audit bounds');
  const ids=colors.map((_,i)=>i);
  const matrix=ids.map(()=>Array(n).fill(''));
  for(const [a,b,type='d'] of edges) matrix[a][b]+=type;
  for(const row of matrix) for (const j of ids) row[j]=row[j].split('').sort().join('');
  const group=(vs,key)=>{
    const grouped=new Map();
    for (const v of vs) {
      const tag=key(v);
      if(!grouped.has(tag)) grouped.set(tag,[]);
      grouped.get(tag).push(v);
    }
    return [...grouped.keys()].sort().map(tag=>grouped.get(tag));
  };
  function refine(parts) {
    while(true) {
      const next=parts.flatMap(p=>p.length===1?[p]:group(p,v=>JSON.stringify(
        parts.map(q=>q.map(w=>matrix[v][w]+'/'+matrix[w][v]).sort()))));
      if (next.length===parts.length) return parts;
      parts=next;
    }
  }
  function twins(a,b) {
    return matrix[a][a]===matrix[b][b]&&matrix[a][b]===matrix[b][a]&&
      ids.every(j=>j===a||j===b||(matrix[a][j]===matrix[b][j]&&matrix[j][a]===matrix[j][b]));
  }
  let best;
  function walk(p) {
    p=refine(p);
    let at=p.findIndex(c=>c.length>1);
    if(at===-1) {
      const order=p.flat();
      const code=JSON.stringify([order.map(v=>colors[v]),order.map(i=>order.map(j=>matrix[i][j]))]);
      if(best===undefined||code<best) best=code;
      return;
    }
    const cell=p[at];
    for(let i=0;i<cell.length;i++) {
      const v=cell[i];
      if(cell.slice(0,i).some(w=>twins(v,w))) continue;
      walk([...p.slice(0,at),[v],cell.filter(w=>w!==v),...p.slice(at+1)]);
    }
  }
  walk(group(ids,v=>colors[v]));
  return best;
}
export const digest=s=>createHash('sha256').update(s).digest('hex').slice(0,32);
export function fingerprints(w) {
  const {items,puzzles,rooms}=w, n=puzzles.length;
  // Bare evidence DAG, then the same graph coloured by mechanic. Neither
  // includes item names, people, cases, values, dates, difficulty or seed.
  const deps=items.filter(g=>g.from!==null&&g.type==='evidence').map(g=>[g.from,g.to,'e']);
  const bare=puzzles.map(()=>'*');
  const typed=puzzles.map(p=>p.board.mode);
  const detailed=[...deps,...puzzles.map((p,i)=>[n+p.room,i,'s'])];
  for(const item of items) {
    if(item.type==='pass') detailed.push([item.from,n+item.to,'p']);
    else if(item.from===null) detailed.push([n+item.room,item.to,'l']);
  }
  for(const room of rooms) for(const dest of room.doors){
    const z=(rooms[dest].z??0)-(room.z??0);
    detailed.push([room.id+n,dest+n,z===0?'w':z===1?'u':'d']);
  }
  const locations=rooms.map((_,i)=>i?'room':'entry');
  return {
    history:chronology(w),evidence:digest(canonical(bare,deps)),mechanics:digest(canonical(typed,deps)),
    geography:digest(canonical([...bare,...locations],detailed)),
    combined:digest(canonical([...typed,...locations],detailed))
  };
}

// The event sequence has a natural order in time. Renumber rooms by their
// first appearance in the trace. Drop people, names, dates, text and durations.
// Keep the actual movement path, event kind and custody status after each event.
export function chronology(w) {
  const names=new Map();
  function room(i) {
    if(!names.has(i)) names.set(i,names.size);
    return names.get(i);
  }
  if(w.config.v==='2'){
    // No venue, handwriting, names, incidental details or times. References
    // to earlier entries retain causal order. Canonicalise rooms by visit.
    return digest(JSON.stringify([
      w.history.events.map(e=>[
        e.role,room(e.room),e.master,e.incoming.map(j=>{
          const t=w.history.trips[j];
          return [t.from,t.kind,t.path.map(room)];
        })]),
      w.history.filing.map(t=>[t.collect.map(room),t.path.map(room)])
    ]));
  }
  return digest(JSON.stringify(w.history.events.map(e=>[ 
    e.type,room(e.room),e.path.map(room),e.after.status
  ])));
}
