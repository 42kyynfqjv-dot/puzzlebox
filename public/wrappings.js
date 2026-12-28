// Five different housings for flat, fragile and bulky recoveries.
// The view from the outside gives nothing away about the contents.
export function wrappings({box,dot,stroke,fill,repeat,tag,dark,ivory,shine,brass}){
  const metal='#86a4a6',iron='#30494c',cedar='#b87537',light='#e8b876',wine='#913829';
  const lined=box(22,37,167,90,iron,dark,17)+box(21,24,168,88,metal,dark,17)+
    box(28,33,154,70,'#9cbeb9',iron,11)+stroke('M39 41H162',ivory)+stroke('M25 104Q32 117 59 115H164',shine,2)+
    [45,139].map(x=>box(x,91,23,30,'#b76540',dark,4)+box(x+3,92,17,10,light,dark,4)+dot(x+11,113,3,dark)).join('')+
    tag(81,52,false);
  const basket=stroke('M56 53Q56 7 105 11Q154 13 154 52',dark,12)+stroke('M56 53Q56 7 105 11Q154 13 154 52',brass,7)+
    fill('M19 48H191L170 129H40Z','#d2964a')+
    repeat(8,i=>stroke(`M${27+22*i} 56L${45+17*i} 125`,'#804722',5))+
    repeat(6,i=>stroke(`M${24+3*i} ${61+11*i}H${186-3*i}`,shine,2.8))+
    box(16,38,178,34,'#eabd6d',dark,12)+repeat(12,i=>stroke(`M${25+i*14} 47l10 15`,cedar,4))+
    stroke('M103 55V92','#784127',12)+box(86,72,37,11,dark,dark,6)+stroke('M90 75h27',light,2);
  const crate=fill('M22 36L46 18H168L189 36Z',light)+box(22,35,167,92,cedar,dark,2)+
    repeat(4,i=>box(25,37+i*22,162,20,i%2?'#be7d48':'#cd9152',dark,1))+
    fill('M48 114L150 36H166L56 125H48Z',light)+
    [30,163].map(x=>box(x,35,17,93,light,dark,0)+dot(x+8,43,2,dark)+dot(x+8,117,2,dark)).join('')+
    [77,130].map(x=>dot(x,51,8,dark)).join('')+stroke('M77 51Q103 90 130 51',dark,10)+
    stroke('M77 51Q103 90 130 51','#ead7a2',6)+tag(86,89,false);
  const folio=fill('M18 40L159 18L192 102L46 127Z','#ab7843')+fill('M21 36L161 17L191 96L47 120Z',ivory)+
    fill('M18 34L161 13L189 91L44 115Z','#447a68')+stroke('M26 33L54 113',brass,8)+
    stroke('M87 25L115 104 M33 75L176 51',wine,13)+stroke('M84 26L112 103 M34 72L173 48',light,1.4)+
    fill('M102 62Q64 27 66 55Q64 79 102 62Q131 34 141 55Q145 75 102 62L113 95L102 87L83 100Z',wine)+dot(102,62,7,brass);
  const tube=fill('M19 73L165 23L187 76L41 128Z','#dca45f')+
    stroke('M26 85L169 37',shine,6)+stroke('M35 116L180 64','#995632',6)+
    fill('M140 31L167 22L188 76L160 86Z','#3b7761')+stroke('M145 35l16 44',shine)+
    fill('M163 24Q187 14 193 50Q198 74 184 77Q158 69 163 24Z','#285249')+
    fill('M20 72Q40 69 50 104Q56 120 41 128Q16 130 12 98Q10 79 20 72Z','#bb7c4b')+
    stroke('M34 78Q47 87 46 106',light,2)+tag(77,63,true);
  return {'cork-lined tin':lined,'wicker carrier':basket,'timber crate':crate,'rigid folio':folio,'drawing tube':tube};
}
