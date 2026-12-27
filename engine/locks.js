import {range} from './random.js';
import {bows,metals,emblems,colors,createPuzzle,gridProduct} from './props.js';
const teeth=(r,n)=>range(n).map(()=>r.int(1,3));
function pattern(r,xs,slots) {
  const out=[...xs];
  for(const i of slots) out[i] = r.pick([1,2,3].filter(x=>x!==out[i]));
  return out;
}
function key(r,label,cut) {
  return {label,cut,bow:r.pick(bows),metal:r.pick(metals)};
}

function imprint(c) {
  const {r,d}=c;
  const n=4+d, original=teeth(r,n), reverse=d===2 || (d>0 && r.chance(.4));
  const rubs=r.shuffle(range(n)), left=rubs.slice(0,n>>1), right=rubs.slice(n>>1);
  const cuts = [original,...range(3+d).map(i=>pattern(r,original,[rubs[i]]))];
  const labels=r.sample(emblems,cuts.length);
  const items=cuts.map((cut,i)=>key(r,labels[i],cut));
  function rubbing(slots,rev,material) {
    const shape = original.map((x,i)=>slots.includes(i) ? x : null);
    return {t:'rubbing',material,shape:rev ? shape.reverse() : shape,rev};
  }
  return createPuzzle(c,{
    title:r.pick(['Dispatch box','Iron document case','Watchman’s chest','Brass-bound trunk']),
    prompt:'Two impressions survive of the key to this box. Match the cuts from the handle to the tip. Blank patches have worn away.',
    action:'Turn key',items,correct:[items[0]],
    facts:[rubbing(left,false,'Wax print'),rubbing(right,reverse,'Pencil tracing')],
    hints:['Look only at the row of cuts under each key. The metal and the tag do not matter.',
      reverse?'The second print was taken from the other side. Read it from right to left.':'Hold both prints with the handles on the left. They fill in one another’s gaps.',
      'From the handle, the first two cuts are '+original.slice(0,2).map(x=>['','short','medium','long'][x]).join(' then ')+'.']
  });
}

function register(c) {
  const {r,d}=c;
  const groups={bow:bows,metal:metals,ribbon:colors.slice(0,5),seal:emblems.slice(0,6)};
  const attrs=r.sample(Object.keys(groups),2+d);
  const desired=Object.fromEntries(Object.entries(groups).map(([k,xs])=>[k,r.pick(xs)]));
  const matched=[desired];
  // Introduce a near-miss for every constraint, so no individual clue gives the answer.
  const facts=attrs.map(k=>{
    const alt=r.sample(groups[k].filter(x=>x!==desired[k]),d===2?2:1);
    matched.push({...desired,[k]:alt[0]});
    if(d===2 && r.chance(.5)) matched.push({...desired,[k]:alt[1]});
    const negative=d>0&&r.chance(.56);
    return {t:'attribute',field:k,values:negative?alt:[desired[k]],negative};
  });
  const extra=gridProduct(...attrs.map((k,i)=>[desired[k],facts[i].negative ? facts[i].values[0] : groups[k].find(x=>x!==desired[k])])).filter(row=>row.filter((v,i)=>v!==desired[attrs[i]]).length>=2);
  for (const row of r.shuffle(extra)) {
    if(matched.length>=4+d) break;
    const obj={...desired}; attrs.forEach((k,i)=>{obj[k]=row[i]});
    matched.push(obj);
  }
  // Features outside the register serve only as decoration.
  const tags=r.sample(['A','B','C','D','E','F','G','H','J','K'],matched.length);
  const items=matched.map((obj,i)=>{
    for(const f of Object.keys(groups)) if(!attrs.includes(f)) obj[f]=r.pick(groups[f]);
    return {label:'Key '+tags[i],...obj,cut:teeth(r,4)};
  });
  return createPuzzle(c,{
    title:r.pick(['Stationery cupboard','Records locker','Oak desk','Staff safe']),
    prompt:'The spare keys have fallen from their hooks. Use the caretaker’s description to pick the right key.',
    action:'Unlock',items,correct:[items[0]],facts,
    hints:['The handle is called the bow. The seal is the picture stamped on the tag.',
      'Cross off a whole key whenever even one detail breaks a condition.',
      'The key has '+(desired.bow==='Oval'?'an ':'a ')+desired.bow.toLowerCase()+' bow. Keep checking the other details.']
  });
}
function ring(c) {
  const {r,d}=c;
  const n=3+d, tags=r.sample(emblems,n), labels=r.sample(['North','West','East','South','Upper','Inner','Outer','Lower'],n);
  const cuts = r.sample(gridProduct(...range(3+d).map(()=>[1,2,3])),n);
  const items=tags.map((label,i)=>key(r,label,cuts[i]));
  const locks=r.shuffle(range(n)).map(i=>({slot:labels[i],shape:cuts[i],rev:d>0 && r.chance(.55)}));
  for(const lock of locks) if(lock.rev) lock.shape=[...lock.shape].reverse();
  const order=r.shuffle(labels);
  return createPuzzle(c,{
    title:'Key return board', prompt:'An empty hook marks each key’s place on the return board. Put the keys back in hook order to claim the pouch behind it. Match the original impression on each tag.',
    action:'Hang keys',selection:'series',items,correct:order.map(x=>items[labels.indexOf(x)]),slots:order,
    facts:[{t:'hooks',locks:locks.slice(0,Math.ceil(n/2))},{t:'hooks',locks:locks.slice(Math.ceil(n/2))}],
    hints:['First locate the tag named by the first empty hook.','Start reading each tag at its drawn handle. A handle on the right means the cuts run backwards.',
      'The first hook takes the key marked '+items[labels.indexOf(order[0])].label+'.']
  });
}
export const locks={imprint,register,ring,cupboard};

// The spare-key register describes an actual set of nested keys. The first
// key can open a decoy as well as a useful drawer. Follow custody, not labels.
function cupboard(c) {
  const {r,d}=c,n=2+d;
  const signs=r.sample(emblems,n+2), keys=r.sample(['Aster','Thyme','Rose','Poppy','Iris','Daisy','Lily','Violet','Fern','Briar'],n+2);
  const items=signs.map((label,i)=>({label,lock:i<n?keys[i]:i===n?keys[r.int(0,n-2)]:keys[n]}));
  const holds=items.map(({label},i)=>({label,key:i===n-1?null:keys[i+1]}));
  // One unneeded drawer contains the key to another, both off the main route.
  holds[n].key=keys[n];
  holds[n+1].key=keys[n+1];
  const target=items[n-1].label;
  return createPuzzle(c,{
    title:r.pick(['The spare-key cupboard','The caretaker’s nest','Staff lockers']),
    prompt:'The record is in the '+target+' drawer. Each drawer opens with the flower key on its lock. The register lists spare keys kept inside. Open only the drawers you need, in order.',
    action:'Open drawers',selection:'series',items,correct:items.slice(0,n),target,
    facts:[{t:'firstKey',key:keys[0]},{t:'spares',rows:r.shuffle(holds)}],
    hints:['A flower name on a lock tells you which key it takes. A picture name identifies the drawer.',
      'Begin at the '+target+' drawer and work backwards. Which drawer holds the '+keys[n-1]+' key?',
      'Use the '+keys[0]+' key on the '+items[0].label+' drawer first. Leave the '+items[n].label+' drawer shut.']
  });
}
