import {keyshop} from './keyshop.js';
import {objects} from './objects.js';
import {paper} from './paper.js';
import {logic} from './logic.js';
import {maps} from './maps.js';
import {order} from './order.js';
import {words} from './words.js';
import {numbers} from './numbers.js';
import {deal} from './deal.js';

const additions={keys:keyshop,objects,paper,logic,maps,order,words,numbers};
export function assortment(r,config,kinds,base){
  const list=Object.fromEntries(Object.entries(base).map(([k,earlier])=>[k,{...earlier,...additions[k]}]));
  return deal(config,kinds,list,r).map((mode,i)=>({mode,make:list[kinds[i]][mode],variant:r.int(0,5)}));
}
