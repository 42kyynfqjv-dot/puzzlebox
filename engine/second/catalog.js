import {places} from './places.js';

// Prefixes of each footprint are connected so short visits work in the same building.
export const plans={
  wing:['010','110','210','200','100','000'],fork:['110','210','100','120','010','020'],
  pier:['000','010','020','120','110','100'],arch:['010','000','100','200','210','220'],
  court:['110','010','000','100','210','200'],tower:['000','010','011','001','101','111'],
  stair:['000','100','101','201','110','111'],loft:['100','000','010','110','111','011']
};
const types={s:'store',d:'study',g:'glass',h:'hearth',w:'workshop'};
function parse(row,family) {
  const [id,name,locale,plan,entry,quarters,people,piece,occasion,coda,exhibit,detail,job,stock,sense]=row.split('|');
  const rooms=quarters.split(',').map(x=>({name:x.slice(1),interior:types[x[0]]}));
  return {id,name,locale,plan,family,entry,rooms,staff:people.split(','),piece,occasion,coda,exhibit,detail,job,stock,sense};
}
export const venues=Object.entries(places).flatMap(([family,rows])=>rows.trim().split('\n').map(x=>parse(x,family)));
export const venueById=new Map(venues.map(v=>[v.id,v]));
export const atlas=venues.map(({id,name,locale,family})=>({id,name,locale,family}));
