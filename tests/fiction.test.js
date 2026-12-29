import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generate} from '../engine/generate.js';
import {begin,play,view} from '../engine/quiet.js';
import {first} from '../engine/fiction/first.js';
import {guests} from '../engine/fiction/guests.js';
import {papers} from '../engine/fiction/papers.js';
import {legends} from '../engine/fiction/legends.js';
import {restorations} from '../engine/fiction/restorations.js';
import {routes} from '../engine/fiction/routes.js';
import {keeps,everyday} from '../engine/fiction/objects.js';
import {regionalCall} from '../engine/fiction/repertoire.js';
import {company} from '../engine/fiction/company.js';
import {local,business} from '../engine/fiction/conversation.js';
import {speak,requests} from '../engine/fiction/voices.js';
import {methods,remarks} from '../engine/fiction/rounds.js';
import {scenes,sceneText} from '../engine/fiction/occasions.js';
import {commissions} from '../engine/fiction/casting.js';
import {compose,published,illustrate} from '../engine/fiction/story.js';
import {KINDS} from '../engine/settings.js';
import {venues as old} from '../engine/catalog.js';
import {venues} from '../engine/second/catalog.js';
import {brief,story,observation} from '../public/chapters.js';
import {rehearsals} from '../engine/fiction/rehearsals.js';
import {equipment,localSurface,samples} from '../engine/fiction/models.js';
import {fittings,counterView} from '../engine/fiction/fittings.js';
import {counter} from '../engine/third/service.js';
import {reveal} from '../engine/fiction/unpacking.js';
import {closeLabel} from '../engine/second/archive.js';
import {jobs,visiting,accomplished} from '../engine/fiction/recovery.js';
import {repairs} from '../engine/third/repairs.js';
import {witnesses} from '../engine/third/witnesses.js';
import {workshops,parties,workOrder} from '../engine/fiction/carbons.js';
import {desks} from '../engine/second/handling.js';
import {marginalia,pencilled} from '../engine/fiction/margins.js';
import {examine,finale,journal} from '../public/desk.js';
import {replay} from './explorer.js';

// No internal identifier, walkthrough, or active scene from another case.
const guide=/look around|crank pin|go to the|where to look|you need to|ready to solve|next room|(?:remaining|next) puzzles?|use this (?:key|code)|follow the labels|needs evidence|\bundefined\b|\bNaN\b|\[object Object\]/i;
const pg=/\b(?:gore|corpse|murder\w*|dead|blood\w*|kill\w*|naked|nude|porn\w*|sexual\w*|gun|weapon\w*|stab(?:s|bed|bing)?|horror|violent|explosives?|vicious|wounded|assault)\b/i;
const all=[...legends,...restorations,...routes,...first,...papers,...guests];
const roll=t=>t.toString(36).padStart(3,'0').toUpperCase();
const base={seed:'9055C704B6',v:'3',venue:'mill',kinds:['keys','maps','order'],level:'classic',length:'regular'};
const act=(s,cmd,more={})=>illustrate(s,play(s,{cmd,revision:s.revision,...more}));
const matches=(s,t)=>s.toLowerCase().includes(t.toLowerCase());

test('every commission includes the player and keeps its own turning point and afterword',()=>{
  for(const key of ['arrival','turn','coda'])assert.equal(new Set(all.map(q=>q[key])).size,476);
  assert.deepEqual(new Set(first.filter(x=>x.id.includes(' ')).map(q=>q.id)),
    new Set(old.flatMap(x=>x.treasures.map(t=>t[1]))));
  const siteIds=new Set(venues.map(v=>v.id));
  for(const pack of [legends,restorations]){
    assert.deepEqual(new Set(pack.map(c=>c.id)),siteIds);
    assert.equal(new Set(pack.map(c=>c.incident)).size,local.size);
  }
  assert.deepEqual(new Set(keeps.keys()),siteIds);
  const details=[...keeps.values(),...everyday.values()].flat();
  assert.equal(new Set(details).size,248);
  for(const t of details){assert.doesNotMatch(t,guide);assert.doesNotMatch(t,pg);}
  for(const call of all){
    assert.match(call.arrival,/\byou(?:rs?)?\b/i);
    for(const t of [call.arrival,call.turn,call.coda,call.incident].filter(Boolean)){
      assert.doesNotMatch(t,pg);
      assert.doesNotMatch(t,guide);
      assert.doesNotMatch(t,/[\x00-\x1f@|{}<%>~]|  /);
      assert.equal(t.split('“').length,t.split('”').length,t);
    }
    assert.equal(company.get(call.theme).length,6);
  }
  assert.deepEqual(new Set(local.keys()),new Set(venues.map(v=>v.id)));
  assert.deepEqual(new Set(business.keys()),new Set(['borrowed','delivery','keepsake','replica',...scenes.keys()]));
  const conversations=[...company.values(),...local.values(),...business.values()].flat();
  for(const part of ['start','finish']){
    assert.equal(new Set(conversations.map(c=>c[part])).size,288);
    for(const t of conversations){
      const line=speak(t[part],'Sam');
      assert.doesNotMatch(line,/[~%]|  /);
      assert.equal(line.split('“').length,line.split('”').length);
    }
  }
  for(const file of ['voices','company','conversation','rounds']){
    const prose=readFileSync(new URL('../engine/fiction/'+file+'.js',import.meta.url),'utf8');
    assert.doesNotMatch(prose,pg);
    assert.doesNotMatch(prose,guide);
  }
  assert.throws(()=>commissions('a|trade|An abandoned parcel.|B|C'));
  assert.throws(()=>commissions('a|trade|You came.|B|C\na|home|You stayed.|D|E'));
  assert.throws(()=>commissions('a|madeup|Your case.|B|C'));
});

test('all 64000 visiting openings retain the public job and match the right people and props',()=>{
  let checks=0;
  const unique=new Set();
  assert.equal(scenes.size,16);
  for(const [story,lines] of scenes){
    const roles=[...guests,...papers].filter(q=>q.id.replace(/[0-9]+$/,'')===story);
    assert.equal(roles.length,10);
    assert.equal(lines.length,4);
    for(const v of venues){
      const person={name:'Jo',job:v.staff[0]};
      const perishable=['bread','cocoa','tea','dairy','roses','orchard'].includes(v.id);
      const intro=story==='medal'?'Jo, the '+person.job+', has worked here.':
        perishable?'The display stand for the '+v.piece+' is on loan.':'';
      const s={story,intro,venue:v,people:[person]};
      for(const line of lines){
        unique.add(line);
        const scene=sceneText(s,line);
        assert.doesNotMatch(scene,pg);
        assert.doesNotMatch(scene,guide);
        assert.doesNotMatch(scene,/%|\bthe the |\ba the |\s\s|\s[,.]/i);
        assert.match(scene,/[.?!]”?$/);
        if(story==='medal')assert(scene.includes(person.name));
        if(story==='loan'){
          assert(scene.includes(v.piece));
          assert.equal(scene.includes('display stand'),perishable);
        }
        for(const role of roles){
          const open=role.arrival+' '+scene;
          assert(open.split(' ').length<=88,open);
          assert(!open.includes(role.turn)&&!open.includes(role.coda));
          checks++;
        }
      }
    }
  }
  assert.equal(unique.size,64);
  assert.equal(checks,64000);
});

test('each local episode and guest is cast with the right public problem, never the private exhibit',()=>{
  const titles=new Set(),arrivals=new Set();
  const names=Object.keys(KINDS);
  for(const [j,venue] of venues.entries()){
    const jobs=new Set();
    // The first cycle of a pinned house presents the two original local
    // episodes and all eight visiting events, whichever categories are used.
    for(let i=0;i<12;i++){
      const seed='F123456ABCD-'+(j%36).toString(36).toUpperCase()+roll(i);
      const s=begin(generate({...base,seed,venue:venue.id,kinds:[names[(i+j)%names.length]],
        length:['short','regular','long'][i%3],level:['classic','gentle','expert'][(i+j)%3]}));
      const w=s.world,{call}=compose(w),a=published(s),g=view(s),question=a.incident||g.case.intro;
      const opening=a.arrival+' '+question;
      const p=w.setting.story;
      jobs.add(p);titles.add(g.case.title);arrivals.add(a.arrival);
      assert.equal(g.case.site,venue.id);
      assert.deepEqual(a.pages,[]);
      assert.equal(a.arrival,call.arrival);
      if(p==='witness'||p==='repair'){
        assert.equal(call.id,venue.id);
        assert.equal(a.incident,call.incident);
      }
      assert(opening.split(' ').length<=88);
      assert(!opening.includes(call.turn)&&!opening.includes(call.coda));
      assert.doesNotMatch(opening,guide);
      const hidden=w.setting.mission?.object;
      if(hidden)assert(!matches(opening+' '+call.turn,hidden),venue.id+' '+hidden);
    }
    assert.equal([...jobs].filter(t=>['repair','witness','camera','capsule','lantern','medal','pressing','miniature','curtain','photograph'].includes(t)).length,10);
  }
  assert(titles.size>=208&&arrivals.size>=280);
});

test('each observation is earned, has the right signature and belongs to this particular case',()=>{
  const kinds=Object.keys(KINDS),cols=new Set(),methods=new Set(),privateWords=new Set();
  let sideFirst=0,asides=0;
  for(let i=0;i<190;i++){
    const s=begin(generate({v:['1','2','3','3','3'][i%5],seed:'PAGES-'+i,level:['gentle','classic','expert'][i%3],
      length:['short','regular','long'][(i>>1)%3],kinds:i%7?[kinds[i%8]]:kinds}));
    const other=begin(generate(s.world.config)),initial=published(s),{call,companyVoice,sequence}=compose(s.world),seen=[];
    if(s.world.puzzles.length>=5){
      const say=sequence.get(1),answer=sequence.get(s.world.puzzles.length-2);
      const speaker=s.world.config.v==='1'&&s.world.setting.story==='keepsake'?
        ['Lou','Meg','Vic','Jean'].find(who=>say.includes(who)):s.world.setting.courier;
      assert(speaker);
      assert.equal(say,speak(companyVoice.start,speaker));
      assert.equal(answer,speak(companyVoice.finish,speaker));
    }
    cols.add(s.world.config.v);
    if(s.world.history.cargo)methods.add(s.world.history.cargo.method);
    assert.deepEqual(initial,published(other));
    const check=(input,res)=>{
      if(res.error)return;
      const {event,game,story:book,aside}=res;
      if(aside){
        assert.equal(s.focus,'prop'+game.location);
        assert.equal(game.focus.name,s.display.listing.get(s.focus).name);
        assert(examine({...game,aside}).includes('glimpse'));
        asides++;
      }
      if(!['recover','opened'].includes(event.type))return assert.equal(book,undefined);
      if(event.type==='opened'){
        const idx=s.world.puzzles.findIndex(p=>p.id===s.focus);
        if(!seen.length&&idx)sideFirst++;
        seen.push(game.focus.id);
      }
      assert.deepEqual(published(s),book);
      assert.equal(book.arrival,initial.arrival);
      const copy=JSON.stringify(book),end=event.type==='recover';
      for(const [at,line] of sequence){
        const entry=book.pages.find(page=>page.id===seen[at]);
        if(at<seen.length)assert.equal(entry?.prose,line);
        else assert(!book.pages.some(page=>page.prose===line));
      }
      assert.doesNotMatch(copy,guide);
      assert.doesNotMatch(copy,pg);
      assert.doesNotMatch(copy,/~|"expected":|"answers?":|"instructions":|"solution":|"fromRoom":|"nextRoom":|"hints":/);
      assert.equal('coda'in book,end);
      if(!end){
        assert(!('action'in book));
        assert(!('plate'in book));
        assert(!('reveal'in book));
        if(game.focus?.sealed&&s.world.setting.mission){
          assert.equal(game.focus.release,closeLabel(s.world.setting));
          assert.notEqual(game.focus.release,s.world.setting.mission.action);
        }
        assert(!copy.includes(call.coda));
        if(s.world.setting.mission)assert(!matches(copy,s.world.setting.mission.object));
        assert.equal(copy.includes(call.turn),seen.length>Math.floor(s.world.puzzles.length/2));
      }else{
        assert.equal(book.coda,call.coda);
        assert.equal(book.action,accomplished(s.world.setting));
        assert.equal(!!book.plate,!!book.action);
        if(book.plate){
          assert.equal(game.ending.archive.object,s.world.setting.mission.object);
          assert.match(finale({...game,story:book}),/class="intaglio"/);
        }
        if(book.action){
          assert(finale({...game,story:book}).includes('enact'));
          assert(story({...game,story:book}).includes(book.action));
        }
        assert(finale({...game,story:book}).includes('coda'));
        assert(story({...game,story:book}).includes('chapter'));
        privateWords.add(book.coda);
      }
      let last=-1;
      for(const {note,id,margin} of book.pages){
        assert(seen.indexOf(id)>last);last=seen.indexOf(id);
        if(!note)continue;
        const k=s.display.internal.get(id),ix=s.world.puzzles.findIndex(q=>q.id===k),e=s.world.history.events[ix];
        assert.equal(e.actor,note.by);assert.equal(e.summary.time,note.at);
        assert(e.summary.quote.startsWith(note.words));
        assert.deepEqual(margin,pencilled(s.world.setting,workOrder(s.world),e.work));
        if(margin){
          assert.equal(margin.caption,e.work.caption);
          assert(margin.words!==note.words);
          assert.equal(e.work.seen,note.words);
        }
      }
    };
    replay(view(s),data=>illustrate(s,play(s,data)),check);
    assert.deepEqual(published(other),initial);
  }
  assert.equal(cols.size,3);assert.equal(methods.size,3);assert(sideFirst>0);assert(asides>120);assert(privateWords.size>80);
});

test('the mill and cloakroom regressions give a purpose without giving a route, even after a failed attempt',()=>{
  for(const cfg of [base,{...base,v:'2',venue:undefined},{v:'1',seed:'CLOAK-59',level:'expert',length:'regular',kinds:['order']}]){
    const s=begin(generate(cfg)),g=view(s),initial=published(s);
    const title=brief({...g,story:initial});
    assert.doesNotMatch(title,guide);
    if(cfg.v==='2')assert.match(title,/secretary’s new assistant.*seal/s);
    if(cfg.v==='3')assert.match(title,/retirement book.*first paying customer/s);
    const visible=act(s,'journal',{coda:true,page:42});
    assert.deepEqual(visible.story,initial);
    assert.throws(()=>act(s,'recover'));
    assert.throws(()=>act(s,'story',{page:42}));
    assert.throws(()=>act(s,'journal',{revision:-1}));
    const failed=act(s,'resume',{ending:true,pages:['made up']});
    assert.deepEqual(failed.story,initial);
    assert.doesNotMatch(JSON.stringify(failed.story),/Cloakroom|Crank pin|wire fern|bent leaf/i);
  }
});

test('a repeated venue gets compatible recurring visitors without changing the original local story',()=>{
  const held=new Set();
  for(const [j,region] of [...new Set(venues.map(t=>t.family))].entries()){
    const venue=venues.find(v=>v.family===region);
    for(const kind of ['repair','witness']){
      // Check the cast separately from world synthesis. The five pinned
      // cycles must cover one original and four matching regional visits.
      const calls=new Set();
      for(let turn=0;turn<60;turn+=12){
        const config={...base,seed:'F123456ABCD-'+roll(j).at(-1)+roll(turn),venue:venue.id};
        const row=regionalCall({setting:{story:kind,venue},config},{id:venue.id});
        calls.add(row.id);
        if(row.id!==venue.id){
          assert(row.id.startsWith(region+(kind==='repair'?'R':'W')));
          held.add(row.id);
        }
      }
      assert.equal(calls.size,5);
    }
  }
  assert.deepEqual(held,new Set(routes.map(row=>row.id)));
});

test('a first witness identifies the correct handover even after an unrelated subject',()=>{
  const vocabulary={
    carry:/\b(parcel|package|goods)\b/,
    deposit:/\bticket\b/,
    reserve:/\b(permission|orders?|paper|paperwork|signatures?|sign|signed|signing|out)\b/
  };
  const allReplies=new Set();
  for(const [incident,choices] of Object.entries(remarks)){
    const held=['cover','shifts','labels','count'].includes(incident);
    assert.deepEqual(Object.keys(choices),held?['reserve']:['carry','deposit']);
    for(const [mode,lines] of Object.entries(choices)){
      assert.equal(methods[mode].length,12);
      assert.equal(lines.length,4);
      for(const line of [...methods[mode],...lines]){
        assert.match(line,vocabulary[mode]);
        assert.doesNotMatch(line,/^(?:It\b|They put it\b)/i);
        assert.doesNotMatch(line,guide);
        assert.doesNotMatch(line,pg);
        assert(line.split(' ').length<=24,line);
        allReplies.add(line);
      }
    }
  }
  assert.equal(allReplies.size,116);
  const business=Object.values(requests);
  assert.equal(business.length,8);
  assert.equal(new Set(business.flat()).size,64);
  for(const lines of business){
    assert.equal(lines.length,8);
    for(const note of lines){
      assert.equal(note.split('~').length,2);
      assert.equal(note.split('“').length,note.split('”').length);
      assert.doesNotMatch(note,guide);
      assert.doesNotMatch(note,pg);
    }
  }
  const trial=begin(generate({...base,venue:undefined,seed:'GREEN-TIN',length:'short',kinds:['logic','numbers','order']}));
  const remark=compose(trial.world).sequence.get(0);
  assert.equal(view(trial).case.title,'The Ninth Bell');
  assert.match(remark,/shelf|shelves|display/);
  assert.match(remark,vocabulary.carry);
  assert.doesNotMatch(remark,/It went along|ninth bell|bicycle/i);
  const radio=compose(generate({...base,venue:'radio'})).sequence.get(0);
  assert.match(radio,/labels.*release order.*package/);
  const paper=compose(generate(base)).sequence.get(0);
  assert.match(paper,/painting.*package.*claim ticket/);
});

test('the first witness varies by incident, parcel route and occasion even with names removed',()=>{
  let seen=0,adjacent=0,previous;
  const quotes=new Set(),groups={},samples={};
  for(let i=0;i<1000;i++){
    const w=generate({...base,venue:undefined,kinds:['keys','objects','paper','logic','maps','order'],seed:'ROOM-TONE-'+i});
    const first=compose(w).sequence.get(0);
    assert(first.includes(w.setting.courier));
    const line=first.replaceAll(w.setting.courier,'~');
    if(previous===line)adjacent++;
    previous=line;
    quotes.add(line);
    const cargo=w.history.cargo;
    if(!cargo)continue;
    samples[cargo.method]=(samples[cargo.method]||0)+1;
    (groups[cargo.method]??=new Set()).add(line);
    seen++;
    if(cargo.method==='carry')assert.match(line,/\b(parcel|package|goods)\b/);
    if(cargo.method==='deposit')assert.match(line,/\bticket\b/);
    if(cargo.method==='reserve')assert.match(line,/\b(permission|orders?|paper|paperwork|signatures?|sign|signed|signing|out)\b/);
    assert(line.split(' ').length<=45,line);
    if(cargo.method!=='carry')assert.doesNotMatch(line,/I (?:carried the (?:goods|parcel)|took the parcel)|holding it/i);
    if(cargo.method!=='deposit')assert.doesNotMatch(line,/claim ticket|already in store/i);
    if(cargo.method!=='reserve')assert.doesNotMatch(line,/permission|evening (crew|shift)|stocktake/i);
  }
  assert(seen>750);
  assert(quotes.size>=400,'Only '+quotes.size+' different first remarks');
  assert(adjacent<15,'Found '+adjacent+' adjacent repeats');
  assert.deepEqual(new Set(Object.keys(groups)),new Set(['carry','deposit','reserve']));
  for(const [method,group] of Object.entries(groups)){
    assert(samples[method]>=16);
    assert(group.size/samples[method]>.75,method+' first witnesses recur too often');
  }
});

test('portable fittings carry their own context and never replace material evidence',()=>{
  assert.equal(fittings.size,31);
  assert.match(fittings.get('trail'),/survey book.*old floor plan.*brass finger holes/i);
  for(const [mode,caption] of fittings){
    const original=counter(mode,desks).appearance;
    assert(original);
    assert.doesNotMatch(caption,guide);
    assert.doesNotMatch(caption,pg);
    const s={focus:'first',world:{puzzles:[{id:'first'}],history:{events:[{work:{mode}}]}}};
    const extra=' A shelf rests on brackets.';
    const before={config:{v:'3'},focus:{cut:{cuts:[1,0]},detail:original+extra}};
    const mounted={config:{v:'3'},focus:{board:{mode,inscription:original+extra,facts:['first','second']}}};
    assert.deepEqual(counterView(s,before),{...before,focus:{...before.focus,detail:caption+extra}});
    assert.deepEqual(counterView(s,mounted),{...mounted,focus:{board:{...mounted.focus.board,inscription:caption+extra}}});
    assert.equal(before.focus.detail,original+extra);
    assert.equal(mounted.focus.board.inscription,original+extra);
    const previous={...mounted,config:{v:'2'}};
    if(mode==='trail')assert.equal(counterView(s,previous).focus.board.inscription,caption+extra);
    else assert.equal(counterView(s,previous),previous);
  }
  const g=begin(generate({...base,level:'gentle',length:'short',venue:undefined,
    kinds:['objects','paper','logic'],seed:'LATE-TEA'}));
  let dinner=0;
  replay(view(g),data=>illustrate(g,play(g,data)),(_,response)=>{
    const f=response.game?.focus;
    if(!f||f.name!=='Place settings'||f.leaf)return;
    assert.equal(g.world.rooms[g.location].name,'Ice Store');
    assert.match(f.detail||f.board?.inscription,/wallet stamped “Staff meals”/);
    dinner++;
  });
  assert(dinner>0);
});

test('rehearsal notices are standalone for every stage and travelling role',()=>{
  const sites=venues.filter(v=>v.family==='stage').map(v=>v.id);
  assert.deepEqual(new Set(sites),new Set(rehearsals.keys()));
  for(const [id,line] of rehearsals){
    assert.doesNotMatch(line,guide);
    assert.doesNotMatch(line,pg);
    assert(line.split(' ').length<=36);
    if(id==='radio')assert.match(line,/live radio play.*picnic.*rehearsal.*rain drum/);
  }
  const versions=new Set();
  for(let i=0;i<60;i++){
    const config={...base,venue:'radio',seed:'F123456ABCD-X'+roll(i)};
    const w=generate(config);
    if(w.setting.story!=='repair')continue;
    const s=begin(w),book=published(s);
    const opening=brief({...view(s),story:book});
    assert.match(opening,/picnic.*downpour.*rehearsal.*rain drum/s);
    assert.doesNotMatch(opening,/stay fine|baffle|weather play/);
    versions.add(book.arrival);
  }
  assert.equal(versions.size,5);
});
test('a signed caption can omit a repeated receipt without hiding an accessory or container',()=>{
  const actual='The sheet is folded over a return slip.';
  const detail=actual+' A folded receipt is attached to Reed’s entry.';
  const g={focus:{leaf:true,id:'q',detail},story:{pages:[{id:'q',note:{by:'Reed'}}]}};
  assert.equal(observation(g),actual);
  assert.equal(observation({focus:g.focus}),detail);
  assert.equal(observation({...g,focus:{...g.focus,sealed:true}}),detail);
  g.focus.detail=actual+' A staff pass is clipped to the receipt.';
  assert.equal(observation(g),g.focus.detail);
});

test('recovery descriptions match each workshop part and visiting event',()=>{
  assert.deepEqual(new Set(jobs.keys()),new Set(venues.map(t=>t.id)));
  const actions=new Set();
  for(const [id,mission] of repairs){
    const s={story:'repair',venue:{id},mission};
    assert.equal(jobs.get(id).part,mission.object);
    assert.throws(()=>accomplished({...s,mission:{object:'wrong part'}}));
    actions.add(accomplished(s));
  }
  assert.deepEqual(new Set(visiting.keys()),new Set(['camera','capsule','lantern','medal','pressing','miniature','curtain','photograph']));
  for(const story of visiting.keys())actions.add(accomplished({story,mission:{}}));
  for(const [id,mission] of witnesses){
    const situation={story:'witness',venue:{id},mission};
    assert.throws(()=>accomplished({...situation,mission:{object:'wrong exhibit'}}));
    actions.add(accomplished(situation));
  }
  assert.equal(actions.size,208);
  for(const action of actions){
    assert.match(action,/\byou\b/i);
    assert.doesNotMatch(action,guide);
    assert.doesNotMatch(action,pg);
    assert.doesNotMatch(action,/[~%@|{}]|  /);
  }
  assert.throws(()=>accomplished({story:'witness',mission:{}}));
  assert.equal(accomplished({story:'loan'}),undefined);
});

test('the radio play establishes the job and mishap before the actor tries his line',()=>{
  const s=begin(generate({...base,venue:'radio'})),g=view(s),book=published(s);
  assert.equal(g.case.title,'A Very Short Shower');
  const opening=brief({...g,story:book});
  assert.match(opening,/first shift doing sound effects.*play goes out live.*picnic.*rehearsal.*rain drum/s);
  assert.doesNotMatch(opening,/speaker wrong|stay fine|herd of cows|baffle/i);
  let n=0;
  replay(g,data=>illustrate(s,play(s,data)),(_,response)=>{
    if(response.event?.type!=='opened')return;
    const pages=response.story.pages;
    const incident=pages.at(-1)?.prose||'';
    if(incident.includes('stay fine')){
      assert.match(incident,/actor with the picnic basket/);
      assert.equal(n,3);
    }
    n++;
  });
  const end=published(s);
  assert.equal(end.pages.filter(q=>q.prose?.includes('stay fine')).length,1);
  assert.match(end.coda,/After the broadcast.*herd of cows/);
});

test('the same typed local role can hear every exchange in its repertoire',()=>{
  const versions=new Map();
  for(let i=0;i<1200;i++){
    const {call,companyVoice}=compose({config:{...base,seed:'REGIONAL-'+i},
       setting:{venue:venues.find(t=>t.id==='radio'),story:'repair',courier:'Rae',
                incident:{id:'cargo-cleaning'}},history:{cargo:{method:'carry'}},puzzles:Array(6)});
    if(!versions.has(call.id))versions.set(call.id,new Set());
    versions.get(call.id).add(companyVoice.start);
  }
  assert.equal(versions.size,5);
  for(const variants of versions.values())assert.equal(variants.size,7);
});

test('a wrong choice at the light table cannot move the story or surface the ending',()=>{
  const s=begin(generate({...base,seed:'DEW-SALT',length:'short',venue:undefined}));
  const opened=published(s);
  const id=view(s).spots.find(x=>x.name==='Light table').id;
  act(s,'inspect',{id});
  const retry=act(s,'try',{id,choice:[0]});
  assert.equal(retry.event.type,'retry');
  assert(!retry.story);
  assert.deepEqual(act(s,'resume').story,opened);
  const first=act(s,'try',{id,choice:[2]});
  assert.equal(first.event.type,'opened');
  assert.equal(first.story.pages.length,1);
  assert.throws(()=>act(s,'try',{id,choice:[2]}));
  assert.deepEqual(act(s,'journal').story,first.story);
  assert(!first.story.coda);
});

test('a returning visitor has a recognisable reference after an intervening speaker',()=>{
  for(const role of all)assert.doesNotMatch(role.turn,/^(?:He|She|His|Her|They|Their)\b/,role.id);
});

test('the Whitebrook receipt stays with the secretary until it can be stamped',()=>{
  const state=begin(generate({...base,v:'2',venue:undefined}));
  assert.equal(compose(state.world).call.id,'loan4');
  replay(view(state),data=>illustrate(state,play(state,data)),(_,response)=>{
    const game=response.game;
    if(game?.focus?.sealed)assert.equal(game.focus.release,'Draw up the receipt');
    if(!game?.ending)return;
    assert.match(game.ending.explanation,/holds the page flat/);
    assert.doesNotMatch(game.ending.explanation,/takes the lender|back to the lender/);
    assert.match(response.story.coda,/before stamping it/);
  });
  assert(state.closed);
});

test('each packing note belongs to the actual job, without its answer or later scene',()=>{
  const slips=new Set(),scenes=new Set();
  const printable=row=>{
    for(const t of [row.words,row.by,row.scene]){
      assert(t&&t===t.trim());
      assert.doesNotMatch(t,guide);
      assert.doesNotMatch(t,pg);
      assert.doesNotMatch(t,/[~%@|{}]|  /);
      assert.equal(t.split('“').length,t.split('”').length,t);
      assert(t.split(' ').length<=25,t);
      if(row.object)assert(!matches(t,row.object),t);
    }
    slips.add(row.words);
    scenes.add(row.scene);
  };
  assert.equal(workshops.size,100);
  for(const venue of venues){
    for(const [story,shelf] of [['repair',repairs],['witness',witnesses]]){
      const mission=shelf.get(venue.id);
      const setting={story,venue,mission};
      const row=workOrder({setting});
      assert.equal(row.object,mission.object);
      assert.throws(()=>workOrder({setting:{...setting,mission:{object:'wrong parcel'}}}));
      printable(row);
    }
  }
  assert.deepEqual(new Set(parties.keys()),new Set(visiting.keys()));
  for(const rows of parties.values()){
    assert.equal(rows.length,4);
    rows.forEach(printable);
  }
  assert.equal(slips.size,232);
  assert.equal(scenes.size,232);
});

test('the first copy links each radio handover to the play without naming the part or directing the player',()=>{
  const s=begin(generate({...base,venue:'radio'})),g=view(s);
  assert.doesNotMatch(JSON.stringify(published(s)),/last fitting|saucer|cork-lined|spiral baffle/i);
  let count=0;
  replay(g,data=>illustrate(s,play(s,data)),(_,response)=>{
    if(response.event?.type!=='opened')return;
    count++;
    const {game,story:book}=response;
    const copy=book.pages[0].carbon;
    assert.equal(copy.by,'Sound effects');
    assert.equal(copy.parcel,'cork-lined tin');
    assert.match(copy.words,/Picnic scene.*rain drum.*separately/);
    assert.deepEqual(Object.keys(copy).sort(),['by','parcel','words']);
    assert.doesNotMatch(JSON.stringify(copy),/Effects Room|baffle|cap|lift|lock|hooks|rail|try|need/i);
    assert.equal(book.pages.filter(p=>p.carbon).length,1);
    const scene=examine({...game,story:book});
    assert.equal(scene.includes(copy.words),count===1);
    assert.equal(scene.includes('saucer'),count===3);
  });
  const game=view(s),book=published(s),full=story({...game,story:book});
  assert(full.includes(game.ending.archive.summary));
  assert.equal(book.pages[0].carbon.parcel,game.ending.archive.parcel);
  assert.equal(count,6);
});

test('new finds precede the dialogue and a repeat inspection preserves it as a memory',()=>{
  const s=begin(generate({...base,venue:'radio'}));
  let checked=false;
  replay(view(s),data=>illustrate(s,play(s,data)),(_,response)=>{
    if(checked||response.event?.type!=='opened')return;
    const game={...response.game,story:response.story};
    const discovery=examine(game);
    assert(discovery.includes('data-do="take"'));
    assert(discovery.indexOf('data-do="take"') < discovery.indexOf('class="carbon"'));
    assert(!discovery.includes('recollection'));
    const revisit=examine(game,true);
    assert(revisit.includes('<details class="recollection">'));
    assert(revisit.includes(game.story.pages[0].prose));
    assert(!story(game).includes('recollection'));
    checked=true;
  });
  assert(checked);
});

test('all illustrated invitations are brief, clear of the hidden object and suitable for a family',async()=>{
  const {localBills,events,invitation}=await import('../engine/fiction/bills.js');
  const hooks=new Set();
  function check(hook){
    assert.match(hook,/[?.!“”!]$/);
    assert(!hooks.has(hook));
    hooks.add(hook);
    assert(hook.split(' ').length<=20,hook);
    assert.doesNotMatch(hook,guide);
    assert.doesNotMatch(hook,pg);
    assert.doesNotMatch(hook,/[|{}<>@~]|  /);
  }
  assert.deepEqual(new Set(localBills.keys()),new Set(venues.map(v=>v.id)));
  for(const venue of venues)for(const [story,local] of [['repair',repairs],['witness',witnesses]]){
    const {title,object}=local.get(venue.id);
    const {hook}=invitation({config:{v:'3'},setting:{venue,title,story}});
    assert(!matches(hook,object));
    assert.equal(hook,localBills.get(venue.id)[story]);
    check(hook);
  }
  assert.deepEqual(new Set(Object.keys(events)),new Set(business.keys()));
  Object.values(events).forEach(check);
  assert.equal(hooks.size,220);
});

test('the pencilled notes belong to the exact local repair, witness record or visiting party',()=>{
  const text=new Set();
  function check(setting,order){
    const local=Boolean(order.object);
    const row=marginalia.get(setting.story+'/'+(local?setting.venue.id:order.by));
    assert.equal(row.size,local?3:2);
    for(const [caption,words] of row){
      assert.deepEqual(pencilled(setting,order,{caption,seen:'signed'}),{caption,words});
      assert.equal(pencilled(setting,order,{caption}),undefined);
      assert(!text.has(words),words);
      text.add(words);
      assert.match(words,/^[A-Z].+[.!?]”?$/);
      assert.doesNotMatch(words,pg);
      assert.doesNotMatch(words,guide);
      assert.doesNotMatch(words,/[~%@|{}<>]|  /);
      assert.equal(words.split('“').length,words.split('”').length,words);
      assert(words.split(' ').length<=23,words);
      if(local)assert(!matches(words,order.object),words);
    }
  }
  for(const venue of venues)for(const [story,catalog] of [['repair',repairs],['witness',witnesses]]){
    const setting={venue,story,mission:catalog.get(venue.id)};
    check(setting,workOrder({setting}));
  }
  for(const [story,orders] of parties)for(const order of orders)check({story},order);
  assert.equal(text.size,664);
  assert.equal(marginalia.size,232);
});

test('a pencil note travels with a single discovered document in the book and journal',()=>{
  const s=begin(generate({...base,venue:'radio'}));
  let slips=0;
  replay(view(s),data=>illustrate(s,play(s,data)),(_,result)=>{
    if(!result.story)return;
    const {story:book,event}=result;
    const line='A pound of dried peas for rain.';
    if(event?.type==='opened'){
      const entries=act({...s},'journal').event.leaves;
      const rendered=journal(entries,book.pages);
      for(const page of book.pages.filter(p=>p.margin)){
        assert(rendered.includes(page.margin.words));
        const token={...page,note:{...page.note,by:'A different writer'}};
        assert(!journal(entries,[token]).includes(page.margin.words));
      }
      const latest=book.pages.find(p=>p.id===result.game.focus.id);
      if(latest?.margin){
        assert.equal(latest.id,result.game.focus.id);
        assert(examine({...result.game,story:book}).includes(latest.margin.words));
        if(latest.margin.caption==='Parts list')assert(latest.margin.words.startsWith(line));
        slips++;
      }
    }
    if(!slips)assert(!JSON.stringify(book).includes(line));
  });
  assert.equal(slips,3);
});

test('a model fits the local work and the room can keep its storage observations',()=>{
  const modes=['alley','interchange','skyline','sweep'];
  const kinds=new Map(modes.map(mode=>[mode,new Set()]));
  for(const venue of venues){
    for(const mode of modes){
      const description=localSurface(venue,mode);
      assert(description,venue.id+' '+mode);
      kinds.get(mode).add(description);
    }
  }
  for(const lines of kinds.values())assert.equal(lines.size,samples.size);
  for(const [key,caption] of equipment){
    const [id,mode]=key.split('/');
    assert.equal(localSurface(venues.find(v=>v.id===id),mode),caption);
    assert(counter(mode,desks)?.appearance,mode);
  }
  for(const line of [...equipment.values(),...[...kinds.values()].flatMap(lines=>[...lines])]){
    assert.doesNotMatch(line,guide);
    assert.doesNotMatch(line,pg);
    assert.doesNotMatch(line,/[~%@|{}<>]|  /);
    assert(line.split(' ').length<=27,line);
    assert.equal(line.split('“').length,line.split('”').length,line);
  }
});

test('the studio and mill evidence belongs to a particular job, without altering the game',()=>{
  for(const cfg of [{...base,venue:'radio'},{...base,venue:undefined,v:'2'}]){
    const s=begin(generate(cfg)),seen=new Set();
    const original=structuredClone(s.world);
    replay(view(s),data=>illustrate(s,play(s,data)),(_,res)=>{
      const f=res.game?.focus;
      if(!f)return;
      if(f.board){
        const contextual=localSurface(s.world.setting.venue,f.board.mode);
        if(contextual&&(cfg.v==='3'||['split','sight','docket'].includes(f.board.mode))){
          assert(f.board.inscription.startsWith(contextual));
          seen.add(f.board.mode);
        }
      }
      if(!f.leaf)return;
      const i=s.world.puzzles.findIndex(p=>p.id===s.focus);
      const e=s.world.history.events[i];
      if(!f.sealed&&!e.work.pass){
        assert(f.detail.includes(e.actor+'’s '+e.record),f.detail);
        assert.match(f.detail,/receipt|return slip/);
      }
      if(e.work.pass)assert.match(f.detail,/staff pass/);
      assert.doesNotMatch(f.detail,guide);
    });
    assert.equal(seen.size,cfg.v==='3'?6:3);
    assert.deepEqual(s.world,original);
  }
});

test('a closed parcel reveals the fastening alone, then an observation and a real studio action',()=>{
  const s=begin(generate({...base,venue:'radio'}));
  let seal=false;
  replay(view(s),a=>illustrate(s,play(s,a)),(a,r)=>{
    if(r.game?.focus?.sealed){
      assert.equal(r.game.focus.release,'Undo the clips');
      assert.doesNotMatch(JSON.stringify(r),/Roll the drum|Spiral baffle|"plate":|"reveal":/i);
      seal=true;
    }
  });
  assert(seal&&s.closed);
  const book=published(s);
  assert.equal(book.reveal.verb,'Roll the drum');
  assert.match(book.reveal.touch,/seed/);
  assert.deepEqual(act(s,'resume').story,book);
});

test('the first look at each of the 208 objects belongs to that particular job',()=>{
  const touches=new Set(),spoilers=/develop the picture|open the margin.*sketch/i;
  function look(setting){
    const {touch,verb,visible}=reveal(setting);
    assert.equal(!!visible,setting.story==='repair');
    assert.match(touch,/^[A-Z].+[.!?]$/);
    for(const text of [verb,touch]){
      assert.doesNotMatch(text,guide);
      assert.doesNotMatch(text,pg);
      assert.doesNotMatch(text,spoilers);
      assert.doesNotMatch(text,/[~%@|{}]|  /);
    }
    assert(!touches.has(touch));
    touches.add(touch);
  }
  for(const venue of venues){
    for(const [story,jobs] of [['repair',repairs],['witness',witnesses]]){
      look({venue,story,mission:jobs.get(venue.id)});
    }
  }
  for(const story of visiting.keys())look({story,venue:venues[0],mission:{action:'Open'}});
  assert.equal(touches.size,208);
  assert.equal(reveal({story:'loan'}),undefined);
});
