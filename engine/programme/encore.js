import stage from './encore/stage.js';
import crossing from './encore/crossing.js';
import waterfront from './encore/waterfront.js';
import gardens from './encore/gardens.js';
import making from './encore/making.js';
import hospitality from './encore/hospitality.js';
import collections from './encore/collections.js';
import science from './encore/science.js';
import market from './encore/market.js';
import civic from './encore/civic.js';

// Index by object, so editing one list never silently changes an unrelated
// object's second engagement. There are five objects at each address.
const returns={stage,crossing,waterfront,gardens,making,hospitality,collections,science,market,civic};
export function bookings(family){
  const map=new Map();
  for(const line of returns[family].split('\n')){
    const [piece,occasion,coda,...extra]=line.split('|');
    if(!piece||map.has(piece)||!occasion?.startsWith('the ')||!coda||extra.length)
      throw Error('Invalid return at '+family);
    map.set(piece,{occasion,coda});
  }
  if(map.size!==50)throw Error('Missing return at '+family);
  return map;
}
