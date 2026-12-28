// Names are visible from across a room. The final two columns are names
// stamped on physical pieces, shown only once they have actually been found.
const designs=`
pins|case|Copper case|Through the slit, little brass rods rest at uneven heights.|Pencil section|Pin sketch
aperture|cabinet|Double doors|Two steel plates sit almost flush in the keyhole.|Front impression|Rear impression
floret|case|Circular lock|Tiny bumps run around the dark rim.|Wax ring|Wax fragment
ringline|rail|Cork board|Little holes in the cork make the shape of a long arc.|Prints in a sleeve|Photograph strip
boltbank|rail|Sliding bolts|Square ends protrude from a closely spaced row of slots.|Cloth rubbing|Pencil rubbing
keytrail|cabinet|Steel lockers|Each small door carries a painted mark.|Stores roll|Door inventory
keywheel|case|Turning rack|The inner disc moves with a soft tick.|Rim tracing|Paper dial
lookingglass|tray|Silvered lid|There is a sheet of looking glass inside the lid.|Silvered scrap|Mirror fragment
lining|cabinet|Wood drawers|A slender dipstick stands in a cup.|Offcuts|Wood list
powder|book|Leather volumes|There are pale indentations on several covers.|Impressed paper|Wax seal
lantern|case|Projection lamp|Two narrow slots are cut into the lamp housing.|Photo paper|Darkroom print
compass|rail|Square panels|Thin needles tremble behind little panes of glass.|Pocket sketch|Instrument sheet
threadpath|rail|Cord frame|Silk cords run under the edges of two metal plates.|Silk mount|Tassel board
shifted|tray|Enamel tray|The blue enamel has chipped away at one end.|Earlier print|Later print
folios|book|Sewing frame|Loose linen threads hang down from a little wooden bar.|Picture list|Pencil index
overprint|paper|Stamp pad|Several inks glisten on the felt.|Cut stamps|Used covers
cyanotype|rail|Blue prints|Several sheets of damp blue paper hang on a string.|Cyan scrap|Blue corner
binding|book|Stitched cover|The binding thread is pulled tight against the spine.|Front board|Back board
insets|tray|Print bed|A thin paper outline is stuck to the backing.|Paper offcut|Strip of card
flipbook|book|Tiny notebook|Its rounded corner is soft from thumbing.|First drawings|Last drawings
washes|paper|Tinted screens|The thin paper lets light through in pools of colour.|Colour sample|Shade panel
photoqueue|rail|Group portrait|A pale spot on the print has spread across a face.|Photo slip|Notes on the back
badges|tray|Badge box|Each small pin is polished smooth.|List of names|Faded roster
shifts|book|Time clock|The clock has a narrow opening for a card.|Shift slips|Unsigned card
crews|paper|Work benches|A few initials have rubbed away on the seating sheet.|Seating chit|Workshop chit
routing|paper|Dispatch tray|A rubber stamp sits in its own little pool of ink.|Circular|Docket
counterfoils|book|Ticket block|A few tickets remain attached at one corner.|Loan page|Returns
testimony|book|Signing book|The spine splits the writing into two columns.|Attendance notes|Folded slips
parcels|case|Forwarding tray|Many labels cover the lid.|Office roll|Old labels
skyline|tray|Scale model|The little roof blocks stand on an outline of the street.|South elevation|East elevation
mirrors|rail|Light table|There are narrow shutters along all four edges.|Silvered plan|Lamp sketch
compassrose|paper|Linen chart|Little signs repeat all over the map.|Map on linen|Torn tracing
alley|tray|Paved yard|Small square stones lie in a shallow sand tray.|Gate sketch|Exit plan
drains|paper|Drain cover|Lines fan out under the thin brass cover.|Pipe plan|Feed plate
awning|paper|Courtyard sketch|Pins stand up through the little paved squares.|Post layout|Shadow study
banquette|tray|Furniture plan|A bench made of card rests among the cuttings.|Floor sketch|Bench template
crossing|paper|Delivery map|Two fine pencils have left coloured dots in the margin.|Blue ticket|Red ticket
pulleys|rail|Drive wheels|A loose belt rests on each spindle.|Drive diagram|Shaft mark
barrel|case|Pinned drum|A row of little tabs brushes the cylinder.|Barrel rubbing|Ratchet plate
hoppers|case|Paper feeder|There is a shallow tray to either side of the press.|Stack diagram|Punched tape
paddles|rail|Pale paddles|Dark and light shutters move behind the little windows.|Lever sample|Window sketch
grilles|cabinet|Lift shaft|Slotted plates sit above a small platform.|Rack elevation|Charcoal section
rails|case|Striped barrel|Flat rails run along a channel.|Rail drawing|Spring diagram
carousel|rail|Coat carousel|A ring of metal hooks runs past a little pointer.|Rack drawing|Motor strip
interchange|tray|Model siding|Little carriages stand in parallel lanes.|Carriage record|Switch sheet
proof|paper|Galley proof|A corner of type has almost worn away.|Clean copy|Marked proof
cancellation|tray|Type tray|Small letters lie loose in the tray.|Type inventory|Job slips
flags|book|Signal album|Tiny printed figures hold flags above the page.|Club card|Signal strip
weave|rail|Label loom|Letters are embroidered on thin bands of coloured silk.|Spool card|Woven tape
carriage|case|Portable typewriter|The keys sit a little to one side.|Test sheet|Back copy
compounds|book|Folding index|The glue is brittle along the folds.|Label strips|Trade index
punchcard|case|Paper reader|Spring teeth project from a narrow groove.|Punch samples|Paper roll
cordial|tray|Drinks dispenser|Juice clings to the glass above a little tap.|Recipe card|Fill mark
connections|book|Travel wallet|A paper return is tucked under the flap.|Timetable|Appointment card
gearing|case|Counter drum|Small circles are traced in machine oil.|Tooth rubbing|Counter plate
tesserae|tray|Tile sample|The tiles sit neatly around the edge of a plinth.|Floor sketch|Packing label
till|case|Coin tray|Two sizes of coin lie in shallow grooves.|Money slip|Till roll
ribboncut|rail|Ribbon table|A narrow tape runs down the edge of the tabletop.|Finished tab|Stock label
reminders|case|Twin bells|Two small bells hang on separate springs.|Timer sketch|Bell register
`;
const table=new Map(designs.trim().split('\n').map(line=>{
  const [mode,skin,name,detail,...papers]=line.split('|');return [mode,{face:[skin,name,detail],papers}];
}));
export const fieldFace=mode=>table.get(mode)?.face;
export function packet(facts){
  const q=facts[0];
  if(facts.length>1&&q.art==='keywheel')return 'Pivot card';
  return table.get(q.art).papers[facts.length>1?0:q.panel];
}
