"""Drive the actual shipped interface. No page-side access to server internals."""
import json
import os
import re
import shutil
import subprocess
from collections import Counter
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
from readers import solve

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
      const nodes = [...document.querySelectorAll('dialog[open] button, dialog[open] .facts,dialog[open] .letter-grid')];
      // The map's little doorways intentionally cross the room border.
      // Measure its text boxes separately so even a narrow label remains checked.
      const tooWide=nodes.filter(n=>{
        if(n.classList.contains('map-room')) {
          const r=n.getBoundingClientRect();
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
      return { excess:area.scrollWidth-area.clientWidth,tooWide, body:document.documentElement.scrollWidth-window.innerWidth };
    }""")
    if overflow['excess']>1 or overflow['body']>1 or overflow['tooWide']:
        errors.append([label,overflow])
    stats["fit checks"] += 1


class Player:
    def __init__(self, browser, url, size, keyboard=False):
        w,h=size
        self.device = 'phone' if w<500 else 'desktop'
        self.mouse = self.device == 'desktop'
        self.keyboard = keyboard
        self.browser = browser
        self.url=url
        self.game=None
        self.events=[]
        self.page = browser.new_page(viewport={'width':w,'height':h},
             is_mobile=not self.mouse and ENGINE != 'firefox', has_touch=not self.mouse, reduced_motion='reduce')
        self.page.on("pageerror",lambda e: errors.append(['exception',str(e)]))
        self.page.on("console",lambda msg:errors.append(['console',msg.text]) if msg.type=='error' else None)
        self.page.on("request",lambda req: requests.append(req.url) if not req.url.startswith(self.url) else None)
        self.page.set_default_timeout(8500)
        if AXE:
            self.page.add_init_script(script=AXE)
        self.page.goto(url)
        self.page.evaluate("document.fonts.ready")
        stats['contexts'] += 1

    def press(self, selector):
        target=self.page.locator(selector)
        if self.keyboard:
            target.focus()
            target.press('Enter')
        elif self.mouse:
            target.click()
        else:
            target.tap()
        stats['controls']+=1

    def command(self, selector, cmd):
        with self.page.expect_response(lambda r:r.url==self.url+('/api/start' if cmd=='start' else '/api/play')) as info:
            self.press(selector)
        r=info.value
        value=r.json()
        assert r.ok, (cmd,r.status,value)
        assert not re.search(r'"(expected|answer|secret|solution|correct|history|afterState)"\s*:',r.text())
        self.game=value['game']
        self.events.append(value.get('event'))
        stats['server actions']+=1
        return value.get('event',{}).get('type')

    def check(self, tag):
        ensure_fits(self.page,(self.device,tag))
        snap(self.page,self.device+'-'+tag)
        if AXE and (self.device,tag) not in checked:
            checked.add((self.device,tag))
            results=self.page.evaluate("""async () => {
                const run=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
                return run.violations.map(v=>[v.id,v.nodes.slice(0,4).map(n=>[n.target,n.failureSummary])])
            }""")
            for finding in results:
                print('accessibility',self.device,tag,finding,flush=True)
                violations.append((self.device,tag,finding))

    def select(self, seed, kinds, length='short', level='expert'):
        p=self.page
        expect(p.locator("input[name=kinds]:checked")).to_have_count(0)
        expect(p.locator('#generate')).to_be_disabled()
        self.check("home")
        for k in kinds:
            if self.keyboard:
                p.locator(f"input[value='{k}']").press('Space')
            else:
                self.press(f".pick:has([value='{k}'])")
        for value in [length,level]:
            if self.keyboard: p.locator(f"input[value='{value}']").press('Space')
            else: self.press(f".segment:has([value='{value}'])")
        if seed:
            if not self.mouse: self.press('.seed-button')
            p.locator('#seed').fill(seed)
        self.check('mix')
        self.command('#generate','start')
        assert set(self.game['config']['kinds'])==set(kinds)
        assert self.game['total']==max({'short':3,'regular':6,'long':10}[length],len(kinds))
        self.check('intro')
        self.press('.briefing button')

    def go(self):
        open_rooms=[r for r in self.game['rooms'] if r['available'] and r['playable']]
        assert open_rooms,'No accessible lead'
        target=open_rooms[0]['id']
        self.press('.dock [data-do=rooms]')
        self.check('floor')
        self.command(f'.map-room[data-id="{target}"]','go')
        assert self.game['location']==target

    def try_wrong(self, b, correct):
        n=len(b['options'])
        different=(correct[0]+1)%n
        if b['selection']=='turns':
            miss=[] # The generator expressly excludes a solved starting layout.
        elif b['mode']=='dust':
            miss=[correct[0],next(i for i in range(n) if i not in correct)]
        elif b['selection']=='series' and len(correct)>1:
            miss=[correct[1],correct[0],*correct[2:]]
        elif b['selection']=='set':
            miss=[different] if correct!=[different] else [correct[0]]
        else:
            miss=[different]
        for i in miss: self.press(f'[data-do=pick][data-index="{i}"]')
        assert self.command('[data-do=submit]','try')=='retry'
        expect(self.page.locator('.retry')).to_be_visible()
        self.press('[data-do=reset]')

    def solve_one(self,s,bad=False):
        b=s['board']
        correct=solve(b,self.game['journal'])
        mode=b['mode']
        observed[mode]+=1
        self.check(mode)
        if mode=='dust':
            for i in range(len(b['options'])):
                self.press(f'[data-do=pick][data-index="{i}"]')
            expect(self.page.locator('.opt[aria-pressed=true]')).to_have_count(0)
            self.check('clean-plates')
        if bad:
            self.try_wrong(b,correct)
            for i in range(3):
                self.command('[data-do=hint]','hint')
                expect(self.page.locator('.hints p')).to_have_count(i+1)
            expect(self.page.locator('[data-do=hint]')).to_be_disabled()
            self.check('hints')
        if mode in ('imprint','ring','tear','patch','postcard'):
            self.press('[data-do=describe]')
            expect(self.page.locator('.shape-description').first).to_be_visible()
            ensure_fits(self.page,'shapes '+mode)
            self.press('[data-do=describe]')
        if mode=='missing':
            for _ in range(4): self.press('[data-do=rotate]')
        if mode=='stencil':
            for _ in range(2): self.press('[data-do=flip]')
            self.press('[data-do=overlay]')
        if mode in ('roster','dispute','hooks'):
            self.press('.pencil summary')
            self.press('.memo[data-id="0-0"]')
            self.check('notes')
            self.press('.pencil summary')
        if mode=='hollow':
            for j in range(len(b['options'])):
                if j!=correct[0]:self.press(f'[data-do=pick][data-index="{j}"]')
        if mode=='wheel':
            mark=next(q for q in b['facts'] if q['t']=='alignment')
            clicks=(ord(mark['inside'])-ord(mark['outside']))%26
            direction=1 if clicks<14 else -1
            for _ in range(min(clicks,26-clicks)):
                self.press(f'[data-do=crank][data-index="{direction}"]')
            read=self.page.locator('.wheel-window div span').inner_text()
            if next(q for q in b['facts'] if q['t']=='codedLabel')['reverse']:
                read=read[::-1]
            assert read==b['options'][correct[0]]['label']
        if b['selection']=='turns':
            for i,angle in enumerate(correct):
                tile=b['options'][i]
                for _ in range((angle-tile['angle'])%(2 if tile['straight'] else 4)):
                    self.press(f'[data-do=pick][data-index="{i}"]')
            expect(self.page.locator('.pressurised')).to_have_count(len(correct))
        else:
            for i in correct:
                self.press(f'[data-do=pick][data-index="{i}"]')
        self.check(mode+'-ready')
        result=self.command('[data-do=submit]','try')
        assert result=='found',(mode,result)
        expect(self.page.locator('.entry')).to_be_visible()
        self.check('discovery')
        if self.game.get('recovery') is not None:
            self.command('.sheet [data-do=recover]','recover')
            expect(self.page.locator('.ending h1')).to_have_text('Case closed')
            self.check('closed')
            assert 'ending' in self.game
        else:
            self.press('.sheet .primary[data-do=close]')

    def finish(self,deliberate=False):
        played=[]
        for i in range(55):
            game=self.game
            if game.get('ending'):break
            self.check('room')
            todo=[s for s in game['spots'] if not s['done'] and (s['type']=='pickup' or s['ready'])]
            if not todo:
                self.go()
                continue
            s=todo[0]
            selector='.hot' if i%2==0 else '.spot-row'
            self.press(selector+'[data-id="'+s['id']+'"]')
            if s['type']=='pickup':
                self.command('[data-do=take]','take')
                self.press('.sheet .primary[data-do=close]')
                continue
            self.solve_one(s,bad=deliberate and not played)
            played.append(s['kind'])
        assert self.game.get('ending') and len(played)==self.game['total'],self.game
        assert set(played)==set(self.game['config']['kinds'])
        assert self.game['mistakes']==(1 if deliberate else 0)
        stats["completed"]+=1
        print(self.device, self.game['config']['seed'], 'solved',len(played),flush=True)

    def links(self):
        self.press('[data-do=share]')
        link=self.page.locator('#case-link').input_value()
        assert link.startswith(self.url+'/?v=') and 'token' not in link
        self.press('.sheet [data-do=close]')
        other=Player(self.browser,self.url,(390,844))
        other.page.goto(link)
        other.command('#generate','start')
        assert other.game['config']==self.game['config']
        assert other.game['case']==self.game['case']
        assert other.game['revision']==0 and not other.game['journal'] and not other.game['inventory']
        assert other.game['mistakes']==0 and other.game['hintCount']==0
        other.page.close()

def verify_entry(browser, url):
    """Actual Tab order, shortcuts, reload/resume, expiry and shared-link input."""
    player=Player(browser,url,(375,740))
    p=player.page
    p.goto(url+'/?v=1&seed=%3Cbad%3E&length=short&level=classic&kinds=keys')
    expect(p.locator("input[name=kinds]:checked")).to_have_count(0)
    player.press('[data-do=all]')
    expect(p.locator("input[name=kinds]:checked")).to_have_count(8)
    player.press('[data-do=all]')
    expect(p.locator('#generate')).to_be_disabled()
    player.select('JUNE',TYPES[:6],length='regular',level='classic')
    # These are actual shortcuts pressed from the normal room surface.
    for shortcut,title in [('b','Your bag'),('j','Case journal'),('m','Floor plan')]:
        p.keyboard.press(shortcut)
        expect(p.locator('#sheet-title')).to_have_text(title)
        player.check('shortcut-'+shortcut)
        p.keyboard.press('Escape')
        expect(p.locator('dialog')).not_to_be_visible()
    player.press('.dock [data-do=rooms]')
    player.press('.map-room.locked >> nth=0')
    player.check('locked')
    p.keyboard.press('Escape')
    player.press('.spot-row:has-text("Pick up") >> nth=0')
    player.command('[data-do=take]','take')
    player.press('.open-evidence >> nth=0')
    expect(p.locator('.bag-facts')).to_be_visible()
    player.check('bag-evidence')
    player.press('.sheet [data-do=bag]')
    player.check('inventory')
    p.keyboard.press('Escape')
    # Leaving a case should start with a blank form and offer Resume.
    player.press('[data-do=leave]')
    player.press('dialog [data-do=home]')
    expect(p.locator('input[name=kinds]:checked')).to_have_count(0)
    p.reload()
    prev=player.game
    player.command('[data-do=resume]','resume')
    assert prev==player.game
    player.press('.dock [data-do=lead]')
    player.check('lead')
    p.keyboard.press('Escape')
    # Simulate a save from the previous server instance.
    p.evaluate("""() => {
        const key='pm:most-recent-v1';
        const last=JSON.parse(localStorage.getItem(key));
        localStorage.setItem(key,JSON.stringify({...last,token:'A'.repeat(32)}));
    }""")
    p.reload()
    err_index=len(errors)
    with p.expect_response(lambda r:r.url.endswith('/api/play')) as expired:
        player.press('[data-do=resume]')
    assert expired.value.status==404
    expect(p.locator('#setup-error')).to_contain_text('expired')
    expect(p.locator('#seed')).to_have_value('JUNE')
    expect(p.locator('input[name=kinds]:checked')).to_have_count(6)
    player.check('expired-save')
    errors[err_index:]=[e for e in errors[err_index:] if not(e[0]=='console' and '404' in e[1])]
    p.close()
    # Walk keyboard focus through the form and start a game without a mouse.
    user=Player(browser,url,(1050,750))
    p=user.page
    def tab_to(selector):
        for _ in range(60):
            p.keyboard.press('Tab')
            if p.evaluate("s=>document.activeElement.matches(s)",selector):return
        raise AssertionError("Cannot tab to "+selector)
    tab_to('input[value=objects]')
    p.keyboard.press('Space')
    tab_to('#generate')
    with p.expect_response(lambda r:r.url.endswith('/api/start')) as info:
        p.keyboard.press('Enter')
    assert info.value.json()['game']['config']['kinds']==['objects']
    expect(p.locator('.briefing')).to_be_visible()
    tab_to('.briefing button')
    p.keyboard.press('Enter')
    tab_to('.hot')
    p.keyboard.press('Enter')
    expect(p.locator('dialog')).to_be_visible()
    p.keyboard.press('Escape')
    expect(p.locator('.hot:focus')).to_have_count(1)
    p.close()
    print('Verified entry, keyboard traversal, inventory, shortcuts, resume and expiry')


def main():
    host=subprocess.Popen(['node','tests/replay-host.js'],cwd=ROOT,stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,encoding='utf-8',bufsize=1)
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
            mouse=Player(b,url,(1050,720))
            axe_version=mouse.page.evaluate("axe.version") if AXE else None
            mouse.select('SHORT',["paper","logic","maps"],length="short",level="classic")
            mouse.finish()
            mouse.page.close()
            for i,k in enumerate(TYPES):
                player=Player(b,url,SIZES[i%3])
                player.select('BROWSER'+str(i),[k],length='regular')
                player.finish(deliberate=True)
                player.page.close()
            for size,length,level,keyboard in [(SIZES[0],'long','classic',False),(SIZES[3],'regular','gentle',True)]:
                player=Player(b,url,size,keyboard)
                player.select('FAMILY',TYPES,length,level)
                player.finish()
                player.links()
                player.page.close()
            for num in (0,2,3,4):
                player=Player(b,url,SIZES[num%3])
                player.select('NOTE'+str(num),TYPES[:6],length='regular')
                player.finish()
                player.page.close()
            b.close()
    finally:
        host.stdin.close()
        host.wait(timeout=7)
    print(dict(stats))
    print('Observed modes',len(observed),dict(observed))
    print('Errors',len(errors),errors[:15])
    if AXE:
        print('Accessibility samples',len(checked),'violations',len(violations))
        assert not violations
    assert len(observed)>=36 and not errors and not requests, (len(errors),requests[:5])
    if REPORT:
        Path(REPORT).write_text(json.dumps({
            ENGINE:version,'solver':'Python evidence reader','stats':dict(stats),'mode_counts':dict(sorted(observed.items())),
            'axe_core':axe_version,'accessibility_samples':len(checked),'violations':violations,
            'other_errors':errors,'third_party_requests':requests
        },indent=2)+'\n')
if __name__=='__main__':main()
