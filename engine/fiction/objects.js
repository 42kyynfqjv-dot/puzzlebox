// Only the ordinary object in the currently examined room. No reading from
// the props, documents or names still out of view in the other rooms.
import {random} from '../random.js';

function set(text,count){
  const map=new Map();
  for(const line of text.trim().split('\n')){
    const [id,...words]=line.split('|');
    if(map.has(id)||words.length!==count||words.some(w=>!w))throw Error('Invalid local detail '+id);
    map.set(id,words);
  }
  return map;
}
export const keeps=set(`
rail|A guard in shirtsleeves carries it to the end of the platform and waits for the train to blow it cool.|Each time a train pulls out, the tea climbs one side of the cup and settles again.
tram|The conductor runs a thumb along it with the ease of someone stroking a well-behaved cat.|At the cut end there’s still a smell of tar, like the hot road at the bottom of the hill.
viaduct|The mason thanks you for your interest. The fern, he thinks, has been waiting a very long time to be noticed.|Your thumb follows the stem into the rock. The last leaf disappears beneath the cut.
coach|The smell is halfway between new shoes and a stable full of warm horses.|The driver has put a little polish on the brass. Most of the rest seems to have gone on the driver.
airfield|A draught puffs it up for an instant. A boy in the doorway puffs his cheeks out in reply.|An orange patch, taken from a different bolt of silk, goes almost pink in the light.
depot|The conductor empties the little pocket of the punch. A whole night sky falls into a wastebasket.|Even at the end of the shift the pliers close with a wonderfully decisive snap.
turnpike|In the curve of the silver your face is very small and your nose is enormous.|A little of the sporting page has come off on the keeper’s thumb.
cycle|The owner keeps it because it was on the foot that crossed the line first.|Wind whistles through the lace holes when somebody opens the shop door.
bus|The last person who wore it must have walked a little sideways. Even empty it wants to swing round a hip.|A dusting of road lies in the bottom, soft and pale as flour.
airmail|Your fingers come away smelling of the woods on the far bank.|The youngest member of the club has volunteered to wind it in again. Both arms are going round in hopeful circles.
port|A terrier watches with great interest until it becomes clear you have no intention of throwing it.|With the salt on your fingers you can almost feel the harbour tugging at the line.
beacon|The keeper remembers polishing these for the first time. “I was very proud of getting the soot off. Then we lit the lamp.”|The hinge opens without a sound. A breath of warm oil still clings to the brass.
rowing|The first person to use it had smaller hands than yours. The little hollows sit just inside your fingertips.|An old rower closes a hand around it. One shoulder swings back of its own accord.
canal|The boatwoman could turn one of these before she was tall enough to see over the lock gate.|The iron is cold. The little wooden handle still holds the warmth of somebody’s palm.
baths|A wash of sea salt has stiffened it into the shape of a pair of shoulders.|The bath attendant can fold a towel in a single movement. Yours comes out looking like a small blue tent.
dock|A carpenter takes it back by the head. The handle is offered to the smallest apprentice, ceremoniously.|The oak has a hollow, mellow note, almost the sound of someone asking to come in.
salt|A flake the size of a fingernail catches the light between the reeds.|“We used to wear them on our heads when it rained,” a worker says. “They made very poor hats.”
sail|The sailmaker slips it on in a moment. The leather has kept the exact bend of that hand.|One little crescent of leather beyond the stitching is still as pale as the day it was cut.
tides|The whole waterfront curves round it. A passing boat goes upside down for the length of a blink.|An apprentice breathes on the glass and draws a tiny ship. It sails away on a patch of mist.
knots|It rests on the bench like an animal that’s just tucked its nose under its tail.|The cadets used to practise in their pockets during speeches. You can see someone doing it now.
theatre|One corner has been squeezed into a tight little point by nervous fingers.|The smallest actors sit on it to watch rehearsals. Their feet keep time a good way above the floor.
cinema|The usher calls it the last few seconds of any good picture. That’s when people finally remember the sweets.|You unfold the tip. The smell of burnt sugar takes you straight back to your first evening in the stalls.
bandstand|The conductor made the dent at a particularly exciting rehearsal. The players still speak fondly of it.|A breeze turns an empty page. The pencil stays put, quite at home in its little valley.
puppet|The smallest member of the company offers a finger to shake. The paw tips politely into it.|The toes curl a little as the wood warms in your palm. You have the strangest urge to offer it a biscuit.
dance|A shoe brushes the tray. Fine gold dust rises and settles across the toe like pollen.|There’s a faint scent of pine. For a moment the floorboards smell of the wood they came from.
opera|Held against the light, each feather shows the blunt little strokes of a child’s scissors.|A singer unfolds it between one breath and the next. A whole row of programmes rustles in admiration.
radio|A sound engineer gallops a pair of imaginary horses across the table. They slow to a very dignified walk at the edge.|A little coconut still clings to one shell. The producer admits the company ate the props after rehearsal.
circus|The oldest juggler keeps one on the desk to stop the tent plans blowing away.|It sits very solidly in the curve of your hand. Up in the ring it looked lighter than an egg.
recital|A child sways companionably from side to side, a little faster at each end than the brass weight.|The teacher stops the tick. For the next few seconds you can go on hearing exactly where it ought to be.
shadow|A draught passes through them. On the wall a whole marsh bends in the wind.|The smallest leaf is a bit of writing paper. In the lamplight the ink looks like a water beetle.
garden|Each droplet holds a bright, upside-down pane of the glasshouse roof.|The gardener mists the air over a row of seedlings. Your sleeve comes away smelling faintly of oranges.
apiary|Even cold it smells of the last afternoon of a camping holiday.|A bee settles on the rim for a quiet wash, combing its antennae between its feet.
orchard|The handle creaks and the smell of the whole orchard comes up with it.|The picker says the smaller baskets used to be full before the bigger ones. Then the children discovered eating as they went.
tea|The leaf slowly opens in the damp air, almost flat against the bamboo.|The buyer offers the handle to you. Years of use have left the bamboo almost as smooth as glass.
roses|Beneath the cuff the thread is still the colour of fresh cream. The white outside has seen a lot of sun.|The gardener can turn the glove inside out in one pull. A little shower of dry petals follows.
arboretum|The paper crackles in your fingers. The great old tree feels quite different at this size.|At the edge a leaf got caught under the paper. Its fine veins run across a continent of bark.
plots|The last bit of earth falls away in a neat cone. Already a robin has come over to inspect it.|The gardener says an old spoon did the job for years. This one can go out in company.
lily|A bead of water hangs from a root, each tremor making the little globe stretch and shorten.|The basket nudges the edge of the pool with a soft, hollow knock.
seed|Held together they give a very fine imitation of a shower of rain on glass.|The seed sorter catches a fine dusting on a sleeve. It has the faint, peppery smell of a summer border.
blooms|A flower seller draws out a short green tail. “First bunch I sold on my own,” she says, and winds it back.|At the rim a ribbon has faded to silver. Under the next turn it’s as pink as a shell.
press|The printer has a red line to match, all the way down one immaculate cuff.|Even clean, the roller gives a little sticky sigh as it leaves the glass.
pottery|A little blue lake sits in the whorl of somebody’s thumb. The blue is deepest at the edge.|The potter tells you the tile came out of the kiln looking exactly the colour of the roof after rain.
loom|The weaver tosses it from hand to hand. Against the wooden frame the little click is as regular as a clock.|The ends have worn to a soft shine. In the palm it feels more like a small boat than a tool.
glass|The glassworker says a patient person could pull the stars out as thin as thread.|Through the curved side of the cane a row of distant windows becomes a single bright ribbon.
clock|The apprentice can tell when it stops from the other end of the shop. “It’s the silence that wakes you up.”|The fork dips in a tiny bow. Beside it your own pulse feels rather extravagant.
mill|Under the frame the table is soft with paper dust. Somebody’s drawn a little millwheel in it with a wet finger.|The maker lifts the frame in both hands. A thin curtain of water hangs for an instant between the wires.
violin|A curl winds itself round your little finger and stays there, a ring of honey-coloured wood.|The maker brushes the shavings into a box. Someone at home likes the smell of the workshop.
tin|As the wheel turns the word “Delicious” comes round and solemnly stands on its head.|A boy gives it a little spin. “We had those at Christmas,” he says. He means the biscuits.
lace|The pillow yields to your hand and slowly fills out again with a dry whisper of straw.|The maker’s daughter learnt the pattern before she could reach the pillow. She traces it in the air.
stone|The smoothest face is cool and faintly damp, like paving stones before the first feet of the day.|An apprentice turns it for you in a beam of light. A little constellation goes by.
hotel|The night porter puts the collar on before the last guests retire. A very light sleeper must be staying upstairs.|Even muffled, the note makes a passing waiter turn round with an expectant smile.
spa|The attendant pours a little water. A dozen faint bubbles come to rest against the white china.|The pitcher’s heavy enough empty. Full, it takes both hands and the sort of care you’d give a sleeping kitten.
bread|When the baker tips it up, the last of the flour comes down like fine snow.|A basket’s pale spiral has come off on the baker’s apron. There’s a smaller one on the apprentice’s.
lodge|Inside the cap somebody’s sewn a little loop just big enough for a mittened finger.|A small boy puts it on. The soft brim comes all the way down over his ears.
picnic|Held to the light, the square of cloth becomes a row of windows looking into a pink afternoon.|Where the fabric’s been darned somebody has patiently worked the checks back in, one red stitch at a time.
cocoa|The shopkeeper says a family once brought in a real shell and asked for a matching set.|The mould lies cool and heavy in your palm. The air above it smells like a birthday.
cafe|When the milk spills, a small blue star appears on the table and disappears under the waiter’s cloth.|The handle will take one finger, or two of the little girl’s at the next table.
dairy|The dairyman’s daughter used to call them her father’s wooden hands. He still does.|The maker sets down a little curl of butter. All along its side are tiny diamonds of light.
inn|An apple appears on the lid in the reflection of somebody’s lunch. A moment later it’s missing a bite.|The potter left a generous knob for the cook to get hold of through a folded cloth.
diner|It rattles very softly whenever a customer gets up from the counter.|The server has a way of giving the shaker a little wave before it goes on the table. The crystal dances inside.
library|The cover is the same flowered cotton as the librarian’s summer dress. There must have been a little left over.|The library cat once appropriated it for a week. A pale whisker still clings to the cloth.
mineral|The collector found it in a coat pocket at the end of a very long walk. Nobody remembers putting it there.|The quartz continues round the edge. Even in shade it holds a little of the light.
toys|A toddler sets off in pursuit, pleased to have met somebody who walks at exactly the right speed.|It follows the keeper to the far end of the table and comes back behind a length of red wool.
photo|A photographer sighs over the ring. “There’s a whole afternoon on the road in that.”|The cloth is softer than it looks. A tiny bit of blue silk keeps the edge from curling.
gallery|The painter ran out of names for the yellows. This one is simply called “Breakfast”.|Up close the little ridges make a furrowed field. A fly takes a long walk across it.
records|For a moment you can see the ghost of a spinning record in the pile of the felt.|The keeper brushes the felt very gently. Each sweep makes a dark fan that vanishes with the next.
maps|The cartographer eases the legs apart. In the span of one hand she can get almost all the way to the coast.|The brass has worn a shallow hollow in the lining of a coat pocket. It looks like the beginning of a bay.
fashion|A neat little crescent on the edge marks where the worker rests a thimble between stitches.|The embroiderer taps the muslin with a fingernail. Somewhere in that stretch of cloth there’s a very small drum.
fossil|Your fingertip rests on a fold that has outlasted entire forests.|A child compares it with a fresh leaf from the path. Side by side the years between them seem very short.
stamps|The collector picks up a single wisp of cotton. “An awfully small thing to lose a stamp over.”|In the polished ends the ceiling lamps shrink to tiny white dots.
stars|An apprentice has turned tonight’s sky all the way round to the night of a birthday.|From the other side the printed stars show through like dust on water.
weather|The little bead hangs on so long you find yourself waiting for it to make up its mind.|A visitor shelters it with the edge of a coat before remembering what it’s for.
birds|From the dry end there’s a sound like the pages of a book turning in a draught.|A marsh wren has expressed an interest in the loose ends. One green stalk gives a sudden tug.
ice|It takes a whole hand to hold the model of something that would once have vanished on a fingertip.|A child stands on tiptoe behind the model. A small eye fills the clear patch like a blue winter sky.
survey|The surveyor can carry a whole field’s width of it over one shoulder. You’re glad of the offer.|The chain settles link by link with a series of small sounds, like someone stirring a cup a long way off.
prism|The lecturer’s spectacles come and go in the reflection. The expression behind them remains extremely serious.|A young visitor laughs to see the table keep its legs while losing the whole of its polished top.
whales|The operator wipes it with a cloth and sets it on the counter. For a moment it seems to be listening to you.|A child cups a hand against the other ear. “That’s so nothing gets out the other side.”
dish|The last turn is as neat as the first. A small boy is keeping a fingertip at the place where he lost count.|Fine copper catches the light. For an instant a bright line runs from one end of the coil to the other.
wings|A butterfly lands so lightly that the only thing to give it away is a dark speck moving in the reflection.|A line of minute footprints ends at the water. A very small guest has walked most of the way round.
time|The clock keeper crosses the room in time with it. Apparently everybody on the staff does, sooner or later.|Your reflection comes closer and moves away again, a regular visitor in a house of brass.
auction|There’s a soft leather pad under the block. The auctioneer says the room next door subscribed for it.|The auctioneer weighs the gavel in one hand. Conversation along the back row falls to a whisper.
fish|A drop falls straight into the turned-up corner of a fishmonger’s apron. The fishmonger barely notices.|A little sprinkle comes down with each movement of the pan. The boards below have taken on a silvery sheen.
books|A pair of spectacles sits on the cloth head. The bookseller says somebody has to mind the shop during lunch.|The grains slip from one end to the other with a soft hiss, exactly the right sound for a snake.
spice|The grater’s fine dust makes your nose itch. From behind the stall comes a sympathetic sneeze.|The stallholder wraps it in a square of muslin. For the rest of the day the cloth will smell like cake.
hats|The apprentice’s fingerprints slowly disappear as the felt springs back into shape.|For the space of a breath the workroom smells of wool caught in a summer shower.
umbrellas|The maker remembers bending it in the steam from a family kettle. “There were a good many cups of tea that day.”|It hooks very comfortably over your elbow. The maker watches with the air of someone who’s measured it specially.
music|The tuner sets the plate against your hand. A little shiver runs through the metal and into your fingertips.|The instrument maker brushes the metal with a scrap of soft leather. Two bright bars of window light appear.
exchange|The buyer tips the cup very slightly. A little crescent of amber shines at the edge.|The lid lifts with a soft, damp click. Tea perfumes the cuff of your sleeve.
indigo|The dyer has the same little leaves in a fine blue line halfway up an arm.|A faint pattern of branches runs across the table where damp tools have been set down to dry.
pens|Two of the islands have run together. A pupil is making a case for a ferry service to the others.|The clerk turns the paper over. The oldest ink is a beautiful, quiet shade of grey.
hall|The cut end lifts with the slightest draught. Each time the door opens it gives a small green wave.|A councillor has worn the same shade to every meeting since the town settled on its colours.
chess|A spectator has fallen into the habit of leaning politely towards whichever clock is ticking.|The caretaker remembers a long afternoon spent trying to decide which clock was fast. “They took turns.”
rink|The attendant slips a loop of lace over it. A whole boot tightens up in a single practised sweep.|The handle’s still warm. Somebody has just left for the ice in a considerable hurry.
cricket|A passing player gives the shiny side a little extra polish on a sleeve without breaking stride.|The keeper turns the seam against a palm. In the soft afternoon light the stitches look like white shoes on red earth.
parcel|It has grown too fat for the carrier’s pocket. There’s a smaller one starting in the other pocket.|There’s an end of birthday gold among the brown and grey. A bright little parcel went out on somebody’s round.
carriage|The driver coils it over an arm. The leather remembers the bend and stays there like a sleeping animal.|The saddler has put a tiny flower in the stitching where the driver’s glove ends.
lido|The cork gives off a little of the day’s warmth, even under the shade of the awning.|A swimmer takes it under one arm. Out on the water the blue stripe almost disappears.
lanterns|Light shines through the young bamboo, bringing up the finest of the grain.|The boat maker lifts it to eye level. In profile it could be the rim of a very small moon.
pony|At the sound of the brush on a sleeve, two soft ears appear over the stable door.|The handle fits a small hand perfectly. It’s glossy at one end from years of careful brushing.
fair|The steward measures a grin for a small visitor. It gets wider every time the ribbon comes near.|All the early prizewinners are measured in a tidy hand. By the end of the afternoon the handwriting has grown to the size of the beans.
`,2);
export const everyday=set(`
Counter bell|A porter sets a cup down somewhere out of sight. “I was just putting the kettle on,” comes a voice.|There’s a shallow hollow under the button where years of impatient callers have polished the brass.|A passing child draws a little circle round the base with a fingertip, resisting a powerful temptation.|The spring lifts the button very slowly. Whatever hurry the visitors are in, the bell has plenty of time.
Hat stand|The hat gives off a smell of wet wool and the inside of a very tidy cupboard.|The brim has been tipped so often in greeting that the felt has softened just above the eye.|An old-fashioned hat brush has collected a soft grey fringe, exactly the colour of the hat.|A little feather trembles at the band whenever the door swings shut.
Inkwell|On the neck of the bottle, the ink has dried to the purple of the last plum in a bowl.|The pen beside it bears the unmistakable tooth marks of a difficult letter.|A sheet of blotting paper has gone soft with use. At the edge a tiny dog has been made out of a blot.|The bottle was once an expensive shade of black. Several refills later it has only the label to show for it.
Pen tray|The tray has been polished so often the smell of beeswax comes up when you lean near it.|There’s just enough life in the best of the pens for a very short letter.|At one end a single curl of wood is all that remains of a newly sharpened pencil.|Someone has tried out an extravagant capital letter on the wooden lip, then given up halfway round.
Twine|Finer threads have worked free and settled in a little nest on the table.|The end has been neatly whipped with a strand of silk, a small extravagance for such plain string.|It comes away gently from the ball, uncurling like the tail of a new fern.|It’s worn a bright stripe over the wood where parcels get tied up.
Packing tin|The newspaper is open at the weather. It was going to be a splendid week, ten years ago.|It once held biscuits. The makers have put a magnificent picture of a palace on the bottom.|An advertisement promises to teach you French by post. A hand in the margin has added “Merci”.|A fragment of the local sports page declares a splendid victory. The winning team has been folded under.
Teacup|The cup’s still warm where two hands held it. Its little handle is cold.|The saucer belongs to a rather grander service, all gilt edges and a thin black line.|A little spoon balances across the saucer. A drop of tea in the bowl reflects the whole ceiling.|Somebody has a great liking for sugar. The last mouthful sets like treacle when the cup tilts.
Sugar jar|The spoon is short enough to disappear inside. A little loop of cotton keeps it from sinking altogether.|Someone’s brought a second spoon for the visitors who like a great deal more sugar than they’re willing to admit.|A very small ant inspects the rim and sets off at speed, apparently with news.|The lid fits so well the air leaving the jar gives a faint whistle.
Oil can|At the shoulder the maker’s brass lettering is still bright under a coat of clear oil.|The handle’s too small for a glove. Two dark fingerprints mark the place it’s held most often.|A scrap of rag has been folded into a little bed for the can, dark and soft as velvet.|A bead of oil makes its way slowly back down the spout, gathering dust as it goes.
Thread spool|The little paper disc on the end has a picture of a lamb in a very fine coat.|A loose end skims your sleeve. It clings there all the way back to your wrist.|The wooden spool still bears the small grooves of a lifetime on a workbench.|At the end of the cotton the colour has kept beautifully, a little of yesterday’s daylight wound up tight.
Water jug|A window contracts to a trembling bright line in the water. The line widens as you lean close.|The glass is cool. On the outside, your fingers leave a little row of pale windows in the mist.|An air bubble in the handle has been on its way to the top for years.|The last person to pour left a trail of tiny drops. A small bird outside eyes them with interest.
Potted fern|At its feet a small china frog is almost lost in a forest of stems.|New leaves have pushed past the rim. The nearest one trembles where somebody’s sleeve has brushed it.|A tiny green fingerprint on the pot has survived the last watering.|At the very tip of the newest frond a single drop magnifies a patch of soft green hair.
`,4);

export function aside(s,game){
  if(s.closed||s.focus!=='prop'+s.location||!game.focus)return;
  const {name,skin}=game.focus;
  const {config:c,setting:{venue:v}}=s.world;
  const list=skin==='curio'?keeps.get(v.id):everyday.get(name);
  if(!list)return;
  const same=s.display.surfaces.slice(0,s.location).filter((_,i)=>s.display.listing.get('prop'+i).name===name);
  const choices=random('table/'+c.v+'/'+v.id+'/'+c.seed+'/'+name).shuffle(list);
  return choices[same.length%choices.length];
}
