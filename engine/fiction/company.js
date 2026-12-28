// An exchange, in two parts, for a visitor with the given interest.
// The recurring runner is a member of this case's cast. A second line
// is never served until the corresponding first line has been seen.
import {themes} from './casting.js';

const pairs=`
ink|“Would you mind writing my name?” asks ~. “I only ever see it in my own handwriting.”|~ has been collecting signatures all day. All the same name, all different. Yours is the only one with a flourish.
ink|~ produces a wonderful pen. “Watch this. It can write with either end.” The first end makes a fine black line.|You ask about the other end. ~ turns the pen over. There’s a tiny pencil tucked inside the cap.
ink|“When I was little I used to think I could fold a whole tree back into a sheet of paper,” says ~. A pair of practised fingers sets to work.|~ opens a palm. A paper tree, no taller than your thumb, is in full leaf. “Took me a few years.”
ink|~ catches you measuring a length with the span of your fingers. “How old were you when somebody taught you that?”|~ comes back with a rule. You have been allowing a little too much for your thumb. You agree to keep this between you.
ink|“I used to deliver the evening paper,” says ~. “Had it all read before I got to the end of my round.”|You ask ~ how. “One line from each copy. It was a very long street.”
ink|A pen rolls towards the edge. You catch it. “You can keep that one if you can get it to write,” says ~.|On a scrap you make a promising little loop. ~ has already addressed an envelope to the makers.
trade|~ watches you turning your wrist. “My first master made me learn to do everything left-handed. He was a very particular man.”|“He had one bench,” ~ explains at last. “I sat on the other side.”
trade|~ keeps a minute pencil tucked behind one ear. The other ear has a pencil of exactly the same length.|You ask ~ why. “One’s mine. The other’s the one I lend people. I used to have two long ones.”
trade|“I can always tell a working pair of hands,” says ~. You turn yours over. It’s the backs that seem to be of interest.|~ points out a clean stripe beside your thumbnail. “You wash as far as that. Then somebody calls you.”
trade|~ carries a pocketful of offcuts. “Where I grew up there was a man who could mend anything. Used to save these for him.”|You ask ~ what the man did with the scraps. “He taught me.” There’s a neat new clasp on your bag.
trade|“Would you like a hand?” ~ asks. Before you can answer, a pair of cuffs is rolled up very deliberately.|You ask ~ to keep you company while you work. The cuffs stay rolled up. “In case.”
trade|The pads of your fingers leave a tidy row of marks in the dust. ~ presses a little finger next to them.|~ comes by again and draws a tail on each print. A family of mice now runs along the edge.
stage|“Are you ever nervous in front of people?” asks ~. You admit that it depends very much on the people.|~ offers to sit near the front and look delighted. The rehearsal goes so well you burst out laughing.
stage|Someone beyond the door is practising a round of applause, very slowly. ~ appears, carrying a pair of gloves.|“Too soft?” asks ~. You vote for bare hands. The applause starts again, twice as loud.
stage|~ has a flower for the occasion. It keeps falling out of its buttonhole, usually when ~ bows.|By the third bow you’ve learnt to catch it. A small audience forms to watch you do it again.
stage|“For luck,” ~ says, slipping a mint into your palm. The paper is printed with a miniature theatre curtain.|You open the wrapper. Inside, where the actors ought to be, somebody has written “You’ll do beautifully.”
stage|~ is trying to pronounce a very long word under one breath. You offer to take the second half.|Together you manage it without a stumble. “Splendid,” says ~. “We can introduce the committee now.”
stage|A sound like a chair being dragged comes from just behind you. ~ is practising a formal cough.|You give a small cough in reply. ~ bows, then tries out a less expensive one.
school|~ wants to know if teachers really have eyes in the backs of their heads. You say it depends on the teacher.|You hear two very careful footsteps behind you. “Three fingers,” you say. The astonished silence is just long enough.
school|A boy offers to sharpen your pencil. “He’s been waiting all morning to do that,” ~ says.|The boy returns with a much shorter pencil. Wrapped in a sheet of paper, in case you need them, are all the shavings.
school|~ asks what you do with a question nobody can answer. “We’ve got a good one here.”|The question arrives in very tall handwriting. “When you’re very old, do you remember being the age I am now?” You sit with it a while.
school|A paper aeroplane makes a perfect landing at your feet. ~ looks at the ceiling with the innocent expression of an accomplished pilot.|You put a crease in one wing and send it back. ~ has to step on a chair to retrieve it.
school|~ remembers a teacher who carried a little bell to call the class in. “We could hear it across three fields.”|“Four, really,” ~ adds. “It took us the first field to decide whether we’d heard it.”
school|A child asks ~ to spell a word, then comes over and asks you the same question in a whisper.|Apparently you’ve both passed. The examiner gives you a pencil star on the back of your hand.
home|~ whistles a few notes you know from home. In your family the tune has words. Most of them are about a saucepan.|You compare versions. In the one ~ knows it’s a kettle. You sing the two side by side until you get the giggles.
home|Somebody has darned a small blue square into the elbow of a jacket. ~ catches you looking. “My sister’s work.”|~ turns up the other elbow. A perfectly good piece of cloth, with a square of blue to keep the first one company.
home|~ offers you half a sandwich, cut from corner to corner. Whoever made it tucked the crusts into the wrapping separately.|“My father and I trade,” ~ says, folding up the crusts. “I get the middle and he gets the noisy bits.”
home|A tiny portrait falls from the inside of a watch. ~ picks it up very gently. “My great-aunt. A great traveller.”|~ holds the watch close enough for you to see the background. Her boots are up on a camel’s back.
home|~ looks over your shoulder. “My brother does that too. Bites the inside of his cheek when he’s thinking.”|You catch ~ doing exactly the same thing. There’s no need to say a word. Both of you start laughing.
home|A parcel of biscuits arrives for ~. On top is a note in a firm hand. “Share.”|On the bottom of the parcel there’s a second note. “I mean it.” ~ divides the last biscuit exactly in half.
draw|~ has been watching the way you squint at things. “Does it help?”|You find ~ trying it on a particularly grand hat. “Improves it no end.”
draw|“Can you draw a horse?” asks ~. Your answer calls for a small demonstration. It goes well until you get to the knees.|~ supplies a fence, just high enough to cover the difficult bit. It’s a fine horse now.
draw|~ carries a paint chart folded into a very small square. Beside each colour is a name you’ve never seen in a paint shop.|You ask about “Nearly Sunday”. ~ points to the patch of blue that always turns up on a fine afternoon.
draw|A child settles down to draw you at work. “You don’t have to keep still,” ~ assures you. “It’s usually better if you don’t.”|The child gives you the portrait. You have six hands, every one of them busy.
draw|~ asks if you know the proper name for the colour of old brass. You propose “old brass”.|By popular vote the winning entry is “the underneath of a trumpet”. ~ solemnly writes it down.
draw|~ shows you a sketch of a man with an impressive moustache. You turn it round and see a sleeping terrier.|~ puts the drawing away upside down. “I’ve been trying to draw that dog for weeks.”
trust|~ offers to fetch a chair for you, then asks if it ought to have arms. Word has gone round that you’re here in an official capacity.|You choose a stool. For the rest of the afternoon ~ addresses you as “Your Worship”.
trust|“They’ve put me in charge of refreshments,” confides ~. “I’ve never been in charge of anything that could go cold.”|You and ~ take the executive decision to drink the tea now. The minutes of the meeting fit on a saucer.
trust|~ hands you a tiny rosette. “Someone ought to be wearing it. We haven’t worked out who.”|You fasten it to the back of a chair. ~ declares the chair unanimously elected.
trust|~ produces a clean sheet of foolscap. “If you’re proposing anything, I’m to take it down word for word.”|“A short rest,” you propose. ~ underlines “short” and sits down beside you.
trust|~ is making a list of everything that’s gone well today. So far the heading is very handsome.|You suggest adding the heading itself. ~ writes it in a second time, even more handsomely.
trust|A message from the committee arrives by hand. ~ waits while you unfold it. “Is there anything we can do?”|You write back asking for an opinion on the biscuits. A plate returns from the committee without a single dissenting crumb.
voice|~ asks you to remember the sound of this place. You both stand perfectly still for a minute.|“Well?” ~ asks. What you’ll remember, you decide, is the effort it took the two of you to be quiet.
voice|A story about ~ has gone round the building so many times that it now involves a bicycle and a very grand hotel.|“There was a bicycle,” ~ admits. “The rest depends on what you call grand.”
voice|~ leans in. “Would you say I have an accent?” You ask which answer would be preferable.|“A good strong one,” ~ says. “I’ve been away. I was worried it might have worn off.”
voice|You ask ~ for the oldest story people tell here. “You want the long version or the true one?”|“There was once a mouse,” ~ begins. A pause. “That’s the true one. How long have you got?”
voice|~ interrupts a good story to ask whether you’d rather hear how it really ended. You say you would.|“Everybody went home,” ~ says. You wait. “Then I remembered I was the one with the tickets.”
voice|A young visitor wants to hear what a pause sounds like. ~ asks whether you’d be willing to help demonstrate.|You stop in the middle of a sentence. “There!” cries the visitor, and immediately asks to hear it again.
`;
export const company=new Map(themes.map(t=>[t,[]]));
for(const row of pairs.trim().split('\n')){
  const [theme,start,finish,...tail]=row.split('|');
  if(!start?.includes('~')||!finish||tail.length||!company.has(theme))throw Error('Broken exchange '+theme);
  company.get(theme).push({start,finish});
}
