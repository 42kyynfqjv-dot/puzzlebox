import {panels,choices} from './judge.js';

export function readNumbers(b){
  const [a,z]=panels(b),o=b.options;
  switch(b.mode){
    case 'cordial':
      return choices(o,x=>(x.value+z.served)*(a.juice+a.water+a.syrup)===z.volume*a.juice);
    case 'connections':{
      const timely=a.services.filter(s=>s.time+s.ride<=z.aim-a.walk-z.change);
      return choices(o,x=>timely.some(s=>s.time===x.minutes)&&timely.every(s=>s.time<=x.minutes));
    }
    case 'gearing':
      return choices(o,x=>x.value*a.small===a.large*z.spins*z.roll);
    case 'tesserae':{
      const needed=(a.w-a.dw)*a.dh+a.w*(a.h-a.dh)-z.spares;
      return choices(o,x=>x.value*z.pack>=needed&&(x.value-1)*z.pack<needed);
    }
    case 'till':
      return choices(o,x=>x.value<=a.n&&x.value*a.large+(a.n-x.value)*a.small+z.float===z.total);
    case 'ribboncut':{
      const lengths=z.flaw?[z.flaw,z.stock-z.flaw-1]:[z.stock];
      let count=0;
      for(let cm of lengths)while(cm>=a.width+2*a.hem){count++;cm-=a.width+2*a.hem;}
      return choices(o,x=>x.value===count);
    }
    case 'reminders':{
      for(let t=z.after+1;t<=z.after+100;t++){
        if(a.bells.every(s=>t>=s.first&&(t-s.first)%s.period===0))
          return choices(o,x=>x.minutes===t);
      }
      return [];
    }
    default:throw Error('Unknown account');
  }
}
