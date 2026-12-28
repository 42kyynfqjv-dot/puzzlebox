import {random} from '../random.js';
import {restorations} from './restorations.js';
import {first} from './first.js';
import {legends} from './legends.js';
import {guests} from './guests.js';
import {papers} from './papers.js';
import {company} from './company.js';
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
  if(s.story==='repair')return house.get(s.venue.id);
  if(s.story==='witness')return localTales.get(s.venue.id);
  const list=visitors.get(c.v==='1'&&s.story==='loan'?'borrowed':s.story);
  if(!list?.length)throw Error('No commission for this case');
  return r.pick(list);
}

// In the chronological case file, the first two observations might be
// far apart. The player can uncover them in either order. Present-day
// conversations progress in discovery order, never in filing order.
export function compose(w){
  const {setting:s,config:c,puzzles}=w;
  const r=random('visitor/'+c.v+'/'+s.venue.id+'/'+c.seed+'/'+s.story);
  const call=cast(w,r);
  if(!call)throw Error('Missing local story');
  const companyVoice=r.pick(company.get(call.theme));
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
  return {call,companyVoice,sequence};
}

function page(s,entry,order,script){
  const index=s.world.puzzles.findIndex(x=>x.id===entry);
  const e=s.world.history.events[index];
  const note=excerpt(s.world,e);
  const last=index===s.world.goal;
  const prose=script.sequence.get(order)||(!note&&!last&&grain(e));
  if(!prose&&!note)return;
  return {id:s.display.listing.get(entry).id,...(note?{note}:{}),...(prose?{prose}:{})};
}

export function published(s){
  const {world:w}=s,script=compose(w);
  const {arrival,coda}=script.call;
  const incident=w.config.v==='1'&&w.setting.story==='loan'?
    'The '+w.setting.object+' is due back today. The space for the lender’s name in the register is blank.':script.call.incident;
  const pages=[...s.solved].map((id,i)=>page(s,id,i,script)).filter(Boolean);
  return {arrival,...(incident?{incident}:{}),pages,...(s.closed?{coda}:{})};
}

// Only send the pages on entry, at a new discovery or when explicitly
// rereading. An older browser can ignore this sibling of game. A client
// may not supply a page number, a voice or an ending to this projection.
export function illustrate(s,response){
  if(response.event&&!['resume','opened','journal','recover'].includes(response.event.type))return response;
  const story=published(s);
  return story?{...response,story}:response;
}
