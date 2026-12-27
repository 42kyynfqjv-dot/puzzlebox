import {names, venues, incidents} from './catalog.js';
import {range, upper} from './random.js';

export function castSetting(r, level) {
  const venue=r.pick(venues), [title,object,stakes,returnText,icon]=r.pick(venue.treasures);
  const incident=r.pick(incidents), who=r.sample(names,level+4);
  const courier=who.pop();
  const roles=r.shuffle(venue.staff);
  const people=who.map((name,i)=>({name,job:roles[i]}));
  const date=r.pick(['12 May','23 June','16 September','8 April','19 August','30 October'])+' '+r.int(1925,1938);
  const intro=stakes+' '+incident.opener+' Now the special delivery is missing. Follow the staff records and bring back the '+object+'.';
  return {venue,title,object,icon,incident,courier,people,date,intro,returnText};
}
function route(rooms,start,end) {
  const q=[[start]], visited = new Set([start]);
  for (const path of q) {
    const u=path.at(-1);
    if (u===end) return path;
    for(const v of rooms[u].doors) {
      if (!visited.has(v)) { visited.add(v); q.push([...path,v]); }
    }
  }
  throw new Error('Disconnected venue');
}
export function time(min) {
  return [Math.floor(min/60),min%60].map(a=>String(a).padStart(2,'0')).join(':');
}
const extras = ['Front steps','Side entrance','Service yard','Gate lodge','Delivery van'];
const signoffs = [
  ['dispatch book','checked the dispatch book. One line has been underlined twice.'],
  ['counterfoil','filed a counterfoil with a pencilled comment.'],
  ['shift book','left a few words for the next shift.'],
  ['tally sheet','pinned a note to the tally sheet.'],
  ['message slip','sent a message to the front desk.']
];
// First simulate custody and staff posts. The puzzle factory receives this trace,
// never the other way around. Delivery stops change the state of the same parcel.
export function simulate(r, setting, layout) {
  const {rooms,positions}=layout, n=positions.length;
  const {people,incident,courier,object}=setting;
  const events=[];
  const intermediate = range(n).slice(1,-1).filter(i=>positions[i]!==0);
  const stops=r.sample(intermediate,r.int(0,Math.min(2,intermediate.length)));
  const home=rooms[0].name, last=rooms.at(-1).name;
  const diversions = r.shuffle([
    ['the collection tray was full','Every slot is taken. Send the special delivery on.'],
    ['the storage cupboard was being aired','Cupboard still open for airing. Please find a closed place for this.'],
    ['the desk was closing early','Closing this desk early today. Nothing can stay here overnight.']
  ]);
  let minute = r.int(8,12)*60+r.int(0,3)*5;
  const state = {place:0, wrap:'plain paper', custodian:null, status:'received'};
  const traces=r.shuffle(incident.traces);
  const witnesses = r.shuffle([
    incident.note,
    'The delivery book shows a single arrival for the '+object+'. No one has signed for collection.',
    'I saw '+courier+' pass with '+incident.wrap+'. The string was tied in a double bow.',
    'There were '+incident.trace+' in the empty sorting tray. I put a sample in the file.',
    'Only '+courier+' had permission to move special deliveries that shift.',
    'A call came from '+home+'. The owner still needs the '+object+' today.',
    'We checked the street door. No special deliveries had left the building.',
    'The handover sheet says to look for '+incident.wrap+' instead of the usual brown paper.'
  ]);
  const pathLog = [];
  for(let i=0;i<n;i++) {
    const room=positions[i], at=rooms[room].name;
    const posts = r.shuffle([at,...r.sample(rooms.filter(a=>a.id!==room).map(a=>a.name),people.length-1)]);
    while (posts.length<people.length) posts.push(extras[posts.length]);
    const roster = r.shuffle(people).map((p,j)=>({person:p.name,post:posts[j]}));
    const actor=roster.find(row=>row.post===at).person;
    const before={...state};
    let text, quote, type, path=[], reason='';
    const [record,verb]=r.pick(signoffs);
    if (i===0) {
      type='protect';
      state.wrap=incident.wrap;
      state.custodian=courier;
      state.status='in transit';
      reason=incident.cause;
      text=actor+' wrapped the '+object+' in '+incident.wrap+' when '+reason+'. '+courier+' took charge of it.';
      quote='I used '+incident.wrap+' to '+incident.motive+'. '+courier+' has it now.';
    } else if (i===n-1 || (stops.includes(i) && state.place!==room)) {
      path=route(rooms,state.place,room);
      pathLog.push(path);
      state.place=room;
      if (i===n-1) {
        type='deposit';
        state.status='held'; state.custodian=actor;
        text=courier+' brought the '+object+' to '+at+'. '+actor+' signed it in for safekeeping.';
        quote='Received from '+courier+' in '+incident.wrap+'. Hold for personal collection.';
      } else {
        type='divert';
        [reason,quote]=diversions.pop();
        text=actor+' met '+courier+' at '+at+', but '+reason+'. The delivery had to move again.';
      }
    } else {
      type='record';
      text=actor+' '+verb;
      quote=room===0 && traces.length ? traces.pop() : witnesses.pop();
    }
    if (i) minute+=r.int(5,13)+path.length*2;
    events.push({i, type, minute, room, at, roster, actor, before, after:{...state},path, reason,record,
      summary:{time:time(minute),place:at,text,quote}});
  }
  const stopNames=events.filter(e=>e.type==='divert').map(e=>e.at);
  const travel=stopNames.length ? ' After a stop at '+stopNames.join(' and another at ')+', '+courier+' found a safe place in '+last+'.' :
    ' '+courier+' took it straight from '+home+' to '+last+'.';
  const ending={headline:upper(object)+' recovered', explanation:'When '+incident.cause+', '+events[0].actor+
      ' used '+incident.wrap+' to '+incident.motive+'.'+travel+' '+incident.resolution, returnText:setting.returnText};
  return {events,pathLog,ending};
}
