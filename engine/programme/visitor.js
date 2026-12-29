// Small changes to the personal story when a visiting show is in town.
// Each replacement takes the place of the same beat in the original role.
// A delivery is a parcel, a class contributes to a staff collection, and
// a family memory gets its own payoff regardless of the public question.
const parts={
  // A player may have explored several rooms since the last conversation.
  // Pick up the person as well as the prop before delivering the last line.
  camera1:{
    coda:'You put the photograph of your father in the album. His thumb is still there, tucked into the pocket of his coat.'
  },
  lantern1:{
    coda:'You save the elderly guest a chair right against the wall. On the way out she thanks you for the part.'
  },
  pressing3:{
    coda:'You ask your niece if it’s still her favourite day. She writes “Yes” below the picture and lets you add your name.'
  },
  miniature5:{
    coda:'On Monday the girl who missed the outing stands at your desk with a pointer made from a matchstick. You sit in the front row.'
  },
  curtain4:{
    coda:'You ask your father if it was worth the wait. “I’d have waited twice as long,” he says, in quite a different voice.'
  },
  curtain6:{
    coda:'The producer offers your guest a regular spot reviewing local events. You lean over to catch his reply. “About time.”'
  },
  capsule8:{
    coda:'Beside the old master’s flourish you find an apprentice’s uncertain signature. You knew that writing before you could read. It’s your mother’s.'
  },
  photograph9:{
    coda:'You step aside so your brother can see the whole picture. He’s been taller than you for years, and you still do it.'
  },
  loan5:{
    coda:'You get a laugh where the lender marked the pause. In the front row she’s mouthing every word with you.'
  },
  loan6:{
    coda:'You give the lender the first ordinary admission ticket. She puts it in one pocket and the loan receipt in the other.'
  },
  loan8:{
    coda:'The clerk lends your class a pen. All the way home the children practise their signatures on one another’s hands.'
  },
  proof2:{
    coda:'Your mother takes her copy and reads the whole thing backwards. Old habits, she says.'
  },
  voucher2:{
    coda:'You ask the clerk to witness a short statement. “I didn’t ring my sister. She rang me.”'
  },
  circuit6:{
    coda:'After you sign, you hold the door for the first man in the queue. Slowly, for the full enjoyment of the moment, he steps inside.'
  },
  chain5:{
    coda:'You give the girl who usually comes second the job of announcing the name. After all, somebody has to have the second word.'
  },
  circuit8:{
    turn:'You ask your father if this ever happened on his watch. He thinks for a long time. “How much time have we got?”',
    coda:'Your father tells you about his first day while the two of you stand in the light. You let him have the very last switch.'
  },
  circuit9:{
    coda:'The moment the light comes back the staff spread out for their photograph. From the top of the box the shortest one has a beautiful view.'
  },
  invitation1:{
    arrival:'You set out the chairs this morning. You promised the people who did the hard work a view from the front. The ushers have kept that row empty.',
    coda:'On your last round you find the man with the polishing cloth sitting beside his wife. She’s admiring her reflection in the arm of the chair.'
  },
  credit3:{
    arrival:'You’re closing the subscription book. Two entries are anonymous. Before the committee can thank the donors in public, it’s your job to ask them in private.',
    turn:'A small platform has been built in hope. The chairman has two speeches ready. One begins “Dear friends”, the other “You know who you are”.',
    coda:'Both donors gave you permission. Under expenses you enter the cost of a platform just wide enough for two.'
  },
  credit6:{
    coda:'You fit the next donation box with a little shelf. On it you leave a pencil and a stack of envelopes for anyone who’d like to sign.'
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
