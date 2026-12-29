// Test fixtures only. No application imports or answer data. Walk each
// position once per prefix, retaining one deck per local stay or tour.
const places=['keys','objects','paper','logic','maps','order','words','numbers'];
const numeral=(i,n,base=36)=>i.toString(base).toUpperCase().padStart(n,'0');
export function* turns(venues,band){
  if(venues.length!==100||![0,1,2].includes(band))throw Error('Missing fixture data');
  for(const fixed of [false,true])for(let pos=0;pos<3900;pos++){
    const series=Math.floor(pos/(fixed?39:100));
    const deck=(series+7*band+(fixed?5:0))%36;
    const code=(fixed?'F':'A')+numeral(band*8192+(fixed?4096:0)+pos+1,10,16)
      +'-'+numeral(deck,1)+numeral(pos+3900*band,3);
    const n=(pos+band*83+(fixed?357:0))%2295;
    const mask=Math.floor(n/9)+1;
    const kinds=places.filter((_,i)=>mask&(1<<i));
    yield {v:'3',seed:code,kinds,level:['gentle','classic','expert'][n%3],
      length:['short','regular','long'][Math.floor(n/3)%3],...(fixed?{venue:venues[series]}:{})};
  }
}
