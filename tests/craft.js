import assert from 'node:assert/strict';
import test from 'node:test';
import {random,range} from '../engine/random.js';

export function example(kind,mode,make,read,d,i){
  const seed=[kind,mode,d,i].join('/');
  const r=random(seed),people=['June','Lin','Alf','Bea','Dawn'].slice(0,3+d);
  const setting={people:people.map((name,j)=>({name,job:['clerk','painter','curator','baker','printer'][j]}))};
  const event={actor:r.pick(people),at:'Main Office',summary:{time:'12:15',quote:'I put a piece of felt in with the parcel before tying it up.'}};
  const links=range(i%3).map(index=>({type:'reward',index}));
  for(let attempts=1;attempts<=32;attempts++){
    const kit=make({r,d,kind,mode,links,event,setting,variant:i%5});
    if(!kit)continue;
    const {board,pieces,expected,hints}=kit;
    const facts=pieces.flatMap(a=>a.facts).reverse();
    const full={...board,facts};
    const before=JSON.stringify(full);
    const solutions=read(full);
    assert.equal(JSON.stringify(full),before,'reader modified '+seed);
    if(solutions.length!==1)continue;
    assert.deepEqual(solutions[0],expected,seed);
    assert(!/undefined|NaN|\[object Object\]/.test(before),seed);
    assert(expected.every(j=>j>=0&&j<board.options.length),seed);
    assert.equal(expected.length,new Set(expected).size);
    assert.equal(new Set(board.options.map(q=>q.label)).size,board.options.length);
    assert(hints.length===3&&hints.every(Boolean));
    assert.equal(pieces.length,Math.max(1,links.length));
    assert(pieces.every(q=>q.facts.length));
    return {full,expected,attempts};
  }
  throw Error('Exhausted the construction budget on '+seed);
}

export function exercise(kind,group,read,custom){
  for(const [mode,make] of Object.entries(group)){
    test('workshop / '+kind+' / '+mode,()=>{
      const results=new Set(),evidence=new Set();
      for(let d=0;d<3;d++)for(let i=0;i<40;i++){
        const {full,expected}=example(kind,mode,make,read,d,i);
        results.add(expected.map(k=>full.options[k].label).join('/'));
        evidence.add(JSON.stringify(full.facts));
        if(!i){
          const bad={...full,facts:full.facts.slice(1)};
          assert.throws(()=>read(bad));
          custom?.(full,expected);
        }
      }
      assert(results.size>=3,mode+' has a fixed result');
      assert(evidence.size>=18,mode+' has too little variation');
    });
  }
}
