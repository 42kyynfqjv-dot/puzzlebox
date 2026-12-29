import {names} from '../catalog.js';
import {storage} from './dispatch.js';
import {time} from '../history.js';
import {random,upper} from '../random.js';
import {commission,simulate} from '../second/history.js';
import {repairs} from './repairs.js';
import {witnesses} from './witnesses.js';
import {episode,venueFor,exhibition} from './deal.js';
import {appearance} from '../programme/appearance.js';
import {dayJob} from '../programme/local.js';

// The public question is always separate from the thing being moved. Even
// scraps of the first staff letter can only identify the OUTER container.
const cases=[
  ['parcel','a striped tie','The tie left a faint line in the dust.'],
  ['linen bag','a blue drawstring','The blue ends were tied in a double bow.'],
  ['padded box','a broad felt strap','I can see the impression in the felt.'],
  ['travel case','a brass clasp','A bright little semicircle has rubbed off on the leather.'],
  ['canvas pouch','a loop of green braid','The braid is a little frayed on the inside.'],
  ['sample box','a red paper band','The band has kept its colour under the fold.'],
  ['cork-lined tin','two copper clips','One clip has left a green fleck on the cork.'],
  ['wicker carrier','a leather toggle','The leather is worn smooth against the wicker.'],
  ['timber crate','a loop of hemp rope','I can feel loose fibres on the handle.'],
  ['rigid folio','a wine-red ribbon','There is a crease in the ribbon where it turns the corner.'],
  ['drawing tube','a green end cap','A line of green paint has rubbed off on the rim.']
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
  const v=s.venue,{piece:p,occasion:day}=s.show||v;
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
  const job={id,title,scene,object,shape,trace,action,after};
  if(s.show){
    // Everyone in the handling chain can read the gift committee notes.
    // Cast the honouree from outside that chain on a separate random stream.
    let recipient=name;
    if(kind==='medal'){
      const available=names.filter(n=>n!==s.courier&&!s.people.some(p=>p.name===n));
      recipient=random('honour/'+v.id+'/'+s.date+'/'+name).pick(available);
    }
    Object.assign(job,appearance(kind,s.show,recipient));
    if(kind==='miniature')job.object='tiny replica of the '+p;
  }
  return job;
}
// Each packing has a real capacity. A flat work can travel under boards,
// a model needs depth, and a loose piece of glass needs a rigid lining.
const smallPack=[0,1,2,3,4,5,6];
const selection={
  glass:[2,3,6],view:[2,3,6],plate:[2,3,8],model:[2,3,7,8],book:[0,2,3,7,8],
  cloth:[0,1,3,7],stick:[0,2,3,8,10],print:[0,3,9,10],photo:[0,3,5,9],
  piece:[0,2,5,6],coil:[2,5,6],hinge:smallPack,cap:smallPack,gear:smallPack,token:smallPack
};
const contain=(r,job)=>cases[r.pick(selection[job.shape])];

export function prepare(config,key,d,logic){
  const r=random(key+'/cast'),v=venueFor(config);
  const s=commission(r,v,d,logic),kind=episode(config);
  const show=exhibition(config,kind,v.id);
  if(show)s.show=show;
  if(kind==='office'||kind==='staff'){
    if(show){
      const {title,scene,after}=appearance(s.story,show);
      Object.assign(s,{title,intro:scene,returnText:after});
    }
    return s;
  }
  const job=kind==='repair'?dayJob(config,repairs.get(v.id)):kind==='witness'?witnesses.get(v.id):specials(kind,s,r);
  const [object,wrap,finish]=contain(r,job),[id,reason,detail]=r.pick(transport);
  Object.assign(s,{title:job.title,story:kind,object,mission:{...job},intro:job.scene,returnText:job.after,
    incident:{id:'carry-'+id,cause:reason,wrap,start:job.trace,detail,end:finish}});
  return s;
}

export function passage(config,key,s,plan,graph){
  const h=simulate(random(key+'/journey'),s,plan,graph);
  if(!s.mission)return h;
  h.cargo=storage(s,h,plan,key);
  let where=0;
  for(const e of h.events){
    // This is custody of the moving instrument. The claim is never a
    // second physical instance of the goods in store.
    e.before=where;
    if(e.master)where=e.room;
    e.after=where;
    if(!e.i)e.summary.quote=s.mission.trace+' I marked the '+s.object+' with '+s.incident.wrap+'.';
    else if(e.i===h.events.length-1)e.summary.quote='I signed in the '+s.object+'. '+s.incident.end;
    else e.summary.quote='I recorded the handover in '+e.ink+' ink.';
  }
  h.ending={title:s.title,object:s.object,explanation:s.incident.cause,returnText:s.returnText};
  return h;
}

// Named and labelled stations take no definite article in running prose.
export const roomName=place=>place==='Studio A'||place==='Reception'?place:'the '+place;

export function closeStory(w,timeline,stamp){
  const {setting:s,history:h}=w,job=s.mission;
  const from=h.events[0],last=h.events.at(-1),cargo=h.cargo;
  const summary=cargo.method==='carry'?
    from.actor+' handed the '+s.object+' to '+s.courier+'. '+last.actor+' signed for it in '+roomName(last.at)+'.':
    cargo.method==='deposit'?last.actor+' carried the '+s.object+' to '+roomName(last.at)+'. Only the claim ticket went round for signatures.':
    'The '+s.object+' had been in '+roomName(last.at)+' since last evening. '+s.courier+' brought the signed release order to '+last.actor+'.';
  return {headline:s.title,explanation:upper(job.object),returnText:job.after,archive:{
    exhibit:s.venue.exhibit,stamp,timeline,clerk:s.courier,object:job.object,shape:job.shape,
    summary:s.incident.cause+' '+summary,wrap:s.incident.wrap,parcel:s.object,
    label:cargo.label,...(cargo.delivery?{delivery:{
      who:cargo.delivery.by,at:time(cargo.delivery.arrival),route:cargo.delivery.path.map(i=>h.events.find(e=>e.room===i).at)
    }}:{})
  }};
}
