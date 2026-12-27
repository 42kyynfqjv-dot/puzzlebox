import {range} from './random.js';
import {createPuzzle,emblems} from './props.js';

function roster(c) {
  const {r,d,event}=c, rows=r.shuffle(event.roster);
  // Make a chain of forced assignments. Each new choice is between one free
  // post and one or more posts already accounted for. Hide the elimination order.
  const target=rows.find(x=>x.post===event.at);
  rows.splice(rows.indexOf(target),1);
  rows.splice(r.int(Math.max(1,d),rows.length),0,target);
  const posts=r.shuffle(rows.map(x=>x.post));
  const facts=rows.slice(0,-1).map(({person,post},i)=>{
    const allowed=i?[post,rows[i-1].post]:[post];
    if(i>1 && d>0 && r.chance(.6)) allowed.push(rows[r.int(0,i-2)].post);
    const excluded=d>0&&r.chance(.48);
    const places=r.shuffle(excluded?posts.filter(x=>!allowed.includes(x)):allowed);
    return {t:'post',person,places,excluded};
  });
  const items=rows.map(x=>({label:x.person}));
  return createPuzzle(c,{
    title:'Duty register',prompt:'Each person worked at one different post at the time on the register. Only the person at '+event.at+' could sign this page. Whose initials belong here?',
    action:'Match signature',items,correct:[items[rows.indexOf(target)]],posts,target:event.at,facts:r.shuffle(facts),
    hints:['Use each place once. If someone is at a post, strike it off everyone else’s list.',
      'Start by placing '+rows[0].person+'. One of the notes leaves just one possible post for them.',
      rows[0].person+' was at '+rows[0].post+'. Consider where that leaves '+rows[1].person+'.']
  });
}
function dispute(c) {
  const {r,d,event}=c, people=event.roster.map(x=>x.person), n=people.length;
  const mistaken=r.pick(people);
  // A statement identifies a subset of possible witnesses. The true signer
  // disagrees with exactly one account. Every alternative disagrees with two or more.
  const claims=people.map(speaker=>({speaker,allowed:speaker===mistaken?[]:[event.actor]}));
  for(const p of people.filter(p=>p!==event.actor)) {
    const support=r.sample(claims,r.int(1,n-2));
    support.forEach(s=>s.allowed.push(p));
  }
  const err=claims.find(x=>x.speaker===mistaken);
  if(!err.allowed.length) {
    const p=r.pick(people.filter(x=>x!==event.actor));
    const other=claims.find(x=>x.allowed.includes(p));
    other.allowed=other.allowed.filter(y=>y!==p);
    err.allowed.push(p);
  }
  // If any row covers the entire cast, drop a distractor that it needn't contain.
  for(const claim of claims) if(claim.allowed.length===n)
    claim.allowed=claim.allowed.filter(x=>x!==people.find(y=>y!==event.actor));
  const facts=claims.map(({speaker,allowed})=>{
    const excluded=allowed.length===n-1 || (allowed.length>1 && r.chance(.5));
    return {t:'claim',speaker,who:r.shuffle(excluded?people.filter(p=>!allowed.includes(p)):allowed),excluded};
  });
  const findMistake=d>0&&r.chance(.6);
  const items=people.map(label=>({label}));
  return createPuzzle(c,{
    title:'Conflicting accounts',prompt:'Only one person signed the slip at '+event.at+'. Everyone gave a statement about who signed it. Exactly one statement is wrong. '+(findMistake?'Who gave the mistaken account?':'Who signed the slip?'),
    action:findMistake?'Flag account':'Identify signer',findMistake,items,correct:[items.find(x=>x.label===(findMistake?mistaken:event.actor))],facts:r.shuffle(facts),
    hints:['Test each possible signer in turn. A speaker may have signed the slip too.','For each possible signer, count the statements that disagree with that choice. Keep only a choice with one disagreement.',
      (findMistake?'The signature is '+event.actor+'’s. Which statement rules this person out?':mistaken+' is the one whose account is wrong. Set it aside and compare the rest.')]
  });
}
function hooks(c) {
  const {r,d,event}=c,n=3+d, labels=r.sample(emblems,n);
  const people=r.shuffle(event.roster.map(x=>x.person));
  const facts=[];
  const targetIndex=people.indexOf(event.actor);
  // Each photo contributes one left/right relationship. Some also establish adjacency.
  for(let i=0;i<n-1;i++) {
    const rev=r.chance(.5);
    facts.push({t:'neighbour',a:people[i+(rev?1:0)],b:people[i+(rev?0:1)],right:rev,adjacent:d===0||r.chance(.6)});
  }
  const items=people.map(label=>({label}));
  return createPuzzle(c,{
    title:'The coat check',prompt:'The staff hung their coats in a single row, one per hook. A collection slip was tucked in the coat under the '+labels[targetIndex]+' hook. Whose coat was it?',
    action:'Check pocket',items,correct:[items[targetIndex]],facts:r.shuffle(facts),hooks:labels,target:labels[targetIndex],
    hints:['Lay out the hook names from left to right. Each observation names two people in that same row.',
      'A person named only on the left of others has the leftmost coat.',
      people.slice(0,2).join(' comes before ')+' at the left end of the row.']
  });
}
export const logic={roster,dispute,hooks,alibi};

// The people in the roster pass through the office at different points before
// or after the recorded event. The sign-in and sign-out pages are independent.
function alibi(c) {
  const {r,d,event}=c;
  const earlier=r.sample(['Lamp lit','Mail arrived','Windows opened','Bell tested','Floor swept','Flowers delivered'],2+d);
  const later=r.sample(['Tray cleared','Courier called','Blinds drawn','Shutters closed','Tea poured','Clock wound'],2+d);
  const eventMark=r.pick(['Desk bell rang','Whistle sounded','Door swung shut','Clock chimed']);
  const signs=[...earlier,eventMark,...later];
  const pair=xs=>r.sample(xs,2).sort((a,b)=>signs.indexOf(a)-signs.indexOf(b));
  const visitors=r.shuffle(event.roster.map(x=>x.person).filter(x=>x!==event.actor));
  const rows=[{person:event.actor,arrived:r.pick(earlier),left:r.pick(later)}];
  visitors.forEach((person,i)=>{
    const [arrived,left]=pair(i%2?later:earlier);
    rows.push({person,arrived,left});
  });
  const items=rows.map(x=>({label:x.person}));
  return createPuzzle(c,{
    title:'The visitor book',
    prompt:'The record was signed in '+event.at+' at the sound marked “'+eventMark+'”. Only one person was there then. Each visited once. Compare their arrivals and departures with the sequence of events.',
    action:'Identify witness',items,correct:[items[0]],target:eventMark,signals:signs,
    facts:[{t:'visits',arrival:true,rows:r.shuffle(rows.map(({person,arrived})=>({person,mark:arrived})))},
      {t:'visits',arrival:false,rows:r.shuffle(rows.map(({person,left})=>({person,mark:left})))}],
    hints:['The events run from earliest to latest. Look for a visit spanning the marked sound.',
      'Cross out anyone who left too early, then anyone who arrived too late.',
      visitors[0]+' had already left. '+visitors[1]+' had yet to arrive. Check the remaining visits.']
  });
}
