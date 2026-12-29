"""Two uninterrupted runs from the real picker. Native randomness is left on.
The optional report contains public settings and counts only. Set TOUR_SHOTS
to keep local proof images and brief transcripts of each booking.
"""
import json
import os
import re
import shutil
import subprocess
from pathlib import Path
from urllib.parse import urlsplit,parse_qs
from playwright.sync_api import sync_playwright,expect
from browser import Player, Reading, errors, violations, requests, stats
assert __debug__
root=Path(__file__).resolve().parents[1]
here=Path(os.environ['TOUR_SHOTS']) if os.getenv('TOUR_SHOTS') else None
if here:
    here.mkdir(exist_ok=True,parents=True)

base={'v':'3','kinds':['keys','maps','order'],'length':'regular','level':'classic'}


def run(browser,origin,size,site):
    v=Player(browser,origin,size)
    v.attempted=True
    p=v.page
    p.set_default_timeout(20000)
    fixed=dict(base,venue=site) if site else base
    expect(p.locator('[name=kinds]:checked')).to_have_count(0)
    expect(p.locator('[name=seed]')).to_have_value('')
    v.select(fixed)
    seen=set()
    visits=[]
    shows=[]
    samples=[]
    rules=[]
    paths=[]
    complete=None
    last=None
    stats0=stats.copy()
    for j in range(8):
        if j:
            r=v.exchange('.ending [data-do=again]','start')
            v.game=r['game']
            v.reading=Reading(r)
            expect(p.locator('.brief .arrival')).to_have_text(v.reading.role)
            v.check('room')
            assert complete not in p.locator('body').inner_text()
            v.press('.brief [data-do=story]')
            expect(p.locator('.chapter .passage')).to_have_count(0)
            v.close()
        g=v.game;config=g['config'];seed=config['seed'];book=v.reading.start
        assert not book['pages'] and 'coda' not in book and 'reveal' not in book and 'plate' not in book
        assert not g['remember'] and config.get('venue')==site
        assert re.fullmatch(('F' if site else 'A')+r'[0-9A-F]{10}-[0-9A-Z]{4}',seed)
        if j:assert seed[-4]==visits[-1]['seed'][-4] and int(seed[-3:],36)%3900==(int(visits[-1]['seed'][-3:],36)+1)%3900
        if site:assert g['case']['site']==site
        assert int(seed[-3:],36)//3900==2
        role=book['arrival']
        expect(p.locator('.clipping')).to_have_count(0)
        if here and site:
            if j<3:p.screenshot(path=here/('start-'+str(j)+'.png'),full_page=True)
        assert role not in seen
        seen.add(role)
        v.visit(fixed)
        assert not v.calls['hint']
        cut=v.reading.cutting
        if cut:
            assert cut['caption'] not in shows[-4:]
            assert cut['text'] in p.locator('.ending').inner_text()
            proof=p.locator('.ending .clipping .woodcut')
            expect(proof).to_be_visible()
            assert proof.locator('path').count()==3 and proof.bounding_box()['width']>=61
            prefix='fixed' if site else 'auto'
            if here:p.locator('.ending .clipping').screenshot(path=here/(prefix+'-article-'+str(j)+'.png'))
            if here and site and len(samples)<3:
                p.screenshot(path=here/('end-'+str(j)+'.png'),full_page=True)
            samples.append(dict(seed=seed,title=g['case']['title'],opening=role,scene=v.reading.scene,clipping={k:cut[k] for k in ('headline','caption','text')}))
        shows.append(cut and cut['caption'])
        assert len(v.order)==6
        pack=set(v.order)
        assert len(pack)==6 and (not rules or not rules[-1].intersection(pack))
        rules.append(pack)
        complete=p.locator('.ending .coda').inner_text().strip()
        assert complete and 'undefined' not in complete.lower()
        v.press('.ending [data-do=share]')
        share=p.locator('#share-url').input_value()
        v.close()
        x=urlsplit(share)
        assert share.startswith(origin+'/?v=3') and not x.fragment
        params=parse_qs(x.query)
        assert set(params)==set(config) and params['seed']==[seed]
        assert params.get('venue')==([site] if site else None)
        assert 'token' not in share
        paths.append(share)
        if j==0:first=(g,book)
        if last:assert last!=g['case']['title']
        last=g['case']['title']
        visits.append(dict(seed=seed,venue=g['case']['venue'],title=last,total=len(v.order),object=shows[-1]))
        print('Pinned' if site else 'Automatic',j+1,g['case']['venue'],last,flush=True)
    if site:
        assert len(samples)>=6 and len(set(shows)-{None})>=4,shows
    assert len(set(row['clipping']['text'] for row in samples))==len(samples)
    assert len(set(g['title'] for g in visits))>=7
    if here:(here/('fixed-readings.json' if site else 'auto-readings.json')).write_text(json.dumps(samples,indent=2,ensure_ascii=False))
    assert len(set(paths))==8
    assert len(set(r['venue'] for r in visits))==(1 if site else 8)
    p.goto(paths[0])
    expect(p.locator('#invitation h1')).to_have_text(first[0]['case']['title'])
    fresh=v.exchange('#invitation .generate','start')
    assert fresh['game']['config']==first[0]['config'] and fresh['story']==first[1]
    assert not fresh['game']['inventory'] and fresh['game']['revision']==0
    assert 'focus' not in fresh['game'] and 'ending' not in fresh['game']
    expect(p.locator('.brief .arrival')).to_have_text(first[1]['arrival'])
    assert not errors and not violations and not requests
    p.context.close()
    return dict(viewport=size,pin=site,settings=fixed,completed=visits,uniqueRoles=len(seen),noAdjacentRuleOverlap=True,hints=0,solved=v.calls['try'],initialLinkReopened=True,controls=stats['controls']-stats0['controls'],textChecks=stats['text checks']-stats0['text checks'])

host=subprocess.Popen(['node','tests/replay-host.js'],cwd=root,stdin=subprocess.PIPE,stdout=subprocess.PIPE)
try:
    address='http://127.0.0.1:'+str(int(host.stdout.readline()))
    with sync_playwright() as pw:
        engine=os.getenv("BROWSER_ENGINE","chromium")
        exe=os.getenv(engine.upper()) or (shutil.which('chromium') if engine=='chromium' else None)
        browser=getattr(pw,engine).launch(executable_path=exe)
        batches=[run(browser,address,size,site) for size,site in [((1180,760),None),((390,844),'radio')]]
        browser.close()
        assert not errors and not requests and not violations
        assert stats['story endings']==16 and all(p['solved']==48 for p in batches)
        print('Sixteen fresh games completed, 96 puzzles. Two oldest links recovered a clean first page.',flush=True)
        if os.getenv('TOUR_REPORT'):Path(os.environ['TOUR_REPORT']).write_text(json.dumps(batches,ensure_ascii=False,indent=2)+'\n')
finally:
    host.stdin.close()
    assert not host.wait(timeout=20)
