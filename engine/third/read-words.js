import {panels,choices,paths,eq,check} from './judge.js';

export function readWords(b){
  const [a,z]=panels(b),o=b.options;
  const match=letters=>choices(o,x=>x.label===letters.join(''));
  switch(b.mode){
    case 'proof':
      return match(z.drafts.map(line=>{
        const known=a.originals.filter(text=>[...line].every((ch,i)=>!/[A-Z]/.test(ch)||ch===text[i]));
        check(known.length===1);
        return known[0][line.search(/[^A-Z]/)];
      }));
    case 'cancellation':{
      const batch=a.bag.slice().sort();
      return choices(o,x=>eq([...z.orders.join(''),...x.label].sort(),batch));
    }
    case 'flags':
      return match(z.signals.map(signal=>{
        const marks=signal.map(i=>z.rear?(8-i)%8:i);
        return a.chart.find(x=>marks.every(i=>x.arms.includes(i))).letter;
      }));
    case 'weave':{
      const rolls=new Map(a.rolls.map(x=>[x.mark,x.backwards?x.letters.slice().reverse():x.letters.slice()]));
      return match((z.back?z.picks.slice().reverse():z.picks).map(q=>rolls.get(q).shift()));
    }
    case 'carriage':
      return choices(o,x=>[...x.label].every((ch,i)=>{
        const j=a.keys.findIndex(row=>row.includes(ch)),row=a.keys[j],example=a.samples[j];
        const slip=row.indexOf(example.print)-row.indexOf(example.key);
        return row[(row.length+row.indexOf(ch)+slip)%row.length]===z.impressions[z.back?x.label.length-i-1:i];
      }));
    case 'compounds':{
      const info=x=>a.slips.find(q=>q.mark===x.label);
      return paths(o,o.length,(x,row)=>{
        const slip=info(x);
        if((!slip.right)!==(row.length===o.length-1))return false;
        return !row.length?!slip.left:z.index.includes(info(row.at(-1)).right+slip.left);
      });
    }
    case 'punchcard':{
      const rows=z.flip?z.strips.slice().reverse():z.strips;
      const word=rows[0].map((_,i)=>a.chart.find(q=>eq(q.dots,rows.map(row=>row[i]))).letter);
      return match(z.back?word.reverse():word);
    }
    default:throw Error('Unknown print legend');
  }
}
