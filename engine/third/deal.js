import {random} from '../random.js';
import {venues,venueById} from '../second/catalog.js';

const groups=new Map();
for(const v of venues){
  if(!groups.has(v.family))groups.set(v.family,[]);
  groups.get(v.family).push(v);
}

export function rotation(seed){
  const header=/^([FA])[0-9A-F]{10}-([A-Z0-9])([A-Z0-9]{3})$/.exec(seed);
  if(header)return {fixed:header[1]==='F',deck:header[2],turn:parseInt(header[3],36)%3900};
  const r=random('shuffle/'+seed);
  return {fixed:false,deck:r.int(0,35).toString(36).toUpperCase(),turn:r.int(0,3899)};
}

// Do not depend on the selected categories, difficulty or length. A new
// location family every draw and a different building each time it returns.
export function venueFor(config){
  if(config.venue)return venueById.get(config.venue);
  const {deck,turn}=rotation(config.seed);
  const families=random('regions/'+deck).shuffle(groups.keys());
  const family=families[turn%10];
  return random('sites/'+deck+'/'+family).shuffle(groups.get(family))[Math.floor(turn/10)%10];
}

const fixed=['repair','witness','camera','capsule','lantern','medal','pressing','miniature','curtain','photograph','office','staff'];
// A 39-draw ring avoids the same situation both on adjacent rolls and
// when the location returns a hundred rolls later. Entries 0 and 1
// alternate the two individually written stories. 2 draws a guest feature.
const programme='201012010201210102122021010120212202101';
const specials=['camera','capsule','lantern','office','medal','curtain','miniature','photograph','staff','pressing','camera','lantern','office'];
export function episode(config){
  const {deck,turn,fixed:pinned}=rotation(config.seed);
  const key=parseInt(deck,36);
  if(pinned){
    const order=random('house/'+deck).shuffle(fixed.slice(0,-2));
    order.splice(2,0,'office');order.splice(8,0,'staff');
    return order[(turn+key)%12];
  }
  const step=key%2?3899-turn:turn;
  const i=(step+key)%programme.length;
  const j=Number(programme[i]);
  if(j<2)return (key%4<2)!==Boolean(j)?'repair':'witness';
  const feature=(programme.slice(0,i).match(/2/g)||[]).length;
  return specials[feature];
}

// Deal consecutive windows from a circular pack. A given category can
// occupy at most ceil(case size / selection size) places. With 13 rules
// even the last window wraps cleanly. Shuffle the actual order per world.
export function deal(config,sequence,workshops,randomizer){
  const {deck,turn}=rotation(config.seed);
  const stride=Math.min(6,Math.ceil(sequence.length/config.kinds.length));
  const piles=new Map();
  for(const kind of config.kinds){
    const size=sequence.filter(k=>k===kind).length;
    const pack=random('rules/'+deck+'/'+kind).shuffle(Object.keys(workshops[kind]));
    if(pack.length!==13||size>pack.length)throw Error('Incomplete workshop '+kind);
    const start=(turn*stride)%pack.length;
    const selected=[...pack,...pack].slice(start,start+size);
    // Make the first rule different on successive long single-family runs
    // too. Prefer a lead drawn from the part replaced since the last visit.
    const hand=randomizer.shuffle(selected);
    if(size>stride){
      const lead=randomizer.pick(selected.slice(size-stride));
      hand.splice(hand.indexOf(lead),1);hand.push(lead);
    }
    piles.set(kind,hand);
  }
  return sequence.map(kind=>piles.get(kind).pop());
}
