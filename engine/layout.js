import {range} from './random.js';

// Grow a partial order, leaving room to reunite all outstanding lines of inquiry.
// Parents may issue more than one item. No transitive item edge is needed.
export function dependencies(r, n, level) {
  const frontier = new Set(), ancestors = [], parents = [];
  const branch = [0.22,0.37,0.48][level];
  for (let i=0; i<n; i++) {
    const remaining = n-i-1;
    let need;
    if (frontier.size > remaining) need = r.sample(frontier, Math.min(frontier.size,2));
    else if (i === 0 || (frontier.size < 4 && r.chance(branch * .68))) need = [];
    else if (frontier.size > 1 && r.chance(.44)) need = r.sample(frontier,2);
    else if (r.chance(branch)) {
      const first=r.int(0,i-1);
      const alternatives=range(i).filter(j => j!==first && !ancestors[first].has(j) && !ancestors[j].has(first));
      need = alternatives.length && r.chance(.42) ? [first,r.pick(alternatives)] : [first];
    } else need = [r.pick([...frontier])];
    parents.push(need);
    const earlier = new Set(need);
    for (const p of need) {
      frontier.delete(p);
      for (const a of ancestors[p]) earlier.add(a);
    }
    ancestors.push(earlier);
    frontier.add(i);
  }
  return parents;
}

// Place contiguous rooms on one storey. Shared doors and occasional connecting
// corridors are bidirectional. A staff pass grants access to a whole room.
function building(r, venue, size) {
  const titles = [venue.entry, ...r.sample(venue.rooms,size-1)];
  const rooms = [];
  for (let id=0; id<size; id++) {
    let pos = [0,0];
    if (id) {
      const space = rooms.flatMap(({x,y})=>[[x+1,y],[x-1,y],[x,y-1],[x,y+1]]);
      pos = r.pick(space.filter(([x,y])=>!rooms.some(a=>a.x===x && a.y===y)
        && rooms.every(a=>Math.abs(a.x-x)<3 && Math.abs(a.y-y)<3)));
    }
    const [x,y] = pos;
    const adj = rooms.filter(a=>Math.abs(a.x-x)+Math.abs(a.y-y)===1);
    const doors = r.sample(adj, adj.length > 1 && r.chance(.68) ? 2 : 1).map(a=>a.id);
    for (const d of doors) rooms[d].doors.push(id);
    rooms.push({id,name:titles[id],x,y,doors,pass:null});
  }
  const left=Math.min(...rooms.map(a=>a.x)), top=Math.min(...rooms.map(a=>a.y));
  for (const a of rooms) {a.x-=left; a.y-=top;}
  return rooms;
}
export function layout(r, venue, parents, level) {
  const n = parents.length, size = n<5?3:n<8?4:5;
  const rooms = building(r,venue,size);
  const first = [0, 1, ...r.sample(range(n-3).map(i=>i+2), size-3).sort((a,b)=>a-b), n-1];
  for (let i=2;i<size-1;i++) first[i] = Math.min(first[i],3*i);
  const positions = [], load = rooms.map(()=>0);
  for (let i=0;i<n;i++) {
    let room = first.indexOf(i);
    if (room<0) {
      const open = rooms.filter(a=>first[a.id]<i && load[a.id]<3);
      const fresh = open.filter(a=>!parents[i].some(p=>positions[p]===a.id));
      room = r.pick((fresh.length && r.chance(.75)) ? fresh : open).id;
    }
    load[room]++;
    positions.push(room);
  }
  for (const room of rooms.slice(2)) {
    const i = first[room.id];
    const options = parents[i].length && r.chance(.6) ? parents[i] : range(i);
    room.pass = r.pick(options);
  }
  const loose = [];
  // Evidence left on open surfaces can never depend on the puzzle it serves.
  for (let i=0;i<n;i++) {
    if (parents[i].length===2 || !(parents[i].length===0 ? r.chance(.72) : r.chance(.12*level))) continue;
    const spots = rooms.filter(a=>a.id!==positions[i] && load[a.id]<5 && (a.pass===null||a.pass<i)
      && (a.id<2||first[a.id]<i));
    if (spots.length) {
      const here=r.pick(spots);
      loose.push({room:here.id,target:i});
      load[here.id]++;
    }
  }
  // A first visit always offers something tangible. If every item here
  // requires a trip away, put the initial evidence on its own work surface.
  if(!loose.some(x=>x.room===0&&x.target!==n-1) && !positions.some((room,i)=>room===0&&
     !parents[i].length&&!loose.some(x=>x.target===i))) {
    const initial=loose.findIndex(x=>x.target===0);
    if(initial>=0) loose.splice(initial,1);
  }
  return {rooms,positions,loose};
}
export function categories(r, kinds, n) {
  const result=[];
  while(result.length<n) {
    const row=r.shuffle(kinds);
    if(row.length>1 && row[0]===result.at(-1)) row.push(row.shift());
    result.push(...row);
  }
  return result.slice(0,n);
}
