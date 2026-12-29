"""Drive the actual shipped interface. No page-side access to server internals."""
import json
import os
import re
import shutil
import subprocess
from collections import Counter
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
from replay import Explorer
from story_reader import Reading
from readers import TYPES as MODES
from urllib.parse import urlencode
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
SCREEN = os.getenv("CAPTURES")
AXE = Path(os.environ['AXE_SCRIPT']).read_text() if os.getenv('AXE_SCRIPT') else None
REPORT = os.getenv('BROWSER_REPORT')
ENGINE = os.environ.get('BROWSER_ENGINE', 'chromium')
assert ENGINE in ('chromium','webkit','firefox')
checked=set()
violations=[]
TYPES = "keys objects paper logic maps order words numbers".split()
SIZES = [(390,844),(320,667),(412,915),(1366,820)]
observed = Counter()
captures = set()
errors = []
requests = []
stats = Counter()
if SCREEN:
    Path(SCREEN).mkdir(exist_ok=True, parents=True)


def snap(page, title):
    if SCREEN and title not in captures:
        page.screenshot(path=f"{SCREEN}/{title}.png",timeout=4500)
        captures.add(title)


def ensure_fits(page, label):
    overflow = page.evaluate("""() => {
      const area = document.querySelector('dialog[open] .sheet-body') || document.documentElement;
      const nodes = [...document.querySelectorAll('dialog[open] button, dialog[open] .facts,dialog[open] .letter-grid, .game .spot-row, .pick>.face')];
      // The map's little doorways intentionally cross the room border.
      // Measure its text boxes separately so even a narrow label remains checked.
      const tooWide=nodes.filter(n=>{
        if(n.classList.contains('map-room')) {
          const r=n.getBoundingClientRect();
          const direct=[...n.childNodes].filter(q=>q.nodeType===Node.TEXT_NODE && q.textContent.trim());
          for (const q of direct) {
            const range=document.createRange(); range.selectNodeContents(q);
            for (const t of range.getClientRects()) {
              if (t.left<r.left-1 || t.right>r.right+1) return true;
            }
          }
          return [...n.querySelectorAll('b,small')].some(q=>{
            const t=q.getBoundingClientRect();
            return t.left<r.left-1 || t.right>r.right+1 || q.scrollWidth>q.clientWidth+1;
          });
        }
        // A torn edge meets its neighbour, and tube arrows sit outside the
        // tile. Check their true enclosing boards, including the decorations.
        if(n.matches('.placed,.pipe')) {
          const box=n.closest('.card-bed,.tube-bed').getBoundingClientRect();
          return [...n.querySelectorAll('svg,i')].some(q=>{
            const r=q.getBoundingClientRect();
            return r.left<box.left-1 || r.right>box.right+1 || r.top<box.top-1 || r.bottom>box.bottom+1;
          });
        }
        return n.offsetWidth && n.scrollWidth>n.clientWidth+3;
      }).map(n=>n.outerHTML.slice(0,155));
      // A short name can break across lines even though the box fits.
      // Test visible words rather than the height of a legitimate two-line row.
      let rowWords=0;
      for (const name of area.querySelectorAll('.print-line > *')) {
        const t=name.firstChild;
        if (!name.offsetWidth || !t || t.nodeType!==Node.TEXT_NODE) continue;
        const range=document.createRange();
        for (const match of t.data.matchAll(/[a-zA-Z]{2,}/g)) {
          range.setStart(t,match.index);
          range.setEnd(t,match.index+match[0].length);
          const parts=[...range.getClientRects()];
          if(parts.some(p=>p.top>parts[0].top+2))tooWide.push('Split word '+match[0]);
          rowWords++;
        }
      }
      return { excess:area.scrollWidth-area.clientWidth,tooWide,rowWords, body:document.documentElement.scrollWidth-window.innerWidth };
    }""")
    if overflow['excess']>1 or overflow['body']>1 or overflow['tooWide']:
        errors.append([label,overflow])
    stats["fit checks"] += 1
    stats["printed words checked"] += overflow["rowWords"]



QUICK = os.getenv("QUICK")=="1"
MENU = os.getenv("MENU_ONLY")=="1"


def checked_text(p):
    bad=p.evaluate("""() => {
       const parent=document.querySelector('dialog[open]')||document.querySelector('#app');
       return [parent.innerText,...[...parent.querySelectorAll('*')].flatMap(n=>[n.getAttribute('aria-label'),n.title,n.getAttribute('alt')])].filter(Boolean).join(' ');
    }""")
    assert not re.search(r'look around ·|crank pin|follow the labels|needs evidence|where to look|items are still missing|go to the|ready to solve|remaining puzzles|\bundefined\b|\bNaN\b|\[object Object\]',bad,re.I), bad[:2200]
    stats["text checks"]+=1


class Player(Explorer):
    def __init__(self,browser,url,size,keyboard=False):
        super().__init__()
        self.url,self.size,self.keyboard=url,size,keyboard
        self.device = 'phone' if size[0]<600 else 'desktop'
        self.mouse = self.device=='desktop'
        self.page = browser.new_context(viewport={'width':size[0],'height':size[1]},
             is_mobile=not self.mouse and ENGINE!='firefox',has_touch=not self.mouse,reduced_motion='reduce').new_page()
        p=self.page
        p.on("pageerror",lambda e:errors.append(['exception',str(e)]))
        p.on("console",lambda msg:errors.append(['console',msg.text]) if msg.type=='error' and
             not any(str(n) in msg.text for n in (404,409)) else None)
        self.assets=set()
        def watch(req):
            if not req.url.startswith(self.url+'/'):
                requests.append(req.url)
            elif req.resource_type in ('script','stylesheet'):
                self.assets.add(req.url[len(self.url):])
        p.on("request",watch)
        p.set_default_timeout(5500)
        if AXE:
            p.add_init_script(script=AXE)
        p.goto(url)
        p.wait_for_selector('.pick')
        p.evaluate('document.fonts.ready')
        self.keep_open=False
        self.attempted=False
        stats['contexts']+=1

    def press(self, selector):
        p=self.page
        target=p.locator(selector)
        target.evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
        if self.keyboard:
            target.focus()
            target.press('Space' if target.evaluate('el=>el.tagName==="INPUT"') else 'Enter')
        elif self.mouse:
            target.click()
        else:
            target.tap()
        self.idle()
        stats['controls']+=1

    def idle(self):
        self.page.locator('#app[aria-busy=true]').wait_for(state='detached')

    def exchange(self,selector,cmd):
        p=self.page
        endpoint='/api/'+(cmd if cmd in ('start','forget') else 'play')
        with p.expect_response(lambda r:r.url==self.url+endpoint) as resp:
            self.press(selector)
        response=resp.value
        value=response.json()
        if cmd=='go' and response.status==409:
            assert value=={'error':'The door stays shut.'}
            self.close()
            return value
        assert response.ok,(cmd,response.status,value)
        if cmd not in ('start','forget'):
            assert response.request.post_data_json['cmd']==cmd
        assert not re.search(r'"(expected|answer|secret|solution|correct|history|afterState|hints|nextRoom)"\s*:',response.text())
        stats['server actions']+=1
        self.idle()
        return value

    def check(self,tag,*,spoiler=True,access=True):
        p=self.page
        ensure_fits(p,(self.device,tag,self.size))
        if tag not in ('item','taken','opened'):
            snap(p,self.device+'-'+tag)
        if spoiler:
            checked_text(p)
        if AXE and access and (self.device,tag) not in checked:
            checked.add((self.device,tag))
            results=p.evaluate("""async () => {
                const run=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
                return run.violations.map(v=>[v.id,v.nodes.slice(0,4).map(n=>[n.target,n.failureSummary])])
            }""")
            for finding in results:
                print('accessibility',self.device,tag,finding,flush=True)
                violations.append((self.device,tag,finding))
    
    def select(self,config):
        p=self.page
        expect(p.locator('[name=kinds]:checked')).to_have_count(0)
        expect(p.locator('.generate')).to_be_disabled()
        self.check('home')
        if config['v']!='3':
            q={**config,'kinds':'.'.join(config['kinds'])}
            p.goto(self.url+'/?'+urlencode(q))
            p.wait_for_selector('#invitation .generate')
            self.check('invitation')
        else:
            for k in config['kinds']:
                self.press(f'input[value="{k}"]')
            for value in (config['level'],config['length']):
                self.press(f'input[value="{value}"]')
            if config.get('venue'):
                self.press('[data-do=locations]')
                self.check('atlas')
                self.press(f'[data-venue="{config["venue"]}"]')
                expect(p.locator('[name=seed]')).to_have_value('')
            if 'seed' in config:
                self.press('[data-do=code]')
                p.locator('[name=seed]').fill(config['seed'])
        self.check('chosen')
        if config['v']!='3' and self.mouse:
            # Check a shared cover before press() can scroll the action into view.
            p.evaluate("document.fonts.ready")
            bottom=p.locator('.generate').evaluate("button=>button.getBoundingClientRect().bottom")
            assert 0 < bottom <= self.size[1], (bottom, self.size)
            stats['shared starts in view']+=1
        initial=self.exchange('.generate','start')
        self.reading=Reading(initial)
        self.game=initial['game']
        assert set(self.game['config']['kinds'])==set(config['kinds'])
        assert self.game['config']['v']==config['v']
        if config.get('seed'):assert self.game['config']['seed']==config['seed']
        self.check('room')
        expect(p.locator('.brief .arrival')).to_have_text(self.reading.role)
        expect(p.locator('.brief')).to_contain_text(self.reading.scene)
        self.press('.brief [data-do=story]')
        self.check('story')
        expect(p.locator('.chapter')).to_contain_text(self.reading.role)
        expect(p.locator('.chapter')).to_contain_text(self.reading.scene)
        expect(p.locator('.chapter .passage')).to_have_count(0)
        self.close()
        stats['story openings']+=1
        assert not p.locator('dialog[open],.hot [title],.hot span,.progress-label').count()
        assert not p.locator('.hot[title]').count()
        stats['starts']+=1

    def close(self):
        self.page.keyboard.press('Escape')
        self.idle()

    def surface(self):
        if self.game.get('focus'):
            super().act('back')

    def act(self,cmd,**d):
        if cmd in ('inspect','go'):
            self.surface()
        if cmd=='place':
            self.keep_open=True
            super().act('read',id=d['id'])
            self.keep_open=False
        if cmd=='try' and not self.attempted:
            board=self.game['focus']['board']
            if board['selection']=='one' and board['mode'] not in ('rake','hollow','trail'):
                wrong=[i for i in range(len(board['options'])) if i!=d['choice'][0]]
                if wrong:
                    assert super().act('try',id=d['id'],choice=wrong[:1])['type']=='retry'
                    expect(self.page.locator('.retry')).to_be_visible()
                    self.attempted=True
                    stats['deliberate mistakes']+=1
        return super().act(cmd,**d)

    def perform(self,cmd,**d):
        ident=f'[data-id="{d.get("id")}"]'
        prefix='dialog ' if self.game.get('focus') else '.dock '
        press=self.press
        p=self.page
        if cmd=='inspect':
            src='.scene .hot' if self.calls['inspect']%2==0 else '.objects [data-do=inspect]'
            value=self.exchange(src+ident,cmd)
            if value.get('aside'):
                expect(p.locator('dialog .glimpse')).to_have_text(value['aside'])
                self.check('local-detail')
                stats['local details']+=1
            else:
                expect(p.locator('.glimpse')).to_have_count(0)
                self.check('object' if value['game']['focus'].get('cut') else 'item')
            return value
        if cmd=='go':
            press('.dock [data-do=map]')
            self.check('plan')
            return self.exchange('dialog [data-do=go]'+ident,cmd)
        if cmd=='back':
            return self.exchange('dialog [data-do=close]',cmd)
        if cmd=='read':
            press(prefix+'[data-do=bag]')
            self.check('bag')
            expect(p.locator('dialog .notice')).to_be_empty()
            held=self.game['inventory']
            if len({q['name'] for q in held})<len(held):
                rows=p.locator('dialog [data-do=read]').all_inner_texts()
                assert len(rows)==len(set(rows))==len(held),rows
                stats['distinguished duplicates']+=1
                if any('Brass tags' in x for x in rows):
                    self.check('bag-tags')
            value=self.exchange('dialog [data-do=read]'+ident,cmd)
            self.check('paper')
            active=value['game'].get('focus',{})
            assert not p.locator('dialog .beside[open]').count()
            if active.get('cut'):
                if not getattr(self,'recalled',False):
                    press('dialog .beside > summary')
                    expect(p.locator('dialog .beside[open]')).to_contain_text(active['name'])
                    self.check('work-surface')
                    stats['bench views']+=1
                    press('dialog .beside > summary')
                    self.recalled=True
            else:
                assert not p.locator('dialog .beside').count()
            slip=value['event']['paper'].get('returnNote')
            if slip and slip.get('returned'):
                letter=p.locator('dialog .receipt-stamp')
                role,subject=slip['mark'].split(' · ')
                expect(letter).to_contain_text('Receipt for original' if role=='Original' else 'Receipt for check copy')
                expect(letter.locator('b')).to_have_text(subject)
                assert not any(room['name'] in letter.inner_text() for room in self.game['rooms'])
                stats['dated receipts']+=1
            else:
                expect(p.locator('dialog .receipt-stamp')).to_have_count(0)
            if slip and self.game['config']['v']=='2' and self.game['config']['seed']=='9055C704B6':
                p.locator('dialog .receipt summary').click()
                self.check('paper-back')
                expect(p.locator('dialog .receipt[open]')).to_contain_text('signed loan agreement')
                assert not any(room['name'] in p.locator('dialog .receipt[open]').inner_text()
                               for room in self.game['rooms'])
                p.locator('dialog .receipt summary').click()
            if not self.keep_open:
                self.close()
                if value['game'].get('focus'):
                    expect(p.locator('dialog[open] h2')).to_have_text(value['game']['focus']['name'])
            return value
        if cmd=='journal':
            value=self.exchange(prefix+'[data-do=journal]',cmd)
            self.check('journal')
            self.close()
            return value
        if cmd in ('take','place'):
            if cmd=='take':
                items=self.game['focus']['inside']
                if len({q['name'] for q in items})<len(items):
                    labels=p.locator('dialog [data-do=take]').all_inner_texts()
                    assert len(labels)==len(set(labels))==len(items),labels
                    stats['distinct pickup labels']+=1
            value=self.exchange(f'dialog [data-do={cmd}]'+ident,cmd)
            self.check('taken')
            key=self.device+' steady pickup'
            if cmd=='take' and value['game'].get('focus') and not stats[key]:
                # Hold the pointer still past the old 3.4s timeout. Removing
                # the notice used to shift a centred sheet by half a button.
                row=p.locator('dialog [data-do=bag]')
                row.scroll_into_view_if_needed()
                expect(p.locator('dialog .notice')).to_contain_text('taken.')
                before=row.bounding_box()
                assert before
                p.wait_for_timeout(3650)
                assert row.bounding_box()==before
                expect(p.locator('dialog .notice')).to_contain_text('taken.')
                stats[key]+=1
            return value
        if cmd=='sample':
            action='sample' if 'side' in d else 'pick'
            i=d.get('side',d['index'])
            return self.exchange(f'dialog [data-do={action}][data-index="{i}"]',cmd)
        if cmd=='try':
            b=self.game['focus']['board']
            mode=b['mode']
            assert p.locator('.prop-'+mode).count()
            self.check(mode)
            if self.game['config']['v']=='3':
                assert b['inscription']
                if mode=='alley':
                    assert b['count'] is None
                    assert '/' not in p.locator('dialog .readout').inner_text()
                if mode=='flags':
                    original=p.locator('.signal-line').inner_html()
                    press('dialog [data-do=flip]')
                    assert p.locator('.signal-line').inner_html()!=original
                    press('dialog [data-do=flip]')
                    assert p.locator('.signal-line').inner_html()==original
                if mode=='cancellation':
                    press('dialog [data-do=strike][data-index="2"]')
                    expect(p.locator('.type-piece.set-aside')).to_have_count(1)
                    press('dialog [data-do=reset]')
                    expect(p.locator('.type-piece.set-aside')).to_have_count(0)
                if mode in ('lining','powder'):
                    assert self.calls['sample']>=len(b['options'])
                if mode in ('alley','drains','awning','banquette','compass'):
                    expect(p.locator('dialog .working-map')).to_have_count(1)
            if self.game['config']['v']=='2' and self.game['config']['seed']=='9055C704B6':
                visible=p.locator('.prop-'+mode)
                expect(visible.locator('.inscription')).to_be_visible()
                if mode=='docket':
                    expect(visible).to_contain_text('Facing at start')
                    expect(visible).to_contain_text('Turn around')
                if mode=='split':
                    expect(visible.locator('.key-cast')).to_be_visible()
                    expect(visible.locator('.blades span')).to_have_count(2)
                if mode=='sight':
                    expect(visible.locator('.contact-print')).to_have_count(2)
                    expect(visible.locator('.stamps b')).to_have_count(8)
                    expect(visible.locator('.square-cell')).to_have_count(16)
                    expect(p.locator('dialog [data-do=submit]')).to_contain_text('Open drawer')
                    assert not re.search(r'floor plate|lift tile',visible.inner_text(),re.I)
                if mode=='imprint':
                    expect(visible.locator('.cast-side')).to_have_count(2)
                    expect(visible.locator('.print svg circle')).to_have_count(0)
                snap(p,self.device+'-mill-'+mode)
            if p.locator('dialog [data-do=describe]').count():
                press('dialog [data-do=describe]')
                self.check(mode+'-details',access=False)
                press('dialog [data-do=describe]')
            if b['selection']=='turns':
                clicks=[]
                for i,angle in enumerate(d['choice']):
                    tile=b['options'][i]
                    clicks+=[i]*((angle-tile['angle'])%(2 if tile['straight'] else 4))
            else:
                clicks=d['choice']
            for i in clicks:
                press(f'dialog [data-do=pick][data-index="{i}"]')
            self.check(mode+'-played',access=False)
            value=self.exchange('dialog [data-do=submit]',cmd)
            if value['event']['type']=='opened':
                self.check('opened')
                expect(p.locator('.brief .arrival')).to_have_count(0)
                current=value['game']['focus']['id']
                moment=next((row for row in value['story']['pages'] if row['id']==current),None)
                expect(p.locator('dialog .passage')).to_have_count(int(bool(moment)))
                expect(p.locator('dialog .recollection')).to_have_count(0)
                if moment and 'carbon' in moment:
                    tag=moment['carbon']
                    for words in tag.values():
                        expect(p.locator('dialog .carbon')).to_contain_text(words)
                    stats['packing notes']+=1
                    snap(p,self.device+'-packing-copy')
                if value['game']['focus'].get('inside'):
                    pos=p.locator('dialog [data-do=take]').first.evaluate("""b=>[
                        b.getBoundingClientRect().bottom,b.closest('.sheet-body').getBoundingClientRect().bottom]""")
                    assert pos[0]<=pos[1]+1,('First find below fold',pos,mode,self.size)
                    stats['visible finds']+=1
                if moment and 'note' in moment:
                    expect(p.locator('dialog .voice blockquote')).to_have_text(moment.get('margin', moment['note'])['words'])
                    if 'margin' in moment:
                        expect(p.locator('dialog .voice figcaption small')).to_have_text(moment['margin']['caption'])
                        stats['printed margins']+=1
                    stats['visible testimony']+=1
                if moment and 'prose' in moment:
                    expect(p.locator('dialog .passage p')).to_have_text(moment['prose'])
                    stats['visible dialogue']+=1
                if moment and 'prose' in moment and 'note' in moment:
                    snap(p,self.device+'-signed-scene')
            return value
        if cmd=='recover':
            sealed=self.game['focus']
            ticket=sealed.get('collection')
            split=p.locator('dialog[open] .matched-goods')
            expect(split).to_have_count(int(bool(ticket)))
            if ticket:
                expect(split).to_be_visible()
                expect(split.locator('clipPath')).to_have_count(2)
                label=split.get_attribute('aria-label')
                for word in [*ticket.values(),sealed['parcel'],sealed['wrap']]:
                    assert word in label
                expect(split.locator('text')).to_have_text([
                    ticket['kind'].upper(),ticket['record'][0].upper()+ticket['record'][1:],
                    ticket['by'],ticket['at']])
                stats['signed collections']+=1
            seal=p.locator('dialog [data-do=recover]').inner_text().strip()
            value=self.exchange('dialog [data-do=recover]',cmd)
            if sealed.get('parcel'):
                unpack=value['story']['reveal']
                assert seal==sealed['release'] and seal!=unpack['verb']
                expect(p.locator('dialog[open] h2')).to_have_text(sealed['parcel'].capitalize())
                expect(p.locator('dialog .contents h3')).to_have_text(value['game']['ending']['explanation'])
                expect(p.locator('dialog .contents .scene-copy')).to_have_text(unpack['touch'])
                expect(p.locator('dialog .intaglio')).to_have_count(int(bool(unpack.get('visible'))))
                expect(p.locator('dialog [data-do=perform]')).to_have_text(unpack['verb'])
                expect(p.locator('.ending,.coda')).to_have_count(0)
                self.check('part' if unpack.get('visible') else 'exhibit',spoiler=False)
                self.press('dialog [data-do=perform]')
                stats['opened parcels']+=1
            expect(p.locator('.ending')).to_be_visible()
            expect(p.locator('#toast')).to_have_text('')
            self.check('ending',spoiler=False)
            reading=value['story']
            expect(p.locator('.ending .coda p')).to_have_text(reading['coda'])
            cutting=value['game']['ending'].get('cutting')
            expect(p.locator('.ending .clipping')).to_have_count(int(bool(cutting)))
            if cutting:
                for k in ('headline','caption','text'):
                    expect(p.locator('.ending .clipping')).to_contain_text(cutting[k])
                proof=p.locator('.ending .clipping svg.woodcut')
                expect(proof).to_be_visible()
                assert proof.locator('path').evaluate_all('ps=>ps.map(p=>p.getAttribute("d"))')==cutting['art']
            expect(p.locator('.ending .enact')).to_have_count(int('action' in reading))
            if 'action' in reading:
                expect(p.locator('.ending .enact')).to_have_text(reading['action'])
                stats['recovery actions']+=1
            self.press('.ending [data-do=story]')
            self.check('story-closed',spoiler=False)
            expect(p.locator('.chapter')).to_contain_text(self.reading.role)
            expect(p.locator('.chapter')).to_contain_text(reading['coda'])
            if cutting:
                expect(p.locator('.chapter .clipping')).to_contain_text(cutting['text'])
                proof=p.locator('.chapter .clipping svg.woodcut')
                expect(proof).to_be_visible()
                assert proof.locator('path').evaluate_all('ps=>ps.map(p=>p.getAttribute("d"))')==cutting['art']
            if 'action' in reading:
                expect(p.locator('.chapter')).to_contain_text(reading['action'])
            expect(p.locator('.chapter .passage')).to_have_count(len(reading['pages']))
            assert p.locator('.chapter .passage p').all_text_contents()==self.reading.text
            if self.reading.carbon:
                expect(p.locator('.chapter .carbon')).to_have_count(1)
                expect(p.locator('.chapter .carbon')).to_contain_text(self.reading.carbon['words'])
                expect(p.locator('.chapter .recollection')).to_have_count(0)
                self.press('.chapter .whereabouts summary')
                expect(p.locator('.chapter .whereabouts p')).to_have_text(value['game']['ending']['archive']['summary'])
                self.press('.chapter .whereabouts summary')
            self.close()
            stats['story endings']+=1
            if value['game']['config']['v']!='1':
                book=value['game']['ending']['archive']
                assert len(book['timeline'])==self.count
                assert not p.locator('.archive[open]').count()
                if book.get('parcel'):
                    expect(p.locator('.ending .intaglio')).to_be_visible()
                    expect(p.locator('.ending .plate-caption')).to_have_text(value['game']['ending']['explanation'])
                    expect(p.locator('.ending .parcel-art')).to_have_count(0)
                    stats['inside drawings']+=1
                    expect(p.locator('.ending-file')).to_contain_text(book['object'].capitalize(),ignore_case=True)
                    snap(p,self.device+'-recovered-'+book['parcel'].replace(' ','-'))
                self.press('.archive summary')
                if book.get('delivery'):
                    expect(p.locator('.archive-note')).to_contain_text(book['delivery']['who'])
                expect(p.locator('.archive[open] li')).to_have_count(self.count)
                self.check('archive',spoiler=False)
                self.press('.archive summary')
                assert not p.locator('.archive[open]').count()
            return value
        raise ValueError(cmd)

    def finish(self,cfg):
        self.select(cfg)
        assert not self.page.evaluate("localStorage.getItem('puzzle:bookmark:3') || localStorage.getItem('puzzle:bookmark')")
        self.visit(cfg)
        observed.update(self.modes)
        stats['finished']+=1
        stats['keyboard finishes']+=int(self.keyboard)
        stats[self.device+' finishes']+=1
        self.press('.ending [data-do=share]')
        share=self.page.locator('#share-url').input_value()
        assert 'token' not in share and cfg['seed'] in share and 'v='+cfg['v'] in share
        self.close()
        fresh=self.exchange('[data-do=again]','start')
        Reading(fresh)
        expect(self.page.locator('.brief .arrival')).to_have_text(fresh['story']['arrival'])
        again=fresh['game']
        assert again['config']['seed']!=cfg['seed'] and not again['inventory'] and again['revision']==0
        assert again['config'].get('venue')==cfg.get('venue')
        self.page.goto(share)
        expect(self.page.locator('#invitation h1')).to_have_text(self.game['case']['title'])
        expect(self.page.locator('#invitation .sender')).to_have_text(self.game['case']['venue'])
        expect(self.page.locator('#invitation .postmark')).to_have_count(1)
        expect(self.page.locator('#invitation')).not_to_contain_text(cfg['seed'])
        self.check('invitation')
        stats['shared invitations']+=1
        shared=self.exchange('#invitation .generate','start')
        assert shared['story']==self.reading.start
        expect(self.page.locator('.brief .arrival')).to_have_text(self.reading.role)
        replay=shared['game']
        assert replay['case']==self.game['case'] and replay['config']==self.game['config']
        assert not replay['inventory'] and 'ending' not in replay and replay['revision']==0
        stats['new cases and links']+=1
        print('closed',cfg['seed'],self.device,self.size,self.order,flush=True)
        self.page.context.close()


def verify_entry(browser,url):
    player=Player(browser,url,SIZES[0])
    p=player.page
    press=player.press
    expect(p.locator('[name=kinds]:checked')).to_have_count(0)
    expect(p.locator('.generate')).to_be_disabled()
    player.check('entry')
    press('[data-do=all]')
    expect(p.locator('[name=kinds]:checked')).to_have_count(8)
    press('[data-do=all]')
    expect(p.locator('[name=kinds]:checked')).to_have_count(0)
    press('[data-do=locations]')
    expect(p.locator('button.site')).to_have_count(100)
    p.fill('#find','impossible place')
    expect(p.locator('#empty-places')).to_be_visible()
    p.fill('#find','reed')
    expect(p.locator('#empty-places')).to_be_hidden()
    site=p.locator('button.site:visible').first.get_attribute('data-venue')
    press(f'[data-venue="{site}"]')
    expect(p.locator('[name=venue]')).to_have_value(site)
    expect(p.locator('[name=seed]')).to_have_value('')
    press('[data-do=locations]')
    press('[data-venue=""]')
    expect(p.locator('[name=venue]')).to_have_value('')
    press('[data-do=help]')
    player.check('help')
    player.close()
    p.goto(url+'/?seed=bad&v=2')
    expect(p.locator('#error')).to_contain_text('incomplete')
    expect(p.locator('.generate')).to_be_disabled()
    p.goto(url)
    expect(p.locator('[name=remember]')).not_to_be_checked()
    press('[name=remember]')
    press('[name=kinds][value=maps]')
    started=player.exchange('.generate','start')
    p.locator('.brief .arrival').wait_for()
    root=p.locator('script[type=module]').get_attribute('src').removesuffix('/app.js')
    assert re.fullmatch(r'/assets/[0-9a-f]{20}',root), root
    assert all(a.startswith(root+'/') for a in player.assets), player.assets
    assert all(root+'/'+a in player.assets for a in ('app.js','story.css','playroom.js','chapters.js')), player.assets
    stats['versioned assets']=len(player.assets)
    game=started['game']
    assert game['remember'] and game['config']['seed']
    assert game['config']['v']=='3'
    assert re.fullmatch(r'A[0-9A-F]{10}-[0-9A-Z]{4}',game['config']['seed'])
    assert len(p.evaluate("localStorage.getItem('puzzle:variety')"))==4
    # A cold visitor opening the cover twice in this profile should
    # receive a new building without typing or pre-selecting a category.
    another=p.context.new_page()
    another.goto(url)
    expect(another.locator('[name=kinds]:checked')).to_have_count(0)
    another.locator('[name=kinds][value=maps]').check()
    expect(another.locator('[name=remember]')).not_to_be_checked()
    another.locator('.generate').click()
    expect(another.locator('.game-name')).not_to_have_text(game['case']['venue'])
    expect(another.locator('.brief')).to_be_visible()
    assert another.locator('.game-name').inner_text()!=game['case']['venue']
    assert another.evaluate("localStorage.getItem('puzzle:bookmark:3')")==started['token']
    another.close()
    stats['fresh rotation']+=1
    assert p.evaluate("localStorage.getItem('puzzle:bookmark:3')") == started['token']
    for shortcut,title in [('m','Rooms'),('b','Bag'),('j','Journal')]:
        p.keyboard.press(shortcut)
        player.idle()
        expect(p.locator('#sheet-title')).to_have_text(title)
        player.check('empty-'+shortcut)
        player.close()
    assert not p.evaluate("performance.getEntriesByType('resource').some(e=>e.initiatorType==='audio')")
    press('[data-do=music]')
    expect(p.locator('[data-do=sound]')).to_contain_text('Play')
    player.check('music')
    n=p.locator('[data-do=track]').count()
    assert 5<=n<=10
    press('[data-do=previous]')
    expect(p.locator('[data-do=track][aria-pressed=true]')).to_have_attribute('data-index',str(n-1))
    press('[data-do=sound]')
    if os.getenv('SILENT_DEVICE'):
        # Explicit testing of the no-output-device fallback on headless hosts.
        expect(p.locator('dialog .notice')).to_contain_text('Audio could not start')
        expect(p.locator('[data-do=sound]')).to_contain_text('Play')
        stats['no audio device']+=1
    else:
        expect(p.locator('[data-do=sound]')).to_contain_text('Pause')
        stats['play confirmed']+=1
    press('[data-do=forward]')
    press('[data-do=track][data-index="1"]')
    press('[data-do=mute]')
    expect(p.locator('[data-do=mute]')).to_have_attribute('aria-label','Unmute')
    p.locator('#volume').press('Home')
    expect(p.locator('output[for=volume]')).to_have_text('0%')
    if not os.getenv('SILENT_DEVICE'):
        press('[data-do=sound]')
    expect(p.locator('[data-do=sound]')).to_contain_text('Play')
    player.close()
    # New page in the same context, without a tab token.
    p2=p.context.new_page()
    p2.goto(url)
    p2.locator('[data-do=resume]').click()
    expect(p2.locator('.game-name')).to_have_text(game['case']['venue'])
    p2.locator('[data-do=menu]').click()
    p2.locator('[data-do=remove-save]').click()
    p2.locator('[data-do=forget]').click()
    expect(p2.locator('.pick').first).to_be_visible()
    assert not p2.evaluate("localStorage.getItem('puzzle:bookmark:3')")
    p2.close()
    p.reload()
    press('[data-do=resume]')
    expect(p.locator('#error')).to_contain_text('expired')
    expect(p.locator('[data-do=resume]')).to_have_count(0)
    p.context.close()

    for size in (SIZES[1],(1366,768)):
        player=Player(browser,url,size)
        p=player.page
        player.select(dict(v='1',seed='CLOAK-59',kinds=['order'],level='expert',length='regular'))
        player.press('.scene [aria-label="Brass housing"]')
        player.check('spindle')
        dialog=p.locator('dialog')
        assert 'Cloakroom' not in dialog.inner_text()
        assert not re.search(r'Crank pin|Look around',dialog.inner_html(),re.I)
        player.press('dialog [data-do=bag]')
        expect(dialog).to_contain_text('empty')
        player.close()
        first=player.exchange('dialog [data-do=hint]','hint')['event']
        assert first['step']==1 and not re.search('Cloakroom|Crank pin',first['text'],re.I)
        player.check('nudge')
        assert player.exchange('[data-do=more]','hint')['event']['step']==2
        player.press('[data-do=explicit]')
        player.check('confirm',spoiler=False)
        expect(dialog).to_contain_text('give away')
        assert player.exchange('[data-do=last]','hint')['event']['step']==3
        player.close()
        expect(dialog).to_contain_text('Brass housing')
        player.close()
        p.context.close()

    player=Player(browser,url,SIZES[3],True)
    p=player.page
    def tab(selector):
        for _ in range(40):
            if p.evaluate('s=>document.activeElement.matches(s)',selector):
                return
            p.keyboard.press('Tab')
        raise AssertionError(selector+' is unreachable by Tab')
    tab('[name=kinds]')
    p.keyboard.press('Space')
    tab('.generate')
    p.keyboard.press('Enter')
    p.wait_for_selector('.game')
    tab('.hot')
    p.keyboard.press('Enter')
    p.wait_for_selector('dialog[open]')
    player.close()
    assert p.evaluate("document.activeElement.matches('.hot')")
    p.context.close()
    # Simulate a device that never resolves resume. Next, immediately close
    # the player and open a game control. The global command lock must be free.
    player=Player(browser,url,SIZES[0])
    p=player.page
    p.add_init_script(script="""{
        const Audio=globalThis.AudioContext || globalThis.webkitAudioContext;
        Object.defineProperty(Audio.prototype,'state',{get(){return 'suspended'}});
        Audio.prototype.resume=()=>new Promise(()=>{});
    }""")
    p.reload()
    player.press('input[value=keys]')
    player.exchange('.generate','start')
    player.press('[data-do=music]')
    player.press('[data-do=sound]')
    expect(p.locator('[data-do=sound]')).to_contain_text('Cancel')
    player.close()
    player.press('.dock [data-do=bag]')
    expect(p.locator('#sheet-title')).to_have_text('Bag')
    p.context.close()
    stats['stalled audio recovery']+=1
    print('Checked entry, privacy, tab navigation, hints, audio, bookmark and expiry',flush=True)


def route():
    for i,k in enumerate(TYPES):
        yield (SIZES[i%3],False,dict(v='2',seed='VISITOR'+str(i),kinds=[k],
                  level=['expert','classic','gentle'][i%3],length='regular'))
    for j,(v,index,level) in enumerate([('2',0,'gentle'),('2',50,'gentle'),('2',101,'classic'),
                    ('1',1,'classic'),('1',51,'classic'),('1',100,'gentle'),('1',150,'gentle')]):
        yield (SIZES[(3-j)%4],j==0,dict(v=v,seed='BIRCH-'+str(index),kinds=TYPES,
                  level=level,length='long'))
    yield (SIZES[3],False,dict(v='2',seed='DOLPHIN',kinds=['objects','maps','logic'],venue='birds',
                  level='classic',length='short'))

    for size,seed in [(SIZES[0],'9055C704B6'),(SIZES[3],'9055C704B6'),(SIZES[2],'9055C704B7'),(SIZES[1],'JETTY')]:
        yield (size,False,dict(v='2',seed=seed,kinds=['keys','maps','order'],level='classic',length='regular'))

    # A complete new workshop from each family, plus mixed, pinned and
    # one-storey cases. Seeds are fixed, expected moves are never stored.
    for j,(kind,index) in enumerate(zip(TYPES,[27,117,216,319,446,550,603,707])):
        yield (SIZES[[1,0,2,3,0,2,1,0][j]],j==3,dict(v='3',seed='TIDE-'+str(index),kinds=[kind],
               level=['expert','classic','gentle'][j%3],length='long'))
    for j,(seed,kinds,level,length,place) in enumerate([
        ('WREN-7',TYPES,'expert','short',None),
        ('SALT-JAR',['maps','logic','keys'],'classic','regular','mill'),
        ('SILVER-15',['objects','paper','logic'],'expert','long','rail'),
        ('CLOUD-9',['numbers','words'],'gentle','regular',None),
        ('RIVER-WALK',['keys','maps','order'],'expert','short','mill'),
        ('BLUE-18',['objects','order'],'classic','regular',None)
    ]):
        cfg=dict(v='3',seed=seed,kinds=kinds,level=level,length=length)
        if place:cfg['venue']=place
        yield SIZES[[0,3,1,0,2,3][j]],j==5,cfg
    yield (SIZES[0],False,dict(v='3',seed='9055C704B6',kinds=['keys','maps','order'],
            level='classic',length='regular',venue='mill'))

    # One old invitation and five new ones. Read all three kinds of
    # collection through the rendered SVG, the counterfoil and the cycle club ledger.
    for j,(seed,site,kinds,level,length) in enumerate([
        ('9055C704B6','radio',['keys','maps','order'],'classic','regular'),
        ('F9AED2095C7-26JL','radio',['keys','maps','order'],'classic','regular'),
        ('A0000004002-E60P',None,['keys','objects','maps'],'expert','regular'),
        ('A0000004006-E60T',None,['paper','maps'],'gentle','short'),
        ('F273769E077-97FT','radio',['keys','maps','order'],'classic','regular'),
        ('A2AD1970113-R7FZ',None,['logic','words','numbers'],'expert','regular')
    ]):
        cfg=dict(v='3',seed=seed,kinds=kinds,level=level,length=length)
        if site:cfg['venue']=site
        yield SIZES[[0,1,3,0,2,3][j]],False,cfg

def main():
    with TemporaryDirectory() as directory:
        host=subprocess.Popen(['node','tests/replay-host.js'],cwd=ROOT,stdin=subprocess.PIPE,
             stdout=subprocess.PIPE,env={**os.environ,'TEST_SAVES':directory})
        url='http://127.0.0.1:'+str(int(host.stdout.readline()))
        try:
            with sync_playwright() as p:
                executable=os.environ.get(ENGINE.upper())
                if ENGINE=='chromium' and not executable:
                    executable=shutil.which('chromium') or shutil.which('google-chrome')
                b=getattr(p,ENGINE).launch(executable_path=executable)
                version=b.version
                print(ENGINE,version)
                verify_entry(b,url)
                jobs=list(route())
                if QUICK:
                    jobs=[jobs[i] for i in [1,8,11,15,16,21,24,26,29]]
                # Individual reruns keep the same device and seed as a full check.
                only=os.getenv('ONLY')
                if only:
                    jobs=[a for a in jobs if a[2]['seed'] in only.split(',')]
                    assert jobs
                if not MENU:
                    for size,keyboard,cfg in jobs:
                        player=Player(b,url,size,keyboard)
                        try:
                            player.finish(cfg)
                        except Exception:
                            snap(player.page,'error')
                            print('Failure',cfg,str(player.calls),player.page.locator('dialog').inner_text()[:1200],flush=True)
                            raise
                axe_version=None
                if AXE:
                    temp=b.new_page()
                    temp.add_init_script(script=AXE)
                    temp.goto(url)
                    axe_version=temp.evaluate('axe.version')
                b.close()
        finally:
            host.stdin.close()
            host.wait(timeout=10)
    print(dict(stats))
    print('Observed modes',len(observed),dict(observed))
    print('Errors',len(errors),errors[:10])
    if AXE:
        print('Accessibility samples',len(checked),'violations',len(violations))
    if not QUICK and not MENU and not only:
        assert set(observed)==set(MODES),set(MODES)-set(observed)
        assert stats['distinct pickup labels'] and stats['desktop steady pickup']==stats['phone steady pickup']==1
    if REPORT:
        Path(REPORT).write_text(json.dumps({
            ENGINE:version,'solver':'Python evidence reader','stats':dict(stats),'mode_counts':dict(sorted(observed.items())),
            'axe_core':axe_version,'accessibility_samples':len(checked),'violations':violations,
            'other_errors':errors,'third_party_requests':requests
        },indent=2)+'\n')
    assert not errors and not requests and not violations,(len(errors),requests[:5],len(violations))


if __name__=='__main__':
    main()
