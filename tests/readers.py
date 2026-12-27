"""A second implementation of the games' rules, using just public evidence.

This is a test player, independent of the JavaScript generator, validator and
grader. Each reader returns one move, without hints, guesses or retries. Use
only built-in Python types so no dependency install is needed.
"""
from field import read_field
from itertools import combinations, permutations
from string import ascii_uppercase

CATEGORIES = {
    "keys": "imprint register ring cupboard ward split pins aperture floret ringline boltbank keytrail keywheel",
    "objects": "hollow toolkit slide dust rake slider lookingglass lining powder lantern compass threadpath shifted",
    "paper": "tear carbon patch postcard panorama fold folios overprint cyanotype binding insets flipbook washes",
    "logic": "roster dispute hooks alibi manifest cabinets certify donor table credit circuit chain relief photoqueue badges shifts crews routing counterfoils testimony parcels",
    "maps": "missing trail sight porter sweep docket skyline mirrors compassrose alley drains awning banquette crossing",
    "order": "procedure latches relay tubes braid sorter pulleys barrel hoppers rails paddles grilles carousel interchange",
    "words": "acrostic telegram stencil wheel ribbon typecase proof cancellation flags weave carriage compounds punchcard",
    "numbers": "ledger weigh freight clockwork scale postage cordial connections gearing tesserae till ribboncut reminders",
}
TYPES = {mode: kind for kind, modes in CATEGORIES.items() for mode in modes.split()}
COMPASS = [-1j, 1, 1j, -1]


def only(seq):
    """Require a unique interpretation before attempting the move."""
    first, = seq
    return first


def tubing(cols, rows, parts, ports):
    """Walk the capsule from the sender, turning only at the elbows.

    The service tries joint orientations in grid order. This player follows
    the tube itself to the receiver, disallowing revisits and unused pieces.
    """
    start = only(x for x in ports if x['start'])
    end = only(x for x in ports if not x['start'])
    angles = [None] * len(parts)

    def flow(i, incoming):
        if angles[i] is not None:
            return
        straight = parts[i]['straight']
        for bend in [2] if straight else [1, -1]:
            outgoing = (incoming + bend) % 4
            angles[i] = incoming % 2 if straight else (incoming if bend == 1 else outgoing)
            if i == end['cell']:
                if outgoing == end['side'] and None not in angles:
                    yield angles.copy()
            else:
                p = complex(i % cols, i // cols) + COMPASS[outgoing]
                if 0 <= p.real < cols and 0 <= p.imag < rows:
                    yield from flow(int(p.real + p.imag * cols), (outgoing + 2) % 4)
            angles[i] = None

    return only(flow(start['cell'], start['side']))


def location(b, facts):
    """Coordinates are complex numbers with clockwise quarter turns given by i."""
    mode = b['mode']
    pos = lambda o: complex(o['x'], o['y'])
    spec = {x['t']: x for x in facts}
    if mode == 'porter':
        floor = {pos(o): o for o in b['options']}
        p = only(x for x, room in floor.items() if room['label'] == spec['destination']['room'])
        for step in reversed(spec['footsteps']['route']):
            before = p - COMPASS[step]
            assert floor[before]['label'] in floor[p]['doors']
            p = before
        return p
    n = b['size']
    if mode == 'trail':
        p = only(pos(x) for x in spec['landmarks']['spots'] if x['name'] == b['landmark'])
        facing = COMPASS[b['facing']]
        for step in spec['steps']['dirs']:
            facing = (facing * (1j ** step['dir'])) if step['relative'] else COMPASS[step['dir']]
            p += facing
            assert 0 <= p.real < n and 0 <= p.imag < n
        return p
    if mode == 'missing':
        center = complex(n - 1, n - 1) / 2
        plans = {q['name']: {center + (pos(x) - center) * (-1j) ** q['turns'] for x in q['blocks']}
                 for q in facts}
        return only(plans['Today’s survey'] - plans['Original plan'])
    assert mode == 'sight'
    candidates = set(map(pos, b['options']))
    directions = {'north': 1j, 'east': -1, 'south': -1j, 'west': 1}
    corners = {'north': n-1, 'east': (n-1)*(1+1j), 'south': (n-1)*1j, 'west': 0}
    for q in facts:
        ahead = directions[q['side']]
        j = q['line'].index(q['landmark']) + q['offset']
        origin = corners[q['side']] + j * ahead * 1j
        candidates.intersection_update(origin + i * ahead for i in range(n))
    return only(candidates)


def solve(b, journal):
    mode, options, facts = b['mode'], b['options'], b['facts']
    assert mode in TYPES and 'kind' not in b
    if facts and facts[0]['t']=='field':
        assert all(q['art']==mode for q in facts)
        return read_field(b)
    if mode in EXTENDED:
        return extended(b)
    labels = [x['label'] for x in options]
    size, k = len(labels), b['count']
    assert len(set(labels)) == size <= 25
    spec = {x['t']: x for x in facts}
    pairs = lambda: permutations(range(size), k)
    def pick(test):
        return [only(i for i, o in enumerate(options) if test(o))]
    def select(name):
        return [labels.index(name)]
    def match(obj, q):
        return (obj[q['field']] in q['values']) != q['negative']

    if mode == 'cupboard':
        # Trace backwards, reading which drawer supplies each key.
        supplies = {x['key']: x['label'] for x in spec['spares']['rows'] if x['key']}
        order = select(b['target'])
        while (key := options[order[0]]['lock']) != spec['firstKey']['key']:
            j = labels.index(supplies[key])
            assert j not in order
            order.insert(0, j)
        return order
    if mode == 'ring':
        cuts = {x['slot']: x['shape'][::-1] if x['rev'] else x['shape'] for q in facts for x in q['locks']}
        return [only(i for i, o in enumerate(options) if o['cut'] == cuts[slot]) for slot in b['slots']]
    if mode == 'imprint':
        rows = [q['shape'][::-1] if q['rev'] else q['shape'] for q in facts]
        full = [only(v for v in heights if v is not None) for heights in zip(*rows)]
        return pick(lambda o: o['cut'] == full)
    if mode in ('register', 'hollow'):
        return pick(lambda o: all(match(o, q) for q in facts))
    if mode == 'dust':
        marks = [tuple(o['details'][q['field']] for q in facts) for o in options]
        return list(only((a, c) for a, c in combinations(range(size), 2) if marks[a] == marks[c]))
    if mode == 'toolkit':
        tool = {'slotted stud': 'Coin', 'wire loop': 'Hook', 'dusty groove': 'Brush', 'loose iron pin': 'Magnet',
                'tight seam': 'Wedge', 'folded tab': 'Tweezers', 'threaded socket': 'Handle'}
        assert {x['tool'] for x in spec['manual']['guide']} == set(labels)
        return [labels.index(tool[x['feature']]) for x in spec['layers']['layers']]
    if mode == 'slide':
        above = {p['bottom']: p['top'] for q in facts for p in q['pairs']}
        path = [b['target']]
        while path[-1] in above:
            assert above[path[-1]] not in path
            path.append(above[path[-1]])
        return [labels.index(label) for label in reversed(path)]

    if mode == 'patch':
        edges = {x['side']: x['shape'] for x in facts}
        return pick(lambda o: o['top'] == edges['bottom'] and o['bottom'] == edges['top'])
    if mode in ('tear','carbon'):
        slips = {x['label']: x for q in facts for x in q['slips']}
        def joins(seq):
            row = [slips[labels[i]] for i in seq]
            if mode == 'tear':
                if row[0]['top'] is not None or row[-1]['bottom'] is not None:
                    return False
                return all(a['bottom'] == z['top'] and a['bottom'] for a, z in zip(row, row[1:]))
            return all(a['text'].split()[-1] == z['text'].split()[0] for a, z in zip(row, row[1:]))
        return list(only(path for path in pairs() if joins(path)))
    if mode == 'postcard':
        sides = {labels.index(x['label']): x['sides'] for q in facts for x in q['tiles']}
        # Match two candidate rows, then check both central seams.
        rows = [(a, c) for a, c in permutations(range(size), 2)
                if sides[a][1] and sides[a][1] == sides[c][3]]
        return list(only(t + u for t in rows for u in rows if len(set(t+u)) == 4 and
                         all(sides[i][2] and sides[i][2] == sides[j][0] for i, j in zip(t,u))))

    if mode in ('manifest', 'cabinets', 'certify', 'donor'):
        # File the earlier discoveries ourselves. Don't depend on the recap.
        records = sorted([q['exhibit'] for q in journal if 'exhibit' in q], key=lambda x: x['time'])
        assert records == sorted(facts, key=lambda q: q['time'])
        if mode == 'certify':
            return pick(lambda o: all(match(o['details'], q) for q in records))
        if mode == 'donor':
            eligible = set(labels)
            for q in records:
                eligible.intersection_update(x['person'] for x in q['rows']
                                             if (x['post'] in q['places']) != q['negative'])
            return select(only(eligible))
        if mode == 'cabinets':
            at = records[0]['label']
            for q in records[1:]:
                at = {q['a']: q['b'], q['b']: q['a']}.get(at, at)
            return select(at)
        at = records[0]['value']
        for q in records[1:]:
            at = only(x['to'] for x in q['rows'] if x['from'] == at)
        return select(at)
    if mode == 'roster':
        allowed = {name: set(b['posts']) for name in labels}
        for q in facts:
            places = allowed[q['person']]
            if q['excluded']:
                places.difference_update(q['places'])
            else:
                places.intersection_update(q['places'])
        assigned = {}
        while allowed:
            name = next(x for x in allowed if len(allowed[x]) == 1)
            post = only(allowed.pop(name))
            assigned[post] = name
            for places in allowed.values():
                places.discard(post)
        return select(assigned[b['target']])
    if mode == 'alibi':
        logs = {q['arrival']: {r['person']: r['mark'] for r in q['rows']} for q in facts}
        before = set(b['signals'][:b['signals'].index(b['target'])])
        return select(only(x for x in labels if logs[True][x] in before and logs[False][x] not in before))
    if mode == 'hooks':
        # Eliminate the leftmost coat in each remaining group.
        edges = [(q['b'], q['a']) if q['right'] else (q['a'], q['b']) for q in facts]
        remaining = set(labels)
        ordered = []
        while remaining:
            first = only(remaining - {r for l, r in edges if l in remaining})
            remaining.remove(first)
            ordered.append(first)
        return select(ordered[b['hooks'].index(b['target'])])
    if mode == 'dispute':
        by_name = {q['speaker']: (set(labels)-set(q['who']) if q['excluded'] else set(q['who'])) for q in facts}
        # Withdraw each statement, intersect the others, then require a contradiction.
        witness, signer = only((name, candidate) for name in labels for candidate in
                               (set.intersection(*(s for x, s in by_name.items() if x != name)) - by_name[name]))
        return select(witness if b['findMistake'] else signer)

    if TYPES[mode] == 'maps':
        p = location(b, facts)
        return pick(lambda o: complex(o['x'], o['y']) == p)
    if mode == 'tubes':
        return tubing(b['cols'], b['rows'], options, facts)
    if mode == 'relay':
        socket = {x['start']: x['shape'] for x in facts}
        def connects(seq):
            pin = socket[True]
            for i in seq:
                if options[i]['input'] != pin:
                    return False
                pin = options[i]['output']
            return pin == socket[False]
        return list(only(seq for seq in pairs() if connects(seq)))
    if mode == 'procedure':
        edges = []
        for q in facts:
            if q['t'] == 'between':
                edges.extend([(q['start'], q['middle']), (q['middle'], q['end'])])
            else:
                edges.append((q['b'], q['a']) if q['after'] else (q['a'], q['b']))
        todo = set(labels)
        result = []
        while todo:
            x = only(todo - {z for y, z in edges if y in todo})
            todo.remove(x)
            result.append(labels.index(x))
        return result
    if mode == 'latches':
        levers = {l['label']: set(l['moves']) for q in facts for l in q['links']}
        shut = set(b['shut'])
        undecided = set(labels)
        turns = []
        while undecided:
            for bolt in labels:
                affected = [lever for lever in undecided if bolt in levers[lever]]
                if len(affected) == 1:
                    lever = affected[0]
                    if bolt in shut:
                        turns.append(labels.index(lever))
                        shut.symmetric_difference_update(levers[lever])
                    undecided.remove(lever)
                    break
            else:
                raise AssertionError('No free bolt to resolve')
        assert not shut
        return sorted(turns)

    if mode == 'acrostic':
        rule = spec['reading']
        letters = ''.join(x[rule['index']][0] for x in spec['index']['rows'])
        return select(letters[::-1] if rule['reverse'] else letters)
    if mode == 'telegram':
        book = {x['phrase']: x['label'] for x in spec['codebook']['rows']}
        seq = [labels.index(book[x]) for x in spec['wire']['message']]
        return seq[::-1] if spec['wire']['reverse'] else seq
    if mode == 'stencil':
        stencil = spec['stencil']
        holes = stencil['holes']
        return select(''.join(row[-1-i if stencil['flip'] else i] for i, row in zip(holes, spec['type']['cells'])))
    if mode == 'wheel':
        tab, line = spec['alignment'], spec['codedLabel']
        # The two printed letters give the alignment. Use the supplied rule.
        shift = ord(tab['inside']) - ord(tab['outside'])
        text = ''.join(ascii_uppercase[(ascii_uppercase.index(c) + shift) % 26] for c in line['text'])
        return select(text[::-1] if line['reverse'] else text)

    if mode == 'ledger':
        balance = spec['opening']['opening']
        return select(str(balance + sum(x['sign']*x['packs']*x['amount'] for x in spec['changes']['changes'])))
    if mode == 'weigh':
        weight = spec['tare']['empty'] + spec['tare']['extra'] + spec['contents']['each'] * spec['contents']['units']
        return pick(lambda x: x['weight'] == weight)
    if mode == 'freight':
        weight = spec['gross']['load'] - spec['cart']['tare']
        return list(only(choices for n in range(1, size+1) for choices in combinations(range(size), n)
                         if sum(options[i]['weight'] for i in choices) == weight))
    if mode == 'clockwork':
        hours, minutes = map(int, b['stamp'].split(':'))
        job = spec['jobDuration']
        h, m = divmod(hours*60 + minutes - job['work'] - job['rest'] + spec['clockDrift']['drift'], 60)
        return select(f'{h:02d}:{m:02d}')
    raise ValueError(mode)

EXTENDED = set(('ward split rake slider panorama fold sweep docket braid sorter '
                'ribbon typecase scale postage table credit circuit chain relief').split())


def shortest_path(start, goal, moves):
    """Explore back from a photo. Retain all shortest paths to each state."""
    wave = {goal: [()]}
    prior = {goal}
    for _ in range(10):
        if start in wave:
            return list(only(wave[start]))
        upcoming = {}
        for state, paths in wave.items():
            for neighbour, index in moves(state):
                if neighbour not in prior:
                    incoming = upcoming.setdefault(neighbour, [])
                    incoming.extend((index,) + p for p in paths)
                    del incoming[2:]
        prior.update(upcoming)
        wave = upcoming
        assert len(prior) < 6000
    raise AssertionError('Unreachable photograph')


def route(board, source, target):
    # Work back from the last square, enumerating the preceding square.
    pos = {complex(q['x'], q['y']): i for i, q in enumerate(board)}
    def step(path):
        if len(path) == len(board):
            if path[0] == source:
                yield path
            return
        if path[0] == source:
            return
        a = board[path[0]]
        location = complex(a['x'], a['y'])
        for d in COMPASS:
            if location+d in pos and pos[location+d] not in path:
                yield from step([pos[location+d]] + path)
    return only(step([target]))


def dispatch(options, walk, finish):
    # Trace backwards. On taking the stairs the runner keeps facing the
    # same way. Each turn on the slip took place before crossing the door.
    plan = {(complex(o['x'], o['y']), o['z']): o for o in options}
    arrival = only(k for k, v in plan.items() if v['label'] == finish)
    bearings = dict(zip('NESW', COMPASS))
    endings = [bearings[walk['last']]] if walk['last'] else COMPASS
    pairs = {(arrival, d) for d in endings}
    for s in reversed(walk['steps']):
        prev = set()
        for at, d in pairs:
            if s in bearings and bearings[s] != d:
                continue
            xy, z = at
            if s in ['up', 'down']:
                a = xy, z + (1 if s == 'down' else -1)
            else:
                a = xy - d, z
            if a not in plan or plan[at]['label'] not in plan[a]['doors']:
                continue
            if s in bearings:
                prev.update((a, before) for before in COMPASS)
            else:
                factor = {'left': 1j, 'right': -1j, 'back': -1}.get(s, 1)
                prev.add((a, d * factor))
        pairs = prev
    origins = {options.index(plan[a]) for a, d in pairs
               if not walk['first'] or d == bearings[walk['first']]}
    return [only(origins)]

def extended(b):
    mode, facts, options = b['mode'], b['facts'], b['options']
    n = len(options)
    labels = [o['label'] for o in options]
    find = labels.index
    spec = {x['t']: x for x in facts}
    ids = range(n)
    def unique(rows):
        return list(only(rows))
    def one(predicate):
        return [only(i for i in ids if predicate(options[i]))]
    if mode == 'ward':
        pins = {x['column']: x['depth'] for q in facts for x in q['rows']}
        assert sorted(pins) == list(range(len(pins)))
        # Build a mask of uncoverable pins for each key and intersect masks.
        uncovered = [{j for j, h in pins.items() if o['teeth'][-1-j if b['back'] else j] != h}
                     for o in options]
        for k in range(1, n+1):
            rings = [ring for ring in combinations(ids, k)
                     if not set.intersection(*(uncovered[i] for i in ring))]
            if rings:
                return unique(rings)
    if mode == 'split':
        pieces = {x['end']: x['heights'] for x in facts}
        cuts = pieces['bow'] + pieces['tip']
        def fits(i, j):
            rear = options[j]['teeth']
            spare = [d if t == 0 else 0 if t == d else -1
                     for d, t in zip(cuts, options[i]['teeth'])]
            return spare == (rear[::-1] if b['flip'] else rear)
        pairs = permutations if b['flip'] else combinations
        return unique((i,j) for i,j in pairs(ids, 2) if fits(i,j))
    if mode == 'rake':
        assert all(all(o['cuts']) for o in options)
        return one(lambda o: all(o['cuts'][q['side']] == q['mark'] for q in facts))
    if mode == 'slider':
        goal = tuple(only(x for x in col if x != '?') for col in zip(*(q['cells'] for q in facts)))
        w = b['width']
        def slides(state):
            j = state.index(None)
            for i, label in enumerate(state):
                if abs(i//w - j//w) + abs(i%w - j%w) == 1:
                    row = list(state)
                    row[i], row[j] = row[j], row[i]
                    yield tuple(row), find(label)
        return shortest_path(tuple(b['start']), goal, slides)
    if mode == 'panorama':
        photo = {x['label']: x for q in facts for x in q['pieces']}
        def joins(row):
            return (photo[row[0]]['left'] is None and photo[row[-1]]['right'] is None and
                    all(photo[i]['right'] == photo[j]['left'] for i,j in zip(row,row[1:])))
        return list(map(find, only(row for row in permutations(labels) if joins(row))))
    if mode == 'fold':
        stacks = [[{find(x+str(y))} for x in 'ABCD'] for y in range(1,5)]
        for edge in spec['pleats']['moves']:
            horizontal = edge in ['left','right']
            if horizontal:
                stacks = list(zip(*stacks))
            pairs = list(zip(stacks[:len(stacks)//2], reversed(stacks)))
            if edge in ['left','top']:
                pairs.reverse()
            stacks = [[x|y for x,y in zip(a,c)] for a,c in pairs]
            if horizontal:
                stacks = list(zip(*stacks))
        punch = spec['punch']
        assert len(stacks) == punch['height'] and len(stacks[0]) == punch['width']
        final = [x for row in stacks for x in row]
        return sorted(set.union(*(final[j] for j in punch['holes'])))
    if mode == 'sweep':
        return route(options, find(spec['stepsIn']['tile']), find(spec['stepsOut']['tile']))
    if mode == 'docket':
        return dispatch(options, spec['walk'], spec['arrival']['at'])
    if mode == 'braid':
        # Unweave from the hem. Each marked thread has to be in the pair.
        def unweave(row, unused=tuple(ids)):
            if not unused:
                if row == spec['warp']['threads']:
                    yield []
                return
            for i in unused:
                comb = options[i]
                x = comb['slot']
                if comb['peg'] in row[x:x+2]:
                    prior = row[:x]+row[x:x+2][::-1]+row[x+2:]
                    for steps in unweave(prior, tuple(j for j in unused if j != i)):
                        yield steps + [i]
        return unique(unweave(spec['weft']['threads']))
    if mode == 'sorter':
        controls = {o['op']:i for i,o in enumerate(options)}
        target = spec['loads']['sent']
        # Distinct parcels. Send the required parcel, storing all intervening
        # ones. Detours through the pocket are never shortest for a direct send.
        queue, pocket, moves = spec['chute']['queue'].copy(), [], []
        for wanted in target:
            if pocket and pocket[-1] == wanted:
                pocket.pop()
                moves.append(controls['pop'])
            else:
                while queue and queue[0] != wanted:
                    pocket.append(queue.pop(0))
                    assert len(pocket) <= b['capacity']
                    moves.append(controls['push'])
                assert queue.pop(0) == wanted
                moves.append(controls['through'])
        assert not queue and not pocket
        return moves
    if mode == 'ribbon':
        cloth, stitch = spec['cloth']['cloth'], spec['stitch']
        j = stitch['start']
        word = ''
        for row, dx in zip(cloth[::-1] if stitch['bottom'] else cloth, [0]+stitch['turns']):
            j = (j+dx) % len(row)
            word += row[j]
        return [find(word)]
    if mode == 'typecase':
        matrix, ticket = spec['sorts'], spec['ornaments']
        top = matrix['across'][::-1] if ticket['mirror'] else matrix['across']
        coords = [frozenset((x,y)) for y in matrix['down'] for x in top]
        lookup = dict(zip(coords, matrix['letters']))
        word = ''.join(lookup[frozenset(pair)] for pair in ticket['symbols'])
        return [find(word[::-1] if ticket['back'] else word)]
    if mode == 'postage':
        env = spec['envelope']
        value = next(x['rate'] for x in spec['charges']['charges'] if x['place'] == env['band'])
        target = value + env['fee'] - env['prepaid']
        return unique(row for k in range(1,n+1) for row in combinations(ids,k)
                      if sum(options[j]['value'] for j in row) == target)
    if mode == 'scale':
        # Known weights determine other weights in adjacent balances. Try a
        # single origin weight and propagate, retaining all consistent totals.
        totals = set()
        for start in range(1, max(x['grams'] for x in facts)+1):
            weights = {facts[0]['pan'][0]: start}
            for _ in range(len(facts)):
                for q in facts:
                    unknown = set(q['pan']) - weights.keys()
                    if len(unknown) == 1:
                        x = only(unknown)
                        left = q['grams'] - sum(weights.get(item,0) for item in q['pan'])
                        w,rem = divmod(left, q['pan'].count(x))
                        if not rem and w>0:
                            weights[x] = w
            if all(all(x in weights for x in q['pan']) and sum(weights[x] for x in q['pan']) == q['grams'] for q in facts):
                totals.add(sum(weights[x] for x in b['ask']))
        grams = only(totals)
        return one(lambda o:o['mass']==grams)
    if mode == 'table':
        def possible(row):
            for f in facts:
                i, j = row.index(f['a']), row.index(f['b'])
                if (j-i) % n not in ([1] if f['clockwise'] else [1,n-1]):
                    return False
            return True
        circle = only(row for row in permutations(labels) if row[0] == b['from'] and possible(row))
        return [find(circle[b['offset']])]
    if mode == 'credit':
        return unique(pair for pair in combinations(ids,2)
                      if all(sum(options[i]['job'] in q['group'] for i in pair)==q['entries'] for q in facts))
    if mode == 'circuit':
        # Lit series fixtures and dark parallel fixtures settle all members.
        good, bad = set(),set()
        for q in facts:
            if not q['parallel'] and q['lit']:
                good.update(q['lamps'])
            if q['parallel'] and not q['lit']:
                bad.update(q['lamps'])
        assert good.isdisjoint(bad)
        def possibilities():
            left = sorted(set(labels)-good-bad)
            for k in range(len(left)+1):
                for row in combinations(left,k):
                    off = set(row)|bad
                    if not off or b['single'] and len(off) != 1:
                        continue
                    def follows(q):
                        return not set(q['lamps'])<=off if q['parallel'] else off.isdisjoint(q['lamps'])
                    if all(follows(q)==q['lit'] for q in facts):
                        yield sorted(map(find,off))
        return unique(possibilities())
    if mode == 'chain':
        identities = {o[k]:i for i,o in enumerate(options) for k in ['seal','label','job']}
        covers = {}
        for q in facts:
            a,c = identities[q['face']],identities[q['imprint']]
            lower,upper = (a,c) if q['trace']=='upper' else (c,a)
            assert lower not in covers
            covers[lower] = upper
        bottom = only(set(ids)-set(covers.values()))
        seen, next_id = set(),bottom
        while next_id is not None:
            assert next_id not in seen
            seen.add(next_id)
            next_id = covers.get(next_id)
        assert len(seen)==n
        return [bottom]
    if mode == 'relief':
        who = {x['desk']:x['person'] for x in spec['firstShift']['posts']}
        for report in (q for q in facts if q['t']=='reliefs'):
            for change in report['swaps']:
                a,c = change['pair']
                if change['by']=='people':
                    look = {name:desk for desk,name in who.items()}
                    a,c = look[a],look[c]
                who[a],who[c] = who[c],who[a]
        return [find(who['Display'])]
    raise ValueError(mode)
