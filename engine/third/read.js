import {readKeys} from './read-keys.js';
import {readObjects} from './read-objects.js';
import {readPaper} from './read-paper.js';
import {readLogic} from './read-logic.js';
import {readMaps} from './read-maps.js';
import {readOrder} from './read-order.js';
import {readWords} from './read-words.js';
import {readNumbers} from './read-numbers.js';

// The evaluator owns the list. No import from builders or their answer keys.
const categories={
  keys:['pins aperture floret ringline boltbank keytrail keywheel',readKeys],
  objects:['lookingglass lining powder lantern compass threadpath shifted',readObjects],
  paper:['folios overprint cyanotype binding insets flipbook washes',readPaper],
  logic:['photoqueue badges shifts crews routing counterfoils testimony parcels',readLogic],
  maps:['skyline mirrors compassrose alley drains awning banquette crossing',readMaps],
  order:['pulleys barrel hoppers rails paddles grilles carousel interchange',readOrder],
  words:['proof cancellation flags weave carriage compounds punchcard',readWords],
  numbers:['cordial connections gearing tesserae till ribboncut reminders',readNumbers]
};
const handles=new Map();
for(const [kind,[names,read]] of Object.entries(categories)){
  for(const name of names.split(' ')){
    if(handles.has(name))throw Error('Duplicate evidence reader');
    handles.set(name,{kind,read});
  }
}
export const kindOf=mode=>handles.get(mode)?.kind;
export const readField=board=>handles.get(board.mode).read(board);
