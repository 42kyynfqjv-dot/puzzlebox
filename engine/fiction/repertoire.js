import {random} from '../random.js';
import {episode,rotation,rotating} from '../third/deal.js';
import {routes} from './routes.js';

// A typed code is a single draw. The short index already present on
// device-generated seeds lets us space visits without user profiles.
// The layout/puzzle generator does not consult this module.
const regional=new Map();
for(const row of routes){
  const group=row.id.slice(0,-1);
  if(!regional.has(group))regional.set(group,[]);
  regional.get(group).push(row);
}
const rota=new Map();
function shifts(fixed,deck){
  // Cache at most 36 normal and 36 pinned, bounded by the seed grammar.
  const prefix=fixed?'F':'A',key=prefix+deck;
  if(rota.has(key))return rota.get(key);
  const n=fixed?12:39,counts=new Map(),slots=[];
  for(let i=0;i<n;i++){
    const seed=prefix+'0000000000-'+deck+i.toString(36).padStart(3,'0').toUpperCase();
    const type=episode({seed});
    // The category mix may turn either office slot into a staff mystery.
    const group=type==='staff'?'office':type;
    const at=counts.get(group)||0;
    slots.push({group,at});
    counts.set(group,at+1);
  }
  const result=slots.map(({group,at})=>({at,stride:counts.get(group)}));
  rota.set(key,result);
  return result;
}
export function regionalCall(w,home){
  const {config:c,setting:s}=w;
  const name=s.venue.family+(s.story==='witness'?'W':'R');
  const list=regional.get(name);
  if(!list||list.length!==4||!home)throw Error('Incomplete regional cast');
  if(!rotating(c)){
    const k=random('visitor/'+c.v+'/'+s.venue.id+'/'+c.seed+'/'+s.story).int(0,9);
    return k<6?home:list[k-6];
  }
  const {fixed,deck,turn}=rotation(c.seed);
  const parts=random('regional/'+deck+'/'+name).shuffle(list);
  if(fixed){
    // A repeat of this situation comes once per twelve games.
    const cast=[home,...parts];
    return cast[Math.floor(turn/12)%cast.length];
  }
  // There is one venue per region in each ten-case round. A guest
  // commission has one slot in thirteen rounds. Adjacent rounds use
  // different buildings, each with its own local player and stakes.
  const shift=random('season/'+deck+'/'+name).int(0,12);
  const slot=(Math.floor(turn/10)+shift)%13;
  return [0,3,6,9].includes(slot)?parts[slot/3]:home;
}
export function visitingCall(w,list,r){
  const {config:c,setting:s}=w;
  if(c.v==='1')return r.pick(list);
  if(list.length!==10)throw Error('Incomplete visiting cast');
  // The first six roles were written for the second edition. Shared
  // first- and second-edition links never opt into the rotating pack.
  if(c.v==='2')return r.pick(list.slice(0,6));
  if(!rotating(c))return r.pick(list);
  const {fixed,deck,turn}=rotation(c.seed),roster=shifts(fixed,deck);
  const {stride,at}=roster[turn%roster.length];
  const k=stride*Math.floor(turn/roster.length)+at;
  return random('visitors/'+deck+'/'+s.story).shuffle(list)[k%list.length];
}
