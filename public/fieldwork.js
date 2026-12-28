// These are drawings of public facts, never a rule evaluator. A footprint
// in the bag is rendered by the same print block as on the fitted bench.
import {btn,esc} from './ui.js';
import {group,label} from './mount.js';
import {lockSlip,lockBench} from './lockshop.js';
import {objectSlip,objectBench} from './cabinet.js';

import {paperSlip,paperBench} from './paperworks.js';
import {returnSlip,returnBench} from './returns.js';
const art=new Map();
function register(family,slip,bench){
  for(const mode of family.split(' '))art.set(mode,{slip,bench});
}
register('pins aperture floret ringline boltbank keytrail keywheel',lockSlip,lockBench);
register('lookingglass lining powder lantern compass threadpath shifted',objectSlip,objectBench);

register('folios overprint cyanotype binding insets flipbook washes',paperSlip,paperBench);
register('photoqueue badges shifts crews routing counterfoils testimony parcels',returnSlip,returnBench);

export function rubbing(q,measure){
  return art.get(q.art)?.slip(q,measure);
}
export function study(b,state){
  const painter=art.get(b.mode);
  if(!painter)return null;
  const leaves=b.facts.filter(q=>q.t==='field').sort((x,y)=>x.panel-y.panel);
  return painter.bench(b,state,leaves);
}
export function header(b,form){
  const {title,note}=form;
  return `<header class="plate-label"><div><b>${esc(title)}</b>${note?`<span>${esc(note)}</span>`:''}</div>${b.stamp?`<time>${esc(b.stamp)}</time>`:''}</header>`;
}
export function fittings(b,state,form){
  const {option,style,extra,columns}=form,ordered=b.selection==='series';
  // A coordinate is a physical place. Sort the face of the control while
  // retaining the original server index on each button.
  const pieces=b.options.map((o,i)=>({o,i}));
  if(columns&&pieces.every(p=>Number.isInteger(p.o.cell)))pieces.sort((a,z)=>a.o.cell-z.o.cell);
  const cells=group(pieces,({o,i})=>{
    const index=state.choice.indexOf(i),on=index!==-1;
    const badge=on&&ordered?`<span class="rank">${index+1}</span>`:'';
    const body=(option?.(o,i)||'')+label(o.label)+badge;
    return btn('pick',body,'opt '+(on?'on':''),`data-index="${i}" aria-pressed="${on}"`);
  });
  const size=columns?`style="--span:${columns}"`:'';
  return `${extra}<div class="options ink-options ${style} ${columns?'fitted-grid':''}" ${size}>${cells}</div>`;
}
