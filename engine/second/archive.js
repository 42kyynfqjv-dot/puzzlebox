import {closeStory,roomName} from '../third/journey.js';
import {time} from '../history.js';
import {upper} from '../random.js';
import {engraving} from '../programme/woodcuts.js';

// This path is reached only after the player has recovered the whole file.
// Write the ending from the independent record of what actually happened.
// Internal options, indices and the hidden dependency graph never go out.
const join=xs=>xs.length<2?xs[0]:xs.slice(0,-1).join(', ')+' and '+xs.at(-1);
const release={
  credit:'Sign the dedication',relief:'Return the badge',chain:'Untie the ribbon',circuit:'Light the display',
  voucher:'Collect the order',loan:'Draw up the receipt',proof:'Send to print',invitation:'Open the doors'
};
// A visitor looking at a sealed parcel can see its fastening. Keep
// the task involving the contents off that screen and out of the API.
const fastener={
  parcel:'Undo the tie','linen bag':'Loosen the drawstring','padded box':'Lift the strap',
  'travel case':'Undo the clasp','canvas pouch':'Untie the braid','sample box':'Slip off the band',
  'cork-lined tin':'Undo the clips','wicker carrier':'Turn the toggle','timber crate':'Untie the rope',
  'rigid folio':'Untie the ribbon','drawing tube':'Pull off the cap'
};
export const closeLabel=s=>s.mission?fastener[s.object]||'Open the parcel':release[s.story];

function receipt(s,h){
  const {piece,occasion}=s.show||s.venue,cast=s.people;
  const last=h.events.at(-1),first=h.events[0];
  const signed=name=>cast.find(x=>x.name===name);
  const title=s.object,form={title,occasion,piece,issued:last.summary.time};
  if(s.story==='loan'&&(s.show?s.show.stand:s.intro.startsWith('The display stand')))form.piece='display stand for the '+piece;
  const order=s.story==='voucher'&&s.show?s.show.order:null;
  if(order)form.piece=order+' for the '+piece;
  switch(s.story){
    case 'credit':{
      const names=h.truth.supporters.map(job=>cast.find(x=>x.job===job));
      return {...form,seal:'With thanks',people:names,
        explanation:join(names.map(x=>x.name))+' funded the display. Their names go side by side on the card.'};
    }
    case 'relief':{
      const keeper=signed(h.truth.staff[h.truth.desks.indexOf('Display')]);
      return {...form,seal:'Signed off',people:[keeper],
        explanation:keeper.name+', the '+keeper.job+', was watching over the '+piece+' when the last shift ended.'};
    }
    case 'chain':{
      const first=signed(h.truth.pile[0]);
      return {...form,seal:'First signer',people:[first],
        explanation:first.name+' signed first. The pressed sheets put that signature at the very bottom.'};
    }
    case 'circuit':{
      const list=h.truth.faults;
      return {...form,seal:'Tested',marks:[...list],
        explanation:'The electrician replaces the '+join(list)+(list.length===1?' lamp.':' lamps.')+' The others pass the test.'};
    }
    case 'invitation':return {...form,seal:'Front row',people:cast,
      explanation:'The names were all there. '+last.actor+' signed for the guest list in '+roomName(last.at)+'.'};
    case 'voucher':return {...form,seal:'Collected',people:[signed(first.actor)],
      explanation:first.actor===last.actor?
        last.actor+' checks the voucher in '+roomName(last.at)+'. The '+(order||piece)+' is ready for collection.':
        last.actor+' returns the voucher to '+first.actor+'. The '+(order||piece)+' is ready for collection.'};
    case 'proof':return {...form,seal:'Approved',people:[signed(last.actor)],
      explanation:'The proof in '+roomName(last.at)+' bears '+last.actor+'’s signature. The printer can set the entry for the '+piece+' now.'};
    case 'loan':return {...form,seal:'Received',people:[signed(last.actor)],
      explanation:last.actor+' finds the signed agreement in '+roomName(last.at)+'. '+s.courier+' lays out a fresh receipt.'};
    default:throw Error('No event to close');
  }
}

export function completedFile(w){
  const {setting:s,history:h}=w;
  const timeline=h.events.map(e=>({
    time:e.summary.time,place:e.at,who:e.actor,job:s.people.find(p=>p.name===e.actor).job,
    document:e.record,ink:e.ink,quote:e.summary.quote,original:e.master,
    ...(e.work?{fixture:e.work.fixture,caption:e.work.caption}:{}),
    ...(e.work?.transaction?{task:e.work.transaction}:{}),
    receipts:e.incoming.map(t=>{
      const leg=h.trips[t];
      return {author:h.events[leg.from].actor,carried:leg.runner,original:leg.kind==='original',
        left:time(leg.departure),arrived:time(leg.arrival),route:leg.path.map(room=>w.rooms[room].name)};
    })
  }));
  // A local cutting is a souvenir of the event, not a clue. It can only
  // leave the server with the ending. Old games have no such enclosure.
  const extra=s.show?{cutting:{headline:upper(s.show.occasion),caption:upper(s.show.piece),
    text:s.show.coda,art:engraving(s.show.piece)}}:{};
  if(s.mission){
    const end=closeStory(w,timeline,time(h.closed));
    return s.show?{...end,...extra}:end;
  }
  const {explanation,...paper}=receipt(s,h);
  const note=h.events.at(-1).work;
  const why=s.incident.id==='mix'?'The two covers had been mixed up. ':
    s.incident.id.startsWith('local-')?'':('The papers moved because of '+s.incident.cause+'. ');
  const taken=note?.keeping?note.keeping:note?.vault?'in the '+note.fixture:'with the '+(note?.fixture||'file');
  const delay=!note?.keeping&&{tubes:w.config.v==='3'?'The capsule had jammed in the model.':'The message capsule had jammed.',relay:'The lift had jammed below the hatch.',
    sorter:'The flap of the sorting tray had stuck shut.'}[note?.mode];
  let resolved=explanation;
  if(s.story==='loan'&&note){
    const found=delay?'still in the '+note.fixture:taken+' in '+roomName(h.events.at(-1).at);
    resolved=(delay?'':why)+'The signed agreement was '+found+'. '+s.courier+' holds the page flat while you copy out the terms.';
  }
  if(delay)resolved=delay+' '+resolved;
  const returnText=!s.show&&s.story==='loan'&&note?'The loan can go ahead. '+s.venue.coda:s.returnText;
  return {headline:s.title,explanation:resolved,returnText,...extra,archive:{
    paper,exhibit:s.venue.exhibit,timeline,stamp:time(h.closed),clerk:s.courier
  }};
}
