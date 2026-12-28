import test from 'node:test';
import assert from 'node:assert/strict';
import {generate} from '../engine/generate.js';
import {begin,view,play} from '../engine/quiet.js';
import {KINDS,LEVELS} from '../engine/settings.js';
import {venues} from '../engine/second/catalog.js';
import {replay} from './explorer.js';
import {kinds,cover} from '../public/ui.js';
import {scene} from '../public/room.js';
import {fittingsFor} from '../public/interiors.js';
import {surfaceArt} from '../public/objects.js';
import {desk,finale,journal,bag,read,examine,rooms} from '../public/desk.js';
import {choose,fresh,puzzle} from '../public/props.js';

const unsafe=/NaN|undefined|\[object Object\]|href="javascript:|data-(answer|secret|expected|solution)/;
const arrows=/look around ·|ready to solve|needs evidence|follow the labels|missing items|items are still missing|already found|where to look|try the next|go to the|next step|you need to|your objective|move only what|choose in order|check your progress|crank pin/i;
function inspect(html,what,early=false) {
  const test=unsafe.exec(html)||early&&arrows.exec(html);
  if(test)assert.fail(what+' / '+test[0]);
}
test('six non-overlapping touch targets per room, no arrows, badges or activity markers',()=>{
  for(const venue of venues)for(const look of ['reception','glass','stores','study','workshop','hearth']){
    const spots=['case','paper','rail','book','bell','gear'].map((skin,slot)=>({id:'x'+slot,skin,slot,name:'Test '+skin}));
    const html=scene({look,case:{site:venue.id,family:venue.family},location:1,spots});
    inspect(html,look,true);
    assert.equal((html.match(/data-do="inspect"/g)||[]).length,6);
    assert.equal((html.match(/aria-label="Test/g)||[]).length,6);
    assert.doesNotMatch(html,/title=|locked|ready|pulse|class="hot \w/);
    const coords=Array.from(html.matchAll(/left:([\d.]+)%;top:([\d.]+)%/g)).map(m=>[+m[1],+m[2]]);
    assert.equal(coords.length,6);
    for(const [i,[x,y]] of coords.entries()){
      assert(x>8&&x<92&&y>12&&y<88);
      for(const [a,b] of coords.slice(i+1)){
        assert(Math.abs(x-a)>=17||Math.abs(y-b)*1.5>=44,look+' has overlapping 320px targets');
      }
    }
  }
});

test('every public hall has fittings and the drawings vary in structure',()=>{
  const groups=new Set(),silhouettes=new Set();
  for(const v of venues){
    const entry=fittingsFor(v.id);assert(entry,v.id);groups.add(entry);
    const hall=scene({look:'reception',case:{site:v.id,family:v.family},location:0,spots:[]});
    const tags=[...hall.matchAll(/<(path|rect|circle|ellipse)\b/g)].map(x=>x[1]).join(' ');
    silhouettes.add(tags);
    assert.doesNotMatch(hall,/href=|<script|<text|NaN|undefined|Infinity/);
  }
  assert(groups.size>=33);
  assert(silhouettes.size>=30);
});

test('each site has a distinct illustrated exhibit with valid local SVG',()=>{
  const illustrations=venues.map(v=>surfaceArt({name:v.exhibit,skin:'curio'}));
  for(const [i,svg] of illustrations.entries()){
    inspect(svg,venues[i].id,true);
    assert.doesNotMatch(svg,/data-do|href=|<script|<text|style=|Infinity/);
    assert(svg.length>150);
  }
  const seen=new Map();
  for(const [i,svg] of illustrations.entries()){
    assert(!seen.has(svg),'repeated illustration '+seen.get(svg)+' '+venues[i].id);
    seen.set(svg,venues[i].id);
  }
  assert.equal(seen.size,100);
});

test('fresh generation is empty, with optional location and code',()=>{
  assert.deepEqual(Object.keys(kinds),Object.keys(KINDS));
  const sheet=cover(null,null);
  assert.equal((sheet.match(/name="kinds"/g)||[]).length,8);
  assert.doesNotMatch(sheet,/name="kinds"[^>]*checked/);
  assert.match(sheet,/name="seed"[^>]*value=""/);
  assert.match(sheet,/name="venue" value=""/);
  assert.match(sheet,/class="generate" disabled/);
  assert.match(sheet,/name="v" value="3"/);
});

test('use all rendered controls and cards on public views from all three editions',()=>{
  const modes=new Set(),places=new Set(),stories=new Set(),levels=new Set();
  // VISUAL-1317 covers the third-edition duty handover.
  for(const i of [...Array(600).keys(),1317]){
    const w=generate({seed:'VISUAL-'+i,v:i>=300?'3':i%4===0?'1':'2',level:LEVELS[Math.floor(i/9)%3],length:'long',
      kinds:i%9<8?[Object.keys(KINDS)[i%9]]:Object.keys(KINDS),...(i%4?{venue:venues[Math.floor(i*3/4)%100].id}:{})});
    const state=begin(w);
    stories.add(w.config.v+'/'+w.setting.story);places.add(w.setting.venue.id);
    let g=view(state);
    inspect(desk(g),'room',true);
    inspect(rooms(g),'map',true);
    inspect(journal([]),'notes',true);
    const result=replay(g,action=>{
      if(action.cmd==='try'){
        const spot=g.focus,b=spot.board,local=fresh(b);
        modes.add(b.mode);levels.add(b.mode+'/'+w.config.level);
        const first=puzzle(g,spot,local);
        inspect(first,b.mode);
        assert.equal((first.match(/data-do="pick"/g)||[]).length,b.options.length);
        assert.doesNotMatch(first,/class="question"|class="hints"|From your journal|Choose in order|Look around/);
        if(b.mode==='tubes'){
          for(const [index,angle] of action.choice.entries()){
            for(let j=0;j<4&&local.choice[index]!==angle;j++)choose(b,local,index);
          }
        }else for(const key of action.choice)choose(b,local,key);
        assert.deepEqual(local.choice,action.choice,b.mode);
        local.describe=true;local.openNotes=true;
        const final=puzzle(g,spot,local);
        inspect(final,b.mode);
        assert(!/data-do="submit" disabled/.test(final),b.mode);
        action.choice=local.choice;
      }
      const reply=play(state,action);
      g=JSON.parse(JSON.stringify(reply.game));
      if(g.focus&&!g.focus.board)inspect(examine(g),'surface',true);
      if(reply.event.type==='read')inspect(read(reply.event.paper,g),'find');
      if(reply.event.type==='retry')assert.fail('Client chose the wrong option');
      if(reply.event.type==='opened'){
        const log=play(state,{cmd:'journal',revision:g.revision});
        inspect(journal(log.event.leaves),'journal');
        g=reply.game=log.game;
      }
      return reply;
    });
    assert(result.game.ending);
    inspect(finale(g),'ending');inspect(bag(g),'bag',true);
  }
  assert.equal(modes.size,114);
  assert.equal(places.size,100);
  assert.equal(stories.size,30);
  assert(levels.size>290);
});
