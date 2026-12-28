import {group,repeat,svg,card,line,print,path,box,dot,turn,time,legendLine,desk,pair,position} from './mount.js';

const count=(n,unit)=>n+' '+unit+(n===1?'':'s');
function recipe(q){
  const cups=(n,ink)=>svg(138,18,repeat(n,i=>`<g transform="translate(${17*i} 1)">${path('M2 2h13l-2 13H4Z','#513627',1,ink)+path('M4 4H12','#fff5d9',1)}</g>`),null,'recipe-cups');
  return card('One batch',line('Juice',count(q.juice,'cup'))+cups(q.juice,'#b05d31')+line('Water',count(q.water,'cup'))+
    cups(q.water,'#88babc')+(q.syrup?line('Syrup',count(q.syrup,'cup'))+cups(q.syrup,'#ad734d'):''));
}
function gears(q){
  const gears=q.idler?[q.large,q.idler,q.small]:[q.large,q.small];
  const captions=q.idler?['Input','Idler','Output']:['Input','Output'];
  const type=group(gears,(teeth,i)=>{
    const x=4+gears.slice(0,i).reduce((n,t)=>n+t*4,0)+teeth*2;
    const radius=teeth*2;
    return dot(x,85,radius-3,'#bd874a')+repeat(teeth,j=>turn(360*j/teeth,x,85,
      box(x-2.8,85-radius-1,5.6,5,'#c09159','#624223',.6)))+
      dot(x,85,radius-7,'#f5d197')+dot(x,85,6,'#79482b');
  });
  const span=gears.reduce((v,n)=>v+4*n,8);
  return card('Teeth per wheel',svg(span,170,type,null,'tooth-chart')+group(gears,(n,i)=>line(captions[i],n)));
}
function floor(q){
  const w=25*q.w,h=25*q.h;
  const tile=repeat(q.h*q.w,i=>box(25*(i%q.w)+3,25*Math.floor(i/q.w)+3,23,23,
    (i+Math.floor(i/q.w)*(1-q.w%2))%2?'#d2dfdc':'#fbf6d9','#988663',1));
  return card('Tile plan',svg(w+4,h+4,tile+box(27,27,25*q.dw,25*q.dh,'#82664b')+
    path(`M28 28l${q.dw*25-2} ${q.dh*25-2}M${26+25*q.dw} 28L28 ${26+25*q.dh}`,'#f6ebca',1),null,'tile-plan')+
    line('Floor',q.w+' × '+q.h)+line('Plinth',q.dw+' × '+q.dh));
}
function stock(q){
  const x=8+247*q.flaw/q.stock,y=8+247*(q.flaw+1)/q.stock;
  return card('Ribbon · cm',svg(264,43,box(8,10,247,21,'#ab7055')+
    path('M9 13H254M9 28H254','#f8e8c5',1)+
    (q.flaw?box(x,9,y-x,22,'#fff1d4','#692a16',0)+path(`M${x-3} 2l3 5 3-5Z`,'#642f22',1,'#642f22'):'')+
    print(9,42,'0',11)+print(253,42,q.stock,11),null,'stock-roll')+
    line('From end to end',q.stock+' cm')+(q.flaw?line('Worn through',q.flaw+'–'+(q.flaw+1)+' cm'):''));
}
function watch(t){
  const needle=(p,r,width,colour)=>{
    const [x,y]=position(p,60,r,47,46);
    return path(`M47 46L${x} ${y}`,colour,width);
  };
  return svg(94,92,dot(47,46,44,'#bd8e4b')+dot(47,46,40,'#fff4d9')+
    repeat(12,i=>turn(i*30,47,46,path('M47 9v4','#764927',2)))+
    needle(t/12,21,4,'#3b302a')+needle(t,29,2,'#874025')+dot(47,46,3),null,'account-clock');
}
export function amountSlip(q){
  switch(q.art){
    case 'cordial':return q.juice?recipe(q):card('Target mix',line('Fill line',count(q.volume,'cup'))+
      line('Juice already in',count(q.served,'cup')));
    case 'connections':return q.services?card('Bus timetable',legendLine('Departure','Ride')+
      group(q.services,s=>line(time(s.time),s.ride+' min'))+line('Walk from stop',q.walk+' min')):
      card('Appointment',watch(q.aim)+line('Due by',time(q.aim))+(q.change?line('Extra transfer',q.change+' min'):''));
    case 'gearing':return q.large?gears(q):card('Counter',line('Input',count(q.spins,'turn'))+line('Per output turn',count(q.roll,'mark')));
    case 'tesserae':return q.w?floor(q):card('Stores',line('In stock',count(q.spares,'tile'))+line('Sold in',q.pack===1?'Singles':count(q.pack,'tile')+' per pack'));
    case 'till':return q.n?card('Coin tray',svg(150,84,dot(35,47,29,'#cc8757')+dot(35,47,25,'#e8b27b')+
      dot(108,42,37,'#b3aba0')+dot(108,42,33,'#dcd5bf')+print(35,53,q.small,21)+print(108,49,q.large,23),
      'Small coin worth '+q.small+', large coin worth '+q.large+'.','coin-pair')+line('On the tray',count(q.n,'coin'))):
      card('Cash count',line('Total',q.total)+(q.float?line('Includes separate float',q.float):''));
    case 'ribboncut':return q.width?card('Finished tab',line('Finished width',q.width+' cm')+
      (q.hem?line('Hem on each end',q.hem+' cm'):'No hem')):stock(q);
    case 'reminders':return q.bells?pair(...q.bells.map((s,i)=>card('Bell '+(i?'B':'A'),watch(s.first)+
      line('First',time(s.first))+line('Every',s.period+' min')))):card('Bell book',line('Strictly after',time(q.after)));
  }
}
export function amountBench(b,s,[a,z]){
  const labels={
    cordial:['Juice still to add','Fill to the line · whole batches'],
    connections:['Latest departure','Arrival by the appointment time'],
    gearing:['Counter reading','Starting at zero'],
    tesserae:['Smallest order','No tiles beneath the plinth'],
    till:['Large coins','Number on the tray'],
    ribboncut:['Most complete tabs','No joins'],
    reminders:['First double ring','Both bells together']
  };
  const body=b.mode==='cordial'?pair(amountSlip(a),amountSlip(z)):amountSlip(a)+amountSlip(z);
  const form=desk(...labels[b.mode],body,null,'polished');
  if(b.mode==='till'){
    form.columns=4;
    form.rank=x=>x.value;
  }
  return form;
}
