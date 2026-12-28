import assert from 'node:assert/strict';
import test from 'node:test';
import {nextRoll} from '../public/shuffle.js';
import {slots,venueFor,episode,deal,rotation} from '../engine/third/deal.js';
import {random,range} from '../engine/random.js';
import {KINDS} from '../engine/settings.js';
import {categories} from '../engine/layout.js';

const roll=(i,key=0,fixed=false)=>(fixed?'F':'A')+'ABCDEF0101-'+key.toString(36).toUpperCase()+
  i.toString(36).padStart(3,'0').toUpperCase();
const kinds=Object.keys(KINDS);

test('fresh rolls keep only a small counter and survive reload or unavailable storage',()=>{
  const writes=new Map(),localStorage={setItem:(k,v)=>writes.set(k,v),getItem:k=>writes.get(k)};
  const env={crypto:globalThis.crypto,localStorage};
  const first=nextRoll(false,env),second=nextRoll(false,env);
  assert.match(first,/^A[A-F0-9]{10}-[A-Z0-9]{4}$/);
  assert.notEqual(first.slice(1,11),second.slice(1,11));
  assert.equal(rotation(first).deck,rotation(second).deck);
  assert.equal((rotation(first).turn+1)%3900,rotation(second).turn);
  assert.deepEqual([...writes.keys()],['puzzle:variety']);
  assert.equal(writes.get('puzzle:variety').length,4);
  const blocked={crypto:env.crypto,get localStorage(){throw Error('No storage');}};
  assert.equal((rotation(second).turn+1)%3900,rotation(nextRoll(false,blocked)).turn);
  for(const bad of ['undefined','hello','-1','0.13','AAAAA']){
    writes.set('puzzle:variety',bad);
    assert.match(nextRoll(true,env),/^F[A-F0-9]{10}-[A-Z0-9]{4}$/);
  }
});

test('all 36 rotations visit 100 sites before repeating and change the returning story',()=>{
  for(let j=0;j<36;j++){
    const batch=range(200).map(i=>({seed:roll((i+3801)%3900,j)}));
    const sites=batch.map(c=>venueFor(c)),plots=batch.map(c=>episode(c));
    assert.equal(new Set(sites.slice(0,100)).size,100);
    assert.equal(new Set(sites.slice(0,10).map(a=>a.family)).size,10);
    for(let i=0;i<100;i++){
      assert.equal(sites[i].id,sites[i+100].id);
      assert.notEqual(plots[i],plots[i+100]);assert.notEqual(plots[i],plots[i+1]);
      assert.equal(venueFor({...batch[i],venue:'chess'}).id,'chess');
    }
    for(let i=0;i<39;i++){
      assert.notEqual(episode({seed:roll(i,j)}),episode({seed:roll(i+100,j)}));
    }
    assert.equal(new Set(range(12).map(i=>episode({seed:roll(i,j,true)}))).size,12);
  }
});

test('slot rotations are balanced, disjoint between draws and close over the browser counter',()=>{
  for(let width=1;width<=6;width++){
    const period=width===1?13:width===2?78:130;
    const visits=Array(13).fill(0),hands=new Set();
    for(let turn=0;turn<3900;turn++){
      const row=slots(width,turn),next=slots(width,(turn+1)%3900);
      assert.equal(row.length,width);assert.equal(new Set(row).size,width);
      assert(!row.some(x=>next.includes(x)));
      assert.deepEqual(row,slots(width,turn%period));
      row.forEach(i=>visits[i]++);
      hands.add(row.slice().sort().join('+'));
    }
    assert.equal(hands.size,period);
    assert(visits.every(n=>n===300*width));
  }
});

test('small selections rotate partners across categories without repeating an adjacent rule',()=>{
  for(const width of [1,2]){
    const period=width===1?130:156,visited=new Set();
    for(let turn=0;turn<3900;turn++){
      const pair=[];
      for(let lane=0;lane<8;lane++){
        const group=slots(width,turn,lane);
        assert(!group.some(x=>slots(width,(turn+1)%3900,lane).includes(x)));
        if(lane<2)pair.push(group.sort().join(','));
      }
      visited.add(pair.join('/'));
    }
    assert.equal(visited.size,period);
  }
});

test('the dealer avoids an immediate repeat for all mixes wherever the pack allows',()=>{
  const pack=Object.fromEntries(kinds.map(k=>[k,Object.fromEntries(range(13).map(i=>[k+i,1]))]));
  for(let flag=1;flag<256;flag++)for(const size of [3,6,10]){
    const selected=kinds.filter((_,i)=>flag>>i&1),length=Math.max(size,selected.length);
    const coverage=new Set();
    let previous;
    for(let i=0;i<15;i++){
      const seed=roll((i+3895)%3900,flag%36),r=random('run/'+flag+'/'+seed);
      const seq=categories(r,selected,length);
      const modes=deal({kinds:selected,seed},seq,pack,r);
      assert.equal(modes.length,length);assert.equal(new Set(modes).size,length);
      assert(modes.every((mode,j)=>mode.startsWith(seq[j])));
      if(previous){
        const overlap=modes.filter(x=>previous.includes(x));
        assert.equal(overlap.length,length>6&&selected.length===1?7:0);
        assert.notEqual(modes[0],previous[0]);
      }
      previous=modes;modes.forEach(x=>coverage.add(x));
    }
    if(selected.length===1)assert.equal(coverage.size,13);
  }
});
