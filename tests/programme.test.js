import test from 'node:test';
import assert from 'node:assert/strict';
import {KINDS} from '../engine/settings.js';
import {generate} from '../engine/generate.js';
import {validate} from '../engine/validate.js';
import {begin,view,play} from '../engine/quiet.js';
import {illustrate} from '../engine/fiction/story.js';
import {invitation} from '../engine/fiction/bills.js';
import {guestPart} from '../engine/programme/visitor.js';
import {dayPart,dayJob} from '../engine/programme/local.js';
import {routes} from '../engine/fiction/routes.js';
import {restorations} from '../engine/fiction/restorations.js';
import {legends} from '../engine/fiction/legends.js';
import {visitingOrder} from '../engine/programme/labels.js';
import {parties} from '../engine/fiction/carbons.js';
import {guests} from '../engine/fiction/guests.js';
import {papers} from '../engine/fiction/papers.js';
import {venues} from '../engine/second/catalog.js';
import {incidents} from '../engine/second/incidents.js';
import {witnesses} from '../engine/third/witnesses.js';
import {repairs} from '../engine/third/repairs.js';
import {episode,exhibition,venueFor} from '../engine/third/deal.js';
import {diary} from '../engine/programme/index.js';
import {engraving} from '../engine/programme/woodcuts.js';
import {visits} from '../engine/fiction/visits.js';
import {souvenir} from '../engine/programme/souvenirs.js';
import {card,appearance} from '../engine/programme/appearance.js';
import {review} from '../engine/programme/review.js';
import {replay} from './explorer.js';
import {brief,story,finale} from '../public/desk.js';
import {upper} from '../engine/random.js';

const seed=(n,deck='A')=>'F9292929292-'+deck+n.toString(36).padStart(3,'0').toUpperCase();
const base={v:'3',venue:'radio',level:'classic',length:'regular',kinds:['keys','maps','order']};
const letters=Object.keys(KINDS);
const forbidden=/\b(?:gore|corpse|murder\w*|dead|blood\w*|kill\w*|naked|nude|porn\w*|sexual\w*|gun|weapon\w*|stab(?:s|bed|bing)?|horror|violent|explosives?|vicious|wounded|assault|undefined|NaN)\b|crank pin|look around|go to the|where to look|you need to|ready to solve|next room|(?:remaining|next) puzzles?|use this (?:key|code)|follow the labels|needs evidence/i;
const check=text=>{
  assert.doesNotMatch(text,forbidden);
  assert.doesNotMatch(text,/[{}<>|%@~]|\bthe the\b|  |\s[,.?!]/i);
  assert.equal(text.split('“').length,text.split('”').length,text);
};
test('1000 events with 500 physical exhibits and 80 scripts stay coherent across 160000 openings',()=>{
  const roles=[...papers,...guests].map(guestPart),types=new Set(roles.map(q=>q.id.replace(/\d+$/,'')));
  const previous=new Set([...repairs,...witnesses,...incidents].map(([,v])=>v.title));
  previous.add('The Village at Sea');
  const bills=new Set(),lines=new Set(),hooks=new Set();
  for(const type of types)for(let i=0;i<5;i++){
    const {title,scene,hook}=card(type,i);
    assert(!previous.has(title),title);
    check(title);check(hook);
    assert.doesNotMatch(hook,/(?:clockwork camera timer|two-way curtain runner|carved printing block|painted lantern slide|tiny replica|thank-you medal|opening year panorama|founders’ keepsake box)/i);
    bills.add(title);lines.add(scene);hooks.add(hook);
  }
  for(const set of [bills,lines,hooks])assert.equal(set.size,80);
  let n=0,stands=0;
  const orders=new Set();
  const fields=['piece','occasion','coda'].map(k=>new Set());
  for(const v of venues)for(const second of [false,true])for(const [i,e] of diary(v.id,second).entries()){
    assert.equal(e.piece,diary(v.id,!second)[i].piece);
    assert(Object.isFrozen(e));assert.equal(i,e.slot);
    assert.notEqual(v.piece,e.piece);
    assert.notEqual(v.occasion,e.occasion);
    [e.piece,e.occasion,e.coda].forEach((field,j)=>{fields[j].add(field);check(field);});
    assert.match(e.coda,/[.!?”]$/);
    assert(!/^(the|an?) /.test(e.piece));
    if(e.stand)stands++;
    check(e.order);orders.add(e.order);
    assert(!e.order.includes(' for the ')&&!e.order.includes(e.piece));
    for(const type of types){
      const {scene,after}=appearance(type,e,'Nell');
      assert(scene.includes(e.piece)&&scene.includes(e.occasion),scene);
      assert.equal(scene.includes('display stand for the '),type==='loan'&&e.stand,scene);
      if(type==='voucher')assert(scene.includes(e.order),scene);
      if(type==='medal')assert(scene.includes('Nell')&&after.includes('Nell'));
      check(scene);check(after);
      for(const actor of roles.filter(p=>p.id.replace(/\d+$/,'')===type)){
        const opening=actor.arrival+' '+scene;
        assert(!actor.incident);
        for(const beat of [actor.arrival,actor.turn,actor.coda])check(beat);
        assert(opening.split(' ').length<=80,opening);
        assert(![actor.turn,actor.coda,after,e.coda].some(line=>opening.includes(line)),opening);
        assert.match(actor.arrival,/\byou(?:rs?)?\b/i);
        n++;
      }
    }
  }
  assert.equal(orders.size,500);
  assert.equal(n,160000);assert.equal(stands,10);
  assert.deepEqual(fields.map(f=>f.size),[500,1000,1000]);
});
test('only the third pinned band deals ten bookings, across each seam and all decks',()=>{
  for(const serial of [0,3899,3900,7799,11700,46655]){
    assert(!exhibition({...base,seed:seed(serial)},'lantern'));
  }
  for(const cfg of [{v:'2'},{venue:undefined},{seed:'9055C704B6'},{seed:seed(7800).replace(/^F/,'A')}]){
    assert(!exhibition({...base,seed:seed(7800),...cfg},'lantern'));
  }
  const count=new Map();
  for(let d=0;d<36;d++){
    const deck=d.toString(36).toUpperCase();
    const prior=[];
    for(let t=0;t<3960;t++){
      const cfg={...base,seed:seed(t%3900+7800,deck)};
      const kind=episode(cfg),show=exhibition(cfg,kind);
      if(['repair','witness'].includes(kind))assert(!show);
      else {
        assert(show);
        assert(!prior.slice(-4).some(p=>p?.piece===show.piece));
        assert(!prior.slice(-9).some(p=>p?.coda===show.coda));
        assert(!prior.slice(-59).some(p=>p?.kind===kind&&p?.piece===show.piece));
        if(t<3900){
          const totals=count.get(kind)||Array(5).fill(0);
          totals[show.slot]++;count.set(kind,totals);
        }
      }
      prior.push(show?{...show,kind}:null);
      if(t>=11){
        const recent=prior.slice(-12).filter(Boolean);
        assert.equal(recent.length,10);
        assert(new Set(recent.map(p=>p.occasion)).size>=9);
      }
    }
  }
  assert.equal(count.size,10);
  for(const a of count.values())assert.deepEqual(a,Array(5).fill(2340));
});
test('an automatic tour brings all ten events to every address and spaces their returns',()=>{
  for(let k=0;k<36;k++){
    const lists=new Map();
    for(let i=0;i<3900;i++){
      const cfg={...base,venue:undefined,seed:seed(i+7800,k.toString(36).toUpperCase()).replace(/^F/,'A')};
      const site=venueFor(cfg).id,kind=episode(cfg),show=exhibition(cfg,kind,site);
      if(!show){assert(['repair','witness'].includes(kind));continue;}
      if(!lists.has(site))lists.set(site,[]);
      lists.get(site).push(show);
    }
    assert.equal(lists.size,100);
    for(const list of lists.values()){
      assert.equal(list.length,13);
      assert.equal(new Set(list.map(x=>x.piece)).size,5);
      assert.equal(new Set(list.map(x=>x.occasion)).size,10);
      for(let j=0;j<13;j++){
        for(let n=1;n<=4;n++){
          const next=list[(j+n)%13];
          if(n<=2)assert.notEqual(list[j].piece,next.piece);
          assert.notEqual(list[j].coda,next.coda);
        }
      }
    }
  }
});
test('the public invitation, opening, receipt, cutting and reread agree without a preview of the ending',()=>{
  const played=new Set(),seen=new Set();
  for(let i=0;i<192;i++){
    const cfg={...base,seed:seed(i+7800),venue:venues[i%100].id,
      kinds:[letters[(i+Math.floor(i/12))%8]],level:['gentle','classic','expert'][i%3],length:'short'};
    const w=generate(cfg),show=w.setting.show,cover=invitation(w),s=begin(w);
    const start=illustrate(s,{game:view(s)});
    assert.equal(start.game.case.title,cover.title);
    if(!show){assert(['repair','witness'].includes(w.setting.story));continue;}
    const html=brief({...start.game,story:start.story});
    assert(html.includes(show.occasion)&&html.includes(show.piece)&&html.includes(start.story.incident));
    const concealed=JSON.stringify([cover,start]);
    const art=engraving(show.piece);
    assert(!concealed.includes(show.coda)&&!concealed.includes(w.setting.returnText));
    assert(!concealed.includes(JSON.stringify(art)));
    const hidden=w.setting.mission?.object;
    if(hidden)assert(!concealed.toLowerCase().includes(hidden.toLowerCase()),hidden);
    let result;
    replay(start.game,a=>illustrate(s,play(s,a)),(_,r)=>{
      if(r.error)return;
      if(r.game.ending){result={...r.game,story:r.story};return;}
      assert(!JSON.stringify(r).includes(JSON.stringify(art)));
      if(r.story)assert(!JSON.stringify(r).includes(show.coda));
    });
    const {ending}=result;
    assert.equal(ending.headline,cover.title);
    assert.equal(ending.cutting.headline,upper(show.occasion));
    assert.equal(ending.cutting.caption,upper(show.piece));
    assert.equal(ending.cutting.text,show.coda);
    assert.deepEqual(ending.cutting.art,art);
    assert.equal(ending.returnText,w.setting.returnText);
    const receipt=ending.archive.paper;
    if(receipt){
      assert.equal(receipt.occasion,show.occasion);
      const prefix=w.setting.story==='voucher'?show.order+' for the ':
        show.stand&&w.setting.story==='loan'?'display stand for the ':'';
      assert.equal(receipt.piece,prefix+show.piece);
    }else {
      assert.equal(ending.archive.object,hidden);
      assert.deepEqual(result.story.plate,souvenir(w.setting,visits[w.setting.story]));
      const label=result.story.pages[0].carbon;
      assert(label.words.includes(show.occasion)||label.words.includes(show.piece));
      assert(!label.words.includes(hidden));
    }
    for(const page of [story(result),finale(result)]){
      assert.equal(page.split(show.coda).length,2);
      for(const path of art)assert(page.includes('d="'+path+'"'));
    }
    assert.deepEqual(view(s).ending.cutting,ending.cutting);
    played.add(w.setting.story);seen.add(show.slot);
  }
  assert(played.size>=12,JSON.stringify([...played]));assert.equal(seen.size,5);
});
test('all 32000 visiting slips describe only the current job at the right address',()=>{
  const forms=new Set();
  let count=0;
  for(const site of venues)for(const later of [false,true]){
    for(const show of diary(site.id,later))for(const [story,rows] of parties)for(const row of rows){
      assert.strictEqual(visitingOrder({story},row),row);
      const label=visitingOrder({story,show},row);
      check(label.words);
      assert.equal(label.by,row.by);assert.equal(label.scene,row.scene);
      assert(!label.words.includes(show.coda));
      assert(label.words.includes(show.piece)||label.words.includes(show.occasion));
      assert.doesNotMatch(label.words,/clockwork camera timer|founders’ keepsake box|painted lantern slide|engraved thank-you medal|carved printing block|tiny replica|two-way curtain runner|opening year panorama/i);
      assert(label.words.split(' ').length<=25,label.words);
      forms.add(row.by);count++;
    }
  }
  assert.equal(count,32000);
  assert.equal(forms.size,32);
  assert.throws(()=>visitingOrder({story:'medal',show:diary('radio')[0]},parties.get('camera')[0]));
});

test('an earlier voucher customer still arrives with the same family handcart',()=>{
  const role=papers.find(t=>t.id==='voucher10');
  assert.match(role.arrival,/borrowed handcart/);
  assert.match(guestPart(role).arrival,/read a poster/);
  const cfg={v:'3',seed:'A0000002439-H3UC',level:'expert',length:'short',kinds:['objects','numbers']};
  const w=generate(cfg),s=begin(w);
  assert.equal(w.setting.venue.id,'clock');
  assert.equal(illustrate(s,{game:view(s)}).story.arrival,role.arrival);
  assert(!w.setting.show);
});

test('the delivery driver collects the route board for the double-decker',()=>{
  const w=generate({...base,venue:'bus',seed:'F00000000C8-C668'});
  assert.equal(w.setting.story,'voucher');
  const playState=begin(w),open=illustrate(playState,{game:view(playState)});
  assert.match(open.story.arrival,/delivery van/);
  assert.match(open.story.incident,/red double-decker.+painted route board/);
  assert.equal(w.setting.show.order,'painted route board');
  const notes=[],bad=structuredClone(w);
  const after=replay(open.game,cmd=>illustrate(playState,play(playState,cmd)),(_,r)=>{
    if(r.error||!r.story)return;
    for(const p of r.story.pages)if(p.note)notes.push(p.note.words);
  });
  assert.match(notes.join(' '),/label on the painted route board.+red double-decker/);
  const {archive,explanation,cutting}=after.game.ending;
  assert.equal(archive.paper.piece,'painted route board for the red double-decker');
  assert.equal(cutting.caption,'Red double-decker');
  assert.match(explanation,/painted route board is ready for collection/);
  assert(!explanation.includes('double-decker is ready'));
  const job=bad.history.events[1].work;
  job.endorsement=job.endorsement.replace('route board','chimney');
  job.entry=job.entry.replace('route board','chimney');
  assert.throws(()=>validate(bad),/Inconsistent dispatch|Invalid transfer|history|Mismatch/i);
});
test('the surprise recipient never sends, carries or signs for the gift',()=>{
  // This particular illustrator used to watch June process her own surprise.
  const first='F273769E077-97FY';
  const repeats=Array.from({length:120},(_,i)=>seed(7800+i)).filter(seed=>episode({seed})==='medal');
  const people=new Set(),slots=new Set();
  for(const code of [first,...repeats]){
    const w=generate({...base,seed:code});
    const {setting:s,history:h}=w;
    const shape=card('medal',s.show.slot).scene;
    const prefix=shape.split('%name')[0].replace('%day',s.show.occasion).replace('%piece',s.show.piece);
    const recipient=s.intro.slice(prefix.length).split(/[ ,]/)[0];
    assert.equal(s.story,'medal');
    people.add(recipient);
    slots.add(s.show.slot);
    assert(recipient&&s.returnText.includes(recipient));
    assert(!s.people.some(p=>p.name===recipient));
    assert.notEqual(recipient,s.courier);
    for(const record of h.events)assert.notEqual(recipient,record.actor);
    for(const replacement of [h.events[0].actor,s.courier,'A Stranger']){
      const q=structuredClone(w),t=q.setting;
      const {scene,after}=appearance(t.story,t.show,replacement);
      t.intro=t.mission.scene=scene;
      t.returnText=t.mission.after=q.history.ending.returnText=after;
      assert(!review(q),replacement);
      assert.throws(()=>validate(q),/programme/);
    }
  }
  assert.equal(slots.size,5);
  assert(people.size>1);
});
test('programme review rejects a cross-site import, forged plinth, coda, omitted show and mistaken guest',()=>{
  const w=generate({...base,seed:Array.from({length:12},(_,i)=>seed(i+7800)).find(seed=>episode({seed})==='medal')});
  const cfg={...base,seed:seed(1)};
  assert(review(w));
  for(const alter of [
    q=>delete q.setting.show,
    q=>q.setting.show=diary('mill')[q.setting.show.slot],
    q=>{
      const {slot,occasion}=q.setting.show;
      q.setting.show=diary('radio',diary('radio')[slot].occasion===occasion)[slot];
    },
    q=>q.setting.show.stand=!q.setting.show.stand,
    q=>q.setting.show.coda='Some other event.',
    q=>q.setting.intro=q.setting.mission.scene='Some other cast.',
    q=>q.setting.title=q.setting.mission.title='An unrelated headline',
    q=>q.setting.returnText=q.setting.mission.after=q.history.ending.returnText='A different reward.'
  ]){
    const q=structuredClone(w);alter(q);
    assert(!review(q));
    assert.throws(()=>validate(q),/programme/);
  }
  const prior=generate(cfg);
  prior.setting.show=w.setting.show;
  assert.throws(()=>validate(prior),/programme/);
});

test('a harbour invitation has no fixed curtain time and a carpenter can take the call',()=>{
  const cfg={...base,venue:'beacon',seed:'F11550A0249-Y64F',kinds:letters,level:'expert',length:'long'};
  const w=generate(cfg),s=begin(w);
  const bill=invitation(w),r=illustrate(s,{game:view(s)});
  assert.equal(bill.title,'A Wandering Star');
  assert.match(bill.hook,/harbour fits on a tea tray/);
  assert.match(r.story.arrival,/handiest carpenter/);
  assert.match(r.game.case.intro,/model harbour/);
  assert.doesNotMatch([bill.hook,r.story.arrival,r.game.case.intro].join(' '),/tonight|morning|afternoon|saturday/i);
  const ending=replay(r.game,a=>illustrate(s,play(s,a))).game.ending;
  assert.match(ending.returnText,/harbour mouth/);
  assert.match(illustrate(s,{game:view(s)}).story.coda,/carpenter’s pencil/);
  // A courier’s workday can reach well past lunch. The market bell
  // cannot be the sound that summons a helper to fix that same bell.
  const fish=generate({...base,venue:'fish',seed:'F493A7E501A-D61N',length:'long'});
  const session=begin(fish),open=illustrate(session,{game:view(session)});
  assert.match(open.story.arrival,/pinning on your badge/);
  assert.match(open.game.case.intro,/can’t make it ring/);
  assert.doesNotMatch(open.story.arrival,/bell|morning/i);
});

test('a model can be set to noon after lunch, with all signed times intact',()=>{
  const old={v:'3',venue:'clock',seed:'F493A7E501A-D000'};
  const now={...base,seed:'F493A7E501A-D60Z',length:'long'};
  const needles={blooms:/photographer/i,time:/set the model harbour clock/i,clock:/clockmaker sets/i};
  for(const [venue,pattern] of Object.entries(needles)){
    const config={...now,venue},w=generate(config),s=begin(w);
    assert.equal(w.setting.story,'repair');
    assert(w.history.events.at(-1).minute>12*60);
    const original=repairs.get(venue);
    const card=invitation(w),open=illustrate(s,{game:view(s)});
    assert.match(open.game.case.intro,pattern);
    const book=[card.hook,open.story.arrival,open.story.incident,open.game.case.intro,w.setting.returnText].join(' ');
    assert.doesNotMatch(book,/noon won’t wait|by noon|at noon|noon is coming|real harbour flag follows/i);
    assert.equal(dayJob({...old,venue},original),original);
    assert.equal(dayJob({...config,venue:undefined},original),original);
    const fullyAltered=structuredClone(w);
    fullyAltered.setting.mission.scene=fullyAltered.setting.intro=original.scene;
    assert.throws(()=>validate(fullyAltered),/foreign object/);
    const wrong=structuredClone(w);
    wrong.setting.returnText=wrong.history.ending.returnText=wrong.setting.mission.after='The signal was late.';
    assert.throws(()=>validate(wrong),/foreign object/);
    const finish=replay(open.game,a=>illustrate(s,play(s,a))).game.ending;
    assert.equal(finish.returnText,w.setting.returnText);
  }
});

test('every local cast and visiting programme has its own opening and one copy of each beat',()=>{
  const fresh={...base,seed:seed(7800)},prior={...base,seed:seed(7799)};
  const chunks=line=>{
    const a=line.toLowerCase().match(/[a-z]+(?:’[a-z]+)?/g);
    return a.slice(4).map((_,i)=>a.slice(i,i+5).join(' '));
  };
  function noEcho(a,b){
    const used=new Set(chunks(a));
    for(const phrase of chunks(b))assert(!used.has(phrase),phrase+' in '+a+' / '+b);
  }
  let count=0,pairs=0;
  for(const v of venues){
    for(const kind of ['repair','witness']){
      const prefix=v.family+(kind==='repair'?'R':'W');
      const home=(kind==='repair'?restorations:legends).find(r=>r.id===v.id);
      const cast=[home,...routes.filter(r=>r.id.startsWith(prefix))];
      assert.equal(cast.length,5);
      const job=kind==='repair'?dayJob(fresh,repairs.get(v.id)):witnesses.get(v.id);
      for(const role of cast){
        assert.equal(dayPart(prior,kind,role),role);
        const next=dayPart(fresh,kind,role);
        const lead=next.arrival+' '+(next.incident||job.scene);
        assert.match(next.arrival,/\byou(?:rs?)?\b/i);
        assert.equal(next.id,role.id);
        for(const line of [lead,next.turn,next.coda,job.after])check(line);
        assert(lead.split(' ').length<=88&&!lead.includes(next.turn)&&!lead.includes(next.coda));
        assert.doesNotMatch(next.coda,/^You (?:give|hand|show|tell|ask|help) (?:her|him|them)\b/);
        count++;
      }
    }
  }
  for(const role of [...papers,...guests].map(guestPart)){
    for(let i=0;i<5;i++){
      const script=card(role.id.replace(/\d+$/,''),i);
      noEcho(role.arrival,script.scene);
      noEcho(role.coda,script.after);
      pairs++;
    }
  }
  assert.equal(count,1000);
  assert.equal(pairs,800);
});
