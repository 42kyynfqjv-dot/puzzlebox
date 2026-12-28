"""Play the browser's automatic and pinned rotation over real local HTTP.

Use the same reproducible byte stream as scripts/regulars.js, with an
independent evidence reader and only the browser module to select the seeds.
A construction's first station can differ from the first one a visitor solves.
"""
from collections import Counter
import json
import os
from pathlib import Path
import subprocess
import sys

from replay import Player, ROOT


ROLLS = """
import {nextRoll} from './public/shuffle.js';
const output=[];
for(let i=0;i<136;i++){
  const pinned=i>=36, index=pinned?(i-36)%36:i;
  let serial=1000*(index+1)+(pinned?100000*(i-35):0);
  const stored=new Map([['puzzle:variety',index.toString(36).toUpperCase()+'2Z4']]);
  const mock={localStorage:{getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v)},
    crypto:{getRandomValues(bytes){
      bytes.fill(0);
      let n=++serial;
      for(let b=bytes.length-1;b>=3;b--){bytes[b]=n%256;n=Math.floor(n/256);}
      return bytes;
    }}};
  output.push(Array.from({length:pinned?12:100},()=>nextRoll(pinned,mock)));
}
console.log(JSON.stringify(output));
"""


def run(port):
    rolls = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', ROLLS], cwd=ROOT))
    assert len({s for row in rolls for s in row}) == 4800
    player = Player(port)
    player.http.request('GET', '/api/atlas')
    response = player.http.getresponse()
    assert response.status == 200
    sites = [v['id'] for v in json.loads(response.read())['venues']]
    assert len(set(sites)) == len(sites) == 100
    labels = 'keys objects paper logic maps order words numbers'.split()
    selections = [[k] for k in labels] + [['keys','maps','order'], ['objects','logic'],
                                          ['paper','words','numbers'], labels]
    lengths = ['short','regular','long']
    groups = {}
    for i, row in enumerate(rolls):
        fixed = i >= 36
        kinds = selections[8 if fixed else i//3]
        length = 'regular' if fixed else lengths[i%3]
        label = 'pinned' if fixed else length
        group = groups.setdefault(label, dict(games=0, puzzles=0, adjacent=0, sameFirstSolved=0,
                                               sameRules=0, sameIntro=0, overlap=Counter()))
        previous = None
        visited,roles,titles=set(),set(),set()
        for seed in row:
            cfg = dict(v='3', seed=seed, level='classic', length=length, kinds=kinds)
            if fixed:
                cfg['venue'] = sites[i-36]
            try:
                player.play(cfg)
            except Exception:
                print('Failed input', cfg, file=sys.stderr)
                raise
            case = player.game['case']
            visited.add(case['site'])
            roles.add(player.reading.role)
            titles.add(case['title'])
            rules = set(player.order)
            assert len(rules) == player.count
            group['games'] += 1
            group['puzzles'] += player.count
            if previous is not None:
                other, intro, first, family = previous
                common = len(rules & other)
                group['adjacent'] += 1
                group['sameFirstSolved'] += int(first == player.order[0])
                group['sameRules'] += int(other == rules)
                group['sameIntro'] += int(intro == case['intro'])
                group['overlap'][common] += 1
                assert other != rules
                if not fixed:
                    assert family != case['family']
                if length != 'long':
                    assert not common
            previous = (rules, case['intro'], player.order[0], case['family'])
        assert len(visited) == (1 if fixed else 100)
        group['minDistinctTitles']=min(group.get('minDistinctTitles',100),len(titles))
        group['minDistinctPlayerReasons']=min(group.get('minDistinctPlayerReasons',100),len(roles))
        assert len(roles)==len(row), (i,len(roles))
        if (i+1)%12 == 0:
            print('Complete', player.calls['recover'], 'rolls', flush=True)
    player.http.close()
    assert player.calls['start'] == player.calls['recover'] == 4800
    assert player.calls['try'] == 30700
    assert len(player.visits) == 100 and set(player.visits.values()) == {48}
    assert groups['pinned']['sameIntro'] == 0
    assert not player.calls['hint']
    return dict(completed=player.calls['recover'], acceptedFirstAttempts=player.calls['try'],
                venues=len(player.visits), modes=len(player.modes), groups=groups,
                actions=dict(player.calls), requests=sum(player.calls.values())-player.calls['blocked'],
                hints=0, retries=0)


if __name__ == '__main__':
    if not __debug__:
        sys.exit('Run without -O.')
    host = subprocess.Popen(['node', 'tests/replay-host.js'], cwd=ROOT,
                            stdin=subprocess.PIPE, stdout=subprocess.PIPE)
    try:
        result = json.dumps(run(int(host.stdout.readline())), indent=2)
        print(result)
        if '--save' in sys.argv:
            path = Path(os.getenv('REPORT_DIR', ROOT/'reports'))
            path.mkdir(exist_ok=True, parents=True)
            (path/'visitors-v3.json').write_text(result+'\n')
    finally:
        host.stdin.close()
        host.wait(timeout=10)
