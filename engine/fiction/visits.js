// Travelling events. Where a pictured subject varies by location,
// show the reverse, fastening or mounting instead of inventing a subject.
import {p,line,hatch,shine,rect,dot,pin,hole,loop,row,star,cord} from './burin.js';

export const visits={
  camera:[
    ...cord('M15 38Q-1 49 18 71T51 79','silver'),rect('dark',20,27,59,45,11),
    rect('steel',54,19,17,18,4),rect('grey',44,67,12,13,3),dot('ochre',48,47,26),
    dot('ivory',48,44,24),...row(8,i=>hole(Math.round(48+18*Math.sin(i*.7854)),Math.round(44+18*Math.cos(i*.7854)),1.6)),
    line('M39 32L48 44 62 41'),pin(48,44),rect('red',72,39,12,17,3),
    shine('M21 31L26 31M58 22H64M34 58L38 61')],
  capsule:[
    rect('wood',20,15,60,41,6),rect('green',26,20,48,30,3),rect('gold',44,13,12,9,3),
    star(50,34,11,'foil'),p('wood','M20 50H80L88 63 84 79H16L12 63Z'),
    p('dust','M20 48H80L88 64H12Z'),p('green','M26 52H74L78 61H21Z'),
    p('cream','M25 56L32 38 60 44 55 60Z'),line('M32 38L45 53 60 44'),
    rect('gold',44,62,12,13,2),pin(50,69),shine('M20 67H39M63 67H76')],
  lantern:[
    p('wood','M11 32L74 16 87 67 25 83Z'),p('ochre','M9 28L72 12 85 63 23 79Z'),
    p('teal','M18 34L68 21 77 57 27 70Z'),dot('gold',47,45,17),dot('foil',47,45,11),
    pin(17,32),pin(77,60),shine('M23 49L43 27M39 55L62 25M49 55L63 38M63 54L71 45')],
  medal:[
    p('plum','M26 12H74V35L50 49 26 35Z'),p('gold','M32 12H39V43L32 39ZM61 12H68V39L61 43Z'),
    rect('gold',24,9,52,8,4),loop('ochre',50,39,9,4),dot('brown',50,65,26),dot('gold',50,61,26),
    dot('foil',50,61,21),star(50,61,16,'green'),pin(50,60),shine('M31 51L36 47M31 13H56')],
  pressing:[
    p('black','M13 50L56 36 85 50 80 65 40 81 14 71Z'),p('wood','M13 41L56 28 85 43 80 59 40 75 14 65Z'),
    p('clay','M13 41L56 28 85 43 40 58Z'),p('brown','M29 38L38 18 67 22 71 40 59 45 55 33 42 30 39 43Z'),
    line('M40 58V74M40 24L62 28'),shine('M24 41L29 40M46 59L74 49M39 21L60 24')],
  miniature:[
    // Wicker travelling basket with the invitation tucked under its handle.
    loop('ochre',50,44,30,5,31),
    p('gold','M13 43H87L76 79H24Z'),...row(4,i=>line(`M${18+i*2} ${52+7*i}h${64-4*i}`)),
    ...row(7,i=>hatch(`M${22+i*9} 46L${31+i*6} 77`)),
    rect('clay',12,37,76,10,4),p('cream','M35 45L66 33 75 57 44 70Z'),
    line('M35 45L56 54 66 33M44 69L53 53M75 56L58 48'),dot('red',56,53,5),shine('M24 35L27 28M16 40H37')],
  curtain:[
    rect('wood',10,25,80,9,4),rect('gold',32,21,36,16,4),
    ...row(2,i=>[dot('grey',34+32*i,29,12),dot('foil',34+32*i,28,9),hole(34+32*i,28)]).flat(),
    p('plum','M25 38L44 40 37 81 15 70ZM56 40L75 38 85 70 63 81Z'),
    ...row(2,i=>loop('gold',34+32*i,41,8,4)),p('engrave','M27 49L20 70M33 50L29 75M40 48L34 79M60 50L66 77M65 50L75 72M72 48L80 70')],
  photograph:[
    rect('dark',8,23,84,56,4),rect('dust',15,29,70,44),rect('wood',38,29,26,34),
    rect('grey',22,62,56,8),p('steel','M30 56H71V64H44L39 61 35 64H30Z'),
    line('M15 37H38M64 37H85M14 46H38M64 46H85M49 29V56M26 29V37M74 37V46'),pin(59,45),
    p('ivory','M11 26H24L11 39ZM76 26H89V39ZM11 61L24 76H11ZM89 61V76H76Z')]
};
