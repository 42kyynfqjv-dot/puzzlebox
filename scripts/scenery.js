// Original pen-and-ink coast for the cover. Run with Node to redraw it.
import {writeFileSync} from 'node:fs';
import {random,range} from '../engine/random.js';
const r=random('salt-air');
const many=(n,fn)=>range(n).map(fn).join('');
const path=(d,fill,attr='')=>`<path d="${d}" fill="${fill}" ${attr}/>`;
const rect=(x,y,w,h,fill,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${a}/>`;
const stroke=(d,color,w=1,opacity=1)=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" opacity="${opacity}"/>`;
const circle=(x,y,r,fill,a='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${a}/>`;
const group=(x,y,content,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${content}</g>`;
function pine(x,y,h,c) {
  const widths=[6,12,15,21,27,29],slope=r.int(-4,4);
  const side=sign=>widths.map((w,i)=>`L${sign*(w+r.int(-2,2))} ${-80+i*14}l${-sign*Math.round(w*.48)} -4 `).join('');
  const shape=`M${slope} -103 ${side(-1)}L-1 -12 -2 1 2 1 1 -12Z M${slope} -103 ${side(1)}L1 -12 -2 -12Z`;
  return group(x,y,path(shape,c),Math.round(h)/100);
}
const glint=(x,y,k)=>group(x,y,path('M0 -8 Q1 0 5 0 Q0 0 0 8 Q0 0 -5 0 Q-1 0 0 -8','#ffedb6'),k);
const cloud=(x,y,s,shade)=>group(x,y,path('M-122 17 L-85 14 Q-78 6 -66 9 Q-49 -1 -37 3 Q-13 -18 5 0 Q36 -9 47 8 L57 9 Q76 2 92 13 L145 16 Z',shade)+
  stroke('M-73 20H23 M49 19h33 M-3 23h51',shade,1),s);
function windowPane(x,y,w,h,on=true,arch=false) {
  const amber=r.pick(['#fac780','#f7a854','#ffdd92','#fbd994','#d77b49']);
  const ar=arch?`M0 0V${-h+5}Q${w/2} ${-h-5} ${w} ${-h+5}V0Z`:`M0 0v-${h}h${w}v${h}Z`;
  return group(x,y,
    path(ar,on?amber:'#244250','stroke="#162b31" stroke-width="1.6"')+
    stroke(`M${w/2} 0V-${h} M0 -${(h/2)|0}h${w}`,'#302b2a',1.1)+
    rect(-2,0,w+4,1.7,'#b38b65')+(on?circle(w/2,-h/2,h*1.3,'url(#amber)'):''));
}
function wing(x,y,w,h,scale=1) {
  const cols=Math.floor(w/19);
  return group(x,y,rect(0,0,w,h,'#884838')+
    rect(3,4,w-9,h-4,'#aa6443')+rect(w-13,0,13,h,'#462f2e')+
    many(16,i=>stroke(`M1 ${4+5*i}h${w-15}`,'#6c3735',.75))+
    many(cols,i=>windowPane(8+18*i,29,9,17,r.chance(.74)))+
    many(cols,i=>windowPane(8+18*i,57,9,19,r.chance(.8),true))+
    rect(-2,33,w+3,3,'#492e2b')+rect(0,33,w,1,'#edb775')+
    path(`M-6 4L12 -24 L${w-10} -24 L${w+8} 4Z`,'#142e38')+
    path(`M-6 1L10 -24 L${w-12} -24 L${w} 0Z`,'#36535a')+
    many(4,i=>stroke(`M${i*3} ${-4-i*5}h${w-i*6-4}`,'#233c46',1))+
    many(Math.floor(cols/2),i=>group(14+i*35,0,
      path('M-3 0V-11L5 -19L13 -11V0Z','#1b3135')+windowPane(1,-1,7,10,r.chance(.7))))+
    rect(w-25,-36,9,17,'#522f2d')+rect(w-27,-37,13,3,'#202b31'),scale);
}
function tower(x,y,s) {
  return group(x,y,
    rect(-20,0,40,85,'#bd7248')+rect(8,0,12,85,'#553132')+
    rect(-22,1,44,4,'#1b3037')+rect(-21,4,42,1,'#ffe1a2')+
    windowPane(-15,29,8,17,true,true)+windowPane(-3,29,8,17,true,true)+windowPane(10,29,7,17,false,true)+
    rect(-21,34,42,3,'#542f2c')+rect(-21,34,42,1,'#d69053')+
    windowPane(-15,59,8,18,false)+windowPane(-3,59,8,18,true)+windowPane(10,59,7,18,true)+
    path('M-26 2L-16 -6Q-7 -31 0 -54Q6 -25 16 -6L26 2Z','#13272f')+
    path('M-21 -1L-13 -6L0 -51L-2 -7L-8 -1Z','#436165')+
    stroke('M-20 -2L-13 -7L0 -50 M0 -54V-69','#d39661',1)+
    circle(0,-56,2.1,'#f1ac5b')+path('M0 -68Q8 -73 19 -66Q11 -68 0 -61','#c66542'),s);
}
function manor() {
  let house=wing(0,31,132,77)+wing(110,15,105,93)+wing(192,37,83,71);
  house+=tower(29,20,1.08)+tower(237,31,.96);
  house+=rect(100,11,67,96,'#ce8050')+rect(154,11,14,96,'#683e36')+
    path('M90 16L112 -10H155L177 16Z','#172e37')+
    path('M92 14L112 -10H150L162 14Z','#415d5e')+
    rect(111,-25,36,28,'#b46a4a')+rect(136,-25,11,28,'#5c3835')+
    path('M106 -24L114 -29Q116 -43 128 -45Q140 -44 143 -29L152 -24Z','#203b43')+
    stroke('M109 -25Q114 -27 115 -31Q119 -44 128 -45 M128 -45V-61','#f6c989',1.5)+
    path('M128 -55l-11 -3l11 -3Z','#ae4b33')+circle(125,-13,8,'#f5cd80','stroke="#3d2c2b" stroke-width="2"')+
    stroke('M125 -18V-13L130 -10','#372d29',1.25)+
    rect(96,15,73,5,'#1b323b')+rect(96,14,73,1.5,'#ecc48a');
  house+=many(3,i=>windowPane(106+i*16,44,10,18,true,true))+
    windowPane(158,44,7,18,false,true)+rect(93,51,81,4,'#2b3032')+rect(97,50,74,1,'#f4c889')+
    windowPane(115,103,26,39,true,true)+windowPane(102,90,8,26,true)+windowPane(147,90,8,26,true)+
    rect(107,99,43,5,'#845237')+rect(103,103,51,5,'#523d32')+
    many(2,i=>circle(98+62*i,74,2,'#ffedb6')+circle(98+62*i,74,17,'url(#amber)'));
  return group(934,198,house,1.02);
}
function lighthouse(x,y,s){
  return group(x,y,path('M-16 0L-8 -75H8L16 0Z','#dfbe82')+
  path('M4 -75L7 -75L16 0H7Z','#526468')+path('M-12 -31L-10 -54H10L13 -31Z','#a84b36')+
  rect(-10,-92,20,18,'#f9cd76')+rect(-13,-77,26,4,'#233943')+
  path('M-14 -92L0 -102L14 -92Z','#17363f')+stroke('M0 -112V-101 M-9 -91V-76 M9 -91V-76 M0 -91V-76 M-14 -77V-83H14V-77','#273139',1.5)+
  circle(0,-86,25,'url(#amber)')+circle(-2,-87,3,'#fff0b4')+rect(-4,-18,7,16,'#354348')+
  windowPane(-3,-56,6,10,true),s);
}
const gradient=`<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#092831"/><stop offset=".36" stop-color="#21545b"/><stop offset=".67" stop-color="#62948a"/><stop offset=".90" stop-color="#f1bd76"/></linearGradient>
<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#428081"/><stop offset="1" stop-color="#0c303b"/></linearGradient>
<radialGradient id="amber"><stop stop-color="#fec159" stop-opacity=".5"/><stop offset="1" stop-color="#fca750" stop-opacity="0"/></radialGradient>
<radialGradient id="halo"><stop stop-color="#f1d590" stop-opacity=".8"/><stop offset="1" stop-color="#f3c975" stop-opacity="0"/></radialGradient>
<linearGradient id="fade"><stop offset=".04" stop-color="#072529"/><stop offset=".28" stop-color="#09282d" stop-opacity=".97"/><stop offset=".48" stop-color="#09282d" stop-opacity=".77"/><stop offset=".66" stop-color="#09282d" stop-opacity="0"/></linearGradient>
<linearGradient id="base" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#092527" stop-opacity="0"/><stop offset="1" stop-color="#071f22"/></linearGradient>
</defs>`;
const sky=rect(0,0,1600,440,'url(#sky)')+
  many(165,()=>circle(r.int(0,1600),r.int(2,217),r.int(4,14)/10,'#f8eac5',`opacity="0.${r.int(3,9)}"`))+
  many(15,()=>glint(r.int(130,1600),r.int(10,177),r.int(4,10)/10))+
  circle(1190,150,224,'url(#halo)')+circle(1190,150,88,'#ffe5a8')+
  circle(1190,150,95,'none','stroke="#ffdf9b" stroke-opacity=".52"')+
  circle(1190,150,111,'none','stroke="#ffdf9b" stroke-opacity=".2"')+
  many(9,i=>cloud(680+r.int(0,940),90+i*17,r.int(55,122)/100,i<4?'#49808066':'#92b49f77'))+
  cloud(1277,166,.97,'#c8c790')+cloud(1095,200,.75,'#ffda8b')+
  many(5,i=>group(1290+r.int(0,104),70+r.int(5,66),stroke('M-10 -4Q-4 -4 0 0Q2 -6 10 -8','#142f36',1.8),r.int(6,14)/10));
let mountains='';
for (let j=0;j<3;j++) {
  const bottom=274+j*21;
  let line='M0 370';
  for(let i=0;i<27;i++) line+=` L${i*65} ${bottom+r.int(-60,20)}`;
  mountains+=path(line+'V387H0Z',['#4f8080','#376970','#21505a'][j]);
}
const coast=rect(0,320,1600,120,'url(#sea)')+
  many(125,()=>{const x=r.int(750,1600),y=r.int(320,436);return stroke(`M${x} ${y}h${r.int(5,50)}`,x>1160&&x<1260?'#e5b668':'#87b6a5',r.int(1,3),r.int(15,75)/100);})+
  path('M1321 336L1344 314 1388 309 1394 289 1443 286 1470 302 1512 285 1600 255V343Z','#123c46')+
  path('M1408 291L1423 318H1452L1432 294Z M1361 317L1340 335L1390 323Z','#24515c')+lighthouse(1419,291,.93)+
  path('M1415 211L1116 259L1146 311Z','#ffe19c44')+
  many(15,i=>pine(1476+i*10,301-i*2,r.int(20,55),'#123e43'))+
  many(60,i=>pine(696+i*9,325+r.int(-6,20),r.int(38,i<27?158:115),'#16434a'))+
  path('M460 341L761 278L895 291L995 300L1193 295L1256 318L1268 357L1324 383H483Z','#0e3037')+
  manor()+
  path('M650 368L971 304H1208L1280 328L1254 336L1291 352L1324 387L1341 408L1057 438H601Z','#09292e')+
  path('M1052 306L1213 306L1268 326L1160 311L1168 331L1103 323L1040 327Z M1213 322L1254 342L1278 369L1240 356Z','#215051')+
  path('M1055 306C1156 333 929 328 1100 351C1243 373 1127 391 1146 432L1085 433C1091 390 1194 379 1080 356C914 325 1146 333 1069 306Z','#ba8550')+
  many(27,i=>pine(680+i*13,350+r.int(-20,23),r.int(45,i<20?175:104),'#09292e'))+
  many(11,i=>pine(1146+i*13,338+r.int(-11,17),r.int(37,93),'#09292e'))+
  many(23,i=>pine(1328+i*13,462-i*2,r.int(41,110)+i*3,'#09282d'))+
  many(12,i=>pine(620+i*30,448,r.int(130,300),'#08262b'))+
  rect(0,360,1600,80,'url(#base)');
const cover=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 440">${gradient}${sky}${mountains}${coast}${rect(0,0,1600,440,'url(#fade)')}${many(50,()=>circle(r.int(0,800),r.int(0,370),r.int(3,10)/10,'#d0c190','opacity=".45"'))}${glint(105,121,.67)}${glint(597,78,.72)}${glint(706,286,.9)}</svg>`;
writeFileSync(new URL('../public/art/coast.svg',import.meta.url),cover);

