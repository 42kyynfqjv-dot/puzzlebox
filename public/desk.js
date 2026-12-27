import {icon} from './art.js';
import {plate} from './atlas.js';
import {scene} from './room.js';
import {miniature} from './objects.js';
import {btn,esc,frame,levels,lengths,ornament,shareURL} from './ui.js';
import {evidence,exhibitCard} from './props.js';

const tool=(cmd,i,text)=>btn(cmd,icon(i,21)+`<span>${text}</span>`,'ghost',`aria-label="${text}"`);
const nav=(cmd,i,text)=>btn(cmd,icon(i,22)+text,'nav-item');
const travel=(r,here)=>btn('go',icon(here?'pin':'next',17)+`<span>${esc(r.name)}</span>`,'room-row'+(here?' here':''),
  `data-id="${r.id}" ${here?'aria-current="location"':''}`);
const prop=(x,cmd,prompt='')=>btn(cmd,miniature(x)+`<span><strong>${esc(x.name)}</strong></span>${prompt?`<span class="tail">${prompt}</span>`:icon('next',16)}`,
  'spot-row',`data-id="${x.id}"`);
export function desk(game) {
  const {case:file,rooms,location}=game;
  const room=rooms[location];
  return `<div class="game">
  <header class="game-header"><div>
    ${tool('menu','left','Menu')}
    <div class="game-name">${esc(file.venue)}</div>
    <nav class="head-tools">${tool('music','music','Music')}${tool('share','share','Share')}</nav>
  </div></header>
  <div class="desk">
    <aside class="side paper">
      <section class="brief">
        <div class="eyebrow">${esc(file.date)}<span> · ${esc(file.place)}</span></div>
        <h2>${esc(file.title)}</h2><p>${esc(file.intro)}</p>
      </section>
      <nav aria-label="Rooms" class="quick-travel">
        <div class="eyebrow">${icon('map',16)} Rooms</div>
        ${rooms.map(a=>travel(a,a.id===location)).join('')}
      </nav>
    </aside>
    <section class="workspace paper location">
      <div class="location-line"><h1 tabindex="-1">${esc(room.name)}</h1>
        ${btn('map',icon('map',17)+' Plan','outline compact')}</div>
      ${scene(game)}
      <p class="atmosphere">${esc(game.detail)}</p>
      <div class="inspect"><div class="objects">${game.spots.map(a=>prop(a,'inspect')).join('')}</div></div>
    </section>
    <nav class="dock" aria-label="Game">
      ${nav('map','map','Rooms')}${nav('bag','bag','Bag')}${nav('journal','book','Journal')}${nav('hint','bulb','Hint')}
    </nav>
  </div></div>`;
}

function floor(rooms,level,here){
  const top=Math.max(...rooms.map(a=>a.y))+1;
  const across=Math.max(...rooms.map(a=>a.x))+1;
  const cells=rooms.filter(a=>a.z===level).map(a=>{
    const links=a.doors.map(k=>rooms[k]);
    const sides=links.filter(r=>a.z===r.z).map(r=>r.x<a.x?'w':r.x>a.x?'e':r.y<a.y?'n':'s');
    const stairs=links.find(b=>b.z!==a.z);
    const mark=a.id===here;
    return btn('go',sides.map(v=>`<i class="exit ${v}"></i>`).join('')+
      (mark?icon('pin',17):'')+esc(a.name)+
      (stairs?`<small>Stairs ${level?'down':'up'}</small>`:'')+
      `<span class="visually-hidden">Doors to ${links.map(r=>esc(r.name)).join(', ')}</span>`,
      'map-room'+(mark?' here':''),`data-id="${a.id}" style="grid-column:${a.x+1};grid-row:${a.y+1}" ${mark?'aria-current="location"':''}`);
  }).join('');
  return `<div class="plan-grid" style="--w:${across};--h:${top}">${cells}</div>`;
}
export function rooms(game){
  const both=game.rooms.some(r=>r.z===1);
  return frame('Rooms',`<div class="map-key">${icon('pin',16)} ${esc(game.rooms[game.location].name)}
    <span>${icon('up',15)} North</span></div>
    ${[0,...(both?[1]:[])].map(level=>
      (both?`<h3 class="storey">${level?'Upper':'Ground'} floor</h3>`:'')+floor(game.rooms,level,game.location)).join('')}`);
}

const inks={russet:'#94422a',indigo:'#314e82',moss:'#3c654b',umber:'#70412c',slate:'#425f68'};
function tear(cut,stub=false){
  const {ink,edge,seal}=cut;
  const coords=edge.map((j,i)=>[16+i*28,25+9*j]);
  const zig='M5 34 '+coords.map(pt=>pt.join(' ')).join(' ')+' 195 34';
  const letters=seal?`<text x="98" y="${stub?17:60}" text-anchor="middle" font-size="12" font-weight="bold" letter-spacing="2" fill="${inks[ink]}">${esc(seal.toUpperCase())}</text>`:'';
  const alt=ink+' ink'+(seal?', '+seal+' stamp':'')+'. Torn edge, left to right: '+edge.map(i=>['high','middle','low'][i]).join(', ')+'.';
  return `<div class="cutout ${stub?'clip':''}"><svg viewBox="0 0 200 66" role="img" aria-label="${esc(alt)}">
    <path d="${zig}${stub?'V4H5Z':'V62H5Z'}" fill="#f9e1ae" stroke="#855933" stroke-width="1.1"/>
    <path d="${zig}" fill="none" stroke="${inks[ink]}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M19 ${stub?13:54}h47m68 0h47" stroke="${inks[ink]}" stroke-width="2"/>${letters}
    ${stub?'<path d="M31 19V6Q31 0 26 1Q22 1 22 6V16Q22 20 27 19V8" fill="none" stroke="#664735" stroke-width="2.7"/>':''}
  </svg><details class="material"><summary>Edge detail</summary>${esc(alt)}</details></div>`;
}
function packet(a){
  return `<article class="packet">${a.cut?tear(a.cut):''}${a.text?`<p>${esc(a.text)}</p>`:evidence(a)}</article>`;
}
export function bag(game){
  return frame('Bag',game.inventory.length?
    `<div class="stack">${game.inventory.map(a=>prop(a,'read')).join('')}</div>`:
    `<div class="empty">${icon('bag',35)}<p>Your bag is empty.</p></div>`);
}
export function read(a,game){
  return frame(esc(a.name),packet(a)+`<div class="inline-actions">${btn('back-bag',icon('left',16)+' Bag','outline')}
    ${game.focus?btn('place','Try here','primary',`data-id="${a.id}"`):''}</div>`);
}
export function examine(game){
  const a=game.focus;
  const under=a.papers?.map(x=>`<details class="attached"><summary>${esc(x.name)}</summary>${packet(x)}</details>`).join('')||'';
  const items=a.inside?.map(q=>prop(q,'take','Take')).join('')||'';
  return frame(esc(a.name),`<div class="felt">${miniature(a)}${a.cut?tear(a.cut,true):''}</div>
    ${a.detail?`<p class="observation">${esc(a.detail)}</p>`:''}
    ${under}<div class="stack">${items}</div>
    ${a.leaf?btn('journal',icon('book',18)+' Journal','link wide'):''}
    ${a.sealed?btn('recover','Open the file '+icon('arrow',18),'primary wide gap'):''}
    <div class="inline-actions">${btn('bag',icon('bag',18)+' Bag','outline')}${btn('hint',icon('bulb',18)+' Hint','outline')}</div>`);
}
export function journal(leaves){
  return frame('Journal',leaves.length?leaves.map(q=>`<article class="entry">
    <span class="eyebrow">${esc(q.time)} · ${esc(q.place)}</span>
    <h3>${esc(q.paper)}</h3>${q.wear?`<small>${esc(q.ink)} ink · ${esc(q.wear)}</small>`:''}
    <blockquote>${esc(q.quote)}<footer>${esc(q.author)}</footer></blockquote>
    ${q.exhibit?exhibitCard(q.exhibit,false):''}</article>`).join(''):
    `<div class="empty">${icon('book',36)}<p>No entries yet.</p></div>`);
}
export function hint(q){
  return frame(q.step===1?'A nudge':q.step===2?'A closer look':'Last hint',`<p class="hint-text">${esc(q.text)}</p>
    <div class="inline-actions">${btn('close','Back','primary')}${q.step===1?btn('more','A stronger hint','outline'):q.step===2?btn('explicit','Reveal final hint','outline'):''}</div>`);
}
export function explicit(){
  return frame('Reveal the last hint?',`<p>This may give away the answer.</p>
    <div class="inline-actions">${btn('close','Keep playing','primary')}${btn('last','Reveal it','outline')}</div>`);
}
export function share(game){
  const a=game.config;
  return frame('Share this case',`<p>Anyone with this link starts the same case from the beginning.</p>
    <label class="share-box">Replay link<input id="share-url" value="${esc(shareURL(a))}" readonly></label>
    <p class="muted">${esc(a.seed)} · ${levels[a.level]} · ${lengths[a.length]} · Edition ${esc(a.v)}</p>
    ${btn('copy',icon('copy',19)+' Copy link','primary wide')}`);
}
export function menu(game){
  return frame('Menu',`<div class="stack">
    ${btn('close','Return to the case','primary')}
    ${btn('help',icon('help')+' How to play','outline')}
    ${btn('share',icon('share')+' Share this case','outline')}
    ${btn('home',icon('left')+' Back to cover','outline')}
    ${game.remember?btn('remove-save','Forget this case','link'):''}</div>`);
}
export function forget(){
  return frame('Forget this case?',`<p>This clears the bookmark and deletes its saved progress.</p>
    <div class="inline-actions">${btn('close','Keep playing','primary')}${btn('forget','Forget it','outline')}</div>`);
}
export function finale(game){
  const {ending:e,case:v}=game;
  return `<div class="ending"><div class="end-sky">${plate(v.family,'sunset',v.site)}</div>
    <section class="ending-file paper"><div class="centerpiece">${miniature({name:'Letter',skin:'paper'})}</div>
    <div class="eyebrow">${esc(v.venue)} · ${esc(v.date)}</div>
    <h1 tabindex="-1">${esc(e.headline)}</h1>${ornament}
    <p class="gap">${esc(e.explanation)}</p><blockquote>${esc(e.returnText)}</blockquote>
    <div class="ending-controls">${btn('share',icon('share',17)+' Share','outline')}${btn('again','New case '+icon('arrow',18),'primary')}</div>
    <div class="ending-controls">${btn('music',icon('music',18)+' Music','link')}${btn('home','Back to cover','link')}
    ${game.remember?btn('remove-save','Forget','link'):''}</div></section></div>`;
}

const soundKey=(cmd,img,text)=>btn(cmd,icon(img),'square',`aria-label="${text}"`);
export function recordPlayer(game,a){
  const file=game.case,{album,index,muted,volume,playing,starting,available}=a;
  return frame('Music',!available?'<p>Audio isn’t available in this browser.</p>':`
    <div class="album-cover">${plate(file.family,'concert',file.site)}
      <div><span>${esc(file.venue)}</span><h3>${esc(album.title)}</h3></div>
    </div>
    <div class="turntable">
      ${soundKey('previous','prev','Previous track')}
      ${btn('sound',icon(playing?'pause':'play',18)+(starting?' Cancel':playing?' Pause':' Play'),'primary')}
      ${soundKey('forward','skip','Next track')}
    </div>
    <div class="volume">${soundKey('mute',muted?'mute':'sound',muted?'Unmute':'Mute')}
      <input type="range" id="volume" min="0" max="100" value="${volume}" aria-label="Volume">
      <output for="volume">${volume}%</output>
    </div>
    <div class="tracks">${album.tracks.map((q,i)=>btn('track',
      `<span>${String(i+1).padStart(2,'0')}</span>${esc(q.name)}${i===index?icon(playing?'sound':'music',17):''}`,
      'track',`data-index="${i}" aria-pressed="${index===i}"`)).join('')}</div>`);
}
