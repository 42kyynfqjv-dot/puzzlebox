import {panels,choices,sets,joined,ids,check,paths} from './judge.js';

function placements(o,w,h,bed){
  const hits=[];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    if(o.cut.some(v=>v%w+x>=w))continue;
    const used=o.cut.map(v=>v+y*w+x);
    if(used.every(j=>bed[j]===1))hits.push(used);
  }
  return hits;
}

export function readPaper(b){
  const [a,z]=panels(b),o=b.options,n=o.length,w=b.w;
  switch(b.mode){
    case 'folios':{
      const pages=[...a.guide,...z.guide];
      check(pages.length===n*4);
      return paths(o,n,(sheet,prior)=>{
        const spread=[sheet.outer[1],sheet.inner[0],sheet.inner[1],sheet.outer[0]];
        const i=prior.length*2;
        return [i,i+1,pages.length-i-2,pages.length-i-1].every((j,k)=>!pages[j]||pages[j]===spread[k]);
      });
    }
    case 'overprint':{
      const pairs=[...a.photos,...z.photos].map(x=>x.whole==='h'?[x.v,x.h]:[x.h,x.v]);
      return paths(o,n,(x,prior)=>pairs.every(([before,after])=>x.label!==after||prior.some(y=>y.label===before)));
    }
    case 'cyanotype':{
      const print=joined(a.values,z.values);
      return choices(o,x=>x.film.every((bit,j)=>{
        const col=j%w,row=Math.floor(j/w);
        const index=[j,w*col+w-1-row,w*w-1-j,w*(w-1-col)+row][b.angle];
        return bit!==print[index];
      }));
    }
    case 'binding':{
      const thread=[a.seams,z.seams.map(pair=>pair.map(i=>n-1-i))];
      return paths(o,n,(x,prior)=>{
        if(!prior.length)return x.label===a.start;
        const inAt=a.pins.indexOf(prior.at(-1).label),outAt=a.pins.indexOf(x.label);
        return thread[(prior.length-1)%2].some(pair=>pair.includes(inAt)&&pair.includes(outAt));
      });
    }
    case 'insets':{
      const bed=joined(a.values,z.values),spaces=bed.reduce((sum,n)=>n+sum,0);
      const spots=o.map(x=>placements(x,w,b.h,bed));
      return sets(o,([x,y],[i,j])=>x.cut.length+y.cut.length===spaces&&
        spots[i].some(a=>spots[j].some(b=>a.every(k=>!b.includes(k)))),2);
    }
    case 'flipbook':{
      const frames=[...a.frames,null,...z.frames],h=b.h,possible=new Set();
      for(const u of [-1,1])for(const v of [-1,1]){
        const wave=(i,max)=>max-1-Math.abs((i+4*(max-1))%(2*(max-1))-(max-1));
        const path=ids(frames).map(t=>wave(frames[0]%w+t*u,w)+w*wave(Math.floor(frames[0]/w)+t*v,h));
        if(frames.every((f,i)=>f===null||f===-1||path[i]===f))possible.add(path[a.frames.length]);
      }
      return choices(o,x=>possible.has(x.cell));
    }
    case 'washes':{
      const target=joined(a.values,z.values);
      return sets(o,stack=>b.dyes.every(d=>stack.some(x=>x.dye===d))
        &&target.every((v,i)=>stack.reduce((ink,x)=>x.paper[i]?ink|x.dye:ink,0)===v),b.dyes.length);
    }
    default:throw Error('Unknown print');
  }
}
