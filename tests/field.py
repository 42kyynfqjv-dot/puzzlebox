"""An independent reader for the newer workshops. Public facts only."""
from itertools import combinations, permutations, product


def unique(rows):
    row, = rows
    return row


def groups(indices, n=None):
    if n is not None:
        yield from combinations(indices, n)
    else:
        for k in range(1,len(indices)+1):
            yield from combinations(indices,k)


def read_field(b):
    mode = b['mode']
    a,z = sorted(b['facts'],key=lambda row:row['panel'])
    options = b['options']
    labels = [x['label'] for x in options]
    index = range(len(labels))
    def pick(test):
        return [unique(i for i,x in enumerate(options) if test(x))]
    def names(seq):
        return [labels.index(s) for s in seq]
    def merge():
        return [x if y is None else y for x,y in zip(a['values'],z['values'],strict=True)]
    if mode=='pins':
        want = [4-x for x in merge()]
        if b['rear']: want.reverse()
        return pick(lambda k:k['teeth']==want)
    if mode=='aperture':
        w=b['w']
        clear=set()
        for i,bar in enumerate(a['bars']):
            y,x=divmod(i,w)
            if not bar and not z['bars'][w*y+(w-1-x if b['reversed'] else x)]:
                clear.add(i)
        return pick(lambda k:{i for i,v in enumerate(k['metal']) if v}<=clear)
    if mode=='floret':
        mould=merge()
        def turns(profile):
            p=profile[::-1] if b['reverse'] else profile
            return any(p[k:]+p[:k]==mould for k in range(len(p)))
        return pick(lambda k:turns(k['rim']))
    if mode=='ringline':
        following={}
        for edge in a['links']+z['links']:
            x,y=edge['pair'][::-1] if edge['back'] else edge['pair']
            following[x]=y
        result=[unique(set(labels)-set(following.values()))]
        while len(result)<len(labels):result.append(following[result[-1]])
        return names(result)
    if mode=='boltbank':
        open_state=merge()
        def turns(seq):
            state=open_state[:]
            for k in seq:
                state=[int(x!=f) for x,f in zip(state,options[k]['flips'],strict=True)]
            return not any(state)
        return list(unique(group for group in groups(index) if turns(group)))
    if mode=='keytrail':
        store={x['inside']:x['key'] for x in a['stored']}
        arms={x['key']:x['locks'] for x in z['locks']}
        def walk(room,held):
            if room==z['finish']:
                if len(held)==b['count']:yield held
                return
            key=store[room]
            if key in held or len(held)>=b['count']:return
            for door in arms[key]:
                yield from walk(door,held+[key])
        return names(unique(walk(a['start'],[])))
    if mode=='keywheel':
        x=a['outer'].index(a['target'])-a['outer'].index(a['peg'])
        y=z['inner'].index(z['anchor'])
        return names([z['inner'][(y+(-x if b['back'] else x))%len(options)]])
    raise ValueError(mode)
