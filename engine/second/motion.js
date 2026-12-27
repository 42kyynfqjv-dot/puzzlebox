import {createPuzzle,emblems} from '../props.js';
import {range} from '../random.js';

function braid(c){
  const {r,d}=c,n=4+d,k=3+d;
  const initial=r.sample(emblems,n),threads=initial.slice();
  const items=[],badges=r.sample(['Ash','Oak','Pine','Birch','Elm','Cedar','Maple'],k);
  let j=r.int(0,n-2);
  for(let i=0;i<k;i++){
    if(i)j=r.pick(range(n-1).filter(x=>Math.abs(j-x)===1));
    const peg=threads[j+r.int(0,1)];
    if(items.some(it=>it.slot===j&&it.peg===peg))return null;
    items.push({label:badges[i],slot:j,peg});
    [threads[j],threads[j+1]]=[threads[j+1],threads[j]];
  }
  if(initial.join()===threads.join())return null;
  return createPuzzle(c,{
    title:'Cord loom',action:'Draw through',selection:'series',items,correct:items,
    facts:[{t:'warp',threads:initial},{t:'weft',threads}],
    hints:['A comb crosses two neighbouring cords. Look closely at its notch and its stamp.',
      'A comb will only catch if one of those two cords bears the stamped mark.',
      'Compare the ends of the finished fringe with the starting row. You can also work back from the finish.']
  });
}

function sorter(c){
  const {r,d}=c,m=4+d,capacity=1+d;
  const items=[{label:'Pass',op:'through'},{label:'Divert',op:'push'},{label:'Return',op:'pop'}];
  const queue=r.sample(emblems,m),stack=[],sent=[],correct=[];
  // Prepare the consignment by running the mechanism forward. The siding
  // stacks envelopes face up; the most recently diverted one leaves first.
  let i=0;
  const depth=r.int(Math.max(1,capacity-1),capacity),offset=r.int(0,m-depth-1);
  while(sent.length<m){
    if(i<offset){correct.push(items[0]);sent.push(queue[i++]);}
    else if(i<offset+depth){correct.push(items[1]);stack.push(queue[i++]);}
    else if(i<m&&i===offset+depth){correct.push(items[0]);sent.push(queue[i++]);}
    else if(!queue[i]||stack.length&&r.chance(.5)){correct.push(items[2]);sent.push(stack.pop());}
    else if(i<m-1&&stack.length<capacity&&r.chance(.6)){
      correct.push(items[1],items[0]);stack.push(queue[i++]);sent.push(queue[i++]);
    }else{correct.push(items[0]);sent.push(queue[i++]);}
  }
  const p=createPuzzle(c,{
    title:'Sorting chute',action:'Dispatch',selection:'trail',capacity,items,correct,
    facts:[{t:'chute',queue},{t:'loads',sent}],
    hints:['There is one small pocket off the main chute.',
      'Pass sends the front envelope through. Divert stacks it in the pocket. Return sends the top one through.',
      'When the required envelope is further back, set the intervening envelopes aside. The last one set aside comes out first.']
  });
  p.board.count=null;
  return p;
}

// Short words used as printed file tabs. Similar starts and endings mean the
// first symbol alone never identifies the intended folder.
const tabs=[
  ['LIME','LINE','LACE','LANE','LAKE','LATE','LIVE','LIKE'],
  ['PINE','PILE','PALE','PANE','PAVE','PIPE','POLE','POSE'],
  ['SAGE','SAFE','SAIL','SAND','SALT','SILK','SILT','SNOW'],
  ['BARK','BARN','BASE','BATH','BEAM','BEAR','BELL','BELT'],
  ['MIST','MILL','MINT','MILD','MILE','MIND','MILK','MINI'],
  ['ROSE','ROPE','ROLL','ROCK','ROOF','ROOT','ROOM','ROAD'],
  ['CART','CARD','CARE','CAKE','CASE','CAVE','CAMP','COAT'],
  ['FOLD','FORK','FORM','FOAM','FERN','FELT','FISH','FARM']
];
function words(r,d){
  const family=r.pick(tabs),main=r.pick(family);
  const close=family.filter(x=>x!==main).sort((x,y)=>
    (y[1]===main[1])-(x[1]===main[1])||(y[2]===main[2])-(x[2]===main[2]));
  return [main,close[0],...r.sample(close.slice(1),2+d)].map(label=>({label}));
}
function ribbon(c){
  const {r,d}=c,items=words(r,d),across=4+d;
  const start=r.int(0,across-1),turns=range(3).map(()=>r.pick(d===2?[-2,-1,1,2]:[-1,1]));
  const bottom=!!d&&r.chance(.55);
  let slot=start;
  const cloth=range(4).map(i=>{
    if(i)slot=(slot+turns[i-1]+across)%across;
    const row=r.shuffle(items.map(x=>x.label[i]));
    const j=row.indexOf(items[0].label[i]);
    [row[j],row[slot]]=[row[slot],row[j]];
    return row;
  });
  if(bottom)cloth.reverse();
  return createPuzzle(c,{
    title:'Stitched index',action:'File ribbon',items,correct:[items[0]],
    facts:[{t:'cloth',cloth},{t:'stitch',start,bottom,turns}],
    hints:['Find the knot. It sits beside the first letter.',
      'Each stitch shifts along the ribbon as you pass to the next row. The two long edges meet.',
      'Begin at the '+(bottom?'bottom':'top')+' edge. Wrap round if you pass off either side.']
  });
}

function typecase(c){
  const {r,d}=c,items=words(r,d),letters=r.shuffle('ABCDEFGHIJKLMNOPRSTUVWXYZ');
  const [across,down]=[emblems.slice(0,5),emblems.slice(5,10)].map(x=>r.shuffle(x));
  const mirror=d===2,back=d===1||d===2&&r.chance(.66);
  const symbols=[...items[0].label].map(ch=>{
    const i=letters.indexOf(ch),pair=[down[Math.floor(i/5)],across[mirror?4-i%5:i%5]];
    return mirror?pair.reverse():pair;
  });
  if(back)symbols.reverse();
  return createPuzzle(c,{
    title:'Printer’s case',action:'File proof',items,correct:[items[0]],
    facts:[{t:'sorts',across,down,letters},{t:'ornaments',symbols,mirror,back}],
    hints:['The border ornaments on the tray occur in pairs on the slip.',
      'Each pair marks one row and one column. Their intersection holds a letter.',
      mirror?'The impression is taken from the back. Reflect the column inside each row.':'Start at the arrowhead. The signs across the top indicate columns.']
  });
}
export const motion={braid,sorter,ribbon,typecase};
