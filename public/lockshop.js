// All the impressions refer to a physical face. In particular a rear
// elevation and a brass key are not drawn with the bow at the same end.
import {mark} from './bench.js';
import {group,repeat,card,line,svg,print,path,box,dot,position,controls,
        clear,desk,flipped,pair,merge,live,shift} from './mount.js';

const brass='#f0bc60',brown='#92623e',oak='#855135';
const heights=['','short','medium','long'];
function profile(values,blade=false,back=false,test=[]){
  const w=values.length*24,axis=59,handle=back?w+40:16;
  const knife=(values,y)=>group(values,(k,i)=>box(36+24*i,y-k*10,16,k*10,brass,oak,1))+
    box(25,y,w+14,6,brass,oak)+dot(handle,y+3,12,brass,oak)+dot(handle,y+3,6,'#fff4d7',oak);
  const head=blade?'From the bow. ':back?'Upper pins. Bow at right. ':'Upper pins. Bow at left. ';
  const marks=blade?knife(values,34):box(29,8,w+6,51,'#e5cba1')+
    group(values,(v,i)=>box(36+24*i,19,16,40,'#ffefd3','#b79865',1)+
      (v===null?print(44+24*i,36,'·',20):box(36+24*i,19,16,v*10,brown,oak,1))+
      path(`M${44+24*i} 9l3 2-6 2 6 2-3 3`))+
    path(`M20 59H${36+w}`,'#923e22',1)+
    (test.length?knife(flipped(test,back),axis):print(handle,30,back?'→':'←',21));
  return svg(w+56,blade?54:test.length?80:66,marks,head+clear(values,heights)+
    (test.length?' · Lower pins in this view. '+clear(flipped(test,back),heights):''),'key-levels');
}
function matrix(data,w,light=false){
  const glyph=light?['flat','raised peg']:['gap','bar'];
  return svg(24*w+12,84,box(1,1,24*w+10,82,light?brass:'#a3b4b1')+
    group(data,(v,i)=>{
      const x=7+i%w*24,y=7+Math.floor(i/w)*24;
      return light?(v?dot(x+11,y+11,9,brown)+dot(x+9,y+8,7,'#fff0bb'):dot(x+10,y+10,1,oak,oak)):
        box(x,y,21,21,v?'#4c5e60':'#fffcf1','#5d4938');
    }),Array.from({length:3},(_,i)=>clear(data.slice(w*i,w*(i+1)),glyph)).join(' / '),'matrix-plate');
}
function ring(data,key=false){
  const c=52;
  return svg(104,104,dot(c,c,49,key?brass:'#c58c62')+dot(c,c,44,key?'#ecc574':'#eac99a')+
    dot(c,c,17,key?'#ffecc5':'#a26b43')+dot(c,c,11,'#fff6df')+
    group(data,(v,i)=>{
      const [x,y]=position(i,data.length,34,c,c);
      return v===null?print(x,y+5,'?',15):v?dot(x,y,7,key?'#b67e35':'#74412b')+
        (key?dot(x-1,y-2,5,'#ffe2a5'):path(`M${x-3} ${y+4}h6`,'#d79565',1)):dot(x,y,2,'#efe3c2');
    }),'Clockwise from the top. '+clear(data,key?['flat','raised']:['flat','deep']),'studs');
}
function bolts(values,key=false){
  return svg(values.length*22+8,46,box(1,1,values.length*22+6,44,key?brass:'#bdb39b')+
    group(values,(v,i)=>{
      const x=7+22*i;
      if(key)return v?box(x,10,16,26,'#fff7df'):dot(x+8,23,1.5,oak);
      return box(x,5,16,36,'#fff4d7','#a99674')+
        (v===null?print(x+8,28,'?',13):box(x,v?6:23,16,17,brown)+dot(x+8,v?14:31,3,brass));
    }),clear(values,key?['plain','cut']:['down','up']));
}
function labels(names,anchor,r,c=108){
  return group(names,(name,i)=>{
    const [x,y]=position(i,names.length,r,c,c);
    const width=r>50?42:35;
    // Keep the entire name on the dark enamel, including words like Garden.
    const seat=name===anchor?box(x-width/2,y-10,width,20,'#923e22','#713019',8):'';
    return seat+print(x,y+3.7,name,name.length>5?9.6:10.2,name===anchor?'#fff9ec':'#403327');
  });
}
function wheel(a,z,n=0){
  const inner=z&&shift(z.inner,n);
  const outer=a?dot(108,108,106,'#e1b06a')+dot(108,108,102,'#f5d6a3')+labels(a.outer,a.peg,82):'';
  return svg(216,216,outer+dot(108,108,64,'#325653')+dot(108,108,61,'#faedc9')+
    (z?labels(inner,z.anchor,42):'')+dot(108,108,12,brass)+path('M102 111L114 105'),
    (a?'Outer rim clockwise. '+a.outer.join(', ')+'. Mark at '+a.peg+'. ':'')+
    (z?'Inner rim clockwise. '+inner.join(', ')+'. Mark at '+z.anchor+'.':''),'wheel-mark');
}
export function lockSlip(q,b={}){
  switch(q.art){
    case 'pins':return card('Upper pins · bow '+(b.rear?'right':'left'),profile(q.values,false,b.rear));
    case 'aperture':return card((q.panel?'Back':'Front')+' plate · '+(b.reversed&&q.panel?'rear':'front')+' view',matrix(q.bars,b.w||q.bars.length/3));
    case 'floret':return card('Wax · '+(b.reverse?'rear':'front')+' impression',ring(q.values));
    case 'ringline':return group(q.links,k=>card(k.back?'Underside':'Face',`<div class="pair-of-keys">${mark(k.pair[0])}${mark(k.pair[1])}</div>`));
    case 'boltbank':return card('Bolt rubbing',bolts(q.values));
    case 'keytrail':return q.stored?card('Storage · holds',group(q.stored,x=>line(x.inside,x.key))):
      card('Locks · key register',group(q.locks,x=>line(x.key,x.locks.join(' / '))));
    case 'keywheel':return q.outer?card('Outer rim',wheel(q,null)):card((b.back?'Back':'Front')+' of disc',wheel(null,q));
  }
}
export function lockBench(b,s,[a,z]){
  const o=b.options[s.choice[0]],both=()=>pair(lockSlip(a,b),lockSlip(z,b));
  switch(b.mode){
    case 'pins':return desk('Barrel section','Pins meet flush · bow '+(b.rear?'right':'left'),
      card('Top and bottom pins',profile(merge(a,z),false,b.rear,o?.teeth)),x=>profile(x.teeth,true),'polished');
    case 'aperture':{
      const plate=z.bars.map((x,i)=>b.reversed&&s.flipped?z.bars[i+b.w-1-2*(i%b.w)]:x);
      const review=s.covered?card('Down the barrel',matrix(a.bars.map((v,i)=>v||plate[i]),b.w)):
        pair(lockSlip(a,b),lockSlip({...z,bars:plate},{...b,reversed:b.reversed&&!s.flipped}));
      return desk('Two plates','Solid bars · pale openings',review+controls(...(b.reversed?[['flip','Turn rear plate']]:[]),
        ['overlay',s.covered?'Separate plates':'Stack plates']),x=>matrix(x.metal,b.w,true),'polished');
    }
    case 'floret':{
      const tooth=o?ring(shift(o.rim,s.offset),true):'';
      return desk('Round shank','No stop on the rim',pair(card('Wax · '+(b.reverse?'rear':'front')+' view',ring(merge(a,z))),
        card('Key · front view',tooth||'<div class="empty-ring"></div>'))+
        (o?controls(['turn-disc','Turn left',1],['turn-disc','Turn right',-1]):''),x=>ring(x.rim,true),'polished');
    }
    case 'ringline':return desk('Open ring','Handle at the left · face up',lockSlip(a,b)+lockSlip(z,b),x=>mark(x.label,false),'polished');
    case 'boltbank':{
      const v=merge(a,z),current=s.choice.reduce((v,i)=>v.map((value,j)=>value^b.options[i].flips[j]),v);
      return desk('Two-way catches','Open position · all down',card('Each slot reverses one bolt',bolts(v)),
        x=>bolts(x.flips,true),'polished',live('Bolts',bolts(current)));
    }
    case 'keytrail':return desk('Locker run',a.start+' → '+z.finish,both(),x=>mark(x.label,false),'polished');
    case 'keywheel':{
      const t=b.back&&s.flipped?{...z,inner:flipped(z.inner,true)}:z;
      return desk('Key ticket · '+a.target+' door','Brass index · red marks together',
        card(b.back&&!s.flipped?'Loose disc · rear face':'Disc · front face',wheel(a,t,s.offset))+
        controls(...(b.back?[['flip','Flip disc']]:[]),['turn-disc','↶ Left',1],['turn-disc','Right ↷',-1]),x=>mark(x.label,false),'polished');
    }
  }
}
