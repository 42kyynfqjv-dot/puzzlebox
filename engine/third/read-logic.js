import {panels,choices,sets,ids,check} from './judge.js';

export function readLogic(b){
  const [a,z]=panels(b),o=b.options,n=o.length;
  const lines=[...a.lines||[],...z.lines||[]];
  switch(b.mode){
    case 'photoqueue':
    case 'badges':{
      const hits=new Set(),row=[];
      check(n<=5);
      function assign(){
        if(row.length===n){
          if(b.mode==='badges'){
            if(lines.every(q=>q.marks.includes(b.badges[row[o.findIndex(x=>x.label===q.name)]])!==q.no))
              hits.add(row.indexOf(b.badges.indexOf(b.emblem)));
          }else{
            const at=name=>row.findIndex(j=>o[j].label===name);
            if(lines.every(q=>q.relation==='beside'?Math.abs(at(q.a)-at(q.b))===1:
              q.relation==='left of'?at(q.a)<at(q.b):at(q.a)>at(q.b)))hits.add(row[b.chair]);
          }
          return;
        }
        for(const j of ids(o))if(!row.includes(j)){row.push(j);assign();row.pop();}
      }
      assign();return [...hits].map(i=>[i]);
    }
    case 'shifts':
      return choices(o,x=>a.slips.every(s=>(s.names.includes(x.label)!==s.away)===z.dates.includes(s.day)));
    case 'crews':
      return sets(o,people=>{
        const includes=name=>people.some(x=>x.label===name);
        return includes(b.bench)&&lines.every(q=>(includes(q.a)===includes(q.b))===q.together);
      });
    case 'routing':{
      let destination=a.desk;
      for(const rule of a.rules){
        const hits=rule.tests.filter(t=>z.present.includes(t)).length;
        if(rule.clause==='either'?hits>0:hits===rule.tests.length)destination=rule.name;
      }
      return choices(o,x=>x.label===destination);
    }
    case 'counterfoils':{
      const missing=a.issued.filter(t=>!z.back.some(pair=>t.marks.every(mark=>pair.includes(mark))));
      check(missing.length===1);
      return choices(o,x=>x.label===missing[0].name);
    }
    case 'testimony':
      return choices(o,x=>lines.every(q=>q.one.includes(x.label)!==q.two.includes(x.label)));
    case 'parcels':{
      let mark=a.entry;
      const seen=new Set();
      check(new Set(z.forwards.map(q=>q.from)).size===z.forwards.length);
      for(let step=0;step<=z.forwards.length;step++){
        check(!seen.has(mark));seen.add(mark);
        const q=z.forwards.find(x=>x.from===mark);
        if(!q)break;
        mark=q.next;
      }
      return choices(o,x=>a.labels.some(q=>q.mark===mark&&q.name===x.label));
    }
    default:throw Error('Unknown witness');
  }
}
