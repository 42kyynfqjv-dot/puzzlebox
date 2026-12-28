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
    'We had a little rainstorm indoors this morning','I put my coat over the wet sill till somebody fetched a bucket'],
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
    'The whole display started to wobble','One of the boards moved every time anybody walked past'],
  packing:[
    'Two orders turned up on one cart','The driver brought both deliveries together',
    'We had to sort out two deliveries before the driver left','One cart drew up and we got two deliveries out of it'],
  cover:[
    'The evening shift put the whole display away','They packed the display up for the night',
    'It all went under cover last night','Our evening crew like to put everything away before they leave'],
  shifts:[
    'Two shifts. One set of shelves','We share those shelves with the evening crew',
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
const methods={
  carry:[
    'I carried the parcel round myself. I collected a receipt at every stop.',
    'I had to set the package down every time somebody wanted me to sign.',
    'I made the rounds with a parcel under my arm. I was still holding it when they offered me tea.',
    'If I’d known how many people wanted to sign for that package I’d have brought a pen of my own.',
    'I took the parcel round. I can still feel the crease in my sleeve.',
    'I carried the goods round by hand. The receipts came back separately.',
    'By my last stop I was on very good terms with that parcel.',
    'It went along with me on my rounds. The paperwork nearly weighed as much as the parcel.'],
  deposit:[
    'They put it away before I came on. All I carried was the claim ticket.',
    'I can tell you what the ticket looked like. The package was in store by then.',
    'They gave me a ticket for the goods and sent me round for signatures.',
    'By the time I turned up with a trolley there was just a claim ticket for me.',
    'They put it safely away. I got to carry a piece of paper from hand to hand.',
    'Everything went into store. I spent the morning trying to get my ticket signed.',
    'I had the ticket in my pocket. They’d already taken the goods away.',
    'I was expecting a load to carry. I got a claim ticket small enough to lose in my cuff.'],
  reserve:[
    'I’ve spent the morning getting permission to take things out again.',
    'I had to take a release order round. I can write my name with my eyes shut.',
    'We need a signature for everything that comes out today.',
    'I’ve a crick in my neck from looking over people’s shoulders while they sign.',
    'My morning round was all paperwork. We had to ask for our own things back.',
    'Now I need an order in writing before a single thing comes out.',
    'All I’ve carried today is permission to take out things we already had.',
    'We’ve used more ink getting things out this morning than we did putting them away.']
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
  const a=r.pick(reasons[key]),specific=r.chance(.55);
  const b=r.pick(specific?occasion[s.story]:methods[hand]);
  const voice=r.pick(speakers)(a,b);
  const other=r.pick(specific?methods[hand]:occasion[s.story]);
  return {voice,extra:'“'+other+'” ~ adds.'};
}
