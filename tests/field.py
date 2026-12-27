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
    if mode=='lookingglass':
        marks=merge()
        rows=[marks[i:i+b['w']] for i in range(0,len(marks),b['w'])]
        real=rows[::-1] if b['vertical'] else [r[::-1] for r in rows]
        return pick(lambda k:k['pattern']==sum(real,[]))
    if mode=='lining':
        base={g['wood']:g['lip'] for g in a['gauges']}
        space={p['label']:base[p['wood']] for p in z['woods']}
        return pick(lambda k:k['inside']+space[k['label']]<k['tall'])
    if mode in ('powder','lantern'):
        target={i for i,v in enumerate(merge()) if v}
        spots=[{i for i,v in enumerate(k.get('print',k.get('holes'))) if v} for k in options]
        def fits(i,j):
            x,y=spots[i],spots[j]
            if mode=='lantern':return x&y==target
            return x|y==target and not x&y
        return list(unique(pair for pair in groups(index,2) if fits(*pair)))
    if mode=='compass':
        w=b['w']
        def compatible(k):
            y,x=divmod(k['cell'],w)
            for bearing in a['bearings']+z['bearings']:
                j,i=divmod(bearing['cell'],w)
                if (x>i)-(x<i)!=bearing['x'] or (y>j)-(y<j)!=bearing['y']:return False
            return True
        return pick(compatible)
    if mode=='threadpath':
        ends=z['ends']
        for row in (a['paths']+z['paths'])[::-1]:
            ends=[ends[i] for i in row]
        return names([dict(zip(a['tags'],ends))[a['flag']]])
    if mode=='shifted':
        tray=z['tray'][::-1] if b['mirror'] else z['tray']
        same={i for i,j in zip(a['tray'],tray) if i==j}
        return [i for i,v in enumerate(labels) if v not in same]
    raise ValueError(mode)
