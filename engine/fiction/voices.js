import {random} from '../random.js';

// The cause and the route are separate. A filed order may have travelled
// while a bulky exhibit stayed put. The runner can describe the disruption
// without volunteering the contents, destination or location of any object.
// This is the reason the messenger had to make a round. A person
// carrying a piece of paper cannot describe handling the goods.
const handling={
  cleaning:[
    '“We cleared the shelves for the cleaners,” says ~. “I carried the parcels round while they scrubbed. You can still smell the soap on them.”',
    '“The cleaners wanted bare shelves,” ~ says. “We put everything in store. By the time I came on duty I could have fitted the lot in my pocket. All paper.”'],
  rain:[
    '“Rain came straight in at the window,” ~ says. “I had a parcel under each arm and somebody holding the door with a foot.”',
    '“The window let the rain in,” says ~. “Everything went into dry storage while I fetched a bucket. When I got back there were only receipts.”'],
  sun:[
    '“The display was baking in that window,” ~ says. “We carried everything away. You could feel the heat through the wrapping.”',
    '“The sun came straight through the glass,” says ~. “They put everything in store. I came in for a parcel and came away with a bit of paper.”'],
  paint:[
    '“The painters were early,” ~ says, examining a fresh streak of cream on a sleeve. “Everybody with a free hand had something to carry.”',
    '“The painters were early,” says ~. “We put everything into store. I spent the rest of the morning collecting signatures to get it back.”'],
  crowd:[
    '“The first visitors arrived while we were still setting up,” says ~. “I had to carry things over my head. Everybody wanted a look.”',
    '“The crowd came in half an hour early,” says ~. “The staff put everything away. There was a queue for things I could barely get a receipt for.”'],
  measure:[
    '“We had to clear the shelves for measuring,” says ~. “I was going round with my arms full and the carpenter was still asking me to hold one end.”',
    '“They put everything in store while the carpenter measured up,” says ~. “The carpenter finished in ten minutes. We’re still getting signatures.”'],
  repair:[
    '“First the board moved. Then everything on top moved.” ~ spreads both hands. “Caught most of it. Spent the morning carrying it round.”',
    '“A loose board,” says ~. “Everything went into store while they fixed the shelf. All I had to carry was the paperwork.”'],
  packing:[
    '“Two deliveries came on one cart,” ~ says. “I had an armful for each. Then somebody asked me to sign for them.”',
    '“Two deliveries on one cart,” says ~. “They put everything away to keep the orders separate. Somebody sat me down with a stack of receipts.”']
};
const reserves=new Map([
  ['The evening team had put the display stock under cover for the night.',[
    '“The evening shift put the whole display away,” ~ says. “I’ve been signing things out since breakfast.”',
    '~ shakes an ink-stained hand. “The evening shift puts everything away. Guess who has to get permission to bring it out again.”']],
  ['Two shifts had used the same shelves. The late team signed everything into store.',[
    '“Both shifts wanted the same shelves,” ~ explains. “In the end the late shift sent everything back to stores.”',
    '~ sighs. “Two shifts. One set of shelves. I got a whole book of receipts out of it.”']],
  ['The labels were taken off for cleaning at closing time.',[
    '“They took the labels off for cleaning last night,” says ~. “Getting them back on the right parcels has taken all day.”',
    '~ lets out a sigh. “They took the labels off for cleaning. Now I need permission in writing before a single thing comes out.”']],
  ['Everything from the display had to be signed out again after the stocktake.',[
    '~ flexes an ink-stained hand. “Stocktake last night. Everything has to be signed out again. I can write my name with my eyes shut.”',
    '“We counted the display stock last night,” ~ says. “We’ve spent today getting permission to take it all out again.”']]
]);
// These lines accompany a signed copy and can only describe
// public stakes. No names of candidates, destinations or actual answers.
const requests={
  loan:['“The lender was promised a receipt,” says ~. “I’m meant to deliver it. So far all I’ve taken back is an apology.”',
    '“I’ll take the receipt back myself,” ~ says. “The lender’s asked twice. I’m getting rather good at promising.”'],
  proof:['“The printer telephoned to ask for my best time,” says ~. “Six minutes there on the bicycle. Five if the wind’s right.”',
    '“I’m meant to deliver the final copy,” ~ says. “They’ve kept my place in the queue. The queue is getting longer.”'],
  voucher:['“They asked me to vouch for the order,” says ~. “I’ve been bringing messages about it all week. Apparently that doesn’t count.”',
    '“I take the orders out and bring the receipts back,” ~ says. “I’ve never had quite so much interest in the return journey.”'],
  invitation:['~ takes a peep at the door. “We can’t keep the guests standing there. Someone’s offering to go straight home and fetch a chair.”',
    '“I’ve been asking people to wait,” says ~. “If we keep this up we’ll have a full house on the doorstep.”'],
  circuit:['“The electrician asked me to bring a list,” ~ says. “I’m a bit short of particulars.”',
    '“We’ve got spares,” says ~. “I think I’ve carried every size they make. We just need a proper report.”'],
  credit:['“I asked who’d helped with the cost,” says ~. “Everybody’s suddenly very interested in the ceiling.”',
    '“I was meant to deliver two thank-you notes,” ~ says. “What do you put on the outside? To whom it may concern?”'],
  chain:['“Everybody remembers signing,” ~ tells you. “It’s remembering who was there before them that’s proving tricky.”',
    '“I brought the book in when it was empty,” ~ says. “By the time I got back everybody had signed.”'],
  relief:['~ has been asking about the end of the shift. “They can tell me what time they went home down to the minute. I’m still short of a name.”',
    '“You wouldn’t believe how often they changed places,” says ~. “I’d go and fetch the tea and have to ask all over again.”']
};
const complications={
  ink:'~ holds out a hand stained with ink. “We’ve been turning pages a little too quickly today.”',
  rain:'“The window let the rain in,” ~ says. “For about five minutes every dry handkerchief in the place was on loan.”',
  gust:'“I saw a sheet take off at shoulder height,” says ~. “What a morning to prop the door open.”',
  mix:'~ holds two hands up side by side. “You could have swapped those covers under my nose. I’d never have known.”',
  thread:'“The old tie went all at once,” ~ says. “We were still picking up papers when the next lot came in.”',
  wax:'“The seal split clean in two,” ~ says. “I didn’t know wax could make a noise like that.”'
};
const customs={
  carry:[
    '“I carried it myself,” says ~. “At each stop somebody wanted to keep a record of the handover. I was running out of hands.”',
    '“The package came with me on my rounds,” says ~. “I had to hold it under one arm while people signed.”'],
  deposit:[
    '“They put the goods away before my round,” says ~. “I only had a claim ticket to carry. A peculiar thing to be so careful of.”',
    '~ describes the morning round. “It was already in store. All that business of signing for a piece of paper.”'],
  reserve:[
    '“It was put away last night,” says ~. “I took the release order round myself. We have rules about taking things out again.”',
    '~ shakes an ink bottle. “Every drop of this went on permission to bring out something we already had.”']
};
const practice=[
  '“I take the papers round,” ~ explains. “On the way back I leave people a copy. They like to have their own account of things.”',
  '~ describes a day of running from desk to desk. “People always write neatly on the original. It’s the copies that get interesting.”',
  '“I spend half the day delivering things,” ~ says. “The other half I spend taking the receipts back.”'
];
const errands=[
  'Your name goes into the visitors’ book in a space marked “On business”. ~ moves a stack of papers to give you room.',
  '“I’ve put your name down for the day,” ~ says. “I’ll be doing the running about.”',
  '~ hands you a visitor’s badge on a cotton loop. It’s still warm from the last person who wore it.',
  '“You’re expected,” ~ says, and turns the visitors’ book your way. Somebody has sharpened the pencil down to an inch.'
];
const paperDetail={
  'blue ruled':'Somebody’s ruled an extra line by hand. The writing gets smaller as it approaches the foot of the page.',
  'square cut':'Unfolded, the crease lifts like a tent until you weigh down the corners with your thumbs.',
  'watermarked':'Held up to the light, the initials of the paper maker shine through the writing.',
  'thin cream':'You can read a little of the writing through the back. Even the dots over the letters show.',
  'yellowed':'The old fold is very soft. The paper opens there by itself.',
  'linen backed':'One thread of the backing has come adrift. It quivers each time you breathe.',
  'pale grey':'Little teeth of paper stand up along the edge where the sheet came away from a pad.',
  'red edged':'The red goes all the way through the paper at the edge. It leaves a faint stain on your fingertips.',
  'heavy white':'There’s a very light pencil line in the margin. Halfway down it wanders off to avoid a blot.',
  'deckle edged':'The edge is soft as felt. One long fibre clings to your sleeve.'
};
const originals={
  delivery:{
    rain:'“The rain came right across the table,” ~ remembers. “We held our coats up at the window.”',
    move:'~ examines a spot of cream on a sleeve. “The painters were down for tomorrow. Tomorrow would have been lovely.”',
    parcel:'“Two deliveries, same writing, same address,” says ~. “The driver thought I’d handed the first one back.”',
    repair:'“One minute I was sorting the post,” says ~. “Next thing I knew I was holding up the shelf.”',
    rush:'~ whistles softly. “We’ve never had a crowd right up against the sorting table before.”'
  },
  loan:{
    'loan-sheet':'“There’s one thing we’ve learnt today,” ~ says. “Never stand in the rain holding a list of names.”',
    'loan-copy':'~ sighs. “The book fell apart as I was turning the page. First time I’ve seen anybody try to catch an entire exhibition.”',
    'loan-receipt':'“The clip came off,” says ~. “One of the slips landed right in the middle of somebody’s hat.”'
  },
  replica:{
    'replica-window':'~ shades the display with a hand. “You should see how pale the curtains get here in a single summer.”',
    'replica-pane':'“The glass was rattling so loud,” says ~, “we could hear it with the door shut.”',
    'replica-exhibition':'“We promised the owner it would stay here,” ~ says. “Then the requests to borrow it started coming in.”'
  },
  keepsake:{
    'keepsake-shelving':'~ recalls what the carpenters used to say about that job. “You were lucky to have a wall to lean on while the wing was being rebuilt.”',
    'keepsake-arrived':'~ has been reading about the day the collection came indoors. “They invited the whole town to admire the new cabinets.”',
    'keepsake-brushes':'“They repainted the whole place the year it was put away,” says ~. “My father came to watch the paint dry.”'
  }
};
export const speak=(line,speaker)=>line.replaceAll('~',speaker);
function introduce(line,name,job){
  // Two different constructions, ‘says Jo.’ and ‘Jo says’.
  return line.replace(/~([.?!,]?)/,(m,end)=>name+', the '+job+(end||','));
}
export function testimony(w){
  const {setting:s,history:h}=w,i=s.incident;
  const r=random('rounds/'+w.config.seed+'/'+s.venue.id);
  const first=w.config.v==='1';
  // The original courier was on duty decades ago in the time capsule story.
  // A present-day visitor hears about that shift from a separate guide.
  const old=first&&s.story==='keepsake',speaker=old?r.pick(['Lou','Meg','Vic','Jean']):s.courier;
  const testimony=(line,extra)=>({incident:introduce(line,speaker,old?'guide':'messenger'),
    round:extra?speak(extra,speaker):'',speaker});
  if(first){
    const line=originals[s.story][i.id];
    if(!line)throw Error('Missing first edition account');
    return testimony(line,s.story==='delivery'?r.pick(practice):'');
  }
  if(h.cargo){
    const m=h.cargo.method;
    const move=m==='reserve'?r.pick(reserves.get(i.cause)):handling[i.id.slice(6)]?.[m==='carry'?0:1];
    if(!move)throw Error('No account of the move');
    return testimony(move,r.pick(customs[m]));
  }
  const line=i.id.startsWith('local-')||r.chance(.72)?r.pick(requests[s.story]):complications[i.id];
  return testimony(line||r.pick(errands),r.pick(practice));
}

// Never make a witness statement out of an unpublished or future note.
// The signed observation is an excerpt of a record the player just earned.
export function excerpt(w,e){
  if(w.config.v==='1')return;
  const s=w.setting;
  if(e.work?.final)return;
  let copy=!e.i?s.incident.start:e.work?.seen||(e.i===1&&s.mission?.observation);
  if(!copy&&e.work&&(!s.mission||e.work.prior||e.work.inbox.length>1)){
    // The first signed sentence describes the discovered handover. Keep
    // the rest in the journal, including the physical signs on receipts.
    const sentence=e.summary.quote.match(/^[^.!?]+[.!?]/)?.[0];
    if(sentence&&sentence.length<=118)copy=sentence;
  }
  if(!copy||!e.summary.quote.startsWith(copy))return;
  return {by:e.actor,at:e.summary.time,words:copy};
}
export const grain=e=>paperDetail[e.paper];
