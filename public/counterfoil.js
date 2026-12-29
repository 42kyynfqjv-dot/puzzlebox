import {esc} from './ui.js';

// One impression straddles both pieces. Cut the same drawing along the
// same irregular line, then put the two pieces down slightly out of true.
function mark(kind,date){
  if(kind==='ink')return `<g transform="translate(79 0) scale(.5 1)" stroke="#114d60" stroke-linecap="round" fill="none">
    <path d="M119 59C146 32 159 94 199 55M127 73C135 62 142 63 164 74" stroke-width="3"/>
    <path d="M119 60C144 19 172 91 207 49M121 62C145 42 148 71 166 71"/>
    <circle cx="198" cy="54" r="4" fill="#104558"/></g>`;
  if(kind==='wax')return `<g fill="#a5412a" stroke="#733425">
    <path d="M136 47Q142 34 159 37T182 44Q186 58 184 67T174 83Q163 87 151 81T137 73Q129 56 136 47Z"/>
    <circle cx="158" cy="59" r="20" stroke-width="2"/><circle cx="158" cy="59" r="16" stroke="#e2805d"/>
    <path d="M148 59L158 49L168 59L158 69Z" stroke="#edaa73" fill="#792218"/></g>`;
  if(kind==='edge')return `<path d="M122 85H194M127 88H190M128 91H184M138 95H178"
    fill="none" stroke="#375548" stroke-width="1.2" stroke-dasharray="2 2"/>`;
  const dated=kind==='date';
  return `<g fill="${dated?'#225951':'#a5412a'}" stroke="${dated?'#225951':'#a5412a'}" transform="rotate(-11 158 59)">
    <circle cx="158" cy="59" r="24" stroke-width="2" fill="none"/>
    <circle cx="158" cy="59" r="20" stroke-width="1" stroke-dasharray="1.2 2" fill="none"/>
    <path d="M135 50H181M135 68H181" fill="none"/>
    <text x="158" y="63" text-anchor="middle" stroke="none" font-size="10" font-weight="800">${dated?esc(date.split(' ').slice(0,2).join(' ')):'FILED'}</text>
    <path d="M154 42L158 38L162 42L158 46ZM154 75L158 71L162 75L158 79Z" stroke="none"/></g>`;
}
export function counterfoil(q,date){
  const {by,record,bag}=q;
  const seam=q.mark==='edge'?'M143 6L148 16L142 27L149 32L145 38L152 41L150 45L158 51L154 63L166 69L157 73L165 84L162 91L180 101L179 114':
    'M156 6L160 15L156 19L158 31L155 35L159 44L153 49L161 57L157 68L162 73L156 77L159 88L156 91L160 104L158 114';
  const halves=[seam+'H12L9 108V62Q21 59 9 51V9L16 6Z',seam+'H299L307 108V63Q293 57 307 50V12L301 6Z'];
  const words=[record,bag];
  const pieces=halves.map((d,i)=>`<g class="stub-${i}" transform="${i?'translate(3 2) rotate(1 160 60)':'translate(-3 -1) rotate(-1.4 156 60)'}">
    <clipPath id="claim-${i}"><path d="${d}"/></clipPath>
    <path d="${d}" fill="${i?'#f6e3b8':'#fcebc9'}" stroke="#bc8e53" stroke-width="1"/>
    <g clip-path="url(#claim-${i})">
      <rect x="19" y="14" width="278" height="91" fill="none" stroke="#965132" stroke-width="1.1"/>
      <path d="M19 35H297M19 38H297M29 69H120M196 69H285" stroke="#965132" stroke-width=".8"/>
      <g transform="translate(${i?239:77} 0)" text-anchor="middle" fill="#283d34">
        <text font-size="11" y="29" letter-spacing=".8" font-weight="780"> ${i?'COLLECTION':'COUNTERFOIL'}</text>
        <text y="59" font-family="var(--serif)" font-size="${words[i].length>14?'12':'14'}" textLength="${Math.min(101,words[i].length*7.7)}"
          lengthAdjust="spacingAndGlyphs" font-weight="660">${esc(words[i])}</text>
        <text y="94" font-size="25" font-weight="660" font-family="var(--pen)" transform="rotate(-5 0 90)">${esc(by)}</text>
      </g>
      ${mark(q.mark,date)}
      <path d="M117 5L112 118" stroke="#bc8e53" stroke-width=".65" opacity=".45"/>
    </g><path d="${seam}" fill="none" stroke="#fff6df" stroke-width="1.4"/>
    </g>`).join('');
  return `<svg viewBox="0 0 316 123" class="claim-stubs" role="img" aria-label="${esc(by+' · '+record+' · '+bag)}">${pieces}</svg>`;
}
