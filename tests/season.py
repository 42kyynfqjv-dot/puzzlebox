"""Visit every new automatic position using only public evidence over HTTP.

A fixed address gets 39 consecutive rolls. Each automatic tour has 100
stops. Independently verify the art and the story on each closing page.
"""
from collections import Counter
import json
import os
from pathlib import Path
import subprocess
import sys
import time
from replay import Player, ROOT

ROLLS = """
import {turns} from './tests/calendar-cases.js';
console.log(JSON.stringify([...turns(JSON.parse(process.argv[1]),2)]));
"""


def run(port):
    visitor=Player(port)
    visitor.http.request('GET','/api/atlas')
    res=visitor.http.getresponse()
    assert res.status==200
    places=[site['id'] for site in json.loads(res.read())['venues']]
    configs=json.loads(subprocess.check_output(
        ['node','--input-type=module','-e',ROLLS,json.dumps(places)],cwd=ROOT))
    assert len(configs)==len({c['seed'] for c in configs})==7800
    orders=set()
    at={site:set() for site in places}
    captions={}
    reports={}
    matrix=Counter()
    starts=set()
    tickets=Counter()
    decisions=Counter()
    stamps=set()
    start=time.monotonic()
    samples=0
    for cfg in configs:
        matrix[('venue' in cfg,tuple(cfg['kinds']),cfg['level'],cfg['length'])]+=1
        try:
            visitor.play(cfg)
            case=visitor.game['case']
            starts.add((visitor.reading.role,visitor.reading.scene))
            if visitor.reading.desk:
                decisions[visitor.reading.desk]+=1
            note=visitor.reading.ticket
            if note:
                tickets[note['kind']]+=1
                stamps.add((case['site'],note['ink']))
            if visitor.reading.cutting:
                cut=visitor.reading.cutting
                site=case['site']
                at[site].add(cut['headline'])
                record=(cut['caption'],site,cut['text'])
                assert reports.setdefault(cut['headline'],record)==record
                picture=tuple(cut['art'])
                assert captions.setdefault(cut['caption'],(site,picture))==(site,picture)
                if visitor.reading.carbon:
                    orders.add(visitor.reading.carbon['words'])
                samples+=1
        except Exception:
            print('Failed input',cfg,file=sys.stderr)
            raise
        if visitor.calls['recover']%650==0:
            print('Complete',visitor.calls['recover'],'of 7800',flush=True,file=sys.stderr)
    visitor.http.close()
    assert visitor.calls['start']==visitor.calls['recover']==7800
    assert not visitor.calls['hint']
    assert set(visitor.visits)==set(places) and set(visitor.visits.values())=={78}
    assert len(matrix)==2*255*3*3
    assert len(captions)==len({v[1] for v in captions.values()})==500
    assert len(reports)==len({v[2] for v in reports.values()})==1000
    assert set(map(len,at.values()))=={10}
    assert set(tickets)=={'delivery receipt','claim ticket','release order'}
    assert {site for site,_ in stamps}==set(places)
    assert set(decisions)=={'subscription ledger','lighting inspection','duty card','stack of signatures'}
    return dict(completed=visitor.calls['recover'],puzzles=visitor.calls['try'],venues=len(places),
                visitsPerVenue=78,modes=len(visitor.modes),configurationGroups=len(matrix),
                illustratedFinishes=samples,distinctOpeningPairs=len(starts),
                collections=dict(tickets),venueInkPairs=len(stamps),staffDecisions=dict(decisions),
                exhibits=len(captions),occasions=len(reports),differentLabels=len(orders),
                actions=dict(visitor.calls),requests=sum(visitor.calls.values())-visitor.calls['blocked'],
                bytes=visitor.bytes,elapsedSeconds=round(time.monotonic()-start,2),hints=0,retries=0)


if __name__=='__main__':
    if not __debug__:
        sys.exit('Run without -O.')
    host=subprocess.Popen(['node','tests/replay-host.js'],cwd=ROOT,stdin=subprocess.PIPE,stdout=subprocess.PIPE)
    try:
        out=json.dumps(run(int(host.stdout.readline())),indent=2)
        if '--save' in sys.argv:
            path=Path(os.getenv('REPORT_DIR',ROOT/'reports'))
            path.mkdir(exist_ok=True,parents=True)
            (path/'calendar.json').write_text(out+'\n')
        print(out)
    finally:
        host.stdin.close()
        assert not host.wait(timeout=20)
