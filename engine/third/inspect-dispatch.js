// Reconcile independent inventories. This reader has no access to counter
// recipes, recommended placements, generators, answer arrays or hints.
function verify(value,reason){if(!value)throw Error('Inconsistent dispatch: '+reason);}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const small=new Set(['hinge','gear','piece','cap','coil','token','photo']);
const broad=new Set(['ward','aperture','split','latches','boltbank']);
const fronts=new Set([...broad,'hollow','cupboard','register','lining']);
export function inspectDispatch(w){
  const {history:h,setting:s,rooms,puzzles,goal}=w,c=h.cargo;
  const moves=h.trips.flatMap((t,i)=>t.kind==='original'?[i]:[]);
  const last=h.events[goal],first=h.events[0];
  const activities=new Set(),counters=new Set();
  for(const [i,e] of h.events.entries()){
    const j=e.work;
    verify(j.appearance&&j.transaction&&j.fixture&&j.kind===puzzles[i].board.kind,'station');
    verify(!activities.has(j.transaction)&&!counters.has(j.mode),'repeated obligation');
    activities.add(j.transaction);counters.add(j.mode);
    verify(!/undefined|\bnull\b|[<>@]|\[object Object\]|look around|you need to|next puzzle/i.test(
      [j.appearance,j.transaction,j.entry,j.opened].join(' ')),'bad caption');
    if(s.mission){
      verify(![j.appearance,j.entry,j.transaction].some(line=>line.includes(s.mission.object)),'premature reveal');
      if(e.master)verify(c&&j.document===c.label,'different original');
      const fieldNote=s.mission.observation;
      if(fieldNote&&i===1)verify(j.seen===fieldNote&&j.seen!==s.mission.trace,'wrong local observation');
      if(j.seen)verify((e.master||i===1&&fieldNote)&&i&&i!==goal&&j.entry.includes(j.seen),'wrong witness statement');
      if(fieldNote&&i!==1)verify(!j.entry.includes(fieldNote),'repeated observation');
      if(!e.master)verify(!j.entry.includes('handed me the '+s.object),'parcel on a second branch');
    }
  }
  if(!s.mission){verify(!c,'unexpected cargo');return;}
  verify(c&&c.object===s.mission.object&&c.outer===s.object&&c.tag===s.incident.wrap&&c.at===last.room&&
    last.work.fixture===c.fixture&&last.work.opened.includes(c.tag),'parcel tag');
  const bay=c.store==='cabinet';
  verify(['cabinet','shelf'].includes(c.store)&&bay===last.work.vault,'deposit place');
  if(bay)verify((small.has(s.mission.shape)?fronts:broad).has(last.work.mode),'object too large');
  else verify(last.work.entry.includes('shelf')&&last.work.appearance.includes('shelf'),'no separate space');
  verify(first.work.entry.includes(c.tag)&&last.work.entry.includes(s.incident.end),'broken wrapping');
  if(['view','glass'].includes(s.mission.shape))
    verify(['padded box','travel case','cork-lined tin'].includes(s.object),'unprotected glass');
  if(['print','book','model','cloth','stick','plate'].includes(s.mission.shape))
    verify(!['canvas pouch','sample box','cork-lined tin'].includes(s.object),'undersized outer case');
  if(s.object==='timber crate'||s.object==='wicker carrier')
    verify(['plate','model','book','cloth','stick'].includes(s.mission.shape)&&c.method!=='carry','bulky packing');
  if(s.object==='rigid folio'||s.object==='drawing tube')
    verify((s.object==='rigid folio'?['photo','print']:['stick','print']).includes(s.mission.shape),'flat packing');
  if(c.method==='carry'){
    verify(c.label===s.object&&small.has(s.mission.shape)&&moves.length<=2&&same(moves,c.legs)&&
      !c.delivery&&!c.since,'carriage manifest');
    let at=first.room;
    for(const j of moves){
      const t=h.trips[j];
      verify(t.path[0]===at,'lost on the round');at=t.path.at(-1);
    }
    verify(at===c.at&&first.work.entry.includes(s.courier),'wrong carrier');
  }else if(c.method==='deposit'){
    const m=c.delivery,route=m?.path;
    verify(c.label==='claim ticket for the '+s.object&&!c.legs&&!c.since&&m?.by===last.actor,'wrong claim');
    verify(route?.length>=2&&route[0]===first.room&&route.at(-1)===c.at&&
      new Set(route).size===route.length&&route.every((n,i)=>rooms[n]&&(!i||rooms[n].doors.includes(route[i-1]))),'deposit walk');
    verify(m.departure>0&&m.departure+route.length<=m.arrival&&m.arrival+route.length<=first.minute,'deposit time');
    verify(first.work.entry.includes('claim ticket')&&last.work.entry.includes('claim ticket'),'ticket not signed');
  }else{
    verify(c.method==='reserve'&&c.label==='release order for the '+s.object&&c.since==='last evening'&&
      !c.delivery&&!c.legs,'inventory time');
    verify(first.work.entry.includes('release order')&&last.work.entry.includes('release order'),'order not signed');
  }
}
