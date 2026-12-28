// Offline repeat-player cohort. Exercise the actual blank-seed picker and
// complete generated cases, including the last deduction and desk assignment.
// This reports variety, independently of the HTTP solving and replay audit.
import {strict as assert} from 'node:assert';
import {writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {nextRoll} from '../public/shuffle.js';
import {generate} from '../engine/generate.js';
import {venues} from '../engine/second/catalog.js';
import {KINDS} from '../engine/settings.js';
import {fingerprints,digest} from './fingerprint.js';

function profile(index,offset=0){
  const storage=new Map();
  storage.set('puzzle:variety',index.toString(36).toUpperCase()+'2Z4');
  // Fixed test bytes make the observation repeatable. Never generate access
  // tokens with this stub. The five-byte portion is unique across the cohort.
  let serial=1000*(index+1)+offset;
  return {
    localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
    crypto:{getRandomValues(bytes){
      bytes.fill(0);let n=++serial;
      for(let j=7;j>=3;j--){bytes[j]=n%256;n=Math.floor(n/256);}
      return bytes;
    }}
  };
}
const all=Object.keys(KINDS),worlds=new Set(),held=new Set(),played=new Set();
const mixes=[...all.map(k=>[k]),['keys','maps','order'],['objects','logic'],['paper','words','numbers'],all];
const rows=[];
for(const [j,kinds] of mixes.entries()){
  for(const [k,length] of ['short','regular','long'].entries()){
    const env=profile(3*j+k),layouts=new Set(),modes=new Set(),places=new Set(),objectives=new Set();
    const common={},openers=new Set(),packs=new Set();
    let puzzles=0,previous=[],sameFirst=0,identical=0,adjacent=0,redraws=0;
    for(let i=0;i<100;i++){
      const seed=nextRoll(false,env);
      assert(!worlds.has(seed));worlds.add(seed);
      const w=generate({v:'3',seed,kinds,level:'classic',length});
      const hand=w.puzzles.map(p=>p.board.mode);
      assert.equal(new Set(hand).size,hand.length);
      assert.deepEqual(new Set(w.puzzles.map(p=>p.board.kind)),new Set(kinds));
      puzzles+=hand.length;
      const signatures=w.puzzles.map(p=>digest(JSON.stringify([p.board.mode,p.board.options,p.local,
        w.items.filter(item=>p.need.includes(item.id)).map(item=>item.facts)])));
      for(const s of signatures){if(held.has(s))played.add(s);held.add(s);}
      if(i){
        const count=hand.filter(x=>previous.includes(x)).length;
        common[count]=1+(common[count]||0);
        sameFirst+=+(hand[0]===previous[0]);
        identical+=+hand.every(x=>previous.includes(x));
        adjacent++;
      }
      packs.add(hand.slice().sort().join('+'));
      openers.add(hand[0]);
      previous=hand;
      for(const mode of hand)modes.add(mode);
      redraws+=w.redraws;
      places.add(w.setting.venue.id);
      objectives.add(w.setting.intro);
      layouts.add(fingerprints(w).combined);
    }
    assert.equal(places.size,100);
    assert.equal(identical,0);
    assert.equal(sameFirst,0,kinds.join('+')+' '+length);
    assert.equal(adjacent,99);
    // A story-specific final deduction may replace a dealt rule. This
    // changes the set count. Keep it in the measurement and check the
    // complete physical graph separately from the unordered set.
    if(kinds.length===1&&!kinds.includes('logic'))assert.equal(packs.size,100);
    if(kinds.length===1)assert.equal(layouts.size,100);
    if(kinds.length===1)assert(modes.size>=13);
    rows.push({kinds,length,cases:100,puzzles,uniquePlaces:places.size,distinctOpenings:objectives.size,
      distinctHands:packs.size,combinedGraphs:layouts.size,ruleCount:modes.size,openingRules:openers.size,redraws,
      adjacentPairs:adjacent,sameFirst,sameHand:identical,overlap:common});
  }
}
// Changing only the venue is never counted as another puzzle structure.
const pinned={games:0,sites:0,uniqueIntroductions:{},adjacentSameIntro:0,sameHand:0};
for(const [index,venue] of venues.entries()){
  const env=profile(index%36,100000*(index+1));
  const intros=new Set();let previous='',lastRules='';
  for(let i=0;i<12;i++){
    const seed=nextRoll(true,env);
    assert(!worlds.has(seed));
    const w=generate({v:'3',seed,venue:venue.id,kinds:['keys','maps','order'],level:'classic',length:'regular'});
    assert.equal(w.setting.venue.id,venue.id);
    const rules=w.puzzles.map(p=>p.board.mode).sort().join('+');
    pinned.adjacentSameIntro+=+(previous===w.setting.intro);
    pinned.sameHand+=+(lastRules===rules);
    intros.add(w.setting.intro);previous=w.setting.intro;lastRules=rules;
    pinned.games++;
  }
  pinned.uniqueIntroductions[intros.size]=(pinned.uniqueIntroductions[intros.size]||0)+1;
  pinned.sites++;
}
assert.equal(pinned.sameHand,0);
assert.equal(pinned.adjacentSameIntro,0);
const report={edition:3,pinned,worlds:worlds.size,exhibits:rows.reduce((n,r)=>n+r.puzzles,0),uniqueExhibits:held.size,repeatedExhibits:played.size,rows};
console.log(JSON.stringify({...report,rows:rows.length}));
if(process.argv.includes('--save')){
  const out=process.env.REPORT_DIR||'reports';
  mkdirSync(out,{recursive:true});
  writeFileSync(join(out,'regulars-v3.json'),JSON.stringify(report,null,2)+'\n');
}
