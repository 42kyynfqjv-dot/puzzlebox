// Observations at arm's length. These describe the thing that came out,
// before the visitor reads, installs or tests it. The final image of an
// exhibit can itself contain the answer, so it waits until that last act.
const bench=new Map();
for(const row of `
rail|The brass is polished on just one side. A flake of sea blue still clings to it.|Two little holes on the back have black fur caught in them.
tram|The felt gives a little when you press it. It springs straight back.|A little of the garden has come with the photograph. A speck of soil falls from one corner.
viaduct|One face is barely a finger wide. The other fills the palm of your hand.|The drawing folds down to the size of a matchbook. The paper has worn through at the corners.
coach|The hinge is stiff with polish. One press and it snaps shut.|There are two beautifully sewn loops, one at either end of the roll.
airfield|It would fit on the end of your thumb. It’s surprisingly heavy.|A pencilled arrow on the back points up. Someone has rubbed it out and tried again.
depot|The grain runs in little circles round the neck. A thread of fresh sawdust hangs on.|A brown paper cover has been folded round the book. A blue slip marks the last page.
turnpike|The grip rolls freely in your hand. The other end has a square hollow.|A few strands of hay stick out between the leaves.
cycle|Small shapes have been cut right through the disc. The light makes a row of little shadows.|A pair of handlebars sticks through the tissue, scarcely wider than a penny.
bus|You squeeze the ends together. They spring apart with quite a kick.|The address has run where the stamp got wet. A purple thumbprint is perfectly clear.
airmail|The brass eye slides from end to end without a sound.|The silk is wound tight. A scrap of paper rustles somewhere inside.
port|Two brass wheels sit side by side. Each turns without disturbing the other.|In the groove round the outside you can just feel the edges of a tiny crest.
beacon|One lip of the collar is bright. All the rest has gone dull with salt.|At this size the patch in the middle looks like a single drop of ink.
rowing|There’s a bright ring at either end and a little give in the middle.|The card has been folded once, straight along the waterline.
canal|A little seed rattles out of one of the holes.|There’s a strip of green paint across the bottom. Or perhaps the top.
baths|The glaze pools in the tightest part of the curl, deep blue as the pool itself.|The photograph is an arm’s length wide. You have to take a step back.
dock|You spin the wooden sleeve. It keeps turning on its little axle.|A seam runs along the waterline. Four tiny heads of glass catch the light.
salt|The potter has painted a blue line round it, even on the side nobody will see.|Several sharp little grains have got between the print and the backing board.
sail|The bronze feels cool against your palm. Salt has dried in a line across the middle.|The cuff still has its button. One row of stitches is much finer than the rest.
tides|A touch of the edge leaves a sharp grey line across your thumb.|In one corner of the print a dark shape hangs over the recorder.
knots|The hole is polished smooth. A single straw-coloured fibre runs through it.|When you pull on one loop, the loop at the other end twitches.
theatre|A length of silvery thread has worked its way into the groove.|A brass handle no bigger than a dress pin sticks out at one end of the row.
cinema|The slots are just wide enough to let a line of light through.|There are three little frames. Each one is as small as a fingernail.
bandstand|The little brass strings on the clip are just for show. The spring behind them is very strong.|Two drawings meet at the fold. A dried pea rolls into your hand.
puppet|A pair of knots has left two pale marks on the wood.|The apron is just the right size for the fox. Something square crackles in the pocket.
dance|The strip is as thin as a ruler. One edge has been rubbed with wax.|The top board lifts a fraction when you press the opposite corner.
opera|A circle of holes follows the edge. Silver thread still hangs from one point.|The folds are almost black with charcoal. Silver paint sparkles in the crease.
radio|Three turns of pale wood. A single seed is caught under the last one.|The builders have marked one edge of the print with a small upright arrow.
circus|A band of blue paint runs round the tip, just short of the end.|There’s a red and gold edge on one side of the folded card.
recital|The little handle turns just far enough to draw the two edges together.|The fur on one paw has been neatly trimmed away from the stitching.
shadow|The head is broad and flat. The two legs bend with the lightest pressure.|A single stem crosses the little glass square. The rest is almost too fine to see.
garden|The glass makes even the white tissue look like honey.|One dark square of glass is circled in white pencil.
apiary|The six edges still carry the faintest smell of beeswax.|The pleats are a little crushed. A line of ink shows through the ribbon.
orchard|You turn the little brass head. The two parts swivel independently.|Two different greens run to the edge of a single fold.
tea|A little cedar dust comes off on your hand. The smell is quite wonderful.|Under the rim is a tiny blue thumbprint, baked into the glaze.
roses|The metal arm bends at a single bright rivet. Halfway through the turn it catches.|The gardener has tucked a pressed petal between the pages for Sunday.
arboretum|A narrow channel runs through the block from one end to the other.|The ground under the oak is bare. Something has made a ring of marks in the leaves.
plots|A short lever lies flat against the brass. Lifted, it reaches twice as far.|One face of the medal is almost smooth. The lines catch a little light at the edge.
lily|There’s a faint green ring where cloth once rested against it.|Held in the hand the glass looks very dark. A fine line runs from bank to bank.
seed|The hollow is shallow enough to count the beans in a single layer.|The seams have been sewn and unpicked many times in different colours.
blooms|A clasp no bigger than a daisy. Two fine loops hide under the petals.|Through the white of one petal you can make out a row of backwards letters.
press|A thin skin of black ink is still tacky at the very top.|The letter fills the whole sheet. The smallest brush mark is as wide as your thumb.
pottery|The cork has been cut from a single piece. A little blue glaze marks the edge.|The bowl takes up nearly the entire photograph. There’s a patch of light behind it.
loom|Under the last turn of thread the gold is still quite bright.|The weaver left a fringe at one end. The pattern stops at a very odd angle.
glass|On your palm the glass makes a little diamond of green light.|Four pieces of coloured glass meet at a point in the centre.
clock|One side of the brass is almost round. The other rises to a little hill.|There’s a pencil tick beside every Saturday, always just before noon.
mill|Each leaflet is a loop of wire. The smallest is no wider than the tip of a pen.|The sheet is quite dry now. Some patches are thin enough to see your fingers through.
violin|It sits on a tiny brass screw. One end is lined with worn red felt.|A thumb-sized mirror on a short handle. Its very edges are bevelled.
tin|A silver spindle with one broad end. A trace of red paint sits just behind the rim.|Something turns under the tray when you move the cart by hand.
lace|The teeth are blunt and evenly spaced. One holds a loop of white cotton.|On the table the thread blends into the white backing. By the edge a mast stands out.
stone|The point is a little rounded with age. A line of verdigris marks the foot.|The sheet has picked up the rough grain of the stone. A fine curve cuts across it.
hotel|The weight would sit quite happily on a teaspoon. The spoon might disagree.|The mount has a little door on either side of the dining table.
spa|A bead of water is still sitting just inside the silver tip.|Shallow circles have been cut into the surface. Your thumb can feel each one.
bread|A few crumbs of flour are packed into the carved ears of wheat.|You can make out the shop sign. The two people beside it are very small.
lodge|The end is cut like a cross. Pine resin has dried in one of the corners.|The paper mask is only held on with two little tabs.
picnic|The willow bends and holds. It smells faintly of jam.|The catch is sticky. Someone has worn a smooth little patch in the lid.
cocoa|There’s a fingerprint in the sugar. The packing paper smells of burnt cream.|The metal is almost black at the hinge. There’s a sharp smell of cocoa.
cafe|A grain of sand sticks to the narrowest part of the glass.|The card looks blank against the tissue. A little brown powder falls out.
dairy|Three little leaves share a single flat back. The carving still smells of sweet wood.|The two halves meet so closely that only the hinge gives them away.
inn|The holes are worn oval at one end. A shred of green paint clings to the other.|A pressed apple leaf is caught in the ring. Beneath it the brass has stayed bright.
diner|The little screw runs down into a rubber foot. The rubber still has plenty of spring.|The silver cup has a lid. Something inside makes a small china sound.
library|The linen is soft where fingers have pulled it smooth over and over.|The corners are rounded from use. A shoe no bigger than your thumb has left its print.
mineral|There’s a tiny nick in the long pin, just under the head.|The card has been folded in two. The inside has left a grey line along the fold.
toys|The little sleepers have nail heads painted on by hand.|A sweet smell of peppermint rises from the pages.
photo|There’s a minute point below the square head. It leaves a dot in the tissue.|The prints have pencilled numbers on the back. The same stretch of water appears in each.
gallery|The silk changes from red to copper when you turn it over.|One small square is entirely free of paint. Light comes through the weave.
records|The belt is soft enough to double back on itself. A bright track runs along the inside.|The mount covers a good inch of the picture on the side beside the window.
maps|The folded corner has a thin line of blue at the edge.|Both sheets show the same bend in the river. They are dated just hours apart.
fashion|The tiny loop is stitched through twice where the weight will hang.|The silk pocket is lined on both sides. A row of little roofs vanishes into the seam.
fossil|Each ridge in the plaster is slightly smaller than the one before.|The centre is quite plain. A border of the finest little scratches runs round it.
stamps|You can see your thumbnail through all three layers.|The envelope is very thick for something so light. Every edge is a different colour.
stars|One window is open. Beside it the metal is completely black.|The black paper on the back has one tiny nick in it.
weather|The cup has a single bright spot at the bottom. The rest is dull.|One page has dried in a gentle curl. A brown ring takes up most of it.
birds|The little circle of glass brings the grain of your hand into startling focus.|The bird’s outline has been drawn twice. The upper sheet is very thin.
ice|There are shallow marks along the clear spine at irregular intervals.|A hair’s breadth of clear wax lies between the two pieces of glass.
survey|A thread barely heavier than a spider’s. Each end has a neat little knot.|The surveyor has drawn the line of the path with a ruler, all except for one tiny bend.
prism|A fine slit lets a single bright stripe fall on the inside of your wrist.|One screen is honey yellow. The other turns the white tissue a cold blue.
whales|The little wheel turns inside a short metal arm. One edge shines like a mirror.|The fold runs down the centre aisle. Several seats have been marked with a cross.
dish|The axle fits on one side of the disc. The wheel looks quite lopsided in your hand.|On both sheets the minutes have been marked off in blue pencil.
wings|One edge of the dark glass has been ground quite flat.|The wing tips are a little damp. A perfect straight line runs between them.
time|The cleat has a smooth waist where a cord has rubbed it bright.|A second mark has been scratched into the brass, just beside the hand.
auction|The figures run right round the drum. One click brings the next into view.|The paper is folded so flat you could post it in an envelope.
fish|One end has a red tassel. The other has a knot the size of a pea.|A soft grey film covers the silver. The rim is quite clean.
books|The little wooden block has a channel just as wide as a pencil.|A printed curl at the edge of the page disappears into the binding.
spice|You flex the thin strip of metal. It jumps back with a sharp little click.|The coast is stitched down on three sides. It rustles when you move it.
hats|A single curl of wire. A few threads of blue silk have caught on the tip.|The lining is loose under the crown. A spot of blue shows through the silk.
umbrellas|The bamboo is light as a feather. Two little sleeves protect the ends.|At first glance the picture seems to be all sky.
music|The loop is just large enough for a little finger. One side has been rubbed quite flat.|The cloth is rolled up like a bandage. There’s a pattern of black and white at the edge.
exchange|Two fine grooves run along the cedar. There’s a different scent on either side.|A green leaf has left its mark on the handle. The lettering underneath runs backwards.
indigo|The small weight is wrapped in soft blue cloth. It won’t catch on the silk.|The dye has dried quite stiff around the string.
pens|The fine channels meet at the tip. A speck of black comes off on your thumb.|There’s a ribbon at each end. Each marks a page numbered one.
hall|The crest has been cut in reverse. The tiny points stand clear of the brass.|The engraver has marked a line across the middle in very pale blue.
chess|At its thinnest edge the brass is no thicker than a playing card.|When you turn the little board on its side nothing inside rattles.
rink|The strip is long and flexible. Both tips have been dipped in bright red paint.|From the gallery the skaters are just small dark dots. Their tracks are quite sharp.
cricket|The felt is worn smooth on the inside. It gives under your thumb.|One page has been opened so often the book falls straight to it.
parcel|A little wooden tongue with a pin at one end. It tips at the lightest touch.|There’s a reflection below the front door, and a length of rope beside it.
carriage|One turn loosens the tiny screw. It still has blue paint in the groove.|The glass has a dark silver backing, worn quite thin in places.
lido|The line is still springy. The brass eye at the end is cool to the touch.|Every length of ribbon has been cut to a different size.
lanterns|A square of dry clay. At one edge there’s the print of a child’s thumb.|A pair of folded ears sticks up above the little roof.
pony|There are two pale lines across the slide, the exact width of the satin.|The ribbon has been wound round the stem of a daisy.
fair|A pale patch marks the place where the wooden legs once met.|The first photograph is loose. There’s dried grass caught behind the last one.
`.trim().split('\n')){
  const [site,repair,witness,...extra]=row.split('|');
  if(!repair||!witness||extra.length||bench.has(site))throw Error('Bad opening for '+site);
  bench.set(site,{repair,witness});
}

// A mounted positive print can be turned or studied. Asking the
// visitor to develop it would assume the original film was delivered.
const handling={
  tram:'Study the snapshot',turnpike:'Open the sketchbook',tides:'Look closely',
  baths:'Hold the view at arm’s length',bread:'Study the print',hotel:'Lift the mount',
  bandstand:'Unfold the card',time:'Read the marks',cafe:'Lift the stencil',
  lodge:'Lift the paper mask',dish:'Compare the charts',records:'Lift the mount'
};
const visiting={
  camera:'You wind the dial a fraction. A steady tick comes from the case.',
  capsule:'The first staff have signed their names across the lid in gold ink.',
  lantern:'Even against your hand the little square of glass gives off a soft glow of colour.',
  medal:'The names on the back run almost to the very edge of the metal.',
  pressing:'Fine curls of wood have caught in the grooves. A clean sheet of paper is waiting.',
  miniature:'You can hold the whole exhibition on one palm. There’s even a space for a tiny label.',
  curtain:'Two little wheels turn in opposite directions at a touch.',
  photograph:'Four silver corners hold the long print in place. The date is pencilled on the back.'
};
export function reveal(s){
  if(!s.mission)return;
  const local=s.story==='repair'||s.story==='witness';
  const touch=local?bench.get(s.venue.id)?.[s.story]:visiting[s.story];
  if(!touch)throw Error('No corresponding material');
  const verb=s.story==='witness'&&handling[s.venue.id]||s.mission.action;
  return {touch,verb,...(s.story==='repair'?{visible:true}:{})};
}
