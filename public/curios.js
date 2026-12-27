// Small venue exhibits. Each illustration fits the same 120 x 88 viewBox.
// These can be examined just like the working parts. No highlight gives
// away whether a particular object matters to this case.
export function curios(kit){
  const {ink,dark,gold,glint,red,paper,wood,metal,jade,sky,cream,navy,
    p,l,c,e,r,g,n,two,cog,bell,spool,cup,tray,jar,basket,
    ball,pillow,disc,cloth,fan,mallet,ring,shade,pitcher,strap,tongs,cylinder,
    slab,float,deskPad}=kit;
  const rose='#b14e59',plum='#733955',blue='#49869c',leaf='#639452',white='#fdf9e5';
  const tilt=(angle,body)=>g('rotate('+angle+' 60 44)',body);
  const line=(d,f,w=7)=>l(d,ink,w+3)+l(d,f,w);
  const row=(n1,x,y,dx,dy,f)=>n(n1,i=>g('translate('+(x+dx*i)+' '+(y+dy*i)+')',f(i)));
  const petals=(x,y,a,f)=>g('translate('+x+' '+y+') scale('+a+')',
     n(6,i=>g('rotate('+(60*i)+')',e(0,-7,4.5,6,f,1)))+c(0,0,4,gold,1));
  const stars=(x,y,f)=>g('translate('+x+' '+y+')',p('M0-5L1-1L5-1L2 1L3 5L0 3L-3 5L-2 1L-5-1L-1-1Z',f,0));
  const cap=(x,y,f)=>e(x,y,28,7,f)+e(x,y-4,8,4,gold);
  const string='M10 51Q24 20 53 41C83 64 109 41 97 26C83 9 55 46 45 61C30 84 6 62 21 39S65 29 69 54Q74 74 108 62';
  const catalog={
    'Enamel cup':cup('#83b0c3')+p('M36 18l3 6 5-7Z',navy,0)+l('M53 19q6-4 1-8t3-7M68 18q-6-3 0-9',white,2),
    'Cable section':tilt(-22,r(15,29,90,30,metal,4)+n(5,i=>p('M'+(27+i*15)+' 29h9l-8 30h-10Z',sky,1.6))+
      e(17,44,12,16,dark)+e(17,44,6,9,wood)+n(5,i=>c(17+8*Math.sin(i*1.26),44-12*Math.cos(i*1.26),3,cream,1))),
    'Stone sample':slab+l('M48 64L91 35M58 57v-8m3 6h11m-2-6v-7m5 4h10',paper,2),
    'Leather strap':strap+row(3,24,50,7,3,()=>c(0,0,2.5,gold,1))+row(3,76,54,7,-3,()=>c(0,0,2.2,dark,1)),
    'Punch pliers':tilt(28,two(()=>p('M47 9h8l10 26-23 42-9-5 22-38-8-13Z',metal)+l('M39 70L51 48',red,6))+
      p('M51 17h18v7H51Z',gold)+c(60,35,6,gold)+stars(60,35,ink)),
    'Coach lamp':shade+l('M49 9Q60 0 71 9M28 70H92',gold,3),
    'Racing shoe':p('M18 23Q41 42 56 22L70 40Q76 45 95 49Q114 56 104 68H12Z',wood)+p('M12 63Q61 67 104 61V72H12Z',dark)+
      l('M44 34l15-6M51 40l14-6M57 46l13-6M21 49Q27 54 41 50',cream,3),
    'Canvas satchel':line('M24 41C22-3 92 3 96 41',cream,8)+r(16,25,87,49,'#b99b52',7)+r(15,27,89,23,paper,7)+
      r(27,40,13,27,wood)+r(80,40,13,27,wood)+r(25,46,17,10,gold)+r(78,46,17,10,gold)+l('M45 58H75V69H45Z',ink,1.5),
    'Spool of cord':spool('#c78f51'),
    'Painted float':float.replaceAll(red,jade)+l('M46 35H74',cream,4),
    'Wick trimmer':g('translate(12 7) scale(.85)',tongs)+r(31,7,29,21,gold,5)+p('M31 10H61L57 18H34Z',wood)+l('M44 8l4-4',ink,3),
    'Cork grip':cylinder+row(5,45,21,9,5,i=>c(0,i%2?14:8,1.9,dark,0)),
    'Windlass':line('M37 61L56 41L81 60L98 40',metal,12)+p('M12 56l20-18 16 18-19 18Z',gold)+p('M23 56l9-8 7 8-9 8Z',ink)+tilt(40,r(70,3,14,34,wood,6)),
    'Striped towel':cloth(blue)+row(7,19,47,8,2,()=>l('M0 0l-3 10',sky,3)),
    'Wooden mallet':mallet,
    'Woven scoop':tilt(-27,e(39,44,28,22,glint)+n(4,i=>e(39,44,24-i*4,18-i*3,glint,1))+r(65,37,46,13,wood,5)+l('M70 40h32',gold,3)),
    'Sewing palm':tilt(15,p('M20 40Q7 14 32 19L63 34L93 15Q111 25 94 46L74 64Q46 86 20 40Z',wood)+
      e(30,30,12,6,dark)+c(59,48,18,gold)+n(7,i=>c(59+10*Math.sin(i*.898),48+10*Math.cos(i*.898),2,dark,0))+c(59,48,2,dark,0)),
    'Glass float':c(60,42,34,'#66aaa3')+e(60,42,34,12,sky)+l('M35 26Q46 10 64 14M77 63l4-5',white,4)+r(52,72,16,6,jade),
    'Practice knot':line(string,'#e4b365',9)+l('M13 48l6-8',navy,10)+l('M98 64l10-2',blue,10),
    'Velvet cushion':pillow(plum)+c(56,44,15,rose,2)+c(56,44,12,rose,1,glint),
    'Paper cone':tilt(-12,p('M29 19H92L57 81Z',paper)+e(60,20,32,12,cream)+l('M55 72Q77 41 85 22',gold,2)+
      n(9,i=>c(42+(7*i)%41,17+(i*5)%10,2.3,wood,0))),
    'Music stand':l('M59 42V68M28 79L59 67L91 79',dark,6)+p('M23 11H97L106 48H14Z',wood)+
      r(12,46,96,7,dark)+foldNotes()+l('M48 49H84',glint,3),
    'Wooden paw':p('M22 42Q4 25 29 19Q37 8 51 16Q70 3 80 17Q109 10 100 45Q98 76 58 75Q22 73 22 42Z',wood)+
      row(4,28,32,21,0,i=>e(0,i%3?0:3,8,11,paper))+e(60,56,21,13,red),
    'Rosin tray':tray(metal)+p('M39 51L43 27L63 13L81 25L84 51L69 58Z','#db8836')+l('M43 27L63 33L78 27M63 33L69 58',glint,3),
    'Feather fan':fan,
    'Coconut halves':two(()=>g('translate(2 0) rotate(12 29 55)',p('M4 35Q2 76 30 75Q55 71 55 35Z',dark)+
      e(29,35,26,11,cream)+e(29,35,20,7,wood)+l('M11 54Q12 72 35 72',wood,3)+r(16,70,22,6,jade))),
    'Practice ball':ball(jade)+l('M76 18Q48 45 46 73',gold,3),
    'Paper reeds':row(6,30,0,12,0,i=>g('rotate('+(-17+i*6)+' 0 71)',l('M0 72V22',jade,3)+r(-3,9+(i%3)*5,7,18,wood,4)+
      p('M0 57Q-15 50-11 32L0 53Z',leaf,1)))+r(28,65,67,7,gold),
    'Misting can':p('M43 34L21 13L15 15L38 61Z',metal)+l('M76 28Q117 20 94 52H83',ink,10)+
      l('M76 28Q117 20 94 52H83',metal,6)+r(34,26,52,47,jade,6)+e(60,27,26,7,metal)+r(53,13,14,12,metal)+
      e(18,12,10,5,metal)+row(3,13,11,5,0,()=>c(0,0,1.5,ink,0))+l('M43 38V64',sky,4),
    'Empty smoker':r(67,28,28,39,wood)+r(68,21,10,53,gold)+r(86,21,10,53,gold)+
      r(24,25,44,50,metal,6)+p('M24 26L13 11H58L68 26Z',sky)+row(5,28,32,0,8,()=>l('M0 0H36',ink,1.6)),
    'Picking basket':basket+p('M49 26Q69 21 89 36L78 59L62 50L49 58Z',paper)+l('M62 38L82 42',plum,5),
    'Bamboo scoop':tilt(-29,p('M9 43Q14 26 28 26H100L107 38Q96 54 85 54H24Q12 55 9 43Z',gold)+
      l('M17 34Q18 49 36 49H99M46 30V49',glint,3)+p('M33 39Q43 23 59 32Q46 44 33 39Z',jade)),
    'Gardening glove':tilt(-14,p('M36 61L17 38Q17 27 28 31L36 41V17Q42 7 48 16V33L49 10Q56 2 62 11V32L65 13Q73 7 77 17V34L81 23Q92 17 92 31L84 57L78 68H40Z',leaf)+
      r(31,57,52,19,jade)+petals(57,66,.8,white)),
    'Bark rubbing':tilt(-9,r(22,12,75,63,paper,2)+n(11,i=>l('M'+(27+6*i)+' 16q7 14 0 25t1 28',i%4?wood:ink,i%3+1))),
    'Tin dibber':tilt(42,r(35,6,51,13,wood,6)+p('M51 19H69L60 83Z',metal)+l('M54 47H66M56 50L43 57',red,4)),
    'Floating basket':g('translate(10 0) scale(.82)',basket)+row(8,35,63,7,0,i=>l('M0 0q-7 7 1 '+(9+i%3*4),ink,1.5)),
    'Sample sieve':disc(metal)+e(60,41,32,14,paper)+n(6,i=>l('M'+(42+7*i)+' 33l-5 16',dark,1.3))+n(4,i=>l('M36 '+(35+i*4)+'h46',dark,1.1)),
    'Ribbon wheel':ring(rose)+p('M57 45Q61 22 84 36Q87 55 107 59L91 61L96 75Q68 67 72 44Z',red)+c(60,45,7,gold),
    'Ink roller':tilt(-14,r(14,14,91,29,ink,8)+r(20,15,8,27,red)+l('M10 27H14M106 27H110M10 27V47H110V27',metal,4)+
      r(54,47,14,31,wood,6)+l('M34 19H96',metal,2)),
    'Glaze tile':p('M23 14H91L101 25V75H31L22 64Z',gold)+r(22,13,70,51,'#449795')+
      e(75,48,11,8,jade)+l('M29 55V19H82M74 47l6-2',sky,3)+l('M92 64l9 11',dark,1.5),
    'Wooden shuttle':tilt(-19,p('M4 44Q44 3 116 44Q51 85 4 44Z',wood)+p('M23 44Q51 23 95 44Q52 64 23 44Z',dark)+
      r(36,36,43,16,gold,4)+r(52,34,9,21,red,2)+l('M57 42Q68 64 92 62',red,3)+l('M26 32Q55 23 89 33',glint,2)),
    'Glass cane':tilt(-29,r(8,35,104,18,blue,9)+l('M12 40H104',sky,4)+row(3,70,45,14,0,()=>stars(0,0,white))),
    'Escapement':p('M18 68V44A42 40 0 1 1 102 44V68Z',sky)+cog(49,43,1.31,gold)+cog(82,39,.7,metal)+
      l('M27 40Q29 18 52 12',white,4)+r(12,68,96,11,wood),
    'Deckle frame':r(15,12,90,61,wood)+r(22,18,76,49,paper)+row(9,29,19,8,0,()=>l('M0 0V47',metal,1))+
      row(6,23,23,0,8,()=>l('M0 0H74',metal,1))+row(6,40,56,6,0,i=>l('M0 0l1 '+(11+i%3*3),white,2)),
    'Curved plane':p('M17 36L51 42Q89 44 104 27L97 58Q46 81 18 59Z',wood)+p('M29 42L26 28L71 13L77 29L59 44Z',gold)+
      l('M28 54Q61 65 95 44',glint,3)+l('M84 30c-11-8 6-15 9-6s-17 8-4 19',paper,2),
    'Tin wheel':ring(metal),
    'Lace pillow':pillow(jade)+row(6,40,27,8,0,()=>c(0,0,1.6,dark,0))+petals(55,45,1.1,cream),
    'Sample cube':p('M27 19L64 8L95 24V64L58 78L27 62Z','#a5a39a')+p('M27 19L58 36L95 24L64 8Z','#dedaca')+
      l('M58 36V78',ink)+n(22,i=>c(33+i*19%56,38+i*13%24,i%2+1,metal,0)),
    'Service bell':bell+p('M22 43Q57 57 97 43L96 50Q60 65 24 50Z',paper),
    'Porcelain pitcher':pitcher+petals(56,39,.71,navy),
    'Proofing basket':basket+e(60,35,45,11,wood)+n(4,i=>e(60,35,39-9*i,9-i*2,paper,1)),
    'Checked cloth':cloth(red),
    'Bonbon mould':tilt(-5,r(12,16,96,56,metal,7)+row(4,26,0,22,0,i=>row(2,0,30,0,26,j=>
      c(0,0,9,dark,1)+l('M-5 4Q0-7 5 4',i===3&&!j?gold:wood,2)))),
    'Milk jug':g('translate(9 10) scale(.87)',pitcher)+row(4,36,28,11,0,()=>stars(0,0,blue)),
    'Wooden paddle':tilt(-37,p('M14 29H48Q58 29 61 37H102Q113 44 102 52H61Q54 61 49 61H14Z',gold)+
      row(4,18,33,9,0,()=>l('M0 0L14 23M10 0L0 23',wood,1.4))+c(100,44,3,wood)),
    'Ceramic crock':jar(leaf)+cap(60,21,'#96b673')+l('M38 44H80',cream,2),
    'Sugar shaker':r(35,25,50,52,sky,9)+p('M38 42L50 37L82 45V70H38Z',white,0)+row(4,41,39,12,0,()=>l('M0 0v32',blue,1.3))+
      r(33,13,54,18,metal,6)+e(60,14,25,7,paper)+row(6,44,13,6,0,()=>c(0,0,1.6,dark,0))+p('M67 17l3-3 3 3-3 3Z',wood,1),
    'Book cradle':p('M7 40L59 66L111 40V78H7Z',wood)+p('M11 29L60 55L103 29L114 44L60 69L8 44Z',plum)+
      l('M15 40L60 60L104 39',glint,1.5),
    'Flat pebble':p('M12 58C7 38 39 14 75 21S131 59 80 69Q24 82 12 58Z',metal)+
      l('M40 24L46 36L61 46L62 59L73 70M46 36L57 30',cream,3)+l('M25 45L31 39',sky,4),
    'Lens cloth':cloth('#b38658')+e(59,38,24,16,'#d5b880',1.7)+l('M39 36Q46 21 66 24',glint,1),
    'Colour swatch':n(5,i=>g('rotate('+(i*17-63)+' 69 70)',r(59,8,28,67,paper,4)+r(61,11,24,36,[jade,red,rose,blue,gold][i],2,0)))+
      c(69,69,5,metal)+l('M65 42L71 18M72 41L78 18',glint,1.4),
    'Turntable mat':disc('#394348')+e(60,43,37,17,ink,1)+e(60,43,28,13,navy,1)+e(60,43,17,8,gold,1)+e(60,43,3,2,ink),
    'Brass divider':two(()=>p('M60 11L66 24L28 78L48 31Z',gold)+l('M37 64L28 78',metal,3))+
      l('M28 44H92M74 40V48',wood,4)+c(60,17,8,gold)+c(60,17,3,dark),
    'Embroidery hoop':c(60,46,33,gold)+c(60,46,29,paper)+r(51,7,18,9,wood)+l('M40 11H80',gold,3)+
      l('M46 68Q63 60 58 35M58 58L71 46',jade,3)+petals(58,30,.65,red)+petals(74,44,.65,rose),
    'Plaster leaf':p('M17 66Q42 59 42 33Q55 10 102 13Q86 76 17 66Z',white)+
      l('M14 72L88 22M64 39L69 22M65 38L87 36M45 52L66 53M46 51L51 33',metal,2),
    'Stamp tongs':tilt(-24,two(()=>p('M54 11L60 13L49 62L48 76H37L40 61Z',metal))+l('M53 12H67',glint,5)),
    'Star wheel':c(60,44,37,gold)+c(60,44,32,navy)+e(60,44,24,21,navy,1)+c(60,44,4,gold)+
      n(10,i=>stars(60+(i%3===0?11:23)*Math.cos(i*.63),44+(i%3===2?11:24)*Math.sin(i*.63),cream)),
    'Rain gauge':p('M44 24H76V77H44Z',sky)+p('M18 10H102L67 32H53Z',metal)+e(60,10,42,7,glint)+
      r(47,59,26,14,blue,0,0)+row(5,47,37,0,6,i=>l('M0 0h'+(i%2?8:13),dark,1.5))+p('M61 40Q53 51 62 52Q69 50 61 40Z',blue),
    'Reed mat':tilt(8,r(14,16,92,55,glint)+row(15,18,16,6,0,i=>l('M0 0V54',i%3?leaf:gold,4))+
      row(4,15,22,0,13,()=>l('M0 0H92',wood,2))),
    'Snow crystal':n(6,i=>g('rotate('+(60*i)+' 60 44)',line('M60 44V8M51 13L60 22L69 13M47 21L60 33L73 21',sky,3)))+c(60,44,7,white),
    'Survey chain':tilt(-18,row(6,16,43,17,0,i=>e(0,0,13,i%2?4:10,'none',5)+e(0,0,13,i%2?4:10,'none',2.5).replace(ink,metal))+
      p('M78 50Q102 48 98 66Q81 70 78 50Z',gold)),
    'Polarising disc':line('M67 50L96 74',wood,9)+c(53,37,30,metal)+c(53,37,25,navy)+p('M31 46Q30 18 58 14Z',blue,0)+l('M37 52L67 22',sky,2),
    'Rubber earpiece':line('M10 66Q27 29 51 53Q75 67 81 56',navy,4)+tilt(20,r(63,19,28,45,navy,8)+
      e(77,27,25,22,ink)+e(77,27,16,14,metal)+e(77,27,10,8,dark)),
    'Copper coil':tilt(-26,r(13,26,94,35,blue,7)+e(16,43,9,17,sky)+e(16,43,4,8,navy)+
      row(9,29,22,8,0,()=>line('M0 0q-4 17 4 42','#bf6834',5))+l('M93 65Q105 73 106 56',wood,4)),
    'Nectar dish':disc(blue)+e(60,43,41,18,sky)+e(60,43,24,12,gold)+row(5,46,40,7,0,i=>c(0,i%2?5:-1,2,wood,0)),
    'Pendulum bob':tilt(22,r(57,5,6,56,wood)+c(60,53,23,gold)+c(60,53,18,gold,1)+l('M49 49Q52 41 62 41',glint,4)),
    'Wooden gavel':e(60,72,42,10,dark)+e(60,69,42,8,wood)+g('translate(6 -4) scale(.89)',mallet),
    'Weighing pan':two(()=>l('M60 9L13 46M60 9V55',metal,3))+p('M13 46H107Q98 75 60 75Q21 75 13 46Z',metal)+
      e(60,46,47,10,sky)+row(9,23,46,9,0,i=>c(0,i%3,1.7,dark,0)),
    'Book weight':foldNotes(8,18,1.73)+line('M18 52Q29 39 59 51T103 44',rose,8)+l('M34 44l44 9',glint,1.4),
    'Nutmeg rasp':tilt(-24,r(10,30,69,26,metal,8)+r(75,35,35,17,wood,7)+row(10,17,34,6,0,i=>
      row(3,0,i%2?4:1,0,6,()=>l('M0 0l3-2',ink,1.6)))+l('M18 31H67',glint,2)),
    'Felt cone':e(60,59,55,14,plum)+p('M23 59L51 15Q62 3 74 17L97 59Q60 73 23 59Z',rose)+l('M29 51Q60 65 92 51',gold,6),
    'Cane handle':tilt(-33,line('M11 47H83Q106 47 106 30C106 10 79 11 77 25',wood,13)+
      l('M14 44H83Q103 43 102 29Q100 14 86 18',gold,2.5)+r(17,39,8,16,gold)),
    'Reed plate':tilt(-8,r(11,17,98,54,gold)+r(16,25,88,36,dark)+row(8,20,26,10,0,i=>
      r(0,0,7,34-i*3,glint,1,1)+c(4,4,1.5,wood,0))),
    'Lidded cup':cup('#cdd5b6')+tilt(-6,cap(54,22,cream)),
    'Printing block':slab.replace(metal,wood)+row(3,39,30,18,-4,()=>p('M0 0q-6-9 7-10Q12-4 0 0Z',navy,1)),
    'Blotting pad':deskPad+e(56,47,10,5,navy,0)+c(43,51,3,navy,0),
    'Green ribbon':p('M35 74L56 20L73 25L57 78L49 63Z',jade)+p('M85 74L56 20L48 30L67 78L73 63Z',leaf)+
      two(()=>p('M58 22Q23 2 22 16V45Q47 43 58 31Z',jade))+r(51,18,18,21,leaf),
    'Chess clock':r(9,22,102,53,wood,5)+r(12,68,96,8,dark)+row(2,37,45,46,0,i=>
      c(0,0,20,gold)+c(0,0,17,cream)+l(i?'M0 0V-12M0 0l-8 6':'M0 0V-12M0 0l9 5',ink,2.5)+c(0,0,2,ink,0))+
      r(53,10,14,11,gold)+tilt(-4,r(21,10,77,6,metal)),
    'Lace hook':tilt(-35,line('M17 45H82C111 45 111 23 93 26Q84 27 85 40',metal,4)+r(13,35,44,19,wood,9)+r(51,36,8,17,gold)),
    'Cricket ball':ball(),
    'String ball':c(60,43,33,paper)+n(10,i=>g('rotate('+(18*i)+' 60 43)',e(60,43,32,14,'none',1.2)))+
      line('M79 68Q89 80 107 59',gold,3)+r(76,61,22,10,cream),
    'Leather rein':strap+l('M18 30Q60 7 102 30',paper,1.8),
    'Cork float':float.replace(red,wood)+r(39,29,42,11,blue),
    'Bamboo rib':tilt(-15,line('M11 58Q44 13 110 48',gold,6)+l('M36 25l6 13m-2-15 7 13M82 31v12',red,3)),
    'Grooming brush':tilt(14,row(21,21,39,4,0,i=>l('M0 0v'+(21+i%3),i%2?dark:gold,4))+
      p('M33 31Q35 3 86 13L95 31H83L75 23Q47 17 44 34Z',red)+r(13,29,94,17,wood,8)+l('M24 34H88',gold,2)),
    'Measuring ribbon':e(50,51,36,20,wood)+e(50,42,36,20,paper)+n(4,i=>e(50,42,30-i*6,15-i*3,paper,1.4))+
      p('M49 61Q90 58 108 34L109 48Q92 75 49 75Z',glint)+row(9,57,0,6,0,i=>l('M0 '+(62-i*i*.34)+'v'+(i%2?4:7),dark,1.5))
  };
  // Tilted implements need extra clearance for the ends of their handles.
  for(const [name,scale,x,y] of [
    ['Wooden mallet',.84,12,6],['Wooden gavel',.92,5,10],
    ['Tin dibber',.92,5,4],['Cane handle',.91,9,9],
    ['Feather fan',.84,10,5],['Ink roller',.94,3,1]
  ])catalog[name]=g('translate('+x+' '+y+') scale('+scale+')',catalog[name]);
  return catalog;
  function foldNotes(x=32,y=14,z=1){
    return g('translate('+x+' '+y+') scale('+z+')',p('M0 0Q15-4 28 1Q42-5 57 0V30Q38 26 28 33Q15 26 0 30Z',cream)+
      l('M28 1V32M5 7H23M5 12H23M5 17H20M34 6H51M34 11H51M34 16H47',navy,1.3));
  }
}
