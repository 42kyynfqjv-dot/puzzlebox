import {craft,labels,cards,bits,rows,mutate,distinct,paired} from './craft.js';
import {range} from '../random.js';

function lookingglass(c){
  const {r,d}=c,w=d===2?4:3,n=w*3;
  const tile=bits(r,n,4+d);
  const vertical=d===2&&r.chance(.5);
  const photo=rows(n,i=>tile[vertical?(2-Math.floor(i/w))*w+i%w:Math.floor(i/w)*w+w-1-i%w]);
  if(tile.join()===photo.join())return;
  const designs=distinct(4+d,i=>!i?tile:i===1?photo:mutate(r,tile,2));
  if(!designs)return;
  const items=labels(r,designs.length).map((label,i)=>({label,pattern:designs[i]}));
  return craft(c,items,items.slice(0,1),paired(r,photo),'Lift inlay',[
    'The glass shows an object from a different angle.',
    vertical?'The mirror lies flat. The row nearest the glass stays nearest. Swap the top and bottom.':
      'The two views are parts of one reflection. The left side of the tile is on the right in the glass.'
  ],'one',{vertical,w});
}

// A depth strip dips into each drawer. Only one has an unexplained space.
function lining(c){
  const {r,d}=c,n=4+d,names=labels(r,n),woods=['Ash','Elm','Oak'].slice(0,d+1);
  const gauges=r.sample([1,2,3],woods.length).map((lip,i)=>({wood:woods[i],lip}));
  const drawers=names.map((label,i)=>{
    const {wood,lip}=r.pick(gauges),tall=r.int(7,12);
    return {label,wood,tall,inside:tall-lip-(i?0:3-d)};
  });
  const items=drawers.map(({label,tall,inside})=>({label,tall,inside}));
  return craft(c,items,items.slice(0,1),[{gauges},{woods:r.shuffle(drawers.map(p=>({label:p.label,wood:p.wood})))}],'Lift the base',[
    'The dipstick rests on something solid.',
    'Compare the outside and inside strips. The wood sample accounts for one board. Which base hides still more space?'
  ]);
}

// The complete stamp is known. Each book has only a partial impression.
// Exactly two books were once next to one another under the same seal.
function powder(c){
  const {r,d}=c,n=4+d,w=3+d,k=w*3;
  const target=bits(r,k,4+2*d),ink=r.shuffle(range(k).filter(i=>target[i]));
  const pieces=distinct(n,i=>{
    if(i===0||i===1)return rows(k,j=>Number(ink.includes(j)&&ink.indexOf(j)%2===i));
    if(i===2||d===0)return mutate(r,target,2);
    const smudge=r.sample(ink,r.int(2,2+d));
    return rows(k,j=>Number(smudge.includes(j)));
  });
  if(!pieces||pieces.some(xs=>xs.reduce((a,b)=>a+b,0)<2))return;
  const items=labels(r,n).map((label,i)=>({label,print:pieces[i]}));
  return craft(c,items,items.slice(0,2),paired(r,target),'Lift pair',[
    'The same seal pressed into more than one surface.',
    'Two impressions make the entire seal between them. Each raised dot belongs to only one of those books.'
  ],'set',{w});
}

function lantern(c){
  const {r,d}=c,w=3+d,n=3*w;
  const screen=bits(r,n,2+d);
  const dark=range(n).filter(i=>!screen[i]),split=r.shuffle(dark).slice(0,Math.floor(dark.length/2));
  const xs=distinct(4+d,i=>{
    const candidate=rows(n,j=>Number(screen[j]||Number(split.includes(j))===i%2));
    if(i>=2){
      if(i===2||d===0)candidate[r.pick(range(n).filter(j=>screen[j]))]=0;
      // A plausible spare will pass every wanted point but leaks extra light
      // when paired with any other complete slide.
      for(const j of r.sample(dark.filter(j=>!candidate[j]),i===2?1:3-d))candidate[j]=1;
    }
    return candidate;
  });
  if(!xs)return;
  const items=labels(r,xs.length).map((label,i)=>({label,holes:xs[i]}));
  return craft(c,items,items.slice(0,2),paired(r,screen),'Light the slide',[
    'A covered hole cannot let any light through.',
    'The screen lights up only where both slides have a hole. Avoid any pair that lights an extra patch.'
  ],'set',{w});
}

function compass(c){
  const {r,d}=c,w=3+d,n=w*w,origin=r.int(0,n-1);
  const items=rows(n,i=>({label:'ABCDE'[i%w]+(1+Math.floor(i/w)),cell:i}));
  const points=r.shuffle(range(n).filter(x=>x!==origin)).slice(0,d===0?2:4);
  const bearings=points.map(i=>({cell:i,x:Math.sign(origin%w-i%w),y:Math.sign(Math.floor(origin/w)-Math.floor(i/w))}));
  return craft(c,items,[items[origin]],[{bearings:bearings.slice(0,1+d)},{bearings:bearings.slice(1+d)}],
    'Lift panel',['A needle reacts to something beneath the panels.',
      'For each needle keep only panels on the side indicated in both directions. A vertical or horizontal needle stays in its column or row.'
    ],'one',{w});
}

function threadpath(c){
  const {r,d}=c,n=4+d,items=cards(labels(r,n)),first=r.int(0,n-1);
  const tags=labels(r,n);
  let mark=first;
  const crossings=rows(2+d,j=>{
    const row=r.shuffle(range(n));
    if(row[mark]===mark){
      const other=(mark+1+r.int(0,n-2))%n;
      [row[mark],row[other]]=[row[other],row[mark]];
    }
    mark=row[mark];return row;
  });
  if(mark===first)return;
  const facts=[{tags,flag:tags[first],paths:crossings.slice(0,1)},
    {ends:items.map(x=>x.label),paths:crossings.slice(1)}];
  return craft(c,items,[items[mark]],facts,'Draw cord',[
    'A thread keeps going at a crossing.',
    'Begin at the knotted end. Where one panel finishes, start the next at the same height. Trace the cord to its terminal.'
  ]);
}

function shifted(c){
  const {r,d}=c,n=5+d,marks=labels(r,n);
  const cardsA=r.shuffle([...marks,...range(3).map(()=>null)]),slots=range(cardsA.length);
  const moved=r.sample(marks,d===0?1:d+1),old=cardsA.map((x,i)=>moved.includes(x)?i:-1).filter(i=>i>=0);
  const next=r.sample(slots.filter(i=>!cardsA[i]),old.length);
  const cardsB=cardsA.slice();
  old.forEach((a,i)=>{cardsB[next[i]]=cardsA[a];cardsB[a]=null;});
  const mirror=d>0,items=cards(marks);
  return craft(c,items,items.filter(x=>moved.includes(x.label)),
    [{tray:cardsA},{tray:mirror?cardsB.reverse():cardsB}],'Lift pieces',[
      'One end of the tray has a small chip.',
      'Run through the slots from the chipped end in each photograph. Which emblems changed slots?'
    ],d?'set':'one',{mirror});
}
export const objects={lookingglass,lining,powder,lantern,compass,threadpath,shifted};
