"""Diagram hoofdstuk 1: ruilhandel als kring zonder passend paar, tegenover geld als middelpunt."""
import os
UIT = os.path.join(os.path.dirname(__file__), '..', 'diagram', 'ruil.svg')
LABEL = ('Twee schema’s. Zonder geld: de bakker wil een knipbeurt van de kapper, de kapper wil vis van de visser, '
         'de visser wil brood van de bakker. Geen twee willen elkaars spullen, dus er komt geen enkele ruil tot stand. '
         'Met geld: alle drie verkopen hun product voor euro’s en kopen met euro’s wat ze willen.')
MENSEN = [('bakker', 'heeft brood'), ('kapper', 'heeft knipbeurt'), ('visser', 'heeft vis')]
WIL = ['wil knipbeurt', 'wil vis', 'wil brood']
# een vakje is breed genoeg voor de langste regel («heeft knipbeurt», 15 tekens van 6,6 breed)
VB, VH, RADIUS = 116, 46, 8
HB, HH = VB / 2, VH / 2          # halve breedte en hoogte
MUNT = 22                        # straal van de munt
LOS = 5                          # ruimte tussen een pijl en het vakje waar hij begint of eindigt


def vak(x, y, i):
    naam, heeft = MENSEN[i]
    return (f'<rect x="{x - HB:.0f}" y="{y - HH:.0f}" width="{VB}" height="{VH}" rx="{RADIUS}" class="f-surface s-ink" stroke-width="1.5"/>'
            f'<text x="{x}" y="{y - 3}" text-anchor="middle" class="lbl">{naam}</text>'
            f'<text x="{x}" y="{y + 13}" text-anchor="middle">{heeft}</text>')


def pijl(a, b, cls, mk, extra=''):
    return (f'<path d="M{a[0]:.0f} {a[1]:.0f} L{b[0]:.0f} {b[1]:.0f}" class="{cls} f-none" stroke-width="1.8" '
            f'marker-end="url(#{mk})"{extra}/>')


def wens(x, y, anker, i):
    return f'<text x="{x:.0f}" y="{y:.0f}" text-anchor="{anker}" class="halo" style="fill:var(--loss);--fs:12px">{WIL[i]}</text>'


def kring(links, rechts, boven, onder, mk):
    """drie mensen in een driehoek; een pijl loopt van wie iets wil naar wie het heeft"""
    midden = (links + rechts) / 2
    a, b, c = (links, boven), (rechts, boven), (midden, onder)
    streep = ' stroke-dasharray="6 4"'
    s = pijl((a[0] + HB + LOS, boven), (b[0] - HB - LOS - 2, boven), 's-loss', mk, streep)
    s += wens(midden, boven - HH - 9, 'middle', 0)
    van, naar = (b[0] - 14, boven + HH + LOS), (c[0] + 36, onder - HH - LOS - 2)
    s += pijl(van, naar, 's-loss', mk, streep)
    s += wens((van[0] + naar[0]) / 2 + 14, (van[1] + naar[1]) / 2 + 4, 'start', 1)
    van, naar = (c[0] - 36, onder - HH - LOS), (a[0] + 14, boven + HH + LOS + 2)
    s += pijl(van, naar, 's-loss', mk, streep)
    s += wens((van[0] + naar[0]) / 2 - 14, (van[1] + naar[1]) / 2 + 4, 'end', 2)
    for i, (x, y) in enumerate((a, b, c)):
        s += vak(x, y, i)
    return s


def ster(links, rechts, boven, munt_y, onder, mk):
    """dezelfde drie mensen rond één munt"""
    midden = (links + rechts) / 2
    s = pijl((links + 20, boven + HH + LOS), (midden - MUNT - 4, munt_y - 12), 's-ink', mk)
    s += pijl((rechts - 20, boven + HH + LOS), (midden + MUNT + 4, munt_y - 12), 's-ink', mk)
    s += pijl((midden, onder - HH - LOS), (midden, munt_y + MUNT + 6), 's-ink', mk)
    s += f'<circle cx="{midden:.0f}" cy="{munt_y}" r="{MUNT}" style="fill:var(--marker)" stroke="var(--ink)" stroke-width="2"/>'
    s += f'<text x="{midden:.0f}" y="{munt_y + 7}" text-anchor="middle" style="--fs:20px;font-weight:600;fill:var(--on-marker)">€</text>'
    for i, (x, y) in enumerate(((links, boven), (rechts, boven), (midden, onder))):
        s += vak(x, y, i)
    return s


def punten(mk):
    punt = '<marker id="{0}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="{1}"/></marker>'
    return '<defs>' + punt.format(mk, 'f-loss') + punt.format(mk + 'g', 'f-ink') + '</defs>'


def kop(x, y, titel, onder):
    return f'<text x="{x}" y="{y}" class="big">{titel}</text><text x="{x}" y="{y + 18}">{onder}</text>'


def svg(breed):
    if breed:
        W, H, mk = 664, 292, 'rl-p'
        s = f'<svg class="diagram breed alleen-breed" viewBox="0 0 {W} {H}" role="img" aria-label="{LABEL}">' + punten(mk)
        s += kop(10, 20, 'Zonder geld', 'geen twee passen: niemand ruilt')
        s += kring(68, 250, 108, 240, mk)
        s += f'<path d="M328 30 V{H - 12}" class="s-muted" stroke-dasharray="3 5"/>'
        s += kop(352, 20, 'Met geld', 'iedereen verkoopt voor €, koopt met €')
        s += ster(410, 590, 108, 170, 240, mk + 'g')
    else:
        W, H, mk = 340, 560, 'rl-ps'
        s = f'<svg class="diagram alleen-smal" viewBox="0 0 {W} {H}" role="img" aria-label="{LABEL}">' + punten(mk)
        s += kop(6, 20, 'Zonder geld', 'geen twee passen: niemand ruilt')
        s += kring(64, 276, 108, 240, mk)
        s += '<path d="M6 290 H334" class="s-muted" stroke-dasharray="3 5"/>'
        s += kop(6, 320, 'Met geld', 'iedereen verkoopt voor €, koopt met €')
        s += ster(64, 276, 392, 454, 524, mk + 'g')
    return s + '</svg>'


open(UIT, 'w', encoding='utf-8').write(svg(True) + '\n      ' + svg(False) + '\n')
print('ruil.svg geschreven')
