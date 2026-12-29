import {company} from './company.js';
import {random} from '../random.js';
import {rotation,expandedProgramme,returnVisit} from '../third/deal.js';

// A particular place, a particular public occasion or the personal
// interests of this visitor. Never mix a question with an unrelated reply.
// Neither the venue nor the people here can identify a lock or an answer.
function exchanges(text,count){
  const by=new Map();
  for(const row of text.trim().split('\n')){
    const [key,start,finish,...extra]=row.split('|');
    if(!key||!start?.includes('~')||!finish||extra.length)throw Error('Incomplete exchange '+key);
    if(!by.has(key))by.set(key,[]);
    by.get(key).push({start,finish});
  }
  for(const [key,parts] of by)if(parts.length!==count)throw Error('Wrong number of conversations for '+key);
  return by;
}

export const local=exchanges(`
rail|~ can tell a train by its whistle. “That one’s coming in from the coast. You can almost hear the gulls.”|A child goes by trailing a ribbon of seaweed. ~ looks pleased. “They like to wave out of the window before the train’s quite stopped.”
tram|“First time up?” ~ asks. “My mother used to make me turn round and look downhill. She liked to see the garden.”|~ shows you the garden between two roofs. Six white sheets on the line, each the size of a postage stamp.
viaduct|~ claps once. Under the bridge a small audience claps back. “Best place in the world to make a speech.”|You try “Ladies and gentlemen”. The last gentleman takes so long to arrive you give up on the rest of the speech.
coach|A horse puts its head in at the open window. ~ feels in both pockets. “You’ll have to come back on payday.”|It comes back considerably sooner than that. ~ divides an apple into three. You’re given the bit with the stalk.
airfield|Above the field a glider swings into the sunlight. ~ tilts sideways with it, spilling a little tea.|The glider banks the other way. You catch the saucer. “Thank you,” says ~, eyes still on the sky.
depot|~ points out a row of apprentices polishing brass. At the end of the line a small boy makes faces in the handrail.|The head fitter stops at the boy. He gives a critical nod. The whole line of apprentices lets out its breath.
turnpike|“Once we charged a man for a cart and six ducks,” says ~. “The ducks were walking. He made a very good case.”|You ask about the fee for a duck. “Six went through,” ~ says. “They paid us an egg on the way back.”
cycle|From the yard comes a little burst of bells. “The club will be away any minute,” says ~. “All they’re waiting for is the captain.”|A rider with a magnificent moustache sails past. “That’s the captain,” ~ says, just as the entire club turns round and comes back for him.
bus|~ has a booklet of walks from every stop on the line. Half of one page is taken up by a very detailed drawing of a gate.|“That’s my walk,” ~ says. “If you go through the wrong gate you’re in my aunt’s kitchen garden and you’ll have to stay for lunch.”
airmail|~ is weighing a letter from a child. A small lump keeps sliding from one corner of the envelope to the other.|The sender comes back for a last look at the pebble. “My cousin’s never been to the sea,” he explains. ~ supplies some more paper.
port|A gull is perched on the ferry roof. “Off to visit the island,” says ~. “Never once seen that bird fly across.”|The ferry comes back with two gulls. “Brought a friend,” ~ says, and waves them both ashore.
beacon|On a scrap of paper ~ is making a list of all the weather you can see from the window. You suggest sunshine.|The scrap comes back with your addition in very small letters. “I gave it as much room as I thought it deserved.”
rowing|~ points out a crew practising on the bank. A little dog is running backwards and forwards at the proper stroke.|The crew stops for a rest. The dog sits and waits. “Our most reliable coach,” says ~. “Always insists on another lap.”
canal|A boat slides slowly past the window. “I’ve been trying to say good morning to the fellow at the back,” says ~.|The stern comes level at last. Two men take off their hats. ~ leans out. “Good afternoon, gentlemen.”
baths|A patch of reflected light dances on the ceiling. ~ tells you a small visitor once insisted there was another swimming pool up there.|You lie back in a chair and look. There’s a ripple above your head where somebody seems to have put a foot in.
dock|~ is collecting the curls that fall from the plane. “The shipwright says he can tell how sharp the blade is by how far they go.”|A shaving long enough for a sash lands across your shoulder. The shipwright takes a bow. ~ asks you to turn round for a better look.
salt|“Look what a morning can do,” says ~, holding up a black sleeve. There’s a thin white line where the cuff got wet.|The sleeve has dried. Along the line are hundreds of tiny cubes. You and ~ spend a moment trying to pick out the most perfect one.
sail|~ can sew a straight line of stitches while looking out of the window. “I learnt on the deck of a boat. You had to keep an eye on the boom.”|You try looking away for a moment. ~ examines the result. “I see it was quite rough out there.”
tides|~ lays a fingertip beside the moving pen. “Somewhere out there the whole sea’s doing that. I used to think the pen was in charge.”|Through the window you see a little boat pull at its rope. ~ looks from the boat to the pen. “Sometimes I still wonder.”
knots|~ passes you a length of soft rope. “At the end of our first lesson we all had to tie our own shoelaces again.”|You ask why. ~ puts one foot up on a stool. The bow is a thing of beauty. “We had higher standards by then.”
theatre|~ is learning the understudy’s part. “I come on, hand over a letter and go off. Sounds simple until you’ve seen the size of the desk.”|You watch ~ make a flawless delivery to a chair. “Now if I can do that with the king sitting in it, I’m made.”
cinema|“We once had a lady write in about the audience,” says ~. “She wanted the same people back the following week.”|You ask ~ what was so special about them. “She’d never heard her husband laugh like that. Thought it must be the company.”
bandstand|A very low note makes the glass hum. ~ touches the pane with two fingers. “I can tell when my brother’s playing.”|The note comes again, with a little wobble at the end. “There,” says ~. “He’s seen me at the window.”
puppet|~ does a passable imitation of a man climbing a ladder, using two fingers and the buttons on a coat.|By the top button a small crowd has gathered. ~ looks down. A child has thoughtfully supplied a handkerchief for the landing.
dance|~ knows a corner where the floorboards complain on every turn. “I thought it was part of the music for years.”|The dancers stop. A single, quite distinct squeak comes from the corner. ~ applauds the solo.
opera|Through the wall a singer is holding a note. ~ starts walking round the room, mouthing the number of steps.|“All the way round and halfway back,” says ~. “On a good day she can get me to the end of the street.”
radio|The red light comes on. ~ takes a biscuit out of a paper bag with the care of a watchmaker lifting out a spring.|The light goes out. ~ takes an enormous bite. From the next studio a voice calls, “That was splendid. Could we have it again for the breakfast scene?”
circus|~ is carrying three oranges. A small boy follows at a respectful distance. “He’s been waiting for me to throw them in the air.”|The boy solemnly offers a fourth orange. With obvious relief ~ hands him two. They practise passing them back and forth.
recital|At the piano a pupil is practising a very low bow. ~ bends beside her. “She wants to be quite sure nobody can see her smiling.”|The pupil rises, perfectly serious. Beside her ~ is smiling so widely it sets off the entire front row.
shadow|On the wall ~ makes a rabbit with one hand. It sniffs the air. The other hand is busy with something that has a very long neck.|The rabbit grows an enormous pair of ears. “I was aiming for a giraffe,” says ~. “I think they’ve got mixed up.”
garden|~ has written “Iris” on the misted glass with a fingertip. A thin tendril is creeping across it. “I’m waiting to see what it does with the dot.”|A drop of water rolls the length of the tendril and hangs there over the little i. ~ sits back, quite content.
apiary|~ takes the lid off a jar of honey and holds it up. There are several tiny bubbles. “That’s a whole afternoon on the hill, shut up in there.”|You try a little on the end of a spoon. For a moment you’re back outside among the heather. ~ offers you another afternoon.
orchard|~ catches an apple tumbling out of a basket and polishes it on a sleeve. A little circle of pale green appears on one cheek.|“A leaf sat on that spot all through August,” ~ explains. There’s even a little line where the stalk kept the sun off.
tea|A tea picker puts two cups down in front of ~. “Same hillside,” she tells you, “an hour apart.”|~ tries both, then asks for the hour in between. The picker brings out a third cup. She’s been expecting the question.
roses|“I helped name a rose once,” says ~. “I suggested we give it my mother’s name. She came along to see it.”|You ask what the rose was called. “Late Arrival,” says ~. “Mother named it herself. We had to come back three times before it opened.”
arboretum|~ has a tiny leaf pressed into the band of a hat. “The first one off the big tree. I’ve had my eye on that particular branch.”|A much bigger leaf drops on top of the hat. ~ keeps both. “Now they can see how much growing there was still to do.”
plots|Two gardeners are holding up potatoes. ~ whispers that the prize is for the best likeness to a member of the committee.|A gardener turns a potato sideways. You and ~ recognise the secretary at the same instant. So does the secretary, to his great delight.
lily|~ points out a frog on a lily pad. A line of children is going past on tiptoe, each shushing the one behind.|The last child has barely gone when the frog lets out a tremendous croak. ~ bends down and gives it a very gentle shush.
seed|~ has been offered a bean in exchange for a drawing of the plant it came from. “Do you think I could have a little more time?”|Permission comes back from the grower. ~ has until the bean has grown tall enough to sit for its portrait.
blooms|~ is carrying a bouquet so large you can only see a pair of boots. “If anybody asks, I’m on my way to make an apology.”|A voice from inside the flowers asks whether it looks too much. You suggest saving half for the next occasion. The boots turn back.
press|The press gives a double thump. ~ takes a step to each beat. “When I first came here I could get from one end to the other in half a page.”|The printer waves. His foot comes down a little faster. ~ sets off at a run and is back before the ink has dried.
pottery|The potter holds out a thumb-sized bowl. ~ invites you to put a finger inside. At the bottom there’s the smallest spiral you’ve ever felt.|“My first attempt at a dinner service,” says ~. “The potter kept the best piece.” Behind her you can see a shelf full of them.
loom|~ waits for a pause in the clatter. “We have a way of talking across a whole room just by raising an eyebrow.”|An eyebrow goes up on the far side of the room. ~ nods. A minute later someone brings you tea.
glass|A glassworker has made ~ a little blue bird out of the end of a day’s work. In the light there’s a bubble just under its beak.|You turn the bird over to see the bubble better. “I like to think,” says ~, “that’s where it keeps its voice.”
clock|The clocks take their time agreeing on the hour. ~ tells you that one of them is always the last to strike. “It came from a school.”|The last chime sounds. “I went there,” ~ adds. “You’ve no idea how long that minute can be on a Friday.”
mill|~ smooths out a scrap of paper, thin enough to read through. “When I was an apprentice I made paper as thick as a plate. Mother kept a piece.”|“What did your mother do with it?” you ask. “Still keeping the dining table level,” ~ says. “She only had to fold it once.”
violin|A violin maker holds a sliver of spruce to one ear and taps it with a fingernail. ~ passes a second piece to you.|You try it. A surprisingly clear little sound. The maker smiles. “Now listen to the next one.” ~ brings you a chair.
tin|A clockwork hen comes to a stop beside your shoe. ~ bends down. “She’s been following me since breakfast.”|Someone winds the hen. She turns her back on ~ and comes straight to you. “Well,” says ~. “I’m very happy for you both.”
lace|~ has a little collar of lace sewn to a pocket. “My sister’s diploma,” you’re told. “The first piece she made entirely on her own.”|A small girl comes to inspect the pocket. She puts a finger through a loop. “That’s where I stopped for tea.” ~ grins.
stone|~ dusts off a jacket by the window. A small cloud of white powder settles on the other sleeve.|“Watch,” says ~. In the powder a passing mason has drawn a tiny oak, right down to the acorns. You leave the second sleeve alone.
hotel|“We make up a room for a lady every year,” says ~. “Same flowers, same sheets, same newspaper by the bed.”|The guest arrives. ~ offers a newspaper dated years ago. “It’s the day she got married. They printed her picture on the back.”
spa|Visitors are comparing the taste of the spring water. ~ hands you a cup. “The gentleman in the green coat says he can taste mountains.”|You take another sip. “Any luck?” asks ~. You think you can just make out a pebble.
bread|A baker sets the smallest loaf aside. ~ shows you the mark on the crust. Someone has pressed a thimble into the dough.|A little girl in a floury apron collects the loaf. She puts it beside a row of even smaller ones. ~ whispers, “She runs the dolls’ bakery.”
lodge|A skier has walked indoors with a little heap of snow on each shoulder. ~ produces a dustpan. “He likes to bring a bit of the hill home.”|The skier has made the world’s smallest snowman on the sill. “That’ll never last till supper,” says ~. You help open the window.
picnic|A family of geese is crossing the lawn in single file. ~ explains that they usually arrive in advance of the picnic committee.|A very dignified man arrives holding an umbrella. He takes his place at the back. “That’s the chairman,” ~ whispers.
cocoa|~ unwraps a chocolate and offers you half. “I’m supposed to describe the flavour. So far all I’ve managed is ‘another, please’.”|Your joint report runs to three words. ~ counts them. “Another two, please.” The sweet maker obliges.
cafe|“We’ve got a customer who asks for a different face on the top of every cup,” says ~. “Today he asked for a likeness.”|The cup comes out. The customer’s little white moustache is perfect. A sip later he has two. ~ passes him a napkin.
dairy|A cheesemaker pats the side of a great wheel and listens. You catch ~ doing the same thing to a much smaller one.|You ask ~ what the little cheese said. “Give me another month.” The cheesemaker nods in agreement.
inn|“People come miles for the marmalade,” ~ tells you. A spoon stands perfectly upright in a little pot of it.|A guest comes down with a suitcase. ~ pulls the spoon free. “This gentleman takes his holiday when the oranges come in.”
diner|~ slides into the nearest seat with a scrap of pastry. “The cook’s asked me to think of a name for a new pie.”|The scrap has gone. “Too Late,” suggests ~, staring at the crumbs. The cook writes it up as the special.
library|~ has been asked for a book about a dog. The reader can remember the exact shape of its ears and very little else.|The reader goes by with a book under each arm. “One for each ear,” says ~. “Turns out he was remembering two dogs.”
mineral|“I spent my first week here looking for a perfectly ordinary stone,” says ~. “The curator kept turning them over.”|You pick up an unpromising lump. A tiny cave of glittering crystals opens on the underside. ~ gives a long, satisfied sigh.
toys|~ is trying to pass the toy village without ringing a doorbell. “My grandfather made those houses. He always told us somebody was in.”|The bell rings. A little light comes on behind a curtain. “Every time,” says ~, still on tiptoe.
photo|“When my grandmother had her picture taken,” says ~, “they asked her to hold quite still. She said she could manage all but one eyebrow.”|~ produces the portrait. It’s a perfect likeness. Above the left eye there’s a faint suggestion of wings.
gallery|A visitor is standing in front of a blank patch of wall. ~ leans closer. “He’s been looking at it longer than anything else in the room.”|A shaft of sunlight reaches the wall. The branches outside throw a perfect little landscape. “Same time tomorrow,” the visitor tells you.
records|~ has found a recording marked “Quiet room, five minutes”. You both lean in. Somewhere in the distance a kettle comes to the boil.|There’s a clink, a long slurp, then a whisper. “Have you started yet?” ~ turns the record over to see if there’s an answer.
maps|~ runs a finger along a river on a wall map. “I walked this bit last summer. Took me nearly a week.”|Your finger covers the same ground in a second. ~ moves it back a fraction. “You went straight past the best place to stop for tea.”
fashion|A tailor is taking measurements from a dress on a stand. ~ whispers that he’s had to make the very same dress twice before.|A woman arrives with two sisters. All three carry the same hat. The tailor takes one look and goes back for more cloth.
fossil|~ turns a stone in the light. There’s a tiny wave frozen into its surface. “This was once the bottom of a very warm sea.”|You press a fingertip into the hollow. Beside it there’s a little track of dimples. “Someone else was here first,” says ~.
stamps|~ is admiring a letter that’s travelled halfway round the world. “That’s my neighbour’s name. The letter followed him from port to port.”|The last address is a little house just down the street. “I took it round myself,” ~ says. “He’d beaten it home by a week.”
stars|The dome starts to move. ~ turns slowly in the opposite direction. “For a moment there you can be the only thing in the world standing still.”|You give it a try. The astronomer comes past, stepping very neatly round you. “Mind the planets,” ~ calls.
weather|~ can tell when a shower’s coming by the number of neighbours who come to the door and ask about the weather.|Three people arrive at once, each holding a folded umbrella. ~ makes space for them all. “That’s usually good for half an inch.”
birds|A little brown bird has discovered its reflection in the window. “It’s been practising its song on that fellow all week,” ~ whispers.|Another bird lands on the sill. For a moment you and ~ are treated to a duet. Both singers seem quite taken with the audience in the glass.
ice|~ offers you a magnifying glass and a piece of ice. A line of bubbles inside makes a little silver necklace.|A drop falls off the end. ~ catches it in a cupped hand. “First time some of that air has been outside in years.”
survey|The surveyor has asked ~ to stand exactly where the tip of a shadow falls. It moves. ~ takes a small step to the left.|The surveyor comes back with the tea. “I meant for a moment,” she says. ~ has made it halfway round the yard.
prism|~ has a tiny rainbow running down one sleeve. You put a hand in the light and take the blue end.|You offer the blue back. ~ holds out a hand. For a moment your fingertips are exactly the same colour.
whales|A sudden bump comes up from under the pier. ~ listens very carefully. “Sometimes we get a visitor who likes to sing along.”|A small boat passes. The man at the oars is singing to himself. “Lovely voice,” ~ says. “We can hear him all the way across the bay.”
dish|~ turns a little dial. Across a wash of distant crackles comes a voice asking about the price of eggs.|“The station on the next hill,” says ~. “We send them a report on the sky every morning. They send us a shopping list.”
wings|A butterfly settles on the yellow button of a visitor’s coat. ~ offers to keep him company until it moves.|The visitor has taken his coat off and left it over a chair. ~ is still sitting beside the butterfly. “I did promise.”
time|~ holds a watch to one ear. “I set my grandfather’s watch by the harbour. He used to set his by the first smell of dinner.”|You hear a little click. ~ puts the watch away. “I still give him a minute or two. He liked to be first at the table.”
auction|A visitor starts scratching his nose. ~ quietly assures him the sale hasn’t started. “You can have a really good scratch if you like.”|When the auctioneer walks past, the visitor puts both hands in his pockets. So does ~. A lot of people seem to be taking the precaution.
fish|The fishmonger outside can call out a whole day’s catch in one breath. ~ has been taking lessons.|You get halfway through the list together. The fishmonger grins. “Start with the little ones,” she calls. “They take up less room.”
books|~ is reading the last page of a book. “A customer asked me to make sure it all works out for the dog.”|The book is wrapped and waiting. ~ has slipped a note under the string. “Dog very happy. Has his own chair.”
spice|“We can tell where you’ve been by the smell of your coat,” says ~. “The man who sells cinnamon never manages to surprise anybody.”|A man in a borrowed overcoat appears in the doorway. ~ takes a deep breath. “Good morning, Mr Cinnamon.”
hats|~ picks a tiny straw boater off a shelf. “Part of an order for a family travelling by boat. They insisted everybody had to have one.”|A customer leans down to a small dog. The hat fits beautifully. ~ adjusts it to a very nautical angle.
umbrellas|A customer has opened a bright yellow umbrella indoors. “She does that in every shop on this street,” says ~. “Wait a minute.”|A little boy runs up to the window, grinning. His mother waves the umbrella. “He likes to do his own shopping,” ~ explains.
music|~ has been asked to judge a pair of instruments by ear. A measured silence follows each trial. “I’m going to have to hear them both again.”|The player is laughing. ~ admits defeat. The two instruments are the same one, played once sitting down and once standing up.
exchange|“My first morning here I was told to describe a cup of tea without using the word tea,” says ~. “Took me till lunch.”|You ask what ~ came up with. “Steam off a dry summer road when the rain comes.” You try a sip. It’s a remarkably good description.
indigo|~ has been helping the dyer. The very tips of ten fingers are a brilliant blue. “It’ll wear off by Sunday.”|The dyer comes past with a new length of cloth. ~ looks longingly at it. “Possibly the Sunday after.”
pens|A customer tests a new pen with an enormous signature. ~ produces a fresh sheet of paper. “Now try the name you’ll be signing most often.”|The signature shrinks to a neat little line. “She’s a novelist,” ~ whispers. “I think we’ve just met the hero.”
hall|~ is trying to fold a tablecloth the size of a tennis court. Each time the corners meet, another corner seems to appear.|You take an end. A third pair of hands emerges from underneath. “Ah,” says ~. “I did wonder where the deputy had gone.”
chess|Two players are leaning over a board in perfect silence. ~ leans over too. “I was asked to pass a message when it’s convenient.”|A pawn advances. Both players look up at once. ~ delivers the message. “Your wives would like their board back.”
rink|~ has a private name for every scratch on the ice. “That big loop there is my mother’s signature. She was teaching me to turn.”|A skater adds another sweeping curve. ~ waves. “She still makes me stand and watch till she’s done it right.”
cricket|The groundskeeper is cutting a strip of grass with scissors. ~ tells you there’s a disagreement about how much of the field belongs to a daisy.|The groundskeeper moves on. The daisy is still there. ~ points to the tiny circle of longer grass around it. “Its own little boundary.”
parcel|A small package in the postman’s arms makes a noise like a clock winding down. ~ smiles. “A regular customer.”|You ask about the parcel. “A lady sends a music box to her grandson. When he’s tired of it he sends it back. In time for her birthday.”
carriage|~ shows you how to step into a carriage without creasing a coat. “That was the whole of my first lesson.”|You try the step. The carriage sinks obligingly on its springs. “Lesson two,” says ~. “Now get out in a tall hat.”
lido|~ whistles once. On the far side of the pool a row of small wet heads turns to look. “My first swimming class. They’re very attentive.”|You notice each head has moved a little closer. ~ opens a paper bag of buns. “They’re particularly good at the last exercise.”
lanterns|“See that patch of colour?” ~ points to a red square of light sliding across the floor. A child has been chasing it from one end to the other.|A cloud passes. The square disappears. ~ helps the child stand exactly where it will come back. When the sun returns, a pair of white shoes turns scarlet.
pony|~ is plaiting a pony’s mane. “This one likes to keep an eye on proceedings.” A large brown eye comes round to check on the latest plait.|The final ribbon goes in. The pony very gently puts a nose among the ribbons on the bench. ~ gets out another colour.
fair|~ has an enormous cabbage under one arm. There’s a very small label on the stem. “I came second. Wait till you see the winner.”|The winner goes by in a wheelbarrow, followed by a little girl in a green dress. ~ puts the cabbage down to applaud.
rail|~ has a pair of gloves spread out on the seat. “Try getting those on,” says ~. Both of them are for the left hand.|A passenger comes hurrying back with two right gloves. After a little trading, both pairs fit.
tram|~ watches a bag of warm rolls go uphill with the driver. “The baker’s son lives at the top. He and his father have breakfast together every day.”|On the next car down comes a pot of fresh coffee for the baker. “They’ve been trying to get a piece of toast down here hot for years,” says ~.
viaduct|~ waits for the train to pass overhead before speaking. “I learnt the names of all the arches here when I was small.”|The names turn out to belong to an entire class at the village school. ~ had the one with a tree growing out of it.
coach|~ shows you a little cushion fixed just below the driver’s seat. “There used to be room for two up there until last spring.”|A small terrier trots out, climbs the steps and settles on the cushion. ~ offers it the morning paper.
airfield|~ is watching a child fly a tiny paper plane. “She sends one up every day with a question for the pilots.”|The plane comes sailing back. ~ reads the question aloud. “Are the clouds wet?” Just below it a pilot has left a damp thumbprint.
depot|~ is trying out the new seats on the tram. “The upholsterer asked me to tell him if I thought they were soft enough.”|The upholsterer has come for an answer. You both wait a moment for ~ to wake up.
turnpike|A driver pays the toll in very small coins. “At the fair he sells a look through a telescope,” ~ explains.|The telescope comes out of the cart. ~ asks to look through the wrong end. “I want to see what the queue looked like half an hour ago.”
cycle|~ knows the boy who delivers flowers by bicycle. “His sister built a little rack to hold the vases upright.”|The boy leans his bicycle against the wall. One tall daisy keeps nodding long after everything else has come to a stop.
bus|~ is carrying a biscuit tin full of buttons. “The conductors find a surprising number on the stairs.”|A lady in a coat with a single green button comes to see ~. She’d like five more. By good luck she has a choice of two shades.
airmail|~ is watching a little girl post a letter to herself. “She’s visiting her aunt for a week. She wants to send herself a welcome home.”|The girl comes back with another letter. ~ lends her a stamp. “That one’s a thank you. She likes to get those out of the way.”
port|“There’s a very good dance band on the island,” says ~. “You can hear them from here on a still night.”|~ taps out a quickstep. “At high water the last boat leaves just as they play this. It’s a very popular tune with people running down the pier.”
beacon|~ points to a ring worn in the paint on the window ledge. “That’s where the keeper stands his mug on foggy days.”|The keeper comes in with a steaming mug. You watch the base settle exactly into its ring. ~ gives a little nod.
rowing|~ is practising a cheer under one breath. “It has to last exactly as long as the boats are in sight.”|The crews sweep past. ~ has just enough breath left to say, “They’re getting quicker.”
canal|A boy on the towpath is keeping pace with a boat. ~ says they’ve been comparing stories since the last bend.|The water in the lock rises. The storyteller on the boat has to lean further and further over to finish the tale.
baths|~ has a little book of the different ways people try the water. “There’s the toe, the elbow and the very cautious end of a walking stick.”|From beyond the tiles comes a tremendous splash. ~ opens the book again. “The running start.”
dock|~ is writing a name for a boat on the back of a hand. “The owner has promised to call it after both his daughters.”|“Rose and Mary,” says ~, holding out the hand. “The girls have agreed. His wife thinks it sounds like a herb.”
salt|~ offers you a slice of apple and shows you how the workers wrap theirs in two cloths before they come out to the pans.|A grain of salt crunches under your teeth. ~ folds the cloths away. “My first week I used three. It gets there just the same.”
sail|“Every sail gets a little of this floor,” says ~. The boards are covered in pale chalk dust.|A sail is hoisted outside. For a moment the outline of a boot shows against the sun. ~ looks at the sole of a shoe.
tides|~ shows you a postcard of the shore sent from a long way inland. A visitor has neatly drawn in the sea.|“They bought it at low water,” says ~. “Their little boy wanted his grandmother to know where he’d been swimming.”
knots|~ produces a handkerchief with knots in three corners. “There’s only one thing I have to remember today.”|“What are the other two for?” you ask. ~ gives one of the knots a tug. “Practice.”
theatre|~ is waiting for an old friend to finish work. “He’s the front half of the pantomime horse. He has to stay until the other fellow’s ready.”|A pair of enormous brown ears appears in the doorway. ~ waves to the horse. Two separate voices ask for tea.
cinema|“My uncle once brought me here to see his first film appearance,” says ~. “He was in a crowd at a railway station.”|“Did you spot him?” ~ smiles. “Eventually. We went every afternoon for a week. His hat was famous in our street.”
bandstand|~ is turning out the pockets of a band jacket. A bus ticket, a boiled sweet and a small photograph of a donkey come out.|The tuba player comes for the jacket and asks about the photograph. “My first audience,” she tells ~. “And still the loudest.”
puppet|~ has a tiny pair of spectacles balanced on the end of a pencil. “The professor keeps losing them during his lecture.”|The puppeteer shows ~ how the professor bows. Off go the spectacles, straight into a thimble placed there for the purpose.
dance|~ has been invited to a dance by somebody who lives by the station. “I’ve been practising with the kitchen broom.”|“How did it go?” ~ looks pleased. “By Sunday the floor was spotless.”
opera|A singer comes by in the robes of a queen, carrying two loaves of bread. ~ makes a very low bow.|“Your Majesty,” ~ calls after her. “You’ve dropped your change.” The queen gathers up her train and comes jingling back.
radio|A man in a felt hat asks ~ to listen to two different sighs. One is long and weary. The other barely stirs the brim.|“Which did you prefer?” you ask. “The second,” says ~. “He’s just missed his bus. In the first one he’d missed his ship.”
circus|~ is rinsing a large red nose in a teacup. “The youngest clown has grown. We’re trying to stretch it a little.”|The clown comes to try it on. A tremendous sneeze sends the nose rolling back across the table to ~.
recital|A beginner plays a careful little scale. ~ listens all the way to the top. “My sister learnt that one on the stairs.”|“She sang a note on every step,” ~ explains. “Coming down was fine. Going up she ran out of voice at the landing.”
shadow|“Our smallest player has the biggest part,” says ~. A child comes by holding a little paper crown.|The child steps back towards the lamp. A vast crowned head fills the cloth. ~ ducks as the tip of the crown brushes the ceiling.
garden|~ is trying to describe the smell inside the glasshouse to a friend in a letter. So far the page says “Warm”.|Somebody has given ~ a leaf of lemon verbena. The page goes into an envelope with the leaf folded inside it.
apiary|~ counts the colours on the bees’ legs as they land. “That one’s been in the poppies. Look at those little black trousers.”|Another forager touches down in bright yellow. “And there,” says ~, “is someone who’s been down to the dandelions.”
orchard|A little boy wants ~ to tell him which tree grows the apples that go inside pies.|The cook sets two little pies on the sill. ~ calls the boy over. “I think we’ll have to work backwards.”
tea|~ shows you a cup with a little china face inside. Only the top of its head is visible above the tea.|“We used to race to the nose when we were small,” says ~. “My brother always won. He liked his tea cold.”
roses|“If you had to post a smell, how would you do it?” ~ is holding a letter from a gardener who lives a week’s journey away.|A rose petal has left a pink oval on the page. ~ folds the letter up. “It gets a little fainter every time I read it.”
arboretum|~ stands with both arms round a tree. “I’ve been measuring this one for years. When I started I could touch my elbows.”|~ lets go of the trunk. “I thought I was keeping up until I turned fifteen.”
plots|A gardener sets an empty basket down beside ~. “Whatever you do,” ~ whispers, “keep quiet about courgettes.”|You hear somebody at the door say, “I quite like courgettes.” ~ gets up to help carry the basket.
lily|~ is sketching a lily bud. “It was half this size on Monday. I thought I’d have a week to finish.”|A new white petal unfolds while you watch. ~ takes out a second sheet. “I shall call the first one Monday.”
seed|~ has just opened a letter from a customer who grew a very fine sunflower. A piece of string trails out onto the floor.|“That’s how tall it got.” ~ carries one end across the room. The other end is still coming out of the envelope.
blooms|~ is putting together a posy for a child who spent the morning going round the market asking the names of flowers.|The child comes back and names every flower in the bunch. ~ has to ask for the last one again, a little more slowly.
press|~ is reading the headline on a proof held upside down. “A printer taught me to do it. There was very little room round his desk.”|You turn the proof round as a courtesy. ~ absent-mindedly turns it back.
pottery|~ offers to introduce you to the person who puts the ears on the jugs. “We used to give them noses as well.”|The handle maker brings out an old jug. ~ tips it over a basin. A thin stream comes straight out of its nose.
loom|“I sewed a pocket with my first piece of cloth,” says ~. “It’s had quite a career.”|~ tells you about three jackets, a school bag and a cushion. The pocket is now on its second apron.
glass|~ holds a pair of little glass strawberries up to the light. “The apprentice makes them while he’s learning to get the red just right.”|The apprentice comes in with a handful of yellow ones. “Gooseberries,” ~ says, by way of encouragement.
clock|~ points to a small clock that gives a little cough before it strikes. “The clockmaker says he can put that right.”|“Will you let him?” ~ listens to the quiet clearing of the clock’s throat. “I’d miss it terribly.”
mill|~ has been asked to make a sheet of paper the colour of a wedding dress. “I asked the bride to send me a sample.”|From a little envelope ~ takes a white thread wrapped round a card. “I’ve been trying to tell which is whiter.”
violin|A young player is choosing a name for a violin. ~ offers a few suggestions. The player tucks it under one ear and listens.|“Agnes,” the player announces. ~ looks surprised. “That was the one I whispered.”
tin|~ sets a little tin bus on the table. A row of painted faces looks out of the windows, all wearing the same expression.|The bus rolls to a stop. ~ opens the roof to show you the same faces painted on the inside. From here they’re all smiling.
lace|A lace maker has named a pattern after ~. “I once got the thread round my cuff and carried half her work across the room.”|The lace maker holds it up to the light. A long loop stretches out from a very tidy row. “That’s me,” says ~.
stone|~ offers you a pebble with a fleck of silver in it. “I spent a whole summer looking for one like that when I was little.”|“Where did you find it?” ~ points at the gravel outside the door. “As soon as I stopped looking.”
hotel|A guest asks ~ whether there’s a room from which you can hear the sea. “She’s come all the way from the middle of the country.”|The guest comes back beaming. “She’s got the sound she wanted,” says ~. “Now she’d like to know how you turn it off at bedtime.”
spa|~ has a cup of spring water in one hand and a cup of ordinary water in the other. “I can tell them apart with my eyes shut.”|You offer to hold the cups while ~ tries. “Oh dear. I usually go by the weight of the handles.”
bread|A neat row of small floury fingerprints stretches across the counter. ~ holds up a finger for comparison. “My nephew’s here.”|A small voice asks if anyone needs help with the buns. ~ hands over a brush and a bowl of glaze. The prints continue in gold.
lodge|~ is standing a pair of wet mittens beside the stove. They’re so different in size that you look twice.|“I helped a little boy make a snowman,” ~ explains. “He must be wondering what’s happened to his other mitten.”
picnic|~ finds a tiny paper sun tucked in a picnic basket. There’s a new one in the bottom of every basket that goes out.|“The cook makes them,” ~ says. “She promised everyone a sunny day when they booked.”
cocoa|~ has a box of chocolates with a blank space in the middle. “I asked them to save room for a message.”|The confectioner places a little chocolate square in the gap. In fine white writing it says “You may start.”
cafe|A regular is attempting to draw the room on the back of the bill. ~ has been asked to sit still until the tea arrives.|You look over the artist’s shoulder. Two empty cups are beautifully drawn. There’s an excellent likeness of the back of a head. ~ looks it over. “I’d often wondered.”
dairy|“Visitors always ask for the names of the cows,” says ~. “I’ve been learning them in order of height.”|A worker brings in a photograph of a newborn calf. ~ adds another name in tiny writing at the foot of the list.
inn|~ has a pocketful of leaflets about a country walk. “I took it yesterday. The last paragraph was the best part.”|You read the last paragraph. Across the road from a splendid old apple tree is an inn serving hot buttered toast. ~ offers you a slice.
diner|The cook has asked ~ for a word that rhymes with stew. Today’s specials are going up on the board in verse.|~ reads the finished verse twice. “I see we’re having pie.”
library|~ brings you a book with a flower pressed between the pages. “The librarian knows exactly who put this here.”|The librarian did, on the day they planted the cherry tree. She looks out at the branches, now in full bloom. “There’s the rest of them.”
mineral|A child asks ~ which stone would make the best present for a giant. ~ has a long look round.|“This one.” ~ points to the smallest crystal in the cabinet. “It would be a lovely surprise if he could find it.”
toys|~ knows a tune you can play on the little toy piano. “It only needs three keys. Two if you sing the high note.”|Three children gather for the performance. ~ takes the low notes. The high one is very well attended.
photo|An old photograph of a crowd has attracted a crowd of its own. ~ stands on tiptoe to see what everybody’s looking at.|“There’s a boy in the old picture trying to see over the others,” says ~. “Same height as me.”
gallery|A visitor asks ~ if the artist who painted the summer landscape lived a long way from here.|“Two streets over,” ~ says. “That little house on the hill? I buy my newspaper there.”
records|~ is looking for a recording of the village choir. “My grandfather was there. He was too shy to sing.”|You ask how anyone could tell he was there. “You can hear him turning the pages,” says ~. “He liked everyone to be quite sure it was time.”
maps|“When I was little I thought we lived on a fold,” ~ says, smoothing a map out on the table.|“I looked for that fold for years. I was halfway through school when I realised Mother meant the paper.”
fashion|~ has been asked to find out how a visitor’s grandmother kept her hat on during a windy day at the races.|An old snapshot supplies the answer. ~ points to a little girl standing on a chair, both hands firmly on the brim.
fossil|~ is listening to a boy explain how long it takes to make a fossil. He’s been at it for several minutes.|“Very clear,” says ~, as the boy stops for breath. “I feel as though I’ve been there the whole time.”
stamps|A collector has brought ~ an envelope with no room for an address. Every inch is covered in little portraits of the king.|“How did it get here?” you ask. “He walked,” says ~. The collector waves from the door.
stars|“My first night here I asked if I could look at my own star,” says ~. “I’d found it from my bedroom window.”|“Did you?” ~ nods. “Four moons of my own as well. I’d been watching Jupiter.”
weather|~ is trying to remember the finest day last summer. The observer has offered to look up the hours of sunshine.|“We’ve found it,” ~ reports. “Rain until six. Then my sister came home.”
birds|~ lifts a finger as a complicated whistle rises from the reeds. You both wait for a reply.|The same whistle comes from the path. ~ grins. “I thought so. Two little boys from the village have been practising all week.”
ice|~ sets a little jar on the window ledge and makes a small mark at the top of the snow packed inside it.|A spoonful of water sits at the bottom of the jar. “That,” says ~, “is why it takes so long to make tea up here.”
survey|~ knows the length of a hundred paces to the inch. “My brother and I measured the road to school that way.”|The journey home always came out shorter. ~ takes a few steps to show you how the walk became a run.
prism|~ has a pocket full of coloured glass. Through one piece the sky goes nearly white. Through another the roof turns black.|You get a square of blue glass. ~ holds up a yellow one. In the patch where the two overlap, the white wall turns green.
whales|A little girl has asked ~ if the whales can hear us as well as we can hear them.|She’s decided to give them the benefit of the doubt. ~ points out a small figure at the end of the pier, waving politely into the water.
dish|~ hands you a pencil and asks you to write down what you think static sounds like. “The staff are collecting descriptions.”|So far there’s an egg frying, a silk skirt, a wasp at a window and, in very small writing, “my brother eating toast”.
wings|~ is holding a slice of orange perfectly still. “I’ve been standing here since that butterfly landed.”|At last the butterfly takes off. ~ stretches a cramped hand. For a moment the orange is all yours. Then the butterfly brings a friend.
time|~ tells you that people come here from all over town to set their watches. “Except the baker. He leaves his ten minutes fast.”|“For the bread?” you ask. “For his brother,” says ~. “They meet for lunch. His brother’s always early.”
auction|~ is fond of the way the auctioneer describes old chairs. “He makes you feel as though you ought to be introduced.”|The chair is sold. The new owner takes it by the arm. ~ steps aside to let the pair go by.
fish|A fishmonger holds up seven fingers. ~ holds up five. The fishmonger shakes his head and repeats the seven, very slowly.|“Quite a price,” you say. “We’re counting his grandchildren,” ~ says. “I seem to have missed a pair of twins.”
books|~ opens a new atlas to the page about the Pacific. A vast expanse of blue holds a single little dot.|“I have a cousin on that island,” ~ tells you. “She keeps asking when I’m coming round for tea.”
spice|~ is trying to guess which spice has found its way into the market cook’s biscuits today. “It’s on the tip of my tongue.”|The cook comes over with a second plate. “Another little clue?” ~ takes two, for the sake of certainty.
hats|A lady tries on a hat with an exceptionally wide brim. ~ is asked to stand at a distance and say what it looks like.|“A very fine hat,” ~ calls. A small voice underneath asks if anyone can see the lady.
umbrellas|~ is sewing a bright yellow button onto an umbrella strap. “My father walks home from the club with a different umbrella every week.”|There’s a knock. A man in a damp coat holds out another umbrella with a bright yellow button. ~ sighs. “My uncle.”
music|~ asks the piano tuner how he likes to spend a free evening. “I bet you anything he goes dancing,” ~ whispers.|The piano tuner thinks it over. “Fishing,” he says. “Somewhere you can’t hear the church clock.”
exchange|A tea buyer takes a very noisy sip from a spoon. ~ has a go with a little cold water.|“I did that at home once,” ~ says, putting down the spoon. “I was sent away from the table before I could explain it was a profession.”
indigo|~ has been sent to match a scrap of blue cloth that spent twenty years in a sunny window.|The dyer turns the hem inside out. ~ has to start again, several stalls further down the row.
pens|~ shows you the first word a small customer wrote with a new pen. In very careful letters it says “Elephant”.|“Why elephant?” The boy comes back with a little drawing in the margin. ~ holds it up. “He wanted to see how far the ink would go.”
hall|The town clerk and ~ are putting chairs out for a meeting. Everyone has asked for a seat near the door.|You come back to find the chairs arranged in a long narrow horseshoe. ~ is looking thoughtfully at a second door.
chess|Two old friends set out their pieces. “They’ve played together every Tuesday for thirty years,” says ~.|A coin goes up in the air. “To see who plays white?” you ask. “To see who goes for the cakes,” says ~.
rink|Two skaters coast past in perfect step. ~ has been watching them all morning. “You can tell when they’re about to turn.”|You watch. Their heads come round, then their shoulders. On the other side of the glass ~ does exactly the same.
cricket|~ is mending a little paper flag in the club colours. “The lady who made it has been to every home match in forty years.”|A cheer goes up. The lady comes to collect the flag. ~ shows you exactly where it will need mending again.
parcel|~ tells you about a postman who could recognise an address by the handwriting of the sender.|“His best customer sent a postcard every Friday for eleven years,” says ~. “Always to the same house. Always to the postman.”
carriage|~ is buffing a brass hub until you can see your face in it. “The coachman likes to check his tie before he sets off.”|The coachman leans down to take a look. You see a very small upside-down smile. ~ puts the cloth away.
lido|A swimmer is practising the breaststroke standing up. ~ says he’s been teaching a friend at the other end of the pool.|You spot a second pair of arms moving in time. ~ counts six more pairs. “There’ll be quite a class by teatime.”
lanterns|~ is helping a little girl cut out paper stars. “She wants to carry the whole sky home in one hand.”|She comes back with a lantern full of stars. ~ asks if she’s got room for the moon. Up goes the other hand.
pony|~ holds out a hat with a very crooked brim. “I left it hanging on the fence for less than a minute.”|A small grey pony pricks up both ears. ~ puts the hat on. “It suits me better, don’t you think?”
fair|A boy at the fair has asked ~ to look after a gold paper crown while he goes on the roundabout.|The boy comes back carrying a second crown. He studies the two for a moment. ~ is going to have to wear one.
`,2);

export const business=exchanges(`
camera|~ has been asked to stand at the end of the row. “Do you suppose it matters which end? I’ve got a very good left ear.”|The row shuffles round to make room. ~ gives you a magnificent profile. The photographer asks for just a little more of the other ear.
camera|At the photographer’s request ~ brings a stack of books for the shortest member of staff to stand on.|The stack comes back. “We tried the other way,” ~ says. “Sat the tall ones down. We can see the building now.”
capsule|~ wants to put an ordinary penny away for the people who come after us. “A day’s wages might be more interesting, but I’ve got plans for the rest.”|You and ~ spend a few minutes listing all the things you can buy for a penny. The list runs to both sides of the paper.
capsule|~ has written a question for the next generation. “Do you know the quickest way to get to the moon?”|You suggest a second question. ~ writes it underneath, leaving plenty of room for the answer. “What’s it like when you get there?”
lantern|~ asks how much light a picture can stand. A very small candle is going from seat to seat in search of a safe place to read a programme.|The candle comes back. ~ has learnt the whole programme by heart and offers to whisper it in the dark.
lantern|A pair of little hands makes a crooked bird on the wall. ~ offers to teach the owner how to make a second bird to keep it company.|There’s an entire flock on the wall. ~ has run out of hands and recruited most of the audience.
medal|~ has been given the job of keeping the guest of honour busy. “We’ve discussed the weather, the price of milk and the weather again.”|You suggest asking about the early days here. A little later ~ passes you a note. “That ought to do us till Thursday.”
medal|“Could you listen to my speech?” asks ~. Two words in, a familiar face appears and the speech turns into a very detailed description of a hat.|The coast is clear. ~ starts again. You rather miss the hat.
pressing|~ takes a poll of the children. The best size for a souvenir, they agree, is just small enough to hide behind your hand.|The smallest hand goes up for inspection. ~ borrows a pencil and draws round it very carefully.
pressing|A little boy asks ~ if there’ll be a spare for his sister. “She couldn’t come?” you ask. He shakes his head.|“She’s here,” the boy explains, “but she loses things.” At the other end of the line his sister has made the same request for him.
miniature|~ offers to help carry the exhibition. When you explain the size of it, the offer is reduced to a single finger.|You accept the finger. ~ is to ring the bell at the front door, leaving you both hands free for the grand entrance.
miniature|“What about an audience?” ~ asks. “You can’t go to all that trouble and have nobody to stand behind and say they can’t see.”|Somebody has made ~ a row of little people on folded paper seats. One stands on tiptoe at the back.
curtain|~ has been given the job of leading the applause. Two other people arrive under the impression it was theirs.|A compromise. ~ will start things off, one of the others will keep it going and the third will know when to stop.
curtain|The curtain gives a tiny shiver. “Sorry,” says ~ from behind the cloth. “I was practising my bow.”|The bow is repeated in full view. A little boy calls for another. The curtain has some serious competition.
photograph|~ thinks somebody in the old picture used to live next door. “I’d know the shape of that hat anywhere.”|A visitor arrives in a remarkably large hat. ~ stares. “Goodness. I must have been thinking of her mother.”
photograph|~ asks if you’d let somebody take your picture from exactly the same spot every year. You ask how many years.|“As many as you like,” says ~. “I was thinking of trying it with the little tree outside.” You offer to stand beside it for scale.
voucher|~ has been put in charge of a pencil, attached by a string to a buttonhole. “We’ve lost half a dozen this week.”|Someone comes to borrow the pencil. ~ dutifully goes along too.
voucher|“I’ve watched the clerk sign for a delivery with both hands full,” says ~. “Most beautiful signature I’ve ever seen.”|You ask how it was done. ~ grins. “I held the pen. The clerk moved the paper.”
proof|~ asks whether you think a printer can tell if anybody reads the small print. You admit you seldom get that far.|~ shows you the foot of an old bill. In the tiniest letters, “Thank you for reading this far. Albert.”
proof|The printer has sent ~ a proof of a new letter. “A little higher in the middle, he says. I’ve been looking at it all morning.”|You close one eye. It is a rather fine W. ~ asks if you’d be willing to put that in writing.
loan|~ tells you about the first thing ever lent here. “The owner asked to have it back before dark. Every evening for a month.”|You ask what it was. “His best lamp,” says ~. “First thing next morning he’d be waiting for us on the step.”
loan|~ admires the confidence of people who lend their favourite things. “I’ve still got a book my brother lent me when I was six.”|You offer to take it back. “A little late,” says ~. “He’s borrowing it from me at the moment.”
invitation|~ is saving a place at the end of the row for the guest with the longest legs. There are several candidates.|Two guests meet in the aisle and compare knees. ~ makes arrangements for both ends of the row.
invitation|“I’m supposed to ask everyone how they’d like to be addressed,” says ~. “So far we’ve got three Doctors and a Please Call Me Bert.”|Bert arrives first. He introduces ~ to his friends. “This is Doctor Hall. This is Doctor James. This is Mum. Also a doctor.”
credit|~ has been practising how to accept a vote of thanks. “You never know. Somebody might ask me to demonstrate.”|A little bow, a hand to the heart and a step to one side. You applaud. ~ starts all over again.
credit|“I keep being offered contributions,” says ~. “People hear we’re looking for the ones who paid and think we’re short.”|~ has started a new collection. Enough already for a pot of tea and a very small celebration.
circuit|~ has brought a torch. “My brother gave it to me for reading under the bedclothes. It’s waited years for a proper job.”|The torch produces a very small yellow circle. ~ reads the time on a watch and puts it away, duty done.
circuit|The electrician asks ~ to describe the light in here. “I can see your face, but I can’t tell if you’ve shaved.”|The electrician steps into the daylight. ~ gives the matter due consideration. “Yesterday, I’d say.”
chain|“I spent weeks practising my signature,” says ~. “I wanted to have the sort of name you could recognise from across a room.”|~ holds up a scrap at arm’s length. The flourish is unmistakable. You ask for a closer look at the name.
chain|~ has a very strong opinion on what makes a good signature. “It ought to tell you something about the person who wrote it.”|You look at the tail on your own name. ~ thinks it suggests a person in a great hurry to get to lunch.
relief|“I know exactly how long a shift is,” says ~. “Ask me to sit a minute and I’ll show you.”|The chair in the corner rocks gently. ~ opens one eye. “You can tell the end of a shift by how good that feels.”
relief|~ has been saving a slice of cake for the change of shift. Someone has cut a very narrow strip off one end.|The strip was for a taste. ~ admits that the second taste, just as narrow, was to make sure the other end was as good.
delivery|“The first parcel I ever took out by myself was bigger than I was,” says ~. “I had to knock with my foot.”|You ask who it was for. “Me,” says ~. “My first proper pair of boots. They let me deliver them at home.”
delivery|~ knows every doorstep on the round. “It’s the ones with new paint you have to remember.”|At your look of enquiry ~ turns round. A very neat white stripe runs across the seat of a dark coat.
replica|A visitor asks ~ how long it takes to make a good copy. “That depends. Do you count the years of practice?”|The visitor produces a little drawing. ~ asks how long it took. “All my life,” the artist replies. She’s nearly seven.
replica|~ has a twin. “We spent years learning to do things exactly the same way. Never fooled Mother once.”|You ask what gave them away. ~ tries to look serious. One corner of a smile gets out.
borrowed|~ has brought back a saucepan from next door. It comes with a note. “Never return anything empty.”|A warm smell reaches you. ~ lifts the lid. Enough soup for the two of you and the neighbour.
borrowed|“Some people put a name in every book they own,” says ~. “My father went one better.”|Inside the cover of a book ~ shows you a little portrait. Underneath, in firm letters, “If found, this is what I look like.”
keepsake|~ asks what you’d save from an ordinary day. You give it some thought. “I think I’d like to keep the first five minutes after breakfast.”|~ produces a little twist of paper. Inside is the corner of a piece of toast. A start.
keepsake|“I once put a letter to my future self in a winter coat,” ~ says. “First really cold day I’d have a letter waiting.”|You ask what it said. “Remember your gloves.” ~ holds up two hands. “I’d like to have that letter back.”
`,2);

// The first 3,900 numbers in the automatic seed format retain their
// original conversation. The next band names a new programme. Both
// bands share the same place, episode and rule counter modulo 3,900.
// No history is stored. A guest opening a shared link gets the same pair.
function repertory(c,site,work,theme){
  if(!expandedProgramme(c))return;
  const {fixed,turn,deck}=rotation(c.seed);
  const day=(turn+101*parseInt(deck,36))%3900;

  // Leave room for other characters between two visits from the local
  // cast. A visitor staying at one address hears each local pair just
  // once per thirteen rolls. Each job has two different exchanges.
  const house=day%13;
  // The automatic itinerary changes building on every roll. Give it
  // more local voices, leaving four clear turns on either side of a
  // fixed local scene even if a visitor starts pinning that building.
  const travelling=!fixed&&!c.venue;
  if(house===1||(travelling&&house>=6&&house<=8))return site[0];
  if(house===10||(travelling&&house>=2&&house<=4))return site[1];
  if(work&&(day%5===0||day%5===2))return work[day%5===0?0:1];

  // Each of the eight personal interests has six scenes. Skip one
  // slot every tenth day so a return after twelve has a different voice.
  const slot=(day+Math.floor(day/10))%6;
  // In the new programme “the parcel” can identify a unique case object.
  // Give the biscuits their own wrapping and leave old conversations alone.
  if(theme==='home'&&slot===5&&returnVisit(c))return {
    start:'A paper bag of biscuits arrives for ~. On top is a note in a firm hand. “Share.”',
    finish:'Under the last biscuit ~ finds a second note. “I mean it.” You get exactly half.'
  };
  return company.get(theme)[slot];
}

export function conversation(w,call){
  const {setting:s,config:c}=w;
  const job=c.v==='1'&&s.story==='loan'?'borrowed':s.story;
  const work=business.get(job),site=c.v!=='1'&&local.get(s.venue.id);
  const pair=repertory(c,site,work,call.theme);
  if(pair)return pair;
  // A casting draw must not narrow the range of conversations. Use a
  // separate stream even for typed seeds where casting used one draw.
  const r=random('dialogue/'+c.v+'/'+s.venue.id+'/'+c.seed+'/'+s.story+'/'+call.id);
  const chance=r.int(0,9);
  if(work&&chance<4)return r.pick(work);
  if(site&&chance<(work?6:5))return site[0];
  return r.pick(company.get(call.theme));
}
