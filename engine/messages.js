import {range} from './random.js';
import {createPuzzle,emblems} from './props.js';

const files=['LARK','LAMP','LOFT','LACE','LEAF','LOCK','LION','ROSE','RAIL','REED','RING','RAIN','ROAD','MINT','MAST','MOON','MILL','MOSS','GULL','GATE','GOLD','WREN','WAVE','WELL','WIND','BELL','BIRD','BOAT','BOOK','BARN','FISH','FERN','FOAM','FLAG','STAR','SAIL','SONG','SEAL','SAND','SWAN','PORT','PINE','PEAR','POST','DOVE','DESK','DOCK'];
const words={
  A:'Anchor Artist Almanac',B:'Brass Button Brush',C:'Case Comb Candle',D:'Docket Desk Diary',
  E:'Envelope Easel Emery',F:'Fob Felt Frame',G:'Guide Glass Gloves',H:'Hat Hinge Handle',
  I:'Iron Ink Index',J:'Jacket Journal Jar',K:'Key Knife Knob',L:'Lantern Label Linen',
  M:'Map Mask Mirror',N:'Napkin Needle Note',O:'Oil Opal Ornament',P:'Paper Pin Pencil',
  Q:'Quill Quilt Quartz',R:'Ribbon Receipt Reel',S:'String Stamp Seal',T:'Tray Tin Ticket',
  U:'Umbrella Uniform Urn',V:'Vase Velvet Vial',W:'Wallet Watch Wax',X:'Xylophone',Y:'Yarn',Z:'Zinc'
};
function acrostic(c) {
  const {r,d}=c,n=4+d, labels=r.sample(files,n);
  const items=labels.map(label=>({label})), goal=r.pick(items);
  const skip=d>0, reverse=d>1 && r.chance(.5);
  const letters=[...goal.label]; if(reverse) letters.reverse();
  const entries=letters.map(l=>r.pick(words[l].split(' ')));
  const index=skip?r.int(0,1):0;
  const rows=entries.map(x=>{
    const pair=[x]; if(skip) pair.splice(1-index,0,r.pick(r.pick(Object.values(words)).split(' ')));
    return pair;
  });
  return createPuzzle(c,{
    title:'The private index',prompt:'The staff kept names off the public filing slips. Use the clerk’s reading rule to find the right folder.',
    items,correct:[goal],action:'Pull folder',
    facts:[{t:'index',rows},{t:'reading',index,reverse}],
    hints:['Read the clerk’s rule before the index. The entries are ordinary supplies.','Take a single initial from each row and keep the reading direction fixed.',
      'The folder begins with '+goal.label[0]+'.']
  });
}
function telegram(c) {
  const {r,d}=c,n=3+d;
  const labels=r.sample(emblems,n+2);
  const phrases=r.sample(['Fine weather','Heavy cloud','Sunday mail','Spring tides','Late train','Red sky','High water','Fair wind','Clear night','Cold snap','Sea mist','Early frost','Light rain'],n+2);
  const items=labels.map(label=>({label}));
  const correct=r.sample(items,n);
  const codebook=r.shuffle(labels.map((label,i)=>({label,phrase:phrases[i]})));
  const message=correct.map(x=>phrases[labels.indexOf(x.label)]);
  const reverse=d>0&&r.chance(.6);
  if(reverse) message.reverse();
  return createPuzzle(c,{
    title:'Dispatch telegram',prompt:'This office uses a phrase book to save on telegraph charges. Lay out the stamped packets in the requested order. Two packets stay behind.',
    items,selection:'series',correct,action:'Sort packets',
    facts:[{t:'codebook',rows:codebook},{t:'wire',message,reverse}],
    hints:['Each phrase stands for one stamp.','If the legend says “last sent first”, begin at the end of the telegram.',
      'Place the '+correct[0].label+' packet first.']
  });
}
function stencil(c) {
  const {r,d}=c,n=4+d;
  const items=r.sample(files,n).map(label=>({label})),goal=r.pick(items);
  const h=4,w=4+d;
  const holes=range(h).map(()=>r.int(0,w-1));
  const flip=d>0&&r.chance(.5);
  const cells=holes.map((j,i)=>range(w).map(k=>k===j?goal.label[i]:r.pick('ACDEFGHIKLMNOPRSTUVW')));
  const cut=flip?holes.map(j=>w-1-j):holes;
  return createPuzzle(c,{
    title:'Window card',prompt:'A filing label is hidden among the type samples. Place the stencil over the type sheet with the corner marks together. Read the windows from top to bottom.',
    action:'Find packet',items,correct:[goal],
    facts:[{t:'stencil',holes:cut,w,flip},{t:'type',cells}],
    hints:['There is one window on each line. Each shows one letter.','The marked corners must touch. If the stencil is marked on the right, turn it over like a book.',
      'The first exposed letter is '+goal.label[0]+'.']
  });
}
export const messages={acrostic,telegram,stencil,wheel};

function wheel(c) {
  const {r,d}=c,n=4+d;
  const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const items=r.sample(files,n).map(label=>({label})), goal=r.pick(items);
  const alignment=r.int(1,25);
  const anchor=d?r.int(0,25):0;
  const encoded=[...goal.label].map(l=>alphabet[(alphabet.indexOf(l)-alignment+26)%26]);
  if(d===2) encoded.reverse();
  return createPuzzle(c,{
    title:'The clerk’s letter wheel',
    prompt:'Staff used a rotating alphabet for private file names. Turn the inner ring to the match on the brass tab. Read each outside letter on the inner ring to find the right file.',
    action:'Open file',items,correct:[goal],
    facts:[{t:'alignment',outside:alphabet[anchor],inside:alphabet[(anchor+alignment)%26]},
      {t:'codedLabel',text:encoded.join(''),reverse:d===2}],
    hints:['The alphabet on the outside never moves. Turn the inner one with the arrow buttons.',
      'Line up the two letters on the tab. The window shows the inner letters corresponding to the message.',
      'You want a file beginning with '+goal.label[0]+'. Check the arrow beside the coded label for reading direction.']
  });
}
