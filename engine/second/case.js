import {handling,returnSlips} from './handling.js';
import {prepare,passage} from '../third/journey.js';
import {seat} from '../third/service.js';
import {rotating} from '../third/deal.js';
import {assortment} from '../third/stock.js';
import {packet} from '../third/tables.js';
import {random,range} from '../random.js';
import {count,LEVELS} from '../settings.js';
import {categories,dependencies} from '../layout.js';
import {solve} from '../solve.js';
import {arrange} from './building.js';
import {siteFor,commission,simulate} from './history.js';
import {metalwork} from './hardware.js';
import {paperMap} from './paper-map.js';
import {motion} from './motion.js';
import {reasoning} from './accounts.js';
import {finales} from './finale.js';

// Older rule sets which are plausible in a filing office can be shared. The
// one-storey route and fixed instruction-list puzzles stay in the first edition.
export function workshops(base){
  return {
    keys:{ward:metalwork.ward,split:metalwork.split,...base.keys},
    objects:{rake:metalwork.rake,slider:metalwork.slider,...base.objects},
    paper:{panorama:paperMap.panorama,fold:paperMap.fold,...base.paper},
    logic:{table:reasoning.table,...base.logic},
    maps:{sweep:paperMap.sweep,docket:paperMap.docket,missing:base.maps.missing,trail:base.maps.trail,sight:base.maps.sight},
    order:{braid:motion.braid,sorter:motion.sorter,relay:base.order.relay,latches:base.order.latches,tubes:base.order.tubes},
    words:{ribbon:motion.ribbon,typecase:motion.typecase,...base.words},
    numbers:{scale:reasoning.scale,postage:reasoning.postage,...base.numbers}
  };
}
const local={
  crossing:'clockwork freight docket sorter relay ring telegram',
  waterfront:'sight missing braid scale ward latches',
  stage:'rake panorama table ribbon slider hooks',
  gardens:'fold dust alibi rake cupboard scale',
  making:'typecase braid toolkit relay split patch',
  hospitality:'register ring ledger roster hooks table',
  collections:'tear patch missing stencil dust acrostic',
  science:'sight tubes rake dispute clockwork wheel',
  market:'weigh postage scale ledger carbon register',
  civic:'table dispute ledger sorter ward fold'
};
const near={
  study:'typecase acrostic wheel stencil dispute alibi clockwork',
  workshop:'relay tubes toolkit braid split rake',
  reception:'register hooks ring sorter docket postage',
  stores:'freight dust cupboard slide ward latches',
  hearth:'table ribbon fold patch ledger alibi',
  glass:'panorama postcard sight trail hollow slider'
};
function rack(r,base,setting,kinds,plan){
  const {positions,rooms}=plan,stock={},last={},used={};
  return kinds.map((kind,i)=>{
    if(i===kinds.length-1&&kind==='logic')return {mode:setting.story,make:finales[setting.story],variant:0};
    const bin=stock[kind]?.length?stock[kind]:(stock[kind]=Object.keys(base[kind]));
    const eligible=bin.filter(x=>x!==last[kind]);
    const plausible=(near[rooms[positions[i]].look]+' '+local[setting.venue.family]).split(' ');
    const match=eligible.filter(x=>plausible.includes(x));
    const mode=r.pick(match.length&&r.chance(.54)?match:eligible);
    bin.splice(bin.indexOf(mode),1);last[kind]=mode;
    used[mode]??=r.int(0,5);
    return {mode,make:base[kind][mode],variant:used[mode]++};
  });
}
const field={
  firstKey:'Pressed key',spares:'Drawer chart',rubbing:'Soft impression',hooks:'Brass tags',attribute:'Workshop note',
  layers:'Section sketch',manual:'Folded card',overlaps:'Parcel sketch',maker:'Pencil note',quarters:'Card corners',
  visits:'Door register',post:'Staff slip',claim:'Signed note',neighbour:'Group portrait',drawing:'Plan on linen',
  landmarks:'Survey sketch',steps:'Pencil marks',view:'Photograph',linkage:'Tracing',socket:'Brass fitting',
  scraps:'Paper strips',edge:'Letter fragment',index:'Index slip',reading:'Filing card',codebook:'Trade circular',
  wire:'Wire copy',nozzle:'Tube end',stencil:'Pierced card',type:'Type sheet',opening:'Ledger leaf',
  changes:'Counterfoil',tare:'Packing slip',contents:'Invoice',gross:'Weight slip',cart:'Brass plate',
  jobDuration:'Timebook page',clockDrift:'Clock slip',wards:'Lock casting',comb:'Wax impression',
  glint:'Rubbing',slidePhoto:'Photograph scrap',horizon:'Print fragments',pleats:'Creased paper',punch:'Pierced sheet',
  stepsIn:'Entry print',stepsOut:'Exit print',walk:'Walking log',arrival:'Arrival stub',warp:'Cord sample',
  weft:'Tied fringe',chute:'Intake slip',loads:'Dispatch stub',cloth:'Woven label',stitch:'Thread loop',
  sorts:'Printer’s sheet',ornaments:'Border print',balance:'Scale ticket',charges:'Tariff',envelope:'Envelope',
  adjacent:'Place cards',subscription:'Receipt',testRig:'Circuit sketch',transfer:'Impressed paper',
  firstShift:'Rota',reliefs:'Changes in pencil',alignment:'Brass tab',codedLabel:'Paper band'
};

const packets={
  'index reading':'Folded index card', 'warp weft':'Thread sampler',
  'clockDrift jobDuration':'Clock card', 'firstKey spares':'Key in a sleeve',
  'arrival walk':'Stamped diary', 'pleats punch':'Pierced leaflet',
  'cart gross':'Weighbridge slip', 'changes opening':'Account sheet',
  'charges envelope':'Stamped cover', 'firstShift reliefs':'Shift book',
  'cloth stitch':'Double ribbon', 'chute loads':'Parcel labels',
  'stencil type':'Proof and overlay', 'stepsIn stepsOut':'Contact prints',
  'codebook wire':'Wire and circular', 'layers manual':'Folded cutaway',
  'landmarks steps':'Field sketch', 'ornaments sorts':'Type sample',
  'contents tare':'Packing list', 'alignment codedLabel':'Tag with brass tab'
};
function packaging(facts){
  if(facts[0].t==='field')return packet(facts);
  const tags=[...new Set(facts.map(q=>q.t))].sort();
  const label=tags.length===1?field[tags[0]]:packets[tags.join(' ')];
  if(!label)throw Error('Unidentified find '+tags.join(' '));
  return label;
}

function furnishCase(r,s,h,plan,graph,kinds,assignments,d,key){
  const {rooms,positions,loose}=plan;
  const ids=r.shuffle(range(90).map(i=>'p'+(i+10)));
  const itemIds=r.shuffle(range(90).map(i=>'f'+(i+10)));
  const puzzles=[],items=[];
  let trials=0;
  for(const [index,kind] of kinds.entries()){
    const {mode,make,variant}=assignments[index],room=positions[index];
    const links=graph[index].map(parent=>({type:'reward',index:parent}));
    const spare=loose.find(x=>x.target===index);
    if(spare)links.push({type:'loose',room:spare.room});
    const event=h.events[index],stream=random(key+'/bench/'+index+'/'+mode);
    let kit;
    for(let attempt=0;attempt<32;attempt++){
      trials++;
      const draft=make({edition:2,r:stream,d,kind,mode,index,variant,links,event,setting:s,history:h,rooms});
      if(!draft)continue;
      const solutions=solve({...draft.board,facts:draft.pieces.flatMap(p=>p.facts)});
      if(solutions.length!==1||solutions[0].join()!==draft.expected.join())continue;
      kit=draft;break;
    }
    if(!kit)throw new Error('No unique construction '+mode);
    const {board,expected,hints,pieces,truth}=kit;
    if(truth)h.truth=truth;
    const p={id:ids[index],room,board,expected,hints,need:[],gives:[],local:[],tag:event.ink};
    for(const part of pieces){
      const {via,facts}=part;
      if(via.type==='site'){p.local.push(...facts);continue;}
      const from=via.type==='reward'?via.index:null;
      const label=packaging(facts);
      const source=from===null?via.room:positions[from];
      const packet={id:itemIds.pop(),type:'evidence',label,kind,from,to:index,room:source,facts};
      if(from!==null){
        puzzles[from].gives.push(packet.id);
        const log=h.trips.find(t=>t.from===from&&t.to===index);
        log.packet=packet.id;
      }
      items.push(packet);p.need.push(packet.id);
    }
    puzzles.push(p);
  }
  for(const room of rooms){
    room.gate=null;
    if(room.pass!==null){
      const from=room.pass,id=itemIds.pop();
      items.push({id,label:'Staff pass',type:'pass',kind:'pass',from,to:room.id,room:positions[from],facts:[]});
      puzzles[from].gives.push(id);room.gate=id;
    }
    delete room.pass;
    room.spots=r.shuffle([...puzzles,...items.filter(x=>x.from===null)].filter(x=>x.room===room.id).map(x=>x.id));
  }
  return {rooms,puzzles,items,trials};
}

export function second(config,key,base){
  const r=random(key+'/building'),d=LEVELS.indexOf(config.level),n=count(config);
  const graph=dependencies(r,n,d);
  const third=config.v==='3';
  const s=third?prepare(config,key,d,config.kinds.includes('logic')):null;
  const plan=arrange(r,third?s.venue:siteFor(config),graph,d);
  const spread=random(key+'/spread'),kinds=categories(spread,config.kinds,n);
  const last=kinds.lastIndexOf('logic');
  if(last!==-1&&!s?.mission)[kinds[n-1],kinds[last]]=[kinds[last],kinds[n-1]];
  const story=random(key+'/story'),setting=s||commission(story,siteFor(config),d,last!==-1);
  const history=third?passage(config,key,setting,plan,graph):simulate(story,setting,plan,graph);
  const assignments=third?assortment(spread,config,kinds,workshops(base)):rack(spread,workshops(base),setting,kinds,plan);
  if(third&&last!==-1&&!setting.mission)
    assignments[n-1]={mode:setting.story,make:finales[setting.story],variant:0};
  if(third)seat(assignments,kinds,plan,setting,rotating(config)&&n===10&&config.kinds.length===1);
  handling(setting,history,plan,assignments,kinds,third);
  const world=furnishCase(random(key+'/props'),setting,history,plan,graph,kinds,assignments,d,key);
  const result={config,setting,history,...world,goal:n-1};
  return returnSlips(result);
}
