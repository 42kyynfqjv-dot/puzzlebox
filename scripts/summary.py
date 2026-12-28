"""Recount the CSV without importing any app or audit code. Stdlib only."""
from collections import Counter
from csv import DictReader
from pathlib import Path
import json
import sys
import os

root = Path(os.getenv('REPORT_DIR',Path(__file__).resolve().parent.parent/'reports'))
suffix = '' if '--legacy' in sys.argv else '-v2' if '--v2' in sys.argv else '-v3'
parts = sorted(root.glob('fingerprints'+suffix+'-*.csv')) if suffix else [root/'fingerprints.csv']
rows = [r for p in parts for r in DictReader(p.read_text().splitlines())]
audit = json.loads((root / ('audit'+suffix+'.json')).read_text())
n = len(rows)
assert n == len({r['seed'] for r in rows}) == audit['jobs']
assert sum(int(r['states']) for r in rows) == audit['groups']['all']['states']
assert sum(int(r['solve_orders']) for r in rows) == audit['groups']['all']['totalOrders']
assert all((int(r['branch_states']) > 0) == (int(r['solve_orders']) > 1) for r in rows)
counts={'strata':2880, 'power':2295, 'fixed':1000}
if suffix:
    counts.update({'venue':7200,'venue-mix':900})
    singles=Counter((r['venue'],r['categories'],r['level'],r['length']) for r in rows if r['cohort']=='venue')
    assert len(singles)==7200 and set(singles.values())=={1}
    assert len({x[0] for x in singles})==100
    blends=Counter((r['venue'],r['level'],r['length']) for r in rows if r['cohort']=='venue-mix')
    assert len(blends)==900 and set(blends.values())=={1}
assert Counter(r['cohort'] for r in rows)==counts

def measure(group):
    count = len(group)
    dag = Counter(r['evidence'] for r in group)
    return {
        'cases':count, 'evidence':len(dag),
        **{k:len({r[k] for r in group}) for k in ('geography','mechanics','combined','history')},
        'branching':sum(int(r['solve_orders']) > 1 for r in group),
        'most_common_evidence_count':max(dag.values()),
        # Choose two distinct rows uniformly without replacement.
        'same_evidence_pair_percent':round(100*sum(a*(a-1) for a in dag.values())/(count*(count-1)), 3),
    }

def actual_length(r):
    return max({'short':3,'regular':6,'long':10}[r['length']],len(r['categories'].split('+')))

assert sum(map(actual_length,rows)) == audit['puzzles']
out = {s:measure(group) for s,group in [('all',rows),('fixed',[r for r in rows if r['cohort']=='fixed'])]}
for name, summary in out.items():
    for k, v in summary.items():
        if k in audit['groups'][name]:
            assert audit['groups'][name][k] == v

for d in ('gentle', 'classic', 'expert'):
    out['balanced/'+d] = measure([r for r in rows if r['level']==d and r['cohort']!='fixed'])
for k in ('keys', 'objects', 'paper', 'logic', 'maps', 'order', 'words', 'numbers'):
    out['single/'+k] = measure([r for r in rows if r['categories']==k])
    for d in ('gentle', 'classic', 'expert'):
        out['single/'+k+'/'+d] = measure([r for r in rows if r['categories']==k and r['level']==d])
for size in sorted({actual_length(r) for r in rows}):
    out['puzzles/'+str(size)] = measure([r for r in rows if actual_length(r)==size])

print('group                       cases   DAGs   with rooms   combined    branch    repeat %')
for label,q in out.items():
    print(f"{label:27}{q['cases']:6}{q['evidence']:7}{q['geography']:13}"
          f"{q['combined']:11}{q['branching']:10}{q['same_evidence_pair_percent']:12.3f}")

if '--save' in sys.argv:
    (root / ('groups'+suffix+'.json')).write_text(json.dumps(out,indent=2) + '\n')
