import {esc} from './ui.js';
import {mark} from './bench.js';
import {group,repeat,svg,card,line,print,path,box,dot,turn,position,legendLine,controls,stamps,live,
        description,desk,pair,shift,clamp} from './mount.js';

const clockwise=v=>v?'clockwise':'anticlockwise';
const turnMark=v=>v?'↻':'↺';
function wheel(x,teeth=false){
  return (teeth?repeat(12,i=>turn(i*30,x,23,box(x-2,3,4,6,'#af7438','#724327',.5))):'')+
    dot(x,23,teeth?16:18,'#d5aa60')+dot(x,23,12,'#ffe3a4')+
    repeat(3,i=>turn(i*120,x,23,path(`M${x} 23V12`,'#8b5125',3)))+dot(x,23,4,'#663d2e');
}
function belt(q){
  const gear=q.joint==='cogs',x=gear?47:28,y=gear?84:102;
  const ribbon=gear?'':q.joint==='belt'?'M28 5H102M28 41H102':'M36 7L94 39M36 39L94 7';
  return svg(132,68,(ribbon?path(ribbon,'#28534d',3):'')+wheel(x,gear)+wheel(y,gear)+
    print(29,62,q.from,14)+print(101,62,q.to,14),q.from+' to '+q.to+' by '+
    (gear?'meshed gears':q.joint==='belt'?'straight belt':'crossed belt')+'.','drive-train');
}
function drum(rolls,w,first,step,offset=0){
  const center=i=>65+22*clamp(w,i-offset),start=center(first||0);
  const caption=rolls.map(x=>x.label+' peg in column '+(clamp(w,x.peg-offset)+1));
  return svg(58+22*w,38+26*rolls.length,box(54,28,22*w,4+26*rolls.length,'#ebc285')+
    repeat(w,i=>path(`M${65+22*i} 29v${26*rolls.length}`,'#af7639',1))+
    group(rolls,(x,i)=>print(26,50+i*26,x.label,13)+dot(center(x.peg),44+i*26,8,'#805025')+
      dot(center(x.peg)-1,42+i*26,6,'#be7838')+dot(center(x.peg)-2,40+i*26,2,'#fff0b1'))+
    (step?print(start,19,step>0?'→':'←',21,'#773d21')+path(`M${start-5} 23l5 6 5-6Z`,'#8d3e20',1,'#8d3e20'):''),
    caption.join('. ')+(step?'. Starts on column '+(clamp(w,first-offset)+1)+', moving '+(step>0?'right.':'left.'):''),
    'machine-roll');
}
function stacks(q,choice=[]){
  const stack=(name,xs)=>card(name,group(xs,x=>
    `<div class="stack-ticket${choice.includes(x)?' punched-out':''}">${mark(x)}</div>`)+'<div class="feeder"></div>');
  return pair(stack('Left',q.a),stack('Right',q.b));
}
function tape(q){
  const marks={left:'L',right:'R',swap:'⇄',keep:'='};
  return card('Feed strip · notch at left',stamps(q.tape.map(x=>marks[x]))+description(q.tape.join(', '))+
    (q.tape.includes('swap')?legendLine('⇄ Change side','= Same side'):''),'perforation');
}
function holes(xs,type='shade'){
  const names={shade:['light','dark'],bars:['low','high'],change:['still','reverses']};
  return `<span class="fan-lights ${type}" aria-hidden="true">${group(xs,x=>`<i class="fl-${x??'free'}">${x===null?'–':type==='change'&&x?'↕':''}</i>`)}</span>`+
    description((type==='change'?'Changes. ':'')+xs.map(x=>x===null?(type==='shade'?'either':'worn'):names[type][x]).join(', '));
}
function panel(q){
  return pair(card('At rest',holes(q.home)),card('After the run',holes(q.finish)));
}
function sliders(q,choice=[]){
  const bars=group(q.slot,x=>{
    const bent=q.bent.includes(x),gone=choice.includes(x);
    return `<span class="loose-rail ${gone?'punched-out':''}">${svg(36,50,box(4,5,28,42,'#ebc783')+
      path(bent?'M13 42V18l9-8':'M16 42V9','#623c28',5)+dot(16,38,3,'#f0d597'),
      x+(bent?', bent tab':', straight tab'))}${esc(x)}</span>`;
  });
  return card('W · selector rail · E',`<div class="rail-bank">${bars}</div>`);
}
function rack(q,choice=[]){
  const list=shift(q.ring,q.start);
  for(const x of choice){
    const i=list.indexOf(x);
    if(i<0)continue;
    list.push(...list.splice(0,i));list.shift();
  }
  return svg(194,183,dot(97,98,81,'#9b6036')+dot(97,98,78,'#f0cb8b')+dot(97,98,43,'#ad7b40')+
    dot(97,98,38,'#ffeec9')+dot(97,98,9,'#956131')+path('M90 99L105 96','#513826',2)+
    group(list,(name,i)=>{
      const [x,y]=position(i,list.length,61,97,98);
      return print(x,y+4,name,12);
    })+path('M86 3L97 26L108 3Z','#783331',2,'#a9412f'),
    'Pointer, then clockwise. '+list.join(', ')+'.','hook-rack');
}
const dial=q=>card('Pointer travel',stamps(q.grips.map(({shift,step})=>turnMark(shift>0).repeat(step)))+
  description(q.grips.map(g=>g.step+' '+clockwise(g.shift>0)).join(', ')));
const track=i=>'ABCDEF'[i];
function siding(q){
  const cells=group(q.first,(x,i)=>`<div class="car-stop"><b>${track(i)}</b>${mark(x)}${mark(q.result[i])}</div>`);
  return card('Top · before   /   bottom · after',`<div class="rail-bank">${cells}</div>`+
    description('Before. '+q.first.join(', ')+'. After. '+q.result.join(', ')+'.'));
}
const swaps=q=>card('Track switches',stamps(q.commands.map(x=>x?x.map(track).join(' ↔ '):'?')));

export function driveSlip(q,b={}){
  switch(q.art){
    case 'pulleys':return q.belts?card('Drive train',`<div class="overmarks">${group(q.belts,belt)}</div>`):
      card('Driving wheel',line(q.driver,turnMark(q.shaft)+' '+clockwise(q.shaft)));
    case 'barrel':return q.rolls?card('Drum rubbing',drum(q.rolls,b.w)):card('Ratchet mark',line('First column from left',q.zero+1)+
      line('Travel',q.step>0?'Right':'Left'));
    case 'hoppers':return q.tape?tape(q):stacks(q);
    case 'paddles':return q.levers?group(q.levers,x=>card(x.name,holes(x.gates)+holes(x.flips,'change'))):panel(q);
    case 'grilles':return q.rack?group(q.rack,x=>card(x.label,holes(x.slots,'bars'))):
      card('Grilles · in ascent order',group(q.runs,v=>holes(v,'bars')));
    case 'rails':return q.slot?sliders(q):card('Selector',line('At rest',q.start)+line('Return spring',q.spring?'Engaged':'Off'));
    case 'carousel':return q.ring?card('Hook rack',rack(q)):dial(q);
    case 'interchange':return q.first?siding(q):swaps(q);
  }
}
export function driveBench(b,s,[a,z]){
  const selected=s.choice.map(i=>b.options[i].label),badge=x=>mark(x.label,false);
  switch(b.mode){
    case 'pulleys':return desk('Clockwise clutches','Driven wheels only',
      driveSlip(z,b)+driveSlip(a,b),badge,'polished');
    case 'barrel':return desk('Cylinder tabs','Peg order · the seam joins the two ends',
      card('Start · red notch',drum(a.rolls,b.w,z.zero,z.step,s.offset))+
      controls(['turn-disc','Roll left',1],['turn-disc','Roll right',-1]),badge,'polished');
    case 'hoppers':return desk('Press run','Both trays feed from the bottom',
      stacks(a,selected)+tape(z),badge,'press-forms');
    case 'paddles':{
      const arm=name=>a.levers.find(x=>x.name===name);
      const now=selected.reduce((v,x)=>v.map((bit,j)=>bit^arm(x).flips[j]),z.home);
      return desk('Stroke order','Upper windows must match · dash accepts either',
        panel(z)+legendLine('Lower row · ↕ reverses a window'),
        x=>holes(arm(x.label).gates)+holes(arm(x.label).flips,'change'),'lever-tray',live('Windows now',holes(now)));
    }
    case 'grilles':return desk('Lift run','One tray per grille · dash worn away',
      driveSlip(z,b),x=>holes(a.rack.find(t=>t.label===x.label).slots,'bars'),'lever-tray');
    case 'rails':return desk('Withdrawal order','Bent tabs switch ends'+(z.spring?' · spring switches again every time':''),
      driveSlip(z,b)+sliders(a,selected),badge,'polished');
    case 'carousel':return desk('Drop order','One hook per arrow. After a drop the next clockwise hook slides under the pointer.',
      dial(z)+card('Pointer',rack(a,selected)),badge,'polished');
    case 'interchange':return desk('Switch lever','Each switch exchanges the cars on two tracks',
      siding(a)+swaps(z),null,'polished');
  }
}
