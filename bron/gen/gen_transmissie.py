"""Diagram hoofdstuk 4: hoe een renteverhoging doorwerkt naar de prijzen."""
import os
UIT = os.path.join(os.path.dirname(__file__), '..', 'diagram', 'transmissie.svg')
STAP = [('ECB verhoogt', 'de rente'), ('Lenen duurder,', 'sparen loont'), ('Minder kopen', 'en investeren'),
        ('Minder vraag', 'overal'), ('Prijzen stijgen', 'minder snel')]
LABEL = 'Vijf stappen na elkaar: ' + ', dan '.join(a + ' ' + b for a, b in STAP) + '. Van eerste tot laatste stap duurt het al snel een jaar of langer.'


def doos(x, y, w, h, i, accent):
    a, b = STAP[i]
    stijl = 'style="fill:var(--marker)" stroke="var(--ink)" stroke-width="2"' if accent else 'class="f-surface s-ink" stroke-width="1.5"'
    kl = 'style="fill:var(--on-marker)"' if accent else ''
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="7" {stijl}/>'
            f'<text x="{x + w / 2}" y="{y + h / 2 - 4}" text-anchor="middle" class="lbl" {kl}>{a}</text>'
            f'<text x="{x + w / 2}" y="{y + h / 2 + 13}" text-anchor="middle" style="font-size:11.5px{";fill:var(--on-marker)" if accent else ""}">{b}</text>')


def breed():
    W, H, w, g, y, h = 640, 150, 118, 12, 20, 64
    s = f'<svg class="diagram breed alleen-breed" viewBox="0 0 {W} {H}" role="img" aria-label="{LABEL}">'
    s += '<defs><marker id="tr-p" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="f-ink"/></marker></defs>'
    for i in range(5):
        x = 3 + i * (w + g)
        s += doos(x, y, w - 4, h, i, i in (0, 4))
        if i < 4:
            s += f'<path d="M{x + w - 3} {y + h / 2} H{x + w + g - 2}" class="s-ink" stroke-width="1.5" marker-end="url(#tr-p)"/>'
    s += f'<path d="M10 118 H626" class="s-muted" stroke-width="1.5" marker-end="url(#tr-p)"/>'
    s += '<text x="10" y="140" style="fill:var(--muted)">besluit</text><text x="630" y="140" text-anchor="end" style="fill:var(--muted)">effect op de prijzen: na een jaar of langer</text>'
    return s + '</svg>'


def smal():
    W, h, g, x, w = 340, 52, 18, 40, 260
    H = 5 * h + 4 * g + 12
    s = f'<svg class="diagram alleen-smal" viewBox="0 0 {W} {H}" role="img" aria-label="{LABEL}">'
    s += '<defs><marker id="tr-ps" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="f-ink"/></marker></defs>'
    for i in range(5):
        y = 6 + i * (h + g)
        s += doos(x, y, w, h, i, i in (0, 4))
        if i < 4:
            s += f'<path d="M{x + w / 2} {y + h + 1} V{y + h + g - 2}" class="s-ink" stroke-width="1.5" marker-end="url(#tr-ps)"/>'
    s += f'<path d="M26 8 V{H - 8}" class="s-muted" stroke-width="1.5" marker-end="url(#tr-ps)"/>'
    s += f'<text x="12" y="{H / 2}" text-anchor="middle" transform="rotate(-90 12 {H / 2})" style="fill:var(--muted);font-size:11px">een jaar of langer</text>'
    return s + '</svg>'


open(UIT, 'w', encoding='utf-8').write(breed() + '\n      ' + smal() + '\n')
print('transmissie.svg geschreven')
