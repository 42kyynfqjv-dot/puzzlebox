import test from 'node:test';
import assert from 'node:assert/strict';
import {exhibits} from '../engine/fiction/exhibits.js';
import {visits} from '../engine/fiction/visits.js';
import {visiting} from '../engine/fiction/recovery.js';
import {witnesses} from '../engine/third/witnesses.js';
import {parts} from '../engine/fiction/parts.js';
import {medallion} from '../public/medallion.js';
import {repairs} from '../engine/third/repairs.js';

test('each local part, exhibit and travelling event gets its own bounded drawing',()=>{
  const drawings=new Set();
  for(const [catalogue,jobs] of [[parts,repairs],[exhibits,witnesses],[visits,visiting]]){
    assert.deepEqual(new Set(Object.keys(catalogue)),new Set(jobs.keys()));
    for(const site of jobs.keys()){
      const art=catalogue[site];
      assert(Array.isArray(art),site);
      const mark=medallion(art);
      assert.match(mark,/class="intaglio"/);
      assert(!drawings.has(mark),site);
      assert(Buffer.byteLength(JSON.stringify(art))<4096,site);
      assert.doesNotMatch(mark,/undefined|NaN|Infinity|<script|onclick|href=|<text/);
      drawings.add(mark);
    }
  }
  assert.equal(drawings.size,208);
});

test('a damaged or unknown printing plate cannot add markup to the closing scene',()=>{
  for(const data of [null,undefined,[],[[]],['bad'],[['constructor','M2 3']], [['ink','M2"><script>']],
    [['ivory','M4 7" fill="red']],Array(71).fill(['gold','M1 2']),[['gold','M'+'0'.repeat(2000)]]]){
    assert.equal(medallion(data),'');
  }
});
