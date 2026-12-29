import {fastening} from './fastenings.js';

// The work in progress when the messenger calls is distinct from the
// request for a signature. A colleague can check a place on the guest
// list without filing the guest list as a survey. These are observations
// made by the staff once they have had a particular sheet in their hands.
// The last person takes charge of the whole file.
const approvals=new Map();
let current;
for(const row of `
invitation|The ushers wanted the team to check the reserved places.|Seat check
I counted the reserved chairs. One was still folded up.
The ushers like to have the initials too. I left room for them.
One of our guests needs an end seat. I put a star beside the name.
I allowed a little extra space for the chairs by the aisle.
The people who worked behind the scenes are on there too.
I ticked off the reply cards, including the one that arrived by hand.
We’re keeping the chairs until the whole team is in.
The ushers have the right number of place cards.
voucher|The clerk wanted the order checked against the goods before collection.|Order check
The order was paid in full. I copied the date from the book.
The name on the bill agrees with the one on the order.
The paperwork calls for one delivery. Somebody had written it down twice.
I’ve allowed for the time it takes to get everything ready.
I made a note of the arrangements for delivery.
Someone has to sign on collection. I ruled a space.
I kept the address as the customer wrote it, right down to the little arrow.
I checked the collection point with the staff on duty.
proof|The printer needed the staff to approve a change before setting the line.|Proof check
I put a pencil mark beside the line we’d agreed on.
The old wording would have run off the end of the line.
I read it aloud. The printer asked for it again, a word at a time.
One letter on the old line had been set upside down.
I checked the spelling against the label supplied with the display.
The last word only just fits. I put a mark at the end.
My copy has a dot under the letter that needs changing.
I put a ring round the printer’s mark so it wouldn’t get into the programme.
loan|The owner wanted our own record of the handover before accepting a receipt.|Loan check
I checked the collection date with the owner’s note.
The terms allow the full run of the display.
I copied our address into the space for the borrower.
I left the line about condition exactly as the owner wrote it.
The owner asked for a copy of the label afterwards. I made a note.
I checked the date on the delivery slip.
There’s no hire charge. I put a stroke across that space.
The owner’s signature was still damp, so I slipped a guard sheet in.
credit|The treasurer asked everyone to check the entries without breaking a confidence.|Accounts check
I checked the total without writing out the names.
Two contributions cover the whole cost of the display.
I left the dedication blank as requested.
I checked what we spent against the little book of bills.
The fund has paid for the frame round the dedication as well.
The cash box is empty again. Everything’s entered in the book.
There’s room for two names, even if we write them out in full.
I made the addition a second time on the back of an envelope.
circuit|The electrician wanted a record of every lighting trial before ordering spares.|Lamp check
I copied the marks on the shades in daylight.
The lamps went back in their original sockets after the test.
I separated the test sheets from the electrician’s bill.
We tested the display with the house lights off.
I kept the old lamps separate from the spares.
Every note refers to the lights on the display itself.
I counted the sockets again before I signed.
I copied the little emblems on the electrician’s labels.
chain|Several people claimed the honour. The committee wanted every signature checked.|Register check
The pages were still damp when they went in the book.
I compared the signatures with the names on the staff roll.
I turned the sheets by the corners to keep the ink clean.
I left the impressions on the backs just as they were.
The rules count only the people on duty that day.
I checked the loose leaves against the book.
We all recognised our own signatures. That much was easy.
Each member of staff signed once. I checked the count.
relief|The supervisor asked for a record of the changes before the next handover.|Shift check
I compared the changes with the notes on the shift board.
We had to allow for people exchanging duties.
I made a note of every break on the shift.
The clock cards cover the entire watch.
I checked the watch against the clock in the office.
I used a fresh sheet for the coming shift.
Nobody went off duty until the relief arrived.
I kept a copy for the staff bulletin.
`.trim().split('\n')){
  if(row.includes('|')){
    const [name,request,caption]=row.split('|');
    if(!caption||approvals.has(name))throw Error('Bad approval sheet');
    current={request,caption,notes:[]};
    approvals.set(name,current);
  }else current.notes.push(row);
}
for(const {notes} of approvals.values())if(notes.length!==8)throw Error('Missing countersignature');

// Folded correspondence and carbon slips are also pieces of a puzzle.
// Keep their original wording and seams. They are already properly filed
// in a letter folder or a copy book. Other jobs can take an event stamp.
const letters=new Set(['tear','carbon']);
const documents=new Set(('pins aperture floret boltbank keytrail lining imprint register split cupboard ward hollow '+
  'toolkit slide slider missing trail sight latches braid roster dispute hooks alibi testimony '+
  'acrostic wheel stencil typecase ledger '+
  'credit circuit chain relief').split(' '));

// Each counter can return a signed ticket. A model, test plate or drinks
// trolley cannot physically contain the master file. A pair of torn stubs
// identifies a separate wallet in the signatory’s care.
const special={
  floret:'in the box with the round lock',
  slide:'in the tray under the sliding cover',
  stencil:'in a pocket behind the proof frame',
  typecase:'in a sleeve under the type drawer',
  missing:'in a wide drawer of the plan chest',
  hooks:'in one of the staff pigeonholes',
  testimony:'in a wallet at the back of the signing book',
  credit:'under the guest book, open at the dedication',
  circuit:'on the first page of the inspection register',
  relief:'in the back pocket of the duty register',
  chain:'under the ribbon in the signature book',
  lining:'under the lining of the stores drawers',
  keytrail:'in the bottom section of the locker bank'
};
const wallets=[
  ['canvas satchel','wax','A fleck of red wax on a torn ticket completes the seal on a canvas satchel.'],
  ['leather postbag','ink','A stroke of ink runs from the torn slip onto its other half, tied to a leather postbag.'],
  ['linen wallet','date','Two halves of a date stamp meet, one on a ticket stub and one on a linen wallet.'],
  ['buff folder','edge','A torn corner completes the ticket on a buff folder, down to the last tooth of paper.'],
  ['cloth portfolio','seal','Half a round seal on a ticket stub fits the other half on a cloth portfolio.']
];
const receive=(j,e,h,s)=>{
  const main=e.master;
  if(j.prior)return 'I already had the '+j.document+'.';
  if(j.inbox.length===2){
    if(main)return 'I checked the '+j.document+' against the '+j.receipts.find(p=>p!==j.document)+'.';
    const [a,b]=j.receipts;
    return (a===b?'Both copies agree.':'I compared the '+a+' with the '+b+'.')+' I signed a comparison slip.';
  }
  const file='the '+j.document+(j.document==='lighting inspection'?' sheet':'');
  if(j.final)return 'I signed for '+file+'.';
  const date=h.events[0].minute;
  const log=[
    'I initialled '+file+'.',
    'My signature on '+file+' is in '+e.ink+' ink.',
    'I signed '+file+' before handing it back to '+s.courier+'.',
    'I put my initials on '+file+' and circled them.',
    'I signed in the margin of '+file+'.',
    'There wasn’t much space on '+file+'. I signed sideways.',
    'I signed '+file+' and put the time beside my name.',
    s.courier+' waited while I added my name to '+file+'.'
  ];
  return log[(date+e.i)%log.length];
};

export function countersign(s,h,e,j){
  const {request,caption,notes}=approvals.get(s.story);
  if(letters.has(j.mode))return;
  const subject='the '+j.document;
  const incident=s.incident;
  if(!e.i){
    j.caption='Circulation slip';
    const wrap={
      ink:'I laid blotting paper over '+subject+'.',
      thread:'I tied '+subject+' up again with blue thread.',
      wax:'I put a paper band round '+subject+'.',
      mix:'I gave '+subject+' a striped wrapper.',
      rain:'I wrapped '+subject+' in waxed paper.',
      gust:'I fastened '+subject+' with a brass clip.'
    };
    j.endorsement=incident.start+' '+(wrap[incident.id]||'I marked '+subject+' with '+incident.wrap+'.');
    j.entry=j.endorsement+' '+request;
    if(e.copies)j.entry+=' '+s.courier+' took '+(e.copies===1?'a copy':'copies')+' for checking.';
    return;
  }
  const receipt=receive(j,e,h,s);
  if(!j.final){
    // A check may precede another branch in play. None of these lines
    // requires the player to have met another character or read a list.
    j.caption=caption;
    j.endorsement=s.story==='voucher'&&e.i===1?
      'I checked the label on the '+s.show.order+'. It’s for the '+s.show.piece+'.':
      notes[(h.events[0].minute+e.i)%notes.length];
    j.entry=j.endorsement+' '+receipt;
    return;
  }
  const inside=documents.has(j.mode);
  j.vault=inside;
  if(inside){
    j.keeping=special[j.mode]||'in the '+j.fixture;
    const action=j.mode==='missing'||j.mode==='sight'?'I kept it flat ':j.mode==='chain'?'I left the sheets in order ':
      j.mode==='credit'?'I left the ledger ':j.mode==='circuit'?'I filed the test sheet ':
      j.mode==='relief'?'I slipped the card ':j.inbox.length>1?'I put the original away ':'I put it away ';
    j.entry=receipt+' '+action+j.keeping+'. '+incident.end;
    return;
  }
  const [bag,mark,match]=wallets[(e.minute+e.actor.length)%wallets.length];
  j.stub={bag,mark,match,by:e.actor,record:e.record};
  j.keeping='in a '+bag;
  const body=j.inbox.length===1?
    'I signed for '+subject+' and kept it in my '+bag+'.':
    receipt+' The original went in my '+bag+'.';
  j.entry=body+' '+fastening(j,e.record)+' '+incident.end;
}

// A card can mark a page, but it cannot hold an entire bound ledger.
// The working register, its loose sheets and the wrapper are separate.
const desks={
  credit:'The thank-you card marks the page for the dedication. The subscription ledger lies under the guest book.',
  circuit:'The lamp tray lifts to reveal the inspection register. The lighting inspection sheet is on the first page.',
  relief:'The duty register has a pocket inside the back cover. The duty card slides out.',
  chain:'The signature book opens at the ribbon. Beneath it lies the stack of signatures, still in order.'
};
const marks={
  ink:'The last entry is still covered with blotting paper.',
  thread:'The pages are held together with blue thread.',
  wax:'The cover is fastened with a paper band.',
  mix:'One cover has a striped wrapper.',
  rain:'The outer layer of waxed paper is still a little damp.',
  gust:'The corners are held together with a brass clip.'
};
export function openFile(j,s,otherwise){
  if(j.mode!==s.story||!Object.hasOwn(desks,j.mode))return otherwise;
  const seal=marks[s.incident.id]||'There’s '+s.incident.wrap+' on the cover.';
  return desks[j.mode]+' '+seal;
}

export function collect(j,s){
  const name=j.document;
  return j.stub?j.stub.match+' Inside is the '+name+'.':
    'Inside, the '+name+' is marked with '+s.incident.wrap+'.';
}
