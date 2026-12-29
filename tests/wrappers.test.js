import test from 'node:test';
import assert from 'node:assert/strict';
import {begin,play,view} from '../engine/quiet.js';
import {generate} from '../engine/generate.js';
import {legend} from '../public/legends.js';
import {surfaceArt} from '../public/objects.js';
import {machinery} from '../public/bench.js';

test('the ordinary containers and three mounting surfaces have distinct pictures without solution data',()=>{
  const names=['Small tin','Packing tin','Paper sleeve','Slim wallet','Folded sheet','Waxed packet',
    'Inlaid lid','Place settings','Wide frame','Place cards','Photograph scrap','Print fragments','Survey book','Hat stand','Coat pegs'];
  const pictures=new Set();
  for(const name of names){
    const art=surfaceArt({name});
    assert(art.length>200);
    assert.doesNotMatch(art,/undefined|NaN|href=|<text/);
    assert.equal(surfaceArt({name:name+' on the left'}),art);
    assert.equal(surfaceArt({name,inside:[{}],skin:'paper'}),art);
    pictures.add(art);
  }
  assert.equal(pictures.size,names.length);
});

test('the loom keeps the combs at a fixed height as threads cross',()=>{
  for(const n of [4,5,6]){
    const threads=['Moon','Rose','Leaf','Shell','Pear','Bee'].slice(0,n);
    const b={mode:'braid',selection:'series',facts:[{t:'warp',threads}],
      options:threads.slice(1).map((peg,slot)=>({peg,slot,label:'Comb '+slot}))};
    const choice=[],sizes=new Set(),diagrams=new Set();
    for(let i=0;i<n;i++){
      const html=machinery(b,{choice});
      const svg=html.match(/<svg aria-hidden="true" viewBox="([^"]+)"[^>]*>(.*?)<\/svg>/s);
      assert(svg);
      sizes.add(svg[1]);
      diagrams.add(svg[2]);
      const bottom=Number(svg[1].split(' ')[3])-4;
      const paths=[...svg[2].matchAll(/ (\d+)v(\d+)"/g)];
      assert.equal(paths.length,n*2);
      for(const [,y,dy] of paths)assert.equal(Number(y)+Number(dy),bottom);
      choice.push(i);
    }
    assert.equal(sizes.size,1);
    assert.equal(diagrams.size,n);
  }
});

test('the paper in a loose parcel does not change the feel of the wrapper',()=>{
  const words={
    'Folded sheet':/paper|corner|creases/i,
    'Paper sleeve':/thumb|seam|gum|notch/i,
    'Slim wallet':/leather|stud|stitching/i,
    'Small tin':/lid|peppermint|metal/i,
    'Waxed packet':/flap|wax/i
  };
  const seen=new Map(Object.keys(words).map(key=>[key,new Set()]));
  const starter={kinds:['objects','paper','logic'],level:'gentle',length:'short'};
  for(let i=0;i<132;i++){
    const s=begin(generate({...starter,v:String(1+i%3),seed:'WRAPS-'+i}));
    for(const x of s.world.items.filter(a=>a.from===null)){
      s.location=x.room;
      const id=s.display.listing.get(x.id).id;
      const exterior=view(s).spots.find(a=>a.id===id);
      assert.deepEqual(Object.keys(exterior).sort(),['id','name','skin','slot']);
      const look=()=>play(s,{cmd:'inspect',id,revision:s.revision}).game.focus;
      const a=look(),name=exterior.name.replace(/ on the (left|right)$/,'');
      assert.equal(a.name,exterior.name);
      assert.match(a.detail,words[name]);
      assert.doesNotMatch(a.detail,/crank pin|go to|look around|you need|try here|next room|fits the/i);
      assert.equal(a.inside.length,1);
      assert.deepEqual(look(),a);
      x.facts=[{t:'claim'}];
      assert.equal(look().detail,a.detail);
      seen.get(name).add(a.detail);
    }
  }
  for(const [k,v] of seen)assert.equal(v.size,4,k);
});

test('a place card gives the reference seat and the direction without naming the guest to find',()=>{
  for(const [offset,expected] of [[1,'1 seat clockwise from Ada'],[-2,'2 seats anticlockwise from Ada']]){
    const tag=legend({mode:'table',stamp:'09:35',offset,from:'Ada'});
    assert(tag.includes(expected));
    assert.doesNotMatch(tag,/sign|Cora|Bess|Leo/i);
  }
});
