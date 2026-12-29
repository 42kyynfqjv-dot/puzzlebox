import * as pages from './desk.js';
import {fresh,choose,puzzle} from './props.js';
import {player} from './music.js';
import {icon} from './art.js';
import {help} from './ui.js';

// The game owns one room and one open object. Menus and the pencil marks
// sit on top. Returning from them never re-examines an object or asks for a hint.
export function playRoom({main,sheet,show,hide,get,send,announce,home,start,forget}){
  const drafts=new Map();
  let pane='',discovery='',pausedScroll=0,reading=null,adjusting=false,focusButton=null;
  const music=player(a=>{
    if(pane==='music'&&!adjusting)show(pages.recordPlayer(get(),a),false,true);
  });
  const first=get();
  music.setup(first.case.site,first.case.family,first.config.seed);
  function draft(obj){
    if(!drafts.has(obj.id))drafts.set(obj.id,fresh(obj.board));
    return drafts.get(obj.id);
  }
  function page(name,html,wide=false,preserve=false){
    if(pane==='object'&&name!=='object'){
      pausedScroll=sheet.querySelector('.sheet-body')?.scrollTop||0;
      focusButton=document.activeElement?.dataset.do;
    }
    pane=name;show(html,wide,preserve);
  }
  function object(preserve=false){
    const g=get(),s=g.focus;
    if(!s)return closePage();
    const back=pane&&pane!=='object';
    page('object',s.board?puzzle(g,s,draft(s)):pages.examine(g,discovery!==s.id),!!s.board,preserve);
    if(back){
      sheet.querySelector('.sheet-body').scrollTop=pausedScroll;
      if(focusButton)sheet.querySelector('[data-do="'+focusButton+'"]')?.focus({preventScroll:true});
    }
  }
  function closePage(){
    pane='';reading=null;hide();
  }
  function draw(initial=false){
    const g=get();
    main.innerHTML=g.ending?pages.finale(g):pages.desk(g);
    if(initial){
      window.scrollTo(0,0);
      main.querySelector('h1')?.focus({preventScroll:true});
    }
    document.title=(g.ending?'Case closed':g.case.venue)+' · The Puzzle Machine';
    if(g.focus)object();
  }
  async function close(){
    if(pane==='unwrapped'){closePage();return draw(true);}
    if(get().focus&&pane!=='object')return object();
    if(get().focus)await send('back');
    closePage();
  }
  async function copy(){
    const input=sheet.querySelector('#share-url');
    try{await navigator.clipboard.writeText(input.value);announce('Replay link copied.');}
    catch{input.focus();input.select();input.setSelectionRange(0,input.value.length);announce('Copy the selected link.');}
  }
  async function request(step){
    const q=await send('hint',{step,...(step===3?{confirm:true}:{})});
    page('hint',pages.hint(q));
  }
  function adjust(target){
    if(target.id==='volume'){
      adjusting=true;
      music.volume(Number(target.value));
      adjusting=false;
      const out=sheet.querySelector('output');
      if(out)out.textContent=target.value+'%';
      const muted=sheet.querySelector('[data-do="mute"][aria-label="Unmute"]');
      if(muted){
        muted.setAttribute('aria-label','Mute');
        muted.innerHTML=icon('sound');
      }
    }
  }
  async function sound(cmd,i){
    const a=music.status();
    try{
      if(cmd==='sound')return a.playing||a.starting?music.pause():await music.play();
      if(cmd==='mute')return music.mute();
      await music.select(cmd==='track'?i:a.index+(cmd==='forward'?1:-1));
    }catch{if(pane==='music')announce('Audio could not start here. You can still play the game.');}
  }
  async function act(cmd,button){
    const g=get(),s=g.focus,id=button?.dataset.id,i=Number(button?.dataset.index);
    switch(cmd){
      case 'close':return close();
      case 'home':return home();
      case 'again':return start({...g.config,seed:undefined,remember:false});
      case 'menu':return page(cmd,pages.menu(g));
      case 'story':return g.story&&page(cmd,pages.story(g));
      case 'remove-save':return page(cmd,pages.forget());
      case 'forget':return forget();
      case 'help':return page(cmd,help());
      case 'share':return page(cmd,pages.share(g));
      case 'copy':return copy();
      case 'music':return page(cmd,pages.recordPlayer(g,music.status()));
      case 'previous':case 'forward':case 'track':case 'sound':case 'mute':void sound(cmd,i);return;
      case 'map':return page(cmd,pages.rooms(g));
      case 'go':
        if(Number(id)!==g.location)await send('go',{id:Number(id)});
        closePage();draw(true);return;
      case 'inspect':
        await send('inspect',{id});discovery='';return object();
      case 'bag':case 'back-bag':
        reading=null;return page('bag',pages.bag(g));
      case 'read':
        reading=(await send('read',{id})).paper;
        return page('read',pages.read(reading,get()));
      case 'take':{
        const name=s.inside.find(x=>x.id===id).name;
        await send('take',{id});
        if(get().focus){
          object();
          const next=sheet.querySelector('[data-do="take"]');
          if(next){
            next.focus({preventScroll:true});
            next.scrollIntoView({block:'nearest',behavior:'instant'});
          }
        }
        else {
          closePage();draw();
          main.querySelector('h1')?.focus({preventScroll:true});
        }
        announce(name+' taken.');return;
      }
      case 'place':{
        const q=await send('place',{id});
        if(q.type==='apart'){announce('The two sit apart.');return;}
        reading=null;pausedScroll=0;focusButton=null;return object();
      }
      case 'journal':return page(cmd,pages.journal((await send('journal')).leaves,get().story?.pages));
      case 'hint':return request(1);
      case 'more':return request(2);
      case 'explicit':return page(cmd,pages.explicit());
      case 'last':return request(3);
      case 'recover':{
        await send('recover');
        const closed=get();
        if(closed.story?.reveal&&closed.ending?.archive?.parcel)
          return page('unwrapped',pages.unpack(closed));
        closePage();return draw(true);
      }
      case 'perform':if(pane==='unwrapped')return close();return;
    }
    if(!s?.board)return;
    const b=s.board,state=draft(s),key=s.id;
    state.openNotes=!!sheet.querySelector('.pencil[open]');
    state.feedback='';
    switch(cmd){
      case 'submit':{
        const result=await send('try',{id:key,choice:state.choice});
        if(result.type==='retry'){state.feedback='That didn’t work. Nothing has been lost.';break;}
        discovery=key;
        drafts.delete(key);
        const header=main.querySelector('.brief');
        if(get().story&&header)header.innerHTML=pages.brief(get());
        return object();
      }
      case 'sample':await send('sample',{id:key,index:-1,side:i});state.side=i;break;
      case 'pick':{
        const q=b.options[i];
        if((b.mode==='dust'&&!q.details)||(b.mode==='hollow'&&!q.sound)||
          (b.mode==='lining'&&!q.inside)||(b.mode==='powder'&&!q.print)){
          await send('sample',{id:key,index:i});
          state.tapped.add(i);break;
        }
        choose(b,state,i);
        break;
      }
      case 'remove':state.choice.splice(i,1);break;
      case 'reset':{
        const {notes,describe,openNotes}=state;
        drafts.set(key,{...fresh(b),notes,describe,openNotes});break;
      }
      case 'undo':if(b.mode==='trail'){
        state.trail.pop();state.choice=state.trail.slice(-1);
      }else state.choice.pop();break;
      case 'strike':if(state.tapped.has(i))state.tapped.delete(i);else state.tapped.add(i);break;
      case 'turn-disc':state.offset+=i;break;
      case 'rotate':state.rotation=(state.rotation+1)%4;break;
      case 'describe':state.describe=!state.describe;break;
      case 'crank':state.dial=(state.dial+i+26)%26;break;
      case 'flip':state.flipped=!state.flipped;break;
      case 'overlay':state.covered=!state.covered;break;
      case 'mark':state.notes[id]=((state.notes[id]||0)+1)%3;break;
      default:return;
    }
    object(true);
  }
  function stop(){music.dispose();drafts.clear();}
  return {draw,act,input:adjust,stop};
}
