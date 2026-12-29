import assert from 'node:assert/strict';
import test from 'node:test';
import {nextRoll} from '../public/shuffle.js';
import {conversation,local} from '../engine/fiction/conversation.js';
import {rotation} from '../engine/third/deal.js';
import {venues} from '../engine/second/catalog.js';
import {themes} from '../engine/fiction/casting.js';
import {generate} from '../engine/generate.js';
import {compose} from '../engine/fiction/story.js';

function desk(step,deck='0'){
  const items=new Map([['puzzle:variety',deck+step.toString(36).padStart(3,'0').toUpperCase()]]);
  return {localStorage:{getItem:k=>items.get(k),setItem:(k,v)=>items.set(k,v)},
    crypto:{getRandomValues:a=>a.fill(35)}};
}
test('new rolls separate exchanges even when the interest, building and commission stay the same',()=>{
  for(const [pinned,story] of [[true,'repair'],[true,'camera'],[false,'witness'],[false,'pressing']]){
    const env=desk(3897,'Z'),venue={id:'radio'},turns=[],used=new Set();
    for(let i=0;i<3907;i++){
      const seed=nextRoll(pinned,env);
      assert(parseInt(seed.slice(-3),36)>=3900&&parseInt(seed.slice(-3),36)<7800);
      assert.equal(rotation(seed).turn,(3897+i)%3900);
      const config={seed,v:'3',...(pinned?{venue:venue.id}:{})};
      const w={config,setting:{venue,story}};
      const t=conversation(w,{id:'guest',theme:'ink'});
      assert(!turns.slice(-4).includes(t),seed+' repeated');
      turns.push(t);
      used.add(t);
    }
    assert.equal(used.size,story==='camera'||story==='pressing'?10:8);
    assert.deepEqual(turns.slice(0,7),turns.slice(3900));
  }
});
test('both local scenes play at every pinned address, with no consecutive repeat across all 36 decks',()=>{
  for(const [i,venue] of venues.entries()){
    const env=desk(3892,(i%36).toString(36).toUpperCase());
    const seen=new Set(),recent=[];
    for(let j=0;j<26;j++){
      const seed=nextRoll(true,env);
      const config={seed,v:'3',venue:venue.id},setting={venue,story:['capsule','camera','repair'][j%3]};
      const actor={id:'guest',theme:themes[j%themes.length]};
      const t=conversation({config,setting},actor);
      assert(!recent.slice(-4).includes(t));
      recent.push(t);
      if(j<13&&local.get(venue.id).includes(t))seen.add(t);
    }
    assert.equal(seen.size,2,venue.name);
  }
});
test('the radio link and the first serial band retain the same visitor and dialogue',()=>{
  const actor={id:'radio',theme:'ink'};
  const w=generate({v:'3',venue:'radio',seed:'9055C704B6',kinds:['keys','maps','order'],level:'classic',length:'regular'});
  const {sequence}=compose(w);
  assert.match(sequence.get(1),/biscuit/);
  assert.match(sequence.get(3),/picnic basket/);
  assert.match(sequence.get(4),/enormous bite/);
  const old={v:'3',seed:'F2323232323-Z000',venue:'radio'};
  const setting={venue:w.setting.venue,story:'repair'};
  for(let i=0;i<120;i++){
    const seed=old.seed.slice(0,-3)+i.toString(36).padStart(3,'0').toUpperCase();
    const pair=conversation({config:{...old,seed},setting},actor);
    assert.notEqual(pair,local.get('radio')[1]);
  }
});
