import {range} from '../random.js';
import {emblems,createPuzzle} from '../props.js';

function ward(c) {
  const {r,d}=c,n=d===0?2:3,m=2*n;
  const sockets=r.shuffle(range(m));
  const depths=range(m).map(()=>r.int(1,3));
  const master=range(n).map(i=>sockets.slice(i*2,i*2+2));
  // The tempting universal key fits every other lock. It forces a larger ring.
  const sets=[...master,master.map(pair=>pair[0]),...master.map(pair=>pair.slice(1))];
  if(d===2)sets.push([master[0][0],master[1][0]]);
  const labels=r.sample(emblems,sets.length);
  const items=sets.map((cut,i)=>({label:labels[i],teeth:depths.map((h,j)=>cut.includes(j)?h:(h-1+r.int(1,2))%3+1)}));
  const marks=r.sample(emblems,m);
  const chambers=r.shuffle(range(m)).map(i=>({mark:marks[i],column:d===2?m-1-i:i,depth:depths[i]}));
  return createPuzzle(c,{
    title:'Caretaker’s ring',action:'Turn keys',selection:'set',items,correct:items.slice(0,n),back:d===2,
    facts:[{t:'wards',rows:chambers.slice(0,n)},{t:'wards',rows:chambers.slice(n)}],
    hints:['Each lock has just one working pin. A key can turn more than one lock.',
      'A tooth must match the height at the working pin. Find the smallest set that covers every lock.',
      'A key that fits the most locks can leave awkward single locks behind.']
  });
}

function split(c){
  const {r,d}=c,n=4+d;
  const depths=range(n).map(()=>r.int(1,d?3:2));
  if(depths[0]===depths.at(-1))depths[n-1]=depths[0]%2+1;
  const flip=d===2;
  const mask=r.sample(range(n),Math.floor(n/2));
  const halves=[mask,range(n).filter(i=>!mask.includes(i))];
  const extra=r.shuffle(range(2**n-2).map(i=>range(n).filter(j=>((i+1)>>j)&1))).filter(a=>
    a.length>=2&&a.length<=n-2&&!halves.some(b=>b.length===a.length&&b.every(x=>a.includes(x))));
  const chosen=halves.slice();
  for(const a of extra){
    if(chosen.length===4+d)break;
    if(!flip&&chosen.length>=2&&chosen.slice(2).some(b=>b.length+a.length===n&&!b.some(x=>a.includes(x))))continue;
    chosen.push(a);
  }
  const labels=r.sample(emblems,chosen.length);
  const items=chosen.map((indices,i)=>{
    const teeth=depths.map((h,j)=>indices.includes(j)?h:0);
    return {label:labels[i],teeth:flip&&i%2?teeth.reverse():teeth};
  });
  const mid=Math.floor(n/2);
  return createPuzzle(c,{
    title:'Laminated key',action:'Fit blades',selection:flip?'series':'set',flip,items,correct:items.slice(0,2),
    facts:[{t:'comb',end:'bow',heights:depths.slice(0,mid)},{t:'comb',end:'tip',heights:depths.slice(mid)}],
    hints:['A single blade leaves gaps. The grooves accept two thin layers.',
      'From bow to tip, each position takes exactly one tooth of the height in the impression.',
      flip?'The second blade enters from the far side. Reverse its teeth.':'Rule out pairs with a tooth in the same position.']
  });
}

function rake(c){
  const {r,d}=c,k=d===2?3:2,angles=r.sample(range(4),k),marks=r.sample(emblems,3+d);
  const base=range(4).map(()=>r.pick(marks));
  const labels=r.sample(['Oak','Ash','Elm','Yew','Pine','Maple','Birch','Beech'],4+d);
  const items=labels.map((label,i)=>{
    const cuts=base.slice();
    if(i){
      const j=angles[(i-1)%k];
      cuts[j]=marks[(marks.indexOf(base[j])+1+Math.floor((i-1)/k))%marks.length];
      for(const a of range(4))if(!angles.includes(a))cuts[a]=r.pick(marks);
    }
    return {label,cuts};
  });
  return createPuzzle(c,{
    title:'Incised plaques',action:'Lift plaque',items,correct:[items[0]],
    facts:angles.map(side=>({t:'glint',side,mark:base[side]})),
    hints:['A low light catches shallow cuts in the lacquer.','Light the pieces from the sides shown on the rubbings.',
      'Keep only plaques whose revealed marks agree with every rubbing.']
  });
}

function slider(c){
  const {r,d}=c,width=3,height=d===2?3:2,n=width*height,count=[3,6,9][d];
  const items=r.sample(emblems,n-1).map(label=>({label}));
  const complete=r.shuffle([...items,null]);
  const start=complete.slice(),correct=[];
  let previous=-1;
  for(let i=0;i<count;i++){
    const gap=start.indexOf(null),pos=r.pick(range(n).filter(j=>j!==previous&&
      Math.abs(gap%width-j%width)+Math.abs(Math.floor(gap/width)-Math.floor(j/width))===1));
    previous=gap;
    correct.unshift(start[pos]);
    start[gap]=start[pos];start[pos]=null;
  }
  const photo=complete.map(x=>x?.label||null);
  const clue=rows=>({t:'slidePhoto',cells:photo.map((x,i)=>rows.includes(i)?x:'?')});
  const left=range(n).filter(i=>i%width!==2);
  const p=createPuzzle(c,{
    title:'Sliding lid',action:'Lift lid',selection:'trail',width,height,start:start.map(x=>x?.label||null),items,correct,
    facts:[clue(left),clue(range(n).filter(i=>!left.includes(i)))],
    hints:['The two scraps are parts of the same photograph.','Look at the empty space first. Only neighbours can slide into it.',
      'One move might take a tile further from its destination to free another.']
  });
  p.board.count=null;
  return p;
}
export const metalwork={ward,split,rake,slider};
