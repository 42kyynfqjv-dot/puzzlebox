// An illustrated stage built from repeatable woodwork, windows and movable props.
import {icon} from './art.js';
import {btn,esc} from './ui.js';
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const g=(x,y,s,body)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
const rect=(x,y,w,h,c,rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${c}"/>`;
const path=(d,c)=>`<path d="${d}" fill="${c}"/>`;
const line=(d,c,w=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const ellipse=(x,y,w,h,c)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>`;
const artboard=(body)=>`<svg viewBox="0 0 900 460" aria-hidden="true" class="room-art" preserveAspectRatio="xMidYMid meet">${body}</svg>`;
const ink='#132b2c', cream='#f3d598',gold='#dca156',dark='#341f1c',brown='#72412b';
const palette={
  hotel:['#1d4340','#467166','#582a29','#ce8051'],
  theatre:['#51272e','#8f4538','#71242a','#ce8051'],
  rail:['#183747','#3f6372','#293841','#a27348'],
  garden:['#214836','#678464','#173e36','#b17a3d'],
  port:['#18364a','#356475','#183946','#b67942'],
  press:['#3a3d33','#88714f','#334340','#ca8b51']
};
const defs=(sky,wall)=>`<defs>
<linearGradient id="wall" x1="0" y1="0" x2="1" y2="0"><stop stop-color="${sky}"/><stop offset=".45" stop-color="${wall}"/><stop offset="1" stop-color="${sky}"/></linearGradient>
<linearGradient id="evening" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#447987"/><stop offset=".58" stop-color="#e2ac77"/><stop offset="1" stop-color="#f9d384"/></linearGradient>
<linearGradient id="walnut" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#a96235"/><stop offset=".75" stop-color="#68351f"/><stop offset="1" stop-color="#44281e"/></linearGradient>
<radialGradient id="light"><stop stop-color="#ffe7a4" stop-opacity=".95"/><stop offset=".23" stop-color="#ffbd62" stop-opacity=".6"/><stop offset="1" stop-color="#ffb450" stop-opacity="0"/></radialGradient>
<radialGradient id="fall"><stop offset=".45" stop-color="#061a1b" stop-opacity="0"/><stop offset="1" stop-color="#061b1c" stop-opacity=".56"/></radialGradient>
<pattern id="wallprint" patternUnits="userSpaceOnUse" width="34" height="51"><path d="M0 0L17 25.5 34 0M0 51L17 25.5 34 51M17 0v12m-5-5 5 5 5-5M17 51V39m-5 5 5-5 5 5" stroke="#e8cc8a" fill="none" stroke-opacity=".14"/></pattern>
</defs>`;
function cupboard(x,y,w,h,n=2) {
  const section=(h-20)/n;
  return g(x,y,1,rect(0,0,w,h,'#311e18')+rect(0,0,w,9,'#915433')+rect(4,5,4,h-10,'#673520')+
    rect(w-9,8,5,h-12,'#693a24')+many(n,i=>g(12,11+section*i,1,
      rect(0,0,w-24,section-4,'url(#walnut)',2)+rect(5,5,w-34,section-14,'#522e22',1)+
      rect(7,7,w-38,section-18,'#824428',1)+
      many(2,j=>g((w-24)*(.26+j*.48),section/2-3,1,circle(0,1,5,'#391c15')+circle(0,-1,4,'#d18b41')+circle(-1,-2,2,cream)))+
      rect(w/2-25,section/2-9,26,12,'#43281d',2)+rect(w/2-23,section/2-8,22,9,gold,1)+rect(w/2-17,section/2-6,10,5,dark)))+
    rect(-4,h-8,w+8,9,dark)+rect(-5,-8,w+10,11,'#4f2d21',2)+rect(-6,-8,w+12,4,'#b7723f',2));
}
function plant(x,y,s) {
  return g(x,y,s,many(10,i=>`<g transform="rotate(${i*17-77} 0 -6)">${line('M0 0Q-3 -42 2 -63','#647345',1.7)}${path(`M0 -26Q-18 -42 2 -${52+(i*17)%43}Q18 -45 0 -26`,['#3c6e4c','#537a47','#254e41','#809053'][i%4])}${line('M0 -26L1 -62','#1a4638')}</g>`)+
    path('M-22 -5H22L15 30H-15Z','#9d4d2f')+path('M6 -5H22L15 30H3Z','#603321')+rect(-25,-8,50,9,'#d18140',2)+line('M-18 7L-9 15 -1 7 9 15 19 7','#f0b266',2));
}
function skyline(x,y,type,k,sun=true) {
  let ext=rect(0,0,232,237,'url(#evening)')+(sun?circle(k%2?62:170,68,32,'#ffe2a2'):'')+
    path('M0 125L36 95 60 110 98 77 128 102 156 95 179 105 216 81 232 86V193H0Z','#67878a')+
    path('M0 159L41 121 61 130 81 111 132 115 182 131 204 124 232 109V191H0Z','#37636a');
  if(type==='port'||type==='hotel') ext+=rect(0,153,232,80,'#438084')+
    many(16,i=>line(`M${(i*67)%222} ${156+(i*13)%56}h${(i*32)%38+5}`,'#9db29b',2))+
    (sun?path('M111 168L159 166L148 177H120Z M134 106V168H136V106Z',ink)+path('M132 112L111 161L132 160Z M138 124V160H154Z','#ffd99a'):'');
  else if(type==='garden') ext+=many(9,i=>circle(i*29,192-i*13%23,31+i*11%24,['#3b704e','#648553','#325241'][i%3]))+
    many(19,i=>circle(i*13,139+i*17%40,4+i%4,i%2?'#f5b579':'#c85642'));
  else ext+=many(9,i=>g(i*29,130+(i*37)%26,1,
    rect(0,0,31,88,'#23444c')+path('M-4 0L15 -26 34 0Z M19 -27H23V-3H19Z','#1d3840')+
    many(6,j=>rect(5+(j%2)*11,7+Math.floor(j/2)*17,6,10,(j+i)%3===0?'#ffc879':'#102e36'))));
  return g(x,y,1,rect(-19,-20,270,273,'#341f1b',5)+rect(-14,-15,260,264,'#a66938')+
    rect(-11,-12,254,258,'#341f1c')+ext+
    rect(0,219,232,21,ink)+many(5,i=>rect(i*56+1,0,i===2?9:5,222,'#38291f'))+
    many(3,i=>rect(0,37+70*i,232,6,'#33281d'))+rect(-18,232,268,12,'#ae6840')+rect(-22,229,276,5,cream));
}
function clock(x,y,r) {
  return g(x,y,r/40,circle(0,3,43,dark)+circle(0,0,41,'#b57538')+circle(0,0,38,ink)+circle(0,0,33,'#edcd95')+
    many(12,i=>`<g transform="rotate(${i*30})">${rect(-1.2,-30,2.4,6,ink)}</g>`)+
    line('M-15 -12L0 0L6 -24',ink,3)+circle(0,0,3,gold));
}
function shelf(x,y,seed) {
  return g(x,y,1,rect(0,0,183,289,'#312019')+
    rect(2,-7,179,9,'#975837',2)+rect(0,-11,183,5,'#bd7c45')+rect(3,2,7,275,brown)+rect(173,2,7,275,brown)+
    many(3,i=>g(14,69+i*68,1,many(10,j=>{
      const h=37+((i*31+j*17+seed*5)%21), c=['#933f2b','#774a2d','#315d52','#d9934d','#775045','#344b55'][(seed+j+i*3)%6];
      return rect(j*15+2,-h,13,h,c,2)+rect(j*15+3,5-h,11,2,gold)+rect(j*15+6,11-h,5,12,'#cc9960')+
        rect(j*15+3,-6,11,1.7,gold);
    })+rect(-9,-2,172,6,'#875031')+rect(-9,-3,172,2,'#ca8e57')))+cupboard(0,215,183,74,1));
}
function lamp(x,y,s) {
  return g(x,y,s,ellipse(0,0,30,7,dark)+ellipse(0,-4,23,5,'#b0793e')+rect(-3,-78,6,72,gold)+circle(0,-34,7,gold)+
    circle(0,-62,118,'url(#light)')+path('M-41 -49L-24 -96H25L42 -49Z','#ffbe59')+
    path('M-40 -50L-24 -95H-10L-17 -50Z M40 -50L24 -95H11L19 -50Z','#ce7436')+
    rect(-41,-52,82,4,cream,1)+rect(-24,-97,49,3,gold)+circle(0,-100,5,amber()));
}
function amber(){return '#b67438'}
function prop(kind,done) {
  let item;
  if(kind==='keys'||kind==='objects') item=rect(-51,-51,102,51,'url(#walnut)',4)+rect(-54,-57,108,17,'#954e2e',6)+
    rect(-47,-55,10,54,'#c9873c')+rect(37,-55,10,54,'#c9873c')+rect(-54,-42,108,4,'#40281d')+
    rect(-10,-47,20,26,gold,3)+circle(0,-37,4,ink)+path('M0 -40L-3 -27H3Z',ink);
  else if(kind==='order') item=rect(-47,-33,94,34,'#72452b',4)+rect(-45,-38,90,7,gold,2)+
    many(3,i=>g(-26+i*26,-45,i===1?1.2:.9,many(8,j=>`<g transform="rotate(${j*45})">${rect(-3,-14,6,9,gold)}</g>`)+
      circle(0,0,11,gold)+circle(0,0,7,brown)+circle(0,0,3,cream)))+line('M47 -21h13v-17h9',gold,5)+circle(69,-38,6,brown);
  else if(kind==='maps') item=path('M-55 -45L-22 -59 19 -43 54 -57V-9L20 3 -22 -7 -55 1Z','#edcc8d')+
    path('M-22 -59L19 -43V2L-22 -7Z','#cfa264')+line('M-46 -36L-32 -44 -32 -18 -47 -11Z M-15 -43L5 -35V-17L-15 -24ZM28 -40L47 -45V-25L31 -18Z',teal(),3)+circle(4,-19,5,'#a74a30');
  else if(kind==='paper'||kind==='words') item=path('M-49 -51L37 -57 42 -6 -43 0Z','#be8758')+rect(-43,-46,88,45,'#f2dbac',2)+line('M-43 -45L1 -16 45 -45 M-43 -2L-14 -25M45 -2L15 -25','#b68956',2)+circle(0,-21,9,'#ac442b')+circle(0,-21,5,'#d6663f');
  else item=rect(-44,-43,88,45,'#885139',4)+rect(-41,-40,82,35,'#e1bd81')+rect(-41,-44,82,8,'#85422d')+
    path('M-51 -49Q-28 -66 0 -53Q23 -64 51 -49V-13Q27 -26 0 -15Q-27 -26 -51 -13Z','#f8db9e')+
    line('M0 -52V-16 M-42 -46L-9 -46 M-42 -40L-10 -40 M-42 -34L-10 -34 M9 -46H40M10 -40H40M10 -34H40','#956840',2);
  return ellipse(1,1,61,8,'#190c0a66')+`<g opacity="${done?.58:1}">${item}</g>`;
}
function teal(){return '#395b51'}
const locations={
  reception:[[420,299],[153,257],[732,294],[680,156,.79],[151,401]],
  glass:[[449,314],[172,261],[721,265],[718,400],[153,400]],
  stores:[[380,302],[145,363],[715,334],[195,170],[665,170]],
  workshop:[[553,295],[175,275],[785,393],[774,192],[276,413]],
  hearth:[[445,378],[159,288],[736,289],[448,229],[708,426]],
  study:[[544,325],[148,378],[736,233],[351,188,.83],[731,405]]
};
function floor(sky,wall,accent) {
  return defs(sky,wall)+rect(0,0,900,460,'url(#wall)')+rect(0,0,900,344,'url(#wallprint)')+
    rect(0,256,900,94,'#503424')+rect(0,249,900,7,'#cd8647')+rect(0,252,900,11,'#643b29')+
    many(14,i=>rect(i*68,267,61,72,'#301e19')+rect(i*68+3,270,55,67,'#69412c'))+
    rect(0,342,900,118,'#593425')+rect(0,336,900,10,'#39271f')+
    many(19,i=>line(`M${i*50} 346L${i*85-305} 460`,'#321f1b',2))+many(5,i=>rect(0,347+i*i*6,900,1,'#2e211b'))+
    path('M247 370H692L850 454H57Z',accent)+line('M263 375H685L811 445H101Z','#a57643',3);
}
function reception(type,k,accent,wood) {
  const offset=0;
  let art=skyline(282+offset,39,type,k)+
    many(2,i=>g(i?537+offset:260+offset,23,1,path('M-22 0H23Q26 94 5 146L19 257H-20Z',accent)+
      line('M-12 2Q2 98 -6 148L-10 257M6 4Q12 90 -1 141L7 254',wood,3)+rect(-21,145,35,11,gold)))+
    shelf(60,52,k)+clock(697,89,47)+
    rect(586,165,224,10,'#462b21')+rect(583,163,230,5,wood)+
    plant(792,143,.72)+
    cupboard(613,302,227,100)+plant(866,341,1.34)+
    cupboard(78,264,153,110)+
    path('M263 300L301 264H544L598 300Z','#b77a4c')+
    path('M280 292L308 268H533L572 292Z','#4b6251')+
    rect(274,301,309,28,'url(#walnut)')+cupboard(272,325,90,94)+cupboard(497,325,90,94)+
    rect(260,299,340,12,'#452a1d',3)+rect(260,299,340,4,'#d7954b')+
    rect(364,321,131,29,'url(#walnut)',3)+rect(412,325,37,12,'#c58342',3)+circle(431,330,4,dark)+
    lamp(535,284,.95)+plant(311,248,.64)+
    cupboard(45,407,218,91,1)+plant(23,355,1.6);
  if(type==='garden') art+=plant(596,276,1.12)+plant(798,262,1.18)+plant(36,164,.77);
  if(type==='theatre') art+=path('M0 0H900Q795 89 676 12Q530 93 417 15Q297 83 201 14Q82 89 0 11Z','#6e2124')+
    line('M0 13Q82 93 201 18Q297 87 417 19Q530 97 676 16Q795 93 900 4',gold,3);
  if(type==='rail') art+=rect(266,21,277,40,ink,7)+`<text fill="${cream}" x="404" y="48" font-family="serif" font-size="22" text-anchor="middle" letter-spacing="5">NORTH LINE</text>`;
  if(type==='port') art+=circle(851,95,34,cream)+circle(851,95,24,accent)+circle(851,95,17,palette[type][0])+
    line('M818 95h10M874 95h10M851 62v10M851 118v10','#bc4625',12);
  return art;
}
function pendant(x,y,r) {
  return g(x,y,r,rect(-3,-200,6,200,dark)+rect(-9,-20,18,24,brown,3)+
    circle(0,20,175,'url(#light)')+circle(0,12,20,'#fff3ae')+
    path('M-60 18Q-36 10 -27 -5Q0 -29 27 -5Q38 9 60 18Z','#2a4c43')+
    rect(-59,16,118,4,gold,2)+line('M-26 -1Q0 -19 28 -1',cream,2));
}
function table(x,y,r) {
  return g(x,y,r,ellipse(0,111,113,13,'#190f0a75')+rect(-11,0,22,98,brown)+
    rect(-6,1,5,97,gold)+ellipse(0,39,18,14,brown)+ellipse(0,42,13,7,amberWood)+
    path('M-11 65Q-16 98 -72 105V115Q-36 113 0 94Q34 113 72 115V105Q20 98 10 65Z',brown)+
    rect(-125,-3,250,18,dark,9)+ellipse(0,3,125,20,'url(#walnut)')+ellipse(0,0,126,16,'#cf8651')+
    ellipse(0,-2,121,14,'#764027')+ellipse(0,-2,104,11,'#9d6035'));
}
const amberWood='#b47749';
function trunk(x,y,w,h) {
  return g(x,y,1,rect(0,0,w,h,'url(#walnut)',6)+rect(1,0,w-2,6,amberWood,3)+
    rect(0,17,w,7,dark)+rect(0,20,w,3,'#ca8745')+many(2,i=>g(i?w-34:23,0,1,
      rect(0,0,13,h,'#472f20')+rect(2,0,3,h,amberWood)+
      many(4,j=>circle(7,9+(h-18)*j/3,2,cream))))+
    rect(w/2-16,11,32,28,gold,4)+circle(w/2,22,4,dark)+path(`M${w/2} 22l-4 10h8Z`,dark));
}
function glass(type,k) {
  return many(3,i=>g(i*301-6,-9,1.1,skyline(23,21,type,i+k,i===1)))+
    many(4,i=>g(i*300,0,1,rect(-15,0,30,349,ink)+rect(-7,0,9,346,'#85512c')+
      path('M-128 0H128V8Q26 8 11 90H-11Q-26 8 -128 8Z','#184743')+
      line('M-115 13Q-33 13 0 94Q33 13 115 13','#b79a61',3)))+
    many(17,i=>plant(20+i*55,304+i*7%33,.55+i*11%51/55))+
    many(11,i=>g(i*86,0,1,path(`M-20 0H44Q38 ${71-i*9%55} 20 ${96-i*9%55}Q12 44 -20 0`,i%2?'#3d673f':'#365139')+
      line('M24 4Q18 23 20 51','#859750',2)))+
    pendant(455,69,.82)+circle(448,184,61,'url(#light)')+
    cupboard(63,267,211,95)+cupboard(623,272,212,91)+
    table(449,314,1.15)+plant(314,363,1.03)+plant(557,343,.8)+
    trunk(50,402,195,85)+trunk(630,402,196,85)+
    plant(36,392,1.65)+plant(870,394,1.73);
}
function parcel(x,y,w,h,color='#af7046') {
  return g(x,y-h,1,rect(0,0,w,h,color,3)+path(`M${w} 0L${w-13} 4V${h}H${w}Z`,'#44241b66')+
    line(`M0 ${h*.43}h${w}M${w*.35} 0v${h}`,cream,2)+
    rect(w*.57,6,w*.23,12,'#ead89e',1)+rect(w*.60,9,w*.16,2,brown)+rect(w*.6,13,w*.09,2,brown));
}
function stores(type,k,accent,wood) {
  return rect(21,26,854,255,dark)+many(3,i=>g(29+i*285,39,1,
    rect(0,0,274,227,'#48291f')+
    many(4,j=>rect(j*67+4,4,65,216,'#35221b'))+
    many(2,j=>g(0,j*103-7,1,
      rect(0,128,274,12,amberWood)+rect(0,133,274,10,brown)))) )+
    many(4,i=>rect(15+i*284,12,21,329,'url(#walnut)')+rect(17+i*284,12,4,329,amberWood))+
    many(10,i=>parcel(43+i*79+(Math.floor(i/3))*27,263,67+i*7%10,38+(i*17%27),[wood,'#915535','#77442a'][i%3]))+
    parcel(46,160,87,55)+parcel(53,105,70,35,'#855137')+parcel(336,160,103,62)+parcel(451,160,77,44)+
    parcel(461,116,71,44,'#7b4d32')+parcel(766,160,83,55,'#855741')+
    pendant(458,68,1.06)+lamp(537,282,.8)+
    cupboard(278,306,211,111)+cupboard(559,400,275,95)+
    trunk(40,365,200,111)+trunk(637,337,158,65)+
    rect(795,351,33,81,dark,6)+rect(802,355,6,74,amberWood)+
    many(2,i=>g(806+i*48,422,1,circle(0,0,37,dark)+circle(0,0,27,gold)+circle(0,0,21,brown)+
      many(4,j=>`<g transform="rotate(${j*45})">${rect(-2,-21,4,42,gold)}</g>`)+circle(0,0,8,dark)))+
    plant(19,381,1.29);
}
function hearth(type,k,accent,wood) {
  return skyline(43,46,type,k)+skyline(625,46,type,k+1,false)+
    rect(294,0,313,360,brown)+rect(307,0,287,354,'url(#walnut)')+rect(316,25,269,204,dark)+
    rect(323,32,255,186,'#4e5442')+rect(323,32,255,186,'url(#wallprint)')+
    clock(451,100,52)+
    many(2,i=>g(350+i*199,209,1,
      rect(-13,14,26,7,gold)+rect(-2,-22,5,40,gold)+rect(-8,-19,16,9,gold,2)+
      rect(-4,-52,8,35,'#fff2cd')+circle(0,-54,67,'url(#light)')+
      path('M0 -51Q-12 -57 3 -71Q8 -58 0 -51Z','#fff9d4')))+
    rect(288,229,325,20,'url(#walnut)')+rect(282,227,337,6,wood)+
    rect(334,252,233,107,'#1c1719')+path('M344 260V353H555V260H535L512 277H390L365 260Z','#351a13')+
    rect(340,340,218,13,dark)+circle(454,320,125,'url(#light)')+
    many(11,i=>g(373+i*15,344,.6+(i*17%27)/40,
      path('M-16 0Q-23 -26 -3 -39L-7 -65Q11 -54 10 -37Q19 -44 20 -51Q34 -11 12 0Z','#ef8c35')+
      path('M-4 0Q-13 -8 0 -32Q9 -27 10 0Z','#ffe17b')))+
    many(14,i=>rect(349+i*16,308,5,48,ink,2))+rect(346,317,222,6,dark)+
    cupboard(61,294,176,82)+cupboard(658,294,176,82)+lamp(260,286,1.15)+lamp(636,285,1.1)+
    table(445,378,1.05)+trunk(595,420,226,86)+plant(57,372,1.54)+plant(871,360,1.28);
}
function workshop(type,k,accent,wood) {
  return skyline(44,36,type,k)+rect(308,58,307,179,dark,5)+rect(314,64,295,167,'#285252',3)+
    many(17,i=>line(`M${322+i*17} 64v167`,'#376264'))+
    many(10,i=>line(`M314 ${69+i*17}h295`,'#376264'))+
    many(3,i=>g(459+i*43,140+i*9,1,
      many(8,j=>`<g transform="rotate(${j*45})">${rect(-4,-28,8,9,'#b9c8b2')}</g>`)+
      circle(0,0,22,'#b9c8b2')+circle(0,0,19,'#234d4c')+circle(0,0,5,'#d7cfaa')))+
    line('M345 217V88H415V180H367V110L409 111M435 200H574M441 207H552M523 97H579','#c5c6a3',2)+
    shelf(666,38,k)+rect(654,192,222,16,brown)+rect(654,192,222,4,wood)+
    pendant(295,85,1.16)+
    path('M41 294L80 251H632L674 294Z',wood)+rect(36,294,643,22,'url(#walnut)')+rect(36,289,643,6,gold)+
    cupboard(56,320,217,98)+cupboard(453,320,215,98)+rect(271,320,184,41,brown)+
    rect(271,320,184,6,dark)+rect(334,337,55,8,gold,2)+
    many(4,i=>rect(279+i*19,265-i*4,80,12,'#ead3a0',5)+circle(283+i*19,271-i*4,6,wood))+
    rect(369,265,32,21,ink,3)+many(3,i=>line(`M${374+i*7} 265l${i*9-6} -47`,i%2?cream:gold,4))+
    lamp(41,279,.86)+trunk(172,413,229,72)+trunk(692,393,198,73)+plant(860,321,1.35);
}
function study(type,k,accent,wood) {
  return shelf(22,47,k)+shelf(214,47,k+1)+shelf(405,47,k+2)+skyline(634,44,type,k)+
    rect(241,187,196,14,brown)+rect(241,185,196,4,wood)+rect(637,233,225,15,brown)+
    rect(637,232,225,4,gold)+
    path('M217 323L272 274H683L762 323Z','#ae7144')+path('M324 313L349 280H614L659 313Z','#294b41')+
    rect(219,320,545,21,'url(#walnut)',3)+rect(219,318,545,5,gold)+
    cupboard(244,342,130,93)+cupboard(614,342,130,93)+
    rect(375,344,241,47,brown)+rect(379,347,233,37,'#894a2a')+rect(474,360,49,9,gold)+
    lamp(308,301,1.3)+
    many(4,i=>g(425,296-i*11,1,
      rect(-40+i*3,0,74,10,i%2?'#69432b':'#384639')+rect(-34+i*3,2,62,6,'#be9767')))+
    table(148,378,.97)+trunk(634,405,189,80)+plant(871,365,1.71)+plant(32,354,1.38);
}
const backdrops={reception,hearth,study,workshop,stores,glass};
export function scene(game) {
  const type=game.case.scene, {look}=game;
  const points=locations[look];
  const [sky,wall,accent,wood]=palette[type];
  let art=floor(sky,wall,accent)+backdrops[look](type,game.location,accent,wood)+
    rect(0,0,900,20,'#2c231b')+rect(0,18,900,10,'#755036')+rect(0,25,900,2,'#d7a65e');
  for(const [i,spot] of game.spots.entries()) {
    const [x,y,size=1]=points[i];
    art+=g(x,y,size,prop(spot.type==='pickup'?'paper':spot.kind,spot.done));
  }
  art+=rect(0,0,900,460,'url(#fall)');
  return `<div class="scene">${artboard(art)}${game.spots.map((spot,i)=>{
    const [x,y]=points[i], state=spot.done?'done':spot.type==='pickup'?'take':spot.ready?'ready':'wait';
    const pos=`style="left:${x/9}%;top:${(y-42)/4.6}%"`;
    const label=esc(spot.name)+(spot.done?' · complete':spot.ready?' · ready':spot.type==='pickup'?' · collect':' · needs evidence');
    return btn('spot',`<span>${spot.done?icon('check',17):state==='wait'?icon('lock',15):state==='take'?icon('plus',19):icon('search',17)}</span>`,'hot '+state,`data-id="${spot.id}" aria-label="${label}" title="${label}" ${pos}`);
  }).join('')}</div>`;
}
