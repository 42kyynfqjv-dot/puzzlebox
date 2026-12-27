import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync,rmSync,readdirSync,statSync,chmodSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomBytes} from 'node:crypto';
import {begin,view,play} from '../engine/quiet.js';
import {generate} from '../engine/generate.js';
import {checkpoints,copyProgress} from '../engine/checkpoints.js';
import {replay} from './explorer.js';

const token=()=>randomBytes(24).toString('base64url');
const cfg={v:'2',seed:'PRIVATE-TEST',level:'expert',length:'long',kinds:['order','objects','logic']};
function directory(t){
  const dir=mkdtempSync(join(tmpdir(),'case-save-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  return dir;
}
test('encrypted private saves survive a fresh store after every move through the ending',t=>{
  const dir=directory(t),id=token();
  let s=begin(generate(cfg));
  const disk=checkpoints(dir);
  assert.equal(checkpoints(''),null);
  assert.throws(()=>disk.write(id,s));
  s.remember=true;
  const {game}=replay(view(s),action=>{
    const copy=copyProgress(s),reply=play(copy,action);
    assert.notEqual(copy.revision,s.revision);
    disk.write(id,copy);
    s=checkpoints(dir).read(id);
    assert.deepEqual(view(s),reply.game);
    return reply;
  });
  assert(game.ending);
  const files=readdirSync(dir);
  assert.equal(files.length,1);assert(!files[0].includes(id));
  const name=join(dir,files[0]),raw=readFileSync(name);
  assert(raw.length<8192&&!raw.includes(id)&&!raw.includes(cfg.seed)&&!raw.includes('expected'));
  assert.equal(statSync(name).mode&0o777,0o600);
  assert.equal(disk.read(token()),undefined);
  assert.equal(disk.read('../'+id),undefined);
  raw[raw.length-1]^=1;
  writeFileSync(name,raw);
  assert.equal(disk.read(id),undefined);
  writeFileSync(name,Buffer.alloc(8200));
  assert.equal(disk.read(id),undefined);
  disk.forget(id);assert.equal(readdirSync(dir).length,0);
});
test('volume, lifetime, folder permissions and abandoned files are bounded',t=>{
  const dir=directory(t),s=begin(generate(cfg)),first=token(),second=token();
  s.remember=true;
  let now=Date.now();
  const disk=checkpoints(dir,{ttl:2000,limit:1,clock:()=>now});
  disk.write(first,s);now+=10;disk.write(second,s);
  assert.equal(disk.read(first),undefined);
  assert.equal(disk.read(second).revision,0);
  assert.equal(readdirSync(dir).length,1);
  now+=2000;
  assert.equal(disk.read(second),undefined);
  assert.equal(readdirSync(dir).length,0);
  const temp='1'.repeat(64)+'.pm2.'+'2'.repeat(16)+'.part';
  writeFileSync(join(dir,temp),'');
  writeFileSync(join(dir,'other.txt'),'untouched');
  checkpoints(dir);
  assert.deepEqual(readdirSync(dir),['other.txt']);
  chmodSync(dir,0o755);
  assert.throws(()=>checkpoints(dir),/private directory/);
  assert.throws(()=>checkpoints('relative'));
});
