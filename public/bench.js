// Movement is simulated at the workbench. This module knows the geometry
// of physical pieces. The server decides whether an arrangement opens them.
import {btn,esc,cap} from './ui.js';
import {icon} from './art.js';
const path={
  Gull:'M1 8Q8 6 12 15Q15 6 23 8Q15 11 12 19Q8 11 1 8Z',
  Oak:'M10 21V17Q2 20 3 13Q0 9 5 7Q4 3 9 4Q12 -1 15 4Q22 3 19 9Q24 13 19 16Q18 20 14 17V21ZM12 17V8M12 14L7 10M12 13L16 9',
  Rose:'M12 6C7 -2 0 8 7 11C-1 16 7 24 12 17C18 24 24 15 17 11C25 7 17 -2 12 6ZM9 11a3 3 0 1 0 6 0a3 3 0 1 0 -6 0',
  Bee:'M8 8Q12 4 16 8V17L12 22L8 17ZM8 8Q1 0 2 11Q2 17 8 14M16 8Q23 0 22 11Q22 17 16 14M10 6L8 2M14 6L16 2M8 11H16M8 15H16',
  Star:'M12 2L15 9L22 9L16 14L19 22L12 17L5 22L8 14L2 9L9 9Z',
  Shell:'M9 21L2 11Q1 5 6 5Q9 1 12 3Q17 1 18 5Q23 5 22 11L15 21Z M10 17L6 6M12 17V4M14 17L18 6M8 18H16',
  Moon:'M20 16Q5 16 11 2C-3 4 0 23 13 22Q18 22 20 16Z',
  Leaf:'M5 19Q-2 5 21 3Q21 23 5 19ZM2 22L16 8M8 15V9M12 12H16',
  Sail:'M2 17H22L18 22H6ZM12 17V2L3 14H12M15 6L21 14H15Z',
  Crown:'M4 16L2 6L8 11L12 3L16 11L22 6L20 16ZM4 19H20',
  Wren:'M2 13L8 14Q11 8 14 6Q19 4 20 9L23 11L19 12Q17 21 7 18L3 21L6 16Z M10 14L14 12M16 9h.4',
  Pear:'M12 7C6 7 10 10 5 14C-3 25 26 25 19 14C15 10 18 7 12 7ZM12 7Q10 1 5 2Q6 6 12 7Q13 3 18 2'
};
export const mark=(name,label=true)=>`<span class="device" ${label?'':'role="img" aria-label="'+esc(name)+'"'}><svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="${path[name]}"/></svg>${label?esc(name):''}</span>`;
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const dirs=['North','East','South','West'];
const tag=(q,body,style='')=>`<div class="fact ${style}"><span class="micro">${q}</span>${body}</div>`;
const list=(data,fn)=>data.map(fn).join('');
const row=(a,b)=>`<div class="manual"><span>${a}</span><b>${b}</b></div>`;
const materials=x=>`<span class="shape-description">${esc(x)}</span>`;
const idAttr=i=>`data-index="${i}"`;
const on=(i,c)=>`data-index="${i}" aria-pressed="${c.includes(i)}"`;
const beads=(xs,cl='')=>`<div class="beads ${cl}">${xs.map(a=>mark(a)).join('')}</div>`;
function grid(w,items,cl=''){
  return `<div class="bench-grid ${cl}" style="--across:${w}">${items.join('')}</div>`;
}
function portrait(cells){
  return grid(3,cells.map(x=>x==='?'?'<span class="unseen" role="img" aria-label="Torn away">·</span>':
    x?mark(x):'<span class="unfilled" role="img" aria-label="Empty"></span>'),'proof-sheet');
}

const heights=['blank','short','medium','long'];
function teeth(values,metal=true){
  const a=metal?14:1,end=a+values.length*11,far=end+3;
  return `<svg class="blade" viewBox="0 0 ${far} 32" aria-hidden="true" stroke="#573b23" stroke-width="1" fill="${metal?'#eab758':'#865934'}">
    <path d="M${a-1} 8H${end}v5H${a-1}Z"/>${metal?'<circle cx="8" cy="10" r="7"/><circle cx="8" cy="10" r="3" fill="#fff5d8"/>':''}
    ${values.map((z,i)=>z?`<path d="M${a+i*11+1} 13v${z*5}h8v-${z*5}"/>`:'').join('')}
    </svg>${materials(values.map(i=>heights[i]).join(', '))}`;
}
function pin(q,w){
  return `<div class="pin-line">${mark(q.mark)}
    <svg viewBox="0 0 ${w*11} 27" aria-hidden="true">
      ${rep(w,i=>`<rect x="${i*11+1}" y="1" width="9" height="22" rx=".7" fill="${i===q.column?'#fcf0cf':'#dbc49c'}" stroke="#81664a" stroke-width=".6"/>
        ${i===q.column?`<rect x="${i*11+2}" y="2" width="7" height="${q.depth*5}" fill="#63381c"/>`:''}`)}
      </svg>${materials('Position '+(q.column+1)+' from left, '+heights[q.depth])}</div>`;
}
// The cut runs through three printed contours. All heights are taken from
// the evidence, including repeated joins. The margin survives on the ends.
function horizon(x,mounted=false){
  const caption=a=>a?a.map(i=>['high','upper middle','lower middle','low'][i]).join(', '):'cream margin';
  const x1=x.left?0:7,x2=x.right?80:73;
  const start=x.left||[2,2,1],end=x.right||[1,0,2],motif=x.label.charCodeAt(0);
  const a=22+start[0]*6,b=22+end[0]*6,c=51+start[1]*6,d=51+end[1]*6;
  const e=79+start[2]*6,f=79+end[2]*6,peak=9+x.ridge*8;
  const base=54+2*x.ridge;
  const pine=(u,h)=>`<path d="M${u} ${base-h}l-6 ${h-7}h3l-5 10h16l-5-10h3Z" fill="#203e3b"/>`;
  const subject=motif%3===0?
    `<path d="M21 ${base+8}v-16h22v16m-15-16v-6h5v6" fill="#f0d4a4"/>
    <path d="M17 ${base-8}l14-12 16 12Z" fill="#8a4429"/><path d="M30 ${base+5}v-10h5v10" fill="#422e27"/>${pine(51,22)}`:
    motif%3===1?pine(27,13)+pine(39,24)+pine(50,16):
    `<path d="M14 ${base-5}Q24 ${base-14} 34 ${base-5}Q48 ${base-15} 62 ${base-5}V65H14Z" fill="#2e5048"/>`;
  const desc='Distant ridge, trees, water. Left: '+caption(x.left)+'. Right: '+caption(x.right)+'.';
  return `<svg aria-hidden="true" class="film" viewBox="0 0 80 112">
    <rect width="80" height="112" fill="#b9cfc6"/>
    <path d="M17 13q5-2 8 2q2-4 7-4M45 9q3-1 6 2q2-3 6-4" fill="none" stroke="#40564e" stroke-width="1"/>
    <path d="M0 ${a}H9L22 ${peak+9}l10 6L48 ${peak}L70 ${b}H80V100H0Z" fill="#617e83"/>
    <path d="M38 ${peak+10}l10-10 11 10-11-5-4 5-1-4Z" fill="#f1e8ca"/>
    <path d="M0 ${c}H10Q24 39 46 49L69 ${d}H80V112H0Z" fill="#3e6257"/>
    ${subject}
    <path d="M0 ${c}H10Q25 ${base} 44 ${base+2}T69 ${d}H80V112H0Z" fill="#24473f"/>
    <path d="M0 ${e}H10Q21 71 36 78L68 ${f}H80V112H0Z" fill="#88ada7"/>
    <path d="M11 99H37m-16-5h18m2 10h18" stroke="#fff3ce" fill="none" stroke-width="1.6"/>
    <path d="M0 0H80V112H0ZM${x1} 5V107H${x2}V5Z" fill="#eedbad" fill-rule="evenodd"/>
    </svg>${mounted?'':materials(desc)}`;
}
const pieces=b=>b.facts.flatMap(x=>x.pieces);
function labels(xs){return xs.map(x=>mark(x)).join('');}
function blockPrint(q){
  const table=['<span></span>',...q.across.map(x=>mark(x))];
  for(const [i,name] of q.down.entries()){
    table.push(mark(name),...q.letters.slice(i*5,i*5+5).map(x=>`<b>${esc(x)}</b>`));
  }
  return grid(6,table,'sorts');
}
const pair=x=>`<div class="print-pair">${x.map(t=>mark(t)).join('')}</div>`;
const zig=(names,parallel,lit)=>{
  const bulbs=names.map(x=>`<span>${mark(x)}<i></i></span>`).join('');
  return `<div class="wires ${parallel?'parallel':'series'}"><div>${bulbs}</div>
    <b class="${lit?'lit':''}">${lit?'Lit':'Dark'}</b></div>`;
};
export function piece(q,b){
  switch(q.t){
    case 'wards':return tag('Pin chart',list(q.rows,x=>pin(x,b?.options[0].teeth.length||q.rows.length*2)));
    case 'comb':return tag(q.end==='bow'?'Handle end':'Tip end',teeth(q.heights,false),'attr');
    case 'glint':return tag('Light · '+dirs[q.side],mark(q.mark),'attr rubbing');
    case 'slidePhoto':return tag('Torn print',portrait(q.cells));
    case 'horizon':return b?'':tag('Contact print',q.pieces.map(x=>`<span class="photocopy">${horizon(x)}${esc(x.label)}</span>`).join(''));
    case 'pleats':return tag('Folds · doubled in half',q.moves.map(s=>`<div class="crease"><b>${({left:'→',right:'←',top:'↓',bottom:'↑'})[s]}</b>${cap(s)} edge in</div>`).join(''));
    case 'punch':return tag('Through all layers',grid(q.width,Array.from({length:q.width*q.height},(_,j)=>
      q.holes.includes(j)?'<span role="img" aria-label="Hole">●</span>':'<span role="img" aria-label="Plain">·</span>'),'punch'));
    case 'stepsIn':case 'stepsOut':return tag(q.t==='stepsIn'?'First print':'Last print',`<b>${esc(q.tile)}</b>`,'attr');
    case 'walk':return tag('Mail round · one door per step',
      (q.first?row('Facing at start',q.first):'')+`<div class="directions">${q.steps.map(x=>`<span>${x==='back'?'Turn around':esc(cap(x))}${['up','down'].includes(x)?' stairs':''}</span>`).join('')}</div>`+
      (q.last?row('Facing at finish',q.last):'')+(q.steps.some(x=>['up','down'].includes(x))?'<small>Straight flights · bearing unchanged</small>':''));
    case 'arrival':return tag('Arrival',esc(q.at));
    case 'warp':case 'weft':return tag(q.t==='warp'?'Frame · top row':'Hem · bottom row',beads(q.threads));
    case 'chute':return b?'':tag('Intake',beads(q.queue));
    case 'loads':return tag('Delivery docket',beads(q.sent));
    case 'cloth':return tag('Ribbon',grid(q.cloth[0].length,q.cloth.flat().map(x=>`<b>${esc(x)}</b>`),'cloth'));
    case 'stitch':return tag('Stitch sample',row('Knot',`${q.bottom?'Bottom':'Top'} row · ${q.start+1} from left`)+
      row('Next rows',q.turns.map(j=>(j<0?'←':'→').repeat(Math.abs(j))).join(' · ')));
    case 'sorts':return tag('Type drawer',blockPrint(q));
    case 'ornaments':return tag(q.mirror?'Mirror proof · columns reflected':'Proof · face up',
      `<div class="proof-dir">${q.back?'← Right to left':'Left to right →'}</div><div class="proof-pairs">${q.symbols.map(pair).join('')}</div>`);
    case 'balance':return tag('Weight slip',`<div class="pan"><div>${labels(q.pan)}</div><b>${q.grams} g</b></div>`);
    case 'charges':return tag('Rate card',list(q.charges,x=>row(esc(x.place),x.rate+' p')));
    case 'envelope':return tag('Envelope',row('To',esc(q.band))+row('Handling',q.fee+' p')+row('Prepaid',q.prepaid+' p'));
    case 'adjacent':return tag('Neighbouring seats',row(esc(q.a),esc(q.b))+(q.clockwise?`<small>Clockwise from ${esc(q.a)} to ${esc(q.b)}</small>`:''),'attr');
    case 'subscription':return tag('Receipt · staff collection',row(q.group.map(esc).join(' · '),q.entries+' paid'));
    case 'testRig':return tag(q.parallel?'Parallel test':'Series test',zig(q.lamps,q.parallel,q.lit));
    case 'transfer':return tag(esc(q.face)+' · '+(q.trace==='upper'?'top face':'underside'),mark(q.imprint)+' <small>contact print</small>','attr');
    case 'firstShift':return tag('Opening shift',list(q.posts,x=>row(esc(x.desk),esc(x.person))));
    case 'reliefs':return tag('Exchanges',list(q.swaps,x=>row(x.by==='desks'?'Posts':'Staff',x.pair.map(esc).join(' ↔ '))));
    default:return '';
  }
}
function slide(b,choice){
  const cells=b.start.slice();
  for(const i of choice){
    const index=cells.indexOf(b.options[i].label),space=cells.indexOf(null);
    [cells[index],cells[space]]=[null,cells[index]];
  }
  return cells;
}
function chute(b,choice){
  const queue=b.facts.find(x=>x.t==='chute').queue.slice(),side=[],out=[];
  for(const i of choice){
    const op=b.options[i].op;
    if(op==='through')out.push(queue.shift());
    if(op==='push')side.unshift(queue.shift());
    if(op==='pop')out.push(side.shift());
  }
  return {queue,side,out};
}
const near=(w,a,b)=>Math.abs(a%w-b%w)+Math.abs(Math.floor(a/w)-Math.floor(b/w))===1;
export function canMove(b,choice,i){
  if(choice.length>=48)return false;
  if(b.mode==='sorter'){
    const {queue,side}=chute(b,choice);
    const op=b.options[i].op;
    return op==='pop'?side.length>0:queue.length>0&&(op==='through'||side.length<b.capacity);
  }
  if(b.mode==='slider'){
    const pos=slide(b,choice);
    return near(b.width,pos.indexOf(null),pos.indexOf(b.options[i].label));
  }
  if(b.mode==='sweep'&&choice.length){
    const from=b.options[choice.at(-1)],dest=b.options[i];
    return Math.abs(from.x-dest.x)+Math.abs(from.y-dest.y)===1;
  }
  return true;
}
function orderMarks(b,choice){
  const a=b.facts.find(x=>x.t==='warp').threads.slice();
  const lines=[a.slice()];
  for(const i of choice){
    const t=b.options[i].slot;
    [a[t],a[t+1]]=[a[t+1],a[t]];lines.push(a.slice());
  }
  return lines;
}
function loom(b,choice){
  const lines=orderMarks(b,choice),end=lines.at(-1),cols=end.length;
  const colors=['#e5b15b','#cf765a','#94c2af','#f7e5ae','#85aed1','#d18aab'];
  // The frame holds every crossing from the start. Keep the combs in
  // place while the loose lengths of thread become crossings.
  const step=14,h=25+step*b.options.length,free=11+step*(b.options.length-choice.length);
  const threads=lines[0].map((name,i)=>{
    const d=lines.map((row,k)=>(k?'L':'M')+(row.indexOf(name)*40+20)+' '+(10+k*step)).join(' ')+'v'+free;
    return `<path stroke="#281b14" d="${d}" stroke-width="8"/><path stroke="${colors[i]}" stroke-width="5.5" d="${d}"/>`;
  }).join('');
  return `<div class="loom"><svg aria-hidden="true" viewBox="0 0 ${cols*40} ${h}" stroke-linecap="round" fill="none">${threads}</svg>
    ${beads(end,'spun')}</div>`;
}
function walkMap(b,selected){
  const rooms=b.options;
  const multi=rooms.some(o=>o.z>0);
  const height=Math.max(...rooms.map(a=>a.y))+1,width=Math.max(...rooms.map(a=>a.x))+1;
  return `<div class="north">${icon('up',16)} North</div>`+[0,...(multi?[1]:[])].map(z=>{
    const tabs=list(rooms,(q,i)=>{
      if(q.z!==z)return '';
      let links='',names=[],stairs='';
      for(const name of q.doors){
        const end=rooms.find(x=>x.label===name);
        if(end.z!==q.z){
          stairs=z?'Stairs down':'Stairs up';names.push(stairs+' to '+name);
        }else{
          const d=q.x===end.x?(q.y>end.y?0:2):q.x>end.x?3:1;
          names.push(dirs[d]+' to '+name);links+=`<i class="exit ${'nesw'[d]}"></i>`;
        }
      }
      return btn('pick',links+esc(q.label)+(stairs?`<small>${stairs}</small>`:''),
        'map-room'+(selected.includes(i)?' here':''),`${on(i,selected)} style="grid-column:${q.x+1};grid-row:${q.y+1}" aria-label="${esc(q.label+'. '+names.join('. '))}"`);
    });
    return (multi?`<small>${z?'Upper':'Ground'} floor</small>`:'')+`<div class="plan-grid filing" style="--w:${width};--h:${height}">${tabs}</div>`;
  }).join('');
}
function tileBoard(b,choice){
  const sweep=b.mode==='sweep',n=b.width||4;
  const cells=Array.from({length:n*n},(_,i)=>{
    const label='ABCD'[i%n]+(Math.floor(i/n)+1),index=b.options.findIndex(x=>x.label===label);
    if(index===-1)return '<span class="na" role="img" aria-label="'+label+', covered"></span>';
    const j=choice.indexOf(index);
    const rank=sweep&&j>=0?`<i>${j+1}</i>`:'';
    return btn('pick',label+rank,'sq'+(j>=0?' on':''),on(index,choice));
  });
  return grid(n,cells,sweep?'boards':'perforation');
}
const rail=(name,data,w)=>`<div class="rail-label">${name}</div>${grid(w,Array.from({length:w},(_,i)=>data[i]?mark(data[i]):'<span class="vacant"></span>'),'rail') }`;
function sorting(b,choice){
  const {queue,side,out}=chute(b,choice),n=queue.length+side.length+out.length;
  const panel=rail('Incoming →',queue,n)+rail('Pocket · top first',side,b.capacity)+rail('Sent →',out,n);
  const controls=list(b.options,(x,i)=>btn('pick',esc(x.label),'outline',idAttr(i)+(canMove(b,choice,i)?'':' disabled')));
  return `<div class="enamel">${panel}</div><div class="train">${controls}</div>`;
}
function puzzleBox(b,choice){
  const cells=slide(b,choice).map(name=>{
    if(name===null)return '<span class="unfilled" role="img" aria-label="Empty"></span>';
    const i=b.options.findIndex(x=>x.label===name);
    return btn('pick',mark(name),'move',idAttr(i)+(canMove(b,choice,i)?'':' disabled'));
  });
  return grid(b.width,cells,'sliding');
}
function pane(b,o,s){
  switch(b.mode){
    case 'ward':case 'split':return teeth(o.teeth)+`<b>${esc(o.label)}</b>`;
    case 'rake':{
      const side=s.side??o.cuts.findIndex(Boolean);
      return `<span class="plaquette" style="--light:${Math.max(0,side)*90}deg"><strong>${esc(o.label)}</strong>
        ${list(o.cuts,(name,j)=>name?`<span class="reflection r${j} ${j===side?'bright':''}"><span class="visually-hidden">${dirs[j]}</span>${mark(name,false)}</span>`:'')}</span>${o.cuts.some(Boolean)?materials(o.cuts.map((name,i)=>name?dirs[i]+' · '+name:'').filter(Boolean).join(', ')):''}`;
    }
    case 'panorama':return horizon(pieces(b).find(x=>x.label===o.label))+`<b>${esc(o.label)}</b>`;
    case 'postage':return `<span class="stamp">${icon('star',15)}${esc(o.label)}</span>`;
    case 'braid':return `<b>${esc(o.label)} comb</b><span>${o.slot+1} ↔ ${o.slot+2}</span>${mark(o.peg)}`;
    case 'circuit':return mark(o.label);
    case 'chain':case 'credit':case 'relief':return `<b>${esc(o.label)}</b><small>${esc(o.job)}</small>${o.seal?mark(o.seal):''}`;
    default:return `<b>${esc(o.label)}</b>`;
  }
}
function mounted(b,choice){
  return `<div class="mounted">${rep(b.count,j=>{
    const label=b.options[choice[j]]?.label;
    return label?btn('remove',horizon(pieces(b).find(x=>x.label===label),true),'developed',idAttr(j)+' aria-label="Remove '+esc(label)+'"'):'<span></span>';
  })}</div>`;
}
export function machinery(b,s){
  const {choice}=s;
  if(b.mode==='docket')return walkMap(b,choice);
  if(b.mode==='fold'||b.mode==='sweep')return tileBoard(b,choice);
  if(b.mode==='slider')return puzzleBox(b,choice);
  if(b.mode==='sorter')return sorting(b,choice);
  if(!['ward','split','rake','panorama','braid','postage','circuit','chain','credit','relief','ribbon','typecase','table','scale'].includes(b.mode))return '';
  let top='';
  if(b.mode==='rake'){
    top=`<div class="lamps">${dirs.map((x,i)=>btn('sample',icon('bulb',14)+x,'outline',`data-index="${i}" aria-pressed="${i===s.side}"`)).join('')}</div>`;
  }
  if(b.mode==='panorama')top=mounted(b,choice);
  if(b.mode==='braid')top=loom(b,choice);
  const choices=list(b.options,(o,i)=>{
    const j=choice.indexOf(i),rank=b.selection==='series'&&j!==-1?`<span class="rank">${j+1}</span>`:'';
    return btn('pick',pane(b,o,s)+rank,'opt'+(j!==-1?' on':''),on(i,choice));
  });
  return top+`<div class="options">${choices}</div>`;
}
