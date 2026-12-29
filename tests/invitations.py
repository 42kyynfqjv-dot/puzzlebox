"""Replay guest invitations on the isolated loopback test host."""
from contextlib import contextmanager
import json
import os
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory
from urllib.parse import urlencode
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
DISPLAYS = [(320,568),(390,844),(1366,768),(768,1024),(360,740),(412,915)]
TYPES = 'keys objects paper logic maps order words numbers'.split()


@contextmanager
def local_host():
    with TemporaryDirectory() as storage:
        host = subprocess.Popen(['node','tests/replay-host.js'],cwd=ROOT,stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,env={**os.environ,'TEST_SAVES':storage})
        try:
            yield 'http://127.0.0.1:' + str(int(host.stdout.readline()))
        finally:
            host.stdin.close()
            host.wait(timeout=10)


def check(browser,url):
    sites = browser.new_context()
    venues = sites.request.get(url+'/api/atlas').json()['venues']
    sites.close()
    assert len(venues)==100
    errors,external,stamps,started = [],[],set(),set()
    report = []
    for i,venue in enumerate(venues):
        w,h = DISPLAYS[i%len(DISPLAYS)]
        phone = w<600
        page = browser.new_page(viewport={'width':w,'height':h},has_touch=phone,is_mobile=phone,reduced_motion='reduce')
        page.set_default_timeout(5500)
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        starts = []
        def watch(request):
            if request.url==url+'/api/start':
                starts.append(request.post_data_json)
            if not request.url.startswith(url+'/'):
                external.append(request.url)
        page.on('request',watch)
        case = dict(v='3',seed=f'GUEST-{i}',kinds='.'.join(TYPES if i%5==0 else [TYPES[i%8]]),
                    level=['classic','gentle','expert'][(i//3)%3],length=['regular','short','long'][i%3],venue=venue['id'])
        link = url+'/?'+urlencode(case)
        with page.expect_response(url+'/api/invitation') as invitation:
            page.goto(link)
        cover = invitation.value.json()
        assert set(cover)=={'title','date','hook','site','venue'} and cover['site']==venue['id']
        expect(page.locator('#invitation h1')).to_have_text(cover['title'])
        expect(page.locator('#invitation .sender')).to_have_text(venue['name'])
        expect(page.locator('#invitation .billing p')).to_have_text(cover['hook'])
        expect(page.locator('[name=remember]')).not_to_be_checked()
        assert not starts
        page.evaluate('document.fonts.ready')
        bottom,wide,stamp,length = page.evaluate("""() => {
            const stamp = document.querySelector('.postmark path')
            return [document.querySelector('.generate').getBoundingClientRect().bottom,
                document.scrollingElement.scrollWidth, stamp.getAttribute('d'), stamp.getTotalLength()]
        }""")
        assert wide==w and length>30 and stamp not in stamps, (venue,w,wide,length)
        stamps.add(stamp)
        if h>=740:
            assert bottom<=h, (venue,bottom,h)
        report.append(dict(id=venue['id'],screen=[w,h],button_bottom=round(bottom)))
        if i==1:
            page.locator('[name=remember]').check()
            page.locator('[data-do=customise]').tap()
            expect(page.locator('[name=remember]')).to_be_checked()
            expect(page.locator('[name=seed]')).to_have_value(case['seed'])
            expect(page.locator('[name=kinds]:checked')).to_have_count(1)
            expect(page.locator('[name=venue]')).to_have_value(venue['id'])
            page.locator('.shared [data-do=home]').tap()
            expect(page.locator('[name=kinds]:checked')).to_have_count(0)
            expect(page.locator('.generate')).to_be_disabled()
            expect(page.locator('[name=remember]')).not_to_be_checked()
            assert page.url==url+'/' and not starts
            page.goto(link)
        with page.expect_response(url+'/api/start') as start:
            play = page.get_by_role('button',name='Play this case')
            if phone:
                play.tap()
            else:
                play.focus()
                play.press('Enter')
        game = start.value.json()['game']
        assert not starts[0]['remember'] and len(starts)==1 and not game.get('remember')
        assert game['revision']==0 and not game['inventory']
        assert all(game['case'][key]==cover[key] for key in ('title','venue','site','date'))
        assert all(game['config'][key]==value for key,value in case.items() if key!='kinds')
        assert set(game['config']['kinds'])==set(case['kinds'].split('.'))
        expect(page.locator('.brief')).to_contain_text(cover['title'])
        started.add(venue['id'])
        page.context.close()
    # Invalid links never silently start another edition. A missing or
    # overloaded invitation endpoint retains the complete playable settings.
    page = browser.new_page()
    page.on('pageerror',lambda error:errors.append(str(error)))
    requests = []
    page.on('request',lambda r:requests.append(r.url))
    for extra in ('&v=1','&seed=OTHER','&kinds=order','&venue=mill','&level=expert','&length=short'):
        page.goto(link+extra)
        expect(page.locator('#error')).to_contain_text('incomplete')
        expect(page.locator('.generate')).to_be_disabled()
        expect(page.locator('[name=kinds]:checked')).to_have_count(0)
        assert url+'/api/invitation' not in requests and url+'/api/start' not in requests
    for code in (404,429,503):
        page.route('**/api/invitation',lambda route:route.fulfill(status=code,json={'error':'Unavailable'}))
        page.goto(link)
        expect(page.locator('#generator .shared')).to_contain_text(case['seed'])
        with page.expect_response(url+'/api/start') as start:
            page.locator('#generator .generate').click()
        assert start.value.json()['game']['config']==game['config']
        page.unroute('**/api/invitation')
    page.context.close()
    assert not errors and not external, (errors,external)
    assert len(stamps)==len(started)==100
    print('100 illustrated invitations opened and played. Six conflicting links rejected. Three preview failures recovered.')
    return dict(links=report,stamps=len(stamps),starts=len(started),conflicts=6,fallbacks=3,third_party=external,errors=errors)


if __name__=='__main__':
    with local_host() as url, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium') or shutil.which('google-chrome'))
        report = check(browser,url)
        if os.getenv('INVITATION_REPORT'):
            Path(os.environ['INVITATION_REPORT']).write_text(json.dumps(report,indent=2)+'\n')
        browser.close()
