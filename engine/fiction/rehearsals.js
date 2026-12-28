// A visiting player may be a reviewer, a relative or a stage hand.
// A performance needs a self-contained rehearsal scene in all three
// cases. It doubles as the short reminder once the opening folds away.
export const rehearsals=new Map([
  ['theatre','A stagehand turns the little rehearsal theatre towards you. In tonight’s show the moon has to climb over the chimney pots. Here it won’t rise an inch.'],
  ['cinema','There’s a queue to see yesterday’s parade in the little hand viewer. A turn of the handle gives you a blur of hats and one waving hand.'],
  ['bandstand','The benches are filling up for the park concert. A gust catches the conductor’s music. Halfway through the rehearsal the wind has turned it back to the first page.'],
  ['puppet','In this afternoon’s puppet play the fox has only to nod for his pear. At rehearsal the little wooden head shakes from side to side every time.'],
  ['dance','The dancers take their places for a last rehearsal. Under one polished shoe the maple rose turns. Its petals have moved out of line with the border.'],
  ['opera','The children need their starry curtain tonight. It’s perfect in daylight. With the stage lights up there’s a dark spot in the middle of the sky.'],
  ['radio','Tonight’s live radio play opens with a picnic cut short by a downpour. At rehearsal the rain drum gives one dry clack. The actors go on eating.'],
  ['circus','A rainbow of painted hoops is supposed to stand over the ticket counter. At present it takes two people to keep it from leaning into the queue.'],
  ['recital','The little pianist has brought both parents to watch. The teacher tests the newly polished piano stool. Down it goes, almost to the floor.'],
  ['shadow','In the last rehearsal before the shadow show the heron takes a long step, ready to fly. Only one paper wing opens.']
]);

export function rehearsal(setting){
  return setting.story==='repair'?rehearsals.get(setting.venue.id):undefined;
}
