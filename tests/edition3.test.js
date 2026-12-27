import assert from 'node:assert/strict';
import test from 'node:test';
import {generate} from '../engine/generate.js';
import {validate} from '../engine/validate.js';
import {KINDS,LENGTHS,LEVELS} from '../engine/settings.js';
import {begin,play,view} from '../engine/quiet.js';
import {exploreGame} from './explorer.js';
import {kindOf} from '../engine/third/read.js';

const kinds=Object.keys(KINDS),lengths=Object.keys(LENGTHS);
const config=(i,types=kinds)=>({v:'3',kinds:types,level:LEVELS[i%3],length:lengths[Math.floor(i/3)%3],
  seed:'A0123456789-T'+i.toString(36).padStart(3,'0').toUpperCase()});

function finish(w){
  const s=begin(w),opening=view(s),player=exploreGame(opening);
  assert(!opening.focus&&!opening.ending&&!opening.inventory.length);
  assert(opening.rooms.every(r=>Object.keys(r).length===6));
  assert(opening.spots.every(p=>Object.keys(p).length===4));
  let move=player.next();
  while(!move.done){
    const step=move.value;
    assert(!['hint','journal'].includes(step.cmd));
    let result;
    try{result=play(s,step);}catch(e){
      if(e.status!==409||step.cmd!=='go')throw e;
      result={error:'closed'};
    }
    move=player.next(structuredClone(result));
  }
  assert.equal(s.solved.size,w.puzzles.length);
  assert.equal(s.mistakes,0);
  const ending=move.value.game.ending;
  assert.equal(ending.archive.timeline.length,w.puzzles.length);
  if(w.setting.mission){
    const m=w.setting.mission;
    assert.equal(ending.archive.object,m.object);
    assert.equal(ending.returnText,m.after);
    assert(!JSON.stringify(opening).includes(m.after));
  }else assert(ending.archive.paper);
  return move.value.modes;
}

test('third edition public evidence covers all mechanisms, choices and story outcomes',()=>{
  const modes=new Set(),stories=new Set(),places=new Set();
  for(let i=0;i<300;i++){
    const cfg=config(i,i%3?kinds:[kinds[Math.floor(i/3)%8]]);
    if(i>=100)cfg.seed='THUNDER-'+i;
    const w=generate(cfg);
    if(i<100)places.add(w.setting.venue.id);
    stories.add(w.setting.story);
    assert.equal(new Set(w.puzzles.map(p=>p.board.mode)).size,w.puzzles.length);
    for(const m of finish(w))modes.add(m);
  }
  assert.equal(places.size,100);
  assert.equal(stories.size,18);
  assert.equal(modes.size,108);
  assert.equal([...modes].filter(kindOf).length,59);
});

test('third edition rejects incoherent custody, wrong category, ambiguity and missing paper',()=>{
  const w=generate(config(6));
  assert(w.setting.mission);
  const testBad=f=>{const b=structuredClone(w);f(b);assert.throws(()=>validate(b));};
  testBad(y=>y.history.events[0].before=93);
  testBad(y=>y.history.events.at(-1).after=99);
  testBad(y=>y.setting.mission.after='a different account');
  testBad(y=>y.puzzles[0].board.kind='foreign');
  testBad(y=>y.items.pop());
  testBad(y=>y.puzzles[0].board.options.push(y.puzzles[0].board.options[0]));
  testBad(y=>y.puzzles[0].expected=[]);
  testBad(y=>y.rooms[0].doors=[]);
  testBad(y=>y.items.find(x=>x.type==='evidence'&&x.from!==null).from=y.goal);
});

test('consecutive fresh regular games with fixed category do not repeat a puzzle rule',()=>{
  for(const type of kinds){
    let previous=new Set();
    const used=new Set();
    for(let i=0;i<15;i++){
      const w=generate({...config(i,[type]),length:'regular',level:'classic'});
      const choices=w.puzzles.map(p=>p.board.mode);
      assert(choices.every(q=>!previous.has(q)));
      previous=new Set(choices);
      for(const q of choices)used.add(q);
    }
    assert(used.size>=13);
  }
});
