// Exercise the distribution described in docs/HOSTING.md without root, a
// systemd manager, remote DNS, or a live tunnel.
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, cp, readFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {playOverHTTP} from './player.js';

const read = file => readFile(new URL('../deploy/'+file,import.meta.url),'utf8');
test('deployment templates restrict the game listener and keep the tunnel credential out of arguments',async()=>{
  const game=await read('puzzle-machine.service');
  const proxy=await read('puzzle-tunnel.service');
  const example=await read('web.env.example');
  assert.match(game,/^Environment=HOST=127\.0\.0\.1$/m);
  assert.match(game,/^Environment=PORT=3000$/m);
  assert.match(game,/^IPAddressAllow=localhost$/m);
  assert.match(game,/^IPAddressDeny=any$/m);
  assert.match(game,/^ExecStart=\/usr\/bin\/env node --max-old-space-size=256 server\.js$/m);
  assert.match(game,/^EnvironmentFile=\/etc\/puzzle-machine\/web\.env$/m);
  assert.match(proxy,/^LoadCredential=tunnel-token:\/etc\/puzzle-machine\/tunnel-token$/m);
  assert.match(proxy,/--metrics 127\.0\.0\.1:20241 run --token-file %d\/tunnel-token$/m);
  assert.match(example,/^PUBLIC_ORIGIN=https:\/\/play\.example\.com$/m);
  assert.match(example,/^TRUST_TUNNEL=1$/m);
  for(const unit of [game,proxy]) {
    assert.match(unit,/^DynamicUser=yes$/m);
    assert.match(unit,/^NoNewPrivileges=yes$/m);
    assert.match(unit,/^ProtectSystem=strict$/m);
    assert.doesNotMatch(unit,/--token\s|TUNNEL_TOKEN=/);
  }
});

test('the four release paths alone launch under the capped production command and finish a case',{timeout:15000},async t=>{
  const dir=await mkdtemp(join(tmpdir(),'puzzle-machine-release-'));
  // Remove only the temporary copy created by this test.
  t.after(async()=>{await rm(dir,{recursive:true,force:true});});
  for(const name of ['public','engine','server.js','package.json']) {
    await cp(new URL('../'+name,import.meta.url),join(dir,name),{recursive:true});
  }
  const placeholder=createServer();
  placeholder.listen(0,'127.0.0.1');
  await once(placeholder,'listening');
  const port=placeholder.address().port;
  await new Promise(resolve=>placeholder.close(resolve));
  const host='127.0.0.1', origin='https://play.example.com', url=`http://${host}:${port}`;
  const proc=spawn(process.execPath,['--max-old-space-size=256','server.js'],{
    cwd:dir,env:{PATH:process.env.PATH,PORT:String(port),HOST:host,NODE_ENV:'production',PUBLIC_ORIGIN:origin,TRUST_TUNNEL:'1'},
    stdio:['ignore','pipe','inherit']
  });
  const finished = once(proc,'exit');
  t.after(async()=>{proc.kill();await finished;});
  const [msg]=await once(proc.stdout,'data',{signal:AbortSignal.timeout(5000)});
  assert.equal(msg.toString().trim(),'The Puzzle Machine listening on '+url);
  const health=await fetch(url+'/healthz');
  assert.deepEqual(await health.json(),{ok:true});
  assert.equal((await fetch(url+'/engine/validate.js')).status,404);
  assert.match(await (await fetch(url+'/')).text(),/The Puzzle Machine/);
  const config={seed:'JUNE',length:'regular',level:'classic',kinds:['keys','objects','paper','logic','maps','order']};
  const send=from=>fetch(url+'/api/start',{method:'POST',headers:{Origin:from,'CF-Connecting-IP':'192.0.2.20',
    'Content-Type':'application/json'},body:JSON.stringify(config)});
  assert.equal((await send('https://another.example.com')).status,403);
  const correct=await send(origin);
  assert.equal(correct.status,201);
  assert.equal((await correct.json()).game.revision,0);
  assert.equal((await playOverHTTP(url,config)).solved.length,6);
});
