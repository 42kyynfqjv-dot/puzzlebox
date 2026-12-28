"""Play all editions over HTTP from public evidence, without solution data.

The same player is used in the real-browser suite. Its only sources are what
the server lets a visitor see. Python uses no third party modules for HTTP.
"""
import argparse
import csv
import json
import os
import platform
import subprocess
import sys
import time
from collections import Counter
from http.client import HTTPConnection
from pathlib import Path

from readers import TYPES, solve
from story_reader import Reading

ROOT = Path(__file__).resolve().parents[1]
DATA = Path(os.getenv('REPORT_DIR',ROOT/'reports'))
LENGTHS = {'short': 3, 'regular': 6, 'long': 10}
HIDDEN = set(('answer expected solutions solution secret gives need history roster correct '
              'remaining ready passAt available missing targetRoom source hints prompt truth '
              'recovery nextRoom fromRoom solved visited').split())


def cases(edition, quick):
    # The CSV is a list of settings. Do not use its measurements as evidence.
    seen = set()
    path = 'fingerprints' + ('' if edition == '1' else '-v'+edition)
    files=sorted(DATA.glob(path+'-*.csv')) if edition!='1' else [DATA/(path+'.csv')]
    if quick and not files:
        # Use the first member of each full stratum, independent of
        # whether an operator keeps multi-megabyte measurements locally.
        keys = 'keys objects paper logic maps order words numbers'.split()
        mixes = [['keys','objects'],['logic','paper'],['maps','order'],['words','numbers'],
                 ['logic','numbers','order'],['words','paper','keys'],keys[:6],keys]
        prefix='ARCHIVE-' if edition=='1' else 'ANNUAL-' if edition=='3' else 'ALMANAC-'
        n=1
        for level in ('gentle','classic','expert'):
            for length in LENGTHS:
                for labels in [[k] for k in keys]+mixes:
                    yield dict(v=edition,kinds=labels,seed=prefix+str(n).zfill(5),length=length,level=level)
                    n+=20
                n+=255
        return
    if not files:
        raise SystemExit('First run node scripts/audit.js'+(' --v2' if edition=='2' else ''))
    for source in files:
      with source.open(newline='') as f:
        for row in csv.DictReader(f):
            label = row['level'], row['length'], row['categories']
            if quick and (row['cohort'] != 'strata' or label in seen):
                continue
            seen.add(label)
            yield dict(v=edition, kinds=row['categories'].split('+'), seed=row['seed'],
                       length=row['length'], level=row['level'],
                       **({'venue': row['venue']} if row.get('venue') else {}))


def audit(game):
    assert not set(game).intersection(HIDDEN|{'journal','hintCount','mistakes','total'})
    assert all(set(q)=={'id','name','skin','slot'} for q in game['spots'])
    assert all(set(q)=={'id','name','skin'} for q in game['inventory'])
    assert all(set(q)=={'id','name','x','y','z','doors'} for q in game['rooms'])
    obj = game.get('focus', {})
    assert not HIDDEN.intersection(obj)
    assert not (HIDDEN | {'kind','title'}).intersection(obj.get('board', {}))


class Explorer:
    """A visitor remembers objects they have seen and the edges of their finds.

    Each open route is tried at most once per pass. There are no public
    progress flags. Picks are based on the actual marks, not opaque IDs.
    """
    def __init__(self):
        self.modes = Counter()
        self.calls = Counter()
        self.visits = Counter()
        self.worst = 0

    def act(self, cmd, **data):
        before = self.game['revision']
        value = self.perform(cmd, **data)
        self.calls[cmd] += 1
        if 'error' in value:
            assert cmd == 'go' and value['error']=='The door stays shut.', value
            self.calls['blocked'] += 1
            return {}
        self.reading.see(value)
        self.game = value['game']
        assert self.game['revision']==before+1
        audit(self.game)
        return value['event']

    def solve_object(self, ident):
        board = self.game['focus']['board']
        mode = board['mode']
        assert TYPES[mode] in self.kinds
        if mode == 'rake':
            assert all(not any(o['cuts']) for o in board['options'])
            for side in range(4):
                self.act('sample', id=ident, index=-1, side=side)
        if mode in ('dust', 'hollow', 'powder', 'lining'):
            assert all(set(o)=={'label'} for o in board['options'])
            for i in range(len(board['options'])):
                self.act('sample', id=ident, index=i)
        leaves = []
        if mode in ('donor','manifest','certify','cabinets'):
            leaves = self.act('journal')['leaves']
        board = self.game['focus']['board']
        answer = solve(board, leaves)
        event = self.act('try', id=ident, choice=answer)
        assert event['type']=='opened', (mode,answer)
        self.modes[mode]+=1
        self.order.append(mode)
        self.completed.add(ident)

    def travel(self, room):
        if self.game['location'] != room:
            self.act('go',id=room)
        return self.game['location'] == room

    def look(self, ident):
        if self.game.get('focus',{}).get('id') != ident:
            self.act('inspect',id=ident)
        obj = self.game['focus']
        assert obj['id']==ident
        self.seen.add(ident)
        if 'cut' in obj:
            torn = tuple(obj['cut']['edge'])
            self.objects[ident] = (self.game['location'],torn)
            for oid,shape in list(self.finds.items()):
                if shape!=torn:
                    continue
                assert self.act('place',id=oid)['type']=='fit'
                self.finds.pop(oid)
        if 'board' in self.game['focus']:
            self.solve_object(ident)
            self.objects.pop(ident,None)
        obj = self.game['focus']
        for x in obj.get('inside',[]):
            self.act('take',id=x['id'])
            paper=self.act('read',id=x['id'])['paper']
            if 'cut' in paper:
                self.finds[x['id']]=tuple(paper['cut']['edge'])
            else:
                assert paper['skin']=='pass'
                self.locked.clear()
        if obj.get('sealed'):
            leaves = self.act('journal')['leaves']
            assert len(leaves)==len(self.completed)==self.count
            assert len({x['time'] for x in leaves})==self.count
            assert all(x['quote'] and x['author'] and x['place'] for x in leaves)
            self.act('recover')

    def visit(self, config):
        self.order = []
        self.objects, self.finds = {},{}
        self.completed, self.locked, self.seen = set(),set(),set()
        self.kinds=set(config['kinds'])
        self.count=max(LENGTHS[config['length']],len(self.kinds))
        g=self.game
        assert not g['inventory'] and g['revision']==0 and 'focus' not in g and 'ending' not in g
        audit(g)
        assert set(g['config']['kinds']) == self.kinds
        assert all(g['config'][k]==v for k,v in config.items() if k!='kinds')
        if 'venue' in config:
            assert g['case']['site']==config['venue']
        self.visits[g['case']['site']]+=1
        explored=set()
        steps=sum(self.calls.values())
        for _ in range(150):
            g=self.game
            if 'ending' in g:
                assert not self.finds
                assert g['ending']['headline'] and g['ending']['returnText']
                assert len(self.order)==self.count and {TYPES[m] for m in self.order}==self.kinds
                self.worst=max(self.worst,sum(self.calls.values())-steps)
                return
            todo = sorted((s for s in g['spots'] if s['id'] not in self.seen),key=lambda x:x['name'])
            if todo:
                self.look(todo[0]['id'])
                continue
            explored.add(g['location'])
            pair=next(((ident,k) for ident,(k,x) in self.objects.items() if x in self.finds.values()),None)
            if pair:
                ident,location=pair
                assert self.travel(location)
                self.look(ident)
                continue
            left=[r for r in g['rooms'] if r['id'] not in explored|self.locked]
            assert left,'Stranded'
            r=min(left,key=lambda a:a['name'])
            if not self.travel(r['id']):
                self.locked.add(r['id'])
        raise AssertionError('Exceeded visit limit')


class Player(Explorer):
    def __init__(self,port):
        super().__init__()
        self.http=HTTPConnection('127.0.0.1',port,timeout=10)
        self.bytes=0

    def post(self,action,token=None):
        headers={'Content-Type':'application/json'}
        if token:
            headers['X-Case-Token']=token
        self.http.request('POST','/api/play' if token else '/api/start',json.dumps(action),headers)
        response=self.http.getresponse()
        raw=response.read()
        self.bytes+=len(raw)
        value=json.loads(raw)
        if action.get('cmd')=='go' and response.status==409:
            assert value=={'error':'The door stays shut.'}
        else:
            assert response.status==(200 if token else 201),(action,response.status,raw[:320])
        return value

    def perform(self,cmd,**data):
        return self.post(dict(cmd=cmd,revision=self.game['revision'],**data),self.token)

    def play(self,config):
        rsp=self.post(config)
        self.calls['start']+=1
        self.reading=Reading(rsp)
        self.game,self.token=rsp['game'],rsp['token']
        self.visit(config)


def run(args,edition,port):
    player=Player(port)
    seeds,settings=set(),Counter()
    roles,stories,endings,asides=set(),set(),set(),set()
    signed=0
    t0=time.monotonic()
    for config in cases(edition,args.quick):
        assert config['seed'] not in seeds
        try:
            player.play(config)
        except Exception:
            print('Failed input',config, file=sys.stderr, flush=True)
            raise
        book=player.reading
        roles.add(book.role)
        assert book.coda
        endings.add(book.coda)
        stories.add((book.role,book.scene,book.coda))
        signed+=len(book.signed)
        asides.update(book.objects.values())
        seeds.add(config['seed'])
        settings[(tuple(sorted(config['kinds'])),config['length'],config['level'])]+=1
        if len(seeds)%500==0:
            print(f'Edition {edition}, {len(seeds)} journeys in {time.monotonic()-t0:.1f}s',flush=True)
    player.http.close()
    suffix='' if edition=='1' else '-v'+edition
    if not args.quick:
        report=json.loads((DATA/('audit'+suffix+'.json')).read_text())
        assert len(settings)==255*9
        assert len(seeds)==report['jobs']
        assert report['modes']==player.modes
        assert report['venues']==player.visits
        assert report['puzzles']==player.calls['try']
        assert len(player.modes)=={'1':36,'2':49,'3':108}[edition]
    assert player.calls['start']==player.calls['recover']==len(seeds)
    data=dict(python=platform.python_version(),edition=edition,completed=len(seeds),
              category_sets=len({k[0] for k in settings}),settings_combinations=len(settings),
              single_category_completions=sum(n for (k,_,_),n in settings.items() if len(k)==1),
              venues=len(player.visits),requests=sum(player.calls.values())-player.calls['blocked'],
              public_story_checks=dict(distinct_roles=len(roles),distinct_openings_and_endings=len(stories),
                  distinct_personal_endings=len(endings),signed_excerpts=signed,observed_local_details=len(asides)),
              body_bytes=player.bytes,actions=dict(player.calls),accepted_first_attempts=player.calls['try'],
              hints=0,retries=0,mode_counts=dict(sorted(player.modes.items())))
    raw=json.dumps(data,indent=2)
    print(raw)
    if args.save:
        (DATA/('independent'+suffix+'.json')).write_text(raw+'\n')


def main():
    if not __debug__:
        sys.exit('These checks need Python without -O.')
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--edition',choices=['1','2','3','both','all'],default='3')
    flags=parser.add_mutually_exclusive_group()
    flags.add_argument('--quick',action='store_true')
    flags.add_argument('--save',action='store_true')
    args=parser.parse_args()
    host=subprocess.Popen(['node','tests/replay-host.js'],cwd=ROOT,stdin=subprocess.PIPE,stdout=subprocess.PIPE)
    try:
        port=int(host.stdout.readline().strip())
        for edition in {'all':'123','both':'12'}.get(args.edition,args.edition):
            run(args,edition,port)
    finally:
        host.stdin.close()
        host.wait(timeout=10)


if __name__=='__main__':
    main()
