import {instruments} from './instruments.js';
import {curios} from './curios.js';
// Illustrations share a 120 by 88 coordinate system. They are used both
// in the room and on the felt work surface. No state or purpose badges.
const ink='#1d302e',dark='#472b20',gold='#ebac4f',glint='#ffe5a2',red='#aa452f',paper='#f9e4b6',
  wood='#a46035',metal='#829997',jade='#3e7771',sky='#aad4bf',cream='#fff5cf',navy='#25495b';
const p=(d,f=gold,w=2,s=ink)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const l=(d,s=ink,w=2)=>p(d,'none',w,s);
const c=(x,y,r,f,w=2,s=ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const e=(x,y,w,h,f,b=2)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${f}" stroke="${ink}" stroke-width="${b}"/>`;
const r=(x,y,w,h,f,a=2,b=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${a}" fill="${f}" stroke="${ink}" stroke-width="${b}"/>`;
const g=(transform,body)=>`<g transform="${transform}">${body}</g>`;
const n=(k,fn)=>Array.from({length:k},(_,i)=>fn(i)).join('');
const two=fn=>n(2,i=>g(i?'translate(120 0) scale(-1 1)':'',fn(i)));
const handle=l('M46 23V14Q46 10 51 10H69Q74 10 74 14V23',ink,6)+l('M46 23V14Q46 10 51 10H69Q74 10 74 14V23',gold,2);
const cog=(x,y,s,color)=>g(`translate(${x} ${y}) scale(${s})`,
  p('M-4 -20H4L5 -15L9 -13L14 -16L19 -9L14 -5V-3L20 0L18 8L12 7L10 11L11 17L3 20L0 14H-4L-8 19L-15 15L-13 9L-15 6L-20 5L-19 -4L-14 -5L-12 -9L-15 -14L-8 -19L-5 -14Z',color)+
  c(0,0,10,dark)+c(0,0,6,glint)+c(0,0,2,ink,0));
const bell=e(60,69,41,9,dark)+e(60,65,43,8,wood)+e(60,59,38,8,gold)+
  p('M27 55Q27 23 60 23Q93 23 93 55Q60 68 27 55Z',gold)+p('M60 24Q88 36 82 57L92 54Q91 28 60 24',wood,0)+
  l('M36 44Q39 33 52 31',cream,5)+l('M26 51Q60 62 94 51',wood)+r(56,14,8,12,wood)+e(60,14,12,4,glint);
const spool=f=>e(60,67,29,9,dark)+e(60,63,29,9,gold)+r(37,18,46,44,f)+e(60,58,23,6,f)+
  n(9,i=>l(`M37 ${20+i*4}q22 ${(i%3)*3+5} 46 0`,i%2?glint:dark,1.6))+
  l('M40 34Q72 40 80 56Q104 76 112 61',f,4)+e(60,21,30,10,wood)+e(60,17,30,10,gold)+e(60,17,9,4,dark);
const cup=(f=cream)=>e(58,67,46,10,paper)+e(58,65,34,6,wood)+
  p('M86 27C119 11 118 60 77 55L81 49C108 50 107 24 87 35Z',paper)+
  p('M21 25H92Q91 64 64 65H49Q22 63 21 25Z',f)+l('M23 36Q58 48 90 36M26 44Q55 56 87 44',navy,3)+
  e(56.5,25,35.5,10,cream)+e(57,26,30,6,dark)+l('M38 26Q44 23 56 23',glint,1.5);
const book=(f=red)=>p('M11 29L86 16L109 30V67L32 81L11 65Z',f)+p('M15 37L30 46V76L15 63Z',dark)+
  p('M31 46L106 33V63L31 76Z',paper)+n(4,i=>l(`M34 ${52+i*6}l69 -13`,'#b78152',1.3))+
  p('M9 24L87 11L111 29L31 44L9 29Z',f)+l('M10 27L30 44V79M22 23L40 40M30 21L48 38',gold)+
  p('M45 24L78 18L89 26L56 33Z',paper,1.5)+l('M54 25L75 21M59 28L78 24',ink,1)+
  p('M74 54L85 52L92 75L84 71L81 77Z',f,1.5);
const sheet=g('rotate(-7 60 45)',r(18,18,83,54,wood,3)+r(15,16,83,54,paper,3)+
  l('M16 68L50 40M97 68L63 40','#ad7545')+p('M15 17L51 46Q56 50 62 46L98 17Z',cream)+c(57,44,10,red)+c(57,44,6,red,1,glint)+
  p('M53 44l4 -4 4 4 -4 4Z',gold,0));
const tray=(f=wood)=>p('M7 61L26 29H97L113 61V74H7Z',f)+p('M16 58L30 36H92L103 58Z',dark)+l('M8 62H112',ink,3)+
  lineGilt()+r(46,64,28,7,gold)+l('M53 67H67');
function lineGilt(){return l('M12 71H41 M80 71H108 M10 59L26 31H95',glint,1.5)}
const jar=f=>p('M44 20H76V30Q94 39 94 49V67Q92 76 60 76Q28 76 26 67V49Q26 39 44 30Z',f)+
  e(60,20,18,6,f)+r(44,10,32,13,wood,3)+e(60,10,16,4,gold)+l('M34 49Q34 43 44 38M34 58v6',glint,4)+r(43,42,35,24,paper,3)+
  l('M50 48h21M50 58h17M50 53h14',jade,1.5);
const cabinet=r(17,14,89,61,dark)+r(12,10,97,9,wood)+r(13,72,95,6,wood)+
  n(3,i=>g(`translate(0 ${i*17})`,r(21,20,81,17,i===0?'#c07e4d':wood)+l('M26 23H96',glint,1.2)+
    r(49,23,24,10,gold)+r(53,25,16,6,paper,0,1)+c(34,28,3,gold)+c(88,28,3,gold)));
const frame=r(10,16,100,59,wood)+r(16,22,88,46,ink)+n(4,i=>g(`translate(${18+i*21} 24)`,r(0,0,21,42,i%2?wood:'#c28148')+
  l('M4 4V37H17',glint,1.4)+c(10,18,3,gold)));
const box=handle+r(11,25,98,51,wood,4)+r(9,20,102,21,'#cb743d',6)+r(12,40,96,5,dark)+
  two(()=>r(22,20,9,56,gold)+n(3,i=>c(26.5,26+22*i,1.6,ink,0)))+
  r(50,34,20,25,gold,3)+c(60,43,4,dark,1)+p('M60 42L56 54H64Z',ink,0)+l('M35 25H85',glint,1.8);
const scale=r(24,70,72,8,wood)+r(56,19,8,51,gold)+p('M15 24H105L66 16H54Z',gold)+c(60,18,6,red)+
  two(()=>l('M8 53L24 24L40 53')+p('M4 52Q24 78 44 52Z',gold)+l('M12 55H36',glint));
const clock=c(60,43,36,wood)+c(60,43,32,gold)+c(60,43,28,paper)+
  n(12,i=>g(`rotate(${30*i} 60 43)`,l('M60 18v4',ink,2)))+l('M49 36L60 43L69 25',ink,3)+c(60,43,3,red);
const plant=n(7,i=>g(`rotate(${i*21-63} 60 49)`,p('M60 51Q39 23 60 4Q81 23 60 51Z',i%2?jade:'#81a45a')+l('M60 48V17',glint,1.3)))+
  p('M34 48H86L78 78H42Z',red)+r(30,43,60,10,gold)+l('M40 58l10 9 10-9 10 9 10-9',glint,2);
const tools={
  bell,plant,cup:cup(),paper:sheet,book:book(jade),cabinet,case:box,rail:frame,
  gear:r(15,32,91,42,jade,6)+r(12,67,96,9,wood)+cog(39,38,1.02,gold)+cog(74,36,.93,metal)+
    r(66,58,32,5,gold)+l('M106 54h7V29',gold,4)+c(113,29,5,red),
  spool:spool(red),bottle:jar(jade),tray:tray()+g('translate(25 14) scale(.65)',sheet),
  pass:g('rotate(-9 60 46)',r(16,15,88,57,paper,6)+r(20,19,80,49,cream,4,1)+r(16,20,88,9,jade)+
    r(25,35,24,26,gold)+c(37,43,5,ink)+p('M29 58Q37 39 45 58Z',ink,0)+l('M57 40H93M57 47H89M57 54H79',navy,2))
};
const basket=two(()=>l('M26 46Q26 9 60 10',dark,7)+l('M26 46Q26 9 60 10',gold,3))+
  p('M14 36H106L94 74H26Z',wood)+n(5,i=>l(`M${16+i*2} ${40+7*i}h${88-i*4}`,gold,3))+
  n(9,i=>l(`M${20+i*10} 36L${28+i*8} 73`,i%2?dark:paper,2))+r(12,32,96,7,gold,3);
const ball=(f=red)=>c(60,44,34,f)+n(2,i=>l(`M${41+i*6} 16Q${84+i*6} 36 ${64+i*6} 77`,cream,1.5))+
  n(6,i=>l(`M${41+i*7-i*i*.65} ${22+i*9}l8 -4`,glint,1.4))+l('M34 39Q35 30 41 26',glint,4);
const pillow=f=>p('M15 17Q60 25 105 17Q98 45 105 70Q59 65 15 70Q22 47 15 17Z',f)+
  p('M22 24Q60 30 98 24Q91 44 98 63Q60 59 22 63Q28 45 22 24Z',f,1.5,glint)+
  n(3,i=>c(37+i*22,43,2,gold,1));
const disc=f=>e(60,48,51,24,dark)+e(60,43,52,24,f)+e(60,43,47,21,f,1)+e(60,43,30,13,f,1)+e(60,43,7,3,paper);
const cloth=f=>p('M17 48L48 16L106 31L82 67L16 64Z',f)+p('M15 45L48 10L105 23L77 59Z',paper)+
  n(6,i=>l(`M${25+i*9} ${44+i*2}l26 -29`,f,4))+n(4,i=>l(`M${25+i*7} ${40-i*7}l53 11`,f,2));
const fan=two(()=>n(5,i=>g(`rotate(-${i*17} 60 74)`,
  p('M60 74Q46 25 50 13L60 6L67 15L60 74',i%2?paper:jade,1.4)+l('M60 24V73',gold,1))))+c(60,74,5,gold);
const mallet=g('rotate(-32 60 44)',r(10,37,86,12,wood,6)+l('M16 42H62',glint)+r(66,18,29,51,wood,4)+
  twoSided()+l('M73 20v40M88 20v40',glint));
function twoSided(){return r(63,13,35,8,gold)+r(63,65,35,8,gold)}
const ring=(f=gold)=>c(60,44,33,f,2)+c(60,44,27,ink,1)+c(60,44,26,paper,1)+
  l('M60 22v43M39 43h42M47 30l26 26M47 56l26 -26',f,2)+c(60,44,6,f);
const quill=g('rotate(-47 60 42)',p('M59 80L57 12H63L61 80L60 83Z',gold)+r(55,5,10,15,red));
const fold=p('M18 24L61 18L100 9V62L61 73L18 79Z',paper)+l('M60 18v54M22 32l32 -5M23 40l31 -5M23 48l30 -5M23 55l17 -3M67 25l24 -6M67 33l24 -5M67 42l12 -3',jade);
const shade=p('M37 64H83L74 17H46Z',wood)+r(36,9,48,15,gold)+r(26,64,68,10,dark)+
  p('M47 23H73L79 60H41Z',glint)+l('M47 23L79 60M73 23L41 60',wood,2);
const pitcher=p('M78 31Q113 20 94 57L80 64M18 14H74V27Q103 46 82 72H26Q9 52 35 28Z',paper)+
  l('M23 47Q50 57 87 48M23 56Q50 66 87 57',navy,3)+l('M34 40l13 -11',glint,4);
const strap=n(3,i=>g(`translate(0 ${15-i*5})`,e(60,39,47,23,wood)+e(60,39,37,16,dark)+e(60,37,28,12,paper)))+
  r(45,53,34,22,gold)+r(49,57,26,14,wood)+l('M61 53v12',glint,4);
const tongs=g('rotate(-36 60 44)',two(()=>p('M60 10V40L48 73H40L56 39L52 11Z',metal))+c(60,35,5,gold));
const cylinder=g('rotate(32 60 44)',r(16,28,86,32,wood,8)+e(20,44,11,16,gold)+e(20,44,5,8,dark)+l('M32 33H94',glint,2));
const slab=p('M12 27L77 11L106 23V60L38 78L12 65Z',metal)+
  p('M12 27L77 11L106 23L38 43Z',sky)+l('M38 43V78M49 33L69 20M54 29L52 21M60 26L72 28',ink);
const lamp=c(60,34,25,glint)+p('M43 51L47 69H73L77 51',glint)+r(47,65,26,11,metal)+
  l('M53 56L46 33L59 39L71 33L64 56M48 69h24',ink,1.6)+l('M44 32Q47 20 56 19',cream,4);
const float=p('M60 9Q38 9 38 35L50 53H70L82 35Q82 9 60 9Z',red)+p('M38 35L53 68H67L82 35Z',paper)+r(55,66,10,12,jade);
const rack=r(9,18,102,29,wood)+l('M14 23H106',glint,1.5)+n(4,i=>g(`translate(${23+i*24} 31)`,c(0,0,8,gold)+l('M0 0V23Q0 34 9 32L11 26',ink,7)+l('M0 0V23Q0 34 9 32L11 26',gold,4)));
const tube=l('M15 63V46H35V20H56V64H79V26H98V59',dark,15)+l('M15 63V46H35V20H56V64H79V26H98V59','#d58a40',10)+l('M13 63V44H33V18H54V62H77V24H96V59',glint,2)+
  n(3,i=>r(6+i*42,52,18,8,gold));
const typeCase=tray()+n(3,i=>l(`M${38+i*16} 36v21`,gold,2))+l('M24 46H97',gold,3);
const deskPad=g('rotate(-5 60 44)',r(11,13,98,62,wood,5)+r(15,17,90,54,jade)+r(30,20,60,48,paper)+
  l('M35 29h48M35 35h48M35 41h25M35 54h34M35 60h18',jade,1.5)+quill);
const stamp=r(22,58,76,15,wood)+p('M42 57H78L66 48V33Q86 10 60 9Q34 10 54 33V48Z',wood)+r(48,33,24,7,gold)+
  l('M50 20Q54 14 60 14',glint,2);
const acorn=p('M36 50Q36 20 60 20Q85 20 85 50V71H36Z',red)+r(24,60,72,13,gold,6)+c(60,17,8,paper)+
  n(4,i=>l(`M${44+10*i} 32v26`,paper));
const exhibits=curios({ink,dark,gold,glint,red,paper,wood,metal,jade,sky,cream,navy,
    p,l,c,e,r,g,n,two,cog,bell,spool,cup,tray,jar,basket,
    ball,pillow,disc,cloth,fan,mallet,ring,shade,pitcher,strap,tongs,cylinder,
    slab,float,deskPad});
const counters=instruments({ink,dark,gold,glint,red,paper,wood,metal,jade,sky,cream,navy,
    p,l,c,e,r,g,n,two,cog,tray,clock,stamp,spool});
const hat=p('M26 56L32 29Q60 19 82 32L91 54Q63 64 26 56Z','#4b4b49')+
  l('M31 47Q60 54 86 47',dark,6)+e(57,60,46,7,'#48483f')+l('M30 57Q65 62 89 55',metal,2);
// One peg hangs below the row. The hat sits on that lower peg.
const hatStand=r(51,6,18,73,dark,3)+r(55,9,9,65,wood)+r(6,11,108,24,wood,4)+
  l('M11 15H108',glint,1.5)+n(3,i=>g('translate('+(20+i*40)+' 21)',
    c(0,0,7,gold)+l('M0 0V16Q0 24 8 21L9 17',ink,7)+l('M0 0V16Q0 24 8 21L9 17',gold,4)))+
  c(60,51,7,gold)+g('translate(14 28) scale(.78) rotate(-8 60 52)',hat);
// An old floor plan with a pencil on its string. These are the outlines of
// rooms on a flyleaf. The movable furnishings belong to the separate survey.
const surveyBook=r(4,15,112,61,red,4)+r(8,11,104,60,paper,3)+
  two(()=>p('M10 12Q35 6 60 15V72Q35 62 10 67Z',cream))+
  l('M60 15V70M56 17V66M64 17V66','#a07a53',1.5)+
  l('M17 24V58H48V24H17M30 24V36M30 47V58M17 38H24M36 38H48M39 38V47',jade,2.7)+
  l('M18 18H37M70 22H87M70 32H99M70 40H95M70 48H97M70 56H82',wood,2)+
  l('M60 71Q71 85 79 76Q81 73 87 74',ink,1.5)+
  g('rotate(21 95 43)',p('M92 16H99V68L95.5 78L92 68Z',gold)+r(92,18,7,7,metal,0,1)+l('M92 67H99M95 74L95.5 77',dark,2));
// A working scale model sits beside the varnish in the third edition.
// The miniature has plain planks. The playable route is on the actual board.
const floorModel=p('M14 48L85 38L113 64L111 71L37 83L9 59V54Z',dark)+
  p('M10 52L86 40L113 65L37 78Z',glint)+
  l('M16 58L92 46M24 65L99 53M31 72L106 60',wood,2)+
  n(2,i=>c(30+i*37,52,6,metal,2)+c(30+i*37,52,2,glint,1))+
  r(18,13,60,37,jade,3)+r(15,10,66,7,wood)+r(22,20,52,12,paper,1)+r(22,34,52,12,paper,1)+
  l('M42 25h12M42 39h12',dark,3)+g('translate(61 21) scale(.49)',jar(wood));
const tags=g('rotate(-16 60 44)',p('M28 22H95L105 32V57H28L16 45V34Z',wood)+c(30,39,5,dark))+
  g('rotate(12 60 44)',p('M33 32H104V69H33L18 56V46Z',gold)+c(34,51,6,dark)+l('M49 41H96M49 60H96',glint,3))+
  l('M31 45C15 43 4 15 23 16C37 17 42 28 39 33',navy,4);
const waxBlock=r(10,19,100,55,paper,5)+r(15,14,90,50,wood,8)+r(20,19,80,40,red,6)+
  l('M26 43V28Q26 24 30 24H84','#fdaf73',3)+l('M93 34V50Q93 54 88 54H41',dark,2);
// Portable things belong to the picture even before inspection. Keep the
// wrappers plain. A loose tin has no keyhole and an inlay has no padlock.
// No number of slips, cuts, tabs or positions here depends on a puzzle.
const tin=(body,lid,trim)=>p('M20 28H100V62C100 83 20 83 20 62Z',body)+
  l('M21 56C21 76 99 76 99 56',trim,3)+l('M29 40V60',sky,3)+l('M90 39V58',ink,4)+
  p('M17 24H103V32C103 54 17 54 17 32Z',lid)+e(60,24,43,14,lid)+
  e(60,24,36,10,trim,1)+e(60,24,32,8,body,1)+
  l('M27 37Q40 43 68 43',cream,2)+l('M42 23L52 21L60 24L69 21L80 23',trim,2);
const biscuit=r(14,35,92,41,red,7)+r(11,22,98,26,gold,5)+
  p('M11 24L23 12H96L109 24V38H11Z',red)+l('M15 27H105M15 34H105',glint)+
  r(25,51,70,18,glint,8)+p('M35 61H84L74 55H68L66 51L63 56L56 52L49 57L46 53Z',red,1)+
  l('M31 65H88',wood,2);
const purse=g('rotate(-6 60 46)',r(13,18,94,58,dark,8)+r(15,12,90,51,wood,6)+
  r(13,32,94,42,'#9c4c31',8)+p('M14 24Q14 17 21 17H99Q106 17 106 24V35L66 53H54L14 35Z','#c07744')+
  l('M21 35L55 49H64L99 34M21 69H98',glint,1.5)+r(50,29,20,32,dark,7)+
  c(60,45,7,gold)+c(58,43,2,cream,0));
const sleeve=g('rotate(-7 60 45)',r(19,13,81,59,wood,3)+r(26,8,65,46,paper,2)+
  l('M31 14H83M31 20H56',wood,1.5)+p('M18 24H44C45 40 75 40 76 24H100V74H18Z','#b47545')+
  l('M23 28V69H95V29',glint,1.6)+p('M22 67L40 54L72 54L96 67Z',wood,0)+
  r(38,42,41,12,paper,2,1)+l('M44 48H73',wood));
const meals=r(7,17,106,60,dark,6)+r(9,14,102,57,jade,5)+l('M59 15V69M62 15V69',ink)+
  two(()=>r(15,22,38,26,paper,2)+l('M21 31H45M22 36H36',wood,2)+
    p('M13 40L55 45V64H13Z',navy)+l('M18 60H50',glint,1.4)+
    c(32,52,7,cream,1)+c(32,52,4,paper,1));
const inlaid=r(10,29,100,43,dark,5)+r(11,23,98,43,wood,3)+
  p('M9 22L23 10H97L111 22V55H9Z',gold)+r(14,23,92,28,dark)+
  n(3,i=>g('translate('+(i*30)+' 0)',r(17,25,26,24,i===1?jade:wood,1,1)+
    p('M30 28L40 37L30 46L20 37Z',glint,1)+c(30,37,3,red,1)))+
  l('M22 61H98',dark,2)+r(46,56,28,6,gold,3,1);
const wide=r(5,17,110,61,dark,4)+r(6,12,108,61,wood,3)+r(12,18,96,49,glint,2)+
  r(16,22,88,41,dark,1)+l('M18 52H102',jade,6)+two(()=>r(19,18,12,10,metal,2)+
    c(25,23,2,paper,1)+r(19,58,12,9,metal,2)+c(25,62,2,paper,1));
const printPaper=(f,a)=>g('rotate('+a+' 60 44)',r(33,10,55,67,paper,2)+r(38,15,45,52,sky,1)+
  c(69,28,8,cream,0)+p('M38 66V41L47 32L63 51L72 41L83 53V66Z',f,1)+l('M42 60H57M65 62H80',sky,2));
const slips=n(2,i=>g('translate('+(i?15:-16)+' 0)',printPaper(i?jade:navy,i?8:-12)));
const namesOnCards=n(2,i=>g('rotate('+(i?7:-12)+' 60 41) translate(0 '+(i?7:-7)+')',
  r(21,24,78,43,paper,2)+r(25,28,70,35,cream,2,1)+l('M40 42H82M49 50H70',wood,2)));
const byName={
  'Small tin':tin(jade,metal,glint),'Packing tin':biscuit,'Inlaid lid':inlaid,
  'Paper sleeve':sleeve,'Folded sheet':fold,
  'Photograph scrap':printPaper(navy,-9),'Print fragments':slips,'Place cards':namesOnCards,
  'Brass tags':tags,'Wax impression':waxBlock,'Soft impression':waxBlock,
  'Tube end':tube,'Entry print':deskPad,'Exit print':deskPad,'Contact prints':deskPad,
  'Brass housing':r(12,24,96,47,jade,6)+r(10,66,100,10,wood)+cog(38,37,1.12,gold)+cog(76,36,.97,metal)+
    r(78,55,20,4,gold)+c(76,36,9,glint)+c(76,36,6,dark)+l('M74 36h4',gold,1.7),
  'Shutters':r(11,12,98,64,wood)+two(()=>r(15,16,43,55,dark)+n(6,i=>r(18,19+8*i,37,7,jade,1,1)))+r(44,46,32,7,gold)+c(59,49,3,ink),
  'Brass fitting':cog(60,44,1.8,gold),'Brass tab':cog(60,44,1.5,gold),'Copper end':tube,
  'Glaze tile':slab,'Chess clock':clock,'Service bell':bell,'Enamel cup':cup('#86b3c5'),
  'Windsock':l('M24 79V8',dark,4)+p('M24 10L96 35L90 52L24 40Z','#de7438')+l('M40 16v26M61 25v20M80 31v17',paper,7),
  'Desk calendar':r(23,22,74,54,paper)+r(23,17,74,13,red)+n(5,i=>l(`M${33+i*13} 12v9`,gold,4))+n(3,i=>l(`M30 ${42+i*11}h58`)),
  'Coconut halves':g('translate(0 19) scale(.64)',cup())+g('translate(50 30) scale(.55)',cup()),
  'Metronome':p('M24 76L48 8H72L96 76Z',wood)+p('M41 62L53 12H66L80 62Z',ink)+l('M60 62L80 17',glint,3)+r(64,34,13,9,gold),
  'Escapement':cog(50,45,1.7,gold)+cog(87,30,.78,metal),
  'Printed pass':tools.pass,'Slim wallet':purse,'Carbon slip':fold,'Teacup':cup(),
  'Postal scale':scale,'Staff pass':tools.pass,'Blotting pad':deskPad,'Time clock':clock,
  'Wooden duck':c(34,70,11,red)+c(70,72,9,red)+p('M12 46L51 44Q47 18 62 15Q87 6 88 32L107 38L84 43Q88 73 49 73Q19 70 12 46Z',gold)+c(72,24,3,ink)+p('M28 47Q69 40 62 59Q35 67 28 47Z',wood),
  'Brass dial':ring(),'Copper tubes':tube,'Staff entrance':tools.pass,'Pass':tools.pass,
  'Lamp fittings':lamp,'Light fittings':lamp,'Letter press':stamp,'Lined box':box,
  'Hook rail':r(9,8,102,69,wood)+n(4,i=>g(`translate(${22+i*24} 35)`,l('M-7 6a7 7 0 1 1 9 7v23h-4V24h-5v-4h5v-7Q-7 11-7 6',paper,2)))+
    g('translate(0 -4) scale(1 .75)',rack),'Coat pegs':rack,'Hat stand':hatStand,'Survey book':surveyBook,'Waxed packet':sheet,
  'Wool cap':acorn,'Clockwork':clock,'Shallow tray':typeCase,'Place settings':meals,
  'Potted fern':plant,'Letter rack':tray()+g('translate(30 2) scale(.56)',sheet),
  'Type drawer':typeCase,'Stamp box':typeCase,'Loose register':fold,'Sugar jar':jar(paper),
  'Floor polish':jar(wood),'Folding frame':frame,'Oak panels':frame,'Metal case':box,
  ...Object.fromEntries(['North','East','South','West'].map((side,i)=>[side+' view',
    g('rotate('+(i%2?6:-7)+' 60 44)',r(24,10,72,65,cream,2)+r(28,14,64,50,i%2?navy:dark)+
      g('rotate('+(90*i)+' 60 39)',c(60,39,19,paper,2)+p('M60 22L65 39H55Z',red)+
        p('M60 56L55 39H65Z',metal)+c(60,39,2,cream,1))
      +l('M40 69h40',ink,1))])),
  'Wide frame':wide,'Lacquered wood':frame,'Pen tray':tray()+quill,
  'Brass divider':tongs,'Green ledger':book(jade),'Bookends':two(()=>r(18,22,12,48,gold)+r(18,66,36,9,wood))+r(33,19,12,46,red)+r(46,24,12,41,jade)+g('rotate(-13 76 60)',r(67,11,13,54,navy))
};
const forms=[
  [/cup\b|dish|pan\b|crock|bowl/i,cup()],[/bell/i,bell],[/quill|paddle|dibber|cane|rib|reed|handle/i,quill],
  [/stool|tray|mould|sieve|cradle|frame|mount|stand|mat\b/i,typeCase],[/spool|twine|cotton|reel|coil/i,spool(gold)],
  [/pitcher|jug|can\b/i,pitcher],[/strap|rein|cord|chain|knot|ribbon|cable/i,strap],[/basket|scoop/i,basket],
  [/wheel|hoop|bob/i,ring()],[/ball|crystal/i,ball()],[/disc/i,disc(jade)],[/float/i,float],
  [/gavel|mallet|roller|brush|plane/i,mallet],[/gauge|shaker|smoker/i,jar(metal)],[/lamp|lantern/i,shade],
  [/tongs|trimmer|pliers|hook|earpiece/i,tongs],[/block|tile|stone|weight|cube|pebble|paw/i,slab],
  [/fan|leaf|glove/i,fan],[/cushion|pillow/i,pillow(red)],[/towel|cloth|swatch|palm/i,cloth(jade)],
  [/windlass|shuttle|grip|cone|shoe|rasp|screw|barrel/i,cylinder],[/satchel/i,box],
  [/pad|clip|desk|rubbing|list|plan|slip|memo|diagram|sheet|note|chit/i,deskPad],
  [/index|journal|statement|book|letter|ledger/i,book(red)],[/chest|drawer|shutters|cabinet|doors/i,cabinet]
];
function drawerBank(size){
  const step=65/size;
  return tray()+n(size,j=>n(size,i=>g('translate('+(29+i*step-j*.7)+' '+(36+j*22/size)+')',
    r(0,0,step-1,22/size-1,wood,.4,1)+l(`M${step*.28} ${10/size}h${step*.36}`,glint,1))))+
      n(size,i=>c(19+i*(76/(size-1)),68,2,gold,1));
}
function drawing({name='',skin,drawers,model}){
  if(model)return floorModel;
  if(drawers)return drawerBank(drawers);
  if(Object.hasOwn(exhibits,name))return exhibits[name];
  if(Object.hasOwn(counters,name))return counters[name];
  const base=name.replace(/ on the (left|right)$/,'');
  if(Object.hasOwn(byName,base))return byName[base];
  return forms.find(([match])=>match.test(name))?.[1]||tools[skin]||sheet;
}
export function surfaceArt(spot) {
  return `<g stroke-linecap="round" stroke-linejoin="round">${drawing(spot)}</g>`;
}
export function miniature(spot) {
  return `<svg class="prop-art" viewBox="0 0 120 88" aria-hidden="true">${surfaceArt(spot)}</svg>`;
}
