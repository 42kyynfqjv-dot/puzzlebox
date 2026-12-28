import assert from 'node:assert/strict';
import {test} from 'node:test';
import {bookmarks} from '../public/bookmarks.js';
const a='a'.repeat(32),b='b'.repeat(32),c='c'.repeat(32),d='d'.repeat(32);
function storage(){
  const store=new Map();
  return {
    getItem:key=>store.get(key)||null,
    setItem:(k,v)=>store.set(k,v),
    removeItem:k=>store.delete(k),
    keys:()=>[...store.keys()]
  };
}
const browser=(localStorage=storage())=>({sessionStorage:storage(),localStorage});
const saved=(v='3',remember=true)=>({config:{v},remember});
test('a fresh tab sees only remembered cases, keeping the earlier edition separate',()=>{
  const env=browser(),b1=bookmarks(env);
  assert.deepEqual(b1.list(),[]);
  b1.save(saved('2'),a,true);
  assert.equal(env.localStorage.getItem('puzzle:bookmark'),a);
  b1.save(saved(),b,true);
  b1.save(saved('3',false),c,true);
  assert.equal(env.localStorage.getItem('puzzle:bookmark'),a);
  assert.deepEqual(b1.list().map(x=>x.id),[c,b,a]);
  assert.deepEqual(bookmarks(env).list().map(x=>x.id),[c,b,a]);
  const b2=bookmarks(browser(env.localStorage));
  assert.deepEqual(b2.list().map(x=>x.id),[b,a]);
  b2.discard(b);
  assert.deepEqual(b1.list().map(x=>x.id),[c,a]);
  assert.equal(env.localStorage.getItem('puzzle:bookmark:3'),null);
  b1.discard(c);
  assert.deepEqual(env.sessionStorage.keys(),[]);
  b2.discard(a);
  assert.deepEqual(env.localStorage.keys(),[]);
});
test('resuming or retiring an old tab cannot overwrite a newer bookmark',()=>{
  const env=browser(),other=browser(env.localStorage);
  const first=bookmarks(env),second=bookmarks(other);
  first.save(saved(),a,true);
  second.save(saved(),d,true);
  first.save(saved(),a,false);
  first.discard(a);
  assert.equal(env.localStorage.getItem('puzzle:bookmark:3'),d);
  assert.deepEqual(first.list().map(x=>x.id),[d]);
  assert.deepEqual(second.list().map(x=>x.id),[d]);
});
test('denied browser storage never stops play and bad bookmarks are ignored',()=>{
  const denied=()=>{throw Error('unavailable');};
  const locked=bookmarks({get sessionStorage(){return denied();},get localStorage(){return denied();}});
  assert.equal(locked.available,false);
  assert(locked.save(saved('3',false),a,true));
  assert(!locked.save(saved(),b,true));
  assert.deepEqual(locked.list().map(x=>x.id),[b]);
  locked.discard(b);
  const env=browser();
  env.localStorage.setItem('puzzle:bookmark:3','short');
  env.sessionStorage.setItem('puzzle:tab','bad session');
  assert.deepEqual(bookmarks(env).list(),[]);
});
