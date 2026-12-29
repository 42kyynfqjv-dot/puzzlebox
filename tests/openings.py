"""Play one full rotation in every venue and fit each physical reveal.

The Node player solves only from the player's public view. The specimens
are the data available after unfastening. No answers go into the browser.
"""
import json
import os
from pathlib import Path
import shutil
import subprocess
from playwright.sync_api import sync_playwright
from invitations import ROOT, local_host

BUILD = """
import assert from 'node:assert/strict';
import {venues} from './engine/second/catalog.js';
import {begin,view,play} from './engine/quiet.js';
import {illustrate} from './engine/fiction/story.js';
import {generate} from './engine/generate.js';
import {replay} from './tests/explorer.js';
const drawings=new Set(),fasteners=new Map(),all=[];
let n=0;
for(const site of venues){
  const starts=new Set();
  for(let i=0;i<12;i++){
    const seed='F123456ABCD-A'+i.toString(36).padStart(3,'0').toUpperCase();
    const s=begin(generate({v:'3',seed,venue:site.id,kinds:['keys','maps','order'],
        level:['gentle','classic','expert'][i%3],length:'short'}));
    const opening=illustrate(s,{game:view(s)});
    starts.add(opening.story.arrival);
    assert(!opening.story.plate&&!opening.story.reveal);
    let wrap=null,caption=null;
    replay(opening.game,a=>illustrate(s,play(s,a)),(a,r)=>{
      if(r.error)return;
      const {game,story}=r;
      if(!game.ending){
        assert(!story?.plate&&!story?.reveal);
        if(game.focus?.sealed&&game.focus.parcel){
          const f=game.focus;
          wrap=f.parcel;
          caption=f.release;
          assert(caption&&caption!=='Open the parcel');
          if(fasteners.has(wrap))assert.equal(fasteners.get(wrap),caption);
          fasteners.set(wrap,caption);
        }
        return;
      }
      const {archive,explanation}=game.ending;
      assert.equal(!!story.plate,!!wrap);
      if(!wrap)return;
      assert.equal(archive.parcel,wrap);
      const {plate,reveal,pages}=story;
      assert.equal(archive.parcel,pages[0].carbon.parcel);
      assert.notEqual(caption,reveal.verb);
      drawings.add(JSON.stringify(plate));
      all.push({case:game.case,story:{plate,reveal,pages:[{carbon:pages[0].carbon}]},
        ending:{explanation,archive:{parcel:wrap}}});
    });
    n++;
  }
  assert.equal(starts.size,12);
}
assert.equal(drawings.size,208);
assert.equal(all.length,1000);
assert.equal(fasteners.size,11);
console.log(JSON.stringify({n,drawings:drawings.size,fasteners:fasteners.size,all}));
"""

FIT = """async ([specimens,source])=>{
  const {unpack}=await import(source);
  const {medallion}=await import(source.replace('desk.js','medallion.js'));
  const sheet=document.querySelector('dialog');
  const art=document.createElement('div');
  const issues=[];
  let count=0,largest=0;
  sheet.className='sheet';
  if(!sheet.open)sheet.showModal();
  for(const row of specimens){
    const id=[row.case.site,row.ending.explanation];
    sheet.innerHTML=unpack(row);
    const body=sheet.querySelector('.sheet-body'),button=sheet.querySelector('[data-do=perform]');
    if(!sheet.querySelector('.intaglio')!==!row.story.reveal.visible)issues.push([id,'drawing']);
    if(button.textContent.trim()!==row.story.reveal.verb||button.clientHeight<40)issues.push([id,'button']);
    for(const el of [sheet,body,...sheet.querySelectorAll('button,.contents,.eyebrow,h2,h3,p')]){
      if(el.scrollWidth>el.clientWidth+1)issues.push([id,el.className,el.scrollWidth-el.clientWidth]);
    }
    largest=Math.max(largest,body.scrollHeight-body.clientHeight);
    if(body.scrollHeight>body.clientHeight+1)issues.push([id,'vertical',body.scrollHeight-body.clientHeight]);
    art.innerHTML=medallion(row.story.plate);
    if(!art.querySelector('svg')||art.querySelectorAll('g path').length!==row.story.plate.length)
      issues.push([id,'plate']);
    count++;
  }
  return {count,largest,issues};
}"""


def check():
    report=json.loads(subprocess.check_output(['node','--input-type=module','-e',BUILD],cwd=ROOT))
    samples=report.pop('all')
    report['physical']=len(samples)
    errors=[]
    engine=os.getenv('BROWSER_ENGINE','chromium')
    with local_host() as url, sync_playwright() as pw:
        executable=os.getenv(engine.upper())
        if engine=='chromium' and not executable:
            executable=shutil.which('chromium') or shutil.which('google-chrome')
        b=getattr(pw,engine).launch(executable_path=executable)
        page=b.new_page(viewport={'width':320,'height':568},reduced_motion='reduce')
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        page.goto(url)
        page.wait_for_selector('.generate')
        source=page.locator('script[type=module]').get_attribute('src').replace('app.js','desk.js')
        page.evaluate("async source=>{await import(source);await document.fonts.ready}",source)
        report['browser']=engine
        for w,h in [(320,568),(390,844),(1366,768)]:
            page.set_viewport_size({'width':w,'height':h})
            result=page.evaluate(FIT,[samples,source])
            report[f'{w}x{h}']=result['count']
            errors.extend(result['issues'])
            print(w,result['count'],'cards, additional scroll',result['largest'],'px, issues',len(result['issues']),flush=True)
        b.close()
    assert not errors, (len(errors),errors[:8])
    if os.getenv('OPENING_REPORT'):
        Path(os.environ['OPENING_REPORT']).write_text(json.dumps(report,indent=2)+'\n')
    print(report)


if __name__=='__main__':
    check()
