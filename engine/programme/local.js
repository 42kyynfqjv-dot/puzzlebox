import {returnVisit} from '../third/deal.js';

// A public demonstration can follow several hours of signed work. A model
// clock can be set to twelve at any hour, but we cannot promise the real
// harbour will strike noon after the last afternoon delivery. A public
// occasion, the clerk’s shift and a remembered event have separate times.
const demonstrations=new Map([
  ['blooms',{
    scene:'The paper daisy wreath has opened into a long chain. It should form a circle above the round window. The photographer is running out of street to back down.'
  }],
  ['clock',{
    scene:'The clockmaker sets the miniature clock to twelve. It strikes beautifully. The little doors stay shut. The crowd is still waiting for the procession.'
  }],
  ['time',{
    scene:'You set the model harbour clock to one minute before noon. The hand moves on. The signal flag makes it halfway up the mast and stops.',
    after:'The little flag shoots up to the masthead. Out on the quay, the real signal keeper sees it through the window and raises his cap.'
  }]
]);

for(const words of demonstrations.values())Object.freeze(words);
// Only the printed lines are shared with the reader. It determines the
// edition and date independently and compares the entire job record.
export const demonstrationText=venue=>demonstrations.get(venue);

// Pick whole lines. A volunteer can take this part at any building in
// the family. The room and case still supply the specific incident.
const visitors=new Map([
  ['waterfrontR1',{
    arrival:'The harbour committee have sent for “the handiest carpenter on the waterfront”. You ask when the carpenter is due. Everybody looks at you.'
  }],
  ['waterfrontR3',{
    arrival:'You’re welcoming a party from across the water. Their boat has just been sighted. The committee need a hand before you can go out to greet them.'
  }],
  ['makingR2',{
    arrival:'You brought your class for a demonstration of fine craftsmanship. The demonstrator has handed you an apron. From the back row comes the sound of a pencil being sharpened.'
  }],
  ['gardensR2',{
    arrival:'You illustrate a gardening column. In return for the best view of the demonstration you’ve offered to help the growers get it working.'
  }],
  ['hospitalityR1',{
    arrival:'You offered to help your sister through her first shift looking after guests. She assures you everything is going beautifully. Then she shuts the door behind you.',
    turn:'Your sister whispers, “How long do you think I can keep them talking?” You remind her of the journey home from your last holiday.',
    coda:'When you come back your sister has only reached the bit about the donkey. A guest makes room for you to sit down and hear the rest.'
  }],
  ['hospitalityR4',{
    coda:'The guests leave a list of everything they enjoyed. Under “Service” you recognise an account of your own visit.'
  }],
  ['scienceR2',{
    arrival:'A telegram reached your workshop. “Need someone with steady hands.” You’ve come straight over, still wearing a pair of large, unsuitable gloves.'
  }],
  ['scienceR3',{
    coda:'You give the demonstration two columns. One’s about how it works. The other’s about the day it didn’t.'
  }],
  ['scienceW2',{
    coda:'You give the editor a full page in colour. She spends a happy afternoon covering up the caption and testing the printers.'
  }],
  ['marketR3',{
    arrival:'You promised to keep things running on the first day of trading. You’re still pinning on your badge when a stallholder runs up to ask for help.'
  }],
  ['marketR4',{
    coda:'You give the boy a grandstand view. In the glass you catch sight of your own grin, reflected just above his.'
  }],
  ['civicR1',{
    arrival:'The town chose you to look after today’s festivities. Last night you were counting chairs. Now somebody has lent you a toolbox.',
    coda:'At the close the mayor thanks you for a splendid day. Then, very quietly, he asks whether anyone has gone home with a chair.'
  }],
  ['civicR2',{
    coda:'You tell the children their pennies have done the trick. The heavy purse turns out to contain the exact price of an ice cream for you.'
  }],
  ['civicW1',{
    coda:'You give the neighbours a recording to share. On the way out you hear the first friendly disagreement over who gets to play it first.'
  }]
]);

const repairs=new Map([
  ['beacon',{
    arrival:'You’re taking over the keeper’s navigation class. It’s your turn to explain how a light can bring a boat home. Your pupils have arrived with a small fleet.'
  }],
  ['clock',{
    incident:'The clockmaker moves the hands to twelve for the preview. The little doors where the procession should come out stay shut. The mayor looks down at the ceremonial chain.'
  }],
  ['time',{
    incident:'You set the harbour model to a minute before noon and turn the handle. The little flag goes halfway up the mast. From then on the only thing that moves is the string.'
  }],
  ['fish',{
    arrival:'Your father used to call the market to order. On your first day in his place, you’d quite like to avoid shouting over a hundred fishmongers.'
  }],
  ['lily',{
    coda:'You ask the gallery for one more line in very small type. “Frog by a very young assistant.” It was your finest summer.'
  }],
  ['gallery',{
    coda:'You give the painter the caption to read. “Five minutes later.” She hands back the rubber, unused.'
  }],
  ['exchange',{
    coda:'You help the blender write the label for a very small batch. “Sunday Morning. When it’s gone, it’s gone.”'
  }],
  ['lido',{
    coda:'You hand back the swimmer’s photograph. “Bring it to the race,” you say. “We might need it for the papers.”'
  }]
]);
const witnesses=new Map([
  ['salt',{
    arrival:'You’ve inherited the job of laying the table for the salt workers’ supper. Your grandmother has just explained what used to fit between the plates.',
    turn:'“I lived at number seven,” your grandmother says. “We could walk all the way to school with two fingers.”',
    coda:'You give your grandmother the seat nearest number seven. Before the soup comes she’s walked you all the way to school and back.'
  }],
  ['hotel',{
    arrival:'You’ve been engaged to play at the hotel supper. The regulars want the old arrangement, down to the last place setting. The manager has asked you to sort it out.'
  }],
  ['library',{
    arrival:'You teach the library’s junior reading club. The children have put the very first borrower on trial for damaging a book. You’ve agreed to act for the defence.'
  }],
  ['fashion',{
    coda:'You give the tailor both ears and a little corner of blue sky. The guild hangs a magnifying glass beside the painting.'
  }],
  ['pens',{
    coda:'You give your grandparents the book to hold, one at each end. For once they agree on who should go first. “You.” “No, you.”'
  }],
  ['spice',{
    arrival:'You teach geography to the market apprentices. The traders have given you one lesson to repeat a famous feat of the old market cook.',
    coda:'The class reaches the far side of the globe before the next customer arrives. By the end of the lesson the apprentices have cooked you the route home.'
  }]
]);

// Earlier seed bands retain their issued scene, narration and ending.
// These choices never consume a random draw or read the player's progress.
export function dayJob(config,job){
  const change=returnVisit(config)&&demonstrations.get(job.id);
  return change?{...job,...change}:job;
}
export function dayPart(config,kind,role){
  if(!returnVisit(config))return role;
  const change=visitors.get(role.id)||(kind==='repair'?repairs:witnesses).get(role.id);
  return change?{...role,...change}:role;
}
