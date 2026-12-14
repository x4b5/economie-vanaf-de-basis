"""Diagram hoofdstuk 2: vraag- en aanbodlijn met evenwicht, tekort en overschot."""
import os
UIT = os.path.join(os.path.dirname(__file__), '..', 'diagram', 'kruis.svg')
LABEL = ('Grafiek met prijs omhoog en hoeveelheid naar rechts. De vraaglijn daalt, de aanbodlijn stijgt. '
         'Ze kruisen bij de evenwichtsprijs. Boven die prijs is er een overschot, eronder een tekort.')


def svg(W, cls, mk, smal):
    H = 300
    l, r, t, b = (44, 16, 16, 40)
    X = lambda q: l + q / 1100 * (W - l - r)
    Y = lambda p: H - b - p / 3 * (H - t - b)
    vraag = lambda p: 1000 - 300 * p
    aanbod = lambda p: -100 + 400 * p
    s = f'<svg class="{cls}" viewBox="0 0 {W} {H}" role="img" aria-label="{LABEL}">'
    s += f'<defs><marker id="{mk}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="f-ink"/></marker></defs>'
    s += f'<path d="M{l} {H - b} V{t - 4}" class="s-ink" stroke-width="1.5" marker-end="url(#{mk})"/>'
    s += f'<path d="M{l} {H - b} H{W - 6}" class="s-ink" stroke-width="1.5" marker-end="url(#{mk})"/>'
    s += f'<text x="{l - 8}" y="{t + 6}" text-anchor="end" class="axl" transform="rotate(-90 {l - 8} {t + 6})">prijs</text>'
    s += f'<text x="{W - 8}" y="{H - b + 18}" text-anchor="end" class="axl">hoeveelheid ijsjes</text>'
    # tekort bij € 1, overschot bij € 2,4
    for p, kl, tekst in [(1.0, 'loss', 'tekort'), (2.4, 'b', 'overschot')]:
        x1, x2 = sorted([X(vraag(p)), X(aanbod(p))])
        s += f'<path d="M{x1:.1f} {Y(p):.1f} H{x2:.1f}" style="stroke:var(--{kl})" stroke-width="7" stroke-linecap="round" opacity=".75"/>'
        s += f'<text x="{(x1 + x2) / 2:.1f}" y="{Y(p) - 9:.1f}" text-anchor="middle" class="halo" style="fill:var(--{kl});font-weight:600">{tekst}</text>'
    p0 = 1100 / 700; q0 = vraag(p0)
    s += f'<path d="M{l} {Y(p0):.1f} H{X(q0):.1f} V{H - b}" class="s-muted f-none" stroke-dasharray="4 4"/>'
    s += f'<path d="M{X(vraag(0.2)):.1f} {Y(0.2):.1f} L{X(vraag(3)):.1f} {Y(3):.1f}" class="s-a" stroke-width="3"/>'
    s += f'<path d="M{X(aanbod(0.4)):.1f} {Y(0.4):.1f} L{X(aanbod(2.9)):.1f} {Y(2.9):.1f}" class="s-b" stroke-width="3"/>'
    s += f'<circle cx="{X(q0):.1f}" cy="{Y(p0):.1f}" r="6" style="fill:var(--marker)" stroke="var(--ink)" stroke-width="2"/>'
    s += f'<text x="{X(vraag(2.85)) + 8:.1f}" y="{Y(2.85) + 4:.1f}" class="lbl" style="fill:var(--a)">vraag</text>'
    s += f'<text x="{X(aanbod(2.85)) - 8:.1f}" y="{Y(2.85) + 4:.1f}" text-anchor="end" class="lbl" style="fill:var(--b)">aanbod</text>'
    s += f'<text x="{l + 6}" y="{Y(p0) - 7:.1f}" class="halo">{"evenwicht" if smal else "evenwichtsprijs"}</text>'
    return s + '</svg>'


open(UIT, 'w', encoding='utf-8').write(svg(640, 'diagram breed alleen-breed', 'kr-p', False) + '\n      ' + svg(340, 'diagram alleen-smal', 'kr-ps', True) + '\n')
print('kruis.svg geschreven')
