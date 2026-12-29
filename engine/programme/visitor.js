// Small changes to the personal story when a visiting show is in town.
// Each replacement takes the place of the same beat in the original role.
// A delivery is a parcel, a class contributes to a staff collection, and
// a family memory gets its own payoff regardless of the public question.
const parts={
  invitation1:{
    arrival:'You set out the chairs this morning. You promised the people who did the hard work a view from the front. The ushers have kept that row empty.'
  },
  credit3:{
    arrival:'You’re closing the subscription book. Two entries are anonymous. Before the committee can thank the donors in public, it’s your job to ask them in private.',
    turn:'A small platform has been built in hope. The chairman has two speeches ready. One begins “Dear friends”, the other “You know who you are”.',
    coda:'Both donors gave you permission. Under expenses you enter the cost of a platform just wide enough for two.'
  },
  relief3:{
    arrival:'You’ve brought a repaired pocket watch back from the workshop. Its owner was on duty at the close. Three people have offered to pass it on.',
    coda:'The keeper tries the watch against one ear. You add one request. “Leave the initials. I know the hand.”'
  },
  camera5:{
    coda:'You leave a thumb’s breadth of space around everybody. The frame goes straight into the window.'
  },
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
  voucher10:{
    arrival:'It’s the first time your family has trusted you with a collection on your own. Your father’s pretending to read a poster outside. He’s chosen one with a very good view of proceedings.'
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
