import {p,line,hatch,shine,rect,dot,pin,hole,loop,row,star,cord,ring,wheel} from './burin.js';

// Photographs, proofs and small things on loan. A shared mount is
// drawn around each image, never counted as the subject of a print.
const print=(color='sky',frame='ivory')=>[
  rect('dust',10,24,80,57,3),rect(frame,9,20,80,58,3),rect(color,15,26,68,42)];
const book=(cover='wood')=>[
  rect(cover,20,12,60,76,6),rect('cream',24,14,53,70,3),rect(cover,19,10,57,68,5),
  line('M27 11V77'),shine('M23 17V57M32 81H68'),rect('ivory',33,21,36,28,2)];
const page=(top='ivory')=>[
  p('dust','M20 20L73 18 84 79 31 85Z'),
  p(top,'M18 19L72 13 83 73 29 82Z'),line('M22 37L76 30')];
const window=(c='glass')=>[
  rect('dark',10,21,80,58,4),rect('gold',13,24,74,52,3),rect(c,19,29,62,42),
  ...[[16,27],[84,27],[16,73],[84,73]].map(([x,y])=>pin(x,y))];
const flower=(x,y,c='coral')=>[
  ...row(6,i=>dot(c,Math.round(x+11*Math.sin(i*1.047)),Math.round(y+11*Math.cos(i*1.047)),6)),dot('foil',x,y,6)];
const ivoryMark=(x,y)=>p('engrave',`M${x-6} ${y}l4 4 9 -9`);
const braid=(c='blue')=>[
  p(c,'M29 50L15 81 31 78 38 89 50 61 61 89 69 78 85 81 71 50Z'),
  p('engrave','M34 55L25 74M43 57L34 78M58 58L66 77M68 55L76 74'),
  star(50,39,35,c),dot(c,50,39,28),dot('foil',50,39,21)];
const roof=(x,y,c='clay')=>[
  rect('cream',x,y,18,12),p(c,`M${x-2} ${y}l11 -10 11 10Z`),
  rect('brown',x+7,y+5,4,7)];
const fern=(c='green')=>[
  p(c,'M34 63Q19 30 49 33Q54 50 34 63M39 66Q56 39 74 46Q66 68 39 66'),
  line('M32 70L42 43M32 70L63 53')];

export const exhibits={
  rail:[
    loop('gold',50,17,9,4),dot('ochre',50,55,33),dot('foil',50,52,33),
    dot('navy',50,52,28),p('gold','M34 52L31 35 44 42Q50 40 56 42L69 35 66 52Q68 69 50 69Q32 69 34 52'),
    hole(42,52,2),hole(58,52,2),line('M46 55H54L50 58ZM50 58v4M39 58L30 56M39 61L29 64M61 58L70 56M61 61L71 64'),
    star(50,31,4,'ivory')],
  tram:[
    ...print('dust'),line('M22 27V55L15 61M78 27V55L82 60M34 28V52L24 67M65 28V52L75 67'),
    rect('clay',42,55,16,11,2),line('M50 57V42'),
    dot('leaf',50,40,14,12),dot('gold',44,42,3),dot('gold',53,36,3),dot('gold',57,44,3),shine('M19 31V44M71 31V44')],
  viaduct:[
    ...page(),line('M29 30l22-3m3-1 9-1M30 62l10-13 24-4 12 12'),
    rect('grey',33,44,37,5,1),p('steel','M36 61V49H68V59L60 61Q53 45 44 61Z'),
    p('blue','M49 59L55 59 69 71 38 75Z'),shine('M51 64L50 65M48 69L56 68'),hatch('M31 38L68 34M37 60L40 55')],
  coach:[
    loop('gold',18,37,9,4),loop('gold',83,33,9,4),
    p('red','M17 37Q43 66 82 32Q66 97 31 75Z'),
    p('dust','M16 37Q46 44 83 32Q62 78 24 60Z'),p('green','M19 42Q41 58 80 37L75 45Q47 69 21 50Z'),
    line('M28 68L37 73 42 69 48 75 55 69 59 71'),star(47,51,6,'foil')],
  airfield:[
    ...print('blue'),p('ivory','M28 33H44L50 28 56 33H73L80 45 54 42 53 58 62 62 60 65H39L38 62 47 58 46 42 20 45Z'),
    hatch('M30 38l12 -1M57 37l13 1M49 39V53'),shine('M18 56L25 55M62 53L76 55')],
  depot:[
    ...book('green'),line('M36 27H65M36 44H65M40 31H60M40 35H61M40 39H56'),
    p('engrave','M36 55H65M36 59H65M36 63H45'),rect('red',56,60,9,26,2),pin(60,65)],
  turnpike:[
    ...book('clay'),p('grey','M41 36L37 24 44 27 49 32 59 24 56 36 56 44 45 46Z'),
    hole(46,37,1.4),hole(52,36,1.4),dot('cream',51,42,5,3),
    ...row(6,i=>rect('gold',15,16+i*10,10,4,2)),hatch('M34 58L67 53M34 63L68 61M35 68L51 67')],
  cycle:[
    ...wheel(27,63,15),...wheel(55,70,11),...wheel(74,57,18),
    ...cord('M27 62L42 41 54 68 70 32 74 57M42 41L68 40','thread'),
    rect('wood',26,33,24,8,4),line('M59 32L73 28 79 30'),dot('red',72,28,4),pin(55,70)],
  bus:[
    ...print('wood'),line('M20 44L50 26 78 44M27 39V61M67 36V58'),p('engrave','M18 31V40M22 31V36M74 31V36'),
    rect('red',21,40,44,21,4),rect('sky',23,43,38,9,3),line('M32 43V52M41 43V52M50 43V52M54 53V60'),
    hole(30,62,4),hole(56,62,4),rect('clay',66,47,13,19,4),line('M67 52H78M67 61H78'),shine('M24 39H60')],
  airmail:[
    ...cord('M21 15L28 85','silver'),p('red','M23 23L86 34 27 68Z'),
    p('foil','M32 29L71 36 37 57Z'),p('ivory','M36 31L64 34 59 49 35 46Z'),
    line('M36 31L47 40 63 34M35 47L44 39M59 49L52 40'),pin(21,16),shine('M27 24L55 29')],
  port:[
    p('ochre','M22 24H78V71Q51 90 22 71Z'),dot('gold',50,28,28,12),dot('dark',50,28,19,6),
    p('gold','M22 30Q50 50 78 30V64Q50 82 22 64Z'),
    p('navy','M36 47L49 43 64 49 61 59 50 68 39 60Z'),
    p('ivory','M40 51Q47 49 50 55Q54 46 61 51L51 61Z'),shine('M27 41V63M31 26L40 22')],
  beacon:[
    ...window('navy'),dot('gold',50,49,20),dot('dark',48,50,11,9),
    loop('dark',37,49,5,3),p('dark','M56 46L66 41 64 47 56 55'),rect('dark',43,38,11,4,2),
    p('engrave','M35 31L28 37M63 67L75 57M25 55L28 52')],
  rowing:[
    ...print('glass'),...row(4,i=>dot('dust',26+i*16,34,5)),...row(4,i=>rect('blue',21+i*16,39,10,10,3)),
    p('brown','M17 46H81L74 52H24Z'),line('M16 54H82'),
    dot('cream',53,59,5),rect('navy',44,61,19,5,2),shine('M21 58H31M32 63H40M64 57H78')],
  canal:[
    rect('wood',12,16,76,67,5),rect('sky',16,21,68,56,4),
    p('green','M17 28H83V41Q47 34 17 44Z'),rect('cream',35,38,31,19),
    p('red','M29 56H72L51 72Z'),rect('navy',47,38,7,10),dot('leaf',26,49,7,9),
    line('M26 39V43M59 60V68'),p('engrave','M41 55H50M61 68L69 71M24 68L39 69')],
  baths:[
    ...print('blue'),rect('ivory',21,31,56,31,3),rect('glass',25,34,48,24,2),
    line('M38 37H32V44H38M41 37H46V44H41ZM49 44V37L53 41 57 37V44M66 37H60V44H66M60 40H64'),
    line('M32 48H37V55H32ZM40 55V48L46 55V48M54 48V55M58 55V48L65 55V48'),
    shine('M19 64H77')],
  dock:[
    ...row(4,i=>rect('glass',27+14*i,57,5,20,2)),
    p('navy','M9 50H90L76 66H25Z'),p('cream','M21 50V36H49V29H72V50Z'),rect('red',60,18,9,12),
    line('M30 35V20M29 22L19 27 30 29M22 44H69'),
    rect('wood',32,52,36,10,1),line('M40 52V62M49 52V62M59 52V62'),pin(26,55),pin(74,55)],
  salt:[
    ...print('blue'),...roof(20,49,'ivory'),...roof(61,50,'ivory'),
    rect('ivory',41,42,16,19),p('ivory','M39 42L49 28 59 42Z'),hole(49,48,3),
    p('engrave','M17 62H80M23 37l4-4 4 4 -4 3ZM69 31l3 4 -3 3 -3 -3Z')],
  sail:[
    p('cream','M15 43L67 20Q86 24 89 54L32 78Q12 73 15 43'),
    ...row(5,i=>p('blue',`M${24+i*10} ${40-i*4}l6 -3 10 32 -6 3Z`)),
    line('M19 52L80 26M25 70L85 46'),
    dot('ivory',56,48,15),loop('navy',56,39,4,2),line('M56 43V59M47 52Q56 66 65 52M51 46H61')],
  tides:[
    ...print('dust'),rect('cream',20,32,23,30),p('blue','M20 43L25 37 30 51 36 44 41 56 42 59 20 59Z'),
    rect('brown',39,56,36,5),dot('dark',56,50,8,10),p('dark','M48 34L54 38 62 32 62 43 51 44Z'),
    line('M61 54Q76 56 72 47Q69 40 74 40'),pin(53,40),pin(59,39),shine('M21 64H78')],
  knots:[
    ...cord('M14 63Q4 38 22 31Q36 31 31 47Q29 67 49 62Q59 61 60 47Q61 31 76 31Q91 31 87 54Q85 70 68 69Q49 69 48 44Q47 26 38 28Q29 30 22 49L13 70','string'),
    ...cord('M33 57Q48 72 61 51Q76 32 85 58'),
    rect('red',8,58,12,14,4),rect('red',79,53,12,14,4),hatch('M10 61L19 64M9 65L19 68M80 58L90 60M80 62L89 65')],
  theatre:[
    rect('wood',11,63,78,12,3),...row(3,i=>[
      rect(['red','blue','green'][i],18+i*23,40,18,22,5),dot('dust',27+i*23,32,9),
      hole(25+i*23,30,1),hole(30+i*23,30,1),p('gold',`M${17+i*23} 26l10 -12 10 12Z`),
      dot('cream',20+i*23,49,4),dot('cream',34+i*23,49,4)]).flat(),
    rect('ivory',34,44,32,15),hatch('M37 55V48H41V55M37 52H41M47 48H44V55H47V52H46M50 55V48H54V55M50 52H54M57 48V55M60 55V48L64 55V48'),
    shine('M15 67H83')],
  cinema:[
    rect('dark',8,27,84,46,4),
    ...row(9,i=>[rect('cream',12+i*9,30,4,4),rect('cream',12+i*9,66,4,4)]).flat(),
    ...row(3,i=>[rect('dust',13+i*26,37,21,26),rect('blue',17+i*26,48,9,13,2),dot('cream',21+i*26,45,4),line(`M${23+26*i} 50l${i*2+1} -${i*3}`)]).flat()],
  bandstand:[
    ...page('cream'),hatch('M47 17L57 76M25 27L41 25M53 23L66 21'),
    p('clay','M27 50L41 43 49 53 33 59Z'),dot('leaf',35,51,2),dot('leaf',40,50,2),
    p('sky','M54 43Q62 38 73 44L73 56Q65 51 57 56Z'),
    line('M33 62V69M40 60V65M46 57V71M61 62q8-6 12 1M62 68Q68 64 73 69')],
  puppet:[
    loop('cream',50,27,15,5,18),p('coral','M30 32L69 32Q62 58 82 76L20 81Q36 59 30 32'),
    p('ivory','M35 33H65L60 55H41Z'),rect('cream',40,49,29,16,2),
    p('red','M34 53Q49 62 72 55L68 69Q48 75 37 69Z'),
    hatch('M47 53H59M50 56H62'),dot('ivory',33,74,2),dot('ivory',40,76,2),dot('ivory',60,67,2)],
  dance:[
    p('brown','M15 61L55 43 85 60 47 80Z'),p('ochre','M15 61L47 77V83L15 68Z'),
    p('red','M29 60L29 44 45 38 66 40V60L50 69Z'),
    line('M29 48L51 54 65 50M29 54L51 61 65 56'),
    p('clay','M13 39L43 16 84 30 52 52Z'),hatch('M25 43L55 21M37 47L67 25M19 39L45 22'),
    ...cord('M64 47L78 51L81 44'),pin(47,36)],
  opera:[
    ...page(),p('blue','M39 41L55 37 72 64 32 72Z'),
    p('foil','M62 33C46 47 58 56 68 48C64 65 39 58 47 39Q54 32 62 33'),
    star(42,60,4,'ivory'),star(57,63,4,'ivory'),line('M28 25L49 22M29 30L39 28'),hatch('M28 52l5-10m32 2 10 16')],
  radio:[
    ...print('dust'),rect('wood',20,35,49,6),line('M24 41V61M68 41V61'),
    ...cord('M78 53H31Q26 53 31 47H62Q72 47 67 57L65 62H35','silver'),
    rect('dark',72,49,6,9),dot('cream',76,42,6),p('navy','M70 42Q67 32 76 32Q84 33 82 44Q76 36 70 42'),
    p('engrave','M23 38H51M31 49H58M36 60H63')],
  circus:[
    p('red','M17 25H83V74H17ZM26 36V66H74V36Z'),p('foil','M12 25L29 14 50 24 71 14 88 25Z'),
    rect('plum',23,33,54,33),
    ...row(3,j=>row(5,i=>dot((j+i)%2?'cream':'gold',30+10*i,38+10*j,3.5))).flat(),
    rect('clay',12,67,76,11,3),star(50,28,9,'gold'),shine('M19 69H70')],
  recital:[
    dot('wood',50,60,18,20),dot('clay',31,26,11),dot('clay',69,26,11),
    dot('clay',50,38,21),dot('clay',30,59,8,14),dot('clay',70,59,8,14),
    dot('dust',50,45,11,8),hole(50,41),hole(42,34,2),hole(58,34,2),
    dot('clay',36,74,10,12),dot('clay',64,74,10,12),dot('dust',36,75,6),dot('dust',64,75,6),
    p('red','M50 59L39 54V65L50 60 61 65V54Z'),pin(50,59),hatch('M33 74l5 3m-1-5-3 6')],
  shadow:[
    ...window('cream'),...fern(),hatch('M34 49L37 55 44 52M51 54L46 50M50 63L57 63M65 54L65 58')],
  garden:[
    ...print('navy','steel'),
    p('engrave','M15 47H83M27 26V67M71 26V68M40 26V67M58 26V67M16 56H82M16 36H82'),
    p('cream','M49 42Q27 18 30 45L41 49Q29 66 45 58L50 52 57 59Q71 61 59 48L69 45Q74 20 49 42'),
    line('M49 41L50 54M45 33L50 41 55 33'),dot('red',40,40,4),dot('red',60,40,4)],
  apiary:[
    ...braid(),dot('cream',44,31,6),dot('cream',56,31,6),dot('gold',50,42,11,7),
    hole(40,41,4),line('M48 36V48M54 36V48M60 42H64'),shine('M31 20L40 15')],
  orchard:[
    ...page(),rect('wood',49,43,6,25,2),line('M51 48L39 37M54 51L63 35'),
    dot('green',37,45,13),dot('leaf',64,43,13),dot('gold',34,47,5,7),dot('coral',66,43,5,7),
    hatch('M29 25l23 -3M33 68l13 -1M57 67l15-2'),shine('M31 42L33 41M64 40L66 38')],
  tea:[
    dot('blue',50,52,37,34),dot('ivory',50,48,38,35),dot('cream',50,48,28,26),
    p('sky','M32 39Q28 29 41 31Q48 19 56 32Q72 27 68 43Q51 48 32 39'),
    rect('coral',44,54,15,11,4),loop('red',62,58,5,3),line('M40 66H64M47 53Q60 49 48 46L38 41'),
    ...row(12,i=>dot('blue',Math.round(50+33*Math.cos(i*.524)),Math.round(48+30*Math.sin(i*.524)),1.7))],
  roses:[
    ...book('red'),...flower(50,36,'coral'),p('engrave','M38 32L44 38M46 24L55 32M57 30L63 36M53 44L58 48M40 54H65'),
    rect('green',39,58,27,8),ivoryMark(53,62)],
  arboretum:[
    ...print('gold'),p('leaf','M43 27H53V43L65 50H30L45 41Z'),rect('wood',46,26,6,21),
    ...[[27,43],[38,48],[58,48],[69,43],[48,53]].map(([x,y])=>line(`M${x} ${y}v12m0-7h7v7m0-4h-7`)),
    hatch('M20 35l10-3M66 34l6 3M33 62L42 64')],
  plots:[
    p('red','M19 18H36L53 41 68 18H82L55 56H45Z'),
    dot('grey',50,58,29),dot('steel',50,55,28),dot('cream',50,55,22),
    p('navy','M33 55H67Q57 74 43 69Z'),dot('leaf',41,48,4),dot('leaf',53,41,4),dot('leaf',61,49,4),
    shine('M41 59L48 64M25 21L38 36')],
  lily:[
    ...window('blue'),p('brown','M21 61Q40 29 79 54L78 60Q47 41 23 66Z'),
    dot('leaf',51,45,9,6),dot('green',57,41,6),pin(60,38),line('M45 44L41 49M51 44L55 50'),
    dot('mint',38,60,7,3),dot('leaf',67,61,5,2),shine('M24 34H35M62 66H71')],
  seed:[
    p('dust','M35 38L28 17 72 17 64 38Q91 56 77 78Q50 92 23 78Q10 60 35 38'),
    ...cord('M28 35H69Q80 38 72 52','thread'),
    p('green','M37 65Q32 50 46 46Q67 40 63 54Q59 57 54 56Q51 74 37 65'),
    hatch('M25 65l2 5m5 4 5 2m7 2h5m7-1 5-2m6-2 5-4M41 23l3 9m12-10-3 11'),shine('M24 55L31 45')],
  blooms:[
    ...row(10,i=>dot('cream',Math.round(50+24*Math.cos(i*.628)),Math.round(49+24*Math.sin(i*.628)),11)),
    ...row(10,i=>hatch(`M${Math.round(50+24*Math.cos(i*.628))-6} ${Math.round(49+24*Math.sin(i*.628))-3}h12m-12 5h9`)),
    dot('ochre',50,49,17),dot('gold',50,47,16),hatch('M42 46h16m-13-6h7m-9 12h10'),shine('M39 38L44 35')],
  press:[
    ...page(),p('black','M32 35L59 30Q81 34 68 54L47 58 49 66 56 66 57 71 31 75 30 70 37 68Z'),
    p('ivory','M40 44L39 37 45 41 50 36 52 42Q61 35 66 44Q67 52 50 52Q41 53 40 44'),
    hatch('M43 45l3 1m4-1 2-1M58 42q8 5-1 7M26 26L60 20M32 29L41 27')],
  pottery:[
    ...print('clay'),rect('wood',26,54,50,7),p('blue','M42 44H70Q66 56 56 56T42 44Z'),
    dot('sky',56,44,14,4),dot('dust',30,35,7),rect('cream',24,43,13,11),
    ...cord('M36 45L43 38 53 44','string'),pin(52,43),shine('M44 52L50 54')],
  loom:[
    p('red','M20 12L75 20 77 81 22 75Z'),p('ivory','M20 26L75 33 75 70 22 64Z'),
    ...row(8,i=>hatch(`M${24+i*7} ${77+i}v6`)),...roof(28,44,'teal'),...roof(50,48,'blue'),
    hatch('M27 20L67 25M26 59L71 65'),shine('M29 15L47 18')],
  glass:[
    ...window('blue'),p('teal','M20 30L49 50 80 30V69L49 50 20 69Z'),
    star(50,49,23,'gold'),star(50,49,13,'ivory'),pin(50,49),shine('M23 46L31 39M67 59L76 51')],
  clock:[
    ...book('navy'),dot('cream',50,35,12),line('M50 26V35L57 35'),
    ...row(3,i=>p('ivory',`M${37+12*i} 66q-7 -7 1 -7l1 -8 5 1 -2 8q4 1 1 5Z`))],
  mill:[
    ...window('teal'),
    p('blue','M20 30H62Q48 36 66 47Q76 55 55 70H20Z'),
    p('sky','M33 30H51Q24 40 58 53Q66 58 44 70H31Q57 57 37 54Q12 43 33 30'),
    p('engrave','M29 31Q12 45 34 57Q42 60 25 68M58 30Q35 34 62 48Q74 56 50 70'),
    shine('M32 39Q30 47 42 48M49 56L53 57M48 60L42 64')],
  violin:[
    ...cord('M42 58L77 79'),p('brown','M49 73L62 58 86 76 73 87Z'),
    dot('ochre',40,42,30),dot('gold',40,39,30),dot('steel',40,39,25),dot('sky',40,39,21),
    shine('M24 40L41 22M28 47L50 25M43 53L53 43M61 65L80 77'),pin(78,78)],
  tin:[
    ...wheel(28,69,13),...wheel(70,69,13),...wheel(48,55,10),
    ...cord('M10 28L17 41 27 50','silver'),rect('red',18,38,65,21,4),rect('gold',14,34,73,8,3),
    dot('red',51,28,10),line('M51 19L47 14'),p('leaf','M50 21Q55 10 66 17Q61 24 50 21'),
    pin(24,51),pin(77,51),shine('M19 38H43M44 28L47 24')],
  lace:[
    rect('navy',17,19,66,62),rect('ivory',21,23,58,54),rect('sky',26,29,48,42),
    ...row(6,i=>[hole(29+i*8,26,1.4),hole(29+i*8,74,1.4)]).flat(),
    p('blue','M30 57L71 55 60 65H40Z'),p('ivory','M49 33V52L33 54ZM52 41L63 51H52Z'),shine('M30 67H41M60 68L69 67')],
  stone:[
    ...page('dust'),p('grey','M32 64Q24 29 50 31Q73 32 73 58Z'),
    line('M37 60Q31 38 49 37Q67 37 67 56M53 55L51 41M48 56L39 44M57 56L62 47'),
    hatch('M33 68Q45 78 58 66Q70 58 66 67Q63 71 58 66M27 25L58 21')],
  hotel:[
    ...print('brown'),rect('dark',20,36,37,23),rect('ivory',20,45,37,6),
    ...row(6,i=>line(`M${25+5*i} 45v4`)),p('cream','M57 35L65 41 77 34 74 48Q66 55 61 47Z'),
    hole(66,44,2),hole(72,43,2),rect('cream',64,50,9,12,3),dot('ivory',50,61,11,4),pin(49,59)],
  spa:[
    ...window('blue'),...row(4,i=>p('engrave',ring(27+14*i,50,[7,11,13,8][i]))),
    ...row(4,i=>dot('glass',27+i*14,50,[3,5,7,4][i])),
    shine('M27 36L33 32M58 66L67 57M69 61L75 55')],
  bread:[
    ...print('sky'),dot('dust',31,35,6),dot('dust',68,36,5),
    rect('cream',26,41,12,20,4),rect('navy',61,40,11,14,3),
    ...cord('M36 47L44 44H59L63 46','silver'),dot('gold',50,42,7,4),
    loop('dark',56,60,6,2),loop('dark',73,60,6,2),line('M56 60L62 52 73 60 67 60 62 52M69 57V49H75')],
  lodge:[
    ...print('navy','steel'),p('steel','M15 63L29 51 39 55 61 47 82 55V68H15Z'),
    p('cream','M24 28L31 48 28 61 32 61 36 41 73 32 57 32 37 35 38 28 34 31Z'),
    p('engrave','M55 36V53H67V34'),dot('gold',61,42,4),rect('red',57,45,8,8,3),
    p('engrave','M30 62h4m6-3h4m5-3h4')],
  picnic:[
    rect('red',18,15,64,50,8),rect('cream',24,21,52,35,3),p('blue','M30 43H70L59 50H40Z'),
    p('coral','M48 24V40H34Z'),line('M52 25V40H64Z'),
    p('red','M18 60L10 69V78L86 81 89 68 81 60Z'),p('coral','M18 58H81L89 68 10 69Z'),
    rect('gold',42,65,17,12,3),pin(50,71),shine('M26 18H65M18 73L28 74')],
  cocoa:[
    p('wood','M12 37L71 17 88 62 27 83Z'),p('brown','M10 31L70 12 88 55 27 76Z'),
    p('dark','M18 35L66 20 69 30Q60 40 75 42L78 51 31 68 28 59Q36 49 21 47Z'),
    p('engrave','M30 38L62 27M38 60L67 49M49 30L56 54M33 43L42 39 45 49 36 53Z'),
    shine('M20 29L42 21M31 72L81 55')],
  cafe:[
    ...cord('M68 65L85 82','silver'),dot('steel',44,45,32),dot('dust',44,45,26),
    line('M27 39Q40 31 58 39M27 51Q41 46 58 51M31 59Q46 55 53 60'),
    hatch('M32 26L34 29M48 25L49 29M35 43L37 45M55 44L59 46'),
    shine('M20 36L29 24M18 48L20 54'),pin(80,77)],
  dairy:[
    p('wood','M18 23L70 18 83 27 79 77 28 82 19 73Z'),
    rect('clay',15,14,56,60,7),p('brown','M22 60Q32 55 32 38Q43 20 54 38Q54 55 64 60Z'),
    dot('gold',38,28,5),dot('gold',47,28,5),dot('gold',42,22,5),
    hatch('M23 64H61M28 69H57M63 28V46M76 37L73 69'),shine('M18 24L25 18')],
  inn:[
    loop('gold',62,23,13,5),p('green','M50 35L61 43 67 75 31 84 23 43 35 31Z'),
    dot('cream',44,38,5),...cord('M46 38L55 28','string'),
    p('red','M45 53C28 42 30 74 45 71C62 73 63 42 45 53'),line('M45 54L42 46'),shine('M37 57L39 54')],
  diner:[
    dot('gold',50,77,21,6),rect('gold',44,51,12,26,3),loop('gold',26,43,12,4),loop('gold',74,43,12,4),
    p('gold','M22 31H78Q70 62 50 66Q30 62 22 31'),
    dot('foil',50,31,28,7),dot('ochre',50,32,21,4),
    p('black','M34 30Q38 34 49 23Q59 6 65 20L62 32L48 37Z'),
    pin(58,19),p('coral','M64 18L73 23 63 23Z'),shine('M32 41L42 54M35 77L50 76')],
  library:[
    ...book('blue'),p('red','M49 31L43 43H57L51 31Z'),dot('dust',50,27,5),
    line('M41 32L50 34 59 32M46 44V47M54 44V47'),ivoryMark(48,58),
    p('engrave','M34 68H66M34 72H62')],
  mineral:[
    ...page('cream'),p('grey','M29 42L53 33 69 35 74 52 64 66 34 63Z'),
    p('dark','M34 59L39 41 58 37 69 52 63 59Z'),
    p('engrave','M46 43L40 54H48L53 42M55 41L57 54 62 51 59 44M43 58L63 55'),
    hatch('M27 28L59 22M39 70L57 69')],
  toys:[
    ...book('teal'),loop('red',50,35,10,4),...row(5,i=>{
      const t=i*1.257;return hatch(`M50 35l${Math.round(9*Math.cos(t))} ${Math.round(9*Math.sin(t))}`);
    }),
    rect('gold',39,58,22,10),line('M43 63H57'),...cord('M19 61L19 24','thread')],
  photo:[
    rect('dark',13,16,74,66,4),
    ...row(4,i=>[
      rect('cream',18+34*(i%2),20+29*Math.floor(i/2),29,26),
      rect('sky',21+34*(i%2),23+29*Math.floor(i/2),23,18),
      p('blue',`M${23+34*(i%2)} ${35+29*Math.floor(i/2)}h19l-4 4h-12Z`),
      hole(27+34*(i%2)+i*3,31+29*Math.floor(i/2),2.5),
      ...row(i+1,k=>hatch(`M${25+34*(i%2)+k*4} ${42+29*Math.floor(i/2)}v3`))]).flat()],
  gallery:[
    ...print('sky','gold'),p('leaf','M16 59Q35 42 47 50Q65 24 82 54V67H16Z'),
    ...roof(23,49,'red'),rect('ivory',51,31,22,22),
    p('green','M53 45Q60 37 71 40V51H53Z'),dot('foil',58,36,3),
    shine('M21 32H30M39 34H48M42 63Q58 66 63 59')],
  records:[
    ...window('sky'),line('M19 36H81M49 28V71M21 56H80'),
    ...wheel(36,57,9),...wheel(66,57,9),
    p('red','M36 57L47 44 55 57 62 43 66 57H55L36 57'),
    dot('clay',46,37,5),line('M46 41L54 50M48 42L61 43M54 49L46 53'),pin(63,40)],
  maps:[
    rect('sky',11,18,59,54,3),p('leaf','M11 22L27 18 20 36 31 49 12 54Z'),
    line('M20 30L47 24 62 26M12 62L64 56'),
    rect('glass',29,32,58,50,3),p('teal','M29 38L50 32 45 51 55 59 30 63Z'),
    dot('green',64,55,11,6),p('gold','M62 58L58 42 64 48 69 40 68 55Z'),
    shine('M34 38H43M68 68L81 51M73 71L80 63')],
  fashion:[
    p('plum','M17 21L82 14V65Q62 81 50 85L19 67Z'),
    p('lilac','M24 28L77 22V60L50 77 25 64Z'),
    ...roof(31,50,'blue'),...roof(50,45,'red'),rect('ivory',44,37,9,22),
    p('blue','M42 37L49 27 55 37Z'),hatch('M25 24l7-1m6-1 7-1m7-1 7-1m7-1 7-1'),shine('M35 66L50 71')],
  fossil:[
    dot('ochre',50,54,36),dot('gold',50,49,36),dot('foil',50,49,26),
    ...row(24,i=>{
      const z=i*.262,a=i%3?31:28;return hatch(`M${Math.round(50+34*Math.cos(z))} ${Math.round(49+34*Math.sin(z))}L${Math.round(50+a*Math.cos(z))} ${Math.round(49+a*Math.sin(z))}`);
    }),
    ...[[42,42],[58,42],[42,56],[58,56]].map(([x,y])=>hole(x,y,4)),shine('M33 37L39 32M61 67L67 62')],
  stamps:[
    p('wood','M8 38L28 23 46 33 67 20 87 31 91 62 72 77 50 67 31 81 12 70Z'),
    p('ivory','M9 33L27 18 47 26 67 16 86 27 90 56 72 72 49 61 31 75 12 64Z'),
    line('M27 18L31 75M47 26L49 61M67 16L72 72'),
    ...row(4,i=>rect(['red','teal','blue','coral'][i],14+i*19,34+(i%2)*5,12,16)),
    ...row(4,i=>pin(20+i*19,42+(i%2)*5)),
    hatch('M12 55L25 52M36 27L42 29M54 54L65 48M75 30L83 34')],
  stars:[
    ...window('navy'),star(50,49,14,'cream'),
    ...[[25,36],[34,59],[75,62],[64,36],[72,48],[45,65],[35,40],[50,32]].map(([x,y])=>pin(x,y)),
    hole(50,49,2),p('engrave','M34 58L25 37 35 40 50 48 65 36 72 48 75 62')],
  weather:[
    ...book('blue'),rect('teal',40,30,20,13,6),loop('steel',62,35,4,2),
    dot('dark',50,31,10,5),p('cream','M45 31Q46 24 49 29Q53 24 56 32Z'),
    p('engrave','M36 55H59M36 59H64M36 65H53M36 69H63')],
  birds:[
    ...page(),line('M42 16L52 76'),dot('teal',45,48,13,10),dot('navy',53,39,7),
    p('gold','M60 38L68 42 59 43Z'),p('blue','M51 45Q34 38 27 56L46 53Z'),
    pin(54,37),line('M43 56L41 66M49 57L50 66M36 67L71 63'),
    dot('gold',61,59,5),hole(63,57,1.5),hatch('M28 25L39 23M50 24L67 20')],
  ice:[
    ...window('blue'),
    ...row(6,i=>{
      const a=i*Math.PI/3,pt=(x,y)=>Math.round(50+x*Math.cos(a)-y*Math.sin(a))+' '+Math.round(50+x*Math.sin(a)+y*Math.cos(a));
      return shine('M50 50L'+pt(20,0)+'M'+pt(15,5)+'L'+pt(10,0)+'L'+pt(15,-5));
    }),dot('cream',50,50,4)],
  survey:[
    ...book('leaf'),p('dust','M35 39Q37 27 45 27Q57 32 65 27V33Q55 37 48 32Q42 31 39 41Z'),
    dot('green',51,38,6),line('M51 39V46'),
    p('engrave','M31 57Q42 49 51 60T70 60M33 65Q42 57 51 68T70 68')],
  prism:[
    p('blue','M13 29L56 11 74 61 31 80Z'),p('sky','M21 32L52 19 66 58 35 71Z'),
    p('ochre','M42 21L85 31 76 83 31 72Z'),p('gold','M46 28L79 36 70 75 39 66Z'),
    p('green','M46 28L55 31 66 58 39 66Z'),shine('M27 43L35 30M46 58L56 39M61 63L72 43')],
  whales:[
    ...page(),p('sky','M32 53Q48 31 71 47Q58 70 32 53Z'),
    ...row(5,i=>[rect('blue',40+i*5,47,3,3),rect('blue',40+i*5,53,3,3)]).flat(),
    hatch('M26 27L52 23M32 69L70 64M41 14L51 73'),line('M30 49L34 61M65 46L70 42')],
  dish:[
    ...page(),...row(5,i=>hatch(`M${24+i} ${32+i*9}l50 -6`)),
    p('thread','M29 55L36 54 38 37 44 53 52 51 56 34 62 51 68 48 70 36 74 45'),
    line('M26 26L40 24M37 72L63 69'),dot('gold',59,60,5)],
  wings:[
    rect('cream',15,16,70,68,4),
    p('blue','M50 42L27 22 20 38 38 53 24 63 43 75 50 59 57 75 76 63 62 53 80 38 73 22Z'),
    p('sky','M27 22L38 53 50 42 62 53 73 22 50 42Z'),
    line('M50 38V63M44 31L50 39 56 31M24 63L50 54 76 63'),
    p('engrave','M29 38L42 47M58 47L72 36M40 63L43 69M60 63L57 69')],
  time:[
    loop('gold',50,17,10,4),rect('gold',41,20,18,9,3),dot('ochre',50,57,33),dot('gold',50,53,33),
    dot('foil',50,53,25),dot('dust',50,53,19),line('M50 35V54L64 49'),
    ...row(12,i=>hole(Math.round(50+22*Math.sin(i*.524)),Math.round(53+22*Math.cos(i*.524)),1.45)),
    pin(50,53),shine('M25 40Q28 32 39 29M67 76L74 68')],
  auction:[
    rect('red',16,20,68,55,4),rect('sky',23,27,54,40),
    p('plum','M18 25L40 24 29 45 36 68 19 68ZM82 25H60L71 45 64 68 81 68Z'),
    ...roof(33,45,'green'),...roof(50,48,'red'),
    p('gold','M10 26L50 10 90 26Z'),rect('ochre',12,66,76,12,3),star(50,19,7,'red'),shine('M18 69H82')],
  fish:[
    dot('grey',50,54,36),dot('steel',50,50,36),dot('navy',50,50,29),
    p('ivory','M50 51Q34 31 26 38L44 58 40 65 52 60 76 41Q61 37 50 51Z'),
    pin(50,28),star(57,67,5,'foil'),shine('M22 40L27 30M30 27L36 23M70 70L77 60')],
  books:[
    ...page(),...row(6,i=>hatch(`M${28+i} ${31+i*7}l${i===3?17:27} -3`)),
    p('clay','M57 41Q63 26 74 34L78 47 61 53Z'),dot('cream',66,42,8),
    hole(63,42,1.2),hole(69,41,1.2),hatch('M65 46l4-1M42 71L72 65M61 56L63 65')],
  spice:[
    rect('dust',13,20,74,60,5),rect('cream',18,24,64,51),
    p('green','M24 27L41 30 50 25 60 37 52 47 34 51 30 65 22 55Z'),
    p('leaf','M66 43L75 48 78 69 65 62 56 65 57 53Z'),
    ...[[28,30],[39,39],[60,50]].map(([x,y])=>p('coral',`M${x} ${y}h12v9l-5 4 -7 -4Z`)),
    hatch('M19 71L24 68M34 65l7-5m5-3 4-4m3-4 4-4M66 33l7-4')],
  hats:[
    dot('plum',50,55,40,26),dot('lilac',50,52,39,24),dot('plum',50,44,28,25),
    dot('cream',50,45,23,20),p('blue','M32 35Q44 35 51 47Q59 39 70 39L53 55 55 61 47 57 40 61 45 52Z'),
    shine('M17 52L21 45M68 69L76 62M34 29L40 24')],
  umbrellas:[
    ...print('sky'),...row(6,i=>{
      const x=24+i%3*24,y=40+Math.floor(i/3)*18;
      return [p(i%2?'blue':'navy',`M${x-9} ${y}q9 -19 19 0q-5 -3 -9 1q-5 -4 -10 -1`),
        hatch(`M${x} ${y-11}v11m0 0v6q0 4 4 1`)];
    }).flat(),shine('M33 30H40M53 46H62')],
  music:[
    p('wood','M11 32L50 25 86 29 90 65 51 71 14 76Z'),
    p('ivory','M10 28L49 20 87 25 90 60 51 66 13 72Z'),
    ...row(10,i=>line(`M${17+i*7} ${i<5?27-i:21+(i-5)}l2 ${i<5?43:41-i}`)),
    ...[0,1,3,4,5,7,8].map(i=>rect('dark',15+7*i,i<5?28-i:22+i-5,5,19)),
    hatch('M49 21L51 66')],
  exchange:[
    dot('brown',50,69,32,10),rect('wood',20,54,60,15,5),dot('clay',50,54,30,9),
    p('wood','M38 54Q46 47 39 37H61Q54 47 62 54Z'),
    dot('clay',50,27,18,16),p('green','M41 35Q38 20 58 18Q60 34 41 35'),
    shine('M42 34L53 24M25 60L38 63M33 26L37 20')],
  indigo:[
    p('navy','M15 31L73 15 86 71 29 86Z'),
    p('blue','M12 22L70 12 85 67 28 78Z'),
    p('cream','M33 19L39 18 57 72 49 74ZM51 15L57 14 72 69 65 70ZM18 45L76 33 78 39 20 53Z'),
    ...cord('M16 63L82 51Q91 52 83 61L65 62','string'),hatch('M34 25L44 56M56 22L66 54')],
  pens:[
    p('navy','M12 29L44 13 88 23V78L47 70 13 82Z'),
    p('ivory','M16 29L46 18 84 27V70L46 65 16 75Z'),line('M46 18V65M26 25V70M74 25V68'),
    ...row(5,i=>hatch(`M17 ${35+i*8}l28 -9 38 8`)),p('thread','M31 46L36 50 42 39M54 49L60 53 68 42')],
  hall:[
    ...print('sky'),p('blue','M15 48L83 48V67H15Z'),
    ...row(3,i=>p('red',`M${20+i*19} 42l9 -11 9 11Z`)),
    ...row(3,i=>p('coral',`M${20+i*19} 51l9 11 9 -11Z`)),
    shine('M20 45H78M23 55H49M59 59H74')],
  chess:[
    rect('wood',15,15,70,71,5),rect('cream',19,19,62,62),
    p('brown',row(32,i=>{
      const y=Math.floor(i/4),x=2*(i%4)+y%2;
      return `M${20+7.5*x} ${20+7.5*y}h7.5v7.5h-7.5Z`;
    }).join('')),line('M50 15V84'),
    rect('dark',34,29,10,12),dot('dark',39,27,5),rect('ivory',57,60,10,12),dot('ivory',62,58,5)],
  rink:[
    ...print('sky'),p('blue','M16 28H82L71 35H27ZM16 65L27 60H71L82 67Z'),
    ...row(6,i=>p('light',`M${23+i*9} 46a6 10 0 1 0 4 -8l7 15`)),hatch('M20 29H79M31 64H60')],
  cricket:[
    ...book('green'),rect('blue',40,33,18,9,3),loop('blue',61,36,5,3),
    line('M38 43H63M43 31q-4-3 0-6m6 5q4-4 0-6'),star(50,60,10,'gold'),
    p('engrave','M34 71H65')],
  parcel:[
    ...print('sky'),rect('blue',15,53,68,14),
    p('navy','M18 49H80L69 57H26Z'),rect('red',26,38,43,10),
    ...row(3,i=>dot('cream',34+i*12,43,3)),rect('dark',54,31,6,7),
    shine('M21 60H41M48 63H67M58 59H73M19 32H40')],
  carriage:[
    loop('gold',50,15,8,4),dot('ochre',50,55,33),dot('foil',50,51,33),dot('sky',50,51,27),
    p('green','M23 54Q50 40 77 52Q76 78 50 78Q28 78 23 54'),...roof(29,49,'red'),...roof(50,43,'red'),
    shine('M34 40L45 29M42 45L56 28M45 60L67 36M61 67L70 57')],
  lido:[
    ...page('sky'),...row(5,i=>p(i%2?'thread':'string',`M${30+i*2} ${40+i*7}l38 -6`)),
    ...row(5,i=>dot('navy',38+i*7,39+i*6,3)),line('M25 29L55 23M31 32L42 30')],
  lanterns:[
    p('gold','M13 41L44 21 81 37 84 67 55 81 17 67Z'),p('cream','M13 41L53 54 55 81 17 67Z'),
    p('red','M11 41L32 16 63 23 84 38 53 54Z'),p('coral','M11 41L32 16 53 54Z'),
    rect('blue',62,54,13,13),p('ivory','M22 63L28 54 33 61 43 52 40 69Z'),hatch('M28 54L34 69M34 68L42 54')],
  pony:[
    ...braid('navy'),dot('blue',50,39,18),
    p('ivory','M42 50L46 40 38 42 35 38 43 31 42 24 49 29Q62 29 65 50Z'),hole(45,34,1.5),
    p('engrave','M36 20L40 18M27 43l1 4M70 32l-1 -3')],
  fair:[
    ...book('brown'),...roof(40,33,'red'),
    dot('green',42,28,7),line('M42 28V44'),rect('gold',33,55,36,14),
    ...row(4,i=>dot('leaf',40+i*7,62,3)),shine('M34 14H65')]
};
