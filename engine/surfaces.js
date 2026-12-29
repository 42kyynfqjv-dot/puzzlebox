import {fieldFace} from './third/tables.js';
import {random,range} from './random.js';
import {venueById} from './second/catalog.js';

// These labels describe objects in view, before the player has any idea of
// their function. The modes and the station's evidence stay on the server.
const objects={
  imprint:['case','Banded case','A brass keyhole sits inside a ring of fine scratches.'],
  register:['cabinet','Oak cabinet','The door has an old lock. There are scraps of ribbon in the hinge.'],
  ring:['rail','Hook rail','White outlines remain on the timber behind the hooks.'],
  cupboard:['cabinet','Narrow drawers','There are flowers engraved on the little brass plates.'],
  split:['case','Layered lock','Two thin slits run alongside each other.'],
  ward:['cabinet','Steel doors','Each keyhole has one small pin high inside it.'],
  hollow:['rail','Oak panels','A line of panels runs along the wall.'],
  dust:['case','Bookends','The bases are covered in a film of dust.'],
  toolkit:['case','Lined box','The lining stops just short of the front edge.'],
  slide:['tray','Shallow tray','The brass runners cross one another.'],
  rake:['rail','Lacquered wood','The lacquer changes in the light.'],
  slider:['case','Inlaid lid','Little squares of wood run in a shallow lip.'],
  tear:['paper','Blotting pad','Torn fibres cling to the leather corners.'],
  carbon:['book','Copy pad','Carbon smudges have bled through a few pages.'],
  patch:['paper','Letter rack','The wire has caught a fringe of torn paper.'],
  postcard:['tray','Card mount','Small triangular pockets sit in each corner.'],
  panorama:['rail','Wide frame','The mount holds a line of tarnished silver clips.'],
  fold:['paper','Letter press','Fine dents in the plate sit just below the punch.'],
  alibi:['book','Visitor book','There is a smudge on the line for a witness.'],
  roster:['paper','Clipboard','The pencil hangs from a short string.'],
  dispute:['book','Bound statements','Someone has put a question mark beside the signature.'],
  hooks:['rail','Coat pegs','The pegs have tiny enamelled caps.'],
  table:['tray','Place settings','A round tray holds a stack of place cards.'],
  missing:['paper','Plan chest','The flat drawer has a stiff wooden catch.'],
  trail:['book','Survey book','A pencil is tied to the spine with string.'],
  sight:['tray','Photo corners','A strip of black paper holds the curled edges flat.'],
  sweep:['rail','Floor polish','A brush rests across a tin of varnish.'],
  docket:['paper','Dispatch desk','An empty stamp pad sits in a very shallow well.'],
  porter:['paper','Desk calendar','A page curls over a pair of metal rings.'],
  latches:['cabinet','Shutters','The row of little bolts moves with a soft clatter.'],
  relay:['gear','Brass housing','A bare spindle turns inside the casing.'],
  tubes:['gear','Copper tubes','The brass sender has a felt pad under its cap.'],
  procedure:['gear','Folding frame','The raised levers spring back under your hand.'],
  braid:['gear','Threaded frame','Cords disappear into a narrow slot.'],
  sorter:['gear','Enamel chute','A small lever swings between two brass stops.'],
  acrostic:['cabinet','File drawer','Someone has rubbed the lettering off the index tab.'],
  stencil:['tray','Copper frame','There is a small nick at the top left.'],
  telegram:['book','Wire book','A curl of telegraph tape peeks from the binding.'],
  wheel:['gear','Brass dial','Two alphabets run round the rim.'],
  ribbon:['rail','Thread card','A brass eyelet catches a short length of thread.'],
  typecase:['tray','Type drawer','There are little ornaments on the dividers.'],
  ledger:['book','Green ledger','The total is rubbed out.'],
  weigh:['gear','Postal scale','The pointer settles just above the brass stop.'],
  freight:['book','Dispatch book','A greasy thumbprint covers the last column.'],
  clockwork:['gear','Time clock','The rollers turn when you lean on the handle.'],
  scale:['gear','Pan balance','The pans are level when empty.'],
  postage:['tray','Stamp box','Small dividers keep the loose stamps upright.'],
  credit:['book','Guest book','The dedication has space for two signatures.'],
  circuit:['tray','Light fittings','Small stamps are pressed into the lamp bases.'],
  chain:['paper','Loose register','The pages have come out of the binding.'],
  relief:['book','Duty book','A fresh label covers an older name.'],
  donor:['book','Loan book','The ink in the margin is faded.'],
  cabinets:['cabinet','Painted chest','The drawers are the same size.'],
  manifest:['cabinet','Locker doors','The lettering on the doors is still bright.'],
  certify:['case','Transit cases','The seals are intact.']
};

const details={
  reception:[['Counter bell','bell','A faint chime lingers inside the rim.'],['Hat stand','rail','An old felt hat hangs from the bottom peg.']],
  study:[['Inkwell','bottle','A crust of blue ink has formed around the stopper.'],['Pen tray','tray','Three nibs in a shallow groove. The middle one is worn.']],
  stores:[['Twine','spool','It smells of dry hay.'],['Packing tin','case','The tin has a lining of old newspaper.']],
  hearth:[['Teacup','cup','A single tea leaf sits under the rim.'],['Sugar jar','bottle','Stray grains shine in the light.']],
  workshop:[['Oil can','bottle','There is a bead of oil on the end of a long spout.'],['Thread spool','spool','The cotton is wound almost to the wooden centre.']],
  glass:[['Water jug','bottle','The glass bends the view of the wall behind it.'],['Potted fern','plant','Fresh green shoots curl over the soil.']]
};
// Only the wrapper is visible at first. Its wear and feel are independent
// of the paper it holds, the place it came from and the object it fits.
const loose=[
  ['paper','Folded sheet',[
    'The paper springs open at the old creases.',
    'It’s been folded so often you can see light through the creases.',
    'A corner folds back on itself. Somebody has smoothed it with a thumbnail.',
    'The outside is yellow. Inside, the paper is still a bright cream.'
  ]],
  ['paper','Paper sleeve',[
    'The opening is cut with a little half moon for a thumb.',
    'The paper is so thin you can feel the raised seam through the back.',
    'A narrow strip of gum has come loose along one side.',
    'There’s a dark smudge just where a finger fits into the notch.'
  ]],
  ['book','Slim wallet',[
    'The leather bends without a sound. The lining rustles like dry grass.',
    'A polished brass stud slips out of a very tired buttonhole.',
    'The fold in the leather has worn smooth as glass.',
    'The stitching is finer on one side. Someone has mended it by hand.'
  ]],
  ['case','Small tin',[
    'The lid comes off with a soft pop.',
    'It smells faintly of peppermint inside.',
    'The metal is cool to the touch. The rim is worn bright.',
    'The lid sticks at one corner, then gives with a click.'
  ]],
  ['paper','Waxed packet',[
    'A crumb of sealing wax comes away on your thumb.',
    'The flap lifts with a faint crackle.',
    'A broad thumbprint runs across the wax.',
    'The paper is stiff with wax. It makes a little tent when you let go.'
  ]]
];
const ink=['indigo','russet','moss','umber','slate'];
// A key profile, punch register or stitch pattern is a physical feature of
// the work. A broken sheet only ever has one counterpart. More than one
// sheet can share the same binding, seal or bank of filing pins.
function material(p,r){
  const mode=p.board.mode;
  if(fieldFace(mode)&&p.board.kind==='keys')return 'brass';
  if(['relay','tubes','wheel','ward','split','imprint','ring','register','cupboard','latches','toolkit'].includes(mode))
    return 'brass';
  if(['braid','ribbon','hooks','panorama','postcard','sight','table'].includes(mode))return 'sewn';
  if(['freight','clockwork','ledger','docket','typecase','scale','weigh','postage','stencil','sweep','sorter'].includes(mode))
    return 'punched';
  if(['credit','chain','relief','circuit','certify','donor','cabinets','manifest'].includes(mode))
    return 'wax';
  const kinds=p.need.length>1?['wax','sewn','punched']:['tear','tear','wax','sewn'];
  return r.pick(kinds);
}
function pattern(r,i,d){
  // Decodable by shape alone. Colour and marks on gentle offer redundancy.
  const edge=range(7).map(()=>r.int(0,2));
  return {ink:ink[d===0?i%ink.length:i%2],edge,...(!d?{seal:['leaf','rose','star','moon','bee','shell','kite','sun','pear','oak'][i]}:{})};
}
export function exhibits(w){
  const r=random('physical/'+w.config.seed+'/'+w.config.v);
  const aliases=r.shuffle(range(900).map(j=>'x'+(j+100)));
  const listing=new Map(),internal=new Map(),surfaces=[];
  const level=['gentle','classic','expert'].indexOf(w.config.level);
  const used=new Set(),decks=r.shuffle(range(w.puzzles.length));
  const stock=random('bindings/'+w.config.v+'/'+w.config.seed);
  const cuts=w.puzzles.map(p=>{
    const number=decks.pop();
    let line=pattern(r,number,level);
    for(let n=0;used.has(line.edge.join(''))&&n<12;n++)line=pattern(r,number,level);
    if(used.has(line.edge.join('')))throw new Error('duplicate physical profile');
    used.add(line.edge.join(''));
    return {...line,material:material(p,stock)};
  });
  const v=venueById.get(w.setting.venue.id);
  const visitor=r.int(0,w.rooms.length-1);
  const props=r.shuffle(loose);
  function insert(id,surface){
    const alias=aliases.pop();
    internal.set(alias,id);
    listing.set(id,{id:alias,...surface});
  }
  for(const a of w.rooms){
    const ids=[...a.spots],names=new Set();
    ids.forEach(id=>{
      const p=w.puzzles.find(x=>x.id===id);
      const [skin,root,detail]=p?objects[p.board.mode]||fieldFace(p.board.mode):props.pop()||r.pick(loose);
      let name=w.config.v!=='1'&&p?.board.mode==='sight'?'Flat archive':root;
      if(w.setting.show&&p?.board.mode==='drains')name='Rainwater model';
      if(names.has(name))name=root+' on the left';
      if(names.has(name))name=root+' on the right';
      const observation=p?detail:random('wrapper/'+w.config.v+'/'+w.config.seed+'/'+id).pick(detail);
      names.add(name);insert(id,{name,skin,detail:observation});
    });
    const [name,skin,detail]=a.id===visitor?[v.exhibit,'curio',v.detail]:r.pick(details[a.look]);
    const key='prop'+a.id;
    insert(key,{name,skin,detail});ids.push(key);
    surfaces.push(r.shuffle(ids));
  }
  for(const x of w.items){
    if(!listing.has(x.id))insert(x.id,{skin:x.type==='pass'?'pass':'paper',name:'Packet'});
  }
  return {listing,internal,surfaces,cuts};
}
