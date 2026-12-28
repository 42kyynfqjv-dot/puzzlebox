import assert from 'node:assert/strict';
import {once} from 'node:events';
import {writeFileSync,mkdirSync} from 'node:fs';
import {app} from '../server.js';
import {generate} from '../engine/generate.js';
import {explore} from '../engine/validate.js';
import {KINDS,LENGTHS,LEVELS} from '../engine/settings.js';
import {playOverHTTP} from '../tests/player.js';
import {fingerprints} from './fingerprint.js';
import {venues} from '../engine/second/catalog.js';

const v=process.argv.includes('--legacy')?'1':process.argv.includes('--v2')?'2':'3';
const suffix=v==='1'?'':'-v'+v;
const out=process.env.REPORT_DIR||'reports';

const kinds=Object.keys(KINDS);
const mixes=[
 ['keys','objects'], ['logic','paper'], ['maps','order'],
 ['words','numbers'], ['logic','numbers','order'], ['words','paper','keys'],
 kinds.slice(0,6), kinds
];
const quick=process.argv.includes('--quick');
const structural=process.argv.includes('--structure-only');
const lengthKeys=Object.keys(LENGTHS);
let sequence=0;
const jobs=[];
function add(k,level,length,cohort,venue) {
  const seed=(v==='1'?'ARCHIVE-':v==='3'?'ANNUAL-':'ALMANAC-')+String(++sequence).padStart(5,'0');
  jobs.push({config:{v,kinds:k,level,length,seed,...(venue?{venue}:{})},cohort});
}
for (const level of LEVELS) for(const length of lengthKeys) {
  for(const k of [...kinds.map(x=>[x]),...mixes]) {
    for(let i=0;i<(quick?1:20);i++) add(k,level,length,'strata');
  }
  if(!quick) for(let mask=1;mask<256;mask++) add(kinds.filter((k,i)=>mask>>i&1),level,length,'power');
}
if(!quick) for(let i=0;i<1000;i++) add(kinds.slice(0,6),'classic','long','fixed');

if(v!=='1'&&!quick){
  // Full cross of buildings, difficulty, length, individual types and a mix.
  for(const [i,place] of venues.entries()) for(const level of LEVELS) for(const length of lengthKeys){
    for(const k of kinds)add([k],level,length,'venue',place.id);
    const idx=i+LEVELS.indexOf(level)*3+lengthKeys.indexOf(length);
    add(mixes[idx%mixes.length],level,length,'venue-mix',place.id);
  }
}
const metrics=['history','evidence','geography','mechanics','combined'];
function group(){return {cases:0,states:0,maxStates:0,branching:0,maxOrders:0,totalOrders:0,...Object.fromEntries(metrics.map(k=>[k,new Set()]))};}
const sections={};
function record(label,fp,analysis) {
  const cohort=sections[label]??=group();
  cohort.cases++;
  cohort.states+=analysis.states;
  cohort.maxStates=Math.max(cohort.maxStates,analysis.states);
  cohort.branching+=Number(analysis.branchStates>0);
  cohort.totalOrders+=analysis.orders;
  cohort.maxOrders=Math.max(cohort.maxOrders,analysis.orders);
  assert.equal(analysis.orders>1,analysis.branchStates>0);
  for(const key of metrics) cohort[key].add(fp[key]);
}
const report={edition:v,jobs:jobs.length,redraws:0,rerolledBoards:0,puzzles:0,modes:{},venues:{},storylines:{},incidents:{},
  repeats:{completed:0,sameStory:0,differentSolveOrder:0,calls:0},
  http:{completed:0,calls:0,bytes:0,found:0,moves:0},groups:{}};
const lines=['seed,cohort,level,length,categories,states,branch_states,solve_orders,history,evidence,geography,mechanics,combined'+(v!=='1'?',venue':'')];
let url,server;
if (!structural) {
  server=app({maxGames:32,rateLimit:false,origin:''});
  server.listen(0,'127.0.0.1');await once(server,'listening');
  url='http://127.0.0.1:'+server.address().port;
}
const start=performance.now();
try {
  for (const [i,job] of jobs.entries()) {
    const {config,cohort}=job;
    try {
      const w=generate(config), analysis=explore(w), fp=fingerprints(w);
      assert.equal(w.config.seed,config.seed);
      if(config.venue)assert.equal(w.setting.venue.id,config.venue);
      report.redraws+=w.redraws;
      report.rerolledBoards+=w.trials-w.puzzles.length;
      report.puzzles+=w.puzzles.length;
      const increment=(obj,key)=>obj[key]=(obj[key]||0)+1;
      increment(report.venues,w.setting.venue.id);
      increment(report.incidents,w.setting.incident.id);
      increment(report.storylines,w.setting.story||'delivery');
      for(const p of w.puzzles) increment(report.modes,p.board.mode);
      const labels=['all',cohort,'difficulty/'+config.level,'length/'+config.length];
      if(cohort==='strata') labels.push('types/'+config.kinds.join('+')+'/'+config.level+'/'+config.length);
      for(const label of labels) record(label,fp,analysis);
      lines.push([config.seed,cohort,config.level,config.length,config.kinds.join('+'),analysis.states,analysis.branchStates,analysis.orders,
        ...metrics.map(k=>fp[k]),...(v!=='1'?[config.venue||'']:[])].join(','));
      if(!structural) {
        const replay=await playOverHTTP(url,config,i%2===0);
        report.http.completed++;
        if(cohort==='fixed') {
          const again=await playOverHTTP(url,config,i%2!==0);
          assert.equal(replay.story,again.story,'Different ending or journal on second replay');
          const orderChanged=replay.solved.join()!==again.solved.join();
          if(orderChanged) assert(analysis.orders>1);
          report.repeats.completed++;
          report.repeats.sameStory++;
          report.repeats.differentSolveOrder+=Number(orderChanged);
          report.repeats.calls+=again.calls;
        }
        for(const k of ['calls','bytes','moves','found']) report.http[k]+=replay[k];
      }
    } catch(e) {
      console.error('Failed input',config);throw e;
    }
    if((i+1)%500===0) console.log('Verified',i+1,'in',((performance.now()-start)/1000).toFixed(1)+'s');
  }
} finally {
  if(server) {server.close();server.closeAllConnections();}
}
for (const [name,data] of Object.entries(sections)) {
  for (const k of metrics) data[k]=data[k].size;
  report.groups[name]=data;
}
console.log(JSON.stringify({jobs:report.jobs,edition:v,puzzles:report.puzzles,redraws:report.redraws,
  rerolledBoards:report.rerolledBoards,venues:Object.keys(report.venues).length,
  rules:Object.keys(report.modes).length,incidents:Object.keys(report.incidents).length,
  http:report.http,repeats:report.repeats,all:report.groups.all,fixed:report.groups.fixed},null,2));
if(!quick&&!structural) {
  assert.equal(report.http.completed,jobs.length);
  assert.equal(report.repeats.sameStory,1000);
  assert.equal(Object.keys(report.modes).length,v==='1'?36:v==='2'?49:108);
  assert.equal(Object.keys(report.venues).length,v==='1'?6:100);
  assert.equal(jobs.length,v==='1'?6175:14275);
  mkdirSync(out,{recursive:true});
  writeFileSync(out+'/audit'+suffix+'.json',JSON.stringify(report,null,2)+'\n');
}
// --prepare writes only the matrix needed for the navigation checker.
// It never reports a structural-only run as a completed HTTP audit.
if(!quick&&(!structural||process.argv.includes('--prepare'))){
  mkdirSync(out,{recursive:true});
  if(v==='1')writeFileSync(out+'/fingerprints.csv',lines.join('\n')+'\n');
  else for(let j=1,part=1;j<lines.length;j+=2400,part++){
    const file=out+'/fingerprints'+suffix+'-'+String(part).padStart(2,'0')+'.csv';
    writeFileSync(file,[lines[0],...lines.slice(j,j+2400)].join('\n')+'\n');
  }
}
