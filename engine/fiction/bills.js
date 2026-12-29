// Text printed on a shared invitation. This is the premise in a line,
// distinct from the first-person job or dialogue in the opening scene.
// No inspection of objects, event sequence, or solved state belongs here.
import {expandedProgramme} from '../third/deal.js';
import {card} from '../programme/appearance.js';
export const localBills=new Map();
for(const row of `
rail|Everyone is dressed for the seaside. The station has other ideas.|The guard is retiring, and one of his colleagues has been left out of the speeches.
tram|Halfway up the hill, the crowd are waiting for a sound they know by heart.|One of the first passengers came aboard in a flowerpot.
viaduct|The smallest bridge in the valley is due to carry its first traffic.|How many arches has the viaduct? That depends on which generation you ask.
coach|The trunk is ready for its portrait. The contents keep insisting on being in it.|One traveller slept in perfect comfort on the old oak coach.
airfield|The glider hasn’t left the window, and already it’s banking into a turn.|They painted a name in the sky. Somebody down on the grass must have seen it.
depot|Of all the things that might slip off a tram seat, this one has been there the longest.|Hundreds of readers boarded a tram that didn’t move an inch.
turnpike|The whole of the old road is here. Only the final mile is open.|One regular at the toll house never paid a penny.
cycle|The audience came for the swallows. So far they’ve seen a circle of light.|The winning bell was smaller than a thimble. How big was the bicycle?
bus|A class trip, a new route and a list of stops that won’t stay put.|The first bus came out of winter smelling very strongly of apples.
airmail|The post is supposed to fly over the courtyard. The letters are still on the ground.|Before there was a bridge, a child sent a letter across the water by air.
port|The new ferry has a name. Two very small curtains are keeping it to themselves.|A passenger took a return ticket and beat the ferry home.
beacon|The keeper’s harbour fits on a tea tray. Its light keeps wandering up the wall.|Sailors remember an evening signal that never made it onto a single chart.
rowing|The crews are ready. On the prize table the rowers can’t quite agree on a stroke.|The photograph shows an empty seat. The crew insist the cox was in the picture.
canal|On a little patch of moss, a day of gentle showers has gone badly off course.|A house painted upside down took first prize along the canal.
baths|Just one short stretch of blue keeps the dolphin from its reflection.|The very first swimmers left a welcome. You can’t read it from the water.
dock|There’s a boat to launch, a sea made of cloth and a whole yard of anxious apprentices.|In the first photograph the ship appears to float in midair.
salt|Each guest at supper has been promised a view of the little white salt pans.|The menu names the streets of a village that lasted exactly one supper.
sail|A whole harbour’s worth of sewing lies in a heap at the foot of the mast.|Everyone sent a square for the sail. One sailor sent something else entirely.
tides|The tide is still coming in. On the chart it’s gone missing altogether.|On the calmest of afternoons the gauge recorded an enormous wave.
knots|Behind the door, a company of teapots is waiting for the bell.|A single rope became a whole row of handles. None of the cadets saw anyone make a cut.
theatre|It’s nearly time for the first performance. The moon is still below the chimneys.|At the last school play, someone above the curtain clapped first.
cinema|The parade took an hour to pass. In the hand viewer it goes by in a blink.|There’s a whole minute of film no one remembers seeing.
bandstand|The conductor is ready for the second page. The wind prefers the first.|The old programme lists an extra musician whose instrument was the weather.
puppet|There’s a very good pear on offer, and a wooden fox who can’t say yes.|The theatre’s most celebrated fox had a job long before his stage debut.
dance|When the first dancer turns, part of the floor turns too.|The old dancers say the floor could sing. Tonight’s teacher would like to hear it.
opera|One small patch of darkness in a painted sky. One very worried young singer.|The children’s first opera had a part that never made a sound.
radio|Tonight’s listeners won’t see the picnic. They’ll have to hear the rain.|A tiny studio, a very long corridor and a bag of letters from curious listeners.
circus|The circus has a rainbow you can hold in your hands. At the moment someone has to.|A travelling juggler always had a full house in his coat pocket.
recital|A beautifully polished piano stool is getting a little lower with every bar.|Someone called Treacle had a seat at the very first recital.
shadow|The heron can walk from one side of the screen to the other. Tonight it has to fly.|A single leaf once filled the whole stage. How did it fit in the scenery box?
garden|The orchid opens at night. Its painted twin is disappearing in broad daylight.|One star on the keeper’s calendar marks a night when nothing flowered.
apiary|The honey stall’s smallest performers are all flying downhill.|The first blue ribbon at the honey fair went to someone without a hive.
orchard|A new branch on the orchard family tree is proving very difficult to point out.|They remember a tree that grew green on one side and gold on the other.
tea|The tasting is meant to be a surprise. There’s a delicious smell coming from the chest.|The little cloud above the teacup was somebody’s idea. Who drew it first?
roses|The new rose has very fine stripes. Seeing them takes a spare pair of hands.|An old photograph, an extraordinary rose and a thumb in precisely the wrong place.
arboretum|The pine has had a great many birthdays. Half of them are out of reach.|For years, visitors stopped beneath the oak to look at the ground.
plots|Supper is nearly ready. A gap is opening up between the guests.|The garden judges once awarded a prize with their eyes closed.
lily|Each turn of the handle sends another water lily out of the picture.|There was a bridge over the lilies. No visitor was ever allowed to cross it.
seed|At this rate the first few pupils will have beans enough for the entire school.|One little bean has seen more of the world than any of its gardeners.
blooms|A photographer is here for a perfect circle of daisies. Somebody’s holding one end.|The flower hall once kept an entire wall of daisies in bloom through the snow.
press|All the old square is there in ink except the very top of the town.|There’s a story about a cat that slept inside a single letter of the town paper.
pottery|Three bowls in a window have been making a very polite knocking sound.|Someone very small helped make the oldest bowl in the workshop.
loom|A golden thread has reached the river. The reunion is on the other bank.|The weavers remember a whole street in the border. The new guide sees stripes.
glass|A single white bar of sunlight has cut the sea-green window in two.|The old library window told the time exactly once a day.
clock|Twelve strokes on a miniature clock. The little procession appears to have changed its plans.|The clockmaker kept one minute of every Saturday for a very particular appointment.
mill|Hold the new paper up to the light. The border is perfect. Where’s the fern?|The proudest moment at the mill was the day a beautiful sheet of paper sank.
violin|The apprentice is ready to leave. The bow won’t stay put for the journey.|Four musicians signed their names. All you can see is the maker’s.
tin|The apple cart is leading the toy parade in a very small circle.|The catalogue promises a fifth wheel. Every count so far has stopped at four.
lace|Something is pulling the lace river towards one bank.|The little boat on the guild’s map is travelling backwards, quite deliberately.
stone|The stone is beautifully cut. The sun is out. What’s become of the shadow?|The mason signed the sundial somewhere the sun would never see.
hotel|The porter would appreciate a little help with the smallest chair in the hotel.|Every winter the hotel laid a place beside the piano. Nobody ever booked it.
spa|The silver bird was meant to greet the guests with a fountain. It’s getting a rather wet back.|Visitors to the springs remember bubbles climbing a perfectly dry window.
bread|A whole row of village loaves is waiting for the baker’s mark.|Who took the first warm roll from the sill while the whole village was asleep?
lodge|Two paths leave the woods. On the guide’s model the way home points straight down.|A trail of footprints ends in the middle of a snowy field.
picnic|The whole picnic fits in the basket, provided everyone can do without jam.|The club always packed one extra sandwich. The only name in the book is R.B.
cocoa|The train in the window is running on time. The passengers haven’t left the station.|One morning the queue at the sweet shop asked for railway tickets.
cafe|The coffee is on its way. The poets have already run out of time.|A new poem every morning. By the time breakfast was over, the words were gone.
dairy|The creamery’s first cheese is waiting for a little luck on the wrapping.|The most useful bell on the farm never made a sound.
inn|There’s a fine view of the painted apple from inside the kitchen. Outside, business is slow.|The longest stay at the inn has run to more than a hundred years.
diner|On the revolving stand, every slice of pie is headed for the same customer.|The diner sets aside a stool every year for a judge who’s never sat on it.
library|The moment the librarian steps away, the first book in the collection closes itself.|A very small visitor left a muddy footprint in a very important book.
mineral|A roomful of visitors have come for the amethyst. So far they’ve seen two grey stones.|The founder had a stone that could write its own name.
toys|A river, a train full of wooden passengers and a gap no wider than a finger.|Two shops, one little railway and an order small enough to fit on a toy train.
photo|The whole harbour is slipping towards the fish quay in the new picture.|One face in three different boats. The photographers insist it’s an honest picture.
gallery|An old frame holds two views of the same hills. It’s stuck halfway between them.|The artist painted a landscape with a real window in it. Where is it?
records|The little bell ringers in the window haven’t taken a bow since breakfast.|Eight bells in the tower. Nine on the recording.
maps|In the new atlas the village square has drifted out to sea.|One mapmaker put the same island in two places on the very same day.
fashion|A little fold in the silk has swallowed half the names on the banner.|The tailor claimed to have the finest view in town in a coat pocket.
fossil|The spiral on the touch table disappears under your finger.|What was an ordinary button doing among the most important fossils in the collection?
stamps|The rarest part of the whole sheet is the bit nobody can see.|A letter to the house next door took the longest postal journey in the collection.
stars|Two nights are showing in the viewer at once. Which way did the comet go?|An extra star in a school photograph has eluded every telescope.
weather|According to the studio’s model, the wind always comes from the direction of the tea table.|There’s a tiny teacup beside some of the forecaster’s most beautiful clouds.
birds|There ought to be two cranes in the viewer. From here they look like clouds.|The artist was very particular about the shadow at the crane’s feet.
ice|In the guide’s hands, a whole winter has slipped sideways.|A snowflake in the collection bears the date of the hottest day of the year.
survey|There’s a path over the hill. The walkers can see everything except the line to follow.|One small bend in a mile of straight road has puzzled walkers for years.
prism|Everything is ready for a demonstration of colour. So far the screen is white.|A lecturer once promised to save a blue shadow for the next class.
whales|The sea is rolling by. Everyone on the pier is waiting for the whale to dive.|A roomful of listeners remember sitting in a boat far too big for the door.
dish|The recorder has drawn a very fine straight line where the sky should be.|Every lunchtime the observatory picked up a signal a little closer to home.
wings|There should be a flash of colour at every turn. The butterfly’s wing is stubbornly grey.|The quietest butterfly in the collection sat on the same flower all summer.
time|The harbour’s noonday signal is a grand sight. On the model it gets halfway there.|The clock kept perfect time. At the harbour, noon always came early.
auction|A children’s sale is about to begin. The board has forgotten how to show a bid.|The highest price at the very first sale was paid for a box that appeared to be empty.
fish|The new counter is ready. For the first time the gulls have the last word.|The market’s first customer arrived by air.
books|Halfway along the author’s proof, the reading glass skips a line.|The author promised a place in the book to its first reader. The printer can’t find her.
spice|The market school’s first lesson was supposed to be one spice at a time.|The cook had a map you could follow with your eyes shut.
hats|One of the silk swallows on the parade hat is meant to take flight.|Every walker wore a bird on the first spring outing. All you can see are flowers.
umbrellas|A little patch of sunshine is missing from the parade stand.|On the wettest day of the parade the photographer found a perfect blue sky.
music|It’s difficult to play with both hands when one is holding up the book.|An entire rehearsal in a library, without disturbing a single reader.
exchange|One gentle pull on the sample drawer and every tea in the house becomes a blend.|A whole tea shop began with an order small enough for an ordinary envelope.
indigo|At the street banquet the blue tablecloth is beginning to behave like the sea.|The guests want to know how the dyer put a white river through a bolt of blue.
pens|The inkwell is full. The new school pen is still drawing islands instead of a line.|Two children claim the very first signature in the school book. The teacher believed them both.
hall|The wax is warm and both mayors are waiting. The centre of the seal is quite blank.|The town crest is said to contain an entire second town.
chess|On the travelling board a pawn has just made a move of its own.|A championship played by post, with a single envelope and no loose paper.
rink|From the far side of the ice the club flag has almost disappeared.|The skaters drew an enormous snowflake. From the seats nobody saw a thing.
cricket|The veterans have come to see their signatures. The bat keeps turning its back.|The longest innings on record belongs to someone who never set foot on the pitch.
parcel|The mailbag is filling. The little red flag on the postbox hasn’t stirred.|Every week the house had a different address. Every week the letters arrived.
carriage|The lantern is shining beautifully. The little crest on the wall is upside down.|A carriage full of travellers could see home from miles away.
lido|The swimmers touch the wall together. The little flag keeps the result to itself.|The swimming club once crossed the town without leaving the pool.
lanterns|The lantern on the little paper boat is almost touching its own reflection.|Each time the boat came back to the bank, a new passenger was aboard.
pony|The audience has a very good view of the back of the prize.|Beside the champion’s rosette was a prize smaller than a postage stamp.
fair|There’s a beautiful picture on the prize plate. The ceiling has the best view.|The prize got a little bigger every year. The winner has come back to see it.
`.trim().split('\n')){
  const [id,repair,witness,...rest]=row.split('|');
  if(!id||!repair||!witness||rest.length||localBills.has(id))throw Error('Invalid playbill '+id);
  localBills.set(id,{repair,witness});
}

export const events={
  camera:'The whole staff should be in the portrait. Who’s going to take it?',
  capsule:'The first people to work here left a little room for the people who’d come after them.',
  lantern:'After sunset there’s to be a remarkable picture show. So far the wall is beautifully blank.',
  medal:'The guest of honour is here. The carefully kept secret has been kept a little too well.',
  pressing:'Every child was promised a picture small enough to take home in a pocket.',
  miniature:'One guest can’t come to the show. The staff have promised to bring the show to them.',
  curtain:'The guests have counted to three. They’re still looking at the curtain.',
  photograph:'One place, two views, years apart. Only the new picture has turned up.',
  proof:'The press has stopped. There’s still time for one last correction.',
  voucher:'The order is ready. The clerk has a question about who can collect it.',
  loan:'The event of the season may come down to a single signature.',
  invitation:'The guests are arriving. The ushers have plenty of seats and a very short memory.',
  circuit:'A problem with the lighting, just when everything’s ready to go on show.',
  credit:'The speech begins with a thank you. Two of the names are still a mystery.',
  chain:'One name comes first. The people who signed the book can’t agree on whose.',
  relief:'Everyone remembers the start of the shift. The last handover is a different story.',
  borrowed:'The exhibition is over. The tricky part is giving everything back.',
  delivery:'A delivery that should have gone straight through has yet to reach its owner.',
  replica:'Someone has gone to a great deal of trouble to make an extraordinarily good copy.',
  keepsake:'Something put away long ago is waiting for the right person to bring it out again.'
};

// Deliberately accept only public setting information. Never serialize
// the setting, which also carries the private item and the resolution.
export function playbill({setting:{venue,title,story},config}){
  // A loose insert and a slipping coastline used to share a title.
  // A new reader can tell the two Portolan commissions apart.
  if(venue.id==='maps'&&story==='repair'&&expandedProgramme(config))return 'The Village at Sea';
  return title;
}
export function invitation(w){
  const {setting:{venue,date,story},config:{v}}=w,title=playbill(w);
  const hook=w.setting.show?card(story,w.setting.show.slot).hook:
    story==='repair'||story==='witness'?localBills.get(venue.id)?.[story]:
    events[v==='1'&&story==='loan'?'borrowed':story];
  if(!hook)throw Error('Missing playbill');
  return {site:venue.id,venue:venue.name,title,date,hook};
}
