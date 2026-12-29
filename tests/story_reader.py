"""Observe the book independently of play. No generator or answer data.

Every new excerpt must belong to a successful action in this game. Check
the words against a separate journal request at the end. Neither the
story nor the decorative object descriptions are input to the solver.
"""
import re

DIRECTIVE = re.compile(
    r'look around\s*·|crank pin|go to the|follow the (?:labels|records)|'
    r'items? (?:are|is) still missing|ready to solve|where to look|next room|'
    r'needs evidence|remaining puzzles|you need to|use (?:this|the) (?:key|code) (?:on|to)|'
    r'\bundefined\b|\bNaN\b|\[object Object\]|[~@{}]', re.I)
ROLE = re.compile(r'\byou(?:rs?)?\b', re.I)


def line(words):
    assert isinstance(words, str) and words.strip() and not DIRECTIVE.search(words), words


class Reading:
    def __init__(self, start):
        self.start = start['story']
        self.role = self.start['arrival']
        self.scene = self.start.get('incident', start['game']['case']['intro'])
        self.pages = []
        self.signed = {}
        self.opened = []
        self.objects = {}
        self.text = []
        self.carbon = None
        self.margins = {}
        self.coda = None
        self.cutting = None
        self.recap = None
        cfg = start['game']['config']
        auto = re.fullmatch(r'([AF])[0-9A-F]{10}-[0-9A-Z]([0-9A-Z]{3})',cfg['seed'])
        self.calendar = bool(auto and cfg['v']=='3' and
                             (auto[1]=='F')==bool(cfg.get('venue')) and
                             7800<=int(auto[2],36)<11700)
        self.ticket = None
        self.wrapping = None
        self.final_detail = None
        self.desk = None
        assert self.start['pages'] == []
        assert not set(self.start) - {'arrival', 'incident', 'pages'}
        assert 'aside' not in start
        for paragraph in (self.role, self.scene):
            line(paragraph)
        assert ROLE.search(self.role), self.role
        assert len(self.role.split()) >= 9
        assert len((self.role+' '+self.scene).split()) <= 88

    def see(self, value):
        game, event = value['game'], value['event']
        obj = game.get('focus', {})
        if 'aside' in value:
            assert obj.get('detail') and not set(obj).intersection(('inside','cut','board','leaf'))
            line(value['aside'])
            assert self.objects.setdefault(obj['id'], value['aside']) == value['aside']
        kind = event['type']
        # The visual receipt can only be printed after the final puzzle.
        # Compare it with two later, independently requested records.
        packed = self.calendar and obj.get('sealed') and obj.get('parcel')
        assert ('collection' in obj)==bool(packed)
        if packed:
            a=obj['collection']
            assert set(a)=={'kind','at','by','record','ink'}
            assert a['kind'] in ('delivery receipt','claim ticket','release order')
            assert a['kind'] in obj['detail'] and 'other half of the stamp' in obj['detail']
            assert obj['parcel']+' with '+obj['wrap'] in obj['detail']
            if kind=='opened':
                assert self.ticket is None
                self.ticket=a
                self.wrapping=(obj['parcel'],obj['wrap'])
            else:
                assert a==self.ticket and (obj['parcel'],obj['wrap'])==self.wrapping
        if not game.get('ending'):
            assert 'cutting' not in game and 'cutting' not in value.get('story', {})
        if kind not in ('opened', 'journal', 'recover'):
            assert 'story' not in value
            return
        book = value['story']
        assert set(book) <= {'arrival','incident','recap','pages','action','coda','plate','reveal'}
        assert ('reveal' in book)==('plate' in book)
        if 'plate' in book:
            unpack=book['reveal']
            assert set(unpack)<=set(('verb','touch','visible'))
            line(unpack['verb'])
            line(unpack['touch'])
            assert kind=='recover' and game['ending']['archive']['object'] and book['action']
            assert 1<=len(book['plate'])<=70
            for color,path in book['plate']:
                assert re.fullmatch('[a-z]+',color)
                assert len(path)<=1800 and re.fullmatch(r'M[\dMmLlHhVvZzQqTtAaCsSc,. -]+',path)
        if 'action' in book:
            assert kind == 'recover' and game['config']['v'] == '3'
            line(book['action'])
        assert book['arrival'] == self.role and book.get('incident') == self.start.get('incident')
        if 'recap' in book:
            assert book['pages'] and self.start.get('incident')
            if self.recap is None:
                self.recap = book['recap']
            assert book['recap'] == self.recap
            if self.recap != game['case']['intro']:
                assert game['case']['family']=='stage' and len(self.recap.split())<=36
            line(book['recap'])
        assert ('coda' in book) == ('ending' in game) == (kind == 'recover')
        pages = book['pages']
        assert pages[:len(self.pages)] == self.pages
        new = pages[len(self.pages):]
        assert len(new) <= int(kind=='opened')
        if kind == 'opened':
            assert obj['leaf'] and obj['id'] not in self.opened
            self.opened.append(obj['id'])
            if self.calendar:
                if obj.get('sealed'):
                    self.final_detail=obj['detail']
                else:
                    assert re.search(r'return slip|receipts',obj['detail']),obj['detail']
            if len(self.opened)==1:
                assert new, 'No first scene'
        for page in new:
            assert page['id'] == obj['id']
            assert set(page) <= {'prose','note','id','carbon','margin'} and len(page) >= 2
            if 'carbon' in page:
                assert len(self.opened)==1 and not self.pages and self.carbon is None
                form=self.carbon=page['carbon']
                assert set(form)=={'by','words','parcel'}
                for part in form.values():
                    line(part)
                assert game['config']['v']=='3'
            if 'margin' in page:
                ink=page['margin']
                assert game['config']['v']=='3' and 'note' in page
                assert set(ink)=={'caption','words'} and ink['words']!=page['note']['words']
                line(ink['caption'])
                line(ink['words'])
                assert ink not in self.margins.values()
                self.margins[page['id']]=ink
            if 'prose' in page:
                line(page['prose'])
                self.text.append(page['prose'])
            if 'note' in page:
                note=page['note']
                assert set(note)=={'by','at','words'}
                line(note['words'])
                assert note['at'] not in self.signed
                self.signed[note['at']] = (note['by'],note['words'],page['id'])
        self.pages = pages
        if kind=='journal':
            assert len(event['leaves'])==len(self.opened)
            accounts={q['time']:(q['author'],q['quote'],self.opened[i])
                      for i,q in enumerate(event['leaves'])}
            for when,(who,words,which) in self.signed.items():
                author,quote,ident=accounts[when]
                assert (who,which)==(author,ident) and quote.startswith(words)
            for i,entry in enumerate(event['leaves']):
                ink=self.margins.get(self.opened[i])
                if ink:
                    assert ink['caption']==entry['caption']
                    assert ink['words'] not in entry['quote']
            self.journal_size=len(event['leaves'])
            if self.ticket:
                t=self.ticket
                leaf=event['leaves'][-1]
                assert (t['by'],t['at'],t['ink'],t['record'])==(
                    leaf['author'],leaf['time'],leaf['ink'],leaf['paper'])
                assert t['kind'] in leaf['quote']
        if kind=='recover':
            assert self.journal_size==len(self.opened)
            assert len(self.text)>=2 and self.coda is None
            self.coda=book['coda']
            line(self.coda)
            assert self.coda not in [self.role,self.scene,*self.text]
            # Compare the explicit names with the earlier public prose only
            # after the game itself has revealed the object.
            self.cutting=game['ending'].get('cutting')
            if self.cutting:
                cut=self.cutting
                assert set(cut)=={'headline','caption','text','art'}
                for key in ('headline','caption','text'):
                    line(cut[key])
                assert isinstance(cut['art'],list) and len(cut['art'])==3
                for path in cut['art']:
                    assert len(path)<=1300 and re.fullmatch(r'M[0-9MmLlHhVvZzQqTtAaCsSc,. -]+',path)
                # Compare the closing report with the opening read before
                # solving. Even the collection form must describe this show.
                for k in ('headline','caption'):
                    assert cut[k].casefold() in self.scene.casefold()
                assert cut['text'] not in [self.role,self.scene,self.coda,*self.text]
                assert cut['text'] not in str(self.start)
                if self.carbon:
                    assert any(cut[k].casefold() in self.carbon['words'].casefold() for k in ('headline','caption'))
                form=game['ending']['archive'].get('paper')
                if form:
                    assert form['occasion'].casefold()==cut['headline'].casefold()
                    # Read the size and physical placement implied by the
                    # final scene, then compare with the staff member’s words.
                    places={
                        'subscription ledger':('under the guest book','under the guest book'),
                        'lighting inspection':('first page','first page'),
                        'duty card':('pocket inside the back cover','back pocket'),
                        'stack of signatures':('ribbon. Beneath it','under the ribbon')}
                    if form['title'] in places:
                        self.desk=form['title']
                        outside,entry=places[self.desk]
                        words=game['ending']['archive']['timeline'][-1]['quote']
                        assert outside in self.final_detail and entry in words
                        assert 'inside the card' not in words+self.final_detail
                    subject=form['piece']
                    if form['title']=='collection voucher':
                        order,link,subject=subject.partition(' for the ')
                        assert link and order and order.casefold() in self.scene.casefold()
                        assert order.casefold() in game['ending']['explanation'].casefold()
                    assert subject.removeprefix('display stand for the ').casefold()==cut['caption'].casefold()
            recovered=game['ending'].get('archive',{}).get('object')
            assert ('plate' in book)==bool(recovered)
            if self.calendar and recovered:
                t=self.ticket
                assert t
                archive=game['ending']['archive']
                end=archive['timeline'][-1]
                assert (t['by'],t['at'],t['ink'],t['record'])==(
                    end['who'],end['time'],end['ink'],end['document'])
                assert self.wrapping==(archive['parcel'],archive['wrap'])
                label=archive['label']
                if 'delivery' in archive:
                    assert label=='claim ticket for the '+archive['parcel']
                    assert t['kind']=='claim ticket'
                elif label==archive['parcel']:
                    assert t['kind']=='delivery receipt'
                else:
                    assert label=='release order for the '+archive['parcel']
                    assert t['kind']=='release order'
            else:
                assert self.ticket is None
            if recovered:
                assert self.carbon is not None
                assert self.carbon['parcel']==game['ending']['archive']['parcel']
                assert completed_carbon(self.carbon,game['ending']['archive'])
                assert book['action']
                prose=[self.role,self.scene,self.recap or '',*self.text,*self.objects.values()]
                prose.extend(w for _,w,_ in self.signed.values())
                assert not any(recovered.casefold() in s.casefold() for s in prose), recovered
            else:
                assert self.carbon is None


def completed_carbon(form,archive):
    # Compare the issued copy with two pieces of later public evidence.
    # The shipping label and the closed register came from the game.
    return (archive['parcel'] in archive['label'] and
            archive['parcel'] in archive['summary'] and
            archive['object'].casefold() not in ' '.join(form.values()).casefold())
