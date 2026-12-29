// Physical functions of the fittings. A receipt is the part kept by the
// sender. The original and supporting papers move in the other direction.
// None of these entries may refer to the future contents of the fitting.
import {assignStation,recovery,sources as custodyFiles} from '../third/dispatch.js';
import {counter,bays} from '../third/service.js';
import {countersign,collect,openFile} from '../programme/office.js';
import {fileReturn,receipts} from '../programme/returns.js';
import {returnVisit} from '../third/deal.js';

const shop=`
imprint|banded case|A faint line of wax borders the keyhole.|I locked the papers in the banded case.|The lock clicks. A pocket opens in the lining.|A print records the blade of a borrowed key. Some of the marks have faded.
register|reserve cupboard|The brass plate reads “Duplicate keys”.|I put the papers in the reserve cupboard while the key was copied.|A little tray slides forward from the back of the cupboard.|A clerk described the spare in the margin of the key register.
ring|key rail|An open ledge runs behind the hooks.|I checked the borrowed keys back in and signed for the papers.|The last key tips the rail forward, exposing a pocket at the back.|The return clerk took a rubbing of the hooks.
cupboard|index drawers|A brass letter clip is screwed inside each drawer.|I filed the papers under the little flower on the claim ticket.|One drawer slides out with a clatter of clips.|The small flowers are printed in the same ink as the drawer list.
split|duty locker|Two thin slots meet in a single keyway behind the brass plate.|I put the papers in the duty locker until the next collection.|The two blades turn as one. A spring clip holds the contents inside the door.|The key clerk pressed the joined blades into the wax on this receipt.
ward|security cabinet|There are several small lock plates on a sliding bar.|I signed the papers into the security cabinet.|The bar slides clear. A folio rests just inside the doors.|There is a pencil section through each lock on this service copy.
hollow|recessed wall safe|A dark line shows through the worn wall panels.|I put the papers behind a lift-out panel.|The thin panel lifts away from a dry recess.|The joiner left a section through the panelling.
dust|reading shelf|A narrow envelope rack is almost lost behind the books.|I tucked the papers into the rack behind the books.|A gap behind the two bookends exposes the rack.|The librarian sketched the marks left by the matching pair.
toolkit|dispatch box|A line of tool marks follows the edge of the lid.|I strapped the papers into the travelling box.|The lid lifts. A leather strap holds the contents flat.|A folded repair slip bears a sketch of the fittings.
slide|sliding cover|A fine slot runs between the slats and the tray below.|I slid the cover across the papers to keep out the dust.|The last slat slips back from the shallow tray.|A tracing shows the slats before the cover was moved.
rake|lacquered panel|There are thumb marks along the bottom of the panelling.|I slipped the papers into a slot behind the lacquer.|A narrow panel gives under the thumb. A spring pushes out the contents.|A light study records the grain in the finish.
slider|sliding box|The inlay sits on runners over a shallow box.|I closed the inlaid box over the papers.|The runners release the lid of the box.|The contents have shifted since this photograph was taken.
tear|letter folder|A torn letter is caught in the fold of a thick cover.|I folded a letter around the papers before the next collection.|With the letter flat, a second fold opens along the spine.|These pieces were filed as the sender’s copy of a letter.
carbon|copy book|Blue transfer ink runs right into the perforations.|I pressed a copy of the entry into the book.|The complete entry identifies a pocket in the binding.|The clipped copies overlap where the typist went back a word.
patch|letter rack|Fragments of a torn index card cling to one slot.|I left the papers in the rack under their original heading.|The heading on the mended card identifies a slot in the rack.|A scrap of the original heading remains on this counterfoil.
postcard|postcard album|Four triangular corners hold the backing card down.|I put the papers behind the mounted card.|The card turns over, bringing its paper pocket with it.|The picture came apart along old creases.
panorama|panorama mount|The frame has a flat compartment behind the print.|I slid the papers between the print and its backing.|The joined strips free a flap at the back of the frame.|A torn print has a matching run of ink along its edges.
fold|punch register|The press bed has a set of small spring catches.|I put the papers under the press bed to keep them flat.|The spring catches release the bed of the press.|There are crease marks and punch holes in the folded stock.
alibi|visitor register|A thumb index separates the signatures.|I signed the papers into the visitor register.|The signature identifies a page with a pocket sewn into it.|The copy records arrivals and departures on separate lines.
roster|duty file|The staff folders are filed by name.|I signed for the papers at the start of my shift.|The matching name is on a slim staff folder.|An unsigned copy of the duty list came back with this entry.
dispute|statements file|A narrow paper wallet is clipped to each statement.|I made a statement and filed it with the papers.|The statement has a wallet behind it.|These accounts were taken separately and copied on a single sheet.
hooks|staff pigeonholes|The little coat pegs sit below a row of mail slots.|I put the papers in the slot above my coat.|A mail slot sits directly above the peg.|The attendant has left a record of the coats on the rail.
table|place card wallet|Small named envelopes lie beneath the place cards.|I kept the papers in my place envelope during the staff meal.|The place card lifts away from a thin envelope.|A sketch records the seats at the staff table.
missing|plan chest|Each section on the survey has a matching flat drawer.|I filed the papers under the revised section of the survey.|The survey drawer comes out on small wooden rollers.|The surveyor has signed the edge of the plan.
trail|floor safe|Some of the floorboards have small brass finger holes.|I followed the survey marks and put the papers under the boards.|One board lifts on a concealed hinge.|The caretaker drew this between the lines of the maintenance book.
sight|flat archive|A narrow tray of square drawers. Two rows of picture stamps run along the edges.|I put the papers in the flat archive. We photographed the tray from two sides.|The square compartment slides open under the picture stamps.|The edge of a compartment is just visible in the photograph.
sweep|floor cabinet|The cabinet rolls on a rail around the freshly polished boards.|I filed the papers before the floor was polished.|The cabinet rolls clear of the wet floor. Its door swings free.|The floor worker marked the first and last bare boards.
docket|dispatch desk|Pockets for yesterday’s mailbags. Each tab bears the starting stamp of a round.|I logged the papers at dispatch with yesterday’s collection round.|The old stamp identifies a return pocket beneath the desk.|An old mailbag tag is stapled here. The starting stamp has torn away at the fold.
latches|shuttered cabinet|A row of metal bolts holds the shutter down.|I pulled down the file shutter and checked the bolts.|The shutter rolls up from a row of filing trays.|A sketch records which bolts move together.
relay|document lift|A crank is fixed to the frame. The shaft lies in pieces above a cage marked “Returns”.|I put the papers on the document lift for collection.|The returns cage rises level with the hatch.|The maintenance copy shows the two fixed ends of the drive shaft.
tubes|message capsule|A capsule waits in the sender. The small lengths of tube turn on pins.|I rolled the papers into a message capsule.|A capsule drops into the padded cup. The paper inside uncurls.|The post clerk printed the collar of the capsule on the receipt.
braid|cord-bound portfolio|Long cords run through a row of brass eyelets.|I laced a cloth cover around the papers.|The cords slacken and the two covers fall apart.|A short piece of the lacing was saved with the cloth sample.
sorter|sorting tray|A sprung lid sits over the output tray.|I put the papers through the sorting chute.|The last piece tips the lid off the returns tray.|The sorting office kept a carbon of the dispatch.
acrostic|private index|A tab on each sleeve bears a short word.|I entered the papers under a word in the private index.|A sleeve comes free of the index.|The clerk kept a copy of the index entries.
stencil|proof frame|The paper apertures show a word on the type sheet.|I placed the papers behind the named proof.|The labelled frame opens on a paper pocket.|The proof sheet has a little overlay pinned to one corner.
telegram|telegram register|An envelope rack is sewn into the cover.|I entered the papers with the morning telegrams.|The folded wire slides out of the rack with its enclosure.|The sender retained a strip of the wire.
wheel|alphabet file|Two alphabets turn around the handle of a drawer.|I marked the papers with the office letter wheel.|The named drawer opens with a little snap.|The clerk kept an impression of the office dial.
ribbon|ribbon index|A length of lettered ribbon is stitched to the index.|I filed the papers by the name on a ribbon.|A silk tab draws an envelope out of the index.|A snip of the woven index is stitched into the margin.
typecase|type drawer|Tiny printer’s marks run along the dividers.|I labelled the papers in the printer’s hand.|A paper sleeve is tucked under the named compartment.|A specimen proof carries a border of printer’s ornaments.
ledger|accounts file|Totals run down the outside of the filing tabs.|I filed the papers with the closing account.|An account sleeve slides out from under the ledger.|The opening entry and changes were copied for the other clerk.
weigh|post room scale|A spring catch links the pointer to the weighing tray.|I weighed the wrapped papers before handing them over.|The pointer settles. The pan tips up over a shallow tray.|A copy of the packing list carries the empty weight.
freight|cart register|The weighbridge keeps its records under the loads on each cart.|I entered the papers with the cart’s delivery docket.|The load identifies a folded docket in the register.|The driver kept a weighbridge ticket for the load.
clockwork|timecard rack|Timecards are filed under the start of each job.|I stamped a timecard when I took charge of the papers.|The punched time identifies a slot in the rack.|A timekeeper made a note of the job and the clock.
scale|balance drawer|The pan is linked to a catch in the drawer below.|I put the papers in the drawer under the scales.|The balance settles and the drawer eases open.|The clerk saved the readings from the weight test.
postage|mail tray|A stamped cover rests behind the postage scale.|I sorted the papers with the stamped mail.|The postage identifies the right envelope behind the scale.|A clerk copied the postal charges onto the wrapper.
credit|dedication|The names have been left blank on a thank-you card.|I kept the subscriptions together in the cover.|The folded card opens at the dedication.|The receipt bears the marks of the subscribers.
circuit|inspection register|A testing slip is clipped to the edge of a lamp tray.|I kept the electrician’s test record with the lamps.|The inspection sheet lies beneath the lamp tray.|A tester kept these records of the lamp circuits.
chain|signature book|The ink has transferred from sheet to sheet.|I kept the signatures in the order they were written.|The register opens at the ribbon.|Wet signatures left reversed impressions on the wrappers.
relief|duty register|Changes are pencilled beside the names on the rota.|I filed the changes with the last duty card.|A slim folder hangs behind the rota.|The relief clerk returned a copy of the changes.
`;
export const desks=new Map(shop.trim().split('\n').map(line=>{
  const [mode,fixture,appearance,note,opens,trace]=line.split('|');
  return [mode,{fixture,appearance,note,opens,trace}];
}));

// The marks here are on tangible objects, never a next-room name. Branches
// carry a check copy, including a second view, rather than a second original.
const fileName=(s)=>s.story==='loan'?'signed loan agreement':s.object;
const leadText=text=>text[0].toUpperCase()+text.slice(1);
const faces={view:q=>leadText(q.side)+' view',nozzle:()=> 'Collar print',walk:()=> 'Round slip'};
function titleFor(packet){
  const qs=packet.facts,type=qs[0].t;
  if(type==='view'&&qs.length>1)return 'Paired prints';
  if(type==='rubbing'&&qs.length===1)return qs[0].material;
  if(type==='comb'&&qs.length===1)return qs[0].end==='bow'?'Wax · handle':'Wax · tip';
  if(qs.some(q=>q.t==='walk'))return 'Round slip';
  return faces[type]?.(qs[0])||packet.label;
}

function bearingRecord(e,mode,rooms,board){
  if(mode!=='docket')return {};
  // A dispatch pocket is indexed by where yesterday's empty mailbag
  // originated. It may have taken a different route than today's document.
  // Trace it over the actual doors, including vertical links.
  const q=board.find(f=>f.t==='walk');
  const names='NESW',turn={straight:0,right:1,back:2,left:3};
  let heading=names.indexOf(q.last||q.first||'N');
  if(q.first)for(const step of q.steps)heading=(heading+(turn[step]||0))%4;
  const route=[e.room];
  for(const step of q.steps.slice().reverse()){
    const vertical=step==='up'||step==='down';
    const current=rooms[route.at(-1)];
    const h=names.indexOf(step)===-1?heading:names.indexOf(step);
    const from=current.doors.filter(i=>{
      const other=rooms[i];
      if(vertical)return other.z===current.z+(step==='up'?-1:1);
      return other.z===current.z&&other.x===current.x-[0,1,0,-1][h]&&other.y===current.y-[-1,0,1,0][h];
    });
    if(from.length!==1)throw Error('No collection route');
    route.push(from[0]);
    if(!vertical)heading=(4+heading-(turn[step]||0))%4;
  }
  return {round:route.reverse()};
}

// Untethered branches start with corroborating records already on hand.
// A clerk who never handled the original cannot make a copy of it. Each
// source has a distinct name and follows its own outgoing receipt chain.
const sources={
  proof:['printer’s galley','editor’s marked draft','typesetter’s slip','title proof','layout sketch','press order'],
  voucher:['order stub','collection book entry','buyer’s receipt','packing list','stock ticket','delivery note'],
  loan:['lender’s note','arrival receipt','condition report','display register','packing inventory','insurance schedule'],
  invitation:['invitation stub','seating plan','reply card','ticket ledger','table booking','envelope list'],
  credit:['subscription stub','pledge slip','cashbook entry','fund receipt','treasurer’s note','accounts summary'],
  circuit:['wiring sketch','lamp inventory','electrician’s notes','switch list','supply order','maintenance card'],
  chain:['ink blotter','register index','attendance sheet','ceremony agenda','signature sample','signing rota'],
  relief:['shift rota','key return book','clock card','staff list','handover note','time sheet']
};
function papersFor(s,h,e){
  const receipts=e.incoming.map(n=>{
    const trip=h.trips[n],issuer=h.events[trip.from];
    if(trip.kind==='original')return h.cargo?.label||fileName(s);
    return issuer.master?'check copy':issuer.work.document;
  });
  if(e.master)return {document:h.cargo?.label||fileName(s),receipts};
  if(receipts.length)return {document:receipts.length===1?receipts[0]:'comparison slip',receipts};
  const rank=h.events.slice(1,e.i).filter(p=>!p.incoming.length).length;
  const list=s.mission?custodyFiles(s):sources[s.story];
  const document=list[(s.venue.id.length+Number(s.date.slice(-2))+rank)%list.length];
  return {document,receipts,prior:true};
}
// A transit fitting can strand a delivery. A recess can store a file.
const hold={
  tubes:'I rolled @ into the message capsule. The sender jammed on the return tube.',
  relay:'I sent @ down in the document lift. The cage jammed below the hatch.',
  sorter:'I put @ through the sorter. The flap on the sorting tray stuck shut.',
  ring:'The envelope with @ slipped off its hook behind the key rail.',
  sweep:'The floor cabinet with @ inside was rolled aside for the polisher.',
  rake:'I tucked @ behind the lacquered panel while the varnish dried.',
  slide:'I put @ under the sliding cover to keep out the dust.',
  dust:'I left @ on the reading shelf. It slipped down behind the books.',
  trail:'I locked @ in the floor safe before going off duty.',
  tear:'I tucked @ into the letter folder. The cover caught on a hinge and tore.',
  fold:'I pressed @ flat in the punch register. It stuck to the underside of the bed.',
  patch:'I left @ in the letter rack. The label tore as the clerk slid it in.',
  postcard:'I put @ between the leaves of the postcard album to flatten the fold.',
  panorama:'I slipped @ inside the panorama mount to protect the corners.',
  docket:'I left @ in a mailbag at the dispatch desk. The label was torn.',
  sight:'I filed @ in the flat archive. The index only has the two edge prints.',
  scale:'I kept @ with the weighing tickets in the balance drawer.',
  hooks:'I filed @ in one of the staff pigeonholes and hung up my coat.',
  table:'I tucked @ into my place card wallet while we stopped for a meal.',
  typecase:'I left @ with the labels in the type drawer.',
  weigh:'I put @ in the ticket file under the post room scale.',
  postage:'I left @ in the mail tray. It caught under the last sheet of stamps.',
  credit:'I put @ in the folder with the dedication. We left the names blank.',
  circuit:'I put @ in the inspection register for the electrician.',
  chain:'I kept @ in the signature book, just as I found it.',
  relief:'I filed @ with the duty register at the change of shift.'
};
function noteFor(s,e,job){
  const file=fileName(s),why=s.incident,o='the '+file;
  const subject='the '+job.document;
  if(!e.i){
    const left=why.start+(why.id==='mix'?' I marked ':' I protected ')+o+' with '+why.wrap+'.';
    const lodged=job.mode==='relay'?' Receipts go in the lift.':'';
    const other=e.copies?' '+s.courier+' took '+(e.copies===1?'a copy':'copies')+' for checking.':'';
    return left+other+lodged;
  }
  const {fixture}=job;
  let body=job.note.replace('the papers',subject);
  if(job.mode==='split'&&job.look==='hearth')
    body='I locked '+subject+' away from the washing-up water. I gave the runner a wax print of the key.';
  if(job.mode==='sight'&&job.inbox.length===2)
    body='I filed both together. Each receipt got a different side view of the drawer.';
  if(job.mode==='docket')body='I reused yesterday’s mailbag. I left the return in its usual pocket.';
  if(job.mode==='tubes'&&!e.master)body='I passed on '+subject+' by hand. Receipts come back by tube. It often sticks.';

  const needsName=!body.includes(subject);
  const comparison=job.receipts.find(title=>title!==file)||'check copy';
  const pair=job.receipts[0]===job.receipts[1]?'the two copies':'the '+job.receipts.join(' and the ');
  const receiving=job.inbox.length===2?
    (e.master?'I checked '+o+' against the '+comparison+'. ':'I compared '+pair+'. '):
    job.prior?(needsName?'The '+job.document+' was already in my file. ':''):
    needsName?s.courier+' brought '+subject+'. ':'';
  if(job.final){
    const destination=hold[job.mode]?hold[job.mode].replace('@',o):job.vault?'I left '+o+' in the '+fixture+' for safekeeping.':
      'I kept '+o+' in the file for the '+fixture+'.';
    return (job.inbox.length===2?'The '+comparison+' agrees with our entry. ':'')+destination+' '+why.end;
  }
  if(job.inbox.length===2)body=body.replace(subject,e.master?'the original':'the comparison slip');
  return receiving+body+(e.i===1&&e.master&&job.mode!=='split'?' The first slip was on the '+s.venue.stock+'.':'');
}

const vault=new Set(['imprint','register','ring','cupboard','split','ward','hollow','dust','toolkit','slide','rake','slider',
  'panorama','missing','trail','sight','sweep','latches','braid','relay','tubes','scale']);
const stores={keys:'key store',objects:'storage',order:'transfer',paper:'binding',maps:'survey',
  words:'indexing',logic:'signatures',numbers:'accounts'};
function stampFor(e,job){
  const reply=job.outbox.length;
  if(job.final)return 'Final entry';
  if(job.pass)return 'Pass counterfoil';
  if(reply===2)return 'Two return slips';
  if(reply>2)return 'Return slips';
  if(job.prior)return leadText(job.document);
  return leadText(stores[job.kind])+' receipt';
}

// The job is chosen before the case is furnished. The same schedule drives
// the bench inscription, the signed entry and the return pockets below.
export function handling(s,h,plan,assignments,kinds,third=false){
  for(const e of h.events){
    const mode=assignments[e.i].mode,task=third?counter(mode,desks):desks.get(mode);
    if(!task){
      throw Error('No physical function for '+mode);
    }
    const job={mode,kind:kinds[e.i],fixture:task.fixture,note:task.note||task.work+' I kept the papers with the signed entry.',vault:vault.has(mode)||(third&&bays.has(mode)),
      look:plan.rooms[e.room].look,final:e.i===h.events.length-1,
      inbox:[...e.incoming],outbox:h.trips.flatMap((t,j)=>t.from===e.i?[j]:[]),
      pass:plan.rooms.some(room=>room.pass===e.i)};
    Object.assign(job,papersFor(s,h,e));
    job.caption=stampFor(e,job);
    if(third)assignStation(s,h,e,job,desks);
    if(!s.mission){
      job.entry=noteFor(s,e,job);
      if(third&&job.final&&['relay','tubes','sweep'].includes(mode)){
        const slot={relay:'It jammed in the hand lift below the desk.',tubes:'The capsule jammed in the postal model.',sweep:'It slipped under the floor model.'};
        job.entry='I left the '+fileName(s)+' with the outgoing post. '+slot[mode]+' '+s.incident.end;
      }
      if(third&&s.show)countersign(s,h,e,job);
    }
    if(third)e.summary.quote=job.entry;
    e.work=job;
  }
}

// Preserve each old paper puzzle's tear pattern, order, labels and stream.
// Identify the pieces by the surviving joins, without consulting the answer.
function writeSlip(mode,facts,e,puzzle){
  const left=facts.flatMap(q=>q.slips);
  const overlap=mode==='carbon',seq=[];
  while(left.length){
    const prev=seq.at(-1),j=left.findIndex(x=>{
      if(!overlap)return JSON.stringify(x.top)===JSON.stringify(prev?.bottom??null);
      const first=x.text.split(' ')[0];
      return prev?prev.text.split(' ').at(-1)===first:!left.some(y=>y!==x&&y.text.split(' ').at(-1)===first);
    });
    if(j===-1)throw Error('Untraceable tear');
    seq.push(...left.splice(j,1));
  }
  const message='Filed by '+e.actor+' at '+e.at+' on the '+e.record+'. '+e.summary.quote;
  const words=message.split(' '),divisions=[0],taken=new Set([words[0],words.at(-1)]);
  for(let i=1;i<seq.length;i++){
    const center=Math.round(i*words.length/seq.length);
    const slots=words.map((s,j)=>j).filter(j=>j>divisions.at(-1)&&j<words.length-(seq.length-i)&&!taken.has(words[j]));
    const boundary=slots.sort((x,y)=>Math.abs(x-center)-Math.abs(y-center))[0];
    if(!boundary)throw Error('Short letter');
    divisions.push(boundary);taken.add(words[boundary]);
  }
  divisions.push(words.length);
  for(const [i,q] of seq.entries())q.text=words.slice(divisions[i],divisions[i+1]+Number(overlap)).join(' ');
  if(puzzle)puzzle.hints[2]=overlap?'Begin with “'+seq[0].text+'”.':
    'Start with “'+seq[0].text+'”, then “'+seq[1].text+'”.';
}

export function returnSlips(w){
  const {rooms,puzzles,items,history:h,setting:s}=w;
  const third=w.config.v==='3',file=h.cargo?.label||fileName(s);
  let holder=null;
  for(const e of h.events){
    const job=e.work;
    if(!job)continue;
    const p=puzzles[e.i],task=third?counter(p.board.mode,desks):desks.get(p.board.mode);
    const pieces=p.need.map(k=>items.find(x=>x.id===k));
    const facts=[...p.local,...pieces.flatMap(x=>x.facts)];
    job.before=holder;
    if(e.master)holder=e.i;
    job.after=holder;
    Object.assign(job,bearingRecord(e,job.mode,rooms,facts));
    // A movement in the register is not another object hidden at random.
    // Each destination returns a physical receipt after signing, which
    // travels back over the building's real doors to the place of issue.
    for(const x of pieces){
      const leg=h.trips.find(t=>t.packet===x.id);
      const index=h.trips.indexOf(leg);
      const reverse=leg&&h.filing.find(t=>t.trip===index);
      x.impression={name:titleFor(x),medium:x.facts.map(q=>q.t),taken:e.i,
        filed:x.from===null?null:leg.from,time:reverse?.minute??null,kind:leg?.kind||'local'};
      if(x.from===null)x.impression.mark='Loose copy · '+s.venue.name;
      else x.impression.mark=(leg.kind==='original'?'Original':'Check copy')+' · '+file;
      if(leg?.kind==='copy'&&!h.events[leg.from].master){
        const ref=h.events[leg.from].work.document;
        if(ref!=='check copy')x.impression.enclosure=ref;
      }
      x.impression.observation=task.trace;
      if(p.board.mode==='sight')x.impression.observation=x.facts.length===1?
        'An ink stroke runs in from the stamped edge. The far part of the print has faded.':
        'Both prints show a picture-stamped rim, seen from different sides.';
      if(p.board.mode==='docket'&&!x.facts.some(q=>q.t==='walk'))x.impression.observation='A stamp is folded inside.';
    }
    job.storage=job.final?'original':job.vault?'tray':'sleeve';
    job.contents=p.gives.map(k=>items.find(x=>x.id===k).id);
    e.summary.quote=job.entry;
    if(!third&&(job.mode==='tear'||job.mode==='carbon'))writeSlip(job.mode,facts,e);
    if(job.mode==='sight'){
      p.board.title='Flat archive';p.board.action='Open drawer';
      p.board.prompt='Two edge photographs of the same drawer, taken from outside the tray.';
      p.hints[0]='The top of the tray faces north. Each print faces into the tray.';
    }
    const open=task.opens;
    const closing=job.final&&s.mission?recovery(s,h.cargo,job):job.final&&job.keeping?collect(job,s):job.final?
      (job.vault?'Inside, the '+file+' is marked with '+s.incident.wrap+'.':'The matching file holds the '+file+'.'):
      job.pass?'A staff pass is clipped to the '+(job.outbox.length===1?'receipt.':'returns.'):
      job.outbox.length>1?e.actor+' kept the returns together.':
      job.vault?e.actor+' left a folded return inside.':'A folded receipt is attached to '+e.actor+'’s entry.';
    job.opened=open+' '+closing;
    if(s.show&&!s.mission)job.opened=job.final?openFile(job,s,job.opened):receipts(e);
    if(h.cargo&&returnVisit(w.config)){
      // Changing the words upstream of the paper cutter would reroll the
      // scraps and change later props on a rollback. Keep each seam, letter
      // and shuffle, then set the type from the corrected signed entry.
      const earlier=job.entry;
      fileReturn(s,h,e);
      if(earlier!==job.entry&&['tear','carbon'].includes(job.mode))writeSlip(job.mode,facts,e,p);
    }
  }
  return w;
}

export const markTime=t=>[Math.floor(t/60),t%60].map(n=>String(n).padStart(2,'0')).join(':');
export const fileNameFor=fileName;
