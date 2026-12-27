"""Test the public HTTP game with an independent standard-library Python player.

Uses only the setting columns of the audit CSV. Each answer is submitted once
on a fresh game. No solution, grading or world-generation module is loaded.
"""
import argparse
import csv
import json
import platform
import re
import subprocess
import sys
from collections import Counter
from http.client import HTTPConnection
from pathlib import Path

from readers import TYPES, solve

ROOT = Path(__file__).resolve().parents[1]
PRIVATE = re.compile(rb'"(?:solutions?|answers?|secret|expected|gives|history|roster|correct)"\s*:', re.I)
LENGTHS = {'short': 3, 'regular': 6, 'long': 10}


def cases(quick):
    # Ignore all structural measurements when playing. For quick checks use
    # the first example in each of the 144 hand-selected strata.
    seen = set()
    with (ROOT / 'reports/fingerprints.csv').open(newline='') as f:
        for row in csv.DictReader(f):
            label = row['level'], row['length'], row['categories']
            if quick and (row['cohort'] != 'strata' or label in seen):
                continue
            seen.add(label)
            yield dict(kinds=row['categories'].split('+'), seed=row['seed'],
                       length=row['length'], level=row['level'])


class Player:
    def __init__(self, port):
        self.http = HTTPConnection('127.0.0.1', port, timeout=10)
        self.modes = Counter()
        self.calls = Counter()
        self.found = 0

    def post(self, action, token=None):
        headers = {'Content-Type': 'application/json'}
        if token:
            headers['X-Case-Token'] = token
        self.http.request('POST', '/api/play' if token else '/api/start', json.dumps(action), headers)
        response = self.http.getresponse()
        raw = response.read()
        assert response.status == (200 if token else 201), (action, response.status, raw[:300])
        assert not PRIVATE.search(raw)
        self.calls[action['cmd'] if token else 'start'] += 1
        return json.loads(raw)

    def play(self, config):
        start = self.post(config)
        token, g = start['token'], start['game']
        required = set(config['kinds'])
        n = max(len(required), LENGTHS[config['length']])
        assert g['total'] == n and set(g['config']['kinds']) == required
        assert g['revision'] == 0 and not g['journal'] and not g['inventory']
        assert 'ending' not in g and 'recovery' not in g
        seen, played, solved = set(), set(), set()
        for revision in range(65):
            assert not g['hintCount'] and not g['mistakes'] and g['revision'] == revision
            assert len(g['journal']) == len(solved)
            seen.add(g['location'])
            if 'ending' in g:
                assert played == required and len(solved) == n
                assert len(seen) == len(g['rooms']) and not any(x['remaining'] for x in g['rooms'])
                assert g['ending']['headline'] and g['ending']['returnText']
                assert all(q['text'] and q['quote'] for q in g['journal'])
                dates = [q['time'] for q in g['journal']]
                assert dates == sorted(set(dates))
                return
            todo = [s for s in g['spots'] if not s['done'] and (s['type'] == 'pickup' or s['ready'])]
            if 'recovery' in g:
                assert len(solved) == n and g['recovery'] == g['location']
                action = {'cmd': 'recover'}
            elif todo:
                # Prefer a loose object over an installed one. Within a room
                # sort by printed title instead of the service's spot order.
                s = min(todo, key=lambda x: (x['type'],x['name']))
                if s['type'] == 'pickup':
                    action = {'cmd': 'take', 'id': s['id']}
                    self.found += 1
                else:
                    b = s['board']
                    assert b['kind'] == s['kind'] and b['kind'] in required
                    assert not s['hints'] and s['id'] not in solved
                    assert set(s['used']) <= {x['id'] for x in g['inventory']}
                    try:
                        choice = solve(b, g['journal'])
                    except Exception:
                        print('Unresolved puzzle', b['mode'], b['title'], file=sys.stderr)
                        raise
                    assert choice and (b['selection'] == 'set' or len(choice) == b['count'])
                    action = {'cmd': 'try', 'id': s['id'], 'choice': choice}
                    self.modes[b['mode']] += 1
                    played.add(b['kind'])
                    solved.add(s['id'])
            else:
                open_leads = [r for r in g['rooms'] if r['available'] and r['playable']]
                assert open_leads
                dest = max(open_leads, key=lambda r: (r['playable'], r['remaining'], r['name']))
                assert dest['id'] != g['location']
                action = {'cmd': 'go', 'id': dest['id']}
            response = self.post(dict(action, revision=revision), token)
            if action['cmd'] == 'try':
                assert response['event']['type'] == 'found', (b['mode'], b['title'])
            g = response['game']
        raise AssertionError('Game exceeded 65 moves')


def main():
    if not __debug__:
        sys.exit('Run without -O so that checks are enabled.')
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--quick', action='store_true')
    mode.add_argument('--save', action='store_true')
    args = parser.parse_args()
    host = subprocess.Popen(['node', 'tests/replay-host.js'], cwd=ROOT, stdin=subprocess.PIPE, stdout=subprocess.PIPE)
    seeds = set()
    strata = Counter()
    try:
        bot = Player(int(host.stdout.readline().strip()))
        for config in cases(args.quick):
            assert config['seed'] not in seeds
            try:
                bot.play(config)
            except Exception:
                print('Failed input', config, file=sys.stderr)
                raise
            seeds.add(config['seed'])
            # Three of the named mixes list categories in a different order
            # than the all-subsets sweep. They describe the same selections.
            strata[(tuple(sorted(config['kinds'])), config['length'], config['level'])] += 1
            if len(seeds) % 500 == 0:
                print('Completed', len(seeds), flush=True)
        bot.http.close()
    finally:
        host.stdin.close()
        host.wait(timeout=10)
    if not args.quick:
        assert len(strata) == 255 * 9
        assert len(seeds) == 6175
        assert set(bot.modes) == set(TYPES)
        # Only after the player has finished, check the mode totals against
        # what the JavaScript audit reported, including every single category.
        report = json.loads((ROOT/'reports/audit.json').read_text())
        assert report['modes'] == bot.modes
        assert report['puzzles'] == bot.calls['try']
    assert bot.calls['start'] == bot.calls['recover'] == len(seeds)
    data = {
        'python': platform.python_version(), 'completed': len(seeds),
        'category_sets': len({s[0] for s in strata}), 'settings_combinations': len(strata),
        'single_category_completions': sum(n for (k, _, _), n in strata.items() if len(k) == 1),
        'requests': sum(bot.calls.values()), 'actions': dict(bot.calls),
        'accepted_first_attempts': bot.calls['try'], 'hints': 0, 'retries': 0,
        'mode_counts': dict(sorted(bot.modes.items())),
    }
    raw = json.dumps(data, indent=2)
    print(raw)
    if args.save:
        (ROOT / 'reports/independent.json').write_text(raw + '\n')


if __name__ == '__main__':
    main()
