import {kindOf,readField} from './third/read.js';
import {readMore} from './second/read.js';
/*
 * Independent evidence reader. This module has no access to a random stream,
 * generator state, hints, expected answers, event trace or room metadata.
 * solve(board) is also used by the test-only black-box HTTP/browser players.
 * It returns at most two interpretations. Two is a proof of ambiguity.
 */
const isSame=(a,b)=>a.length===b.length && a.every((x,i)=>x===b[i]);
function assert(ok) { if(!ok) throw new Error('Malformed evidence'); }
function search(size, count, fits, accept) {
  assert(size<=8 && count<=6 && count<=size);
  const path=[],seen=new Set();
  function visit() {
    if (path.length===count) return accept(path.slice());
    for(let index=0;index<size;index++) {
      if(seen.has(index)||!fits(index,path)) continue;
      seen.add(index);
      path.push(index);
      if(visit()) return true;
      path.pop();
      seen.delete(index);
    }
    return false;
  }
  visit();
}
function cell(n,x,y) { assert(x>=0&&x<n&&y>=0&&y<n);return y*n+x; }
const sorted=(xs)=>[...xs].sort();
const validSet=(xs,ys)=>isSame(sorted(xs),sorted(ys)) && new Set(xs).size===xs.length;
export function solve(board) {
  const {mode,options:o,facts:f,count:k}=board;
  assert(Array.isArray(o)&&o.length>=2&&o.length<=25&&Array.isArray(f)&&f.length<=12);
  const labels=o.map(x=>x.label), solutions=[];
  assert(labels.every(Boolean)&&new Set(labels).size===o.length);
  const add=arr=>{
    assert(arr.length && arr.every(i=>Number.isInteger(i)&&i>=0&&i<o.length));
    solutions.push(arr);return solutions.length>=2;
  };
  const fact=type=>{
    const found=f.filter(x=>x.t===type);
    assert(found.length===1);
    return found[0];
  };
  const one=predicate=>{
    for(let i=0;i<o.length;i++) if(predicate(o[i],i)&&add([i])) break;
  };
  const order=(fits,end=()=>true)=>search(o.length,k, fits, arr=>end(arr)&&add(arr));
  const subsets=predicate=>{
    assert(o.length<=8);
    for(let mask=0;mask<1<<o.length;mask++) {
      const indices=[];
      for(let i=0;i<o.length;i++) if(mask>>i&1) indices.push(i);
      if(predicate(indices)) {
        if(!indices.length) throw new Error('Already open');
        if(add(indices)) break;
      }
    }
  };
  switch(mode) {
    case 'cupboard': {
      const {key}=fact('firstKey'),{rows}=fact('spares');
      assert(validSet(rows.map(x=>x.label),labels)&&labels.includes(board.target));
      // Try shorter paths before the claimed number of steps.
      for(let length=1;length<=k;length++) {
        search(labels.length,length,(i,path)=>o[i].lock===key||
          rows.some(r=>r.key===o[i].lock&&path.includes(labels.indexOf(r.label))),
          arr=>labels[arr.at(-1)]===board.target&&add(arr));
        if(solutions.length) break;
      }
      break;
    }
    case 'dust': {
      assert(f.every(q=>q.t==='maker'&&o.every(x=>Object.hasOwn(x.details,q.field))));
      subsets(pair=>pair.length===2&&f.every(q=>o[pair[0]].details[q.field]===o[pair[1]].details[q.field]));
      break;
    }
    case 'postcard': {
      const tiles=f.flatMap(q=>q.tiles);
      assert(k===4&&validSet(labels,tiles.map(x=>x.label)));
      const sides=labels.map(label=>tiles.find(p=>p.label===label).sides);
      const fits=(a,b)=>a&&b&&isSame(a,b);
      order((i,path)=>{
        const slot=path.length;
        if(slot%2&&!fits(sides[path[slot-1]][1],sides[i][3])) return false;
        if(slot>1&&!fits(sides[path[slot-2]][2],sides[i][0])) return false;
        return true;
      });
      break;
    }
    case 'alibi': {
      const signals=board.signals,when=signals.indexOf(board.target);
      const enter=f.find(q=>q.arrival),depart=f.find(q=>!q.arrival);
      assert(when>0&&new Set(signals).size===signals.length&&f.length===2&&
        [enter,depart].every(q=>validSet(q.rows.map(x=>x.person),labels)));
      one(({label})=>{
        const [a,b]=[enter,depart].map(q=>signals.indexOf(q.rows.find(x=>x.person===label).mark));
        assert(a>=0&&b>a&&b!==when&&a!==when);
        return a<when&&when<b;
      });
      break;
    }
    case 'porter': {
      const {route}=fact('footsteps'),{room}=fact('destination');
      assert(route.length>0&&route.length<o.length);
      one(from=>{
        let pos=from;
        for(const d of route) {
          const next=o.find(p=>p.x-pos.x===[0,1,0,-1][d]&&p.y-pos.y===[-1,0,1,0][d]);
          if(!next || !pos.doors.includes(next.label)) return false;
          pos=next;
        }
        return pos.label===room;
      });
      break;
    }
    case 'tubes': {
      const w=board.cols,h=board.rows;
      assert(board.selection==='turns'&&w>=2&&w<=3&&h>=2&&h<=3&&w*h===o.length&&k===o.length);
      assert(f.length===2&&f.some(q=>q.start)&&f.some(q=>!q.start));
      // Edges are bit flags in reading order N E S W. Enumerate rotations from
      // the fixed ports, discard boundary leaks, then check for isolated loops.
      const sides=o.map(x=>x.straight?[5,10]:[3,6,12,9]);
      const offset=[-w,1,w,-1],outside=(i,d)=>[i<w,i%w===w-1,i>=w*(h-1),i%w===0][d];
      assert(f.every(q=>o[q.cell]&&outside(q.cell,q.side)&&o[q.cell].label===q.tile));
      const masks=[],turns=[];
      const connected=(i,d)=>Boolean(masks[i]&(1<<d));
      function visit(i) {
        if(i===o.length) {
          const reached=new Set([f[0].cell]);
          for(const j of reached) for(let d=0;d<4;d++)
            if(connected(j,d)&&!outside(j,d)) reached.add(j+offset[d]);
          return reached.size===o.length&&add(turns.slice());
        }
        assert(sides[i][o[i].angle]);
        for(const [angle,mask] of sides[i].entries()) {
          masks[i]=mask;turns[i]=angle;
          const valid=[0,1,2,3].every(d=>outside(i,d)?
            connected(i,d)===f.some(q=>q.cell===i&&q.side===d):
            (d===1||d===2||connected(i,d)===connected(i+offset[d],(d+2)%4)));
          if(valid&&visit(i+1)) return true;
        }
        return false;
      }
      visit(0);
      assert(!solutions.some(arr=>isSame(arr,o.map(x=>x.angle))));
      break;
    }
    case 'wheel': {
      const {inside,outside}=fact('alignment'),{text,reverse}=fact('codedLabel');
      const abc='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      const plain=abc+abc;
      for(let n=0;n<26;n++) {
        if(plain[n+abc.indexOf(outside)]!==inside) continue;
        const inner=plain.slice(n,n+26);
        const code=reverse?[...text].reverse().join(''):text;
        one(({label})=>[...label].map(x=>abc[inner.indexOf(x)]).join('')===code);
      }
      break;
    }
    case 'clockwork': {
      const {work,rest}=fact('jobDuration'),{drift}=fact('clockDrift');
      const minutes=stamp=>Number(stamp.slice(0,2))*60+Number(stamp.slice(3));
      one(({label})=>minutes(label)-drift+work+rest===minutes(board.stamp));
      break;
    }

    case 'imprint': {
      assert(f.length===2 && f.every(x=>x.t==='rubbing'));
      one(x=>f.every(p=>p.shape.length===x.cut.length &&
        p.shape.every((h,i)=>h===null || h===x.cut[p.rev?p.shape.length-1-i:i])));
      break;
    }
    case 'register':
    case 'hollow': {
      assert(f.every(q=>q.t==='attribute'&&q.values.length>0));
      one(x=>f.every(q=>Object.hasOwn(x,q.field)&&q.values.includes(x[q.field])!==q.negative));
      break;
    }
    case 'ring': {
      const hooks=f.flatMap(x=>x.locks);
      assert(validSet(hooks.map(z=>z.slot),board.slots) && hooks.length===k);
      const cuts=board.slots.map(s=>hooks.find(z=>z.slot===s)).map(z=>z.rev?[...z.shape].reverse():z.shape);
      order((i,path)=>isSame(o[i].cut,cuts[path.length]));break;
    }
    case 'toolkit': {
      // Physical semantics of the repair card, independent of the builder's order.
      const uses={'slotted stud':'turn the wide slot','wire loop':'lift the loop','dusty groove':'sweep the groove',
        'loose iron pin':'raise the iron pin','tight seam':'ease the seam apart','folded tab':'draw out the tab',
        'threaded socket':'fit the missing handle'};
      const {layers}=fact('layers'), {guide}=fact('manual');
      assert(layers.length===k && validSet(guide.map(g=>g.tool),labels));
      order((i,path)=>guide.find(g=>g.tool===labels[i]).task===uses[layers[path.length].feature]);break;
    }
    case 'slide': {
      const pairs=f.flatMap(x=>x.pairs);
      assert(pairs.every(p=>labels.includes(p.top)&&labels.includes(p.bottom)));
      // Try every shorter path first. A redundant required move is a shortcut.
      for(let length=1;length<=k;length++) {
        search(labels.length,length,(i,path)=>pairs.every(p=>p.bottom!==labels[i]||path.includes(labels.indexOf(p.top))),
          arr=>labels[arr.at(-1)]===board.target && add(arr));
        if(solutions.length) break;
      }
      break;
    }
    case 'tear':
    case 'carbon': {
      const slips=f.flatMap(q=>q.slips);
      assert(validSet(slips.map(s=>s.label),labels));
      const parts=o.map(x=>slips.find(s=>s.label===x.label));
      const words=parts.map(x=>x.text.split(' '));
      order((i,path)=>{
        if(mode==='carbon') return !path.length || words[path.at(-1)].at(-1)===words[i][0];
        if((path.length===k-1)!==(parts[i].bottom===null)) return false;
        if(!path.length) return parts[i].top===null;
        const prev=parts[path.at(-1)].bottom;
        return parts[i].top!==null && !!prev && isSame(prev,parts[i].top);
      });
      break;
    }
    case 'patch': {
      const top=f.find(x=>x.side==='bottom').shape,bottom=f.find(x=>x.side==='top').shape;
      one(x=>isSame(top,x.top)&&isSame(bottom,x.bottom));break;
    }
    case 'manifest': {
      const slips=[...f].sort((a,b)=>a.time.localeCompare(b.time));
      const first=slips.shift();
      assert(first.t==='entryMark');
      // Work from every proposed destination backwards to the ribbon.
      one(({label})=>{
        let field='Locker',value=label;
        for(const slip of [...slips].reverse()) {
          assert(field===slip.right && new Set(slip.rows.map(r=>r.to)).size===slip.rows.length);
          const match=slip.rows.filter(r=>r.to===value);
          if(match.length!==1) return false;
          value=match[0].from;field=slip.left;
        }
        return field===first.field && value===first.value;
      });
      break;
    }
    case 'donor': {
      assert(f.every(q=>q.t==='loanTrace'&&validSet(q.rows.map(x=>x.person),labels)));
      one(({label})=>f.every(q=>q.places.includes(q.rows.find(r=>r.person===label).post)!==q.negative));
      break;
    }
    case 'certify': {
      assert(f.every(q=>q.t==='caseMark'));
      one(({details})=>f.every(q=>Object.hasOwn(details,q.field)&&q.values.includes(details[q.field])!==q.negative));
      break;
    }
    case 'cabinets': {
      const notes=[...f].sort((a,b)=>b.time.localeCompare(a.time));
      const original=notes.pop();
      assert(original.t==='conceal'&&notes.every(q=>q.t==='swap'&&q.a!==q.b&&labels.includes(q.a)&&labels.includes(q.b)));
      // Unwind each bench position instead of replaying the forward choices.
      one(({label})=>{
        for(const swap of notes) {
          if(swap.a===label) label=swap.b;
          else if(swap.b===label) label=swap.a;
        }
        return label===original.label;
      });
      break;
    }
    case 'roster': {
      assert(board.posts.length===labels.length && board.posts.includes(board.target));
      assert(f.every(q=>labels.includes(q.person)&&q.places.every(p=>board.posts.includes(p))));
      search(labels.length,labels.length,(i,path)=>f.every(q=>q.person!==labels[i]||
        q.places.includes(board.posts[path.length])!==q.excluded),
        arrangement=>add([arrangement[board.posts.indexOf(board.target)]]));
      break;
    }
    case 'dispute': {
      assert(validSet(f.map(x=>x.speaker),labels));
      for(let i=0;i<o.length;i++) {
        const wrong=f.filter(q=>q.who.includes(labels[i])===q.excluded);
        if(wrong.length===1&&add([board.findMistake?labels.indexOf(wrong[0].speaker):i])) break;
      }
      break;
    }
    case 'hooks': {
      assert(board.hooks.length===o.length && board.hooks.includes(board.target));
      search(o.length,o.length,()=>true,arr=>{
        const row=arr.map(i=>labels[i]);
        for(const q of f) {
          const a=row.indexOf(q.a),b=row.indexOf(q.b),gap=q.right?a-b:b-a;
          if(a<0||b<0||gap<=0||(q.adjacent&&gap!==1)) return false;
        }
        return add([arr[board.hooks.indexOf(board.target)]]);
      });break;
    }
    case 'missing':
    case 'trail':
    case 'sight': {
      const n=board.size;
      assert(n*n===o.length&&validSet(o.map(z=>cell(n,z.x,z.y)),o.map((_,i)=>i)));
      if(mode==='missing') {
        const [old,current]=['Original plan','Today’s survey'].map(name=>{
          const image=f.find(q=>q.name===name);
          assert(image.n===n && [0,1,2,3].includes(image.turns));
          return new Set(image.blocks.map(({x,y})=>{
            for(let j=0;j<image.turns;j++) [x,y]=[y,n-1-x];
            return cell(n,x,y);
          }));
        });
        one(({x,y})=>current.has(cell(n,x,y))&&!old.has(cell(n,x,y)));
      } else if(mode==='trail') {
        const begin=fact('landmarks').spots.filter(s=>s.name===board.landmark);
        assert(begin.length===1);
        let {x,y}=begin[0],direction=board.facing;
        for(const turn of fact('steps').dirs) {
          direction=turn.relative?(direction+turn.dir)%4:turn.dir;
          if(direction===0) y--;
          if(direction===1) x++;
          if(direction===2) y++;
          if(direction===3) x--;
          cell(n,x,y);
        }
        one(p=>p.x===x && p.y===y);
      } else {
        one(p=>f.every(q=>{
          const i={north:n-p.x-1,east:n-p.y-1,south:p.x,west:p.y}[q.side];
          return q.line[i-q.offset]===q.landmark;
        }));
      }
      break;
    }
    case 'procedure': {
      order(()=>true,arr=>{
        const step=label=>arr.indexOf(labels.indexOf(label));
        return f.every(q=>{
          if(q.t==='between') return step(q.middle)===step(q.start)+1 && step(q.end)===step(q.middle)+1;
          const diff=(step(q.b)-step(q.a))*(q.after?-1:1);
          return diff>0&&(!q.together||diff===1);
        });
      });break;
    }
    case 'relay': {
      const entrance=f.find(q=>q.start).shape,exit=f.find(q=>!q.start).shape;
      order((i,path)=>o[i].input===(path.length?o[path.at(-1)].output:entrance),
        arr=>o[arr.at(-1)].output===exit);break;
    }
    case 'latches': {
      const links=f.flatMap(q=>q.links);
      assert(validSet(links.map(l=>l.label),labels));
      subsets(arr=>{
        const shut=new Set(board.shut);
        for(const i of arr) for(const key of links.find(l=>l.label===labels[i]).moves)
          if(!shut.delete(key)) shut.add(key);
        return !shut.size;
      });
      break;
    }
    case 'acrostic': {
      const {index,reverse}=fact('reading');
      const initials=fact('index').rows.map(row=>row[index][0]);
      one(x=>x.label===(reverse?[...initials].reverse():initials).join(''));break;
    }
    case 'stencil': {
      const {holes,flip,w}=fact('stencil'),{cells}=fact('type');
      one(x=>x.label.length===cells.length&&cells.every((row,i)=>row[flip?w-holes[i]-1:holes[i]]===x.label[i]));
      break;
    }
    case 'telegram': {
      const {message,reverse}=fact('wire'),{rows}=fact('codebook');
      assert(message.length===k);
      order((i,path)=>rows.some(row=>row.label===labels[i]&&row.phrase===message[reverse?k-path.length-1:path.length]));break;
    }
    case 'ledger': {
      one(x=>{
        let value=x.value;
        for(const line of fact('changes').changes) {
          for(let i=0;i<line.packs;i++) value-=line.sign*line.amount;
        }
        return value===fact('opening').opening;
      });break;
    }
    case 'weigh': {
      const {empty,extra}=fact('tare'),{units,each}=fact('contents');
      one(x=>(x.weight-empty-extra)/units===each);break;
    }
    case 'freight': {
      const target=fact('gross').load-fact('cart').tare;
      subsets(arr=>arr.reduce((sum,i)=>sum+o[i].weight,0)===target);break;
    }
    default: return kindOf(mode)?readField(board):readMore(board);
  }
  return solutions;
}
