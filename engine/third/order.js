import {craft,labels,cards,bits,rows,cross} from './craft.js';
import {range} from '../random.js';

function pulleys(c){
  const {r,d}=c,n=4+d,items=cards(labels(r,n)),shaft=r.chance(.5);
  const turns=[shaft],belts=[];
  for(let i=1;i<n;i++){
    const from=r.int(d?0:i-1,i-1),joint=r.pick(d?['belt','cross','cogs']:['belt','cogs']);
    turns[i]=joint==='belt'?turns[from]:!turns[from];
    belts.push({from:items[from].label,to:items[i].label,joint});
  }
  const correct=items.filter((x,i)=>turns[i]&&i);
  if(!correct.length||correct.length===n-1)return;
  return craft(c,items.slice(1),correct,[{belts:r.shuffle(belts)},{driver:items[0].label,shaft}],'Engage clutches',[
    'A straight belt preserves the direction of rotation.',
    'Teeth and crossed belts both reverse direction. Trace outwards from the crank, marking the driven wheels that turn clockwise.'
  ],'set');
}

// An unrolled pinned drum. A peg trips a tab when its column comes round.
function barrel(c){
  const {r,d}=c,n=4+d,w=n+2,items=cards(labels(r,n)),zero=r.int(0,w-1),step=d?r.pick([-1,1]):1;
  const times=r.sample(range(w),n).sort((x,y)=>x-y);
  const rolls=r.shuffle(items.map(({label},i)=>({label,peg:(zero+w+step*times[i])%w})));
  return craft(c,items,items,[{rolls},{zero,step}],'Turn drum',[
    'Each stud brushes just one tab.',
    'Begin on the marked column. Follow the arrow and wrap around the seam. Skip columns with no stud.'
  ],'series',{w});
}

function hoppers(c){
  const {r,d}=c,n=4+d,items=cards(labels(r,n)),a=[],b=[],cardsIn=[];
  let side=r.int(0,1);
  const changes=d?bits(r,n-1,2+r.int(0,d)):r.pick([[1,0,1],[0,1,0],[1,1,1]]);
  for(let i=0;i<n;i++){
    (side?b:a).push(items[i].label);
    cardsIn.push(d>0&&i>0?(changes[i-1]?'swap':'keep'):side?'right':'left');
    if(changes[i])side=1-side;
  }
  if(Math.min(a.length,b.length)<2)return;
  return craft(c,items,items,[{a:a.reverse(),b:b.reverse()},{tape:cardsIn}],'Feed press',[
    'Each tray feeds from beneath the pile.',
    'Read the strip from its notch. At each mark, take the bottom sheet from the active pile before moving on.'
  ],'series');
}

// Each paddle needs one open registration hole and one closed hole.
// A stroke changes the latch pattern, so the action order matters.
function paddles(c){
  const {r,d}=c,n=4+d,w=d===2?5:4,items=cards(labels(r,n)),home=bits(r,w,2);
  let state=home.slice();
  const levers=[];
  for(const item of items){
    const test=r.sample(range(w),d?3:4);
    const gates=state.map((x,i)=>test.includes(i)?x:null),flips=bits(r,w,r.int(1,d+1));
    levers.push({name:item.label,gates,flips});state=cross(state,flips);
  }
  if(home.join()===state.join())return;
  return craft(c,items,items,[{levers:r.shuffle(levers)},{home,finish:state}],'Stroke paddles',[
    'The indicator panel changes after each stroke.',
    'A paddle moves only when the dark and light windows match. Blank windows do not matter. Flip the indicated spots and test the next unused paddle.'
  ],'series',{w});
}

// Staggered two-colour lift. Each tray has to get through each
// grille in sequence, without ever being turned over.
function grilles(c){
  const {r,d}=c,w=4+d,n=3+d,items=cards(labels(r,n));
  const code=r.sample(range(2**w-2),n).map(i=>rows(w,j=>i+1>>j&1));
  const rack=items.map(({label},i)=>({label,slots:code[i]}));
  const runs=code.map(v=>{
    const seen=r.sample(range(w),w-1);
    return v.map((b,i)=>seen.includes(i)?b:null);
  });
  return craft(c,items,items,[{rack:r.shuffle(rack)},{runs}],'Raise trays',[
    'Some of the slots behind the grille are hidden.',
    'A tray must agree with every visible slot at its level. Each tray can be used once. Resolve choices that would leave a later level empty.'
  ],'series',{w});
}

// A bent tab moves the selector to the other end. On expert a dark
// spring does the same at every withdrawal, cancelling any second change.
function rails(c){
  const {r,d}=c,n=4+d,items=cards(labels(r,n)),slot=items.map(x=>x.label);
  const bent=r.sample(slot,r.int(1,n-2)),spring=d===2&&r.chance(.5),start=r.chance(.5)?'west':'east';
  let left=0,right=n-1,side=start;
  const correct=[];
  while(left<=right){
    const next=items[side==='west'?left++:right--];correct.push(next);
    if(bent.includes(next.label)!==spring)side=side==='west'?'east':'west';
  }
  if(correct.every((v,i)=>v===items[i]||v===items[n-1-i]))return;
  return craft(c,items,correct,[{slot,bent},{start,spring}],'Withdraw rails',[
    'The tab carried out on a rail can move the selector.',
    'Take the exposed rail on the indicated end. A bent tab switches the end for the next withdrawal. A return spring switches it once more.'
  ],'series');
}

function carousel(c){
  const {r,d}=c,n=5+d,items=cards(labels(r,n)),ring=items.map(x=>x.label),shifts=rows(2+d,()=>r.pick([1,-1]));
  const grips=shifts.map((shift,i)=>({shift,step:r.int(1,d+1)}));
  const order=[];let cursor=r.int(0,n-1),start=cursor;
  const belt=[...items];
  for(const t of grips){
    cursor=(cursor+t.shift*t.step+belt.length)%belt.length;
    order.push(belt[cursor]);belt.splice(cursor,1);cursor%=belt.length;
  }
  return craft(c,items,order,[{ring,start},{grips}],'Release hooks',[
    'A hook drops off the carrier each time it stops.',
    'Count only remaining hooks in the arrow direction. After a drop the next clockwise hook slides under the pointer before the next move.'
  ],'series');
}

// Each paddle turn exchanges two positions on a multi-lane rail.
// Identify the one absent operation from the rack at each end.
function interchange(c){
  const {r,d}=c,n=4+d,first=labels(r,n);
  const pairs=range(n).flatMap(i=>range(n-i-1).map(j=>[i,i+j+1]));
  const commands=r.sample(pairs,3+d);
  const result=first.slice();
  const k=r.int(1,commands.length-2);
  for(const [x,y] of commands)[result[x],result[y]]=[result[y],result[x]];
  const items=r.sample(pairs.filter(p=>p!==commands[k]),4+d).concat([commands[k]]).map(pair=>({label:pair.map(i=>'ABCDEF'[i]).join(' ↔ '),pair}));
  commands[k]=null;
  return craft(c,items,[items.at(-1)],[{first,result},{commands}],'Insert switch',[
    'The tracks stay put, but the cars change places.',
    'Make the swaps up to the gap. Now work back from the other end, undoing the later swaps. Exactly two lanes differ.'
  ]);
}
export const order={pulleys,barrel,hoppers,paddles,grilles,rails,carousel,interchange};
