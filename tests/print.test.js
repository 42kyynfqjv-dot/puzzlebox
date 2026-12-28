import test from 'node:test';
import assert from 'node:assert/strict';
import {example} from './craft.js';
import {readField} from '../engine/third/read.js';
import {puzzle,fresh,choose,evidence} from '../public/props.js';
import {study} from '../public/fieldwork.js';
import {keyshop} from '../engine/third/keyshop.js';
import {objects} from '../engine/third/objects.js';

import {paper} from '../engine/third/paper.js';
import {logic} from '../engine/third/logic.js';
import {maps} from '../engine/third/maps.js';
import {order} from '../engine/third/order.js';
import {words} from '../engine/third/words.js';
import {numbers} from '../engine/third/numbers.js';
const shops={keys:keyshop,objects,paper,logic,maps,order,words,numbers};
const bad=/undefined|NaN|Infinity|\[object Object\]|href="javascript|(?:data-|aria-)(answer|expected|solution)|look around|your next|where to look|you need to|go to the/i;
for(const [kind,modes] of Object.entries(shops))for(const [mode,make] of Object.entries(modes)){
  test('printed evidence / '+kind+' / '+mode,()=>{
    const images=new Set();
    for(let d=0;d<3;d++)for(let n=0;n<4;n++){
      const {full,expected}=example(kind,mode,make,readField,d,n);
      const {title,prompt,kind:family,...b}=full;
      assert.equal(family,kind);
      const state=fresh(b),name='Desk',focus={name,board:b};
      const before=JSON.stringify(b);
      for(const q of b.facts){
        const page=evidence({facts:[q],measure:b});
        assert.match(page,/class="fact /);
        assert.doesNotMatch(page,bad);
      }
      function check(ready){
        const form=study(b,state);
        assert(form?.body&&form?.title);
        const page=puzzle({},focus,state);
        assert.doesNotMatch(page,bad);
        assert.equal((page.match(/data-do="pick"/g)||[]).length,b.options.length);
        assert.equal((page.match(/data-do="pick"[^>]*aria-pressed="true"/g)||[]).length,state.choice.length);
        assert.equal(/data-do="submit"[^>]*disabled/.test(page),!ready);
        return page;
      }
      images.add(check(false));
      for(const j of expected)choose(b,state,j);
      assert.deepEqual(state.choice,expected);
      check(true);
      Object.assign(state,{covered:true,describe:true,flipped:true,rotation:1,offset:-1});
      check(true);
      assert.equal(before,JSON.stringify(b),'changed the actual evidence');
    }
    assert(images.size>=6);
  });
}
