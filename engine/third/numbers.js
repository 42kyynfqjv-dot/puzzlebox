import {craft,rows} from './craft.js';
import {range} from '../random.js';

function values(c,goal,unit,near=[]){
  const n=c.d+4;
  const choices=[...new Set([...near,...c.r.shuffle(range(24).map(i=>i<12?goal-i-1:goal+i-11))])];
  return [goal,...choices.filter(v=>Number.isInteger(v)&&v>=1&&v!==goal).slice(0,n-1)]
    .map(value=>({value,label:value+' '+unit}));
}
const clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');

function cordial(c){
  const {r,d}=c,juice=r.int(1,2+d),water=r.int(3,6+d),syrup=d===2?r.int(1,2):0;
  const batch=r.int(2,5),served=d?r.int(1,juice*batch-1):0,volume=(juice+water+syrup)*batch;
  const goal=juice*batch-served,items=values(c,goal,'cups',[juice*batch,water*batch,juice,volume-served,batch]);
  return craft(c,items,[items[0]],[{juice,water,syrup},{volume,served}],'Pour juice',[
    'The lines on the jug measure the whole drink.',
    'Total the cups in one batch, then find how many batches fit the jug. Only some of the juice has been poured already.'
  ]);
}

function connections(c){
  const {r,d}=c,n=4+d,start=r.int(95,135)*5,gap=r.int(2,5)*5,index=r.int(1,n-2);
  const walk=r.int(2,3+d)*5,change=d?r.int(1,3)*5:0;
  const services=rows(n,i=>({time:start+i*gap,ride:d===2?r.int(2,6)*5:15}));
  const aim=services[index].time+services[index].ride+walk+change+r.int(0,4);
  const available=services.filter(q=>q.time+q.ride+walk+change<=aim);
  const actual=available.at(-1);
  if(actual===services.at(-1))return;
  const items=services.map(q=>({label:clock(q.time),minutes:q.time}));
  return craft(c,items,[items[services.indexOf(actual)]],[{services,walk},{change,aim}],'Stamp ticket',[
    'Arrival at the stop still leaves a little walking.',
    'For each service include the ride, walk and any transfer. The latest departure that reaches the appointment on time is the one.'
  ]);
}

function gearing(c){
  const {r,d}=c,base=r.pick([4,6,8]),[p,q]=r.sample([2,3,4,5],2);
  const large=base*p,small=base*q,spins=r.int(2,5)*q;
  const roll=d===2?r.int(2,4):1,idler=d?base*r.int(2,5):0;
  const amount=spins*p/q*roll,items=values(c,amount,'marks',[spins,amount/roll,spins*roll,spins*q/p*roll]);
  return craft(c,items,[items[0]],[{large,small,idler},{spins,roll}],'Set counter',[
    'The same number of teeth pass every point of contact.',
    'Multiply input teeth by turns and divide by output teeth. A gear between the wheels changes direction. Count each mark per output turn.'
  ]);
}

function tesserae(c){
  const {r,d}=c,w=r.int(5,8),h=r.int(4,7),dw=r.int(1,w-2),dh=r.int(1,h-2);
  const pack=d?r.int(3,7):1,spares=d===2?r.int(2,6):0;
  const need=w*h-dw*dh-spares;
  const items=values(c,Math.ceil(need/pack),pack===1?'tiles':'packs',[Math.floor(need/pack),Math.ceil(w*h/pack),Math.ceil((need+spares)/pack)]);
  return craft(c,items,[items[0]],[{w,h,dw,dh},{pack,spares}],'Order stock',[
    'The fixed plinth covers part of the floor.',
    'Remove the rectangle beneath the plinth from the floor area. Use any spare tiles and round the remaining order up to whole packs.'
  ]);
}

function till(c){
  const {r,d}=c,small=r.pick([1,2,5]),large=r.pick([10,20]),n=r.int(5,8+d*3);
  const heavy=r.int(1,n-1),float=d===2?r.int(1,8):0,total=large*heavy+small*(n-heavy)+float;
  const items=range(n+1).map(value=>({label:String(value),value}));
  return craft(c,items,[items[heavy]],[{small,large,n},{total,float}],'Wrap coins',[
    'There are just two sizes of coin on the cloth.',
    'Set the separate float aside. Work out what the coins would be worth if all were small. Each large coin replaces one small one.'
  ]);
}

function ribboncut(c){
  const {r,d}=c,width=r.int(3,9),hem=d?r.int(1,3):0;
  const trim=hem*2,length=r.int(5,9),stock=(width+trim)*length+r.int(0,width+trim-1);
  const flaw=d===2?r.int(4,stock-5):0,cut=x=>Math.floor(x/(width+trim));
  const amount=flaw?cut(flaw)+cut(stock-flaw-1):cut(stock);
  const items=values(c,amount,'tabs',[cut(stock),Math.floor(stock/width),Math.floor(stock/(width+hem))]);
  return craft(c,items,[items[0]],[{width,hem},{stock,flaw}],'Cut sample',[
    'Each finished tab is shorter than the piece it came from.',
    'Allow a hem on both ends. A worn centimetre splits the ribbon into separate usable lengths. No tab may include that centimetre.'
  ]);
}

function reminders(c){
  const {r,d}=c,n=4+d,pace=r.sample([3,4,5,6,7,8,9],2),start=r.int(93,140)*5;
  const target=r.int(10,45),offsets=pace.map(p=>target%p);
  const gaps=range(70).filter(k=>k>0&&pace.every((p,i)=>k%p===offsets[i]));
  const stamp=d?gaps[r.int(0,Math.min(gaps.length-1,2))]:gaps[0];
  const from=d?stamp-r.int(1,4):0;
  const values=r.sample(range(64).map(i=>i+1).filter(i=>i!==stamp&&pace.some((p,j)=>i%p===offsets[j])),n-1);
  if(values.length!==n-1)return;
  const items=[stamp,...values].map(t=>({minutes:start+t,label:clock(start+t)}));
  return craft(c,items,[items[0]],[{bells:pace.map((period,i)=>({period,first:start+offsets[i]}))},{after:start+from}],'Set reminder',[
    'Both bells keep their own regular beat.',
    'Extend the two lists of ringing times from their first strokes. The log wants the first shared time strictly after the line.'
  ]);
}
export const numbers={cordial,connections,gearing,tesserae,till,ribboncut,reminders};
