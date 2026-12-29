import {walk} from '../second/building.js';
import {bays,counter} from './service.js';
import {random} from '../random.js';

// A packed folio can travel on a short round. A framed plate, a model,
// a bulky item or a long round calls for a claim: the porter carries the
// actual goods ONCE. The counterfoils track one ticket and its copies.
export function storage(s,h,plan,key){
  const r=random(key+'/freight'),last=h.events.at(-1),first=h.events[0];
  const fragile=['glass','view','model','stick','plate','print','cloth','book'].includes(s.mission.shape);
  const byHand=!fragile&&h.master.length<=3&&r.chance(.72);
  const method=byHand?'carry':r.chance(.5)?'deposit':'reserve';
  const label=method==='carry'?s.object:(method==='deposit'?'claim ticket':'release order')+' for the '+s.object;
  const cargo={method,label,outer:s.object,object:s.mission.object,tag:s.incident.wrap,at:last.room};
  if(method==='reserve'){
    s.incident.cause=r.pick([
      'The evening team had put the display stock under cover for the night.',
      'Two shifts had used the same shelves. The late team signed everything into store.',
      'The labels were taken off for cleaning at closing time.',
      'Everything from the display had to be signed out again after the stocktake.'
    ]);
  }
  if(method==='deposit'){
    const path=walk(plan.rooms,first.room,last.room);
    const arrival=first.minute-r.int(7,19);
    cargo.delivery={path,departure:arrival-path.length,arrival,by:last.actor};
  }else if(method==='reserve'){
    // On the shelf before the morning shift. Nobody has to carry a second
    // parcel through the building when a filing branch splits.
    cargo.since='last evening';
  }else{
    cargo.legs=h.trips.flatMap((t,j)=>t.kind==='original'?[j]:[]);
  }
  return cargo;
}

const files={
  repair:'parts inventory|repair request|fitting sketch|parts receipt|work order|test record',
  witness:'catalogue entry|visitor’s account|accession slip|loan record|donor’s letter|archive index',
  camera:'sitting list|exposure record|portrait order|lens inventory|proof envelope|sitting card',
  capsule:'opening programme|founders’ list|packing ledger|anniversary invitation|visitor register|old inventory',
  lantern:'slide list|projection sketch|lamp inventory|show notice|evening programme|test print',
  medal:'presentation list|engraver’s order|presentation receipt|subscribers’ note|delivery slip|guest card',
  pressing:'printer’s order|ink sample|paper receipt|job ledger|proof sheet|count of cards',
  miniature:'display sketch|scale drawing|travel order|packing sketch|visitor’s letter|parts list',
  curtain:'curtain plan|cloth receipt|rehearsal note|rail drawing|fitting order|installer’s bill',
  photograph:'old print list|picture ledger|negative sleeve|photographer’s invoice|sitting record|frame order'
};

// Loose source records belong to the incident, not a copy made from a
// closed parcel. A record travels unchanged until two sheets are compared.
export function sources(s){
  return files[s.story].split('|');
}

// Each signature has a reason. These are work records recovered after
// opening a counter, never a list of objectives for the player.
const reasons={
  repair:[
    ['Fault report'],
    ['Parts list','The stores book shows one matching item still here.'],
    ['Workshop check','My tracing fits the outline on the repair sheet.'],
    ['Trial run','I kept the earlier report to compare with the next trial.']
  ],
  witness:[
    ['Witness note'],
    ['Archive check','The date matches the entry in our oldest catalogue.'],
    ['Display consent','I signed the loan book for a single showing.'],
    ['Attribution','I recognised the hand on the old label.']
  ],
  camera:[['Portrait list','The photographer is down as a sitter too.'],['Exposure book','We tried the shutter with the whole team in place.']],
  capsule:[['Opening register','The little seal dates back to opening day.'],['Deposit list','There is still a space for this year’s entry.']],
  lantern:[['Projection log','I measured the wall for the evening picture.'],['Picture list','One picture has not been ticked off.']],
  medal:[['Guest list','I made sure the guest of honour would be in the room.'],['Presentation order','I signed on the back to keep the front a surprise.']],
  pressing:[['Print order','I counted out a card for each child.'],['Paper test','The thin card takes a fine impression.']],
  miniature:[['Visitor book','I copied the address for the home visit.'],['Packing check','I measured the inside of the travelling basket.']],
  curtain:[['Rehearsal note','The cloth stuck in the same place at rehearsal.'],['Fitting check','I copied the marks on the rail before we moved the curtain.']],
  photograph:[['Picture register','The new picture was taken from the original spot.'],['Frame order','I left a matching space beside the new picture.']]
};
function endorsement(s,h,e,job){
  if(!e.i||job.final)return;
  // The first colleague may be annotating a separate comparison sheet.
  // Later signatures belong to the chain of custody of the original.
  const first=s.mission.observation;
  if(first&&e.i===1){
    job.caption=reasons[s.story][0][0];
    job.seen=first;
    return;
  }
  const stage=h.master.indexOf(e.i)+(first&&h.master[1]>1&&e.master?1:0);
  const notes=reasons[s.story];
  if(stage>0&&stage<=notes.length){
    const [caption,text]=notes[stage-1];
    job.caption=caption;
    job.seen=text;
  }
}
const shelves=[
  'The shelf behind it is lined with brown paper.',
  'A row of tags curls over the lip of a shelf.',
  'A shelf behind the counter has a sliding grille.',
  'A wooden shelf runs the length of the counter.',
  'The shelf above is divided by thin wooden boards.',
  'There is a shelf behind a little glass door.',
  'A shelf on brass brackets stands against the wall.',
  'One low shelf has a curtain across the front.'
];
const shelfAt=job=>job.fixture==='reading shelf'?'the reading shelf':'the shelf beside the '+job.fixture;

export function assignStation(s,h,e,job,desks){
  const desk=counter(job.mode,desks),cargo=h.cargo;
  job.appearance=desk.appearance;
  job.transaction=desk.work;
  // The sketch records a test with a scale model. A receipt signed early
  // in the morning cannot attest to shadows measured at noon that day.
  if(s.show&&job.mode==='awning'){
    job.transaction='I traced the patches of shade on the little seating plan.';
    job.note=job.note.replace(desk.work,job.transaction);
  }
  if(s.show&&job.mode==='drains'){
    job.transaction='I tested the rain channels above the queue for admission.';
    job.note=job.note.replace(desk.work,job.transaction);
  }
  if(e.i&&job.mode!=='patch'){
    e.record=e.sheet=desk.record;
    e.summary.text=e.actor+' · '+e.at+' · '+e.record;
  }
  if(!cargo)return;
  const local=(e.minute+e.room+e.actor.length)%shelves.length;
  if(!job.final&&local%4===0)job.appearance+=' '+shelves[local];
  if(job.final){
    const large=['print','cloth','stick','book','model','plate','view','glass'].includes(s.mission.shape);
    job.vault=bays.has(job.mode)&&(!large||['ward','aperture','split','latches','boltbank'].includes(job.mode));
    cargo.store=job.vault?'cabinet':'shelf';
    cargo.fixture=job.fixture;
    if(!job.vault)job.appearance+=' '+shelves[local];
  }
  endorsement(s,h,e,job);
  const paper=job.document,article='the '+paper,outer='the '+s.object;
  const why=s.incident;
  const main=job.inbox.map(i=>h.trips[i]).find(t=>t.kind==='original');
  const from=main?h.events[main.from].actor:'';
  const side=job.receipts.find(title=>title!==cargo.label);
  const joined=job.inbox.length===2;
  const ticket=cargo.method==='deposit'?'claim ticket':'release order';
  if(!e.i){
    const line=cargo.method==='reserve'?'I wrote out a release order for '+outer+' with '+why.wrap+'.':
      cargo.method==='deposit'?'They gave me a claim ticket for '+outer+' with '+why.wrap+'.':
        'I gave '+s.courier+' '+outer+', still fastened with '+why.wrap+'.';
    const label=s.object+' with '+why.wrap;
    const variants=cargo.method==='carry'?
      [line,s.courier+' collected the '+label+'.','I handed the '+label+' to '+s.courier+'.']:
      cargo.method==='reserve'?[line,'My release order describes a '+label+'.','I signed a release order for the '+label+'.']:
        [line,'I filed the claim ticket for the '+label+'.','I kept a claim ticket for the '+label+'.'];
    job.entry=why.start+' '+variants[local%variants.length];
    return;
  }
  if(job.final){
    const place=job.vault?'the '+job.fixture:shelfAt(job);
    const where=(job.vault?'in ':'on ')+place;
    const stored=place.charAt(0).toUpperCase()+place.slice(1)+' holds '+outer+'.';
    const signed=['I signed the '+ticket+'.','My stamp is on the '+ticket+'.','The '+ticket+' bears my initials.'];
    const action=cargo.method==='carry'?from+' sent '+outer+'. I put it '+where+'.':
      signed[local%signed.length]+' '+stored;
    job.entry=(joined?'I checked the '+side+'. ':'')+action+' '+why.end;
    return;
  }
  let line='';
  if(job.prior)line='I already had the '+paper+'. I attached it to my '+e.record+'.';
  else if(joined){
    if(main)line='The '+side+' agrees with the mark on '+(cargo.method==='carry'?outer:'the '+ticket)+'. I signed both.';
    else if(job.receipts[0]===job.receipts[1])line='Both copies agree. I signed the comparison slip.';
    else line='I clipped the '+job.receipts.join(' and the ')+' to my comparison slip.';
  }else{
    const previous=h.events[h.trips[job.inbox[0]].from];
    const sheet=main&&cargo.method!=='carry'?'the '+ticket:article;
    const traces=[
      'A little '+previous.ink+' ink rubbed off '+previous.actor+'’s signature.',
      previous.actor+' used '+previous.ink+' ink. Mine is '+e.ink+'.',
      'My initials are just below '+previous.actor+'’s.',
      s.courier+' waited while I signed.',
      'The '+previous.ink+' mark on the corner is '+previous.actor+'’s.'
    ];
    const stamps=[
      'I kept '+sheet+' with my '+e.record+'.',
      'I copied the mark from '+sheet+' onto my '+e.record+'.',
      'I put '+sheet+' in the file with my '+e.record+'.',
      'My '+e.record+' and '+sheet+' have the same stamp.',
      'I pinned '+sheet+' to my '+e.record+'.'
    ];
    const used=h.events.slice(0,e.i).map(x=>x.work?.trace);
    const offset=(e.i+e.minute+e.actor.length)%traces.length;
    const trace=[...traces.slice(offset),...traces.slice(0,offset)].find(t=>!used.includes(t))||traces[offset];
    job.trace=trace;
    line=main&&cargo.method==='carry'?s.courier+' handed me '+outer+' from '+from+'. I signed the '+e.record+'.':
      stamps[(e.i+previous.minute+previous.actor.length)%stamps.length]+(job.seen?'':' '+trace);
  }
  job.entry=job.seen?job.seen+' '+line:line;
}

export function recovery(s,cargo,job){
  if(!job.final)return '';
  const container='the '+s.object+' with '+cargo.tag;
  if(job.vault)return 'Behind the returns sits '+container+'.';
  const matching=cargo.method==='carry'?'receipt':cargo.method==='deposit'?'claim ticket':'release order';
  return 'The signed '+matching+' matches the shelf tag on '+container+'.';
}
