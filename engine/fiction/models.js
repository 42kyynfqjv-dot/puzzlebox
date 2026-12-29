// Each portable model has a job at the venue. The title on its
// contract and the geometry of its puzzle remain unchanged.
// Place | bare boards | paving | sorting track | scale buildings
export const samples=new Map();
for(const row of `
crossing|A plan for moving the ticket cupboard while the porters wax the floor. The cupboard runs on tiny wheels.|A porter’s practice yard. The toy barrow carries a parcel over real stone chips between the gates.|A dispatcher’s teaching model. A strip of curled paper just fits inside each metal wagon.|A planner’s model of the streets by the terminus. Blocks lift out of the baseboard.
waterfront|A harbour joiner’s sample floor folds out of a sea chest. A tiny cupboard stands on the varnished boards.|The landing crew’s model of the delivery yard. The little barrow has traces of salt on its wheels.|A working model from a freight office. Each wooden car carries its own rolled bill of lading.|A model of the waterfront. The buildings are loose and the blocks smell faintly of tar.
stage|A stage carpenter’s scale floor, with a little cupboard on wheels. Wax marks show through the dust.|Scenery for a street scene. The crew’s miniature barrow rolls over real paving chips in a sand tray.|A model goods yard from a railway show. The cars carry rolled strips of script.|A designer’s box of street scenery. The backs of the little houses still bear the carpenter’s chalk marks.
gardens|A sample of the proposed potting-room floor. The maker’s tiny cupboard rolls across squares of polished wood.|The garden crew’s paving sample, complete with a miniature barrow. Damp sand holds the stones in place.|The nursery’s model railway for the summer fair. Orders travel in the little seed wagons.|A study of shade on the garden beds. A row of wooden buildings stands along the street.
making|A joiner’s trial board. A doll-sized filing cupboard leaves twin tracks in the floor wax.|The receiving clerk’s model of the goods yard. A brass barrow runs over square chips of paving stone.|The shipping clerk’s sorting model. Each little wagon has a spring clip for a delivery slip.|A scale street built from workshop scraps. The taller roof blocks are heavy in the hand.
hospitality|A floor sample for the serving staff. The tiny cupboard has wheels and a dab of polish on its base.|A plan of the tradesmen’s yard. The little barrow has a wooden crate marked “Eggs”.|A model railway for table orders. Each lane ends at a different counter and each car has a ticket clip.|A model of the neighbourhood for guests. Little houses lift out of a board rubbed smooth by fingers.
collections|A conservator’s trial floor. A model cupboard rolls over the little squares of polished timber.|A model of the delivery court. The barrow is loaded with a tiny crate marked “Glass”.|A sorting toy on loan. Each wooden wagon has a groove for its own catalogue card.|A street from the old collection, set out in blocks on a folding baseboard.
science|A test of floor finishes. A miniature cupboard on rollers sits among the polished samples.|A study of wheeled traffic on paving stones. The barrow on the sand table is barely an inch long.|A working model of a sorting yard. The cars hold sample labels for testing different switching orders.|A model for comparing views from the street. Each little block is a different height.
market|A shopfitter’s case opens into a sample floor. A rolling cupboard stands on the waxed boards.|A planner’s model of the early deliveries. A small barrow stands in a tray of paving stones.|A merchant’s sorting device. Little wagons ferry order slips between the counters on parallel tracks.|A model of the shopping streets. Each block has a little shop front with a painted door.
civic|A plan of the polished floor ready for a move. A tiny cupboard on castors stands on the model boards.|The caretaker’s plan for the morning deliveries. A token barrow runs across little paving stones.|A model from the hobbies exhibition. The sorting cars have metal clips for their entry cards.|A town planning display. The buildings are loose so the committee can try different arrangements.
radio|A sound effects board marked “Moving day”. A toy cupboard squeaks as it rolls over the polished parquet.|A sound effects tray marked “Street”. A tiny delivery barrow rattles over cobbles set in sand.|A model siding from a railway serial. The tin cars clatter over the joins. Each can hold a rolled cue sheet.|Scenery from a wireless exhibition. The buildings lift out to show how sound travels through a street.
mill|A pattern for the new sample-room floor. A rolling cupboard leaves twin lines in the wax.|The paper carrier’s model yard. A tiny barrow stands ready with a roll tied in blue thread.|A trade fair model of the paper railway. A rolled order fits into the hollow of each wagon.|A skyline built for the mill’s display. The little towers are blocks of pressed paper.
birds|A scale floor for a viewing shelter. The little cupboard has felt pads on its wheels and tracks in the wax.|A model of the wardens’ delivery yard. A barrow as small as a thimble stands on the stones.|A display about the reed harvest. Little wagons run on parallel tracks no wider than a finger.|A study of the far bank in wood. Low and high roofs slide into a picture of the street.
`.trim().split('\n')){
  const [key,...lines]=row.split('|');
  if(lines.length!==4||samples.has(key))throw Error('Invalid workshop set');
  samples.set(key,new Map(['sweep','alley','interchange','skyline'].map((mode,i)=>[mode,lines[i]])));
}

// Larger devices are described as staff equipment. They can be at a desk
// in an ordinary small workplace without a building-wide installation.
export const equipment=new Map();
for(const row of `
radio|carousel|The actors’ coats hang on a rotating rack. A ring of little ticket clips runs past a pointer.
radio|ring|The hooks are worn shiny by the studio keys. A row of clipboards hangs on the ledge behind them.
radio|split|A studio locker with two thin slots meeting in one keyway. Cork lines the door to keep it quiet.
radio|relay|A desk lift for messages while the red light is on. There’s a gap in the little crank shaft.
radio|tubes|A postal model for making a loud pop on air. The little capsule has a soft felt nose.
radio|pulleys|A small cable drive for moving scripts quietly across the studio. Loose belts rest on the wheels.
radio|barrel|A clockwork cue drum. Metal tabs lift a row of switches without making a sound.
radio|lantern|A portable projector from the sound booth. A little fan behind the two slots makes a humming noise.
radio|mirrors|A light table for comparing script copies. The rim is fitted with little shutters.
radio|awning|A plan for an open-air broadcast. The engineers have marked the canopy posts with pins on a sketch of the courtyard.
radio|banquette|A plan of the audience seats. The card bench is creased at the knees of a row of pencilled spectators.
radio|cordial|A drinks dispenser on the studio trolley. A note in the announcer’s hand says “No ice during transmission”.
radio|paddles|A folding box of silent signals. Small dark and light shutters turn behind the glass.
radio|carriage|A portable typewriter rests on a square of thick felt. Its keys sit a little to one side.
radio|ribboncut|Ribbons for binding scripts lie beside a narrow measuring tape on the wrapping table.
radio|flags|A pocket guide to silent cues for the studio. Little printed figures hold flags above the page.
mill|carousel|A rack of apron checks. The paper tags hang on little hooks that turn past a pointer.
mill|relay|A little lift for samples and receipts, clamped to the desk. The crank shaft lies in pieces above the cage.
mill|tubes|A maker’s model of the mill post. The short tubes turn on pins. A capsule rests in the brass sender.
mill|split|A duty locker with a ledge for dry papers. Two thin slots meet in a single keyway behind the brass plate.
mill|docket|The sample post goes out in canvas bags. The pockets here bear the starting stamps of yesterday’s rounds.
mill|sight|Sample drawers in a square tray. The mill has stamped two rows of pictures on the rim in permanent ink.
mill|imprint|A banded case sized for flat sheets. Wax from a key cast has caught in the grain round the lock.
mill|hoppers|A little sheet feeder on trial at the mill. The paper trays have been polished back to bare wood.
mill|lookingglass|The display tray has a sheet of looking glass in its lid. Paper shapes cling to the lining.
mill|grilles|A model of the hoist between the mill floors. Little slotted plates stand above a paper platform.
mill|weave|An order for labels in the mill colours. Lettered silk bands lie across a hand loom.
birds|table|A folding wallet stamped “Staff meals”. Each place card has a little envelope. A few rush seeds cling to the felt.
birds|mirrors|A field camera case folds out into a small light table. Narrow shutters run along its rim.
birds|lantern|A projector for the wardens’ evening talks. Two narrow slots open in the little lamp.
`.trim().split('\n')){
  const [id,mode,text,...extra]=row.split('|');
  const k=id+'/'+mode;
  if(!text||extra.length||equipment.has(k))throw Error('Invalid local fitting');
  equipment.set(k,text);
}
export function localSurface(venue,mode){
  if(!venue)return;
  const {family,id}=venue;
  return equipment.get(id+'/'+mode)||samples.get(id)?.get(mode)||samples.get(family)?.get(mode);
}
