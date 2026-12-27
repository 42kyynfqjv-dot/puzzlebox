import {createPuzzle,emblems} from '../props.js';
import {range} from '../random.js';

function scale(c){
  const {r,d}=c;
  const [a,b,f]=r.sample(emblems,3),[x,y,z]=r.sample(range(14).map(i=>i+2),3);
  const loads=[
    [[a],[a,b]],
    [[a,b],[b,f],[b,b]],
    [[a,b],[b,f],[f,a]]
  ][d];
  const ask=[[b],[a,f],[a,a,f]][d];
  const weigh=set=>set.reduce((s,t)=>s+(t===a?x:t===b?y:z),0);
  const value=weigh(ask);
  const errors=r.sample([...new Set([x,y,z,x+y,y+z,x+z,2*x,2*y,2*z,value-1,value+1,value+2,value+3])]
    .filter(k=>k!==value),3+d);
  const items=[value,...errors].map(g=>({label:g+' g',mass:g}));
  return createPuzzle(c,{
    title:'Counterweights',action:'Balance',items,correct:[items[0]],ask,
    facts:r.shuffle(loads).map(pan=>({t:'balance',pan,grams:weigh(pan)})),
    hints:['Matching stamps on the weights mean matching masses.',
      d===2?'Add all three readings. How many times did each weight appear?':'First find the reading made with just one kind of weight.',
      d===2?'Half the sum is one set of all three. Subtract a pair to isolate the remaining weight.':
        'Once you know a single mass, subtract it from any pair it appears in.']
  });
}
function postage(c){
  const {r,d}=c,n=4+d;
  const values=r.sample(range(25).map(i=>i+2),n);
  const items=values.map(value=>({label:value+' p',value}));
  const correct=r.sample(items,2+d);
  const total=correct.reduce((a,q)=>a+q.value,0);
  const fee=d?r.int(1,4):0,prepaid=d===2?r.int(1,6):0;
  const band=r.pick(['Local','Coastal','Highland','Island']);
  const cost=total-fee+prepaid;
  const places=r.shuffle([band,...r.sample(['Local','Coastal','Highland','Island'].filter(t=>t!==band),1+d)]);
  const alternatives=r.sample(range(16).map(i=>i+Math.max(1,cost-5)).filter(i=>i!==cost),places.length-1);
  const charges=places.map(place=>({place,rate:place===band?cost:alternatives.pop()}));
  return createPuzzle(c,{
    title:'Postage desk',action:'Affix stamps',selection:'set',items,correct,
    facts:[{t:'charges',charges},{t:'envelope',band,fee,prepaid}],
    hints:['The postal district is on the envelope. There is a different charge on each line of the tariff.',
      'Add the handling fee and take off any postage already printed on the envelope.',
      'A stamp can be used once only. The total has to be exact.']
  });
}

function table(c){
  const {r,d,setting,event}=c,people=r.shuffle([setting.courier,...event.roster.map(q=>q.person)]);
  const n=people.length,offset=d?r.pick([-2,2]):1;
  const items=people.map(label=>({label}));
  const from=people[(people.indexOf(event.actor)-offset+n)%n];
  // One dated picture gives the orientation. The rest are snippets of place
  // cards touching along a fold, so they do not tell left from right.
  const pairs=range(n).map(i=>[people[i],people[(i+1)%n]]);
  const compass=r.pick(pairs.filter(p=>!p.includes(event.actor)));
  const edges=pairs.filter(p=>p!==compass);
  edges.splice(r.int(0,edges.length-1),1);
  return createPuzzle(c,{
    title:'Staff luncheon',action:'Sign card',items,correct:[items.find(x=>x.label===event.actor)],from,offset,
    facts:r.shuffle([{t:'adjacent',a:compass[0],b:compass[1],clockwise:true},
      ...edges.map(pair=>{const [a,b]=r.shuffle(pair);return {t:'adjacent',a,b,clockwise:false};})]),
    hints:['Everyone in the group is seated at the same round table.',
      'The photograph fixes a clockwise pair. The remaining pairs are neighbours either way round.',
      'Trace the line of neighbours into a circle. Seat '+from+' at the top before counting places.']
  });
}
export const reasoning={scale,postage,table};
