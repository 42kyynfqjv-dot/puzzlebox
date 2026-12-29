// Reconcile independent inventories. This reader has no access to counter
// recipes, recommended placements, generators, answer arrays or hints.
function verify(value,reason){if(!value)throw Error('Inconsistent dispatch: '+reason);}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const small=new Set(['hinge','gear','piece','cap','coil','token','photo']);
const broad=new Set(['ward','aperture','split','latches','boltbank']);
const fronts=new Set([...broad,'hollow','cupboard','register','lining']);

// Read the two physical halves and the signed line independently of the
// authoring lists. Poisoned ticket identities and impossible storage
// should fail even when every puzzle still has exactly one answer.
const collections={
  wax:['canvas satchel',/red wax/],ink:['leather postbag',/stroke of ink/],
  date:['linen wallet',/date stamp/],edge:['buff folder',/torn corner/],
  seal:['cloth portfolio',/round seal/]
};
const filing=new Set(('ward hollow cupboard split register latches aperture boltbank lining '+
  'pins floret keytrail imprint toolkit slide slider missing trail sight braid roster dispute hooks alibi testimony '+
  'acrostic wheel stencil typecase ledger circuit credit relief chain').split(' '));
const approvalLabels={
  credit:'Accounts',circuit:'Lamp',invitation:'Seat',chain:'Register',
  proof:'Proof',relief:'Shift',loan:'Loan',voucher:'Order'
};
function checkFiling(s,e,closing){
  const j=e.work;
  const letter=['tear','carbon'].includes(j.mode);
  if(!s.show||s.mission||letter){
    verify(!j.stub&&!j.keeping&&!j.endorsement,'unrelated ticket');
    return;
  }
  if(!closing){
    verify(!j.stub&&!j.keeping&&j.endorsement&&j.entry.startsWith(j.endorsement),'early collection');
    verify(j.caption===(e.i?approvalLabels[s.story]+' check':'Circulation slip'),'wrong department');
    if(e.i===1&&s.story==='voucher')verify(j.endorsement.includes(s.show.order)&&
      j.endorsement.endsWith(s.show.piece+'.'),'wrong order');
    if(!e.i)verify(j.endorsement.includes(s.object)&&j.endorsement.includes(s.incident.wrap),'unmarked original');
    return;
  }
  verify(!j.endorsement&&e.master&&j.keeping&&j.opened.includes(s.object)&&
    j.entry.includes(j.fixture)&&j.entry.endsWith(s.incident.end),'incomplete receipt');
  // Check the scale of the container as well as the name of the file.
  if(j.mode==='credit')verify(j.keeping.startsWith('under the guest book')&&
    j.opened.includes('ledger lies under the guest book')&&!/inside the card|in the card/.test(j.entry+' '+j.opened),
    'a bound ledger cannot fit in a card');
  if(j.mode==='circuit')verify(j.keeping.includes('first page')&&j.opened.includes('inspection sheet is on the first page'),
    'missing lamp test');
  if(j.mode==='chain')verify(j.keeping.includes('under the ribbon')&&j.opened.includes('ribbon. Beneath it lies the stack of signatures, still in order'),
    'misplaced signature stack');
  if(j.mode==='relief')verify(j.keeping.includes('back pocket')&&j.opened.includes('pocket inside the back cover'),
    'misplaced duty card');
  if(filing.has(j.mode)){
    verify(!j.stub&&j.vault&&j.keeping.endsWith('the '+j.fixture)&&
      j.entry.includes(j.keeping)&&j.opened.includes(s.incident.wrap),'wrong cabinet');
    return;
  }
  const evidence=j.stub;
  verify(!j.vault&&evidence&&Object.hasOwn(collections,evidence.mark),'missing matching ticket');
  const [bag,feature]=collections[evidence.mark];
  verify(evidence.record===e.record&&evidence.by===e.actor&&evidence.bag===bag&&
    j.keeping==='in a '+bag&&j.entry.includes(bag)&&j.entry.includes(e.record)&&
    j.opened.includes(evidence.match)&&evidence.match.includes(bag)&&feature.test(evidence.match),
    'collection mismatch');
}

// Check the object the player handles, using the dated record and
// independently counted departures. No rendering or attachment data.
function readReceipts(w,c){
  const {config,history:h}=w;
  const match=/^([AF])[0-9A-F]{10}-[0-9A-Z]([0-9A-Z]{3})$/.exec(config.seed);
  const dated=match&&Math.floor(parseInt(match[2],36)/3900)===2&&
    !!config.venue===(match[1]==='F')&&config.v==='3';
  for(const e of h.events){
    const job=e.work;
    if(!dated||(!c&&e.i===w.goal)){
      verify(!job.collection,'unexpected tear-off');
      continue;
    }
    const sends=h.trips.filter(trip=>trip.from===e.i).length;
    if(e.i!==w.goal){
      const paper=sends===1?'a return slip':sends===2?'a pair of receipts':'a sheaf of receipts';
      verify(sends&&!job.collection&&job.opened.includes(paper)&&
        job.opened.includes('staff pass')===job.pass,'wrong returns');
      continue;
    }
    const stub=job.collection;
    const kind=c.method==='reserve'?'release order':c.method==='deposit'?'claim ticket':'delivery receipt';
    verify(!sends&&stub&&e.actor===stub.by&&e.summary.time===stub.at&&e.record===stub.record&&
      e.ink===stub.ink&&stub.kind===kind&&job.opened.includes(kind)&&
      job.opened.includes(c.outer+' with '+c.tag)&&job.opened.includes('other half of the stamp')&&
      job.opened.includes('On the shelf,')===(c.store==='shelf')&&
      job.entry.includes(kind)&&!job.entry.includes(e.actor+' sent the '),'wrong collection slip');
  }
}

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
    checkFiling(s,e,i===goal);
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
  readReceipts(w,c);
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
