import {mark} from './bench.js';
import {repeat,group,svg,card,line,box,dot,path,print,plot,controls,grid,overlayGrid,flipped,desk,
        pair,spot,post,wind,cardinals,description,row} from './mount.js';
const compass=['North','East','South','West'];
const directions=letters=>letters.map(x=>cardinals['NESW'.indexOf(x)]);
const spotNames=(xs,w)=>xs.map(i=>spot(i,w)).join(', ');
function buildings(values){
  const high=Math.max(...values,1),h=12*high+8;
  const colors=['#eddfbd','#d3bc8b','#cca16f','#b8673a','#39665f','#374945'];
  return svg(values.length*30+8,h+3,
    path(`M2 ${h}h${30*values.length+4}`)+group(values,(height,i)=>!height?'':
      box(5+i*30,h-12*height,28,12*height,colors[height])+
      repeat(height,j=>box(8+30*i,h-12*j-10,8,7,'#ffe396')+box(21+30*i,h-12*j-10,8,7,'#ffe396'))
    ),'Floors from the left. '+values.join(', '),'roof-line');
}
function footprint(levels,w){
  const grades=['#eddfbd','#d3bc8b','#cca16f','#b8673a','#39665f','#374945'];
  const count=levels.flatMap((v,i)=>[spot(i,w)+' '+v]).join(', ');
  return svg(4+w*26,4+w*26,group(levels,(height,i)=>plot(2+i%w*26,2+Math.floor(i/w)*26,
    box(0,0,26,26,grades[height],'#c1ad8b',0)+
    (height?repeat(height,j=>path('M6 '+(22-j*4.5)+'h14',height>=3?'#fff8e3':'#36211c',2.7)):print(13,18,'·',15)))),
    'North up. Floor count. '+count,'roof-plan');
}
function light(items,w,lamp){
  const mirrors=new Map(items.map(p=>[p.cell,p.slope]));
  const edge=32*w+48;
  const panes=repeat(w*w,i=>plot(24+32*(i%w),24+32*Math.floor(i/w),
    box(0,0,32,32,'#fff3da','#ba9c67',0)+
    (mirrors.has(i)?path(mirrors.get(i)===1?'M4 4L28 28':'M4 28L28 4','#2e6868',4):'')));
  const frame=repeat(w,i=>{
    const x=40+32*i;
    return print(x,17,'N'+(i+1),12)+print(x,edge-7,'S'+(i+1),12)+
      (lamp===i?box(1,x-10,22,21,'#f6c158'):'')+print(12,x+4,'W'+(i+1),11)+print(edge-12,x+4,'E'+(i+1),11);
  });
  const text=items.map(({cell,slope})=>'From the left, column '+(1+cell%w)+' row '+(1+Math.floor(cell/w))+' '+(slope===1?'descending':'rising'));
  return svg(edge,edge,panes+frame+(lamp===undefined?'':path(`M24 ${40+lamp*32}h12l-6-5m6 5-6 5`,'#93421d')),
    'North and south numbered from the left. West and east from the top. '+text.join('. ')+'.');
}
function symbols(xs,w){
  return `<div class="linen-chart" style="--span:${w}">${group(xs,x=>x?mark(x,false):'<i role="img" aria-label="Pinhole">?</i>')}</div>`+
    description('Rows. '+Array.from({length:w},(_,j)=>xs.slice(j*w,(j+1)*w).map(s=>s||'hole').join(', ')).join(' / '));
}
const flip=(xs,w)=>xs.map((v,j)=>xs[(w-1-j%w)*w+Math.floor(j/w)]);
const road=(w,open,a,z)=>{
  const cells=open.map(o=>o.cell);
  return grid(w,w,i=>!cells.includes(i)?box(2,2,28,28,'#4c5548'):i===a?print(16,20,'IN',12):
    i===z?print(16,20,'OUT',11):'','Paving at '+spotNames(cells,w));
};
function water(feeds,w,first,options=[]){
  const centers=i=>[39+32*(i%w),39+32*Math.floor(i/w)];
  const lines=group(feeds,([a,b])=>path('M'+centers(a).join(' ')+'L'+centers(b).join(' '),'#3b675f',6));
  const vents=group(options,({cell})=>plot(...centers(cell),box(-9,-9,18,18,'#ffe398')+
    path('M-5-5V5M0-5V5M5-5V5','#844c35',1.6)));
  const lead=first===undefined?'':dot(...centers(first),9,'#923923');
  return grid(w,w,()=>'',feeds.map(p=>p.map(i=>spot(i,w)).join(' to ')).join('. ')+
    (options.length?'. Grates at '+spotNames(options.map(o=>o.cell),w)+'.':''),lines+vents+lead);
}
function benches(w,mark,units,walls,dx=0,dy=0){
  const points=units.map(i=>[i%w+dx,Math.floor(i/w)+dy]);
  const conf=points.map(([x,y])=>x<0||x>=w||y<0||y>=w?-1:x+w*y);
  const blocks=i=>{
    const m=walls.includes(i),j=conf.indexOf(i);
    return (m?box(1,1,30,30,'#485453'):'')+
      (j>=0?box(3,3,26,26,m?'#a3462f':'#edc181'):'')+
      (j>=0&&units[j]===mark?dot(16,16,5,'#8d341b','#fff7e1'):'');
  };
  return grid(w,w,blocks,(walls.length?'Walls at '+spotNames(walls,w)+'. ':'')+
    (units.length?'Bench occupies '+conf.map(i=>i<0?'outside':spot(i,w)).join(', ')+'. Mark at '+spot(conf[units.indexOf(mark)],w)+'.':''));
}
function awning(posts,w,options=[]){
  const seats=options.map(o=>o.cell);
  return grid(w,w,i=>posts.includes(i)?dot(16,16,10,'#944339','#693322')+dot(13,13,5,'#db9564'):
    seats.includes(i)?box(6,9,20,15,'#ead28e')+path('M5 23H27M7 22V27M25 22V27'):'',
    'Posts at '+spotNames(posts,w)+(seats.length?'. Seats at '+spotNames(seats,w)+'.':''));
}
const route=(q,w)=>card((q.panel?'Red':'Blue')+' · '+spot(q.start,w),
  `<span class="walking-strip ${q.panel?'oxide':''}" aria-hidden="true">${directions(q.steps).join(' ')}</span>`+
    description(q.steps.map(x=>compass['NESW'.indexOf(x)]).join(', ')));
export function mapSlip(q,b={}){
  const w=b.w;
  switch(q.art){
    case 'skyline':return q.front?card('From south · W to E',buildings(q.front)):card('From east · S to N',buildings(flipped(q.side,true)));
    case 'mirrors':return q.diagram?card('Light table',light(q.diagram,w)):card('Lamp',line('In through','W'+(q.entry+1)));
    case 'compassrose':return q.field?card('Chart · N ↑',symbols(q.field,w)):card('Tracing · N '+cardinals[q.angle],symbols(q.part,q.size));
    case 'alley':return q.panel?card('Exit',spot(q.exit,w)):card('Yard gate',spot(q.entrance,w));
    case 'drains':return q.feeds?card('Pipe plan',water(q.feeds,w)):card('Feed',spot(q.first,w));
    case 'awning':return q.posts?card('Post layout',awning(q.posts,w)):
      card('Test shadow',row(`<b class="walking-strip">${post([q.dx,q.dy]).repeat(q.reach)}</b>`)+
        description(q.reach+' spaces '+wind([q.dx,q.dy])));
    case 'banquette':return q.walls?card('Wall plan',benches(w,null,[],q.walls)):card('Template',benches(w,q.anchor,q.units,[]));
    case 'crossing':return route(q,w);
  }
}
export function mapBench(b,s,[a,z]){
  const w=b.w,o=b.options,selection=o[s.choice[0]],both=()=>mapSlip(a,b)+mapSlip(z,b);
  const board=(title,note,content,plan=null)=>({...desk(title,note,content,null,'survey-keys'),columns:w,
    area:w*w,surface:plan?overlayGrid(plan,w):null});
  switch(b.mode){
    case 'skyline':return desk('Street model','One line per storey · north up',pair(mapSlip(a,b),mapSlip(z,b)),
      p=>footprint(p.heights,w),'roof-prints');
    case 'mirrors':return {...desk('Shutter plate','Lamp at W'+(z.entry+1)+' · exit shutter',
      card('Silvered strips',light(a.diagram,w,z.entry))),columns:w,rank:x=>'NESW'.indexOf(x.label[0])*w+Number(x.label[1])};
    case 'compassrose':{
      let part=z.part;
      for(let j=0;j<s.rotation;j++)part=flip(part,z.size);
      return board('Pin position','Pinhole in the tracing',mapSlip(a,b)+mapSlip({...z,part,angle:(z.angle+s.rotation)%4},b)+controls(['rotate','Turn tracing ↻']));
    }
    case 'alley':return {...board('Barrow run','Shortest paved route · include both gates · no diagonals',
      pair(mapSlip(a,b),mapSlip(z,b)),road(w,o,a.entrance,z.exit)),noSlots:true};
    case 'drains':return board('Connected grates','Feed at '+spot(z.first,w),line('Water flows both ways',''),water(a.feeds,w,z.first,o));
    case 'awning':return board('Courtyard','Shaded seats · full length of each shadow',
      mapSlip(z,b)+line('Round posts','Square seats'),awning(a.posts,w,o));
    case 'banquette':{
      const p=selection?.cell??z.anchor;
      return board('Bench · red foot','Fixed orientation · grey walls',
        mapSlip(z,b),benches(w,z.anchor,selection?z.units:[],a.walls,p%w-z.anchor%w,Math.floor(p/w)-Math.floor(z.anchor/w)));
    }
    case 'crossing':return board('Meeting place','Both set out at the bell · one square per beat',both());
  }
}
