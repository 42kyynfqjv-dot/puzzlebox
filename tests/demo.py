"""Recorded phone gestures on the printed JUNE clues. Spoilers for edition one.

Uses only the visible game. There is no solver, page-state or API access.
Run with no arguments for an isolated loopback server, or pass your local URL.
"""
import os
import re
import shutil
import subprocess
import sys
from contextlib import contextmanager
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
JUNE = '/?v=1&seed=JUNE&kinds=keys.objects.paper.logic.maps.order&level=classic&length=regular'
shots = os.getenv('CAPTURES')


@contextmanager
def server():
    if len(sys.argv) > 1:
        address = urlparse(sys.argv[1])
        if address.hostname not in ('127.0.0.1','localhost','::1') or address.scheme not in ('http','https'):
            raise ValueError('Use the local game URL or omit the address.')
        yield sys.argv[1].rstrip('/')
        return
    host = subprocess.Popen(['node','tests/replay-host.js'], cwd=ROOT, stdin=subprocess.PIPE,
                            stdout=subprocess.PIPE, env={**os.environ,'TEST_SAVES':''})
    try:
        yield 'http://127.0.0.1:' + str(int(host.stdout.readline()))
    finally:
        host.stdin.close()
        host.wait(timeout=10)


def play(page, url):
    def record(name):
        if shots:
            page.screenshot(path=Path(shots)/(name+'.png'))

    page.goto(url+'/')
    expect(page.locator('.generate')).to_be_disabled()
    expect(page.locator('[name=kinds]:checked')).to_have_count(0)
    record('picker')
    page.goto(url+JUNE)
    expect(page.locator('#invitation h1')).to_have_text('The Little Brass Bird')
    record('invitation')
    page.get_by_role('button',name='Play this case').tap()
    expect(page.locator('.brief')).to_contain_text('You look after the costumes.')
    expect(page.locator('.location h1')).to_have_text('Box Office')
    record('box-office')
    sheet = page.locator('dialog[open]')

    def tap(name):
        sheet.get_by_role('button',name=name,exact=True).tap()

    def visit(room):
        page.locator('.dock').get_by_role('button',name='Rooms').tap()
        sheet.get_by_role('button',name=re.compile('^'+room)).tap()
        expect(page.locator('.location h1')).to_have_text(room)

    def inspect(name):
        page.locator('.objects').get_by_role('button',name=name).tap()
        expect(sheet.locator('h2')).to_have_text(name)

    def collect():
        take = sheet.locator('[data-do=take]')
        expect(take.first).to_be_visible()
        while take.count():
            n = take.count()
            take.first.tap()
            expect(take).to_have_count(n-1)
        if sheet.count():
            tap('Close')

    def match(*items):
        for item in items:
            tap('Bag')
            sheet.locator('[data-do=read]').filter(has_text=item).first.tap()
            tap('Try here')

    def choose(*names):
        for name in names:
            sheet.locator('[data-do=pick]').filter(has_text=re.compile('^'+name)).tap()

    inspect('Folded sheet')
    collect()
    inspect('Narrow drawers')
    choose('Wren','Gull','Oak')
    tap('Open drawers')
    collect()
    inspect('Plan chest')
    choose('D3')
    tap('Slide panel')
    collect()
    visit('Prop Store')
    inspect('Card mount')
    match('Postcard fragments','Postcard fragments')
    choose('A','R','U','J')
    record('mended-card')
    tap('Turn it over')
    collect()
    inspect('Folding frame')
    match('Workshop slip','Workshop slip')
    choose('Lift the handle','Release the strap','Undo the clasps','Raise the cover')
    tap('Work mechanism')
    collect()
    visit('Upper Lobby')
    inspect('Bookends')
    match('Ink sketch')
    choose('Alder','Clover','Moss','Hazel','Pear','Ash','Alder','Pear')
    tap('Lift pair')
    collect()
    visit('Rehearsal Hall')
    inspect('Locker doors')
    match('Carbon slip','Carbon slip')
    choose('Alpine')
    tap('Open locker')
    tap('Open the file')
    expect(page.locator('.ending h1')).to_have_text('Oriole pin recovered')
    expect(page.locator('.ending')).to_contain_text('two generations whisper the opening line')
    record('closed')


if __name__=='__main__':
    with server() as url, sync_playwright() as p:
        chromium = os.getenv('CHROMIUM') or shutil.which('chromium') or shutil.which('google-chrome')
        browser = p.chromium.launch(executable_path=chromium)
        page = browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce')
        page.set_default_timeout(6000)
        errors = []
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        try:
            play(page,url)
            assert not errors, errors
            print('JUNE finished on a 390 × 844 touch viewport, six puzzles, no hints or console errors.')
        except Exception:
            if shots:
                page.screenshot(path=Path(shots)/'stopped.png')
            raise
        finally:
            browser.close()
