import {range} from './random.js';

// Small object-specific details carry from the incident through the final scene.
// They describe physical features that a conservator could plausibly recognise.
const features={
  'wedding invitation':['a tiny ink heart under the date','the engraved lettering','the hotel’s first wedding'],
  'garden sketch':['a tea ring in the lower corner','the shading on the paths','the original winter garden'],
  'silver brooch':['a nick beneath the gull’s wing','the curve of the wing','the first mail crossing'],
  'return ticket':['a crescent punched close to the fold','the outline of the punch','the first branch train'],
  'charter permit':['a red thumbprint below the seal','the embossed crest','the children’s first charter'],
  'silver badge':['a scratch beside the spring clip','the scrollwork on the rim','the railway clockmakers'],
  'final page':['a rest drawn over an erasure','the hand-drawn staves','the first concert here'],
  'portrait negative':['a notch on one glass corner','the light on the sitter’s hair','the theatre’s founder'],
  'oriole pin':['a bent feather on the tail','the enamel on the beak','the first company of actors'],
  'seed packet':['a pressed petal under the flap','the printed blossom','the old hill orchard'],
  'botanical plate':['a thumbprint in the green wash','the curl of the stem','the first iris to bloom here'],
  'orchard plan':['a brown stain over the gate','the dotted path','the original beekeepers'],
  'sealed letter':['a thread caught in the wax','the wax impression','the island lightkeepers'],
  'coastal chart':['a small split at the compass rose','the colouring of the shallows','the first ferry service'],
  'regatta pennant':['a tiny repair in yellow thread','the shape of the swallowtail','the first junior regatta'],
  'copper plate':['a nick on the reverse edge','the engraved crowd','the first market fair'],
  'signed proof':['a correction in violet ink','the printer’s mark','the opening of the town library'],
  'street plan':['a muddy print beside the alley','the outline of the square','the town’s unnamed streets']
};

export function chooseStory(s,r) {
  const [mark,detail,occasion]=features[s.object];
  const story=r.pick(['delivery','replica','loan','keepsake']);
  const prior=s.title;
  const props={...s,story,mark,detail,occasion,archiveDate:s.date,goalObject:s.object,collect:'Recover the '+s.object};
  if(story==='delivery') return props;
  if(story==='replica') {
    const [condition,reason,quote]=r.pick([
      ['A sunny window','the afternoon sun was bleaching the display','You can see a pale line where the frame used to be.'],
      ['A loose pane','the display glass had come loose','The glazier left a roll of putty on the sill.'],
      ['A travelling exhibition','the exhibition was due to go on tour','We were happy to lend a copy. We promised to keep the original here.']
    ]);
    const motive='protect the original';
    return {...props,title:r.pick(['A Very Good Copy','Seeing Double','The Second Impression','An Original in Hiding']),
      incident:{id:'replica-'+condition.split(' ').at(-1),cause:reason,wrap:'a blue conservation sleeve',motive,quote},
      intro:'The '+s.object+' on display at '+s.venue.name+' looks perfect. Too perfect. The owner says the real one has '+mark+'. Find out why a copy is here and recover the original before the owner returns.',
      returnText:'The owner recognises '+mark+' at once. The copy goes on display with a new label explaining '+detail+'. Visitors linger over it all afternoon.',
      collect:'Return the original',previousTitle:prior};
  }
  if(story==='loan') {
    const [cause,scrap,repair]=r.pick([
      ['the ink on a batch of loan cards ran in the rain','a blurred ink flourish','a blotting sheet'],
      ['the spine of the register split apart','a torn binding thread','a carbon copy'],
      ['a loose clip scattered the sign-in slips','the bend of a paper clip','a duplicate receipt']
    ]);
    const lender=r.pick(s.people).name;
    return {...props,lender,title:r.pick(['A Name in the Margin','The Borrowed Treasure','An Empty Line','The Unsigned Loan']),
      goalObject:'loan card',collect:'Complete the return',
      incident:{id:'loan-'+repair.split(' ').at(-1),cause,wrap:'a yellow return folder',motive:'identify the lender',scrap,repair},
      intro:'Today is the last day of the staff exhibition at '+s.venue.name+'. The '+s.object+' has to go home, but the lender’s name is missing from the register. Someone on the staff lent it. Find the loan card and reunite them.',
      returnText:lender+' smiles at the sight of the '+s.object+'. “See '+mark+'? That’s how I knew it was ours.” Next year, the exhibition will have a proper book of names.'};
  }
  const ago=r.int(12,26), year=Number(s.date.slice(-4));
  const archiveDate=s.date.slice(0,-4)+(year-ago);
  const [cause,work,cover]=r.pick([
    ['the old wing was being rebuilt','carpenters took down the shelving','a panel lifted from the old counter'],
    ['the collection was being moved indoors','the new cabinets arrived','a drawer saved from the old collection'],
    ['the public rooms were being redecorated','the painters packed up their brushes','a section of oak moulding']
  ]);
  return {...props,archiveDate,years:ago,
    title:r.pick(['The Anniversary Cache','In the Old Wing','A Promise in Oak','The Founders’ Box']),
    incident:{id:'keepsake-'+work.split(' ').at(-1),cause,wrap:'a small tin box',motive:'leave a surprise for the next generation',work,cover},
    intro:'An invitation to a treasure hunt fell from the minutes of an old meeting. On '+archiveDate+', the staff of '+s.venue.name+' hid the '+s.object+' to remember '+occasion+'. Their instructions say to open the cache today. The hiding place has been forgotten.',
    returnText:'Beneath the '+s.object+' is a blank card. “Leave a memory of your own.” By sunset the staff have filled both sides. The little box is ready for its next long sleep.',
    collect:'Open the cache'};
}
const time=t=>[Math.floor(t/60),t%60].map(x=>String(x).padStart(2,'0')).join(':');
const posts=['Courtyard','Veranda','Side entrance','Service yard','Gate lodge'];
function reach(rooms,a,b) {
  if(a===b) return [a];
  const pending=[[a]],seen=new Set([a]);
  for(const path of pending) {
    for(const i of rooms[path.at(-1)].doors) {
      if(i===b) return [...path,i];
      if(!seen.has(i)) {pending.push([...path,i]);seen.add(i);}
    }
  }
  throw new Error('No path between event locations');
}
function notes(s) {
  const {incident:inc,object:obj,mark,courier,detail,occasion}=s;
  if(s.story==='loan') return [
    'The register shows that the '+obj+' was a staff loan. No outside donors on this page.',
    'The lender asked for a receipt for one item. The fee column is blank because there was no sale.',
    'I found '+inc.scrap+' where the name ought to be.',
    'The other loan slips still have their signatures. We only need the entry for the '+obj+'.',
    'A loan receipt was issued in duplicate. One copy should still be on file.',
    'The owner described '+mark+'. Worth checking when we make the return.',
    courier+' asked for a folder for the return paperwork. The '+obj+' stayed on the exhibition table.',
    'Everyone on this shift helped with the exhibition. One of them supplied the '+obj+'.'
  ];
  if(s.story==='replica') return [
    inc.quote,
    'There is an order for a replica in the accounts. It was paid in full.',
    'The owner mentioned '+mark+'. The new copy doesn’t have it.',
    'The display label still says “original”. Someone forgot to change the card.',
    'Both versions have the same silhouette. Look closely at '+detail+'.',
    'We kept the real '+obj+' on the premises as promised.',
    courier+' asked for a conservation sleeve before taking the original off the stand.',
    'Only the copy was to stay in public view. The other one needed a closed cabinet.'
  ];
  return [
    'We chose the '+obj+' to remind the next generation of '+occasion+'.',
    'The tin came from a biscuit maker. We ate the biscuits at the meeting.',
    'The title of the meeting was “A surprise for our successors”. Keep that page out of the public minutes.',
    'The keeper wanted the box to be found indoors, well clear of the weather.',
    'A blank card has gone in with the keepsake. I wonder what the next staff will write.',
    'I saw '+mark+' before the lid went on. It is the right '+obj+'.',
    'We tested the lid. The tin is a snug fit and the lining stays in place.',
    courier+' took a clean sheet of paper to wrap around the little box.'
  ];
}
function scene(s,e,stage) {
  const {object:obj,incident:inc,courier:c,lender}=s;
  const {actor:a,at}=e;
  if(s.story==='replica') {
    if(stage==='start') return [a+' put a replica on the stand because '+inc.cause+'. '+c+' took the original away in '+inc.wrap+'.','I left the old label in place while we waited for the new one.'];
    if(stage==='inspect') return [a+' inspected the '+obj+' in '+at+' and noted '+s.mark+'.','This is the genuine article. I have signed the sleeve.'];
    if(stage==='forward') return [a+' found no space for the original in '+at+' and sent '+c+' on.','The display copy can stay. Keep this one out of sight.'];
    return [a+' accepted the genuine '+obj+' into secure storage at '+at+'.','The owner can collect it here. The original has '+s.mark+'.'];
  }
  if(s.story==='loan') {
    if(stage==='start') return [a+' opened the returns book and found the name missing because '+inc.cause+'. '+c+' went in search of another record.','The '+obj+' stays on the table until we know where it belongs.'];
    if(stage==='inspect') return [a+' recognised '+inc.scrap+' on the page in '+at+'.','These are the missing records from the exhibition. The original loan card should be with them.'];
    if(stage==='forward') return [a+' sent '+c+' to follow up a reference to '+inc.repair+'.','The office always keeps a second record.'];
    return [a+' located the loan card for the '+obj+' at '+at+'. '+lender+' signed it on behalf of the family.','The lender’s copy agrees, down to the description of '+s.mark+'.'];
  }
  if(stage==='start') return [a+' suggested saving the '+obj+' while '+inc.cause+'. '+c+' agreed to carry the tin.','We want to '+inc.motive+'.'];
  if(stage==='inspect') return [a+' checked the tin in '+at+' just as '+inc.work+'.','The '+obj+' fits inside. A blank card will fit under it too.'];
  if(stage==='forward') return [a+' decided that '+at+' would be too busy to hide anything in.','I sent '+c+' to look for somewhere quieter.'];
  return [a+' and '+c+' tucked the '+obj+' into a recess in '+at+'.','We made a cover from '+inc.cover+'. We left it just loose enough to lift.'];
}
export function simulateVariant(r,s,plan) {
  const {rooms,positions}=plan,n=positions.length;
  const {object:obj,incident:inc,courier:c}=s;
  const events=[],pathLog=[],observations=r.shuffle(notes(s));
  let parcel={place:0,wrap:'none',custodian:null,status:'unrecorded'};
  let minute=r.int(8,12)*60+r.int(0,3)*5;
  const candidates=range(n).slice(1,-1).filter(i=>positions[i]!==0);
  const stops=r.sample(candidates,r.int(0,Math.min(2,candidates.length))).sort((x,y)=>x-y);
  const records=r.shuffle(['shift notes','counterfoil','office register','pocket diary','service book','work slip','file index','staff bulletin','memo book','ledger']);
  for(let i=0;i<n;i++) {
    const room=positions[i],at=rooms[room].name;
    const places=[at,...r.shuffle(rooms.filter(q=>q.id!==room).map(q=>q.name)),...posts].slice(0,s.people.length);
    const roster=r.shuffle(s.people).map((p,j)=>({person:p.name,post:places[j]}));
    const actor=roster[0].person;
    const e={i,at,room,roster:r.shuffle(roster),actor,record:records[i],before:{...parcel},path:[]};
    let stage=i===0?'start':i===n-1?'end':'note';
    if(stops.includes(i)&&room!==parcel.place) stage=stops.indexOf(i)===0?'inspect':'forward';
    let text,quote;
    if(stage==='note') {
      text=actor+' recorded an observation in the '+e.record+'.';
      quote=observations.pop();
    } else {
      [text,quote]=scene(s,e,stage);
      if(stage==='start') parcel={place:room,wrap:inc.wrap,custodian:c,status:s.story==='loan'?'searching':'in transit'};
      else {
        e.path=reach(rooms,parcel.place,room);
        pathLog.push(e.path);
        parcel.place=room;
        if(stage==='end') {
          parcel.custodian=s.story==='keepsake'?null:actor;
          parcel.status={loan:'matched',replica:'protected',keepsake:'concealed'}[s.story];
        } else if(stage==='inspect') parcel.status={loan:'located file',replica:'certified',keepsake:'packed'}[s.story];
      }
    }
    if(i)minute+=r.int(6,15)+e.path.length*2;
    events.push({...e,minute,after:{...parcel},type:stage,summary:{time:time(minute),place:at,text,quote}});
  }
  const last=rooms[parcel.place].name;
  const endings={
    loan:['The name is back', 'The signature disappeared because '+inc.cause+'. The card in '+last+' links the '+obj+' to '+s.lender+'.'],
    replica:['The original is safe','The staff switched the display because '+inc.cause+'. In '+last+', you find the real '+obj+' in '+inc.wrap+'. There it is, '+s.mark+'.'],
    keepsake:['A promise kept','When '+inc.cause+', the staff hid the '+obj+' inside '+inc.wrap+' in '+last+'. It has waited '+s.years+' years for this moment.']
  };
  const [headline,explanation]=endings[s.story];
  return {events,pathLog,ending:{headline,explanation,returnText:s.returnText}};
}

