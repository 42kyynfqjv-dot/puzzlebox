import {counterfoil} from './counterfoil.js';
import {medallion} from './medallion.js';
import {brief,moment,afterword,observation} from './chapters.js';
export {brief,story} from './chapters.js';
import {parcelArt,signedTicket} from './parcel.js';
import {icon} from './art.js';
import {plate} from './atlas.js';
import {postmark} from './postmarks.js';
import {scene} from './room.js';
import {miniature} from './objects.js';
import {btn,esc,frame,levels,lengths,ornament,shareURL} from './ui.js';
import {evidence,exhibitCard} from './props.js';

const tool=(cmd,i,text)=>btn(cmd,icon(i,21)+`<span>${text}</span>`,'ghost',`aria-label="${text}"`);
const nav=(cmd,i,text)=>btn(cmd,icon(i,22)+text,'nav-item');
const travel=(r,here)=>btn('go',icon(here?'pin':'next',17)+`<span>${esc(r.name)}</span>`,'room-row'+(here?' here':''),
  `data-id="${r.id}" ${here?'aria-current="location"':''}`);
const prop=(x,cmd,prompt='',mark='')=>btn(cmd,miniature(x)+`<span><strong>${esc(x.name)}</strong>${mark?`<small class="bag-position">${mark}</small>`:''}</span>${prompt?`<span class="tail">${prompt}</span>`:icon('next',16)}`,
  'spot-row',`data-id="${x.id}"`);
// The miniature's number of drawers follows the scale of the illustration.
const asDrawn=(game,x)=>x.name==='Floor polish'&&game.config.v==='3'?{...x,model:true}:
  x.name==='Flat archive'?{...x,drawers:{gentle:3,classic:4,expert:5}[game.config.level]}:x;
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
      <section class="brief">${brief(game)}</section>
      <nav aria-label="Rooms" class="quick-travel">
        <div class="eyebrow">${icon('map',16)} Rooms</div>
        ${rooms.map(a=>travel(a,a.id===location)).join('')}
      </nav>
    </aside>
    <section class="workspace paper location">
      <div class="location-line"><h1 tabindex="-1">${esc(room.name)}</h1>
        ${btn('map',icon('map',17)+' Plan','outline compact')}</div>
      ${scene({...game,spots:game.spots.map(x=>asDrawn(game,x))})}
      <p class="atmosphere">${esc(game.detail)}</p>
      <div class="inspect"><div class="objects">${game.spots.map(a=>prop(asDrawn(game,a),'inspect')).join('')}</div></div>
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
const heights=['high','middle','low'];
function fixture(cut,part,kind,observed,svg){
  const marks=cut.edge.map(x=>heights[x]).join(', ');
  const alt=observed+'. Left to right, '+marks+'.'+(cut.seal?' Small '+cut.seal+' stamp.':'');
  const nameplate=cut.seal?`<text x="100" y="75" font-size="11" letter-spacing="2" font-weight="bold" text-anchor="middle" fill="${inks[cut.ink]}">${esc(cut.seal.toUpperCase())}</text>`:'';
  return `<div class="cutout ${part?'clip':''}"><svg viewBox="0 0 200 82" role="img" aria-label="${esc(alt)}">
    ${svg}${nameplate}</svg>
    <details class="material"><summary>${kind}</summary>${esc(alt)}</details></div>`;
}
function binding(cut,part=false){
  const {material:m,edge,ink}=cut;
  if(m==='tear')return tear(cut,part);
  const pigment=inks[ink],a=edge.map((v,i)=>[25+i*25,20+15*v]);
  const label='<path d="M10 4H179L193 17V80H10Q6 80 6 76V9Q6 4 10 4" fill="#f9e3b9" stroke="#83542e" stroke-width="2"/>';
  if(m==='brass'){
    const trim=a.map(([x,y])=>`H${x-12}V${y}H${x+12}`).join('');
    const grooves=`M12 35${trim}H188`;
    const plate=`<path d="M7 6H193L197 11V69L190 77H7L3 71V11Z" fill="#a36632" stroke="#352014" stroke-width="2"/>
      <rect x="7" y="7" width="186" height="67" rx="6" fill="#edc478"/>
      <path d="${grooves}V${part?60:10}H12Z" fill="${part?'#322923':'#895526'}"/>
      <path d="${grooves}" transform="translate(0 2)" fill="none" stroke="#ffe5a1" stroke-width="2"/>
      <path d="${grooves}" fill="none" stroke="#402918" stroke-width="2"/>
      <circle cx="17" cy="66" r="3.5" fill="${pigment}"/><circle cx="183" cy="66" r="3.5" fill="${pigment}"/>`;
    return fixture(cut,part,'Brass detail',part?'Stepped channel':'Brass plate',plate);
  }
  if(m==='punched'){
    const dots=a.map(([x,y])=>part?
      `<ellipse cx="${x+2}" cy="${y+4}" rx="8" ry="7" fill="#472d1b"/>
       <path d="M${x-6} ${y+4}v-7h12v7" fill="#a47238"/>
       <circle cx="${x}" cy="${y-2}" r="6" fill="#f9d487" stroke="#694829" stroke-width="1.7"/>`:
      `<circle cx="${x}" cy="${y}" r="7" fill="#58432d" stroke="#fff8da" stroke-width="2"/>`).join('');
    const plate=part?'<rect x="3" y="4" width="194" height="76" rx="5" fill="#d4c3a0" stroke="#513017" stroke-width="2"/><rect x="8" y="8" width="184" height="55" fill="#795a3c"/>':label;
    return fixture(cut,part,part?'Pin detail':'Paper detail',part?'Round brass pins':'Round perforations',plate+dots);
  }
  if(m==='sewn'){
    const string=a.map(([x,y])=>x+' '+y).join(' ');
    const canvas=part?'#dac79f':'#f9e7ca';
    const sewing=`<rect x="6" y="3" width="188" height="77" rx="2" fill="${canvas}" stroke="#634021" stroke-width="1.8"/>
      <path d="M7 11H193M7 60H193" stroke="#9d7643" stroke-dasharray="3 2" stroke-width="1.6"/>
      <path d="M11 34L${string}L189 34" fill="none" stroke="${pigment}" stroke-linejoin="round" stroke-width="4"/>
      ${a.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="#533727"/><path d="M${x-2} ${y+2}l4-4" stroke="#f5e1b1" stroke-width="2"/>`).join('')}`;
    return fixture(cut,part,'Thread detail',ink+' thread',sewing);
  }
  const ridges=a.map(([x,y])=>`<path d="M${x} 50V${y-7}" stroke="#872f23" stroke-width="8" stroke-linecap="round"/>
      <path d="M${x-2} 49V${y-7}" stroke="#e89067" stroke-width="2.7" stroke-linecap="round"/>`).join('');
  const wax=label+`<path d="M14 19Q19 7 47 10L99 6 163 9Q190 5 190 32Q196 64 170 62L36 63Q5 65 14 19" fill="#a44831" stroke="#742f24" stroke-width="2"/>
    <rect x="17" y="12" width="166" height="46" rx="11" fill="#bf5a3c" stroke="#f89863" stroke-width="1.5"/>${ridges}`;
  return fixture(cut,part,'Seal detail','Ridges in red wax',wax);
}
function docket(a){
  const o=a.office;
  const slip=a.returnNote;
  if(slip){
    // A case copy is a receipt for a handover. It is neither the lost
    // original itself nor a direction to the next stop.
    const [source,subject]=slip.mark.split(' · ');
    const receipt=slip.returned&&subject;
    const face=receipt?`<span class="receipt-stamp"><span>${source==='Original'?'Receipt for original':'Receipt for check copy'}</span>
      <b>${esc(subject)}</b></span>`:'';
    const office=o?`<strong>${esc(o.by)} → ${esc(o.runner)}</strong>
      <span>Sent ${esc(o.at)} · filed ${esc(slip.returned)}</span>
      <small>${esc(o.ink)} ink on ${esc(o.paper)}</small>`:'';
    return `<details class="receipt${receipt?' stamped':''}"><summary>${face}Reverse</summary><div class="slip-back">
      ${receipt?'':'<strong>'+esc(slip.mark)+'</strong>'}
      ${slip.enclosure?`<b>Enclosure · ${esc(slip.enclosure)}</b>`:''}
      <span>${esc(slip.observation)}</span>${office}</div></details>`;
  }
  if(!o)return '';
  return `<details class="receipt"><summary>Reverse</summary>
    <div><small>${esc(o.kind)} · ${esc(o.paper)}</small><strong>${esc(o.by)} → ${esc(o.runner)}</strong>
    <span>${esc(o.ink)} ink</span><time>${esc(o.at)}</time></div></details>`;
}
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
  return `<article class="packet">${a.cut?binding(a.cut):''}${a.text?`<p>${esc(a.text)}</p>`:evidence(a)}${docket(a)}</article>`;
}
// Count just the things in front of this player. A matching item still
// in a closed drawer must have no effect on this label or illustration.
function position(items,x,where=' in bag'){
  const copies=items.filter(q=>q.name===x.name);
  const i=copies.findIndex(q=>q.id===x.id);
  return copies.length>1&&i>=0?(i+1)+' of '+copies.length+where:'';
}
export function bag(game){
  return frame('Bag',game.inventory.length?
    `<div class="stack">${game.inventory.map(a=>prop(a,'read','',position(game.inventory,a))).join('')}</div>`:
    `<div class="empty">${icon('bag',35)}<p>Your bag is empty.</p></div>`);
}
export function read(a,game){
  // Place the same two pieces in view only on request. There is no fit
  // test here. The open fixture is identical for every item in the bag.
  const desk=game.focus?.cut?`<details class="beside"><summary>Work surface</summary>
    <div>${esc(game.focus.name)}</div>${binding(game.focus.cut,true)}</details>`:'';
  const tag=position(game.inventory,a);
  return frame(esc(a.name),desk+packet(a)+`<div class="inline-actions">${btn('back-bag',icon('left',16)+' Bag','outline')}
    ${game.focus?btn('place','Try here','primary',`data-id="${a.id}"`):''}</div>`,{tag});
}
export function examine(game,previous=false){
  const a=game.focus,detail=observation(game),scene=a.leaf?moment(game,previous):game.aside?
    `<div class="glimpse"><p class="scene-copy">${esc(game.aside)}</p></div>`:'';
  const under=a.papers?.map(x=>`<details class="attached"><summary>${esc(x.name)}</summary>${packet(x)}</details>`).join('')||'';
  const items=a.inside?.map(q=>prop(q,'take','Take',position(a.inside,q,''))).join('')||'';
  // Keep the contents directly alongside the open object. Especially on a
  // small screen, nobody should have to scroll past a conversation to see
  // what has just fallen out. The final parcel has its own larger view.
  if(a.leaf&&!a.sealed){
    return frame(esc(a.name),`<div class="unpacked">
      <div class="felt">${miniature(asDrawn(game,a))}</div>
      ${detail?`<p class="observation">${esc(detail)}</p>`:''}
      </div>${under}${items?`<div class="stack finds">${items}</div>`:''}
      ${scene}
      <div class="inline-actions found-tools">
        ${btn('journal',icon('book',17)+' Journal','outline')}
        ${btn('bag',icon('bag',17)+' Bag','outline')}
        ${btn('hint',icon('bulb',17)+' Hint','outline')}
      </div>`,{style:'discovery'});
  }
  return frame(esc(a.name),`<div class="felt${scene&&a.leaf?' with-scene':''}">${a.ticket?counterfoil(a.ticket,game.case.date):a.parcel?parcelArt(a.parcel,a.wrap,a.collection,game.case.site):miniature(asDrawn(game,a))}${a.cut?binding(a.cut,true):''}</div>
    ${detail?`<p class="observation">${esc(detail)}</p>`:''}
    ${scene}${under}<div class="stack">${items}</div>
    ${a.leaf?btn('journal',icon('book',18)+' Journal','link wide'):''}
    ${a.sealed?btn('recover',esc(a.release||'Open the file')+' '+icon('arrow',18),'primary wide gap'):''}
    <div class="inline-actions">${btn('bag',icon('bag',18)+' Bag','outline')}${btn('hint',icon('bulb',18)+' Hint','outline')}</div>`);
}
export function journal(leaves,pages=[]){
  function pencil(q){
    const found=pages.find(p=>p.margin&&p.margin.caption===q.caption&&p.note?.at===q.time&&p.note.by===q.author);
    return found?.margin?`<details class="pencil"><summary>In the margin</summary>${esc(found.margin.words)}</details>`:'';
  }
  return frame('Journal',leaves.length?leaves.slice().sort((a,b)=>a.time.localeCompare(b.time)).map(q=>`<article class="entry">
    <span class="eyebrow">${esc(q.time)} · ${esc(q.place)}</span>
    <h3>${esc(q.caption||q.paper)}</h3>${q.fixture?`<small>${esc(q.fixture)} · ${esc(q.ink)} ink on ${esc(q.paper)}</small>`:
      q.wear?`<small>${esc(q.ink)} ink · ${esc(q.wear)}</small>`:''}
    <blockquote>${esc(q.quote)}<footer>${esc(q.author)}</footer></blockquote>
    ${pencil(q)}${q.exhibit?exhibitCard(q.exhibit,false):''}</article>`).join(''):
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
  return frame('Share this case',`<div class="card-name">
      ${postmark(game.case.site)}<div><div class="eyebrow">${esc(game.case.venue)}</div><h3>${esc(game.case.title)}</h3></div></div>
    <p>Anyone with this link starts the same case from the beginning.</p>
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
function documentSlip(p){
  const detail=p.people?p.people.map(person=>`<div><b>${esc(person.name)}</b><small>${esc(person.job)}</small></div>`).join(''):
    p.marks.map(label=>`<div class="tested"><svg viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="15" r="13" fill="#fcd573"/><circle cx="20" cy="15" r="9" fill="#fff8b3" stroke="#975a28"/>
      <path d="M17 23l-1 -8h8l-1 8M15 26h10m-10 3h10m-8 3h6" stroke="#5b3828" stroke-width="2" fill="none"/>
    </svg>${esc(label)}</div>`).join('');
  return `<div class="keepsake"><section>
      <div class="dossier-name">${esc(p.title)}</div>
      <p>${esc(p.piece)}</p><small>${esc(p.occasion)}</small>
      <div class="signatories">${detail}</div>
      <footer><time>${esc(p.issued)}</time><strong>${esc(p.seal)}</strong></footer>
    </section></div>`;
}
function ledger(archive){
  const {paper,timeline,stamp,clerk,delivery}=archive;
  const ticket=paper?documentSlip(paper):signedTicket(archive);
  const deposit=delivery?`<div class="courier">
    <b>${esc(delivery.who)} · ${esc(archive.parcel)}</b><small>In store by ${esc(delivery.at)}</small>
    <span>${delivery.route.map(esc).join(' → ')}</span></div>`:'';
  const title=paper?'Inside the file':'How it got here';
  const carried=paper?'Original':archive.label;
  return `${ticket}
    <details class="archive"><summary>${title}</summary>
      ${archive.summary?`<p class="archive-note">${esc(archive.summary)}</p>`:''}
      ${deposit}
      <ol>${timeline.map(note=>`<li>
        <span class="eyebrow"><time>${esc(note.time)}</time> · ${esc(note.place)}</span>
        <b>${esc(note.who)}</b> <small>${esc(note.job)}</small>
        <p>${esc(note.quote)}</p>
        ${note.task?`<div class="archive-work">${esc(note.task)}</div>`:''}
        <small>${note.fixture?esc(note.fixture)+' · ':''}${esc(note.ink)} ink on ${esc(note.document)}</small>
        ${note.receipts.map(leg=>`<div class="courier">
          <b>${leg.original?esc(carried):'Copy'} from ${esc(leg.author)}</b>
          <small>${esc(leg.carried)} · ${esc(leg.left)}–${esc(leg.arrived)}</small>
          <span>${leg.route.map(esc).join(' → ')}</span></div>`).join('')}
      </li>`).join('')}</ol>
      <p class="filed">${esc(stamp)} · ${esc(clerk)} finished returning the filing slips.</p>
    </details>`;
}
// The work order on the reverse can be read before turning a photograph
// or testing a model. Only a loose repair part is already face up.
export function unpack(game){
  const {ending,story,case:file}=game;
  const {verb,touch,visible}=story.reveal;
  const origin=story.pages[0]?.carbon?.by;
  const inside=visible?medallion(story.plate):'';
  const ticket=`<div class="goods-ticket">
    <section><div class="eyebrow">${esc(origin||file.date)}</div>
      <h3>${esc(ending.explanation)}</h3></section>
      ${postmark(file.site)}
    </div>`;
  return frame(esc(ending.archive.parcel[0].toUpperCase()+ending.archive.parcel.slice(1)),`
    <div class="contents ${inside?'face-up':'reverse'}">
      ${inside?`<div class="new-drawing">${inside}</div>`:''}
      ${ticket}
      <p class="scene-copy">${esc(touch)}</p>
    </div>
    ${btn('perform',esc(verb)+' '+icon('arrow',18),'primary wide gap')}`,{style:'opening'});
}
export function finale(game){
  const {ending:e,case:v}=game;
  // The previous edition and an older server can still return the
  // packing drawing without the inside plate.
  const inside=medallion(game.story?.plate);
  const outside=()=>e.archive?.parcel?parcelArt(e.archive.parcel,e.archive.wrap):
    miniature(e.archive?{name:e.archive.exhibit,skin:'curio'}:{name:'Letter',skin:'paper'});
  return `<div class="ending"><div class="end-sky">${plate(v.family,'sunset',v.site)}</div>
    <section class="ending-file paper"><div class="centerpiece${inside?' unwrapped':''}">${inside||outside()}</div>
    <div class="eyebrow">${esc(v.venue)} · ${esc(v.date)}</div>
    <h1 tabindex="-1">${esc(e.headline)}</h1>${ornament}
    <p class="${inside?'plate-caption':'gap'}">${esc(e.explanation)}</p>
    ${game.story?.action?`<p class="scene-copy enact">${esc(game.story.action)}</p>`:''}
    <blockquote>${esc(e.returnText)}</blockquote>
    ${afterword(game)}${e.archive?ledger(e.archive):''}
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
