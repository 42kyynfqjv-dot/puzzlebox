// Offline benchmark. For reproducibility on Linux, use taskset -c <core>
// node --expose-gc --max-old-space-size=256 scripts/bench.js --save.
import {fork} from 'node:child_process';
import {once} from 'node:events';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {cpus,availableParallelism} from 'node:os';
import assert from 'node:assert/strict';
import {app} from '../server.js';
import {generate} from '../engine/generate.js';
import {KINDS} from '../engine/settings.js';
import {venues} from '../engine/second/catalog.js';
import {playOverHTTP} from '../tests/player.js';

const edition=process.argv.includes('--legacy')?'1':process.argv.includes('--v2')?'2':'3';
const kinds=Object.keys(KINDS);
const visits=process.argv.includes('--visits');
if(visits&&edition!=='3')throw Error('Choose the third edition for --visits.');
// Alternate automatic tours and pinned venues using the latest serials.
// The fixtures contain no real player data. They must fit a 3,900-turn run.
function draw(label,i){
  if(!visits)return {seed:label+'-'+i};
  const offset={WARM:0,PERF:60,LOAD:860,PLAY:1372}[label];
  const n=offset+i, fixed=n%2===0;
  const seed=(fixed?'F':'A')+(0x2b01000000+n).toString(16).toUpperCase()+'-9'+
      (7800+n).toString(36).toUpperCase();
  return {seed,...(fixed?{venue:venues[(n/2)%100].id}:{})};
}
const quant=(ms,p)=>ms[Math.ceil(ms.length*p)-1];
const round=n=>Math.round(1000*n)/1000;
const mb=n=>round(n/1048576);
function distribution(ms) {
  ms.sort((a,b)=>a-b);
  return {samples:ms.length,medianMs:round(quant(ms,.5)),p95Ms:round(quant(ms,.95)),p99Ms:round(quant(ms,.99)),maxMs:round(ms.at(-1))};
}
const cpu=()=>{const {user,system}=process.cpuUsage();return (user+system)/1000;};
function snapshot() {
  const residentBeforeGC=mb(process.memoryUsage().rss);
  global.gc?.();
  const {rss,heapUsed}=process.memoryUsage();
  return {residentBeforeGC,rssMiB:mb(rss),heapMiB:mb(heapUsed),peakRssMiB:mb(process.resourceUsage().maxRSS*1024)};
}
function direct(level,length,kinds) {
  const options={v:edition,level,length,kinds};
  for(let i=0;i<60;i++) generate({...options,...draw('WARM',i)});
  global.gc?.();
  const times=[],cpuStart=cpu();
  for(let i=0;i<800;i++) {
    const config={...options,...draw('PERF',i)};
    const t=performance.now();
    generate(config);
    times.push(performance.now()-t);
  }
  return {config:options,...distribution(times),cpuMsPerCase:round((cpu()-cpuStart)/times.length)};
}

if(process.argv.includes('--server')) {
  const server=app({rateLimit:false,origin:'',trust:false});
  server.listen(0,'127.0.0.1');await once(server,'listening');
  process.send('http://127.0.0.1:'+server.address().port);
  process.on('message',msg=>{
    if(msg==='stop') {
      server.close();server.closeAllConnections();process.disconnect();
    } else if(msg==='snapshot') process.send({memory:snapshot(),cpuMs:cpu()});
    else if(msg==='cpu') process.send(cpu());
  });
} else {
  let affinity;
  try {affinity=readFileSync('/proc/self/status','utf8').match(/Cpus_allowed_list:\s+(.*)/)[1];} catch {}
  const result={series:visits?'calendar':'typed',platform:process.platform,arch:process.arch,node:process.version,processor:cpus()[0]?.model,
    affinity,availableParallelism:availableParallelism(),forcedGC:Boolean(global.gc),
    settings:'Separate HTTP server process with 512 in-memory saves. Benchmark only disables the request-rate limits. Client and server share CPU affinity.',
    generation:[
      direct('gentle','short',['keys','paper','logic']),
      direct('classic','regular',kinds.slice(0,6)),
      direct('expert','long',kinds),
      direct('expert','long',['logic']),
      direct('expert','long',['order'])
    ]};
  const server=fork(fileURLToPath(import.meta.url),['--server']);
  const read=async msg=>{
    const incoming=once(server,'message');
    if(msg) server.send(msg);
    return (await incoming)[0];
  };
  try {
    const url=await read();
    const config=seed=>({v:edition,kinds,level:'expert',length:'long',
        ...(typeof seed==='string'?{seed}:seed)});
    const start=async seed=>{
      const response=await fetch(url+'/api/start',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify(config(seed))});
      assert.equal(response.status,201);
      const {token}=await response.json();
      assert(token);
      return token;
    };
    const base=await read('snapshot');
    for(let i=0;i<20;i++) await start(draw('WARM',i));
    const t=performance.now(),cpuStart=await read('cpu');
    const durations=[];
    let oldest;
    for(let i=0;i<512;i++) {
      const t0=performance.now();
      const token=await start(draw('LOAD',i));
      if(!i) oldest=token;
      durations.push(performance.now()-t0);
    }
    const cpuAfter=await read('cpu'),spent=performance.now()-t;
    const full=await read('snapshot');
    const check=await fetch(url+'/api/play',{method:'POST',headers:{'Content-Type':'application/json','X-Case-Token':oldest},
      body:'{"cmd":"resume"}'});
    assert.equal(check.status,200);
    await check.text();
    result.starts={...distribution(durations),elapsedMs:round(spent),cpuMsPerCase:round((cpuAfter-cpuStart)/512)};
    result.memory={base:base.memory,after512:full.memory};
    const cpu0=await read('cpu'),t0=performance.now();
    const completed=[],clients=8;
    await Promise.all(Array.from({length:clients},async(_,j)=>{
      for(let i=0;i<16;i++) {
        const begin=performance.now();
        const stats=await playOverHTTP(url,config(visits?draw('PLAY',16*j+i):'PLAY-'+j+'-'+i),i%2===0);
        completed.push({...stats,elapsed:performance.now()-begin});
      }
    }));
    const elapsed=performance.now()-t0, cpuMs=await read('cpu')-cpu0;
    const requests=completed.reduce((a,b)=>a+b.calls,0);
    const bytes=completed.reduce((a,b)=>a+b.bytes,0);
    result.replays={clients,finished:completed.length,requests,wallSec:round(elapsed/1000),
      requestsPerSec:round(requests*1000/elapsed),serverCpuMsPerFullGame:round(cpuMs/completed.length),
      meanResponseKiB:round(bytes/requests/1024),fullGame:distribution(completed.map(c=>c.elapsed))};
    result.memory.afterReplays=(await read('snapshot')).memory;
  } finally {
    const exit=once(server,'exit');
    server.send('stop');
    await exit;
  }
  const json=JSON.stringify(result,null,2);
  console.log(json);
  if(process.argv.includes('--save')) {
    mkdirSync('reports',{recursive:true});
    writeFileSync('reports/benchmark'+(visits?'-visits':edition==='1'?'':'-v'+edition)+'.json',json+'\n');
  }
}
