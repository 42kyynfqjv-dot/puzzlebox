import {bookmarks} from './bookmarks.js';
import {frame,btn,esc,cover,help,places,sharedCase,poster,sizes,plural} from './ui.js';


import {nextRoll} from './shuffle.js';

const el=q=>document.querySelector(q),main=el('#app'),sheet=el('#sheet'),toast=el('#toast');
const saves=bookmarks();
let token='',game=null,busy=false,controller=null,returnTo=null,timer,atlas,shared,choices=[];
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
  // The floating toast can fade. An inline status holds the sheet in
  // place until the next view, so the controls stay under the pointer.
  if(slot===toast)timer=setTimeout(clearNotice,3400);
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
async function api(endpoint,data,bearer,edition=game?.config.v){
  const headers={'Content-Type':'application/json'};
  if(bearer)headers['X-Case-Token']=bearer;
  const res=await fetch('/api/'+endpoint,{method:'POST',headers,body:JSON.stringify(data),cache:'no-store'});
  const result=await res.json();
  // A running client might briefly meet an older server during rollback.
  // That server cannot distinguish a later format from an expired save.
  if(res.status===404&&String(edition)==='3'&&!res.headers.has('X-Puzzle-Edition'))
    throw Object.assign(new Error('This edition is temporarily unavailable. Try again later.'),{status:503});
  if(!res.ok)throw Object.assign(new Error(result.error||'Check the connection.'),{status:res.status,bearer});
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
  main.innerHTML=cover(shared,saves.list().length,atlas.venues,atlas.remember&&saves.available);
  count();window.scrollTo(0,0);
  document.title='The Puzzle Machine';
}
// Case pages arrive with discoveries. A fresh or resumed game always
// starts with its own book, even if the previous one had the same seed.
function presentation(result,book){
  const story=result.story||book;
  return {...result.game,...(story?{story}:{}),...(result.aside?{aside:result.aside}:{})};
}
async function enter(result,id,starting=false){
  const {playRoom}=await import('./playroom.js');
  controller?.stop();
  hide();
  token=id;game=presentation(result);
  const stored=saves.save(game,id,starting);
  history.replaceState(null,'',location.pathname);
  controller=playRoom({
    main,sheet,show,hide,announce,home,get:()=>game,
    send:async(cmd,data={})=>{
      const rsp=await api('play',{cmd,revision:game.revision,...data},token);
      game=presentation(rsp,game.story);
      return rsp.event;
    },
    forget:async()=>{await api('forget',{},token);saves.discard(token);home();},
    start
  });
  controller.draw(true);
  if(!stored)announce('This browser could not keep a bookmark. Keep this tab open.');
}
async function start(settings=inputs()){
  if(!settings.kinds.length)return;
  if(settings.v==='3'&&!settings.seed)settings={...settings,seed:nextRoll(Boolean(settings.venue))};
  const result=await api('start',settings);
  await enter(result,result.token,true);
}
function routeError(error){
  if(error.status===404){
    saves.discard(error.bearer);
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
  if(cmd==='customise'){
    const remember=el('[name=remember]')?.checked;
    home(false);
    if(remember&&el('[name=remember]'))el('[name=remember]').checked=true;
    el('[name=kinds]')?.focus({preventScroll:true});
    return;
  }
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
  if(cmd==='resume'||cmd==='continue-case'){
    if(cmd==='resume'){
      choices=saves.list();
      if(!choices.length)return home(false);
      if(choices.length>1)return show(frame('Resume','<div class="stack">'+choices.map((q,i)=>
        btn('continue-case',esc(q.label),'outline','data-index="'+i+'"')).join('')+'</div>'));
    }
    const row=choices[cmd==='resume'?0:Number(b.dataset.index)];
    if(!row)return;
    const result=await api('play',{cmd:'resume'},row.id,row.edition);
    choices=[];
    await enter(result,row.id);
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
  if(e.target.id==='invitation'&&shared){
    const remember=new FormData(e.target).has('remember');
    guard(()=>start({...shared,remember}));
  }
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
    atlas=await r.json();shared=sharedCase(atlas.venues);
    if(shared){
      // Older servers do not have cover sheets. A transient failure or
      // an exhausted preview allowance must never block a valid replay.
      const a=new AbortController();
      const timeout=setTimeout(()=>a.abort(),3200);
      try{
        const [{invitation},card]=await Promise.all([
          import('./invitations.js'),
          fetch('/api/invitation',{method:'POST',cache:'no-store',signal:a.signal,
            headers:{'Content-Type':'application/json'},body:JSON.stringify(shared)})
            .then(r=>r.ok?r.json():null)
        ]);
        if(card){
          main.innerHTML=invitation(shared,card,atlas.venues,saves.list().length,atlas.remember&&saves.available);
          document.title=card.title+' · The Puzzle Machine';
          return;
        }
      }catch{/* Use the standard cover. */}
      finally{clearTimeout(timeout);}
    }
    home(false);
    if(location.search.includes('seed=')&&!shared)el('#error').textContent='That replay link is incomplete.';
  }catch{
    main.innerHTML='<div class="loading">Could not open the game. <button type="button" class="ghost" id="reload">Try again</button></div>';
    el('#reload').addEventListener('click',boot);
  }
}
boot();
