import {reveal} from './unpacking.js';
import {playbill} from './bills.js';
import {parts} from './parts.js';
import {exhibits} from './exhibits.js';
import {visits} from './visits.js';
import {random} from '../random.js';
import {regionalCall,visitingCall} from './repertoire.js';
import {restorations} from './restorations.js';
import {first} from './first.js';
import {legends} from './legends.js';
import {guests} from './guests.js';
import {papers} from './papers.js';
import {aside} from './objects.js';
import {counterView} from './fittings.js';
import {conversation} from './conversation.js';
import {occasion} from './occasions.js';
import {rehearsal} from './rehearsals.js';
import {pencilled} from './margins.js';
import {workOrder} from './carbons.js';
import {accomplished} from './recovery.js';
import {speak,testimony,excerpt,grain} from './voices.js';

const house=new Map(restorations.map(r=>[r.id,r]));
const localTales=new Map(legends.map(r=>[r.id,r]));
const deliveries=new Map(first.filter(part=>part.id.includes(' ')).map(r=>[r.id,r]));
const visitors=new Map();
for(const part of [...papers,...guests,...first.filter(part=>!deliveries.has(part.id))]){
  const name=part.id.replace(/[0-9]+$/,'');
  if(!visitors.has(name))visitors.set(name,[]);
  visitors.get(name).push(part);
}

// No draws on the scenario stream. In particular, a presentation change
// must not change the rooms, props, solution, edition or save format.
function cast(w,r){
  const {setting:s,config:c}=w;
  if(c.v==='1'&&s.story==='delivery')return deliveries.get(s.object);
  if(s.story==='repair')return regionalCall(w,house.get(s.venue.id));
  if(s.story==='witness')return regionalCall(w,localTales.get(s.venue.id));
  const list=visitors.get(c.v==='1'&&s.story==='loan'?'borrowed':s.story);
  if(!list?.length)throw Error('No commission for this case');
  const role=visitingCall(w,list,r);
  // The personal discovery must work even when the public question
  // about the old photograph concerns something else in the frame.
  if(s.show&&role.id==='voucher4')return {...role,arrival:'The organisers put you in charge of the display. Your assistant has left a gap for the last order. You promised to collect it yourself.'};
  if(s.show&&role.id==='voucher6')return {...role,arrival:'You sketched the order for the organisers. They’ve sent you to collect it. The clerk admires the drawing but won’t accept it as proof of purchase.'};
  if(s.show&&role.id==='voucher7')return {...role,arrival:'You’re collecting a parcel for a live broadcast. Your listeners have been promised a description of the contents. The clerk wants proof it’s yours.'};
  if(s.show&&role.id==='medal7')return {...role,arrival:'Your class put a handful of pennies into the staff collection. You’re here to help with the surprise and report back to everyone at school.'};
  if(s.show&&role.id==='photograph2')return {...role,coda:'Your mother taps a chipped corner of the step in the old photograph. “There. That cost me a perfectly good heel.”'};
  if(s.show&&role.id==='capsule2')return {...role,coda:'Through her spectacles you make out a tiny line below your grandmother’s name. “Save a place beside me for my grandchild.” You sign.'};
  return role;
}

// In the chronological case file, the first two observations might be
// far apart. The player can uncover them in either order. Present-day
// conversations progress in discovery order, never in filing order.
export function compose(w){
  const {setting:s,config:c,puzzles}=w;
  const r=random('visitor/'+c.v+'/'+s.venue.id+'/'+c.seed+'/'+s.story);
  const call=cast(w,r);
  if(!call)throw Error('Missing local story');
  const companyVoice=conversation(w,call);
  const n=puzzles.length,sequence=new Map();
  const {incident,round,speaker}=testimony(w);
  // The last fitting has its own short physical reveal. Leave the
  // personal resolution sealed until the player actually takes the prize.
  if(incident)sequence.set(0,incident);
  sequence.set(Math.floor(n/2),call.turn);
  if(n>=5){
    sequence.set(1,speak(companyVoice.start,speaker));
    sequence.set(n-2,speak(companyVoice.finish,speaker));
  }
  if(n>=7&&round)sequence.set(Math.floor(n/2)-1,round);
  const order=workOrder(w);
  // No time or place is assumed here. Even if a side copy is the
  // first thing found, the package on its docket is the same one.
  if(order&&n>=6){
    const i=n===7?4:2;
    if(sequence.has(i))throw Error('Two scenes compete for a discovery');
    sequence.set(i,order.scene);
  }
  return {call,companyVoice,sequence,order};
}

function page(s,entry,order,script){
  const index=s.world.puzzles.findIndex(x=>x.id===entry);
  const e=s.world.history.events[index];
  const note=excerpt(s.world,e);
  const last=index===s.world.goal;
  const prose=script.sequence.get(order)||(!note&&!last&&grain(e));
  if(!prose&&!note)return;
  const page={id:s.display.listing.get(entry).id,...(note?{note}:{}),...(prose?{prose}:{})};
  // Keep a pencilled aside on the endorsement separate from the
  // exact signed sentence that a reader can check in the journal.
  const margin=note&&pencilled(s.world.setting,script.order,e.work);
  if(margin)page.margin=margin;
  if(!order&&script.order){
    const {by,words}=script.order;
    // Copy only the public packing note. Never expose the contents,
    // a destination, the rest of the order or its eventual outcome.
    page.carbon={by,words,parcel:s.world.history.cargo.outer};
  }
  return page;
}

// Some early case introductions were written like an assignment.
// Give the player the public problem in the voice of the event instead.
function situation(w,call){
  if(call.incident)return call.incident;
  const s=w.setting;
  if(s.story==='loan'&&w.config.v==='1')
    return 'The '+s.object+' is due back today. The space for the lender’s name in the register is blank.';
  return rehearsal(s)||occasion(w);
}
export function published(s){
  const {world:w}=s,script=compose(w);
  const {arrival,coda}=script.call;
  const incident=situation(w,script.call);
  const pages=[...s.solved].map((id,i)=>page(s,id,i,script)).filter(Boolean);
  const recap=pages.length&&script.call.incident?rehearsal(w.setting)||w.setting.intro:null;
  const action=s.closed&&accomplished(w.setting);
  const {story,venue}=w.setting;
  const plate=action&&(story==='repair'?parts[venue.id]:story==='witness'?exhibits[venue.id]:visits[story]);
  return {arrival,...(incident?{incident}:{}),...(recap?{recap}:{}),pages,
    ...(action?{action}:{}),...(plate?{plate,reveal:reveal(w.setting)}:{}),...(s.closed?{coda}:{})};
}

// Only send the pages on entry, at a new discovery or when explicitly
// rereading. An older browser can ignore this sibling of game. A client
// may not supply a page number, a voice or an ending to this projection.
export function illustrate(s,response){
  let game=counterView(s,response.game);
  const title=playbill(s.world);
  if(game.case.title!==title)game={...game,case:{...game.case,title},
    ...(game.ending?{ending:{...game.ending,headline:title}}:{})};
  if(game!==response.game)response={...response,game};
  const detail=aside(s,response.game);
  if(detail)response={...response,aside:detail};
  if(response.event&&!['resume','opened','journal','recover'].includes(response.event.type))return response;
  return {...response,story:published(s)};
}
