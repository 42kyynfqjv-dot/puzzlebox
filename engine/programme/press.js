import {ring} from '../fiction/burin.js';

// @x,y,r or @x,y,rx,ry gives a small roundel. Expand it once, on
// startup. Each drawing travels in the final response for its own show.
function expand(path){
  const d=path.replace(/@[\d.,]+/g,mark=>{
    const parts=mark.slice(1).split(',').map(Number);
    if(parts.length<3||parts.length>4||!parts.every(n=>n>0&&n<64))throw Error('Invalid roundel');
    return ring(...parts);
  });
  if(!/^M[0-9MmLlHhVvZzQqTtAaCsSc,. -]+$/.test(d)||d.length>1300)throw Error('Invalid drawing');
  return d;
}

export function press(sheets){
  const plates=new Map();
  for(const sheet of sheets){
    const rows=sheet.trim().split('\n');
    if(rows.length!==50)throw Error('Incomplete set of drawings');
    for(const row of rows){
      const [subject,...layers]=row.split('|');
      if(!subject||plates.has(subject)||layers.length!==3)throw Error('Invalid plate for '+subject);
      plates.set(subject,Object.freeze(layers.map(expand)));
    }
  }
  return subject=>{
    if(!plates.has(subject))throw Error('No drawing for '+subject);
    return plates.get(subject);
  };
}
