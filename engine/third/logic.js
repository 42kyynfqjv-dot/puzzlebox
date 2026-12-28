import {craft,labels,cards,rows,bits,mutate,distinct} from './craft.js';
import {range} from '../random.js';

function staff(c){
  const others=c.setting.people.map(x=>x.name).filter(x=>x!==c.event.actor);
  const team=c.r.shuffle([c.event.actor,...others]),items=cards(team);
  return {team,n:team.length,items,signer:items.find(x=>x.label===c.event.actor)};
}
const split=(r,lines)=>{
  const list=r.shuffle(lines),mid=list.length>>1;
  return [{lines:list.slice(0,mid)},{lines:list.slice(mid)}];
};

// Staff crossed the lens one at a time. The missing face has a known place.
function photoqueue(c){
  const {r,d}=c,{team,n,items,signer}=staff(c);
  const names=r.shuffle(team),lines=[];
  for(let i=1;i<n;i++){
    const swap=r.chance(.5);
    if(d&&(i<n-1||d===1))lines.push({a:names[i-1],b:names[i],relation:'beside'});
    else lines.push({a:names[swap?i:i-1],b:names[swap?i-1:i],relation:swap?'right of':'left of'});
  }
  if(d)lines.push({a:names[0],b:names[n-2],relation:'left of'});
  return craft(c,items,[signer],split(r,lines),'Label the print',[
    'The tall chair marks a place in the row, even though the face is missing.',
    'Try the left and right observations first. Two people described as side by side cannot have anyone between them.'
  ],'one',{n,chair:names.indexOf(signer.label)});
}

// A triangular set of reservations has a single perfect matching.
function badges(c){
  const {r,d}=c,{team,n,items,signer}=staff(c),marks=labels(r,n);
  const order=r.shuffle(team.filter(x=>x!==signer.label));
  order.splice(r.int(0,Math.max(0,n-3)),0,signer.label);
  const lines=order.map((name,i)=>{
    const yes=marks.slice(i,i+2+(d===2&&i%2?1:0)),no=!!d&&r.chance(.6)&&i>0;
    return {name,no,marks:r.shuffle(no?marks.filter(x=>!yes.includes(x)):yes)};
  });
  return craft(c,items,[signer],split(r,lines),'File badge',[
    'No badge was issued twice.',
    'A worker with only one possible badge takes it out of circulation. Repeat with the badges left.'
  ],'one',{badges:r.shuffle(marks),emblem:marks[order.indexOf(signer.label)]});
}

function shifts(c){
  const {r,d}=c,{team,n,items,signer}=staff(c),days=r.sample(['Mon','Tue','Wed','Thu','Fri','Sat'],3+d);
  const wanted=bits(r,days.length,2);
  const lists=distinct(n,i=>!i?wanted:mutate(r,wanted,1));
  if(!lists)return;
  const crew=[signer.label,...team.filter(x=>x!==signer.label)];
  const slips=days.map((day,i)=>{
    const away=d>0&&i%2===1;
    return {day,away,names:r.shuffle(crew.filter((_,j)=>Boolean(lists[j][i])!==away))};
  });
  return craft(c,items,[signer],[{slips:r.shuffle(slips)},{dates:days.filter((_,i)=>wanted[i])}],
    'Return timecard',['A blank square is a day off.',
      'Some pages list absences. The anonymous card covers the whole period. Compare every day, including unmarked days.'
    ]);
}

// Two crews. Only relationships between workers survived the water stain.
function crews(c){
  const {r,d}=c,{team,n,items}=staff(c);
  const picked=r.sample(team,d===2?3:2),bench=r.pick(picked),links=[];
  const chain=[bench,...r.shuffle(team.filter(x=>x!==bench))];
  for(let i=1;i<n;i++){
    const a=chain[i],b=chain[r.int(Math.max(0,i-2),i-1)];
    links.push({a,b,together:picked.includes(a)===picked.includes(b)});
  }
  return craft(c,items,items.filter(x=>picked.includes(x.label)),split(r,links),'Mark crew',[
    'There were just two workbenches.',
    'Start at the named seat. Two changes of bench bring you back to the first bench. Include the person already seated.'
  ],'set',{bench});
}

// Routing card with ordered exceptions. Each exception replaces the current
// destination. Worn corners on the docket do not change the staff names.
function routing(c){
  const {r,d}=c,{team,n,items,signer}=staff(c);
  const marks=labels(r,3+d),present=r.sample(marks,2+d%2),defaultDesk=r.pick(team.filter(t=>t!==signer.label));
  const seq=r.shuffle(team),last=r.int(0,n-1);
  [seq[seq.indexOf(signer.label)],seq[last]]=[seq[last],signer.label];
  const rules=seq.map((name,i)=>{
    const active=i===last||i<last&&r.chance(.67);
    const clause=d&&r.chance(.6)?r.pick(['both','either']):'has';
    const choices=marks.filter(x=>!present.includes(x));
    let tests=[r.pick(active?present:choices)];
    if(clause==='both')tests.push(r.pick(present.filter(x=>!tests.includes(x))));
    if(clause==='either'){
      if(!active&&choices.length===1)return {name,clause:'has',tests};
      tests.push(r.pick((active?marks:choices).filter(x=>!tests.includes(x))));
    }
    return {name,clause,tests:r.shuffle(tests)};
  });
  return craft(c,items,[signer],[{rules,desk:defaultDesk},{present}],'Endorse docket',[
    'Ink on the bottom line is still wet.',
    'The routing clerk finishes the entire list. Each applicable stamp rule replaces the previous destination.'
  ]);
}

// Objects loaned between desks were checked back in different order. Exactly
// one receipt has not been returned. Dates and initials are intentionally absent.
function counterfoils(c){
  const {r,d}=c,{team,items,signer}=staff(c);
  const stamps=labels(r,4+d);
  const pairs=distinct(team.length+d+1,()=>r.sample(stamps,2),p=>p.slice().sort().join());
  if(!pairs)return;
  const names=[signer.label,...r.shuffle(team.filter(t=>t!==signer.label)),...rows(d+1,()=>r.pick(team))];
  const issued=pairs.map((marks,i)=>({marks,name:names[i]}));
  const back=r.shuffle(pairs.slice(1).map(p=>r.shuffle(p)));
  return craft(c,items,[signer],[{issued:r.shuffle(issued)},{back}],'Settle loan',[
    'The two ends of a ticket are interchangeable.',
    'Cross out every issued ticket that appears in the returns, in either direction. One worker still has a ticket.'
  ]);
}

function testimony(c){
  const {r,d}=c,{team,n,items,signer}=staff(c),others=r.shuffle(team.filter(t=>t!==signer.label));
  const lines=others.map((x,i)=>{
    const included=new Set([x,...(i+1<others.length&&d&&i%2===0?[others[i+1]]:[])]);
    const left=team.filter(t=>!included.has(t));
    // Two punch columns, exactly one of which must contain the signer.
    const one=r.sample(left,r.int(1,left.length)),two=left.filter(x=>!one.includes(x));
    if(!two.length&&one.length>1)two.push(one.pop());
    if(d&&r.chance(.6)){one.push(x);two.push(x);}
    return {one:r.shuffle(one),two:r.shuffle(two)};
  });
  return craft(c,items,[signer],split(r,lines),'Sign the record',[
    'Each slip used both sides of the same sheet.',
    'On every slip the signer appears in exactly one column. A person on both sides or neither side cannot have signed.'
  ]);
}

function parcels(c){
  const {r,d}=c,{team,n,items,signer}=staff(c),marks=labels(r,n);
  const stations=r.shuffle(team),chits=r.shuffle(marks),order=r.shuffle(marks);
  const labelsByPerson=stations.map((name,i)=>({name,mark:chits[i]}));
  const position=chits[stations.indexOf(signer.label)];
  const line=order.indexOf(position);
  [order[n-1],order[line]]=[order[line],order[n-1]];
  const forwards=order.slice(1).map((next,i)=>({from:order[i],next}));
  if(d){const extras=labels(r,12).filter(x=>!marks.includes(x));
    for(let i=0;i<d;i++)forwards.push({from:extras[2*i],next:extras[2*i+1]});
    for(const mark of extras.slice(0,d*2))labelsByPerson.push({name:r.pick(team),mark});
    labelsByPerson.splice(0,labelsByPerson.length,...r.shuffle(labelsByPerson));
  }
  return craft(c,items,[signer],[{labels:labelsByPerson,entry:order[0]},{forwards:r.shuffle(forwards)}],'Acknowledge parcel',[
    'The box has a trail of forwarding labels.',
    'Begin with its first stamp. Follow each replacement stamp until it has no replacement. The desk list identifies that stamp’s owner.'
  ]);
}
export const logic={photoqueue,badges,shifts,crews,routing,counterfoils,testimony,parcels};
