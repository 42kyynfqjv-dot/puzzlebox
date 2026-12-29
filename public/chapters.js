import {plate} from './atlas.js';
import {postmark} from './postmarks.js';
import {woodcut} from './woodcut.js';
import {icon} from './art.js';
import {btn,esc,frame,ornament} from './ui.js';

const read=()=>btn('story',icon('book',16)+' Story','story-link','aria-haspopup="dialog"');
const reading=text=>`<p class="scene-copy">${esc(text)}</p>`;
const lead=t=>`<p class="scene-copy arrival">${esc(t)}</p>`;
const date=f=>`<div class="eyebrow">${esc(f.date)}<span> · ${esc(f.place)}</span></div>`;

export function brief(game){
  const {case:f,story:s}=game;
  if(!s)return date(f)+'<h2>'+esc(f.title)+'</h2><p>'+esc(f.intro)+'</p>';
  // After a discovery, keep just the public problem on the desk. The
  // full conversation is always available inside the book.
  const situation=s.recap||s.incident||f.intro;
  return `<div class="story-meta">${date(f)}${read()}</div>
    <h2>${esc(f.title)}</h2>${!s.pages.length?lead(s.arrival):''}${reading(situation)}`;
}
function fragment(page,previous=false){
  const {note,prose,carbon,margin}=page;
  const exchange=prose?reading(prose):'';
  const scene=previous&&exchange?`<details class="recollection"><summary>${icon('book',16)} Earlier here</summary>${exchange}</details>`:exchange;
  return `<div class="passage">
    ${carbon?`<div class="carbon"><div class="consignor"><b>${esc(carbon.by)}</b><span>1 ${esc(carbon.parcel)}</span></div>
      <div class="packing-copy">${esc(carbon.words)}</div></div>`:''}
    ${note?`<figure class="voice"><figcaption>${esc(note.by)} <span>·</span> <time>${esc(note.at)}</time>
      ${margin?`<small>${esc(margin.caption)}</small>`:''}</figcaption>
    <blockquote>${esc(margin?.words||note.words)}</blockquote></figure>`:''}
    ${scene}</div>`;
}
const current=game=>game.story?.pages.find(q=>q.id===game.focus.id);
export function moment(game,previous=false){
  const page=current(game);
  return page?fragment(page,previous):'';
}

export function observation(game){
  const a=game.focus;
  const by=a.leaf&&!a.sealed&&current(game)?.note?.by;
  if(!by||!a.detail)return a.detail;
  // A physical description can already show a slip. If its signature
  // is also on screen, skip the old caption repeating the same fact.
  // Never strip a discovery, a staff pass or a final storage detail.
  for(const suffix of [' A folded receipt is attached to '+by+'’s entry.',
    ' '+by+' left a folded return inside.']){
    if(!a.detail.endsWith(suffix))continue;
    const text=a.detail.slice(0,-suffix.length);
    if(/\b(receipt|slip|return|folded|sheet|paper|tag|ticket|record|entry|stamp)\b/i.test(text))return text;
  }
  return a.detail;
}
// The slip is only ever issued after closing the case. Keep it with the
// last page so it can still be read after the original celebration.
function clipping({ending:e,case:f}){
  const cut=e?.cutting;
  if(!cut)return '';
  return `<aside class="clipping" aria-label="Newspaper cutting">
    <div class="mast">The District Gazette</div>
    <div class="pressline"><span>${esc(f.place)}</span><span>Local affairs</span></div>
    <strong>${esc(cut.headline)}</strong>
    <div class="dispatch">${woodcut(cut.art)||postmark(f.site)}
      <p><b>${esc(cut.caption)}.</b> ${esc(cut.text)}</p>
    </div></aside>`;
}
export function afterword(game){
  const s=game.story;
  return s?.coda?`<div class="coda">${ornament}${reading(s.coda)}${read()}</div>${clipping(game)}`:'';
}

export function story(game){
  const {case:f,story:s,ending:e}=game;
  const body=`<article class="chapter">
    <div class="chapter-view">${plate(f.family,'story',f.site)}</div>
    ${date(f)}<h3>${esc(f.venue)}</h3>${lead(s.arrival)}${reading(s.incident||f.intro)}
    ${s.pages.map(page=>fragment(page)).join('')}
    ${s.coda&&e?.archive?.summary?`<details class="whereabouts"><summary>How it got here</summary>${reading(e.archive.summary)}</details>`:''}
    ${s.coda&&e?ornament+reading(e.explanation)+(s.action?reading(s.action):'')+reading(e.returnText)+reading(s.coda)+clipping(game):''}
  </article>`;
  return frame(esc(f.title),body,{style:'chapter-sheet'});
}
