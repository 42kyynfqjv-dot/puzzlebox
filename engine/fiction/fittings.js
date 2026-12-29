import {localSurface} from './models.js';
import {desks} from '../second/handling.js';
import {counter} from '../third/service.js';

// A fixture may have been moved since the transaction. Give the player
// something physical to inspect. A place card wallet can travel from a
// staff supper. It need not imply a dining table in the ice store.
// These captions describe only the object already in the player's hands.
export const fittings=new Map([
  ['table','A folding wallet stamped “Staff meals”. Beneath each place card is a narrow envelope bearing the same name.'],
  ['trail','The survey book lies open at an old floor plan of this room. The furniture has moved. A few boards still have small brass finger holes.'],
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

// The model is small. The paperwork stays in the full-sized tray,
// portfolio or letter clip associated with it. The clerk's writing
// surface is distinct from the document that was travelling.
const unfastened={
  carousel:'The last ticket clip falls into the tray.',
  alley:'The barrow nudges the gate. A shallow drawer opens under the cobbles.',
  sweep:'The cupboard rolls clear of a flap in the baseboard.',
  interchange:'The last wagon draws a clip out from under the tracks.',
  skyline:'The lid fits over the roofs. There’s a pocket in the felt.',
  relay:'The cage rises level with the hatch.',
  tubes:'The capsule arrives with a soft pop.',
  docket:'The canvas pocket slips out of its slot.',
  split:'The blades turn together. A clip springs free inside the door.',
  ring:'The weight of the keys tips the rail forward, exposing a pocket.',
  sight:'A square drawer slides out beneath the picture stamps.'
};

function released(version,event,base,description){
  const {record,actor,work}=event;
  const first=unfastened[work.mode];
  if(!first||!description?.startsWith(base.opens)||(version==='2'&&work.mode==='sweep'))return;
  // Keep the actual storage description, staff pass and final action.
  if(work.pass||work.final)return first+description.slice(base.opens.length);
  const n=work.outbox.length;
  if(!record||!actor||n<1||n>3)return;
  const slip=actor+'’s '+record;
  const count=['','One return slip','Two return slips','Three return slips'][n];
  if(record==='receipt')return first+' '+count+(n===1?' bears ':' bear ')+actor+'’s initials.';
  // A wax cast or a cloth sample can sit with a receipt, never fold round one.
  const flexible=/sheet|offcut|sketch|margin|copy|counterfoil|order|time slip|docket|booklet/.test(record);
  if(n>1&&flexible)return first+' '+slip+' is folded round '+(n===2?'two':'three')+' receipts.';
  if(n>1)return first+' '+count+' lie beside '+slip+'.';
  if(!flexible)return first+' A return slip lies beside '+slip+'.';
  if(work.mode==='tubes'||work.mode==='interchange')return first+' A receipt uncurls with '+slip+'.';
  if(work.mode==='docket'||work.mode==='alley')return first+' A return slip is tucked under '+slip+'.';
  return first+' A receipt is pinned to '+slip+'.';
}

// Preserve extra observations (including the shelf, if present). No
// caller receives a fixture name, code, comparison rule or item pairing.
export function counterView(session,game){
  const f=game.focus;
  const v=game.config.v;
  if(!f||v==='1'||(!f.cut&&!f.board&&!f.leaf))return game;
  const index=session.world.puzzles.findIndex(p=>p.id===session.focus);
  if(index<0)return game;
  const event=session.world.history.events[index];
  if(!event.work)return game;
  const {mode}=event.work;
  const base=v==='3'?counter(mode,desks):desks.get(mode);
  if(!base)return game;
  if(f.leaf){
    const detail=released(v,event,base,f.detail);
    return detail?{...game,focus:{...f,detail}}:game;
  }
  const venue=session.world.setting?.venue;
  const model=session.world.setting?.show&&mode==='drains'?
    'A brass working model of the gutters over the entrance. Rain channels run beneath a clear plate in an oilskin folder.':'';
  const text=model|| (mode==='trail'?fittings.get(mode):v==='3'?localSurface(venue,mode)||fittings.get(mode):
    venue?.id==='mill'&&['docket','sight','split'].includes(mode)?localSurface(venue,mode):undefined);
  if(!text)return game;
  const original=base.appearance;
  const observed=f.board?f.board.inscription:f.detail;
  if(!observed?.startsWith(original))throw Error('Unexpected surface on '+mode);
  const detail=text+observed.slice(original.length);
  const focus=f.board?{...f,board:{...f.board,inscription:detail}}:{...f,detail};
  return {...game,focus};
}
