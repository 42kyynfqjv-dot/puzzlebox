import {btn,cover,frame,help,sharedCase,shareURL,esc,sizes,plural} from './ui.js';
import {desk,rooms,blocked,bag,journal,share,pickup,found,waiting,inspectItem,readRecord,finale} from './desk.js';
import {puzzle,choose,fresh} from './props.js';
import {icon} from './art.js';

const main=document.querySelector('#app'),sheet=document.querySelector('#sheet'),toast=document.querySelector('#toast');
let active=null,token='',game=null,saved=null,drafts=new Map(),busy=false,lastFocus=null,timer;
const storeKey='pm:most-recent-v1';
try { saved=JSON.parse(localStorage.getItem(storeKey)); } catch { /* private browsing */ }
if(!saved?.token || typeof saved.token!=='string' || !Array.isArray(saved.config?.kinds)) saved=null;
function save() {
  saved={token,config:game.config,title:game.case.title};
  try {localStorage.setItem(storeKey,JSON.stringify(saved));} catch {}
}
function announce(text) {
  clearTimeout(timer);
  toast.textContent=text;
  toast.classList.add('show');
  timer=setTimeout(()=>toast.classList.remove('show'),3500);
}
function show(html,wide=false,preserve=false) {
  const old=sheet.querySelector('.sheet-body')?.scrollTop||0;
  const focus=document.activeElement;
  const key=focus?.dataset.do,index=focus?.dataset.index,id=focus?.dataset.id;
  if(!sheet.open) lastFocus=document.activeElement;
  sheet.innerHTML=html;
  sheet.className=wide?'sheet wide-sheet':'sheet';
  if(!sheet.open) sheet.showModal();
  const body=sheet.querySelector('.sheet-body');
  if(body) body.scrollTop=preserve?old:0;
  const next=preserve&&Array.from(sheet.querySelectorAll('button')).find(el=>
    el.dataset.do===key && el.dataset.index===index && el.dataset.id===id && !el.disabled);
  (next||sheet.querySelector('h2'))?.focus({preventScroll:true});
}
function close() {
  active=null;
  if(sheet.open) sheet.close();
  sheet.innerHTML='';
  if(lastFocus?.isConnected) lastFocus.focus({preventScroll:true});
  lastFocus=null;
}
sheet.addEventListener('cancel',e=>{e.preventDefault();if(!busy) close();});
sheet.addEventListener('click',e=>{
  if(busy||e.target!==sheet) return;
  const b=sheet.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom) close();
});
function draw(focus=false) {
  const el=lastFocus, oldId=el?.dataset?.id, oldCmd=el?.dataset?.do;
  document.title=game.case.title+' · The Puzzle Machine';
  main.innerHTML=game.ending?finale(game):desk(game);
  if(oldCmd) lastFocus=Array.from(main.querySelectorAll('[data-do]')).find(q=>q.dataset.do===oldCmd&&q.dataset.id===oldId);
  if(focus) {window.scrollTo(0,0);main.querySelector('h1')?.focus({preventScroll:true});}
}
function setup(shared=null) {
  close();
  drafts.clear();
  game=null;token='';
  document.title='The Puzzle Machine';
  main.innerHTML=cover(shared,saved);
  window.scrollTo(0,0);
  const form=main.querySelector('#generator');
  form.addEventListener('change',refresh);
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(busy) return;
    const values=new FormData(form),kinds=values.getAll('kinds');
    if(!kinds.length) return;
    const seed=String(values.get('seed')).trim();
    const config={v:'1',level:values.get('level'),length:values.get('length'),kinds,seed};
    const error=main.querySelector('#setup-error');
    error.textContent='';
    const make=main.querySelector('#generate');
    make.disabled=true;
    make.querySelector('span').textContent='Preparing case…';
    try {await start(config);}
    catch(e) {
      error.textContent=e.message;
      make.querySelector('span').textContent='Generate mystery';
      refresh();
    }
  });
  refresh();
}
function refresh() {
  const form=main.querySelector('#generator');
  if(!form) return;
  const chosen=form.querySelectorAll('[name=kinds]:checked').length;
  const total=form.querySelectorAll('[name=kinds]').length;
  const n=sizes[form.querySelector('[name=length]:checked').value];
  form.querySelector('#pick-tip').textContent=chosen?chosen+' selected':'Pick one or more';
  form.querySelector('[data-do=all]').textContent=chosen===total?'Clear all':'Select all';
  const more=chosen>n?' · fits your mix':'';
  form.querySelector('#how-many').textContent=plural(Math.max(n,chosen),'puzzle')+more;
  form.querySelector('#generate').disabled=!chosen||busy;
}
async function request(route,body,tok='') {
  if(busy) throw new Error('Please wait a moment.');
  busy=true;
  const headers={'Content-Type':'application/json'};
  if(tok) headers['X-Case-Token']=tok;
  try {
    const response=await fetch('/api/'+route,{method:'POST',headers,body:JSON.stringify(body),signal:AbortSignal.timeout(14000)});
    if(!response.headers.get('content-type')?.includes('application/json')) throw new Error('Could not reach the case service.');
    const data=await response.json();
    if(!response.ok) throw Object.assign(new Error(data.error),{status:response.status});
    return data;
  } catch(e) {
    if(!e.status) throw new Error('Connection interrupted. Check your connection and try again.');
    throw e;
  } finally {busy=false;}
}
async function start(config) {
  const data=await request('start',config);
  close();
  game=data.game;token=data.token;
  drafts=new Map();
  save();draw(true);
  if(location.search) history.replaceState(null,'','/');
  const info=`<div class="briefing"><div class="eyebrow">${esc(game.case.venue)} · ${esc(game.case.date)}</div>
    <p>${esc(game.case.intro)}</p>
    <p class="muted">Inspect a marked object, or open Rooms to explore. You can always return to this note in the journal.</p>
    ${btn('close','Start investigating '+icon('arrow'),'primary wide')}</div>`;
  show(frame(esc(game.case.title),info,{tag:'New case · '+plural(game.total,'puzzle')}));
}
async function move(cmd,details={}) {
  const data=await request('play',{revision:game.revision,cmd,...details},token);
  game=data.game;
  save();return data.event;
}
async function go(id) {
  const room=game.rooms[id];
  if(!room.available) {show(blocked(game,room));return false;}
  close();
  if(game.location!==id) await move('go',{id});
  draw(true);
  return true;
}
function openSpot(id) {
  active=id;
  const s=game.spots.find(x=>x.id===id);
  if(!s) return;
  if(s.type==='pickup') return show(pickup(game,s));
  if(s.done) return show(readRecord(s));
  if(!s.ready) return show(waiting(game,s));
  if(!drafts.has(id)) drafts.set(id,fresh(s.board));
  show(puzzle(game,s,drafts.get(id)),true);
}
function redrawPuzzle(revealHint=false) {
  const s=game.spots.find(x=>x.id===active);
  if(!s?.board||!drafts.has(active)) return;
  show(puzzle(game,s,drafts.get(active)),true,true);
  if(revealHint) sheet.querySelector('.hints')?.scrollIntoView({block:'center'});
}
function lead() {
  if(game.recovery!==undefined) return show(frame('Ready for collection',`<p>All the evidence is in. Go to ${esc(game.rooms[game.recovery].name)}.</p>${btn('recover',esc(game.case.collect),'primary wide')}`));
  const s=game.spots.find(x=>!x.done&&(x.ready||x.type==='pickup'));
  if(s) return show(frame('A lead in this room',`<p>Take a closer look at <strong>${esc(s.name)}</strong>. ${s.type==='pickup'?'You can pick it up.':'All its evidence is here. Open it for more detailed hints.'}</p>${btn('spot',icon('search')+' Inspect','primary wide',`data-id="${s.id}"`)}`));
  const room=game.rooms.find(r=>r.available&&r.playable);
  if(room) show(frame('A lead nearby',`<p>There’s something you can work on in <strong>${esc(room.name)}</strong>.</p>${btn('go','Go to '+esc(room.name),'primary wide',`data-id="${room.id}"`)}`));
}
function returnHome() {
  history.replaceState(null,'','/');
  setup();
}
async function resume() {
  try {
    const data=await request('play',{cmd:'resume'},saved.token);
    close();game=data.game;token=saved.token;
    drafts=new Map();draw(true);
    if(location.search) history.replaceState(null,'','/');
  } catch(e) {
    if(e.status!==404) throw e;
    const c=saved.config;
    saved=null;
    try {localStorage.removeItem(storeKey);} catch {}
    setup(c);
    main.querySelector('#setup-error').textContent='The save expired. Your case settings are ready for a fresh replay.';
  }
}
async function action(button) {
  if(busy||button.disabled) return;
  const {do:cmd,id}=button.dataset;
  if(cmd==='close') {close();return;}
  if(cmd==='seed') {
    const shown=button.parentElement.classList.toggle('with-seed');
    button.setAttribute('aria-expanded',String(shown));
    if(shown) main.querySelector('#seed').focus();
    else main.querySelector('#seed').value='';
    return;
  }
  if(cmd==='all') {
    const boxes=main.querySelectorAll('[name=kinds]');
    const check=Array.from(boxes).some(b=>!b.checked);
    boxes.forEach(input=>input.checked=check);
    refresh();return;
  }
  if(cmd==='help') return show(help());
  if(cmd==='resume') return resume();
  if(cmd==='home') return returnHome();
  if(cmd==='leave') return show(frame('Leave this case?',`<p>Your most recent case is saved here until you start another one or the save expires. You can also share the seed to replay it from the beginning.</p><div class="inline-actions">${btn('close','Keep playing','outline')}${btn('home','New case','primary')}</div>`));
  if(cmd==='rooms') return show(rooms(game));
  if(cmd==='bag') return show(bag(game));
  if(cmd==='journal') return show(journal(game));
  if(cmd==='share') return show(share(game));
  if(cmd==='copy') {
    const input=sheet.querySelector('#case-link');
    try { await navigator.clipboard.writeText(shareURL(game.config));button.textContent='Link copied'; }
    catch { input.focus();input.select();button.textContent='Select & copy the link above'; }
    return;
  }
  if(cmd==='lead') return lead();
  if(cmd==='go') return go(Number(id));
  if(cmd==='spot') return openSpot(id);
  if(cmd==='inspect-item') return show(inspectItem(game,game.inventory.find(it=>it.id===id)));
  if(cmd==='follow') {
    const it=game.inventory.find(x=>x.id===id);
    if(await go(it.room) && it.station) openSpot(it.station);
    return;
  }
  if(cmd==='take') {
    const e=await move('take',{id});draw();show(found(game,e));return;
  }
  if(cmd==='recover') {
    if(game.location!==game.recovery) await go(game.recovery);
    await move('recover');close();draw(true);return;
  }
  const s=game.spots.find(x=>x.id===active),state=drafts.get(active);
  if(!s||!state) return;
  const i=Number(button.dataset.index);
  switch(cmd) {
    case 'pick':choose(s.board,state,i);break;
    case 'crank':state.dial=(state.dial+i+26)%26;break;
    case 'reset':state.choice=fresh(s.board).choice;state.feedback='';state.trail=[];break;
    case 'remove':state.choice.splice(i,1);state.feedback='';break;
    case 'mark':state.notes[id]=((state.notes[id]||0)+1)%3;break;
    case 'rotate':state.rotation=(state.rotation+1)%4;break;
    case 'describe':state.describe=!state.describe;break;
    case 'flip':state.flipped=!state.flipped;break;
    case 'overlay':state.covered=!state.covered;break;
    case 'hint':await move('hint',{id:active});state.feedback='';redrawPuzzle(true);return;
    case 'submit': {
      const event=await move('try',{id:active,choice:state.choice});
      if(event.type==='found') {
        drafts.delete(s.id);draw();show(found(game,event));return;
      }
      state.feedback='That didn’t fit. Adjust your choice or open a hint.';
      break;
    }
    default:return;
  }
  redrawPuzzle();
}
document.addEventListener('click',event=>{
  const b=event.target.closest('[data-do]');
  if(!b) return;
  action(b).catch(async e=>{
    if(e.status===409||e.status===404) {
      try { await resume(); } catch {}
    }
    if(sheet.open) {
      sheet.querySelector('.service-error')?.remove();
      const note=document.createElement('p');note.className='service-error error';note.setAttribute('role','alert');note.textContent=e.message;
      sheet.querySelector('.sheet-head')?.after(note);
    } else announce(e.message);
  });
});
sheet.addEventListener('toggle',event=>{
  if(event.target.matches('.pencil')&&drafts.has(active)&&event.target.isConnected) drafts.get(active).openNotes=event.target.open;
},true);
document.addEventListener('keydown',e=>{
  if(!game||game.ending||sheet.open||e.ctrlKey||e.metaKey||e.altKey||busy) return;
  const cmd=({m:'rooms',b:'bag',j:'journal'})[e.key.toLowerCase()];
  if(cmd) {e.preventDefault();main.querySelector('button[data-do='+cmd+']')?.click();}
});
setup(sharedCase());

