// Read the finished case independently of the shop recipes. Reconstruct
// custody from the movements themselves and compare each physical return
// to the entry the player sees. No use of a board's answer or hint text.
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function check(valid,why){if(!valid)throw Error('Invalid transfer: '+why);}

function route(rooms,round,facts,at){
  const slip=facts.find(q=>q.t==='walk'),stamp=facts.find(q=>q.t==='arrival');
  check(slip&&stamp&&round?.length===slip.steps.length+1&&round.at(-1)===at&&
    rooms[at].name===stamp.at&&new Set(round).size===round.length,'round stamps');
  // Walk forward, including stairs. A backwards derivation with a mistaken
  // heading may still end at a perfectly real desk, so check each turn.
  const compass=['N','E','S','W'],relative=['straight','right','back','left'];
  const possible=compass.filter(start=>{
    if(slip.first&&slip.first!==start)return false;
    let facing=start;
    for(const [i,word] of slip.steps.entries()){
      const a=rooms[round[i]],b=rooms[round[i+1]];
      if(!a?.doors.includes(b?.id))return false;
      if(a.z!==b.z){
        if(word!==(b.z>a.z?'up':'down'))return false;
        continue;
      }
      const travel=b.x>a.x?'E':b.x<a.x?'W':b.y<a.y?'N':'S';
      if(word!==travel&&word!==relative[(compass.indexOf(travel)-compass.indexOf(facing)+4)%4])return false;
      facing=travel;
    }
    return !slip.last||facing===slip.last;
  });
  check(possible.length>0,'impossible walk');
}

export function inspectTransfers(w){
  const {items,history:h,puzzles,rooms,goal,setting:s}=w;
  if(s.mission)check(h.cargo?.outer===s.object,'lost outer case');
  let current=null;
  const returns=new Set(),prior=new Set(),issued=new Map();
  for(const [i,p] of puzzles.entries()){
    const e=h.events[i],j=e.work;
    check(j&&j.mode===p.board.mode&&j.kind===p.board.kind&&j.look===rooms[p.room].look&&
      j.fixture&&j.caption&&j.opened&&j.entry===e.summary.quote,'unrelated fitting');
    check(j.before===current,'previous holder');
    const incoming=[],outgoing=[];
    for(const [n,t] of h.trips.entries()){
      if(t.from===i)outgoing.push(n);
      if(t.to===i)incoming.push(n);
    }
    const original=incoming.map(n=>h.trips[n]).filter(t=>t.kind==='original');
    check(original.length<=1&&(!original.length||original[0].from===current),'multiple originals');
    if(!i||original.length)current=i;
    check(j.after===current&&e.master===(current===i)&&j.final===(i===goal),'holder');
    const received=incoming.map(n=>issued.get(n));
    check(same(received,j.receipts)&&Boolean(j.prior)===(!incoming.length&&i>0),'receipt source');
    if(j.prior){
      check(j.document&&!prior.has(j.document)&&j.entry.includes(j.document)&&
        ![s.object,'check copy','comparison slip'].includes(j.document),'independent source');
      prior.add(j.document);
    }else if(e.master)check(j.document.includes(s.object),'missing original');
    else check(j.document===(received.length===1?received[0]:'comparison slip'),'copy changed hands');
    for(const n of outgoing)issued.set(n,e.master&&h.trips[n].kind!=='original'?'check copy':j.document);
    check(same(j.inbox,incoming)&&same(j.outbox,outgoing)&&same(j.contents,p.gives),'paper trail');
    check(j.pass===items.some(x=>x.from===i&&x.type==='pass'),'pass');
    check(j.storage===(i===goal?'original':j.vault?'tray':'sleeve'),'receptacle');
    if(i===goal)check(current===goal&&j.entry.includes(j.fixture)&&j.opened.includes(s.object),'filing');
    const sources=items.filter(x=>x.type==='evidence'&&x.to===i);
    const facts=p.local.concat(sources.flatMap(x=>x.facts));
    if(j.mode==='docket')route(rooms,j.round,facts,e.room);
    else check(!j.round,'phantom route');
    for(const x of sources){
      const sheet=x.impression;
      check(sheet&&sheet.name&&sheet.observation&&sheet.mark&&sheet.taken===i&&
        sheet.filed===x.from&&same(sheet.medium,x.facts.map(q=>q.t)),'wrong attachment');
      if(x.from===null){
        check(sheet.kind==='local'&&sheet.time===null&&sheet.mark.includes(s.venue.name),'loose copy');
        continue;
      }
      const leg=h.trips.findIndex(t=>t.packet===x.id);
      const delivery=h.filing.find(t=>t.trip===leg),trip=h.trips[leg];
      check(incoming.includes(leg)&&!returns.has(leg)&&trip.from===x.from&&trip.kind===sheet.kind&&
        delivery&&sheet.time===delivery.minute&&sheet.time>e.minute&&sheet.mark.includes(s.object)&&
        sheet.mark.startsWith(trip.kind==='original'?'Original · ':'Check copy · '),'misfiled receipt');
      const actual=issued.get(leg);
      check(sheet.enclosure===(trip.kind==='copy'&&actual!=='check copy'?actual:undefined),'wrong enclosure');
      returns.add(leg);
    }
  }
  check(returns.size===h.trips.length,'lost receipt');
}
