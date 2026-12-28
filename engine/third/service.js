import {fieldFace} from './tables.js';

// What gets signed off at each counter, where its copy goes, and how
// that particular desk leaves a recognisable mark on the other half.
// The legends in tables.js are observations from the opposite side.
// mode | fixture | stock | work | physical result | retained sample
const counters=`
pins|copper case|lock service slip|I checked the little rods in the lock and put the returns under the felt.|The lock turns. A felt tray springs up on a pair of brass arms.|The fitter shaded the ends of the rods in soft pencil.
aperture|twin cabinet|door order|I signed off both door plates on one sheet.|The doors part. A writing shelf swings out between them.|Two grease smudges outline the openings in the metal.
floret|round lock|wax proof|I pressed a ring of warm wax round the key before closing up.|The barrel makes a quarter turn. The top of the box lifts off.|A shallow circle has been pressed into the edge of the wax.
ringline|key board|hook order|I took rubbings of the keys before taking them off the ring.|The full ring lifts a counterweight behind the board. A clip comes into view.|Several keys appear at the joins between the prints.
boltbank|barred cabinet|bolt check|I tested the linked bolts before I signed.|The last bolt slides flush. The door drops down into a writing slope.|Someone rubbed a pencil along the ends of the bolt slides.
keytrail|locker bank|locker issue form|I put the spare keys back in the little locker doors.|The last lock opens on a wire clip holding the signed return.|A key number has been crossed out and replaced with a painted mark.
keywheel|key wheel|issue disc|I clipped each return under the key I’d issued.|A spring clip under the hook comes free with the key.|The card has a hole where a small pivot went through.
lookingglass|mirrored tray|inlay drawing|I checked the pattern reflected in the silver before signing the tray back in.|The inlay tips forward. A paper edge protrudes from the rebate.|The silvered flecks are all on the same face.
lining|stores drawers|drawer measure|I measured the depth of the wooden drawers for new liners.|A second bottom comes away with the wood lining.|A line of wood dust follows the edge of the measuring strip.
powder|pair of volumes|cover proof|I pressed a seal across two covers to keep the return slips together.|The books come out together, still joined by a folded paper band.|The wax stops abruptly where the covers met.
lantern|slide register|projection slip|I signed the projection register after a test exposure.|The picture matches a glass sleeve in the register. A curl of paper shows at one end.|A pinprick of light has left a dark dot on the print.
compass|instrument case|compass check|I noted which needles swung when we put the magnet away.|A panel comes free with a soft click. A bar magnet sits under the edge of a clip.|Fine arrows have been traced through thin paper.
threadpath|cord rack|pull cord sample|I tested the return cords before they went back under the plates.|The cord draws a narrow envelope up through a slit.|Strands of the same silk are trapped in the mounting paste.
shifted|sample tray|display check|I checked the positions of the little pieces before returning the tray.|A corner of folded paper shows in the vacated slot.|Only the glossy side of each photograph has worn at the corners.
folios|binding frame|binder’s order|I collated the folded sheets and sewed a return pocket into the cover.|The page edges fall into line. A small uncut pocket lies just inside the cover.|Pencil ticks run down a list of illustrations.
overprint|stamp album|postmark proof|I tested the overprinting order on waste covers.|The finished impression identifies an envelope in the album.|Ink from a second stamp has dried over the first.
cyanotype|print rack|blue proof|I hung the blue paper up with the negatives until it was dry.|One negative sleeve carries the same blue border as the print.|The paper has gone blue around the edge of a little rectangle.
binding|sewn register|binding ticket|I laced the register shut through the holes in both boards.|The thread ends at a loop. A folded sheet slides free of it.|The needle made a different trail on each side.
insets|mounting tray|mounting sketch|I laid two paper shapes in the mount and kept the offcuts.|The cutouts sit flush. A strip of backing card slides out of the frame.|Fine cut lines stop at the corners of the card.
flipbook|little sketchbook|inker’s slip|I numbered the drawings in the margin of the little book.|The missing drawing matches a leaf folded into a pocket.|A line of ink runs across several page edges.
washes|colour file|tint proof|I stacked the colour screens and signed the proof on the back.|The screens together match a sample in the colour file. The sample is a folded sleeve.|The thin patches let the colour beneath show through.
photoqueue|portrait file|photographer’s list|I signed the back of my copy of the group portrait.|The sitter’s print is in a paper wallet with a signature on the back.|A spare proof bears pencil notes on how the group stood.
badges|badge tray|badge register|I left my badge and signing slip in the same little recess.|A pin lifts from its recess with a slip pierced by the same pin.|A clerk has pressed several small emblems into the paper.
shifts|clocking rack|attendance slip|I clocked in and put the card in my own slot.|A time card comes free of the named slot with a folded slip behind it.|The same day stamps appear on several strips of card.
crews|workshop roll|bench list|I filed the returns by bench while the staff were working in two groups.|The bench list is folded around the crew’s bundle of slips.|Two sheets have the same line down the centre.
routing|dispatch tray|routing order|I signed for the delivery after the clerk applied the standing orders.|The last endorsement carries a staff name. That person’s tray holds a folded chit.|The office clerk copied each change below the previous one.
counterfoils|loans counter|loan stub|I left my ticket out on loan and signed the stub in the book.|One stub is still attached to a small envelope in the binding.|The ticket ends have tiny impressed marks.
testimony|signing book|witness sheet|I signed in just one of the two columns on each slip.|The initials agree across the slips. A wallet carries the same hand.|The sheets are folded between two columns of names.
parcels|forwarding shelf|forwarding label|I signed under the last stamp on a stack of old labels.|The final stamp matches a pigeonhole with a folded note inside.|Old ink shows through the newest rubber stamp.
skyline|street model|elevation sketch|I checked the height of the roof blocks before packing up the model.|The model fits a shallow lid. A sheet of paper clings to the felt underneath.|A draughtsman drew the street from two sides.
mirrors|light table|light test|I checked the shutters with a narrow beam of light.|A strip of white paper catches the beam inside the shutter.|A faint beam line stops at the margin of the sketch.
compassrose|linen chart|survey tracing|I pinned the tracing over the linen chart.|The holes match. The pin lifts with a folded survey tag on it.|A patch of linen weave has printed through the paper.
alley|yard model|delivery sketch|I marked the shortest barrow run for the delivery crew.|The little barrow reaches the exit. The crew’s delivery book hangs from that gate.|The yard crew marked the gate positions by hand.
drains|drain register|water test|I checked which grates took water from the inlet.|The test agrees with a report in a waterproof sleeve.|Small ripples have dried into the test chart.
awning|canopy plan|shade survey|I took a rubbing of the shady seats at the height of the sun.|The shaded seats match a booking plan kept under the pins.|There is a long streak of pencil beside each post mark.
banquette|furniture plan|joiner’s template|I marked the foot of the bench on the joiner’s copy.|The bench settles in place. A corner of a paper order shows beneath it.|The card has a small red mark on one foot.
crossing|rounds map|meeting ticket|I recorded the meeting point for the two delivery rounds.|The routes meet at a stop with a ticket folded round its pin.|Two porters marked their walks in different inks.
pulleys|drive wheels|belt check|I tested the clutches on the little returns hoist.|The clutches engage. A wire basket rises from below the counter.|Oily marks follow the links between the wheels.
barrel|pinned drum|tab order|I ran the return register through a cycle and copied the peg marks.|The last peg tips back the catch on a little paper drawer.|A strip of paper has been rubbed against the drum.
hoppers|paper feeder|press run|I ran both stacks through the feeder and clipped the printout to the proof.|The last sheet lifts a flap over the output tray.|A little V has been cut into one end of the control tape.
paddles|shutter box|shutter check|I checked each lever against the shutters in the lid.|The window pattern settles. The box opens on a row of filing pins.|A strip of the window pattern is pasted in the margin.
grilles|tray lift|lift tally|I stacked the letter trays in the little hand lift.|The stack clears the grilles. A letter tray comes level with the counter.|A pencil section shows the gaps in each grille.
rails|roller file|rail sample|I put the returns into the roller file and set the sliding bars.|The last bar slides out. The paper roll unwinds.|The ends of the bent tabs have left little angled marks.
carousel|hook carousel|cloak check|I clipped the checks to the hooks as the rack went round.|The last hook drops a small wire clip into the tray.|A sequence of arrows is punched along the ticket edge.
interchange|sorting model|switch order|I tried out the sorting order with little cars on the model track.|The cars match the dispatch drawing. The sheet is folded over a return slip.|The switch clerk labelled each track in pencil.
proof|proof rack|letter proof|I marked the damaged letters on the galley proof.|The restored word matches a folder on the proof rack.|Some of the letters are hidden by little blots.
cancellation|type tray|setting copy|I kept one label’s worth of type back for the returns.|The last label matches a folded packet in the tray.|Tiny inky letters show through the paper from the other side.
flags|signal album|club log|I entered the club’s signal in the album under its word.|The word matches an entry with a pocket on the facing page.|Paired flags are drawn against the circular club badge.
weave|label loom|loom sample|I ran the little lettered tapes through the label loom.|The finished label is stitched onto a linen sleeve.|One short length of each band is stitched into the margin.
carriage|typewriter case|keyboard check|I tested the slipped rows of keys before typing the file tabs.|The word belongs to a paper tab inside the typewriter case.|The typist kept a test stroke from each row.
compounds|folding index|word strip|I pasted the index labels on either side of the folds.|The concertina closes around a slim pocket in the cover.|Two old glue stains meet at the fold.
punchcard|paper reader|reader test|I ran the paper tape through the filing machine.|The machine brings up the sleeve with the same word on its tab.|There are triangular notches along one edge of the paper.
cordial|refreshment orders|drinks order|I checked the quantity on the drinks order and signed it back to the caterer.|The amount identifies one signed batch sheet in the catering book.|A sticky ring surrounds the liquid measure.
connections|travel wallet|bus ticket|I kept my appointment slip with a ticket for the last bus that would get me there in time.|The stamped ticket is folded around the driver’s receipt.|The timetable has been folded to fit a coat pocket.
gearing|counter drum|counter test|I signed the reading from the turn counter.|The counter stops at a marked entry in the machine log.|The outlines of teeth show on the oily card.
tesserae|tile orders|tile order|I checked the amount on the floor crew’s order.|One order lists that quantity. The crew kept a carbon beneath it.|A small square of tile dust has rubbed off on the paper.
till|cash drawer|coin roll|I counted the large coins and put the tally under the tray.|A paper band around the coins carries a signature.|The two sizes of coin have left different circles.
ribboncut|ribbon file|cutting order|I cut the ribbon into tabs and kept a piece of the edge with the order.|The number of tabs matches a cutting order in a paper sleeve.|A bright stitch runs across the ribbon sample.
reminders|bell register|bell slip|I stamped my entry at the sound of the two bells together.|The stamped time matches a slip in the bell register.|One impression is slightly deeper where the bells struck together.
`;
export const countersByName=new Map(counters.trim().split('\n').map(line=>{
  const [mode,fixture,record,work,opens,trace]=line.split('|');
  if(!fieldFace(mode)||!trace)throw Error('Unfinished fitting '+mode);
  return [mode,{fixture,record,work,opens,trace,appearance:fieldFace(mode)[2]}];
}));

// These counters were already in the filing office. Keep the old faces
// and actions for earlier editions. A few large machines travel as working
// tabletop versions. A small house need not have a pneumatic mail system.
const earlier=`
imprint|seal check|I tried the spare key in the little banded case.
register|key register|I recorded the spare key before closing the cupboard.
ring|hook register|I hung the borrowed keys up in their usual order.
cupboard|drawer ticket|I sorted the return stubs by their little flowers.
split|key cast|I made a wax print while both key blades were together.
ward|lock diagram|I ran the locks along the test bar and signed the inspection.
hollow|panel section|I tucked the day’s returns into the wall safe.
dust|shelf return|I signed for the pair of bookends and put them back on the shelf.
toolkit|packing note|I fastened the travelling box for collection.
slide|tray slip|I put the returns under the slats to keep the dust off.
rake|finish check|I tested the panelling in the light while the varnish set.
slider|inlay plan|I closed the inlaid lid and clipped a photograph to the report.
tear|letter|I wrote my account on the thin paper and folded it into the cover.
carbon|copy slip|I typed a second sheet through carbon for the book.
patch|index card|I mended the label before posting the returns in the rack.
postcard|album note|I kept the mounted card and the return slip together.
panorama|picture mount|I put the return behind the picture to protect the edges.
fold|press ticket|I left a perforated sample in the folding press.
alibi|visitors’ slip|I signed the visitors’ book and checked the two door times.
roster|duty slip|I noted my post in the duty file.
dispute|written account|I gave my statement and folded it into the wallet.
hooks|coat check|I put the returns in the slot directly over my coat.
table|place card|I left my envelope at my place during the staff meal.
missing|survey sheet|I checked the revised section and filed it in the plan chest.
trail|survey note|I followed the survey marks before shutting the safe.
sight|drawer record|I photographed the little drawer from both sides of the tray.
sweep|floor sheet|I marked down the bare boards before the polisher came.
docket|mail ticket|I reused yesterday’s mailbag and kept its ticket.
latches|shutter check|I tested the bolts on the returns shutter.
relay|lift check|I tested the little hand lift with a load of folded returns.
tubes|test slip|I rolled the receipts into a capsule to try the little desk model.
braid|cover sample|I ran the laces through the portfolio before it went out.
sorter|sorting slip|I counted the slips as they came through the chute.
acrostic|index leaf|I wrote out the entries on a separate leaf for the private index.
stencil|proof slip|I kept the cut overlay flat with the proofs.
telegram|wire form|I copied the morning wire and put it in the cover.
wheel|index tab|I turned the office dial to mark the file tab.
ribbon|ribbon sample|I stitched the silk label into the index.
typecase|type proof|I kept the return under the printer’s ornaments.
ledger|account stub|I made a closing entry in the accounts book.
weigh|packing list|I weighed the outgoing post before collection.
freight|load docket|I checked the delivery weight against the cart register.
clockwork|timecard|I stamped the job ticket at the start of my shift.
scale|scale ticket|I compared the little weights before signing the scale ticket.
postage|postal receipt|I checked the tariff before sticking down the stamps.
credit|subscription stub|I filed the receipts with the dedication.
circuit|inspection card|I put the electrician’s notes with the lamp tray.
chain|signature sheet|I filed the pages in the order they were signed.
relief|rota slip|I marked the changes before the handover.
`;
const duties=new Map(earlier.trim().split('\n').map(line=>{
  const [mode,record,work]=line.split('|');
  return [mode,{record,work}];
}));
const desktop={
  relay:{fixture:'hand lift',appearance:'A little document lift is clamped to the edge of the desk. A gap breaks the crank shaft.'},
  tubes:{fixture:'postal model',appearance:'A working model of the tube post. A paper capsule rests in a little sender.'},
  sweep:{fixture:'floor model',appearance:'A filing cupboard on wheels rolls over a model of a freshly polished floor.',
    opens:'The model cupboard rolls free. Its delivery ticket is folded in the base.'}
};
export function counter(mode,desks){
  const base=desks.get(mode);
  if(!base)return countersByName.get(mode);
  return {...base,...duties.get(mode),...desktop[mode]};
}

// Fitted cabinets and secure recesses are large enough for a parcel.
// A tabletop, register or sample has space for an attached claim only.
export const bays=new Set(('ward hollow cupboard split register latches aperture boltbank lining').split(' '));
const studios={
  stores:'pins floret boltbank keytrail lining shifted parcels hoppers grilles keywheel imprint register split ward hollow toolkit slide latches freight',
  workshop:'aperture ringline threadpath folios overprint binding insets pulleys barrel paddles rails interchange weave carriage punchcard gearing ribboncut relay tubes braid sorter rake slider scale typecase',
  study:'powder flipbook crews routing testimony proof cancellation compounds dust tear carbon patch roster dispute acrostic stencil telegram wheel ledger',
  reception:'badges shifts counterfoils crossing carousel till connections reminders ring cupboard alibi hooks docket weigh postage clockwork',
  hearth:'photoqueue banquette cordial tesserae ring hooks dust table ribbon ledger',
  glass:'lookingglass lantern compass cyanotype washes skyline mirrors compassrose alley drains awning flags postcard panorama fold missing trail sight sweep'
};
const rooms=Object.fromEntries(Object.entries(studios).map(([k,line])=>[k,new Set(line.split(' '))]));
// Deal the same hand, then seat the jobs. A bounded assignment over
// at most ten counters avoids sacrificing the one good fit to a greedy
// choice. Only predicates on the room, fixture and case are used.
export function seat(orders,kinds,plan,s,keepLead=false){
  const n=orders.length,final=n-1;
  const pinned=!s.mission&&kinds[final]==='logic',limit=pinned?final:n;
  const scores=plan.positions.slice(0,limit).map((id,i)=>{
    const {look}=plan.rooms[id];
    return orders.slice(0,limit).map(({mode},j)=>{
      const likely=rooms[look].has(mode);
      const capacity=i===final&&Boolean(s.mission)&&bays.has(mode);
      const original=i===j;
      return Number(likely)*6+Number(capacity)*18+Number(original)*2;
    });
  });
  const memo=new Array(1<<limit);
  function best(i,left){
    if(!left)return {total:0};
    if(memo[left])return memo[left];
    let top={total:-1};
    for(let j=0;j<limit;j++){
      if(keepLead&&i===0&&j!==0)continue;
      const bit=1<<j;
      if(!(left&bit))continue;
      const tail=best(i+1,left^bit);
      const total=tail.total+scores[i][j];
      if(total>top.total)top={total,j,tail};
    }
    memo[left]=top;return top;
  }
  let cursor=best(0,memo.length-1);
  const hand=orders.slice(),families=kinds.slice();
  for(let i=0;i<limit;i++){
    orders[i]=hand[cursor.j];kinds[i]=families[cursor.j];cursor=cursor.tail;
  }
}
