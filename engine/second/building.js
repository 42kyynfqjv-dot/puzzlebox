import {plans} from './catalog.js';
import {range} from '../random.js';

const textures={
  reception:['A faint line separates the old paintwork from the new.'],
  study:['Short pencils stand in a china jar.','The desk has a shallow groove for a pen.','A thumbprint on the glass catches the light.'],
  stores:['A coil of twine rolls back and forth.','Pale outlines mark the shelves.','A trolley has worn a groove in the floor.'],
  workshop:['Fine curls of wood lie below the bench.','A bench lamp is warm to the touch.','Brass screws rattle in a saucer.'],
  hearth:['A warm cup has left a damp ring.','A shortbread crumb clings to a napkin.','The arms of a chair are polished smooth.'],
  glass:['A shadow crosses the glass.','A speck of dust drifts in a shaft of light.','A breeze stirs the corner of the blind.']
};
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)+Math.abs(a.z-b.z);
function floor(r,v,size){
  const turn=r.chance(.5),east=r.chance(.5)?1:-1,north=r.chance(.5)?1:-1;
  const path=plans[v.plan].slice(0,size), up=v.rooms.filter(x=>/Loft|Attic|Upper/.test(x.name));
  const free=r.shuffle(v.rooms.filter(x=>!up.includes(x))), high=r.shuffle(up);
  const rooms=[];
  for(let id=0;id<size;id++){
    const [a,b,z]=[...path[id]].map(Number);
    const {name,interior}=id?(z&&high.length?high.pop():free.pop()):{name:v.entry,interior:'reception'};
    const look=interior==='store'?'stores':interior;
    const room={id,name,x:east*(turn?b:a),y:north*(turn?a:b),z,look,doors:[],pass:null,
      detail:id?r.pick(textures[look]):v.sense};
    // A second staircase is rare. Keep every prefix joined to a lower room id.
    const possible=rooms.filter(other=>distance(room,other)===1);
    const preferred=possible.filter(other=>other.z===z);
    const main=r.pick(preferred.length?preferred:possible);
    for(const old of possible){
      if(old!==main&&!r.chance(old.z===z ? .48 : .08))continue;
      room.doors.push(old.id);
      old.doors.push(room.id);
    }
    rooms.push(room);
  }
  const left=Math.min(...rooms.map(x=>x.x)),top=Math.min(...rooms.map(x=>x.y));
  for(const a of rooms){a.x-=left;a.y-=top;}
  return rooms;
}
export function arrange(r,venue,parents,d){
  const n=parents.length,size=n<5?3:n<8?4:6;
  const rooms=floor(r,venue,size);
  const first=[0,1,...r.sample(range(n-3).map(x=>x+2),size-3).sort((a,b)=>a-b),n-1];
  for(let t=2;t<size-1;t++)first[t]=Math.min(first[t],t*3);
  const positions=[],load=rooms.map(()=>0);
  for(let i=0;i<n;i++){
    const fresh=first.indexOf(i);
    const outlets=rooms.filter(a=>first[a.id]<i&&load[a.id]<3);
    const away=outlets.filter(a=>!parents[i].some(p=>positions[p]===a.id));
    const id=fresh!==-1?fresh:r.pick(away.length&&r.chance(.8)?away:outlets).id;
    load[id]++;
    positions.push(id);
  }
  // Entry and its neighbour are public. Some other rooms are open as well.
  // A pass is always carried by an earlier event in the connected prefix.
  for(const a of rooms.slice(2)){
    if(a.id!==size-1 && r.chance(.42-.08*d))continue;
    const i=first[a.id],issuers=parents[i].length&&r.chance(.65)?parents[i]:range(i);
    a.pass=r.pick(issuers);
  }
  const loose=[];
  for(let i=0;i<n;i++){
    const k=parents[i].length;
    if(k===2||i===n-1||k===1&&!r.chance([.05,.16,.23][d]))continue;
    if(k===0&&i===0&&r.chance(.54))continue;
    const candidates=rooms.filter(a=>a.id!==positions[i]&&load[a.id]<4&&(a.id<2||first[a.id]<i));
    if(!candidates.length)continue;
    const room=r.pick(candidates).id;
    loose.push({room,target:i});load[room]++;
  }
  return {rooms,positions,loose};
}

// A walking route, including stairs, for simulated staff and document returns.
export function walk(rooms,from,to){
  const q=[[from]],seen=new Set([from]);
  for(const path of q){
    const tail=path.at(-1);
    if(tail===to)return path;
    for(const v of rooms[tail].doors)if(!seen.has(v)){seen.add(v);q.push([...path,v]);}
  }
  throw new Error('No route');
}
