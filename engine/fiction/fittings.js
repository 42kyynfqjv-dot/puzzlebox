import {desks} from '../second/handling.js';
import {counter} from '../third/service.js';

// A fixture may have been moved since the transaction. Give the player
// something physical to inspect. A place card wallet can travel from a
// staff supper. It need not imply a dining table in the ice store.
// These captions describe only the object already in the player's hands.
export const fittings=new Map([
  ['table','A folding wallet stamped “Staff meals”. Beneath each place card is a narrow envelope bearing the same name.'],
  ['skyline','A surveyor’s case opens flat. Little roof blocks stand on a street plan fitted into the lid.'],
  ['alley','A delivery crew’s model yard. Small paving stones sit in a sand tray beside a barrow the size of a thimble.'],
  ['drains','A water inspector’s sample in a waterproof folder. Channels fan out beneath a thin brass cover.'],
  ['awning','A sketch for the summer awnings is pinned to a board. Pinheads stand proud of the little paved squares.'],
  ['banquette','A joiner’s travelling sample. A little bench made of card rests among the cuttings on a scale drawing.'],
  ['crossing','A postbag flap folds back to show a map of the delivery rounds. Two pencils have left coloured dots in the margin.'],
  ['cordial','A little glass dispenser on the staff refreshments trolley. Juice still clings to the glass above the tap.'],
  ['tesserae','A sample from a tiler’s travelling case. The tiles sit neatly around the edge of a small plinth.'],
  ['interchange','A dispatch clerk’s model sorting yard. Little carriages stand in parallel lanes, each just wide enough for a rolled slip.'],
  ['sweep','A floor polisher’s sample board. A tiny filing cupboard on wheels stands on the freshly polished squares.'],
  ['pulleys','The desk has a hoist for bundles of paper. A loose belt rests on each spindle.'],
  ['barrel','A cylinder in the returns register. A row of little tabs brushes the metal as it turns.'],
  ['hoppers','A little press for copying forms. A shallow tray on either side carries the same maker’s mark.'],
  ['rails','A flat iron rail runs along each channel of a clerk’s rolling file. Old ink has dried in the grooves.'],
  ['grilles','A counter lift for signed papers. Slotted plates sit above a platform barely wider than a postcard.'],
  ['paddles','A folding signal box the size of a book. Dark and light shutters move behind the little windows.'],
  ['threadpath','A frame for pulling messages across a counter. Silk cords run under the edges of two metal plates.'],
  ['lantern','A portable lamp for showing pictures on a wall. Two narrow slots are cut into the housing.'],
  ['mirrors','A photographer’s light table, packed into a shallow case. Narrow shutters run along all four edges.'],
  ['flags','A pocket guide to signals. Tiny printed figures hold flags above the page. A corner is soft with use.'],
  ['weave','A hand loom for making labels. Thin bands of silk are embroidered with letters small enough to fit on a cuff.'],
  ['ribboncut','A folding table from the wrapping counter. A narrow measuring tape runs along its edge.'],
  ['carriage','The typing case has a worn leather handle. Inside, the keys sit a little to one side.'],
  ['proof','A proof sheet from the printer, rolled up for delivery. The corner of a piece of type is almost worn away.'],
  ['gearing','An inspector’s test counter fits inside a wooden case. Small circles are traced in machine oil.'],
  ['crews','A folded plan of the work benches. A few initials have rubbed away along the creases.'],
  ['photoqueue','A group photograph in a card sleeve. A pale spot on the print has spread across a face.'],
  ['carousel','A cloakroom ticket rack on a rotating base. A ring of metal hooks runs past a little pointer.'],
  ['docket','A dispatch case has canvas pockets for yesterday’s mailbag tickets. Each tab bears the starting stamp of a round.']
]);

// Preserve extra observations (including the shelf, if present). No
// caller receives a fixture name, code, comparison rule or item pairing.
export function counterView(session,game){
  const f=game.focus;
  if(!f||game.config.v!=='3'||(!f.cut&&!f.board))return game;
  const index=session.world.puzzles.findIndex(p=>p.id===session.focus);
  if(index<0)return game;
  const mode=session.world.history.events[index].work.mode;
  const text=fittings.get(mode);
  if(!text)return game;
  const original=counter(mode,desks).appearance;
  const observed=f.board?f.board.inscription:f.detail;
  if(!observed?.startsWith(original))throw Error('Unexpected surface on '+mode);
  const detail=text+observed.slice(original.length);
  const focus=f.board?{...f,board:{...f.board,inscription:detail}}:{...f,detail};
  return {...game,focus};
}
