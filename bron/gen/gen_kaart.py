"""Diagram hoofdstuk 21: de hele kaart. Jij in het midden, met de bank, de beurs, crypto en de overheid eromheen."""
import os
UIT = os.path.join(os.path.dirname(__file__), '..', 'diagram', 'kaart.svg')
LABEL = ('Overzicht. Bovenaan de economie als geheel: geld, prijzen, inflatie, rente en crises, hoofdstuk 1 tot en met 6. '
         'In het midden jij. Daaromheen vier plekken voor je geld: de bank voor sparen en lenen, de beurs voor aandelen en fondsen, '
         'crypto met een eigen sleutel, en de overheid voor belasting en pensioen.')
DOOS = [('Bank', 'sparen en lenen', 'rente, buffers, garantie', 'hfst 4, 5, 17, 20', 'good'),
        ('Beurs', 'aandelen en fondsen', 'rendement voor risico', 'hfst 7 tot 12', 'a'),
        ('Crypto', 'eigen kasboek en sleutel', 'geen vangnet', 'hfst 13 tot 16', 'b'),
        ('Overheid', 'belasting en AOW', 'box 3, pensioen', 'hfst 18, 19', 'loss')]


def doos(x, y, w, h, kop, r1, r2, r3, k):
    s = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" style="fill:var(--surface)" stroke="var(--{k})" stroke-width="2.5"/>'
    s += f'<text x="{x + 12}" y="{y + 22}" class="lbl" style="font-weight:700;fill:var(--{k})">{kop}</text>'
    s += f'<text x="{x + 12}" y="{y + 40}" class="axl">{r1}</text>'
    s += f'<text x="{x + 12}" y="{y + 55}" class="axl">{r2}</text>'
    s += f'<text x="{x + 12}" y="{y + 72}" class="axl" style="fill:var(--{k})">{r3}</text>'
    return s


def pijl(x1, y1, x2, y2, mk):
    return f'<path d="M{x1} {y1} L{x2} {y2}" class="s-ink" stroke-width="1.6" marker-start="url(#{mk})" marker-end="url(#{mk})"/>'


def svg(W, cls, mk, smal):
    defs = f'<defs><marker id="{mk}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="f-ink"/></marker></defs>'
    if not smal:
        H = 360
        s = f'<svg class="{cls}" viewBox="0 0 {W} {H}" role="img" aria-label="{LABEL}">' + defs
        s += f'<rect x="4" y="4" width="{W - 8}" height="{H - 8}" rx="14" style="fill:var(--accent-soft)"/>'
        s += f'<text x="20" y="30" class="lbl" style="font-weight:700;fill:var(--accent)">De economie</text>'
        s += f'<text x="20" y="48" class="axl">geld, prijzen, inflatie, rente, banken en crises · hfst 1 tot 6</text>'
        w, h = 200, 84
        pos = [(24, 70), (W - 24 - w, 70), (24, H - 24 - h), (W - 24 - w, H - 24 - h)]
        for (x, y), d in zip(pos, DOOS):
            s += doos(x, y, w, h, *d)
        cx, cy = W / 2, 70 + (H - 24 - 70) / 2
        s += pijl(24 + w + 6, 70 + h / 2 + 10, cx - 46, cy - 18, mk) + pijl(W - 24 - w - 6, 70 + h / 2 + 10, cx + 46, cy - 18, mk)
        s += pijl(24 + w + 6, H - 24 - h / 2 - 10, cx - 46, cy + 18, mk) + pijl(W - 24 - w - 6, H - 24 - h / 2 - 10, cx + 46, cy + 18, mk)
        s += f'<circle cx="{cx}" cy="{cy}" r="40" style="fill:var(--marker)" stroke="var(--ink)" stroke-width="2"/>'
        s += f'<text x="{cx}" y="{cy + 6}" text-anchor="middle" class="lbl" style="font-weight:700;font-size:17px;fill:var(--on-marker)">Jij</text>'
        return s + '</svg>'
    w, h, g = W - 40, 84, 14
    H = 64 + 74 + 4 * (h + g) + 10
    s = f'<svg class="{cls}" viewBox="0 0 {W} {H}" role="img" aria-label="{LABEL}">' + defs
    s += f'<rect x="4" y="4" width="{W - 8}" height="{H - 8}" rx="14" style="fill:var(--accent-soft)"/>'
    s += f'<text x="20" y="30" class="lbl" style="font-weight:700;fill:var(--accent)">De economie</text>'
    s += f'<text x="20" y="48" class="axl">geld, prijzen, inflatie, rente,</text><text x="20" y="62" class="axl">banken en crises · hfst 1 tot 6</text>'
    cy = 104
    s += f'<circle cx="{W / 2}" cy="{cy}" r="28" style="fill:var(--marker)" stroke="var(--ink)" stroke-width="2"/>'
    s += f'<text x="{W / 2}" y="{cy + 5}" text-anchor="middle" class="lbl" style="font-weight:700;fill:var(--on-marker)">Jij</text>'
    s += f'<path d="M{W - 24} {cy} H{W / 2 + 32}" class="s-ink f-none" stroke-width="1.6" marker-end="url(#{mk})"/>'
    s += f'<path d="M{W - 24} {cy} V{138 + 4 * (h + g) - g - h / 2}" class="s-ink f-none" stroke-width="1.6"/>'
    for i, d in enumerate(DOOS):
        y = 138 + i * (h + g)
        s += doos(20, y, w - 20, h, *d)
        s += f'<path d="M{W - 24} {y + h / 2} H{20 + w - 20 + 4}" class="s-ink f-none" stroke-width="1.6" marker-end="url(#{mk})"/>'
    return s + '</svg>'


open(UIT, 'w', encoding='utf-8').write(svg(640, 'diagram breed alleen-breed', 'ka-p', False) + '\n      ' + svg(340, 'diagram alleen-smal', 'ka-ps', True) + '\n')
print('kaart.svg geschreven')
