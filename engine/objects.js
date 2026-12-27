import {range,upper} from './random.js';
import {createPuzzle,emblems} from './props.js';
const tools=[
  ['Coin','slotted stud','turn the wide slot','stud'],
  ['Hook','wire loop','lift the loop','loop'],
  ['Brush','dusty groove','sweep the groove','dust'],
  ['Magnet','loose iron pin','raise the iron pin','pin'],
  ['Wedge','tight seam','ease the seam apart','seam'],
  ['Tweezers','folded tab','draw out the tab','tab'],
  ['Handle','threaded socket','fit the missing handle','socket']
];
function toolkit(c) {
  const {r,d}=c, n=2+d;
  const items=r.sample(tools,n+2).map(([label,fit,task,shape])=>({label,fit,task,shape}));
  const correct=r.sample(items,n);
  const layers=correct.map(x=>({feature:x.fit,shape:x.shape}));
  const guide=r.shuffle(items).map(({label,task})=>({tool:label,task}));
  return createPuzzle(c,{
    title:r.pick(['False-bottom drawer','Concealed wall pocket','Travelling desk','Double-lined box']),
    prompt:'A second compartment sits under the lining. Read the cutaway from the outside in. Pick one tool for each obstruction in that order.',
    action:'Lift lining',selection:'series',
    // Preserve the reference list used for the shuffled buttons.
    ...toolOptions(items,correct),
    facts:[{t:'layers',layers},{t:'manual',guide}],
    hints:['The cutaway shows which parts cover the others. Start at the outside.',
      'Match each obstruction to its job on the repair card. Two tools stay in the kit.',
      'The '+layers[0].feature+' calls for the '+correct[0].label.toLowerCase()+' first.']
  });
}
function toolOptions(items,correct) {
  const simple=items.map(x=>({label:x.label}));
  return {items:simple,correct:correct.map(x=>simple[items.indexOf(x)])};
}

// Each cabinet has a seam that fails one of the carpenter's two tests.
// The false back is the only panel with the right physical observations.
function hollow(c) {
  const {r,d}=c, n=4+d;
  const tones=['dull','ringing','hollow','faint'], edges=['smooth','ridged','cracked','waxed'];
  const sample={sound:r.pick(tones),edge:r.pick(edges),hinge:r.pick(['left','right']),grain:r.pick(['across','upright'])};
  const fields=r.sample(Object.keys(sample),d+2);
  const options=[sample];
  const choices={sound:tones,edge:edges,hinge:['left','right'],grain:['across','upright']};
  for(let i=1;i<n;i++) {
    const obj={...sample};
    const changes=i<=fields.length?[fields[i-1]]:r.sample(fields,2);
    for (const f of changes) obj[f]=r.pick(choices[f].filter(x=>x!==sample[f]));
    for (const f of Object.keys(obj)) if(!fields.includes(f)) obj[f]=r.pick(choices[f]);
    options.push(obj);
  }
  const names=r.sample(emblems,n);
  const items=options.map((x,i)=>({label:names[i],...x}));
  const facts=fields.map(field=>({t:'attribute',field,values:[sample[field]],negative:false}));
  return createPuzzle(c,{
    title:r.pick(['Panelling by the hearth','Shallow wall cabinet','Cupboard of samples','Oak pigeonholes']),
    prompt:'One panel conceals a letter slot. Tap the wood to check the sound and inspect each edge. Find the one the joiner described.',
    action:'Press panel',items,correct:[items[0]],facts,
    hints:['Tap a panel to inspect it. Read the description of the tap.','The edge and the grain are different features. Follow only what the joiner recorded.',
      'The panel sounds '+sample.sound+' when tapped.']
  });
}

// Slide a target out of a full tray. Other objects must move along their own
// rails. The directed obstruction chain gives a unique minimal removal order.
function slide(c) {
  const {r,d}=c,n=3+d;
  const stock=['Atlas','Ink tin','Letter','Notebook','Ledger','Parcel','Brush box','Card case','Diary','Pencil tray'];
  const items=r.sample(stock,n+1).map(label=>({label})), correct=items.slice(0,n);
  const pairs=correct.slice(1).map((x,i)=>({top:correct[i].label,bottom:x.label}));
  pairs.push({top:correct[0].label,bottom:items[n].label});
  const blockers=r.shuffle(pairs);
  return createPuzzle(c,{
    title:r.pick(['Packed writing tray','Crowded top drawer','Shallow storage shelf','Overfilled satchel']),
    prompt:'Lift out the '+correct.at(-1).label.toLowerCase()+' to reach a hidden pocket underneath. Move only what blocks it, then the object itself. Use the packing sketches to see what lies on top.',
    action:'Reach inside',selection:'series',items,correct,target:correct.at(-1).label,
    facts:[{t:'overlaps',pairs:blockers.slice(0,n>>1)},{t:'overlaps',pairs:blockers.slice(n>>1)}],
    hints:['Start with the object over the pocket and look for something resting on it.',
      'Trace the pictures upwards until you find an object with nothing on top. Lift in the opposite order.',
      'Lift the '+correct[0].label.toLowerCase()+' first. Leave the '+items[n].label.toLowerCase()+' in place.']
  });
}
export const objects={hollow,toolkit,slide,dust};

// Wipe clean the undersides of old brass bookends. The maker stamped a pair
// of matching bases. A rim alone, stamp alone or enamel alone is insufficient.
function dust(c) {
  const {r,d}=c,n=5+d;
  const catalog={stamp:['anchor','star','leaf','sun'],rim:['plain','beaded','scalloped'],enamel:['red','blue','green']};
  const fields=d?r.shuffle(Object.keys(catalog)):['stamp','rim'];
  const prototype=Object.fromEntries(Object.entries(catalog).map(([k,xs])=>[k,r.pick(xs)]));
  const names=r.sample(['Alder','Hazel','Cherry','Ash','Wren','Rose','Fern','Ivy','Moss','Clover','Iris','Pear'],n);
  const seen=new Set();
  const code=o=>fields.map(k=>o[k]).join('/');
  const items=names.map((label,i)=>{
    const details={...prototype};
    if(i>=2) {
      const k=fields[(i-2)%fields.length];
      // Choose a fresh near-match on this field without a random retry loop.
      const variants=catalog[k].map(v=>({...prototype,[k]:v})).filter(x=>!seen.has(code(x)));
      Object.assign(details,r.pick(variants));
    }
    if(!d) details.enamel=r.pick(catalog.enamel);
    seen.add(code(details));
    return {label,details};
  });
  return createPuzzle(c,{
    title:r.pick(['Dusty bookends','The bookcase ledge','A shelf of brass animals']),
    prompt:'A folded slip is tucked inside a matching pair of bookends. Tap each dusty base to brush it clean, then tap again to choose the pair. Ignore the names on the price tags.',
    action:'Lift pair',selection:'set',items,correct:items.slice(0,2),
    facts:fields.map(field=>({t:'maker',field})),
    hints:['Look underneath. Clean a base before trying to select it.',
      'Compare only the features on the maker’s notes. Both bases must match each other in all of them.',
      'Keep the pieces with the '+prototype.stamp+' stamp in view. A '+prototype.rim+' rim is another good sign.']
  });
}
