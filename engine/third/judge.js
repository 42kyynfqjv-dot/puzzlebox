// Shared enumeration primitives for public evidence. No builder calls.
export function check(x){if(!x)throw Error('Inconsistent exhibit');}
export const eq=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
export const ids=a=>Array.from(a.keys());
export const choices=(a,pred)=>ids(a).filter(i=>pred(a[i],i)).slice(0,2).map(i=>[i]);
export const conforms=(a,b)=>a.length===b.length&&a.every((v,i)=>v===null||v===b[i]);
export function panels(board,count=2){
  const f=board.facts.slice().sort((a,b)=>a.panel-b.panel);
  check(f.length===count&&f.every((q,i)=>q.panel===i&&q.t==='field'&&q.art===board.mode));
  return f;
}
export function joined(a,b){
  check(a.length===b.length&&a.every((x,i)=>(x===null)!==(b[i]===null)));
  return a.map((v,i)=>v??b[i]);
}
export function sets(a,predicate,size=0){
  check(a.length<=12);
  const hits=[];
  for(let mask=1;mask<2**a.length&&hits.length<2;mask++){
    const given=ids(a).filter(i=>mask>>i&1);
    if((!size||given.length===size)&&predicate(given.map(i=>a[i]),given))hits.push(given);
  }
  return hits;
}
export function paths(a,n,extend,complete=()=>true){
  const path=[],hits=[];
  let count=0;
  check(n<=a.length&&a.length<=25&&n<=18);
  function step(){
    check(++count<=50000);
    if(path.length===n){
      if(complete(path.map(i=>a[i]),path))hits.push([...path]);
      return;
    }
    for(let j=0;j<a.length&&hits.length<2;j++){
      if(path.includes(j)||!extend(a[j],path.map(i=>a[i]),j,path))continue;
      path.push(j);step();path.pop();
    }
  }
  step();return hits;
}
