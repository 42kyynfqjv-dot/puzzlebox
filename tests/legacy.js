import {readFileSync} from 'node:fs';
import {generate} from '../engine/generate.js';
import {view,begin} from '../engine/play.js';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const data=readFileSync('reports/fingerprints.csv','utf8').trim().split('\n').slice(1);
const games=createHash('sha256'),starts=createHash('sha256');
for(const row of data){
 const [seed,,level,length,mix]=row.split(',');
 const w=generate({v:'1',seed,level,length,kinds:mix.split('+')});
 games.update(JSON.stringify(w)+'\n');
 starts.update(JSON.stringify(view(begin(w)))+'\n');
}
const measured={games:games.digest('hex'),starts:starts.digest('hex'),samples:data.length};
assert.deepEqual(measured,JSON.parse(readFileSync('reports/legacy.json')));
console.log(measured);
