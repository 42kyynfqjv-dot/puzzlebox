// Short text which is physically present on a form, a plate or a mounting.
// The observable constraint stays with the object, without a sequence of actions.
import {esc} from './ui.js';
const names=['North','East','South','West'];
export function legend(b){
  const m=b.mode,at=esc(b.target);
  const forms={
    register:['Spare key','Description on file'],
    imprint:['Key impressions','Dotted outlines · worn away'],
    cupboard:['Collection ticket',at+' drawer'],
    ring:['Return rail',''],
    hollow:['Joiner’s invoice','Recessed panel'],
    slide:['Tray diagram','Release catch under the '+at.toLowerCase()],
    dust:['Pair of bookends','Maker’s specification'],
    toolkit:['Section through the lid',''],
    tear:['Letter',''],
    carbon:['Shorthand copy',''],
    patch:['Letter',''],
    postcard:['Photo album',''],
    roster:['Signed at '+at,'One person per post'],
    hooks:['Coat claim',at+' hook'],
    dispute:['One account in error',b.findMistake?'Correction due from ______':'Signed by ______'],
    alibi:['Visitors · one visit each','Witness mark · '+at],
    missing:['Survey remarks','New panelling · one square'],
    sight:b.inscription?['Drawer bank','Two edge prints · one drawer']:['Floor plate','Two views, looking in'],
    trail:['Footprints',esc(b.landmark)+' · facing '+names[b.facing]+' · one board per step'],
    porter:['Origin stamp',''],
    procedure:['Maintenance card',''],
    relay:['Shaft assembly',b.inscription?'Left sockets · right pins':''],
    latches:['Spring linkages',''],
    tubes:[b.inscription?'Return post':'Pressure test','No unused pipe'],
    wheel:['Registry',''],
    stencil:['Printer’s proof',''],
    acrostic:['Index',''],
    telegram:['Dispatch',''],
    ledger:['Closing stock',''],
    weigh:['Parcel post','Gross weight'],
    clockwork:['Finished · '+esc(b.stamp),'Office time · start slips stamped in the workroom'],
    freight:['Weighbridge','Original load'],
    cabinets:['Cabinet fittings','Frame marks permanent'],
    certify:['Condition report','Original case'],
    donor:['Receipt','Lender’s signature ______'],
    manifest:['Locker index',''],
    ward:['Key roll · minimum set',b.back?'Pin chart viewed from the rear':'Pin chart viewed from the front'],
    split:['Twin slots','One tooth per notch'],
    rake:['Varnish samples',''],
    slider:['Lid · before transit',''],
    panorama:['Photographic strips',''],
    fold:['Punch register','Open sheet'],
    sweep:['Fresh polish','One coat per bare board · no diagonal strokes'],
    docket:['Mailbag returns','Origin stamp ______'],
    braid:['Crossing combs','Each comb catches its marked cord once'],
    sorter:['Parcel chute',''],
    ribbon:['Needlework','Circular band · edges joined'],
    typecase:['Print shop',''],
    scale:['Weight ticket',b.ask?.map(esc).join(' + ')],
    postage:['Exact postage','No change'],
    table:['Place card',Math.abs(b.offset)+' seat'+(Math.abs(b.offset)===1?'':'s')+' '+(b.offset>0?'clockwise':'anticlockwise')+' from '+esc(b.from)],
    credit:['Subscription list','Two signatures'],
    circuit:['Lamp tester',b.single?'One fault':''],
    chain:['Register','Newest sheet on top'],
    relief:['Display desk','Last shift']
  };
  const [a,c]=forms[m]||['',''];
  const time=['clockwork','manifest','donor','cabinets','certify'].includes(m)?'':esc(b.stamp);
  return `<header class="plate-label"><div><b>${a}</b>${c?`<span>${c}</span>`:''}</div>${time?`<time>${time}</time>`:''}</header>`;
}
