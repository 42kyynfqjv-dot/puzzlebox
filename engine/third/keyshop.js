import {craft,labels,cards,bits,rows,mutate,distinct,paired,cross,shift} from './craft.js';
import {range} from '../random.js';

function pins(c){
  const {r,d}=c,n=4+d,marks=labels(r,n),rear=d===2&&r.chance(.75);
  const stack=rows(n,()=>r.int(1,3));
  const blade=stack.map(x=>4-x);
  if(rear)blade.reverse();
  const cuts=distinct(n,i=>i?mutate(r,blade,Math.min(n,3-d),[1,2,3]):blade);
  if(!cuts)return;
  const keys=marks.map((label,i)=>({label,teeth:cuts[i]}));
  return craft(c,keys,keys.slice(0,1),paired(r,stack),'Try the key',[
    'What would make the row of joins level?',
    'A deeper top pin leaves less room below it. Pair short with long, and medium with medium. Check the handle end.'
  ],'one',{rear});
}

function aperture(c){
  const {r,d}=c,w=3+(d===2?1:0),n=w*3;
  const order=r.shuffle(range(n)),width=2+d;
  const metal=order.slice(0,width),voids=order.slice(width);
  const left=voids.filter((_,i)=>i%2===0),right=voids.filter((_,i)=>i%2===1);
  const faces=[left,right].map(walls=>({bars:rows(n,j=>Number(walls.includes(j)))}));
  const patterns=distinct(4+d,i=>{
    const tab=metal.slice();
    if(i)tab[r.int(0,tab.length-1)]=r.pick(i%2?right:left);
    return rows(n,j=>Number(tab.includes(j)));
  });
  if(!patterns)return;
  const keys=labels(r,patterns.length).map((label,i)=>({label,metal:patterns[i]}));
  const reversed=d>0&&r.chance(.4*d);
  if(reversed)faces[1].bars=rows(n,i=>faces[1].bars[Math.floor(i/w)*w+w-1-i%w]);
  return craft(c,keys,keys.slice(0,1),faces,'Insert',[
    'There is a second plate in the same barrel.',
    'The solid ends must clear both sets of bars at once. A view from behind swaps left and right.'
  ],'one',{w,reversed});
}

function floret(c){
  const {r,d}=c,n=[6,8,10][d],teeth=bits(r,n,3+d),reverse=d===2;
  const canonical=row=>rows(n,j=>shift(row,j).join('')).sort()[0];
  const sample=shift(reverse?teeth.slice().reverse():teeth,r.int(1,n-1));
  const profiles=distinct(4+d,i=>{
    if(!i)return sample;
    if(!d)return mutate(r,teeth,r.int(1,3));
    const p=sample.slice();p[r.pick(range(n).filter(j=>sample[j]))]=0;
    p[r.pick(range(n).filter(j=>!sample[j]))]=1;
    return p;
  },canonical);
  if(!profiles)return;
  const keys=labels(r,profiles.length).map((label,i)=>({label,rim:profiles[i]}));
  return craft(c,keys,keys.slice(0,1),paired(r,teeth),'Turn',[
    'The round shank has no fixed top.',
    'Combine both impressions and keep the gaps between raised studs. You may turn the pattern. A rear imprint reads in the opposite direction.'
  ],'one',{reverse});
}

function ringline(c){
  const {r,d}=c,n=4+d,names=labels(r,n),keys=cards(names);
  const links=names.slice(0,-1).map((a,i)=>{
    const back=i>0&&d>0&&r.chance(d===2?.75:.4);
    return back?{pair:[names[i+1],a],back}:{pair:[a,names[i+1]],back};
  });
  const strips=r.shuffle(links);
  return craft(c,keys,keys,[{links:strips.slice(0,2)},{links:strips.slice(2)}],'Thread ring',[
    'Some marks were pressed from opposite faces.',
    'Each pair is a stretch of the same open ring. Read an underside rubbing in reverse, then join the stretches at the shared emblem.'
  ],'series');
}

function boltbank(c){
  const {r,d}=c,n=4+d,open=rows(n,()=>0);
  const pos=r.shuffle(range(n));
  const keys=labels(r,n).map((label,i)=>{
    const pins=[pos[i],...r.sample(pos.slice(i+1),Math.min(n-1-i,r.int(1,1+d)))];
    return {label,flips:rows(n,j=>Number(pins.includes(j)))};
  });
  // An invertible triangular linkage. Mixing adjacent rows disguises
  // the hierarchy while retaining a single possible key set.
  for(let i=0;i<3*d;i++){
    const [a,b]=r.sample(keys,2);
    a.flips=cross(a.flips,b.flips);
  }
  const chosen=r.sample(keys,2+r.int(0,d));
  const now=chosen.reduce((a,b)=>cross(a,b.flips),open);
  return craft(c,keys,chosen,paired(r,now),'Release',[
    'Watch what happens to a bolt caught by two keys.',
    'A turn reverses each linked bolt. A second turn on the same bolt puts it back. The holes in the two tracings are one row.'
  ],'set');
}

function keytrail(c){
  const {r,d}=c,n=3+d,names=labels(r,n+2),keys=cards(names);
  const start=r.pick(['Table','Desk','Counter','Bench']),finish=r.pick(['Tin','Box','Case','Chest']);
  const doors=r.sample(['Cedar','Maple','Lime','Pine','Oak wood','Yew','Birch','Pear wood','Elm'],n+1);
  const route=[start,...doors.slice(0,n-1),finish];
  const rowsA=keys.map(({label},i)=>({key:label,inside:i<n?route[i]:doors[i-1]}));
  const rowsB=keys.map(({label},i)=>{
    const locks=i<n?[route[i+1]]:[finish];
    if(i===0||i===1&&d>0)locks.push(doors[n-1+i]);
    if(i>=n)locks[0]=i===n?doors[n]:doors[n-1];
    if(i>=1&&i<n&&d===2)locks.push(route[r.int(1,i)]);
    return {key:label,locks:r.shuffle(locks)};
  });
  return craft(c,keys,keys.slice(0,n),[{stored:r.shuffle(rowsA),start},{locks:r.shuffle(rowsB),finish}],'Open case',[
    'One record names containers, the other names locks.',
    'Start with the key outside the cupboards. Each key opens a container holding the next. The final key opens the named case.'
  ],'series');
}

function keywheel(c){
  const {r,d}=c,n=5+d,keys=cards(labels(r,n));
  const outer=r.sample(['North','City','West','Garden','Clock','Bridge','Gate','Front'],n);
  const inner=keys.map(k=>k.label),back=d===2;
  const start=r.int(0,n-1),stop=(start+r.int(1,n-1))%n,origin=r.int(0,n-1);
  const step=back?-1:1;
  const actual=(origin+step*(stop-start)+n)%n;
  return craft(c,keys,[keys[actual]],[{outer,peg:outer[start],target:outer[stop]},
    {inner,anchor:inner[origin]}],'Lift key',[
    'Find the little brass witness marks on both rims.',
    'The witness marks line up. Count round the outside rim from its mark to the requested door. Travel the same distance on the inner rim, accounting for a rear view.'
  ],'one',{back});
}

export const keyshop={pins,aperture,floret,ringline,boltbank,keytrail,keywheel};
