import assert from 'node:assert/strict';
import test from 'node:test';
import {diary} from '../engine/programme/index.js';
import {venues} from '../engine/second/catalog.js';
import {engraving} from '../engine/programme/woodcuts.js';
import {press} from '../engine/programme/press.js';
import {woodcut} from '../public/woodcut.js';
import {afterword} from '../public/chapters.js';

test('every exhibit uses its own immutable three-pass drawing on both visits',()=>{
  const proofs=new Set();
  for(const v of venues){
    const again=diary(v.id,true);
    for(const {slot,piece,coda} of diary(v.id)){
      const layers=engraving(piece);
      assert(Object.isFrozen(layers));
      assert.equal(layers.length,3);
      assert.strictEqual(layers,engraving(again[slot].piece));
      assert.notEqual(coda,again[slot].coda);
      const markup=woodcut(layers);
      assert.equal(markup.match(/<path /g)?.length,3);
      assert.match(markup,/aria-hidden="true"/);
      assert(!markup.includes(piece));
      for(const layer of layers){
        assert.match(layer,/^M[0-9MmLlHhVvZzQqTtAaCsSc,. -]+$/);
        assert(layer.length<=1300&&markup.includes('d="'+layer+'"'));
      }
      assert(!proofs.has(markup),piece);
      proofs.add(markup);
    }
  }
  assert.equal(proofs.size,500);
  for(const bad of [null,'','lost luggage','__proto__'])assert.throws(()=>engraving(bad));
});

test('a broken plate cannot introduce markup or remove the report',()=>{
  const draw='M4 4H9V9Z';
  const rows=Array.from({length:50},(_,i)=>[i,draw,draw,draw].join('|'));
  assert.throws(()=>press([rows.slice(0,49).join('\n')]));
  assert.throws(()=>press([rows.join('\n'),rows.join('\n')]));
  for(const invalid of ['@0,1,2','@1,2,64','@1,2','M1 2" onload="x','M'+'3'.repeat(1300)]){
    assert.throws(()=>press([[...rows.slice(0,49),'last|'+invalid+'|'+draw+'|'+draw].join('\n')]));
  }
  for(const art of [undefined,[],[draw],{},[draw,4,draw],[draw,null,draw],[draw,draw,draw,'extra'],
    [draw,draw,'M'+'3'.repeat(1300)],[draw,draw,'M1 1"/><script>bad</script>']]){
    assert.equal(woodcut(art),'');
    const cutting={headline:'A benefit',caption:'Piano',text:'The concert ran late.',art};
    const game={case:{place:'Concert Hall',site:'radio'},story:{},ending:{cutting}};
    assert.equal(afterword(game),'');
    game.story.coda='The last song.';
    const html=afterword(game);
    assert(!html.includes('<script>')&&!html.includes('woodcut'));
    assert(html.includes('postmark')&&html.includes(cutting.text));
  }
});
