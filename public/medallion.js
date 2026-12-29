// The client receives one finished plate only after the player opens
// the wrapping. Keep drawing commands data-only and colours local.
const pigment={
  gold:'#eeb550',foil:'#ffda82',dark:'#46302a',red:'#b34433',ochre:'#b76a33',
  wood:'#87452a',coral:'#f08152',cream:'#ffedbe',ivory:'#fffbdf',mint:'#b5d0ab',
  glass:'#80cac0',leaf:'#5a8c54',blue:'#467696',steel:'#a4b7b5',grey:'#768d90',
  navy:'#294963',dust:'#cbab85',plum:'#823e55',teal:'#25786b',clay:'#d48255',
  black:'#213030',lilac:'#c49aaf',brown:'#a05734',green:'#2c6552',sky:'#a9cfd6'
};
const pen={
  ink:['#42291e',1.85],thin:['#623b28',1.1],light:['#fff6ce',1.95],
  edge:['#42291e',6.6],braid:['#efb759',3.4],silver:['#bcc8bf',3.4],
  thread:['#be4635',3.4],string:['#fce6b2',3.4],engrave:['#ffe9ad',1.1]
};
export function medallion(layers){
  if(!Array.isArray(layers)||!layers.length||layers.length>70)return '';
  let lines='';
  for(const pair of layers){
    if(!Array.isArray(pair)||pair.length!==2)return '';
    const [t,d]=pair;
    if(typeof t!=='string'||typeof d!=='string'||d.length>1800||
        !/^M[\dMmLlHhVvZzQqTtAaCsSc,. -]+$/.test(d))return '';
    if(Object.hasOwn(pigment,t))lines+='<path d="'+d+'" fill="'+pigment[t]+'"/>';
    else if(Object.hasOwn(pen,t)){
      const [color,width]=pen[t];
      lines+='<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+width+'"/>';
    }else return '';
  }
  return `<svg class="intaglio" aria-hidden="true" viewBox="-14 -14 128 128" fill-rule="evenodd">
    <circle cx="50" cy="50" r="62.7" fill="#173e3d" stroke="#ffe2a0" stroke-width="1.5"/>
    <circle cx="50" cy="50" r="59.7" fill="none" stroke="#d4a052" stroke-width="1.6" stroke-dasharray="1.5 3.7"/>
    <circle cx="50" cy="50" r="56" fill="#f7e2ae" stroke="#e9ac54" stroke-width="1.2"/>
    <circle cx="50" cy="50" r="53.7" fill="#ffedc4" stroke="#b8864e" stroke-width=".6"/>
    <path d="M7 63Q50 51 93 63Q79 96 50 96T7 63" fill="#edd399" opacity=".56"/>
    <ellipse cx="50" cy="80" rx="27" ry="4" fill="#98643c" opacity=".26"/>
    <g stroke="#402b20" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.75">${lines}</g>
  </svg>`;
}
