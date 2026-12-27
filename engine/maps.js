import {range} from './random.js';
import {createPuzzle} from './props.js';

const heading=['north','east','south','west'];
const vector=[[0,-1],[1,0],[0,1],[-1,0]];
const letters='ABCDEFGHJKLMNPQRSTUVWXYZ';
function plan(n) {
  const cells=range(n*n).map(i=>({label:letters[i%n]+(1+Math.floor(i/n)),x:i%n,y:Math.floor(i/n)}));
  return cells;
}
function turnCell(p,n,turns) {
  let x=p.x,y=p.y;
  while(turns-->0) [x,y]=[n-1-y,x];
  return {x,y};
}
function missing(c) {
  const {r,d,event}=c,n=3+d,items=plan(n),space=r.shuffle(items);
  const target=space.shift(), walls=space.slice(0,Math.floor(n*n*.36));
  // A second alteration goes the opposite way. Both surveys are needed.
  const changes=space.slice(walls.length,walls.length+1+d);
  const old=r.shuffle([...walls,...changes]),current=r.shuffle([...walls,target]);
  const turns=d? r.int(1,d===2?3:1):0;
  return createPuzzle(c,{
    title:'The unmarked recess',prompt:'Two plans of '+event.at+' show solid walls in ink. Only one former open square has been boarded over. Find it on the north-up survey grid. Ignore walls that were removed.',
    action:'Slide panel',items,correct:[target],size:n,
    facts:[{t:'drawing',name:'Original plan',n,turns,blocks:old.map(p=>turnCell(p,n,turns))},
      {t:'drawing',name:'Today’s survey',n,turns:0,blocks:current.map(p=>turnCell(p,n,0))}],
    hints:['You want open floor on the old plan and a solid square on today’s plan.',
      turns?'Use the compass roses. Turn the old plan until north points up.':'Compare the rows from the top, looking only at dark squares on the new plan.',
      'Check row '+(target.y+1)+' of today’s survey. The missing space lies in that row.']
  });
}
function trail(c) {
  const {r,d,event}=c,n=3+d,items=plan(n);
  const starts=r.shuffle(items);
  const route=[starts[0]], dirs=[];
  let facing=r.int(0,3), first=facing;
  for(let i=0;i<3+d*2;i++) {
    const p=route.at(-1);
    const possible=range(4).map(h=>({h,cell:items.find(q=>q.x===p.x+vector[h][0]&&q.y===p.y+vector[h][1])}))
      .filter(x=>x.cell);
    const fresh=possible.filter(x=>!route.includes(x.cell));
    const {h,cell}=r.pick(fresh.length?fresh:possible);
    dirs.push({relative:d!==0,dir:d===0?h:(h-facing+4)%4});
    route.push(cell);facing=h;
  }
  const landmarks=r.sample(['Clock','Sofa','Desk','Lamp','Globe','Ferns','Chair','Vase','Bust'],3+d);
  const placed=r.sample(items.filter(x=>x!==route.at(-1)&&x!==route[0]),landmarks.length-1);
  const spots=[{...route[0],name:landmarks[0]},...placed.map((x,i)=>({...x,name:landmarks[i+1]}))];
  return createPuzzle(c,{
    title:'Under the floorboards',prompt:'A note describes a loose board at '+event.at+'. Start at the '+landmarks[0]+' facing '+heading[first]+'. '+(d===0?'Follow each compass direction by one square.':'Each instruction turns you in place, then moves you one square forward. Keep facing the new way.'),
    action:'Lift board',items,correct:[route.at(-1)],size:n,landmark:landmarks[0],facing:first,
    facts:[{t:'landmarks',n,spots:r.shuffle(spots)},{t:'steps',dirs}],
    hints:['North is up on the answer grid. The dotted line on your grid is a scratchpad. You can change the last square before lifting the board.',
      'Your first step ends at '+route[1].label+'.'+(d?' Keep your new direction as you turn again.':' Each direction uses the same north.'),
      'The next-to-last position is '+route.at(-2).label+'. The final step goes '+heading[facing]+'.']
  });
}
function sight(c) {
  const {r,d}=c,n=3+d,items=plan(n),target=r.pick(items);
  const sides=r.sample(['north','south'],1).concat(r.pick(['east','west']));
  const marks=r.sample(['Clock','Fern','Bench','Sofa','Gate','Bust','Desk','Bird','Lamp','Bell','Vase','Sign','Tree','Arch','Door','Rail'],2*n);
  const facts=[],lines=[];
  sides.forEach((side,i)=>{
    // Viewed standing outside, facing inward. West looks east (right = south).
    const line=marks.slice(i*n,(i+1)*n);
    const coord=i===0?target.x:target.y;
    const rev=side==='north'||side==='east';
    const index=rev?n-1-coord:coord;
    const delta=d===2 || (d===1 && i===1) ? (index===n-1?-1:index===0?1:r.pick([-1,1])):0;
    const landmark=line[index+delta];
    lines.push(landmark);
    facts.push({t:'view',side,line,landmark,offset:-delta});
  });
  return createPuzzle(c,{
    title:'Sight lines',prompt:'Two photographs mark a removable tile. Each was taken from outside, looking in. Trace a straight line into the room from each marked point. Select their crossing on the north-up grid.',
    action:'Lift tile',items,correct:[target],size:n,facts,
    hints:['The top of the grid is north. Imagine standing at the named outside wall and facing the centre.',
      'From the north, left is east. From the east, left is south. Read any offset from the photographer’s point of view.',
      'The first photograph fixes the column at '+letters[target.x]+'. Use the side view to find the row.']
  });
}
export const maps={missing,trail,sight,porter};

// A sketch of the actual floor being played. The end of a recorded walk is
// known. Working backwards through the real door graph gives a filing tab.
function porter(c) {
  const {r,d,event,rooms}=c;
  const paths=[[event.room]];
  const limit=2+d, walks=[];
  for(const path of paths) {
    if(path.length>limit) continue;
    for(const door of rooms[path.at(-1)].doors) {
      if(path.includes(door)) continue;
      const extended=path.concat(door);
      paths.push(extended);
      walks.push(extended);
    }
  }
  const wanted=Math.min(1+d,Math.max(...walks.map(x=>x.length-1)));
  const path=r.pick(walks.filter(x=>x.length-1>=wanted)).reverse();
  const route=path.slice(1).map((i,j)=>{
    const a=rooms[path[j]],b=rooms[i];
    return vector.findIndex(([x,y])=>a.x+x===b.x&&a.y+y===b.y);
  });
  const items=rooms.map(a=>({label:a.name,x:a.x,y:a.y,doors:a.doors.map(j=>rooms[j].name)}));
  return createPuzzle(c,{
    title:'The porter’s pigeonholes',
    prompt:'A runner filed the report under the room where the walk began. The walking slip lists each doorway in travel order. Work back from the recorded finish and pull the right tab. Staff could use all the doors.',
    action:'Pull tab',items,correct:[items[path[0]]],
    facts:[{t:'footsteps',route},{t:'destination',room:event.at}],
    hints:['Every outlined box is a room on this floor. The gaps show connecting doors. North is up.',
      'Read the last direction first and go the opposite way. Then undo the other steps, one at a time.',
      'Undo the final step by going '+heading[(route.at(-1)+2)%4]+' from '+event.at+'.']
  });
}
