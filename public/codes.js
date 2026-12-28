import {esc,btn} from './ui.js';
import {group,svg,card,line,print,path,box,dot,turn,legendLine,controls,stamps,
        desk,pair,row,pin} from './mount.js';

const directions='up|upper right|right|lower right|down|lower left|left|upper left'.split('|');
function pose(arms,letter){
  const cap=letter?16:0;
  const drawing=dot(24,24,8,'#d9ae72')+group(arms,i=>
    turn(45*i,24,24,path('M24 24 V4','#4a3627',3)+path('M25 4h8l-2 3 2 3H25Z','#812e24',1,'#b94b35')))+
    dot(24,24,3,'#412d1c')+(letter?print(24,61,letter,16):'');
  return svg(48,48+cap,drawing,(letter?letter+'. ':'')+arms.map(i=>directions[i]).join(' and ')+'.');
}
function signalStrip(q,flip=false){
  const pairs=q.signals.map(xs=>xs.map(i=>flip?(8-i)%8:i));
  return card('Club signals · '+(q.rear!==flip?'back':'front')+' view',
    `<div class="signal-line">${group(pairs,x=>pose(x))}</div>`);
}
function signalKey(q){
  return card('Club card · front view',`<div class="signal-book">${group(q.chart,x=>`<span>${pose(x.arms,x.letter)}</span>`)}</div>`);
}
const arrow=left=>left?'←':'→';
function spool(q){
  return card('Spools',group(q.rolls,x=>
    `<div class="ribbon-roll"><b>${esc(x.mark)}</b>${stamps(x.letters)}<span>${arrow(x.backwards)}</span></div>`));
}
const pickBand=q=>card('Band · '+arrow(q.back),stamps(q.picks,'loom-feed'));
function keys(q){
  return card('Keyboard · rows wrap around',group(q.keys,(key,i)=>stamps([...key],'keycaps')+
    legendLine('Key '+q.samples[i].key,'Print '+q.samples[i].print)));
}
const stampsInOrder=q=>card('Test impression · '+arrow(q.back),stamps(q.impressions));
const blank=(x)=>x?esc(x):'—';
function labelStrip(x){
  return `<span class="label-ends"><b>${blank(x.left)}</b><b>${blank(x.right)}</b></span>`;
}
function perforation(dots,label){
  const w=16+12*dots.length;
  return svg(w,22,box(1,1,w-2,20,'#f9e7ba')+path('M1 5l5 6-5 6','#854625',1,'#854625')+
    group(dots,(x,i)=>dot(14+12*i,11,4,x?'#223c3d':'#fffae2',x?'#1d3638':'#c8a871')),
    label+'. '+dots.map(v=>v?'hole':'blank').join(', ')+'.','punch-line');
}
function punchKey(q){
  return card('Index · notch on left',`<div class="hole-book">${group(q.chart,x=>
    `<span><b>${x.letter}</b>${perforation(x.dots,x.letter)}</span>`)}</div>`);
}
function punchStrip(q){
  const w=q.strips[0].length,h=q.strips.length;
  const sx=3+22*w,sy=24+22*h,edge=q.flip?sy:21;
  const notches=group(q.strips[0],(_,i)=>path(`M${9+22*i} ${edge}l6 ${q.flip?-6:6} 6 ${q.flip?6:-6}`,'#854625',1,'#854625'));
  const cols=q.strips[0].map((_,j)=>q.strips.map(xs=>xs[j]?'hole':'blank').join(', '));
  const face=box(2,21,sx-1,sy-21,'#f3cd8d')+notches+
    group(q.strips,(xs,i)=>group(xs,(x,j)=>dot(15+22*j,34+22*i,6,x?'#223c3d':'#fff1c3',x?'#1d3638':'#bc975f')))+
    print((sx+2)/2,17,arrow(q.back),21);
  return card('Roll · vertical comb',svg(sx+3,sy+2,face,'Feed '+(q.back?'left':'right')+
    ', notches at the '+(q.flip?'bottom':'top')+'. Columns from left, top to bottom. '+cols.join('. ')+'.','reader-roll'));
}
const leaves=(q,name)=>card(name,group(q,x=>`<div class="proof-lines">${esc(x)}</div>`));
function typeBox(q,s){
  const blocks=group(q.bag,(x,i)=>{
    const crossed=s?.tapped.has(i);
    return s?btn('strike',esc(x),'type-piece'+(crossed?' set-aside':''),
      `data-index="${i}" aria-label="Type ${i+1}, ${esc(x)}" aria-pressed="${!!crossed}"`):`<b class="type-piece">${esc(x)}</b>`;
  });
  return card('Loose type',`<div class="type-tray">${blocks}</div>`);
}
export function codeSlip(q){
  switch(q.art){
    case 'proof':return q.originals?leaves(q.originals,'Originals'):leaves(q.drafts,'Galley · ↓');
    case 'cancellation':return q.bag?typeBox(q):card('Labels set',row(group(q.orders,pin)));
    case 'flags':return q.chart?signalKey(q):signalStrip(q);
    case 'weave':return q.rolls?spool(q):pickBand(q);
    case 'carriage':return q.keys?keys(q):stampsInOrder(q);
    case 'compounds':return q.slips?card('Labels',group(q.slips,x=>line(x.mark,blank(x.left)+' | '+blank(x.right)))):card('Index',row(group(q.index,pin)));
    case 'punchcard':return q.chart?punchKey(q):punchStrip(q);
  }
}
export function codeBench(b,s,[a,z]){
  const slips=()=>codeSlip(a)+codeSlip(z),style='name-tabs';
  switch(b.mode){
    case 'proof':return desk('Lost letters','In galley order',pair(codeSlip(a),codeSlip(z)),null,style);
    case 'cancellation':return {...desk('Last label','All type used once · order free',
      codeSlip(z)+typeBox(a,s),null,style),reset:true};
    case 'flags':return desk('Signal log','Two flags per letter',signalStrip(z,s.flipped)+
      controls(['flip','Change viewpoint'])+signalKey(a),null,style);
    case 'weave':return desk('Woven word','One letter per emblem · arrows show the feed',slips(),null,style);
    case 'carriage':return desk('Original keys','One place out on each row',slips(),null,style);
    case 'compounds':return desk('Fold order','One index word across each joint · blank outer edges',codeSlip(z),
      x=>labelStrip(a.slips.find(y=>y.mark===x.label)),'glued');
    case 'punchcard':return desk('Punch roll','One letter per column · arrow shows the feed',
      punchStrip(z)+punchKey(a),null,style);
  }
}
