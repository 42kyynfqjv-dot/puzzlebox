import {plate} from './atlas.js';
import {icon} from './art.js';
import {btn,esc,frame,ornament} from './ui.js';

const read=()=>btn('story',icon('book',16)+' Story','story-link','aria-haspopup="dialog"');
const reading=text=>`<p class="scene-copy">${esc(text)}</p>`;
const lead=t=>`<p class="scene-copy arrival">${esc(t)}</p>`;
const date=f=>`<div class="eyebrow">${esc(f.date)}<span> · ${esc(f.place)}</span></div>`;

export function brief(game){
  const {case:f,story:s}=game;
  if(!s)return date(f)+'<h2>'+esc(f.title)+'</h2><p>'+esc(f.intro)+'</p>';
  // When the full opening tucks away, use the original short public
  // scene. A line spoken in the opening can depend on the preceding speaker.
  const situation=s.recap||s.incident||f.intro;
  return `<div class="story-meta">${date(f)}${read()}</div>
    <h2>${esc(f.title)}</h2>${!s.pages.length?lead(s.arrival):''}${reading(situation)}`;
}
function fragment(page){
  const {note,prose}=page;
  return `<div class="passage">
    ${note?`<figure class="voice"><figcaption>${esc(note.by)} <span>·</span> <time>${esc(note.at)}</time></figcaption>
    <blockquote>${esc(note.words)}</blockquote></figure>`:''}
    ${prose?reading(prose):''}</div>`;
}
export function moment(game){
  const page=game.story?.pages.find(q=>q.id===game.focus.id);
  return page?fragment(page):'';
}
export function afterword(game){
  const s=game.story;
  return s?.coda?`<div class="coda">${ornament}${reading(s.coda)}${read()}</div>`:'';
}

export function story(game){
  const {case:f,story:s,ending:e}=game;
  const body=`<article class="chapter">
    <div class="chapter-view">${plate(f.family,'story',f.site)}</div>
    ${date(f)}<h3>${esc(f.venue)}</h3>${lead(s.arrival)}${reading(s.incident||f.intro)}
    ${s.pages.map(fragment).join('')}
    ${s.coda&&e?ornament+reading(e.explanation)+reading(e.returnText)+reading(s.coda):''}
  </article>`;
  return frame(esc(f.title),body,{style:'chapter-sheet'});
}
