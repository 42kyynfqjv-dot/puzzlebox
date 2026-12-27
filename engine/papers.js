import {range} from './random.js';
import {createPuzzle,gridProduct} from './props.js';

function scraps(c,overlap) {
  const {r,d,event,setting}=c, n=(overlap?3:4)+d;
  // The words come from the simulated record. Reassembling the scraps
  // recovers the same quotation that will be filed in the case journal.
  const headings=[
    'Entry for the '+event.record+' at '+event.at+'.',
    'Copied for the office at '+event.at+' by '+event.actor+'.',
    'For the attention of the next shift at '+event.at+'.',
    'A message about the '+setting.object+' from '+event.at+'.'
  ];
  const words=(headings[c.variant%headings.length]+' '+event.summary.quote).split(' ');
  const bands=r.sample('ACEFGHJKMNPQRUVWXYZ',n);
  const profiles=r.sample(gridProduct(...range(5+d).map(()=>[-1,0,1])).filter(x=>x.some(v=>v!==0)),n-1);
  let slices;
  for(let round=0;round<16;round++) {
    const indices=r.sample(range(words.length-3).map(i=>i+2),n-1).sort((a,b)=>a-b);
    if (!overlap || (new Set(indices.map(i=>words[i])).size===indices.length && indices.every(i=>words[i]!==words[0]&&words[i]!==words.at(-1)))) {
      slices=[0,...indices,words.length]; break;
    }
  }
  if (!slices) slices=[0,...range(n-1).map(i=>2*(i+1)),words.length];
  const items=range(n).map(i=>{
    const stop=slices[i+1]+(overlap?1:0);
    const text=words.slice(slices[i],stop).join(' ');
    return {label:bands[i],text, ...(overlap?{}:{top:profiles[i-1]??null,bottom:profiles[i]??null})};
  });
  const shuffled=r.shuffle(items);
  return createPuzzle(c,{
    title:overlap?'Carbon copies':r.pick(['Torn staff letter','Shredded note','Letter from the bin','Ragged dispatch']),
    prompt:overlap?'A clerk copied the message in snatches. Neighbouring scraps share exactly one word. Rebuild the message from beginning to end.':
      'Piece the note together from top to bottom. Look for matching tears and two straight outside edges.',
    action:overlap?'Read message':'Mend note',selection:'series',
    ...paperLabels(items),
    facts:[{t:'scraps',slips:shuffled.slice(0,n>>1)},{t:'scraps',slips:shuffled.slice(n>>1)}],
    hints:overlap?['Look for a first word that never appears at the end of a scrap.','The last word of each scrap should be the first word of the next, including punctuation.',
        'Begin with “'+items[0].text+'”.']:['Only one scrap has a clean top edge.','The bumps in a lower edge must repeat in the upper edge of the next piece.',
        'Start with “'+items[0].text+'”, then “'+items[1].text+'”.']
  });
}
function paperLabels(rows) {
  const items=rows.map(s=>({label:s.label}));
  return {items,correct:items};
}
function patch(c) {
  const {r,d,event}=c, n=4+d;
  const marks=r.sample('ABCEGHJKMNPQSTVW',n);
  const shape=()=>range(5+d).map(()=>r.int(-1,1));
  const top=shape(), bottom=shape();
  function alter(xs) {
    const slots=r.sample(range(xs.length),3-d);
    return xs.map((x,i)=>slots.includes(i)?r.pick([-1,0,1].filter(y=>x!==y)):x);
  }
  const others=['phone message','ledger','letter','notice','inventory','ticket','receipt','drawing'];
  const words=[event.record,...r.sample(others.filter(x=>x!==event.record),n-1)].map(x=>'the '+x);
  const items=marks.map((label,i)=>({label,top:i%2?alter(top):top,bottom:i>0&&i%2===0?alter(bottom):bottom,text:words[i]}));
  return createPuzzle(c,{
    title:'The missing strip',prompt:'The middle of this note is in the waste basket. Fit a single scrap between the two torn edges. Both tears must match.',
    action:'Fit strip',items,correct:[items[0]],
    facts:[{t:'edge',side:'bottom',shape:top,text:'Please read'},{t:'edge',side:'top',shape:bottom,text:'at '+event.at+'.'}],
    hints:['The writing alone fits more than one scrap. Use the torn edges.',
      'The bottom of the upper piece meets the top of the scrap. Check the other seam separately.',
      'One tempting scrap marked '+items[1].label+' matches the lower seam only.']
  });
}
export const papers={tear:c=>scraps(c,false),carbon:c=>scraps(c,true),patch,postcard};

// Quarter a handwritten record. Internal seams are shared and the outer
// tears have no mate. The extra fragments come from a different sheet.
function postcard(c) {
  const {r,d,event}=c;
  const shapes=r.sample(gridProduct(...range(4+d).map(()=>[-1,0,1])).filter(x=>x.some(v=>v!==0)),20);
  const outside=()=>d?shapes.pop():null;
  const [a,b,cross,e]=shapes;
  const pieces=[
    [outside(),a,b,outside()], [outside(),outside(),cross,a],
    [b,e,outside(),outside()], [cross,outside(),outside(),e]
  ];
  for(let i=0;i<d;i++) {
    const extra=range(4).map(()=>shapes.pop());
    extra[i===0?1:3]=a;
    pieces.push(extra);
  }
  const marks=r.sample('AEFJKMNQRSUW',4+d);
  const items=marks.map(label=>({label}));
  const tiles=r.shuffle(pieces.map((sides,i)=>({label:marks[i],sides})));
  return createPuzzle(c,{
    title:'Four corners',prompt:'Piece together the back of a torn card from '+event.at+'. Fit the top row from left to right, then the bottom row. Match the full length of every inner tear. Keep the letters upright.'+
      (d?' Some scraps are from another card. The outside edges are ragged too.':''),
    action:'Turn it over',items,correct:items.slice(0,4),selection:'series',
    slots:['Top left','Top right','Low left','Low right'],
    facts:[{t:'quarters',tiles:tiles.slice(0,2)},{t:'quarters',tiles:tiles.slice(2)}],
    hints:['Only the four seams inside the card need to line up.',
      'Compare right and left edges from top to bottom. Compare the other edges from left to right.',
      'The scrap marked '+marks[0]+' goes at the top left. Check its lower edge before completing the top row.']
  });
}
