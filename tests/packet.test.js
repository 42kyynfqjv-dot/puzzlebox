import test from 'node:test';
import assert from 'node:assert/strict';
import {generate} from '../engine/generate.js';
import {KINDS} from '../engine/settings.js';
import {begin,play,view} from '../engine/quiet.js';
import {replay} from './explorer.js';

test('Shuttle Mill distinguishes a print overlay from the weighbridge slip',()=>{
  const config={v:'2',kinds:['order','numbers','words'],level:'expert',length:'short',seed:'MAPLECRATE'};
  const world=generate(config),s=begin(world);
  assert.equal(world.setting.venue.id,'loom');
  assert.deepEqual(world.items.filter(x=>x.type!=='pass').map(x=>x.label),['Proof and overlay','Weighbridge slip']);
  const shows=new Set();
  const result=replay(view(s),q=>play(s,q),(a,rsp)=>{
    if(a.cmd==='read')shows.add(rsp.event.paper.name);
  });
  assert(shows.has('Proof and overlay')&&shows.has('Weighbridge slip'));
  assert.deepEqual(result.modes,['tubes','stencil','freight']);
  assert(result.game.ending);
});

test('all filing packets have physical names and cart measurements include the chassis',()=>{
  const types=new Set(),seen=new Set(),kinds=Object.keys(KINDS);
  for(let i=0;i<240;i++){
    const config={v:'2',kinds:i%9===8?kinds:[kinds[i%9]],level:['gentle','classic','expert'][Math.floor(i/9)%3],
      seed:'find-'+i,length:'long'};
    const w=generate(config);
    const cartons=w.items.filter(x=>x.type!=='pass');
    for(const x of cartons){
      const tags=[...new Set(x.facts.map(q=>q.t))].sort();
      if(tags.length>1)types.add(tags.join('+'));
      assert(x.label&&x.label.length<=24);
      seen.add(w.puzzles[x.to].board.mode);
    }
    for(const [n,p] of w.puzzles.entries()){
      if(p.board.mode!=='freight')continue;
      const facts=p.local.concat(cartons.filter(x=>x.to===n).flatMap(x=>x.facts));
      const frame=facts.find(q=>q.t==='cart').tare;
      const loaded=facts.find(q=>q.t==='gross').load;
      assert(frame>=19&&frame<=31);
      assert.equal(loaded-frame,p.expected.reduce((kg,j)=>kg+p.board.options[j].weight,0));
    }
  }
  assert.equal(types.size,20);
  assert(seen.size>=45);
});

test('filing marks prove an earlier handoff without naming the next room',()=>{
  const materials=new Set();
  for(let i=0;i<120;i++){
    const w=generate({kinds:i%9===8?Object.keys(KINDS):[Object.keys(KINDS)[i%9]],seed:'FILING'+i,
      v:i%7?'2':'1',length:'long',level:['classic','expert','gentle'][i%3]});
    const s=begin(w),seen=new Set();
    const result=replay(view(s),q=>play(s,q),(move,rsp)=>{
      if(move.cmd!=='read')return;
      const p=rsp.event.paper;
      if(!p.cut)return;
      materials.add(p.cut.material);
      const k=s.display.internal.get(p.id);
      const target=w.items.find(x=>x.id===k);
      if(p.cut.material==='tear')assert.equal(w.puzzles[target.to].need.length,1);
      const dispatch=w.config.v==='2'&&w.history.trips.find(t=>t.packet===k);
      if(!dispatch){assert(!p.office);return;}
      seen.add(k);
      const src=w.history.events[dispatch.from];
      const o=p.office;
      assert.deepEqual(Object.keys(o).sort(),['at','by','ink','kind','paper','runner']);
      assert(o.by===src.actor&&o.runner===w.setting.courier&&o.ink===src.ink);
      assert.equal(o.paper,src.record);
      assert.equal(o.at.split(':').reduce((t,a)=>60*t+Number(a),0),dispatch.departure);
    });
    assert(result.game.ending);
    if(w.config.v==='2')assert.equal(seen.size,w.history.trips.length);
  }
  assert.deepEqual([...materials].sort(),['brass','punched','sewn','tear','wax']);
});
