// An illustrated stage built from repeatable woodwork, windows and movable props.
import {surfaceArt} from './objects.js';
import {btn,esc} from './ui.js';
import {house} from './interiors.js';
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
  press:['#3a3d33','#88714f','#334340','#ca8b51'],
  club:['#23384a','#536379','#543636','#ca8d4e'],
  lab:['#113f48','#4e8283','#1c5554','#c8844e'],
  collection:['#372b34','#6d4a40','#303a4a','#bf8549'],
  shop:['#4a2c2d','#805346','#602727','#d2a44c'],
  lodge:['#4c3427','#77643b','#5a372a','#bd7b4d']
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
function skyline(x,y,type,k,sun=true,site='') {
  let ext=rect(0,0,232,237,'url(#evening)')+(sun?circle(k%2?62:170,68,32,'#ffe2a2'):'')+
    path('M0 125L36 95 60 110 98 77 128 102 156 95 179 105 216 81 232 86V193H0Z','#67878a')+
    path('M0 159L41 121 61 130 81 111 132 115 182 131 204 124 232 109V191H0Z','#37636a');
  if(['ice','lodge','stars','dish','weather','survey'].includes(site)){
    const night=site==='stars'||site==='dish';
    if(night)ext=rect(0,0,232,235,'#254559')+many(37,i=>circle((i*61+k)%230,(i*17)%120,1+i%3,'#ffdfa6'))+
      (sun?path('M91 8A36 36 0 1 0 112 69A36 36 0 0 1 91 8',cream):'');
    ext+=path('M0 135L75 61L164 152L232 74V237H0Z',night?'#427484':'#719198')+
      path('M44 91L75 61L115 102L85 88L74 99L66 85ZM190 122L232 74V122L218 107L201 126Z','#ffebc4')+
      path('M0 130L36 152L71 145L155 171L232 125V231H0Z',night?'#183945':'#2d5860')+
      many(11,i=>g(4+i*22,207-(i*37)%21,.9-i%4*.1,path('M-27 6L-10 -28H-20L-8 -57H-15L0 -86L14 -57H8L19 -28H10L24 6Z',ink)))+
      path('M0 184Q75 151 145 180L232 168V236H0Z',night?'#39626a':'#c6d7c7');
  }
  else if(['rail','tram','depot','viaduct','airmail','airfield'].includes(site)){
    const aircraft=['airmail','airfield'].includes(site);
    ext+=rect(0,148,232,78,'#3d6063')+rect(0,187,232,5,'#e6ad67')+many(5,i=>rect(14+i*46,204,29,4,ink));
    if(aircraft&&!sun)ext+=path('M5 121L111 73L228 128V178H5Z','#35626b')+rect(34,121,165,58,ink)+
      many(5,i=>rect(39+31*i,121,22,12,gold))+line('M4 119L111 73L228 126',cream,5);
    else if(!aircraft&&!sun)ext+=many(2,i=>g(117*i,0,1,rect(1,112,106,59,'#8c382a',3)+
      rect(0,102,110,14,ink,3)+many(4,j=>rect(9+24*j,118,17,21,cream,2))+
      line('M6 147H104',gold,4)+many(2,j=>circle(25+j*53,173,13,ink)+circle(25+j*53,173,5,gold))));
    else if(aircraft)ext+=path('M27 103L21 77H29L44 99L88 93L58 66L72 63L119 88L165 83Q197 82 204 93L119 108L84 145H65L92 111L28 115L11 110Z',ink)+
      line('M49 105L153 92',gold,3);
    else ext+=rect(4,111,107,69,'#833326',4)+rect(1,104,114,11,ink,4)+
      many(4,i=>rect(11+i*25,119,17,22,gold,2))+rect(122,107,46,67,ink)+rect(137,115,19,21,cream)+
      rect(159,134,62,39,ink,6)+rect(184,105,15,32,ink)+rect(179,102,26,9,ink,2)+
      many(5,i=>circle(28+i*43,174,14,ink)+circle(28+i*43,174,7,'#be8045'))+
      many(5,i=>circle(187-i*23,90-9*i,11+3*i,'#ffe5bc78'));
  }
  else if(type==='port'||type==='hotel'||['whales','birds','lido','fish'].includes(site)) ext+=rect(0,153,232,80,'#438084')+
    many(16,i=>line(`M${(i*67)%222} ${156+(i*13)%56}h${(i*32)%38+5}`,'#9db29b',2))+
    (sun?path('M111 168L159 166L148 177H120Z M134 106V168H136V106Z',ink)+path('M132 112L111 161L132 160Z M138 124V160H154Z','#ffd99a'):'');
  else if(type==='garden'||['orchard','wings','pony','cricket','fair','picnic','dairy','inn'].includes(site)) ext+=many(9,i=>circle(i*29,192-i*13%23,31+i*11%24,['#3b704e','#648553','#325241'][i%3]))+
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
const locations={
  reception:[[420,299],[153,257],[732,294],[680,156,.79],[151,401],[731,432]],
  glass:[[449,314],[172,261],[721,265],[718,400],[153,400],[461,163]],
  stores:[[380,302],[145,363],[715,334],[195,170],[665,170],[545,423]],
  workshop:[[553,295],[175,275],[785,393],[774,192],[276,413],[376,181]],
  hearth:[[445,427],[159,288],[736,289],[448,229],[708,426],[174,426]],
  study:[[544,325],[148,378],[736,233],[351,188,.83],[731,405],[149,192]]
};
function floor(sky,wall,accent) {
  return defs(sky,wall)+rect(0,0,900,460,'url(#wall)')+rect(0,0,900,344,'url(#wallprint)')+
    rect(0,256,900,94,'#503424')+rect(0,249,900,7,'#cd8647')+rect(0,252,900,11,'#643b29')+
    many(14,i=>rect(i*68,267,61,72,'#301e19')+rect(i*68+3,270,55,67,'#69412c'))+
    rect(0,342,900,118,'#593425')+rect(0,336,900,10,'#39271f')+
    many(19,i=>line(`M${i*50} 346L${i*85-305} 460`,'#321f1b',2))+many(5,i=>rect(0,347+i*i*6,900,1,'#2e211b'))+
    path('M247 370H692L850 454H57Z',accent)+line('M263 375H685L811 445H101Z','#a57643',3);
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
function glass(type,k,accent,wood,site) {
  const seen=gallery(type,k,accent,wood,site);
  if(seen)return seen;
  return many(3,i=>g(i*301-6,-9,1.1,skyline(23,21,type,i+k,i===1,site)))+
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
function hearth(type,k,accent,wood,site) {
  return skyline(43,46,type,k,true,site)+skyline(625,46,type,k+1,false,site)+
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
    g(307,352,.94,rect(-23,-8,46,106,'url(#walnut)',9)+rect(-14,2,28,47,accent,6)+
      rect(-24,49,58,13,brown,5)+rect(-26,37,67,8,wood,4)+rect(21,44,8,56,brown,2))+
    table(445,427,1.12)+trunk(595,420,226,86)+plant(57,372,1.54)+plant(871,360,1.28);
}
function workshop(type,k,accent,wood,site) {
  return skyline(44,36,type,k,true,site)+rect(308,58,307,179,dark,5)+rect(314,64,295,167,'#285252',3)+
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
function study(type,k,accent,wood,site) {
  return shelf(22,47,k)+shelf(214,47,k+1)+shelf(405,47,k+2)+skyline(634,44,type,k,true,site)+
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
const {entrance:reception,gallery}=house({many,g,rect,path,line,circle,ellipse,
  ink,cream,gold,dark,brown,plant,skyline,clock,pendant,cupboard,table,shelf,lamp});
const backdrops={reception,hearth,study,workshop,stores,glass};
const colours={crossing:'rail',stage:'theatre',gardens:'garden',waterfront:'port',hospitality:'lodge',
  making:'press',civic:'club',collections:'collection',science:'lab',market:'shop'};
export function scene(game) {
  const {look,location,spots}=game;
  const type=game.case.site==='hotel'?'hotel':colours[game.case.family];
  const tint=[...game.case.site].reduce((sum,k)=>sum+k.charCodeAt(0),0);
  const points=locations[look];
  const [sky,wall,accent,wood]=palette[type];
  let art=floor(sky,wall,accent)+backdrops[look](type,location+tint,accent,wood,game.case.site)+
    rect(0,0,900,20,'#2c231b')+rect(0,18,900,10,'#755036')+rect(0,25,900,2,'#d7a65e')+rect(0,0,900,460,'url(#fall)');
  if(spots.some(s=>s.slot===5)){
    const [x,y]=points[5];
    art+=g(x,y,1,rect(-70,0,140,8,'#955836',3)+rect(-68,0,136,3,gold)+rect(-56,8,7,15,brown)+rect(49,8,7,15,brown));
  }
  for(const [i,spot] of spots.entries()){
    const [x,y,size=1]=points[spot.slot??i];
    art+=g(x,y,size,ellipse(0,0,60,7,'#201a1488')+g(-60,-77,1,surfaceArt(spot)));
  }
  return `<div class="scene">${artboard(art)}${spots.map((spot,i)=>{
    const [x,y]=points[spot.slot??i];
    const pos=`style="left:${x/9}%;top:${(y-36)/4.6}%"`;
    return btn('inspect','','hot',`data-id="${spot.id}" aria-label="${esc(spot.name)}" ${pos}`);
  }).join('')}</div>`;
}
