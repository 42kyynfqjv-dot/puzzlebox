import {albumFor,score} from './score.js';

// One oscillator per note. Each voice has its own overtone spectrum,
// attack, decay and release. Slow voices bloom, plucks decay exponentially.
// All sources have scheduled stop times, including after track changes.
const voices={
  reed:[[1,.17,.24,.04,.09,.015,.02],.28,.72,.66,.09],
  air:[[1,.105,.042,.012],.15,.64,.51,.115],
  bow:[[1,.45,.26,.11,.08,.033,.016,.012],.47,.77,.82,.082],
  bass:[[1,.52,.16,.05],.048,.50,.83,.126],
  felt:[[1,.38,.14,.05,.08,.025],.019,.14,1.45,.159],
  harp:[[1,.58,.087,.19,.09,.031,.022],.012,.105,1.16,.144],
  wire:[[1,.36,.32,.1,.15,.06,.055,.015],.016,.093,.82,.116],
  glass:[[1,.15,.012,.09,.005,.057,.009,.022],.055,.19,1.85,.119],
  wood:[[1,.054,.025,.53,.023,.005,.02],.009,.074,.57,.168],
  bell:[[1,.24,.08,.022,.17,.06,.013,.10],.029,.105,1.61,.119]
};
const fade=(param,value,t,seconds)=>{
  if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(t);
  else {const old=param.value;param.cancelScheduledValues(t);param.setValueAtTime(old,t);}
  param.linearRampToValueAtTime(value,t+seconds);
};

export function instrument(ctx,output=ctx.destination){
  const volume=ctx.createGain(),bus=ctx.createGain();
  volume.gain.value=.45;
  const filter=ctx.createBiquadFilter();
  filter.type='lowpass';filter.frequency.value=4300;filter.Q.value=.35;
  bus.connect(filter).connect(volume);volume.connect(output);
  // Two quiet, finite reflections. No feedback loop or downloaded impulse.
  for(const [delay,gain,side] of [[.127,.13,.64],[.283,.092,-.61]]){
    const echo=ctx.createDelay(1),level=ctx.createGain(),pan=ctx.createStereoPanner();
    echo.delayTime.value=delay;level.gain.value=gain;pan.pan.value=side;
    filter.connect(echo).connect(level).connect(pan).connect(volume);
  }
  const waves=Object.fromEntries(Object.entries(voices).map(([name,[series]])=>{
    const values=Float32Array.from([0,...series]);
    return [name,ctx.createPeriodicWave(new Float32Array(values.length),values)];
  }));
  function layer(){
    const target=ctx.createGain();target.connect(bus);
    const nodes=new Set();
    let released=false;
    function note(event,time){
      if(released)return;
      const {voice,midi,velocity,pan,duration}=event;
      const [,attack,hold,tail,level]=voices[voice],peak=Math.min(.17,velocity*level);
      const amp=ctx.createGain(),tone=ctx.createOscillator(),position=ctx.createStereoPanner();
      tone.setPeriodicWave(waves[voice]);tone.frequency.value=440*2**((midi-69)/12);
      const rise=Math.min(attack,duration*.44);
      position.pan.value=pan;
      const stop=time+duration+tail;
      amp.gain.setValueAtTime(0,time);
      amp.gain.linearRampToValueAtTime(peak,time+rise);
      amp.gain.exponentialRampToValueAtTime(peak*hold,time+duration);
      amp.gain.exponentialRampToValueAtTime(.00002,stop-.014);
      amp.gain.linearRampToValueAtTime(0,stop);
      tone.connect(amp).connect(position).connect(target);
      nodes.add(tone);
      tone.onended=()=>{
        nodes.delete(tone);tone.disconnect();amp.disconnect();position.disconnect();
        if(released&&!nodes.size)target.disconnect();
      };
      tone.start(time);tone.stop(stop+.005);
    }
    return {note,
      enter(t){target.gain.setValueAtTime(0,t);target.gain.linearRampToValueAtTime(1,t+.75);},
      leave(t){
        if(released)return;
        released=true;fade(target.gain,0,t,.48);
        for(const tone of nodes)tone.stop(t+.52);
        if(!nodes.size)target.disconnect();
      },
      count:()=>nodes.size
    };
  }
  return {layer,level:v=>fade(volume.gain,Math.max(0,Math.min(1,v)),ctx.currentTime,.095),
    setInitial:v=>{volume.gain.value=v;}};
}

export function player(onChange=()=>{}){
  let ctx=null,rack=null,layer=null,album=null,index=0,part=null,start=0,next=0;
  let working=false,starting=false,muted=false,loudness=.44,timer,autoPause,position=0,request=0;
  function status(){
    return {album,index,playing:working,starting,muted,volume:Math.round(loudness*100),
      activeNotes:layer?.count()??0,available:!!(globalThis.AudioContext||globalThis.webkitAudioContext)};
  }
  function setup(site,family,seed){
    stop();
    album=albumFor(site,family,seed);index=0;onChange(status());
  }
  function turnPage(number,at){
    index=(number+album.tracks.length)%album.tracks.length;
    layer?.leave(at);layer=rack.layer();layer.enter(at);
    part=score(album.tracks[index]);start=at;next=0;position=0;
  }
  function schedule(){
    if(!working)return;
    const now=ctx.currentTime;
    if(now>=start+part.length-.66){
      turnPage(index+1,Math.max(now+.03,start+part.length-.55));
      onChange(status());
    }
    while(next<part.events.length&&part.events[next].when+start<now+1.4){
      const ev=part.events[next++],time=start+ev.when;
      if(time>now-.05)layer.note(ev,Math.max(time,now+.001));
    }
  }
  function stop(reset=true){
    request++;
    if(starting&&ctx&&!working){
      ctx.close().catch(()=>{});ctx=null;rack=null;
    }
    starting=false;clearInterval(timer);clearTimeout(autoPause);
    if(ctx&&layer){
      const now=ctx.currentTime;
      position=reset?0:Math.max(0,now-start);
      layer.leave(now);layer=null;
      autoPause=setTimeout(()=>{if(!working&&ctx?.state==='running')ctx.suspend().catch(()=>{});},950);
    }
    working=false;
    if(reset){part=null;position=0;}
  }
  function pause(){stop(false);onChange(status());}
  async function play(number=index){
    if(!album)return;
    const serial=++request;
    clearTimeout(autoPause);
    if(!ctx){
      const Context=globalThis.AudioContext||globalThis.webkitAudioContext;
      if(!Context)throw Error('This browser does not support audio.');
      ctx=new Context({latencyHint:'playback'});rack=instrument(ctx);
    }
    // A suspended AudioContext may wait forever for audio hardware or
    // platform policy. Do not let it seize the game or start after a timeout.
    const original=ctx;
    if(original.state!=='running'){
      starting=true;onChange(status());
      let timeout;
      try{
        await Promise.race([original.resume(),new Promise((_,fail)=>{
          timeout=setTimeout(()=>fail(Error('Audio start timed out')),2500);
        })]);
        if(original.state!=='running')throw Error('Audio still suspended');
      }catch(error){
        if(serial!==request)return;
        starting=false;working=false;clearInterval(timer);
        layer=null;rack=null;ctx=null;
        original.close().catch(()=>{});
        onChange(status());throw error;
      }finally{clearTimeout(timeout);}
    }
    if(serial!==request)return;
    starting=false;
    rack.level(muted?0:loudness);
    const at=ctx.currentTime+.05;
    if(!working&&number===index&&position>0&&part&&position<part.length-1){
      start=at-position;layer=rack.layer();layer.enter(at);
      next=part.events.findIndex(e=>e.when>=position);
      if(next<0)next=part.events.length;
    }else turnPage(number,at);
    working=true;schedule();clearInterval(timer);timer=setInterval(schedule,350);
    onChange(status());
  }
  async function select(number){
    if(!album)return;
    const n=(number+album.tracks.length)%album.tracks.length;
    if(working)return play(n);
    if(starting)stop();
    index=n;part=null;position=0;onChange(status());
  }
  function volume(value){
    loudness=Math.max(0,Math.min(1,value/100));muted=false;rack?.level(loudness);onChange(status());
  }
  function mute(){muted=!muted;rack?.level(muted?0:loudness);onChange(status());}
  const onHide=()=>{if(document.hidden&&(working||starting))pause();};
  const leave=()=>stop();
  document.addEventListener('visibilitychange',onHide);
  addEventListener('pagehide',leave);
  function dispose(){
    document.removeEventListener('visibilitychange',onHide);
    removeEventListener('pagehide',leave);
    stop();
    clearTimeout(autoPause);
    const final=ctx;
    if(final)setTimeout(()=>final.close().catch(()=>{}),960);
  }
  return {setup,stop,play,pause,status,select,volume,mute,dispose};
}
