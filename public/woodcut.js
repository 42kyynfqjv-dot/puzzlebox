// The newspaper uses three passes on the same piece of stock. Keep all
// markup local. An older page or a damaged image can omit the illustration.
export function woodcut(art){
  if(!Array.isArray(art)||art.length!==3)return '';
  for(const path of art)if(typeof path!=='string'||path.length>1300||
    !/^M[0-9MmLlHhVvZzQqTtAaCsSc,. -]+$/.test(path))return '';
  const [edge,line,shade]=art;
  return `<svg class="woodcut" aria-hidden="true" viewBox="0 0 64 56" stroke="#333933" stroke-linejoin="round" stroke-linecap="round">
    <path d="${edge}" fill="#e4dfcc" stroke-width="1.8"/>
    <path d="${line}" fill="none" stroke-width="1.2"/>
    <path d="${shade}" fill="#333933" stroke-width=".65"/>
  </svg>`;
}
