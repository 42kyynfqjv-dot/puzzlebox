import test from 'node:test';
import assert from 'node:assert/strict';
import {generate} from '../engine/generate.js';
import {begin,view,play} from '../engine/quiet.js';
import {illustrate} from '../engine/fiction/story.js';
import {validate} from '../engine/validate.js';
import {desks} from '../engine/second/handling.js';
import {countersByName} from '../engine/third/service.js';
import {attachment} from '../engine/programme/returns.js';
import {examine} from '../public/desk.js';
import {parcelArt} from '../public/parcel.js';
import {replay} from './explorer.js';

const radio={v:'3',seed:'F9AED2095C7-26JL',venue:'radio',level:'classic',length:'regular',
  kinds:['keys','maps','order']};
const parcel=(seed,level='classic',length='regular',kinds=['paper','maps'])=>({v:'3',seed,kinds,level,length});
const hand=parcel('A0000004006-E60T','gentle','short');
const store=parcel('A0000004002-E60P','expert','regular',['keys','objects','maps']);

test('the parcel, signature and the personal thread meet only after the last fitting opens',()=>{
  for(const [settings,kind] of [[radio,'claim ticket'],[store,'release order'],[hand,'delivery receipt']]){
    const s=begin(generate(settings)),start=illustrate(s,{game:view(s)});
    const observed=[],quotes=[];
    assert(!JSON.stringify(start).includes('collection'));
    const end=replay(start.game,move=>illustrate(s,play(s,move)),(move,response)=>{
      if(response.error)return;
      const {game:g,event:x,story}=response,f=g.focus;
      if(!f?.sealed){
        assert(!f?.collection);
        assert(!JSON.stringify(response).includes('other half of the stamp'));
      }
      if(x.type!=='opened')return;
      if(!f.sealed){
        assert.match(f.detail,/a return slip|a pair of receipts|a sheaf of receipts/);
        return;
      }
      const a=f.collection;
      assert.equal(a.kind,kind);
      assert.deepEqual(Object.keys(a).sort(),['at','by','ink','kind','record']);
      const picture=examine({...g,story});
      assert.match(picture,/matched-goods/);
      assert.equal(picture.split('<clipPath').length,3);
      for(const word of [a.by,a.at,a.record,a.kind,a.ink,f.parcel,f.wrap])assert(picture.includes(word),word);
      assert(f.detail.includes(a.kind)&&f.detail.includes(f.parcel+' with '+f.wrap));
      assert(!story.coda&&!story.action&&!g.ending);
      observed.push(a);
      // Read a separate journal on a copy. The player can go straight to
      // unwrapping without opening that book.
      quotes.push(play(structuredClone(s),{cmd:'journal',revision:g.revision}).event.leaves.at(-1));
    });
    assert.equal(observed.length,1);
    const [a]=observed,[r]=quotes,e=end.game.ending.archive.timeline.at(-1);
    assert.deepEqual([a.by,a.at,a.ink,a.record],[e.who,e.time,e.ink,e.document]);
    assert.deepEqual([a.by,a.at,a.ink,a.record],[r.author,r.time,r.ink,r.paper]);
    assert(r.quote.includes(a.kind));
    if(settings===radio){
      const story=illustrate(s,{game:view(s)}).story;
      assert.match(story.arrival,/Your father/);
      assert(story.pages.some(page=>page.prose?.includes('your father')));
      assert.match(story.coda,/your father.*twice as long/);
    }
  }
});

test('a clerk working two counters recognises the returning parcel',()=>{
  const w=generate(hand),list=w.history.events,final=list.at(-1);
  assert.equal(list[0].actor,final.actor);
  assert.match(final.work.entry,/brought the canvas pouch back to me.*signed the delivery receipt/);
  const other=generate(parcel('A000000400D-E610','classic','long'));
  const same=other.history.events[4];
  assert.match(same.summary.quote,/recognised my own mark/);
  assert(!same.summary.quote.includes(same.actor+'’s'));
});

test('a copy kept for the file fits the very same strips the player reads',()=>{
  const opts=parcel('A000000400E-E611','expert','long'),w=generate(opts),e=w.history.events[7];
  assert.equal(e.work.mode,'carbon');
  assert.match(e.summary.quote,/I signed a copy for/);
  assert.equal(e.work.entry,e.summary.quote);
  assert.equal(w.redraws,0);
  const s=begin(w),first=illustrate(s,{game:view(s)});
  let inspected=false;
  replay(first.game,a=>illustrate(s,play(s,a)),(move,r)=>{
    const board=r.game?.focus?.board;
    if(board?.mode!=='carbon')return;
    const pieces=board.facts.flatMap(q=>q.slips);
    assert(pieces.some(x=>x.text.includes('signed')));
    assert(!pieces.some(x=>x.text.includes('attached')));
    inspected=true;
  });
  assert(inspected);
  validate(w);
});

test('all working counters have distinct physical attachments appropriate for a family game',()=>{
  const prints=new Set();
  for(const mode of [...desks.keys(),...countersByName.keys()]){
    if(['credit','circuit','chain','relief'].includes(mode))continue;
    for(const slip of ['a return slip','a pair of receipts','a sheaf of receipts','the release order']){
      const line=attachment(mode,'Mae',slip);
      assert.equal(line.split(slip).length,2);
      assert.doesNotMatch(line,/[#<>@~%]|\b(?:undefined|null|NaN|blood\w*|gore|kill\w*|weapon\w*|naked|sex\w*|violent|horror)\b|look around|go to the|next room|the the|  /i);
      assert(line.endsWith('.'));
      prints.add(line);
    }
  }
  assert.equal(prints.size,4*104);
  assert.throws(()=>attachment('unknown','Mae','a return slip'),/No attachment/);
  const fake={by:'"><script>',ink:'"><path id="fake"',at:'<img>',kind:'<button>',record:'<iframe>'};
  assert.doesNotMatch(parcelArt('parcel','<img>',fake,'radio'),/<script|<img|<iframe|<button|id="fake"/i);
});

test('a forged signature, issue, colour, time, attachment or place of deposit fails the independent reader',()=>{
  const actual=generate(radio);
  for(const poison of [
    (j)=>j.collection.by='Nobody',
    (j)=>j.collection.ink='violet',
    (j)=>j.collection.at='00:00',
    (j)=>j.collection.kind='release order',
    (j)=>j.collection.record='paper tally',
    (j)=>delete j.collection,
    (j)=>j.opened=j.opened.replace('On the shelf,','Behind the papers,'),
    (j)=>j.opened=j.opened.replace('other half of the stamp','name of the postman'),
    (j,list)=>list[0].work.collection=j.collection,
    (j,list)=>list[0].work.opened='Something drops out.'
  ]){
    const w=structuredClone(actual),events=w.history.events;
    poison(events.at(-1).work,events);
    assert.throws(()=>validate(w),/Inconsistent dispatch|Invalid transfer|programme/);
  }
});
