import test from 'node:test';
import assert from 'node:assert/strict';
import {parts} from '../engine/fiction/parts.js';
import {medallion} from '../public/medallion.js';
import {repairs} from '../engine/third/repairs.js';

test('the print shop makes a bounded, different drawing of each fitted part',()=>{
  assert.equal(typeof parts,'object');
  const drawings=new Set();
  for(const site of repairs.keys()){
    const art=parts[site];
    assert(Array.isArray(art),site);
    const mark=medallion(art);
    assert.match(mark,/class="intaglio"/);
    assert(!drawings.has(mark),site);
    assert(Buffer.byteLength(JSON.stringify(art))<4096,site);
    assert.doesNotMatch(mark,/undefined|NaN|Infinity|<script|onclick|href=|<text/);
    drawings.add(mark);
  }
  assert.equal(drawings.size,100);
});

test('a damaged or unknown printing plate cannot add markup to the closing scene',()=>{
  for(const data of [null,undefined,[],[[]],['bad'],[['constructor','M2 3']], [['ink','M2"><script>']],
    [['ivory','M4 7" fill="red']],Array(71).fill(['gold','M1 2']),[['gold','M'+'0'.repeat(2000)]]]){
    assert.equal(medallion(data),'');
  }
});
