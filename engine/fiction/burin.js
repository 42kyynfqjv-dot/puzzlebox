// Small printing plates for the inside of the parcel. Each layer is a
// pigment and a path in a 100-unit drawing. No markup crosses the API.
export const p=(t,d)=>[t,d];
export const line=d=>p('ink',d);
export const hatch=d=>p('thin',d);
export const shine=d=>p('light',d);
export const ring=(x,y,r,h=r)=>`M${x-r} ${y}a${r} ${h} 0 1 0 ${r*2} 0a${r} ${h} 0 1 0 -${r*2} 0Z`;
export const dot=(c,x,y,r,h=r)=>p(c,ring(x,y,r,h));
export const rect=(c,x,y,w,h,r=1)=>p(c,`M${x+r} ${y}h${w-2*r}q${r} 0 ${r} ${r}v${h-2*r}q0 ${r} -${r} ${r}h-${w-2*r}q-${r} 0 -${r} -${r}v-${h-2*r}q0 -${r} ${r} -${r}Z`);
export const pin=(x,y)=>dot('foil',x,y,2.2);
export const hole=(x,y,r=3)=>dot('dark',x,y,r);
export const loop=(c,x,y,r,w,h=r)=>p(c,ring(x,y,r,h)+ring(x,y,r-w,h-w));
export const row=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
export const wheel=(x,y,r=13)=>[dot('wood',x,y,r),dot('gold',x,y,r-3),line(`M${x-r+4} ${y}h${r*2-8}M${x} ${y-r+4}v${r*2-8}`),pin(x,y)];
export const star=(x,y,r,c='gold')=>{
  const points=row(10,i=>{
    const angle=Math.PI*(i/5-.5),len=i%2?r*.43:r;
    return [Math.round(x+Math.cos(angle)*len),Math.round(y+Math.sin(angle)*len)];
  });
  return p(c,'M'+points.map(q=>q.join(' ')).join('L')+'Z');
};
export const cord=(d,c='braid')=>[p('edge',d),p(c,d)];
