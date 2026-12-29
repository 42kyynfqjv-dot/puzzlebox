import assert from 'node:assert/strict';
import test from 'node:test';
import {bag,read,examine} from '../public/desk.js';
import {surfaceArt} from '../public/objects.js';

const first={id:'x143',name:'Brass tags',skin:'paper'};
const last={id:'x296',name:'Brass tags',skin:'paper'};
const key={id:'x428',name:'Staff pass',skin:'pass'};
const cut={ink:'russet',material:'brass',edge:[0,1,0,1,2,1,2]};
const opened={...last,text:'I signed the return.',cut};

test('only the duplicates already in the bag get a position, including on the opened paper',()=>{
  const single={inventory:[first,key]};
  assert.doesNotMatch(bag(single),/bag-position|of 2 in bag/);
  const game={inventory:[first,key,last]};
  const html=bag(game);
  assert.equal((html.match(/bag-position/g)||[]).length,2);
  assert.match(html,/Brass tags[^]*1 of 2 in bag[^]*Staff pass[^]*Brass tags[^]*2 of 2 in bag/);
  assert.match(read(opened,game),/2 of 2 in bag/);
  assert.doesNotMatch(read(opened,{inventory:[key,last]}),/of 2 in bag/);
  assert.doesNotMatch(bag(single),/bag-position|of 2 in bag/);
});

test('two items with the same name are distinguishable before pickup without counting anything else',()=>{
  const focus={name:'Blotting pad',skin:'rail'};
  const second={...key,id:'x249'};
  const look=inside=>examine({config:{v:'1'},inventory:[last],focus:{...focus,inside}});
  const pair=look([key,first,second]);
  assert.equal((pair.match(/bag-position/g)||[]).length,2);
  assert.match(pair,/Staff pass[^]*1 of 2[^]*Brass tags[^]*Staff pass[^]*2 of 2/);
  assert.doesNotMatch(pair,/in bag|of 3/);
  assert.doesNotMatch(look([first,key]),/bag-position|of 2/);
});

test('the work surface is folded away, never tests the fit and only repeats an inspected object',()=>{
  const base={inventory:[last]};
  const focus={name:'Sample case',cut,detail:'A private note',inside:[{name:'Third packet'}]};
  assert.doesNotMatch(read(opened,base),/Work surface|Sample case/);
  const plays=[opened,{...opened,cut:{...cut,edge:[2,2,2,2,0,1,0]}}];
  const shown=plays.map(p=>read(p,{...base,focus}));
  for(const face of shown){
    assert.match(face,/<details class="beside"><summary>Work surface<\/summary>/);
    assert.doesNotMatch(face,/A private note|Third packet|matches|belongs|where to look|data-fit/i);
    assert.match(face,/Sample case/);
  }
  assert.equal(shown[0].split('<article')[0],shown[1].split('<article')[0]);
  assert.doesNotMatch(read(opened,base),/Work surface/);
});

test('floor model and collected brass and wax have individual drawings without puzzle data',()=>{
  const model={name:'Floor polish',skin:'rail'},described={...model,detail:'A little cupboard.'};
  const pictures=[model,{...model,model:true},first,{name:'Wax impression',skin:'paper'}].map(surfaceArt);
  assert.equal(new Set(pictures).size,4);
  for(const svg of pictures)assert.doesNotMatch(svg,/NaN|undefined|<text|data-do|href|answer/);
  assert(examine({config:{v:'3'},focus:described}).includes(pictures[1]));
  assert(examine({config:{v:'2'},focus:described}).includes(pictures[0]));
});
