"""Render the production oscillators, envelopes, panning, filters and echoes.

Uses local Playwright and an OfflineAudioContext. Full tracks plus a mid-play
change are measured at maximum volume. No audio device or remote API needed.
"""
import json
import os
import shutil
import subprocess
from pathlib import Path
from time import perf_counter
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
ENGINE=os.getenv('BROWSER_ENGINE','chromium')
SEED='QUIET-CAR'
RENDER="""async ({site,family,seed,number,switching})=>{
  const {albumFor,score}=await import('/score.js');
  const {instrument}=await import('/music.js');
  const album=albumFor(site,family,seed);
  const track=album.tracks[number], song=score(track);
  const seconds=switching?22:song.length+2.8, hz=44100;
  const ctx=new OfflineAudioContext(2,Math.ceil(seconds*hz),hz);
  const start=performance.now(), synth=instrument(ctx);
  synth.setInitial(1);
  const layer=synth.layer();
  layer.enter(0);
  for(const e of song.events)if(!switching||e.when<10)layer.note(e,e.when);
  if(switching){
    layer.leave(9);
    const other=synth.layer();
    other.enter(9.05);
    for(const e of score(album.tracks[1]).events)if(e.when<13)other.note(e,9.05+e.when);
  }
  const buffer=await ctx.startRendering();
  const ms=performance.now()-start;
  const l=buffer.getChannelData(0),r=buffer.getChannelData(1);
  let max=0,sum=0,stereo=0,steps=0,digest=0x5bd1e995,difference=0,worst=0;
  const probe=site==="loom" && !switching && seed==="QUIET-CAR";
  const reference=probe?globalThis.renderedLeft:null;
  const energy=Array.from({length:Math.ceil(seconds*2)},()=>0);
  for(let i=0;i<l.length;i++){
    const a=l[i],b=r[i],power=(a*a+b*b)/2;
    if(!Number.isFinite(power))throw Error('non-finite sample');
    max=Math.max(max,Math.abs(a),Math.abs(b));sum+=power;stereo+=(a-b)**2;
    if(i)steps=Math.max(steps,Math.abs(a-l[i-1]),Math.abs(b-r[i-1]));
    if(reference){
      const delta=Math.abs(a-reference[i]);
      difference+=delta*delta;worst=Math.max(worst,delta);
    }
    if(i%29===0)digest=Math.imul(digest^Math.round(a*32767),0x45d9f3b);
    energy[Math.floor(i*2/hz)]+=power;
  }
  if(probe)globalThis.renderedLeft=reference?null:l.slice();
  const round=n=>Number(n.toFixed(6));
  return {site,album:album.title,number,name:track.name,count:album.tracks.length,
    notes:song.events.length,seconds:round(seconds),frames:l.length,renderMs:Math.round(ms),
    rms:round(Math.sqrt(sum/l.length)),peak:round(max),maxDelta:round(steps),
    stereoRms:round(Math.sqrt(stereo/l.length)),
    ...(reference?{repeatRms:Math.sqrt(difference/l.length),maxRepeatDifference:worst}:{}),
    fingerprint:(digest>>>0).toString(16),
    changeRms:switching?round(Math.sqrt((energy[18]+energy[19])/hz)):null};
}"""


def main():
    path=os.environ.get(ENGINE.upper())
    if not path and ENGINE=='chromium':
        path=shutil.which('chromium') or shutil.which('google-chrome')
    host=subprocess.Popen(['node','tests/replay-host.js'],cwd=ROOT,stdin=subprocess.PIPE,stdout=subprocess.PIPE)
    origin='http://127.0.0.1:'+str(int(host.stdout.readline()))
    data=[]
    urls=[]
    try:
        with sync_playwright() as p:
            browser=getattr(p,ENGINE).launch(executable_path=path)
            page=browser.new_page()
            page.on('request',lambda q:urls.append(q.url))
            page.goto(origin)
            page.wait_for_selector('.pick')
            families={}
            sites=page.evaluate("async()=> (await (await fetch('/api/atlas')).json()).venues")
            for venue in sites:
                families.setdefault(venue['family'],venue['id'])
            assert len(families)==10
            start=perf_counter()
            def render(site,family,seed=SEED,number=0,switching=False):
                q=page.evaluate(RENDER,dict(site=site,family=family,seed=seed,number=number,switching=switching))
                assert q['stereoRms']>.0001 and .001<q['rms']<q['peak']<.99,q
                assert q['maxDelta']<.25,q
                assert 5<=q['count']<=10
                if switching:
                    assert q['changeRms']>.001,q
                print(q['site'],q['number'],q['rms'],q['peak'],q['renderMs'],q.get('repeatRms'),flush=True)
                return q
            for n,(family,site) in enumerate(families.items()):
                data.append(render(site,family,number=n%5))
            a=render('loom','making')
            repeat=render('loom','making')
            b=render('loom','making',seed='SECOND-LIGHT')
            changed=render('loom','making',switching=True)
            # Web Audio mixes can differ by tiny amounts between renders due
            # to floating-point summation order. Compare the whole channel.
            assert repeat['repeatRms']<.00001 and repeat['maxRepeatDifference']<.0001,repeat
            assert a['fingerprint']!=b['fingerprint']
            assert len({q['fingerprint'] for q in data})==len(data)
            data.extend([a,repeat,b,changed])
            elapsed=perf_counter()-start
            resources=page.evaluate("""()=>performance.getEntriesByType('resource')
                .filter(a=>/\\/(score|music)\\.js$/.test(a.name)).map(a=>[new URL(a.name).pathname,a.encodedBodySize])""")
            assert all(u.startswith(origin+'/') for u in urls)
            assert not any(u.endswith(('.mp3','.ogg','.wav','.mid','.aac')) for u in urls)
            report={ENGINE:browser.version,'hz':44100,'channels':2,'seed':SEED,'level':'maximum',
                  'peak':max(x['peak'] for x in data),'totalSeconds':round(sum(x['seconds'] for x in data),2),
                  'renderSeconds':round(sum(x['renderMs'] for x in data)/1000,3),
                  'elapsedSeconds':round(elapsed,3),'encodedModuleBytes':dict(resources),
                  'thirdPartyRequests':0,'audioDownloads':0,'renders':data}
            browser.close()
    finally:
        host.stdin.close()
        host.wait(timeout=8)
    print({k:v for k,v in report.items() if k!='renders'})
    if os.getenv('AUDIO_REPORT'):
        Path(os.environ['AUDIO_REPORT']).write_text(json.dumps(report,indent=2)+'\n')


if __name__=='__main__':
    main()
