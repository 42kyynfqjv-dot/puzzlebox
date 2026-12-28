import {test} from 'node:test';
import assert from 'node:assert/strict';
import {generate} from '../engine/generate.js';
import {validate} from '../engine/validate.js';
import {begin,play,view} from '../engine/quiet.js';
import {replay} from './explorer.js';
import {KINDS} from '../engine/settings.js';
import {venues} from '../engine/second/catalog.js';

const cfg=(seed,venue)=>({v:'3',seed,venue,kinds:Object.keys(KINDS),level:'expert',length:'long'});
test('real sealing records: the case stays in store when an order travels',()=>{
  const kinds=new Set(),labels=new Set();
  for(const [i,v] of venues.entries()){
    const w=generate(cfg('STORAGE-'+i,v.id)),s=begin(w),c=w.history.cargo;
    const opening=view(s);
    assert.equal(w.redraws,0);
    assert(!opening.focus&&!opening.ending&&!opening.inventory.length);
    const markings=new Set(),transactions=new Set(),last=w.history.events.at(-1).work;
    const {game}=replay(opening,a=>play(s,a),(action,r)=>{
      const sheet=r.event?.paper;
      if(sheet?.returnNote){
        const {mark,observation,returned}=sheet.returnNote;
        assert(mark&&observation);
        if(sheet.office){
          assert(returned>sheet.office.at);
          if(c)assert(mark.endsWith(' · '+c.label));
          markings.add(sheet.id);
        }
        assert.doesNotMatch(JSON.stringify(sheet.returnNote),/you need|look around|go to the|next room|use the|correct answer/i);
      }
      if(r.game?.focus?.board){
        const b=r.game.focus.board;
        assert(b.inscription&&!b.prompt&&!b.title);
        transactions.add(b.mode);
      }
    });
    assert.equal(markings.size,w.history.trips.length);
    assert.equal(transactions.size,w.puzzles.length);
    if(!c)continue;
    assert(!JSON.stringify(opening).includes(c.object));
    assert(!w.history.events.some(e=>e.summary.quote.includes(c.object)));
    kinds.add(c.method);labels.add(c.store);
    const archive=game.ending.archive;
    assert.equal(archive.object,c.object);assert.equal(archive.label,c.label);
    assert.equal(archive.wrap,c.tag);
    assert(last.opened.includes(c.outer)&&last.opened.includes(c.tag));
    if(c.method==='deposit'){
      assert(archive.delivery);
      assert.equal(archive.delivery.route.at(-1),w.rooms[c.at].name);
      assert(archive.delivery.at<archive.timeline[0].time);
    }else assert(!archive.delivery);
  }
  assert.equal(kinds.size,3);assert.equal(labels.size,2);
});

test('independent dispatch audit refuses physical contradictions',()=>{
  const examples=new Map();
  for(let i=0;i<120&&examples.size<3;i++){
    const w=generate({...cfg('STAGING-'+i,'mill'),kinds:['keys','maps','order'],length:'short',level:'classic'});
    if(w.history.cargo)examples.set(w.history.cargo.method,w);
  }
  assert.equal(examples.size,3);
  const alter=(method,mutate)=>{
    const w=structuredClone(examples.get(method));mutate(w.history.cargo,w);
    assert.throws(()=>validate(w),/Inconsistent dispatch|Invalid transfer/);
  };
  alter('reserve',c=>c.since='tomorrow');
  alter('reserve',c=>c.store='filing tray');
  alter('carry',c=>c.legs=[]);
  alter('carry',c=>c.object='a second original');
  alter('deposit',c=>c.delivery.path.reverse());
  alter('deposit',(c,w)=>c.delivery.arrival=w.history.events[1].minute);
  alter('deposit',c=>c.tag='pink string');
  alter('deposit',c=>c.delivery.by='unknown');
  alter('deposit',(c,w)=>w.history.events[0].work.appearance=c.object);
  alter('reserve',(c,w)=>w.history.events[1].work.transaction=w.history.events[0].work.transaction);
});

test('every venue has two independent observations kept off the opening screen',()=>{
  const notes=new Set(),stories=new Set();
  for(const venue of venues)for(const seed of ['A0000000000-0001','A0000000000-0002']){
    const w=generate(cfg(seed,venue.id)),{mission,story}=w.setting;
    stories.add(story);
    const {observation}=mission;
    assert(observation&&!notes.has(observation));notes.add(observation);
    const opening=view(begin(w));
    assert(!JSON.stringify(opening).includes(observation));
    const rows=w.history.events.filter(e=>e.summary.quote.includes(observation));
    assert.equal(rows.length,1);
    assert.equal(rows[0].i,1);
    assert.equal(w.redraws,0);
  }
  assert.deepEqual([...stories].sort(),['repair','witness']);
  assert.equal(notes.size,200);
});
test('a boilerplate confirmation cannot replace the local evidence',()=>{
  const w=generate({v:'3',seed:'DEW-SALT',kinds:['keys','maps','order'],level:'classic',length:'short'});
  const e=w.history.events[1],j=e.work;
  assert.match(j.seen,/pencil dot/);
  const old=j.seen;
  j.seen='I remember the same detail.';
  e.summary.quote=j.entry=j.entry.replace(old,j.seen);
  assert.throws(()=>validate(w),/observation/);
});

import {parcelArt} from '../public/parcel.js';
test('a durable container travels with a matching illustration and unobtrusive fittings',()=>{
  const examples=new Map(),images=new Set(),shelves=new Set(),objects=new Set();
  let incidental=0;
  for(let i=0;i<220;i++){
    const seed='A1234567890-0'+i.toString(36).toUpperCase().padStart(3,'0');
    const w=generate({v:'3',seed,kinds:['objects','keys','paper'],level:'classic',length:'short'});
    const h=w.history,c=h.cargo;
    if(!c)continue;
    const x=parcelArt(c.outer,c.tag);
    assert(x.includes(c.outer+' with '+c.tag));
    assert(!x.includes(c.object));
    const shape=x.slice(x.indexOf('<ellipse'));
    assert(!shape.includes('undefined')&&!shape.includes('NaN'));
    if(examples.has(c.outer))assert.equal(examples.get(c.outer),shape);
    examples.set(c.outer,shape);images.add(shape);
    if(c.store==='shelf')shelves.add(h.events.at(-1).work.appearance.split('. ').at(-1));
    if(h.events.slice(0,-1).some(e=>e.work.appearance.includes('shelf')))incidental++;
    objects.add(c.tag);
  }
  assert.equal(examples.size,11);assert.equal(images.size,11);assert.equal(objects.size,11);
  assert(shelves.size>=8&&incidental>20);
});
