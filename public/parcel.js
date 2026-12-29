import {wrappings} from './wrappings.js';
import {postalDie} from './postmarks.js';
import {esc} from './ui.js';
import {repeat,box,dot,path,turn} from './mount.js';

// The closing drawing uses the outer packing and the same fastener
// described at intake. No package metadata is needed on the opening screen.
const dark='#593820',brass='#ddab51',shine='#ffe49c',ivory='#fff0c7';
const stroke=(d,c=dark,w=2)=>path(d,c,w);
const fill=(d,c)=>path(d,dark,1.9,c);
const tab=(x,y)=>box(x,y,22,25,brass,dark,3)+box(x+3,y+2,16,9,shine,dark,2)+dot(x+11,y+18,3,dark);
function tag(x,y,seal){
  return `<g transform="translate(${x} ${y}) rotate(-8)">
    ${fill('M0 10L10 0H40V27H10L0 17Z',ivory)+dot(8,14,2,brass)+stroke('M15 8h18M15 14h16M15 20h12','#8a6244',1.3)}
    ${seal?dot(35,21,8,'#a23929')+path('M30 20l4 4 6-7',shine,1.8):''}</g>`;
}
function crate(face,band,strap){
  return fill('M25 45L49 26H163L184 45V111L166 130H40L25 112Z',face)+
    fill('M25 45H184V108L166 129H41L25 112Z',band)+
    box(24,43,161,71,face,dark,6)+box(22,40,165,32,face,dark,5)+stroke('M28 44H179',shine,2)+
    stroke('M28 77H181','#73462d',2)+[47,144].map(x=>fill(`M${x} 113V41l12-15h16l-10 15v72z`,strap)+
      stroke(`M${x+3} 109V43l10-15`,ivory,1)).join('')+tab(94,61);
}
function parcel(){
  return fill('M13 49L132 22L195 48V99L74 130L13 104Z','#c18947')+
    fill('M13 49L132 22L195 48L74 79Z','#efca7f')+fill('M74 79L195 48V99L74 130Z','#dba95a')+
    stroke('M15 52L42 82L70 79M15 102L42 82L72 122','#8c5b31',1.8)+
    fill('M63 38L81 34L143 61V112L125 117V66Z','#20504e')+
    repeat(6,i=>stroke(`M125 ${68+i*9}l17 -4`,ivory,3.2))+
    repeat(6,i=>stroke(`M${66+i*10} ${39+i*4.5}l12 -3`,ivory,3.2))+tag(82,86,true);
}
function sack(cloth,cord){
  const bag='M76 45L61 21Q77 14 95 22Q111 30 137 17L128 46Q168 73 165 108Q164 135 103 132Q42 134 42 105Q41 76 76 45Z';
  const bow='M74 44Q111 54 132 45M74 50Q106 60 132 50M104 52Q67 13 64 43Q65 65 104 52Q148 27 149 49Q140 66 104 52L78 84M104 52L124 92';
  return fill(bag,cloth)+stroke('M85 25L93 42M118 25L112 42M85 56Q71 67 66 84M123 55Q139 73 137 84M106 59L111 78','#845636',2)+
    stroke(bow,dark,6)+stroke(bow,cord,3.5)+tag(84,82,false);
}
function travel(){
  return stroke('M78 35V22Q80 16 86 16H124Q134 16 134 23V36',dark,10)+
    stroke('M79 35V22Q80 17 87 17H125Q134 16 134 23V36','#ae6639',6)+
    box(23,32,164,96,'#71442b',dark,12)+box(22,29,166,94,'#9d5a36',dark,12)+
    box(28,36,154,80,'none','#e8b770',5)+stroke('M24 63H186',dark,4)+
    [42,154].map(x=>box(x,29,14,94,'#573326')+dot(x+7,42,2,shine)+box(x-3,56,20,18,brass,dark)).join('')+
    tab(94,52)+tag(85,88,false);
}
const purpose=wrappings({box,dot,stroke,fill,repeat,tag,dark,ivory,shine,brass});
// A counterfoil left with the working paper. The stamp is made once
// across the card and its detachable tag, then torn at the perforation.
// Only the final, opened counter has a signed slip for the goods in store.
const inks=new Map([
  ['violet','#633a74'],['bottle green','#185345'],['sepia','#704127'],
  ['navy','#203659'],['slate','#3d515d'],['black','#2b2928'],
  ['wine red','#833139'],['blue','#244e8b'],['rust','#924226'],['indigo','#383674']
]);
function tagged(image,outer,wrap,note,site){
  const {kind,by,ink,at,record}=note;
  const dye=inks.get(ink)||'#283f3e';
  const label=[outer+' with '+wrap,kind,by,at,record,ink+' stamp'].join(' · ');
  const tear='M150 9l4 8-4 6 6 5-2 5 3 5-5 5 3 5-4 6 7 5-6 8 3 7-4 4 5 5-6 7 5 6-4 6 6 7-4 4 2 7-4 6 3 5-2 9';
  const mark=`<g transform="translate(154 78) rotate(16)" stroke="${dye}" stroke-width="1.4" fill="none" opacity=".92">
    <circle r="29" stroke-dasharray="80 1 57 2 30 1"/>
    <circle r="24" stroke-width=".9"/>
    <circle r="26.5" stroke-dasharray="1 3"/>
    <g transform="translate(-20 -20)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${postalDie(site)}</g>
  </g>`;
  const face=record.charAt(0).toUpperCase()+record.slice(1);
  const paper=`<g fill="#40321f" text-anchor="middle">
    <text x="79" y="30" font-size="12" font-weight="770" letter-spacing=".6">${esc(kind.toUpperCase())}</text>
    <text x="70" y="55" font-size="13.5" font-family="var(--serif)" font-weight="615" textLength="${Math.min(108,face.length*7.5)}" lengthAdjust="spacingAndGlyphs">${esc(face)}</text>
    <text x="69" y="90" font-family="var(--pen)" font-size="27" fill="${dye}" transform="rotate(-6 69 90)">${esc(by)}</text>
    <text x="71" y="119" letter-spacing="1.5" font-weight="700" fill="${dye}" font-size="15">${esc(at)}</text>
  </g>`;
  const slip=(left)=>{
    const id='order-'+(left?'counter':'label');
    const d=tear+(left?'H11L6 135V83Q15 78 6 72V14L10 9Z':'H183L201 112V38L183 9Z');
    return `<g class="stub-${left?0:1}" transform="${left?'translate(-2 1) rotate(-1 153 80)':'translate(3 -1) rotate(2 153 80)'}">
      <clipPath id="${id}"><path d="${d}"/></clipPath>
      <path d="${d}" fill="${left?'#fff2cd':'#f8dfaa'}" stroke="#9e7946"/>
      <g clip-path="url(#${id})">
        <path d="M14 16H182M14 131H182M14 36H187M14 38H187M19 98H117M14 16V131" fill="none" stroke="#ad7e46" stroke-width="1"/>
        ${left?paper:'<circle cx="191" cy="77" r="5" fill="#6c4017" stroke="#d3a456" stroke-width="3"/>'}
        ${mark}
      </g>
      <path d="${tear}" stroke="#fff3ce" stroke-width="1.5" fill="none"/>
    </g>`;
  };
  return `<svg role="img" aria-label="${esc(label)}" viewBox="0 0 350 153" class="matched-goods">
    <g transform="translate(169 14) scale(.85)">
      <ellipse cx="105" cy="125" rx="82" ry="10" fill="#191807" opacity=".25"/>
      ${turn(-5,105,78,image)}
    </g>
    ${slip(true)+slip(false)}
    <path d="M194 78Q215 115 247 91Q216 104 194 78" fill="none" stroke="#734027" stroke-width="3.8"/>
    <path d="M194 78Q215 115 247 91Q216 104 194 78" fill="none" stroke="#ffe2a1" stroke-width="1.9"/>
  </svg>`;
}

export function parcelArt(outer,wrap,note,site){
  const image=Object.hasOwn(purpose,outer)?purpose[outer]:outer==='parcel'?parcel():outer==='linen bag'?sack('#ecce90','#4b8ab2'):
    outer==='canvas pouch'?sack('#d5af6b','#549065'):outer==='travel case'?travel():
    outer==='sample box'?crate('#e9b56b','#a85f3a','#a23d2c'):crate('#487a6a','#264f4c','#bb905d');
  if(note)return tagged(image,outer,wrap,note,site);
  return `<svg role="img" aria-label="${esc(outer+' with '+wrap)}" viewBox="0 0 210 150" class="parcel-art">
    <ellipse cx="105" cy="125" rx="82" ry="10" fill="#774223" opacity=".18"/>
    ${turn(-5,105,78,image)}</svg>`;
}
export function signedTicket(a){
  const last=a.timeline.at(-1);
  return `<div class="keepsake recovered"><section>
    <div class="dossier-name">${esc(last.place)}</div>
    <p>${esc(a.parcel)} · ${esc(a.wrap)}</p>
    <div class="signatories"><b>${esc(last.who)}</b><small>${esc(last.job)}</small></div>
    <footer><time>${esc(last.time)}</time><strong>Collected</strong></footer>
  </section></div>`;
}
