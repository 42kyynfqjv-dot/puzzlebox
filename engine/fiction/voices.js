import {random} from '../random.js';

import {round} from './rounds.js';

// These lines accompany a signed copy and can only describe
// public stakes. No names of candidates, destinations or actual answers.
export const requests={
  loan:[
    '~ takes out an envelope. “I wrote the lender’s address first thing. I’m still waiting for something to put inside.”',
    '“I’ve just met the lender again,” ~ says. “We’ve stopped saying good morning. We just raise our eyebrows.”',
    '“The lender’s waiting for proof,” ~ tells you. “I tried offering my solemn word. Apparently I’d have to sign it.”',
    '~ checks the time. “I told the lender a receipt was on its way. I’d like to make an honest person of myself.”',
    '“I had room in my satchel for a whole book,” says ~. “The lender would settle for a single sheet.”',
    '~ taps a pocket. “I kept a place for that receipt. Somebody’s put a biscuit in it.”',
    '“The lender was promised a receipt,” says ~. “I’m meant to deliver it. So far all I’ve taken back is an apology.”',
    '“I’ll take the receipt back myself,” ~ says. “The lender’s asked twice. I’m getting rather good at promising.”'],
  proof:[
    '~ folds a sheet to the exact width of a pocket. “If I can get the programme to the printer, I can still save this afternoon’s run.”',
    '“I’ve got a message from the printer,” says ~. “It’s very short. ‘Which one?’”',
    '~ has a bicycle clip in each hand. “On my last visit the printer came all the way out to meet me. I’m hoping for better news this time.”',
    '“They’ve kept the type standing,” ~ says. “They’re hoping to use those letters for something else today.”',
    '“They set the whole page before breakfast,” says ~. “I’ve never seen so many people waiting for a word.”',
    '~ measures a gap with two fingers. “This much of the programme holding up the whole press.”',
    '“The printer telephoned to ask for my best time,” says ~. “Six minutes there on the bicycle. Five if the wind’s right.”',
    '“I’m meant to deliver the final copy,” ~ says. “They’ve kept my place in the queue. The queue is getting longer.”'],
  voucher:[
    '“I’ve been all the way to the counter and back,” ~ says. “If I could collect the order on footwork alone we’d have it by now.”',
    '~ looks down at empty hands. “I got all the way to the counter before anybody mentioned a voucher.”',
    '“There’s a space in the collection book,” says ~. “They’ve even lent me a pen. It took me a while to explain.”',
    '~ turns a pocket inside out. “Every delivery I’ve ever made is in here somewhere. Just ask me about a different one.”',
    '“I’ve done the trip twice now,” says ~. “On my second visit the clerk had got me a chair.”',
    '~ counts on three fingers. “Right order. Right day. Right people. Apparently we’re one short.”',
    '“They asked me to vouch for the order,” says ~. “I’ve been bringing messages about it all week. Apparently that doesn’t count.”',
    '“I take the orders out and bring the receipts back,” ~ says. “I’ve never had quite so much interest in the return journey.”'],
  invitation:[
    '“Some of our guests arrived early to get a good seat,” ~ says. “Now they’ve had time to get to know each other.”',
    '~ looks over a shoulder. “I’ve stopped asking people to form a line. They’ve arranged themselves by height.”',
    '“I recognise every face,” says ~. “I even know who likes the end seat. Doesn’t help me at the door.”',
    '~ has been outside with the guests. “Someone’s started a game of guessing how many chairs there are.”',
    '“The first guest brought flowers,” ~ tells you. “We’ve had time to get a vase.”',
    '~ tugs at a cuff. “I’m beginning to wish I hadn’t offered to show people to their seats.”',
    '~ takes a peep at the door. “We can’t keep the guests standing there. Someone’s offering to go straight home and fetch a chair.”',
    '“I’ve been asking people to wait,” says ~. “If we keep this up we’ll have a full house on the doorstep.”'],
  circuit:[
    '“The electrician keeps asking how many,” says ~. “I can do better than ‘some’, given a minute.”',
    '~ sets a small carton down. “I’ve been sent back with the spares. Apparently ‘a few’ isn’t a quantity.”',
    '“Someone just brought me a candle,” ~ says. “It was very kind. I didn’t have the heart to explain about the lamps.”',
    '~ folds a note in half. “The electrician’s given me a space for every lamp. I’m meant to bring it back filled in.”',
    '“First time anybody ever sent me out for light,” says ~. “I’m hoping it comes in a box.”',
    '~ glances up. “The electrician’s waiting for my report. It’s a little thin on facts at the moment.”',
    '“The electrician asked me to bring a list,” ~ says. “I’m a bit short of particulars.”',
    '“We’ve got spares,” says ~. “I think I’ve carried every size they make. We just need a proper report.”'],
  credit:[
    '“When I asked who put up the money,” ~ says, “everybody remembered an urgent appointment.”',
    '~ holds up two blank cards. “They asked me to write the names beautifully. I’d be glad just to write them.”',
    '“I’m inviting everyone to the presentation,” says ~. “I’ve had several offers to miss it.”',
    '~ smooths out a crease. “The thank-you speech is ready. We’ve left two long pauses at the beginning.”',
    '“I tried saying thank you to everybody,” ~ tells you. “They all said ‘what for?’ with exactly the same face.”',
    '~ holds two envelopes together. “I’ve been practising my best handwriting. At present both names begin with a question mark.”',
    '“I asked who’d helped with the cost,” says ~. “Everybody’s suddenly very interested in the ceiling.”',
    '“I was meant to deliver two thank-you cards,” ~ says. “What do you put on the outside? To whom it may concern?”'],
  chain:[
    '~ looks back over the day. “I remember the last person perfectly. For once that isn’t what anybody wants to know.”',
    '“The pen went round the room,” ~ says. “By the time it got back to me we’d all forgotten where it started.”',
    '~ gives a little shrug. “I asked for the first signer and everybody stood back to let somebody through.”',
    '“They’ve all been practising that little bow,” says ~. “In case it turns out to be them.”',
    '~ raises a hand. “I was to give the first signer a signal. I’m still waiting for somebody to signal me.”',
    '“I’ve taken messages to every one of them,” ~ says. “Every one remembers a different beginning.”',
    '“Everybody remembers signing,” ~ tells you. “It’s remembering who was there before them that’s proving tricky.”',
    '“I brought the book in when it was empty,” ~ says. “By the time I got back everybody had signed.”'],
  relief:[
    '~ counts off the changes on one hand. “I used to know the duty list by heart. Then people started doing each other favours.”',
    '“I took a message round at the change of shift,” says ~. “It came back with the name crossed out.”',
    '~ shakes out a folded note. “This is addressed to ‘the person taking over’. Somebody’s got a sense of humour.”',
    '“We sent a cup of tea to the person on duty,” ~ says. “The cup came back. The name didn’t.”',
    '~ looks at the clock. “I promised to pass a message on to the new keeper. I just wish I’d asked for a name.”',
    '“I kept asking who had taken over,” says ~. “They all told me when. Very precisely, too.”',
    '~ has been asking about the end of the shift. “They can tell me what time they went home down to the minute. I’m still short of a name.”',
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
    const account=round(w);
    return testimony(account.voice,account.extra);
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
  let copy=e.work?.endorsement||(!e.i?s.incident.start:e.work?.seen||(e.i===1&&s.mission?.observation));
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
