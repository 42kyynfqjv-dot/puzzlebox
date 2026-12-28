import {craft,labels,cards,rows} from './craft.js';
import {range} from '../random.js';

const stock='CANDLE MARKET BADGER KETTLE BRIDGE ANCHOR BUTTON ORCHID GARDEN WINDOW BASKET PENCIL BRANCH TICKET RIBBON PILLOW NEEDLE PEPPER BUCKET POTATO COPPER PEBBLE CORNER WOODEN KITTEN PUFFIN SAILOR RABBIT CHERRY FLOWER POCKET CAMERA MARBLE CARPET CIRCLE SQUARE SILVER VIOLET BOTTLE STREAM ROCKET PLANET SUMMER WINTER AUTUMN SPRING PARCEL MUSEUM COTTON'.split(' ');
const short='LOOM REED CASE LAMP HOOK BELL ROSE STAG DEER PLUM LEAF SEED LACE COAT RAIN BOOK DIAL TIME DESK POOL WAVE BARN BIRD SWAN WOOL PEAR TILE DOVE PINE MINT MILL TIDE RAIL PIER BOAT SAIL BOLT KITE BLUE SILK GATE WOOD LION LAMB MOON STAR'.split(' ');
function bank(r,list,d){
  // An initial (or final) alone must not give away the word on the two harder settings.
  const words=d?list.filter(w=>[0,w.length-1].every(i=>list.some(x=>x!==w&&x[i]===w[i]))):list;
  const word=r.pick(words),rest=list.filter(x=>x!==word);
  const score=s=>[...s].reduce((n,v,i)=>n+Number(v===word[i])*(i===0?3:2)+Number(word.includes(v)),0);
  const fits=r.shuffle(rest).sort((a,b)=>score(b)-score(a));
  const ends=d?[0,word.length-1].map(i=>fits.find(x=>x[i]===word[i])):[];
  const close=[...new Set([...ends,...fits])].slice(0,2+d);
  return cards([word,...close,r.pick(rest.filter(x=>!close.includes(x)))]);
}

function proof(c){
  const {r,d}=c,items=bank(r,short,d),word=items[0].label;
  const originals=[],drafts=[];
  for(const letter of word){
    const text=r.pick(stock.filter(x=>x.includes(letter)));
    if(!text)return;
    const pos=text.indexOf(letter),mark=d===0?'·':r.pick(['∗','◆','■']);
    originals.push(text);drafts.push(text.slice(0,pos)+mark+text.slice(pos+1));
  }
  if(new Set(originals).size<4||drafts.some(line=>originals.filter(text=>[...text].filter((letter,i)=>letter!==line[i]).length===1).length!==1))return;
  return craft(c,items,[items[0]],[{originals:d===2?r.shuffle(originals):originals},{drafts}],
    'Correct the proof',['Small blemishes have changed one character in every line.',
    'Match each line with its clean copy. In proof order, read the original letters that went missing.']);
}

function cancellation(c){
  const {r,d}=c,n=3+d,words=r.sample(short.filter(x=>new Set(x).size===4),n);
  const items=bank(r,short,d),word=items[0].label;
  const bag=r.shuffle(words.join('')+word);
  if(items.slice(1).some(x=>[...x.label].sort().join()===[...word].sort().join()))return;
  return craft(c,items,[items[0]],[{bag},{orders:r.shuffle(words)}],'Sort loose type',[
    'Every letter in the tray is a separate piece of type.',
    'Set aside exactly the letters used by each completed label. The remaining letters can be set in any order.'
  ]);
}

// Signals belong only to this clubhouse. Every pose has its own sample.
function flags(c){
  const {r,d}=c,items=bank(r,short,d),message=items[0].label;
  const letters=[...new Set(items.map(x=>x.label).join(''))];
  const positions=range(8).flatMap(x=>range(7-x).map(i=>[x,x+1+i]));
  const poses=r.sample(positions,letters.length);
  const chart=r.shuffle(letters.map((letter,i)=>({letter,arms:poses[i]})));
  const rear=d===2;
  const signals=[...message].map(x=>r.shuffle(poses[letters.indexOf(x)].map(i=>rear?(8-i)%8:i)));
  // Every printed candidate must be possible using the chart, otherwise
  // a reader could solve it by reading the alphabet alone.
  const options=items;
  return craft(c,options,[options[0]],[{chart:r.shuffle(chart)},{signals,rear}],'Log signal',[
    'Both arms belong to the same sign.',
    'Compare each pair with the clubhouse chart. A back view swaps left with right, keeping up and down in place.'
  ]);
}

function weave(c){
  const {r,d}=c,items=bank(r,stock,d);
  const names=labels(r,3),picks=r.shuffle([...names,...names]);
  const rolls=names.map(mark=>({mark,letters:[...items[0].label].filter((_,i)=>picks[i]===mark)}));
  if(d)for(const q of rolls){q.backwards=r.chance(.55);if(q.backwards)q.letters.reverse();}
  if(d===2)picks.reverse();
  return craft(c,items,[items[0]],[{rolls},{picks,back:d===2}],'Weave label',[
    'Each little roll feeds two letters.',
    'Follow the emblems along the band. Each takes the next unused letter from its matching roll. Read the arrows on both the rolls and the band.'
  ]);
}

// A shifted line of keys leaves a consistent one-space impression.
function carriage(c){
  const {r,d}=c,items=bank(r,stock,d),word=items[0].label;
  const keys=['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'];
  const steps=keys.map(()=>d?r.pick([-1,1]):1);
  function slip(letter){
    const i=keys.findIndex(x=>x.includes(letter)),line=keys[i];
    return line[(line.length+steps[i]+line.indexOf(letter))%line.length];
  }
  const samples=keys.map(row=>{const key=r.pick(row);return {key,print:slip(key)};});
  const impressions=[...word].map(slip);
  if(d===2)impressions.reverse();
  return craft(c,items,[items[0]],[{keys,samples},{impressions,back:d===2}],'Set carriage',[
    'A single key can print its neighbour.',
    'An example survives for each row. Reverse that row’s slip on each impression. The two ends of a row join.'
  ]);
}

// Label pairs from a glued concertina. Both ends of each join display
// a fragment of the same everyday compound word.
const joins=['RAIN BOW','SNOW FLAKE','MOON LIGHT','BLUE BIRD','STAR FISH','SUN FLOWER','TEA POT','SEA SHELL','BOOK MARK','CUP BOARD','FOOT PRINT','FIRE FLY','DOOR BELL','KEY HOLE','HONEY COMB','TOOTH BRUSH','BUTTER FLY','ROSE WOOD','LIGHT HOUSE','CLOCK WORK','POST CARD','SAND CASTLE'].map(s=>s.split(' '));
function compounds(c){
  const {r,d}=c,n=4+d,items=cards(labels(r,n)),parts=r.sample(joins,n-1);
  if(new Set(parts.map(x=>x[1])).size!==parts.length)return;
  const slips=items.map((x,i)=>({mark:x.label,left:parts[i-1]?.[1]||null,right:parts[i]?.[0]||null}));
  const index=r.shuffle([...parts,...r.sample(joins.filter(t=>!parts.includes(t)),d*2)].map(x=>x.join('')));
  return craft(c,items,items,[{slips:r.shuffle(slips)},{index}],'Glue strip',[
    'The folds cut familiar words in two.',
    'A right-hand half-word joins the left edge of another scrap. Every complete word appears on the list. Keep the two blank edges outside.'
  ],'series');
}

function punchcard(c){
  const {r,d}=c,items=bank(r,short,d),word=items[0].label;
  const letters=[...new Set(items.map(x=>x.label).join(''))];
  const n=d===2?6:5;
  const patterns=r.sample(range(2**n-1).map(j=>rows(n,k=>(j+1)>>k&1)),letters.length);
  const chart=r.shuffle(letters.map((letter,i)=>({letter,dots:patterns[i]})));
  const rolls=[...word].map(x=>patterns[letters.indexOf(x)]);
  const flip=d>0,across=d===2?rolls.slice().reverse():rolls;
  const strips=rows(n,i=>across.map(q=>q[i]));
  return craft(c,items,[items[0]],[{chart},{strips:flip?strips.reverse():strips,flip,back:d===2}],'Read punch roll',[
    'The teeth of the reader sit across the narrow side of the strip.',
    'One upright column is one letter. Begin from the marked end and read each column from the notched edge inwards.'
  ]);
}
export const words={proof,cancellation,flags,weave,carriage,compounds,punchcard};
