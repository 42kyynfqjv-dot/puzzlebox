// Independent reader. Nothing from generation, hidden history, item names,
// hints or expected answers is available here. Two witnesses prove ambiguity.
const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const indexes=a=>Array.from(a.keys());
function requireThat(ok){if(!ok) throw new Error('Malformed evidence');}
function single(f,t){
  const rows=f.filter(x=>x.t===t);requireThat(rows.length===1);return rows[0];
}
function subsets(n){
  requireThat(n>=2&&n<=9);
  return Array.from({length:(1<<n)-1},(_,i)=>Array.from({length:n},(_,j)=>j).filter(j=>(i+1)>>j&1));
}
function sequences(n,length,test,accept=()=>true){
  requireThat(n<=16&&length<=n);
  const out=[],a=[];
  let visited=0;
  function visit(){
    requireThat(++visited<60000);
    if(a.length===length){if(accept(a))out.push(a.slice());return;}
    for(let i=0;i<n&&out.length<2;i++)if(!a.includes(i)&&test(i,a)){
      a.push(i);visit();a.pop();
    }
  }
  visit();return out;
}
function photograph(f){
  const shots=f.filter(x=>x.t==='slidePhoto');
  requireThat(shots.length===2&&shots[0].cells.length===shots[1].cells.length);
  return shots[0].cells.map((x,i)=>{
    const y=shots[1].cells[i];
    requireThat((x==='?')!==(y==='?'));
    return x==='?'?y:x;
  });
}
function slide(row,w,tile){
  const a=row.indexOf(null),b=row.indexOf(tile);
  if(a<0||b<0||tile===null||tile===undefined)return null;
  if((Math.abs(a-b)===1&&Math.floor(a/w)===Math.floor(b/w))||Math.abs(a-b)===w){
    const next=row.slice();next[b]=null;next[a]=tile;
    return next;
  }
  return null;
}
function shortest(b){
  const {start,width,options}=b,goal=photograph(b.facts);
  requireThat(start.length<=9&&start.length===options.length+1&&width===3);
  if(same(start,goal))return [];
  const queue=[{state:start,path:[]}],found=[],visited=new Map([[start.join('/'),0]]);
  // Keep a second path into a cell at the same depth. Otherwise a shortest
  // solution that rejoins an earlier one would incorrectly look unique.
  const copies=new Set();
  for(const {state,path} of queue){
    if(path.length>=9||path.length>=found[0]?.length||found.length>=2)break;
    for(const [index,opt] of options.entries()){
      const next=slide(state,width,opt.label);if(!next)continue;
      const key=next.join('/'),steps=[...path,index];
      if(visited.has(key)){
        if(visited.get(key)<steps.length||copies.has(key))continue;
        copies.add(key);
      }
      visited.set(key,steps.length);
      if(same(next,goal))found.push(steps);else queue.push({state:next,path:steps});
      requireThat(queue.length<=4000);
    }
  }
  return found.slice(0,2);
}
// Accept all legal ways to reach the target. The proof above only requires
// uniqueness of the shortest route, not a memorised sequence from generation.
export function isTrail(b,answer){
  if(!Array.isArray(answer)||!answer.length||answer.length>48||
      !answer.every(i=>Number.isInteger(i)&&i>=0&&i<b.options.length))return false;
  if(b.mode==='slider'){
    let row=b.start;
    for(const i of answer){
      row=slide(row,b.width,b.options[i].label);
      if(!row)return false;
    }
    return same(row,photograph(b.facts));
  }
  return false;
}
export function readMore(b){
  const {options:o,facts:f,count:k}=b,n=o.length,labels=o.map(x=>x.label);
  const fact=t=>single(f,t),all=t=>f.filter(x=>x.t===t);
  const one=test=>indexes(o).filter(i=>test(o[i],i)).slice(0,2).map(i=>[i]);
  switch(b.mode){
    case 'ward':{
      const pins=all('wards').flatMap(x=>x.rows);
      requireThat(pins.length>=4&&pins.length===o[0].teeth.length);
      const covers=subsets(n).filter(set=>pins.every(({column,depth})=>set.some(i=>
        o[i].teeth[b.back?pins.length-1-column:column]===depth)));
      const min=Math.min(...covers.map(set=>set.length));
      return covers.filter(set=>set.length===min).slice(0,2);
    }
    case 'split':{
      const parts=all('comb'),key=['bow','tip'].flatMap(x=>parts.find(y=>y.end===x).heights);
      return sequences(n,2,(i,a)=>!a.length||b.flip||i>a[0],([i,j])=>key.every((v,t)=>{
        const p=o[i].teeth[t],q=o[j].teeth[b.flip?key.length-1-t:t];
        return p+q===v&&(p===0||q===0);
      }));
    }
    case 'rake':return one(x=>f.every(z=>z.t==='glint'&&x.cuts[z.side]===z.mark));
    case 'slider':return shortest(b);
    default:throw new Error('Unknown puzzle mode');
  }
}
