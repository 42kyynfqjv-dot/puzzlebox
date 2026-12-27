// Four different endgame models. Each record is physically filed at a site
// visited earlier. The finale puts those same exhibits on a single desk.
import {range} from './random.js';
import {emblems,colors} from './props.js';

const booths=['Alpine','Bay','Cliff','Dune','Estuary','Field','Grove','Hill'];
const markNames=['Sun','Fox','Shell','Pear','Rose','Wren','Leaf','Bee'];
const nouns=['Ribbon','Stamp','Basket','Locker'];
const stock=[colors,emblems,['Willow','Rush','Cane','Reed','Oak','Bamboo'],booths];

function manifest({r,d,setting:s,indices}) {
  const width=3+d, len=indices.length;
  const route=[0,...range(len-2).map(i=>i+1),3];
  const columns=route.map(i=>r.sample(stock[i],width));
  const facts=[{t:'entryMark',field:'Ribbon',value:r.pick(columns[0])}];
  let current=facts[0].value;
  for(let i=1;i<len;i++) {
    const dest=r.shuffle(columns[i]);
    const rows=r.shuffle(columns[i-1].map((x,j)=>({from:x,to:dest[j]})));
    facts.push({t:'crosswalk',left:nouns[route[i-1]],right:nouns[route[i]],rows});
    current=rows.find(y=>y.from===current).to;
  }
  return {
    mode:'manifest',facts,labels:columns.at(-1),goal:current,action:'Open locker',title:'Parcel office index',
    prompt:'The '+s.object+' was filed under a different mark at each desk. Use the entries you collected to trace it from its ribbon to one of these lockers.',
    hints:['Start with the packing note and follow one row at each desk. An arrow gives the replacement for the mark on its left.',
      'The first identifying mark was the '+facts[0].value+' ribbon. Look up that ribbon on the next slip.',
      len>2?'At the second desk your mark became '+facts[1].rows.find(y=>y.from===facts[0].value).to+'. Keep following that parcel.':
        'One locker you can rule out is '+columns.at(-1).find(x=>x!==current)+'.']
  };
}
function donor({r,setting:s,history,indices}) {
  const others=r.shuffle(s.people.map(p=>p.name).filter(x=>x!==s.lender));
  const facts=indices.map((idx,j)=>{
    const rows=history.events[idx].roster;
    // Each observation rules out a different part of the staff. Every remaining
    // post is consistent with this one record alone, but only one fits them all.
    const excluded=others.filter((_,i)=>i%indices.length===j);
    const negative=r.chance(.5);
    const places=r.shuffle(rows.filter(({person})=>excluded.includes(person)===negative).map(x=>x.post));
    return {t:'loanTrace',rows:r.shuffle(rows),places,negative};
  });
  return {
    mode:'donor',facts,labels:s.people.map(x=>x.name),goal:s.lender,action:'Return loan',title:'The lender’s copy',
    prompt:'The lender covered several posts during the day. Each witness remembered something about where the lender stood at a particular time. Compare the notes with the rosters. Who lent the '+s.object+'?',
    hints:['Match each note only to the roster with the same time. The duty assignments change.',
      'Strike off the names of people in the wrong place. Keep an eye on “not”.',
      others[0]+' conflicts with the first witness. Do the same comparison for the other names.']
  };
}
function certify({r,d,setting:s,indices}) {
  const palette={thread:colors,mount:['cork','oak','card','linen','felt'],seal:emblems,corner:['square','round','clipped','scalloped']};
  const fields=r.sample(Object.keys(palette),indices.length);
  const marks=Object.fromEntries(fields.map(k=>[k,r.pick(palette[k])]));
  const rows=[marks];
  const facts=fields.map(k=>{
    const wrong=r.sample(palette[k].filter(z=>z!==marks[k]),2);
    rows.push({...marks,[k]:wrong[0]});
    const negative=d>0 && r.chance(.55);
    return {t:'caseMark',field:k,negative,values:negative?wrong:[marks[k]]};
  });
  while(rows.length<4+d) {
    const alt={...marks};
    for(const name of r.sample(fields,2)) {
      const fact=facts.find(x=>x.field===name);
      alt[name]=fact.negative?r.pick(fact.values):r.pick(palette[name].filter(x=>x!==marks[name]));
    }
    rows.push(alt);
  }
  const labels=r.sample(booths,rows.length);
  return {
    mode:'certify',facts,labels,goal:labels[0],details:rows,action:'Inspect seal',title:'Conservation register',
    prompt:'Only one of these storage cases held the real '+s.object+'. Match its outside fittings to the recorded observations before you break a seal.',
    hints:['Each worker noted a different feature. All their observations describe the same case.',
      'Reject a case as soon as it contradicts one record, even if everything else fits.',
      'The '+labels[1]+' case is a near match, but the '+fields[0]+' rules it out.']
  };
}
function cabinets({r,d,setting:s,indices}) {
  const labels=r.sample(markNames,3+d);
  const first=r.pick(labels);
  const facts=[{t:'conceal',label:first}];
  let current=first,previous;
  for(let j=1;j<indices.length;j++) {
    const near=r.pick(labels.filter(t=>t!==current&&t!==previous));
    const include=(j===1||d===0||r.chance(.64)||labels.length<4);
    const swap=include?r.shuffle([current,near]):r.sample(labels.filter(t=>t!==current),2);
    facts.push({t:'swap',a:swap[0],b:swap[1]});
    if(include){previous=current;current=near;}
  }
  return {
    mode:'cabinets',facts,labels,goal:current,title:'The movable drawers',action:'Pull drawer',
    prompt:'The tin travelled in a small chest of drawers. The carpenter swapped whole drawers as the chest was fitted into a recess. The marks stayed on the frames. Which frame holds the tin now?',
    hints:['Begin at the earliest time. Follow the tin, not the label.',
      'When a swap mentions neither your current frame nor its contents, the tin stays put.',
      'After the first swap the tin is under '+[facts[1].a,facts[1].b].find(x=>x!==first)+'.']
  };
}

export function buildVerdict({r,d,setting,history,links}) {
  const parents=links.map(l=>l.index);
  const n=history.events.length;
  const amount=Math.min(n-1,2+d,setting.story==='loan'?setting.people.length-1:4);
  const indices=[...new Set([0,...parents])].slice(-amount);
  for(const i of r.shuffle(range(n-1))) if(indices.length<amount&&!indices.includes(i)) indices.push(i);
  indices.sort((a,b)=>a-b);
  const maker={delivery:manifest,replica:certify,loan:donor,keepsake:cabinets}[setting.story];
  const {mode,facts,labels,goal,action,title,prompt,hints,details}=maker({r,d,setting,history,indices});
  const options=r.shuffle(labels.map((label,i)=>details?{label,details:details[i]}:{label}));
  const pieces=links.map((via,j)=>({name:['Filed exhibit','Signed exhibit'][j],facts:[],via}));
  const local={facts:[],via:{type:'site'}};
  for(const [j,index] of indices.entries()) {
    const record=history.events[index].summary;
    const exhibit={...facts[j],time:record.time,place:record.place};
    record.exhibit=exhibit;
    const slot=parents.includes(index)?pieces[parents.indexOf(index)]:local;
    slot.facts.push(exhibit);
    if(slot!==local) slot.name='Record from '+record.place;
  }
  if(local.facts.length) pieces.push(local);
  return {board:{kind:'logic',mode,options,title,prompt,action,count:1,selection:'one',stamp:history.events[n-1].summary.time},
    pieces,expected:[options.findIndex(o=>o.label===goal)],hints};
}
