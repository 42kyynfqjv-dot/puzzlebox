// Small, private, single-process checkpoint store for Linux. Only progress
// and replay settings persist. No generated cases, hints or answers on disk.
import {createHash,hkdfSync,createCipheriv,createDecipheriv,randomBytes} from 'node:crypto';
import {closeSync,constants,fsyncSync,lstatSync,mkdirSync,openSync,readFileSync,readdirSync,
  realpathSync,renameSync,statSync,unlinkSync,writeFileSync} from 'node:fs';
import {join,isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';
import {generate} from './generate.js';
import {begin} from './quiet.js';

const maxBytes=8192;
const filePattern=/^[a-f0-9]{64}\.pm2$/;
const pendingPattern=/^[a-f0-9]{64}\.pm2\.[a-f0-9]{16}\.part$/;
const tokenPattern=/^[a-zA-Z0-9_-]{32}$/;
const header=Buffer.from('PM02');
export const acceptsToken=t=>typeof t==='string'&&tokenPattern.test(t);
const indexOf=t=>createHash('sha256').update('case-id/').update(t).digest('hex')+'.pm2';
const key=t=>hkdfSync('sha256',Buffer.from(t,'base64url'),header,'Puzzle Machine save',32);

function encrypt(token,state,at){
  const {world:{config},revision,location,focus,mistakes,closed}=state;
  const payload={at,config,revision,location,focus,mistakes,closed};
  for(const k of ['bag','solved','visited','laid','examined','nudges'])payload[k]=[...state[k]];
  const iv=randomBytes(12);
  const cipher=createCipheriv('aes-256-gcm',key(token),iv,{authTagLength:16});
  cipher.setAAD(header);
  const encrypted=Buffer.concat([cipher.update(JSON.stringify(payload),'utf8'),cipher.final()]);
  const out=Buffer.concat([header,iv,cipher.getAuthTag(),encrypted]);
  if(out.length>maxBytes)throw new Error('Oversized checkpoint');
  return out;
}

function decrypt(token,raw,now,ttl){
  if(raw.length<33||!raw.subarray(0,4).equals(header))return;
  const cipher=createDecipheriv('aes-256-gcm',key(token),raw.subarray(4,16),{authTagLength:16});
  cipher.setAAD(header);
  cipher.setAuthTag(raw.subarray(16,32));
  const saved=JSON.parse(Buffer.concat([cipher.update(raw.subarray(32)),cipher.final()]).toString('utf8'));
  if(!Number.isFinite(saved.at)||now-saved.at>=ttl)return;
  const state=begin(generate(saved.config));
  for(const k of ['location','focus','revision','mistakes','closed'])state[k]=saved[k];
  for(const k of ['bag','solved','visited','laid'])state[k]=new Set(saved[k]);
  for(const k of ['examined','nudges'])state[k]=new Map(saved[k]);
  state.remember=true;
  return state;
}

export function copyProgress(s){
  const result={...s};
  for(const k of ['bag','solved','visited','laid'])result[k]=new Set(s[k]);
  result.nudges=new Map(s.nudges);
  result.examined=new Map([...s.examined].map(([id,x])=>[id,x.slice()]));
  return result;
}

export function checkpoints(path,{limit=256,ttl=7*86400000,clock=Date.now}={}){
  if(!path)return null;
  if(!isAbsolute(path)||!Number.isInteger(limit)||limit<1||limit>4096||!(ttl>0))throw new Error('Check SAVE_DIR or save bounds.');
  mkdirSync(path,{recursive:true,mode:0o700});
  const dir=realpathSync(path),stat=statSync(dir),assets=realpathSync(fileURLToPath(new URL('../public/',import.meta.url)));
  if(!stat.isDirectory()||(stat.mode&0o077)||stat.uid!==process.getuid?.()||dir===assets||dir.startsWith(assets+'/'))
    throw new Error('SAVE_DIR must be a private directory owned by the game user outside public.');
  const files=new Map();
  const remove=name=>{
    if(!files.has(name))return;
    try{unlinkSync(join(dir,name));}catch(e){if(e.code!=='ENOENT')throw e;}
    files.delete(name);
  };
  function prune(now){
    for(const [name,at] of files){
      if(files.size<=limit&&now-at<ttl)break;
      remove(name);
    }
  }
  const rows=[];
  for(const name of readdirSync(dir)){
    if(!filePattern.test(name)&&!pendingPattern.test(name))continue;
    const f=lstatSync(join(dir,name));
    if(!f.isFile())continue;
    if(pendingPattern.test(name)){unlinkSync(join(dir,name));continue;}
    rows.push([name,f.mtimeMs]);
  }
  rows.sort((a,b)=>a[1]-b[1]).forEach(([k,t])=>files.set(k,t));
  prune(clock());

  return {
    prune,
    forget(token){if(acceptsToken(token))remove(indexOf(token));},
    read(token){
      if(!acceptsToken(token))return;
      const file=indexOf(token);
      if(!files.has(file))return;
      const now=clock();
      if(now-files.get(file)>=ttl){remove(file);return;}
      let fd;
      try{
        const target=join(dir,file);
        const stat=lstatSync(target);
        if(stat.size>maxBytes||!stat.isFile()||(stat.mode&0o077))return;
        fd=openSync(target,constants.O_RDONLY|constants.O_NOFOLLOW);
        return decrypt(token,readFileSync(fd),now,ttl);
      }catch{return;}
      finally{if(fd!==undefined)closeSync(fd);}
    },
    write(token,state){
      if(!acceptsToken(token)||!state.remember)throw new Error('No consent to save');
      const now=clock(),data=encrypt(token,state,now),name=indexOf(token);
      const temp=join(dir,name+'.'+randomBytes(8).toString('hex')+'.part');
      try{
        writeFileSync(temp,data,{flag:'wx',mode:0o600,flush:true});
        renameSync(temp,join(dir,name));
      }catch(e){
        if(e.code!=='EEXIST')try{unlinkSync(temp);}catch{}
        throw e;
      }
      files.delete(name);files.set(name,now);
      prune(now);
      const fd=openSync(dir,constants.O_RDONLY|constants.O_DIRECTORY);
      try{fsyncSync(fd);}finally{closeSync(fd);}
    }
  };
}
