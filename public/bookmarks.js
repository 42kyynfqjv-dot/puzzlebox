// The second edition understands only the unqualified keys. Giving new
// cases their own namespace keeps a rollback from discarding their bookmark.
// A tab is temporary. Only an explicit save may create a persistent slot.
const name=(tab,edition)=>'puzzle:'+(tab?'tab':'bookmark')+(edition===3?':3':'');
const version=game=>game.config.v==='3'?3:2;
const valid=s=>typeof s==='string'&&/^[A-Za-z0-9_-]{32}$/.test(s);
export function bookmarks(browser=globalThis){
  let active=null,available=false;
  const read=(tab,edition)=>{
    try{
      const id=browser[tab?'sessionStorage':'localStorage'].getItem(name(tab,edition));
      if(valid(id))return {id,edition};
    }catch{}
  };
  active=read(true,3)||read(true,2);
  try{
    const storage=browser.localStorage;
    storage.setItem('puzzle:check','1');storage.removeItem('puzzle:check');
    available=true;
  }catch{}
  function list(){
    const rows=[];
    for(const edition of [3,2]){
      const entry=read(false,edition);
      if(entry)rows.push({...entry,label:edition===3?'Third edition':'Earlier edition'});
    }
    if(active&&!rows.some(row=>row.id===active.id))rows.unshift({...active,label:'This tab'});
    return rows;
  }
  function save(game,id,starting){
    if(!valid(id))throw Error('Invalid game session');
    const edition=version(game);
    active={id,edition};
    try{
      const tab=browser.sessionStorage;
      tab.setItem(name(true,edition),id);
      tab.removeItem(name(true,edition===3?2:3));
    }catch{}
    if(!game.remember||!starting)return true;
    try{browser.localStorage.setItem(name(false,edition),id);return true;}
    catch{return false;}
  }
  function discard(id){
    if(active?.id===id)active=null;
    for(const tab of [true,false])for(const edition of [2,3]){
      try{
        const storage=browser[tab?'sessionStorage':'localStorage'],key=name(tab,edition);
        if(storage.getItem(key)===id)storage.removeItem(key);
      }catch{}
    }
  }
  return {available,list,save,discard};
}
