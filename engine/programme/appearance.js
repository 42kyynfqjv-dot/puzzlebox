import artists from './artists.js';
import desks from './desks.js';

// There are no procedural word substitutions beyond the public facts of
// this assignment. Keep each short setup and payoff together as one unit.
const plays=new Map();
for(const text of [artists,desks]){
  for(const row of text.trim().split('\n')){
    const [story,title,hook,scene,after,...more]=row.split('|');
    if(!story||more.length||!title||!hook||!scene||!after)throw Error('Incomplete programme card');
    if(!plays.has(story))plays.set(story,[]);
    plays.get(story).push(Object.freeze({title,hook,scene,after}));
  }
}
for(const [story,list] of plays){
  if(list.length!==5)throw Error('Incomplete appearances for '+story);
  Object.freeze(list);
}
export function card(story,slot){return plays.get(story)[slot];}

export function appearance(story,show,name){
  const {piece,occasion:day,slot,stand}=show;
  const {title,scene,after}=card(story,slot);
  const words={piece,day,order:show.order,loan:(stand?'display stand for the ':'')+piece,name};
  const insert=line=>line.replace(/%([a-z]+)/g,(_,key)=>{
    if(!Object.hasOwn(words,key)||!words[key])throw Error('Missing detail for '+story);
    return words[key];
  });
  return {title,scene:insert(scene),after:insert(after)};
}
