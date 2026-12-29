// The last gesture can expose a picture of the very exhibit in the
// invitation. The same three engraved layers go into the local newspaper.
// Old parcels retain their original plate. No additional client fields.
import {p,line,hatch,shine,rect,dot,hole,pin} from '../fiction/burin.js';
import {engraving} from './woodcuts.js';

// The press uses absolute coordinates, apart from the arcs in a roundel.
// Move that 64 by 56 drawing to the centre of the 100-unit medallion.
// Keep arc radii and flags intact, including the relative return stroke.
function position(path){
  const lengths={M:2,H:1,V:1,L:2,Q:4,T:2,C:6,S:4,A:7,a:7,Z:0};
  return path.replace(/([a-z])([^a-z]*)/gi,(d,key,args)=>{
    const raw=args.trim()?args.trim().split(' ').map(Number):[];
    if(raw.length!==lengths[key]||!raw.every(Number.isFinite))throw Error('Unregistered stroke');
    if(key==='a'||key==='Z')return d;
    return key+raw.map((v,i)=>{
      if(key==='A'&&i<5)return v;
      const y=key==='V'||(key==='A'?i===6:i%2);
      return Math.round((v+(y?14:18))*1000)/1000;
    }).join(' ');
  });
}
const paint=(plate,color,shadow,stroke='ink')=>[
  p(color,plate[0]),p(stroke,plate[1]),p(shadow,plate[2])
];
// Monochrome cards stay in ink. For a coloured object, use the material
// or colour given on its public label, across all of its appearances.
function finish(piece){
  for(const [test,colour] of finishes)if(test.test(piece))return colour;
}
const finishes=[
  [/\bred\b/,'red'],[/\b(?:blue|indigo)\b/,'blue'],[/\bgreen\b/,'leaf'],
  [/\b(?:silver|steel|galvanised)\b/,'steel'],[/\bblack\b/,'grey'],[/\bwhite\b/,'ivory'],
  [/\b(?:cream|ivory)\b/,'cream'],[/\b(?:purple|violet|pink)\b/,'lilac'],
  [/\b(?:gold|gilt|brass|amber|yellow)\b/,'gold'],[/\b(?:copper|bronze)\b/,'clay'],
  [/\b(?:wooden|oak|timber|walnut|willow|wicker|cedar|bamboo|pine|leather)\b/,'dust']
];
const frames={
  miniature:(art,colour)=>[
    // A model under a bell jar on a labelled wooden plinth.
    dot('ochre',50,79,39,9),rect('wood',11,72,78,9,3),
    p('glass','M15 69V43Q15 9 50 9Q85 9 85 43V69Q50 82 15 69Z'),
    p('cream','M17 65Q50 58 83 65V70Q50 78 17 70Z'),
    rect('foil',47,48,6,19,1),dot('ochre',50,66,13,2),
    ...paint(art,colour||'gold','green'),
    shine('M19 44Q19 23 38 17M75 24Q80 31 81 40M19 48V55'),
    rect('foil',35,75,30,8,2),hole(39,79,1),hole(61,79,1),hatch('M44 79H56')],
  pressing:art=>[
    // A still-wet card and the handle of the block, put down on its side.
    line('M5 26Q46 15 95 23'),
    p('wood','M20 15L86 21 80 82 14 77Z'),rect('ivory',15,15,70,57,1),
    p('thin','M19 19H27M73 19H81M19 68H27M73 68H81'),
    ...paint(art,'cream','black'),
    rect('gold',29,8,6,15,1),rect('gold',65,8,6,15,1),
    hatch('M29 15H35M65 15H71'),pin(32,15),pin(68,15),
    p('dark','M20 74L39 78 37 88 18 84Z'),p('clay','M21 70L40 74 39 79 20 75Z'),
    p('wood','M24 71L26 65 38 68 36 73Z'),shine('M27 68L34 70')],
  lantern:(art,colour)=>[
    // A mounted glass slide viewed against the lamp.
    rect('dark',8,17,84,62,5),rect('wood',7,13,86,61,5),
    rect('gold',11,16,78,54,4),rect('glass',16,17,68,52,2),
    dot('foil',50,43,25),...paint(art,colour||'coral','teal'),
    pin(12,19),pin(88,19),pin(12,68),pin(88,68),
    shine('M18 32L30 20M21 35L26 30M68 66L81 53M76 64L81 59'),
    p('ochre','M37 74H63V81Q50 88 37 81Z'),hatch('M43 79H57')],
  capsule:(art,colour)=>[
    // A new postcard propped inside the open lid.
    rect('wood',13,12,74,60,5),rect('green',17,16,66,52,3),
    p('dust','M17 62L29 13 88 29 75 78Z'),
    rect('ivory',17,17,66,51,1),...paint(art,colour||'mint','navy'),
    p('wood','M13 65H87L91 73 85 85H15L9 73Z'),
    p('green','M16 65H84L88 72H12Z'),
    p('cream','M30 71L44 62 70 66 67 71Z'),hatch('M40 69L45 66 56 68'),
    line('M10 73H90'),rect('gold',43,72,14,12,2),hole(50,77,2),
    hatch('M50 78V81'),shine('M18 77H28M65 77H81')],
  curtain:(art,colour)=>[
    // The rails have parted. The exhibit can finally be seen.
    rect('wood',12,15,76,65,3),rect('cream',15,18,70,57,2),
    ...paint(art,colour||'gold','navy'),
    ...[false,true].flatMap(right=>{
      const draw=d=>right?d.replace(/([MLQ])([0-9 ]+)/g,(_,key,pts)=>
        key+pts.split(' ').map((n,i)=>i%2?n:100-Number(n)).join(' ')):d;
      return [
        p('plum',draw('M13 19L31 19Q28 39 18 53Q23 62 24 80Q15 84 10 76L13 52Z')),
        p('engrave',draw('M24 20Q23 36 15 50M15 55L18 76')),
        rect('gold',right?80:10,51,10,5,2)];
    }),
    rect('gold',11,15,78,5,2),dot('ochre',9,17,4),dot('ochre',91,17,4),
    rect('ochre',25,74,50,8,2),shine('M29 77H65M69 77H72')]
};

export function souvenir(setting,fallback){
  if(!setting.show||!Object.hasOwn(frames,setting.story))return fallback;
  return frames[setting.story](engraving(setting.show.piece).map(position),finish(setting.show.piece));
}
