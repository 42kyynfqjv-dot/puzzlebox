import {orderFor} from './orders.js';
import {bookings} from './encore.js';
import {venues,venueById} from '../second/catalog.js';
import crossing from './crossing.js';
import waterfront from './waterfront.js';
import stage from './stage.js';
import gardens from './gardens.js';
import making from './making.js';
import hospitality from './hospitality.js';
import collections from './collections.js';
import science from './science.js';
import market from './market.js';
import civic from './civic.js';

// Keep the venue immutable. An event has its own centrepiece and moment
// in the local paper, even if the building has another permanent exhibit.
// The five edible sculptures borrow a plinth, not the food itself.
const plinths=new Set(['gingerbread town hall','braided dough crown','chocolate clock tower',
  'sugar lighthouse','butter sculptor’s cottage']);
const rows=new Map(venues.map(v=>[v.id,[]]));
const repeat=new Map(venues.map(v=>[v.id,[]]));
const material={crossing,waterfront,stage,gardens,making,hospitality,collections,science,market,civic};
for(const [family,script] of Object.entries(material)){
  const second=bookings(family);
  for(const line of script.trim().split('\n')){
    const [id,piece,occasion,coda,...extra]=line.split('|');
    if(venueById.get(id)?.family!==family||extra.length||!piece||!occasion?.startsWith('the ')||!coda)
      throw Error('Incomplete local programme in '+family);
    const list=rows.get(id);
    const revisit=second.get(piece),slot=list.length,stand=plinths.has(piece),order=orderFor(piece);
    if(!revisit||revisit.occasion===occasion||revisit.coda===coda)throw Error('Mismatched return for '+piece);
    second.delete(piece);
    list.push(Object.freeze({piece,occasion,coda,slot,stand,order}));
    repeat.get(id).push(Object.freeze({piece,...revisit,slot,stand,order}));
  }
}
for(const [id,list] of rows){
  if(list.length!==5)throw Error('Missing appearance at '+id);
  Object.freeze(list);
  Object.freeze(repeat.get(id));
}
export function diary(id,second=false){return (second?repeat:rows).get(id);}
