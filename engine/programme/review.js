import {diary} from './index.js';
import {stops} from './itinerary.js';
import {card} from './appearance.js';

// Read the public code independently of the dealer. Match the selected
// play against the printed words, not a flag supplied by the generator.
// This catches a neighbouring event, a splice between two programmes, a
// mismatched guest, and a receipt issued for food instead of its stand.
export function review(w){
  const {setting:s,config,history:h}=w;
  const code=/^([AF])[0-9A-F]{10}-([\dA-Z])([\dA-Z]{3})$/.exec(config.seed);
  const serial=code&&parseInt(code[3],36);
  const fixed=!!config.venue,absent=!Object.hasOwn(s,'show');
  if(config.v!=='3'||!code||fixed!==(code[1]==='F')||Math.floor(serial/3900)!==2)return absent;
  const key=parseInt(code[2],36),turn=serial-7800;
  let slot=(turn+key)%5;
  if(!fixed){
    // A reverse tour goes backwards from the end of the schedule.
    const date=key%2?key+3899-turn:key+turn;
    const visit=stops[date%39];
    if(!visit)return absent&&['repair','witness'].includes(s.story);
    const [kind,base]=visit;
    if(kind==='office'||kind==='staff'){
      if(s.mission)return false;
    }else if(s.story!==kind)return false;
    slot=(date+base)%5;
  }else if(['repair','witness'].includes(s.story))return absent;
  const event=diary(s.venue.id)[slot];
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
