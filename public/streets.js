// Elevations for a chosen place. Each little landscape is built at a
// 480 by 680 print size with the quay or pavement on the 456 line.
// The ten district prints are still used in the atlas and on their
// namesake buildings. The drawings never depend on a puzzle or its state.
export function frontage(site,pen){
  const {n,g,box,circle,path,line,night,deep,bay,roof,rim,wall,glow,slate,gold,brick,
    pattern,rail,wing,flag,tower,crest,rotunda,glass,use}=pen;
  const ivory='#f4d1a0',red='#ab4831',pine='#285455',copper='#d7905e';
  const spin=(x,y,a,ink)=>`<g transform="translate(${x} ${y}) rotate(${a})">${ink}</g>`;
  const sparks=(x,y,count,dx=10)=>n(count,i=>circle(x+i*dx,y,2.6,gold));
  const post=(x,y,h,w=5)=>box(x,y,w,h,night)+box(x+1,y,1,h,rim);
  const chimney=(x,y,h=80)=>box(x,y,17,h,wall)+box(x-2,y,21,7,brick)+box(x,y+7,17,3,roof);
  const dial=(x,y,r=13)=>use('clock',x,y,r/17);
  const door=(x=240,s=1)=>use('entry',x,455,s);
  const windows=(x,y,w,h,count,paint=glow)=>g(x,y,1,
    box(-3,-3,w+6,h+7,night)+box(0,0,w,h,paint)+
    n(count-1,i=>box((i+1)*w/count-1,0,2.5,h,roof))+box(0,h*.28,w,2,roof)+box(-4,h+3,w+8,2,rim));
  const sash=(x,y,w=68)=>windows(x,y,w,24,5);
  const hut=(x,y,s=1,material=wall)=>g(x,y,s,
    path('M-66 0V-78L0-133L66-78V0Z',material)+
    path('M-66-78L0-133L66-78V-63L0-119L-66-63Z','#492d2980')+
    line('M-74-72L0-137L74-72M-70-3H70',night,7)+line('M-75-76L0-141L75-76',rim,2)+
    line('M-67-72H67M0-72V-126M-37-102L0-72L37-102',roof,5)+
    line('M-66-66H66',copper,2)+circle(0,-96,9,deep)+circle(0,-96,6,gold)+
    use('window',-48,-53,1.14)+use('window',32,-53,1.14)+use('entry',0,0,1.23));
  const lodge=(x,s=1)=>wing(x-133,389,266,67)+hut(x,456,s);
  const hall=(x,y,s=1,facade=wall)=>g(x,y,s,box(-100,-74,200,74,facade)+
    path('M-113-74L0-135L113-74Z',slate)+
    line('M-112-74L0-135L112-74M-108-74H108M-100-3H100',night,6)+
    line('M-112-78L0-139L112-78M-108-76H108',rim,2)+
    windows(-54,-97,108,14,8)+sash(-87,-55,54)+sash(33,-55,54)+use('entry',0,0,1.4));
  const band=(x,y,w,h=10,colour=red)=>g(x,y,1,
    n(w,i=>path(`M${i*13} 0l4 -${h}h13l-4 ${h}q-6.5 12-13 0`,i%2?ivory:colour))+line(`M4-${h}h${13*w}`,night,3));
  const wheel=(x,y,r,k=8,col=rim,open=false)=>g(x,y,r/30,
    (open?path('M-29 0A29 29 0 1 1 29 0A29 29 0 1 1-29 0Z','none','stroke="'+night+'" stroke-width="2"'):
      circle(0,0,33,night)+circle(0,0,29,col)+circle(0,0,26,bay))+
    n(k,i=>spin(0,0,i*360/k,line('M0-29V0',col,open?1.2:3)))+circle(0,0,6,col)+circle(0,0,3,deep));
  const car=(x,y,s=1,paint=red,tram=false)=>g(x,y,s,
    path('M-47-42Q-47-50-37-51H33Q44-51 44-40V-9H-47Z',paint)+
    box(-49,-52,94,5,night)+box(-48,-39,94,4,ivory)+windows(-38,-38,75,17,5)+box(-51,-12,100,6,night)+
    n(2,i=>circle(29-i*59,-7,8,deep)+circle(29-i*59,-7,4,copper))+
    (tram?line('M-23-53L-3-67L23-53M-3-67L25-83',night,3):circle(41,-14,3,gold)));
  const carriage=(x,y,s=1)=>g(x,y,s,box(-44,-58,79,43,wall)+
    path('M-53-54Q-45-69-29-69H25Q40-69 45-54Z',slate)+
    windows(-37,-48,65,17,3)+line('M-52-18H48L62-28H81',night,4)+
    wheel(-29,-19,19,10)+wheel(32,-14,14));
  const mast=(x,y,s=1)=>g(x,y,s,
    line('M-50 107L0 0L50 107M-20 52L20 72L-20 95M20 52L-20 72L20 95',roof,2)+
    line('M-24 107L0-15L24 107M0-29V85M-14 49H14M-20 79H20',night,4)+
    line('M-21 98L21 98M-16 68H16M-11 35H11',rim,2)+circle(0,-29,15,'#ffa45b42')+circle(0,-29,4,'#ff9768'));
  const plane=(x,y,s=1)=>g(x,y,s,spin(0,0,-13,
    path('M-57-8L-69-29H-57L-39-10L-3-10L-22-36H-7L22-11H47Q65-10 67-2Q65 6 32 7H15L-14 34H-31L-9 6L-52 2L-72 7L-77 1Z',night)+
    line('M-36-7H44Q57-7 62-3',rim,3)+box(65,-20,2,36,bay)));
  const ferry=(x,y,s=1)=>g(x,y,s,
    path('M-83-31L86-34L62-4Q59 1 46 1H-56Z',deep)+
    path('M-81-27L80-30L78-26L-79-23Z',red)+box(-57,-62,111,30,ivory)+
    box(-63,-61,123,5,night)+box(-38,-84,16,25,roof)+box(-38,-79,16,8,red)+
    box(-8,-80,46,19,night)+box(-4,-76,34,11,glow)+box(12,-76,3,11,night)+
    n(8,i=>circle(i*13-47,-45,5,night)+circle(i*13-47,-45,3,brick))+flag(14,-83));
  const sail=(x,y,s=1)=>g(x,y,s,line('M0-124V-17M0-105L49-11',night,3)+
    path('M-4-114L-4-25Q-35-31-55-22Z',ivory)+path('M4-84Q44-42 43-24H4Z',glow)+
    path('M-69-19H63L42 0H-48Z',deep)+line('M-60-14H53',rim,2)+flag(0,-119));
  const arches=(x,y,count)=>g(x,y,1,
    box(-7,-7,72*count+14,10,night)+rail(0,-19,9*count)+
    n(count,i=>g(72*i,0,1,path('M0 92V0H72V92H61V50A25 25 0 0 0 11 50V92Z',wall)+
      line('M9 92V50A27 27 0 0 1 63 50V92M0 7H72',rim,3)+box(-2,78,15,14,roof))));
  const leaf=(x,y,s=1,fruit=false)=>g(x,y,s,line('M0 0V-55M-21-53L0-29L18-54',night,6)+
    n(5,i=>circle([5,-22,20,-12,7][i],[-80,-53,-58,-70,-51][i],24,i%2?pine:bay))+
    (fruit?n(9,i=>circle([7,-18,27,-6,17,-29,26,-15,4][i],-39-((i*31)%52),4,i%3?'#f09b4a':'#f26d4c')):''));
  const garden=(x,y,w,col)=>g(x,y,1,
    n(w,i=>g(i*12,0,.86+(i%3)/12,path('M-9 1Q-17-17-2-16Q-9-31 7-23Q19-20 11-8L15 1Z',pine)+
      circle(-3,-13,4.5,i%4?col:ivory)+circle(6,-20,3,gold)+circle(5,-6,3,col))));
  const gazebo=(x,y,s=1)=>g(x,y,s,
    n(5,i=>post(-75+i*36,-86,85,7))+
    box(-85,-81,170,6,night)+rail(-79,-24,20)+box(-85,-10,167,10,roof)+
    path('M-99-84Q-37-100 0-159Q37-101 99-84Z',slate)+
    line('M-100-84H100M-90-89Q-32-106 0-159Q5-113 39-85M0-159Q-4-115-39-85',rim,2)+
    sparks(-74,-79,11,15)+circle(0,-159,5,gold)+flag(0,-165));
  const archRoof=(x,y,s=1)=>g(x,y,s,
    path('M-99 0V-49A99 78 0 0 1 99-49V0Z',wall)+
    path('M-83 0V-49A83 63 0 0 1 83-49V0Z',slate)+
    path('M-78-56A78 53 0 0 1 78-56Z',glow)+
    n(7,i=>spin(0,-56,(i-3)*21,line('M0 0V-60',roof,4)))+
    box(-91,-58,182,6,deep)+box(-103,-6,206,7,night)+windows(-72,-42,144,30,9));
  const court=(h=361,colour=wall)=>wing(96,386,286,70,1)+box(152,h,176,456-h,colour)+
    pattern(162,h+8,6,28)+box(148,h-7,184,7,roof)+box(146,h-9,188,2,rim)+door(240,1.22)+
    windows(166,414,44,29,3)+windows(271,414,44,29,3)+box(143,452,194,5,night);
  const cinema=(col=red)=>court(328)+
    box(190,305,100,63,brick)+box(210,287,60,92,col)+box(218,280,44,92,wall)+
    n(4,i=>box(226+9*i,290,2,72,gold))+box(164,376,152,18,glow)+
    path('M143 401L160 372H320L337 401L323 407H157Z',col)+
    box(165,378,150,17,glow)+sparks(161,399,17)+sparks(164,374,16)+door(221)+door(259);
  const shop=(x,c=red,roofline=0)=>g(x,456,1,box(-47,-113,94,113,wall)+
    (roofline===1?crest(0,-110,1.04):roofline===2?path('M-48-109V-126H-32V-140H32V-126H48V-109Z',brick)+line('M-48-125H-31V-139H31V-125H48',rim,3):
      path('M-51-110L-37-143H37L51-110Z',slate)+line('M-52-109H52',rim,3))+
    pattern(-36,-101,3,29)+box(-44,-66,88,12,c)+sparks(-35,-60,8)+windows(-39,-46,49,38,3)+
    use('entry',29,0,.96)+band(-46,-41,7,12,c)+box(-47,-5,94,5,deep));
  const pennants=(x,y,w)=>g(x,y,1,path(`M0 0Q${w/2} 55 ${w} 0`,'none',`stroke="${night}" stroke-width="2"`)+
    n(11,i=>g((i+1)*w/12,(i+1)*(11-i)*110/144,1,path('M-6 0H6L0 12Z',[gold,red,ivory][i%3]))));
  const street=(a,b,c,style)=>shop(136,a,style%3)+shop(232,b,(style+1)%3)+shop(328,c,(style+2)%3);
  const quay=(x,y)=>g(x,y,1,box(-128,0,256,6,deep)+rail(-124,-12,31)+
    n(9,i=>box(-128+31*i,-17,7,36,night)+box(-128+i*31,-17,7,3,rim)));
  switch(site){
    // Journeys
    case 'tram':return hut(130,456,.72)+path('M94 439L377 334L410 455H94Z',bay)+spin(135,420,-21,
      box(0,0,290,6,deep)+line('M0-5H290M0-69H290',night,2)+
      n(3,i=>post(i*132,-71,71,4))+car(144,-5,1.2,red,true))+
      n(3,i=>post(200+i*65,403-i*25,53+i*25,9))+hut(356,357,.52);
    case 'viaduct':return arches(96,363,4)+rail(95,339,36)+car(270,342,.84)+hut(136,456,.67);
    case 'coach':return hall(210,456,1.2)+hut(350,456,.7)+carriage(302,456,1.15)+flag(210,283);
    case 'airfield':return plane(295,285,1.24)+archRoof(189,456,.99)+
      box(306,329,49,127,wall)+windows(297,321,68,22,5)+box(290,314,82,6,roof)+flag(329,310)+door(330);
    case 'depot':return hall(155,456,.81)+hall(317,456,.81)+line('M72 377H410',deep,3)+
      post(103,365,91)+post(365,365,91)+car(179,456,.96,pine,true)+car(299,456,.96,red,true);
    case 'turnpike':return hut(177,456,1.07)+flag(177,303)+post(261,395,60,12)+
      spin(267,404,-21,box(0,-5,118,10,ivory)+n(6,i=>box(i*20,-5,9,10,red)))+post(379,412,44,10);
    case 'cycle':return lodge(206)+wheel(271,437,18)+wheel(342,437,18)+
      line('M271 437L290 399L311 438L271 437L329 406H295M342 437L325 391H338M281 400H299',deep,6)+
      line('M271 437L290 399L311 438L271 437L329 406H295M342 437L325 391H338',rim,2);
    case 'bus':return wing(92,359,288,97,1)+rail(89,395,36)+archRoof(184,456,.9)+
      dial(185,366,15)+car(301,455,1.2,red);
    case 'airmail':return plane(188,291,.9)+court(368)+
      path('M155 356L240 319L325 356Z',roof)+windows(214,337,52,23,1)+line('M214 337L240 353L266 337',roof,3);

    // Quays and shorelines
    case 'port':return hall(261,456,1.05)+flag(261,311)+quay(243,448)+ferry(188,475,1.07);
    case 'rowing':return hall(241,456,1.29)+spin(240,367,61,line('M0-45V45',night,5)+box(-6,-51,12,20,ivory))+
      spin(240,367,-61,line('M0-45V45',night,5)+box(-6,-51,12,20,ivory))+
      quay(238,451)+path('M102 463Q214 480 340 459Q297 488 139 477Z',rim);
    case 'canal':return hut(176,456,.95)+arches(248,381,2)+quay(238,444)+
      g(262,474,1,path('M-104-19H123L99 0H-89Z',night)+box(-78,-43,161,24,red)+
        line('M-84-45H90M-88-13H107',rim,3)+n(7,i=>circle(i*20-62,-31,5,gold))+box(43,-65,12,24,roof));
    case 'baths':return archRoof(154,456,.76)+archRoof(325,456,.76)+glass(239,388,1.27)+
      rotunda(239,331,.8)+door(239,1.44)+quay(238,451);
    case 'dock':return hut(142,456,.76)+g(273,456,1,post(-25,-120,120,17)+post(19,-120,120,17)+
      line('M-21-5L26-61L-21-117M25-5L-21-61L25-117',roof,7)+
      path('M-83-132L-1-188L118-126L-10-149L-74-107Z',roof)+
      box(-35,-149,79,32,brick)+sash(-30,-147,56)+line('M100-132V-64q23 18 0 23q-10-1-10-8',night,4))+quay(244,448);
    case 'salt':return hut(266,456,1.1)+path('M76 454L143 365L205 454ZM292 455L347 396L403 455Z',ivory)+
      path('M76 454L143 365L125 427L171 454ZM292 455L347 396L330 440L350 455Z',copper);
    case 'sail':return hut(311,456,1.19)+rail(233,399,20)+quay(238,449)+sail(175,471,1.07);
    case 'tides':return hut(209,444,1.1)+quay(224,448)+post(323,305,171,12)+
      n(14,i=>box(323,312+i*10,i%2?7:14,3,ivory))+post(355,371,91)+flag(328,305);
    case 'knots':return wing(91,390,286,66)+hut(211,456,.93)+quay(236,446)+
      sail(322,469,.76)+sail(150,477,.6)+pennants(120,329,192);
    // Stages and studios
    case 'cinema':return cinema(red);
    case 'bandstand':return wing(206,398,168,58)+gazebo(198,456,1.13)+pennants(127,344,238);
    case 'puppet':return hut(223,456,1.1)+
      g(219,430,1,box(-61,-59,122,84,roof)+box(-54,-53,108,66,glow)+
        path('M-54-54H3Q-13-28-39-22L-33 12H-54ZM54-54H-3Q14-28 38-22L34 12H54Z',red)+
        band(-65,-46,10,13)+sparks(-49,19,11))+flag(223,294);
    case 'dance':return court(341)+glass(240,391,.89)+rail(155,397,21)+door(240,1.15)+
      n(3,i=>pennants(94+i*94,334,94));
    case 'opera':return wing(96,368,288,88,1)+rotunda(240,353,1.14)+hall(240,456,1.03)+
      n(6,i=>post(153+i*34,376,79,8))+sparks(156,386,18);
    case 'radio':return mast(255,269,1.06)+court(355,pine)+box(201,325,78,80,brick)+
      box(214,315,52,65,wall)+n(5,i=>box(221+8*i,325,3,48,glow))+
      line('M198 387H285M204 395H278M199 403H284',gold,3)+door(240,1.04);
    case 'circus':return n(3,i=>g([130,346,239][i],456,[.59,.64,1.1][i],
      flag(0,-136)+box(-84,-41,168,41,ivory)+
      n(10,j=>path(`M0-146Q${(j-5)*12}-69 ${(j-5)*19}-46q10 18 19 0Q${(j-4)*12}-69 0-146Z`,j%2?ivory:red)+
        box((j-5)*16,-43,16,42,j%2?red:ivory))+sparks(-85,-43,10,19)+
      path('M-32 0L0-49L32 0Z',night)+use('entry',0,0,.92)));
    case 'recital':return lodge(235,1.2)+rail(99,424,34)+door(235,1.28)+
      g(234,352,1,path('M-23-6L26-19V-10L-23 2Z',ivory)+line('M-22-4V19M24-14V8',ivory,4)+circle(-27,19,7,ivory)+circle(19,8,7,ivory));
    case 'shadow':return hut(130,456,.8)+hut(350,456,.8)+
      g(240,456,1,box(-80,-111,160,106,deep)+box(-71,-103,142,86,glow)+
        n(2,i=>use('tree',42-i*96,-17,.56))+
        path('M-26-33L-40-42L-26-39Q-12-47-8-34Q-5-29-4-23Q13-29 35-33L47-22L39-17H-20Z',night)+
        circle(-18,-36,2,gold)+band(-86,-111,13,23,pine));

    // Nurseries and walled gardens
    case 'apiary':return leaf(125,455,1.6)+leaf(345,455,1.84)+hut(239,456,.94)+
      n(3,i=>g([147,297,344][i],456,.89,path('M-24-48L0-70L24-48Z',slate)+
        n(3,j=>box(-21,-48+j*14,42,13,j%2?copper:ivory)+box(-5,-41+j*14,10,4,roof))+post(-17,-6,6)+post(13,-6,6)))+
      garden(88,456,6,gold);
    case 'orchard':return hut(225,456,.97)+n(4,i=>leaf([104,164,358,309][i],456,[1.43,1,1.67,.87][i],true))+
      garden(104,456,6,red)+garden(270,456,6,copper);
    case 'tea':return wing(89,393,299,63)+gazebo(252,456,1.05)+
      n(2,i=>garden(105+i*169,455,10,pine)+leaf(i?372:119,456,1.1));
    case 'roses':return wing(99,393,289,63)+n(3,i=>g(158+82*i,456,i===1?1.22:.95,
      line('M-37 0V-65A37 37 0 1 1 37-65V0',night,9)+
      line('M-31 0V-65A31 31 0 1 1 31-65V0',copper,2)+garden(-31,-77,6,'#ed8c78')+garden(-43,-1,3,red)))+
      door(240,1.31)+garden(343,456,4,'#ed8c78');
    case 'arboretum':return n(6,i=>leaf(106+i*55,450,1.4+[.15,.68,.3,.54,.87,.25][i]))+
      hall(237,456,.79)+leaf(331,456,.98)+leaf(125,456,1.25);
    case 'plots':return hut(145,456,.77)+glass(309,408,.87)+
      line('M230 449L252 351L275 449M209 449L230 351L253 449M198 396H274M194 369H280',roof,4)+
      garden(186,453,7,red)+garden(295,454,5,gold)+rail(105,442,34);
    case 'lily':return glass(156,407,.92)+gazebo(273,456,1.13)+quay(233,449)+
      n(5,i=>g(135+48*i,467+(i%2)*11,1,path('M-23 0Q-27-5-3-6L3-2L15-6Q39 3 4 6Q-19 6-23 0Z',pine)+
      path('M0 1Q-12 1-12-11L-5-9L0-18L4-9L11-11Q9 2 0 1Z',ivory)));
    case 'seed':return court(362)+glass(242,355,.7)+crest(240,371,1.28)+
      garden(105,456,8,gold)+garden(275,456,8,copper);
    case 'blooms':return glass(192,397,1.07)+glass(310,413,.79)+band(126,410,17,19,pine)+
      n(3,i=>garden([121,251,315][i],454,6,['#f8886f',ivory,'#e9a351'][i]))+door(215);

    // Working yards
    case 'press':return chimney(292,290,112)+court(352)+
      line('M141 349H339M151 355H329M151 397H329',night,4)+band(159,418,12,16,pine)+door();
    case 'pottery':return hall(288,456,.93)+
      path('M108 455Q83 418 128 370Q149 348 149 281H191Q191 348 212 370Q251 418 231 455Z',wall)+
      path('M108 455Q83 418 128 370Q149 348 149 281H161Q163 356 146 383Q132 403 139 455Z','#5b302744')+
      line('M145 280H195M133 361H208M111 394H229M104 433H235',roof,6)+
      use('entry',169,454,.96)+circle(170,382,7,gold);
    case 'mill':return chimney(136,305,110)+wing(92,365,222,91,1)+hut(212,456,1.13)+
      wheel(319,415,57,14,copper)+circle(318,414,8,roof)+rail(81,443,12);
    case 'glass':return chimney(136,276,143)+chimney(170,300,113)+hall(269,456,1.13)+
      glass(273,399,1.11)+door(273,1.2);
    case 'clock':return shop(135,pine,0)+shop(334,red,1)+
      box(183,328,103,128,wall)+crest(234,331,1.23)+dial(234,362,32)+door(234,1.3)+band(181,407,8,12,pine);
    case 'violin':return chimney(291,312,80)+hut(164,456,.93)+shop(245,red,1)+shop(340,pine,0)+
      spin(307,354,20,path('M0-29V3',deep,'stroke="#142731" stroke-width="6"')+circle(0,5,8,copper)+circle(0,19,11,copper)+line('M0-24V25',night,2));
    case 'tin':return hut(238,456,1.21)+shop(140,red,2)+shop(332,pine,0)+
      car(243,455,.76,red)+pennants(138,336,193);
    case 'lace':return lodge(240,1.13)+band(98,428,10,24,pine)+band(255,428,10,24,pine)+
      n(16,i=>circle(141+13*i,392+Math.abs(i-8)*2,3,ivory));
    case 'stone':return arches(95,364,4)+hall(231,456,.72)+
      n(6,i=>box(288+i%3*29,433-Math.floor(i/3)*24,28,23,ivory)+box(288+i%3*29,433-Math.floor(i/3)*24,5,23,copper));
    // Kitchens, cafés and lodging
    case 'spa':return wing(101,395,278,61)+rotunda(240,361,1.17)+arches(132,364,3)+
      door(240,1.3)+quay(240,452)+n(2,i=>line(`M${201+i*40} 455q24-49 47 0`,ivory,2));
    case 'bread':return chimney(224,298,103)+hut(164,456,.79)+shop(234,red,1)+shop(329,pine,0)+
      path('M191 345Q213 307 247 320Q268 327 265 345Z',gold)+line('M212 327L219 339M228 324L235 336M243 325L251 335',brick,3);
    case 'lodge':return chimney(289,309,108)+lodge(228,1.23)+
      line('M136 363L228 280L320 363M90 368H136M319 368H367',ivory,8)+rail(154,396,19)+
      n(2,i=>spin(335+12*i,455,14+3*i,line('M0 0V-67Q0-74 6-74',rim,5)));
    case 'picnic':return leaf(131,454,1.45)+leaf(339,456,1.24)+gazebo(234,456,1.04)+
      band(154,386,12,15,red)+n(2,i=>g(140+i*132,456,1,
        line('M-12 0L12-32M12 0L-12-32',roof,6)+box(-26,-34,52,10,ivory)));
    case 'cocoa':return street('#9d5036',red,pine,1)+pennants(127,322,204)+
      g(231,367,1,box(-32,-13,64,26,night)+n(4,i=>box(-28+i*14,-9,12,17,copper)));
    case 'cafe':return leaf(128,456,1.3)+shop(329,red,1)+
      g(208,456,1,box(-70,-111,140,111,wall)+pattern(-60,-100,5)+rail(-70,-79,18)+
        box(-77,-118,154,10,night)+box(-71,-121,142,3,copper)+
        windows(-59,-53,71,43,4)+use('entry',39,0,1.25)+band(-74,-48,11,23,pine));
    case 'dairy':return hall(302,456,.84)+g(152,456,1,box(-21,-134,42,134,ivory)+
      path('M-26-131A26 25 0 0 1 26-131Z',slate)+line('M-22-129H22M-22-100H22',red,6))+
      hut(215,456,.92,red)+rail(84,435,13)+rail(279,436,13);
    case 'inn':return chimney(248,278,102)+lodge(235,1.2)+
      line('M156 378L235 370L313 378M131 397L160 450M345 397L319 450',deep,5)+
      leaf(336,450,.94,true)+garden(105,455,8,red);
    case 'diner':return g(240,455,1,path('M-136 1V-60Q-136-92-106-92H106Q136-92 136-60V0Z',ivory)+
      box(-143,-76,285,9,red)+box(-133,-10,266,5,red)+windows(-119,-54,86,34,6)+
      windows(33,-54,86,34,6)+box(-34,-104,68,104,red)+
      n(3,i=>box(-29,-92+i*9,58,3,ivory))+use('entry',0,0,1.33)+
      post(73,-156,69)+post(96,-156,69)+circle(87,-147,27,red)+circle(87,-147,21,gold)+
      spin(87,-147,40,line('M0-5V16',night,4)+circle(0,-8,7,night)));

    // Collections
    case 'mineral':return court(364)+crest(241,361,1.51)+
      n(3,i=>g([156,309,328][i],456,[1.02,.84,.62][i],path('M0 0L-24-35L-5-71L19-60L18-8Z',pine)+
        path('M0 0L-5-71L19-60Z',rim)+line('M0 0L-24-35L-5-71L19-60L18-8Z',night,2)));
    case 'toys':return wing(104,379,275,77)+tower(141,348,false)+tower(342,348,false)+hut(242,456,.98)+
      pennants(139,320,204)+band(182,427,9,14);
    case 'photo':return court(352)+crest(246,345,1.15)+
      g(186,359,.48,box(-65,-39,130,72,roof)+box(-47,-49,38,14,roof)+
        box(-58,-33,22,14,gold)+circle(3,-2,29,rim)+circle(3,-2,25,deep)+circle(3,-2,19,bay)+circle(-6,-11,6,ivory));
    case 'gallery':return wing(98,388,282,68)+archRoof(239,456,1.27)+
      n(4,i=>post(153+55*i,385,71,8))+door(240,1.28);
    case 'records':return cinema(pine)+circle(240,339,35,deep)+circle(240,339,27,bay)+
      circle(240,339,23,deep)+circle(240,339,11,red)+circle(240,339,3,gold);
    case 'maps':return lodge(237,1.25)+tower(127,352)+
      post(313,376,79)+post(346,376,79)+g(332,385,.6,box(-45,-44,89,59,ivory)+
        path('M-36-39L-7-27L2-33L36-11L19 2L-22-3Z',pine)+line('M-24-38L-11 1M19-33L4 4',copper,2));
    case 'fashion':return court(359)+crest(240,353,1.76)+n(6,i=>post(152+34*i,397,59,7))+
      band(147,407,14,16,'#864e53')+door(240);
    case 'fossil':return hall(240,456,1.44)+g(240,331,1,circle(0,0,26,deep)+
      line('M0 0q-7-6-8 2q1 10 11 8q16-2 12-16q-4-17-20-13q-17 3-16 23q1 15 18 20',gold,4));
    case 'stamps':return tower(128,364)+tower(349,364)+court(378)+
      crest(236,373,1.31)+g(236,352,.58,box(-46,-22,95,40,ivory)+line('M-45-22L0 5L47-22M-45 17L-9-3M47 17L9-3',red,3));

    // Field stations
    case 'weather':return hut(204,456,1.17)+rail(239,415,14)+post(313,307,149)+
      n(3,i=>spin(315,310,120*i,box(0,-2,34,4,night)+path('M39-15A16 16 0 0 0 39 15Z',red)))+
      post(114,363,93)+box(95,375,44,30,ivory)+n(4,i=>box(99,381+i*5,37,2,night));
    case 'birds':return n(3,i=>g(102+113*i,456,1,post(0,-59,56,9)+post(65,-59,56,9)+
      line('M0 0L68-54M68 0L0-54',night,5)))+
      path('M86 402V331L210 291L392 337V402Z',wall)+
      line('M82 330L210 287L398 337M83 404H392',deep,10)+line('M82 326L210 283L398 334',rim,2)+
      n(11,i=>box(98+26*i,340,3,59,copper))+
      windows(110,346,247,22,8)+rail(89,390,38)+
      n(26,i=>g((i%2?91:292)+i*3,464,.4+(i%7)*.102,line('M0 0L-6-73M0 0Q-2-20 13-37',pine,4)+
        line('M-6-70L-7-83',rim,5)))+
      g(293,289,1,path('M-46 2Q-32-14-16-3Q-8-13-6-26Q4-11 0-4L26-10L33-6L9-4Q-5 10-18 3L-44 6Z',night));
    case 'ice':return path('M53 395L215 228L393 386Z',slate)+path('M151 294L215 228L291 295L237 268L229 298L212 255L194 292L192 277Z',ivory)+
      hut(276,456,1)+hut(154,456,.85)+line('M88 390L154 335L207 379L276 314L351 379',ivory,8)+flag(275,303);
    case 'survey':return tower(195,318)+court(377)+
      g(307,456,1,line('M-43 0L0-92L43 0M0-88V0',night,6)+spin(0,-92,-10,box(-38,-7,76,14,roof)+
        box(-41,-10,9,20,rim)+box(33,-11,9,22,night)+line('M-32-5H33',rim,2)));
    case 'prism':return wing(96,391,288,65)+
      path('M123 455L240 283L357 455Z',glow)+
      n(6,i=>path(`M240 287L${125+i*38} 455h38Z`,['#e97453','#f9b44f',gold,'#619986','#5793b1','#816987'][i]))+
      n(7,i=>line(`M240 287L${125+i*38} 455`,night,3))+line('M177 380H302M143 428H338',night,4)+door();
    case 'whales':return hall(202,435,.91)+mast(301,306,.76)+quay(238,434)+
      g(270,481,1,path('M-6 0C-7-23-40-9-53-40Q-33-32-18-35Q-4-34 1-18Q7-33 24-36L47-40Q45-18 22-14Q7-10 7 0Z',night)+
        line('M-38 0H35M-13 5H20',rim,2));
    case 'dish':return wing(114,394,235,62)+g(244,392,1,
      line('M-36 2L0-73L36 2M0-76V4',night,10)+
      spin(0,-74,-23,path('M-100-24Q0 96 100-24Z',slate)+
        line('M-101-24H101M-83-24L0-78L83-24M0-23V-77',rim,3)+
        n(5,i=>line(`M${-89+i*44}-24Q${-67+i*33} 18 0 36`,roof,3))+circle(0,-78,7,night)))+door();
    case 'wings':return glass(185,391,1.18)+glass(300,395,1.14)+door()+
      g(237,310,1,path('M0 0C-50-78-73-28-35-6C-74 15-22 46 0 7C18 45 64 15 32-5C73-38 44-71 0 0Z',red)+
        line('M0 18V-7L-12-21M0-7L12-21M-23-17L-9-3M23-17L9-3',night,4));
    case 'time':return court(377)+tower(239,304)+dial(239,330,24)+
      post(309,296,67)+circle(312,302,14,red)+line('M291 287H336',night,3);
    // High street
    case 'auction':return court(360)+crest(240,355,1.56)+rail(156,397,21)+
      n(4,i=>post(159+i*51,365,88,8))+flag(241,271);
    case 'fish':return n(3,i=>hall(134+i*110,456,.57))+band(103,418,21,19,pine)+quay(235,449)+ferry(285,475,.64);
    case 'books':return hut(286,456,1.24)+shop(160,pine,0)+windows(220,410,49,32,4)+
      n(3,i=>box(220,419+i*9,49,3,brick))+band(208,407,11,14,red);
    case 'hats':return shop(146,pine,1)+shop(324,red,0)+
      shop(235,'#735584',2)+g(236,378,1,path('M-32 7H36Q26 3 20-20H-14L-21-1Z',deep)+line('M-18-3H20',rim,4));
    case 'umbrellas':return court(355)+n(3,i=>spin(149+i*91,369,[19,0,-19][i],
      line('M0-36V44q0 16 14 7',night,4)+path('M-39 0A39 29 0 0 1 39 0Q0-14-39 0Z',i===1?pine:red)+
      line('M-38 0Q0-12 38 0M-15-4Q0-49 15-4',ivory,2)));
    case 'music':return street(pine,'#a86736',red,2)+n(4,i=>line(`M107 ${316+i*7}H351`,deep,2))+
      n(3,i=>g(150+i*72,[331,312,324][i],.76,circle(-9,4,9,rim)+box(-3,-32,4,36,gold)+path('M0-33L19-19H0Z',gold)));
    case 'exchange':return wing(93,387,290,69)+hall(242,456,1.15)+
      n(6,i=>post(147+i*37,361,94,9))+flag(242,289)+dial(242,350,17);
    case 'indigo':return street('#435480','#535993',pine,0)+
      n(5,i=>g(123+47*i,445,.92-i%2*.23,path('M-24-77V-5Q-4 2 14-3V-77Z',i%2?pine:'#454076')+
        line('M-24-72H14M-24-65H14M-20-18H12M-20-11H12',rim,2)))+
      pennants(122,310,210);
    case 'pens':return chimney(143,287,86)+shop(173,red,1)+shop(270,pine,2)+
      line('M289 331H355M297 345L321 331',night,4)+g(337,361,.52,spin(0,7,13,path('M-16 47L-32-11L0-71L34-11L18 47Z',slate)+
      path('M-30-11L0-70L-5-10L-16 45Z',rim)+circle(0,-8,7,gold)))+leaf(345,456,.67);

    // Public halls and club grounds
    case 'chess':return court(358)+
      n(2,i=>g(i?329:148,456,1,box(-30,-139,60,139,wall)+use('window',-9,-110,1.24)+
        n(3,j=>box(-31+j*24,-151,14,14,brick))+box(-34,-133,68,5,rim)+use('entry',0,0,1.1)))+
      box(199,312,82,82,roof)+n(8,i=>n(8,j=>box(204+i*9,317+j*9,9,9,(i+j)%2?ivory:night)))+door(240,1.15);
    case 'rink':return archRoof(236,456,1.48)+n(3,i=>g(169+i*67,389,.76,
      n(3,j=>spin(0,0,j*60,line('M0-27V27M-7-23L0-16L7-23M-7 23L0 16L7 23',ivory,4)))))+door();
    case 'cricket':return wing(102,389,276,67)+hut(239,456,1)+rail(96,403,36)+
      n(2,i=>flag(121+i*237,360)+post(121+i*237,360,96)+band(98+i*205,406,6,24,pine))+
      dial(239,357,15)+garden(106,455,6,ivory)+garden(303,455,6,ivory);
    case 'parcel':return tower(321,308)+hall(192,456,.98)+
      car(192,455,.97,red)+g(192,425,1,box(-24,-15,48,26,ivory)+line('M-24-15L0 0L24-15',red,3));
    case 'carriage':return hut(159,456,.99)+hall(292,456,.87)+carriage(252,456,1.14)+dial(159,358,14);
    case 'lido':return archRoof(196,456,1.12)+quay(227,452)+
      g(336,456,1,post(-10,-164,164,10)+post(21,-164,164,10)+
        n(12,i=>box(-7,-14*i,35,4,ivory))+box(-69,-162,102,7,rim)+box(-56,-89,82,7,rim)+rail(-22,-175,7));
    case 'lanterns':return hall(240,456,1.28)+n(2,i=>post(107+i*265,316,140))+
      line('M108 316Q243 384 373 316',night,3)+
      n(9,i=>g(128+i*28,343+i*(8-i)*1.5,.78+(i%2)*.27,box(-2,-22,4,22,deep)+
        circle(0,0,19,i%3?gold:red)+line('M-10-17H10M-10 17H10M0-17V18',brick,3)+box(-2,17,4,12,rim)));
    case 'pony':return hall(215,456,1.12,red)+flag(217,303)+hut(342,456,.62)+
      n(2,i=>g(103+i*177,456,1,line('M0-17H96M0-36H96',ivory,5)+n(4,j=>post(32*j,-47,47,7))));
    case 'fair':return hut(143,456,.84)+wing(205,389,144,67)+wheel(307,348,85,10,red,true)+
      n(10,i=>g(307+83*Math.sin(i*Math.PI/5),348+83*Math.cos(i*Math.PI/5),1,
        box(-11,-7,22,14,glow)+box(-12,5,24,6,roof)))+
      line('M265 456L307 350L350 456',night,8)+pennants(102,350,171);

    default:return '';
  }
}
