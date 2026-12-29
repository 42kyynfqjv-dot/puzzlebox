// Readable on a carbon copy after the player's first discovery. The
// public programme is on the docket. Contents, storage marks and the
// location are only known to the people who handled the parcel.
const dispatches=new Map();
for(const line of `
camera|Photographic studio|Staff group at %day. For the first time our operator has a place in the group.
camera|Portrait committee|For the sitting beside the %piece. Allow the operator time to get round to the front.
camera|Camera club|Lent for the portrait by the %piece. We counted the photographer in this time.
camera|Picture desk|For %day. Tested over twelve paces, the distance from the camera to the group.
capsule|Anniversary party|From the first staff. Due for display at %day. Seal unbroken at the last inspection.
capsule|Founders’ committee|Our opening day deposit. Space reserved for a likeness of the %piece.
capsule|Local history club|On temporary release for %day. The first staff left room for a new contribution.
capsule|Opening day|The old deposit, still in its original wrapping. A drawing of the %piece will go in with it.
lantern|Projection club|Picture of the %piece. Packed apart from the lamp after the test.
lantern|Lantern maker|For %day. The frame fits the lamp we lent you last autumn.
lantern|Illustration room|View of the %piece for projection after sunset. The last of the paint is dry.
lantern|Exhibition pictures|For the big wall at %day. We tested the picture on a borrowed bedsheet.
medal|Presentation fund|Staff collection for %day. We paid in small coins. The engraver counted them twice.
medal|Gift committee|Presentation at %day. The outside must give no hint of the recipient.
medal|Engraver|For the person who arranged the %piece. I checked the spelling against your list.
medal|Staff collection|For the surprise at %day. Everyone contributed, right down to the cost of the wrapping.
pressing|Print workshop|Cards for %day. The artist cut the picture backwards so it would print the right way round.
pressing|Children’s club|Design of the %piece, ordered to fit a pocket. The blank cards went ahead.
pressing|Illustrator|For the children at %day. The first print fitted inside my smallest book.
pressing|Reading circle|The %piece, postcard size. We asked for a design we could use again next year.
miniature|Home visits|Smaller version of the %piece for a private visit. The stand lifts off for packing.
miniature|Model workshop|For one guest missing %day. Packed after the staff had a first look.
miniature|Visitor service|Private viewing at home. The %piece had to fit the smallest basket we could borrow.
miniature|Craft committee|For the home visit after %day. The little stand was made here too.
curtain|Upholsterer|For the unveiling of the %piece. The cloth went on ahead of the fittings.
curtain|Stage carpenter|Rail fittings for %day. Both halves of the curtain ought to move together.
curtain|Display committee|For the curtain round the %piece. We tested the rail before the cloth went up.
curtain|Curtain maker|Last of the gear for %day. Measured against the old track.
photograph|Anniversary album|Opening year photograph for %day. The family lent us the full print, right out to the edges.
photograph|Photographic society|Before the painters came. To be shown beside the %piece, with a recent view.
photograph|Picture library|For %day. Our print of the old entrance is on loan from the photographer’s family.
photograph|Local history room|Earlier of the two views for %day. Taken down for repainting and kept under cover.
`.trim().split('\n')){
  const [kind,by,text,...extra]=line.split('|');
  const key=kind+'/'+by;
  if(!kind||!by||!text||extra.length||dispatches.has(key))throw Error('Bad packing slip');
  dispatches.set(key,text);
}

export function visitingOrder({story,show},order){
  if(!show)return order;
  const label=dispatches.get(story+'/'+order.by);
  if(!label)throw Error('Unknown sender');
  const words=label.replace('%piece',show.piece).replace('%day',show.occasion);
  return {...order,words};
}
