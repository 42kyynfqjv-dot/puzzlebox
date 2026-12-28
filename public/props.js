import {basePlate,postcardOption,postcard,tubeBoard,clockFace,floorTabs,letterWheel,keyRoute} from './workshop.js';
import {icon} from './art.js';
import {btn,esc,cap,frame} from './ui.js';
import {piece,machinery,canMove} from './bench.js';
import {contactPrint,cast} from './workprints.js';
import {study,header,fittings,rubbing} from './fieldwork.js';
import {legend} from './legends.js';
const series=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const words=xs=>xs.map(esc).join(' or ');
const alternatives=xs=>xs.length<3?xs.map(esc).join(' and '):xs.slice(0,-1).map(esc).join(', ')+', and '+esc(xs.at(-1));
const dirs=['North','East','South','West'],rel=['Straight','Right','Turn back','Left'];
const glyphs=['↑','→','↓','←'];
const hues={Brass:'#d99c3a',Copper:'#c3714e',Steel:'#96a9aa',blue:'#2d6682',grey:'#607676',cream:'#f9daab',red:'#a94031',green:'#285741'};
const dep=['','short','medium','long'];
const labelOf=xs=>xs.map(x=>x===null?'worn':dep[x]).join(', ');
const row=(text,cl='')=>`<div class="fact ${cl}">${text}</div>`;
const small=text=>`<span class="micro">${text}</span>`;
const item=(title,body,cl='')=>row(small(title)+body,cl);
const desc=text=>`<span class="shape-description">${esc(text)}</span>`;
function keyShape(cut,rev=false,metal='Brass',bow='Round',ribbon='') {
  const teeth=rev?[...cut].reverse():cut;
  const len=teeth.length,tip=43+len*14;
  const fill=metal?hues[metal]:'#654732';
  const head=({Round:'M36 21A15 15 0 1 0 6 21A15 15 0 0 0 36 21Z',
    Oval:'M38 21A17 12 0 1 0 4 21A17 12 0 0 0 38 21Z',
    Square:'M7 7H35V35H7Z',Diamond:'M3 21L21 4 39 21 21 38Z'})[bow];
  return `<svg viewBox="0 0 ${tip+6} 53" class="key-shape" aria-hidden="true">
    <g transform="${rev?'translate('+(tip+5)+' 0) scale(-1 1)':''}" fill="${fill}" stroke="#51321f" stroke-width="1.55" stroke-linejoin="round">
    <rect x="25" y="17" height="8" width="${tip-25}" rx="2"/>
    ${metal?`<path d="${head}"/><circle cx="21" cy="21" r="7" fill="#fff4d5"/>`:
      '<path d="M27 17l-3 2 3 3-2 3" fill="#f2ecd6"/><path d="M19 21H3l6-6M3 21l6 6" fill="none" stroke-width="2.4"/>'}
    <path d="M36 19H${tip-2}" stroke="#ffe6ae" stroke-width="1"/>
    ${teeth.map((z,i)=>z===null?`<rect x="${43+i*14}" y="26" width="10" height="25" fill="none" stroke-dasharray="2 2"/>`:`<path d="M${43+i*14} 24v${z*8}h10v-${z*8}"/>`).join('')}
    ${ribbon?`<path d="M16 18Q3 12 7 2L21 9L17 19" fill="${hues[ribbon]}"/>`:''}
    </g></svg>${metal?'':`<span class="cast-side">${rev?'Tip · Handle →':'← Handle · tip'}</span>`}${desc((rev?'Handle right. ':'Handle left. ')+'From the handle, '+labelOf(teeth))}`;
}
function torn(top,bottom,text,label='') {
  function edge(arr,base) {
    if(!arr) return '0,'+base+' 260,'+base;
    const pts=arr.map((v,i)=>Math.round(260*(i+1)/(arr.length+1))+','+(base+v*9));
    return '0,'+base+' '+pts.join(' ')+' 260,'+base;
  }
  const edgeDescription=x=>x?x.map(d=>['up','flat','down'][d+1]).join(', '):'straight';
  return `<div class="slip"><svg aria-hidden="true" viewBox="0 0 260 78" preserveAspectRatio="none"><polygon points="${edge(top,12)} ${edge(bottom,66).split(' ').reverse().join(' ')}" fill="#ffefd0" stroke="#926441" stroke-width="1.6"/></svg>
     <span>${label?`<b>${label}</b>`:''}${esc(text)}</span></div>${desc('Top '+edgeDescription(top)+'. Bottom '+edgeDescription(bottom)+'.')}`;
}
function prettyFact(q,state,b) {
  switch(q.t) {
    case 'firstKey':return item('On your key ring',icon('key',20)+' <b>'+esc(q.key)+'</b>');
    case 'spares':return item('Spare-key register',q.rows.map(x=>`<div class="manual"><b>${esc(x.label)} drawer</b> ${x.key?esc(x.key)+' key':'Record'}</div>`).join(''));
    case 'maker':return row('<b>'+cap(esc(q.field))+'</b> · alike','attr');
    case 'quarters':return '';
    case 'visits':return item(q.arrival?'Arrivals':'Departures',q.rows.map(r=>`<div class="manual"><b>${esc(r.person)}</b><span>${esc(r.mark)}</span></div>`).join(''));
    case 'footsteps':return item('Doorway log',`<div class="directions">${q.route.map(i=>'<span>'+glyphs[i]+' '+dirs[i]+'</span>').join('')}</div>`);
    case 'destination':return item('Finished in','<b>'+esc(q.room)+'</b>');
    case 'nozzle':return item(q.start?'Sender':'Receiver','<b>'+q.tile+' · '+dirs[q.side]+'</b>','attr');
    case 'jobDuration':return item('Copying log',q.work+' minutes of work'+(q.rest?', plus a '+q.rest+' minute break.':'. No breaks.'));
    case 'clockDrift':return item('Workroom clock',q.drift?Math.abs(q.drift)+' minutes '+(q.drift>0?'fast.':'slow.'):'Keeps perfect time.');
    case 'attribute': {
      const names={bow:'Handle shape',metal:'Metal',ribbon:'Ribbon',seal:'Tag stamp',edge:'Edge',grain:'Grain',sound:'Tap',hinge:'Hinge'};
      const text=q.negative?'Anything except '+words(q.values):cap(words(q.values));
      return item(names[q.field],`<strong>${text}</strong>`,'attr');
    }
    case 'rubbing': return item(q.material,keyShape(q.shape,q.rev,null),'print');
    case 'hooks':return q.locks.map(h=>item(esc(h.slot),keyShape(h.shape,h.rev,null),'print')).join('');
    case 'layers':return item('Cutaway · outside to inside',q.layers.map((x,i)=>`<span class="layer ${state.choice.length>i?'lifted':''}">${hardware(x.shape)}${esc(cap(x.feature))}</span>`).join(''));
    case 'manual':return item('Repair card',q.guide.map(x=>`<div class="manual"><b>${esc(x.tool)}</b> ${esc(cap(x.task))}</div>`).join(''));
    case 'overlaps':return q.pairs.map(p=>row(`<div class="pile"><b>${esc(p.top)}</b> over <b>${esc(p.bottom)}</b></div>`,'attr')).join('');
    case 'edge':return item(q.side==='top'?'Lower piece':'Upper piece',torn(q.side==='top'?q.shape:null,q.side==='bottom'?q.shape:null,q.text),'torn-card');
    case 'scraps':return '';
    case 'post':return row(`<b>${esc(q.person)}</b> ${q.excluded?'was not at '+words(q.places):'was at '+words(q.places)}.`);
    case 'claim':return row(`<b>${esc(q.speaker)}</b> &nbsp; “${q.excluded?'It wasn’t ':'It was '}${words(q.who)}.”`);
    case 'neighbour':return row(`<b>${esc(q.a)}</b> was ${q.adjacent?'immediately ':''}to the ${q.right?'right':'left'} of <b>${esc(q.b)}</b>.`);
    case 'drawing': {
      const rotation=q.name==='Original plan'?(state.rotation||0):0;
      const blocks=q.blocks.map(p=>{
        let {x,y}=p;
        for(let i=0;i<rotation;i++) [x,y]=[q.n-1-y,x];
        return {x,y};
      });
      const dr=(q.turns+rotation)%4;
      return item(q.name,`<div class="drawing-title">N ${glyphs[dr]} ${b&&q.name==='Original plan'?btn('rotate',icon('restart',15)+' Rotate','outline compact'):''}</div>
        <div class="mini-grid" style="--n:${q.n}">${series(q.n*q.n,i=>{
          const wall=blocks.some(p=>p.x===i%q.n&&p.y===Math.floor(i/q.n));
          return `<span class="${wall?'wall':''}" aria-label="Row ${1+Math.floor(i/q.n)}, column ${i%q.n+1} ${wall?'wall':'open'}" role="img"></span>`;
        })}</div>`,'drawing');
    }
    case 'landmarks':return '';
    case 'steps':return item('Walking note',`<div class="directions">${q.dirs.map((x,i)=>`<span class="${state.trail.length>i+1?'walked':''}">${x.relative?rel[x.dir]:dirs[x.dir]}</span>`).join('')}</div>`);
    case 'view':return b?.inscription?contactPrint(q):item('View from the '+q.side,`<div class="landmarks">${q.line.map(mark=>`<b>${esc(mark)}</b>`).join('')}</div>
      <div>${q.offset?'One place to the '+(q.offset===1?'right':'left')+' of':'Directly in front of'} the <b>${esc(q.landmark)}</b>.</div>`);
    case 'before':return row(`“${esc(q.a)}” comes ${q.together?'immediately ':''}<b>${q.after?'after':'before'}</b> “${esc(q.b)}”.`);
    case 'between':return row(`“${esc(q.middle)}” fits <b>directly between</b> “${esc(q.start)}” and “${esc(q.end)}”, in that order.`);
    case 'linkage':return q.links.map(x=>row(`<b>${esc(x.label)}</b> moves ${alternatives(x.moves)}.`)).join('');
    case 'socket':return item(q.name,`<b class="socket">${joint(q.shape,q.start)} ${cap(q.shape)}</b>`,'attr');
    case 'index':return item('Stock index',`<div class="index">${q.rows.map(row=>`<div>${row.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`).join('')}</div>`);
    case 'reading':return item('Clerk’s notation','Initials · '+(q.index?'second':'first')+' column · '+(q.reverse?'↑ bottom up':'↓ top down'));
    case 'codebook':return item('Phrase book',q.rows.map(x=>`<div class="manual">${esc(x.phrase)} <b>${esc(x.label)}</b></div>`).join(''));
    case 'wire':return item('Wire · '+(q.reverse?'last sent first':'first sent first'),`<span class="telegram">${q.message.map(esc).join(' / ')}</span>`);
    case 'stencil':case 'type':return '';
    case 'opening':return item('Opening stock',`<b>${q.opening} ${esc(q.unit)}</b>`,'attr');
    case 'changes':return item('Store movements',q.changes.map(x=>`<div class="manual">${x.sign>0?'Received':'Issued'} <b>${x.packs===1?x.amount:x.packs+' packs of '+x.amount}</b></div>`).join(''));
    case 'tare':return item('Packing docket','Empty packet · '+q.empty+' g'+(q.extra?'<br>Wax seal · '+q.extra+' g':''),'attr');
    case 'contents':return item('Contents',q.units+' samples · '+q.each+' g each','attr');
    case 'gross':return item('Loaded cart',`<b>${q.load} kg</b>`,'attr');
    case 'cart':return item('Empty cart',`<b>${q.tare} kg</b>`,'attr');
    default:return piece(q,b);
  }
}
function joint(shape,pin=false) {
  const paths={round:'M19 10A9 9 0 1 1 1 10A9 9 0 1 1 19 10Z',square:'M2 2H18V18H2Z',
    star:'M10 0L13 7L20 7L14 12L16 20L10 15L3 20L6 12L0 7H7Z',oval:'M1 10A9 6 0 1 1 19 10A9 6 0 1 1 1 10Z',
    cross:'M7 1H13V7H19V13H13V19H7V13H1V7H7Z',diamond:'M10 1L19 10L10 19L1 10Z',
    flat:'M1 7H19V13H1Z',fork:'M1 2H6V12H14V2H19V18H1Z',hex:'M5 2H15L20 10L15 18H5L0 10Z'};
  return `<svg viewBox="-2 -2 24 24" width="22" height="22" aria-hidden="true"><path d="${paths[shape]}" fill="${pin?'#ddae57':'#384340'}" stroke="#53422b" stroke-width="1.5"/></svg>`;
}
function hardware(shape) {
  const paths={socket:'M5 1H15V18H5ZM5 5L15 3M5 9L15 7M5 13L15 11M5 17L15 15',stud:'M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10ZM6 14L14 6',loop:'M4 16V9A6 6 0 1 1 16 9V16M1 16H19',dust:'M2 5L8 6M12 7L18 5M9 11h3M3 12L5 17H15L17 12',pin:'M5 8H15L14 4H6ZM10 9V18',seam:'M5 3H9V17H5M15 3H11V17H15',tab:'M4 3H13L17 7V17H4ZM13 3V8H17'};
  return `<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="${paths[shape]}" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>`;
}
function stencil(b,state) {
  const {cells}=b.facts.find(q=>q.t==='type'), {w,holes,flip}=b.facts.find(q=>q.t==='stencil');
  const turned=!!state.flipped;
  const text=`<div class="letter-grid" style="--w:${w}">${cells.flat().map((v,i)=>{
    const j=holes[Math.floor(i/w)],hole=turned?w-j-1:j;
    return `<span class="${state.covered&&i%w!==hole?'masked':''}">${esc(v)}</span>`;
  }).join('')}</div>`;
  const mask=`<div class="letter-grid" style="--w:${w}">${cells.flat().map((v,i)=>{
    const j=holes[Math.floor(i/w)],hole=turned?w-j-1:j;
    return `<span class="${i%w===hole?'':'masked'}">${i%w===hole?'○':''}</span>`;
  }).join('')}</div>`;
  return `<div class="stencils"><div>${small('◆ Type sheet')}${text}</div><div>${small(flip!==turned?'Stencil ◆':'◆ Stencil')}${mask}</div></div>
    <div class="inline-actions">${btn('flip',icon('restart',16)+' Turn over','outline')}${btn('overlay',state.covered?'Separate':'Overlay','outline')}</div>`;
}
function optionsBody(b,o,i,state) {
  const label=`<b>${esc(o.label)}</b>`;
  switch(b.mode) {
    case 'cupboard':return '<span class="knob"></span>'+label+'<small>'+icon('lock',14)+' '+esc(o.lock)+'</small>';
    case 'dust':return basePlate(o,!!o.details);
    case 'postcard':return postcardOption(b,o.label);
    case 'clockwork':return clockFace(o.label)+label;
    case 'certify':return label+Object.entries(o.details).map(([k,v])=>'<small>'+cap(esc(k))+' · '+cap(esc(v))+'</small>').join('');
    case 'imprint':case 'ring':case 'register':return keyShape(o.cut,false,o.metal,o.bow,o.ribbon||'')+label+
      (b.mode==='register'?`<small>${esc(o.metal)} · ${esc(o.bow)}<br>${cap(esc(o.ribbon))} ribbon · ${esc(o.seal)} stamp</small>`:'');
    case 'carbon':case 'tear': {
      const slip=b.facts.flatMap(q=>q.slips).find(s=>s.label===o.label);
      return b.mode==='tear'?torn(slip.top,slip.bottom,slip.text,slip.label):`<span class="carbon-line">${label}<span>${esc(slip.text)}</span></span>`;
    }
    case 'patch':return torn(o.top,o.bottom,o.text,o.label);
    case 'hollow':return `<span class="knob"></span>${label}${o.sound?`<small>${cap(o.sound)} tap · ${o.edge} edge<br>Hinge ${o.hinge} · Grain ${o.grain}</small>`:'<small>Wood panel</small>'}`;
    case 'relay':return `<span class="part">${joint(o.input)}${label}${joint(o.output,true)}</span><small>${cap(o.input)} → ${cap(o.output)}</small>`;
    case 'latches':return `<span class="lever"></span>${label}`;
    case 'weigh':case 'freight':return `${label}<strong>${o.weight} ${b.mode==='weigh'?'g':'kg'}</strong>`;
    case 'ledger':return `${label}<small>${esc(b.unit)}</small>`;
    case 'procedure':return `<span class="steel-pin"></span>${label}`;
    case 'toolkit':return `${toolIcon(o.label)}${label}`;
    default:return label;
  }
}
function toolIcon(label) {
  const body={Coin:'M30 20A14 14 0 1 1 2 20A14 14 0 1 1 30 20ZM25 20A9 9 0 1 1 7 20A9 9 0 1 1 25 20Z',
    Magnet:'M3 5H11V24A5 5 0 0 0 21 24V5H29V24A13 13 0 0 1 3 24ZM3 13H11M21 13H29',
    Hook:'M13 16L14 11Q15 1 21 2Q31 2 28 11L26 13L25 8Q23 4 20 7L17 17M11 16H19L14 37H6Z',
    Brush:'M9 2L10 15H22L23 2ZM10 15V21H22V15M13 21V36H19V21M14 3V12M18 3V9',
    Wedge:'M4 26L27 8V28L4 33ZM4 26L20 6L27 8M10 26L23 19',Tweezers:'M6 37L11 6Q15 0 21 6L26 37L21 33L18 8H14L12 33ZM11 10H21',
    Handle:'M10 15Q-1 12 8 4H24Q33 12 22 15H19V35H13V15ZM13 21H19M13 27H19M13 31H19'};
  return `<svg viewBox="0 0 32 40" width="32" height="40" aria-hidden="true"><path d="${body[label]}" fill="#d9a353" stroke="#654225" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
}
function mapGrid(b,s) {
  const marks=b.facts.find(q=>q.t==='landmarks')?.spots||[];
  const cells=[...b.options].sort((a,b)=>a.y-b.y||a.x-b.x);
  return `<div class="north">${icon('up',14)} North</div><div class="answer-grid" style="--n:${b.size}">${cells.map(p=>{
    const i=b.options.indexOf(p);
    const spot=marks.find(m=>m.x===p.x&&m.y===p.y);
    const on=s.choice.includes(i);
    const steps=s.trail.map((a,j)=>a===i?j+1:0).filter(Boolean);
    return btn('pick',`<b>${p.label}</b>${spot?`<small>${esc(spot.name)}</small>`:''}${steps.length?`<span class="path-step">${steps.at(-1)}</span>`:''}`,
      'square-cell'+(on?' on':'')+(steps.length?' marked':''),`data-index="${i}" aria-pressed="${on}"`);
  }).join('')}</div>`;
}
function lockView(b,state) {
  const links=b.facts.flatMap(x=>x.links);
  return `<div class="bolts">${b.options.map(o=>{
    const shut=state.choice.reduce((v,i)=>links.find(l=>l.label===b.options[i].label).moves.includes(o.label)?!v:v,b.shut.includes(o.label));
    return `<span class="bolt ${shut?'shut':''}"><i></i><b>${esc(o.label)}</b><small>${shut?'Shut':'Open'}</small></span>`;
  }).join('')}</div>`;
}
function scratchpad(b,state) {
  const columns=b.posts||b.hooks||b.options.map(x=>x.label);
  const rows=b.options.map(o=>o.label);
  const grid=rows.map((name,r)=>`<span>${esc(name)}</span>${columns.map((col,j)=>{
    const v=state.notes[r+'-'+j]||0,label=['blank','excluded','possible'][v];
    return btn('mark',['·','×','✓'][v],'memo m'+v,`data-id="${r}-${j}" aria-label="${esc(name+' and '+col+', '+label)}"`);
  }).join('')}`).join('');
  return `<details class="pencil" ${state.openNotes?'open':''}><summary>${icon('edit',16)} Pencil grid</summary><p class="muted">Tap to mark ×, ✓ or blank. These notes are just for you.</p><div class="notes-grid" style="--n:${columns.length}"><span></span>${columns.map(x=>`<span class="notes-column">${esc(x)}</span>`).join('')}${grid}</div></details>`;
}
function arrangement(b,state) {
  const {choice}=state;
  return `<div class="sequence">
    ${series(b.count,j=>{
      const selected=choice[j]!==undefined;
      const part=selected&&b.mode==='relay'?b.options[choice[j]]:null;
      const label=part?`<span class="joint-pair">${joint(part.input)}${joint(part.output,true)}</span>`:b.slots?esc(b.slots[j]):j+1;
      return `<div class="slot ${selected?'filled':''}"><small>${label}</small>${selected?btn('remove',esc(b.options[choice[j]].label)+icon('close',13),'remove',`data-index="${j}" aria-label="Remove ${esc(b.options[choice[j]].label)}"`):'—'}</div>`;
    })}
    </div>`;
}
export function fresh(b) {
  return {dial:0,offset:0,choice:b?.selection==='turns'?b.options.map(o=>o.angle):[],notes:{},trail:[],tapped:new Set(),
    rotation:0,feedback:'',openNotes:false,covered:false,flipped:false,describe:false};
}
function boardOptions(b,state){
  const {choice}=state;
  if(b.mode==='tubes')return tubeBoard(b,choice);
  if(b.mode==='porter')return floorTabs(b,state);
  if(['missing','trail','sight'].includes(b.mode))return mapGrid(b,state);
  return machinery(b,state)||`<div class="options">${b.options.map((o,i)=>{
    const slot=choice.indexOf(i),on=slot!==-1;
    const rank=on&&b.selection==='series'?`<span class="rank">${slot+1}</span>`:'';
    return btn('pick',optionsBody(b,o,i,state)+rank,'opt '+(on?'on':''),`data-index="${i}" aria-pressed="${on}"`);
  }).join('')}</div>`;
}
export function puzzle(game,spot,state) {
  const b=spot.board,{choice}=state,seriesOn=b.selection==='series',trail=b.selection==='trail';
  const separate=b.facts.every(q=>q.time&&q.place);
  const form=study(b,state);
  const printed=form?form.body:b.mode==='split'?cast(b,state):separate?[...b.facts].sort((a,b)=>a.time.localeCompare(b.time)).map(q=>exhibitCard(q)).join(''):
    b.mode==='wheel'?letterWheel(b,state.dial):b.mode==='stencil'?stencil(b,state):b.facts.map(q=>prettyFact(q,state,b)).join('');
  const hook=b.mode==='alibi'?'<div class="visits"><b>Earlier</b> '+b.signals.map(esc).join(' → ')+' <b>Later</b></div>':
    b.hooks?`<div class="hook-row">${b.hooks.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`:'';
  const facts=`<div class="evidence">${form?header(b,form):legend(b)}${b.inscription?`<p class="inscription">${esc(b.inscription)}</p>`:''}${hook}<div class="facts">${printed}</div>
    ${form?.columnsForNotes?scratchpad({...b,posts:form.columnsForNotes},state):['roster','dispute','hooks'].includes(b.mode)?scratchpad(b,state):''}</div>`;
  const ready=b.mode==='alley'?choice.length>1:form?.limit?choice.length===form.limit:['split','dust'].includes(b.mode)?choice.length===2:b.mode==='rake'?choice.length&&b.options[choice[0]].cuts.some(Boolean):
    b.selection==='set'||trail?choice.length>0:choice.length===b.count;
  const options=form?fittings(b,state,form):boardOptions(b,state);
  const visuals=b.mode==='rake'||(facts+options).includes('shape-description');
  const describe=visuals?btn('describe',icon('eye',16)+(state.describe?' Hide details':' Text details'),'link desc-toggle',
    `aria-pressed="${state.describe}"`):'';
  const tools=`<div class="work-top">${describe}
    <span>${(trail||b.mode==='alley'||b.mode==='sweep'||b.mode==='trail')?btn('undo',icon('undo',15)+' Undo','link',choice.length?'':'disabled'):''}
    ${b.selection!=='one'||b.mode==='trail'||form?.reset?btn('reset',icon('restart',15)+' Reset','link'):''}</span></div>`;
  const input=form?.noSlots?'':b.mode==='postcard'?postcard(b,choice):
    seriesOn&&!['panorama','sweep','braid'].includes(b.mode)?arrangement(b,state):'';
  const work=`<div class="work">${tools}${input}
    ${b.mode==='cupboard'?keyRoute(b,choice):''}
    ${b.mode==='latches'?lockView(b,state):''}${options}</div>`;
  const feedback=state.feedback?`<div class="retry" role="alert">${esc(state.feedback)}</div>`:'';
  const status=b.selection==='turns'?'':b.mode==='alley'?choice.length+(choice.length===1?' stone':' stones'):seriesOn?`${choice.length} / ${b.count}`:trail?choice.length+' moves':
    choice.map(i=>esc(b.options[i].label)).join(' · ');
  const body=`<div class="puzzle ${form?'ink-board ':''}prop-${b.mode} ${state.describe?'describe':''}">
    <div class="tabletop ${printed?'':'solo'}">${facts}${work}</div></div>`;
  const controls=`<div class="attempt">${feedback}<div class="apply">
      ${btn('hint',icon('bulb',17)+' Hint','outline')}<span class="readout" aria-live="polite">${status}</span>
      ${btn('submit',esc(b.action)+' '+icon('arrow',17),'primary',ready?'':'disabled')}</div></div>`;
  return frame(esc(spot.name),body,{style:'puzzle-wrap',right:btn('journal',icon('book',18),'square','aria-label="Journal"')+btn('bag',icon('bag',18),'square','aria-label="Bag"')})+controls;
}
export function choose(b,state,i) {
  const {choice}=state;
  state.feedback='';
  if(b.selection==='turns'){
    state.choice[i]=(choice[i]+1)%(b.options[i].straight?2:4);
    return;
  }
  if(b.selection==='trail'){
    if(canMove(b,choice,i))choice.push(i);
    else state.feedback=choice.length>=48?'End of the roll. Reset or undo some moves.':'It sticks.';
    return;
  }
  if(b.mode==='trail'){
    if(state.trail.at(-1)===i)state.trail.pop();
    else state.trail.push(i);
    if(state.trail.length>32)state.trail.shift();
    state.choice=state.trail.slice(-1);return;
  }
  if(b.mode==='alley'){
    const cell=b.options[i].cell,at=b.options[choice.at(-1)]?.cell;
    const gap=at===undefined?0:Math.abs(cell%b.w-at%b.w)+Math.abs(Math.floor(cell/b.w)-Math.floor(at/b.w));
    if(choice.includes(i))choice.splice(choice.indexOf(i));
    else if(gap>1)state.feedback='The wheels cannot cross that gap.';
    else choice.push(i);
    return;
  }
  if(b.mode==='sweep'){
    if(choice.at(-1)===i)choice.pop();
    else if(choice.includes(i))state.feedback='That board is wet.';
    else if(!canMove(b,choice,i))state.feedback='That board is out of reach.';
    else choice.push(i);
    return;
  }
  if(choice.includes(i))choice.splice(choice.indexOf(i),1);
  else if(b.selection==='one')state.choice=[i];
  else if(b.mode==='washes'&&choice.length===b.dyes.length)state.feedback='All the layers are in.';
  else if(['powder','lantern','insets'].includes(b.mode)&&choice.length===2)state.feedback='The two slots are full.';
  else if(b.mode==='split'&&choice.length===2)state.feedback='Both slots are full.';
  else if(b.mode==='dust'&&choice.length===2)state.feedback='There is room for two bookends.';
  else if(b.selection==='set'||choice.length<b.count)choice.push(i);
  else state.feedback='All the slots are full.';
}

// The same physical exhibit appears in the journal, in the discovery envelope
// and on the last worktable. Only records the player has found reach this view.
export function exhibitCard(q,stamped=true) {
  if (!q) return '';
  let content='';
  const stamp=stamped?small(esc(q.time)+' · '+esc(q.place)):'';
  switch(q.t) {
    case 'entryMark': content=`A delivery tied in <b>${esc(q.value)}</b> ribbon.`;break;
    case 'crosswalk':content=`<div class="manual"><b>${esc(q.left)}</b> → <b>${esc(q.right)}</b></div>${q.rows.map(x=>`<div class="manual"><span>${cap(x.from)}</span><span>${cap(x.to)}</span></div>`).join('')}`;break;
    case 'loanTrace':content=`The lender was ${q.negative?'<b>not</b> ':''}at ${words(q.places)}.<div class="index-rows">${q.rows.map(x=>`<div class="manual"><b>${esc(x.person)}</b><span>${esc(x.post)}</span></div>`).join('')}</div>`;break;
    case 'conceal':content=`The tin went into a drawer under the <b>${esc(q.label)}</b> mark.`;break;
    case 'swap':content=`Exchanged the drawers in the <b>${esc(q.a)}</b> and <b>${esc(q.b)}</b> frames.`;break;
    case 'caseMark':content=`<b>${cap(esc(q.field))}</b> · ${q.negative?'Anything except ':''}${words(q.values)}`;break;
  }
  return `<div class="exhibit">${stamp}${content}</div>`;
}


// Backs of folded paper strips. The short printer marks on them are the
// same ones visible when they are spread out, in the order they were found.
function bundledPaper(q) {
  const n=q.marks.length,h=45+18*n;
  const sheets=q.marks.map((a,i)=>`<g transform="translate(18 ${9+i*18}) rotate(${i%2?2:-2} 90 15)">
    <path d="M0 0H172V30${q.torn?'l-17 -2 -18 3 -29 -2 -15 2 -20 -1 -15 -2 -15 2 -23 1 -20 -2':'H0'}Z" fill="${i%2?'#fee9b8':'#fff3d5'}" stroke="#835137"/>
    <path d="M24 7h62m-62 5h86m-86 5h76" stroke="#b8976d"/>
    <text x="7" y="13" font-size="11" font-family="serif" fill="#673527">${esc(a)}</text>
    <path d="M122 0l19 30h31V0Z" fill="#d9b580"/><path d="M122 0l19 30V0Z" fill="#ecd4a3" stroke="#835137"/>
  </g>`).join('');
  return row(`<svg viewBox="0 0 210 ${h}" style="display:block;width:100%;max-width:240px;margin:auto"
    role="img" aria-label="Folded strips marked ${q.marks.map(esc).join(', ')}">
    ${sheets}<path d="M129 5L131 ${h-18}M133 5L134 ${h-18}" stroke="#975831" stroke-width="1.6"/>
    <path d="M131 36q18 -14 17 -4q0 5 -16 5q-23 -13 -17 -3q4 6 16 3l-9 14m10 -14l8 12"
      stroke="#773a1d" stroke-width="1.8" fill="none"/>
  </svg><p>The writing faces inwards.</p>`);
}

// A player may inspect a single recovered artefact before obtaining the rest.
// These views use exactly the facts held in the bag, never an unopened board.
export function evidence(itemData) {
  const state=fresh();
  const both=itemData.facts.filter(q=>q.t==='comb').length===2;
  const rows=itemData.facts.map(q=>{
    if(q.t==='field')return rubbing(q,itemData.measure);
    if(q.t==='comb'&&both)return q.end==='bow'?cast(itemData,state,true):'';
    if(q.t==='view'&&itemData.returnNote)return contactPrint(q);
    if(q.t==='bundle')return bundledPaper(q);
    if(q.t==='stub')return row('A row of perforations runs through the edge of the stamp.');
    if(q.t==='initials')return item('Signed on the fold',esc(q.person));
    if(q.time&&q.place) return exhibitCard(q);
    if(q.t==='quarters') return row(q.tiles.map(tile=>postcardOption({facts:[q]},tile.label)).join(''),'fragment-list');
    if(q.t==='scraps') return q.slips.map(s=>Object.hasOwn(s,'top')?row(torn(s.top,s.bottom,s.text,s.label)):
      row(`<span class="carbon-line"><b>${s.label}</b> ${esc(s.text)}</span>`)).join('');
    if(q.t==='landmarks') return item('Landmarks',q.spots.map(x=>`<div class="manual"><b>${esc(x.name)}</b> ${'ABCDE'[x.x]}${x.y+1}</div>`).join(''));
    if(q.t==='alignment') return item('Letter match','Outer '+q.outside+' → inner '+q.inside);
    if(q.t==='codedLabel') return item('Coded label',q.text+' · '+(q.reverse?'Right to left':'Left to right'));
    if(q.t==='type'||q.t==='stencil') {
      const stencil=q.t==='stencil';
      const w=stencil?q.w:q.cells[0].length;
      const cells=stencil?q.holes.flatMap(hole=>Array.from({length:w},(_,i)=>i===hole?'○':'')):q.cells.flat();
      return item(!stencil?'◆ Type sheet':q.flip?'Stencil ◆':'◆ Stencil',`<div class="letter-grid" style="--w:${w}">${cells.map(c=>`<span class="${c?'':'masked'}">${c}</span>`).join('')}</div>`);
    }
    return prettyFact(q,state,null);
  });
  const contents=rows.join('');
  const describe=contents.includes('shape-description')?'<details class="show-shapes"><summary>Describe shapes</summary></details>':'';
  return `<div class="read-evidence">${describe}<div class="facts bag-facts">${contents}</div></div>`;
}
