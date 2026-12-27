import {icon} from './art.js';
import {btn,esc,cap} from './ui.js';
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const dirs=['North','East','South','West'];
const lettering='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const svg=(w,body,cl='')=>`<svg viewBox="0 0 ${w} ${w}" aria-hidden="true" class="${cl}">${body}</svg>`;
const spin=(x,angle,body)=>`<g transform="rotate(${angle} ${x} ${x})">${body}</g>`;
const dot=(x,y,r,fill,stroke='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`;
const caption=(x,y,size,text,color='#392f21')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${color}">${esc(text)}</text>`;
const line=(d,color,width)=>`<path d="${d}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" fill="none"/>`;
const concealed=x=>`<span class="shape-description">${esc(x)}</span>`;

export function basePlate(option,visible) {
  const {stamp,enamel,rim}=option.details||{};
  const mark={
    anchor:'M32 27V49M16 36Q17 46 32 49Q47 46 48 36M23 32H41M32 27a5 5 0 1 1 .5 0',
    leaf:'M17 46Q9 16 48 17Q50 48 17 46ZM14 49L38 26',
    star:'M32 14L37 27L51 28L40 37L43 50L32 42L21 50L24 37L13 28L27 27Z',
    sun:'M32 22a10 10 0 1 1 -.1 0M32 19V14M32 45V50M19 32H14M45 32H50M22 22L19 19M42 42L45 45M22 42L18 46M42 22L46 18'
  };
  let plate=dot(32,32,31,'#cd9246','#6a4525')+dot(32,32,29,'#ebc984','#b87b32');
  if(!visible) {
    plate+=dot(32,32,27,'#aa926b')+many(47,i=>dot(9+(i*31%47),9+(i*i*13%47),i%3+.85,i%2?'#dfc39799':'#61402b44'))+
      line('M14 35L31 18M39 43L49 33M27 50L45 22','#ffe4b7',2.6);
  } else {
    if(rim!=='plain') plate+=many(rim==='beaded'?20:12,i=>spin(32,i*(rim==='beaded'?18:30),
      dot(32,5,rim==='beaded'?1.9:4,rim==='beaded'?'#79502f':'#ffe4a5','#8f5b28')));
    plate+=dot(32,32,22,{red:'#933732',green:'#235848',blue:'#264d77'}[enamel],'#79491d')+line(mark[stamp],'#ffdda7',2.8);
  }
  const name=visible?cap(stamp)+' · '+rim+' rim · '+enamel:'Dusty base';
  return svg(64,plate,'plate')+`<b>${esc(option.label)}</b><small>${esc(name)}</small>`;
}

function fragment(tile,describe) {
  const [t,r,b,l]=tile.sides;
  const points=(codes,horizontal,fixed,reverse)=>{
    if(!codes) return '';
    const joints=codes.map((v,i)=>{
      const p=Math.round(10+80*(i+1)/(codes.length+1));
      return horizontal?p+','+(fixed+v*8):(fixed+v*8)+','+p;
    });
    return (reverse?joints.reverse():joints).join(' ');
  };
  const outline=`10,10 ${points(t,true,10)} 90,10 ${points(r,false,90)} 90,90 ${points(b,true,90,true)} 10,90 ${points(l,false,10,true)}`;
  const shape=svg(100,`<polygon points="${outline}" fill="#ffefbf" stroke="#8e5435" stroke-width="1.6"/>`+
    dot(50,50,21,'#efd9a5','#caa763')+dot(50,50,17,'none','#caa763')+
    caption(50,58,23,tile.label,'#754329')+line('M26 73H73M31 78H68','#b39b63',1.6),'quarter');
  const explanation=tile.sides.map((xs,i)=>{
    const directions=i%2?['left','flat','right']:['up','flat','down'];
    return dirs[i]+' edge '+(xs?xs.map(x=>directions[x+1]).join(', '):'straight');
  }).join('. ');
  return shape+(describe?concealed(tile.label+'. '+explanation):'');
}
export function postcardOption(b,label) {
  return fragment(b.facts.flatMap(q=>q.tiles).find(t=>t.label===label),true)+`<b>${esc(label)}</b>`;
}
export function postcard(b,choice) {
  const tiles=b.facts.flatMap(q=>q.tiles);
  return `<div class="card-bed">${many(4,i=>{
    const o=b.options[choice[i]];
    if(!o) return `<span>${b.slots[i]}</span>`;
    const panel=tiles.find(t=>t.label===o.label);
    return btn('remove',fragment(panel,false),'placed',`data-index="${i}" aria-label="Remove ${esc(panel.label)}"`);
  })}</div>`;
}

export function clockFace(stamp) {
  const [h,m]=stamp.split(':').map(Number);
  return svg(80,dot(40,40,38,'#d7a456','#834623')+dot(40,40,34,'#fff2ce','#744427')+
    many(12,i=>spin(40,30*i,line('M40 10V14','#443a28',1.8)))+
    spin(40,30*h+m/2,line('M40 43V23','#21443d',4))+
    spin(40,6*m,line('M40 44V16','#754429',2.4))+dot(40,40,3,'#bd6836'),'slip-clock');
}

export function letterWheel(board,offset) {
  const {outside,inside}=board.facts.find(q=>q.t==='alignment');
  const code=board.facts.find(q=>q.t==='codedLabel');
  const ring=lettering.slice(offset)+lettering.slice(0,offset);
  const cipher=[...code.text],window=cipher.map(letter=>ring[lettering.indexOf(letter)]);
  const step=360/26;
  const fig=svg(246,dot(123,123,121,'#c18a41','#70411e')+dot(123,123,117,'#edc683','#744b31')+
    dot(123,123,94,'#184b49','#643d26')+dot(123,123,70,'#ebc481','#8c6131')+
    dot(123,123,65,'#f0d9a3','#a77b3c')+
    many(26,i=>spin(123,i*step,
      (lettering[i]===outside?`<rect x="112" y="6" width="22" height="45" rx="5" fill="#883729"/>`:'')+
      caption(123,23,14,lettering[i],lettering[i]===outside?'#fff7d3':'#573820')+
      caption(123,46,14,ring[i],'#fff3d4')+line('M135 8L133 16','#b08047',1)))+
    caption(123,99,11,'OUTER  /  INNER','#704625')+caption(123,134,28,outside+' → '+ring[lettering.indexOf(outside)],'#274a41')+
    dot(123,158,7,'#ba7f33','#956023')+line('M120 160L126 156','#653f1d',2),'cipher-ring');
  const readout=`<div class="wheel-window"><span>${code.reverse?'←':'→'}</span><div><b>${code.text}</b><span>${window.join('')}</span></div><span>${code.reverse?'←':'→'}</span></div>`;
  return `<div class="fact rotor">
    <div class="micro">Brass tab · Outer ${outside} to inner ${inside}</div>
    ${fig}
    <div class="turn-row">
      ${btn('crank',icon('back',18),'outline square','aria-label="Turn inner ring left" data-index="1"')}
      <span aria-live="polite">${outside} to ${ring[lettering.indexOf(outside)]}</span>
      ${btn('crank',icon('arrow',18),'outline square','aria-label="Turn inner ring right" data-index="-1"')}
    </div>${readout}<small>Read the lower line ${code.reverse?'right to left':'left to right'}.</small>
  </div>`;
}

export function floorTabs(b,state) {
  const cols=Math.max(...b.options.map(x=>x.x))+1;
  const rows=Math.max(...b.options.map(x=>x.y))+1;
  return `<div class="north">${icon('up',15)} North</div><div class="plan-grid filing" style="--w:${cols};--h:${rows}">${b.options.map((o,i)=>{
    const on=state.choice.includes(i);
    const exits=o.doors.map(name=>{
      const p=b.options.find(x=>x.label===name);
      return (p.x===o.x?p.y>o.y?2:0:p.x>o.x?1:3);
    });
    const access=exits.map((d,j)=>dirs[d]+' to '+o.doors[j]).join('. ');
    const gaps=exits.map(d=>`<i class="exit ${'nesw'[d]}"></i>`).join('');
    return btn('pick',gaps+'<b>'+esc(o.label)+'</b>','map-room'+(on?' here':''),
      `style="grid-row:${o.y+1};grid-column:${o.x+1}" data-index="${i}" aria-pressed="${on}" aria-label="${esc(o.label+'. '+access)}"`);
  }).join('')}</div>`;
}


// Simulate just the connected section visible from the sender. A sealed
// path is still checked by the server when a player sends the capsule.
export function tubeBoard(b,choice) {
  const {cols:w,rows:h}=b;
  const channels=b.options.map((o,i)=>[choice[i],(choice[i]+(o.straight?2:1))%4]);
  const input=b.facts.find(q=>q.start),active=new Set();
  let current=input.cell,enter=input.side;
  while(channels[current]?.includes(enter)&&!active.has(current)) {
    active.add(current);
    const leaving=channels[current].find(x=>x!==enter);
    if((leaving===3&&current%w===0)||(leaving===1&&current%w===w-1)) break;
    current+=[-w,1,w,-1][leaving];
    enter=(leaving+2)%4;
  }
  const arrows=['↓','←','↑','→'];
  const tiles=b.options.map((o,i)=>{
    const lit=active.has(i);
    const d=o.straight?'M50 0V100':'M50 0V24Q50 50 76 50H100';
    const port=b.facts.find(q=>q.cell===i);
    const tip=port?(port.start?'Sender':'Receiver')+' on '+dirs[port.side]:'';
    const tag=port?`<i class="air-port port-${port.side} ${port.start?'inlet':''}">${arrows[(port.side+(port.start?0:2))%4]}</i>`:'';
    const graphic=spin(50,choice[i]*90,
      line(d,'#312720',34)+line(d,lit?'#9fd4bd':'#c4823d',28)+line(d,lit?'#38877a':'#f0bd72',18)+
      line(d,lit?'#c0ead6':'#8d542e',5)+
      many(2,j=>spin(50,j*(o.straight?180:90),
        '<path d="M33 4H67V13H33Z" fill="#cea15d" stroke="#543f2a" stroke-width="2"/>')))+
      dot(14,84,11,'#fbe2b1')+caption(14,88,11,o.label);
    const joins=channels[i].map(d=>dirs[d]).join(' to ');
    return btn('pick',svg(100,graphic)+tag,'pipe'+(lit?' pressurised':''),
      `data-index="${i}" aria-label="${o.label}. ${joins}. ${tip} ${lit?'Connected to sender. ':''}Turn clockwise."`);
  }).join('');
  return `<div class="tube-bed"><div class="tubes" style="--cols:${w};--rows:${h}">${tiles}</div></div>
    <p class="muted tiny">The green section is connected to the sender. Tap a tile again to keep turning.</p>`;
}

export function keyRoute(board,choice) {
  const spares=board.facts.find(q=>q.t==='spares').rows;
  const hand=new Set([board.facts.find(q=>q.t==='firstKey').key]);
  let warning='';
  for(const i of choice) {
    const drawer=board.options[i];
    if(!hand.has(drawer.lock)) {
      warning='The '+drawer.label+' drawer needs the '+drawer.lock+' key.';
      break;
    }
    const key=spares.find(x=>x.label===drawer.label).key;
    if(key) hand.add(key);
  }
  return `<div class="key-hand" aria-live="polite">${icon('key',16)} ${[...hand].map(esc).join(' · ')}${warning?'<small>'+esc(warning)+'</small>':''}</div>`;
}
