import {frontage} from './streets.js';

// Hand-cut skyline plates. The ten districts share a horizon, paper stock
// and line weights. Architecture, light and weather change between plates.
export const regions={
  crossing:'On the move',waterfront:'Along the water',stage:'After the curtain',
  gardens:'Under the leaves',making:'At the workbench',hospitality:'An open table',
  collections:'Private collections',science:'Field stations',market:'The high street',civic:'Club rooms'
};
const colours={
  any:['#071e2b','#175060','#dd9c61','#ffc976','#5e8790','#c77c47'],
  crossing:['#081e2a','#1f5966','#df9259','#ffd27a','#8aa39c','#b97345'],
  waterfront:['#082035','#185775','#dbb183','#ffdb98','#708ca5','#cd7345'],
  stage:['#271d30','#614357','#ec8a64','#ffce87','#986872','#b85a4d'],
  gardens:['#0c242c','#2d655d','#ebb36e','#ffe198','#759984','#c98850'],
  making:['#191e2b','#4f4a56','#e89065','#ffd382','#8b7678','#cd7046'],
  hospitality:['#112237','#2e5369','#e7a57c','#ffd47b','#748e9d','#ae6044'],
  collections:['#211f34','#424f6b','#edaf83','#ffe0a0','#82889e','#c48053'],
  science:['#101c33','#243f72','#9095b6','#ffe0a6','#566d98','#cb9169'],
  market:['#10252f','#336367','#d39064','#ffd686','#78998d','#c85938'],
  civic:['#0d2432','#315666','#e3a56e','#ffcf82','#648388','#ad6951']
};
const n=(count,f)=>Array.from({length:count},(_,i)=>f(i)).join('');
const g=(x,y,s,body,attrs='')=>`<g transform="translate(${x} ${y}) scale(${s})" ${attrs}>${body}</g>`;
const path=(d,fill,more='')=>`<path d="${d}" fill="${fill}" ${more}/>`;
const line=(d,col,w=1)=>path(d,'none',`stroke="${col}" stroke-width="${w}"`);
const box=(x,y,w,h,fill,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const circle=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const night='#0b2530',deep='#071d25',bay='#1b3b42',roof='#16333d',rim='#ebb774';
function drawFamily(f,p,use,paint,variant,venue){
  const [,,rose,gold,,brick]=p;
  const slate=paint('slate'),glow=paint('glow'),wall=paint('wall');
  const pattern=(x,y,k,dx=25)=>n(k,i=>use((i+variant+Math.floor(y))%5?'window':'shut',x+i*dx,y));
  const rail=(x,y,k)=>g(x,y,1,box(0,0,k*8,2,night)+box(0,11,k*8,2,night)+n(k,i=>box(i*8+1,0,2,12,night)));
  const wing=(x,y,w,h,kind=0)=>g(x,y,1,
    box(0,0,w,h,wall)+box(0,0,10,h,'#592f2a66')+box(w-8,0,8,h,'#ffce8244')+
    path(`M-6 3L9 -25H${w-9}L${w+6} 3Z`,slate)+line(`M-6 3H${w+5}`,night,5)+line(`M-5 2H${w+4}`,rim)+
    pattern(10,11,Math.floor(w/25))+(kind?pattern(10,49,Math.floor(w/25)):'')+
    box(-3,h-5,w+6,5,night)+box(0,41,w,3,'#40232266'));
  const flag=(x,y)=>g(x,y,1,box(-1,-26,2,32,night)+circle(0,-28,2,gold)+path('M1-26Q13-31 28-22Q11-23 1-15Z','#cb583d'));
  const tower=(x,y,clock=true)=>g(x,y,1,
    box(-23,0,46,456-y,wall)+box(-23,0,8,456-y,'#4a262886')+box(15,0,8,456-y,'#ffc0674c')+
    path('M-29 4 Q-10-9 0-52 Q7-12 29 4Z',slate)+line('M0-50Q8-12 29 4',rim,2)+
    line('M-27 4H27 M-26 44H26 M-25 50H25',night,5)+line('M-26 3H26 M-24 43H24',gold)+
    (clock?use('clock',0,23):use('window',-8,10,1.2))+use('window',-7,60)+
    use('entry',0,456-y,1.2)+flag(0,-46));
  const crest=(x,y,s)=>g(x,y,s,path('M-45 0L0-47L45 0Z',wall)+line('M-48 0L0-50L48 0',night,7)+
    line('M-48-2L0-52L48-2',rim,1.5)+circle(0,-18,9,night)+circle(0,-18,6,gold)+
    line('M-7-18H7M0-25V-11',brick,2));
  const rotunda=(x,y,w)=>g(x,y,w,path('M-64 0A64 64 0 0 1 64 0Z',slate)+
    n(7,i=>line(`M0-64Q${(i-3)*18}-51 ${(i-3)*15} 0`,'#ffcc8570',1.4))+
    box(-69,-2,138,7,night)+box(-66,-3,132,1.8,rim)+box(-9,-82,18,20,night)+
    use('window',-5,-80,.65)+path('M-13-81L0-98L13-81Z',roof)+line('M0-96V-108',gold,1.7));
  const glass=(x,y,k)=>g(x,y,k,path('M-64 53V0A64 64 0 0 1 64 0V53Z',glow)+
    n(9,i=>line(`M0-64Q${(i-4)*20}-54 ${(i-4)*16} 0V53`,bay,2))+
    line('M-63 0H63 M-63 28H63 M-53-34H53 M-35-52H35',bay,3)+
    n(6,i=>use('tree',-53+i*20,54,.39+(i%3)*.12))+box(-65,47,130,6,night));
  if(venue){
    const result=frontage(venue,{n,g,box,circle,path,line,night,deep,bay,roof,rim,wall,glow,slate,gold,brick,
      pattern,rail,wing,flag,tower,crest,rotunda,glass,use});
    if(result)return result;
  }
  switch(f){
    case 'crossing':return wing(85,379,310,78,1)+glass(325,419,.77)+
      box(85,407,300,6,night)+rail(86,393,37)+tower(176,325)+
      g(238,458,1,box(-13,-16,167,12,night)+path('M6-17V-39H36V-28H80V-13Z',deep)+
        box(12,-33,17,12,gold)+box(59,-44,9,22,deep)+box(55,-46,17,4,deep)+
        box(88,-36,76,30,deep)+pattern(95,-34,3)+n(5,i=>circle(12+i*16,-6,8,deep)+circle(12+i*16,-6,4,brick)));
    case 'waterfront':return path('M238 340L59 415H0V390Z','#ffedb14a')+wing(248,403,92,53)+
      path('M195 456L215 302H251L275 456Z','#eac492')+path('M195 456L215 302H227L224 456Z','#83504b')+
      path('M210 347L256 340L260 367L206 373Z M201 410L266 401L270 429L198 438Z','#b14d3e')+
      box(205,308,56,9,night)+box(215,275,36,29,glow)+rail(201,293,8)+line('M214 305V273H251V305M225 303V274M241 303V274',night,3)+
      path('M206 276L233 253L260 276Z',night)+box(232,235,2,24,night)+circle(233,235,3,rim)+
      use('entry',233,456,.88)+use('window',229,368)+use('torch',235,290,.9)+
      g(380,472,.88,path('M-34-12H38L29 0H-21Z',night)+line('M0-10V-86',night,2)+path('M-2-87L-2-18H-36Z M3-61L32-18H3Z',rim));
    case 'gardens':return glass(155,410,.87)+glass(334,410,.87)+glass(244,382,1.42)+
      rail(88,443,40)+use('entry',244,456,1.4)+line('M244 294V268',night,4)+circle(244,266,4,rim);
    case 'science':return wing(92,401,286,56)+box(155,373,170,83,wall)+pattern(170,389,6)+
      g(240,373,1,path('M-96 0A96 96 0 0 1 96 0Z',slate)+line('M-97 0H97',rim,4)+
        line('M-32-90Q-74-58-73 0M44-84Q76-50 73 0M18-94Q47-48 43 0',bay,4)+
        path('M14-96L36-90L86-44L92-26L53-22Z',deep)+
        g(45,-50,1,box(0,-10,94,20,roof)+box(20,-9,66,4,rim)+box(79,-14,16,28,night)+box(87,-14,3,28,rim),'transform-origin="0 0"').replace('scale(1)','scale(1) rotate(-36)'))+
      rail(156,414,21)+use('entry',240,456,1.1);
    case 'making':return n(3,i=>g(168+i*61,0,1,box(-11,290+i*21,22,146-i*21,wall)+box(-14,281+i*21,28,12,brick)+box(-13,307+i*21,26,4,roof)))+
      n(4,i=>g(98+72*i,394,1,path('M0 62V-30L72-64V62Z',wall)+path('M6-27L64-54V-27Z',glow)+
        line('M-3-30L75-66M0-23H70',night,4)+pattern(8,-13,2,36)+pattern(8,19,2,36)))+use('entry',232,456,1.3);
    case 'market':return n(4,i=>wing(74+i*84,362+(i%3)*10,85,96,1)+crest(116+i*84,366+(i%3)*10,.89))+
      n(4,i=>g(71+i*85,416,1,box(1,0,83,40,night)+box(6,5,73,22,glow)+
        n(7,j=>path(`M${j*12} 0l4 -19h11l-3 19q-6 11-12 0`,j%2?'#f7cf8e':i%2?'#27655e':'#b64f32'))+
        n(7,j=>circle(12+j*10,23,6,j%2?'#eba63e':'#b65b39'))+box(3,28,79,10,brick)));
    case 'stage':return wing(102,367,276,89,1)+rotunda(238,365,.93)+
      box(183,329,110,123,wall)+crest(238,336,1.35)+pattern(194,339,4)+
      n(3,i=>use('entry',204+i*34,456,1.3))+path('M163 395L180 375H298L313 395L297 410H180Z','#872f2d')+
      box(181,382,115,20,glow)+n(14,i=>circle(175+i*10,380,2.6,gold)+circle(175+i*10,405,2.6,gold));
    case 'collections':return wing(79,383,316,73,1)+rotunda(237,368,1.04)+box(149,365,176,91,wall)+
      pattern(164,380,6)+use('entry',237,453,1.68)+n(6,i=>g(161+i*30,371,1,
        box(0,0,10,80,'#e4b785')+box(1,4,3,63,'#aa664d')+box(-3,-5,16,7,rim)+box(-4,71,18,7,rose)))+
      path('M132 366L237 314L342 366Z',brick)+line('M136 364L237 315L338 364Z',gold,4)+
      box(125,448,221,10,roof);
    case 'civic':return wing(103,372,274,84,1)+crest(158,372,1.05)+crest(320,372,1.05)+
      tower(234,308)+rail(101,407,34)+flag(143,323)+flag(305,323);
    default:return wing(85,384,306,72,1)+wing(143,355,184,101,1)+
      (f==='hospitality'?crest(236,355,1.7)+use('entry',235,456,1.3)+rail(146,385,23):tower(238,307))+
      wing(96,385,79,72,1)+wing(305,383,81,74,1)+crest(135,385,.97)+crest(345,383,.99)+
      use('entry',136,456,.79)+use('entry',347,456,.78);
  }
}

export function plate(f='any',id='front',venue=''){
  const p=colours[f]||colours.any;
  const [top,mid,low,gold,far,brick]=p;
  let seed=1;
  for(const ch of f+venue)seed=(seed*31+ch.charCodeAt(0))%65536;
  const rnd=k=>{seed=(seed*25173+13849)%65536;return Math.floor(seed*k/65536);};
  const code='plate-'+id.replace(/[^a-z0-9]/gi,'')+'-';
  const paint=x=>'url(#'+code+x+')';
  const use=(name,x,y,s=1)=>`<use href="#${code}${name}" transform="translate(${x} ${y}) scale(${s})"/>`;
  const def=(name,body)=>`<g id="${code}${name}">${body}</g>`;
  const blend=(key,tones,radial=false)=>{
    const tag=radial?'radialGradient':'linearGradient';
    return `<${tag} id="${code}${key}" ${radial?'':'x1="0" y1="0" x2="0" y2="1"'}>${tones.map(t=>`<stop offset="${t[0]}" stop-color="${t[1]}" stop-opacity="${t[2]??1}"/>`).join('')}</${tag}>`;
  };
  const window=path('M0 24V6Q7-6 14 6V24Z',night)+path('M2 23V7Q7-3 12 7V23Z',paint('glow'))+
    line('M7 2V23 M2 11H12',brick,1.5)+box(-2,23,18,2,rim);
  const defs=blend('sky',[[0,top],[.28,top],[.5,mid],[.65,low],[.76,mid],[1,deep]])+
    blend('slate',[[0,far],[.75,roof],[1,night]])+
    blend('wall',[[0,brick],[.58,'#a35539'],[1,'#5b3931']])+
    blend('glow',[[0,'#fff5b9'],[.55,gold],[1,'#e68133']])+
    blend('haze',[[0,gold,.85],[.38,gold,.3],[1,gold,0]],true)+
    def('tree',box(-2,-57,4,58,deep)+path('M0-108L-9-79L-5-80L-15-58L-8-61L-19-37L-11-40L-23-12L-9-18L-29-2Q0-14 27-3L14-22L21-18L11-42L18-38L8-63L14-59L5-83L9-79Z','currentColor'))+
    def('torch',circle(0,0,36,paint('haze'))+path('M-4 0L-6-12L0-17L6-12L4 0Z',night)+box(-3,-10,6,8,gold)+box(-1,0,2,46,night))+
    def('window',window)+def('shut',box(0,2,14,21,bay)+line('M0 24H14',rim,2))+
    def('entry',path('M-14 0V-29A14 14 0 0 1 14-29V0Z',night)+path('M-11 0V-27A11 11 0 0 1 11-27V0Z',paint('glow'))+
      line('M0-37V0 M-13-25H13 M-11-6H11',brick,2))+
    def('clock',circle(0,0,17,night)+circle(0,0,14,gold)+circle(0,0,12,'#fff2b9')+
      line('M-6-4L0 0L4-9 M0-12V-10 M0 10V12 M-12 0H-10 M10 0H12',night,2))+
    def('star',path('M0-7Q0 0 5 0Q0 0 0 7Q0 0-5 0Q0 0 0-7',gold));
  const moonX=328+rnd(40),moonY=282+rnd(21);
  const sky=box(0,0,480,700,paint('sky'))+
    n(88,i=>i%12?circle(rnd(480),rnd(343),.4+rnd(10)/10,gold):use('star',rnd(480),rnd(310),.42+rnd(6)/10))+
    circle(moonX,moonY,155,paint('haze'))+circle(moonX,moonY,48,paint('glow'))+
    n(12,i=>g(rnd(600)-114,230+rnd(160),.4+rnd(80)/100,
      path('M0 0Q9-6 30-6Q52-27 85-12Q94-14 106-7Q143-8 168 0Z',i%3?far:gold),'opacity=".29"'))+
    n(3,i=>g(130+i*21,269+(i%2)*13,.72+i*.09,path('M-10 0Q-3-2 0 4Q3-1 11-1Q4 1 0 7Q-4 2-10 0Z',night)));
  const ridges=path('M0 391L60 315L87 343L146 312L236 410L377 314L398 333L455 280L491 337V498H0Z',far,'opacity=".7"')+
    path('M0 334Q124 358 209 431L389 361L493 321V524H0Z',mid)+
    `<g color="${bay}">${n(42,i=>use('tree',12*i,431+rnd(23),.32+rnd(55)/100))}</g>`+
    path('M0 401Q120 459 238 449L480 391V486H0Z',bay);
  const house=line('M70 456H413',night,6)+line('M50 460H421',gold)+drawFamily(f,p,use,paint,rnd(9),venue);
  const water=f==='waterfront'||f==='any'||['mill','birds','whales','lido','lily','fish','spa','hotel'].includes(venue);
  const ground=path('M0 441Q62 448 110 461Q320 466 480 442V700H0Z',paint('slate'))+
    (water?
      n(72,()=>box(40+rnd(345),468+rnd(113),2+rnd(85),1+rnd(2),rnd(3)?gold:rim,'opacity=".'+(1+rnd(4))+'"'))+
      path('M0 456L86 466L161 487L202 493L71 521L14 564Z M480 430L390 466L323 481L461 527L480 543Z',night):
      path('M230 455Q156 487 249 505T166 566L230 594Q413 553 271 507T254 455Z',rim));
  const landscape=`<g color="${night}">${n(12,i=>use('tree',i%2?388+rnd(120):rnd(94),472+rnd(55),.62+rnd(80)/100))}</g>`+
    use('torch',173,415,1.16)+use('torch',306,416,1.16)+
    `<g color="${deep}">${n(12,i=>use('tree',i%2?420+rnd(95):rnd(66)-14,508+rnd(45),1.25+rnd(130)/100))}</g>`+
    path('M0 494Q86 502 112 535Q303 567 393 527L480 502V700H0Z',deep)+
    n(14,()=>use('star',rnd(480),475+rnd(123),.32+rnd(8)/10));
  return `<svg class="vista" aria-hidden="true" viewBox="0 0 480 680" preserveAspectRatio="xMidYMid slice">
    <defs>${defs}</defs>${sky}${ridges}${ground}<g class="elevation">${house}</g>${landscape}</svg>`;
}
