import {range} from './random.js';
import {createPuzzle,emblems} from './props.js';

const devices=[
  ['Travelling desk',['Fold the side wings','Slide in the writing leaf','Drop the lid','Seat the brass catch','Turn the lock','Fold down the handle']],
  ['Parcel press',['Raise the guard','Set the backstop','Slide in the tray','Lower the platen','Wind the screw','Engage the catch']],
  ['Copying frame',['Open the back','Remove the felt','Lay in the print','Replace the felt','Close the frame','Fasten the clips']],
  ['Roll-top bureau',['Raise the shutter','Release the catch','Draw out the shelf','Lift the blotter','Unfold the backboard','Slide the panel aside']],
  ['Cabinet bell',['Seat the spring','Hook on the chain','Fit the bell','Raise the hammer','Wind the handle','Release the lever']],
  ['Trunk insert',['Lift the handle','Release the strap','Undo the clasps','Raise the cover','Draw back the lining','Lift out the tray']]
];
function procedure(c) {
  const {r,d,variant}=c,[title,all]=devices[variant%devices.length],n=3+d;
  const offset=r.int(0,6-n),steps=all.slice(offset,offset+n);
  const items=steps.map(label=>({label}));
  const facts=[];
  // Generate precise adjacency and precedence constraints from the assembly.
  for(let i=0;i<n-1;i++) {
    const rev=r.chance(.5);
    facts.push({t:'before',a:steps[i+(rev?1:0)],b:steps[i+(rev?0:1)],after:rev,together:r.chance(.4)});
  }
  if (d===2) {
    // Replace two links by a fixed gap with a named middle operation.
    const pos=r.int(0,n-3);
    facts.splice(pos,2,{t:'between',start:steps[pos],middle:steps[pos+1],end:steps[pos+2]});
  }
  return createPuzzle(c,{
    title,prompt:'The mechanism sticks if a step is skipped. Use the maintenance notes to work the parts in order, once each.',
    selection:'series',action:'Work mechanism',items,correct:items,facts:r.shuffle(facts),
    hints:['Find an action that does not depend on any other action.','Put the paired instructions side by side. Look for an action that occurs in both pairs.',
      'Begin with “'+steps[0]+'”.']
  });
}
function latches(c) {
  const {r,d}=c,n=3+d, labels=r.sample(emblems,n);
  const items=labels.map(label=>({label}));
  const toggles=items.map(({label},i)=>{
    const other=i===n-1?[]:[labels[i+1]];
    if(d>0 && i<n-2 && r.chance(.62)) other.push(r.pick(labels.slice(i+2)));
    return {label,moves:r.shuffle([label,...other])};
  });
  const correct=r.sample(items,r.int(2,n-1));
  const shut=labels.filter(key=>correct.filter(item=>toggles[items.indexOf(item)].moves.includes(key)).length%2===1);
  const diagram=r.shuffle(toggles);
  return createPuzzle(c,{
    title:r.pick(['Linked shutter catches','The map press','Folding grille','Coupled bolts']),
    prompt:'Each lever flips every bolt shown beside it. Horizontal bolts are open. Release all the bolts, using any lever at most once. Order does not matter.',
    selection:'set',action:'Pull drawer',items,correct,shut:r.shuffle(shut),
    facts:[{t:'linkage',links:diagram.slice(0,2)},{t:'linkage',links:diagram.slice(2)}],
    hints:['Try a lever and watch all the bolts it moves. Tapping it again undoes the move.',
      'Start with the bolt only one lever can move. Decide that lever, then leave it alone.',
      'Only the '+labels[0]+' lever moves its own '+labels[0]+' bolt. '+(shut.includes(labels[0])?'It needs a turn.':'It should stay put.')]
  });
}
function relay(c) {
  const {r,d}=c,n=3+d;
  const parts=r.sample(['Wheel','Spring','Ratchet','Clutch','Crank','Cam','Roller','Gear','Drum'],n+1);
  const ports=r.sample(['round','square','star','oval','cross','diamond','flat','fork','hex'],n+1);
  const items=range(n).map(i=>({label:parts[i],input:ports[i],output:ports[i+1]}));
  const spare={label:parts[n],input:r.pick(ports.slice(0,-1)),output:r.pick(ports.slice(0,-1))};
  if(spare.input===spare.output) spare.output=ports[(ports.indexOf(spare.input)+1)%n];
  const all=[...items,spare];
  if(all.some(x=>x!==spare && x.input===spare.input&&x.output===spare.output)) spare.output=ports[0];
  return createPuzzle(c,{
    title:'Hand-cranked lift',prompt:'The document lift has room for all but one coupler between the crank and lift. Fill every slot. Fit the sockets on the left over matching pins on the right.',
    action:'Turn crank',selection:'series',items:all,correct:items,
    facts:[{t:'socket',name:'Crank pin',shape:ports[0],start:true},{t:'socket',name:'Lift socket',shape:ports[n],start:false}],
    hints:['The left end of a part receives a pin. Its right end supplies a new pin.',
      'Work back from the lift if two parts seem to fit at the crank. All but one part must be used.',
      'The last coupler is the '+items.at(-1).label+'.']
  });
}
export const machines={procedure,latches,relay,tubes};

// A tabletop pneumatic post. Build a single path through all pipe tiles.
// Attempts are bounded by a 3x3 grid and the number of simple grid walks.
function tubes(c) {
  const {r,d}=c,cols=d?3:2,rows=d===2?3:2,n=cols*rows;
  const neighbor=(i,direction)=>{
    const x=i%cols+[0,1,0,-1][direction],y=Math.floor(i/cols)+[-1,0,1,0][direction];
    return x<0||y<0||x>=cols||y>=rows?-1:y*cols+x;
  };
  const exterior=i=>range(4).filter(dir=>neighbor(i,dir)<0);
  const pending=range(n).filter(i=>exterior(i).length).map(i=>[i]);
  const routes=[];
  for(const path of pending) {
    const here=path.at(-1);
    if(path.length===n) {
      if(exterior(here).length) routes.push(path);
      continue;
    }
    for(const dir of [0,1,2,3]) {
      const j=neighbor(here,dir);
      if(j>=0&&!path.includes(j)) pending.push([...path,j]);
    }
  }
  const path=r.pick(routes);
  const inlet={t:'nozzle',start:true,cell:path[0],side:r.pick(exterior(path[0]))};
  const outlet={t:'nozzle',start:false,cell:path.at(-1),side:r.pick(exterior(path.at(-1)))};
  for(const port of [inlet,outlet]) port.tile='ABC'[port.cell%cols]+(1+Math.floor(port.cell/cols));
  const correct=[];
  const items=range(n).map(i=>{
    const index=path.indexOf(i);
    const between=j=>range(4).find(dir=>neighbor(i,dir)===j);
    const a=index?between(path[index-1]):inlet.side;
    const b=index===n-1?outlet.side:between(path[index+1]);
    const straight=Math.abs(b-a)===2;
    const turn=straight?a%2:(a+1)%4===b?a:b;
    correct.push(turn);
    const extent=straight?2:4;
    return {label:'ABC'[i%cols]+(1+Math.floor(i/cols)),straight,
      angle:(turn+r.int(0,extent-1))%extent};
  });
  const close=r.sample(range(n),2+d);
  for(const i of close) if(items[i].angle===correct[i])
    items[i].angle=(correct[i]+1)%(items[i].straight?2:4);
  return createPuzzle(c,{
    title:'The pneumatic post',
    prompt:'A message capsule is waiting in the sender. Tap a pipe to turn it clockwise. Connect the sender to the receiver in one continuous tube through every tile, with no loose ends.',
    action:'Send capsule',selection:'turns',items,correct,cols,rows,facts:[inlet,outlet],
    hints:['The sender and receiver arrows sit just outside the tube. Start with the tile next to either arrow.',
      'On a border, no opening may face the wall except at an arrow. Check the corners first.',
      'The pipe at '+items[inlet.cell].label+' carries the capsule on to '+items[path[1]].label+'.']
  });
}
