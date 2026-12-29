import assert from 'node:assert/strict';
import test from 'node:test';
import {nextRoll} from '../public/shuffle.js';
import {conversation,local} from '../engine/fiction/conversation.js';
import {rotation,venueFor} from '../engine/third/deal.js';
import {venues} from '../engine/second/catalog.js';
import {themes} from '../engine/fiction/casting.js';
import {generate} from '../engine/generate.js';
import {compose,illustrate} from '../engine/fiction/story.js';
import {invitation} from '../engine/fiction/bills.js';
import {begin,view} from '../engine/quiet.js';
import {incidents} from '../engine/second/incidents.js';
import {witnesses} from '../engine/third/witnesses.js';
import {repairs} from '../engine/third/repairs.js';

function desk(step,deck='0'){
  const items=new Map([['puzzle:variety',deck+step.toString(36).padStart(3,'0').toUpperCase()]]);
  return {localStorage:{getItem:k=>items.get(k),setItem:(k,v)=>items.set(k,v)},
    crypto:{getRandomValues:a=>a.fill(35)}};
}
test('new rolls separate exchanges on daily visits and in a fixed building',()=>{
  for(const [pinned,story] of [[true,'repair'],[true,'camera'],[false,'witness'],[false,'pressing']]){
    const env=desk(3897,'Z'),turns=[],used=new Set();
    for(let i=0;i<3907;i++){
      const seed=nextRoll(pinned,env);
      const band=pinned?7800:3900;
      assert(parseInt(seed.slice(-3),36)>=band&&parseInt(seed.slice(-3),36)<band+3900);
      assert.equal(rotation(seed).turn,(3897+i)%3900);
      const config={seed,v:'3',...(pinned?{venue:'radio'}:{})},venue=venueFor(config);
      const w={config,setting:{venue,story}};
      const t=conversation(w,{id:'guest',theme:'ink'});
      assert(!turns.slice(-4).includes(t),seed+' repeated');
      turns.push(t);
      used.add(t);
    }
    if(pinned)assert.equal(used.size,story==='camera'?10:8);
    else assert(used.size>=206);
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

test('the 300 local jobs have distinct public titles in the new programme and the cover matches the ending',()=>{
  const titles=new Set();
  for(const venue of venues)for(const [story,items] of [['repair',repairs],['witness',witnesses],['loan',incidents]]){
    const seed=nextRoll(true,desk(7));
    const title=items.get(venue.id).title;
    const setting={story,venue,title,date:'2 May 1949'};
    const card=invitation({setting,config:{v:'3',venue:venue.id,seed}});
    assert(!titles.has(card.title),card.title);
    titles.add(card.title);
    assert.equal(invitation({setting,config:{v:'3',seed:'F1234567890-Z000'}}).title,title);
  }
  const env=desk(84,'T');
  for(let i=0;i<12;i++){
    const world=generate({v:'3',seed:nextRoll(true,env),venue:'maps',level:'classic',length:'regular',kinds:['keys','maps','order']});
    if(world.setting.story!=='repair')continue;
    const s=begin(world),card=invitation(world);
    assert.equal(card.title,'The Village at Sea');
    assert.equal(illustrate(s,{game:view(s)}).game.case.title,card.title);
    s.closed=true;
    const end=illustrate(s,{game:view(s)});
    assert.equal(end.game.ending.headline,card.title);
    assert.equal(end.game.case.title,card.title);
    return;
  }
  assert.fail('The local restoration did not come up in twelve rolls');
});
