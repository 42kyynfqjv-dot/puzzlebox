import {kindOf} from './third/read.js';
import {desks,markTime} from './second/handling.js';
import {UserError} from './settings.js';
import {exhibits} from './surfaces.js';
import {venueById} from './second/catalog.js';
import {closeLabel,completedFile} from './second/archive.js';
import {isTrail} from './second/read.js';

export function begin(world){
  const display=exhibits(world);
  return {world,display,revision:0,location:0,focus:null,mistakes:0,closed:false,remember:false,
    bag:new Set(),solved:new Set(),visited:new Set([0]),laid:new Set(),examined:new Map(),nudges:new Map()};
}

const requireMove=(ok,message='Nothing moves.')=>{if(!ok)throw new UserError(message,409);};
const item=(s,id)=>s.world.items.find(a=>a.id===id);
const station=(s,id)=>s.world.puzzles.find(p=>p.id===id);
const face=(s,id)=>s.display.listing.get(id);
const mounted=(s,p)=>p.need.every(k=>s.laid.has(k));
const attached=(s,p)=>p.need.filter(k=>s.laid.has(k));
const profile=(s,p)=>s.display.cuts[s.world.puzzles.indexOf(p)];
const unclaimed=(s,p)=>p.gives.filter(k=>!s.bag.has(k));
const goal=s=>s.world.puzzles[s.world.goal];
const bearings=['North','East','South','West'];

function roomRange(s){
  const rooms=s.world.rooms,open=new Set([0]);
  for(const id of open)for(const j of rooms[id].doors)if(!rooms[j].gate||s.bag.has(rooms[j].gate))open.add(j);
  return open;
}
function brief(s){
  const {venue:v,object,story,intro}=s.world.setting;
  if(s.world.config.v!=='1')return intro;
  if(story==='loan')return 'The '+object+' is due back with its lender. The name on the loan card is missing.';
  if(story==='keepsake')return 'Years ago, the staff hid the '+object+' at '+v.name+'. Today is the day to bring it back.';
  if(story==='replica')return 'The '+object+' on display is a copy. Where is the original?';
  return 'The '+object+' was delivered today. Nobody has seen it since.';
}
// No internal names such as "Crank pin" or "Key description" in the bag.
// Physical documents can be read only after they have been picked up.
const labels={
  socket:'Brass fitting',alignment:'Brass tab',before:'Workshop slip',between:'Folded diagram',index:'Index leaf',
  manual:'Illustrated card',entryMark:'Packing slip',crosswalk:'Carbon slip',caseMark:'Field note',
  loanTrace:'Rota slip',swap:'Signed chit',conceal:'Pencil note',nozzle:'Copper end',codedLabel:'Paper band',
  firstKey:'Pressed key',claim:'Signed sheet',footsteps:'Memo',destination:'Receipt',maker:'Ink sketch'
};
function portable(s,x){
  const name=x.type==='pass'?'Staff pass':s.world.config.v!=='1'?x.impression?.name||x.label:labels[x.facts[0]?.t]||x.label;
  return {id:face(s,x.id).id,name,skin:x.type==='pass'?'pass':x.facts[0]?.t==='socket'?'gear':'paper'};
}
// The diagrams name the physical ends, never an instruction to find a pin.
function exposed(q){
  if(q.t!=='socket')return q;
  return {...q,name:q.start?'Drive end':'Lift end'};
}
// Only the back of a recovered item carries a dispatch mark. It records
// departure or issue, never where the item should go or who will use it.
function imprint(s,x){
  if(s.world.config.v==='1'||x.from===null)return {};
  const h=s.world.history,e=h.events[x.from];
  const hand=h.trips.find(t=>t.packet===x.id);
  if(!hand)throw new Error('Missing dispatch record');
  const stamp=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
  const office={at:stamp(hand.departure),by:e.actor,runner:hand.runner,
    kind:hand.kind==='original'?'File':'Copy',paper:e.record,ink:e.ink};
  return {office};
}
// Two-part documents have a public face and an inside. In particular, the
// receiving stamp is on the desk, never on a loose transit stub. Keep letters
// folded face-in while carried. Do not serialize a destination into the bag.
function outside(q){
  switch(q.t){
    case 'scraps':return {t:'bundle',marks:q.slips.map(a=>a.label),torn:'top' in q.slips[0]};
    case 'edge':return {...q,text:''};
    case 'arrival':case 'destination':return {t:'stub'};
    case 'post':return {t:'initials',person:q.person};
    default:return exposed(q);
  }
}
// Plate dimensions and viewpoint are measurable even while the sheet is
// loose. A closed bag never gets options, labels or an anticipated location.
function loosePlate(s,x){
  if(x.facts[0]?.t!=='field')return {};
  const board=s.world.puzzles[x.to].board,measure={};
  for(const key of ['w','h','rear','reversed','reverse','back','mirror','vertical','dyes','angle']){
    if(Object.hasOwn(board,key))measure[key]=board[key];
  }
  if(board.mode==='binding')measure.eyelets=board.options.length;
  return {measure};
}
function openPaper(s,x){
  const packet=portable(s,x);
  if(x.type==='pass')return {...packet,text:'Staff entrance · '+s.world.setting.venue.name};
  const stub=x.impression;
  const returnNote=stub?{mark:stub.mark,observation:stub.observation,...(stub.enclosure?{enclosure:stub.enclosure}:{}),returned:stub.time===null?null:markTime(stub.time)}:null;
  return {...packet,...loosePlate(s,x),...imprint(s,x),...(stub?{returnNote}:{}),cut:s.display.cuts[x.to],facts:x.facts.map(s.laid.has(x.id)?exposed:outside)};
}
function record(s,p){
  const e=s.world.history.events[s.world.puzzles.indexOf(p)];
  return {time:e.summary.time,place:e.at,author:e.actor,quote:e.summary.quote,paper:e.sheet||e.record,
    ...(e.work?{caption:e.work.caption,fixture:e.work.fixture}:{}),
    ...(e.wear?{wear:e.wear,ink:e.ink}:{}),...(e.summary.exhibit?{exhibit:e.summary.exhibit}:{})};
}
function assembly(s,p){
  return {...p.board,facts:[...p.local,...p.need.flatMap(k=>item(s,k).facts)].map(exposed)};
}
function surface(s,p){
  // Exclude captions, instructions, walkthroughs and undecided samples.
  const {kind,title,prompt,options,...work}=assembly(s,p);
  const masks=s.examined.get(p.id)||[];
  if(work.mode==='alley')work.count=null;
  work.options=options.map((o,i)=>{
    if(work.mode==='rake')return {label:o.label,cuts:o.cuts.map((x,j)=>masks[i]&(1<<j)?x:null)};
    if(['dust','hollow','lining','powder'].includes(work.mode)&&!masks[i])return {label:o.label};
    return o;
  });
  const event=s.world.history.events[s.world.puzzles.indexOf(p)];
  if(event.work){
    work.inscription=event.work.appearance||desks.get(work.mode).appearance;
    if(work.mode==='sight')work.action='Open drawer';
    if(work.mode==='docket')work.action='Open pocket';
    if(work.mode==='tubes')work.action='Run capsule';
  }
  return work;
}
function spot(s,id){
  const {id:alias,name,skin}=face(s,id);
  return {id:alias,name,skin};
}
// A split collection ticket is only visible once the last fitting
// has been opened. Its two halves label the agent and the actual bag.
function workTicket(job){
  if(job?.collection){
    const {kind,by,at,ink,record}=job.collection;
    return {collection:{kind,by,at,ink,record}};
  }
  if(!job?.stub)return {};
  const {by,bag,mark,record}=job.stub;
  return {ticket:{by,bag,mark,record}};
}
function closeup(s){
  const id=s.focus,p=station(s,id),x=item(s,id);
  const shell=spot(s,id);
  if(x)return {...shell,detail:face(s,id).detail,inside:[portable(s,x)]};
  if(!p)return {...shell,detail:face(s,id).detail};
  const job=s.world.history.events[s.world.puzzles.indexOf(p)].work;
  if(s.solved.has(id))return {...shell,leaf:true,...(job?{detail:job.opened}:{}),inside:unclaimed(s,p).map(k=>portable(s,item(s,k))),
    ...(p===goal(s)?{sealed:true,...(s.world.config.v!=='1'?{release:closeLabel(s.world.setting),
        ...workTicket(job),
        ...(s.world.history.cargo?{parcel:s.world.setting.object,wrap:s.world.setting.incident.wrap}:{})}:{})}:{})};
  if(mounted(s,p))return {...shell,board:surface(s,p)};
  return {...shell,detail:job?(job.appearance||desks.get(job.mode).appearance):face(s,id).detail,cut:profile(s,p),
    ...(!attached(s,p).length?{}:{papers:attached(s,p).map(k=>openPaper(s,item(s,k)))})};
}

function ending(s){
  return s.world.config.v==='1'?s.world.history.ending:completedFile(s.world);
}
export function view(s){
  const {world:w,location}=s,v=w.setting.venue,here=w.rooms[location];
  const game={config:w.config,revision:s.revision,remember:s.remember,location,
    case:{title:w.setting.title,date:w.setting.date,venue:v.name,site:v.id,place:v.locale,
      family:venueById.get(v.id).family,intro:brief(s)},
    rooms:w.rooms.map(({id,name,x,y,z=0,doors})=>({id,name,x,y,z,doors})),look:here.look,detail:here.detail,
    spots:s.display.surfaces[location].flatMap((id,slot)=>s.bag.has(id)?[]:[{...spot(s,id),slot}]),
    inventory:[...s.bag].filter(k=>!s.laid.has(k)).map(k=>portable(s,item(s,k)))};
  if(s.closed)game.ending=ending(s);else if(s.focus)game.focus=closeup(s);
  return game;
}

function nextReachable(s){
  const open=roomRange(s);
  const here=s.world.rooms.filter(a=>open.has(a.id)).sort((a,b)=>(b.id===s.location)-(a.id===s.location));
  if(s.solved.has(goal(s).id))return goal(s);
  for(const room of here)for(const id of s.display.surfaces[room.id]){
    const p=station(s,id),x=item(s,id);
    if(x&&!s.bag.has(id))return x;
    if(!p)continue;
    if(s.solved.has(id)?unclaimed(s,p).length:p.need.every(k=>s.bag.has(k)))return p;
  }
  throw new Error('No available action');
}
const nudge={
  keys:'Look closely at the shapes, including which way they face.',
  objects:'There is more to the surface than its first appearance.',
  paper:'Look at the paper itself before reading what is on it.',
  maps:'Check the viewpoint of each item on the table.',
  order:'Look for a part that can only meet one other part.',
  logic:'Keep the ideas you can rule out separate from the ones that are still possible.',
  words:'Is there anything on the paper that changes how you read it?',
  numbers:'What exactly is included in each figure?'
};
function answerText(p){
  const {selection,options}=p.board;
  if(selection==='turns'){
    return p.expected.map((v,i)=>{
      const o=options[i],sides=[bearings[v],bearings[(v+(o.straight?2:1))%4]];
      return o.label+' · '+sides.join(' to ');
    }).join('. ')+'.';
  }
  return p.expected.map(x=>options[x].label).join(selection==='set'?' + ':' → ')+'.';
}
function clue(s,input){
  const {step,confirm}=input;
  requireMove([1,2,3].includes(step)&& (step!==3||confirm===true),'Choose a hint level.');
  const focus=station(s,s.focus);
  const target=focus&&!s.solved.has(focus.id)?focus:nextReachable(s);
  const onTable=focus===target&&!s.solved.has(focus.id);
  const key=(onTable?'desk':'room')+target.id+(onTable?attached(s,focus).length:'');
  const previous=s.nudges.get(key)||0;
  requireMove(step<=previous+1,'Start with the first hint.');
  let lines;
  if(onTable&&mounted(s,focus)){
    const {kind,mode}=focus.board;
    lines=[kindOf(mode)?focus.hints[0]:{sorter:'The side pocket is more important than it looks.',rake:'Try changing the direction of the light.',
      fold:'Where is the thickness of the paper greatest?',circuit:'Consider what each test actually rules out.',
      relief:'The staff are moving. The post stays put.',sweep:'Corners can be more restrictive than they look.',
      table:'One scrap has an extra detail.',chain:'Which side of the paper was marked?'}[mode]||nudge[kind],
      focus.hints[1],answerText(focus)];
  }else if(onTable){
    const awaiting=focus.need.map(k=>item(s,k)).filter(x=>!s.laid.has(x.id));
    const present=awaiting.find(x=>s.bag.has(x.id));
    const next=present||nextReachable(s);
    const kind=profile(s,focus).material;
    const [look,thing]={
      brass:['Some of the marks in the brass are deeper than others.','the grooves'],
      sewn:['There are little changes of direction in the thread.','the stitching'],
      punched:['Notice the spacing and height of the little pins.','the round marks'],
      wax:['The seal has a very uneven rim.','the wax impressions'],
      tear:['There is still a scrap of paper under the clip.','the torn edges']
    }[kind];
    lines=[look,
      present?'Compare '+thing+' with what you’ve collected.':
        'Spend a little time in '+s.world.rooms[next.room].name+'.',
      present?'Open the '+portable(s,present).name+' in your bag and lay it here.':
        'Examine the '+face(s,next.id).name+' in '+s.world.rooms[next.room].name+'.'];
  }else{
    const room=s.world.rooms[target.room].name;
    lines=[s.solved.has(target.id)?'Look again inside something you have already opened.':
      'Try opening one ordinary object and staying with it for a moment.',
      'Spend a moment in '+room+'.',
      'Examine the '+face(s,target.id).name+' in '+room+'.'];
  }
  s.nudges.set(key,Math.max(previous,step));
  return {type:'hint',step,text:lines[step-1]};
}
function attempt(s,p,choice){
  const {selection,options,count,mode}=p.board;
  const trail=selection==='trail',turns=selection==='turns';
  if(!Array.isArray(choice)||!choice.length||choice.length>(trail?48:options.length)||
    (mode!=='alley'&&count!==null&&count!==choice.length)||(!turns&&!trail&&new Set(choice).size!==choice.length)||
    choice.some((i,j)=>!Number.isInteger(i)||i<0||i>=(turns?(options[j].straight?2:4):options.length)))
    throw new UserError('That arrangement is incomplete.');
  const a=selection==='set'?[...choice].sort((x,y)=>x-y):choice;
  if(['dust','hollow','rake','lining','powder'].includes(mode)){
    const marks=s.examined.get(p.id)||[];
    requireMove(a.every(i=>marks[i]));
  }
  const ok=trail?isTrail(assembly(s,p),a):a.length===p.expected.length&&a.every((x,i)=>x===p.expected[i]);
  if(!ok){s.mistakes++;return {type:'retry'};}
  s.solved.add(p.id);
  return {type:'opened'};
}
function sample(s,p,input){
  const {index,side}=input,{mode,options}=p.board;
  requireMove(['dust','hollow','rake','lining','powder'].includes(mode)&&Number.isInteger(index)&&(!!options[index]||(index===-1&&mode==='rake')));
  requireMove(mode!=='rake'||(Number.isInteger(side)&&side>=0&&side<4));
  const samples=s.examined.get(p.id)||options.map(()=>0);
  if(index===-1)samples.forEach((_,i)=>{samples[i]|=1<<side;});
  else samples[index]|=1<<(mode==='rake'?side:0);
  s.examined.set(p.id,samples);
}
export function play(s,input){
  if(!input||typeof input!=='object'||Array.isArray(input))throw new UserError('Use a case action.');
  const {cmd,revision,id}=input;
  if(cmd==='resume')return {event:{type:'resume'},game:view(s)};
  requireMove(revision===s.revision,'This case has changed. Reopen it to continue.');
  requireMove(!s.closed,'This case has been closed.');
  let event={type:cmd};
  const key=s.display.internal.get(id),p=station(s,s.focus),x=item(s,key);
  switch(cmd){
    case 'go':
      requireMove(Number.isInteger(id)&&roomRange(s).has(id),'The door stays shut.');
      s.location=id;s.visited.add(id);s.focus=null;break;
    case 'inspect':
      requireMove(s.display.surfaces[s.location].includes(key)&&!s.bag.has(key));
      s.focus=key;break;
    case 'back':s.focus=null;break;
    case 'read':
      requireMove(x&&s.bag.has(key));
      event.paper=openPaper(s,x);break;
    case 'take':
      requireMove(x&&!s.bag.has(key)&&
        (x.from===null?key===s.focus:p&&s.solved.has(p.id)&&p.gives.includes(key)));
      s.bag.add(key);
      if(key===s.focus)s.focus=null;
      break;
    case 'place':
      requireMove(s.focus&&x&&s.bag.has(key)&&!s.laid.has(key));
      if(p&&!s.solved.has(p.id)&&p.need.includes(key)){
        s.laid.add(key);event.type='fit';
      }else event.type='apart';
      break;
    case 'journal':
      event.leaves=[...s.solved].map(k=>record(s,station(s,k)));break;
    case 'recover':
      requireMove(p&&p===goal(s)&&s.solved.size===s.world.puzzles.length);
      s.closed=true;s.focus=null;break;
    case 'hint':event=clue(s,input);break;
    case 'sample':
    case 'try':
      requireMove(p&&p.id===key&&!s.solved.has(key)&&mounted(s,p));
      if(cmd==='try')event=attempt(s,p,input.choice);
      else sample(s,p,input);
      break;
    default:throw new UserError('Unknown case action.');
  }
  s.revision++;
  return {event,game:view(s)};
}
