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
    if mode=='folios':
        legend=a['guide']+z['guide']
        def legal(stack):
            roll=[]
            for i in stack[::-1]:
                p=options[i]
                roll=[p['outer'][1],p['inner'][0]]+roll+[p['inner'][1],p['outer'][0]]
            return all(x==y or y is None for x,y in zip(roll,legend))
        return list(unique(stack for stack in permutations(index) if legal(stack)))
    if mode=='overprint':
        layers=a['photos']+z['photos']
        left=set(labels)
        order=[]
        while left:
            top={q[q['whole']] for q in layers if {q['v'],q['h']}<=left}
            first=unique(left-top)
            order.append(first)
            left.remove(first)
        return names(order)
    if mode=='cyanotype':
        w=b['w']
        image=merge()
        mat=[image[i:i+w] for i in range(0,len(image),w)]
        for _ in range(b['angle']):mat=list(zip(*mat))[::-1]
        film=[1-x for row in mat for x in row]
        return pick(lambda k:k['film']==film)
    if mode=='binding':
        seam={}
        for face,row in enumerate([a,z]):
            for x,y in row['seams']:
                ends=a['pins'][::-1] if face else a['pins']
                k,l=ends[x],ends[y]
                seam[face,k]=l
                seam[face,l]=k
        path=[a['start']]
        while len(path)<len(index):
            path.append(seam[(len(path)-1)%2,path[-1]])
        return names(path)
    if mode=='insets':
        w=b['w']
        bed={divmod(i,w) for i,x in enumerate(merge()) if x}
        def fits(k):
            tile=[divmod(i,w) for i in options[k]['cut']]
            for dy,dx in product(range(b['h']),range(w)):
                patch=frozenset((a+dy,b+dx) for a,b in tile)
                if patch<=bed: yield patch
        spots=[set(fits(k)) for k in index]
        return list(unique((i,j) for i,j in groups(index,2) if any(frozenset(bed-t) in spots[j] for t in spots[i])))
    if mode=='flipbook':
        w,h=b['w'],b['h']
        frames=a['frames']+[None]+z['frames']
        results=set()
        for dx,dy in product([1,-1],repeat=2):
            y,x=divmod(frames[0],w)
            seq=[frames[0]]
            for frame in frames[1:]:
                if x+dx not in range(w):dx=-dx
                if y+dy not in range(h):dy=-dy
                x+=dx
                y+=dy
                seq.append(y*w+x)
                if frame not in (seq[-1],None,-1):break
            else:results.add(seq[frames.index(None)])
        return pick(lambda x:x['cell']==unique(results))
    if mode=='washes':
        colors=merge()
        return sorted(unique(i for i,x in enumerate(options) if x['dye']==d and x['paper']==[int(bool(n&d)) for n in colors]) for d in b['dyes'])
    lines=a.get('lines',[])+z.get('lines',[])
    if mode=='photoqueue':
        def conforms(line):
            for row in lines:
                delta=line.index(row['a'])-line.index(row['b'])
                if not {'beside':abs(delta)==1,'left of':delta<0,'right of':delta>0}[row['relation']]:return False
            return True
        return names([unique({p[b['chair']] for p in permutations(labels) if conforms(p)})])
    if mode=='badges':
        all_badges=set(b['badges'])
        pos={line['name']:(all_badges-set(line['marks']) if line['no'] else set(line['marks'])) for line in lines}
        return [unique({seq.index(b['emblem']) for seq in product(*(pos[s] for s in labels)) if set(seq)==all_badges})]
    if mode=='shifts':
        shift={p:set() for p in labels}
        for row in a['slips']:
            present=set(labels)-set(row['names']) if row['away'] else row['names']
            for person in present:shift[person].add(row['day'])
        return pick(lambda x:shift[x['label']]==set(z['dates']))
    if mode=='crews':
        colors={b['bench']:True}
        for _ in index:
            for row in lines:
                x,y=row['a'],row['b']
                if x in colors:colors[y]=colors[x]==row['together']
                if y in colors:colors[x]=colors[y]==row['together']
        return [i for i in index if colors[labels[i]]]
    if mode=='routing':
        for row in a['rules'][::-1]:
            present=set(z['present'])
            test=set(row['tests'])
            if test<=present or row['clause']=='either' and test&present:return names([row['name']])
        return names([a['desk']])
    if mode=='counterfoils':
        slips={frozenset(s['marks']):s['name'] for s in a['issued']}
        for ticket in z['back']:del slips[frozenset(ticket)]
        return names([unique(slips.values())])
    if mode=='testimony':
        pool=set(labels)
        for row in lines:pool&=set(row['one'])^set(row['two'])
        return names([unique(pool)])
    if mode=='parcels':
        stamp=a['entry']
        route={x['from']:x['next'] for x in z['forwards']}
        while stamp in route:stamp=route.pop(stamp)
        return names([unique(x['name'] for x in a['labels'] if x['mark']==stamp)])
    if mode in ('skyline','mirrors','compassrose','alley','drains','awning','banquette','crossing'):
        w=b['w']
        def by_cell(c):return pick(lambda x:x['cell']==c)
        def point(c):return c%w,c//w
        def many(points):return [i for i in index if point(options[i]['cell']) in points]
        if mode=='skyline':
            def silhouette(x):
                mat=[x['heights'][i:i+w] for i in range(0,w*w,w)]
                return list(map(max,mat))==z['side'] and list(map(max,zip(*mat)))==a['front']
            return pick(silhouette)
        if mode=='mirrors':
            mirrors={point(m['cell']):m['slope'] for m in a['diagram']}
            x,y,dx,dy=0,z['entry'],1,0
            for _ in range(w*w*4):
                if (x,y) in mirrors:
                    slope=mirrors[x,y]
                    dx,dy=slope*dy,slope*dx
                x+=dx
                y+=dy
                if x not in range(w):return names([('W' if x<0 else 'E')+str(y+1)])
                if y not in range(w):return names([('N' if y<0 else 'S')+str(x+1)])
            raise ValueError('No way out')
        if mode=='compassrose':
            s=z['size']
            def possible():
                for x,y in product(range(w-s+1),repeat=2):
                    loc=[[x+u+w*(y+v) for u in range(s)] for v in range(s)]
                    for _ in range(z['angle']):loc=list(zip(*loc[::-1]))
                    mat=[j for row in loc for j in row]
                    if all(v is None or v==a['field'][j] for j,v in zip(mat,z['part'])):
                        yield mat[z['part'].index(None)]
            return by_cell(unique(possible()))
        if mode=='alley':
            coords={point(x['cell']):i for i,x in enumerate(options)}
            dest=point(z['exit'])
            def routes(seq):
                x,y=seq[-1]
                if (x,y)==dest:
                    yield seq
                    return
                for p in [(x-1,y),(x,y-1),(x+1,y),(x,y+1)]:
                    if p in coords and p not in seq:yield from routes(seq+[p])
            ways=sorted(routes([point(a['entrance'])]),key=len)
            assert len(ways)==1 or len(ways[0])<len(ways[1])
            return [coords[p] for p in ways[0]]
        if mode=='drains':
            clusters=[{cell} for cell in range(w*w)]
            for i,j in a['feeds']:
                joined=clusters[i]|clusters[j]
                for k in joined:clusters[k]=joined
            return many(set(map(point,clusters[z['first']])))
        if mode=='awning':
            return many({(x+n*z['dx'],y+n*z['dy']) for x,y in map(point,a['posts']) for n in range(1,z['reach']+1)})
        if mode=='banquette':
            floor=set(map(point,set(range(w*w))-set(a['walls'])))
            def landings():
                for x,y in floor:
                    cells={(x+u,y+v) for u,v in map(point,z['units'])}
                    if cells<=floor:yield x+y*w+z['anchor']
            return by_cell(unique(landings()))
        if mode=='crossing':
            from itertools import accumulate
            def stroll(row):return accumulate([dict(N=-w,E=1,W=-1,S=w)[t] for t in row['steps']],initial=row['start'])
            return by_cell(unique({i for i,j in zip(stroll(a),stroll(z)) if i==j}))
    if mode=='pulleys':
        tree={r['to']:(r['from'],r['joint']=='belt') for r in a['belts']}
        def rotation(label):
            if label==z['driver']:return z['shaft']
            parent,straight=tree[label]
            return rotation(parent)==straight
        return [i for i in index if rotation(labels[i])]
    if mode=='barrel':
        drum={p['peg']:p['label'] for p in a['rolls']}
        sweep=[(z['zero']+i*z['step'])%b['w'] for i in range(b['w'])]
        return names([drum[i] for i in sweep if i in drum])
    if mode=='hoppers':
        position=[0,0]
        side=None
        seq=[]
        for t in z['tape']:
            if t in ('left','right'):side=int(t=='right')
            if t=='swap':side=1-side
            row=[a['a'][::-1],a['b'][::-1]]
            seq.append(row[side][position[side]])
            position[side]+=1
        return names(seq)
    if mode=='rails':
        rack=a['slot'] if z['start']=='west' else a['slot'][::-1]
        result=[]
        while rack:
            name,*rack=rack
            result.append(name)
            if (name in a['bent'])^z['spring']:rack.reverse()
        return names(result)
    if mode=='paddles':
        def sequence(remaining,state):
            if not remaining:
                if state==z['finish']:yield []
                return
            for bar in remaining:
                if not all(p is None or p==q for p,q in zip(bar['gates'],state)):continue
                after=[p^q for p,q in zip(bar['flips'],state)]
                for order in sequence([x for x in remaining if x!=bar],after):yield [bar['name']]+order
        return names(unique(sequence(a['levers'],z['home'])))
    if mode=='grilles':
        ready=[[p['label'] for p in a['rack'] if all(k is None or k==j for k,j in zip(q,p['slots']))] for q in z['runs']]
        return names(unique(order for order in product(*ready) if set(order)==set(labels)))
    if mode=='carousel':
        ring=a['ring'][:]
        at=a['start']
        seq=[]
        for row in z['grips']:
            at=(at+row['shift']*row['step'])%len(ring)
            seq.append(ring.pop(at))
        return names(seq)
    if mode=='interchange':
        def rearrange(seq,swaps):
            seq=seq[:]
            for i,j in swaps:seq[i],seq[j]=seq[j],seq[i]
            return seq
        k=z['commands'].index(None)
        x=rearrange(a['first'],z['commands'][:k])
        y=rearrange(a['result'],z['commands'][k+1:][::-1])
        return pick(lambda s:set(s['pair'])=={i for i in range(len(x)) if x[i]!=y[i]})
    if mode=='proof':
        def missing(s):
            return unique(t[i] for t in a['originals'] for i,k in enumerate(s)
                  if not k.isalpha() and s[:i]+s[i+1:]==t[:i]+t[i+1:])
        return names([''.join(map(missing,z['drafts']))])
    if mode=='cancellation':
        from collections import Counter
        excess=Counter(a['bag'])-Counter(''.join(z['orders']))
        return pick(lambda x:Counter(x['label'])==excess)
    if mode=='flags':
        flags={frozenset((-i)%8 if z['rear'] else i for i in x['arms']):x['letter'] for x in a['chart']}
        return names([''.join(flags[frozenset(p)] for p in z['signals'])])
    if mode=='weave':
        band=z['picks'][::-1] if z['back'] else z['picks']
        def possible(x):
            for q in a['rolls']:
                extracted=[x['label'][i] for i,s in enumerate(band) if s==q['mark']]
                if q.get('backwards'):extracted.reverse()
                if extracted!=q['letters']:return False
            return True
        return pick(possible)
    if mode=='carriage':
        source={}
        for row,t in zip(a['keys'],a['samples']):
            delta=(row.index(t['key'])-row.index(t['print']))%len(row)
            source.update(zip(row,row[delta:]+row[:delta]))
        result=''.join(map(source.get,z['impressions']))
        return names([result[::-1] if z['back'] else result])
    if mode=='compounds':
        def ok(p):
            return not p[0]['left'] and not p[-1]['right'] and all(i['right']+j['left'] in z['index'] for i,j in zip(p,p[1:]))
        return names([v['mark'] for v in unique(seq for seq in permutations(a['slips']) if ok(seq))])
    if mode=='punchcard':
        chart={tuple(x['dots'][::-1] if z['flip'] else x['dots']):x['letter'] for x in a['chart']}
        note=''.join(chart[k] for k in zip(*z['strips']))
        return names([note[::-1] if z['back'] else note])
    if mode=='cordial':
        batch=sum(a[k] for k in ('water','syrup','juice'))
        cups=z['volume']//batch*a['juice']-z['served']
        return pick(lambda x:x['value']==cups)
    if mode=='connections':
        last=max(row['time'] for row in a['services'] if row['time']+row['ride']+a['walk']+z['change']<=z['aim'])
        return pick(lambda x:x['minutes']==last)
    if mode=='gearing':
        total=z['spins']*a['large']//a['small']*z['roll']
        return pick(lambda x:x['value']==total)
    if mode=='tesserae':
        total=a['w']*a['h']-a['dh']*a['dw']-z['spares']
        return pick(lambda x:x['value']==-(-total//z['pack']))
    if mode=='till':
        big=(z['total']-z['float']-a['n']*a['small'])//(a['large']-a['small'])
        return pick(lambda x:x['value']==big)
    if mode=='ribboncut':
        unit=a['width']+2*a['hem']
        f=z['flaw']
        tabs=z['stock']//unit if not f else f//unit+(z['stock']-f-1)//unit
        return pick(lambda x:x['value']==tabs)
    if mode=='reminders':
        clocks=[set(range(q['first'],z['after']+101,q['period'])) for q in a['bells']]
        t=min(i for i in set.intersection(*clocks) if i>z['after'])
        return pick(lambda x:x['minutes']==t)
    raise ValueError(mode)
