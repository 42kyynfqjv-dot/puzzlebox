import {random,upper} from '../random.js';
import {commission,simulate} from '../second/history.js';
import {repairs} from './repairs.js';
import {witnesses} from './witnesses.js';
import {episode,venueFor} from './deal.js';

// The public question is always separate from the thing being moved. Even
// scraps of the first staff letter can only identify the OUTER container.
const cases=[
  ['parcel','a strip of striped cloth','The cloth left a faint line in the dust.'],
  ['linen bag','a blue drawstring','The blue ends were tied in a double bow.'],
  ['padded box','a broad felt strap','I can see the impression in the felt.'],
  ['travel case','a brass clasp','A bright little semicircle has rubbed off on the leather.'],
  ['canvas pouch','a loop of green braid','The braid is a little frayed on the inside.'],
  ['sample box','a red paper band','The band has kept its colour under the fold.']
];
const transport=[
  ['cleaning','The shelves had to be cleared before the cleaners came.','A long duster lay across the empty shelf.'],
  ['rain','Water ran down the inside of the window this morning.','There is a dry rectangle in the damp on the sill.'],
  ['sun','The sun came straight through the window onto the display.','Things under the cloth kept their colour.'],
  ['paint','The painters started on the woodwork earlier than expected.','The new paint is still soft.'],
  ['crowd','The first visitors arrived while we were still setting up.','Someone left a little flag by the entrance.'],
  ['measure','We took everything down to measure the new shelves.','The folding rule is still on the floor.'],
  ['repair','A loose board started to wobble under the display.','A shaving of new wood is caught in the join.'],
  ['packing','Two different deliveries arrived in the same cart.','An empty trolley stands just inside the entrance.']
];
function specials(kind,s,r){
  const v=s.venue,p=v.piece,day=v.occasion;
  const who=r.pick(s.people),name=who.name;
  const common=[
    ['camera','The Empty Frame','The photographer has promised a portrait of the whole team at '+day+
      '. Someone would have to stand behind the camera. '+name+' remembers a way round that.',
      'clockwork camera timer','gear','A length of shutter cable lies coiled like a sleeping cat.',
      'Start the timer','The shutter clicks just as '+name+' slides into the last space. Everyone is in the picture, even the photographer.'],
    ['capsule','A Letter to Tomorrow','A small case was put away when '+v.name+
      ' first opened. A line on the cover promised that the people working here today could add something of their own.',
      'founders’ keepsake box','model','A photograph of the first team has a little box in the front row.',
      'Add today’s keepsake',name+' draws the '+p+' on the back of a postcard. There is still room inside for another generation.'],
    ['lantern','A Picture on the Wall','The last part of '+day+' takes place after sunset. A blank wall is waiting for an enormous picture of the '+p+'.',
      'painted lantern slide','view','A pencilled rectangle in the plans has been marked with a small moon.',
      'Project the picture','The picture grows until it fills the wall. '+name+' waves an arm in front of the beam and gives it a companion.'],
    ['medal','A Quiet Thank You',name+', the '+who.job+', has worked through every preparation for '+day+
      '. Friends have planned a small surprise. It was here when the doors opened.',
      'engraved thank-you medal','token','A red velvet square has a pale circle in the middle.',
      'Present the medal',name+' reads every name on the back before pinning the medal on. The whole team crowds round.'],
    ['pressing','An Impression to Take Home','The children want a souvenir of '+day+
      ' that will fit inside a book. '+name+' had a way to make one for everybody.',
      'carved printing block','piece','There are little black flecks on the edge of a stack of thin cards.',
      'Print the first card','The '+p+' appears in crisp black ink. The children set up a drying line between two chairs.'],
    ['miniature','Small Enough to Carry','A regular visitor cannot travel to '+day+
      '. Someone here has made a tiny version of the main attraction, ready to bring along on a visit.',
      'model of the '+p,'model','A little stand has a handle smaller than a fingertip.',
      'Open the travelling show','There it is, the '+p+' in miniature. '+name+' packs it into a basket with a handwritten invitation for next year.'],
    ['curtain','On the Count of Three','The '+p+' is hidden under a cloth for '+day+
      '. Everybody is ready for the unveiling. The curtain will not budge.',
      'two-way curtain runner','hinge','A pair of worn grooves runs the length of the wooden rail.',
      'Draw the curtain','Two folds of cloth slide apart at exactly the same moment. '+v.coda],
    ['photograph','Then and Now','For '+day+', '+name+' is making a pair of pictures of '+v.name+
      '. The new one is finished. The other has not been seen since the building was repainted.',
      'opening year panorama','photo','A long sheet of dark backing paper still has four silver corners.',
      'Set the views side by side','The windows have changed. The door is new. A little step in front is exactly the same, right down to a chipped corner.']
  ];
  const [id,title,scene,object,shape,trace,action,after]=common.find(row=>row[0]===kind);
  return {id,title,scene,object,shape,trace,action,after};
}
const starts=[
  (s,m)=>m.trace+' I put the '+s.object+' aside with '+s.incident.wrap+'.',
  (s,m)=>m.trace+' I used '+s.incident.wrap+' to keep the '+s.object+' shut.',
  (s,m)=>m.trace+' Found '+s.incident.wrap+' for the '+s.object+' before the rush.'
];

export function prepare(config,key,d,logic){
  const r=random(key+'/cast'),v=venueFor(config);
  const s=commission(r,v,d,logic),kind=episode(config);
  if(kind==='office'||kind==='staff')return s;
  const job=kind==='repair'?repairs.get(v.id):kind==='witness'?witnesses.get(v.id):specials(kind,s,r);
  const [object,wrap,finish]=r.pick(cases),[id,reason,detail]=r.pick(transport);
  Object.assign(s,{title:job.title,story:kind,object,mission:{...job},intro:job.scene,returnText:job.after,
    incident:{id:'carry-'+id,cause:reason,wrap,start:job.trace,detail,end:finish}});
  return s;
}

function memories(s,h,e,r){
  const m=s.mission,crew=s.courier,route=e.incoming.map(i=>h.trips[i]);
  const main=route.find(x=>x.kind==='original');
  const source=h.events[(main||route[0])?.from],letter=source?.record;
  const next=h.trips.filter(x=>x.from===e.i);
  const partner=next.find(x=>x.kind==='original');
  if(!e.i)return r.pick(starts)(s,m);
  if(e.i===h.events.length-1)return r.pick([
    'I signed for the '+s.object+'. '+s.incident.end,
    crew+' handed me the '+s.object+' in person. '+s.incident.end,
    'The '+s.object+' is here in my care. '+s.incident.end]);
  if(!e.master){
    if(!route.length)return r.pick([
      s.incident.detail+' I made a note in '+e.ink+' ink.',
      'I was '+s.venue.job+' at the time. '+s.incident.detail,
      s.incident.cause+' I wrote down what I saw before I forgot.']);
    return r.pick([
      'My initials are on the back of the '+letter+'. '+s.incident.detail,
      'I made a separate entry for '+crew+'. Mine has a spot of '+e.ink+' ink in the corner.',
      'I had just finished '+s.venue.job+' when the '+letter+' came in. I kept a copy of it.',
      'The '+letter+' came from '+source.actor+'. I put my own account beside it.']);
  }
  if(!partner)throw Error('Unfinished handover');
  if(route.length>1)return r.pick([
    'One account came separately. The '+s.object+' was still shut when I signed.',
    'Two entries bear my initials. Only the one from '+source.actor+' came with the '+s.object+'.',
    'I slipped the extra sheet inside the wrapping. '+crew+' waited to take both along.']);
  if(next.length>1)return r.pick([
    'There are two entries in my handwriting. Only one went with the '+s.object+'.',
    crew+' came for the '+s.object+'. I kept an extra copy of the '+letter+' for the others.',
    'The duplicate is in '+e.ink+'. The '+s.object+' still had its original wrapping.']);
  return r.pick([
    crew+' set the '+s.object+' down beside me. '+s.incident.detail,
    'I signed the '+letter+' for '+crew+' just before going back to '+s.venue.job+'.',
    'I remember the '+s.object+' because it left a neat rectangle in the dust.',
    'The '+letter+' carries '+source.actor+'’s initials. I put mine right below in '+e.ink+'.',
    'I was '+s.venue.job+' when the '+s.object+' came through. I never looked inside.',
    'The wrapping is still fastened with '+s.incident.wrap+'. I did not disturb it.']);
}

export function passage(config,key,s,plan,graph){
  const h=simulate(random(key+'/journey'),s,plan,graph);
  if(!s.mission)return h;
  // A single real object can only take one branch. The other legs carry
  // statements. Record each movement so the ending is a history, not a guess.
  let where=0;
  const r=random(key+'/voices');
  const recent=new Set();
  for(const e of h.events){
    e.before=where;
    if(e.master)where=e.room;
    e.after=where;
    for(let i=0;i<10;i++){
      e.summary.quote=memories(s,h,e,r);
      if(!recent.has(e.summary.quote))break;
    }
    recent.add(e.summary.quote);
  }
  h.ending={title:s.title,object:s.object,explanation:s.incident.cause,returnText:s.returnText};
  return h;
}

export function closeStory(w,timeline,stamp){
  const {setting:s,history:h}=w,job=s.mission;
  const from=h.events[0],last=h.events.at(-1);
  const who=from.actor===last.actor?from.actor+' had it back':last.actor+' received it';
  return {headline:s.title,explanation:upper(job.object),returnText:job.after,archive:{
    exhibit:s.venue.exhibit,stamp,timeline,clerk:s.courier,object:job.object,shape:job.shape,
    summary:s.incident.cause+' '+from.actor+' set the '+s.object+' aside. '+s.courier+
      ' carried it between stops. By '+last.summary.time+' '+who+' in the '+last.at+'.'
  }};
}
