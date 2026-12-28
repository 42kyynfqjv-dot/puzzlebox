// Compare a trusted previous checkout with this checkout, offline.
// The two histories may contain different prose. Restoration depends on
// stable internal IDs, aliases, seams, sample slots and accepted inputs.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {generate} from '../engine/generate.js';
import {begin} from '../engine/quiet.js';

const previous=process.argv[2],dir=process.env.REPORT_DIR||'reports';
if(!previous)throw Error('Supply a trusted old source directory as the first argument.');
const source=name=>pathToFileURL(resolve(previous,'engine',name+'.js'));
const {generate:old}=await import(source('generate'));
const {begin:legacy}=await import(source('quiet'));
assert(old!==generate,'Choose another checkout');
const v=process.argv[3]||'2';
assert(['1','2','3'].includes(v),'Select edition 1, 2 or 3');
const exact=process.argv.includes('--exact');
const inputs=[{v,seed:'9055C704B6',kinds:['keys','maps','order'],level:'classic',length:'regular'}];
if(v==='3'){
  inputs.push({...inputs[0],venue:'mill'},{...inputs[0],venue:'radio'},
    {...inputs[0],seed:'DEW-SALT',length:'short'});
}
const prefix='fingerprints'+(v==='1'?'':'-v'+v);
const chunks=readdirSync(dir).filter(path=>path.startsWith(prefix+'-')&&/^\d+\.csv$/.test(path.slice(prefix.length+1))).sort();
if(!chunks.length)chunks.push(prefix+'.csv');
for(const chunk of chunks)for(const line of readFileSync(resolve(dir,chunk),'utf8').trim().split('\n').slice(1)){
  const [seed,,level,length,kinds,,,,,,,,,venue]=line.split(',');
  inputs.push({v,seed,level,length,kinds:kinds.split('+'),...(venue?{venue}:{})});
}
assert.equal(inputs.length,v==='1'?6176:v==='2'?14276:14279,'Incomplete audit input');
assert.equal(new Set(inputs.map(q=>q.seed+'/'+(q.venue||''))).size,inputs.length,'Duplicate audit input');
function spec(w,start){
  const {display}=start(w);
  return [w.config,w.redraws,w.setting.venue.id,w.setting.title,w.setting.intro,
    w.history.master,w.history.trips,w.rooms,
    w.puzzles.map(p=>[p.id,p.room,p.board.mode,p.board.selection,p.need,p.gives,p.expected,
        p.board.options.map(o=>o.label)]),
    w.items.map(x=>[x.id,x.from,x.to,x.room,x.type]),
    Array.from(display.listing,([key,v])=>[key,v.id]),display.surfaces,display.cuts];
}
const modes=new Set(),venues=new Set();
let count=0;
for(const config of inputs){
  const before=old(config),after=generate(config);
  assert.deepStrictEqual(spec(before,legacy),spec(after,begin),'Settings changed at '+config.seed);
  if(exact){
    // Compare all serialisable history, hints and main/side board details.
    // Function identities are different between two separate imports.
    assert.equal(JSON.stringify(before),JSON.stringify(after),'World changed at '+config.seed);
  }
  venues.add(after.setting.venue.id);
  for(const p of after.puzzles)modes.add(p.board.mode);
  count+=after.puzzles.length;
}
console.log(JSON.stringify({edition:v,exact,games:inputs.length,puzzles:count,modes:modes.size,venues:venues.size,differences:0},null,2));
