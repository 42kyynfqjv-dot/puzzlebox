#!/usr/bin/env python3
"""Typeset the newspaper engravings independently and check their geometry."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
import json
import shutil
import subprocess
import sys

MAKE=r"""
import {diary} from './engine/programme/index.js';
import {venues} from './engine/second/catalog.js';
import {press} from './engine/programme/press.js';
import {woodcut} from './public/woodcut.js';
const book={};
const keys=process.argv.slice(1);
for(const group of (keys.length?keys:new Set(venues.map(v=>v.family)))){
  const script=await import('./engine/programme/prints/'+group+'.js');
  const stamp=press([script.default]);
  book[group]=venues.filter(v=>v.family===group).flatMap(v=>diary(v.id).map(e=>{
    const markup=woodcut(stamp(e.piece));
    return [e.piece,markup];
  }));
}
console.log(JSON.stringify(book));
"""
LAYOUT="""<style>
*{box-sizing:border-box}body{margin:0;padding:0;background:#f4f0e1;display:grid;grid-template-columns:repeat(5,1fr)}
div{display:flex;padding:0 5px;flex-direction:column;align-items:center;text-align:center;border:solid #baac9329 1px;height:125px;justify-content:center}
span{font:15px/1.08 Georgia,serif;display:block;color:#36312b}
svg{width:97px;height:85px}
</style>"""
GEOMETRY="""() => [...document.querySelectorAll('div')].map(div=>{
  const svg=div.querySelector('svg'),name=div.innerText;
  if (!svg||svg.children.length!==3)return {name,failure:'missing'};
  const {x,y,width,height}=svg.getBBox();
  const bounds=[x,y,x+width,y+height];
  const sizes=[...svg.children].map(p=>p.getTotalLength());
  const total=sizes.reduce((a,b)=>a+b,0);
  return {name,bounds,total,empty:sizes.includes(0),width,height};
})"""

def run():
    root=Path(__file__).resolve().parents[1]
    if not (root/'engine').is_dir():
        root=Path.cwd()
    cmd=['node','--input-type=module','-e',MAKE,*sys.argv[1:]]
    sets=json.loads(subprocess.check_output(cmd,cwd=root))
    out=os.getenv('WOODCUT_SHOTS')
    engine=os.getenv('BROWSER_ENGINE','chromium')
    failures=[]
    all_pictures=set()
    with sync_playwright() as p:
        exe=os.getenv(engine.upper()) or (shutil.which('chromium') if engine=='chromium' else None)
        browser=getattr(p,engine).launch(executable_path=exe)
        page=browser.new_page(viewport={'width':1100,'height':1250})
        page.on('console',lambda m: failures.append(m.text[:500]) if m.type=='error' else None)
        page.on('pageerror',lambda m: failures.append(str(m)))
        for family,rows in sets.items():
            assert len(rows)==50
            html=LAYOUT
            for name,art in rows:
                assert art not in all_pictures and art
                all_pictures.add(art)
                html+='<div>'+art+'<span>'+name+'</span></div>'
            page.set_content(html)
            scans=page.evaluate(GEOMETRY)
            assert len(scans)==50
            for s in scans:
                if s.get('failure') or s['empty']:
                    failures.append(s)
                    continue
                x,y,u,v=s['bounds']
                if x<0.5 or y<0.5 or u>63.5 or v>55.5 or s['total']<160 or s['width']<17 or s['height']<17:
                    failures.append(s)
            if out:page.screenshot(path=str(Path(out)/(family+'.png')))
            print(family,len(scans),'shortest linework',round(min(s['total'] for s in scans)))
        browser.close()
    if failures:
        print(*failures[:12],sep='\n')
        raise AssertionError(len(failures))
    print(engine,len(all_pictures),'different woodcuts')
if __name__=='__main__':
    run()
