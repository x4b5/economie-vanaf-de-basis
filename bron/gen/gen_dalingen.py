"""Diagram hoofdstuk 16: de grootste dalingen van top tot dal, bitcoin tegenover de AEX."""
import os
UIT = os.path.join(os.path.dirname(__file__), '..', 'diagram', 'dalingen.svg')
LABEL = ('Staafdiagram van grote koersdalingen, van de top tot het laagste punt. '
         'Bitcoin: ongeveer min 85 procent in 2013 tot 2015, min 84 procent in 2017 tot 2018, min 77 procent in 2021 tot 2022. '
         'De AEX in de kredietcrisis van 2007 tot 2009: ongeveer min 65 procent.')
RIJEN = [('Bitcoin', '2013–2015', 85, 'b'), ('Bitcoin', '2017–2018', 84, 'b'), ('Bitcoin', '2021–2022', 77, 'b'), ('AEX', '2007–2009', 65, 'a')]


def svg(W, cls, smal):
    rh, t = (46, 14)
    H = t + len(RIJEN) * rh + 44
    l = 118 if not smal else 92
    r = 54
    X = lambda p: l + p / 100 * (W - l - r)
    s = f'<svg class="{cls}" viewBox="0 0 {W} {H}" role="img" aria-label="{LABEL}">'
    for p in (0, 25, 50, 75, 100):
        s += f'<line x1="{X(p):.1f}" x2="{X(p):.1f}" y1="{t - 4}" y2="{t + len(RIJEN) * rh}" class="gr"/>'
        s += f'<text x="{X(p):.1f}" y="{t + len(RIJEN) * rh + 16}" text-anchor="middle" class="axl">{"0" if p == 0 else "−" + str(p) + "%"}</text>'
    for i, (naam, jaren, p, k) in enumerate(RIJEN):
        y = t + i * rh
        s += f'<text x="{l - 10}" y="{y + 18}" text-anchor="end" class="lbl" style="fill:var(--{k})">{naam}</text>'
        s += f'<text x="{l - 10}" y="{y + 33}" text-anchor="end" class="axl">{jaren}</text>'
        s += f'<rect x="{X(0):.1f}" y="{y + 8}" width="{X(p) - X(0):.1f}" height="26" rx="3" style="fill:var(--{k})" opacity=".9"/>'
        s += f'<text x="{X(p) + 6:.1f}" y="{y + 26}" class="lbl">−{p}%</text>'
    s += f'<text x="{W - 4}" y="{H - 2}" text-anchor="end" class="axl">daling van de top tot het laagste punt</text>'
    return s + '</svg>'


open(UIT, 'w', encoding='utf-8').write(svg(640, 'diagram breed alleen-breed', False) + '\n      ' + svg(340, 'diagram alleen-smal', True) + '\n')
print('dalingen.svg geschreven')
