import {cover,help,places,sharedCase,poster,sizes,plural} from './ui.js';


import {nextRoll} from './shuffle.js';

const el=q=>document.querySelector(q),main=el('#app'),sheet=el('#sheet'),toast=el('#toast');
const sessionKey='puzzle:tab',bookKey='puzzle:bookmark';
let tab='',book='',token='',game=null,busy=false,controller=null,returnTo=null,timer,atlas,shared;
const local=()=>{
  try{
    const t='puzzle:check';localStorage.setItem(t,'1');localStorage.removeItem(t);
    book=localStorage.getItem(bookKey)||'';return true;
  }catch{return false;}
};
const durable=local();
try{tab=sessionStorage.getItem(sessionKey)||'';}catch{}
function save(){
  tab=token;
  try{sessionStorage.setItem(sessionKey,tab);}catch{}
  if(!game.remember)return;
  try{localStorage.setItem(bookKey,token);book=token;}
  catch{announce('This browser could not keep a bookmark. Keep this tab open.');}
}
function discard(id){
  if(book===id){
    book='';
    try{if(localStorage.getItem(bookKey)===id)localStorage.removeItem(bookKey);}catch{}
  }
  if(tab===id){
    tab='';
    try{sessionStorage.removeItem(sessionKey);}catch{}
  }
}
function clearNotice(){
  clearTimeout(timer);
  toast.classList.remove('show');
  toast.textContent='';
}
function announce(text){
  clearNotice();
  const slot=sheet.open?sheet.querySelector('.notice'):toast;
  if(!slot)return;
  slot.textContent=text;
  slot.classList.add('show');
  timer=setTimeout(()=>{slot.classList.remove('show');slot.textContent='';},3400);
}
function show(html,large=false,preserve=false){
  clearNotice();
  const y=sheet.querySelector('.sheet-body')?.scrollTop||0;
  const prior=document.activeElement?.dataset;
  if(!sheet.open)returnTo=document.activeElement;
  sheet.className='sheet'+(large?' large':'');
  sheet.innerHTML=html+'<div class="notice" role="status"></div>';
  if(!sheet.open)sheet.showModal();
  const body=sheet.querySelector('.sheet-body');
  if(body)body.scrollTop=preserve?y:0;
  const target=preserve&&prior?.do&&Array.from(sheet.querySelectorAll('button')).find(b=>!b.disabled&&
    ['do','index','id','side'].every(k=>b.dataset[k]===prior[k]));
  (target||sheet.querySelector('h2'))?.focus({preventScroll:true});
}
function hide(){
  clearNotice();
  if(sheet.open)sheet.close();
  sheet.innerHTML='';
  if(returnTo?.isConnected)returnTo.focus({preventScroll:true});
  returnTo=null;
}
async function api(endpoint,data,bearer){
  const headers={'Content-Type':'application/json'};
  if(bearer)headers['X-Case-Token']=bearer;
  const res=await fetch('/api/'+endpoint,{method:'POST',headers,body:JSON.stringify(data),cache:'no-store'});
  const result=await res.json();
  if(!res.ok)throw Object.assign(new Error(result.error||'Check the connection.'),{status:res.status});
  return result;
}
function inputs(){
  const data=new FormData(el('#generator')),seed=data.get('seed').trim(),venue=data.get('venue');
  return {v:data.get('v'),kinds:data.getAll('kinds'),level:data.get('level'),length:data.get('length'),
    ...(seed?{seed}:{}),...(venue?{venue}:{}),remember:data.has('remember')};
}
function count(){
  const f=inputs(),size=Math.max(f.kinds.length,sizes[f.length]);
  el('.generate').disabled=!f.kinds.length;
  el('#pick-tip').textContent=f.kinds.length?f.kinds.length+' selected':'Pick one or more';
  el('[data-do="all"]').textContent=f.kinds.length===8?'Clear all':'Select all';
  el('#how-many').textContent=plural(size,'puzzle');
  el('#error').textContent='';
}
function home(reset=true,again=null){
  controller?.stop();controller=null;game=null;token='';
  hide();
  if(reset){
    history.replaceState(null,'',location.pathname);
    shared=again;
  }
  main.innerHTML=cover(shared,tab||book,atlas.venues,atlas.remember&&durable);
  count();window.scrollTo(0,0);
  document.title='The Puzzle Machine';
}
async function enter(result,id){
  const {playRoom}=await import('./playroom.js');
  controller?.stop();
  hide();
  token=id;game=result.game;save();
  history.replaceState(null,'',location.pathname);
  controller=playRoom({
    main,sheet,show,hide,announce,home,get:()=>game,
    send:async(cmd,data={})=>{
      const rsp=await api('play',{cmd,revision:game.revision,...data},token);
      game=rsp.game;
      return rsp.event;
    },
    forget:async()=>{await api('forget',{},token);discard(token);home();},
    start
  });
  controller.draw(true);
}
async function start(settings=inputs()){
  if(!settings.kinds.length)return;
  if(settings.v==='3'&&!settings.seed)settings={...settings,seed:nextRoll(Boolean(settings.venue))};
  const result=await api('start',settings);
  await enter(result,result.token);
}
function routeError(error){
  if(error.status===404){
    discard(token||tab||book);
    home();
  }
  const msg=error.status?error.message:'The game could not connect. Please try again.';
  if(!game&&el('#error'))el('#error').textContent=msg;
  else announce(msg);
  if(!error.status)console.error(error);
}
async function guard(task){
  if(busy)return;
  busy=true;
  main.setAttribute('aria-busy','true');
  try{await task();}catch(e){routeError(e);}
  finally{busy=false;main.removeAttribute('aria-busy');}
}
async function action(cmd,b){
  if(controller)return controller.act(cmd,b);
  if(cmd==='home')home();
  if(cmd==='help')show(help());
  if(cmd==='close')hide();
  if(cmd==='locations'){
    show(places(atlas.venues,inputs().venue),true);
    if(matchMedia('(pointer:fine)').matches)el('#find').focus({preventScroll:true});
  }
  if(cmd==='place'){
    const v=atlas.venues.find(a=>a.id===b.dataset.venue);
    el('[name="venue"]').value=v?.id||'';
    el('#poster').innerHTML=poster(v);
    hide();el('[data-do="locations"]').focus({preventScroll:true});
  }
  if(cmd==='resume'){
    const id=tab||book;
    const result=await api('play',{cmd:'resume'},id);
    await enter(result,id);
  }
  if(cmd==='all'){
    const yes=inputs().kinds.length!==8;
    for(const q of document.querySelectorAll('[name="kinds"]'))q.checked=yes;
    count();
  }
  if(cmd==='code'){
    const wrap=el('#code-box');
    wrap.hidden=!wrap.hidden;
    b.setAttribute('aria-expanded',String(!wrap.hidden));
    if(!wrap.hidden)el('[name="seed"]').focus();
    else el('[name="seed"]').value='';
  }
}
// Repeated native dismissals can be non-cancelable. One Escape should go back
// exactly one layer, even after checking several pieces of evidence in a row.
sheet.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||e.isComposing||e.defaultPrevented)return;
  e.preventDefault();
  if(!e.repeat)guard(()=>action('close'));
});
sheet.addEventListener('cancel',e=>{
  if(e.cancelable){e.preventDefault();guard(()=>action('close'));}
});
sheet.addEventListener('close',()=>{
  if(sheet.open||!sheet.hasChildNodes())return; // hide() has already tidied up
  sheet.showModal();
  guard(()=>action('close'));
});
document.addEventListener('click',e=>{
  if(e.target===sheet){
    const b=sheet.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)guard(()=>action('close'));
    return;
  }
  const b=e.target.closest('button[data-do]');
  if(b&&!b.disabled)guard(()=>action(b.dataset.do,b));
});
document.addEventListener('submit',e=>{
  e.preventDefault();
  if(e.target.id==='generator')guard(()=>start());
});
document.addEventListener('change',e=>{if(e.target.closest('#generator'))count();});
document.addEventListener('input',e=>{
  if(e.target.id==='find'){
    const q=e.target.value.trim().toLowerCase();
    let shown=0;
    for(const area of sheet.querySelectorAll('.region')){
      let any=false;
      for(const b of area.querySelectorAll('button.site')){
        b.hidden=!(b.innerText||b.textContent).toLowerCase().includes(q)&&
          !area.querySelector('h3').textContent.toLowerCase().includes(q);
        if(!b.hidden){shown++;any=true;}
      }
      area.hidden=!any;
    }
    el('#empty-places').hidden=!!shown;
    el('.atlas').scrollTop=0;
  }else if(controller)controller.input(e.target);
});
document.addEventListener('keydown',e=>{
  if(!controller||e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.target.matches('input,textarea,select'))return;
  const cmd={m:'map',b:'bag',j:'journal'}[e.key.toLowerCase()];
  if(cmd&&!sheet.open){e.preventDefault();guard(()=>action(cmd));}
});
async function boot(){
  try{
    const r=await fetch('/api/atlas',{cache:'no-store'});
    if(!r.ok)throw Error();
    atlas=await r.json();shared=sharedCase(atlas.venues);home(false);
    if(location.search.includes('seed=')&&!shared)el('#error').textContent='That replay link is incomplete.';
  }catch{
    main.innerHTML='<div class="loading">Could not open the game. <button type="button" class="ghost" id="reload">Try again</button></div>';
    el('#reload').addEventListener('click',boot);
  }
}
boot();
