import {inspectDispatch} from '../third/inspect-dispatch.js';
import {review,readDate} from '../programme/review.js';
import {demonstrationText} from '../programme/local.js';
import {inspectTransfers} from './inspect-transfers.js';
import {kindOf} from '../third/read.js';
import {fieldFace} from '../third/tables.js';
import {repairs} from '../third/repairs.js';
import {witnesses} from '../third/witnesses.js';
import {count,normalize} from '../settings.js';
import {solve} from '../solve.js';
import {isTrail} from './read.js';
import {incidents} from './incidents.js';
import {venueById,plans} from './catalog.js';

// Kept independent of the mechanism registry. A misplaced category can pass
// the puzzle solver while breaking the player's selection.
const index={
  keys:'register ring imprint cupboard ward split',
  objects:'dust toolkit hollow slide rake slider',
  paper:'postcard tear carbon patch fold panorama',
  logic:'dispute hooks alibi roster table credit circuit chain relief',
  maps:'trail sight missing sweep docket',
  order:'latches relay tubes braid sorter',
  words:'acrostic wheel stencil telegram ribbon typecase',
  numbers:'freight weigh ledger clockwork scale postage'
};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const unique=a=>a.length===new Set(a).size;
const matching=(a,b)=>unique(a)&&a.length===b.length&&eq([...a].sort(),[...b].sort());
function check(test,why){if(!test)throw new Error('Rejected world / '+why);}
function mapCheck(w){
  const {rooms,puzzles,items,setting:{venue:v}}=w;
  check(rooms.length===(puzzles.length<5?3:puzzles.length<8?4:6),'wing count');
  check(!rooms[0].gate&&!rooms[1].gate&&rooms[0].name===v.entry,'entrance closed');
  check(unique(rooms.map(r=>r.name))&&unique(rooms.map(r=>[r.x,r.y,r.z].join('/'))),'room overlap');
  const shape=plans[v.plan];
  for(const [i,a] of rooms.entries()){
    const interior=v.rooms.find(x=>x.name===a.name)?.interior;
    check(a.id===i&&a.z===Number(shape[i][2])&&a.detail&&a.look===''+(i?(interior==='store'?'stores':interior):'reception'),'wrong interior');
    check(!/Loft|Attic|Upper/.test(a.name)||a.z===1,'upper room');
    check([a.x,a.y].every(z=>Number.isInteger(z)&&z>=0&&z<=2),'coordinates');
    for(const [j,b] of rooms.entries()){
      const dx=a.x-b.x,dy=a.y-b.y;
      check(dx*dx+dy*dy===Math.pow(shape[i][0]-shape[j][0],2)+Math.pow(shape[i][1]-shape[j][1],2),'wrong footprint');
    }
    check(a.doors.length&&unique(a.doors)&&a.doors.every(j=>{
      const b=rooms[j];
      return b&&b.doors.includes(i)&&Math.abs(a.x-b.x)+Math.abs(a.y-b.y)+Math.abs(a.z-b.z)===1;
    }),'false door');
    if(a.gate)check(items.some(x=>x.id===a.gate&&x.to===i&&x.type==='pass'),'unobtainable pass');
    const props=[...puzzles,...items.filter(x=>x.from===null)].filter(x=>x.room===i);
    check(a.spots.length>0&&a.spots.length<=4&&matching(a.spots,props.map(x=>x.id)),'hotspots');
  }
}
const clock=t=>[Math.floor(t/60),t%60].map(x=>('0'+x).slice(-2)).join(':');
function inspectHistory(w){
  const {rooms,items,puzzles,history:h,setting:s}=w,n=puzzles.length;
  const people=s.people.map(x=>x.name);
  check(review(w),'inconsistent local programme');
  if(s.incident.id.startsWith('local-'))check(eq(s.incident,incidents.get(s.venue.id))&&
    (s.show||s.title===s.incident.title),'foreign incident');
  check(unique([...people,s.courier])&&unique(s.people.map(x=>x.job))&&s.people.every(x=>s.venue.staff.includes(x.job)),'staff');
  check(h.events.length===n&&h.master[0]===0&&h.master.at(-1)===n-1&&unique(h.master),'master document');
  const valid=(path,start,end)=>path[0]===start&&path.at(-1)===end&&unique(path)&&
    path.every((u,i)=>rooms[u]&&(!i||rooms[u].doors.includes(path[i-1])));
  let minute=0,master=0,runnerAt=0,available=0;
  const records=new Set();
  for(const [i,e] of h.events.entries()){
    const p=puzzles[i],arrivals=h.trips.filter(t=>t.to===i);
    const parents=items.filter(x=>x.type==='evidence'&&x.to===i&&x.from!==null);
    check(e.i===i&&e.room===p.room&&e.at===rooms[e.room].name&&e.summary.place===e.at,'archive room');
    check(e.sheet===e.record&&(i>0||e.record===s.venue.stock)&&e.summary.text.endsWith(' · '+e.sheet),'inconsistent stationery');
    check(e.summary.time===clock(e.minute)&&e.summary.time===p.board.stamp&&e.summary.text.includes(e.actor)&&
      e.summary.quote.length>16&&!/undefined|@|%/.test(e.summary.quote),'record');
    check(e.roster.some(x=>x.person===e.actor&&x.post===e.at)&&matching(people,e.roster.map(x=>x.person))&&
      unique(e.roster.map(x=>x.post)),'incompatible posts');
    check(matching(parents.map(x=>x.id),arrivals.map(t=>t.packet))&&
      matching(e.incoming,arrivals.map(t=>h.trips.indexOf(t))),'wrong incoming paperwork');
    for(const trip of arrivals){
      const x=parents.find(a=>a.id===trip.packet);
      check(trip.from===x.from&&trip.from<i&&trip.runner===s.courier&&valid(trip.path,x.room,e.room),'document route');
      check(valid(trip.collect,runnerAt,x.room),'false collection walk');
      // Ten seconds between adjacent rooms and ten seconds to collect.
      check(trip.departure*60>=available+10*trip.collect.length,'courier double booked');
      available=trip.arrival*60;runnerAt=e.room;
      check(trip.departure>minute&&trip.arrival>=trip.departure+trip.path.length&&trip.arrival<e.minute,'courier timeline');
      minute=trip.arrival;
      if(trip.kind==='original'){
        check(master===trip.from&&h.master.includes(i),'broken custody');master=i;
      }else check(trip.kind==='copy','unclassified copy');
      records.add(trip.packet);
    }
    check(e.master===(master===i)&&e.master===h.master.includes(i)&&e.minute>minute,'time or custody');
    const dispatch=h.trips.filter(t=>t.from===i);
    check(e.copies===dispatch.filter(t=>t.kind==='copy').length,'wrong copy count');
    const type=!i?'start':i===n-1?'end':!arrivals.length?'branch':arrivals.length>1?'merge':dispatch.length>1?'fork':'move';
    check(e.role===type,'inconsistent account');
    if(type==='start')check(e.summary.quote.includes(s.incident.start)&&e.summary.quote.includes(s.incident.wrap),'initial condition');
    if(type==='end')check(e.summary.quote.includes(s.incident.end)&&e.summary.quote.includes(s.object),'missing record');
    minute=e.minute;
  }
  check(records.size===h.trips.length&&h.filing.length===records.size&&master===n-1,'missing copies');
  let here=puzzles[n-1].room;
  check(unique(h.filing.map(a=>a.trip)),'duplicate return');
  for(const delivery of h.filing){
    const t=h.trips[delivery.trip],desk=puzzles[t.to].room;
    check(valid(delivery.collect,here,desk)&&valid(delivery.path,desk,puzzles[t.from].room)&&
      delivery.by===s.courier&&delivery.depart>=minute+delivery.collect.length&&delivery.minute>=delivery.depart+delivery.path.length,'impossible return trip');
    here=delivery.path.at(-1);minute=delivery.minute;
  }
  check(h.closed===minute&&minute<1440&&h.ending.object===s.object,'unfinished handover');
  if(!s.mission){
    if(!s.show)check(h.ending.returnText.endsWith(s.venue.coda),'wrong coda');
    return;
  }
  const job=s.mission;
  check(w.config.v==='3'&&job.scene===s.intro&&job.title===s.title&&job.trace===s.incident.start&&
    job.action&&job.object&&job.shape&&h.ending.returnText===job.after&&s.returnText===job.after&&
    s.incident.cause===h.ending.explanation,'unrelated story');
  if(s.story==='repair'||s.story==='witness'){
    const local=(s.story==='repair'?repairs:witnesses).get(s.venue.id);
    const words=s.story==='repair'&&readDate(w.config)&&demonstrationText(s.venue.id);
    check(local&&eq(job,words?{...local,...words}:local),'foreign object');
  }else check(job.id===s.story,'wrong event');
  let held=0;
  for(const event of h.events){
    check(held===event.before,'impossible collection');
    if(event.master)held=event.room;
    check(held===event.after,'impossible handover');
  }
  check(held===puzzles[n-1].room,'missing object');
}

function conclusion(w,b,a){
  const {truth}=w.history;
  check(b.mode===w.setting.story&&truth,'wrong question');
  const what=a.map(i=>b.options[i]);
  if(b.mode!=='circuit')check(w.setting.people.every(x=>b.options.some(y=>y.label===x.name&&y.job===x.job)),'wrong names');
  if(b.mode==='credit')check(matching(what.map(x=>x.job),truth.supporters),'incorrect receipt');
  else if(b.mode==='circuit')check(matching(what.map(x=>x.label),truth.faults),'incorrect lamp');
  else if(b.mode==='chain'){
    check(matching(truth.pile,b.options.map(x=>x.label))&&what[0].label===truth.pile[0],'substituted signature');
    for(const q of b.facts){
      const name=b.options.find(x=>x.label===q.face||x.job===q.face).label;
      const other=b.options.find(x=>x.seal===q.imprint).label;
      check(truth.pile.indexOf(other)-truth.pile.indexOf(name)===(q.trace==='upper'?1:-1),'impossible contact');
    }
  }else if(b.mode==='relief'){
    const roster=new Map(b.facts.find(q=>q.t==='firstShift').posts.map(t=>[t.desk,t.person]));
    for(const move of b.facts.find(q=>q.t==='reliefs').swaps){
      const seats=move.by==='desks'?move.pair:[...roster].filter(([,x])=>move.pair.includes(x)).map(([a])=>a);
      const [u,v]=seats;
      check(seats.length===2&&u!==v&&roster.has(u)&&roster.has(v),'invalid change');
      const previous=roster.get(u);
      roster.set(u,roster.get(v));roster.set(v,previous);
    }
    check(what[0].label===roster.get('Display')&&eq(truth.staff,truth.desks.map(x=>roster.get(x))),'incorrect keeper');
  }else check(false,'unknown conclusion');
}

function verifyBoard(w,p,i,facts){
  const b={...p.board,facts},e=w.history.events[i];
  const third=kindOf(b.mode);
  if(third)check(w.config.v==='3'&&third===b.kind&&fieldFace(b.mode)?.length===3,'wrong category or missing display');
  else check(index[b.kind]?.split(' ').includes(b.mode),'wrong category');
  check(['one','set','turns','series','trail'].includes(b.selection)&&
    (b.selection==='turns')===(b.mode==='tubes')&&
    (b.selection==='trail')===['slider','sorter'].includes(b.mode),'invalid controls');
  const proof=solve(b);
  check(proof.length===1&&eq(proof[0],p.expected),'ambiguous, impossible or incorrectly marked');
  const [answer]=proof,choice=b.options[answer[0]].label;
  check((['trail','set'].includes(b.selection)?b.count===null:b.count===answer.length)&&
    (b.selection!=='trail'||isTrail(b,answer))&&p.hints.length===3&&p.hints.every(Boolean),'control mismatch');
  if(third==='logic'){
    check(matching(b.options.map(x=>x.label),w.setting.people.map(x=>x.name)),'unidentified staff');
    if(b.mode!=='crews')check(choice===e.actor,'wrong event witness');
  }
  if(['alibi','roster','table','hooks'].includes(b.mode))check(choice===e.actor,'wrong signer');
  if(b.mode==='roster')check(b.target===e.at&&facts.every(q=>q.places.includes(e.roster.find(y=>y.person===q.person).post)!==q.excluded),'wrong roster');
  if(b.mode==='dispute'){
    const err=facts.filter(q=>q.who.includes(e.actor)===q.excluded);
    check(err.length===1&&choice===(b.findMistake?err[0].speaker:e.actor),'wrong witness');
  }
  if(b.mode==='patch')check(b.options[answer[0]].text==='the '+e.record,'false fragment');
  if(['tear','carbon'].includes(b.mode)){
    const scraps=facts.flatMap(q=>q.slips);
    const msg=answer.map((a,j)=>{
      const t=scraps.find(x=>x.label===b.options[a].label).text;
      return j&&b.mode==='carbon'?t.split(' ').slice(1).join(' '):t;
    }).join(' ');
    check(msg.endsWith(e.summary.quote),'unrelated paperwork');
  }
  if(b.mode==='docket'){
    check(facts.find(x=>x.t==='arrival').at===e.at&&b.options.length===w.rooms.length&&w.rooms.every(y=>
      b.options.some(q=>q.label===y.name&&q.x===y.x&&q.y===y.y&&q.z===y.z&&matching(q.doors,y.doors.map(j=>w.rooms[j].name)))),'false building plan');
  }
  if(i===w.goal&&!w.setting.mission&&w.config.kinds.includes('logic'))conclusion(w,b,answer);
}

export function verifySecond(w,explore){
  const {config,items,puzzles,rooms,goal}=w,n=puzzles.length;
  check(eq(normalize(config),config)&&n===count(config)&&goal===n-1&&items.length<=n*3,'invalid extent');
  check(matching(config.kinds,[...new Set(puzzles.map(p=>p.board.kind))]),'incorrect category selection');
  check(eq(w.setting.venue,venueById.get(w.setting.venue.id))&&(!config.venue||w.setting.venue.id===config.venue),'wrong building');
  check(unique([...items,...puzzles].map(x=>x.id)),'duplicate object');
  mapCheck(w);
  for(const x of items){
    check(rooms[x.room]&&(x.from===null||Number.isInteger(x.from)&&puzzles[x.from].room===x.room),'lost item');
    if(x.type==='pass')check(x.from!==null&&rooms[x.to].gate===x.id&&x.kind==='pass','orphan pass');
    else check(x.type==='evidence'&&puzzles[x.to].board.kind===x.kind&&x.facts.length>0&&(x.from===null||x.from<x.to),'broken edge');
  }
  for(const [i,p] of puzzles.entries()){
    const sources=items.filter(x=>x.type==='evidence'&&x.to===i);
    check(rooms[p.room]&&matching(sources.map(x=>x.id),p.need)&&
      matching(items.filter(x=>x.from===i).map(x=>x.id),p.gives)&&
      (i===goal||items.some(x=>x.from===i&&x.type==='evidence')),'invalid dependency');
    verifyBoard(w,p,i,[...p.local,...sources.flatMap(x=>x.facts)]);
  }
  inspectHistory(w);
  inspectTransfers(w);
  if(config.v==='3')inspectDispatch(w);
  return explore(w);
}
