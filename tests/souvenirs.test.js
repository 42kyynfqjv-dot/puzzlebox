import assert from 'node:assert/strict';
import test from 'node:test';
import {visits} from '../engine/fiction/visits.js';
import {diary} from '../engine/programme/index.js';
import {souvenir} from '../engine/programme/souvenirs.js';
import {venues} from '../engine/second/catalog.js';
import {medallion} from '../public/medallion.js';

test('each of five gestures produces the right picture for all five hundred subjects',()=>{
  const proof=new Set();
  for(const story of ['miniature','lantern','pressing','capsule','curtain']){
    const fallback=visits[story];
    assert.strictEqual(souvenir({story},fallback),fallback);
    for(const site of venues)for(const show of diary(site.id)){
      const q=souvenir({story,show},fallback);
      assert(q!==fallback&&q.length<=70);
      const colours={blue:'blue',green:'leaf',red:'red',silver:'steel',white:'ivory'};
      const colour=colours[show.piece.split(' ')[0]];
      if(colour&&story!=='pressing')assert(q.some(([ink])=>ink===colour),show.piece);
      const again=diary(site.id,true)[show.slot];
      assert.deepEqual(souvenir({story,show:again},fallback),q);
      const html=medallion(q);
      assert(html&&!proof.has(html),show.piece);
      proof.add(html);
      assert(Buffer.byteLength(JSON.stringify(q))<4096);
      assert.doesNotMatch(html,/undefined|NaN|Infinity|<script|onclick|href=|<text/);
    }
  }
  assert.equal(proof.size,2500);
  const show=diary('radio')[0];
  for(const story of ['camera','medal','photograph','__proto__','constructor']){
    const fallback=visits[story];
    assert.strictEqual(souvenir({story,show},fallback),fallback);
  }
  assert.throws(()=>souvenir({story:'lantern',show:{piece:'Something else'}}));
});
