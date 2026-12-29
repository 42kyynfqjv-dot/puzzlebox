import {diary} from './index.js';
import {card} from './appearance.js';

// Read the public code independently of the dealer. Match the selected
// play against the printed words, not a flag supplied by the generator.
// This catches a neighbouring event, a splice between two programmes, a
// mismatched guest, and a receipt issued for food instead of its stand.
export function review(w){
  const {setting:s,config,history:h}=w;
  const code=/^F[0-9A-F]{10}-([\dA-Z])([\dA-Z]{3})$/.exec(config.seed);
  const serial=code&&parseInt(code[2],36);
  if(config.v!=='3'||!config.venue||!code||Math.floor(serial/3900)!==2||
      ['repair','witness'].includes(s.story))return !Object.hasOwn(s,'show');
  const slot=(serial+parseInt(code[1],36))%5;
  const event=diary(config.venue)[slot];
  if(!s.show||JSON.stringify(s.show)!==JSON.stringify(event))return false;
  const printed=card(s.story,slot);
  if(s.title!==printed.title||h.ending.title!==s.title||h.ending.returnText!==s.returnText)return false;
  const {piece,occasion,coda,stand}=event;
  if(!s.intro.includes(occasion)||!s.intro.includes(piece)||s.intro.includes(coda)||
      (s.mission&&s.intro.toLowerCase().includes(s.mission.object.toLowerCase())))return false;
  if(s.story==='miniature'&&s.mission?.object!=='tiny replica of the '+piece)return false;
  if(s.story==='loan'&&s.intro.includes('display stand for the ')!==stand)return false;
  const loan=stand?'display stand for the '+piece:piece;
  const read=(line,name)=>line.replaceAll('%name',name).replaceAll('%day',occasion)
    .replaceAll('%piece',piece).replaceAll('%loan',loan);
  return s.people.some(({name})=>read(printed.scene,name)===s.intro&&read(printed.after,name)===s.returnText);
}
