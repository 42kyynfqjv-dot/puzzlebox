import {createPuzzle,emblems} from '../props.js';
import {range} from '../random.js';

function panorama(c){
  const {r,d}=c,n=4+d;
  // Ink, silver and ochre contours meet across each vertical tear. A repeated
  // horizon in a harder print calls for ruling out a premature end strip.
  const levels=r.sample(range(64),n-1).map(i=>[i%4,(i>>2)%4,(i>>4)%4]);
  const sides=[null,...levels,null];
  if(d)sides[n-1]=sides[1];
  if(d===2)sides[n-2]=sides[2];
  const labels=r.sample('BCDFGHJKLMPQRST',n);
  const items=range(n).map(i=>({label:labels[i]}));
  const pieces=r.shuffle(items.map(({label},i)=>({label,left:sides[i],right:sides[i+1],ridge:r.int(0,2)})));
  return createPuzzle(c,{
    title:'Panoramic print',action:'Mount print',selection:'series',items,correct:items,
    facts:[{t:'horizon',pieces:pieces.slice(0,2)},{t:'horizon',pieces:pieces.slice(2)}],
    hints:['The outer borders are intact. The print has a definite top.',
      'All three contours continue without a step across a join.',
      'Set the two flat outside borders aside before matching the inner strips.']
  });
}

function fold(c){
  const {d,r}=c;
  let width=4,height=4;
  let squares=range(16).map(i=>({x:i%4,y:i>>2}));
  const moves=[];
  for(let i=0;i<(d?2:1);i++){
    const vertical=r.chance(.5),low=r.chance(.5);
    const length=vertical?height:width;
    const key=vertical?'y':'x';
    moves.push(vertical?(low?'top':'bottom'):(low?'left':'right'));
    for(const p of squares){
      let k=p[key];
      if(low)k=k<length/2?length/2-1-k:k-length/2;
      else k=k<length/2?k:length-1-k;
      p[key]=k;
    }
    if(vertical)height/=2;else width/=2;
  }
  const holes=r.sample(range(width*height),d===2?2:1);
  const items=range(16).map(i=>({label:'ABCD'[i%4]+(1+(i>>2))}));
  return createPuzzle(c,{
    title:'Pierced paper',action:'Unfold',selection:'set',items,
    correct:items.filter((_,i)=>holes.includes(squares[i].x+squares[i].y*width)),
    facts:[{t:'pleats',moves},{t:'punch',width,height,holes}],
    hints:['The punch went through every layer at once.',
      'Undo the last fold first. Each hole makes a reflection on the other half.',
      'Reflect about the crease, keeping equal distances from it. The perforations come in pairs.']
  });
}

function sweep(c){
  const {d,r}=c,n=[6,8,11][d],w=d===2?4:3;
  const tiles=range(w*w);
  const near=(a,b)=>Math.abs(a%w-b%w)+Math.abs(Math.floor(a/w)-Math.floor(b/w))===1;
  const route=[r.pick(tiles)];
  while(route.length<n){
    const next=tiles.filter(j=>!route.includes(j)&&near(route.at(-1),j));
    if(!next.length)return null;
    route.push(r.pick(next));
  }
  // Require at least one real choice, but avoid a dead-centre solitary patch.
  const branches=route.slice(0,-1).filter((a,i)=>route.slice(i+1,-1).filter(x=>near(x,a)).length>1);
  if(!branches.length)return null;
  const items=route.map(pos=>({label:'ABCD'[pos%w]+(1+Math.floor(pos/w)),x:pos%w,y:Math.floor(pos/w)}));
  return createPuzzle(c,{
    title:'Varnished floor',action:'Finish route',selection:'series',items,correct:items,width:w,
    facts:[{t:'stepsIn',tile:items[0].label},{t:'stepsOut',tile:items.at(-1).label}],
    hints:['The fresh varnish dried without a single overlapping footprint.',
      'Take each bare board once. A step crosses a shared edge, never a corner.',
      'A board with just two neighbours needs both of them unless it is an endpoint.']
  });
}

function docket(c){
  const {r,d,rooms,event}=c,head=['N','E','S','W'],turn=['straight','right','back','left'];
  const startAt=r.int(0,3);
  const ways=[[event.room]];
  for(const row of ways){
    if(row.length===3+d)continue;
    for(const next of rooms[row.at(-1)].doors)if(!row.includes(next))ways.push([...row,next]);
  }
  const path=r.pick(ways.filter(p=>p.length>=Math.min(2+d,Math.max(...ways.map(t=>t.length))))).slice().reverse();
  let facing=startAt;
  const steps=path.slice(1).map((id,i)=>{
    const a=rooms[path[i]],b=rooms[id];
    if(a.z!==b.z)return a.z<b.z?'up':'down';
    const dir=a.y>b.y?0:a.x<b.x?1:a.y<b.y?2:3;
    const act=d?turn[(dir+4-facing)%4]:head[dir];
    facing=dir;return act;
  });
  const items=rooms.map(a=>({label:a.name,x:a.x,y:a.y,z:a.z,doors:a.doors.map(i=>rooms[i].name)}));
  return createPuzzle(c,{
    title:'Runner’s docket',action:'Stamp origin',items,correct:[items[path[0]]],
    facts:[{t:'walk',steps,first:d===1?head[startAt]:null,last:d===2?head[facing]:null},
      {t:'arrival',at:event.at}],
    hints:['The route ends at the stamped desk. The unprinted field is the starting point.',
      'A line of the log crosses one door. Stairs preserve the way the runner is facing.',
      d===2?'Start at the end. Step backwards, then undo the turn on that line.':
        'Mark each direction of travel, then trace backwards from the arrival desk.']
  });
}
export const paperMap={panorama,fold,sweep,docket};
