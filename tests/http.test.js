import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {app} from '../server.js';
import {nextAction,playOverHTTP} from './player.js';

const settings={kinds:['paper','logic','maps'],length:'regular',level:'expert',seed:'THE-GATE'};
const postJSON={'Content-Type':'application/json'};
async function serve(t,options={}) {
  const s=app({rateLimit:false,origin:'',trust:false,...options});
  s.listen(0,'127.0.0.1');
  await once(s,'listening');
  t.after(()=>{s.close();s.closeAllConnections();});
  const url='http://127.0.0.1:'+s.address().port;
  async function post(path,body,token,headers={}) {
    const r=await fetch(url+path,{method:'POST',headers:{...postJSON,...(token?{'X-Case-Token':token}:{}),...headers},
      body:typeof body==='string'?body:JSON.stringify(body)});
    const text=await r.text();
    assert(!/"(?:expected|secret|answers?|solution|history|gives|roster|trials|correct)"\s*:/i.test(text));
    assert(!text.includes('/engine/')&&!text.includes('server.js'));
    assert.equal(r.headers.get('Cache-Control'),'no-store');
    return {status:r.status,headers:r.headers,...JSON.parse(text)};
  }
  return {url,post,
    start:(cfg=settings,h)=>post('/api/start',cfg,null,h),
    action:(token,body,h)=>post('/api/play',body,token,h),
    resume:token=>post('/api/play',{cmd:'resume'},token)};
}
test('the only static files served are the public interface, with MIME, compression and framing policy',async t=>{
  const {url}=await serve(t);
  const main=await fetch(url+'/?seed=HELLO');
  assert.equal(main.status,200);
  assert.match(main.headers.get('content-security-policy'),/frame-ancestors 'none'/);
  assert.match(main.headers.get('content-security-policy'),/script-src 'self'/);
  assert.equal(main.headers.get('x-content-type-options'),'nosniff');
  assert.match(await main.text(),/The Puzzle Machine/);
  for(const target of ['/engine/generate.js','/engine/solve.js','/reports/fingerprints.csv','/server.js','/.git/config',
    '/..%2fengine%2fsolve.js','/api/start','/api/play','/package.json','/tests/replay-host.js','/tests/readers.py','/absent']) {
    assert.equal((await fetch(url+target)).status,404,target);
  }
  assert.deepEqual(await (await fetch(url+'/healthz')).json(),{ok:true});
  const a=await fetch(url+'/art/coast.svg',{headers:{'accept-encoding':'gzip'}});
  const b=await fetch(url+'/art/coast.svg',{headers:{'accept-encoding':'identity'}});
  assert.equal(a.headers.get('content-encoding'),'gzip');
  assert.equal(b.headers.get('content-encoding'),null);
  assert.equal(await a.text(),await b.text());
  const empty=await fetch(url+'/app.js',{method:'HEAD'});
  assert.equal(await empty.text(),'');
  assert.match(empty.headers.get('content-type'),/javascript/);
  assert.equal((await fetch(url+'/api/start',{method:'PUT'})).status,405);
});
test('the cover and lazy imports use a single cacheable build without exposing extra files',async t=>{
  const {url}=await serve(t);
  const page=await fetch(url+'/?v=3&seed=FRESH');
  assert.equal(page.headers.get('cache-control'),'no-store');
  const text=await page.text();
  const bare=await fetch(url+'/index.html',{headers:{'accept-encoding':'identity'}});
  assert.equal(await bare.text(),text);
  const paths=[...text.matchAll(/(?:src|href)="([^"]+\.(?:css|js))"/g)].map(m=>m[1]);
  const root=paths.find(path=>path.endsWith('/app.js')).slice(0,-7);
  assert.match(root,/^\/assets\/[a-f0-9]{20}$/);
  const files=new Set(paths);
  for(const file of files){
    assert(file.startsWith(root+'/'));
    const plain=await fetch(url+file.slice(root.length),{headers:{'accept-encoding':'identity'}});
    assert.equal(plain.headers.get('cache-control'),'no-store');
    const tagged=await fetch(url+file,{headers:{'accept-encoding':'gzip'}});
    assert.equal(tagged.status,200);
    assert.match(tagged.headers.get('cache-control'),/immutable/);
    assert.equal(tagged.headers.get('content-type'),plain.headers.get('content-type'));
    const body=await tagged.text();
    assert.equal(body,await plain.text());
    if(file.endsWith('.js')){
      for(const m of body.matchAll(/(?:from\s+|import\()\s*['"](\.\/[^'"]+\.js)['"]/g))
        files.add(new URL(m[1],url+file).pathname);
    }
  }
  for(const name of ['app.js','playroom.js','desk.js','chapters.js','style.css','folio.css','story.css']){
    assert(files.has(root+'/'+name),name);
  }
  const older='/assets/'+(root.endsWith('0')?'1':'0').repeat(20);
  assert.notEqual(older,root);
  const lazy=await fetch(url+older+'/playroom.js',{redirect:'manual'});
  assert.equal(lazy.status,302);
  assert.equal(lazy.headers.get('location'),root+'/playroom.js');
  assert.equal(lazy.headers.get('cache-control'),'no-store');
  for(const prefix of [root,older])for(const leaf of ['server.js','nope.js','index.html','api/atlas','healthz',
    '%2e%2e%2fengine%2fgenerate.js','engine/solve.js','art/coast.svg']){
    const res=await fetch(url+prefix+'/'+leaf,{redirect:'manual'});
    assert.equal(res.status,404,leaf);
    assert.equal(res.headers.get('cache-control'),'no-store');
  }
});
test('input caps, unsupported settings and cross-origin requests fail without creating games',async t=>{
  const {url,start,post}=await serve(t,{origin:'https://play.example.com'});
  for(const input of ['{',null,1,[],false,{},'{}',{...settings,seed:false},{...settings,seed:0},
    {...settings,seed:null},{...settings,kinds:[]},{...settings,kinds:['numbers','numbers']},
    {...settings,seed:'<script>alert(1)</script>'},{...settings,showSolution:true}]) {
    const result=await start(input);
    assert.equal(result.status,400,JSON.stringify(input));
    assert(!result.token&&!result.game&&typeof result.error==='string');
  }
  assert.equal((await start(settings,{'Content-Type':'text/plain'})).status,415);
  assert.equal((await start('x'.repeat(2049))).status,413);
  const chunked=await fetch(url+'/api/start',{method:'POST',headers:postJSON,duplex:'half',
    body:(async function*(){yield 'X'.repeat(1024);yield 'Y'.repeat(1025);})()});
  assert.equal(chunked.status,413);
  await chunked.text();
  assert.equal((await post('/api/solve',{})).status,404);
  assert.equal((await start(settings,{origin:'https://not.example.com'})).status,403);
  assert.equal((await start(settings,{'sec-fetch-site':'cross-site'})).status,403);
  const accepted=await start({...settings,seed:''},{origin:'https://play.example.com'});
  assert.equal(accepted.status,201);
  assert.match(accepted.game.config.seed,/^[A-F0-9]{10}$/);
  assert.notEqual((await start({...settings,seed:''})).game.config.seed,accepted.game.config.seed);
});
test('same seed has the same public start and separate private saves, including concurrent stale actions',async t=>{
  const {start,action,resume,url}=await serve(t);
  const [one,two]=await Promise.all([start(),start()]);
  assert.deepEqual(one.game,two.game);
  assert.match(one.token,/^[a-zA-Z0-9_-]{32}$/);
  assert.notEqual(one.token,two.token);
  assert(!JSON.stringify(one.game).includes(one.token));
  assert.equal((await resume('')).status,404);
  assert.equal((await resume(two.token+'X')).status,404);
  for(const body of [{cmd:'recover',revision:0},{cmd:'go',id:999,revision:0},{cmd:'take',id:'no',revision:0},
    {cmd:'go',id:0,revision:-1},{cmd:'hint',id:'no',revision:0}])
    assert.equal((await action(one.token,body)).status,409);
  assert.equal((await action(one.token,null)).status,400);
  const next={...nextAction(one.game),revision:0};
  const pair=await Promise.all([action(one.token,next),action(one.token,next)]);
  assert.deepEqual(pair.map(r=>r.status).sort(),[200,409]);
  assert.equal((await resume(one.token)).game.revision,1);
  assert.deepEqual((await resume(two.token)).game,two.game);
  await Promise.all([playOverHTTP(url,settings),playOverHTTP(url,settings,true)]);
  assert.deepEqual((await resume(two.token)).game,two.game);
  assert.equal((await resume(one.token)).game.revision,1);
});
test('oldest inactive save is evicted, and server expiry uses last successful access',async t=>{
  let now=0;
  const {start,resume}=await serve(t,{clock:()=>now,maxGames:2,ttl:100});
  const a=await start();now=10;
  const b=await start();now=20;
  assert.equal((await resume(a.token)).status,200);now=30;
  const c=await start();
  assert.equal((await resume(b.token)).status,404);
  now=120;
  assert.equal((await resume(a.token)).status,404);
  assert.equal((await resume(c.token)).status,200);
  now=220;
  assert.equal((await resume(c.token)).status,404);
});
test('per-IP quotas ignore forwarding by default and split valid visitor IPs only in tunnel mode',async t=>{
  for(const trust of [false,true]) {
    let now=0;
    const {start,action}=await serve(t,{rateLimit:true,trust,clock:()=>now});
    const first={'CF-Connecting-IP':'192.0.2.10'}, second={'CF-Connecting-IP':'2001:db8::1'};
    let token;
    for(let i=0;i<12;i++) {
      const a=await start(settings,first);
      assert.equal(a.status,201);
      token=a.token;
    }
    const limit=await start(settings,first);
    assert.equal(limit.status,429);
    assert.equal(limit.headers.get('Retry-After'),'5');
    assert.equal((await start(settings,second)).status,trust?201:429);
    assert.equal((await action(token,{cmd:'resume'},first)).status,200);
    now=2000;
    assert.equal((await start(settings,first)).status,201);
    for(let i=0;i<100;i++) await action(token,{cmd:'resume'},first);
    assert.equal((await action(token,{cmd:'resume'},first)).status,429);
    now+=500;
    assert.equal((await action(token,{cmd:'resume'},first)).status,200);
  }
});

import {mkdtempSync,readdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

test('public venues contain no case details, and optional saves cross server restarts',async t=>{
  const settings2={...settings,v:'2',venue:'beacon'};
  const plain=await serve(t,{saveDir:''});
  const initial=await (await fetch(plain.url+'/api/atlas')).json();
  assert.equal(initial.remember,false);
  assert.equal(initial.venues.length,100);
  initial.venues.forEach(q=>assert.deepEqual(Object.keys(q),['id','name','locale','family']));
  for(const extra of [{remember:true},{remember:'no'},{venue:'invalid'},{venue:null}]){
    assert.equal((await plain.start({...settings2,...extra})).status,400);
  }
  assert.equal((await plain.start(settings2,{'sec-fetch-site':'same-site'})).status,403);
  const saveDir=mkdtempSync(join(tmpdir(),'case-test-'));
  t.after(()=>rmSync(saveDir,{recursive:true,force:true}));
  const first=await serve(t,{saveDir,maxGames:1});
  const one=await first.start({...settings2,remember:true});
  assert.equal(one.game.case.site,'beacon');
  assert.equal(one.game.config.venue,'beacon');
  const second=await first.start(settings2);
  assert(!second.game.remember);
  assert.equal(readdirSync(saveDir).length,1);
  const a=await first.action(one.token,{cmd:'inspect',id:one.game.spots[0].id,revision:0});
  assert.equal(a.status,200);
  const fresh=await serve(t,{saveDir});
  const resumed=await fresh.resume(one.token);
  assert.deepEqual(resumed.game,a.game);
  assert.equal((await fresh.resume(second.token)).status,404);
  assert.equal((await fresh.post('/api/forget',{},one.token)).status,200);
  assert.equal((await fresh.resume(one.token)).status,404);
  assert.equal(readdirSync(saveDir).length,0);
  await playOverHTTP(fresh.url,settings2);
});
test('the original crank pin leak stays out of both HTTP payloads',async t=>{
  const {start,action}=await serve(t);
  const {token,game}=await start({v:'1',seed:'CLOAK-59',level:'expert',length:'regular',kinds:['order']});
  const call=await action(token,{cmd:'inspect',id:game.spots.find(p=>p.name==='Brass housing').id,revision:0});
  for(const x of [call.game,game]){
    assert.doesNotMatch(JSON.stringify(x),/Crank pin|Look around|Hand-cranked|passAt|playable|missing":/i);
    assert.doesNotMatch(JSON.stringify({...x,rooms:[]}),/Cloakroom/);
  }
});

test('a shared invitation has only the actual public billing and cannot displace play',async t=>{
  const {start,post,resume,url}=await serve(t,{maxGames:1});
  const gameLink={v:'3',venue:'radio',kinds:['keys','maps','order'],level:'classic',length:'regular',seed:'9055C704B6'};
  const path='/api/invitation';
  for(const cfg of [settings,{...gameLink,v:'2',venue:undefined},gameLink,{...gameLink,venue:undefined}]){
    const actual=await start(cfg);
    const preview=await post(path,cfg);
    const {site,venue,title,date}=actual.game.case;
    assert.equal(preview.status,200);
    assert.equal(typeof preview.hook,'string');
    const {status,headers,hook,...data}=preview;
    assert.deepEqual(data,{site,venue,title,date});
    assert.doesNotMatch(hook,/baffle|order round|cork-lined|release order|Dora|stay fine|herd of cows|Cloakroom|Crank pin/i);
    if(cfg.venue==='radio'){
      assert.equal(title,'A Very Short Shower');
      assert.match(hook,/picnic.*rain/);
    }
    assert(!actual.story.arrival.includes(hook));
    assert.equal((await resume(actual.token)).game.revision,0);
  }
  assert.equal((await fetch(url+path)).status,404);
  for(const bad of [null,[],{...gameLink,v:'4'},{...gameLink,seed:''},{...gameLink,seed:'<b>'},
      {...gameLink,remember:true},{...gameLink,title:'anything'},{...gameLink,venue:'__proto__'},
      {...gameLink,kinds:[]},{...gameLink,level:'unknown'},{...gameLink,cmd:'resume'}]){
    assert.equal((await post(path,bad)).status,400);
  }
  assert.equal((await post(path,gameLink,null,{'sec-fetch-site':'cross-site'})).status,403);
});

test('a burst of invitation views has its own smaller limit and leaves room to play',async t=>{
  const {post,start}=await serve(t,{clock:()=>123,rateLimit:true});
  const see=()=>post('/api/invitation',settings);
  for(let i=0;i<8;i++)assert.equal((await see()).status,200);
  assert.equal((await see()).status,429);
  assert.equal((await start()).status,201);
});
