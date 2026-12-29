import {createServer} from 'node:http';
import {createHash,randomBytes} from 'node:crypto';
import {readFileSync, readdirSync} from 'node:fs';
import {isIP} from 'node:net';
import {pathToFileURL} from 'node:url';
import {gzipSync} from 'node:zlib';
import {generate} from './engine/generate.js';
import {illustrate} from './engine/fiction/story.js';
import {invitation} from './engine/fiction/bills.js';
import {begin,play,view} from './engine/quiet.js';
import {checkpoints,acceptsToken,copyProgress} from './engine/checkpoints.js';
import {atlas} from './engine/second/catalog.js';
import {UserError} from './engine/settings.js';

const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',
  svg:'image/svg+xml',woff2:'font/woff2',webp:'image/webp',png:'image/png',ico:'image/x-icon'};
const assets=new Map();
const base=new URL('./public/',import.meta.url);
const client=createHash('sha256');
const compress=(mime,data)=>data.length>900&&/^(text|image\/svg)/.test(mime)?gzipSync(data,{level:7}):null;
for(const path of readdirSync(base,{recursive:true}).sort()) {
  if(!/^(?:art\/|fonts\/)?[a-zA-Z0-9_-]+\.[a-z0-9]+$/.test(path)) continue;
  const mime=types[path.split('.').pop()];
  if(mime) {
    const data=readFileSync(new URL(path,base));
    if(/\.(js|css)$/.test(path))client.update(path+':'+data.length+':').update(data);
    assets.set('/'+path,{mime,data,zipped:compress(mime,data)});
  }
}
// The edge can give a bare .js URL a longer life than the HTML that
// points to it. A content directory also versions every relative import,
// including the playroom loaded only after a player begins a mystery.
const revision=client.digest('hex').slice(0,20);
const clientRoot='/assets/'+revision;
const versioned=/^\/assets\/([a-f0-9]{20})(\/[a-zA-Z0-9_-]+\.(?:js|css))$/;
const entry=assets.get('/index.html');
entry.data=Buffer.from(entry.data.toString().replace(/(src|href)="(\/[a-zA-Z0-9_-]+\.(?:js|css))"/g,
  (_,attr,path)=>attr+'="'+clientRoot+path+'"'));
entry.zipped=compress(entry.mime,entry.data);
assets.set('/',entry);

const policy={
  'X-Content-Type-Options':'nosniff',
  'Referrer-Policy':'no-referrer',
  'Cross-Origin-Resource-Policy':'same-origin',
  'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  'Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=()',
  'X-Frame-Options':'DENY'
};
const MAX_BODY=2048;
async function readBody(req) {
  if(!/^application\/json(\s*;\s*charset=utf-8)?$/i.test(req.headers['content-type']||'')) throw new UserError('JSON only.',415);
  if(Number(req.headers['content-length'])>MAX_BODY) throw new UserError('Request too large.',413);
  const chunks=[];let bytes=0;
  for await (const chunk of req) {
    bytes+=chunk.length;
    if(bytes>MAX_BODY) throw new UserError('Request too large.',413);
    chunks.push(chunk);
  }
  try {return JSON.parse(Buffer.concat(chunks).toString('utf8'));}
  catch {throw new UserError('Unreadable request.');}
}
function limit(buckets,key,max,perMinute,now) {
  const old=buckets.get(key);
  if(old) buckets.delete(key);
  else if(buckets.size>=4096) buckets.delete(buckets.keys().next().value);
  const available=old?Math.min(max,old.tokens+Math.max(0,now-old.t)*perMinute/60000):max;
  const accepted=available>=1;
  buckets.set(key,{tokens:accepted?available-1:available,t:now});
  if(!accepted) throw new UserError('Take a short breather, then try again.',429);
}
function peer(req,trust) {
  const address=req.socket.remoteAddress||'local';
  const forwarded=req.headers['cf-connecting-ip'];
  return trust&&['127.0.0.1','::ffff:127.0.0.1','::1'].includes(address)&&typeof forwarded==='string'&&isIP(forwarded)?forwarded:address;
}
export function app({
  maxGames=512,ttl=24*3600*1000,clock=Date.now,
  trust=process.env.TRUST_TUNNEL==='1',origin=process.env.PUBLIC_ORIGIN||'',
  rateLimit=true,saveDir=process.env.SAVE_DIR||'',maxSaves=256,saveTtl=7*86400000
}={}) {
  const sessions=new Map(),buckets=new Map();
  const save=checkpoints(saveDir,{clock,limit:maxSaves,ttl:saveTtl});
  const locations=Buffer.from(JSON.stringify({venues:atlas,remember:!!save}));
  const zippedLocations=gzipSync(locations);
  function commit(token,state,now){
    if(state.remember){
      try{save.write(token,state);}
      catch{throw new UserError('Could not save this move. Try again.',503);}
    }
    sessions.delete(token);
    if(sessions.size>=maxGames)sessions.delete(sessions.keys().next().value);
    sessions.set(token,{state,at:now});
  }
  function expire(now) {
    // Entries are ordered by last access. No timer or storage service is required.
    for(const [token,entry] of sessions) {
      if(now-entry.at<ttl) break;
      sessions.delete(token);
    }
  }
  const server=createServer({maxHeaderSize:16384,headersTimeout:8000,requestTimeout:12000,
    keepAliveTimeout:5000,connectionsCheckingInterval:3000},async(req,res)=>{
    function send(status,data,type='application/json; charset=utf-8',cache='no-store') {
      const payload=Buffer.isBuffer(data)?data:Buffer.from(JSON.stringify(data));
      const headers={...policy,'Content-Type':type,'Cache-Control':cache,'Content-Length':payload.byteLength};
      if(req.method==='POST')headers['X-Puzzle-Edition']='3';
      if(status===429) headers['Retry-After']='5';
      if(status===413) headers.Connection='close';
      res.writeHead(status,headers);
      res.end(req.method==='HEAD'?undefined:payload);
    }
    try {
      const path=req.url.split('?',1)[0];
      if(rateLimit){
        limit(buckets,'network',950,9500,clock());
        if(req.method!=='POST')limit(buckets,'reads:'+peer(req,trust),170,600,clock());
      }
      if(req.method==='GET'||req.method==='HEAD') {
        if(path==='/healthz') return send(200,{ok:true});
        if(path==='/api/atlas'){
          const zip=/(?:^|,)\s*gzip\s*(?:,|$)/i.test(req.headers['accept-encoding']||'');
          res.setHeader('Vary','Accept-Encoding');
          if(zip)res.setHeader('Content-Encoding','gzip');
          return send(200,zip?zippedLocations:locations);
        }
        const build=versioned.exec(path);
        const asset=assets.get(build?build[2]:path);
        if(!asset) throw new UserError('Page not found.',404);
        // An open cover can ask for its first lazy module after a change.
        // Do not let a cache store current bytes at an earlier revision.
        if(build&&build[1]!==revision){
          res.setHeader('Location',clientRoot+build[2]);
          return send(302,Buffer.alloc(0),asset.mime);
        }
        const gzip=asset.zipped && /(?:^|,)\s*gzip\s*(?:,|$)/i.test(req.headers['accept-encoding']||'');
        if(asset.zipped) res.setHeader('Vary','Accept-Encoding');
        if(gzip) res.setHeader('Content-Encoding','gzip');
        const cache=build?'public, max-age=31536000, immutable':
          /^\/(art|fonts)\//.test(path)?'public, max-age=3600':'no-store';
        return send(200,gzip?asset.zipped:asset.data,asset.mime,cache);
      }
      if(req.method!=='POST') throw new UserError('Method not allowed.',405);
      if(path!=='/api/start'&&path!=='/api/play'&&path!=='/api/forget'&&path!=='/api/invitation') throw new UserError('Not found.',404);
      if(['same-site','cross-site'].includes(req.headers['sec-fetch-site'])||(origin&&req.headers.origin&&req.headers.origin!==origin))
        throw new UserError('Open the game on its own site.',403);
      const address=peer(req,trust);
      if(rateLimit) {
        limit(buckets,'all',450,3600,clock());
        limit(buckets,'moves:'+address,100,300,clock());
        if(path==='/api/start') {
          limit(buckets,'starts',36,180,clock());
          limit(buckets,'new:'+address,12,30,clock());
        }else if(path==='/api/invitation'){
          limit(buckets,'invitations',18,90,clock());
          limit(buckets,'preview:'+address,8,20,clock());
        }
      }
      const body=await readBody(req);
      // A link preview must not evict a game or mint a bookmark. Generate
      // with the same bounded validation as play, including possible redraws.
      if(path==='/api/invitation'){
        if(!body||typeof body!=='object'||Array.isArray(body)||!body.seed||
          Object.keys(body).some(k=>!['v','kinds','seed','length','level','venue'].includes(k)))
          throw new UserError('Invalid invitation.');
        return send(200,invitation(generate(body)));
      }
      const now=clock();
      expire(now);
      if(path==='/api/start') {
        if(!body||typeof body!=='object'||Array.isArray(body)||
           Object.keys(body).some(key=>!['kinds','seed','level','v','length','venue','remember'].includes(key))||
           (body.remember!==undefined&&typeof body.remember!=='boolean')||(body.remember&&!save))
          throw new UserError('Invalid case settings.');
        const seed=body.seed===undefined||body.seed===''?randomBytes(5).toString('hex'):body.seed;
        const state=begin(generate({...body,seed}));
        const token=randomBytes(24).toString('base64url');
        state.remember=body.remember===true;
        const start=illustrate(state,{token,game:view(state)});
        commit(token,state,now);
        return send(201,start);
      }
      const token=req.headers['x-case-token'];
      if(!acceptsToken(token))throw new UserError('No case on this device.',404);
      if(path==='/api/forget'){
        save?.forget(token);sessions.delete(token);
        return send(200,{forgotten:true});
      }
      if(!body||typeof body!=='object'||Array.isArray(body)||
        Object.keys(body).some(k=>!['cmd','id','index','side','step','confirm','revision','choice'].includes(k)))
        throw new UserError('Invalid action.');
      let entry=sessions.get(token);
      if(!entry&&save){
        const restored=save.read(token);
        if(restored)entry={state:restored,at:now};
      }
      if(!entry)throw new UserError('This save has expired. You can replay the case.',404);
      const state=entry.state.remember?copyProgress(entry.state):entry.state;
      const result=illustrate(state,play(state,body));
      if(body.cmd==='resume'){
        sessions.delete(token);
        if(sessions.size>=maxGames)sessions.delete(sessions.keys().next().value);
        sessions.set(token,{state,at:now});
      }else commit(token,state,now);
      return send(200,result);
    } catch(e) {
      if(res.headersSent||res.destroyed) return;
      if(e instanceof UserError) return send(e.status,{error:e.message});
      console.error('Case service:',e.message,e.cause?.message??'');
      send(500,{error:'Could not prepare that case. Try a different seed.'});
    }
  });
  if(save){
    const timer=setInterval(()=>{try{save.prune(clock());}catch{console.error('Checkpoint cleanup failed.');}},3600000);
    timer.unref();
    server.once('close',()=>clearInterval(timer));
  }
  server.maxConnections=128;
  server.maxRequestsPerSocket=256;
  return server;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url) {
  const port=Number(process.env.PORT||3000);
  const host=process.env.HOST||'127.0.0.1';
  if(process.env.TRUST_TUNNEL==='1'&&!['127.0.0.1','::1'].includes(host))
    throw new Error('The tunnel requires a loopback listener.');
  if(process.env.TRUST_TUNNEL==='1'&&process.env.NODE_ENV==='production'&&
      (!process.env.PUBLIC_ORIGIN?.startsWith('https://')||new URL(process.env.PUBLIC_ORIGIN).origin!==process.env.PUBLIC_ORIGIN))
    throw new Error('Set PUBLIC_ORIGIN to the public HTTPS origin without a trailing slash.');
  app().listen(port,host,()=>console.log('The Puzzle Machine listening on http://'+host+':'+port));
}
