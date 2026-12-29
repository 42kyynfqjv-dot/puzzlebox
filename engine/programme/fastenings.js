// One end of a collection ticket travels with the wallet. A working
// copy at the counter takes the other. Most are ordinary clips, paper
// pockets, registration sleeves or pins, each belonging to a real prop.
// % stands for the physical fitting. ~ is the working sheet on its face.
const retained=new Map();
for(const row of `
ring|The clip behind the % holds my half of the ticket with the ~.
dust|I used the ticket stub as a bookmark beneath the ~ on the %.
rake|I tucked my stub in with the ~ behind the % once the varnish was dry.
patch|I pinned the stub to the ~ in the %. The label tore.
postcard|The stub went under a corner of the ~ in the %.
panorama|I lifted the edge of the % and slipped the ticket in beside the ~.
fold|The stub and the ~ are on one pin in the %.
table|I put the ticket behind my ~ in the % when we broke for tea.
sweep|My stub is folded up with the ~ under the %.
docket|I stapled the stub to the ~ at the %.
relay|The stub went back down in the % with my ~.
tubes|I rolled my ticket stub in the ~ and put it in the %.
sorter|I ran the stub and the ~ through the % together.
telegram|I copied the message and pinned my stub to the ~ in the %.
ribbon|I sewed the stub beside the ~ in the % with one long stitch.
weigh|I put my stub with the ~ under the % to stop it curling up.
freight|My stub is in the %, tucked into the fold of the ~.
clockwork|I stamped the stub and my ~ together and put both in the %.
scale|I clipped my stub to the ~ and closed the %.
postage|My stub went under the ~ at the bottom of the %.
ringline|I hung the stub on the % with the new ~.
keywheel|My ticket spins round the % on the same pin as the ~.
lookingglass|I folded the ~ round the stub and left both in the %.
powder|I banded the % together and put my stub under the ~.
lantern|The ~ in the % has a narrow sleeve. My stub fits inside.
compass|I left my ticket with the ~ under the clip in the %.
threadpath|I tied the stub to the ~ on the % with the last of the silk.
shifted|I put the stub in a spare slot of the % with the ~.
folios|I sewed a pocket for my ticket into the ~ at the %.
overprint|I put the stub and the ~ in the same envelope in the %.
cyanotype|I hung my stub with the ~ on the % once the paper had dried.
binding|I slipped the stub and the ~ under the thread on the %.
insets|I used the offcuts to make a pocket for the stub on the ~ in the %.
flipbook|The ~ is folded round my stub at the back of the %.
washes|I put the stub under the ~ in the % to keep the ink off it.
photoqueue|My stub is under the ~ on the back of the print in the %.
badges|I pinned my stub through the ~ in the %.
shifts|I kept my ticket behind the ~ in the %.
crews|I folded the ~ in the % round the stub for safekeeping.
routing|I put the stub on the % under the stamped ~.
counterfoils|My stub is clipped to the ~ at the %.
parcels|I tied my stub to an old ~ on the %.
skyline|I slipped the stub under the ~ in the base of the %.
mirrors|I filed my stub with the ~ under one shutter of the %.
compassrose|I pinned my half to the ~ on the %.
alley|I put my stub behind the ~ in the drawer of the %.
drains|The % has a waterproof sleeve. I put my stub in with the ~.
awning|I pinned the stub to a corner of the ~ on the %.
banquette|I tucked my ticket under the ~ on the %.
crossing|The pin on the % goes through both the ~ and my stub.
pulleys|I sent the stub up in the basket under the % with the ~.
barrel|I kept my ticket with the ~ in the drawer below the %.
hoppers|The ~ came through the %. I clipped my ticket to the top sheet.
paddles|I pinned the ticket beside the ~ inside the %.
grilles|I put the stub on the % with the ~ for the clerk.
rails|The stub and the ~ share a sleeve inside the %.
carousel|I clipped my ticket beside the ~ on the %.
interchange|I left the stub under the ~ on the %.
proof|I pegged my half to the ~ on the %.
cancellation|I left the stub with the ~ in the %, well away from the wet ink.
flags|I folded the ticket into the ~ in the pocket inside the %.
weave|I used a little silk to tie the stub to the ~ on the %.
carriage|I put the ticket under the ~ in the lid of the %.
compounds|The stub is in the % with the ~. I used a spot of paste on one corner.
punchcard|I clipped the stub to the ~ as the last strip came out of the %.
cordial|I put the stub with the ~ in the folder marked “%”.
connections|The ~ was still in my %. I folded it round my ticket stub.
gearing|I kept the stub with the ~ in the log under the %.
tesserae|The stub lies between the ~ and its carbon in the file marked “%”.
till|I tucked my stub under the paper band on the ~ in the %.
ribboncut|I tied the ticket to the ~ in the % with a short length of tape.
reminders|I punched the stub and the ~ together for the %.
`.trim().split('\n')){
  const [key,line]=row.split('|');
  if(!line.includes('%')||!line.includes('~')||retained.has(key))throw Error('Missing attachment for '+key);
  retained.set(key,line);
}
export function fastening(job,record){
  const line=retained.get(job.mode);
  if(!line)throw Error('No place for the ticket on '+job.mode);
  return line.replace('%',job.fixture).replace('~',record);
}
