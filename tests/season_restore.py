"""Stage a remembered new booking across a rollback and a second upgrade.

All three processes use a private temporary save directory and the same
ephemeral loopback port. No deployed origin or existing profile is accepted.
"""
import os
import shutil
import socket
import sys
from contextlib import ExitStack
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright, expect
from browser import Player, errors, requests
from upgrade import run, press, ROOT

CASES=[
    ('F9AED2095C7-26JL','radio','Painted station clock'),
    ('A0DDBF52501-V85Y',None,'Carved buffet clock'),
    ('F273769E077-97FT','radio','Oak wind machine')]


def physical(g):
    assert g['remember']
    focus=g['focus']
    return (g['config'],g['rooms'],g['location'],g['inventory'],focus['id'],focus['board'])


class Handover(Player):
    def resume_at(self,tree):
        self.switch(tree)
        self.page.goto(self.url)
        expect(self.page.locator('[name=remember]')).not_to_be_checked()
        value=press(self.page,'[data-do=resume]','resume')
        assert value['game']['remember']
        assert self.bookmark==self.page.evaluate("localStorage.getItem('puzzle:bookmark:3')")
        assert self.bookmark not in self.page.content()
        return value

    def act(self,cmd,**data):
        event=super().act(cmd,**data)
        g=self.game
        if (self.switched or cmd!='place' or not self.completed or not g['inventory'] or
                not g['location'] or not g.get('focus',{}).get('board')):
            return event
        self.switched=True
        expected=physical(g)
        token=self.bookmark=self.page.evaluate("localStorage.getItem('puzzle:bookmark:3')")
        assert token
        current=self.resume_at(ROOT)
        assert current['game']==g and current['story']['pages']==self.reading.pages
        old=self.resume_at(self.previous)
        assert physical(old['game'])==expected and old['game']['revision']==g['revision']
        assert old['game']['case']['title']!=g['case']['title']
        action=press(self.page,'dialog [data-do=journal]','journal')
        assert physical(action['game'])==expected
        assert len(action['event']['leaves'])==len(self.completed)
        assert action['game']['revision']==g['revision']+1
        resumed=self.resume_at(ROOT)
        assert resumed['game']==dict(g,revision=g['revision']+1)
        assert resumed['story']==current['story']
        self.game=resumed['game']
        expect(self.page.locator('.prop-'+g['focus']['board']['mode'])).to_be_visible()
        print(g['config']['seed'],'restored',len(self.completed),'solved,',len(g['inventory']),
              'in bag, room',g['location'],'and the bench. Prior process wrote revision',
              self.game['revision'],flush=True)
        return event


def verify(previous):
    assert ROOT!=previous and (previous/'engine/third/deal.js').exists()
    with socket.socket() as probe:
        probe.bind(('127.0.0.1',0))
        port=probe.getsockname()[1]
    base='http://127.0.0.1:'+str(port)
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
        for seed,site,picture in CASES:
            cfg=dict(v='3',seed=seed,kinds=['keys','maps','order'],level='classic',length='regular')
            if site:
                cfg['venue']=site
            with TemporaryDirectory() as tmp, ExitStack() as services:
                private=Path(tmp).resolve()
                def switch(tree):
                    services.close()
                    services.enter_context(run(tree,port,private))
                switch(ROOT)
                player=Handover(b,base,(390,844))
                player.page.set_default_timeout(15000)
                player.switch=switch
                player.previous=previous
                player.switched=False
                player.attempted=True
                player.press('[name=remember]')
                player.select(cfg)
                player.visit(cfg)
                assert player.switched and player.game['remember'] and not player.calls['hint']
                assert len(player.order)==6 and len(player.completed)==6
                final=player.game
                cutting=final['ending']['cutting']
                assert cutting['caption']==picture
                text=player.page.locator('.ending').inner_text()
                art=player.page.locator('.ending .woodcut').inner_html()
                check=player.resume_at(previous)
                assert check['game']['config']==cfg and 'ending' in check['game']
                assert check['game']['revision']==final['revision']
                expect(player.page.locator('.ending')).to_be_visible()
                assert 'cutting' not in check['game']['ending']
                back=player.resume_at(ROOT)
                assert back['game']==final
                expect(player.page.locator('.ending .woodcut')).to_be_visible()
                assert player.page.locator('.ending .woodcut').inner_html()==art
                assert player.page.locator('.ending').inner_text()==text
                archive,=private.glob('*.pm2')
                data=archive.read_bytes()
                assert data.startswith(b'PM02') and len(data)<=8192
                assert all(x.encode() not in data for x in (player.bookmark,seed,picture,cutting['text']))
                player.page.context.close()
                print('Verified full ending and illustration on re-upgrade at revision',
                      final['revision'],flush=True)
        assert not errors and not requests,(errors,requests)
        b.close()


if __name__=='__main__':
    if len(sys.argv)!=2 or not __debug__:
        raise SystemExit('Pass the path to a trusted prior third-edition checkout.')
    verify(Path(sys.argv[1]).resolve())
