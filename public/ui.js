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
export function cover(shared,saved) {
  return `<div class="home">
    <header class="coast"><div class="cover-inner">
      <div class="topbar">
        <div class="imprint"><span class="gold-key">${icon('key',23)}</span> <span>Escape room mysteries</span></div>
        <nav>${saved?btn('resume',icon('restart',16)+' Resume','ghost'):''}${btn('help',icon('help',17)+' How to play','ghost')}</nav>
      </div>
      <div class="cover-title"><h1>The Puzzle Machine</h1>
      <p>Pick your puzzles. Step into a new mystery.</p></div>
    </div></header>
    <form id="generator" class="paper generator">
      ${shared?`<div class="shared">${icon('link')} Shared case · ${esc(shared.seed)} ${btn('home','Start fresh','link')}</div>`:''}
      <fieldset class="picks"><legend><span class="number">1</span>Choose your puzzles</legend>
        <div class="picks-head"><span id="pick-tip">Pick one or more</span>${btn('all','Select all','link')}</div>
        <div class="pick-grid">${Object.entries(kinds).map(([kind,[label,desc]])=>`<label class="pick">
          <input type="checkbox" value="${kind}" name="kinds" ${shared?.kinds.includes(kind)?'checked':''}>
          <span class="face">${art(kind)}<span class="pick-txt"><strong>${label}</strong><small>${desc}</small></span><span class="tick">${icon('check',15)}</span></span>
        </label>`).join('')}</div>
      </fieldset>
      <div class="settings">
        <fieldset><legend><span class="number">2</span>Difficulty</legend>
        ${segments('level',levels,shared?.level||'classic')}</fieldset>
        <fieldset><legend><span class="number">3</span>Case length <span id="how-many" class="sub"></span></legend>
        ${segments('length',lengths,shared?.length||'regular')}</fieldset>
      </div>
      <div class="send-row ${shared?'with-seed':''}">
        ${btn('seed',icon('shuffle',16)+' Seed','outline seed-button','aria-expanded="'+Boolean(shared)+'" aria-controls="seed"')}
        <label class="seed"><span>Case seed <span class="sub">Optional</span></span>
        <span class="seed-wrap">${icon('shuffle',17)}<input name="seed" id="seed" inputmode="text" placeholder="Random every time" maxlength="32" autocomplete="off" spellcheck="false" pattern="[A-Za-z0-9_\\x2d]{1,32}" title="Use letters, digits, dashes or underscores" value="${esc(shared?.seed)}"></span>
        </label>
        <button type="submit" class="primary generate" id="generate" disabled>${icon('key',23)} <span>Generate mystery</span> ${icon('arrow',22)}</button>
      </div>
      <p class="error" id="setup-error" role="alert"></p>
    </form>
    <footer class="cover-foot">${ornament}<span>No timer · Hints anytime · Play solo or together</span>${ornament}</footer>
  </div>`;
}
export function frame(title,body,{tag='',back='close',right='',style=''}={}) {
  return `<header class="sheet-head"><div>${tag?`<div class="eyebrow">${tag}</div>`:''}<h2 id="sheet-title" tabindex="-1">${title}</h2></div>
    <div class="sheet-tools">${right}${btn(back,icon('close'),'square','aria-label="Close"')}</div></header>
    <div class="sheet-body ${style}">${body}</div>`;
}
export function help() {
  return frame('How to play',`<ol class="guide">
    <li>${icon('key',25)}<div><h3>Choose your own mix</h3>Every type you pick appears at least once. A short case grows to fit your choices. Numbers and ciphers appear only if you choose them.</div></li>
    <li>${icon('map',25)}<div><h3>Explore the building</h3>Tap a marker or an object in the list. Use Rooms to travel. A pass opens another part of the building. You can always go back.</div></li>
    <li>${icon('bag',25)}<div><h3>Follow the evidence</h3>Pick up loose items. Your bag brings them to the right puzzle automatically. Read the journal to see what happened, in time order.</div></li>
    <li>${icon('bulb',25)}<div><h3>Try things out</h3>Tap to choose, tap again to remove. Arrange sequences one piece at a time. Wrong guesses never cost you a clue. Each puzzle has three hints.</div></li>
    <li>${icon('share',25)}<div><h3>Share a fresh copy</h3>A link gives friends the same mystery with their own progress. Resume your most recent game here while the server still has it.</div></li>
    </ol><p class="muted">Use Tab to move, Space or Enter to choose, and Escape to close. In a room, press M for the map, B for the bag or J for the journal.</p>
    ${btn('close','Got it','primary wide')}`,{tag:'Field guide'});
}
export function shareURL(c) {
  const url=new URL('/',location.origin);
  url.search=new URLSearchParams({v:c.v,seed:c.seed,kinds:c.kinds.join('.'),level:c.level,length:c.length});
  return url.href;
}
export function sharedCase() {
  const q=new URLSearchParams(location.search);
  if(!q.has('seed')) return null;
  const c={seed:q.get('seed'),kinds:(q.get('kinds')||'').split('.'),level:q.get('level'),length:q.get('length'),v:q.get('v')};
  if(c.v!=='1'||!Object.hasOwn(levels,c.level)||!Object.hasOwn(lengths,c.length)||!c.kinds.length||
     !c.kinds.every(k=>Object.hasOwn(kinds,k)) || new Set(c.kinds).size!==c.kinds.length|| !/^[a-z0-9_-]{1,32}$/i.test(c.seed)) return null;
  return c;
}

