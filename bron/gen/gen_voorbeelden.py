"""Tekeningen bij de blokken «Uit het leven»: per hoofdstuk één uitgewerkt voorbeeld met echte getallen.

Elke tekening komt in twee versies: breed (computer) en smal (telefoon). Ze worden opgebouwd uit vier
bouwstenen: een strip (stappen met pijlen), staven (liggende balken), kolommen (staande balken) en een tabel.
Schrijft bron/diagram/vb-<naam>.svg.
"""
import hashlib
import os

HIER = os.path.join(os.path.dirname(__file__), '..', 'diagram')
BREED, SMAL = 640, 340
# lichte vlakken krijgen een arcering uit stijl/plaat.js, per soort een andere
LICHT = {'a': 'licht', 'muted': 'vlak', 'loss': 'half', 'good': 'accent', 'b': 'accent'}
TEKEN = {'lbl': 7.0, 'mono': 6.7, 'big': 8.2}   # geschatte breedte van één teken, voor het afbreken van regels


def esc(s):
    return str(s).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')


def breek(tekst, breedte, soort='lbl'):
    """breek tekst af in regels die binnen «breedte» pixels passen"""
    per = max(6, int(breedte / TEKEN[soort]))
    regels, nu = [], ''
    for w in str(tekst).split(' '):
        if nu and len(nu) + 1 + len(w) > per:
            regels.append(nu)
            nu = w
        else:
            nu = (nu + ' ' + w).strip()
    if nu:
        regels.append(nu)
    return regels


def kleur(k):
    return f'var(--{k})'


def tekst(x, y, s, cls='lbl', anker='start', stijl=''):
    c = f' class="{cls}"' if cls else ''
    st = f' style="{stijl}"' if stijl else ''
    return f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="{anker}"{c}{st}>{esc(s)}</text>'


def pijlpunt(mk):
    return (f'<defs><marker id="{mk}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" '
            f'orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="f-ink"/></marker></defs>')


def pijl(x1, y1, x2, y2, mk, cls='s-ink'):
    return (f'<path d="M{x1:.1f} {y1:.1f} L{x2:.1f} {y2:.1f}" class="{cls} f-none" stroke-width="1.8" '
            f'marker-end="url(#{mk})"/>')


def legenda(items, W, y):
    """een rij gekleurde blokjes met uitleg; breekt af als hij niet past"""
    s, x = '', 6
    for k, t, stijl in items:
        b = 26 + len(t) * 7.0
        if x + b > W - 4 and x > 6:
            x, y = 6, y + 20
        if k:
            s += blokje(x, y - 10, 14, 12, k, stijl)
        s += tekst(x + (20 if k else 0), y, t, None)
        x += b + 16
    return s, y + 10


def blokje(x, y, w, h, k, stijl='vol'):
    if w <= 0:
        return ''
    if stijl == 'licht':
        return (f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" style="fill:url(#ets-{LICHT.get(k, 'licht')})"/>'
                f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" class="f-none" style="stroke:{kleur(k)}" stroke-width="1"/>')
    if stijl == 'leeg':
        return (f'<rect x="{x + .75:.1f}" y="{y + .75:.1f}" width="{max(0, w - 1.5):.1f}" height="{h - 1.5:.1f}" class="f-none" '
                f'style="stroke:{kleur(k)}" stroke-width="1.5" stroke-dasharray="4 3"/>')
    return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" style="fill:{kleur(k)}"/>'


def kop(W, y, t):
    """een kopje dat afbreekt als het niet past; geeft (svg, y onder het kopje)"""
    rr = breek(t, W - 12, 'big')
    return ''.join(tekst(6, y + 16 + i * 19, r, 'big') for i, r in enumerate(rr)), y + 16 + (len(rr) - 1) * 19 + 12


# ------------------------------------------------------------------ strip
def paneel_regels(p, binnen):
    """alles wat in een paneel komt, als lijst (soort, tekst, hoogte)"""
    uit = []
    if p.get('kop'):
        uit.append(('kop', p['kop'], 18))
    for r in breek(p.get('titel', ''), binnen, 'lbl') if p.get('titel') else []:
        uit.append(('titel', r, 18))
    if p.get('groot'):
        uit.append(('groot', p['groot'], 28))
    for r in p.get('regels', []):
        soort = 'mono' if p.get('mono') else 'lbl'
        for d in breek(r, binnen, soort):
            uit.append((soort, d, 17))
    return uit


def teken_paneel(x, y, w, h, p, regels):
    k = p.get('kleur', 'a')
    s = f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" class="f-surface" style="stroke:{kleur(p.get("rand", "line"))}" stroke-width="1.5"/>'
    s += f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="5" style="fill:{kleur(k)}"/>'
    yy = y + 10
    for soort, t, hh in regels:
        yy += hh
        if soort == 'kop':
            s += tekst(x + 10, yy - 4, t, None, stijl='--fs:11px;letter-spacing:.06em')
        elif soort == 'titel':
            s += tekst(x + 10, yy - 4, t, 'lbl', stijl='font-weight:600')
        elif soort == 'groot':
            s += tekst(x + 10, yy - 5, t, 'big', stijl=f'--fs:21px;fill:{kleur(k)}')
        elif soort == 'mono':
            stijl = '--fs:12px;fill:var(--ink)'
            if t.startswith('!'):
                t, stijl = t[1:], '--fs:12px;fill:var(--loss);font-weight:600'
            s += tekst(x + 10, yy - 4, t, None, stijl=stijl)
        else:
            stijl = ''
            if t.startswith('!'):
                t, stijl = t[1:], 'fill:var(--loss);font-weight:600'
            s += tekst(x + 10, yy - 4, t, 'lbl', stijl=stijl)
    return s


def strip(panelen, W, smal, y0, mk, pijlen=None):
    """panelen naast elkaar (breed) of onder elkaar (smal), met pijlen ertussen; geeft (svg, hoogte)"""
    n = len(panelen)
    pijlen = pijlen or [''] * (n - 1)
    s = ''
    if not smal:
        gat = 30
        pw = (W - 12 - (n - 1) * gat) / n
        alle = [paneel_regels(p, pw - 20) for p in panelen]
        h = max(sum(r[2] for r in rr) for rr in alle) + 22
        for i, p in enumerate(panelen):
            x = 6 + i * (pw + gat)
            s += teken_paneel(x, y0, pw, h, p, alle[i])
            if i < n - 1:
                s += pijl(x + pw + 4, y0 + h / 2, x + pw + gat - 4, y0 + h / 2, mk)
                if pijlen[i]:
                    s += tekst(x + pw + gat / 2, y0 + h / 2 - 8, pijlen[i], None, 'middle', '--fs:10.5px')
        return s, h
    gat = 26
    y = y0
    for i, p in enumerate(panelen):
        rr = paneel_regels(p, W - 32)
        h = sum(r[2] for r in rr) + 22
        s += teken_paneel(6, y, W - 12, h, p, rr)
        y += h
        if i < n - 1:
            s += pijl(W / 2, y + 3, W / 2, y + gat - 3, mk)
            if pijlen[i]:
                s += tekst(W / 2 + 12, y + gat / 2 + 4, pijlen[i], None, 'start', '--fs:10.5px')
            y += gat
    return s, y - y0


# ------------------------------------------------------------------ staven
def staven(groepen, W, smal, y0):
    """liggende balken, per groep een eigen schaal (of een gedeelde); geeft (svg, hoogte)"""
    s, y = '', y0
    BH = 22
    gedeeld = max(sum(seg[0] for seg in r['segs']) for g in groepen for r in g['rijen'])
    ruimte = max(len(r.get('tekst', '')) for g in groepen for r in g['rijen']) * 7.4 + 16
    for gi, g in enumerate(groepen):
        if g.get('titel'):
            y += 20
            for i, r in enumerate(breek(g['titel'], W - 12, 'big')):
                s += tekst(6, y + i * 19, r, 'big')
            y += (len(breek(g['titel'], W - 12, 'big')) - 1) * 19 + 12
        mx = g.get('max') or (gedeeld if not g.get('eigen') else max(sum(seg[0] for seg in r['segs']) for r in g['rijen']))
        for r in g['rijen']:
            if not smal:
                x0, rechts = 196, ruimte
                lbl = breek(r['label'], x0 - 16, 'lbl')
                sub = breek(r.get('sub', ''), x0 - 16, 'mono') if r.get('sub') else []
                hoog = max(BH, len(lbl) * 16 + len(sub) * 14)
                ly = y + (hoog - (len(lbl) * 16 + len(sub) * 14)) / 2 + 12
                for i, t in enumerate(lbl):
                    s += tekst(6, ly + i * 16, t, 'lbl', stijl='font-weight:600' if r.get('vet') else '')
                for i, t in enumerate(sub):
                    s += tekst(6, ly + len(lbl) * 16 + i * 14, t, None)
                by = y + (hoog - BH) / 2
            else:
                x0, rechts = 6, ruimte
                lbl = breek(r['label'] + (' · ' + r['sub'] if r.get('sub') else ''), W - 12, 'lbl')
                for i, t in enumerate(lbl):
                    s += tekst(6, y + 13 + i * 16, t, 'lbl', stijl='font-weight:600' if r.get('vet') else '')
                by = y + len(lbl) * 16 + 4
                hoog = by - y + BH
            breedte = W - x0 - rechts
            x = x0
            for seg in r['segs']:
                v, k = seg[0], seg[1]
                st = seg[2] if len(seg) > 2 else 'vol'
                w = breedte * v / mx
                s += blokje(x, by, w, BH, k, st)
                x += w
            s += f'<path d="M{x0} {by - 3} V{by + BH + 3}" class="s-ink" stroke-width="1.5"/>'
            if r.get('tekst'):
                s += tekst(x + 8, by + 15.5, r['tekst'], None, stijl='--fs:12px;fill:var(--ink);font-weight:600')
            y += hoog + 12
        if gi < len(groepen) - 1:
            y += 6
    return s, y - y0


# ------------------------------------------------------------------ kolommen
def kolommen(groepen, W, smal, y0, lo, hi, hoogte=200, nul_label=None):
    """staande balken (ook negatief en gestapeld); groepen = [{label, staven:[{segs, tekst}]}]"""
    s = ''
    links, rechts = 8, 8
    plot_t, plot_b = y0 + 22, y0 + 22 + hoogte
    def yv(v):
        return plot_b - (v - lo) / (hi - lo) * hoogte
    n = len(groepen)
    gw = (W - links - rechts) / n
    nul = yv(0)
    s += f'<path d="M{links} {nul:.1f} H{W - rechts}" class="s-ink" stroke-width="1.5"/>'
    if nul_label:
        s += tekst(W - rechts, nul - 5, nul_label, None, 'end')
    for i, g in enumerate(groepen):
        m = len(g['staven'])
        bw = min(46 if not smal else 26, (gw - 14) / m)
        start = links + i * gw + (gw - bw * m - 4 * (m - 1)) / 2
        for j, st in enumerate(g['staven']):
            x = start + j * (bw + 4)
            onder = 0
            top = 0
            for seg in st['segs']:
                v, k = seg[0], seg[1]
                stl = seg[2] if len(seg) > 2 else 'vol'
                if v >= 0:
                    y1, y2 = yv(onder + v), yv(onder)
                    onder += v
                    top = onder
                else:
                    y1, y2 = yv(0), yv(v)
                    top = v
                s += blokje(x, y1, bw, y2 - y1, k, stl)
            if st.get('tekst'):
                ty = yv(top) - 6 if top >= 0 else yv(top) + 14
                s += tekst(x + bw / 2, ty, st['tekst'], None, 'middle', '--fs:11px;fill:var(--ink)')
        s += tekst(links + i * gw + gw / 2, plot_b + 18, g['label'], 'lbl', 'middle', '--fs:12.5px')
    return s, hoogte + 22 + 26


# ------------------------------------------------------------------ tabel
def tabel(koppen, rijen, W, smal, y0):
    """rijen = [[situatie, (tekst, kleur), (tekst, kleur)], ...]"""
    s, y = '', y0
    if not smal:
        kw = [170, (W - 12 - 170) / 2, (W - 12 - 170) / 2]
        xs = [6, 6 + kw[0], 6 + kw[0] + kw[1]]
        for i in (1, 2):
            s += tekst(xs[i] + 12, y + 14, koppen[i], 'big')
        y += 26
        for rij in rijen:
            cellen = [breek(rij[0], kw[0] - 14, 'lbl')] + [breek(rij[i][0], kw[i] - 28, 'lbl') for i in (1, 2)]
            h = max(len(c) for c in cellen) * 16 + 16
            s += f'<path d="M6 {y:.1f} H{W - 6}" class="s-muted" stroke-width=".8"/>'
            for i, c in enumerate(cellen):
                if i:
                    s += f'<rect x="{xs[i] + 6:.1f}" y="{y + 6:.1f}" width="4" height="{h - 12:.1f}" style="fill:{kleur(rij[i][1])}"/>'
                for j, t in enumerate(c):
                    s += tekst(xs[i] + (16 if i else 0), y + 20 + j * 16, t, 'lbl', stijl='font-weight:600' if i == 0 else '')
            y += h
        s += f'<path d="M6 {y:.1f} H{W - 6}" class="s-muted" stroke-width=".8"/>'
        return s, y - y0 + 4
    cw = (W - 12 - 8) / 2
    for rij in rijen:
        s += tekst(6, y + 16, rij[0], 'lbl', stijl='font-weight:600')
        y += 24
        cellen = [breek(rij[i][0], cw - 22, 'lbl') for i in (1, 2)]
        h = max(len(c) for c in cellen) * 16 + 28
        for i in (1, 2):
            x = 6 + (i - 1) * (cw + 8)
            s += f'<rect x="{x:.1f}" y="{y:.1f}" width="{cw:.1f}" height="{h:.1f}" class="f-surface" style="stroke:var(--line)" stroke-width="1.2"/>'
            s += f'<rect x="{x + 6:.1f}" y="{y + 6:.1f}" width="4" height="{h - 12:.1f}" style="fill:{kleur(rij[i][1])}"/>'
            s += tekst(x + 16, y + 17, koppen[i].lower(), None, stijl='--fs:10.5px')
            for j, t in enumerate(cellen[i - 1]):
                s += tekst(x + 16, y + 34 + j * 16, t, 'lbl')
        y += h + 12
    return s, y - y0


# ------------------------------------------------------------------ samenstellen
def svg(naam, label, bouw):
    """bouw(W, smal, mk) -> (inhoud, hoogte)"""
    uit = []
    for smal in (False, True):
        W = SMAL if smal else BREED
        mk = f'vb-{naam}-{"s" if smal else "b"}'
        inhoud, h = bouw(W, smal, mk)
        cls = 'diagram alleen-smal' if smal else 'diagram breed alleen-breed'
        uit.append(f'<svg class="{cls}" viewBox="0 0 {W} {h + 8:.0f}" role="img" aria-label="{esc(label)}">'
                   + pijlpunt(mk) + inhoud + '</svg>')
    with open(os.path.join(HIER, f'vb-{naam}.svg'), 'w', encoding='utf-8') as f:
        f.write(uit[0] + '\n      ' + uit[1] + '\n')


def euro(v, dec=0):
    s = f'{v:,.{dec}f}'.replace(',', 'X').replace('.', ',').replace('X', '.')
    return '€\u00a0' + s.replace('-', '−')


def met_legenda(items, delen):
    """delen = lijst van functies (W, smal, mk, y) -> (svg, h); legenda onderaan"""
    def bouw(W, smal, mk):
        s, y = '', 0
        for d in delen:
            t, h = d(W, smal, mk, y)
            s += t
            y += h + 10
        if items:
            t, y2 = legenda(items, W, y + 14)
            s += t
            y = y2
        return s, y
    return bouw


# ================================================================== de voorbeelden

# 1 · geld: één briefje van € 20 reist door het dorp
svg('geld', 'Eén briefje van 20 euro op één dag. Om negen uur betaalt bakker Noor er de kapper mee. '
    'Om twaalf uur betaalt de kapper er de visser mee. Om drie uur koopt de visser er brood mee bij Noor. '
    'Aan het eind van de dag is het briefje terug bij Noor, en zijn er drie aankopen van samen 60 euro gedaan.',
    met_legenda(None, [lambda W, smal, mk, y: strip([
        dict(kop='09:00', titel='Bakker Noor betaalt de kapper', groot=euro(20), regels=['voor een knipbeurt'], kleur='a'),
        dict(kop='12:00', titel='De kapper betaalt de visser', groot=euro(20), regels=['voor twee kilo schol'], kleur='a'),
        dict(kop='15:00', titel='De visser betaalt bakker Noor', groot=euro(20), regels=['voor brood en een taart'], kleur='a'),
        dict(kop='17:00', titel='Het briefje is terug bij Noor', groot='3 aankopen', regels=[f'samen {euro(60)}, met één briefje'], kleur='good'),
    ], W, smal, y, mk)]))

# 2 · vraag en aanbod: zelfde ding, andere prijs
svg('prijs', 'Twee voorbeelden van hetzelfde product met een andere prijs. Een bakje aardbeien kost in juni, '
    'als er veel aanbod is, ongeveer 2 euro en in december ongeveer 6 euro. Een hotelkamer in Amsterdam kost op een '
    'gewone dinsdag ongeveer 140 euro en in de nacht voor Koningsdag ongeveer 400 euro.',
    met_legenda([('good', 'veel aanbod of weinig vraag', 'vol'), ('loss', 'weinig aanbod of veel vraag', 'vol')],
                [lambda W, smal, mk, y: staven([
                    dict(titel='Aanbod verandert: een bakje aardbeien', eigen=True, rijen=[
                        dict(label='Juni', sub='volop Hollandse oogst', segs=[(2, 'good')], tekst='± ' + euro(2)),
                        dict(label='December', sub='ingevlogen, weinig aanbod', segs=[(6, 'loss')], tekst='± ' + euro(6))]),
                    dict(titel='Vraag verandert: een hotelnacht in Amsterdam', eigen=True, rijen=[
                        dict(label='Gewone dinsdag', sub='genoeg kamers vrij', segs=[(140, 'good')], tekst='± ' + euro(140)),
                        dict(label='Nacht voor Koningsdag', sub='half Nederland wil erheen', segs=[(400, 'loss')], tekst='± ' + euro(400))]),
                ], W, smal, y)]))

# 3 · inflatie: Noors maand in 2021 en 2022
POSTEN = [('Huur', 850, 880), ('Boodschappen', 300, 345), ('Stroom en gas', 120, 190), ('Telefoon, verzekering, vervoer', 230, 240)]
def _inflatie(W, smal, mk, y):
    rijen = []
    for naam, a, b in POSTEN:
        rijen.append(dict(label=naam, sub=f'+{(b / a - 1) * 100:.0f}%'.replace('.', ','), segs=[(a, 'muted', 'licht'), (b - a, 'loss')], tekst=f'{euro(a)} → {euro(b)}'))
    ta, tb = sum(p[1] for p in POSTEN), sum(p[2] for p in POSTEN)
    rijen.append(dict(label='Alles samen', vet=True, sub=f'+{(tb / ta - 1) * 100:.0f}%', segs=[(ta, 'muted', 'licht'), (tb - ta, 'loss')], tekst=f'{euro(ta)} → {euro(tb)}'))
    return staven([dict(titel='Wat Noor per maand uitgeeft', rijen=rijen)], W, smal, y)
svg('inflatie', 'Noors vaste uitgaven per maand, 2021 tegenover 2022. Huur van 850 naar 880 euro, 4 procent duurder. '
    'Boodschappen van 300 naar 345 euro, 15 procent. Stroom en gas van 120 naar 190 euro, 58 procent. '
    'Telefoon, verzekering en vervoer van 230 naar 240 euro, 4 procent. Alles samen van 1500 naar 1655 euro: 10 procent duurder.',
    met_legenda([('muted', 'wat het in 2021 kostte', 'licht'), ('loss', 'wat er in 2022 bij kwam', 'vol')], [_inflatie]))

# 4 · rente: van de ECB naar de keukentafel
svg('rente', 'De renteverhoging van 2022 en 2023 in vier stappen. De ECB-rente ging van min 0,5 naar 4 procent. '
    'De hypotheekrente ging van ongeveer 1,5 naar ongeveer 4 procent. De maandlast van een hypotheek van 300.000 euro '
    'steeg daardoor van 1035 naar 1432 euro. Noor en Bram stellen hun aankoop uit; met hen doen dat veel anderen, '
    'en dus stijgen de prijzen minder hard.',
    met_legenda(None, [lambda W, smal, mk, y: strip([
        dict(kop='1 · ECB-rente', groot='−0,5% → 4%', regels=['zomer 2022 tot herfst 2023'], kleur='a'),
        dict(kop='2 · Hypotheek', groot='1,5% → 4%', regels=['ongeveer, 10 jaar vast'], kleur='a'),
        dict(kop='3 · Maandlast', groot=f'+{euro(397)}', regels=[f'lening {euro(300000)}: {euro(1035)} werd {euro(1432)} per maand'], kleur='loss'),
        dict(kop='4 · Gevolg', titel='Noor en Bram wachten nog met kopen', regels=['met hen veel anderen: minder vraag, prijzen stijgen minder hard'], kleur='good'),
    ], W, smal, y, mk)]))

# 5 · banken maken geld: de balans voor en na Noors hypotheek
svg('bank', 'De balans van een kleine bank voor en na een hypotheek van 200.000 euro. Voor: bezittingen 1 miljoen euro, '
    'waarvan 900.000 aan leningen; tegenover 920.000 euro op rekeningen van klanten en 80.000 eigen vermogen. '
    'Na: aan beide kanten staat er 200.000 euro bij. Links Noors lening, rechts het tegoed van verkoper Henk. '
    'Er is nergens geld weggehaald.',
    met_legenda([('a', 'leningen en reserves', 'licht'), ('muted', 'tegoeden van klanten', 'licht'), ('good', 'eigen vermogen', 'vol'), ('marker', 'nieuw: € 200.000', 'vol')],
                [lambda W, smal, mk, y: staven([
                    dict(titel='Vóór de hypotheek', rijen=[
                        dict(label='Wat de bank bezit', segs=[(1000, 'a', 'licht')], tekst=euro(1_000_000)),
                        dict(label='Wat de bank schuldig is', segs=[(920, 'muted', 'licht'), (80, 'good')], tekst=euro(1_000_000))]),
                    dict(titel='Na de hypotheek van Noor', rijen=[
                        dict(label='Wat de bank bezit', sub='+ Noors lening', segs=[(1000, 'a', 'licht'), (200, 'marker')], tekst=euro(1_200_000)),
                        dict(label='Wat de bank schuldig is', sub='+ tegoed van Henk', segs=[(920, 'muted', 'licht'), (200, 'marker'), (80, 'good')], tekst=euro(1_200_000))]),
                ], W, smal, y)]))

# 6 · crises: de hefboom op een huis
svg('hefboom', 'Een huis van 300.000 euro, gekocht met 30.000 euro eigen geld en 270.000 euro lening. '
    'Stijgt de prijs 10 procent, naar 330.000 euro, dan wordt het eigen geld 60.000 euro: verdubbeld. '
    'Daalt de prijs 10 procent, naar 270.000 euro, dan is het eigen geld nul. Daalt hij 20 procent, '
    'dan is het huis 30.000 euro minder waard dan de lening.',
    met_legenda([('muted', 'lening bij de bank', 'licht'), ('good', 'eigen geld', 'vol'), ('loss', 'tekort: onder water', 'leeg')],
                [lambda W, smal, mk, y: staven([dict(titel='Ivo koopt een huis van € 300.000 met € 30.000 eigen geld', rijen=[
                    dict(label='Bij aankoop', segs=[(270, 'muted', 'licht'), (30, 'good')], tekst=f'eigen geld {euro(30000)}'),
                    dict(label='Huizenprijs +10%', sub=euro(330000), segs=[(270, 'muted', 'licht'), (60, 'good')], tekst=f'{euro(60000)}: ×2'),
                    dict(label='Huizenprijs −10%', sub=euro(270000), segs=[(270, 'muted', 'licht')], tekst=f'{euro(0)}: alles weg'),
                    dict(label='Huizenprijs −20%', sub=euro(240000), segs=[(240, 'muted', 'licht'), (30, 'loss', 'leeg')], tekst=f'{euro(-30000)}'),
                ])], W, smal, y)]))

# 7 · aandeel: Daan wordt mede-eigenaar
svg('aandeel', 'Daan koopt tien aandelen van het verzonnen bedrijf Waddenzuivel voor 20 euro per stuk: 200 euro. '
    'Het bedrijf maakt 5 miljoen euro winst en heeft 10 miljoen aandelen: 50 cent per aandeel. Het keert 30 cent per '
    'aandeel uit als dividend: Daan krijgt 3 euro. De rest investeert het bedrijf; de koers stijgt naar 22 euro, '
    'en Daans aandelen zijn 220 euro waard.',
    met_legenda(None, [lambda W, smal, mk, y: strip([
        dict(kop='1 · Kopen', titel='Daan koopt 10 aandelen Waddenzuivel', groot=euro(200), regels=[f'{euro(20)} per stuk'], kleur='a'),
        dict(kop='2 · Winst', titel=f'Het bedrijf verdient {euro(5)} miljoen', groot=f'{euro(0.5, 2)}', regels=['per aandeel (10 miljoen aandelen)'], kleur='a'),
        dict(kop='3 · Dividend', titel='Uitgekeerd: € 0,30 per aandeel', groot=f'+{euro(3)}', regels=['op Daans rekening'], kleur='good'),
        dict(kop='4 · Koers', titel='De rest wordt geïnvesteerd', groot=euro(220), regels=[f'koers {euro(20)} → {euro(22)}'], kleur='good'),
    ], W, smal, y, mk)]))

# 8 · koers: een orderboek met namen
svg('orderboek', 'Een orderboek van een verzonnen aandeel. Verkopers: Joost wil minstens 25,10 euro voor 300 aandelen, '
    'Lies 25,30 euro voor 500, een fonds 25,40 euro voor 200. Kopers: Mila wil hoogstens 24,90 euro betalen voor 400 '
    'aandelen, Sem 24,80 euro voor 600, Eva 24,60 euro voor 300. Daartussen zit een gat van 20 cent: de spread.',
    met_legenda([('loss', 'wil verkopen (laat)', 'licht'), ('good', 'wil kopen (bod)', 'licht')],
                [lambda W, smal, mk, y: staven([
                    dict(titel='Verkopers: minstens …', rijen=[
                        dict(label='€ 25,40', sub='een fonds', segs=[(200, 'loss', 'licht')], tekst='200 stuks'),
                        dict(label='€ 25,30', sub='Lies', segs=[(500, 'loss', 'licht')], tekst='500 stuks'),
                        dict(label='€ 25,10', sub='Joost', vet=True, segs=[(300, 'loss')], tekst='300 stuks')]),
                    dict(titel='↕ spread van € 0,20: niemand geeft toe, er gebeurt niets', rijen=[]),
                    dict(titel='Kopers: hoogstens …', rijen=[
                        dict(label='€ 24,90', sub='Mila', vet=True, segs=[(400, 'good')], tekst='400 stuks'),
                        dict(label='€ 24,80', sub='Sem', segs=[(600, 'good', 'licht')], tekst='600 stuks'),
                        dict(label='€ 24,60', sub='Eva', segs=[(300, 'good', 'licht')], tekst='300 stuks')]),
                ], W, smal, y)]))

# 9 · rendement en risico: vijf jaar sparen tegenover beleggen
JAREN = [('jaar 1', 1, 18), ('jaar 2', 1, -12), ('jaar 3', 2, 20), ('jaar 4', 2, 7), ('jaar 5', 2, -3)]
def _risico(W, smal, mk, y):
    g = [dict(label=j, staven=[dict(segs=[(s, 'a')], tekst=f'+{s}'), dict(segs=[(a, 'b' if a >= 0 else 'loss')], tekst=f'{a:+d}'.replace('-', '−'))]) for j, s, a in JAREN]
    return kolommen(g, W, smal, y, -15, 24, 180, nul_label='0%')
svg('risico', 'Vijf verzonnen jaren, rendement in procenten. Spaarrekening: 1, 1, 2, 2 en 2 procent. Aandelen: plus 18, '
    'min 12, plus 20, plus 7 en min 3 procent. Wie 1000 euro spaarde, had na vijf jaar 1083 euro. '
    'Wie 1000 euro belegde, had 1293 euro, maar zat na het tweede jaar even op een verlies van 12 procent.',
    met_legenda([('a', 'spaarrekening: na 5 jaar € 1.083', 'vol'), ('b', 'aandelen: na 5 jaar € 1.293', 'vol'), ('loss', 'jaar met verlies', 'vol')], [_risico]))

# 10 · rente-op-rente: € 1.000 tegen 7%
def _rop(W, smal, mk, y):
    g = []
    for j in (0, 10, 20, 30, 40):
        tot = 1000 * 1.07 ** j
        g.append(dict(label=f'{j} jaar', staven=[dict(segs=[(1000, 'muted', 'licht'), (70 * j, 'a'), (tot - 1000 - 70 * j, 'marker')], tekst=euro(round(tot)))]))
    return kolommen(g, W, smal, y, 0, 16000, 210)
svg('sneeuwbal', 'Duizend euro tegen 7 procent per jaar. Na 10 jaar 1967 euro, na 20 jaar 3870, na 30 jaar 7612 en na '
    '40 jaar 14.974 euro. Daarvan is 1000 euro je inleg, 2800 euro de rente over die inleg, en 11.174 euro rente over eerdere rente.',
    met_legenda([('muted', 'je inleg', 'licht'), ('a', 'rente over je inleg', 'vol'), ('marker', 'rente over eerdere rente', 'vol')], [_rop]))

# 11 · spreiden: één bedrijf tegenover honderd
def _spreid(W, smal, mk, y):
    s = ''
    def raster(x, yy, groot):
        t = ''
        if groot:
            t += f'<rect x="{x}" y="{yy}" width="150" height="150" style="fill:var(--loss)"/>'
            t += tekst(x + 75, yy + 82, 'failliet', 'lbl', 'middle', 'fill:var(--surface);font-weight:600')
            return t
        for i in range(100):
            r, c = divmod(i, 10)
            k = 'loss' if i == 37 else 'a'
            t += f'<rect x="{x + c * 15}" y="{yy + r * 15}" width="13" height="13" style="fill:var(--{k})" {"" if k == "loss" else 'opacity=".55"'}/>'
        return t
    vakken = [('Wim: alles in één bedrijf', True, f'{euro(-10000)}', 'alles kwijt'),
              ('Yara: verdeeld over 100 bedrijven', False, f'{euro(-100)}', f'1 van de 100: nog {euro(9900)} over')]
    if not smal:
        for i, (kop, groot, bedrag, sub) in enumerate(vakken):
            x = 16 + i * 320
            s += tekst(x, y + 18, kop, 'big')
            s += raster(x, y + 34, groot)
            s += tekst(x + 166, y + 100, bedrag, 'big', stijl='--fs:22px;fill:var(--loss)')
            for j, t in enumerate(breek(sub, 130, 'lbl')):
                s += tekst(x + 166, y + 122 + j * 16, t, 'lbl')
        return s, 196
    yy = y
    for kop, groot, bedrag, sub in vakken:
        s += tekst(6, yy + 18, kop, 'big')
        s += raster(6, yy + 32, groot)
        s += tekst(170, yy + 96, bedrag, 'big', stijl='--fs:20px;fill:var(--loss)')
        for j, t in enumerate(breek(sub, 160, 'lbl')):
            s += tekst(170, yy + 118 + j * 16, t, 'lbl')
        yy += 200
    return s, yy - y
svg('spreiden', 'Wim en Yara hebben elk 10.000 euro belegd, en één bedrijf gaat failliet. Wim had alles in dat ene bedrijf: '
    'hij is 10.000 euro kwijt. Yara had haar geld verdeeld over honderd bedrijven: zij verliest 100 euro en heeft nog 9900 euro.',
    met_legenda([('a', 'bedrijf dat blijft bestaan', 'vol'), ('loss', 'het bedrijf dat failliet gaat', 'vol')], [_spreid]))

# 12 · kosten: twee fondsen, dertig jaar
svg('kosten', 'Noor en Daan leggen elk dertig jaar lang 200 euro per maand in, samen 72.000 euro, in een fonds met 6 procent '
    'rendement. Noors fonds rekent 0,2 procent kosten per jaar: zij heeft aan het eind 188.000 euro. Daans fonds rekent '
    '1,5 procent: hij heeft 149.400 euro. Het verschil van 38.600 euro is weggelekt aan kosten.',
    met_legenda([('muted', 'eigen inleg € 72.000', 'licht'), ('good', 'rendement', 'vol'), ('loss', 'weggelekt aan kosten', 'leeg')],
                [lambda W, smal, mk, y: staven([dict(titel='€ 200 per maand, 30 jaar, 6% rendement', rijen=[
                    dict(label='Noor', sub='0,2% kosten per jaar', segs=[(72000, 'muted', 'licht'), (116000, 'good')], tekst=euro(188000)),
                    dict(label='Daan', sub='1,5% kosten per jaar', segs=[(72000, 'muted', 'licht'), (77400, 'good'), (38600, 'loss', 'leeg')], tekst=euro(149400)),
                ])], W, smal, y)]))

# 13 · digitaal geld: het kasboek van de bank
svg('kasboek', 'Noor betaalt Daan 15 euro voor pizza via haar bankapp. In het kasboek van de bank gaat Noor van 120 naar 105 euro '
    'en Daan van 40 naar 55 euro. Daarna probeert Noor 115 euro aan Carla te betalen. De bank ziet dat er nog maar 105 euro is '
    'en weigert. Bij bitcoin heeft niet één bank dat kasboek, maar heeft iedereen een kopie.',
    met_legenda(None, [lambda W, smal, mk, y: strip([
        dict(kop='18:02 · betaling', titel=f'Noor betaalt Daan {euro(15)} voor pizza', regels=['via de bankapp'], kleur='a'),
        dict(kop='kasboek van de bank', mono=True, regels=['Noor 120 → 105', 'Daan  40 →  55'], kleur='a'),
        dict(kop='18:03 · nog een keer', titel=f'Noor wil Carla {euro(115)} betalen', regels=['!geweigerd: saldo € 105'], kleur='loss'),
        dict(kop='en bij bitcoin?', titel='Geen bank: iedereen houdt een kopie van het kasboek bij', regels=[], kleur='b'),
    ], W, smal, y, mk)]))

# 14 · blockchain: echte hashes van een kleine ketting
def _h(s):
    return hashlib.sha256(s.encode('utf-8')).hexdigest()
BETAAL = ['Ana → Bob 5', 'Bob → Carla 2', 'Carla → Daan 1']
def keten(betalingen):
    vorige, uit = '0' * 64, []
    for n, b in enumerate(betalingen, 1):
        h = _h(f'{n}|{vorige}|{b}')
        uit.append((n, vorige, b, h))
        vorige = h
    return uit
ECHT = keten(BETAAL)
def _blok(n, vorige, b, h, k, fout_vorige=False, fout_eigen=False):
    regels = [('!' if fout_vorige else '') + f'vorige {vorige[:8]}…', b, ('!' if fout_eigen else '') + f'hash   {h[:8]}…']
    return dict(kop=f'blok {n}', mono=True, regels=regels, kleur=k, rand='loss' if (fout_vorige or fout_eigen) else 'line')
def _ketting(W, smal, mk, y):
    s, y1 = kop(W, y, 'De echte ketting: elk blok noemt de hash van het vorige')
    t, h1 = strip([_blok(*b, 'good') for b in ECHT], W, smal, y1, mk)
    s += t
    y2 = y1 + h1 + 30
    vals = list(ECHT)
    n, vorige, _, _ = vals[1]
    nieuw = _h(f'{n}|{vorige}|Bob → Carla 20')
    t, y3 = kop(W, y2, 'Iemand maakt van «2» een «20» in blok 2: blok 3 past niet meer')
    s += t
    t, h2 = strip([_blok(*vals[0], 'good'), _blok(2, vorige, '!Bob → Carla 20', nieuw, 'loss', fout_eigen=True),
                   _blok(*vals[2], 'loss', fout_vorige=True)], W, smal, y3, mk)
    s += t
    return s, (y3 + h2) - y
svg('ketting', f'Drie blokken met echte SHA-256-hashes. Blok 1 bevat «Ana betaalt Bob 5» en heeft hash {ECHT[0][3][:8]}. '
    f'Blok 2 noemt die hash als vorige, bevat «Bob betaalt Carla 2» en heeft hash {ECHT[1][3][:8]}. Blok 3 noemt die weer. '
    f'Verandert iemand in blok 2 de 2 in 20, dan wordt de hash van blok 2 {_h("2|" + ECHT[1][1] + "|Bob → Carla 20")[:8]}, '
    f'en klopt de verwijzing in blok 3 niet meer.', met_legenda(None, [_ketting]))

# 15 · mining: hoe lang je laptop zoekt
NULLEN = [(3, '0,01 seconde', '4.096'), (5, '3,5 seconde', '1 miljoen'), (8, '4 uur', '4,3 miljard'), (10, '42 dagen', '1,1 biljoen'),
          (12, '30 jaar', '281 biljoen'), (20, '128 miljard jaar', '1,2 quadriljoen')]
svg('nullen', 'Hoe lang een laptop die 300.000 hashes per seconde uitrekent gemiddeld zoekt naar een hash die met een aantal '
    'nullen begint. Drie nullen: een honderdste seconde. Vijf: 3,5 seconde. Acht: 4 uur. Tien: 42 dagen. Twaalf: 30 jaar. '
    'Twintig nullen, ongeveer de echte bitcoinpuzzel: 128 miljard jaar, negen keer de leeftijd van het heelal.',
    met_legenda([('b', 'elke nul erbij: 16 keer zo lang zoeken', 'vol'), (None, 'de balk groeit met een vaste stap', None)],
                [lambda W, smal, mk, y: staven([dict(titel='Je laptop zoekt een hash die begint met …', rijen=[
                    dict(label=f'{z} nullen', sub=f'± {p} pogingen', vet=z == 20, segs=[(z, 'loss' if z == 20 else 'b')], tekst=t)
                    for z, t, p in NULLEN])], W, smal, y)]))

# 16 · crypto: bank tegenover eigen sleutel
svg('sleutel', 'Drie dingen die mis kunnen gaan, bij de bank en met crypto in een eigen wallet. Wachtwoord of herstelzin kwijt: '
    'de bank geeft je een nieuwe inlog; met crypto zijn je munten voorgoed onbereikbaar. Je trapt in een oplichter: de bank kan '
    'een betaling soms nog tegenhouden of terughalen; met crypto is de betaling niet terug te draaien. Het bedrijf gaat failliet: '
    'bij de bank krijg je tot 100.000 euro terug; bij een cryptoplatform is er geen garantie.',
    met_legenda([('good', 'er is een vangnet', 'vol'), ('loss', 'geen vangnet', 'vol')],
                [lambda W, smal, mk, y: tabel(['', 'Bij de bank', 'Met crypto'], [
                    ['Je bent je inlog of herstelzin kwijt', ('Je vraagt een nieuwe inlog aan, met je paspoort.', 'good'), ('Je munten zijn voorgoed onbereikbaar. Niemand kan ze terugzetten.', 'loss')],
                    ['Je trapt in een oplichter', ('De bank kan een betaling soms tegenhouden of terughalen.', 'good'), ('De betaling is binnen een uur definitief en niet terug te draaien.', 'loss')],
                    ['Het bedrijf gaat failliet', (f'Depositogarantie: tot {euro(100000)} terug.', 'good'), ('Een platform is geen bank: geen garantie, jaren wachten.', 'loss')],
                ], W, smal, y)]))

# 17 · sparen of beleggen: Noors € 14.000 op de trap
svg('verdeling', 'Noor heeft 14.000 euro. Ze verdeelt het volgens de trap. 4000 euro als buffer. 1500 euro om haar '
    'creditcardschuld met 14 procent rente af te lossen. 6000 euro op een spaarrekening voor de eigen inbreng van een huis '
    'over drie jaar. De laatste 2500 euro heeft ze de komende tien jaar niet nodig: alleen dat deel kan ze eventueel beleggen.',
    met_legenda(None, [lambda W, smal, mk, y: staven([dict(titel='Noor (27) heeft € 14.000', rijen=[
        dict(label='1. Buffer', sub='kapotte wasmachine, tandarts', segs=[(4000, 'good')], tekst=euro(4000)),
        dict(label='2. Creditcard aflossen', sub='scheelt 14% rente', segs=[(1500, 'loss')], tekst=euro(1500)),
        dict(label='3. Sparen voor een huis', sub='nodig over 3 jaar', segs=[(6000, 'a')], tekst=euro(6000)),
        dict(label='4. Lange termijn', sub='10 jaar of langer niet nodig', segs=[(2500, 'b')], tekst=euro(2500)),
    ])], W, smal, y)]))

# 18 · box 3: drie mensen, drie aanslagen
svg('box3', 'Box 3 over 2026 voor drie alleenstaanden. Daan heeft 30.000 euro spaargeld: dat valt onder het heffingsvrij '
    'vermogen van 59.357 euro, hij betaalt niets. Opa Kees heeft 80.000 euro spaargeld en betaalt 95 euro. Fatima heeft '
    '20.000 euro spaargeld en 80.000 euro beleggingen en betaalt 740 euro, omdat beleggingen met een hoger fictief rendement tellen.',
    met_legenda([('muted', 'heffingsvrij (€ 59.357)', 'licht'), ('a', 'belast: spaargeld', 'vol'), ('b', 'belast: deels beleggingen', 'vol')],
                [lambda W, smal, mk, y: staven([dict(titel='Box 3 over 2026, zonder partner', rijen=[
                    dict(label='Daan', sub='€ 30.000 spaargeld', segs=[(30000, 'muted', 'licht')], tekst=f'{euro(0)} belasting'),
                    dict(label='Opa Kees', sub='€ 80.000 spaargeld', segs=[(59357, 'muted', 'licht'), (20643, 'a')], tekst=f'{euro(95)} belasting'),
                    dict(label='Fatima', sub='€ 20.000 sparen, € 80.000 beleggen', segs=[(59357, 'muted', 'licht'), (40643, 'b')], tekst=f'{euro(740)} belasting'),
                ])], W, smal, y)]))

# 19 · pensioen: Noors pot en haar inkomen later
svg('pensioen', 'Rekenvoorbeeld. Noor en haar werkgever leggen 42 jaar lang samen 250 euro per maand in: 126.000 euro. '
    'Met gemiddeld 3 procent rendement groeit dat tot ongeveer 249.000 euro. Daaruit krijgt ze twintig jaar lang ongeveer '
    '1260 euro per maand. Samen met ongeveer 1500 euro AOW is dat 2760 euro bruto, tegenover 3200 euro salaris toen ze nog werkte.',
    met_legenda([('muted', 'ingelegd', 'licht'), ('good', 'rendement en pensioen via werk', 'vol'), ('a', 'AOW', 'vol'), ('b', 'salaris', 'vol')],
                [lambda W, smal, mk, y: staven([
                    dict(titel='Noors pensioenpot op haar 67e', eigen=True, rijen=[
                        dict(label='Pot', sub='42 jaar × € 250 per maand, 3%', segs=[(126000, 'muted', 'licht'), (123000, 'good')], tekst=euro(249000))]),
                    dict(titel='Noors inkomen per maand, bruto', eigen=True, rijen=[
                        dict(label='Toen ze werkte', segs=[(3200, 'b')], tekst=euro(3200)),
                        dict(label='Met pensioen', sub='AOW + pensioen via werk', segs=[(1500, 'a'), (1260, 'good')], tekst=euro(2760))]),
                ], W, smal, y)]))

# 20 · lenen: wat lenen in totaal kost
svg('lenen', 'Twee leningen en wat ze in totaal kosten. Een hypotheek van 300.000 euro tegen 4 procent in dertig jaar kost bij '
    'annuïteit 215.600 euro rente, bij lineair 180.500 euro. Een telefoon van 1000 euro op een creditcard met 14 procent rente, '
    'afbetaald met 25 euro per maand, duurt 55 maanden en kost 355 euro rente.',
    met_legenda([('muted', 'wat je leende', 'licht'), ('loss', 'rente', 'vol')],
                [lambda W, smal, mk, y: staven([
                    dict(titel='Hypotheek € 300.000, 4%, 30 jaar', eigen=True, rijen=[
                        dict(label='Annuïteit', sub='elke maand € 1.432', segs=[(300000, 'muted', 'licht'), (215600, 'loss')], tekst=euro(515600)),
                        dict(label='Lineair', sub='eerste maand € 1.833, daarna minder', segs=[(300000, 'muted', 'licht'), (180500, 'loss')], tekst=euro(480500))]),
                    dict(titel='Telefoon van € 1.000', eigen=True, rijen=[
                        dict(label='Contant', segs=[(1000, 'muted', 'licht')], tekst=euro(1000)),
                        dict(label='Op de creditcard', sub='14% rente, € 25 per maand: 55 maanden', segs=[(1000, 'muted', 'licht'), (355, 'loss')], tekst=euro(1355))]),
                ], W, smal, y)]))

print('voorbeelden geschreven')
