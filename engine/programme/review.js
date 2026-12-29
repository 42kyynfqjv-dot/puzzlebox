import {names} from '../catalog.js';
import {episode} from '../third/deal.js';
import {diary} from './index.js';
import {stops} from './itinerary.js';
import {card} from './appearance.js';

// Read the public code independently of the dealer. Match the selected
// play against the printed words, not a flag supplied by the generator.
// This catches a neighbouring event, a splice between two programmes, a
// mismatched guest, and a receipt issued for food instead of its stand.
export function readDate(config){
  const code=/^([AF])[0-9A-F]{10}-([\dA-Z])([\dA-Z]{3})$/.exec(config.seed);
  const serial=code&&parseInt(code[3],36);
  const fixed=!!config.venue;
  if(config.v!=='3'||!code||fixed!==(code[1]==='F')||Math.floor(serial/3900)!==2)return;
  return {fixed,key:parseInt(code[2],36),turn:serial-7800};
}

export function review(w){
  const {setting:s,config,history:h}=w;
  const dateInfo=readDate(config),absent=!Object.hasOwn(s,'show');
  if(!dateInfo)return absent;
  const {fixed,key,turn}=dateInfo;
  // Reconstruct the ten visiting days by counting the intervening
  // assignments since the preceding repair. Never call exhibition().
  let slot,second;
  if(fixed){
    const at=step=>{
      const id=(7800+(step+3900)%3900).toString(36).toUpperCase();
      return episode({seed:config.seed.slice(0,-3)+id});
    };
    const today=at(turn);
    if(['repair','witness'].includes(today))return absent;
    if(['office','staff'].includes(today)?s.mission:s.story!==today)return false;
    let before=turn-1,count=0;
    for(;before>turn-12;before--){
      const previous=at(before);
      if(previous==='repair')break;
      if(previous!=='witness')count++;
    }
    if(before<=turn-12||count>9)return false;
    const lap=Math.floor(((before+3900+key)%3900)/12);
    slot=(2*key+lap+count)%5;
    second=(count>=5)!==Boolean(key%2);
  }else{
    // A reverse tour goes backwards from the end of the schedule.
    const date=key%2?key+3899-turn:key+turn;
    const visit=stops[date%39];
    if(!visit)return absent&&['repair','witness'].includes(s.story);
    const [kind,base]=visit;
    if(kind==='office'||kind==='staff'){
      if(s.mission)return false;
    }else if(s.story!==kind)return false;
    slot=(date+base)%5;
    second=Math.floor((date+base)/5)%2===1;
  }
  const event=diary(s.venue.id,second)[slot];
  if(!s.show||JSON.stringify(s.show)!==JSON.stringify(event))return false;
  const printed=card(s.story,slot);
  if(s.title!==printed.title||h.ending.title!==s.title||h.ending.returnText!==s.returnText)return false;
  const {piece,occasion,coda,stand}=event;
  if(!s.intro.includes(occasion)||!s.intro.includes(piece)||s.intro.includes(coda)||
      (s.mission&&s.intro.toLowerCase().includes(s.mission.object.toLowerCase())))return false;
  if(s.story==='miniature'&&s.mission?.object!=='tiny replica of the '+piece)return false;
  if(s.story==='loan'&&s.intro.includes('display stand for the ')!==stand)return false;
  if(s.story==='voucher'&&!s.intro.includes(event.order))return false;
  const loan=stand?'display stand for the '+piece:piece;
  const read=(line,name)=>line.replaceAll('%name',name).replaceAll('%day',occasion)
    .replaceAll('%piece',piece).replaceAll('%loan',loan).replaceAll('%order',event.order);
  const agrees=name=>read(printed.scene,name)===s.intro&&read(printed.after,name)===s.returnText;
  if(s.story!=='medal')return agrees('');
  const working=new Set([s.courier,...s.people.map(p=>p.name),...h.events.map(e=>e.actor)]);
  return names.some(name=>!working.has(name)&&agrees(name));
}
