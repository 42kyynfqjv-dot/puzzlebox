import test from 'node:test';
import assert from 'node:assert/strict';
import {generate} from '../engine/generate.js';
import {validate} from '../engine/validate.js';
import {inspectDispatch} from '../engine/third/inspect-dispatch.js';
import {desks} from '../engine/second/handling.js';
import {counter,countersByName} from '../engine/third/service.js';
import {countersign,collect} from '../engine/programme/office.js';
import {begin,play,view} from '../engine/quiet.js';
import {illustrate} from '../engine/fiction/story.js';
import {examine} from '../public/desk.js';
import {counterfoil} from '../public/counterfoil.js';
import {replay} from './explorer.js';

const broadcast={v:'3',seed:'F273769E077-97FT',level:'classic',length:'regular',venue:'radio',
  kinds:['keys','maps','order']};
const plant={...broadcast,length:'short',venue:'mill',kinds:['maps','order']};

test('the radio team checked the reserved seats, never filed the guests under building maintenance',()=>{
  const w=generate(broadcast);
  assert.equal(w.setting.story,'invitation');
  const events=w.history.events;
  assert.equal(events.at(-1).work.mode,'drains');
  const early=[],signed=[],s=begin(w),first=illustrate(s,{game:view(s)});
  let observation;
  const finish=replay(first.game,a=>illustrate(s,play(s,a)),(cmd,response)=>{
    if(response.error)return;
    const {game:g,event:x,story:t}=response,f=g.focus;
    if(!g.ending&&!f?.sealed){
      early.push(response);
      assert(!f?.ticket);
    }
    if(x.type!=='opened')return;
    const entry=t.pages.find(p=>p.id===f.id);
    if(entry?.note)signed.push(entry.note.words);
    if(f.sealed){
      assert.equal(f.name,'Rainwater model');
      assert.equal(f.ticket.mark,'seal');
      assert.equal(f.ticket.record,'water test');
      assert.equal(f.ticket.by,events.at(-1).actor);
      observation=examine({...g,story:t});
    }
  });
  assert.match(signed.join(' '),/guest list.*reserved chairs.*aisle/);
  assert(!JSON.stringify(early).includes('cloth portfolio'));
  assert.match(observation,/claim-stubs/);
  assert.match(observation,/ticket stub.+cloth portfolio.+guest list/);
  const {archive}=finish.game.ending;
  const end=archive.timeline.at(-1);
  assert.equal(end.who,events.at(-1).actor);
  assert.match(end.quote,/guest list.+cloth portfolio.+drain register.+water test/);
  assert.doesNotMatch(JSON.stringify(archive),/filed the guest list under|kept the guest list in the file for|matching file holds/i);
});

test('five ticket marks identify the carrier, the working copy and a real separate wallet',()=>{
  const seen=new Set();
  for(const suffix of ['60O','60U','610','61I','61O']){
    const w=generate({...plant,seed:'F39CAB20400-8'+suffix});
    const event=w.history.events.at(-1),job=event.work,t=job.stub;
    assert(t&&!job.vault);
    assert.equal(t.by,event.actor);
    assert.equal(t.record,event.record);
    assert(job.entry.includes(t.bag)&&job.opened.includes(t.bag));
    assert.equal(w.redraws,0);
    seen.add(t.mark);
    const picture=counterfoil(t,w.setting.date);
    for(const word of [t.by,t.record,t.bag])assert(picture.includes(word));
    assert.equal(picture.split('<clipPath').length-1,2);
  }
  assert.equal(seen.size,5);
  const sample=counterfoil({by:'"><script>',mark:'date',record:'<button>',bag:'<iframe>'},'<img>');
  assert.doesNotMatch(sample,/<script|<button|<iframe|<img/);
});

test('every fitting used for a collection can keep its assigned paperwork',()=>{
  const s={story:'invitation',incident:{end:'The ink has dried.',wrap:'a paper band'}};
  const e={minute:600,actor:'Ann',i:4,master:true};
  const marks=new Set(),places=[];
  for(const mode of [...desks.keys(),...countersByName.keys()]){
    if(['tear','carbon'].includes(mode))continue;
    const d=counter(mode,desks),job={mode,final:true,fixture:d.fixture,inbox:[1],document:'guest list'};
    countersign(s,{}, {...e,record:d.record},job);
    const result=collect(job,s);
    assert(result.includes('guest list'));
    assert(job.entry.includes(d.fixture)&&job.entry.includes('guest list'),job.entry);
    assert.doesNotMatch(job.entry+' '+result,/undefined|NaN|[@~%<>]|the the |in the round lock|in the sliding cover|inside the drain/i);
    if(job.vault){
      assert(!job.stub);
      assert(job.entry.includes(job.keeping));
      places.push(mode);
    }else{
      assert.equal(job.stub.record,d.record);
      assert(job.entry.includes(d.record)&&job.entry.includes(job.stub.bag));
      assert(result.includes(job.stub.bag));
      marks.add(job.entry);
    }
  }
  assert.deepEqual([places.length,marks.size],[34,72]);
});

test('a valid puzzle cannot disguise a swapped signer, department, ticket, record or storage claim',()=>{
  const source=generate(broadcast);
  for(const wrong of [
    (j)=>j.stub.by='Elsewhere',
    (j)=>j.stub.record='lift tally',
    (j)=>j.stub.bag='buff folder',
    (j)=>j.stub.mark='ink',
    (j)=>j.keeping='in a register',
    (j)=>j.vault=true,
    (j)=>delete j.stub,
    (j)=>j.opened='Inside a drain is the guest list.',
    (j,events)=>events[1].work.stub=j.stub,
    (j,events)=>events[1].work.caption='Proof check',
    (j,events)=>events[1].work.endorsement='The printer was waiting.'
  ]){
    const w=structuredClone(source),events=w.history.events;
    wrong(events.at(-1).work,events);
    assert.throws(()=>validate(w),/Inconsistent dispatch|Invalid transfer|programme/);
  }
});

test('the cycle club ledger is as large as a book even when a smaller card carries the dedication',()=>{
  const w=generate({v:'3',seed:'A2AD1970113-R7FZ',kinds:['logic','words','numbers'],level:'expert',length:'regular'});
  const s=begin(w),first=illustrate(s,{game:view(s)});
  assert.equal(w.setting.story,'credit');
  assert.match(first.story.arrival,/box for the donations/);
  assert(!JSON.stringify(first).includes('under the guest book'));
  assert.equal(w.redraws,0);
  const found=[];
  const finish=replay(first.game,a=>illustrate(s,play(s,a)),(cmd,r)=>{
    if(r.error||r.event.type!=='opened')return;
    const f=r.game.focus;
    if(!f.sealed){
      assert.match(f.detail,/return slip|receipts/);
      assert.doesNotMatch(f.detail,/under the guest book|folded receipt is attached to/);
    }else{
      assert.match(f.detail,/ledger lies under the guest book.+blotting paper/);
      assert(!f.ticket&&!f.collection);
    }
    found.push(f.detail);
  });
  assert.equal(found.length,6);
  const end=finish.game.ending;
  assert.match(end.archive.timeline.at(-1).quote,/ledger under the guest book/);
  assert.doesNotMatch(JSON.stringify(end),/inside the card/);
  assert.match(illustrate(s,{game:view(s)}).story.coda,/next donation box/);
  assert.equal(end.archive.paper.people.length,2);
  const j=w.history.events.at(-1).work,old=j.keeping;
  j.keeping='inside the card with the dedication';
  j.entry=j.entry.replace(old,j.keeping);
  w.history.events.at(-1).summary.quote=j.entry;
  assert.throws(()=>validate(w),/bound ledger cannot fit in a card/);
});

test('the four staff decisions keep the original as well as its wrappers in the right place',()=>{
  for(const [suffix,story,where] of [
    ['617','credit','under the guest book'],
    ['62A','circuit','first page'],
    ['64G','relief','back cover'],
    ['67P','chain','Beneath it']
  ]){
    const w=generate({v:'3',seed:'A00887463B2-9'+suffix,kinds:['logic','paper','numbers'],level:'expert',length:'short'});
    const last=w.history.events.at(-1),j=last.work;
    assert.equal(w.setting.story,story);
    assert.equal(j.mode,story);
    assert.equal(w.redraws,0);
    assert(j.opened.includes(where)&&j.opened.includes(w.setting.incident.wrap));
    assert(j.entry.includes(j.keeping));
    j.opened=j.opened.replace(where,'on the coat rack');
    assert.throws(()=>inspectDispatch(w),/Inconsistent dispatch/);
    assert.throws(()=>validate(w),/Inconsistent dispatch/);
  }
});
