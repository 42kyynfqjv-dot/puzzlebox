// Stamps are drawn as seen from the photographer's side. This module
// never indexes the stamps by their position on the north-up drawer bank.
import {esc,cap} from './ui.js';
const engraving={
  Clock:'M5 14a9 9 0 1 1 18 0a9 9 0 1 1-18 0M14 8v6l4 2M10 3h8',
  Fern:'M6 25Q12 14 19 3M10 19Q9 13 5 13Q5 19 10 19ZM10 19Q16 14 21 17Q16 21 10 19M13 13Q8 10 10 6Q14 8 13 13M14 13Q20 7 23 10Q22 13 14 13M17 7L16 4',
  Bench:'M5 15V6h18v9M5 10h18M3 15h22v3H3ZM7 18l-1 5M21 18l1 5',
  Sofa:'M6 12V7Q14 3 22 7v5M7 17H21V12Q25 9 25 14V21H3V14Q3 9 7 12ZM6 21v2M22 21v2M14 7v9',
  Gate:'M3 23V6l2-2 2 2v17M21 23V6l2-2 2 2v17M7 9q7 5 14 0M7 20h14M11 11v9M17 11v9',
  Bust:'M8 24h12M10 23l1-4-6-2Q6 14 12 13l-3-6 4-4h5l3 5-2 4h-3v2l6 3-5 2 1 4',
  Desk:'M3 9h22v3H3ZM6 12v11M22 12v11M14 12v8h8M14 16h8M9 7h7M13 6l4-3',
  Bird:'M3 10l6 4Q12 17 15 10Q19 4 22 10l3 1-4 2Q18 23 8 18l-5 2 2-5ZM13 19v4M11 23h5',
  Lamp:'M5 15L10 5h8l5 10ZM14 15v7M10 23h8M19 16v3',
  Bell:'M5 20q3-3 3-8Q9 6 14 6Q20 6 20 13Q20 17 23 20ZM12 22q2 4 4 0M13 3h2',
  Vase:'M9 4h10l-2 5q10 6 1 15h-8Q1 15 11 9ZM9 12q5 3 10 0M9 18q5 3 10 0',
  Sign:'M13 23V13M13 6V3M5 6h15l4 4-4 4H5ZM10 23h7M9 10h8',
  Tree:'M13 24v-8M9 24h10M10 19Q1 18 6 11Q4 7 10 7Q13 0 18 6Q24 5 22 11Q27 19 17 19M13 17l-3-5M14 15l4-5',
  Arch:'M3 24V12a11 11 0 0 1 22 0v12H20V12a6 6 0 0 0-12 0v12ZM3 13h5M20 13h5M12 4v3M16 4v3',
  Door:'M5 24V4h18v20M9 24V8h10v16M16 16h1M3 24h22',
  Rail:'M3 7h22M3 18h22M6 6v17M22 6v17M11 7v11M17 7v11'
};
export function contactPrint(q){
  const ink=q.offset?'One stamp to the '+(q.offset===1?'right':'left')+' of':'Level with';
  return `<div class="fact contact-print"><span class="micro">${cap(esc(q.side))} rim · looking in</span>
    <div class="stamps">${q.line.map(name=>`<span>
      <svg viewBox="0 0 28 28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${engraving[name]}"/></svg>
      <b>${esc(name)}</b></span>`).join('')}</div>
    <span class="margin-note">Pencil line · ${ink.toLowerCase()} the <b>${esc(q.landmark)}</b></span>
  </div>`;
}

// A tracing and the player's assembly sit on one gauge, keeping true
// scale even when the two casts have different numbers of impressions.
// No slot is compared with the answer here.
const heights=['gap','short','medium','long'];
function profile(series,front,back,active,cut,paper){
  const width=series.length*28+18;
  const wax=series.map((d,i)=>`<path d="M${12+i*28} 9v${d*8}h20V9" fill="#875134"/>`).join('');
  const joined=series.map((_,i)=>{
    const a=front[i]||0,b=back[i]||0;
    return `<g transform="translate(${12+i*28} 49)">
      ${a?`<path d="M0 0v${a*8}h${b?10:20}V0" fill="#d18d30"/>`:''}
      ${b?`<path d="M20 0v${b*8}h-${a?10:20}V0" fill="#578889"/>`:''}
      ${a&&b?'<path d="M3 3l14 14M17 3L3 17" stroke-width="3" stroke="#56241d"/>':''}
    </g>`;
  }).join('');
  const description=series.map((_,i)=>[front[i],back[i]].filter(Boolean).map(h=>heights[h]).join(' plus ')||'gap');
  return `<svg viewBox="0 0 ${width} ${paper?38:80}" aria-hidden="true" stroke="#57381d" stroke-width="1.3" stroke-linejoin="round">
    ${series.map((_,i)=>`<path d="M${8+i*28} 5v72" stroke="#ba9474" stroke-dasharray="3 3"/>`).join('')}
    <rect x="6" y="3" width="${width-12}" height="6" rx="2" fill="#ae7143"/>${wax}
    <path d="M${8+cut*28} 3l-2 8 4 8-3 9 2 6" stroke="#995c39" fill="none" stroke-dasharray="3 2"/>
    ${paper?'':`<rect x="6" y="43" width="${width-12}" height="6" rx="2" fill="${active?'#f4bf62':'none'}" stroke-dasharray="${active?'none':'3 3'}"/>${joined}`}
  </svg><span class="shape-description">Wax, handle to tip · ${series.map(x=>heights[x]).join(', ')}.
    ${paper?'':active?'In the slots · '+description.join(', ')+'.':'Two empty slots.'}</span>`;
}
export function cast(b,state,paper=false){
  const first=b.facts.find(x=>x.end==='bow').heights;
  const end=b.facts.find(x=>x.end==='tip').heights;
  const [a=[],back=[]]=state.choice.map(i=>b.options[i].teeth);
  const second=b.flip?back.slice().reverse():back;
  return `<div class="fact key-cast${paper?' wax-only':''}">
    <div class="gauge"><span>Handle</span><span>Wax cast</span><span>Tip</span></div>
    ${profile(first.concat(end),a,second,state.choice.length,first.length,paper)}
    ${paper?'':`<div class="gauge blades">${[0,1].map(i=>`<span>${esc(b.options[state.choice[i]]?.label|| (i?'Rear slot':'Front slot'))} ${i&&b.flip?'←':'→'}</span>`).join('')}</div>`}
  </div>`;
}
