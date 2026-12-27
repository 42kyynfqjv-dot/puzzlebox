import {range} from '../random.js';
import {createPuzzle,emblems} from '../props.js';

// Each file describes an earlier event at this venue. These are simulations
// of specific physical observations. Only the observation slips become props.
const answers=(items,n)=>n===0?[[]]:items.flatMap((x,i)=>
  answers(items.slice(i+1),n-1).map(ys=>[x,...ys]));
const workforce=s=>s.people.map(p=>({label:p.name,job:p.job}));

function slips(r,observations,hypotheses,agrees){
  // Draw witnesses until one explanation remains. Remove redundant slips so a
  // second copy returning on another branch conveys genuinely new information.
  const chosen=[];
  let candidates=hypotheses;
  for(const record of r.shuffle(observations)){
    const kept=candidates.filter(x=>agrees(record,x));
    if(kept.length===candidates.length)continue;
    candidates=kept;
    chosen.push(record);
    if(kept.length===1)break;
  }
  if(candidates.length!==1)return null;
  for(let i=chosen.length-1;i>=0;i--){
    const fewer=chosen.filter((_,j)=>i!==j);
    if(hypotheses.filter(x=>fewer.every(row=>agrees(row,x))).length===1)chosen.splice(i,1);
  }
  return chosen.length>=2&&chosen.length<=10?r.shuffle(chosen):null;
}

function credit(c){
  const {r,d,setting}=c,items=workforce(setting),jobs=items.map(x=>x.job);
  const pair=r.sample(items,2);
  const donors=pair.map(x=>x.job);
  const pool=[];
  for(let n=2;n<=Math.min(3,jobs.length-1);n++){
    for(const group of answers(jobs,n)){
      const num=group.filter(x=>donors.includes(x)).length;
      if(group.length===2&&num===2||group.length===jobs.length-2&&!num)continue;
      pool.push({t:'subscription',group:r.shuffle(group),entries:num});
    }
  }
  const facts=slips(r,pool,answers(jobs,2),(x,p)=>p.filter(y=>x.group.includes(y)).length===x.entries);
  if(!facts||d===2&&facts.length<3)return;
  return {...createPuzzle(c,{
    title:'The acknowledgements',action:'Sign card',selection:'set',items,correct:pair,facts,
    hints:['The same staff member can be named on more than one receipt.',
      'There were two subscribers in all. Each receipt reports only the jobs printed on that slip.',
      'Try a pair of people. On every receipt count how many of those two jobs are present.']
  }),truth:{supporters:donors}};
}

function circuit(c){
  const {r,d}=c,labels=r.sample(emblems,4+d),items=labels.map(label=>({label}));
  const failed=r.sample(items,d===0?1:d===1?2:r.int(2,3)),faults=failed.map(x=>x.label);
  const observations=[];
  for(const size of [2,3]){
    for(const lamps of answers(labels,size)){
      for(const parallel of d?[true,false]:[false]){
        const working=lamps.filter(label=>!faults.includes(label));
        observations.push({t:'testRig',lamps:r.shuffle(lamps),parallel,lit:parallel?!!working.length:working.length===lamps.length});
      }
    }
  }
  const candidates=d?range(labels.length).flatMap(i=>answers(labels,i+1)):answers(labels,1);
  const facts=slips(r,observations,candidates,(trial,bad)=>{
    const broken=bad.filter(x=>trial.lamps.includes(x)).length;
    return trial.lit===(trial.parallel?broken!==trial.lamps.length:broken===0);
  });
  if(!facts||d&&(!facts.some(x=>x.parallel)||!facts.some(x=>!x.parallel)))return;
  return {...createPuzzle(c,{
    title:'Lamp inspection',action:'Mark replacements',selection:'set',items,correct:failed,facts,single:d===0,
    hints:['The stamps belong to individual lamps which were moved between tests.',
      'A chain needs every lamp to work. In a split circuit, one working branch can light the tester.',
      'A bright chain clears all of its lamps. A dark split circuit condemns all of its lamps.']
  }),truth:{faults}};
}

function chain(c){
  const {r,d,setting}=c,items=workforce(setting);
  const inks=r.sample(emblems,items.length);
  items.forEach((x,i)=>{x.seal=inks[i];});
  const pile=r.shuffle(items);
  // First signature on the bottom. Each new page carries a contact print
  // from the sheet beneath. Mixed identities keep the evidence two sided.
  const source=(o,i)=>d&&i%2?o.job:o.label;
  const facts=pile.slice(1).map((leaf,i)=>({
    t:'transfer',face:source(leaf,i),imprint:pile[i].seal,
    trace:d===2&&i%2===0?'upper':'lower'
  }));
  for(const [j,a] of facts.entries()){
    if(a.trace==='upper'){
      a.face=source(pile[j],j);
      a.imprint=pile[j+1].seal;
    }
  }
  return {...createPuzzle(c,{
    title:'Pressed register',action:'Invite signer',items,correct:[pile[0]],facts:r.shuffle(facts),
    hints:['A seal impression on a page came from the sheet touching it.',
      'New signatures went on top. An impression on the underside belongs to an earlier signer.',
      'Start at either end of a contact pair and extend the pile until every page has a place.']
  }),truth:{pile:pile.map(x=>x.label)}};
}

// Temporary duty posts at the event. These are distinct from the rooms on
// the map. Relabelling them preserves the identity of each shift and swap.
const shifts={
  crossing:'Tickets|Information|Baggage|Departures',
  waterfront:'Ropes|Flags|Stores|Visitors',
  stage:'Sound|Lights|Costume|Front row',
  gardens:'Watering|Potting|Labels|Tours',
  making:'Packing|Bench|Finishing|Samples',
  hospitality:'Orders|Tables|Till|Serving',
  collections:'Tours|Catalogue|Coats|Tickets',
  science:'Samples|Records|Equipment|Visitors',
  market:'Orders|Packing|Weighing|Till',
  civic:'Tickets|Drinks|Coats|Prizes',
  diner:'Orders|Tables|Till|Desserts',
  radio:'Sound|Scripts|Timing|Guests',
  photo:'Prints|Negatives|Frames|Guests',
  apiary:'Jars|Frames|Wax|Tours',
  hats:'Trimming|Fitting|Orders|Till',
  stars:'Tours|Lenses|Charts|Observations',
  clock:'Cases|Springs|Dials|Orders',
  tea:'Leaves|Brewing|Cups|Tours',
  lido:'Towels|Tickets|Lockers|Refreshments',
  chess:'Clocks|Boards|Scores|Pairings',
  books:'Stock|Orders|Packing|Till',
  ice:'Samples|Weather|Scales|Notes',
  press:'Pages|Ink|Proofs|Binding',
  loom:'Shuttles|Spools|Samples|Packing',
  tram:'Tickets|Bells|Timetable|Fares',
  cycle:'Wheels|Spokes|Frames|Repairs',
  bread:'Mixing|Loaves|Till|Icing',
  parcel:'Sorting|Weights|Stamps|Dispatch',
  carriage:'Polish|Wheels|Harness|Tickets',
  cricket:'Scores|Seating|Equipment|Refreshments'
};
function relief(c){
  const {r,d,setting}=c,items=workforce(setting);
  const {id,family}=setting.venue;
  const desks=['Display',...(shifts[id]||shifts[family]).split('|')].slice(0,items.length);
  const first=r.shuffle(items),now=first.slice();
  const swaps=[];
  // Trace the badge-holder backwards through a connected chain of exchanges.
  const affected=[0];
  for(let j=0;j<2+d;j++)affected.unshift(r.pick(range(desks.length).filter(x=>x!==affected[0])));
  for(let i=1;i<affected.length;i++){
    const a=affected[i-1],b=affected[i],by=d&&i%2===0?'people':'desks';
    const pair=by==='people'?[now[a].label,now[b].label]:[desks[a],desks[b]];
    swaps.push({by,pair:r.shuffle(pair)});
    [now[a],now[b]]=[now[b],now[a]];
  }
  if(now[0]===first[0])return null;
  const facts=[{t:'firstShift',posts:r.shuffle(first.map((p,i)=>({person:p.label,desk:desks[i]})))},
    {t:'reliefs',swaps}];
  return {...createPuzzle(c,{
    title:'The duty card',action:'Enter keeper',items,correct:[now[0]],facts,
    hints:['Responsibility stayed at the Display post.',
      'On each line, two people exchange their current places. Leave all other posts alone.',
      'You can work backwards from Display, undoing the last exchange first.']
  }),truth:{desks,staff:now.map(x=>x.label)}};
}
export const finales={credit,circuit,chain,relief};
