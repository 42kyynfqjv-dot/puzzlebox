// A distant view of workshop equipment, before it has been touched.
// The stamped faces and working positions belong to the close-up alone.
export function instruments({ink,dark,gold,glint,red,paper,wood,metal,jade,sky,cream,navy,
    p,l,c,e,r,g,n,two,cog,tray,clock,stamp,spool}){
  const copper='#ca7441',blue='#497991',brass='#d49a40',slate='#344450';
  const at=(x,y,body,scale=1)=>g(`translate(${x} ${y}) scale(${scale})`,body);
  const turn=(a,body,x=60,y=44)=>g(`rotate(${a} ${x} ${y})`,body);
  const tidbit=(x,y,a=0,f=paper)=>at(x,y,turn(a,r(-15,-11,30,21,f)+l('M-10 -6H9M-10 -1H5M-10 4H0',dark,1.5)+c(9,4,3,red,0),0,0));
  const spindle=(x,y,size,f)=>c(x,y,size,dark)+c(x,y,size-3,f)+n(6,i=>turn(i*60,
    l(`M${x} ${y}v-${size-3}`,ink,2)+c(x,y-size+6,1.8,glint,0),x,y))+c(x,y,4,glint);
  const base=(f=wood)=>r(11,65,98,12,dark,3)+r(9,60,102,13,f,3)+l('M13 63H106',glint,1.5)+
    two(()=>c(20,68,2,gold,1))+r(46,64,28,6,gold);
  const pane=(f=jade)=>r(12,14,96,60,dark,7)+r(11,11,96,59,f,5)+r(17,17,84,47,ink,3)+
    two(()=>n(2,i=>c(15,16+49*i,2,gold,1)));
  const key=(x,y,f,a=0)=>at(x,y,turn(a,c(0,0,6,f)+c(0,0,2,ink,0)+
    p('M-2 5H2V14H8V20H3V25H-2Z',f,1.6),0,0));
  const wash=(f=sky)=>p('M27 22L15 52H91L102 22Z',f)+l('M36 26L25 48M45 26L35 47M88 26L78 47',cream,2.7);
  const page=(f=paper)=>r(17,13,86,63,wood,3)+r(15,10,86,63,f,3)+l('M19 69V15H97',glint);
  const stitch=n(6,i=>l(`M24 ${17+9*i}h-12`,dark,4)+l(`M23 ${16+9*i}h-10`,gold,1.7));
  const tabs=(x,y,k,f=gold)=>at(x,y,n(k,i=>r(i*10,0,7,13,f,1,1.5)));
  const paperStack=turn(-8,page())+turn(4,page(cream));
  const dots=(x,y,k,gap,f=jade)=>n(k,i=>c(x+i*gap,y,2.5,f,1));
  const map=turn(-6,page(paper)+l('M31 11V70M77 11V71M16 42H99','#ca9956',2)+
    l('M19 59L48 33H74L96 14M20 20L49 53H73L96 66',ink,3)+
    l('M20 32L42 60L89 26',blue,5));
  const brassRail=d=>l(d,ink,6)+l(d,gold,3);
  const pin=(x,y,f=red)=>l(`M${x} ${y}V${y-16}`,dark,3)+c(x,y-19,5,f)+c(x-1,y-20,1.5,cream,0);
  const routeGrid=tray()+n(4,i=>l(`M${38+i*14} 36v22`,metal,1.5))+l('M27 42H96 M22 50H100',metal,1.5);
  const dial=(f=metal)=>c(60,44,37,dark)+c(60,44,34,gold)+c(60,44,30,f)+
    n(12,i=>turn(30*i,r(58,16,4,6,glint,1,1)))+c(60,44,18,ink)+c(60,44,15,brass)+c(60,44,5,dark);
  return {
    'Copper case':r(9,22,102,54,copper,7)+r(9,18,102,15,'#d78753',7)+l('M14 26H106',glint,2)+
      r(22,38,76,27,dark,5)+r(27,42,66,18,ink)+tabs(31,42,6)+l('M16 71H104',gold),
    'Double doors':r(13,9,94,69,dark)+two(()=>r(17,13,42,61,wood)+r(22,18,31,49,brass)+
      r(26,22,23,41,wood)+c(54,42,4,glint))+r(45,52,30,16,metal)+r(51,55,18,10,gold)+c(60,60,3,ink),
    'Circular lock':dial(navy)+r(52,40,16,8,ink),
    'Cork board':page(copper)+n(5,i=>dots(24,18+i*11,7,11,dark))+tidbit(40,36,-14)+tidbit(75,53,8)+
      pin(31,33)+key(73,28,gold,36),
    'Sliding bolts':pane(navy)+n(5,i=>at(24+i*16,20,r(0,0,9,41,metal,4)+l('M3 4v30',sky)+r(-2,18,13,11,gold))),
    'Steel lockers':r(9,11,102,64,dark)+n(4,i=>at(11+i*25,12,r(0,0,23,61,metal)+
      r(4,6,15,10,paper)+l('M6 47h11M6 51h11M6 55h11',navy,1.5)+c(17,29,3,gold))),
    'Turning rack':at(11,6,dial(jade),.84)+base()+key(60,29,gold,-30)+two(()=>key(26,38,glint,12)),
    'Silvered lid':r(21,7,78,46,copper,4)+r(26,12,68,36,sky,3)+l('M34 40L55 17M46 40L65 17M72 41L87 22',cream,3)+
      p('M21 52H99L111 70H9Z',jade)+r(9,70,102,9,wood)+r(49,66,22,9,gold),
    'Wood drawers':r(8,17,72,56,dark)+n(3,i=>at(11,18+i*18,r(0,0,66,16,wood)+r(22,4,22,7,gold)+l('M4 4h11',glint)))+
      turn(13,r(93,7,5,54,gold)+n(5,i=>l(`M93 ${11+i*6}h4`)),96,57)+e(96,53,14,5,dark)+p('M82 53Q96 61 110 53L105 74H87Z',jade),
    'Leather volumes':n(4,i=>at(12+i*24,0,r(0,11+(i%2)*7,24,65-(i%2)*7,[red,jade,wood,navy][i],5)+
      r(4,28,16,22,dark)+l('M3 23H21M2 57H22M2 67H22M9 34H15M8 40H16',gold,2))),
    'Projection lamp':r(18,51,67,13,wood)+base(navy)+r(20,17,64,40,jade,7)+l('M33 24v22M42 24v22M51 24v22',ink,3)+
      r(61,8,6,43,gold)+r(72,8,6,43,gold)+r(82,27,20,20,metal)+e(102,37,10,16,brass)+e(104,37,6,12,cream)+l('M7 29h12M14 21v16',gold,4),
    'Square panels':pane(wood)+n(2,j=>n(3,i=>at(24+i*25,19+j*22,r(0,0,21,21,cream)+
      p('M3 17L9 8L17 3L12 13Z',red,1)+c(10,10,2,dark,1)))),
    'Cord frame':r(10,10,100,66,wood)+r(17,17,86,52,dark)+n(5,i=>l(`M30 ${23+10*i}Q54 ${50-i*8} 89 ${62-i*10}`,[gold,sky,red,cream,jade][i],3))+
      two(()=>r(16,16,16,53,metal)+n(5,i=>c(24,23+i*10,3,brass,1))),
    'Enamel tray':tray(blue)+wash(navy)+e(60,40,19,9,jade)+l('M20 61L26 58L33 61M87 60H102',cream,2.5),
    'Sewing frame':base()+two(()=>r(19,12,9,50,wood)+r(17,14,13,8,gold))+
      r(10,10,100,8,wood)+n(6,i=>l(`M${39+8*i} 18q-7 16 0 ${24+i%3*6}`,paper,2.3))+l('M35 36H81',metal,3),
    'Stamp pad':tray(navy)+p('M24 55L32 39H87L97 55Z',red)+
      l('M35 45h13M73 47h11',glint,1.5)+at(19,-1,stamp,.75),
    'Blue prints':l('M6 11Q60 22 114 11',paper,3)+n(3,i=>at(9+34*i,i===1?19:15,turn((i-1)*-7,
      r(0,0,33,51,[blue,navy,blue][i],1)+l('M5 42V22L15 12L27 22V42H5M7 24H24M12 42V31H19V42',sky,1.6)+
      r(13,-7,7,14,gold),14,0))),
    'Stitched cover':turn(7,page(red)+r(33,21,58,39,dark)+r(36,24,52,33,wood)+
      l('M42 36h40M50 44h24',glint,3)+stitch),
    'Print bed':pane(wood)+r(23,21,74,39,cream)+p('M33 53V26H52V35H65V26H88V52H67V42H49V53Z',paper)+
      two(()=>r(14,31,14,18,gold)+c(20,40,3,metal)),
    'Tiny notebook':turn(-10,r(33,9,55,68,dark,7)+r(31,7,55,65,paper,7)+r(31,7,53,61,jade,7)+r(43,18,33,21,cream)+
      l('M49 24H71M49 30H64',dark,2)+p('M66 68L84 49Q80 69 66 68Z',glint)+at(15,0,stitch)),
    'Tinted screens':n(3,i=>turn((i-1)*26,r(38,7,44,62,gold)+r(43,11,34,51,[red,blue,jade][i])+
      l('M47 33l16 -17M57 34L73 16',paper,2),60,67))+base(),
    'Group portrait':turn(-5,page(wood)+r(20,15,76,52,paper)+r(24,20,68,42,metal)+
      n(4,i=>at(35+15*i,40-5*(i%2),c(0,0,7,i===1?dark:paper)+p('M-8 20V13Q-7 6 0 6Q7 6 8 13V20',i%2?navy:jade)))+e(50,35,7,6,cream,0)),
    'Badge box':tray(wood)+n(3,i=>at(37+i*23,38,p('M-7 6L-10 18L0 14L10 18L7 6Z',red)+
      c(0,0,11,gold)+c(0,0,7,[jade,navy,red][i])+l('M-4 0h8',glint))),
    'Time clock':r(25,10,70,67,jade,9)+r(32,53,56,18,metal)+r(36,60,48,6,ink)+
      at(24,6,clock,.59)+p('M43 62L48 46H79L76 62Z',paper)+l('M53 50H73M53 55H70'),
    'Work benches':n(2,i=>at(7+i*20,16+i*28,r(3,12,9,24,dark)+r(65,12,9,24,dark)+
      r(0,4,78,11,wood)+l('M5 7h68',gold,1)+p('M0 4L12 -6H78V4Z',copper)+tidbit(45,-1,4))),
    'Dispatch tray':tray(jade)+tidbit(38,39,-13)+tidbit(61,45,4)+at(47,2,stamp,.65),
    'Ticket block':turn(-12,r(17,29,91,40,dark)+r(13,25,91,40,brass)+r(10,20,91,40,paper)+
      r(10,20,13,40,red)+l('M14 25v29',metal,3)+n(7,i=>l(`M73 ${23+5*i}v1`))+l('M31 28H65M31 34H58M31 46h30')+c(86,39,8,jade)),
    'Signing book':p('M6 18H114V75H6Z',wood)+two(()=>p('M8 16Q36 5 60 19V73Q36 61 8 70Z',cream)+
      n(4,i=>l(`M15 ${26+i*10}q13 -6 34 1`,navy,1.7)))+l('M61 19v58',red,3),
    'Forwarding tray':tray(wood)+r(15,13,90,43,dark,4)+r(19,16,82,36,wood,3)+tidbit(40,29,9)+tidbit(58,39,-6)+tidbit(85,27,15,sky),
    'Scale model':tray(jade)+n(4,i=>at(24+18*i,48,r(0,-17-(i%3)*10,18,19+(i%3)*10,[paper,sky,gold,cream][i])+
      p(`M-2 ${-17-i%3*10}l11 -10 11 10Z`,red)+r(6,-10,6,11,dark))),
    'Light table':r(9,18,102,54,jade,7)+r(13,15,94,49,metal,3)+r(21,23,78,33,cream,2)+
      two(()=>n(3,i=>r(10,24+i*11,10,7,dark)))+n(5,i=>r(25+i*15,13,8,7,gold))+
      n(3,i=>at(38+i*21,40,turn(-31,r(-4,-10,8,20,sky)+l('M-1 -8v12',cream),0,0)))+
      r(46,61,28,6,gold)+c(91,64,4,red),
    'Linen chart':map+turn(-6,two(()=>r(10,6,9,71,wood,4)+r(9,15,11,45,paper)))+
      c(79,42,17,navy)+p('M79 29L84 43L79 55L74 43Z',paper,1.2)+c(79,42,3,gold),
    'Paved yard':tray(wood)+p('M19 57L30 35H92L102 57Z',gold)+n(2,j=>n(5,i=>r(32+12*i-4*j,36+11*j,11,10,metal,1,1.3)))+r(39,19,15,13,metal),
    'Drain cover':e(60,51,52,24,dark)+e(60,43,52,24,brass)+e(60,43,45,19,metal)+
      n(8,i=>l(`M${32+i*8} ${32-Math.min(i,7-i)}v${22+2*Math.min(i,7-i)}`,ink,4))+two(()=>c(18,44,3,gold)),
    'Courtyard sketch':routeGrid+pin(39,49)+pin(61,42,sky)+pin(83,50,gold)+l('M106 14l-20 9M107 28l-14 3',glint,2),
    'Furniture plan':map+at(62,36,r(-22,-4,44,11,gold)+p('M-22 7H22L28 16H-28Z',paper),1.22)+
      l('M32 55v9M92 55v9',wood,4),
    'Delivery map':map+c(50,33,6,red)+c(79,45,6,blue)+n(2,i=>at(0,10*i,
      turn(18,p('M30 48H91V55H30L19 51Z',i?red:blue)+p('M30 48V55L19 51Z',paper,1)))),
    'Drive wheels':base()+two(()=>r(24,28,8,35,metal))+
      l('M28 9L90 22Q110 26 101 46Q98 52 91 52L28 58Q4 55 5 32Q7 12 28 9Z',dark,6)+
      spindle(29,34,23,red)+spindle(89,37,14,gold),
    'Pinned drum':base()+r(18,16,83,40,gold,14)+e(21,36,10,20,wood)+e(95,36,11,20,brass)+
      n(4,j=>n(4,i=>c(38+i*12+(j%2)*4,22+j*9,2,dark,1)))+tabs(39,48,5,metal)+c(96,36,6,metal),
    'Paper feeder':p('M9 12L37 30H83L111 12V44L89 56H30L9 45Z',metal)+two(()=>p('M14 16L35 30V43L14 32Z',cream))+
      r(31,21,58,45,jade,4)+r(37,34,46,12,dark)+p('M40 40H80L91 69H29Z',paper)+l('M43 48H78M40 54H81M37 61H83',red),
    'Pale paddles':pane(red)+n(4,i=>at(23+20*i,22,r(0,0,14,17,paper)+r(5,18,5,19,metal)+r(2,29,11,22,cream,5))),
    'Lift shaft':base()+two(()=>r(20,13,9,51,metal))+r(15,9,90,10,wood)+
      n(3,i=>at(24,22+i*10,r(0,0,72,8,metal)+n(5,j=>r(4+j*14,2,8,4,ink,2,1))))+r(28,55,64,7,gold),
    'Striped barrel':base()+r(12,32,96,26,dark,6)+n(6,i=>r(24+i*12,15,12,44,i%2?jade:gold,2))+
      r(14,25,92,5,metal)+r(14,44,92,5,metal)+r(47,20,12,35,red),
    'Coat carousel':e(60,74,32,6,dark)+r(55,20,10,54,metal)+e(60,22,48,13,jade)+e(60,17,48,11,wood)+
      l('M17 19Q61 32 102 19',glint,2)+n(4,i=>brassRail(`M${21+i*23} ${27+(i===1||i===2?6:1)}v17q0 12 11 7v-6`))+
      p('M52 8H68L60 20Z',red),
    'Model siding':tray(navy)+l('M27 44H96M23 53H100M56 44L69 54',metal,3)+
      n(3,i=>at(21+i*25,26,r(0,0,24,14,[wood,red,jade][i])+r(3,3,17,6,sky)+c(6,15,4,dark)+c(18,15,4,dark))),
    'Galley proof':paperStack+n(4,i=>l(`M26 ${25+10*i}h34m6 0h20`,ink,2.4))+
      c(40,34,9,'none',2,red)+l('M80 17L74 25M53 52L60 46L66 53M78 39L89 35',red,2.7),
    'Type tray':tray(wood)+n(5,i=>at(28+13*i,35,r(0,0,12,20,metal)+r(0,-8,12,14,glint,2)+l('M3 3v-7h5v3H4',ink,1.6)))+
      turn(12,r(33,10,14,13,metal)+l('M36 13h8M40 13v7')),
    'Signal album':turn(5,page(navy)+stitch+r(34,15,60,52,cream)+c(64,29,5,ink)+
      l('M64 36V48L57 59M64 48L71 59M55 29L64 38H75',navy,4)+
      l('M64 37L46 21M66 38H89',wood,2)+p('M46 21L51 27L43 34L39 28Z M80 38H89V48H80Z',red,1.3)),
    'Label loom':two(()=>r(12,14,10,60,wood))+r(9,9,102,10,gold)+r(9,66,102,10,gold)+
      n(9,i=>r(24+8*i,19,8,47,i%2?red:cream,0,1))+n(3,i=>r(21,24+13*i,78,7,jade,2))+p('M36 42L61 37L88 42L61 47Z',gold),
    'Portable typewriter':r(31,7,58,35,cream)+l('M40 13H77M40 19H61',dark)+r(11,22,98,11,slate,5)+l('M14 25h92',metal,2)+
      two(()=>r(9,20,6,16,gold))+p('M22 30H98L112 71H8Z',jade)+r(8,67,104,10,navy)+l('M13 70H107',sky,1.2)+
      n(3,j=>dots(29-3*j,37+9*j,8+j,8.5,paper))+r(40,60,40,5,gold),
    'Folding index':n(4,i=>at(10+25*i,19,p(i%2?'M0 0L25 9V58L0 49Z':'M0 9L25 0V49L0 58Z',i%2?paper:cream)+
      n(4,j=>l(`M5 ${18+8*j}l15 ${i%2?4:-4}`,i%2?jade:red,1.8)))),
    'Paper reader':pane(jade)+r(28,8,64,66,cream)+n(5,j=>dots(36,16+j*12,5,12,dark))+
      r(16,25,88,17,metal)+tabs(28,35,7)+cog(97,57,.6,gold),
    'Drinks dispenser':r(33,66,54,12,wood)+r(38,47,44,19,jade)+r(29,15,62,38,sky,6)+
      r(32,26,56,24,copper,6,1)+r(23,10,74,10,brass)+l('M40 24v17',glint,3)+brassRail('M71 48H97V59M89 40V53M84 39H94')+c(71,48,5,gold),
    'Travel wallet':turn(-7,r(10,22,100,54,wood,7)+r(16,27,88,42,dark)+tidbit(35,27,10)+tidbit(80,25,-14,sky)+
      p('M12 35H107V72H12Z',red)+l('M18 40H99V66H18Z',gold,1.5)+r(84,43,27,16,wood)+c(92,51,4,gold)),
    'Counter drum':pane(navy)+cog(32,38,.94,gold)+cog(62,46,.71,metal)+cog(85,32,.57,brass)+
      r(39,55,42,14,dark)+n(3,i=>r(44+i*12,57,8,10,cream,1,1)),
    'Tile sample':tray(paper)+n(2,i=>n(5,j=>r(30+13*j,27+i*13,13,13,(i+j)%2?jade:cream,1,1)))+r(56,27,13,13,red),
    'Coin tray':tray(wood)+n(4,i=>at(31+i*20,50,n(4,j=>e(0,-4*j,i%2?8:11,5,i%2?metal:gold,1.5))+l('M-3 -12H3',paper,1.7))),
    'Ribbon table':tray(jade)+at(0,0,spool(red),.72)+l('M55 34Q74 31 95 54',red,9)+
      r(18,54,88,10,paper)+n(14,i=>l(`M${22+i*6} 55v${i%2?4:7}`,ink,1.5)),
    'Twin bells':base()+r(56,10,8,50,metal)+r(27,9,66,7,gold)+
      two(()=>l('M29 15l-5 4 10 4 -10 4 5 5',metal,3)+c(29,51,5,dark)+
        p('M10 50H48Q41 23 30 29Q17 25 10 50Z',brass)+l('M18 44q2 -6 7 -9',glint,3))
  };
}
