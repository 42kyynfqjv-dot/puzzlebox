/*
 * Exercise the serving reducer with every reachable collection, placement
 * and solve set. Each accessible room is visited for each set. Express travel
 * between rooms is reversible, so the search queue keeps one representative
 * for this connected component. Inspections and samples are repeatable.
 *
 * Corrective actions, hints, revision counters and failed attempts don't
 * change the progress graph. Use the actual public objects to enumerate
 * candidate actions, and the independent reader on fully examined boards.
 * Compare to the generator's smaller DAG only after traversal.
 */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {begin,view,play} from '../engine/quiet.js';
import {copyProgress} from '../engine/checkpoints.js';
import {generate} from '../engine/generate.js';
import {solve} from '../engine/solve.js';

const ids=set=>[...set].sort().join('.');
const suffix=v=>v==='1'?'':'-v'+v;
function visit(config){
  const initial=begin(generate(config)),w=initial.world;
  const frontier=new Map(),bySolved=new Map(),papers=new Map(),choices=new Map();
  let calls=0,roomStates=0,edges=0,closed=0,wrong=0;
  const act=(s,cmd,values={})=>{
    calls++;
    return play(s,{cmd,revision:s.revision,...values});
  };
  function enter(s){
    const mask=ids(s.solved);
    const key=mask+'/'+ids(s.bag)+'/'+ids(s.laid);
    if(!frontier.has(key)){
      assert(frontier.size<60000,'Progress budget exceeded');
      if(!bySolved.has(mask))bySolved.set(mask,new Set());
      frontier.set(key,{mask,s,parents:[]});
    }
    return frontier.get(key);
  }
  enter(initial);
  const winners=new Set();
  for(const node of frontier.values()){
    const {mask,s}=node;
    const remember=(copy,action,data)=>{
      const {game,event}=act(copy,action,data);
      if(action==='take'){
        assert.equal(copy.bag.size,s.bag.size+1);
        if(!papers.has(data.id)){
          const paper=act(copy,'read',{id:data.id}).event.paper;
          papers.set(data.id,paper.cut?.edge.join('')||'pass');
        }
      }
      if(action==='place'){
        assert.equal(event.type,'fit');
        assert.equal(copy.laid.size,s.laid.size+1);
      }
      if(action==='try')assert.equal(event.type,'opened');
      assert.equal(copy.solved.size,s.solved.size+(action==='try'?1:0));
      assert(!game.ending,'Finished without recovery');
      const dest=enter(copy);
      dest.parents.push(node);
      edges++;
      if(mask!==dest.mask)bySolved.get(mask).add(dest.mask);
    };
    const g=view(s);
    assert.equal(act(s,'journal').event.leaves.length,s.solved.size);
    const available=new Set();
    for(const room of g.rooms){
      const moved=copyProgress(s);
      let inside;
      try{inside=act(moved,'go',{id:room.id}).game;}
      catch(e){assert.equal(e.message,'The door stays shut.');continue;}
      assert.equal(inside.location,room.id);
      available.add(room.id);roomStates++;
      for(const spot of inside.spots){
        const id=spot.id;
        const found=act(moved,'inspect',{id}).game.focus;
        assert.equal(found.id,id);
        for(const q of found.inside||[])remember(copyProgress(moved),'take',{id:q.id});
        if(found.cut){
          const edge=found.cut.edge.join('');
          for(const obj of inside.inventory){
            assert(papers.has(obj.id));
            if(papers.get(obj.id)===edge){
              remember(copyProgress(moved),'place',{id:obj.id});
            }else{
              assert.equal(act(moved,'place',{id:obj.id}).event.type,'apart');
              assert.equal(moved.laid.size,s.laid.size);wrong++;
            }
          }
        }
        if(found.board){
          const attempt=copyProgress(moved);
          let b=found.board;
          if(b.mode==='rake'){
            for(let side=0;side<4;side++)b=act(attempt,'sample',{id,index:-1,side}).game.focus.board;
          }else if(['dust','hollow','powder','lining'].includes(b.mode)){
            for(let index=0;index<b.options.length;index++)b=act(attempt,'sample',{id,index}).game.focus.board;
          }
          if(!choices.has(id)){
            const result=solve(b);
            assert.equal(result.length,1,'No unique answer in public evidence');
            choices.set(id,result[0]);
          }
          remember(attempt,'try',{id,choice:choices.get(id)});
        }
        if(found.sealed){
          assert.equal(s.solved.size,w.puzzles.length,'Recovery shortcut');
          assert.equal(s.laid.size,w.items.filter(q=>q.type!=='pass').length,'Skipped evidence');
          const done=copyProgress(moved);
          assert(act(done,'recover').game.ending);
          winners.add(node);closed++;
        }
      }
    }
    // Check the physical doors, independently of the express travel command.
    const open=new Set([0]);
    for(const i of open)for(const j of g.rooms[i].doors){
      assert(g.rooms[j].doors.includes(i));
      if(!w.rooms[j].gate||s.bag.has(w.rooms[j].gate))open.add(j);
    }
    assert.deepEqual(available,open,'Door reachability disagrees with express travel');
    assert(open.has(s.location));
    assert.equal(winners.has(node),s.solved.size===w.puzzles.length,'Recovery boundary');
    node.s=null;
  }
  for(const dest of winners)for(const parent of dest.parents)winners.add(parent);
  assert.equal(winners.size,frontier.size,'Reachable progress can get stranded');
  assert.equal(choices.size,w.puzzles.length);
  const memo=new Map();
  function count(mask){
    if(memo.has(mask))return memo.get(mask);
    const more=bySolved.get(mask);
    let sum=more.size?0:1;
    for(const next of more)sum+=count(next);
    memo.set(mask,sum);return sum;
  }
  return {states:frontier.size,roomStates,edges,calls,wrong,closed,subsets:bySolved.size,orders:count('')};
}

const quick=process.argv.includes('--quick');
const limit=Number(process.env.LIMIT)||0;
const dir=process.env.REPORT_DIR||'reports';
for(const v of (process.env.EDITION?[process.env.EDITION]:['1','2','3'])){
  assert(['1','2','3'].includes(v));
  const files=v==='1'?['']:Array.from({length:6},(_,i)=>'-'+String(i+1).padStart(2,'0'));
  const lines=files.flatMap(n=>readFileSync(dir+'/fingerprints'+suffix(v)+n+'.csv','utf8').trim().split('\n').slice(1));
  const summary={edition:v,games:0,maxStates:0};
  for(const [i,line] of lines.entries()){
    if(quick&&i%47)continue;
    const [seed,,level,length,kinds,states,,orders,,,,,,venue]=line.split(',');
    try{
      const result=visit({v,seed,level,length,kinds:kinds.split('+'),...(venue?{venue}:{})});
      assert.equal(result.subsets,Number(states),'Reachable solve sets disagree');
      assert.equal(result.orders,Number(orders),'Solve order counts disagree');
      summary.games++;
      summary.maxStates=Math.max(summary.maxStates,result.states);
      for(const [k,val] of Object.entries(result))summary[k]=(summary[k]||0)+val;
    }catch(e){console.error('Navigation failed at',v,seed);throw e;}
    if(summary.games%500===0)console.log('Navigation',v,summary.games,'games',summary.calls,'actions');
    if(limit&&summary.games>=limit)break;
  }
  const json=JSON.stringify(summary,null,2);
  console.log(json);
  if(!quick&&!limit&&process.argv.includes('--save'))writeFileSync(dir+'/navigation'+suffix(v)+'.json',json+'\n');
}
