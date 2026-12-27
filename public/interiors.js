// House fittings for the public rooms. The left alcove, central opening,
// cornice and counter vary independently. None of the scenery is clickable
// or derived from a puzzle answer.
const wings={
  departures:'rail tram depot bus turnpike',
  arches:'viaduct',
  carriage:'coach carriage',
  hangar:'airfield airmail',
  bicycle:'cycle',
  harbour:'port dock tides',
  beacon:'beacon',
  oars:'rowing canal sail knots',
  pool:'baths lido spa',
  theatre:'theatre opera dance puppet shadow',
  film:'cinema photo',
  concert:'bandstand recital violin music',
  broadcast:'radio dish records',
  tent:'circus fair',
  plant:'garden arboretum lily plots seed',
  flowers:'roses blooms wings',
  harvest:'orchard tea apiary',
  letterpress:'press parcel stamps pens',
  wheel:'pottery glass tin stone',
  warp:'loom lace fashion indigo',
  horology:'clock time',
  scales:'mill salt spice exchange fish',
  lodging:'hotel inn lodge',
  bakery:'bread picnic dairy',
  counter:'cafe diner cocoa',
  library:'library books maps',
  vitrine:'mineral gallery auction',
  fossil:'fossil whales',
  nursery:'toys lanterns',
  dome:'stars prism survey',
  expedition:'ice weather birds',
  plumes:'hats umbrellas',
  tournament:'chess cricket rink pony hall'
};
const group=new Map(Object.entries(wings).flatMap(([name,ids])=>ids.split(' ').map(id=>[id,name])));
export const fittingsFor=site=>group.get(site);
const wine='#883135',red='#bb4c39',teal='#387673',mist='#9cbdb1',white='#ffedc0',brass='#b7753a',
  grass='#60804e',blue='#3c6573',blush='#e39872',purple='#67404e',night='#193b3d',paper='#f2d398';
const contains=(s,x)=>s.split(' ').includes(x);

export function house({many:n,g,rect:r,path:p,line:l,circle:c,ellipse:e,ink,cream,gold,dark,brown,plant,skyline,clock,
  pendant,cupboard,table,shelf,lamp}){
  const turn=(a,b)=>`<g transform="rotate(${a})">${b}</g>`;
  const dots=(x,y,k,dx,dy,fill=cream,radius=3)=>n(k,i=>c(x+dx*i,y+dy*i,radius,fill));
  const wheel=(x,y,a,f=gold)=>g(x,y,a,c(0,0,50,dark)+c(0,0,46,f)+c(0,0,41,night)+
    n(8,i=>turn(45*i,l('M0 -44V0',f,3)))+c(0,0,8,f)+c(0,0,3,dark));
  const shrub=(x,y,a,fruit=false)=>g(x,y,a,plant(0,0,1)+n(8,i=>{
    const u=(i*73)%96-48,v=(i*31)%48-67;
    return fruit?c(u,v,8,i%2?red:gold)+c(u-2,v-3,2,cream):
      g(u,v,1,n(5,j=>turn(72*j,e(0,-5,4,6,i%2?blush:white)))+c(0,0,4,gold));
  }));
  const boat=g(90,76,1,l('M-36 25L0 -59 47 24M0 -51V24',gold,2)+p('M-3 -45L-3 19H-29Q-19 -27 -3 -45M3 -50L46 18H3Z',white)+
    p('M4 -40L10 14H37Z',paper)+p('M-61 22H64L42 43H-38Z',brown)+l('M-50 29H55',gold,4)+p('M0 -60L-24 -57 -1 -48',red));
  const shelfBoard=y=>r(-8,y,196,12,brown,2)+r(-7,y,195,4,gold)+r(0,y+12,181,6,'#24161377');
  const dial=(x,y,a)=>g(x,y,a,c(0,0,44,dark)+c(0,0,39,gold)+c(0,0,35,ink)+
    n(15,i=>turn(i*17-120,r(-1,-31,2,6,cream)))+l('M-13 11L18 -16',cream,4)+c(0,0,5,brass));
  const fanlight=(x,y,a)=>g(x,y,a,p('M-85 0A85 85 0 0 1 85 0Z',brown)+
    p('M-80 0A80 80 0 0 1 80 0Z',blue)+n(9,i=>turn(i*22.5-90,l('M0 -80V0',gold,3)))+
    p('M-23 0A23 23 0 0 1 23 0Z',gold)+r(-88,-4,176,6,gold));
  const spindles=(x,y,j,cloth)=>g(x,y,1,n(j,i=>g(24*i,0,1,
    r(-4,-38,8,51,brown)+r(-10,-31,20,31,cloth[i%cloth.length],5)+r(-11,-34,22,3,brass)+
    r(-11,0,22,5,gold)+l('M-9 -22l18 5M-9 -16l18 5',cream,1.5))));
  const scroll=(x,y,a,f)=>g(x,y,a,r(0,0,37,54,f,6)+r(2,19,33,18,cream,2)+
    e(18,0,18,6,dark)+e(18,0,14,4,gold)+r(6,-4,24,3,white)+l('M10 24h16M10 31h11',brown,3));
  const tome=(x,y,i)=>g(x,y,1,r(0,-52+i%5*4,17,52-i%5*4,[red,blue,grass,purple,brass][i%5],2)+
    r(1,-45+i%5*4,15,4,gold)+r(6,-30+i%4*3,4,12,cream)+r(1,-7,15,2,gold));
  const frame=(x,y,w,h,body,f=brass)=>g(x,y,1,r(-5,-5,w+10,h+10,dark,3)+r(-2,-2,w+4,h+4,f,3)+r(2,2,w-4,h-4,night)+body);
  const pinwheel=(x,y,s,f)=>g(x,y,s,c(0,0,51,cream)+c(0,0,44,f)+
    n(8,i=>turn(i*45,p('M0 -40L8 -12L0 -3L-8 -12Z',cream)))+c(0,0,9,gold));
  function piece(id,site,k){
    // The display niche is 180 by 145 in the back wall of the entrance.
    switch(id){
      case 'departures':return r(0,0,180,145,ink)+n(6,i=>g(0,9+i*21,1,
        r(9,0,162,18,i%2?'#132e2f':'#26474a',1)+c(20,8,4,i%2?gold:red)+
        n(3,j=>r(34+j*39,6,11+(i*29+j*17+k)%21,4,j===2?blush:cream))+r(152,6,10,4,mist)))+
        shelfBoard(139);
      case 'arches':return r(2,0,176,136,'url(#evening)')+c(68,45,25,cream)+
        p('M2 63Q44 47 92 90Q150 52 178 54V139H2Z',teal)+r(0,42,180,13,dark)+
        n(3,i=>g(i*60,53,1,p('M0 80V0H60V80H52V34A22 22 0 0 0 8 34V80Z',brown)+l('M5 64V31A25 25 0 0 1 55 31V64',gold,3)))+
        shelfBoard(134);
      case 'carriage':return wheel(95,70,1.23,brass)+l('M20 20Q85 -9 165 20',gold,4)+shelfBoard(137);
      case 'hangar':return g(92,66,.94,turn(-14,p('M-64 -5L-51 -33L-44 -31L-43 -5L69 -8Q100 0 69 9L-43 5L-53 26L-62 26L-61 5L-82 5L-82 -5Z',paper)+
        p('M-21 0L-10 -59H12L23 0L12 59H-10Z',red)+l('M-15 -44H15M-15 44H15',gold,5)+e(30,0,17,6,teal)))+shelfBoard(134);
      case 'bicycle':return wheel(42,88,.75,mist)+wheel(140,88,.75,mist)+
        l('M140 89L115 22H129M122 43H65L42 88H86L122 43M86 88L63 26',gold,5)+r(50,24,28,7,dark,3)+c(87,87,9,cream)+shelfBoard(134);
      case 'harbour':return boat+l('M8 123Q31 114 52 123T93 123T134 123T176 123',mist,5)+shelfBoard(136);
      case 'beacon':return p('M57 133L76 41H107L126 133Z',paper)+p('M71 65L112 73L115 90L68 83ZM64 99L119 106L124 124L60 116Z',red)+
        r(63,44,57,6,dark)+r(75,17,33,26,gold)+r(81,19,21,20,white)+p('M64 17L91 0L120 17Z',red)+c(91,31,71,'url(#light)')+shelfBoard(134);
      case 'oars':return n(2,i=>g(91,71,1,turn(i?51:-51,r(-3,-84,6,163,gold,4)+
        p('M-3 -39L-12 -50L-10 -84H10L12 -50L3 -39Z',i?paper:red)+r(-11,-63,22,5,teal))))+
        wheel(91,76,.62,brass)+shelfBoard(137);
      case 'pool':return n(5,i=>g(0,20+i*22,1,
        p('M2 20Q16 4 31 20T61 20T91 20T121 20T151 20T178 20V41H2Z',i%2?teal:blue)+
        l('M2 20Q16 4 31 20T61 20T91 20T121 20T151 20T178 20',mist,3)))+
        r(34,3,9,95,cream,3)+r(34,12,111,10,cream,4)+shelfBoard(136);

      case 'theatre':return n(2,i=>g(54+i*69,59+i*22,1,turn(i?12:-15,
        p('M-34 -46Q0 -28 33 -46Q36 44 0 46Q-38 33 -34 -46Z',i?gold:paper)+
        p('M-26 -19Q-13 -24 -5 -12Q-22 -7 -26 -19M26 -19Q13 -24 5 -12Q22 -7 26 -19Z',ink)+
        l(i?'M-15 24Q0 7 15 24':'M-17 13Q0 37 17 13',brown,5)+l('M-1 -9L-5 3H3',brass,2))))+shelfBoard(137);
      case 'film':return n(2,i=>g(i?130:51,i?91:51,.84,c(0,0,51,dark)+c(0,0,47,mist)+c(0,0,9,night)+
        n(5,j=>turn(72*j,c(0,-28,12,ink)))+c(0,0,4,gold)))+shelfBoard(137);
      case 'concert':return p('M20 96V52C33 24 79 51 108 28C129 8 169 10 160 61V96Z',brown)+
        l('M20 53C33 24 79 51 108 28C129 8 169 10 160 61',gold,4)+
        r(24,91,7,43,brown)+r(151,91,8,43,brown)+r(7,68,166,35,dark,4)+
        n(16,i=>r(11+i*10,72,9,25,cream)+([2,6].includes(i%7)?'':r(17+i*10,72,7,15,ink)))+shelfBoard(134);
      case 'broadcast':return g(79,4,1,r(8,79,8,54,gold,4)+e(12,128,35,6,gold)+
        l('M-30 29V60A42 42 0 0 0 54 60V29',gold,6)+r(-19,0,62,86,dark,27)+r(-15,4,54,77,mist,24)+
        n(8,i=>r(-11,15+i*8,46,5,ink,3))+r(10,8,5,70,cream,2)+c(-29,32,7,cream)+c(54,32,7,cream))+
        shelfBoard(134);
      case 'tent':return pinwheel(93,68,1.23,red)+shelfBoard(137);
      case 'plant':case 'flowers':case 'harvest':{
        const pot=id==='plant'?plant:(x,y,a)=>shrub(x,y,a,id==='harvest');
        return frame(3,3,174,128,r(8,7,157,113,'url(#evening)')+l('M45 8V120M87 8V120M129 8V120M7 51H166',night,4))+
          pot(83,90,.93)+pot(34,119,.55)+pot(145,110,.7)+shelfBoard(137);
      }
      case 'letterpress':return r(29,8,13,120,brass)+r(140,8,13,120,brass)+r(17,7,149,17,brown)+r(10,122,162,13,brass)+
        r(76,4,22,75,ink)+n(7,i=>l('M78 '+(27+6*i)+'l19 -4',gold,3))+r(49,76,82,16,brown)+r(45,91,90,8,gold)+
        l('M87 53L165 34',cream,6)+c(166,34,10,red)+r(44,112,89,10,paper)+shelfBoard(135);
      case 'wheel':return ['pottery','glass'].includes(site)?
        n(3,i=>g(36+i*56,131,i===1?1.12:.77,p('M-16 -110H16C11 -57 39 -73 31 -30Q26 0 12 0H-12Q-29 0 -31 -30C-39 -73 -11 -57 -16 -110Z',[mist,red,teal][i])+
          r(-20,-111,40,7,gold,4)+l('M-28 -50L-14 -35 0 -50 14 -35 28 -50M-21 -15H21',cream,4)))+shelfBoard(132):
          wheel(81,72,1.1)+wheel(133,97,.65,mist)+shelfBoard(135);
      case 'warp':return r(16,13,10,119,brass)+r(154,13,10,119,brass)+
        n(22,i=>l('M'+(37+i*5)+' 20v107',i%2?cream:gold,2))+r(31,77,117,47,teal)+
        n(4,i=>l('M31 '+(84+i*11)+'l15 6 15 -6 15 6 15 -6 15 6 15 -6 15 6 12 -6',i%2?cream:blush,3))+
        r(6,8,168,16,brown,6)+r(7,9,166,4,gold,3)+r(6,119,168,15,brass,6)+spindles(58,70,4,[red,teal,brown,cream])+shelfBoard(135);
      case 'horology':return clock(87,49,46)+r(83,87,7,31,gold)+c(86,116,14,gold)+
        c(86,113,10,brass)+clock(144,86,23)+clock(26,77,20)+shelfBoard(139);
      case 'scales':return l('M90 13V128M28 45L152 29',gold,6)+c(90,37,9,cream)+p('M68 124L90 107L115 124Z',gold)+r(49,123,85,10,brass)+
        n(2,i=>g(36+110*i,43-14*i,1,l('M-29 53L0 0L29 53',paper,2)+p('M-32 52H32Q0 89 -32 52Z',gold)))+shelfBoard(135);
      case 'lodging':return n(3,i=>g(7,6+43*i,1,r(0,0,168,40,night)+n(5,j=>g(15+j*34,11,1,
        r(-10,-7,20,13,gold,2)+r(-5,-3,10,3,dark)+c(0,10,4,paper)+l('M0 9V26H6M1 21H8',gold,3)))) )+shelfBoard(139);
      case 'bakery':return n(2,i=>g(4,2+i*62,1,n(3,j=>g(29+j*57,39,.85,
        e(0,0,33,21,brass)+e(0,-6,31,17,gold)+l('M-17 -20l-5 15M0 -20l-5 15M17 -20l-5 15',cream,4)))+shelfBoard(57)));
      case 'counter':return g(2,1,1,r(3,93,166,12,mist,4)+r(75,97,22,24,mist)+e(85,121,51,6,cream)+
        p('M9 91V82A76 65 0 0 1 161 82V91Z','#699390')+
        e(87,86,64,10,night)+r(29,55,114,30,red,6)+r(30,64,112,7,paper)+r(29,53,114,9,cream,4)+e(86,54,56,12,white)+
        n(6,i=>c(45+i*16,49+(i%2)*6,6,wine))+l('M9 91V82A76 65 0 0 1 161 82V91M26 76Q25 44 52 33',white,5)+c(87,12,11,cream))+
        shelfBoard(134);
      case 'library':return n(2,i=>g(0,i*69,1,n(10,j=>tome(1+j*18,58,i*2+j+k))+shelfBoard(57)));
      case 'vitrine':return r(42,108,97,18,brass)+r(33,123,115,11,gold)+
        p('M92 13L126 49L110 109H67L48 58Z',teal)+p('M92 13L110 109L75 58Z',mist)+
        p('M92 13L75 58L48 58Z',white)+p('M37 46L67 72L76 109H53Z',blush)+p('M141 41L137 93L120 109H101Z',gold)+shelfBoard(136);
      case 'fossil':return l('M20 69Q78 24 155 67L174 53',paper,8)+n(8,i=>g(49+i*13,53+(i-3)**2*.84,1,
        l('M0 0Q-12 31 6 '+(65-Math.abs(i-3)*10),paper,6)))+p('M7 53L35 46L52 63L44 85H21L6 66Z',cream)+c(28,64,7,night)+
        l('M9 83H40',gold,3)+shelfBoard(135);
      case 'nursery':return n(3,i=>g(36+54*i,63+(i%2)*26,.9,r(-2,-90,4,74,brown)+
        e(0,0,29,39,i%2?gold:red)+l('M0 -38Q-35 0 0 38Q35 0 0 -38V38',cream,2)+
        r(-14,-38,28,7,dark)+r(-14,35,28,7,brass)+l('M0 40v13',gold,4)))+shelfBoard(138);

      case 'dome':return n(13,i=>c(10+i*73%163,9+i*17%119,(i%3)+1,white))+
        l('M46 130L87 67L129 130M87 66V132',brass,7)+
        g(91,64,1,turn(-31,r(-79,-6,54,13,mist,4)+r(-60,-12,67,24,brass,6)+r(-37,-15,107,30,gold,4)+
          r(-21,-15,7,30,brown)+r(58,-21,15,42,teal,4)+r(72,-16,6,33,cream,3)))+c(87,69,11,dark)+c(87,68,6,cream)+shelfBoard(137);
      case 'expedition':return dial(92,61,1.36)+l('M22 120H149',gold,5)+dots(41,121,5,24,0,cream,5)+shelfBoard(136);
      case 'plumes':return n(2,i=>g(48+i*81,i?85:58,.94,
        r(-4,0,8,79,brass)+e(0,0,46,12,brown)+p('M-34 0L-22 -37Q1 -49 22 -37L34 0Q4 14 -34 0',i?red:teal)+
        l('M-30 -9Q0 0 30 -9',cream,5)+p('M15 -9Q18 -60 44 -50Q44 -36 15 -9Z',gold)))+shelfBoard(138);
      case 'tournament':return p('M62 23H12Q14 70 70 74V64Q30 59 29 34H62M118 23H168Q166 70 110 74V64Q150 59 151 34H118',brass)+
        p('M41 12H139Q132 85 98 89V108L120 118H60L82 108V89Q48 85 41 12Z',gold)+
        l('M59 23Q62 55 77 69',cream,6)+r(37,7,106,11,cream,4)+r(46,116,88,17,brown,4)+shelfBoard(137);
      default:return shelf(0,0,k);
    }
  }
  const inward=(x,y,w,h,f)=>g(x,y,1,r(0,0,w,h,ink,20)+r(6,5,w-12,h-10,f,16)+
    n(6,i=>g(11+i*(w-23)/6,13,1,r(0,0,(w-23)/6-5,h-30,red,10)+r(3,3,4,h-42,blush,2)))+r(-3,h-22,w+6,23,brass,9)+r(0,h-21,w,6,cream,3));
  const stool=(x,y,a)=>g(x,y,a,e(0,73,45,12,dark)+e(0,68,37,12,mist)+e(0,67,32,8,teal)+r(-8,0,16,63,mist,5)+r(-5,4,4,58,white)+
    e(0,52,24,6,ink)+e(0,50,23,5,mist)+r(-40,-3,80,16,wine,6)+e(0,-2,40,11,red)+e(0,-6,36,8,blush)+r(-37,7,74,3,cream,2));
  const stripes=(x,y,a=1,f=red)=>g(x,y,a,n(16,i=>g(i*36,0,1,p('M0 0H37V32Q17 61 0 32Z',i%2?f:paper)+l('M2 8h33',i%2?gold:brass,2))));
  const cladding=(x,y,count,f)=>g(x,y,1,n(count,i=>r(i*35,0,32,91,i%2?f:teal,3)+r(i*35+3,0,3,91,mist,1)));
  const cornerBooth=(x,y,a)=>g(x,y,a,inward(0,0,237,124,wine)+r(-6,70,249,18,mist,6)+
    r(-7,70,250,5,cream,2)+r(109,88,21,68,teal,5)+e(120,155,59,7,dark));
  const handles=(x,y,m)=>g(x,y,1,n(m,i=>g(i*38,0,1,r(1,0,34,116,dark)+r(5,3,27,110,brown)+
    r(9,16,19,9,gold,2)+l('M12 46H24',gold,4))));
  const goldPipes=(x,y,h)=>g(x,y,1,n(7,i=>r(i*26,0,22,h,night,3)+r(i*26+3,3,5,h-7,brass,2)+r(i*26+5,3,2,h-7,gold)));
  const deskWood=(wood,k)=>p('M266 298L299 267H549L586 298Z',wood)+r(278,303,300,98,'url(#walnut)',4)+
    n(3,i=>r(289+i*95,317,85,70,dark,3)+r(294+i*95,322,75,60,(k%2)?'#834529':brown)+
      r(326+i*95,332,19,6,gold,2))+r(274,397,308,15,dark,3)+r(277,399,305,4,brass)+
    r(260,295,335,17,dark,5)+r(261,296,332,6,gold,3);
  function entrance(type,k,accent,wood,site){
    const id=fittingsFor(site)||'library';
    const bistro=contains('counter bakery',id),stage=contains('theatre film concert broadcast tent',id),
      atrium=contains('plant flowers harvest',id),coast=contains('harbour beacon oars pool',id),
      show=contains('vitrine scales plumes nursery library',id),
      depot=type==='rail'||id==='carriage',gear=contains('warp letterpress wheel horology',id);
    let back='';
    const plainWindow=(x,y,a,sun)=>g(x,y,a,skyline(0,0,type,k,sun,site));
    if(bistro){
      back=r(0,25,900,287,teal)+n(7,i=>g(0,43+i*36,1,
        n(26,j=>r(j*36,0,34,34,(i+j)%2?mist:'#eac891',3))))+
        n(2,i=>plainWindow(268+i*188,43,.79,!i))+
        inward(223,185,468,112,wine)+n(2,i=>pendant(319+220*i,93,.72));
    }else if(stage){
      back=r(232,26,354,245,dark)+r(246,27,326,221,id==='broadcast'?teal:night)+
        (id==='broadcast'?goldPipes(322,34,194):
          n(29,i=>c(333+i*83%162,46+i*127%171,1+i%4,cream))+
          c(422,130,105,'url(#light)')+p('M440 55A48 48 0 1 0 466 135A43 43 0 0 1 440 55',paper))+
        n(2,i=>g(i?571:241,30,i?-1:1,
          // A mirrored curtain, reflected vertically again to keep the folds upright.
          (i?'<g transform="scale(1 -1)">':'')+
          p('M0 0H126Q134 51 61 119L85 226H0Z',wine)+
          p('M9 0H70Q76 55 27 119L42 226H10Z',red)+
          l('M101 0Q86 78 48 119L65 226M42 0Q36 68 16 119L26 226',purple,7)+
          l('M124 0Q135 51 60 119L83 226M0 119H61',gold,5)+(i?'</g>':'')))+
        r(217,32,385,15,brown,4)+dots(230,39,16,24,0,white,5)+
        r(231,244,341,34,'url(#walnut)')+r(231,245,341,5,gold);
    }else if(atrium){
      back=n(4,i=>plainWindow(19+223*i,36,.91,i===1))+
        n(5,i=>g(i*226,33,1,r(-10,0,20,310,ink)+
          l('M-118 0Q-25 0 0 142Q25 0 119 0',teal,9)+l('M-112 0Q-25 8 0 145Q25 8 112 0',gold,2)))+
        n(10,i=>shrub(i*102,258,.78+(i*31%35)/50,id==='harvest'));
    }else if(depot){
      back=n(2,i=>plainWindow(262+i*175,66,.7,i===0))+
        n(2,i=>g(235+176*i,51,.74,p('M0 0H239V12Q124 6 117 75Q107 9 0 12Z',ink)+
          l('M4 12Q110 14 117 70Q126 11 229 12',gold,4)))+
        r(216,38,412,15,ink)+dots(238,46,18,22,0,brass,3)+
        n(6,i=>g(244+i*61,225,1,r(-4,0,11,53,ink)+r(-4,0,3,54,brass)+c(1,-1,8,gold)))+r(227,235,338,9,brown);
    }else if(coast){
      back=plainWindow(290,40,1,true)+
        n(2,i=>g(i?657:155,130,1,c(0,0,110,dark)+c(0,0,103,brass)+c(0,0,93,ink)+
          c(0,0,82,blue)+n(18,j=>turn(j*20,c(0,-98,3,paper)))))+
        n(2,i=>r(253+i*281,28,18,236,brass)+r(257+i*281,28,5,230,gold));
    }else{
      back=plainWindow(287,37,1,true)+n(2,i=>g(i?552:253,28,1,
        p('M-22 0H23Q26 94 5 146L19 257H-20Z',accent)+
        l('M-12 2Q2 98 -6 148L-10 257M6 4Q12 90 -1 141L7 254',wood,3)+r(-21,145,35,11,gold)))+
        (show?stripes(240,27,.567,accent):fanlight(402,77,.72));
    }

    // Inset the large exhibit behind the ordinary counter. The object in
    // front stays distinct from it even when all six ledges are occupied.
    back+=frame(53,46,196,177,g(9,8,.985,piece(id,site,k)),coast?gold:wood)+
      r(51,196,200,68,'url(#walnut)')+r(50,195,202,3,brass)+
      (bistro?frame(630,54,207,95,r(9,9,190,78,teal)+
        n(4,i=>l('M25 '+(21+i*17)+'h'+(60+(i*37)%65)+'M151 '+(21+i*17)+'h31',white,4)),mist):
        gear?frame(621,53,206,98,dial(55,50,.87)+dial(151,50,.87),gold):
        show?frame(620,44,202,111,n(5,i=>scroll(13+i*36,31,.87,[purple,red,teal,grass,brass][i])),brown):
        atrium?g(686,102,1,shrub(0,20,.82)+shrub(100,18,1.05)):
        coast?g(698,108,.83,wheel(0,0,1.04,gold)+c(166,-19,54,cream)+c(166,-19,31,ink)+
          l('M112 -19h25M196 -19h24M166 -74v26M166 10v26',red,19)):
        id==='dome'?pinwheel(716,96,.99,blue):
        clock(711,97,stage?42:50)+pendant(821,74,.62))+
      r(589,163,240,12,dark)+r(586,159,245,6,wood)+
      r(603,269,225,28,brown,3)+r(599,265,233,8,wood,2);
    const sides=cupboard(56,265,192,121)+cupboard(615,302,226,96);
    if(bistro){
      back+=r(0,302,900,100,ink)+cladding(2,307,26,mist)+
        r(0,288,900,18,teal)+r(0,292,900,5,cream)+r(32,257,241,17,mist,5)+r(33,260,240,5,white)+
        r(5,382,896,11,dark)+r(0,381,900,3,paper)+
        stool(300,350,1.18)+stool(520,350,1.2)+stool(845,350,1.1)+
        stripes(228,24,.67,site==='cafe'?teal:wine)+
        r(35,400,205,65,teal,6)+r(32,400,211,9,mist,4);
    }else{
      back+=sides+r(45,255,213,11,dark)+r(45,255,213,4,wood)+
        deskWood(wood,k)+cupboard(40,407,219,90,1)+
        (depot||stage?handles(624,184,5):atrium?shrub(801,248,1.08,id==='harvest'):gear?spindles(640,257,7,[red,teal,mist,purple]):n(4,i=>tome(759+i*17,263,i)))+
        (stage?pendant(518,202,.62):lamp(537,287,.87))+
        (coast?wheel(885,343,1.44):plant(877,367,1.54))+
        (depot||gear?wheel(20,349,1.08,mist):plant(33,365,1.36))+
        (stage?p('M0 20H900Q807 94 680 27Q541 105 438 34Q336 113 201 28Q93 90 0 21Z',wine)+
          l('M0 26Q93 93 201 34Q336 119 438 40Q541 111 680 33Q807 94 900 26',gold,4):'');
    }
    return back;
  }
  function gallery(type,k,accent,wood,site){
    if(type==='garden'||type==='hotel')return '';
    const id=fittingsFor(site),performance=type==='theatre',
      meals=contains('counter bakery lodging pool',id),harbour=type==='port';
    let art=n(3,i=>g(i*301-6,-9,1.1,skyline(23,21,type,i+k,i===1,site)))+
      n(4,i=>g(i*300,0,1,r(-15,0,30,349,ink)+r(-7,0,9,346,wood)+
        p('M-128 0H128V8Q26 8 11 90H-11Q-26 8 -128 8Z',accent)+
        l('M-115 13Q-33 13 0 94Q33 13 115 13',gold,3)));
    if(meals)art+=n(3,i=>cornerBooth(33+i*300,189,1))+
      n(3,i=>pendant(158+i*300,77,.75))+table(447,317,.98)+
      n(2,i=>stool(297+310*i,358,1.2))+
      n(2,i=>g(39+i*577,400,1,r(0,0,230,80,night)+r(-7,-3,244,16,mist,4)+r(-5,-3,240,6,cream)));
    else{
      art+=g(58,60,.83,frame(0,0,195,157,g(8,5,1,piece(id,site,k)),wood))+
        (harbour?wheel(744,113,1.12):performance?g(755,95,1,dots(-67,0,5,34,0,cream,7)+
          r(-83,-20,168,6,gold)+p('M-78 -14H78Q0 52 -78 -14Z',wine)):
          type==='lab'?dial(739,114,1.2):pendant(749,101,1.08))+
        cupboard(63,267,211,95)+cupboard(623,272,212,91)+
        pendant(448,68,.77)+table(449,314,1.15)+
        (performance?n(4,i=>inward(i*245-15,340,208,133,wine)):
          harbour?n(2,i=>wheel(306+i*270,356,1)):plant(314,366,1.03)+plant(557,353,.8))+
        cupboard(39,405,218,75,1)+cupboard(641,405,218,75,1);
    }
    return art;
  }
  return {entrance,gallery};
}
