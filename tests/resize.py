"""Load a running local game and check rotation and changes in viewport size."""
from playwright.sync_api import sync_playwright, expect
import os
import shutil
import sys
url=sys.argv[1].rstrip('/') if len(sys.argv)>1 else 'http://127.0.0.1:3000'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium') or shutil.which('google-chrome'))
    page=b.new_page(viewport={'width':360,'height':740},is_mobile=True,has_touch=True)
    page.set_default_timeout(6000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto(url+'/')
    page.locator('[data-do=all]').tap()
    page.locator('.seed-button').tap()
    page.locator('#seed').fill('ORIENTATION')
    page.locator('#generate').tap()
    page.locator('.briefing button').tap()
    checks=0
    for w,h in [(320,568),(360,640),(375,667),(430,932),(568,320),(740,360),(844,390),(768,1024),(1024,768),(1440,900),(1920,1080),(390,844)]:
        page.set_viewport_size({'width':w,'height':h})
        def fits(what):
            global checks
            item=page.evaluate('''()=>{
              let sheet=document.querySelector('dialog[open] .sheet-body')
              return {
               overflow:document.documentElement.scrollWidth-innerWidth,
               above:sheet?sheet.getBoundingClientRect().top:0,
               sheet:sheet?sheet.scrollWidth-sheet.clientWidth:0,
               min:sheet?sheet.clientHeight:999
              }
            }''')
            if item['overflow']>1 or item['sheet']>1 or item['above']<-1 or item['min']<110:
               errors.append((what,w,h,item))
            checks+=1
        fits('room')
        page.locator('.spot-row').first.tap()
        fits('object')
        page.locator('dialog [aria-label=Close]').tap()
        page.locator('.dock [data-do=rooms]').tap()
        fits('map')
        page.locator('dialog [aria-label=Close]').tap()
        page.locator('.dock [data-do=journal]').tap()
        fits('journal')
        page.locator('dialog [aria-label=Close]').tap()
        page.locator('.dock [data-do=bag]').tap()
        fits('bag')
        page.locator('dialog [aria-label=Close]').tap()
        page.locator('.head-tools [data-do=share]').tap()
        fits('share')
        page.locator('dialog [aria-label=Close]').tap()
    print(checks,'dynamic resize checks.',len(errors),'findings',errors)
    b.close()
    assert checks==72 and not errors,errors
