// Keep the witness's marks apart from a player's optional pencil grid.
import {esc} from './ui.js';
import {mark} from './bench.js';
import {group,repeat,card,line,svg,print,path,box,dot,desk,pair,stamps,row,section} from './mount.js';
const names=(list,sep=', ')=>list.join(sep)||'—';
function portrait(n,chair){
  return svg(56*n+12,92,box(1,1,56*n+10,90,'#ccb88e')+box(5,5,56*n+2,82,'#a8a181')+
    repeat(n,i=>{
      const x=34+i*56,head=31+(i*3)%4;
      const coat=['#394238','#5b5146','#4d3b2a','#505c51','#684f38'][i],skin=['#eac798','#936346','#c28860'][i%3];
      return (chair===i?box(x-23,9,46,74,'#8d663f'):'')+
        path(`M${x-23} 84V64Q${x} 28 ${x+23} 64V84Z`,'#422e1d',1,coat)+
        path(`M${x-12} 48L${x} 61L${x+12} 48Z`,'#d4c499',1,'#f3e9bf')+
        (i===chair?dot(x,head,17,'#f7e8c8','#d0b889')+print(x,head+6,'?',18):
          dot(x,head,14,skin)+path(`M${x-14} ${head-1}q-1 -22 23 -12l6 11-17-5Z`,coat,1,coat)+
          dot(x-5,head+1,1,'#3e2818')+dot(x+5,head+1,1,'#3e2818')+
          path(`M${x-4} ${head+6}q4 3 8 0`,'#4d3025',1));
    }),n+' chairs in a row. The face at seat '+(chair+1)+' from the left is washed out.','team-print');
}
const rule=q=>q.tests.join(q.clause==='both'?' AND ':' OR ');
function loanMark(pair){
  return `<span class="pair-ticket">${mark(pair[0])}${mark(pair[1])}</span>`;
}
const badgeSlip=q=>line(q.name,(q.no?'Except ':'')+names(q.marks,q.no?' / ':' or '));
const crews=q=>line(q.a+' & '+q.b,q.together?'Same bench':'Apart');
const log=q=>section(q.a+' sat '+(q.relation==='beside'?'next to':'to the '+q.relation)+' '+q.b+'.');
const twin=x=>`<div class="punch-twin"><span>${esc(names(x.one))}</span><span>${esc(names(x.two))}</span></div>`;
export function returnSlip(q){
  switch(q.art){
    case 'photoqueue':return card('On the reverse',group(q.lines,log));
    case 'badges':return card('Issue notes',group(q.lines,badgeSlip));
    case 'shifts':return q.slips?card('Clock office',group(q.slips,s=>line(s.day+(s.away?' · off':' · in'),names(s.names)))):
      card('Card · days worked',stamps(q.dates));
    case 'crews':return card('Seat notes',group(q.lines,crews));
    case 'routing':return q.rules?card('To '+q.desk,group(q.rules,x=>line(rule(x),x.name))):
      card('Marks on arrival',row(group(q.present,x=>mark(x))));
    case 'counterfoils':return q.issued?card('On loan',group(q.issued,x=>`<div class="issued"><b>${esc(x.name)}</b>${loanMark(x.marks)}</div>`)):
      card('Returned',row(group(q.back,loanMark)));
    case 'testimony':return card('Check slips',group(q.lines,twin));
    case 'parcels':return q.labels?card('Original · '+q.entry,group(q.labels,x=>line(x.mark,x.name))):
      card('Replaced stamps',group(q.forwards,x=>line(x.from,'→ '+x.next)));
  }
}
export function returnBench(b,s,[a,z]){
  const both=()=>returnSlip(a)+returnSlip(z),lines=fn=>group([...a.lines,...z.lines],fn);
  const pad=(title,note,body,columns)=>({...desk(title,note,body,null,'name-tabs'),columnsForNotes:columns});
  switch(b.mode){
    case 'photoqueue':return pad('Who sat here?','As seen in the print',
      card('Staff photograph',portrait(b.n,b.chair))+card('On the reverse',lines(log)),
      Array.from({length:b.n},(_,i)=>'Seat '+(i+1)));
    case 'badges':return pad('Badge · '+b.emblem,'One per person · none alike',
      card('Badge box',row(group(b.badges,x=>mark(x))))+card('Issue notes',lines(badgeSlip)),b.badges);
    case 'shifts':return pad('Unsigned card','Full period · blank days off',both(),a.slips.map(x=>x.day));
    case 'crews':return pad('Two benches','Everyone at '+b.bench+'’s bench',
      card('Workshop ledger',lines(crews)),[b.bench+'’s','Other']);
    case 'routing':return pad('Forwarding order','Later rules take precedence'+(a.rules.some(x=>x.clause==='either')?' · OR includes both':''),both(),['Match']);
    case 'counterfoils':return pad('Loan register','One unreturned ticket · ends interchangeable',pair(returnSlip(a),returnSlip(z)),['Returned']);
    case 'testimony':return pad('Witness mark','Signer in just one column on each slip',card('Slips',lines(twin)),
      Array.from({length:a.lines.length+z.lines.length},(_,i)=>'Slip '+(i+1)));
    case 'parcels':return pad('Final recipient','A fresh stamp covers the previous one',pair(returnSlip(a),returnSlip(z)),['Reached']);
  }
}
