// Original instrumental miniatures. No samples, MIDI, URLs or network.
// Each building has a home key & contour. The case seed chooses a set of
// pieces and rewrites melody, pulse, harmony, voicing, form and timing.
const ensemble={
  crossing:['Platform','dorian',[4,4,3],72,['reed','felt','wire','bass'],[0,1.5,2.5],[0,2,-1,1]],
  waterfront:['Swell','major',[6,6,5],88,['air','bell','harp','bow'],[0,2,3,5],[0,1,3,2]],
  stage:['Curtain','minor',[3,3,4],62,['glass','reed','felt','bass'],[0,1,2.5],[0,-2,1,2]],
  gardens:['Pollen','lydian',[4,5,4],59,['air','glass','wood','bow'],[.5,2,3.5],[0,2,4,3]],
  making:['Grain','mix',[5,4,5],77,['wire','felt','wood','bass'],[0,1,3,4.5],[0,1,0,-2]],
  hospitality:['Lamplight','major',[3,4,3],64,['felt','air','harp','reed'],[0,1.5,2],[0,-1,1,3]],
  collections:['Vellum','dorian',[4,3,4],56,['harp','air','glass','bow'],[.5,2.5],[0,3,1,-1]],
  science:['Parallax','lydian',[5,6,5],68,['glass','bow','wire','reed'],[0,1,3.5],[0,4,2,5]],
  market:['Awning','mix',[6,4,6],91,['wood','felt','harp','bass'],[0,1.5,3,4,5],[0,-1,-3,-2]],
  civic:['Green','major',[4,4,6],69,['reed','bell','wood','bow'],[0,1,2.5],[0,2,1,4]]
};
const scales={major:[0,2,4,5,7,9,11],dorian:[0,2,3,5,7,9,10],lydian:[0,2,4,6,7,9,11],
  mix:[0,2,4,5,7,9,10],minor:[0,2,3,5,7,8,10]};
const range=n=>Array.from({length:n},(_,i)=>i);
const mod=(i,n)=>(i%n+n)%n;
function dice(key){
  let h=0x74abc21;
  for(const char of key)h=Math.imul(h^char.charCodeAt(),0x45d9f3b);
  return n=>{
    h^=h<<13;h^=h>>>17;h^=h<<5;
    return Math.floor((h>>>0)*n/4294967296);
  };
}
const headings=['A Little Before','The Blue Hour','Under Glass','At Rest','Over the Roofs','Reflections','West Window','Paper Birds',
  'Sunday Light','The Small Hours','In Passing','On the Sill','Still Water','Quiet Company','Evening Return','A Long Afternoon'];
const forms=[
  [[0,3,1,4],[5,2,3,0]],[[0,5,3,1],[2,4,1,0]],[[0,1,3,5],[3,2,4,0]],
  [[3,0,4,1],[5,2,1,0]],[[0,2,5,3],[1,4,3,0]],[[5,3,2,0],[1,3,4,0]]
];
export function albumFor(site,family,seed){
  const [title,mode,meters,pace,palette,pulse,shape]=ensemble[family]??ensemble.hospitality;
  const home=dice('room/'+site),tonic=46+home(10),siteMode=home(5),temperament=home(9)-4;
  const profile=shape.map((x,i)=>i?x+home(3)-1:0);
  const rand=dice(site+'/concert/'+seed),available=[...headings];
  const tracks=range(5+rand(6)).map((_,number)=>{
    const name=available.splice(rand(available.length),1)[0];
    const key=[site,seed,name,number].join('/');
    const meter=meters[(number+siteMode+rand(2))%meters.length];
    const tempo=pace+temperament+rand(13)-6;
    const voices=[...palette];
    if(number%3===1)[voices[0],voices[1]]=[voices[1],voices[0]];
    if(number%3===2)[voices[2],voices[0]]=[voices[0],voices[2]];
    const form=(number+rand(forms.length))%forms.length;
    return {name,key,number,meter,tempo,mode,voices,form,tonic:tonic+[0,2,-2,5,-3][number%5],pulse,profile};
  });
  return {site,title,tracks};
}

export function score(track) {
  const {meter:m,tempo,mode,tonic,voices,profile,form,pulse}=track;
  const [solo,answer,pluck,bass]=voices,rand=dice(track.key);
  const scale=scales[mode],beat=60/tempo;
  const tone=d=>tonic+12*Math.floor(d/7)+scale[mod(d,7)];
  const variant=rand(4),bars=[24,32,32,28][variant],length=bars*m*beat;
  const events=[];
  const push=(voice,at,span,degree,strength,pan)=>{
    const midi=tone(degree);
    if(midi<33||midi>89||at>=m*bars-1)return;
    const when=Math.max(.012,(at+.012+rand(22)/1000)*beat);
    const duration=Math.min(span*beat,length-when+.18);
    events.push({voice,when,duration,midi,velocity:strength*(.86+rand(16)/100),pan:pan+rand(9)/100-.04});
  };
  const anchors=profile.map((p,j)=>p+(j===0?0:rand(3)-1));
  const change=rand(2)===1;
  const line=range(8).map((_,i)=>anchors[i%4]+(i>=4?rand(5)-2:0));
  const sync=rand(2)?.5:0;
  for(let bar=0;bar<bars;bar++){
    const n=bar%4,start=bar*m,phrase=Math.floor(bar/4),final=bar===bars-1;
    const bridge=(phrase===2||phrase===4||phrase===5&&bars===32);
    const chord=final?0:forms[form][bridge?1:0][n];
    const root=chord>3?chord-7:chord;
    const breath=.61+.33*Math.sin(Math.PI*(bar+1)/bars)+(n===0?.05:0);
    const arch=final?.45:breath;
    const quiet=bar<2||bar>=bars-3||phrase===3&&variant===2;
    const background=variant%2?'bow':'reed';
    // Quiet moving fifths and added sixths, occasional suspended top.
    push(bass,start,m*.86,root-7,.52*arch,-.06);
    push(background,start+.09,m*.92,root+4,.24*arch,-.32);
    if(!quiet||n%2===0)push(background,start+.18,m*.82,root+(bridge&&change?5:2),.26*arch,.29);
    if(!final&&(!quiet||n===1)){
      const notes=[root,root+4,root+7,root+9,root+5];
      const shift=rand(3);
      for(const [i,t] of pulse.entries()) {
        const offset=t+(!n&&i===0?sync:0);
        if(offset>=m||i>0&&rand(6)===0)continue;
        push(pluck,start+offset,.7+rand(4)*.15,notes[(i+shift)%notes.length],(i?.32:.39)*arch,i%2?-.41:.28);
      }
    }
    if(n<3&&!final&&(!quiet||bar===1)){
      const part=(n+phrase*2)%8;
      const invert=bridge&&variant!==0?-1:1;
      const melody=7+(bridge?2:0)+line[part]*invert;
      const attack=rand(3)*.5;
      push(solo,start+attack,m*.43,melody,.52*arch,.05);
      if(n!==2||rand(3)===0)push(solo,start+Math.floor(m/2)+.5,m*.33,7+line[(part+1)%8]*invert,.44*arch,.10);
    }
    if(!quiet&&(n===3||bridge&&n===1)) {
      push(answer,start+.25,m*.45,root+9,.36*arch,-.27);
      if(m>=4)push(answer,start+m*.6,m*.35,root+7,.32*arch,-.23);
    }
    if(final)push(solo,start+.15,m*.76,7,.51,0);
  }
  events.sort((a,b)=>a.when-b.when);
  return {length,events};
}
