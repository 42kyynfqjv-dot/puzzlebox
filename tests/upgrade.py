"""Staging only. Supply the extracted old tree as the first argument.

Each process runs the real production entry point on the same private test
port. The temporary directory and the isolated browser profile are discarded.
No live origin, host save directory or real browser identity is accepted.
"""
import os
from pathlib import Path
import shutil
import socket
import subprocess
import sys
import tempfile
from contextlib import contextmanager
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
CONFIG = dict(v='2', seed='9055C704B6', kinds=['keys','maps','order'],
              level='classic', length='regular')
LINK = '/?v=2&seed=9055C704B6&kinds=keys.maps.order&level=classic&length=regular'


@contextmanager
def run(tree, port, directory):
    assert (tree/'server.js').is_file()
    env = {k:os.environ[k] for k in ('PATH', 'HOME') if k in os.environ}
    env.update(HOST='127.0.0.1', PORT=str(port), SAVE_DIR=str(directory), NODE_ENV='production')
    child = subprocess.Popen(['node', '--max-old-space-size=256', 'server.js'], cwd=tree,
                             env=env, stdout=subprocess.PIPE, text=True)
    try:
        assert child.stdout.readline().strip().endswith('127.0.0.1:'+str(port))
        yield
    finally:
        child.terminate()
        child.wait(timeout=10)


def press(page, selector, command=None):
    page.locator('#app[aria-busy=true]').wait_for(state='detached')
    element = page.locator(selector).last
    if not command:
        element.tap()
        return
    endpoint = '/api/'+('start' if command=='start' else 'play')
    with page.expect_response(lambda r:r.url.endswith(endpoint)) as event:
        element.tap()
    response = event.value
    assert response.ok, (command, response.status)
    if command!='start':
        assert response.request.post_data_json['cmd']==command
    page.locator('#app[aria-busy=true]').wait_for(state='detached')
    return response.json()


def extract(result):
    game = result['game']
    assert game['remember'] and game['config']==CONFIG
    assert game['case']['venue']=='Whitebrook Paper Mill'
    assert game['location']==1 and game['rooms'][1]['name']=='Mill Kitchen'
    focus = game['focus']
    assert focus['id']=='x466' and focus['board']['mode']=='split'
    assert [a['id'] for a in game['inventory']]==['x967']
    return {k:game[k] for k in ('config','location','rooms','revision','case','spots')} | {
        'inventory':[a['id'] for a in game['inventory']],
        'bench':{k:focus['board'][k] for k in ('mode','selection','facts','options')}
    }


def verify(previous):
    supports_v3=(previous/'engine'/'third'/'deal.js').is_file()
    def has_book(tree):
        return (tree/'engine'/'fiction'/'story.js').is_file()

    def check_book(value, tree, role, count):
        if not has_book(tree):
            assert 'story' not in value
            return
        book=value['story']
        assert role in book['arrival'] and 'coda' not in book
        assert len(book['pages'])==count
        if count:
            assert len({q['id'] for q in book['pages']})==count
            assert book['pages'][0]['note']['words']
    with socket.socket() as probe:
        probe.bind(('127.0.0.1',0))
        port = probe.getsockname()[1]
    base = 'http://127.0.0.1:'+str(port)
    with tempfile.TemporaryDirectory() as temp, sync_playwright() as pw:
        storage = Path(temp).resolve()
        chromium = os.getenv('CHROMIUM') or shutil.which('chromium') or shutil.which('google-chrome')
        browser = pw.chromium.launch(executable_path=chromium)
        context = browser.new_context(viewport={'width':390,'height':844}, has_touch=True, reduced_motion='reduce')
        errors = []
        def launch(link=''):
            tab=context.new_page()
            tab.set_default_timeout(8000)
            tab.on('pageerror',lambda e:errors.append(str(e)))
            tab.goto(base+link)
            tab.locator('.generate').wait_for()
            return tab
        with run(previous,port,storage):
            ordinary=context.request.post(base+'/api/start',data=CONFIG).json()
            assert not ordinary['game']['remember']
            p=launch(LINK)
            expect(p.locator('input[name=remember]')).not_to_be_checked()
            press(p,'input[name=remember]')
            started=press(p,'.generate','start')
            assert started['game']['remember']
            assert p.evaluate("localStorage.getItem('puzzle:bookmark')")==started['token']
            press(p,'.objects [data-id="x457"]','inspect')
            for i in [4,1,2,0]:
                press(p,f'[data-do=pick][data-index="{i}"]')
            assert press(p,'[data-do=submit]','try')['event']['type']=='opened'
            for item in ('x896','x967'):
                press(p,f'[data-do=take][data-id="{item}"]','take')
            press(p,'dialog [data-do=close]','back')
            press(p,'.dock [data-do=map]')
            press(p,'[data-do=go][data-id="1"]','go')
            press(p,'.objects [data-id="x466"]','inspect')
            press(p,'dialog [data-do=bag]')
            press(p,'[data-do=read][data-id="x896"]','read')
            baseline=extract(press(p,'[data-do=place]','place'))
            p.close()
            assert any(f.is_file() for f in storage.iterdir())
            print('Baseline recorded. One solved fitting, mounted evidence and one item in the bag.',flush=True)
        for label,tree in [('candidate',ROOT),('rollback',previous),('candidate again',ROOT)]:
            with run(tree,port,storage):
                p=launch()
                assert not p.evaluate("sessionStorage.getItem('puzzle:tab')")
                assert p.evaluate("localStorage.getItem('puzzle:bookmark')")==started['token']
                result=press(p,'[data-do=resume]','resume')
                assert extract(result)==baseline
                check_book(result,tree,'secretary’s new assistant',1)
                board=result['game']['focus']['board']
                if tree!=previous:
                    assert 'inscription' in board
                expect(p.locator('.prop-split')).to_be_visible()
                assert context.request.post(base+'/api/play',headers={'x-case-token':ordinary['token']},
                    data={'cmd':'resume'}).status==404
                # Read the journal through the running client. Every read also
                # commits a new revision for the following executable to open.
                history=press(p,'dialog [data-do=journal]','journal')
                assert len(history['event']['leaves'])==1
                assert history.get('story')==result.get('story')
                assert history['event']['leaves'][0]['place']=='Sample Hall'
                baseline['revision']+=1
                assert extract(history)==baseline
                if label=='candidate again':
                    press(p,'dialog [data-do=close]')
                    for i in (2,3):
                        press(p,f'[data-do=pick][data-index="{i}"]')
                    assert press(p,'[data-do=submit]','try')['event']['type']=='opened'
                p.close()
                print(label,'restored same v2 game, bench, room, inventory and journal. Revision',baseline['revision'],flush=True)
        # Keep both generations on the same device. Use the actual entry
        # point and a second set of game actions, not a handcrafted save file.
        link='/?v=3&seed=DEW-SALT&kinds=keys.maps.order&level=classic&length=short'
        source=previous if supports_v3 else ROOT
        with run(source,port,storage):
            p=launch(link)
            expect(p.locator('input[name=remember]')).not_to_be_checked()
            press(p,'input[name=remember]')
            new=press(p,'.generate','start')
            check_book(new,source,'You teach model building',0)
            assert new['game']['config']['v']=='3' and new['game']['remember']
            assert p.evaluate("localStorage.getItem('puzzle:bookmark:3')")==new['token']
            assert p.evaluate("localStorage.getItem('puzzle:bookmark')")==started['token']
            press(p,'.objects [data-id="x323"]','inspect')
            press(p,'[data-do=pick][data-index="2"]')
            assert press(p,'[data-do=submit]','try')['event']['type']=='opened'
            press(p,'[data-do=take][data-id="x596"]','take')
            press(p,'dialog [data-do=close]','back')
            press(p,'.dock [data-do=map]')
            press(p,'[data-do=go][data-id="1"]','go')
            frozen=press(p,'.objects [data-id="x733"]','inspect')['game']
            assert frozen['rooms'][frozen['location']]['name']=='Crew Canteen'
            assert frozen['inventory'][0]['id']=='x596' and frozen['focus']['name']=='Turning rack'
            archived={f.name:f.read_bytes() for f in storage.glob('*.pm2')}
            assert len(archived)==2
            p.close()
        def reopen(tree=ROOT):
            p=launch()
            press(p,'[data-do=resume]')
            expect(p.locator('dialog [data-do=continue-case]')).to_have_count(2)
            assert new['token'] not in p.content() and started['token'] not in p.content()
            restored=press(p,'[data-do=continue-case][data-index="0"]','resume')
            assert restored['game']==frozen
            check_book(restored,tree,'You teach model building',1)
            expect(p.locator('#sheet-title')).to_have_text('Turning rack')
            return p
        with run(ROOT,port,storage):
            active=reopen()
            print('New v3 process restored an entire game including the solved light table and current inspection.')
        with run(previous,port,storage):
            if supports_v3:
                # An already open candidate tab can continue against the
                # prior process. Verify its write again in a fresh old tab.
                assert {f.name:f.read_bytes() for f in storage.glob('*.pm2')}==archived
                press(active,'dialog [data-do=bag]')
                saved=press(active,'[data-do=read][data-id="x596"]','read')
                assert 'story' not in saved and saved['event']['paper']['id']=='x596'
                frozen['revision']+=1
                assert saved['game']==frozen
                active.close()
                p=reopen(previous)
                assert p.evaluate("localStorage.getItem('puzzle:bookmark:3')")==new['token']
                assert p.evaluate("localStorage.getItem('puzzle:bookmark')")==started['token']
                p.close()
                print('Earlier v3 server accepted a move from the open candidate tab and restored both bookmarks.')
            else:
                # A still-open tab can send its next move just as the service
                # rolls back. An older server must not erase the newer bookmark.
                with active.expect_response(lambda r:r.url.endswith('/api/play')) as event:
                    press(active,'dialog [data-do=close]')
                assert event.value.status==404
                expect(active.locator('dialog .notice')).to_contain_text('temporarily unavailable')
                assert active.evaluate("localStorage.getItem('puzzle:bookmark:3')")==new['token']
                active.close()
                p=launch()
                assert press(p,'[data-do=resume]','resume')['game']['config']==CONFIG
                assert p.evaluate("localStorage.getItem('puzzle:bookmark:3')")==new['token']
                assert {f.name:f.read_bytes() for f in storage.glob('*.pm2')}==archived
                p.close()
                print('Rollback read the earlier game. Both stored records and the v3 bookmark stayed intact.')
        with run(ROOT,port,storage):
            p=reopen()
            press(p,'dialog [data-do=bag]')
            press(p,'[data-do=read][data-id="x596"]','read')
            press(p,'[data-do=place]','place')
            press(p,'[data-do=pick][data-index="1"]')
            assert press(p,'[data-do=submit]','try')['event']['type']=='opened'
            history=press(p,'dialog [data-do=journal]','journal')
            assert len(history['event']['leaves'])==2
            check_book(history,ROOT,'You teach model building',2)
            assert all(leaf['quote'].startswith(page['note']['words'])
                       for leaf,page in zip(history['event']['leaves'],history['story']['pages'])
                       if 'note' in page)
            assert any('pencil dot' in leaf['quote'] for leaf in history['event']['leaves'])
            print('Re-upgrade restored v3 unchanged. Played a second puzzle and read both entries.')
            p.close()
        assert not errors, errors
        browser.close()
        print('Upgrade, rollback, re-upgrade and further play verified. Ordinary save expired.')


if __name__=='__main__':
    if len(sys.argv)!=2:
        sys.exit('Usage: python3 tests/upgrade.py PATH_TO_OLD_TREE')
    verify(Path(sys.argv[1]).resolve())
