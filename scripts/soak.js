// Additional, disjoint construction sample. No replay claims for these cases.
import assert from 'node:assert/strict';
import {generate} from '../engine/generate.js';
import {KINDS, LEVELS, LENGTHS} from '../engine/settings.js';
import {view, begin} from '../engine/play.js';

const categories=Object.keys(KINDS), sizes=Object.keys(LENGTHS);
const stats={cases:0,puzzles:0,redraws:0,boardRetries:0};
for(let i=0;i<32768;i++) {
  const seed='LANTERN_'+(i*17239).toString(36).toUpperCase()+'-Z';
  const mask=1+((i*13)%255);
  const kinds=i%5===0 ? [categories[i%8]] : categories.filter((_,j)=>mask>>j&1);
  const level=LEVELS[Math.floor(i/13)%3], length=sizes[Math.floor(i/7)%3];
  const w=generate({kinds,seed,level,length});
  const g=view(begin(w));
  assert(!g.hintCount && !g.inventory.length && g.rooms[0].playable);
  assert(!g.ending && g.total===w.puzzles.length);
  const prose=[w.setting.intro,w.history.ending,w.puzzles.map(p=>[p.board.title,p.hints,p.board.prompt])];
  assert(!/undefined|\[object Object\]|NaN/.test(JSON.stringify(prose)),seed);
  stats.cases++;
  stats.puzzles+=g.total;
  stats.redraws+=w.redraws;
  stats.boardRetries+=w.trials-g.total;
}
console.log(JSON.stringify(stats,null,2));
