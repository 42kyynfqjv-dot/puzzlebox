import {craft,labels,rows,distinct} from './craft.js';
import {range} from '../random.js';

const grid=w=>rows(w*w,cell=>({label:'ABCDE'[cell%w]+(1+Math.floor(cell/w)),cell}));
const near=(i,w)=>[i-w,i%w<w-1?i+1:-1,i+w,i%w?i-1:-1].filter(j=>j>=0&&j<w*w);

function skyline(c){
  const {r,d}=c,w=d===2?4:3,k=3+d,base=rows(w*w,()=>r.int(0,k));
  const front=rows(w,x=>Math.max(...rows(w,y=>base[x+w*y])));
  const side=rows(w,y=>Math.max(...base.slice(y*w,y*w+w)));
  if(new Set([...front,...side]).size<2)return;
  const plans=distinct(4+d,i=>{
    if(!i)return base;
    const p=base.slice(),x=r.int(0,w-1),y=r.int(0,w-1);
    if(i%2){
      const goal=front[x]===k?k-1:front[x]+1;
      for(let j=x;j<p.length;j+=w)p[j]=Math.min(p[j],goal);
      p[y*w+x]=goal;
    }else{
      const goal=side[y]===k?k-1:side[y]+1;
      for(let j=0;j<w;j++)p[j+w*y]=Math.min(p[j+w*y],goal);
      p[y*w+x]=goal;
    }
    return p;
  });
  if(!plans)return;
  const items=labels(r,plans.length).map((label,i)=>({label,heights:plans[i]}));
  return craft(c,items,[items[0]],[{front},{side}],'Set model',[
    'Tall roofs can hide shorter roofs.',
    'From the south only the highest block in each column reaches the skyline. The east view runs from south to north.'
  ],'one',{w,k});
}

function mirrors(c){
  const {r,d}=c,w=3+d;
  // Entry from the west. Build the reflected path first, never printing
  // its route. Extra unobtrusive mirrors only sit on unused squares.
  const entry=r.int(0,w-1);
  for(let attempt=0;attempt<12;attempt++){
    let x=0,y=entry,dx=1,dy=0;
    const seen=new Set(),plates=[];
    while(x>=0&&x<w&&y>=0&&y<w){
      const i=y*w+x;if(seen.has(i))break;
      seen.add(i);
      if(r.chance(.6)){
        const slope=r.pick([1,-1]);
        [dx,dy]=[slope*dy,slope*dx];plates.push({cell:i,slope});
      }
      x+=dx;y+=dy;
    }
    if(plates.length<2+d||x>=0&&x<w&&y>=0&&y<w)continue;
    const at=y<0?0:x===w?1:y===w?2:3,pos=at%2?y:x;
    const items=['N','E','S','W'].flatMap(side=>rows(w,i=>({label:side+(i+1)})));
    const extras=r.sample(range(w*w).filter(i=>!seen.has(i)),d+1);
    const diagram=r.shuffle([...plates,...extras.map(cell=>({cell,slope:r.pick([-1,1])}))]);
    return craft(c,items,[items[at*w+pos]],[{diagram},{entry}],'Open shutter',[
      'The silver slivers stand on their edges.',
      'A beam entering from the left turns down on a descending diagonal and up on a rising one. Continue straight between mirrors.'
    ],'one',{w});
  }
}

function compassrose(c){
  const {r,d}=c,w=3+d,n=w*w,items=grid(w);
  const angle=d===0?2:r.pick([1,3]),size=d===0?2:3;
  const x=r.int(0,w-size),y=r.int(0,w-size),start=y*w+x;
  const ink=labels(r,w===3?5:9),field=rows(n,()=>r.pick(ink));
  const pos=r.int(0,size*size-1),target=start+pos%size+w*Math.floor(pos/size);
  let part=rows(size*size,i=>i===pos?null:field[start+i%size+w*Math.floor(i/size)]);
  for(let j=0;j<angle;j++)part=rows(size*size,i=>part[(size-1-i%size)*size+Math.floor(i/size)]);
  return craft(c,items,[items[target]],[{field},{part,size,angle}],'Pin tracing',[
    'One arrow was rubbed faint, but it still points north.',
    'Orient the small tracing to match north on the full map. The symbols around the pinhole fix the position of the missing square.'
  ],'one',{w});
}

// A short route with branches. Build an induced path and then add spare
// paving stones. Equal shortest routes are rejected by the evidence reader.
// Grow a connected yard. A shortest path has to be unique, but on the
// two harder settings a real alternative must rejoin the route. The player
// can wheel the barrow all the way along a longer path and try it.
function courtyard(r,w,d){
  const size=d===1?r.int(10,13):r.int(14,16),all=range(w*w);
  const yard=[r.pick(all)];
  while(yard.length<size){
    const edge=all.filter(i=>!yard.includes(i)&&near(i,w).some(k=>yard.includes(k)));
    yard.push(r.pick(edge));
  }
  const sides=all.map(i=>near(i,w).filter(j=>yard.includes(j)));
  for(const a of r.shuffle(yard)){
    const paths=new Map([[a,[a]]]),tied=new Set();
    for(const [i,path] of paths)for(const j of sides[i]){
      if(!paths.has(j)){
        paths.set(j,[...path,j]);if(tied.has(i))tied.add(j);
      }else if(paths.get(j).length===path.length+1)tied.add(j);
    }
    for(const z of r.shuffle(yard)){
      const path=paths.get(z);
      if(tied.has(z)||path.length<4+d)continue;
      const heading=path.slice(1).map((v,i)=>v-path[i]);
      if(heading.filter((v,i)=>i&&v!==heading[i-1]).length<d)continue;
      // Count different points where a side road joins a later square.
      let forks=0;
      for(const [i,v] of path.entries()){
        const off=new Set(sides[v].filter(k=>!path.includes(k)));
        let rejoins=false;
        for(const cell of off)for(const j of sides[cell]){
          if(path.indexOf(j)>i)rejoins=true;
          if(!path.includes(j))off.add(j);
        }
        if(rejoins)forks++;
      }
      if(forks>=d)return [path,r.shuffle(yard)];
    }
  }
}

function alley(c){
  const {r,d}=c,w=3+d,all=grid(w);
  let route,open;
  if(d){
    const result=courtyard(r,w,d);
    if(!result)return;
    [route,open]=result;
  }else{
    route=[r.int(0,w*w-1)];
    while(route.length<4){
      const choices=near(route.at(-1),w).filter(j=>!route.includes(j)&&near(j,w).filter(k=>route.includes(k)).length===1);
      if(!choices.length)return;
      route.push(r.pick(choices));
    }
    const extra=r.shuffle(range(w*w)).find(j=>!route.includes(j)&&near(j,w).filter(k=>route.includes(k)).length===1);
    if(extra===undefined)return;
    open=r.shuffle([...route,extra]);
  }
  return craft(c,open.map(i=>all[i]),route.map(i=>all[i]),[{entrance:route[0]},{exit:route.at(-1)}],'Send barrow',[
    'A barrow wheel catches on a diagonal gap.',
    'Use the shortest connected strip of paving, including both gates. A wheel has to cross a shared edge.'
  ],'series',{w});
}

function drains(c){
  const {r,d}=c,w=3+d,n=w*w,first=r.int(0,n-1);
  const served=[first];
  const feeds=[],size=3+2*d;
  for(let j=1;j<size;j++){
    const [a,b]=r.pick(served.flatMap(i=>near(i,w).filter(k=>!served.includes(k)).map(k=>[i,k])));
    served.push(b);feeds.push([a,b]);
  }
  const rest=range(n).filter(i=>!served.includes(i));
  for(const a of rest)for(const b of near(a,w))if(a<b&&rest.includes(b)&&r.chance(.68))feeds.push([a,b]);
  const all=grid(w),items=r.shuffle([...r.sample(served.slice(1),2+d),...r.sample(rest,2+d)]).map(i=>all[i]);
  return craft(c,items,items.filter(x=>served.includes(x.cell)),[{feeds:r.shuffle(feeds.map(x=>r.shuffle(x)))},{first}],'Open drains',[
    'Only some of the marked grates are on the same line.',
    'Water can follow any connected pipe in either direction. Mark every grate connected to the feed, including on side branches.'
  ],'set',{w});
}

function awning(c){
  const {r,d}=c,w=3+d,tiles=grid(w),sizes=range(w*w);
  const dx=r.pick([-1,1]),dy=d?r.pick([-1,1]):0;
  const posts=d?r.sample(sizes,2+d):r.sample(range(w),2).map(y=>w*y+(dx>0?r.int(0,1):r.int(1,2)));
  const shade=new Set();
  for(const post of posts)for(let k=1;k<=d+1;k++){
    const x=post%w+k*dx,y=Math.floor(post/w)+k*dy;
    if(x>=0&&x<w&&y>=0&&y<w&&!posts.includes(y*w+x))shade.add(y*w+x);
  }
  if(shade.size<2)return;
  const choices=r.shuffle([...r.sample(shade,2+d),...r.sample(sizes.filter(i=>!posts.includes(i)&&!shade.has(i)),3+d)]).map(i=>tiles[i]);
  return craft(c,choices,choices.filter(x=>shade.has(x.cell)),[{posts},{dx,dy,reach:d+1}],'Mark shade',[
    'Every post casts the same shadow.',
    'The test shadow points away from the sun. Copy its direction and length at the foot of every post. Mark only shaded seats.'
  ],'set',{w});
}

function banquette(c){
  const {r,d}=c,w=3+d,tiles=grid(w);
  const spine=r.pick([2,3]),width=d===2?3:2;
  const units=range(spine).map(i=>i*w);
  for(let j=1;j<width;j++)units.push((spine-1)*w+j);
  if(d&&r.chance(.5))units.push(1);
  const place=w*r.int(0,w-spine)+r.int(0,w-width),anchor=r.pick(units);
  const empty=range(w*w).filter(i=>!units.includes(i-place));
  const free=r.sample(empty,Math.floor(empty.length*.48));
  const walls=empty.filter(i=>!free.includes(i));
  return craft(c,tiles,[tiles[place+anchor]],[{walls},{units,anchor}],'Fix bench',[
    'The back of the bench faces north.',
    'Slide the bench around the plan, keeping it upright. No part goes through a wall. Where does the marked foot rest?'
  ],'one',{w});
}

function crossing(c){
  const {r,d}=c,w=3+d,tiles=grid(w),ticks=4+d,meet=r.int(1,ticks-2);
  const walk=(start,n)=>{
    const path=[start];
    for(let j=1;j<n;j++)path.push(r.pick(near(path.at(-1),w)));
    return path;
  };
  const blue=walk(r.int(0,w*w-1),ticks);
  if(d&&blue[meet-1]===blue[meet+1])return;
  const red=Array(ticks);red[meet]=blue[meet];
  for(const step of [-1,1])for(let i=meet+step;i>=0&&i<ticks;i+=step){
    const safe=near(red[i-step],w).filter(x=>x!==blue[i]);
    red[i]=d&&i===meet+1?blue[meet-1]:r.pick(safe);
  }
  const ticket=path=>({start:path[0],steps:path.slice(1).map((i,j)=>'NESW'[[-w,1,w,-1].indexOf(i-path[j])])});
  return craft(c,tiles,[tiles[blue[meet]]],[ticket(blue),ticket(red)],'Set meeting point',[
    'Both porters set out at the same bell.',
    'Walk one arrow from each card for every beat. The two porters must occupy the same square at the same instant.'
  ],'one',{w});
}
export const maps={skyline,mirrors,compassrose,alley,drains,awning,banquette,crossing};
