import {mark} from './bench.js';
import {group,repeat,card,line,svg,print,path,box,dot,ink,grid,overlayGrid,controls,marks,spot,wind,
        desk,flipped,pair,merge,live,legendLine,description} from './mount.js';

function lineGauge(tall,inside,lip){
  const ticks=repeat(13,i=>path(`M${8+9*i} 1v52`,'#bda875',.7));
  return svg(124,54,ticks+(lip?box(8,15,9*lip,20,'#aa713e')+path('M10 19h'+(lip*9-4),'#f9c591',1):
    box(8,4,9*tall,16,'#b07944')+box(8,31,9*inside,16,'#3b6162')+
    dot(12,12,2,'#fff2d7')+dot(12,39,2,'#fff2d7')),lip?'One board, '+lip+' bands.':
      'Outside '+tall+' bands. Inside '+inside+' bands.','match-rule');
}
const printNames={lookingglass:['light','dark'],powder:['clean','dot','double stamp'],lantern:['closed','open']};
function screen(xs,w,m){
  return marks(xs,w,printNames[m],m+'-panel');
}
function dial(bearings,w){
  const map=new Map(bearings.map(q=>[q.cell,[q.x,q.y]]));
  const rows=Array.from(map,([i,p])=>spot(i,w)+' '+wind(p));
  return grid(w,w,i=>{
    const p=map.get(i);
    if(!p)return '';
    const orientation=Math.atan2(p[1],p[0])*180/Math.PI;
    return dot(16,16,14,'#f5dfaf')+
      `<g transform="rotate(${orientation} 16 16)">${path('M4 16L16 12V20Z','#53442a',1,'#486d73')}${path('M16 12L29 16L16 20Z','#823915',1,'#b54c24')}</g>`+dot(16,16,2);
  },rows.join(', '));
}
function stitch(paths,starts,ends,knot){
  const n=paths[0].length,w=80+48*paths.length,h=26*n+10;
  const name=(x,data)=>group(data,(piece,i)=>print(x,22+i*26,piece,11));
  let proof='';
  const weave=group(paths,(section,j)=>{
    const lead=41+j*48;
    proof+=' Panel '+(j+1)+'. ';
    return group(section,(to,i)=>{
      const y=18+26*i,end=18+26*to;
      proof+=(i+1)+' to '+(to+1)+'. ';
      const curve=`M${lead} ${y} C${lead+5+i*3} ${y} ${lead+26+i*3} ${end} ${lead+48} ${end}`;
      return path(curve,'#f9ecd0',5.3)+path(curve,ink[i],2.8);
    });
  });
  return svg(w,h,(knot?box(0,7+26*starts.indexOf(knot),39,22,'#e8b076'):'')+
    (starts?name(19,starts):'')+(ends?name(w-19,ends):'')+
    weave+repeat(paths.length+1,j=>group(paths[0],(_,i)=>dot(41+j*48,18+26*i,2))),
    (knot?'Knot on '+knot+'. ':'')+(starts?'Left row, '+starts.join(', ')+'. ':'')+proof+(ends?'Right row, '+ends.join(', ')+'.':''));
}
function tray(xs,right){
  const visible=group(xs,c=>c?mark(c,false):'<span class="blank-dot">·</span>');
  const end=right?'right':'left';
  return `<div class="brim ${end}" aria-hidden="true">${visible}</div>`+
    description('Chip at '+end+'. '+xs.map(c=>c||'empty').join(', '));
}
export function objectSlip(q,b={}){
  const w=b.w||q.values?.length/3;
  switch(q.art){
    case 'lookingglass':case 'powder':case 'lantern':return card(
      {lookingglass:'In the mirror',powder:'Original seal',lantern:'Light on the screen'}[q.art],screen(q.values,w,q.art));
    case 'lining':return q.gauges?card('Base · one board',group(q.gauges,x=>legendLine(x.wood)+lineGauge(null,null,x.lip))):
      card('Cabinet list',group(q.woods,x=>line(x.label,x.wood)));
    case 'compass':return card('Red tips',w?dial(q.bearings,w):group(q.bearings,x=>line(x.cell+1,wind([x.x,x.y]))));
    case 'threadpath':return card(q.tags?'Knot on '+q.flag:'Tassels',stitch(q.paths,q.tags,q.ends,q.flag));
    case 'shifted':return card(q.panel?'At closing':'Before opening',tray(q.tray,q.panel&&b.mirror));
  }
}
export function objectBench(b,s,[a,z]){
  const m=b.mode,w=b.w,selected=s.choice.map(i=>b.options[i]);
  switch(m){
    case 'lookingglass':return desk('Inlay · mirror image',b.vertical?'Glass along the top':'Glass to the left',
      card('In the mirror',screen(merge(a,z),w,m)),o=>screen(o.pattern,w,m),'ceramic');
    case 'lining':return desk('Joinery','One false base',pair(objectSlip(a,b),objectSlip(z,b))+legendLine('Brown · outside','Blue · inside'),
      o=>o.inside?lineGauge(o.tall,o.inside):'<span class="draw-knob">Measure</span>','wood');
    case 'powder':case 'lantern':{
      const dust=m==='powder',key=dust?'print':'holes';
      const active=selected.reduce((sheet,next)=>sheet.map((v,i)=>dust?v+next[key][i]:v*next[key][i]),
        Array(w*3).fill(dust?0:1));
      return {...desk(dust?'Book press':'Projection lamp',dust?'Two covers · each dot struck once':'Light through two slides',
        card(dust?'Whole seal':'Screen · bright openings',screen(merge(a,z),w,m)),
        o=>o[key]?screen(o[key],w,m):'<span class="leather-patch">Dust cover</span>',dust?'bound':'slate',
        selected.length?live(dust?'Impressions · × doubled':'Light on the screen',screen(active,w,m)):''),
        limit:2};
    }
    case 'compass':return {...desk('Magnetic panels','Red tip · general direction of the magnet',
      legendLine('Straight needles stay on the same line')),columns:w,surface:overlayGrid(dial([...a.bearings,...z.bearings],w),w)};
    case 'threadpath':return desk('Knot · '+a.flag,'One thread from knot to tassel',
      card('Cord frame',stitch([...a.paths,...z.paths],a.tags,z.ends,a.flag)),x=>mark(x.label,false),'cord');
    case 'shifted':{
      const right=Boolean(b.mirror)!==s.flipped;
      return desk('Loose inlays','Moved since opening · enamel chip on the rim',
        objectSlip(a,b)+card('At closing',tray(flipped(z.tray,s.flipped),right))+
          controls(['flip','Turn lower print']),x=>mark(x.label,false),'ceramic');
    }
  }
}
