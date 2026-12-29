// What physically holds the return at each working counter. # is the
// person who signed that record. ~ stands for the receipt(s) that came
// back, or for the actual collection authority at the very last stop.
// These observations only appear AFTER the object has been opened.
const attachments=new Map();
for(const row of `
imprint|The banded case clicks open. # cut a pocket in the lining just wide enough for ~.
register|A tray glides out of the cupboard. # has filed ~ under the spare keys.
ring|The weight of the keys tips the rail forward. # left ~ hanging from a clip on the back.
cupboard|The drawer comes out with a clatter. Its brass clip still holds ~.
split|The blades turn together. # slipped ~ under the spring clip inside the door.
ward|The bar slides clear. # put ~ in a stiff folder to keep the corners flat.
hollow|The thin panel lifts off. # has tucked ~ into the dry recess behind it.
dust|The bookends slide apart. # used ~ to mark a place in the returns book.
toolkit|The lid lifts. A loop of leather holds ~ flat against the side of the box.
slide|The last slat slips back. # shut ~ inside the tray to keep out the dust.
rake|The panel gives under your thumb. A spring pushes out ~, still smelling faintly of varnish.
slider|The runners release the lid. # lined the box with felt and pinned ~ to it.
tear|With the letter flat, a second fold opens. # put ~ there for safekeeping.
carbon|The entry runs into the fold of the copy book. # made a pocket for ~ in the binding.
patch|The repaired label fits the slot where # has filed ~.
postcard|The postcard turns over. # tucked ~ under one of the little paper corners.
panorama|The joined strips free a flap. # used the back of the mount as a stiffener for ~.
fold|The spring catches release the bed of the press. # left ~ under it to flatten a crease.
alibi|The signed page is thicker than the others. A pocket between the leaves holds ~.
roster|The name matches a folder. Under its flap you find ~, folded twice.
dispute|A paper wallet is stitched to the back of the statement. # kept ~ there.
hooks|The peg tips forward. # dropped ~ into the letter slot just above it.
table|The place card lifts. # used the little envelope underneath to hold ~.
missing|The survey drawer rolls out. # slid ~ under the glass weight in the corner.
trail|A board lifts on a concealed hinge. Inside you find ~ under a flat stone.
sight|A drawer slides out beneath the stamped pictures. # fixed ~ to its base with a brass tack.
sweep|The little cupboard rolls back. # folded ~ into the base of the model.
docket|The canvas pocket slips out of its slot. # kept ~ inside, under yesterday’s post.
latches|The last catch releases the shutter. # has filed ~ in the top tray.
relay|The cage comes level with the hatch. # put a weight on ~ for the ride.
tubes|The capsule lands with a soft pop. Inside, # rolled ~ round a pencil.
braid|The covers fall apart. # threaded the cord through a hole in ~.
sorter|The last piece tips the lid off the tray. # fed ~ through with the post.
acrostic|A sleeve comes free of the index. # traced the letters onto the flap before slipping ~ inside.
stencil|The frame opens on a paper pocket. # used a spoiled proof to make a cover for ~.
telegram|The folded wire slides free. # clipped ~ to the message before putting it away.
wheel|The drawer pops out. # laid ~ flat beneath the little alphabet tabs.
ribbon|A silk tab draws out an envelope. # used the last scrap of ribbon to tie up ~.
typecase|The type lifts out of its compartment. # pressed ~ into a paper sleeve underneath.
ledger|An account sleeve slides out from under the ledger. A pin joins ~ to the top sheet.
weigh|The pan tips up. # left ~ in the little tray underneath to stop the paper curling.
freight|The load has its own docket. # folded ~ inside it before closing the register.
clockwork|The punch marks line up. # filed ~ behind the timecard in the same slot.
scale|The balance settles and the drawer opens. # slipped ~ under the spare weights.
postage|A stamped envelope behind the scale holds ~. # has crossed out the address.
pins|The rods fall into line. A felt tray springs up with ~ pinned to the cloth.
aperture|The doors part. A writing shelf swings out with ~ under the blotter.
floret|The lock turns. # pressed ~ into a dot of wax inside the lid.
ringline|The full ring lifts a counterweight. # clipped ~ to its flat brass face.
boltbank|The last bolt slides flush. The door folds down into a writing slope with ~ under the flap.
keytrail|The last lock opens. # left ~ on the wire clip for returned keys.
keywheel|The spring clip lets go of the key. # punched a hole in ~ to hang on the same hook.
lookingglass|The inlay tips forward. # slipped ~ into the narrow gap behind the glass.
lining|A second bottom comes away with the lining. A fold in the cloth holds ~.
powder|The two books come out together. # slipped ~ under the band joining the covers.
lantern|A curl of paper shows at the end of the glass sleeve. # put ~ in with the slide.
compass|The panel falls back. A magnet holds a clip in place over ~.
threadpath|The cord draws up a narrow envelope. # sewed it shut with ~ inside.
shifted|A corner of paper shows in the empty slot. # had put ~ beneath the sample.
folios|The pages fall into line. # left the last pair uncut to make a pocket for ~.
overprint|The two stamps meet on a little envelope. # used it again to hold ~.
cyanotype|A border of blue shows around the sleeve. Once the print was dry, # filed ~ behind it.
binding|The thread ends in a loop. # caught ~ in the last stitch of the binding.
insets|The shapes sit flush. A strip slides out with ~ held in place by two paper corners.
flipbook|The missing drawing is on a folded leaf. # tucked ~ into the fold.
washes|The sample in the file opens into a sleeve. # put ~ there to keep the ink off.
photoqueue|There’s a signature on the back of the print. # kept ~ in the same picture wallet.
badges|The badge lifts out. Its long pin goes straight through ~.
shifts|The timecard pulls ~ out of the slot with it.
crews|The bench list opens up. A length of twine holds ~ to the foreman’s copy.
routing|The endorsement leads to a paper tray. # has clipped ~ under the routing slip.
counterfoils|The loan stub is sewn to a little envelope. # filed ~ inside it.
testimony|The same initials appear on a wallet. # folded ~ between the two signed pages.
parcels|The stamp matches a pigeonhole. # reused a forwarding label as a wrapper for ~.
skyline|The lid slides over the roofs. Underneath, a strip of felt grips ~ by the edge.
mirrors|The beam catches a strip of paper. # placed ~ in the clip beneath the shutter.
compassrose|The holes match. The pin goes through the tracing and ~.
alley|The little barrow nudges the gate. There’s a drawer under the cobbles where # filed ~.
drains|The flow matches the test chart. # kept ~ dry in the chart’s waterproof sleeve.
awning|The awnings line up with the seating plan. # pinned ~ under a shady corner of the plan.
banquette|The little bench settles in place. # slipped ~ under the joiner’s pattern.
crossing|The routes meet at a brass pin. # folded ~ round it to mark the spot.
pulleys|The belt catches. A basket comes up from below with ~ under its wire handle.
barrel|The last peg pushes open a paper drawer. # kept ~ there with the drum settings.
hoppers|The last sheet lifts a flap over the tray. # pinned ~ to the back of the press run.
paddles|The shutters settle into place. A row of filing pins swings out with ~ on the end.
grilles|The stack clears the grilles. A tray rises with ~ under a strip of elastic.
rails|The last bar slides out. # wound ~ into the roll to keep it out of the works.
carousel|The last hook drops a clip into the tray. # used the clip to hold ~.
interchange|The wagons match the dispatch drawing. # has folded the drawing round ~.
proof|The restored word matches the name on a folder. # slipped ~ behind the proof.
cancellation|The label matches a packet in the type tray. # has put ~ inside, well away from the wet ink.
flags|The word appears in the signal album. # kept ~ in a pocket on the facing page.
weave|The woven label is on a linen sleeve. # stitched it to the edge of ~.
carriage|The word appears on a paper tab. The tab lifts ~ out of the typewriter case.
compounds|The concertina closes. Behind the last fold, # has made a pocket for ~.
punchcard|The machine brings up a sleeve with the word on its tab. # filed ~ inside.
cordial|The quantity matches a signed batch sheet. # used ~ as a bookmark in the catering book.
connections|The stamped ticket opens out. # folded ~ inside it for the ride.
gearing|The counter stops at a marked entry. # kept ~ between the pages of the machine log.
tesserae|The tile order agrees with the measurements. # slipped ~ between the order and its carbon.
till|The coins rest in a paper roll. # tucked ~ under the band round it.
ribboncut|The tab count matches the cutting order. # tied ~ to it with the end of the tape.
reminders|The time agrees with the bell register. # punched ~ and the register slip together.
`.trim().split('\n')){
  const [id,text]=row.split('|');
  if(!id||!text||text.split('~').length!==2||attachments.has(id))throw Error('Bad attachment '+id);
  attachments.set(id,text);
}

export function attachment(mode,who,what){
  const form=attachments.get(mode);
  if(!form)throw Error('No attachment at '+mode);
  return form.replace('#',who).replace('~',what);
}

const authority={carry:'delivery receipt',deposit:'claim ticket',reserve:'release order'};

// A signed ticket travels on. The sender keeps a counterfoil, never
// another original. The working paper was to hand when the runner came.
// The outgoing signature predates any returns, so nobody quotes a future
// reply in an earlier entry. If the same person worked at two counters,
// acknowledge the second signature instead of having them meet themselves.
function signing(s,h,e,j){
  const c=h.cargo,paper=authority[c.method];
  const previous=j.inbox.map(i=>h.trips[i]).find(t=>t.kind==='original');
  if(j.final){
    if(c.method==='carry'){
      const arrival=h.events[previous.from].actor===e.actor?
        j.entry.replace(e.actor+' sent the '+s.object+'.',s.courier+' brought the '+s.object+' back to me.'):j.entry;
      return arrival+' I signed the delivery receipt.';
    }
    return j.entry;
  }
  if(!e.i){
    const first=s.incident.start+' ';
    const outer='the '+s.object+' with '+c.tag;
    return first+(c.method==='carry'?'I passed '+outer+' to '+s.courier+'.':
      c.method==='deposit'?'I sent round the claim ticket for '+outer+'.':
      'I made out a release order for '+outer+'.');
  }
  const note=j.seen?j.seen+' ':'';
  if(j.prior)return note+'I had the '+j.document+' on file. I signed a copy for '+s.courier+'.';
  if(j.inbox.length!==1)return j.entry;
  const sender=h.events[h.trips[j.inbox[0]].from];
  if(e.master&&c.method==='carry'){
    if(sender.actor!==e.actor)return j.entry;
    return note+s.courier+' brought the '+s.object+' back to me. I signed the '+e.record+' before it went on.';
  }
  const what='the '+(e.master?paper:j.document);
  if(sender.actor===e.actor){
    return note+'I recognised my own mark on '+what+'. This time I signed in full.';
  }
  const marks=[
    'I signed '+what+' just below '+sender.actor+'’s name.',
    'I added my initials to '+what+', beside the stroke of '+sender.ink+' ink.',
    'I checked '+sender.actor+'’s mark on '+what+' before adding mine.',
    'I put my initials in the margin of '+what+'. '+s.courier+' waited for the ink to dry.',
    'I held '+what+' up to the light. '+sender.actor+'’s signature shows through the paper.',
    'I signed '+what+'. I’d been using the same pen for my '+e.record+'.',
    'I put a tick on my '+e.record+' when '+s.courier+' brought '+what+' round for me to sign.',
    'I signed '+what+' and ruled a space on my '+e.record+' for the return.'
  ];
  const stamp=marks[(h.events[0].minute+e.i)%marks.length];
  return note+stamp;
}

export function receipts(e){
  const j=e.work;
  const slips=j.outbox.length===1?'a return slip':j.outbox.length===2?'a pair of receipts':'a sheaf of receipts';
  return attachment(j.mode,e.actor,slips)+(j.pass?' A staff pass is clipped on.':'');
}

export function fileReturn(s,h,e){
  const j=e.work;
  if(!h.cargo)return;
  j.entry=signing(s,h,e,j);
  e.summary.quote=j.entry;
  if(!j.final){
    j.opened=receipts(e);
    return;
  }

  // The signed face belongs with the clerk. Its torn mate is on the
  // package itself, which may be much too big to fit in this mechanism.
  const c=h.cargo,kind=authority[c.method];
  j.collection={kind,by:e.actor,at:e.summary.time,ink:e.ink,record:e.record};
  const place=j.vault?'Behind the papers':'On the shelf';
  j.opened=attachment(j.mode,e.actor,'the '+kind)+' '+place+', a '+s.object+
    ' with '+c.tag+' bears the other half of the stamp.';
}
