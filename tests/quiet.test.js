import test from 'node:test';
import assert from 'node:assert/strict';
import {generate} from '../engine/generate.js';
import {begin,view,play} from '../engine/quiet.js';
import {replay} from './explorer.js';
import {KINDS} from '../engine/settings.js';

const original={v:'1',seed:'CLOAK-59',level:'expert',length:'regular',kinds:['order']};
const keyPattern=/^(missing|source|targetRoom|station|ready|passAt|remaining|available|playable|expected|solution|truth|hints|hintCount|used|prompt|gives|need|fromRoom|nextRoom|journal|recovery|foundAt|correct|answer|isPuzzle)$/;
function screen(obj){
  if(!obj||typeof obj!=='object')return;
  for(const [k,v] of Object.entries(obj)){
    assert(!keyPattern.test(k),'spoiler field '+k);
    screen(v);
  }
}
const act=(s,cmd,extra={})=>play(s,{cmd,revision:s.revision,...extra});

test('CLOAK-59 does not advertise the Crank pin or direct a player to the Cloakroom',()=>{
  const s=begin(generate(original));
  assert.equal(s.world.items.find(x=>x.id==='f48').label,'Crank pin');
  const initial=view(s);
  assert.deepEqual(initial.spots.map(q=>q.name),['Brass housing','Counter bell','Shutters']);
  assert(!JSON.stringify(initial).includes('Crank pin'));
  const id=initial.spots.find(q=>q.name==='Brass housing').id;
  const {game}=act(s,'inspect',{id});
  assert.equal(game.focus.detail,'A bare spindle turns inside the casing.');
  assert.doesNotMatch(JSON.stringify(game.focus),/Crank pin|Hand-cranked|Cloakroom|Look around|go to|try the|needs evidence/i);
  screen(game);
  assert.throws(()=>act(s,'try',{id,choice:[0]}));
  assert.deepEqual(act(s,'journal').event.leaves,[]);
  const other=s.world.items.find(x=>x.id==='f48');
  const alias=s.display.listing.get(other.id).id;
  for(const cmd of ['take','read','place','inspect'])assert.throws(()=>act(s,cmd,{id:alias}));
  assert.throws(()=>act(s,'recover'));
});
test('an explicit hint is one event, the last level needs separate confirmation',()=>{
  const s=begin(generate(original));
  const id=view(s).spots.find(q=>q.name==='Shutters').id;
  act(s,'inspect',{id});
  assert.throws(()=>act(s,'hint',{step:2}));
  const one=act(s,'hint',{step:1}).event;
  assert.doesNotMatch(one.text,/Cloakroom|Crank pin|Look around/);
  assert.throws(()=>act(s,'hint',{step:3,confirm:true}));
  act(s,'hint',{step:2});
  assert.throws(()=>act(s,'hint',{step:3}));
  const last=act(s,'hint',{step:3,confirm:true}).event;
  assert(last.text.length>1);
  for(const result of [act(s,'resume'),act(s,'journal'),act(s,'back')])
    assert(!JSON.stringify(result).includes(last.text));
});

test('only deliberate examination discloses facts, and public screens are sufficient',()=>{
  const modes=new Set();
  for(let i=0;i<330;i++){
    const kinds=i%9<8?[Object.keys(KINDS)[i%9]]:Object.keys(KINDS);
    const config={v:i%5?'2':'1',kinds,level:['gentle','expert','classic'][i%3],
      length:['long','regular','short'][(i>>2)%3],seed:'NEW-'+i};
    const s=begin(generate(config)),opening=view(s),other=begin(generate(config));
    assert.deepEqual(opening,view(other));
    const copy=structuredClone(opening);
    assert(!opening.focus&&!opening.inventory.length);
    opening.spots.forEach((q,i)=>{
      assert.deepEqual(Object.keys(q),['id','name','skin','slot']);
      assert.equal(q.slot,i);
    });
    opening.rooms.forEach(q=>assert.deepEqual(Object.keys(q),['id','name','x','y','z','doors']));
    const result=replay(opening,a=>play(s,a),(move,rsp)=>{
      if(rsp.error)return;
      const {game}=rsp;
      screen(game);
      assert.doesNotMatch(JSON.stringify(game),/Look around ·|Follow the labels|Needs evidence/);
      for(const x of game.inventory)assert.deepEqual(Object.keys(x),['id','name','skin']);
      const b=game.focus?.board;
      if(b&&['dust','hollow','rake'].includes(b.mode)&&!['sample','try'].includes(move.cmd)){
        for(const x of b.options)assert(!x.sound&&!x.details&&(!x.cuts||x.cuts.every(a=>!a)));
      }
    });
    assert.deepEqual(view(other),copy);
    assert.equal(result.modes.length,s.world.puzzles.length);
    result.modes.forEach(m=>modes.add(m));
    assert(result.game.ending.returnText);
    assert.throws(()=>act(s,'recover'));
  }
  assert.equal(modes.size,55);
});
