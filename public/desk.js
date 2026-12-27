import {art,icon} from './art.js';
import {exhibitCard,evidence} from './props.js';
import {scene} from './room.js';
import {btn,frame,esc,plural,kinds,levels,shareURL,ornament} from './ui.js';

const spotRow=(s,i)=>{
  const detail=s.done?'Recorded':s.type==='pickup'?'Pick up':s.ready?kinds[s.kind][0]:'Needs '+(s.missing.length===2&&s.missing[0].name===s.missing[1].name?'both sets of '+s.missing[0].name.toLowerCase():s.missing.map(x=>x.name.toLowerCase()).join(' + '));
  const right=s.done?'check':s.type==='pickup'?'plus':s.ready?'next':'lock';
  return btn('spot',`${s.type==='pickup'?art('paper'):art(s.kind)}<span><strong>${esc(s.name)}</strong><small>${esc(detail)}</small></span>${icon(right,18)}`,'spot-row '+(s.done?'done':''),`data-id="${s.id}"`);
};
const roomSummary=room=>room.available?(room.remaining?room.playable?plural(room.playable,'lead'):'Needs evidence':'Complete'):'Locked';
const roomRow=(game,room)=>btn('go',`${icon(room.id===game.location?'pin':room.available?'door':'lock',18)}<span>${esc(room.name)}</span><small>${room.id===game.location?'Here':roomSummary(room)}</small>`,
  'room-row '+(room.available?'':'locked')+(room.id===game.location?' here':''),`data-id="${room.id}"`);
const report=(game)=>`<section class="brief"><div class="eyebrow">Case notes · ${game.case.date}</div><h2>${esc(game.case.title)}</h2>
  <p>${esc(game.case.intro)}</p>
  <div class="progress-label"><span>Evidence recovered</span><b>${game.journal.length} / ${game.total}</b></div>
  <progress value="${game.journal.length}" max="${game.total}" aria-label="Evidence recovered"></progress></section>`;
const navItem=(cmd,glyph,label,n=null)=>btn(cmd,`${icon(glyph,22)}<span>${label}</span>${n===null?'':`<span class="pill">${n}</span>`}`,'nav-item');
export function desk(game) {
  const location=game.rooms[game.location];
  return `<div class="game">
    <header class="game-header"><div>
      ${btn('leave',icon('back',18)+'<span>New case</span>','ghost','aria-label="New case"')}
      <div class="game-name">${icon('key',22)} <span>${esc(game.case.venue)}</span></div>
      <div class="head-tools">${btn('help',icon('help',20),'ghost','aria-label="How to play"')}${btn('share',icon('share',19)+'<span>Share</span>','ghost','aria-label="Share case"')}</div>
    </div></header>
    <div class="desk">
      <div class="workspace">
        <section class="paper location">
          <div class="location-line"><div><span class="eyebrow">${esc(game.case.place)} · ${levels[game.config.level]}</span>
            <h1 tabindex="-1">${esc(location.name)}</h1></div>
            ${btn('rooms',icon('map',18)+' Rooms','outline compact')}</div>
          ${scene(game)}
          <p class="atmosphere">${esc(game.detail)}</p>
          ${game.recovery!==undefined?btn('recover',icon('key')+' '+esc(game.case.collect),'primary wide recovery'):''}
          <div class="inspect"><h2 class="eyebrow">In this room</h2><div class="objects">${game.spots.map(spotRow).join('')}</div></div>
          ${!location.remaining&&game.recovery===undefined?`<div class="notice">${icon('check')} Room complete ${btn('rooms','Find the next lead '+icon('next',15),'link')}</div>`:''}
        </section>
      </div>
          <nav class="dock" aria-label="Investigation">${navItem('rooms','map','Rooms')}${navItem('bag','bag','Bag',game.inventory.length)}
    ${navItem('journal','book','Journal',game.journal.length+'/'+game.total)}${navItem('lead','bulb','Hint')}</nav>
      <aside class="paper side">
        ${report(game)}
        <div class="quick-travel"><h3 class="eyebrow">Explore</h3>${game.rooms.map(q=>roomRow(game,q)).join('')}</div>
        ${btn('share',icon('link',18)+' Seed · '+esc(game.config.seed),'link seed-link')}
      </aside>
    </div>

  </div>`;
}
export function rooms(game) {
  const w=1+Math.max(...game.rooms.map(r=>r.x)), h=1+Math.max(...game.rooms.map(r=>r.y));
  const grid=game.rooms.map(r=>{
    const exits=r.doors.map(i=>game.rooms[i]).map(o=>o.x===r.x?(o.y>r.y?'s':'n'):(o.x>r.x?'e':'w'));
    return btn('go',`${exits.map(side=>`<i class="exit ${side}"></i>`).join('')}${icon(game.location===r.id?'pin':r.available?r.remaining?'door':'check':'lock',19)}<b>${esc(r.name)}</b><small>${game.location===r.id?'You are here':roomSummary(r)}</small>`,
      'map-room '+(r.available?'':'locked')+(game.location===r.id?' here':''),`data-id="${r.id}" style="grid-column:${r.x+1};grid-row:${r.y+1}"`);
  }).join('');
  return frame('Floor plan',`<p>Choose a room to travel there. Select a locked room to trace its pass.</p>
  <div class="plan-grid" style="--w:${w};--h:${h}">${grid}</div>
  <div class="room-legend">${icon('pin',18)} Here ${icon('door',18)} Open ${icon('lock',18)} Locked</div>
  <p class="muted">A lead is an object you can pick up or work on right away. You can return to any open room.</p>`,{tag:esc(game.case.venue)});
}
export function blocked(game,room) {
  const p=room.passAt;
  return frame(esc(room.name),`<div class="centerpiece">${art('keys')}</div>
    <p>${p?`Look for the staff pass at <strong>${esc(p.title)}</strong> in ${esc(game.rooms[p.room].name)}.`:'You have the pass for this room. Another door on the way there is still locked.'}</p>
    ${p&&game.rooms[p.room].available?btn('go',icon('door')+' Go to '+esc(game.rooms[p.room].name),'primary wide',`data-id="${p.room}"`):btn('rooms','Back to floor plan','primary wide')}`,{tag:'Locked room'});
}
const entry=note=>`<article class="entry"><div class="eyebrow">${esc(note.time)} · ${esc(note.place)}</div><p>${esc(note.text)}</p><blockquote>“${esc(note.quote)}”</blockquote>${note.exhibit?'<div class="exhibit-note">Filed for the final deduction</div>'+exhibitCard(note.exhibit,false):''}</article>`;
const itemRow=(game,it,allowGo=true)=>{
  const room=game.rooms[it.room];
  const title=`${art(it.kind)}<span><b>${esc(it.name)}</b><small>${it.kind==='pass'?'Room access':esc(it.target)+' · '+esc(room.name)}</small></span>`;
  return `<div class="item-row">
    ${btn('inspect-item',title,'open-evidence',`data-id="${it.id}"`)}
    ${it.used?icon('check'):allowGo?btn('follow',icon('next'),'outline square',`data-id="${it.id}" aria-label="Follow ${esc(it.name)}"`):''}</div>`;
};
export function journal(game) {
  return frame('Case journal',`${report(game)}
  <details class="staff"><summary>People on duty</summary><div>${game.case.people.map(a=>`<span><b>${esc(a.name)}</b> · ${esc(a.job)}</span>`).join('')}<span><b>${esc(game.case.courier)}</b> · courier</span></div></details>
  ${game.journal.length?game.journal.map(entry).join(''):'<p class="muted">As you find records, they’ll appear here in time order.</p>'}`,
    {tag:esc(game.case.venue)+' · '+esc(game.case.archiveDate)});
}
export function bag(game) {
  const unused=game.inventory.filter(it=>!it.used),used=game.inventory.filter(it=>it.used);
  return frame('Your bag',`<p>Tap an item to inspect it. It also appears at the right object when you get there.</p>
    ${!game.inventory.length?`<div class="empty">${art('paper')}<h3>Nothing collected yet</h3><p>Check the objects in the room for clues.</p></div>`:''}
    ${unused.map(it=>itemRow(game,it)).join('')}
    ${used.length?`<h3 class="eyebrow section-label">Already used</h3>${used.map(it=>itemRow(game,it)).join('')}`:''}`,
      {tag:plural(game.inventory.length,'item')});
}
export function pickup(game,s) {
  return frame(esc(s.name),`<div class="centerpiece">${art('paper')}</div>
    <p>${s.done?'You picked up this evidence.':'A loose find. Its label matches'} <b>${esc(s.target)}</b> · ${esc(game.rooms[s.room].name)}.</p>
    ${s.done?btn('bag','Open bag','outline wide'):btn('take',icon('plus')+' Add to bag','primary wide',`data-id="${s.id}"`)}`,
    {tag:s.done?'Collected':'Loose evidence'});
}
export function waiting(game,s) {
  return frame(esc(s.name),`<p>These items are still missing. Follow the labels to collect them, then come back here.</p>
    ${s.missing.map(m=>{
      const room=game.rooms[m.room];
      return `<div class="item-row">${art(s.kind)}<span><b>${esc(m.name)}</b><small>${esc(m.source)} · ${esc(room.name)}</small></span>
        ${btn('go',icon(room.available?'next':'lock'),'outline square',`data-id="${room.id}" aria-label="Go to ${esc(room.name)}"`)}</div>`;
    }).join('')}${btn('rooms',icon('map')+' Open floor plan','outline wide gap')}`,
    {tag:'Needs evidence'});
}
export function found(game,event) {
  const note=game.journal.find(x=>x.id===event.id);
  const items=(event.found||[]).map(id=>game.inventory.find(it=>it.id===id));
  const goal=game.recovery!==undefined;
  return frame(goal?'The last piece':note?'A new discovery':'Added to your bag',`
    ${note?'<p class="reveal">'+esc(note.discovery)+'</p>'+entry(note):''}
    ${items.length?`<h3 class="eyebrow section-label">${note?'Found with the record':'Where to use it'}</h3>${items.map(it=>itemRow(game,it)).join('')}`:''}
    ${goal?btn('recover',icon('key')+' '+esc(game.case.collect),'primary wide gap'):
      btn('close','Back to '+esc(game.rooms[game.location].name)+icon('arrow'),'primary wide gap')}`,
    {tag:note?esc(note.title):'Evidence'});
}
export function readRecord(s) {
  return frame(esc(s.name),entry(s.entry)+btn('journal',icon('book')+' Open journal','outline wide gap'),{tag:'Recorded'});
}
export function share(game) {
  return frame('Share this case',`<p>Anyone with this link gets the same mystery and their own clean start. Your progress stays here.</p>
    <label class="share-box">Case link<input id="case-link" readonly value="${esc(shareURL(game.config))}"></label>
    ${btn('copy',icon('copy')+' Copy link','primary wide gap')}<p class="muted">Seed · ${esc(game.config.seed)}<br>${levels[game.config.level]} · ${plural(game.total,'puzzle')}</p>`,
    {tag:esc(game.case.title)});
}
export function finale(game) {
  return `<div class="ending"><div class="end-sky"></div><section class="paper ending-file">
    <div class="centerpiece">${art(game.case.object)}</div><div class="eyebrow">${esc(game.case.venue)} · ${esc(game.case.date)}</div>
    <h1 tabindex="-1">Case closed</h1>${ornament}
    <h2>${esc(game.ending.headline)}</h2>
    <p>${esc(game.ending.explanation)}</p>
    <blockquote>${esc(game.ending.returnText)}</blockquote>
    <div class="totals">${plural(game.total,'puzzle')} solved · ${plural(game.hintCount,'hint')} used</div>
    ${btn('journal',icon('book')+' Read the full story','link')}
    <div class="ending-controls">${btn('share',icon('share')+' Share case','outline')}${btn('home','New mystery '+icon('arrow'),'primary')}</div>
    <p class="muted">${levels[game.config.level]} · Seed ${esc(game.config.seed)}</p>
  </section></div>`;
}


export function inspectItem(game,it) {
  const origin=game.rooms[it.foundAt],dest=game.rooms[it.room];
  const pass=it.kind==='pass';
  const collected=it.source?esc(it.source)+' · '+esc(origin.name):'Found in '+esc(origin.name);
  const body=pass?`<div class="staff-pass">${icon('key',36)}<div><b>${esc(game.case.venue)}</b><span>Staff pass · ${esc(it.target)}</span></div></div>`:evidence(it);
  return frame(esc(it.name),`<p class="provenance">${collected}</p>${body}
    <p class="gap">${pass?'Opens':'Filed for'} <strong>${esc(it.target)}</strong>${pass?'':' · '+esc(dest.name)}</p>
    <div class="inline-actions gap">
    ${btn('bag',icon('bag',16)+' Bag','outline')}
    ${btn('follow',dest.available?(pass?'Visit room':it.used?'Read record':'Follow clue')+' '+icon('arrow',17):icon('lock',17)+' Trace pass','primary',`data-id="${it.id}"`)}</div>`,
    {tag:pass?'Room access':it.used?'Examined evidence':'Collected evidence'});
}
