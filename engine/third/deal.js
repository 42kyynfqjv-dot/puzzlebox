import {random} from '../random.js';
import {venues,venueById} from '../second/catalog.js';
import {diary} from '../programme/index.js';
import {stops} from '../programme/itinerary.js';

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
const houses=new Map();
function lineup(deck){
  if(!houses.has(deck)){
    const order=random('house/'+deck).shuffle(fixed.slice(0,-2));
    order.splice(2,0,'office');order.splice(8,0,'staff');
    houses.set(deck,Object.freeze(order));
  }
  return houses.get(deck);
}
// A 39-draw ring avoids the same situation both on adjacent rolls and
// when the location returns a hundred rolls later. Entries 0 and 1
// alternate the two individually written stories. 2 draws a guest feature.
const programme='201012010201210102122021010120212202101';
export function episode(config){
  const {deck,turn,fixed:pinned}=rotation(config.seed);
  const key=parseInt(deck,36);
  if(pinned)return lineup(deck)[(turn+key)%12];
  const step=key%2?3899-turn:turn;
  const i=(step+key)%programme.length;
  const j=Number(programme[i]);
  if(j<2)return (key%4<2)!==Boolean(j)?'repair':'witness';
  return stops[i][0];
}

// A row indexes a shuffled pack of thirteen different rules. Read a row a
// turn, then advance every index one place and read the rows again. Adjacent
// sets are disjoint, including the last row against the shifted first row.
// Every singleton and pair occurs, and larger deals cycle through 130 unique
// sets instead of repeating the same group of rules after thirteen plays.
// These are slot numbers only. No puzzles, clue data or outcomes live here.
const rotations=[
  null,
  [[0]],
  [[1,11],
   [0,4],
   [7,9],
   [3,4],
   [2,8],
   [6,11]],
  [[0,8,12],
   [3,4,5],
   [1,7,12],
   [2,4,11],
   [6,8,10],
   [1,5,9],
   [8,11,12],
   [2,7,10],
   [0,4,11],
   [3,6,12]],
  [[4,5,10,12],
   [0,1,8,11],
   [2,4,5,7],
   [6,8,9,12],
   [0,3,7,11],
   [1,4,5,10],
   [3,8,9,12],
   [1,2,4,6],
   [0,7,8,11],
   [3,4,9,10]],
  [[1,2,4,11,12],
   [3,7,8,9,10],
   [0,2,5,6,12],
   [3,4,7,8,11],
   [1,2,6,9,10],
   [0,7,8,11,12],
   [1,3,4,5,6],
   [2,7,9,10,12],
   [0,1,5,6,11],
   [4,7,8,9,10]],
  [[0,2,7,9,11,12],
   [1,3,4,5,6,10],
   [0,2,7,8,9,12],
   [1,3,4,6,10,11],
   [0,5,7,8,9,12],
   [1,2,4,6,10,11],
   [0,3,5,7,8,12],
   [2,4,6,9,10,11],
   [0,1,3,7,8,12],
   [2,4,5,6,9,11]]
];
// A second category must not always meet the same partner every 13th
// draw. The smaller hands use different phase offsets. The offsets leave
// both neighbours clear at each transition, including the 3900-turn seam.
const singleSteps=[0,1,2,4,5,6,7,8],pairSteps=[0,3,2,5,8,10,11,0];
export function slots(width,turn,lane=0){
  const rows=rotations[width];
  const extra=width===1?singleSteps[lane]*(Math.floor(turn/13)%10):
    width===2?pairSteps[lane]*(Math.floor(turn/78)%2):0;
  return rows[turn%rows.length].map(i=>(i+extra+Math.floor(turn/rows.length))%13);
}

const auto=/^[FA][A-F0-9]{10}-[A-Z0-9]{4}$/;
export const rotating=config=>auto.test(config.seed);
// Existing automatic codes keep their first programme. The next serial
// band uses the same 3,900-turn rotation with new playbills and dialogue.
export function expandedProgramme(config){
  if(config.v!=='3'||!rotating(config))return false;
  const serial=parseInt(config.seed.slice(-3),36);
  return serial>=3900&&(serial<7800||returnVisit(config));
}

// Only newly dealt serials use the calendar. Entering an old code or
// changing its venue can never recast an existing automatic campaign.
export function returnVisit({seed,v,venue}){
  if(v!=='3'||!auto.test(seed)||Boolean(venue)!==seed.startsWith('F'))return false;
  const n=parseInt(seed.slice(-3),36);
  return n>=7800&&n<11700;
}
export function exhibition(config,kind,site=config.venue){
  if(!returnVisit(config)||kind==='repair'||kind==='witness')return;
  const {deck,turn,fixed}=rotation(config.seed),key=parseInt(deck,36);
  // After the local repair there are eleven dates before the next one.
  // Set the local witness story aside too. The remaining ten dates book
  // each object twice for different events. Change which event goes
  // first between decks. Move every job on one exhibit next time through.
  if(fixed){
    const order=lineup(deck);
    const first=order.indexOf('repair')+1;
    const date=(turn+key+3900-first)%3900;
    const position=date%12;
    const witness=(order.indexOf('witness')+12-first)%12;
    const number=position-Number(witness<position);
    const second=Boolean((Math.floor(number/5)+key)%2);
    return diary(site,second)[(number+Math.floor(date/12)+2*key)%5];
  }
  const day=(key%2?3899-turn:turn)+key;
  const [feature,offset]=stops[day%programme.length];
  if(feature!==kind)throw Error('Wrong visiting programme');
  const booking=(day+offset)%10;
  return diary(site,booking>=5)[booking%5];
}
function freshHand(pack,width,size,turn,lane,r){
  if(size<=6)return r.shuffle(slots(width,turn,lane).map(i=>pack[i])).slice(0,size);
  // For ten of thirteen, exclude a different triple each time. Every one
  // of the three omitted last time can then serve as a genuinely fresh lead.
  const prior=slots(3,(turn+3899)%3900),omit=slots(3,turn);
  const lead=r.pick(prior);
  const rest=r.shuffle(pack.filter((_,i)=>!omit.includes(i)&&i!==lead));
  return [...rest,pack[lead]];
}

// Keep the original random-access deal for typed seeds.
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
    if(rotating(config)){
      piles.set(kind,freshHand(pack,stride,size,turn,config.kinds.indexOf(kind),randomizer));
      continue;
    }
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
