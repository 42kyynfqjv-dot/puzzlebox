import {ids,choices,check,panels,joined,paths,sets,eq} from './judge.js';
export function readKeys(b){
  const [a,z]=panels(b),o=b.options;
  switch(b.mode){
    case 'pins':{
      const stack=joined(a.values,z.values);
      return choices(o,k=>stack.length===k.teeth.length&&stack.every((pin,j)=>
        pin+k.teeth[b.rear?stack.length-1-j:j]===4));
    }
    case 'aperture':{
      check(a.bars.length===b.w*3&&z.bars.length===a.bars.length);
      const clear=ids(a.bars).map((i)=>{
        const peer=b.reversed?i+b.w-1-2*(i%b.w):i;
        return !(a.bars[i]||z.bars[peer]);
      });
      return choices(o,k=>k.metal.length===clear.length&&k.metal.every((solid,i)=>!solid||clear[i]));
    }
    case 'floret':{
      const stamp=joined(a.values,z.values);
      const line=(b.reverse?stamp.reverse():stamp).join('');
      return choices(o,k=>k.rim.length===stamp.length&&(line+line).includes(k.rim.join('')));
    }
    case 'ringline':{
      const edges=a.links.concat(z.links).map(x=>x.back?x.pair.slice().reverse():x.pair);
      check(edges.length===o.length-1&&b.count===o.length);
      return paths(o,b.count,(k,p)=>!p.length||edges.some(([first,last])=>
        first===p.at(-1).label&&last===k.label),p=>edges.every(([x,y])=>
        p.findIndex(k=>k.label===y)===p.findIndex(k=>k.label===x)+1));
    }
    case 'boltbank':{
      const initial=joined(a.values,z.values);
      check(o.every(k=>k.flips.length===initial.length));
      return sets(o,keys=>initial.every((v,i)=>(keys.filter(k=>k.flips[i]).length+v)%2===0));
    }
    case 'keytrail':{
      const stored=new Map(a.stored.map(x=>[x.key,x.inside]));
      const opens=new Map(z.locks.map(x=>[x.key,x.locks]));
      check(stored.size===o.length&&opens.size===o.length);
      return paths(o,b.count,(k,p)=>!p.length?stored.get(k.label)===a.start:
        opens.get(p.at(-1).label).includes(stored.get(k.label)),
        p=>opens.get(p.at(-1).label).includes(z.finish));
    }
    case 'keywheel':{
      const inner=b.back?z.inner.slice().reverse():z.inner.slice(),outer=a.outer;
      check(inner.length===outer.length&&outer.includes(a.peg)&&inner.includes(z.anchor)&&outer.includes(a.target));
      while(inner[0]!==z.anchor)inner.push(inner.shift());
      const offset=outer.indexOf(a.peg);
      return choices(o,k=>outer[(offset+inner.indexOf(k.label))%outer.length]===a.target);
    }
    default:throw Error('Unrecognised lock');
  }
}
