import {panels,choices,ids,check} from './judge.js';
const select=(o,covered)=>[ids(o).filter(i=>covered.has(o[i].cell))];
export function readMaps(b){
  const [a,z]=panels(b),o=b.options,w=b.w;
  switch(b.mode){
    case 'skyline':
      return choices(o,x=>a.front.every((v,j)=>Math.max(...x.heights.filter((_,i)=>i%w===j))===v)
        &&z.side.every((v,j)=>Math.max(...x.heights.filter((_,i)=>Math.floor(i/w)===j))===v));
    case 'mirrors':{
      let cursor=w*z.entry,heading=1;
      const seen=new Set();
      for(let k=0;k<4*w*w;k++){
        check(!seen.has(cursor*4+heading));seen.add(cursor*4+heading);
        const glass=a.diagram.find(x=>x.cell===cursor);
        if(glass)heading^=glass.slope===1?3:1;
        const c=cursor%w,r=Math.floor(cursor/w);
        if([r===0,c===w-1,r===w-1,c===0][heading]){
          const port='NESW'[heading]+(1+(heading%2?r:c));
          return choices(o,x=>x.label===port);
        }
        cursor+=[-w,1,w,-1][heading];
      }
      return [];
    }
    case 'compassrose':{
      let block=z.part;
      for(let i=0;i<z.angle;i++){
        block=ids(block).map(j=>block[(j%z.size)*z.size+z.size-1-Math.floor(j/z.size)]);
      }
      const points=new Set(),delta=i=>i%z.size+Math.floor(i/z.size)*w;
      for(let j=0;j<w*w;j++)if(j%w+z.size<=w&&Math.floor(j/w)+z.size<=w&&
        block.every((v,k)=>v===null||v===a.field[j+delta(k)]))points.add(j+delta(block.indexOf(null)));
      return choices(o,x=>points.has(x.cell));
    }
    case 'alley':{
      const start=o.findIndex(x=>x.cell===a.entrance);
      check(start!==-1&&o.length<=16&&w>=3&&w<=5);
      const hits=[],queue=[[start]],seen=new Map();
      // Process at most two equally short paths per paving stone. Longer
      // prefixes can never form part of a shortest route.
      for(const path of queue){
        if(hits.length&&(hits[0].length<path.length||hits.length>1))break;
        const last=path.at(-1),at=o[last].cell,record=seen.get(last);
        if(record&&(record.distance<path.length||record.tie))continue;
        seen.set(last,{distance:path.length,tie:!!record});
        if(at===z.exit){hits.push(path);continue;}
        for(const i of ids(o))if(!path.includes(i)&&Math.abs(at%w-o[i].cell%w)+
          Math.abs(Math.floor(at/w)-Math.floor(o[i].cell/w))===1)queue.push([...path,i]);
      }
      return hits;
    }
    case 'drains':{
      const group=new Set([z.first]);
      for(const cell of group)for(const edge of a.feeds)if(edge.includes(cell))edge.forEach(x=>group.add(x));
      return select(o,group);
    }
    case 'awning':{
      const group=new Set();
      for(const seat of o)for(let k=1;k<=z.reach;k++){
        const x=seat.cell%w-z.dx*k,y=Math.floor(seat.cell/w)-z.dy*k;
        if(x>=0&&x<w&&a.posts.includes(y*w+x))group.add(seat.cell);
      }
      return select(o,group);
    }
    case 'banquette':
      return choices(o,x=>z.units.every(i=>{
        const col=x.cell%w+i%w-z.anchor%w,row=Math.floor(x.cell/w)+Math.floor(i/w)-Math.floor(z.anchor/w);
        return col>=0&&col<w&&row>=0&&row<w&&!a.walls.includes(col+row*w);
      }));
    case 'crossing':{
      let x=a.start,y=z.start;
      const hits=new Set();
      for(const i of ids(a.steps)){
        const go=v=>[-w,1,w,-1]['NESW'.indexOf(v)];
        x+=go(a.steps[i]);y+=go(z.steps[i]);
        if(x===y)hits.add(x);
      }
      return choices(o,x=>hits.has(x.cell));
    }
    default:throw Error('Unknown survey');
  }
}
