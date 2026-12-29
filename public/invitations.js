import {plate} from './atlas.js';
import {icon} from './art.js';
import {postmark} from './postmarks.js';
import {esc,btn,kinds,levels,sizes,plural,headband,remember} from './ui.js';

// A shared seed is already a complete commission. Leave the full
// generator one press away and never start a game merely by viewing it.
export function invitation(config,card,venues,saved,canSave){
  const place=venues.find(v=>v.id===card.site);
  if(!place||!card.title||!card.venue||!card.date||!card.hook)throw Error('Incomplete case');
  const n=Math.max(sizes[config.length],config.kinds.length);
  const style=config.kinds.map(k=>esc(kinds[k][0])).join(' · ');
  return `<div class="front invitation">
    ${headband(saved)}
    <article class="folio">
      <div id="poster">
        <div class="postcard">
          ${plate(place.family,'invitation',card.site)}
          <div class="poster-border"></div>
          <div class="masthead">
            <div class="wings">${icon('star',12)} After hours ${icon('star',12)}</div>
            <div class="wordmark">The Puzzle<br><em>Machine</em></div>
          </div>
        </div>
      </div>
      <form id="invitation" autocomplete="off">
        <div class="letterhead">
          <div><div class="eyebrow">${esc(card.date)}</div>
            <div class="sender">${esc(card.venue)}</div></div>${postmark(card.site)}
        </div>
        <section class="billing">
          <h1>${esc(card.title)}</h1>
          <p>${esc(card.hook)}</p>
        </section>
        <div class="admit">
          <b>Shared case</b> <span>${levels[config.level]} · ${plural(n,'puzzle')}</span>
        </div>
        <div class="incl">${style}</div>
        ${remember(canSave)}
        <div class="send-row"><button class="generate" type="submit">Play this case ${icon('arrow',22)}</button></div>
        <p class="error" role="alert" id="error"></p>
        <div class="ticket-actions">
          ${btn('customise','Change settings','link')}
          ${btn('home','Start fresh','link')}
        </div>
      </form>
    </article>
  </div>`;
}
