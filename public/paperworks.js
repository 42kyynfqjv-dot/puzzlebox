import {mark} from './bench.js';
import {group,repeat,card,svg,print,path,box,dot,controls,marks,spot,
        desk,flipped,merge,live,legendLine,description,stamps} from './mount.js';

function spread(v,outer){
  return svg(124,43,box(4,2,116,37,outer?'#ecbe7c':'#fff4db')+path('M62 3V39','#744433',1)+
    print(34,27,v[0],16)+print(91,27,v[1],16),(outer?'Outside':'Inside')+' pair. '+v.join(', '),'book-leaf');
}
const tones=['#344a63','#803920'];
function crossing(q){
  const bar=(x1,y1,x2,y2,c)=>path(`M${x1} ${y1}L${x2} ${y2}`,'#fff7d8',10)+
    path(`M${x1} ${y1}L${x2} ${y2}`,tones[c],5);
  const h=bar(48,37,104,37,0),v=bar(78,19,78,56,1);
  return svg(106,59,print(22,41,q.h,13,tones[0])+print(78,13,q.v,12,tones[1])+
    (q.whole==='h'?v+h:h+v),q.h+' across. '+q.v+' down. '+(q.whole==='h'?q.h:q.v)+' has no break.','cancel-mark');
}
function film(xs,w,angle){
  const corners=['upper left','upper right','lower right','lower left'];
  return `<span class="film-cut cut-${angle}">${marks(xs,w,['clear','dark'])}</span>`+
    description('Clipped corner at '+corners[angle]+'.');
}
const quarter=(array,w)=>array.map((x,i)=>array[(w-1-i%w)*w+Math.floor(i/w)]);
function threads(q,n){
  const spacing=260/n,left=i=>spacing*(i+.5),right=q.panel;
  const text=Array.from({length:n},(_,i)=>q.pins?.[i]||'');
  const lines=group(q.seams,([x,z],i)=>{
    const [a,b]=[x,z].sort((a,b)=>a-b).map(left);
    const y=47-(Math.abs(x-z)*9+i*5);
    const p=`M${a} 56Q${(a+b)/2} ${y} ${b} 56`;
    return path(p,'#fceacd',6)+path(p,'#77351f',2.7);
  });
  return svg(260,85,box(1,1,258,83,'#e6cfa0')+box(right?251:1,14,8,26,'#fff8dd')+
    lines+group(text,(x,i)=>dot(left(i),56,4,x===q.start?'#923619':'#ebca89')+print(left(i),77,x,12)),
    (right?'Chipped at right. ':'Chipped at left. ')+(q.pins?q.pins.join(', ')+'. ':'')+
    q.seams.map(([x,y])=>'Holes '+(x+1)+' and '+(y+1)).join('. '),'bound-cover');
}
function blocks(xs,w,h,cut=false){
  return svg(w*23+8,h*23+20,repeat(w*h,i=>{
    const x=4+i%w*23,y=16+Math.floor(i/w)*23,v=xs[i];
    return box(x,y,22,22,v===null?'#bfae91':v?cut?'#96412a':'#296259':'#fff6df',v?'#70462e':'#c3af90',1)+
      (v===null?print(x+11,y+15,'?',12):'');
  })+path(`M${w*11+4} 13V2l-4 5m4-5 4 5`),
    'Grain upward. '+(cut?'Paper':'Outline')+' at '+xs.flatMap((v,i)=>v?[spot(i,w)]:[]).join(', ')+
      (xs.includes(null)?'. Worn at '+xs.flatMap((v,i)=>v===null?[spot(i,w)]:[]).join(', '):''),'relief-bed');
}
function drawings(frames,w,h){
  return `<div class="stills">${group(frames,point=>svg(w*12+4,h*12+4,
    repeat(w*h,i=>box(2+i%w*12,2+12*Math.floor(i/w),12,12,'#fff8df','#cbb08a',0))+
    (point===-1?box(1,1,w*12+2,h*12+2,'#95745a')+print(w*6+2,h*6+7,'×',16,'#fff7da'):
      point===null?print(w*6+2,h*6+9,'?',20):dot(point%w*12+8,Math.floor(point/w)*12+8,5,'#83371d')),
    point===-1?'Stained frame.':point===null?'Frame missing.':'Bead at '+spot(point,w)+'.'))}</div>`;
}
const dye=['clear','yellow','red','orange','blue','green','purple','brown'];
const dyeNames=['·','Y','R','O','B','G','P','Br'];
function inks(row){
  const marks=group(row,v=>`<i class="dye-${v===null?'worn':v}">${v===null?'?':dyeNames[v]}</i>`);
  return `<span class="sample-wash" aria-hidden="true">${marks}</span>`+
    description(row.map(v=>v===null?'worn':dye[v]).join(', '));
}
export function paperSlip(q,b={}){
  switch(q.art){
    case 'folios':return card(q.panel?'Index · second half':'Index · first half',stamps(q.guide));
    case 'overprint':return card('Ink samples',`<div class="overmarks">${group(q.photos,crossing)}</div>`);
    case 'cyanotype':return card('Contact print',film(q.values,b.w,b.angle??0));
    case 'binding':return card(q.panel?'Back cover':'Front · knot at '+q.start,threads(q,b.eyelets||q.pins?.length||6));
    case 'insets':return card('Cutaway',blocks(q.values,b.w,b.h));
    case 'flipbook':return card(q.panel?'After the gap':'Before the gap',drawings(q.frames,b.w,b.h));
    case 'washes':return card('Dry colours',inks(q.values));
  }
}
export function paperBench(b,s,[a,z]){
  const w=b.w,h=b.h,chosen=s.choice.map(i=>b.options[i]);
  switch(b.mode){
    case 'folios':{
      const sequence=[...chosen.flatMap(x=>[x.outer[1],x.inner[0]]),...flipped(chosen,true).flatMap(x=>[x.inner[1],x.outer[0]])];
      return desk('Booklet · cover to centre','Outside above · inside below',
        card('Picture index · front to back',stamps(a.guide.concat(z.guide))),
        o=>spread(o.outer,true)+spread(o.inner,false),'press-forms',sequence.length?live('Bound page proofs',stamps(sequence)):'');
    }
    case 'overprint':return desk('Postmarks','Fresh ink covers old · earliest first',paperSlip({art:b.mode,photos:[...a.photos,...z.photos]},b),
      o=>mark(o.label,false),'press-forms');
    case 'cyanotype':{
      let p=merge(a,z);
      for(let j=0;j<s.rotation;j++)p=quarter(p,w);
      return desk('Contact print','Dark film keeps the paper white',
        card('Blue print',film(p,w,(b.angle+s.rotation)%4))+controls(['rotate','Turn print ↻']),x=>film(x.film,w,0),'negative-stock');
    }
    case 'binding':return desk('Running stitch','Knot on front · thread crosses through each hole',
      paperSlip(a,b)+paperSlip(z,{eyelets:a.pins.length}),x=>mark(x.label,false),'press-forms');
    case 'insets':return {...desk('Relief print','Two cutouts · grain up · no overlap',
      card('Print bed',blocks(merge(a,z),w,h)),x=>blocks(Array.from({length:w*h},(_,i)=>Number(x.cut.includes(i))),w,h,true),'cut-forms'),limit:2};
    case 'flipbook':{
      const gap=chosen[0]?.cell??null;
      return {...desk('Missing drawing','One diagonal step per frame · bead bounces at the rim',
        card('Left to right · × ink stain',drawings([...a.frames,gap,...z.frames],w,h))),columns:w};
    }
    case 'washes':{
      const combined=chosen.reduce((v,o)=>v.map((x,i)=>o.paper[i]?x|o.dye:x),Array(w).fill(0));
      const subtitle='One strip each · '+b.dyes.map(d=>dye[d]).join(', ');
      return {...desk('Colour proof',subtitle,
        card('Finished panel',inks(merge(a,z))+legendLine('Y + R orange',b.dyes.length===3?'Y + B green':'')+
          (b.dyes.length===3?legendLine('R + B purple','Y + R + B brown'):'')),
        x=>inks(x.paper.map(i=>i*x.dye))+'<small>'+dye[x.dye]+'</small>','tinted',
        chosen.length?live('On the glass',inks(combined)):''),limit:b.dyes.length};
    }
  }
}
