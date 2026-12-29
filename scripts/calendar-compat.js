// Offline comparison with a trusted previous third-edition checkout.
// Earlier blank draws must regenerate the exact world. A rollback cannot
// supply newer scripts, but must read the same physical progress.
import {strict as assert} from 'node:assert';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {generate} from '../engine/generate.js';
import {venues} from '../engine/second/catalog.js';
import {begin,view} from '../engine/quiet.js';
import {illustrate} from '../engine/fiction/story.js';
import {turns} from '../tests/calendar-cases.js';

const previous=process.argv[2];
if(!previous)throw Error('Supply a trusted previous checkout.');
const source=name=>pathToFileURL(resolve(previous,'engine',name+'.js'));
const {generate:old}=await import(source('generate'));
const {begin:prior,view:look}=await import(source('quiet'));
const {illustrate:read}=await import(source('fiction/story'));
assert(old!==generate);
const settings=venues.map(v=>v.id);
const equal=(a,b,why)=>assert(JSON.stringify(a)===JSON.stringify(b),why);
const revision=(w,{display})=>[
  w.config,w.redraws,w.setting.venue.id,w.setting.story,w.rooms,w.goal,w.history.master,w.history.trips,
  w.puzzles.map(p=>[p.id,p.room,p.board.mode,p.board.selection,p.need,p.gives,p.expected,
    p.board.options.map(o=>o.label)]),
  w.items.map(x=>[x.id,x.from,x.to,x.room,x.type]),
  Array.from(display.listing,([key,v])=>[key,v.id]),display.surfaces,display.cuts
];
const results=[];
for(const band of [2,1,0]){
  const report={band,pinned:0,automatic:0,puzzles:0,exactOlderWorlds:0,progressMatches:0};
  for(const cfg of turns(settings,band)){
    const a=old(cfg),b=generate(cfg);
    const x=prior(a),y=begin(b);
    equal(revision(a,x),revision(b,y),'Physical state changed at '+cfg.seed);
    report.progressMatches++;
    if(band<2){
      equal(a,b,'Issued world changed at '+cfg.seed);
      equal(read(x,{game:look(x)}),illustrate(y,{game:view(y)}),'Issued opening changed at '+cfg.seed);
      report.exactOlderWorlds++;
    }
    report[cfg.venue?'pinned':'automatic']++;
    report.puzzles+=b.puzzles.length;
    if(report.progressMatches%1300===0)console.error(band,report.progressMatches,'compatible');
  }
  assert.equal(report.pinned,3900);assert.equal(report.automatic,3900);
  assert.equal(report.exactOlderWorlds,band===2?0:7800);
  results.push(report);
}
console.log(JSON.stringify(results,null,2));
