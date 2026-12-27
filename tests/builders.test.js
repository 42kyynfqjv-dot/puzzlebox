import test from 'node:test';
import assert from 'node:assert/strict';
import {random} from '../engine/random.js';
import {dependencies} from '../engine/layout.js';
import {venues} from '../engine/second/catalog.js';
import {commission,simulate} from '../engine/second/history.js';
import {arrange} from '../engine/second/building.js';
import {metalwork} from '../engine/second/hardware.js';
import {solve} from '../engine/solve.js';
import {isTrail} from '../engine/second/read.js';

function trial(factories){
  for(const [mode,make] of Object.entries(factories))test('Public evidence and replay / '+mode,()=>{
    const r=random('bench-tests/'+mode);
    for(const d of [0,1,2]){
      let accepted=0;
      for(let j=0;j<90;j++){
        const n=[3,6,10][j%3],v=venues[j],s=commission(r,v,d,true);
        const parents=dependencies(r,n,d),plan=arrange(r,v,parents,d);
        const h=simulate(r,s,plan,parents);
        const context={r,d,index:0,variant:j,event:h.events.at(-1),kind:'objects',mode,
          rooms:plan.rooms,setting:s,history:h,links:[{type:'reward',index:0},{type:'reward',index:1}]};
        const made=make(context);
        if(!made)continue;
        assert.equal(made.pieces.length,2);
        assert(made.pieces.every(p=>p.facts.length));
        const surface=structuredClone({...made.board,facts:made.pieces.flatMap(x=>x.facts)});
        const answers=solve(surface);
        if(answers.length!==1)continue;
        const answer=answers[0];
        if(surface.selection==='trail'){
          assert(isTrail(surface,answer)&&isTrail(surface,made.expected));
          for(const wrong of [[],null,[-1],[1.2],['0'],Array(49).fill(0)])
            assert(!isTrail(surface,wrong));
          if(answer.length!==made.expected.length)continue;
        }
        assert.deepEqual(answer,made.expected,mode);
        accepted++;
      }
      assert(accepted>=24,'too many redraws '+mode+' '+d+' '+accepted);
    }
  });
}
trial(metalwork);

import {paperMap} from '../engine/second/paper-map.js';
trial(paperMap);

import {motion} from '../engine/second/motion.js';
trial(motion);

import {reasoning} from '../engine/second/accounts.js';
trial(reasoning);

import {finales} from '../engine/second/finale.js';
trial(finales);
