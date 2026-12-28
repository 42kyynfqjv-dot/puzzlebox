import {craft,labels,cards,bits,rows,mutate,distinct,paired} from './craft.js';
import {range} from '../random.js';

// Nest folded sheets. Each sheet carries two leaves, seen here from
// outside the spine and then from the other side of the open sheet.
function folios(c){
  const {r,d}=c,n=3+d,marks=labels(r,n),count=n*4;
  const signs=r.sample('ABCDEFGHJKLMNPQRSTUVWXYZ',count);
  const items=marks.map((label,i)=>{
    const k=2*i;
    return {label,outer:[signs[count-1-k],signs[k]],inner:[signs[k+1],signs[count-2-k]]};
  });
  const smears=new Set();
  for(const i of range(n)){
    const k=2*i;
    for(const j of r.sample([k,k+1,count-2-k,count-1-k],d+(d===2&&i%2?1:0)))smears.add(j);
  }
  const guide=signs.map((v,i)=>smears.has(i)?null:v);
  return craft(c,items,items,[{guide:guide.slice(0,count/2)},{guide:guide.slice(count/2)}],'Bind book',[
    'The outside sheet includes both covers.',
    'The cover is on the right of the open sheet. Its other side holds the next picture on the left. Pages nearer the middle belong on the inner sheets.'
  ],'series');
}

// In a small clipping from each crossing, one cancellation is uninterrupted.
function overprint(c){
  const {r,d}=c,n=4+d,items=cards(labels(r,n)),crosses=[];
  for(let i=0;i<n-1;i++){
    for(let j=i+1;j<n;j++){
      if(j>i+1&&!r.chance(.46-.14*d))continue;
      const horizontal=r.chance(.5);
      crosses.push({h:items[horizontal?j:i].label,v:items[horizontal?i:j].label,whole:horizontal?'h':'v'});
    }
  }
  const photos=r.shuffle(crosses),k=Math.floor(photos.length/2);
  return craft(c,items,items,[{photos:photos.slice(0,k)},{photos:photos.slice(k)}],'Reprint',[
    'Some ink has settled on top of an older line.',
    'At each crossing, the mark with no gap was applied later. The very first mark will never have a solid line over another.'
  ],'series');
}

// Photographic negatives from a contact-print tray. Torn test strips are
// held emulsion up. A cut corner registers the orientation.
function cyanotype(c){
  const {r,d}=c,w=3+d,angle=d===0?0:d===1?2:r.pick([1,3]),p=bits(r,w*w,Math.floor(w*w/2));
  let print=p.map(v=>1-v);
  for(let k=0;k<angle;k++)print=rows(w*w,i=>print[(w-1-i%w)*w+Math.floor(i/w)]);
  const negatives=distinct(4+d,i=>i===0?p:i===1?print:mutate(r,p,3-d));
  if(!negatives)return;
  const items=labels(r,negatives.length).map((label,i)=>({label,film:negatives[i]}));
  return craft(c,items,[items[0]],paired(r,print),'Set negative',[
    'One corner of the photographic paper has been clipped short.',
    'A dark patch on film shields the paper, leaving it white. Line up the clipped corners before comparing the two halves of the print.'
  ],'one',{w,angle});
}

// A continuous stitch. On the back the board is turned over like the page of a book.
function binding(c){
  const {r,d}=c,n=4+d,items=cards(labels(r,n));
  const pins=r.shuffle(items).map(x=>x.label),start=items[0].label;
  const faces=[[],[]];
  for(let i=0;i<n-1;i++){
    const q=i%2,from=pins.indexOf(items[i].label),to=pins.indexOf(items[i+1].label);
    faces[q].push(r.shuffle(q?[n-1-to,n-1-from]:[from,to]));
  }
  if(d&&faces[0].every(([a,z])=>Math.abs(a-z)===1))return;
  return craft(c,items,items,[{pins,start,seams:r.shuffle(faces[0])},
    {pins:d===0?pins.slice().reverse():null,seams:r.shuffle(faces[1])}],'Thread binding',[
      'The knot sits just inside the front cover. The chipped edge is the same on both sides.',
      'Follow the thread away from the knot. It changes sides at every hole. The holes on the reverse run the other way.'
    ],'series');
}

// Two upright pieces from a relief print. Grow each outwards from a different
// side of one connected silhouette, then trim all unused margins away.
function insets(c){
  const {r,d}=c,w=4+d,h=3+d,size=w*h;
  const edge=[d===2?r.int(0,1):0,w-1],parts=edge.map(x=>[x+w*r.int(0,h-1)]);
  const adjacent=i=>[i-w,i+w,i%w?i-1:-1,i%w<w-1?i+1:-1].filter(j=>j>=0&&j<size);
  const out=shape=>[...new Set(shape.flatMap(adjacent))].filter(j=>!shape.includes(j));
  const trim=shape=>{
    const left=Math.min(...shape.map(i=>i%w)),top=Math.min(...shape.map(i=>Math.floor(i/w)));
    return shape.map(i=>i-left-top*w).sort((a,b)=>a-b);
  };
  const lengths=[4+d,4+2*d];
  for(let k=1;k<lengths[1];k++)for(const i of [0,1]){
    if(k>=lengths[i])continue;
    const open=out(parts[i]).filter(j=>!parts[1-i].includes(j));
    if(!open.length)return;
    parts[i].push(r.pick(open));
  }
  if(!out(parts[0]).some(j=>parts[1].includes(j)))return;
  const tiles=distinct(4+d,i=>{
    const x=trim(parts[i%2]);
    if(i<2)return x;
    const options=out(x);
    for(const a of r.shuffle(x)){
      const other=x.filter(j=>j!==a),seen=[other[0]];
      for(const s of seen)seen.push(...adjacent(s).filter(j=>other.includes(j)&&!seen.includes(j)));
      const plus=options.filter(j=>adjacent(j).some(k=>other.includes(k)));
      if(seen.length===other.length&&plus.length)return trim([...other,r.pick(plus)]);
    }
    return x;
  });
  if(!tiles)return;
  const items=labels(r,tiles.length).map((label,i)=>({label,cut:tiles[i]}));
  const bed=rows(size,i=>Number(parts.flat().includes(i)));
  return craft(c,items,items.slice(0,2),paired(r,bed),'Mount cutouts',[
    'The paper grain and the arrow marks run the same way.',
    'Fit two upright scraps inside the outline. They can slide but cannot turn, overlap or leave a space.'
  ],'set',{w,h});
}

// A tiny flipbook. Between two drawings the bead travels diagonally by one
// square and reflects off any wall it reaches.
function flipbook(c){
  const {r,d}=c,w=4+d,h=4,n=6+d;
  let x=r.int(0,w-1),y=r.int(0,h-1),dx=r.pick([-1,1]),dy=r.pick([-1,1]);
  const frames=rows(n,()=>{
    const point=x+y*w;
    if(x+dx<0||x+dx===w)dx=-dx;
    if(y+dy<0||y+dy===h)dy=-dy;
    x+=dx;y+=dy;return point;
  });
  const bounces=range(n).filter(i=>i>=2&&i<=n-3&&
    ([0,w-1].includes(frames[i]%w)||[0,h-1].includes(Math.floor(frames[i]/w))));
  const k=d&&bounces.length?r.pick(bounces):r.int(1,n-2);
  const items=rows(w*h,i=>({label:'ABCDEF'[i%w]+(1+Math.floor(i/w)),cell:i}));
  const at=frames[k];frames[k]=null;
  if(d===2)frames[k+(k<3?1:k>=n-3?-1:r.pick([1,-1]))]=-1;
  return craft(c,items,[items[at]],[{frames:frames.slice(0,k)},{frames:frames.slice(k+1)}],'Ink the frame',[
    'There is the same amount of time between every pair of drawings.',
    'Follow the bead one diagonal square at a time. It bounces at the edge. A stained drawing still counts as a frame.'
  ],'one',{w,h});
}

// Paper lampshade. Three different coloured filters print paler swatches
// where the paper was cut away. The completed panels reveal their mixtures.
function washes(c){
  const {r,d}=c,w=4+d,dyes=[1,2,4].slice(0,d?3:2);
  const colors=r.shuffle([...dyes,...dyes,...(d===2?r.sample(dyes,2):[])]);
  const pattern=distinct(colors.length,i=>({dye:colors[i],paper:bits(r,w,r.int(2,w-1))}));
  if(!pattern)return;
  const items=labels(r,pattern.length).map((label,i)=>({label,...pattern[i]}));
  const stack=dyes.map(dye=>r.pick(items.filter(x=>x.dye===dye)));
  const mixed=rows(w,i=>stack.reduce((t,x)=>t+x.paper[i]*x.dye,0));
  if(!mixed.some(v=>v!==0&&!dyes.includes(v)))return;
  return craft(c,items,stack,paired(r,mixed),'Press layers',[
    'The colours bleed through the thin paper.',
    'Each colour contributes a single strip. Separate the mixtures into their base inks. Pale holes in a strip add nothing.'
  ],'set',{w,dyes});
}
export const paper={folios,overprint,cyanotype,binding,insets,flipbook,washes};
