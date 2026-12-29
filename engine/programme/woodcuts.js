import {press} from './press.js';
import stage from './prints/stage.js';
import crossing from './prints/crossing.js';
import waterfront from './prints/waterfront.js';
import gardens from './prints/gardens.js';
import making from './prints/making.js';
import hospitality from './prints/hospitality.js';
import collections from './prints/collections.js';
import science from './prints/science.js';
import market from './prints/market.js';
import civic from './prints/civic.js';

// Index by the object on the bill, never by room, role or random draw.
// Both engagements of a piece use the same plate and different copy.
export const engraving=press([
  stage,crossing,waterfront,gardens,making,
  hospitality,collections,science,market,civic
]);
