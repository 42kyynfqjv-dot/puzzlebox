import {venueById} from './second/catalog.js';
export const KINDS = {
  keys: 'Keys & locks', objects: 'Hidden objects', paper: 'Torn papers',
  logic: 'Deduction', maps: 'Floor plans', order: 'Mechanisms',
  words: 'Ciphers', numbers: 'Numbers'
};
export const LEVELS = ['gentle','classic','expert'];
export const LENGTHS = { short: 3, regular: 6, long: 10 };
export const VERSION = '1';
export class UserError extends Error {
  constructor(message, status=400) { super(message); this.status = status; }
}
export function normalize(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) throw new UserError('Choose your case settings.');
  const {kinds, level, length, seed, v=VERSION} = o;
  if (v !== VERSION && v !== '2' && v !== '3') throw new UserError('That case was made with a different edition.');
  if (!Array.isArray(kinds) || !kinds.length || kinds.length > 8 ||
      kinds.some(k => typeof k !== 'string' || !Object.hasOwn(KINDS,k)) ||
      new Set(kinds).size !== kinds.length) throw new UserError('Choose at least one puzzle type.');
  if (!LEVELS.includes(level) || typeof length !== 'string' || !Object.hasOwn(LENGTHS,length))
    throw new UserError('Choose a difficulty and length.');
  if (typeof seed !== 'string' || !/^[A-Za-z0-9_-]{1,32}$/.test(seed))
    throw new UserError('Use 1–32 letters, numbers, dashes or underscores for the seed.');
  if(o.venue!==undefined&&(v==='1'||typeof o.venue!=='string'||!venueById.has(o.venue)))
    throw new UserError('That location is not available.');
  return {v, ...(o.venue?{venue:o.venue}:{}), kinds: Object.keys(KINDS).filter(k => kinds.includes(k)), level, length, seed: seed.toUpperCase()};
}
export const count = cfg => Math.max(cfg.kinds.length,LENGTHS[cfg.length]);
export const streamKey = cfg => [cfg.v, cfg.seed, cfg.kinds.join('.'), cfg.level, cfg.length].join('/');
