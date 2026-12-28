import {panels,choices,ids,paths,eq,conforms,check} from './judge.js';

export function readOrder(b){
  const [a,z]=panels(b),o=b.options,n=o.length;
  const sequence=names=>{
    const result=names.map(label=>o.findIndex(x=>x.label===label));
    check(!result.includes(-1)&&new Set(result).size===result.length);return [result];
  };
  switch(b.mode){
    case 'pulleys':{
      const turn=new Map([[z.driver,z.shaft]]);
      for(let j=0;j<n;j++)for(const p of a.belts)if(turn.has(p.from)){
        const sign=p.joint==='belt'?turn.get(p.from):!turn.get(p.from);
        if(turn.has(p.to))check(turn.get(p.to)===sign);
        turn.set(p.to,sign);
      }
      check(o.every(x=>turn.has(x.label)));
      return [ids(o).filter(i=>turn.get(o[i].label))];
    }
    case 'barrel':{
      const offset=x=>(b.w+z.step*(x.peg-z.zero))%b.w;
      check(new Set(a.rolls.map(x=>x.peg)).size===n);
      return sequence(a.rolls.slice().sort((i,j)=>offset(i)-offset(j)).map(q=>q.label));
    }
    case 'hoppers':{
      const results=[],bins=[a.a.slice(),a.b.slice()];let side;
      for(const move of z.tape){
        if(move==='swap')side=1-side;
        else if(move!=='keep')side=Number(move==='right');
        results.push(bins[side].pop());
      }
      return sequence(results);
    }
    case 'rails':{
      const rack=a.slot.slice(),result=[];
      let west=z.start==='west';
      while(rack.length){
        const out=west?rack.shift():rack.pop();result.push(out);
        if(a.bent.includes(out))west=!west;
        if(z.spring)west=!west;
      }
      return sequence(result);
    }
    case 'paddles':{
      const arm=x=>a.levers.find(q=>q.name===x.label);
      const read=prior=>prior.reduce((v,x)=>v.map((s,i)=>(s+arm(x).flips[i])%2),z.home);
      return paths(o,n,(x,prior)=>conforms(arm(x).gates,read(prior)),steps=>eq(read(steps),z.finish));
    }
    case 'grilles':
      return paths(o,n,(x,prev)=>conforms(z.runs[prev.length],a.rack.find(s=>s.label===x.label).slots));
    case 'carousel':{
      const belt=[...a.ring.slice(a.start),...a.ring.slice(0,a.start)],order=[];
      for(const q of z.grips){
        for(let k=0;k<q.step;k++){
          if(q.shift===1)belt.push(belt.shift());else belt.unshift(belt.pop());
        }
        order.push(belt.shift());
      }
      return sequence(order);
    }
    case 'interchange':
      return choices(o,x=>{
        const slots=a.first.slice();
        for(const pair of z.commands){const [i,j]=pair||x.pair;[slots[i],slots[j]]=[slots[j],slots[i]];}
        return eq(slots,a.result);
      });
    default:throw Error('Unknown machine');
  }
}
