// Original brushed-ink illustrations. Filled paths remain legible at touch-button size.
const paths={
  music:'M8 17V5L20 2V15M8 17a3 3 0 1 1-3-3h3M20 15a3 3 0 1 1-3-3h3M8 9L20 6',
  play:'M6 4L20 12L6 20Z',pause:'M8 5V19M16 5V19',prev:'M4 5V19M20 5L8 12L20 19Z',
  skip:'M20 5V19M4 5L16 12L4 19Z',sound:'M3 9H7L12 4V20L7 15H3ZM16 9Q19 12 16 15M19 6Q25 12 19 18',
  mute:'M3 9H7L12 4V20L7 15H3ZM16 9L22 15M16 15L22 9',
  arrow:'M3 12H21M14 5L21 12 14 19',back:'M21 12H3M10 5L3 12 10 19',next:'M8 4L16 12 8 20',
  left:'M16 4L8 12 16 20',down:'M5 9L12 16 19 9',up:'M5 15L12 8 19 15',
  plus:'M12 5V19M5 12H19',check:'M4 12L10 18 21 6',close:'M5 5L19 19M5 19L19 5',
  help:'M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3M12 17v.3M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12Z',
  info:'M12 11V17M12 7v.4M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12Z',
  shuffle:'M3 6H6C11 6 12 18 17 18H21M3 18H6C8 18 9 15 10 14M14 9C15 7 16 6 18 6H21M18 3L21 6 18 9M18 15L21 18 18 21',
  dice:'M8 3H16Q21 3 21 8V16Q21 21 16 21H8Q3 21 3 16V8Q3 3 8 3ZM8 8v.3M16 8v.3M8 16v.3M16 16v.3M12 12v.3',
  clock:'M12 6V12L16 14M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12Z',
  key:'M14 11a6 6 0 1 0-2-2L2 19V22H6V19H9V16ZM17 6h.2',
  lock:'M6 10H18Q20 10 20 12V19Q20 21 18 21H6Q4 21 4 19V12Q4 10 6 10ZM7 10V8A5 5 0 0 1 17 8V10M12 14V17',
  open:'M6 10H18Q20 10 20 12V19Q20 21 18 21H6Q4 21 4 19V12Q4 10 6 10ZM7 10V8A5 5 0 0 1 17 6M12 14V17',
  search:'M15 15L22 22M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10ZM6 10A4 4 0 0 1 10 6',
  map:'M2 5L9 2 15 5 22 2V19L15 22 9 19 2 22ZM9 2V19M15 5V22',
  bag:'M5 7H19Q22 7 22 10V19Q22 21 19 21H5Q2 21 2 19V10Q2 7 5 7ZM8 7V5Q8 3 10 3H14Q16 3 16 5V7M2 12Q12 16 22 12M11 12H13V16H11Z',
  book:'M12 6C8 3 5 3 2 4V19Q6 17 12 21Q18 17 22 19V4Q17 2 12 6ZM12 6V21M5 8L9 9M5 12L9 13M15 9L19 8',
  note:'M5 2H15L20 7V22H5ZM15 2V8H20M9 12H16M9 16H15',
  pin:'M12 22Q4 13 4 9A8 8 0 1 1 20 9Q20 13 12 22ZM15 9A3 3 0 1 1 9 9A3 3 0 1 1 15 9Z',
  bulb:'M9 18V16C9 14 5 13 5 9A7 7 0 1 1 19 9C19 13 15 14 15 16V18ZM10 21H14M9 9L12 12 15 9M12 12V17',
  share:'M12 16V2M7 7L12 2 17 7M7 10H4V21H20V10H17',
  copy:'M8 8H21V21H8ZM4 16H3V3H16V4',
  link:'M10 14L14 10M8 11L5 14A4 4 0 1 0 11 20L14 17M10 7L13 4A4 4 0 0 1 19 10L16 13',
  undo:'M9 4L3 10 9 16M3 10H14Q21 10 21 17V19',
  restart:'M3 10A9 9 0 1 1 4 17M3 4V10H9',
  menu:'M3 6H21M3 12H21M3 18H21',
  star:'M12 2Q13 11 21 12Q13 13 12 22Q11 13 3 12Q11 11 12 2Z',
  door:'M3 21H21M6 21V3H18V21M14 12v1M6 3L14 5V21',
  home:'M2 11L12 3 22 11M5 10V21H19V10M10 21V14H14V21',
  expand:'M3 9V3H9M15 3H21V9M3 15V21H9M15 21H21V15',
  edit:'M4 20L5 15 17 3 21 7 9 19ZM14 6L18 10M4 21H20',
  eye:'M2 12Q12 -2 22 12Q12 26 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12Z',
  flag:'M5 22V4Q9 1 13 4Q17 7 21 4V14Q16 17 13 14Q9 11 5 14'
};
export function icon(name,size=20) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]||paths.star}"/></svg>`;
}
const gold='#e4ad52',paper='#fff5d8',teal='#47847c',dark='#204747', red='#bb5337', amber='#b77732';
const line=(d,w=1.6,s=dark)=>`<path d="${d}" fill="none" stroke-width="${w}" stroke="${s}"/>`;
const fill=(d,f,w=2.15)=>`<path d="${d}" fill="${f}" stroke-width="${w}"/>`;
const circle=(x,y,r,f,w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke-width="${w}"/>`;
const rect=(x,y,w,h,c,rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${c}"/>`;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const g=(t,art)=>`<g transform="${t}">${art}</g>`;
const tinyStar=(x,y,s=1)=>g(`translate(${x} ${y}) scale(${s})`,fill('M0 -6 Q0 -1 4 0 Q0 1 0 6 Q0 1 -4 0 Q0 -1 0 -6',gold,1));
const shadow=`<ellipse cx="48" cy="77" rx="33" ry="4" stroke="none" fill="#845c3327"/>`;
const bow=circle(29,30,14,gold)+circle(29,30,8,paper)+
    fill('M25 16Q29 8 33 16L31 20H27Z',gold)+circle(29,15,1,paper,1)+line('M19 29Q19 22 26 20 M34 40Q37 39 39 35',1.4,paper);
const key=g('rotate(-40 46 45)',
    fill('M26 37H32V76H43V69H39V65H43V59H32V37Z',amber)+
    rect(25,38,6,36,gold,1)+rect(23,43,10,4,paper,1)+rect(23,50,10,3,gold,1)+
    line('M27 55V70',1.2,paper)+line('M36 72H41M36 62H41',1)+bow);
const arts={
  keys:shadow+g('translate(4 -1)',g('translate(78 4) scale(-.82 .82)',key)+key)+
    line('M21 26Q11 11 24 13Q34 12 40 22',2.4,red)+tinyStar(71,14)+tinyStar(14,48,.7),
  objects:shadow+fill('M14 30L61 28L82 39V69L63 77L14 70Z','#a36c3d')+
    fill('M14 30L36 23L81 32L63 39Z','#efbc71')+
    fill('M63 39L81 32V68L63 77Z','#795037')+line('M69 42L76 39V64L69 67ZM17 67L59 73V42L17 36Z')+
    fill('M18 37L58 43V54L18 49Z',gold)+circle(38,45,2.7,paper)+
    fill('M19 50L58 55L46 67L6 61Z','#64402f')+
    fill('M14 61L35 43L50 55L38 69Z',paper)+line('M23 57L35 48M27 60L40 50M33 62L41 55',1)+
    fill('M6 60L46 66V78L6 72Z','#df9746')+fill('M46 66L59 55V66L46 78Z','#a56a3d')+
    circle(25,69,2.5,paper)+tinyStar(70,19,.8)+tinyStar(20,16),
  paper:shadow+g('rotate(-12 42 45)',fill('M20 13H67V69H20Z','#d2b073')+line('M25 20H50M25 23H41',1))+
    g('rotate(7 47 47)',fill('M23 12H62L74 24V44L63 39L54 47L43 42L35 48L23 43Z',paper)+
    fill('M62 12V24H74Z',gold)+line('M32 24H49M32 30H63M32 36H59',1.7)+
    fill('M21 49L33 54L41 48L52 53L61 45L72 50V75H21Z',paper)+
    line('M29 59H53M29 65H47M29 70H43',1.5)+circle(60,63,9,red)+circle(60,63,6,red,1)+
    line('M57 64L59 66L63 60',1.5,paper))+tinyStar(12,38,.7)+tinyStar(81,57,.9),
  logic:shadow+g('rotate(-8 42 44)',rect(14,16,46,56,paper,3)+rect(21,23,32,31,'#abc2ac')+
    circle(37,34,7,teal)+fill('M24 54Q26 42 37 42Q47 42 50 54Z',teal)+line('M22 61H49M22 65H39',1.5))+
    g('translate(3 -1)',fill('M52 48L60 42L80 67Q82 72 76 75Q72 77 69 72Z','#a95532')+
    line('M66 59L75 70',1,paper)+fill('M51 48L57 42L66 52L58 58Z',gold)+
    circle(44,35,20,gold)+circle(44,35,15,'#bed5c488')+line('M32 34Q35 24 44 24M35 38L37 35',2.5,'white'))+
    tinyStar(73,24)+tinyStar(12,57,.8),
  maps:shadow+g('rotate(-5 45 49)',fill('M8 24L34 13L59 24L85 13V67L59 77L34 66L8 77Z',paper)+
    fill('M34 13L59 24V77L34 66Z','#eace93')+
    line('M14 33L28 27V46L14 51ZM14 56L28 51V61L14 67ZM40 31V45L53 51V35ZM63 32L78 26V59L64 65V52M40 53V61L51 65',1.9,teal)+
    line('M21 61C23 47 41 63 45 52C49 43 34 40 49 35L65 35',1.6,red)+
    fill('M66 47Q52 32 52 24A14 14 0 1 1 80 24Q80 32 66 47Z',red)+circle(66,24,5,paper))+tinyStar(15,14,.8),
  order:shadow+g('translate(35 49) rotate(15)',repeat(8,i=>g('rotate('+(i*45)+')',rect(-5,-29,10,12,gold,2)))+
    circle(0,0,22,gold)+circle(0,0,15,'#f9de98',1.5)+repeat(5,i=>g('rotate('+(i*72)+')',circle(0,-10,3,paper,1.4)))+
    circle(0,0,6,amber)+line('M-3 3L3 -3',1.3))+
    g('translate(66 28) rotate(26)',repeat(7,i=>g('rotate('+(i*51.42)+')',rect(-4,-19,8,10,teal,1)))+
    circle(0,0,14,teal)+circle(0,0,9,'#a8b8a0')+circle(0,0,4,paper))+tinyStar(19,15)+tinyStar(76,65),
  words:shadow+g('rotate(-12 43 45)',rect(14,14,51,58,paper,3)+rect(18,18,43,50,'#e5ce96',1)+
    repeat(7,i=>line('M24 '+(25+i*6)+'h'+(i===4?17:28),1.5)))+
    g('translate(58 50)',circle(0,0,26,gold)+circle(0,0,23,paper,1)+
    repeat(14,i=>g('rotate('+(i*360/14)+')',line('M0 -22V-16',1.3)))+
    circle(0,0,15,teal)+fill('M-3 0L3 -12L5 0L-2 12Z',paper)+circle(0,0,4,gold,1.6))+
    line('M18 22L30 30M30 21L19 31',2,red)+tinyStar(77,17,.86),
  numbers:shadow+g('rotate(-9 45 45)',rect(14,11,49,59,teal,4)+rect(19,15,40,55,paper,2)+
    line('M29 15V69M45 15V69M20 28H58M20 37H58M20 46H58M20 55H58M20 63H58',1,'#ae8b55')+
    line('M22 23H36 M23 33H28M32 34H41M23 42H28M32 42H38M23 51H27M32 51H39',1.5))+
    g('translate(4 0)',repeat(3,i=>g('translate(0 '+(-i*6)+')',fill('M42 65V71C42 81 75 81 75 71V65Z',amber)+
      `<ellipse cx="58.5" cy="65" rx="16.5" ry="6" fill="${gold}"/>`))+
      circle(62,42,16,gold)+circle(62,42,12,'#f2c572',1.3)+line('M58 38L63 35V48M58 48H68',2.5))+
    tinyStar(77,18)+tinyStar(81,61,.7)
};
// The recovery card shows the keepsake itself, with details from its story.
const silver='#c2d1cb', copper='#c57750';
const starburst=tinyStar(16,14,.85)+tinyStar(79,26,.62)+tinyStar(74,73,.76);
const portrait=shadow+g('rotate(8 46 44)',rect(20,9,53,67,'#7d907f',2)+rect(24,13,45,59,dark,1)+
  fill('M30 65Q30 52 40 50V44Q34 41 35 34Q29 33 33 25Q39 16 51 20Q61 19 58 32L61 38L56 39L55 46H49Q49 51 54 52Q65 55 65 65Z',silver,1.5)+
  line('M29 17L42 17M27 20V37M66 59V67H56',1.4,'#f7e4a6'))+starburst;
const ticket=shadow+g('rotate(-12 47 44)',
  fill('M7 25H86V38Q76 44 86 51V65H7V50Q16 44 7 38Z','#eebf73')+
  rect(17,29,58,32,'#f6dda0',1,1.4)+repeat(5,i=>line('M62 '+(27+i*8)+'v4',1.3))+
  fill('M26 48H51V54H24ZM29 48V36H39V48M26 36H42V33H26ZM39 41H49V48M46 41V35H51L49 41Z',teal,1.4)+
  circle(31,54,4,paper,1.6)+circle(43,54,4,paper,1.6)+circle(51,54,2,paper,1.3)+
  line('M66 34V56M71 34V46',1.6)+circle(57,31,2.9,paper,1.2))+starburst;
const pennant=shadow+g('rotate(-10 45 44)',line('M20 13V75',5)+line('M20 13V75',2.3,gold)+
  circle(20,10,4,gold)+fill('M22 19Q34 14 49 22T87 24L75 35L85 45Q65 54 49 47T22 51Z',red)+
  fill('M23 25Q35 20 49 28T75 30L69 35L74 40Q61 46 48 40T23 44Z',paper,1.5)+
  fill('M32 37L36 41H50L54 37ZM43 27V36H33Z',teal,1.2))+tinyStar(68,64);
const oriole=shadow+g('rotate(-12 44 44)',
  line('M18 64L76 58',4,brown())+line('M43 50L41 61L34 63M51 54L55 60L60 60',2.5)+
  fill('M9 54L29 43Q30 28 48 30Q51 12 64 14Q75 16 74 29L85 34L73 36Q66 54 52 55Q38 58 30 50L13 60L20 52Z',gold)+
  fill('M21 49Q36 27 58 36Q50 52 21 49Z',teal)+line('M28 45Q40 44 50 38M63 18Q71 19 70 25',1.6,paper)+
  circle(65,26,2,dark)+line('M73 29L73 35',1.4)+line('M56 47Q64 42 66 37',1.8,'#ffe497'))+starburst;
function brown(){return '#7e4e27';}
const gull=shadow+g('rotate(-8 45 45)',line('M20 56H74',3)+circle(19,56,4,amber)+
  fill('M9 60Q24 28 43 42Q64 19 87 30Q69 32 59 48L73 51L57 55Q44 65 34 52Q23 46 9 60Z',silver)+
  line('M16 52Q25 38 40 46M51 45Q57 35 71 32',2.5,paper)+circle(56,49,2,dark,1))+starburst;
const medal=shadow+g('rotate(10 46 44)',rect(25,10,43,12,teal,3)+rect(31,14,32,4,gold,1)+
  fill('M29 22V36L46 48L64 35V22Z',red)+line('M35 23V33L46 41L58 32V23',2,paper)+
  circle(47,53,23,silver)+circle(47,53,18,paper,1.5)+repeat(12,i=>g('rotate('+(i*30)+' 47 53)',line('M47 36V39',1.4)))+
  line('M38 46L47 53L52 41',2.4)+circle(47,53,2,amber,1))+starburst;
const blossom=repeat(6,i=>g('rotate('+(60*i)+' 0 0)',fill('M0 0Q-12 -11 0 -17Q12 -11 0 0Z',paper,1.35)))+circle(0,0,5,gold,1.35);
const sprig=line('M44 67Q52 56 48 36',2)+fill('M48 59Q33 60 29 47Q42 46 48 59Z M48 51Q52 40 64 42Q61 52 48 51Z',teal,1.4)+g('translate(48 32)',blossom);
const plate=shadow+g('rotate(-8 47 43)',rect(20,7,55,70,paper,1)+rect(24,11,47,62,'#f2dfad',1,1.3)+sprig)+starburst;
const seeds=shadow+g('rotate(7 47 43)',rect(18,11,55,63,'#e7b45f',3)+rect(22,20,47,48,paper)+
  g('translate(9 9) scale(.78)',sprig)+line('M25 15H65',1.5))+g('rotate(-26 65 73)',fill('M63 70Q55 78 65 79Q71 75 63 70ZM75 70Q72 80 81 77Q85 71 75 70Z',amber,1.7))+starburst;
const panorama=shadow+g('rotate(-7 46 44)',rect(8,22,78,44,copper,3)+rect(12,26,70,36,'#e39465',2,1.4)+
  circle(63,36,6,gold,1.1)+line('M14 55H80M32 58H80M16 43Q22 37 31 42M48 42L56 36L61 43',1.25)+
  fill('M22 54L26 45H49L53 54ZM21 45L37 33L55 45ZM37 33V28L45 30L37 33Z',copper,1.6)+
  line('M33 45L31 54M41 45L43 54M66 54V43M61 48H72',1.2))+starburst;
const envelope=shadow+g('rotate(-11 47 44)',rect(11,21,72,49,'#e0c285',4)+
  fill('M12 68L43 41H51L82 68Z',paper,1.7)+fill('M12 23L42 49Q47 54 53 49L82 23Z',paper,1.6)+
  circle(47,47,10,red)+circle(47,47,6,red,1)+line('M44 48L47 44L50 48',1.5,gold))+starburst;
function stationery(decoration) {
  return shadow+g('rotate(-9 45 43)',fill('M21 7H63L73 18V77H21Z',paper)+fill('M63 7L73 18H63Z',gold,1.6)+
    repeat(5,j=>line(`M29 ${41+j*6}h${j===4?24:35}`,1.35,'#618076'))+decoration)+starburst;
}
const invitation=stationery(circle(42,26,9,'none',2.3)+circle(52,26,9,'none',2.3)+line('M30 69Q47 59 45 67T61 66',1.5,amber));
const permit=stationery(line('M31 20H59M31 25H54M31 30H59',2)+circle(63,60,12,red)+circle(63,60,8,gold,1.4));
const manuscript=stationery(repeat(4,j=>line('M30 '+(22+j*4)+'H61',1.1))+circle(43,30,3,teal)+line('M46 30V15Q52 16 53 22',1.65));
const proof=stationery(line('M30 20H57M30 26H53M30 32H57',2)+line('M45 42L62 39M42 61L56 58M55 63L61 67L76 53',2.8,red));
const treasures={'oriole pin':oriole,'silver badge':medal,'silver brooch':gull,'portrait negative':portrait,
  'return ticket':ticket,'botanical plate':plate,'regatta pennant':pennant,'copper plate':panorama,
  'seed packet':seeds,'sealed letter':envelope,'charter permit':permit,'final page':manuscript,
  'wedding invitation':invitation,'signed proof':proof,'garden sketch':arts.maps,'street plan':arts.maps,
  'orchard plan':arts.maps,'coastal chart':arts.maps};
Object.assign(arts,treasures);
arts.pass=arts.keys;
export function art(name) {
  return `<svg class="prop-art" viewBox="0 0 94 88" width="94" height="88" aria-hidden="true" fill="none" stroke="${dark}" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round">${arts[name]||arts.logic}</svg>`;
}
