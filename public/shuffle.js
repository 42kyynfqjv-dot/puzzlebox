// Keep one small position in a rotating selection. No completed puzzles,
// seeds, save keys, locations, profile or player identity are stored here.
// Only blank requests from this device advance it. A shared code stands alone.
const memoryKey='puzzle:variety';
const width=3900;  // common multiple of 100 places, 12 situations and 13 rules
let fallback='';
export function nextRoll(fixed=false,env=globalThis){
  const raw=env.crypto.getRandomValues(new Uint8Array(8));
  let marker=fallback;
  try{marker=env.localStorage.getItem(memoryKey)||'';}catch{}
  let shuffle,step;
  if(/^[0-9A-Z]{4}$/.test(marker||'')){
    shuffle=marker.slice(0,1);
    step=parseInt(marker.slice(1),36)%width;
  }else{
    shuffle=(raw[0]%36).toString(36).toUpperCase();
    step=(raw[1]*256+raw[2])%width;
  }
  const serial=x=>x.toString(36).padStart(3,'0').toUpperCase();
  const fresh=[...raw.slice(3)].map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();
  // The second band has rotating dialogue. A third band adds a calendar
  // of changing exhibits for freshly generated cases at a pinned site.
  const seed=(fixed?'F':'A')+fresh+'-'+shuffle+serial(step+width*(fixed?2:1));
  fallback=shuffle+serial((step+1)%width);
  try{env.localStorage.setItem(memoryKey,fallback);}catch{}
  return seed;
}
