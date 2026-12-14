"""Diagram hoofdstuk 1: ruilhandel als kring zonder passend paar, tegenover geld als middelpunt."""
import math, os
UIT = os.path.join(os.path.dirname(__file__), '..', 'diagram', 'ruil.svg')
LABEL = ('Twee schema’s. Zonder geld: de bakker wil een knipbeurt van de kapper, de kapper wil vis van de visser, '
         'de visser wil brood van de bakker. Geen twee willen elkaars spullen, dus er komt geen enkele ruil tot stand. '
         'Met geld: alle drie verkopen hun product voor euro’s en kopen met euro’s wat ze willen.')
MENSEN = [('bakker', 'heeft brood'), ('kapper', 'heeft knipbeurt'), ('visser', 'heeft vis')]
WIL = ['wil knipbeurt', 'wil vis', 'wil brood']


def knoop(x, y, i, r=36):
    naam, heeft = MENSEN[i]
    return (f'<circle cx="{x}" cy="{y}" r="{r}" class="f-surface s-ink" stroke-width="1.5"/>'
            f'<text x="{x}" y="{y - 3}" text-anchor="middle" class="lbl">{naam}</text>'
            f'<text x="{x}" y="{y + 13}" text-anchor="middle" style="font-size:11px">{heeft}</text>')


def pijl(x1, y1, x2, y2, r, cls, mk, extra=''):
    d = math.hypot(x2 - x1, y2 - y1); ux, uy = (x2 - x1) / d, (y2 - y1) / d
    a = (x1 + ux * (r + 4), y1 + uy * (r + 4)); b = (x2 - ux * (r + 6), y2 - uy * (r + 6))
    return f'<path d="M{a[0]:.1f} {a[1]:.1f} L{b[0]:.1f} {b[1]:.1f}" class="{cls} f-none" stroke-width="1.8" marker-end="url(#{mk})"{extra}/>'


def ring(ox, oy, mk, schaal=1.0):
    """drie mensen in een driehoek; pijl van wie iets wil naar wie het heeft"""
    pos = [(ox + 0, oy + 0), (ox + 170 * schaal, oy + 0), (ox + 85 * schaal, oy + 118)]
    s = ''
    for i in range(3):
        a, b = pos[i], pos[(i + 1) % 3]
        s += pijl(a[0], a[1], b[0], b[1], 36, 's-loss', mk, ' stroke-dasharray="6 4"')
        mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
        dx = {0: 0, 1: 42, 2: -42}[i]; dy = {0: -10, 1: 0, 2: 0}[i]
        anchor = {0: 'middle', 1: 'start', 2: 'end'}[i]
        s += f'<text x="{mx + dx:.0f}" y="{my + dy:.0f}" text-anchor="{anchor}" class="halo" style="fill:var(--loss);font-size:12px">{WIL[i]}</text>'
    for i, (x, y) in enumerate(pos):
        s += knoop(x, y, i)
    return s


def ster(cx, cy, mk, rx=96, ry=86):
    pos = [(cx - rx, cy - ry * 0.55), (cx + rx, cy - ry * 0.55), (cx, cy + ry)]
    s = ''
    for i, (x, y) in enumerate(pos):
        s += pijl(x, y, cx, cy, 36, 's-ink', mk)
    s += f'<circle cx="{cx}" cy="{cy}" r="24" style="fill:var(--marker)" stroke="var(--ink)" stroke-width="2"/>'
    s += f'<text x="{cx}" y="{cy + 7}" text-anchor="middle" style="font-size:20px;font-weight:700;fill:var(--on-marker)">€</text>'
    for i, (x, y) in enumerate(pos):
        s += knoop(x, y, i)
    return s


def svg(breed):
    if breed:
        W, H, mk = 640, 262, 'rl-p'
        s = f'<svg class="diagram breed alleen-breed" viewBox="0 0 {W} {H}" role="img" aria-label="{LABEL}">'
        s += f'<defs><marker id="{mk}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="f-loss"/></marker></defs>'
        s += '<text x="10" y="20" class="big">Zonder geld</text><text x="10" y="38" style="fill:var(--muted)">geen twee passen: niemand ruilt</text>'
        s += ring(60, 100, mk)
        s += '<path d="M322 30 V250" class="s-muted" stroke-dasharray="3 5"/>'
        s += '<text x="344" y="20" class="big">Met geld</text><text x="344" y="38" style="fill:var(--muted)">iedereen verkoopt voor €, koopt met €</text>'
        s += ster(490, 150, mk + 'g')
        s = s.replace('</defs>', f'<marker id="{mk}g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="f-ink"/></marker></defs>')
    else:
        W, H, mk = 340, 520, 'rl-ps'
        s = f'<svg class="diagram alleen-smal" viewBox="0 0 {W} {H}" role="img" aria-label="{LABEL}">'
        s += f'<defs><marker id="{mk}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="f-loss"/></marker>'
        s += f'<marker id="{mk}g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="f-ink"/></marker></defs>'
        s += '<text x="6" y="20" class="big">Zonder geld</text><text x="6" y="38" style="fill:var(--muted)">geen twee passen: niemand ruilt</text>'
        s += ring(85, 96, mk)
        s += '<path d="M6 266 H334" class="s-muted" stroke-dasharray="3 5"/>'
        s += '<text x="6" y="294" class="big">Met geld</text><text x="6" y="312" style="fill:var(--muted)">iedereen verkoopt voor €, koopt met €</text>'
        s += ster(170, 410, mk + 'g')
    return s + '</svg>'


open(UIT, 'w', encoding='utf-8').write(svg(True) + '\n      ' + svg(False) + '\n')
print('ruil.svg geschreven')
