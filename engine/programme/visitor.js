// Small changes to the personal story when a visiting show is in town.
// Each replacement takes the place of the same beat in the original role.
// A delivery is a parcel, a class contributes to a staff collection, and
// a family memory gets its own payoff regardless of the public question.
const parts={
  voucher1:{
    arrival:'The words “Same Day” are still fresh on your delivery van. This is your first collection for the organisers. You’ve allowed five minutes at the counter.',
    coda:'The clerk’s daughter gives a brisk toot to see you off. There’s still time to keep the promise on the side of the van.'
  },
  voucher4:{
    arrival:'The organisers put you in charge of the display. Your assistant has left a gap for the last order. You promised to collect it yourself.'
  },
  voucher6:{
    arrival:'You sketched the order for the organisers. They’ve sent you to collect it. The clerk admires the drawing but won’t accept it as proof of purchase.'
  },
  voucher7:{
    arrival:'You’re collecting a parcel for a live broadcast. Your listeners have been promised a description of the contents. The clerk wants proof it’s yours.'
  },
  medal7:{
    arrival:'Your class put a handful of pennies into the staff collection. You’re here to help with the surprise and report back to everyone at school.'
  },
  photograph2:{
    coda:'Your mother taps a chipped corner of the step in the old photograph. “There. That cost me a perfectly good heel.”'
  },
  capsule2:{
    coda:'Through her spectacles you make out a tiny line below your grandmother’s name. “Save a place beside me for my grandchild.” You sign.'
  }
};
export function guestPart(role){
  return parts[role.id]?{...role,...parts[role.id]}:role;
}
