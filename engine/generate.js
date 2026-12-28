import {venueFor} from './third/deal.js';
import {second} from './second/case.js';
import {siteFor} from './second/history.js';
import {furnish} from './atmosphere.js';
import {random,range} from './random.js';
import {normalize, count, streamKey, LEVELS} from './settings.js';
import {categories, dependencies, layout} from './layout.js';
import {chooseStory,simulateVariant} from './story.js';
import {castSetting, simulate} from './history.js';
import {locks} from './locks.js';
import {objects} from './objects.js';
import {papers} from './papers.js';
import {logic} from './logic.js';
import {maps} from './maps.js';
import {machines} from './machines.js';
import {messages} from './messages.js';
import {accounts} from './accounts.js';
import {solve} from './solve.js';
import {buildVerdict} from './verdict.js';
import {validate} from './validate.js';

export const workshops={keys:locks,objects,paper:papers,logic,maps,order:machines,words:messages,numbers:accounts};
const titles=['Oak','Walnut','Elm','Birch','Beech','Pine','Ash','Cedar','Cherry','Maple'];
const suffixes=['by the window','near the door','under the lamp','on the shelf','by the stairs'];
const namesByFact={
  firstKey:'Flower key',spares:'Spare-key register',maker:'Maker’s note',quarters:'Postcard fragments',
  visits:'Visitor log',footsteps:'Walking slip',destination:'Arrival receipt',alignment:'Brass tab',codedLabel:'Coded label',
  jobDuration:'Work log',clockDrift:'Clock check',rubbing:'Key impressions',hooks:'Hook tags',layers:'Cutaway drawing',manual:'Repair card',overlaps:'Packing sketch',
  post:'Duty notes',claim:'Signed statements',neighbour:'Staff photograph',
  drawing:'Survey sheet',landmarks:'Room sketch',steps:'Pencilled route',view:'Site photograph',
  before:'Maintenance notes',between:'Fitter’s diagram',linkage:'Linkage diagram',socket:'Connector sample',
  scraps:'Scraps of paper',edge:'Torn note',index:'Filing slip',reading:'Index rule',codebook:'Phrase book',wire:'Telegram',
  stencil:'Window card',type:'Type sheet',opening:'Stores ledger',changes:'Stock movements',
  tare:'Packing docket',contents:'Sample receipt',gross:'Weighbridge slip',cart:'Cart plate'
};
function namePart(piece,kind) {
  const {facts}=piece, tag=facts[0].t;
  if(tag==='visits') return facts[0].arrival?'Arrivals':'Departures';
  if(tag==='nozzle') return facts[0].start?'Sender connection':'Receiver connection';
  if(tag==='attribute') return kind==='keys'?'Key description':'Joiner’s notes';
  if(facts.length>1 && facts[1].t!==tag) return piece.name;
  if(tag==='drawing' || tag==='socket') return facts[0].name;
  if(tag==='rubbing' && facts.length===1) return facts[0].material;
  return namesByFact[tag] || piece.name;
}
function chooseModes(r,kinds) {
  const rest={}, last={}, variants={};
  return kinds.map(kind=>{
    if(!rest[kind]?.length) {
      const order=r.shuffle(Object.keys(workshops[kind]));
      if(order[0]===last[kind]) order.push(order.shift());
      rest[kind]=order;
    }
    const mode=last[kind]=rest[kind].shift();
    variants[mode]??=r.int(0,5);
    return {mode,variant:variants[mode]++};
  });
}
function createCase(config,r) {
  const n=count(config),d=LEVELS.indexOf(config.level);
  const narrative=random(streamKey(config)+'/story');
  const setting=chooseStory(castSetting(r,d),narrative);
  const graph=dependencies(r,n,d);
  const plan=layout(r,setting.venue,graph,d);
  const history=setting.story==='delivery'?simulate(r,setting,plan):simulateVariant(r,setting,plan);
  const {rooms,positions,loose}=plan;
  const kinds=categories(r,config.kinds,n);
  const verdict=kinds.includes('logic');
  if(verdict) {
    const last=kinds.lastIndexOf('logic');
    [kinds[last],kinds[n-1]]=[kinds[n-1],kinds[last]];
  }
  const modes=chooseModes(r,kinds);
  const tags=r.shuffle(titles);
  const ids=r.shuffle(range(90).map(i=>'p'+(i+10)));
  const itemIds=r.shuffle(range(90).map(i=>'f'+(i+10)));
  const puzzles=[],items=[];
  let trials=0;
  for(let i=0;i<n;i++) {
    const kind=kinds[i],{mode,variant}=modes[i];
    const links=graph[i].map(index=>({type:'reward',index}));
    const looseItem=loose.find(a=>a.target===i);
    if(looseItem&&!(verdict&&i===n-1)) links.push({type:'loose',room:looseItem.room});
    const event=history.events[i];
    let built;
    for(let round=0;round<8;round++) {
      trials++;
      const sample=verdict&&i===n-1?buildVerdict({r:narrative,d,setting,history,links}):workshops[kind][mode]({r,d,kind,mode,index:i,variant,links,event,setting,rooms});
      const answers=solve({...sample.board,facts:sample.pieces.flatMap(p=>p.facts)});
      if(answers.length===1 && answers[0].join(',')===sample.expected.join(',')) {built=sample;break;}
    }
    if(!built) throw new Error('No unique interpretation for '+mode);
    const {board,expected,hints,pieces}=built;
    const room=positions[i];
    const earlier=puzzles.filter(p=>p.room===room&&p.board.title===board.title).length;
    if(earlier) {
      const root=board.title;
      let j=0;
      while(puzzles.some(p=>p.room===room&&p.board.title===board.title)) board.title=root+' '+suffixes[j++];
    }
    const puzzle={id:ids[i],room,board,hints,expected,need:[],gives:[],local:[],tag:tags[i]};
    for(const piece of pieces) {
      const via=piece.via;
      if(via.type==='site') { puzzle.local.push(...piece.facts); continue; }
      const from=via.type==='reward'?via.index:null;
      const item={id:itemIds.pop(),label:namePart(piece,kind),type:'evidence',kind,from,
        room:from===null?via.room:positions[from],to:i,facts:piece.facts};
      puzzle.need.push(item.id);
      if(from!==null) puzzles[from].gives.push(item.id);
      items.push(item);
    }
    puzzles.push(puzzle);
  }
  const usedLooks=new Set();
  for(const room of rooms) {
    room.gate=null;
    if(room.pass!==null) {
      const id=itemIds.pop();
      items.push({id,label:room.name+' pass',type:'pass',kind:'pass',from:room.pass,room:positions[room.pass],to:room.id,facts:[]});
      puzzles[room.pass].gives.push(id);
      room.gate=id;
    }
    delete room.pass;
    room.spots=r.shuffle([...puzzles.filter(p=>p.room===room.id),...items.filter(o=>o.from===null&&o.room===room.id)].map(p=>p.id));
    furnish(room,r.pick(setting.venue.sense),usedLooks);
  }
  return {config,setting,history,rooms,puzzles,items,goal:n-1,trials};
}
export function generate(input) {
  const config=normalize(input);
  let last;
  for(let attempt=0;attempt<5;attempt++) {
    try {
      const world=config.v!=='1'?
        second(config,streamKey(config)+'/'+(config.v==='3'?venueFor:siteFor)(config).id+'/'+attempt,workshops):
        createCase(config,random(streamKey(config)+'/'+attempt));
      validate(world);
      world.redraws=attempt;
      return world;
    } catch (error) { if(process.env.CASE_DEBUG) console.warn(config.seed,error.stack);last=error; }
  }
  throw new Error('Could not verify case', {cause:last});
}
