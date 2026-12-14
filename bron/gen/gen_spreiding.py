"""Diagram hoofdstuk 11: risico van een mandje aandelen tegen het aantal aandelen.
Bedrijfsrisico verdwijnt door te spreiden, marktrisico blijft."""
import os, math
UIT = os.path.join(os.path.dirname(__file__), '..', 'diagram', 'spreiding.svg')
LABEL = ('Grafiek: hoe meer verschillende aandelen je hebt, hoe kleiner de schommeling. '
         'De lijn daalt eerst snel en wordt daarna vlak. Het deel dat verdwijnt is bedrijfsrisico. '
         'Het deel dat overblijft, hoeveel aandelen je ook neemt, is marktrisico.')
SM, SI, N = 16, 30, 50


def svg(W, cls, mk, smal):
    H = 290
    l, r, t, b = (44, 14, 16, 42)
    X = lambda n: l + (n - 1) / (N - 1) * (W - l - r)
    Y = lambda v: H - b - v / 38 * (H - t - b)
    sd = lambda n: math.sqrt(SM ** 2 + SI ** 2 / n)
    s = f'<svg class="{cls}" viewBox="0 0 {W} {H}" role="img" aria-label="{LABEL}">'
    s += f'<defs><marker id="{mk}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="f-ink"/></marker></defs>'
    pts = [(X(n / 4), Y(sd(n / 4))) for n in range(4, N * 4 + 1)]
    kurve = ' '.join(f'L{x:.1f} {y:.1f}' for x, y in pts)
    # vlak bedrijfsrisico tussen lijn en vloer, vlak marktrisico onder de vloer
    s += f'<path d="M{X(1):.1f} {Y(SM):.1f} {kurve} L{X(N):.1f} {Y(SM):.1f} Z" style="fill:var(--b)" opacity=".18"/>'
    s += f'<rect x="{X(1):.1f}" y="{Y(SM):.1f}" width="{X(N) - X(1):.1f}" height="{Y(0) - Y(SM):.1f}" style="fill:var(--a)" opacity=".12"/>'
    s += f'<path d="M{X(1):.1f} {Y(SM):.1f} H{X(N):.1f}" class="s-a" stroke-width="2" stroke-dasharray="6 4"/>'
    s += f'<path d="M{pts[0][0]:.1f} {pts[0][1]:.1f} {kurve}" class="s-b f-none" stroke-width="3"/>'
    s += f'<path d="M{l} {H - b} V{t - 4}" class="s-ink" stroke-width="1.5" marker-end="url(#{mk})"/>'
    s += f'<path d="M{l} {H - b} H{W - 4}" class="s-ink" stroke-width="1.5" marker-end="url(#{mk})"/>'
    s += f'<text x="{l - 8}" y="{t + 4}" text-anchor="end" class="axl" transform="rotate(-90 {l - 8} {t + 4})">schommeling</text>'
    for n in ([1, 10, 20, 30, 40, 50] if not smal else [1, 10, 25, 50]):
        s += f'<text x="{X(n):.1f}" y="{H - b + 16}" text-anchor="middle" class="axl">{n}</text>'
    s += f'<text x="{W - 8}" y="{H - 4}" text-anchor="end" class="axl">aantal verschillende aandelen</text>'
    for n, tekst in [(1, 'één aandeel'), (10, 'tien')]:
        s += f'<circle cx="{X(n):.1f}" cy="{Y(sd(n)):.1f}" r="5" style="fill:var(--marker)" stroke="var(--ink)" stroke-width="2"/>'
        s += f'<text x="{X(n) + 9:.1f}" y="{Y(sd(n)) - 6:.1f}" class="lbl halo">{tekst}</text>'
    xm = X(N) - 6
    ax, ay = X(2.6), Y((sd(2.6) + SM) / 2)
    tx, ty = (X(14) if smal else X(10)), Y(33)
    s += f'<path d="M{tx - 4:.1f} {ty + 4:.1f} L{ax:.1f} {ay:.1f}" class="s-ink f-none" stroke-width="1"/>'
    s += f'<circle cx="{ax:.1f}" cy="{ay:.1f}" r="2.5" class="f-ink"/>'
    s += f'<text x="{tx:.1f}" y="{ty:.1f}" class="halo" style="fill:var(--b);font-weight:600">bedrijfsrisico</text>'
    s += f'<text x="{tx:.1f}" y="{ty + 16:.1f}" class="axl halo">{"weg te spreiden" if smal else "verdwijnt als je spreidt"}</text>'
    s += f'<text x="{xm:.1f}" y="{Y(SM / 2):.1f}" text-anchor="end" class="halo" style="fill:var(--a);font-weight:600">marktrisico</text>'
    s += f'<text x="{xm:.1f}" y="{Y(SM / 2) + 16:.1f}" text-anchor="end" class="axl halo">{"blijft altijd" if smal else "blijft, hoeveel aandelen je ook neemt"}</text>'
    return s + '</svg>'


open(UIT, 'w', encoding='utf-8').write(svg(640, 'diagram breed alleen-breed', 'sp-p', False) + '\n      ' + svg(340, 'diagram alleen-smal', 'sp-ps', True) + '\n')
print('spreiding.svg geschreven')
