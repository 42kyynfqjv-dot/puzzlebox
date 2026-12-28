#!/usr/bin/env python3
"""Fit the new illustrated prints at several scale factors in a local browser.

These are type specimens, not cases. The end-to-end player in browser.py
checks actual delivery, words on the page and interaction through the server.
"""
from pathlib import Path
import json
import os
import shutil
import subprocess
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
ENGINE=os.getenv('BROWSER_ENGINE','chromium')
DEST=os.getenv('PRINT_SHOTS')
MAKE="""
import {example} from './tests/craft.js';
import {readField} from './engine/third/read.js';
import {fieldFace} from './engine/third/tables.js';
const samples=[];
for(const kind of process.argv[1].split(',')){
  const exportName=kind==='keys'?'keyshop':kind;
  const builders=(await import('./engine/third/'+exportName+'.js'))[exportName];
  for(const [mode,make] of Object.entries(builders)){
    for(let d=0;d<3;d++){
      const {full:{kind:family,title,prompt,...board}}=example(kind,mode,make,readField,d,3);
      samples.push({name:fieldFace(mode)[1],board,d});
    }
  }
}
console.log(JSON.stringify(samples))
"""
RENDER=r"""async ({sample,adjust})=>{
  const {puzzle,fresh,choose,evidence}=await import('/props.js');
  const {board,d,name}=sample,el=document.querySelector('dialog'),state=fresh(board);
  const draw=()=>{el.innerHTML=puzzle({},sample,state);};
  el.className='sheet large';
  if(adjust==='bag'){
    el.innerHTML='<div class="sheet-body">'+evidence({facts:board.facts,measure:board})+'</div>';
    const details=el.querySelector('details');
    if(details)details.open=true;
  }else{
    if(adjust){
      for(let j=0;j<Math.min(board.count||2,board.options.length);j++)choose(board,state,j);
      Object.assign(state,{describe:true,covered:true,flipped:true,rotation:1,offset:1});
    }
    draw();
  }
  if(!el.open)el.showModal();
  await document.fonts.ready;
  el.querySelector('.sheet-body').scrollTop=0;
  const errors=[];
  const body=el.querySelector('.sheet-body');
  const width=body.clientWidth;
  if(el.scrollWidth>el.clientWidth+1||body.scrollWidth>width+1)errors.push('box '+width+' / '+body.scrollWidth);
  for(const c of el.querySelectorAll('button,.fact,.plate-label,.print-line,.proof-window,.ink-caption,.sheet-head h2')){
    if(!c.clientWidth)continue;
    if(c.scrollWidth>c.clientWidth+1)errors.push('overflow '+c.className+' '+c.clientWidth+' / '+c.scrollWidth);
    if(c.matches('[data-do=pick]')&&Math.min(c.clientWidth,c.clientHeight)<32)errors.push('tiny '+c.clientWidth+' / '+c.clientHeight);
  }
  const scan=el.innerText;
  if(/NaN|undefined|Infinity|\[object |look around|where to look|go to the/i.test(scan))errors.push('inappropriate text');
  for(const g of el.querySelectorAll('.ink-figure')){
    if(g.clientWidth>width)errors.push('figure '+g.clientWidth+' / '+width);
  }
  return [errors,body.scrollHeight,body.clientHeight]
}"""
def main():
    cmd=['node','--input-type=module','-e',MAKE,os.getenv('PRINT_FAMILIES','keys,objects,paper,logic,maps,order,words,numbers')]
    examples=json.loads(subprocess.check_output(cmd,cwd=ROOT))
    host=subprocess.Popen(['node','tests/replay-host.js'],cwd=ROOT,stdin=subprocess.PIPE,stdout=subprocess.PIPE)
    origin='http://127.0.0.1:'+str(int(host.stdout.readline()))
    problems=[]
    sizes=[(320,667),(390,844),(1366,820)]
    count=0
    try:
        with sync_playwright() as p:
            path=os.environ.get(ENGINE.upper()) or (shutil.which('chromium') if ENGINE=='chromium' else None)
            browser=getattr(p,ENGINE).launch(executable_path=path)
            page=browser.new_page(reduced_motion='reduce')
            page.goto(origin)
            page.wait_for_selector('.pick')
            for w,h in sizes:
                page.set_viewport_size(dict(width=w,height=h))
                for s in examples:
                    mode=s['board']['mode']
                    if w==390 and s['d']!=2:continue
                    for adjust in [False,True,'bag']:
                        if w==390 and adjust:continue
                        errors,total,available=page.evaluate(RENDER,dict(sample=s,adjust=adjust))
                        count+=1
                        if errors:problems.append((mode,s['d'],w,adjust,errors[:3]))
                        if DEST and (errors or w==390 or (s['d']==2 and w>400 and not adjust)):
                            file=Path(DEST)/f"{mode}-{w}-{s['d']}-{adjust}.png"
                            page.screenshot(path=str(file),timeout=12000)
                        if w==390 and total>available*1.9:print('long',mode,total,available)
                print('width',w,'checked',count,'failures',len(problems),flush=True)
            browser.close()
    finally:
        host.stdin.close()
        host.wait(timeout=8)
    if problems:
        print(*problems[:30],sep='\n')
        raise AssertionError(len(problems))
if __name__=='__main__':
    main()
