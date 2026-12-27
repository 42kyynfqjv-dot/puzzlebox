// Generator helpers only. The evidence readers never import this module.
import {createPuzzle,emblems} from '../props.js';
import {range} from '../random.js';

export function craft(c,items,correct,records,action,hints,selection='one',properties={}){
  if(records.length<2||new Set(items.map(x=>x.label)).size!==items.length)throw Error('Insufficient material');
  const facts=records.map((data,panel)=>({t:'field',art:c.mode,panel,...data}));
  const piece=createPuzzle(c,{title:c.mode,action,items,correct,selection,facts,...properties,
    hints:[hints[0],hints[1],hints[2]||hints[1]]});
  return piece;
}

export const labels=(r,n)=>r.sample(emblems,n);
export const cards=rows=>rows.map(label=>({label}));
export const bits=(r,n,k)=>{const active=r.sample(range(n),k);return range(n).map(i=>Number(active.includes(i)));};
export const shift=(a,n)=>a.map((_,i)=>a[(i+n%a.length+a.length)%a.length]);
export const rows=(n,f)=>range(n).map(f);
export function mutate(r,original,count=1,choices=[0,1]){
  const copy=original.slice();
  for(const i of r.sample(range(copy.length),count))copy[i]=r.pick(choices.filter(v=>v!==original[i]));
  return copy;
}
export function distinct(n,make,key=x=>JSON.stringify(x)){
  const seen=new Set(),out=[];
  for(let step=0;step<60&&out.length<n;step++){
    const x=make(out.length),value=key(x);
    if(!seen.has(value)){seen.add(value);out.push(x);}
  }
  return out.length===n?out:null;
}
export const partition=(r,n)=>{const indices=r.shuffle(range(n));return [indices.slice(0,n>>1),indices.slice(n>>1)];};
export const paired=(r,array)=>partition(r,array.length).map(group=>({values:array.map((v,i)=>group.includes(i)?v:null)}));
export function cross(a,b){return a.map((v,i)=>v^b[i]);}
