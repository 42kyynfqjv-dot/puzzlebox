import {workshops} from './carbons.js';

// Each repair shows how the recovered part fits the earlier physical
// observations. Each row binds an action to one workshop and its part.
// None of these lines is ever sent with an uncompleted case.
export const jobs=new Map();
for(const row of `
rail|brass stop|You set the stop in the bright crescent beside the drum. The porter turns the handle, very slowly this time.
tram|felt-tipped clapper|You hang the clapper on the loop inside the bell. A few threads of red felt are still caught there.
viaduct|wedge of clay|You slide the wedge into the last slice of daylight at the crown of the arch. You take your hands away.
coach|trunk clasp|The clasp fits the rectangle the polish missed. You press the lid down to meet it.
airfield|balancing washer|You slip the washer over the bare end of the stand. For a moment the glider banks to the left, then steadies.
depot|turned finial|You slide the carpenter’s name back along the rail and turn the finial down over the bright thread.
turnpike|map crank|The crank fits the square end of the roller. You wind the long strip of cloth back through the years.
cycle|cutout disc|You ease the pierced disc between the two grooves inside the shade. A pair of feet settles on the pedals.
bus|retaining clip|You pull the route scroll up by its scuffed edge and fasten the clip over the paper. This time you can let go.
airmail|sliding eye|The eye slides along the waxed line almost without a sound. You hang the first little envelope from it.
port|double pulley|You pass the two curtain cords over separate wheels. A single pull now draws the ends of the cloth apart.
beacon|reflector collar|You settle the collar into the dusty ring beneath the dish. The reflector holds its angle as you step back.
rowing|link rod|You slip the ends of the rod into the empty eyelets beneath the little boat. The crews move together at last.
canal|perforated rose|The holes in the rose are hardly wider than a hair. You turn it onto the bare thread at the end of the spout.
baths|glazed curl|You press the curved tile into the crescent of bare mortar. A fingertip can follow the blue line all the way round.
dock|wooden roller|You fit the roller across the mark on the cradle. With the hull back in place, the cloth lies smooth beneath it.
salt|porcelain foot|The little foot covers the clean circle under the stand. You press the rim with one finger. No wobble.
sail|bronze toggle|You slip the bronze toggle through the long loop at the corner of the cloth. A tug on the line takes up the slack.
tides|graphite shoe|A little graphite comes off on your thumb as you ease the shoe beneath the spring. The recorder arm touches down.
knots|boxwood bead|You fasten the bead at the narrow part of the braid. Now it catches under the guide and the whole bell arm lifts.
theatre|grooved spool|You wind the loose cord into the groove on the spool. Behind the chimney pots a thread pulls taut.
cinema|slotted shutter|You settle the shutter against the bright ring on the reel. Each little slot lets just one picture through.
bandstand|lyre clip|You squeeze the arms of the little brass lyre and slip the top of the music between them.
puppet|nodding crossbar|You hook the two loops behind the fox’s ears to the new crossbar. A careful tilt, and his nose dips.
dance|walnut spline|The thin strip of walnut bridges the notch in the rose and its twin in the border. You try a cautious turn on one heel.
opera|silver star|You sew the little star back along the old needle holes. The last stitch disappears into the pile of the velvet.
radio|spiral baffle|You slide the wooden spiral into the drum. Now the seeds have to take the long way down. The producer gives you your cue.
circus|locating peg|You press the peg into the blue-edged hole. The end of the arch stops turning and you can let go.
recital|locking collar|You seat the collar on the unworn band beneath the platform. The teacher tries it once more, with both feet.
shadow|paper pivot|The tiny pivot goes through both circles in the paper. You lift the heron by its body and let the wing swing free.
garden|amber filter|You slide the amber filter into the empty channel. Warm light spreads across the white petals.
apiary|hexagonal base|You turn the base until all six sides match the impression in the wax. The lantern sits squarely on the stand.
orchard|swivel stud|You line up the hole in the pointer with the one behind the pear leaf and fit the stud through both.
tea|cedar seal|You press the cedar seal into the groove under the lid. The lid settles into it with a soft sigh.
roses|hood stay|You lift the hood along the worn arc until the stay holds. Both hands are free for the first time all morning.
arboretum|guide shoe|The little shoe rides along the brass track. You lower the magnifier onto it and ease the lens towards the centre.
plots|table leaf catch|You reach under the table and set the catch across the join. Someone at the other end gives the cloth a good hard pull.
lily|end flange|You slip the flange over the pale ring at the end of the roller. The cloth winds up neatly between the two edges.
seed|measuring slide|The slide fits the worn slot under the hopper. You let a few beans settle into the hollow, then draw it out.
blooms|floral fastener|You bring the wire loops together and close the fastener under the last two flowers. The join disappears under a petal.
press|wooden spire block|The little block fits beside the clock tower. You roll ink over the spire until its tip shines.
pottery|cork ring|You nest the smallest bowl on its ring of cork. A narrow band of daylight shows between the rims.
loom|gold bobbin|You settle the bobbin in its cradle and draw a line of gold through the waiting loops on either bank.
glass|green pane|The curve of the pane follows the empty recess exactly. As you press it home, green light spills over your fingers.
clock|brass cam|You fit the cam beneath the little lever. The high side lifts it just as the hands come together.
mill|wire fern|You fasten the fern to the mould through the old pinholes. Where the wire stands proud, the new paper settles just a little thinner.
violin|ivory-coloured swivel|With a quarter turn of the swivel you catch the bow against the velvet. You close the case very gently.
tin|stub axle|You press the axle into the bright hole behind the red wheel. All four wheels touch the table at once.
lace|stretching comb|You settle the comb along the row of dents and slip a loop of lace over each tooth. The loose edge draws straight.
stone|bronze gnomon|You stand the bronze fin in the groove below the carved sun. For a moment your own hand shades the dial.
hotel|brass counterweight|The weight slips into the hollow under the seat. You set the little chair among its heavier neighbours.
spa|silver beak|A turn of the silver beak closes the gap below the bird’s eyes. You hold a cup beneath its bill.
bread|carved wheat stamp|You press the carved oval into the handle and dust it with flour. The baker slides a fresh piece of dough towards you.
lodge|pine dowel|You straighten the little sign and push the dowel through the joint. The post holds when you take your hand away.
picnic|willow brace|You work the brace into the pale gap in the weave. The shelf sits level, just clear of the jar.
cocoa|caramel coupling|You ease the sugar coupling through the little eyes on the engine and the carriage. A flake of caramel lands on your cuff.
cafe|narrow throat insert|You fit the narrow insert inside the wooden collar. You turn the glass over.
dairy|clover insert|You fit the three leaves to the end of the stem. With the stamp face down, you give the handle a firm press.
inn|window stay|The stay catches at the end of the scrape on the sill. You ask someone to open the front door.
diner|levelling foot|You turn the little foot on its brass thread until the last corner just touches the counter.
library|linen page band|You lay the soft band over the margin and draw the ends under the cradle. The heavy cover stays open.
mineral|pivot pin|You bring the brass leaves together and drop the pin through both. The two halves can turn without slipping apart.
toys|bridge rail|You bridge the gap with a single length of rail. Both ends click into the notches on the banks.
photo|registration pin|You put the pin through both little holes at the waterline and turn the prints until the two halves of the jetty meet.
gallery|silk draw tab|You sew the tab onto the old line of stitching. The picture slides beneath your fingers like a change in the weather.
records|drive belt|You slip the belt over the two narrow wheels. A turn of the crank now reaches all the way to the top of the little tower.
maps|corner tab|You tuck the loose corner under the triangular tab. The last stretch of coast comes into line.
fashion|centre loop|You stitch the loop to the centre of the binding and hang it on the bare hook. The weight of the cloth settles evenly.
fossil|plaster whorl|You set the little curl into the hollow and turn it until the ridges on both edges meet.
stamps|clear corner|The transparent corner slips into the triangular slit. For the first time you can see the very edge of the sheet.
stars|sliding mask|You slide the mask into the guide between the plates. A flick of your finger changes one view of the sky for the other.
weather|bearing cup|You lower the little cup over the polished point. The pointer balances as lightly as it did on your fingertip.
birds|field lens|You settle the lens into the far end of the telescope. The reeds jump into focus first.
ice|alignment spine|You run the spine through the clear sections. One by one the layers settle into line.
survey|sight thread|You draw the fine thread tight between the nicks in the brass rim. From behind it you can see a line across the landscape.
prism|slit plate|You slide the plate across the front of the box. A narrow ribbon of sunlight falls on the glass.
whales|cam follower|You seat the follower in the socket under the whale. It rides up the wheel and lets the tail sink again.
dish|eccentric wheel|You fit the wheel into the curved track. Its off-centre turn lifts one end of the little rod.
wings|polarising disc|One flat edge on the disc matches the flat on the rim. You set it behind the photograph and turn the handle.
time|cord cleat|You fix the cleat over the old holes below the mast. One turn of the cord around it holds the weight.
auction|number drum|You slip the numbered drum onto the axle behind the window. The handle catches on the very first turn.
fish|bell cord|You run the cord through the brass ring and tie it to the lever behind the counter. One short pull will carry all the way to the bell.
books|runner block|You fit the little block beneath the far rail. The edge of the glass settles level with the page.
spice|spring tongue|You set the spring tongue against the notched rim. You turn the wheel a little way and let go.
hats|curled plume wire|You hook the curl of wire into the hatband and slip the silk loop under the bird’s wing onto the other end.
umbrellas|bamboo rib|The rib slides along the loose sleeve of cloth. You tuck its tip into the small pocket at the hem.
music|music rest pin|You raise the rest until the holes line up. The pin slips through both arms beneath the heavy book.
exchange|cedar divider|You slide the cedar strip into the grooves in the drawer. The two samples each have a compartment of their own.
indigo|hem weight|You slip the weight through the little opening and smooth the hem over it. The cloth falls straight.
pens|ink feed|You settle the feed into the groove under the nib. A thread of ink runs right to the point.
hall|crest insert|The crest sits squarely in the hollow at the centre of the press. You lower it onto the waiting wax.
chess|hinge spacer|You slip the spacer under the brass leaf and unfold the board. A fingertip can barely feel the joint.
rink|edge batten|You slide the batten through the long hollow seam. The edge of the flag straightens in your hands.
cricket|felt saddle|You lay the felt along the curve of the cradle and settle the handle into it. The bat stays exactly where you put it.
parcel|trigger paddle|You seat the paddle in the slit under the mouth of the box. Now a falling letter can reach the little arm.
carriage|retaining ring|You set the crest upright and tighten the ring around the picture holder. It stays put as the carriage rocks.
lido|lifting cord|You tie the cord to the little eye behind the finish plate. The smallest movement of the lever now reaches the flag.
lanterns|clay ballast|You press a square of clay into the empty pocket in the hull. The little deck levels out as you take your finger away.
pony|ribbon slide|You feed the satin through the slide along its old creases. The wide loops on the back of the rosette draw snug.
fair|stand brace|You fit the brace into the slot on the back leg. It stops at the pale patch, holding the stand open.
`.trim().split('\n')){
  const [site,part,action,...rest]=row.split('|');
  if(!site||!part||!action||rest.length||jobs.has(site))throw Error('Bad repair action for '+site);
  jobs.set(site,{part,action});
}

export const visiting=new Map(`
camera|You fit the timer to the camera and send the photographer round to the front. Someone shuffles over to make room.
capsule|You lift the lid. The first staff have left one corner empty for the people who would open it today.
lantern|You ease the painted glass into the lantern. The light fades. A small patch of colour appears opposite you.
medal|You hold the medal up to the light. When you call for attention, even the people at the back stand up.
pressing|You roll out a little ink, press the first card down on the carved face and peel it up by one corner.
miniature|You take the little exhibit in both hands and hold it up for everyone who helped make it to see.
curtain|You settle the runner into the worn grooves of the rail. This time the cord takes the weight of the curtain.
photograph|You ease out the curled edges of the older picture and line up the two doorways.
`.trim().split('\n').map(q=>q.split('|')));

export function accomplished(setting){
  if(!setting.mission)return;
  if(setting.story==='repair'){
    const job=jobs.get(setting.venue.id);
    if(!job||job.part!==setting.mission.object)throw Error('Wrong part on the workbench');
    return job.action;
  }
  if(setting.story==='witness'){
    const record=workshops.get(setting.venue?.id)?.witness;
    if(!record||record.object!==setting.mission.object)throw Error('Wrong exhibit on the table');
    return record.action;
  }
  return visiting.get(setting.story);
}
