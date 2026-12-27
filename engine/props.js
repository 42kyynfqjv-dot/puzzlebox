import {range} from './random.js';
export const ink = ['oak','ash','elm','fir','pine','birch','cedar','beech','maple','yew','teak','walnut','cherry'];
export const metals=['Brass','Steel','Copper'];
export const bows=['Oval','Square','Round','Diamond'];
export const emblems = ['Gull','Oak','Rose','Bee','Star','Shell','Moon','Leaf','Sail','Crown','Wren','Pear'];
export const fabrics=['twill','felt','linen','silk','wool','satin','velvet','lace'];
export const colors=['blue','red','green','grey','cream','amber','black','white'];
export const fact = text=>({t:'note',text});
export const propNames = {
  keys:['Key wallet','Locksmith’s slip','Spare key ring','Key index','Key pattern'],
  objects:['Joiner’s pencil sketch','Caretaker’s tools','Cabinet card','Service pouch','Repair kit'],
  logic:['Duty register','Shift notes','Staff rota','Dispatch carbon','Visitor book'],
  maps:['Survey sketch','Tracing sheet','Plan tube','Blueprint','Architect’s roll'],
  order:['Fitter’s instructions','Workshop docket','Worn handbook','Service diagram','Folding rule'],
  words:['Pocket codebook','Clerk’s glossary','Telegram key','Phrase card','Decoding card'],
  numbers:['Carbon invoice','Accounts book','Freight receipt','Balance sheet','Stores ledger'],
  paper:['Paper scraps','Torn envelope','Blotter fragments','Paper bundle','Scraps of a letter']
};
export function createPuzzle(ctx,spec) {
  const {r,kind,mode,links,event}=ctx;
  const {items,correct,facts,hints,selection='one',...site}=spec;
  const options = selection==='turns'?items:r.shuffle(items);
  const expected=selection==='turns'?correct:correct.map(item=>options.indexOf(item));
  if(selection==='set') expected.sort((a,b)=>a-b);
  if(selection==='series' && expected.every((x,i)=>i===x) && expected.length===options.length) {
    [options[0],options[1]]=[options[1],options[0]];
    [expected[0],expected[1]]=[1,0];
  }
  // A clue can be on the prop, in a separate room, or supplied by an earlier find.
  // Split at fact boundaries only. Each parent has a distinct physical output.
  const qty=Math.max(1,links.length);
  const pieces=range(qty).map((i)=>({
    name:propNames[kind][(ctx.index+i)%propNames[kind].length],
    facts:[], via:links[i] || {type:'site'}
  }));
  if (facts.length<qty) throw new Error('Insufficient evidence to distribute');
  facts.forEach((f,i)=>pieces[i%qty].facts.push(f));
  const board={kind,mode, ...site, count:selection==='set'?null:correct.length,selection,options,stamp:event.summary.time};
  return {board,pieces,expected,hints};
}
export function variants(r,items,avoid,n) {
  const xs=r.shuffle(items.filter(x=>x!==avoid));
  if (xs.length<n) throw new Error('Not enough distinct options');
  return xs.slice(0,n);
}
export const distinct = (items,keyFn) => [...new Map(items.map(x=>[keyFn(x),x])).values()];
export const gridProduct=(...sets)=>sets.reduce((xs,set)=>xs.flatMap(x=>set.map(y=>[...x,y])),[[]]);

