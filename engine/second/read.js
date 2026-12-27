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
  if(b.mode==='sorter'){
    const queue=single(b.facts,'chute').queue.slice(),out=[],side=[];
    for(const i of answer){
      switch(b.options[i].op){
        case 'through':if(!queue.length)return false;out.push(queue.shift());break;
        case 'pop':if(!side.length)return false;out.push(side.pop());break;
        case 'push':if(!queue.length||side.length>=b.capacity)return false;side.push(queue.shift());break;
        default:return false;
      }
    }
    return !queue.length&&!side.length&&same(out,single(b.facts,'loads').sent);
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
    case 'panorama':{
      const bands=all('horizon').flatMap(x=>x.pieces);
      requireThat(bands.length===n);
      const at=i=>bands.find(x=>x.label===labels[i]);
      return sequences(n,n,(i,a)=>{
        const x=at(i);
        if(!a.length)return x.left===null;
        const prev=at(a.at(-1));
        return !!prev.right&&!!x.left&&same(prev.right,x.left);
      },a=>!at(a.at(-1)).right);
    }
    case 'fold':{
      const photo=fact('punch');
      let {width:w,height:h}=photo;
      let marks=photo.holes.map(i=>[i%w,Math.floor(i/w)]);
      for(const side of [...fact('pleats').moves].reverse()){
        const horizontal=['left','right'].includes(side);
        const far=['left','top'].includes(side);
        // Invert the stack. Copy each mark across the crease onto the flap.
        marks=marks.flatMap(([x,y])=>{
          if(horizontal){
            const i=far?x+w:x;
            return [[i,y],[2*w-1-i,y]];
          }
          const j=far?y+h:y;
          return [[x,j],[x,2*h-1-j]];
        });
        if(horizontal)w*=2;else h*=2;
      }
      requireThat(w===4&&h===4);
      return [marks.map(([x,y])=>labels.indexOf(String.fromCharCode(65+x)+(1+y))).sort((a,b)=>a-b)];
    }
    case 'sweep':{
      const entry=fact('stepsIn').tile,exit=fact('stepsOut').tile;
      return sequences(n,n,(i,a)=>{
        if(!a.length)return labels[i]===entry;
        if((a.length===n-1)!==(labels[i]===exit))return false;
        const last=o[a.at(-1)];
        return Math.abs(last.x-o[i].x)+Math.abs(last.y-o[i].y)===1;
      });
    }
    case 'docket':{
      const {steps,first,last}=fact('walk'),finish=fact('arrival').at;
      const bearings=['N','E','S','W'];
      return one(place=>bearings.some(start=>{
        if(first&&first!==start)return false;
        let direction=bearings.indexOf(start),cur=place;
        for(const step of steps){
          const up=step==='up'?1:step==='down'?-1:0;
          if(!up){
            if(bearings.includes(step))direction=bearings.indexOf(step);
            else direction=(direction+{left:3,right:1,back:2,straight:0}[step])%4;
          }
          const dx=up?0:[0,1,0,-1][direction],dy=up?0:[-1,0,1,0][direction];
          cur=o.find(v=>cur.doors.includes(v.label)&&v.x===cur.x+dx&&v.y===cur.y+dy&&v.z===cur.z+up);
          if(!cur)return false;
        }
        return cur.label===finish&&(!last||last===bearings[direction]);
      }));
    }
    case 'braid':{
      const start=fact('warp').threads,end=fact('weft').threads;
      function apply(path){
        const threads=start.slice();
        for(const i of path){
          const {slot:a,peg}=o[i];
          if(threads[a]!==peg&&threads[a+1]!==peg)return null;
          const next=threads.splice(a,2);
          threads.splice(a,0,next[1],next[0]);
        }
        return threads;
      }
      return sequences(n,n,(i,path)=>!!apply([...path,i]),path=>same(apply(path),end));
    }
    case 'sorter':{
      // A breadth-first search, discarding only prefixes which already sent
      // a wrong letter. Minimise arm movements independently of the maker.
      const target=fact('loads').sent,q=[{input:fact('chute').queue,pocket:[],count:0,path:[]}],out=[];
      requireThat(target.length<=6&&o.length===3);
      for(const state of q){
        if(out.length===2||state.path.length>out[0]?.length)break;
        if(state.count===target.length){out.push(state.path);continue;}
        for(const [i,x] of o.entries()){
          const input=state.input.slice(),pocket=state.pocket.slice();
          let j=state.count;
          if(x.op==='push'){
            if(!input.length||pocket.length===b.capacity)continue;
            pocket.unshift(input.shift());
          }else if((x.op==='through'?input:pocket).shift()!==target[j++])continue;
          q.push({input,pocket,count:j,path:[...state.path,i]});
          requireThat(q.length<5000);
        }
      }
      return out;
    }
    case 'ribbon':{
      const {cloth}=fact('cloth'),{start,bottom,turns}=fact('stitch');
      const rows=bottom?[...cloth].reverse():cloth;
      const decoded=rows.map((row,i)=>{
        const move=turns.slice(0,i).reduce((s,x)=>s+x,start);
        return row[(move+row.length*3)%row.length];
      }).join('');
      return one(x=>x.label===decoded);
    }
    case 'typecase':{
      const {across,down,letters}=fact('sorts'),{symbols,back,mirror}=fact('ornaments');
      const line=symbols.map(pair=>{
        const a=across.findIndex(x=>pair.includes(x)),d=down.findIndex(x=>pair.includes(x));
        requireThat(a>=0&&d>=0);
        return letters[d*across.length+(mirror?across.length-1-a:a)];
      });
      return one(o=>o.label===(back?[...line].reverse():line).join(''));
    }
    case 'scale':{
      const readings=all('balance'),names=[...new Set(readings.flatMap(x=>x.pan))];
      requireThat(names.length<=3&&readings.every(x=>x.grams>0&&x.grams<=36));
      const possible=new Set(),weights=[];
      function fit(i){
        for(const row of readings){
          const parts=row.pan.map(y=>weights[names.indexOf(y)]);
          const total=parts.reduce((s,x)=>s+(x||0),0);
          if(total>row.grams||(!parts.includes(undefined)&&total!==row.grams))return;
        }
        if(i===names.length){
          possible.add(b.ask.reduce((s,y)=>s+weights[names.indexOf(y)],0));return;
        }
        const bound=Math.min(...readings.filter(x=>x.pan.includes(names[i])).map(x=>x.grams));
        for(let v=1;v<=bound;v++){weights[i]=v;fit(i+1);}
        weights.pop();
      }
      fit(0);
      return possible.size===1?one(x=>possible.has(x.mass)):[];
    }
    case 'postage':{
      const {band,prepaid,fee}=fact('envelope');
      const bill=fact('charges').charges.filter(x=>x.place===band);
      requireThat(bill.length===1);
      return subsets(n).filter(a=>a.reduce((v,i)=>v+o[i].value,prepaid)===bill[0].rate+fee).slice(0,2);
    }
    case 'table':{
      const circles=sequences(n,n,(i,path)=>path.length||labels[i]===b.from,
        path=>all('adjacent').every(({a,b,clockwise})=>{
          const gap=(path.indexOf(labels.indexOf(b))-path.indexOf(labels.indexOf(a))+n)%n;
          return gap===1||!clockwise&&gap===n-1;
        }));
      return circles.map(path=>[path[(b.offset+n)%n]]);
    }
    case 'credit':{
      const slips=all('subscription');
      return subsets(n).filter(set=>set.length===2&&slips.every(z=>
        z.group.reduce((s,x)=>s+Number(set.some(i=>o[i].job===x)),0)===z.entries)).slice(0,2);
    }
    case 'circuit':{
      return subsets(n).filter(set=>(!b.single||set.length===1)&&all('testRig').every(z=>{
        const good=x=>!set.includes(labels.indexOf(x));
        requireThat(z.lamps.every(x=>labels.includes(x)));
        return z.lit===(z.parallel?z.lamps.some(good):z.lamps.every(good));
      })).slice(0,2);
    }
    case 'chain':{
      return sequences(n,n,()=>true,path=>all('transfer').every(z=>{
        const origin=path.findIndex(i=>o[i].seal===z.imprint);
        const face=path.findIndex(i=>[o[i].job,o[i].label].includes(z.face));
        return origin>=0&&face>=0&&origin-face===(z.trace==='upper'?1:-1);
      })).map(path=>[path[0]]);
    }
    case 'relief':{
      const log=all('reliefs').flatMap(x=>x.swaps);
      return one(x=>{
        // A named handover is a permutation of people, a desk change is a
        // permutation of posts. These commute. Trace the name back first.
        let who=x.label;
        for(const {by,pair} of [...log].reverse()){
          if(by==='people'&&pair.includes(who))who=pair.find(y=>y!==who);
        }
        let current=fact('firstShift').posts.find(z=>z.person===who)?.desk;
        for(const {by,pair} of log){
          if(by==='desks'&&pair.includes(current))current=pair.find(y=>y!==current);
        }
        return current==='Display';
      });
    }
    default:throw new Error('Unknown puzzle mode');
  }
}
