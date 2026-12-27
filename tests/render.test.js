import test from 'node:test';
import assert from 'node:assert/strict';
import {generate} from '../engine/generate.js';
import {begin,view,play} from '../engine/play.js';
import {KINDS,LEVELS} from '../engine/settings.js';
import {nextAction} from './player.js';
import {kinds,cover} from '../public/ui.js';
import {scene} from '../public/room.js';
import {desk,finale,journal,bag,found,inspectItem} from '../public/desk.js';
import {choose,fresh,puzzle} from '../public/props.js';

function inspect(html,mode) {
  assert(!/NaN|undefined|\[object Object\]|href="javascript:|data-(answer|secret|expected|solution)/.test(html),mode+' rendering');
}
test('every venue and furniture combination draws a finite scene with five distinct, labelled targets',()=>{
  for(const type of ['hotel','theatre','rail','garden','press','port']) for(const look of ['reception','glass','stores','study','workshop','hearth']) {
    const spots=['keys','maps','paper','logic','order'].map((kind,i)=>({
      id:'p'+i,kind,name:'Test '+kind,type:i===1?'pickup':'puzzle',ready:i===2,done:i===3
    }));
    const html=scene({look,case:{scene:type},location:1,spots});
    inspect(html,look);
    assert.equal((html.match(/data-do="spot"/g)||[]).length,5);
    assert.equal((html.match(/aria-label="Test/g)||[]).length,5);
    const coords=Array.from(html.matchAll(/left:([\d.]+)%;top:([\d.]+)%/g)).map(m=>[+m[1],+m[2]]);
    assert.equal(coords.length,5);
    for(const [i,[x,y]] of coords.entries()) {
      assert(x>8&&x<92&&y>12&&y<88);
      for(const [a,b] of coords.slice(i+1)) {
        // Reference the usable scene width on the smallest tested phone.
        assert(Math.abs(x-a)*2.94>=50||Math.abs(y-b)*1.50>=44,look+' has overlapping hit areas');
      }
    }
  }
});
test('the client can render and operate every puzzle mode and ending using public views only',()=>{
  assert.deepEqual(Object.keys(kinds),Object.keys(KINDS));
  assert(!/name="kinds" checked/.test(cover(null,null)));
  const modes=new Set(),places=new Set(),narratives=new Set();
  for(let seed=0;seed<144;seed++) {
    const w=generate({seed:'VISUAL-'+seed,level:LEVELS[seed%3],length:'long',
      kinds:seed<120?[Object.keys(KINDS)[seed%8]]:Object.keys(KINDS)});
    const state=begin(w);
    narratives.add(w.setting.story);places.add(w.setting.venue.id);
    for(let turn=0;turn<60&&!state.closed;turn++) {
      const g=JSON.parse(JSON.stringify(view(state)));
      if(!turn) inspect(desk(g),'desk');
      const action=nextAction(g);
      if(action.cmd==='try') {
        const spot=g.spots.find(q=>q.id===action.id);
        const b=spot.board,local=fresh(b);
        modes.add(b.mode);
        const first=puzzle(g,spot,local);
        inspect(first,b.mode);
        assert.equal((first.match(/data-do="pick"/g)||[]).length,b.options.length);
        if(b.mode==='dust') b.options.forEach((_,i)=>choose(b,local,i));
        if(b.mode==='tubes') {
          for(const [index,angle] of action.choice.entries()) {
            for(let j=0;j<4&&local.choice[index]!==angle;j++) choose(b,local,index);
          }
        } else for(const i of action.choice) choose(b,local,i);
        assert.deepEqual(local.choice,action.choice);
        local.describe=true;
        local.openNotes=true;
        const ready=puzzle(g,spot,local);
        inspect(ready,b.mode);
        assert(!/data-do="submit" disabled/.test(ready));
        action.choice=local.choice;
      }
      const {event,game}=play(state,{...action,revision:g.revision});
      if(event.type==='found') inspect(found(game,event),'discovery');
      if(event.type==='retry') assert.fail('UI chose the wrong option');
    }
    const game=view(state);
    assert(game.ending);
    for(const it of game.inventory) inspect(inspectItem(game,it),'bag '+it.name);
    inspect(finale(game),'end');inspect(journal(game),'journal');inspect(bag(game),'bag');
  }
  assert.equal(modes.size,36);
  assert.equal(places.size,6);
  assert.equal(narratives.size,4);
});
