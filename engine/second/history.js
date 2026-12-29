import {names} from '../catalog.js';
import {time} from '../history.js';
import {random,range,upper} from '../random.js';
import {venueById,venues} from './catalog.js';
import {walk} from './building.js';
import {incidents} from './incidents.js';

// Stories are about a commission already on site. Only the paperwork travels.
// A case can run with any one family, including just observation or just maths.
const scripts={
  voucher:['The Unclaimed Order','collection voucher',
    ['The collection voucher for the @ has gone astray. It’s due for %.','The @ is ready for %. Nobody has the collection voucher.'],
    'A fresh signature releases the order.'],
  proof:['A Late Correction','corrected programme',
    ['Two programmes disagree about the @. Find the corrected copy before %.','The printer has stopped the press. The corrected entry for the @ is missing from the programme for %.'],
    'The correction makes it onto every copy just in time.'],
  loan:['On Loan','loan agreement',
    ['The @ is here on loan for %. Its signed agreement hasn’t turned up.','The lender wants a receipt before %. The loan papers for the @ have vanished.'],
    'With the lender’s copy safely returned, the loan can go ahead.'],
  invitation:['One More Place','guest list',
    ['The team behind the @ display were promised seats at %. The guest list is missing.','The guest list for % is missing. Without it, we can’t seat the team behind the @.'],
    'Every guest has a chair in the front row.'],
  credit:['With Thanks','subscription ledger',
    ['Two members of staff quietly funded the @ display. Who should be thanked at %?','A card for % has two blank spaces. Who among the staff paid for the @ display?'],
    'Both supporters agree to take a small bow.'],
  circuit:['After the Test','lighting inspection',
    ['Part of the lighting for % has failed. The electrician needs to know which lamps to replace.','The @ is ready for %. Some of the display lights aren’t working. Which lamps have failed?'],
    'The electrician brings the display back to life.'],
  chain:['The First Impression','stack of signatures',
    ['The staff agreed the first signer would unveil the @. Nobody remembers who signed first.','Who will present the @ at %? The first person to sign the register has the honour.'],
    'The first signer unties a small bow of green ribbon.'],
  relief:['Change of Hands','duty card',
    ['Someone on the last shift took charge of the @ for %. Who was it?','The @ has a new keeper for %. Find out who ended up on duty.'],
    'The keeper signs off with a little flourish.']
};
const accidents=[
  ['ink','wet ink','blotting paper','The writing ran when I turned the page.','The ink has set. A clean sheet took the surplus.'],
  ['rain','a leaking window','waxed paper','Rain on the sill again. The corners got a little wet.','The paper is dry now, except for a ripple along one edge.'],
  ['gust','a draught','a brass clip','A gust lifted the whole pile when the door opened.','The corners are all clipped together again.'],
  ['mix','two identical covers','a striped wrapper','Two covers alike, right down to the crease. I put one aside.','Only one cover bears the new stripes.'],
  ['thread','a frayed tie','blue thread','The old cord came apart in my hand.','There is a small length of fresh thread left on the spool.'],
  ['wax','a split seal','a paper band','I found two halves of a wax seal in the tray.','A band holds the cover shut in place of the seal.']
];
const days=['11 April','2 May','8 June','14 July','23 August','4 September','19 October'];
const posts=['Delivery desk','Side entrance','Gate desk','Visitor counter'];
const fill=(s,v)=>s.replaceAll('@',v.piece).replaceAll('%',v.occasion);

export function siteFor({seed,venue}){
  return venue?venueById.get(venue):random('atlas-v2/'+seed).pick(venues);
}
export function commission(r,v,d,logic){
  const story=r.pick(Object.keys(scripts).slice(logic?4:0,logic?8:4));
  const [baseTitle,object,lines,finish]=scripts[story];
  const [id,cause,wrap,start,end]=r.pick(accidents);
  const group=r.sample(names,4+d),courier=group.pop();
  const jobs=r.shuffle(v.staff);
  const people=group.map((name,i)=>({name,job:jobs[i]}));
  const dates=/winter/.test(v.occasion)?['18 December','11 January','7 February']:
    /spring/.test(v.occasion)?['21 March','11 April','2 May']:
    /summer|midsummer/.test(v.occasion)?['14 July','22 June','23 August']:days;
  const date=r.pick(dates)+' '+r.int(1933,1957);
  const text=r.pick(lines);
  const voice=random('mishap/'+v.id+'/'+date+'/'+group.join('/')+'/'+id);
  const local=voice.chance(.46);
  const incident=local?{...incidents.get(v.id)}:{id,cause,wrap,start,end};
  const title=local?incident.title:baseTitle;
  const perishable=['bread','dairy','cocoa','orchard','roses','tea'].includes(v.id);
  const intro=story==='loan'&&perishable?
    'The display stand for the '+v.piece+' is on loan for '+v.occasion+'. Its signed agreement is missing.':fill(text,v);
  return {venue:structuredClone(v),story,title,object,people,courier,date,intro,
    returnText:finish+' '+v.coda,incident};
}

// When the carbon trail forks, one descendant keeps the master. Trace the
// chain backward from the archive, choosing a branch that actually came from
// reception. The other branches are local duplicates and witness material.
function spine(r,parents){
  const reaches=[];
  parents.forEach((row,i)=>reaches.push(!i||row.some(p=>reaches[p])));
  const path=[parents.length-1];
  while(path.at(-1)){
    const prior=parents[path.at(-1)].filter(p=>reaches[p]);
    if(!prior.length)throw new Error('No main copy');
    path.push(r.pick(prior));
  }
  return path.reverse();
}

const records=['counterfoil','carbon copy','staff note','rough draft','time slip','office copy','register leaf','signature slip','file card','receipt'];
const inks=['violet','bottle green','sepia','navy','slate','black','wine red','blue','rust','indigo'];
const stationery=[
  ['blue ruled','initialled in the corner'],['square cut','folded down the middle'],
  ['watermarked','two pinholes at the top'],['thin cream','a smudge beside the date'],
  ['yellowed','creased across the bottom'],['linen backed','a thread through one corner'],
  ['pale grey','torn from a pad'],['red edged','a little worn at the fold'],
  ['heavy white','a pencilled margin'],['deckle edged','soft at the corners']
];

const variants={
  start:[
    x=>x.trouble+' I put '+x.wrap+' around the '+x.file+'.',
    x=>x.trouble+' Kept the '+x.file+' together with '+x.wrap+' for now.',
    x=>'The '+x.file+' is safe. '+x.trouble+' Borrowed '+x.wrap+' from the counter.'
  ],
  branch:[
    x=>'My copy is on the back of the '+x.stock+'. We were short of paper.',
    x=>'I broke off from '+x.job+' to make a separate record.',
    x=>x.runner+' asked for my account in writing. I still had '+x.ink+' ink on my hands.',
    x=>'I remembered the '+x.piece+' as soon as I saw the date.',
    x=>'My part in '+x.occasion+' took up nearly a whole page.'
  ],
  fork:[
    x=>'I made a second impression before going back to '+x.job+'.',
    x=>'Extra copies in '+x.ink+' ink. '+x.runner+' waited while they dried.',
    x=>'I folded one copy into the other for '+x.runner+' to carry.',
    x=>'My entry is in '+x.ink+'. I kept a duplicate for our books.'
  ],
  merge:[
    x=>'Two different sheets, both dated '+x.date+'.',
    x=>'The '+x.prev+' and the '+x.other+' came separately. They belong together.',
    x=>'Filed both pieces under “'+upper(x.piece)+'”. The second came by hand.',
    x=>'I took a minute away from '+x.job+' to put both records in one cover.'
  ],
  move:[
    x=>'I was '+x.job+' when the '+x.prev+' arrived. It still bears the old fold.',
    x=>x.runner+' brought the '+x.prev+' in person and stayed for a cup of tea.',
    x=>'I signed for the '+x.prev+' from '+x.source+'. A bead of wax is stuck to my thumb.',
    x=>'The paper slipped between the pages of my book. I marked the spot in '+x.ink+'.',
    x=>'A margin on the '+x.prev+' was just wide enough for my initials.',
    x=>'My entry for '+x.occasion+' is in '+x.ink+'. The mark below it came from my cuff.',
    x=>'I put down my pen to help with '+x.job+'. The '+x.prev+' was still there when I got back.',
    x=>'The '+x.prev+' came with '+x.runner+' from '+x.source+'. The corner had curled.',
    x=>'I wrote the date twice, once on the '+x.prev+' and once in my own book.'
  ],
  end:[
    x=>'I signed for the '+x.file+' and filed it under “'+upper(x.piece)+'”. '+x.done,
    x=>'The '+x.file+' is all here. '+x.done+' I put it away after '+x.job+'.',
    x=>'The last delivery included the '+x.file+'. '+x.done
  ]
};

export function simulate(r,s,plan,parents){
  const {rooms,positions}=plan,n=positions.length,master=spine(r,parents);
  const v=s.venue,{piece,occasion}=s.show||v,people=s.people.map(x=>x.name),allPosts=[...rooms.map(a=>a.name),...posts];
  const sheets=r.shuffle(records),colours=r.shuffle(inks),stock=r.shuffle(stationery);
  const voices=Object.fromEntries(Object.entries(variants).map(([kind,lines])=>[kind,r.shuffle(lines)]));
  const events=[],trips=[];
  let runnerAt=0;
  let minute=r.int(8,11)*60+r.int(0,7)*5;
  for(const [i,room] of positions.entries()){
    const at=rooms[room].name,inputs=parents[i],next=parents.filter(row=>row.includes(i)).length;
    const actor=r.pick(people.filter(p=>p!==events.at(-1)?.actor));
    const others=r.sample(allPosts.filter(x=>x!==at),people.length-1);
    const roster=r.shuffle(people.map(person=>({person,post:actor===person?at:others.pop()})));
    const incoming=[];
    for(const j of inputs){
      const src=events[j],path=walk(rooms,src.room,room);
      const kind=master.includes(i)&&master.indexOf(j)===master.indexOf(i)-1?'original':'copy';
      const departure=Math.max(minute,src.minute)+1,arrival=departure+path.length;
      incoming.push(trips.length);
      // Even the walk to fetch a second packet at a merge has to fit.
      // Collection walks are short. Loaded trips include a signed receipt.
      const collect=walk(rooms,runnerAt,src.room);
      trips.push({from:j,to:i,departure,arrival,collect,path,kind,runner:s.courier});
      runnerAt=room;
      minute=arrival;
    }
    minute+=r.int(6,15);
    const record=i===0?v.stock:sheets[i],ink=colours[i];
    const role=!i?'start':i===n-1?'end':!inputs.length?'branch':inputs.length>1?'merge':next>1?'fork':'move';
    const [prev,other]=inputs.map(k=>events[k]);
    const style=voices[role].pop()||r.pick(variants[role]);
    const quote=style({file:s.object,trouble:s.incident.start,wrap:s.incident.wrap,done:s.incident.end,
      stock:v.stock,job:v.job,piece,occasion,runner:s.courier,date:s.date,
      ink,prev:prev?.record,other:other?.record,source:prev?.at});
    const [paper,wear]=stock[i];
    const sheet=record;
    const summary={time:time(minute),place:at,quote,text:actor+' · '+at+' · '+sheet};
    events.push({i,room,at,record,ink,sheet,paper,wear,role,actor,roster,minute,summary,incoming,
      master:master.includes(i),copies:next-(master.includes(i)&&i<n-1?1:0)});
  }
  // After the last signature, the runner distributes the filing copies, retaining
  // the master. Every dependency now has two directions: delivery and filing.
  const filing=[];
  let current=positions[n-1];
  for(const [trip,t] of trips.entries()){
    const collect=walk(rooms,current,positions[t.to]);
    const path=walk(rooms,positions[t.to],positions[t.from]);
    const depart=minute+collect.length;
    minute=depart+path.length;
    current=positions[t.from];
    filing.push({trip,collect,path,depart,minute,by:s.courier});
  }
  return {events,trips,filing,master,closed:minute,
    ending:{object:s.object,title:s.title,explanation:s.incident.start+' '+s.incident.end,returnText:s.returnText}};
}
