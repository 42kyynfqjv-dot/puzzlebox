import {random} from '../random.js';

// The first half of a remark belongs to a specific event in the working
// day. It makes no claim about who moved a particular thing. The rest
// can describe only the actual handover method or a public consequence.
const reasons={
  cleaning:[
    'The cleaners needed every shelf bare','We had to move everything before the cleaners came',
    'The shelves had their first proper wash in years','The cleaners came in with soap and two good scrubbing brushes'],
  rain:[
    'The rain came right in through the window','I watched a puddle form on the inside sill',
    'We had a little rainstorm indoors this morning','I put my coat along the wet sill till somebody fetched a bucket'],
  sun:[
    'The glass caught the sun this morning','We had to get everything out of the sunlight',
    'I could feel the heat coming through that window','We’d have had a very pale display if we’d left it in the sun'],
  paint:[
    'The painters were early','I thought we’d have another day before the painters came',
    'I came in to find somebody painting the woodwork','I put a hand on the wet paint before I realised they’d started'],
  crowd:[
    'Our first visitors arrived before we were ready','We’d hardly started setting up when the first people came in',
    'I arrived this morning with half the audience at my heels','We were still setting up when the queue started moving'],
  measure:[
    'We cleared the shelves for the carpenter','They wanted the new shelves measured this morning',
    'We took everything down for someone with a folding rule','By breakfast the carpenter had a clear run at the shelves'],
  repair:[
    'A board worked loose under the display','We were just in time to catch that shelf',
    'The whole display started to wobble','One of the shelves moved every time anybody walked past'],
  packing:[
    'Two orders turned up on one cart','The driver brought both deliveries together',
    'We had to sort out two deliveries before the driver left','One cart drew up and we got two deliveries out of it'],
  cover:[
    'The evening shift put the whole display away','They packed the display up for the night',
    'It all went under cover last night','Our evening crew like to put everything away before they leave'],
  shifts:[
    'Two shifts had to share one set of shelves','We share those shelves with the evening crew',
    'The late shift put everything away to make room for us','The trouble with sharing shelves is the other shift gets there first'],
  labels:[
    'The labels came off for cleaning last night','At closing time they took all the labels off to wash them',
    'The evening crew decided to clean every label at once','They cleaned the labels last night and left them off to dry'],
  count:[
    'Last night they counted every item on display','The staff finished the stocktake last night',
    'Everything has to be signed out again after the count','The evening crew were here for hours counting the stock']
};
const overnight=new Map([
  ['The evening team had put the display stock under cover for the night.','cover'],
  ['Two shifts had used the same shelves. The late team signed everything into store.','shifts'],
  ['The labels were taken off for cleaning at closing time.','labels'],
  ['Everything from the display had to be signed out again after the stocktake.','count']
]);
// Each reply has its own subject. “It” after a wobbly board or an
// open window can make a perfectly good sentence mean the wrong thing.
// Even a short visit gets an account of what actually travelled.
export const methods={
  carry:[
    'I carried the parcel round myself. I collected a receipt at every stop.',
    'I had to set the package down every time somebody wanted me to sign.',
    'I made the rounds with a parcel under my arm. I was still holding it when they offered me tea.',
    'If I’d known how many people wanted to sign for that package I’d have brought a pen of my own.',
    'I took the parcel round. I can still feel the crease in my sleeve.',
    'I carried the goods round by hand. The receipts came back separately.',
    'By my last stop I was on very good terms with that parcel.',
    'I carried a parcel on my rounds. The paperwork weighed nearly as much.',
    'I had the parcel in one hand and the receipts in the other. Try opening a door like that.',
    'I took the package round under my arm. It fitted much better than the book I had to sign.',
    'I took that parcel to so many people I began to think I should introduce it.',
    'I carried the parcel under one arm. I turned my cap upside down to hold the receipts.'],
  deposit:[
    'They put the package away before my round. All I carried was the claim ticket.',
    'I could draw you that claim ticket from memory. The package was in store by then.',
    'They gave me a ticket for the goods and sent me round for signatures.',
    'By the time I turned up with a trolley there was just a claim ticket for me.',
    'The package went straight into store. I took the ticket round, hand to hand.',
    'The goods went into store. I spent the morning trying to get the ticket signed.',
    'I had the ticket in my pocket. They’d already taken the goods away.',
    'I was expecting a load to carry. I got a claim ticket small enough to lose in my cuff.',
    'They put the package away for safekeeping. I got a claim ticket and a very long walk.',
    'The goods were safely put away. The first thing I ever carried in my new satchel was a claim ticket.',
    'I carried the claim ticket. People kept asking me how much the package weighed. I couldn’t tell them.',
    'They put the package away for us. My first job today was finding a pen for the claim ticket.'],
  reserve:[
    'I’ve spent the morning getting permission to take our things out of store again.',
    'I had to take a release order round. I can write my name with my eyes shut.',
    'We need a signature for everything that comes out of store today.',
    'I’ve a crick in my neck from looking over people’s shoulders while they sign the release order.',
    'My morning round was all paperwork. We had to ask for our own things back.',
    'Now I need an order in writing before a single thing comes out.',
    'All I’ve carried today is permission to take out things we already had.',
    'We’ve used more ink signing things out of store this morning than we did putting them away.',
    'Today I’m delivering orders for things we had in our hands yesterday.',
    'I took the release order round to get the package back. They’d left very little room for names.',
    'The package has spent a quiet night in store. I’ve spent a busy morning collecting signatures.',
    'I got handed a release order at breakfast. I’ve made my rounds with a cold piece of toast in my pocket.']
};

// A smaller set of replies reacts directly to one incident. Indexing by
// both cause and method rules out washing a parcel which never travelled
// or yesterday’s stocktake explaining a delivery made this morning.
export const remarks={
  cleaning:{
    carry:[
      'I did my rounds with the parcel while the shelves dried.',
      'I took the package round while they were still on the first shelf.',
      'I could smell the soap on my hands every time I passed the parcel over.',
      'Every time I put the package down on my rounds somebody wanted to clean underneath.'],
    deposit:[
      'They put the package into store to keep it dry. I got the ticket.',
      'By the time I picked up the claim ticket you could see your face in the shelves.',
      'The goods were safely put away. Someone even offered to dust my claim ticket.',
      'I took the ticket round while the package stayed dry in store.']},
  rain:{
    carry:[
      'I carried the parcel inside my coat. I’ll let you guess which of us stayed dry.',
      'I was given a dry towel to carry the package in.',
      'I kept the parcel dry all the way round. My shoes have been squeaking ever since.',
      'I remember every dry spot I found to put the package down while people signed.'],
    deposit:[
      'The package went into store to keep it dry. My claim ticket curled right up at the edges.',
      'The goods were already high and dry when I got the claim ticket.',
      'They’d moved the package to safety. I took the long way round with the ticket, away from the windows.',
      'I found a dry pocket for the claim ticket. Somebody had already put the package away.']},
  sun:{
    carry:[
      'I carried the parcel on the shady side all the way round.',
      'I picked up the package and went round collecting receipts. There’s a cool spot at every counter.',
      'I carried the package out of the light. Couldn’t see a thing for a minute.',
      'I was glad of the shade on my round with that package.'],
    deposit:[
      'They put the package into store out of the light. I collected a ticket.',
      'The package was in the shade by then. The claim ticket made a poor sun hat.',
      'They’d already moved the goods out of the sun. I took the ticket round.',
      'I made the rounds with a claim ticket while the package stayed cool in store.']},
  paint:{
    carry:[
      'I took the package round very carefully. There were places where I had to walk sideways.',
      'I carried the parcel away before anyone could give that a fresh coat too.',
      'I had the package under one arm and a painter trying to get past me with a ladder.',
      'I carried the package myself. Kept well away from anything shiny.'],
    deposit:[
      'The goods went straight into store. I kept the claim ticket well away from the brushes.',
      'By the time I collected the ticket the package was safe and the painter was on the second coat.',
      'They put the package away before anybody could paint it. I took the claim ticket round.',
      'I did the rounds with a claim ticket. Everything else was in store or covered with sheets.']},
  crowd:{
    carry:[
      'I threaded my way through with the package. Quite a few people thought I was selling something.',
      'I carried the parcel round myself. Had to say ‘excuse me’ all the way.',
      'Half the visitors saw me carrying that parcel. The other half tried to follow me.',
      'I did my rounds with the package. A little boy walked ahead to make a path.'],
    deposit:[
      'They put the package safely away. Three people mistook my claim ticket for a ticket to get in.',
      'The goods were in store. I had to hold the claim ticket above my head to get past.',
      'When I went round with the claim ticket somebody asked me how long the wait was.',
      'The package was safe in store. It took me ages to get through with the ticket.']},
  measure:{
    carry:[
      'I carried the parcel round while they worked out the widths.',
      'They measured the parcel before I took it round. Wanted to make sure it would fit afterwards.',
      'I got the package out of the way. Nearly had my sleeve measured.',
      'I took the parcel on my rounds. They were still checking the figures when I got back.'],
    deposit:[
      'The goods went into store. I handed round the ticket while the carpenter worked.',
      'They put the package away while they checked the sizes. I got a claim ticket.',
      'The carpenter had a pencil behind each ear. I borrowed one to sign for the claim ticket.',
      'They’d put the goods in store. By the time I collected the ticket the carpenter was measuring everything again.']},
  repair:{
    carry:[
      'I kept the parcel with me on my rounds. I wasn’t about to put it back up there.',
      'I remember carrying the package clear. Everybody stood back for me.',
      'I took the package round. I tried every surface with my elbow before I put it down.',
      'I took the parcel round myself before anybody could suggest trying the next shelf.'],
    deposit:[
      'They moved the package into store while the shelf was fixed. I went round with the claim ticket.',
      'The goods were already on a sound shelf by the time I picked up the claim ticket.',
      'I carried the claim ticket from desk to desk. I could hear them mending the shelf all the way.',
      'The goods went straight into store. It took longer to sign the ticket than to clear that shelf.']},
  packing:{
    carry:[
      'I took one parcel round. The driver asked if I’d like a job.',
      'I took the package straight off the cart and set out on my rounds.',
      'The driver helped me down with the parcel. I did the rest of the journey on foot.',
      'The cart had gone by the time I finished my rounds with the package.'],
    deposit:[
      'They put the package straight into store. I took the ticket round while the cart was still outside.',
      'My claim ticket was ready before the driver had finished unloading.',
      'The goods went into store. I had to tell the driver twice that all I wanted was the ticket.',
      'The cart rattled away as I collected the claim ticket for the package in store.']},
  cover:{reserve:[
    'The package is still in store. I’ve spent the morning getting it signed out.',
    'The release order was waiting for me first thing. Somebody had put my name on it before going home.',
    'Signing a package out takes a good deal longer than putting it away.',
    'I had to take a release order round before anyone could lift a corner of the covers.']},
  shifts:{reserve:[
    'My round started with a release order and a wave from somebody going home to bed.',
    'The late shift signed the package in. Guess who got to take the order round this morning.',
    'The evening crew put the goods away in a minute. Signing them out is taking hours.',
    'I got the release order at the change of shift. We passed each other in the doorway.']},
  labels:{reserve:[
    'They kept a record of every package. Now we have to sign them out by hand.',
    'My release order describes the package in the nicest handwriting I’ve ever seen.',
    'I’ve been taking a release order round. The labels got their morning off.',
    'My morning has been one long round of getting people to sign for things they used to know by sight.']},
  count:{reserve:[
    'I’ve been carrying a release order since breakfast. I can tell you how many pens we have now.',
    'The package was counted in. I’ve been round getting permission to have it counted out again.',
    'I had to get the goods signed out this morning, right down to the last paper clip.',
    'Signing things out takes longer than counting them. I had all morning to work that out.']}
};
const occasion={
  repair:[
    'I wish I could put things right as quickly as I can sign for them.',
    'I’d promised them everything would be in working order today.',
    'Someone’s asked how long a repair takes. I said it depended how many people helped.',
    'I’ve had three offers of help already. One of them came from a six-year-old.'],
  witness:[
    'The old story’s been told so often that even I can recite it.',
    'I’ve heard a different version of that story from everyone here.',
    'I grew up hearing that story. I never thought I’d get to see the evidence.',
    'They told me the story on my first day. I’ve been wondering about it ever since.'],
  camera:[
    'I’ve had my photograph face on for half an hour.',
    'The photographer has asked me twice if my hair always does this.',
    'I hope the photographer knows somebody’s standing on my coat.',
    'They’ve had to get everybody back into line twice already.'],
  capsule:[
    'I’ve got my best paper ready for the people who come after us.',
    'The first thing I want to know is what they thought we’d be wearing by now.',
    'We’ve all been practising our very best writing for the occasion.',
    'I’ve a dozen suggestions for what we ought to leave behind. All from the same person.'],
  lantern:[
    'People have started asking if they can bring their chairs closer to the screen.',
    'I hope we get a good clear picture tonight. Half my street is coming.',
    'I’ve promised the little ones a picture they can see from the back.',
    'We’ve had requests to show the picture twice. I’d settle for once.'],
  medal:[
    'It’s hard to organise a surprise when everybody keeps whispering.',
    'Every time the guest of honour comes near me I’m afraid I’ll say something.',
    'People keep asking if the presentation is still a secret. At the top of their voices.',
    'I’ve practised looking surprised in case anyone asks me about the present.'],
  pressing:[
    'I’ve never seen so many children offer to work for a scrap of paper.',
    'The children have been asking to see the pictures all morning.',
    'I’m meant to keep an eye on the children’s cards. They’re keeping an eye on me.',
    'Someone’s asked if we can make a picture small enough for a doll’s house.'],
  miniature:[
    'We’ve promised a private showing at home. I’d like us to keep that promise.',
    'It took an age to make that little exhibit. I’d hate for it to miss its trip.',
    'I wish I could see the face of the person we made that little copy for.',
    'I’m quite fond of the small version. There’s so much more of it than you’d think.'],
  curtain:[
    'We tried asking the audience to count to three. They’ve offered to try ten.',
    'It’s the first time I’ve seen a curtain get a round of applause all to itself.',
    'Someone’s asked if the cloth is what everybody came to see.',
    'The front row has a splendid view of the stitching. I’m told it’s very good.'],
  photograph:[
    'I’ve been promised a look at that old photograph since my first day here.',
    'I know the new picture by heart. I’d like a look at the old one.',
    'There’s a family waiting to see whether their grandfather was in the old picture.',
    'I remember the day they took the new picture. Nearly everyone tried to be in it.']
};
const speakers=[
  (a,b)=>'“'+a+',” says ~. “'+b+'”',
  (a,b)=>'~ considers the morning’s work. “'+a+'. '+b+'”',
  (a,b)=>'“'+a+',” ~ tells you. “'+b+'”',
  (a,b)=>'~ pauses for breath. “'+a+'. '+b+'”'
];
export function round(w){
  const {history:h,setting:s,config:c}=w;
  const hand=h.cargo.method;
  const key=hand==='reserve'?overnight.get(s.incident.cause):s.incident.id.slice(6);
  if(!reasons[key]||!methods[hand]||!occasion[s.story])throw Error('No matching account of the round');
  const r=random('work/'+c.seed+'/'+s.venue.id+'/'+s.story);
  const a=r.pick(reasons[key]);
  const b=r.pick([...methods[hand],...remarks[key][hand]]);
  const voice=r.pick(speakers)(a,b);
  // Only a longer visit has time for a comment on the occasion.
  return {voice,extra:'“'+r.pick(occasion[s.story])+'” ~ adds.'};
}
