import {esc,btn} from './ui.js';

// Shared ink and paper. The on-screen drawings and optional shape readings
// are two representations of the same measured marks.
export const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
export const group=(a,fn)=>a.map(fn).join('');
export const words=(list,sep=' · ')=>list.map(esc).join(sep)||'—';
export const card=(title,body,style='')=>`<div class="fact print ${style}">${title?`<div class="imprint">${esc(title)}</div>`:''}${body}</div>`;
export const line=(x,y)=>`<div class="print-line"><span>${esc(x)}</span><b>${esc(y)}</b></div>`;
export const stamps=(list,style='')=>`<span class="litho-row ${style}">${group(list,x=>`<i>${esc(x??'·')}</i>`)}</span>`;
export const description=text=>`<span class="shape-description">${esc(text)}</span>`;
export const svg=(w,h,marks,text,cl='')=>`<svg viewBox="0 0 ${w} ${h}" class="ink-figure ${cl}" aria-hidden="true" focusable="false">${marks}</svg>${text?description(text):''}`;
export const print=(x,y,v,size=12,fill='#342920')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="650" text-anchor="middle">${esc(v)}</text>`;
export const path=(shape,stroke='#624431',weight=2,fill='none')=>`<path d="${shape}" stroke="${stroke}" stroke-width="${weight}" fill="${fill}" stroke-linejoin="round" stroke-linecap="round"/>`;
export const box=(x,y,w,h,fill='#f7e5b9',stroke='#845532',r=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
export const dot=(x,y,r,fill='#bd7743',stroke='#633b20')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`;
export const pair=(a,b)=>`<div class="study-pair">${a}${b}</div>`;
export const controls=(...buttons)=>`<div class="print-tools">${buttons.map(([cmd,text,i])=>btn(cmd,esc(text),'outline compact',i===undefined?'':`data-index="${i}"`)).join('')}</div>`;
export const spot=(i,w)=>'ABCDEF'[i%w]+(1+Math.floor(i/w));
export const time=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
export const merge=(a,z)=>a.values.map((x,i)=>x??z.values[i]);
export function position(i,n,r,cx,cy){
  const angle=(i/n*2-.5)*Math.PI;
  return [cx+Math.cos(angle)*r,cy+Math.sin(angle)*r];
}
export function marks(array,w,names=['pale','dark'],style=''){
  const captions=[];
  for(let i=0;i<array.length;i+=w){
    captions.push(array.slice(i,i+w).map(v=>v===null?'worn':names[v]).join(', '));
  }
  const grid=group(array,v=>`<i class="tone-${v??'worn'}"></i>`);
  return `<span class="press-grid ${style}" style="--span:${w}" aria-hidden="true">${grid}</span>`+
    description(captions.join(' / '));
}
// Keep the playing surface and the usable hit targets in the same coordinate
// system. Captions are outside the measured frame when expanded.
export function overlayGrid(plate,w,h=w){
  const end=plate.indexOf('</svg>')+6;
  if(end===5)throw Error('Expected a plan');
  return {face:plate.slice(0,end),text:plate.slice(end),left:2300/(25+32*w),top:2300/(25+32*h),
    right:200/(25+32*w),bottom:200/(25+32*h)};
}
export function grid(w,h,paint,text,decor='',cl=''){
  const lines=repeat(h*w,i=>`<g transform="translate(${23+i%w*32} ${23+Math.floor(i/w)*32})">${box(0,0,32,32,'#fff4d7','#ad9b77',0)}${paint(i)||''}</g>`);
  return svg(25+w*32,25+h*32,repeat(w,i=>print(39+i*32,17,'ABCDEF'[i],13))+
    repeat(h,i=>print(11,44+i*32,i+1,13))+lines+decor,text,cl);
}
export const post=(direction)=>({'0,-1':'↑','1,-1':'↗','1,0':'→','1,1':'↘','0,1':'↓','-1,1':'↙','-1,0':'←','-1,-1':'↖'})[direction];
export const wind=point=>({'0,-1':'north','1,-1':'northeast','1,0':'east','1,1':'southeast','0,1':'south','-1,1':'southwest','-1,0':'west','-1,-1':'northwest'})[point];
export const cardinals=['↑','→','↓','←'];
export const numbered=(a,z)=>[a,z].sort((x,y)=>x.panel-y.panel);
export function desk(title,note,body,option=null,style='',extra=''){
  return {title,note,body,option,style,extra};
}

export const flipped=(array,back)=>back?array.slice().reverse():array;
export const toPoint=(i,w)=>[i%w,Math.floor(i/w)];
export const shift=(array,n)=>array.map((v,i)=>array[(i+n%array.length+array.length)%array.length]);
export const checkBox=(state,blank,active)=>state.covered?active:blank;
export const legendLine=(a,b)=>`<div class="ink-caption">${esc(a)}${b?`<span>${esc(b)}</span>`:''}</div>`;
export const live=(name,value)=>`<div class="proof-window" aria-live="polite">${name?legendLine(name):''}${value}</div>`;
export const pin=(p)=>`<b class="ink-tag">${esc(p)}</b>`;
export const row=(contents)=>`<div class="ink-row">${contents}</div>`;
export const section=(p)=>`<div class="folio-note">${esc(p)}</div>`;
export const blank=v=>v===null?'worn':v;
export const plain=v=>esc(v);
export const label=(x)=>`<span class="option-caption">${esc(x)}</span>`;
export const clear=(colors,names)=>colors.map(v=>v===null?'worn':names[v]).join(', ');
export const plot=(x,y,body)=>`<g transform="translate(${x} ${y})">${body}</g>`;
export const ink=['#285e61','#904424','#354d91','#86415b','#5e4a38','#38593c','#503876','#7e330c'];
export const clamp=(n,v)=>((v%n)+n)%n;
export const degree=(n,i)=>i*360/n;
export const turn=(deg,cx,cy,body)=>`<g transform="rotate(${deg} ${cx} ${cy})">${body}</g>`;
export function pins(n,active,caption){
  return svg(22*n+6,30,repeat(n,i=>dot(14+22*i,15,9,active(i)?'#29433e':'#fff1ce')),caption);
}
export function disc(values,r=87,ornament=''){
  const c=r+5;
  return svg(c*2,c*2,dot(c,c,r,'#e6c285')+dot(c,c,r-3,'#fff2d0')+dot(c,c,r/2,'#e5b568')+
    group(values,(s,i)=>print(...position(i,values.length,r*.73,c,c).map((x,j)=>x+4*j),s,11))+ornament,
    'From the top, clockwise. '+values.join(', '),'dial-figure');
}
export function ruled(title,items,fn,style=''){
  return card(title,group(items,fn),style);
}
