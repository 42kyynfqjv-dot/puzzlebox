import {createPuzzle,emblems} from './props.js';
import {range} from './random.js';

function ledger(c) {
  const {r,d}=c,n=4+d;
  const unit=r.pick(['stamps','labels','claim slips','envelopes','sheets','tokens','postcards']);
  const opening=r.int(10,24)+d*22;
  const changes=range(2+d).map((_,i)=>({sign:i%2===0?1:-1,amount:r.int(2,8+d*7),packs:i===0 && d===2?r.int(2,4):1}));
  const closing=changes.reduce((sum,x)=>sum+x.sign*x.amount*x.packs,opening);
  const values=[closing,...r.sample(range(17).map(x=>x-8+closing).filter(x=>x!==closing && x>0),n-1)];
  const items=values.map(value=>({label:String(value),value}));
  return createPuzzle(c,{
    title:'The stores ledger',prompt:'Only one closing slip balances the stock of '+unit+'. Which belongs in the ledger?',
    items,correct:[items[0]],action:'File slip',unit,
    facts:[{t:'opening',opening,unit},{t:'changes',changes}],
    hints:['Start with the opening stock. Received goods add to it. Issued goods leave it.',
      'Count all packs on each line before adjusting the running total.',
      'The stock after the first entry was '+(opening+changes[0].amount*changes[0].packs)+'. Work from there.']
  });
}
function weigh(c) {
  const {r,d}=c,n=4+d;
  const empty=r.int(1,4)*5, labels=r.sample(emblems,n);
  const units=r.int(2,3+d), each=d===0?5:r.int(6,13);
  const extra=d===2?r.int(3,9):0;
  const gross=empty+units*each+extra;
  const errors=r.sample([-empty,empty,each,-each,extra||1,2,-3,4,-1].filter(x=>gross+x>0),9);
  const candidates=[gross,...new Set(errors.map(x=>x+gross))].slice(0,n);
  const items=candidates.map((weight,i)=>({label:labels[i],weight}));
  return createPuzzle(c,{
    title:'On the postal scale',prompt:'The addresses are smudged. Find the packet whose full weight matches the packing docket. All weights are in grams.',
    items,correct:[items[0]],action:'Take packet',
    facts:[{t:'tare',empty,extra},{t:'contents',units,each}],
    hints:['The scale weighs the wrapping as well as the contents.',
      'Take the weight of a single sample once for each sample. Add the empty packet and the seal, if present.',
      'The contents alone weigh '+(units*each)+' g.']
  });
}
function freight(c) {
  const {r,d}=c,n=4+d;
  // Distinct subset sums for every group avoid equivalent loads of a different size.
  const weights=[],sums=new Set([0]);
  for(let i=0;i<n;i++) {
    let w=r.int(1,4+d*3);
    // With six crates the sum of all earlier weights bounds the search.
    const max=Math.max(...sums)+1;
    while(w<max&&[...sums].some(x=>sums.has(x+w))) w++;
    weights.push(w);
    for(const a of [...sums]) sums.add(a+w);
  }
  const labels=r.sample(emblems,n),items=weights.map((weight,i)=>({label:labels[i],weight}));
  // A timber freight cart includes its chassis. Keep the original first
  // edition's recorded readings and identical load choices in both editions.
  const correct=r.sample(items,2+d), tare=r.int(1,5+d*4)+(c.edition===2?18:0);
  const load=correct.reduce((a,b)=>a+b.weight,tare);
  return createPuzzle(c,{
    title:'The dispatch cart',prompt:'Some crates came off the cart. Reconstruct the original load from the weighbridge slip and the empty cart plate. Include the cart itself. Order does not matter.',
    items,correct,selection:'set',action:'Load cart',
    facts:[{t:'gross',load},{t:'cart',tare}],
    hints:['The figure on the slip includes the cart.','Subtract the empty cart before looking for a combination of crates.',
      'The crates alone must weigh '+(load-tare)+' kg. Try the '+correct[0].label+' crate as part of the group.']
  });
}
export const accounts={ledger,weigh,freight,clockwork};

function clockwork(c) {
  const {r,d,event}=c;
  const work=r.int(2,6+d*4)*5,rest=d===2?r.int(2,5)*5:0;
  const drift=d?r.pick([-1,1])*r.int(1,4)*5:0;
  const correct=event.minute-work-rest+drift;
  const clock=m=>[Math.floor(m/60),m%60].map(x=>String(x).padStart(2,'0')).join(':');
  const decoys=r.sample(range(25).map(i=>correct+(i-12)*5).filter(x=>x!==correct),3+d);
  const items=[correct,...decoys].map(minute=>({label:clock(minute)}));
  return createPuzzle(c,{
    title:'The clockroom slips',
    prompt:'The copying job finished at '+event.summary.time+' by the correct office clock. Find its start slip. Start slips are always stamped by the clock in the workroom.',
    action:'File start slip',items,correct:[items[0]],
    facts:[{t:'jobDuration',work,rest},{t:'clockDrift',drift}],
    hints:['Go back from the finish time to find when the job began.',
      'Include any break as well as the working minutes. A fast clock shows a later time than the correct one.',
      'Subtract '+(work+rest)+' minutes from '+event.summary.time+' before checking the workroom clock.']
  });
}
