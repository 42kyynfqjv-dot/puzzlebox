import {company} from './company.js';
import {random} from '../random.js';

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
`,1);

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

export function conversation(w,call){
  const {setting:s,config:c}=w;
  const job=c.v==='1'&&s.story==='loan'?'borrowed':s.story;
  const work=business.get(job),site=c.v!=='1'&&local.get(s.venue.id);
  // A casting draw must not narrow the range of conversations. Use a
  // separate stream even for typed seeds where casting used one draw.
  const r=random('dialogue/'+c.v+'/'+s.venue.id+'/'+c.seed+'/'+s.story+'/'+call.id);
  const chance=r.int(0,9);
  if(work&&chance<4)return r.pick(work);
  if(site&&chance<(work?6:5))return site[0];
  return r.pick(company.get(call.theme));
}
