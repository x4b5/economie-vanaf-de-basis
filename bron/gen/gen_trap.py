"""Diagram hoofdstuk 17: een veelgebruikte volgorde als trap, van buffer naar beleggen."""
import os
UIT = os.path.join(os.path.dirname(__file__), '..', 'diagram', 'trap.svg')
LABEL = ('Een trap van vier treden. Trede 1: een buffer voor onverwachte uitgaven. Trede 2: dure schulden aflossen. '
         'Trede 3: sparen voor doelen binnen een paar jaar. Trede 4: geld dat je lang niet nodig hebt, eventueel beleggen.')
TREDEN = [('1', 'Buffer', 'onverwachte uitgaven', 'good'),
          ('2', 'Dure schulden weg', 'creditcard, rood', 'loss'),
          ('3', 'Sparen voor doelen', 'binnen een paar jaar', 'a'),
          ('4', 'Lange termijn', 'eventueel beleggen', 'b')]


def svg(W, cls, smal):
    if smal:
        H = 4 * 62 + 10
        s = f'<svg class="{cls}" viewBox="0 0 {W} {H}" role="img" aria-label="{LABEL}">'
        for i, (nr, kop, sub, k) in enumerate(TREDEN):
            y = H - 8 - (i + 1) * 62
            x = 8 + i * 24
            s += f'<rect x="{x}" y="{y}" width="{W - 8 - x}" height="56" rx="6" style="fill:var(--{k})" opacity=".16"/>'
            s += f'<rect x="{x}" y="{y}" width="6" height="56" rx="3" style="fill:var(--{k})"/>'
            s += f'<text x="{x + 16}" y="{y + 24}" class="lbl" style="font-weight:700">{nr}. {kop}</text>'
            s += f'<text x="{x + 16}" y="{y + 43}" class="axl">{sub}</text>'
        return s + '</svg>'
    H = 250
    bw = (W - 20) / 4
    s = f'<svg class="{cls}" viewBox="0 0 {W} {H}" role="img" aria-label="{LABEL}">'
    for i, (nr, kop, sub, k) in enumerate(TREDEN):
        x = 10 + i * bw
        h = 70 + i * 50
        y = H - 10 - h
        s += f'<rect x="{x + 2:.1f}" y="{y}" width="{bw - 4:.1f}" height="{h}" rx="6" style="fill:var(--{k})" opacity=".16"/>'
        s += f'<rect x="{x + 2:.1f}" y="{y}" width="{bw - 4:.1f}" height="6" rx="3" style="fill:var(--{k})"/>'
        s += f'<text x="{x + 12:.1f}" y="{y + 30}" class="lbl" style="font-weight:700">{nr}. {kop}</text>'
        s += f'<text x="{x + 12:.1f}" y="{y + 48}" class="axl">{sub}</text>'
    return s + '</svg>'


open(UIT, 'w', encoding='utf-8').write(svg(640, 'diagram breed alleen-breed', False) + '\n      ' + svg(340, 'diagram alleen-smal', True) + '\n')
print('trap.svg geschreven')
