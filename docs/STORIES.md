# How a story is made

A player should understand why they came and what went wrong before their first move. A desk, a conversation and a dated piece of paper have different jobs.

In [A Very Short Shower](http://127.0.0.1:3000/?v=3&seed=9055C704B6&venue=radio&kinds=keys.maps.order&level=classic&length=regular), you’ve taken your first shift doing sound effects. A picnic in a live play needs a downpour. At rehearsal the rain drum gives one dry clack. The cast sit waiting with their sandwiches. A line spoken by an actor comes later, when it makes sense as a joke.

The same seed at [Whitebrook Paper Mill](http://127.0.0.1:3000/?v=3&seed=9055C704B6&venue=mill&kinds=keys.maps.order&level=classic&length=regular) puts you in charge of binding a retirement book. [The earlier Whitebrook link](http://127.0.0.1:3000/?v=2&seed=9055C704B6&kinds=keys.maps.order&level=classic&length=regular) still starts the second-edition loan case. This time you’re a new assistant, trusted with the exhibition secretary’s seal.

## What is written

The sources in `engine/fiction/` contain original, finite building blocks. A single personal story has an arrival, a later turn and a resolution written for the same person. Some have a matching account of the public incident. The date, people, room layout, puzzle graph, setting and history come from the game engine.

| Material | Count | How it fits |
| --- | ---: | --- |
| Local roles | 200 | A repair and a question from local history in each of 100 venues |
| Other visitors | 80 | Four additional roles for each of those two situations in each of ten venue families |
| Shared occasions | 160 | Ten personal stories for each of eight visiting events and eight kinds of staff business |
| Earlier roles | 36 | Eighteen first-edition deliveries and three other sets of six roles |
| Recurring public scenes | 64 | Four ways of presenting each shared occasion. The cast and exhibit agree with the underlying case |
| Rehearsal scenes | 10 | A short independent account for each performing-arts venue |
| Paired conversations | 288 | Two per venue, 40 tied to a kind of business and 48 tied to an interest |
| Handover accounts | 116 | 36 accounts of what travelled and 80 specific to both an incident and its method of transport |
| Staff business | 64 | Eight remarks per kind of business, grounded in the public problem |
| Details of ordinary objects | 248 | Two per venue and 48 for everyday objects, shown on inspection |
| Portable fixtures | 30 | Inspection shows why a particular object is in a working room, such as a wallet of staff meal tickets |
| Local model descriptions | 82 | Four descriptions for each of ten venue families and three specialised sites, plus 30 individual fittings |
| Invitation lines | 220 | Two local premises for each address and 20 lines for visiting and earlier stories |
| Packing notes | 232 | A sender, a record of the job and a moment during the working day for each local job and each of four versions of eight visiting events |
| Notes in the margin | 664 | Three different observations per local job and two per visiting order, each attached to a particular kind of endorsement |
| Physical discoveries | 208 | A short observation, an action, a drawing and a closing scene for each local repair, local exhibit and visiting event |

The first four rows give 476 personal stories across all editions. Only a subset applies to any given case. The second edition draws from the first six roles in each of its eight kinds of business. Personal roles, exchanges, cases, mechanics and entire lines can recur. The counts measure the size of the written material.

## What the generator decides

1. The engine selects a compatible venue, episode, cast and physical incident. It simulates what travelled, who handled it, when each record was signed and what remains in each room. Its independent readers and validators check the case before play.
2. `repertoire.js` and `story.js` cast the player using separate deterministic draws. A typed seed is a single reproducible draw. Automatically generated seeds include a rotation position that spreads returning visitors across repeat plays. The game doesn’t need an account or a reading history.
3. `occasions.js` chooses a scene using the actual public exhibit, occasion and, for a presentation, the person being thanked. Perishable displays that borrow only their stand keep that distinction. `voices.js` distinguishes carrying the parcel from carrying a claim ticket or a release order. An account of a leaking window or a loose shelf can only lead to a reply that identifies what travelled. A short visit still includes this link.
4. A signed excerpt quotes the opening words of a record the player has just earned. A statement retains its real author and time even when two branches are explored in reverse order. The first edition keeps its original journal format. The player’s conversations unfold in discovery order. On longer visits the start and finish of an exchange always travel together.
5. The first discovery in a case involving a parcel can carry a carbon copy from the sender. The name on it describes the outer wrapping. Once the wrapping is open, the return address on the item matches that first copy. A pencilled note on a later endorsement can be read alongside the signed words in the journal. Closing the same object and returning to it keeps the conversation under **Earlier here**.
6. **Story** rereads the opening and the pages earned so far. **Journal** holds the dated records. A wrong answer, hint request or repeat inspection cannot advance the story. The closing action and personal ending are published only when the player finishes the case. In a repair, the recovered part must match the job in that particular workshop.

7. A shared link starts with a short premise and the address. Its cover uses a drawing of the building and a postmark. Opening the cover tells the player why they came. A seal, clip or ribbon describes the parcel until it is opened. Only then are the name, first impression and one small printing plate sent to the browser. A repair part appears face up. A picture that could give away the resolution waits for the last gesture. The saved state is complete from the moment of unwrapping. Reopening it goes straight to the ending.

This is deterministic composition. No language model, remote call, user profiling or in-browser download of the script library is involved. The script uses its own random streams. Prose can improve across releases without changing a seed’s edition, objects, inputs or solution. A remembered game rebuilds its book from the existing solved-object order. There is no checkpoint migration.

## Returning to a favourite place

A blank seed can bring a different event to the same building. At Midvale Wireless, for example, the wind machine can supply the gale for a polar adventure or take part in a sound effects competition. The two events have different audiences and different endings. Your reason for being there can change independently. You might have promised somebody a seat in the front row or have a portrait to deliver.

The booking book under `engine/programme/` contains five exhibits at each of 100 addresses. Every exhibit has two engagements, a separate item that could be collected for it, and its own three-layer engraving. That gives 500 exhibits and 1,000 occasions. Each occasion has a short, individually written report of what happened. Eight kinds of visiting job and eight kinds of staff business each have five scripts containing a title, a line for the invitation, a problem and a response to the final action. They share the 160 roles in the table above. The 80 scripts can each recur in different settings. The two local stories at each address remain in the programme.

The assignment must fit its subject. A driver collecting something for the double-decker is taking a painted route board. A borrower exhibiting a chocolate clock tower borrows the stand. A person being surprised can’t be the messenger or sign for their own gift. The office keeps its paperwork separate from a piece of equipment used to check it. A small machine can yield a torn collection ticket that matches a wallet in someone’s care. The physical marks, the signer, the enclosure and the account of the day must agree. A sender’s carbon copy can identify the public event or exhibit only after the player makes a discovery.

After a visiting event, the final screen and the completed book include a cutting from *The District Gazette*. Five types of closing action use the same illustration on the object itself. A single picture travels with the closing report. The other engravings remain on the server. The journal never opens a case with tomorrow’s headlines.

### Times and voices

The serial in a newly dealt code selects the visiting programme. A display of a signal at noon may be held after lunch. In these cases the player or the clockmaker sets a model to twelve. The signed working times stay intact. A lighthouse visit can belong to any of five people, so the invitation describes a wandering spot of light without committing them all to an evening performance. The carpenter and the teacher each have a different reason to put the model back in working order.

The personal opening gives the player a reason to care. The public incident supplies the problem. In one visit a class has made two thank-you cards too big for your satchel. The ceremony then establishes that nobody knows which two people to thank. The role can recur with another exhibit. A test checks all 800 pairings of visiting role and public script for repeated five-word phrases across the two introductions and across the two farewells. Other tests cover all 1,000 casts of local jobs, earlier seed ranges and signed afternoon records in the three time-sensitive demonstrations.

### The collection ticket

In a newly dealt delivery, a clerk keeps the return slip. The traveller carries the original, a claim ticket or a release order. If the clerk signs at two desks, the second entry can recognise their own writing. A torn letter uses the same words as the corresponding journal entry. The locations and order of the scraps stay fixed when the text changes.

There are 104 descriptions of physical attachments for the counters used in parcel cases. They appear after the fitting opens. The final receipt shows the time, clerk, ink and working record. One impression of the local stamp spans a tear between that receipt and a tag on the goods. A bulky object can sit on the shelf while its ticket is in a small folder. The four other mechanisms settle staff questions in the office stories. In [Two Lines of Thanks](http://127.0.0.1:3000/?v=3&seed=A2AD1970113-R7FZ&kinds=logic.words.numbers&level=expert&length=regular) you made the cycle club’s anonymous donation box. Now the committee wants to thank two people by name. The clerk’s account and the last physical discovery distinguish the dedication card from the much larger subscription ledger.

## Conversation rotation

Only blank rolls in the browser advance the position. The first character distinguishes an automatic tour (`A`) from a pinned address (`F`). The last three base-36 characters encode a serial. The original range 0–3,899 and the second range 3,900–7,799 keep their earlier programmes. New rolls use 7,800–11,699. An automatic code needs the matching kind of setting to enter the new calendar. Keep the full share link, including the venue if there is one. An ordinary typed seed retains the earlier selection process.

One position advances modulo 3,900 across both selectors. Stay on the automatic tour and you visit 100 addresses before returning to the first. Stay at one pinned venue and twelve consecutive visits give two local stories and ten visiting dates. The dates cover at least nine different occasions. The same exhibit waits at least five turns and the same occasion at least ten. Changing the selector between rolls, losing local storage or reusing a link changes what you’ll see next. The game never records a player’s reading history for this feature.

## Editing safely

Keep every line suitable for families. Introduce the player and their reason for coming before anything dependent on later context. Give each returning character a recognisable reference. Never identify the needed object, next action or target room with a narrative hint. A person who only handled a receipt cannot claim to have carried its contents. Keep the connection between the problem, the personal turning point and the last line.

Run `node --test tests/fiction.test.js tests/engravings.test.js tests/invitations.test.js tests/programme.test.js tests/office.test.js tests/souvenirs.test.js tests/woodcuts.test.js` and the [release checks](VERIFY-V3.md). The story tests cover all authored roles, the earlier 64,000 combinations of shared context, visitor and venue, 160,000 opening combinations for the visiting programme, 32,000 sender and booking combinations, and the five ways of arriving at the radio rehearsal. The Python player checks the public text against independently requested journal entries. It solves from evidence without consulting the fiction. Automated checks catch structural mistakes. Read actual screens as a player too, including an unfamiliar short game and a longer one with branching evidence.
