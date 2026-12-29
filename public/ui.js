import {plate,regions} from './atlas.js';
import {art,icon} from './art.js';
export const kinds={
  keys:['Keys & locks','Match keys to locks'],
  objects:['Hidden objects','Search secret spaces'],
  paper:['Torn papers','Piece together notes'],
  logic:['Deduction','Test alibis & accounts'],
  maps:['Floor plans','Trace routes & rooms'],
  order:['Mechanisms','Work gears & levers'],
  words:['Ciphers','Decode messages'],
  numbers:['Numbers','Balance books & loads']
};
export const levels={gentle:'Gentle',classic:'Classic',expert:'Expert'};
export const lengths={short:'Short',regular:'Standard',long:'Long'};
export const sizes={short:3,regular:6,long:10};
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const cap=s=>s[0].toUpperCase()+s.slice(1);
export const plural=(n,s,pl=s+'s')=>n+' '+(n===1?s:pl);
export const btn=(cmd,text,style='',attrs='')=>`<button type="button" class="${style}" data-do="${cmd}" ${attrs}>${text}</button>`;
export const field=(name,key,value,yes=false)=>`<label class="segment"><input type="radio" name="${name}" value="${key}" ${yes?'checked':''}><span>${value}</span></label>`;
const segments=(name,labels,current)=>`<div class="segments">${Object.entries(labels).map(([k,val])=>field(name,k,val,k===current)).join('')}</div>`;
export const ornament=`<span class="flourish">${icon('star',16)}</span>`;
export const badge=(name)=>`<span class="badge">${name}</span>`;

export function poster(place,classic=false){
  const choose=btn('locations',`<span class="sign-icon">${icon('pin',21)}</span>
    <span class="place-name"><small>Location</small><b>${esc(place?.name||'Any location')}</b></span>${icon('next',19)}`,
    'place-button','aria-haspopup="dialog"');
  return `<div class="postcard">${plate(place?.family||'any','cover',place?.id)}
    <div class="poster-border"></div><div class="masthead">
    <div class="wings">${icon('star',12)} After hours ${icon('star',12)}</div>
    <h1>The Puzzle<br><em>Machine</em></h1></div>
    ${classic?'<p class="legacy-label">First edition</p>':choose}</div>`;
}
export const headband=saved=>`<header class="headband"><div class="imprint"><span class="bookplate">${icon('key',18)}</span><span>Escape room mysteries</span></div>
  <nav>${saved?btn('resume',icon('restart',17)+' Resume','ghost'):''}${btn('help',icon('help',17)+' How to play','ghost')}</nav></header>`;
export const remember=canSave=>canSave?'<label class="remember"><input type="checkbox" name="remember">Remember on this device</label>':'';
export function cover(shared,saved,venues=[],canSave=false){
  const place=venues.find(v=>v.id===shared?.venue);
  const version=shared?.v||'3';
  return `<div class="front">
  ${headband(saved)}
  <div class="folio"><div id="poster">${poster(place,version==='1')}</div>
  <form id="generator" autocomplete="off">
    <input type="hidden" name="v" value="${version}"><input type="hidden" name="venue" value="${esc(place?.id)}">
    ${shared?`<div class="shared">${icon('link')} Shared case · ${esc(shared.seed)} ${btn('home','Start fresh','link')}</div>`:''}
    <fieldset class="picks" aria-describedby="pick-tip"><legend>Choose your puzzles</legend>
      <div class="picks-head"><span id="pick-tip" role="status">Pick one or more</span>${btn('all','Select all','link')}</div>
      <div class="pick-grid">${Object.entries(kinds).map(([k,[title]])=>`<label class="pick">
        <input name="kinds" type="checkbox" value="${k}" ${shared?.kinds.includes(k)?'checked':''}>
        <span class="face"><span class="tick">${icon('check',13)}</span><span class="vignette">${art(k)}</span><strong>${esc(title)}</strong></span></label>`).join('')}</div>
    </fieldset>
    <div class="settings">
    <fieldset><legend>Difficulty</legend>${segments('level',levels,shared?.level||'classic')}</fieldset>
    <fieldset><legend>Case length <span id="how-many"></span></legend>${segments('length',lengths,shared?.length||'regular')}</fieldset></div>
    <div class="extra">
      ${btn('code',icon('link',17)+' Replay code','link',`aria-controls="code-box" aria-expanded="${!!shared}"`)}
      ${remember(canSave)}
    </div>
    <label id="code-box" class="seed" ${shared?'':'hidden'}>Seed
      <span class="seed-wrap"><input name="seed" spellcheck="false" maxlength="32" pattern="[A-Za-z0-9_\\-]{1,32}" value="${esc(shared?.seed)}" placeholder="Leave blank for a fresh case"></span></label>
    <div class="send-row"><button type="submit" class="generate" ${shared?'':'disabled'}>Generate mystery ${icon('arrow',22)}</button></div>
    <p class="error" role="alert" id="error"></p>
  </form></div></div>`;
}

export function places(venues,current){
  const rows=Object.entries(regions).map(([key,name])=>`<section class="region">
    <div class="atlas-view">${plate(key,key)}</div><h3>${esc(name)}</h3>
    ${venues.filter(x=>x.family===key).map(x=>btn('place',`<span>${esc(x.name)}<small>${esc(x.locale)}</small></span>${icon(current===x.id?'check':'next',16)}`,
      'site',`data-venue="${esc(x.id)}" aria-pressed="${x.id===current}"`)).join('')}
    </section>`).join('');
  return frame('Location',`<div class="atlas-head"><label>${icon('search',18)}<input type="search" id="find" placeholder="Find a place" aria-label="Find a place"></label>
    ${btn('place','Any location','outline','data-venue=""')}</div><div class="regions">${rows}</div>
    <p id="empty-places" hidden>Try another name or district.</p>`,{style:'atlas'});
}
export function frame(title,body,{tag='',back='close',right='',style=''}={}) {
  return `<header class="sheet-head"><div>${tag?`<div class="eyebrow">${tag}</div>`:''}<h2 id="sheet-title" tabindex="-1">${title}</h2></div>
    <div class="sheet-tools">${right}${btn(back,icon('close'),'square','aria-label="Close"')}</div></header>
    <div class="sheet-body ${style}" tabindex="0">${body}</div>`;
}

export function help(){
  return frame('How to play',`<ol class="guide">
    <li>${icon('key',24)}<div><h3>Build a case</h3>Pick one or more puzzle types. Each appears at least once. A short case grows to fit your mix.</div></li>
    <li>${icon('pin',24)}<div><h3>Choose a setting</h3>Any location lets the seed decide. Even at a favourite spot, a blank replay code makes a fresh case.</div></li>
    <li>${icon('eye',24)}<div><h3>Take a closer look</h3>Tap the scene or an object name. Rooms opens the plan. The journal keeps only what you’ve found.</div></li>
    <li>${icon('bag',24)}<div><h3>Handle objects</h3>While examining something, open your bag to try a find there. You can always try again.</div></li>
    <li>${icon('bulb',24)}<div><h3>Play at your pace</h3>Hints are optional. The last one can reveal an answer. A shared link starts a separate game.</div></li></ol>
    <p class="muted">Tab moves focus. Enter or Space selects. Escape closes. M opens rooms, B the bag and J the journal.</p>
    ${btn('close','Done','primary wide')}`);
}
export function shareURL(c){
  const url=new URL('/',location.origin);
  url.search=new URLSearchParams({v:c.v,seed:c.seed,kinds:c.kinds.join('.'),level:c.level,length:c.length,...(c.venue?{venue:c.venue}:{})});
  return url.href;
}
export function sharedCase(venues=[]){
  const q=new URLSearchParams(location.search);
  // A forwarded link may carry unrelated campaign tags. Do not choose
  // between contradictory copies of the fields that define the mystery.
  if(!q.has('seed')||['v','seed','venue','kinds','level','length'].some(k=>q.getAll(k).length>1))return null;
  const c={seed:q.get('seed'),kinds:(q.get('kinds')||'').split('.'),level:q.get('level'),length:q.get('length'),v:q.get('v')??'1'};
  if(!['1','2','3'].includes(c.v)||!Object.hasOwn(levels,c.level)||!Object.hasOwn(lengths,c.length)||!c.kinds.length||
    !c.kinds.every(k=>Object.hasOwn(kinds,k))||new Set(c.kinds).size!==c.kinds.length||!/^[a-z0-9_-]{1,32}$/i.test(c.seed))return null;
  if(q.has('venue')){
    if(c.v==='1'||!venues.some(x=>x.id===q.get('venue')))return null;
    c.venue=q.get('venue');
  }
  return c;
}
