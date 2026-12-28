import test from 'node:test';
import assert from 'node:assert/strict';
import {example} from './craft.js';
import {maps} from '../engine/third/maps.js';
import {words} from '../engine/third/words.js';
import {readField} from '../engine/third/read.js';
import {choose,fresh,puzzle} from '../public/props.js';

function alternatives(b){
  const start=b.facts.find(f=>f.panel===0).entrance,end=b.facts.find(f=>f.panel===1).exit;
  const points=new Map(b.options.map(({cell},i)=>[cell,i]));
  const routes=[];
  function walk(path){
    const a=path.at(-1);
    if(a===end){routes.push(path.map(n=>points.get(n)));return;}
    for(const n of [a-b.w,a+b.w,a-1,a+1]){
      if(points.has(n)&&!path.includes(n)&&Math.abs(a%b.w-n%b.w)<2)walk([...path,n]);
    }
  }
  walk([start]);
  return routes.sort((x,y)=>x.length-y.length);
}
test('a complete longer route is possible but never ties the best one',()=>{
  for(const d of [1,2])for(let i=0;i<160;i++){
    const {full:b}=example('maps','alley',maps.alley,readField,d,i);
    const routes=alternatives(b);
    assert(routes.length>d&&routes[0].length<routes[1].length);
    const {title,prompt,kind,...visible}=b;visible.count=null;
    assert.deepEqual(readField(visible),routes.slice(0,1));
    if(i>8)continue;
    for(const path of routes.slice(0,3)){
      const state=fresh(visible);
      for(const j of path)choose(visible,state,j);
      assert.deepEqual(state.choice,path);
      const html=puzzle({},{name:'Paving',board:visible},state);
      assert(!/data-do="submit"[^>]*disabled|\bnull\b|\bundefined\b/.test(html));
      choose(visible,state,path[1]);
      assert.deepEqual(state.choice,path.slice(0,1));
    }
  }
});
test('two equally short routes do not pass the evidence reader',()=>{
  const board={mode:'alley',w:3,options:[0,1,3,4].map(cell=>({cell})),
    facts:[{t:'field',art:'alley',panel:0,entrance:0},{t:'field',art:'alley',panel:1,exit:4}]};
  assert.equal(readField(board).length,2);
});
test('a first or last letter by itself does not settle a harder word',()=>{
  for(const [mode,make] of Object.entries(words))if(mode!=='compounds'){
    for(let i=0;i<40;i++)for(const d of [1,2]){
      const {full:b,expected}=example('words',mode,make,readField,d,i);
      const name=b.options[expected[0]].label;
      for(const j of [0,-1])assert(b.options.filter(x=>x.label.at(j)===name.at(j)).length>1);
    }
  }
});
