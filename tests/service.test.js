import {test} from 'node:test';
import assert from 'node:assert/strict';
import {KINDS} from '../engine/settings.js';
import {generate} from '../engine/generate.js';
import {desks} from '../engine/second/handling.js';
import {counter,countersByName,bays,seat} from '../engine/third/service.js';

import {fieldFace} from '../engine/third/tables.js';
import {surfaceArt} from '../public/objects.js';

test('each piece of field equipment has its own silhouette before inspection',()=>{
  const paths=new Set();
  for(const mode of countersByName.keys()){
    const [skin,name]=fieldFace(mode);
    const art=surfaceArt({skin,name});
    assert.equal(art,surfaceArt({name}));
    assert.doesNotMatch(art,/undefined|NaN|<text|<title|<script|href=/);
    assert(!paths.has(art),name);
    paths.add(art);
  }
  assert.equal(paths.size,59);
});

const rating=/\b(gore|corpse|murder\w*|dead|blood\w*|kill\w*|naked|nude|porn\w*|sexual\w*|gun|weapon\w*|stab\w*|shoot\w*|horror|violent|die[ds]?|knife|rifle|frighten\w*)\b/i;
test('each counter has a reason to make a record and a physical return',()=>{
  const modes=[...desks.keys(),...countersByName.keys()],used=new Set();
  assert.equal(modes.length,108);
  for(const mode of modes){
    const q=counter(mode,desks);
    for(const k of ['work','appearance','opens','trace','record','fixture']){
      assert(q[k]&&q[k].trim()===q[k],mode+'/'+k);
      assert.doesNotMatch(q[k],rating);
      assert.doesNotMatch(q[k],/undefined|@|look around|your next|you need to|go to the/i);
    }
    assert(!used.has(q.work));used.add(q.work);
  }
});
test('the counter assignment preserves the hand and seats storage ahead of loose samples',()=>{
  const kinds=['words','objects','keys','numbers'];
  const deck=['punchcard','lining','keytrail','connections'].map(mode=>({mode}));
  const plan={positions:[0,1,2,3],rooms:['reception','workshop','stores','glass'].map(look=>({look}))};
  seat(deck,kinds,plan,{mission:{}});
  assert.deepEqual(deck.map(x=>x.mode),['connections','punchcard','keytrail','lining']);
  assert.deepEqual(kinds,['numbers','words','keys','objects']);
  const cfg={v:'3',kinds:Object.keys(KINDS),level:'classic',length:'long'};
  let cases=0;
  for(let i=0;i<60;i++){
    const w=generate({...cfg,seed:'CAPACITY-'+i});
    if(!w.setting.mission||!w.puzzles.some(p=>bays.has(p.board.mode)))continue;
    assert(bays.has(w.puzzles.at(-1).board.mode));cases++;
  }
  assert(cases>16);
});
