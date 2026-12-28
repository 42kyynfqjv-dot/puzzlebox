import {verifySecond} from './second/verify.js';
import {solve} from './solve.js';
import {count,normalize} from './settings.js';

function check(ok,msg) { if(!ok) throw new Error('Rejected case: '+msg); }
const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
const equalSet=(xs,ys)=>same([...xs].sort(),[...ys].sort())&&new Set(xs).size===xs.length;
const contains=(x,i)=>!!(x&(1<<i));
const clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
const modeKind={
  cupboard:'keys',dust:'objects',postcard:'paper',alibi:'logic',
  porter:'maps',tubes:'order',wheel:'words',clockwork:'numbers',
  imprint:'keys',register:'keys',ring:'keys',
  toolkit:'objects',slide:'objects',hollow:'objects',
  tear:'paper',carbon:'paper',patch:'paper',
  manifest:'logic',donor:'logic',certify:'logic',cabinets:'logic',
  roster:'logic',dispute:'logic',hooks:'logic',
  trail:'maps',missing:'maps',sight:'maps',
  latches:'order',relay:'order',procedure:'order',
  stencil:'words',telegram:'words',acrostic:'words',
  ledger:'numbers',weigh:'numbers',freight:'numbers'
};
function verifyHistory(w) {
  const {rooms,history:h,setting:s,puzzles}=w;
  check(h.events.length===puzzles.length,'event count');
  check(new Set([s.courier,...s.people.map(p=>p.name)]).size===s.people.length+1,'duplicate identity');
  let parcel={place:0,wrap:'plain paper',custodian:null,status:'received'}, minute=0;
  const paths=[];
  if(s.story!=='delivery') parcel={place:0,wrap:'none',custodian:null,status:'unrecorded'};
  for(let i=0;i<h.events.length;i++) {
    const e=h.events[i],p=puzzles[i];
    check(e.i===i && e.room===p.room && e.at===rooms[e.room].name && e.summary.place===e.at,'event location');
    check(e.minute>minute && clock(e.minute)===e.summary.time && e.summary.time===p.board.stamp,'event time');
    check(e.summary.text.includes(e.actor) && typeof e.summary.quote==='string' && e.summary.quote.length>0,'unsubstantiated record');
    check(equalSet(e.roster.map(row=>row.person),s.people.map(person=>person.name)) &&
      new Set(e.roster.map(row=>row.post)).size===e.roster.length &&
      e.roster.some(row=>row.person===e.actor&&row.post===e.at),'alibi');
    check(same(e.before,parcel),'discontinuous custody');
    if(s.story!=='delivery') {
      const terminal={loan:'matched',replica:'protected',keepsake:'concealed'}[s.story];
      const inspected={loan:'located file',replica:'certified',keepsake:'packed'}[s.story];
      check(terminal && ['start','inspect','forward','end','note'].includes(e.type),'unknown history');
      if(e.type==='start') {
        check(i===0&&e.summary.text.includes(s.incident.cause),'unmotivated start');
        parcel={place:0,wrap:s.incident.wrap,custodian:s.courier,status:s.story==='loan'?'searching':'in transit'};
      } else if(e.type==='note') check(!e.path.length&&i>0&&i!==w.goal,'unreachable note');
      else {
        check(e.path.length>=2&&e.path.length<=rooms.length&&e.path[0]===parcel.place&&e.path.at(-1)===e.room&&e.minute-minute>=e.path.length,'broken record route');
        for(let j=1;j<e.path.length;j++)check(rooms[e.path[j-1]].doors.includes(e.path[j]),'inaccessible record');
        paths.push(e.path);parcel.place=e.room;
        if(e.type==='inspect') parcel.status=inspected;
        if(e.type==='end') {
          check(i===w.goal&&e.summary.text.includes(s.object),'misplaced conclusion');
          parcel.custodian=s.story==='keepsake'?null:e.actor;
          parcel.status=terminal;
          if(s.story==='loan') check(e.summary.text.includes(s.lender)&&h.ending.explanation.includes(s.lender),'wrong lender');
        }
      }
    } else if(e.type==='protect') {
      check(i===0 && e.reason===s.incident.cause && e.summary.text.includes(s.object),'initial cause');
      parcel={place:0,wrap:s.incident.wrap,custodian:s.courier,status:'in transit'};
    } else if (e.type==='deposit'||e.type==='divert') {
      check(parcel.status==='in transit' && e.path[0]===parcel.place && e.path.at(-1)===e.room &&
        e.path.length>1 && e.path.length<=rooms.length && e.minute-minute>=e.path.length,'impossible journey');
      for(let j=1;j<e.path.length;j++) check(rooms[e.path[j-1]].doors.includes(e.path[j]),'walk through wall');
      paths.push(e.path);
      parcel.place=e.room;
      if(e.type==='deposit') {
        check(i===w.goal && e.summary.text.includes(s.object),'premature recovery');
        parcel.custodian=e.actor;parcel.status='held';
      } else check(e.reason && e.summary.text.includes(e.reason),'missing diversion');
    } else check(e.type==='record' && !e.path.length && parcel.status==='in transit','bad record');
    check(same(e.after,parcel),'custody changed');
    minute=e.minute;
    const name=p.board.options[p.expected[0]]?.label;
    if(p.board.mode==='roster'||p.board.mode==='hooks'||p.board.mode==='alibi'||(p.board.mode==='dispute'&&!p.board.findMistake))
      check(name===e.actor,'wrong witness');
  }
  check(parcel.status===({delivery:'held',replica:'protected',loan:'matched',keepsake:'concealed'})[s.story]&&same(paths,h.pathLog)&&h.ending.explanation.includes(rooms[parcel.place].name)
    && h.ending.explanation.includes(s.incident.cause)&&(h.ending.headline+' '+h.ending.explanation).toLowerCase().includes(s.object),'inconsistent ending');
}
export function validate(world) {
  if(world.config.v!=='1')return verifySecond(world,explore);
  const {config,rooms,puzzles,items,goal}=world;
  const n=puzzles.length;
  check(n>=3&&n<=10&&n===count(normalize(config))&&Number.isInteger(goal)&&goal>=0&&goal<n,'length or goal');
  check(items.length<=3*n&&rooms.length>=3&&rooms.length<=5,'map limits');
  check(equalSet([...new Set(puzzles.map(p=>p.board.kind))],config.kinds),'category mix');
  check(new Set([...puzzles,...items].map(p=>p.id)).size===n+items.length,'nonunique object');
  const inventory=new Map(items.map(x=>[x.id,x]));
  const coords=new Set();
  check(new Set(rooms.map(x=>x.look)).size===rooms.length&&rooms.every(x=>x.look&&x.detail),'empty or duplicated room');
  for(const [i,room] of rooms.entries()) {
    check(i===room.id && Number.isInteger(room.x)&&Number.isInteger(room.y)
      &&room.x>=0&&room.x<3&&room.y>=0&&room.y<3,'invalid floor plan');
    coords.add(room.x+','+room.y);
    if(room.gate!==null) check(inventory.get(room.gate)?.type==='pass'&&inventory.get(room.gate).to===i,'unavailable pass');
    check(new Set(room.doors).size===room.doors.length && room.doors.every(j=>rooms[j]?.doors.includes(i)
      &&Math.abs(rooms[j].x-room.x)+Math.abs(rooms[j].y-room.y)===1),'broken doorway');
    const targets=[...puzzles.filter(p=>p.room===i),...items.filter(p=>p.from===null&&p.room===i)];
    check(targets.length>0&&targets.length<=5&&equalSet(room.spots,targets.map(p=>p.id)),'invalid hotspots');
  }
  check(!rooms[0].gate&&coords.size===rooms.length,'blocked entrance or overlapping rooms');
  check(items.some(x=>x.from===null&&x.room===0)||puzzles.some(p=>p.room===0&&!p.need.length),'no opening lead');
  for(const item of items) {
    check(rooms[item.room] && (item.from===null||puzzles[item.from]?.room===item.room),'impossible item location');
    if(item.type==='pass') check(item.from!==null&&rooms[item.to]?.gate===item.id,'orphan pass');
    else check(item.type==='evidence'&&puzzles[item.to]?.need.includes(item.id)&&item.facts.length>0,'orphan evidence');
  }
  for(const [i,p] of puzzles.entries()) {
    check(rooms[p.room] && modeKind[p.board.mode]===p.board.kind,'station or category');
    check(equalSet(p.gives,items.filter(x=>x.from===i).map(x=>x.id)),'incorrect reward');
    check(equalSet(p.need,items.filter(x=>x.to===i&&x.type==='evidence').map(x=>x.id)),'missing prerequisite');
    check(p.hints.length===3&&p.hints.every(x=>typeof x==='string'&&x.length>0),'missing hints');
    const facts=[...p.local,...p.need.flatMap(id=>inventory.get(id).facts)];
    if(i===goal&&config.kinds.includes('logic')) {
      const expectedMode={delivery:'manifest',loan:'donor',replica:'certify',keepsake:'cabinets'}[world.setting.story];
      check(p.board.mode===expectedMode,'unrelated conclusion');
      check(!p.local.some(q=>!q.place || !q.time),'unearned exhibit');
      check(items.filter(x=>x.type==='evidence'&&x.to===i).every(x=>x.from!==null&&x.facts.every(q=>
        same(q,world.history.events[x.from].summary.exhibit))),'misfiled parent exhibit');
      const exhibits=world.history.events.slice(0,-1).filter(e=>e.summary.exhibit);
      check(exhibits.length===facts.length&&exhibits.length>=2,'absent exhibit');
      for(const e of exhibits) {
        const x=e.summary.exhibit;
        check(x.place===e.at&&x.time===e.summary.time&&facts.some(q=>same(q,x)),'unavailable premise');
        if(x.t==='loanTrace') {
          check(e.roster.every(a=>x.rows.some(b=>same(a,b)))&&x.places.includes(e.roster.find(a=>a.person===world.setting.lender).post)!==x.negative,'wrong donor trace');
        }
      }
      if(p.board.mode==='donor') check(p.board.options[p.expected[0]].label===world.setting.lender,'wrong lender');
    }
    if(p.board.mode==='porter') {
      check(facts.find(x=>x.t==='destination').room===rooms[p.room].name,'wrong walk destination');
      check(rooms.every(r=>p.board.options.some(o=>o.label===r.name&&o.x===r.x&&o.y===r.y&&
        equalSet(r.doors.map(i=>rooms[i].name),o.doors)))&&p.board.options.length===rooms.length,'false map');
    }
    check(['one','series','set','turns'].includes(p.board.selection),'unknown control');
    check((p.board.selection==='turns')===(p.board.mode==='tubes'),'incorrect rotation control');
    if(p.board.mode==='relay') check(p.board.options.length===p.board.count+1,'wrong coupler count');
    if(p.board.mode==='slide'||p.board.mode==='cupboard') check(p.board.selection==='series','unordered physical sequence');
    if(p.board.mode==='dust') check(p.board.selection==='set','unordered pair');
    const answers=solve({...p.board,facts});
    check(answers.length===1,'ambiguous or unsolvable evidence');
    check(same(answers[0],p.expected),'grading disagrees with evidence');
    check(p.board.selection==='set'?p.board.count===null:p.board.count===answers[0].length,'input control');
    if(['tear','carbon'].includes(p.board.mode)) {
      const slips=facts.flatMap(x=>x.slips);
      const assembled=answers[0].map((x,j)=>{
        const slip=slips.find(s=>s.label===p.board.options[x].label);
        return p.board.mode==='carbon'&&j?slip.text.split(' ').slice(1).join(' '):slip.text;
      }).join(' ');
      check(assembled.endsWith(world.history.events[i].summary.quote),'unrelated torn text');
    } else if(p.board.mode==='patch') {
      check(p.board.options[answers[0][0]].text==='the '+world.history.events[i].record,'wrong recovered record');
    } else if(p.board.mode==='roster') {
      const e=world.history.events[i];
      check(p.board.target===e.at&&facts.every(q=>q.places.includes(e.roster.find(x=>x.person===q.person)?.post)!==q.excluded),'false duty record');
    } else if(p.board.mode==='dispute') {
      const e=world.history.events[i];
      const mistaken=facts.filter(q=>q.who.includes(e.actor)===q.excluded);
      check(mistaken.length===1&&(!p.board.findMistake||p.board.options[p.expected[0]].label===mistaken[0].speaker),'contradictory statement');
    }
  }
  verifyHistory(world);
  return explore(world);
}

// State-space proof. Picking up an exposed item and revisiting a room commute
// with all other actions. There are no consumables. Close each state under
// travel and collection, then explore *every* permitted order of solves.
export function explore({puzzles,rooms,items,goal}) {
  const n=puzzles.length,all=(1<<n)-1;
  const seen=new Set([0]);
  // Each edge adds exactly one solve. Set insertion order is breadth first,
  // so all counts from the previous depth arrive before a subset is visited.
  // Even the largest possible 10! fits in an unsigned 32-bit count.
  const orders=new Uint32Array(all+1);orders[0]=1;
  let choices=0,branches=0;
  for(const mask of seen) {
    const hand=new Set(items.filter(x=>x.from!==null&&contains(mask,x.from)).map(x=>x.id));
    const reach=new Set([0]);
    for(const a of reach) {
      for(const target of rooms[a].doors) if(!rooms[target].gate||hand.has(rooms[target].gate)) reach.add(target);
    }
    for(const x of items) if(x.from===null&&reach.has(x.room)) hand.add(x.id);
    if(contains(mask,goal)) {
      check(mask===all,'shortcut to final parcel');
      check(reach.size===rooms.length && hand.size===items.length,'unreachable evidence');
      continue;
    }
    let next=0;
    for(let i=0;i<n;i++) {
      if(contains(mask,i)||!reach.has(puzzles[i].room)||puzzles[i].need.some(id=>!hand.has(id))) continue;
      next++;
      const nextMask=mask|(1<<i);
      seen.add(nextMask);
      orders[nextMask]+=orders[mask];
    }
    check(next>0,'dead end, cycle or inaccessible room');
    choices+=next;if(next>1) branches++;
  }
  check(seen.has(all),'unreachable ending');
  return {states:seen.size,transitions:choices,branchStates:branches,orders:orders[all]};
}
