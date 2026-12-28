import {random} from '../random.js';

// The cause and the route are separate. A filed order may have travelled
// while a bulky exhibit stayed put. The runner can describe the disruption
// without volunteering the contents, destination or location of any object.
const causes={
  cleaning:[
    '“We made a beautiful job of clearing the shelves for the cleaners,” says ~. “We could have done a better job of putting things back.”',
    '~ pulls an enormous feather duster from under one arm. “The shelves had to be empty before they’d start. We ran out of tables.”'],
  rain:[
    '“It rained indoors this morning,” says ~. “We’d a choice between saving the display and catching the water. I let the floor have it.”',
    'A wet cuff, a light squeeze, a little run of drops. “The window leaks,” ~ says. “We got most of it away in time.”'],
  sun:[
    '“Lovely light for reading,” says ~. “Terrible for anything you want to keep.” They had to move the display out of the sun.',
    '~ holds a palm against the glass. “Feel that? It was twice as hot this morning. We got everything under cover.”'],
  paint:[
    '“The painters were early,” ~ says. There’s fresh paint on the elbow of a coat. “Nobody else was.”',
    '~ says the painters arrived just as the staff were setting things out. “We picked it all up again. I’m fairly sure we still have a counter.”'],
  crowd:[
    '“We’d barely begun to set up when they came in,” says ~. “Somebody even queued up behind me. I was moving things out of the way.”',
    'The first visitors were early. “We were still shifting things,” ~ says. “Half the crowd thought that was the show.”'],
  measure:[
    '~ opens a folding rule. “They took the whole lot off the shelves to measure up. Know when we got the first order for something?” The rule snaps shut.',
    '“It was easy to take everything down,” says ~. “We had all the time in the world while the carpenter measured. Then the doors opened.”'],
  repair:[
    '“First the board moved. Then everything on top moved.” ~ holds two hands out, palms up. “Glad I was standing there.”',
    '~ says a loose board put the display out of action. “I took one end, the carpenter took the other. Neither of us could put it down.”'],
  packing:[
    '“Two loads came in on one cart,” ~ says. “I had an armful for each. Then somebody shook my hand.”',
    '~ remembers the cart that came this morning. “Two lots of goods, one driver and a horse that would rather be somewhere else.”']
};
const reserves=new Map([
  ['The evening team had put the display stock under cover for the night.',[
    '“The evening shift put the whole display away,” ~ says. “I’ve been signing things out since breakfast.”',
    '~ describes the evening shift with some admiration. “Never left so much as a drawing pin out overnight.”']],
  ['Two shifts had used the same shelves. The late team signed everything into store.',[
    '“Both shifts wanted the same shelves,” ~ explains. “In the end the late shift sent everything back to stores.”',
    '~ sighs. “Two shifts. One set of shelves. I got a whole book of receipts out of it.”']],
  ['The labels were taken off for cleaning at closing time.',[
    '“They took the labels off for cleaning last night,” says ~. “Absolutely gleaming, every single one of them.”',
    '~ lets out a sigh. “Closing time yesterday, somebody had a wonderful idea. Take all the labels off and give them a wash.”']],
  ['Everything from the display had to be signed out again after the stocktake.',[
    '~ flexes an ink-stained hand. “Stocktake last night. Everything has to be signed out again. I can write my name with my eyes shut.”',
    '“We counted the display stock last night,” ~ says. “We’ve spent today getting permission to take it all out again.”']]
]);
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
    const pool=m==='reserve'?reserves.get(i.cause):causes[i.id.slice(6)];
    if(!pool)throw Error('No account of the move');
    return testimony(r.pick(pool),r.pick(customs[m]));
  }
  return testimony(complications[i.id]||r.pick(errands),r.pick(practice));
}

// Never make a witness statement out of an unpublished or future note.
// The signed observation is an excerpt of a record the player just earned.
export function excerpt(w,e){
  if(w.config.v==='1')return;
  const s=w.setting;
  const copy=!e.i?s.incident.start:e.i===1?s.mission?.observation:e.work?.seen;
  if(!copy||!e.summary.quote.startsWith(copy))return;
  return {by:e.actor,at:e.summary.time,words:copy};
}
export const grain=e=>paperDetail[e.paper];
