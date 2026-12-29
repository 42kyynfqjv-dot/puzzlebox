"""Finish, restart, roll back and reopen a completed third-edition game.

Use only trusted local source trees. Both versions run on the same private
port. No external account, real save or production process is involved.
"""
import os
import shutil
import socket
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect
from browser import Player, errors, requests
from upgrade import ROOT, press, run


def check(previous):
    with socket.socket() as probe:
        probe.bind(('127.0.0.1',0))
        port=probe.getsockname()[1]
    base='http://127.0.0.1:'+str(port)
    cfg=dict(v='3',seed='9055C704B6',kinds=['keys','maps','order'],level='classic',length='regular',venue='radio')
    with TemporaryDirectory() as private, sync_playwright() as p:
        store=Path(private).resolve()
        browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium') or shutil.which('google-chrome'))
        with run(ROOT,port,store):
            visitor=Player(browser,base,(390,844))
            tab=visitor.page
            visitor.press('[name=remember]')
            visitor.select(cfg)
            visitor.visit(cfg)
            final=visitor.game
            assert final['remember'] and 'ending' in final
            expect(tab.locator('.ending')).to_be_visible()
            text=tab.locator('.ending').inner_text()
            picture=tab.locator('.ending .intaglio').inner_html()
            revision=final['revision']
            assert len(list(store.glob('*.pm2')))==1
        print('Six puzzles played and the illustrated ending saved.',flush=True)
        for tree,description in ((ROOT,'Restart'),(previous,'Rollback'),(ROOT,'Re-upgrade')):
            with run(tree,port,store):
                tab.goto(base)
                expect(tab.locator('.generate')).to_be_disabled()
                restored=press(tab,'[data-do=resume]','resume')
                assert restored['game']==final
                assert restored['game']['revision']==revision
                expect(tab.locator('.ending h1')).to_have_text(final['ending']['headline'])
                expect(tab.locator('dialog[open]')).to_have_count(0)
                if tree==ROOT:
                    assert tab.locator('.ending .intaglio').inner_html()==picture
                    assert tab.locator('.ending').inner_text()==text
                    press(tab,'.ending [data-do=story]')
                    expect(tab.locator('.chapter')).to_contain_text(restored['story']['coda'])
                    tab.keyboard.press('Escape')
                print(description,'opened the same completed game at revision',revision,flush=True)
        with run(ROOT,port,store):
            # The open tab also survives a process handoff. An unrelated
            # blank roll must not inherit an ending or a save preference.
            other=press(tab,'[data-do=again]','start')
            assert not other['game']['remember'] and not other['game'].get('ending')
            assert not other['story'].get('plate') and not other['story'].get('reveal')
            assert not other['story']['pages'] and not other['game']['inventory']
            assert other['game']['config']['seed']!=cfg['seed']
            expect(tab.locator('.ending, .intaglio, .coda, dialog[open]')).to_have_count(0)
            expect(tab.locator('.brief .arrival')).to_be_visible()
            assert len(list(store.glob('*.pm2')))==1
        assert not errors and not requests,(errors,requests)
        browser.close()
        print('Next roll started fresh with no private information, ending or artwork carried over.')


if __name__=='__main__':
    if len(sys.argv)!=2:
        raise SystemExit('Pass the path to a trusted previous third-edition checkout.')
    check(Path(sys.argv[1]).resolve())
