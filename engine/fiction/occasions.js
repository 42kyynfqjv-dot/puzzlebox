import {random} from '../random.js';

// These scenes are compatible with *every* personal role in their row.
// The public stakes are set by the case, not by a choice of character.
// Use only the exhibit and occasion from the programme. The public guest
// of honour is already announced by the simulation in the medal case.
export const scenes=new Map();
for(const row of `
camera|The staff are posing for a portrait at %occasion. There’s one empty chair in the middle. It belongs to the person behind the camera.
camera|At %occasion everyone on the staff has squeezed into a single row. One objection from the back. “What about the photographer?”
camera|All the staff are ready for the portrait except the photographer, who would very much like to be in it. The group has offered to stand still a little longer.
camera|The staff have chosen %occasion for a new portrait. The first photograph was perfect except for the familiar empty space where the photographer ought to be.
capsule|The first people to work here packed a little case on opening day. Today the staff get to add something. There’s a table set out for it, still quite bare.
capsule|When %site opened, the staff left a message for the people who’d be working here today. The date on the invitation is right. The little case has gone astray.
capsule|The people who opened %site sent a little case down through the years. The staff have been planning what to put in it for months. It still hasn’t turned up.
capsule|The opening day photograph shows the first staff gathered round a little case. It’s due to be opened again today, if anybody can account for it.
lantern|After dark, a picture of %subject is meant to fill the wall for %occasion. At the last rehearsal the wall stayed white.
lantern|The final attraction at %occasion is a great picture of %subject. So far the only thing on the wall is the shadow of somebody’s hat.
lantern|There’s a picture of %subject in the programme for %occasion. A line below promises a version big enough to walk into. The test came up blank.
lantern|At sunset the whole wall is supposed to turn into a picture of %subject. You can see where the chairs have been moved back to make room. The picture’s missing.
medal|%person, has done more than anyone to get %occasion ready. There’s to be a surprise presentation. The gift has gone astray.
medal|The staff have a speech of thanks ready for %person. The last speaker will have to hand over a gift that nobody can account for.
medal|After all the work %name put into %occasion, the staff arranged a little surprise. The guest of honour is here. The present has vanished.
medal|An unexpected name tops the programme for %occasion. %person, is about to be thanked in public. The staff saw the gift this morning. That’s as far as they’ve got.
pressing|Every child at %occasion was promised a little picture of %subject. They’ve brought books to slip them into. So far every card is blank.
pressing|A small crowd of children has formed at %occasion. They were promised a picture of %subject each, all off the same design. There’s a stack of plain cards.
pressing|The children want a souvenir of %occasion. Someone had a way to put a picture of %subject on a hundred little cards. All the cards are still white.
pressing|Every child is to have a pocket picture of %subject. At %occasion they’re already discussing what to swap them for. Nobody’s made the first one yet.
miniature|Someone who had to miss %occasion is expecting a visitor. The staff made a tiny version of the %piece for the visit. It hasn’t turned up.
miniature|To bring %occasion to someone at home, the staff made a copy of the %piece small enough for a basket. The basket’s empty.
miniature|For someone who can’t come to %occasion, the staff made a likeness of the %piece small enough to carry in both hands. It’s overdue.
miniature|A visitor is due a private showing at home. The staff made a little copy of the %piece for the journey. Everyone remembers admiring it. Nobody knows where it went.
curtain|At %occasion the %piece is to be unveiled. A tug on the cord brings a small round of applause. The curtain hasn’t moved an inch.
curtain|The %piece is behind a curtain for %occasion. The cloth is hanging in beautiful folds. Unfortunately the folds stay exactly where they are when the cord is pulled.
curtain|The %piece is about to be unveiled. The guests draw a breath. Someone pulls the cord. The only thing that moves is the tassel.
curtain|The %piece is hidden behind a curtain. The audience at %occasion has politely applauded two attempts to open it. A third might be asking a bit much.
photograph|For %occasion two photographs of %site are to hang side by side. The new one’s ready. Nobody has seen the old view since the decorators came.
photograph|The walls at %site have a fresh coat of paint. The old view taken when the place opened is missing. A new photograph is waiting for its companion.
photograph|An old photograph of %site was taken down for painting. Today it’s meant to hang beside a new view from the same spot. There’s a gap the width of a window.
photograph|Visitors to %occasion were promised a chance to compare an early photograph of %site with the latest. The old one went missing when the building was repainted.
voucher|The clerk has the %piece ready for %occasion. The space in the book for a collection voucher is empty. Nothing leaves until the clerk can fill it.
voucher|The %piece is ready for collection. The clerk can quote the rules by heart, right down to the part about producing the missing voucher.
voucher|At %occasion there’s a space reserved for the %piece. It can’t be handed over. The collection voucher has gone astray.
voucher|Most of the orders for %occasion have been collected. The %piece is still here. Everybody thought somebody else had the voucher.
proof|The printer has two different descriptions of the %piece for the programme. The corrected copy was signed off this morning. Now it’s missing.
proof|Printing has stopped halfway through the programme for %occasion. The printer is waiting for the correction to the entry for the %piece.
proof|There’s a mistake in the programme for %occasion. The printer is holding a place for the corrected line about the %piece, but the approved copy has gone astray.
proof|The printer has everything for %occasion except the corrected entry about the %piece. That page of the programme has a white space big enough to sign your name in.
loan|The %loan is on loan for %occasion. The lender wants a receipt. There’s a pen ready, but the signed agreement has vanished.
loan|Everyone saw the %loan arrive. Everybody agrees it was lent for %occasion. Nobody can produce the paperwork the lender was promised.
loan|The lender was promised a receipt for the %loan before %occasion. The agreement was signed with great ceremony. It’s gone astray.
loan|There’s to be a place of honour for the %loan at %occasion. The organisers promised the lender a copy of the signed agreement. Nobody’s seen it since.
invitation|One row of chairs at %occasion is reserved for the team behind the %piece. The ushers can account for every chair. They’ve mislaid the guest list.
invitation|The team behind the %piece were promised seats for %occasion. Two ushers have instructions to admit everyone on a list neither of them has seen.
invitation|The guest list for %occasion has gone missing. The people who put the %piece on display are waiting for their seats. Somebody’s offered them a bench outside.
invitation|The people who worked on the %piece have been invited to %occasion. The seats are reserved, the ushers are ready and the guest list is nowhere to be seen.
credit|The display of the %piece was paid for by two members of staff. At %occasion their names are to be read aloud. There are two gaps in the speech.
credit|Two people here shared the cost of putting the %piece on show. The staff are pointing at one another. Which two should be thanked?
credit|A card beside the %piece begins “With thanks to”. Two members of staff met the expense between them. They seem quite content to leave the line blank.
credit|Two members of staff paid for the display at %occasion. The organisers are determined to acknowledge both of them. All they’re short of is two names.
circuit|The electrician has a handful of spares for %occasion and a question about the last lighting test. Which lamps failed?
circuit|The %piece should be lit up for %occasion. Some of the lamps failed the last test. The electrician wants to know which ones.
circuit|The lights for %occasion were tested. Some didn’t come on. The electrician is waiting for a list of the faulty lamps.
circuit|A trial of the lights has left the %piece in an unfortunate patch of gloom. The electrician has replacements ready. Which lamps failed the test?
chain|By agreement, the first person who signed the register gets to unveil the %piece. Several members of staff remember being early. Nobody can say who was first.
chain|The staff had a rule for %occasion. Whoever signed first would unveil the %piece. Recollections differ about who that was.
chain|The first person who signed the register gets to unveil the %piece. Everybody remembers the rule. Nobody remembers the order.
chain|The %piece will be unveiled by the first person to sign the register. There are plenty of witnesses to the signing. They can’t agree on the first name.
relief|The %piece changed hands during the last shift. Everybody can tell you who was looking after it at the start. Nobody seems sure who was on duty at the end.
relief|The last shift took turns watching over the %piece for %occasion. The staff are all accounted for. Who had charge of it at the close?
relief|A message has come for the last person on duty with the %piece. There were several changes during the shift. The message still hasn’t reached its owner.
relief|One member of staff had charge of the %piece at the close of the shift. The staff have offered three different names.
`.trim().split('\n')){
  const [event,line,...rest]=row.split('|');
  if(!line||rest.length)throw Error('Incomplete scene '+event);
  if(!scenes.has(event))scenes.set(event,[]);
  scenes.get(event).push(line);
}

// A picture of a sound recording depicts its subject. An object that
// would spoil on loan is exhibited on a borrowed stand instead.
const views=new Map([
  ['records','the town bells'],['whales','the singing whale'],
  ['cinema','the town as it looks in the old newsreel'],['dish','the night sky'],
  ['stars','the returning comet'],['wings','a wing seen through a lens']
]);
export function occasion(w){
  const {config:c,setting:s}=w, v=s.venue;
  // A returning visitor's scene and its answer were cast together.
  if(s.show)return s.intro;
  const pack=scenes.get(s.story);
  if(c.v==='1'||!pack)return;
  const r=random('occasion/'+c.v+'/'+v.id+'/'+c.seed+'/'+s.story);
  return sceneText(s,r.pick(pack));
}

export function sceneText(s,line){
  const v=s.venue;
  const guest=s.story==='medal'&&s.people.find(p=>s.intro.startsWith(p.name+', the '+p.job+','));
  if(s.story==='medal'&&!guest)throw Error('Missing guest of honour');
  const stand=s.intro.startsWith('The display stand for the ');
  const values={site:v.name,piece:v.piece,occasion:v.occasion,
    loan:(stand?'display stand for the ':'')+v.piece,
    subject:views.get(v.id)||'the '+v.piece,
    name:guest?.name,person:guest&&guest.name+', the '+guest.job};
  return line.replace(/%([a-z]+)/g,(_,k)=>{
    if(!Object.hasOwn(values,k)||!values[k])throw Error('Unknown scene detail '+k);
    return values[k];
  });
}
