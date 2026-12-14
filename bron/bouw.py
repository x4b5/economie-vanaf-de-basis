"""Zet index.html in elkaar: basis.html met alle hoofdstukken (h*.html) op de plek van <!-- HOOFDSTUKKEN -->,
en elke <!-- DIAGRAM-naam --> vervangen door diagram/naam.svg."""
import glob, os, re
hier = os.path.dirname(os.path.abspath(__file__))
basis = open(os.path.join(hier, 'basis.html'), encoding='utf-8').read()
delen = [open(p, encoding='utf-8').read() for p in sorted(glob.glob(os.path.join(hier, 'h*.html')))]
# € en het bedrag nooit over twee regels verdelen
delen = [re.sub(r'€ (?=[0-9−-])', '€&nbsp;', d) for d in delen]
html = basis.replace('<!-- HOOFDSTUKKEN -->\n', ''.join(delen))
def diagram(m):
    pad = os.path.join(hier, 'diagram', m.group(1) + '.svg')
    return open(pad, encoding='utf-8').read().rstrip('\n') if os.path.exists(pad) else m.group(0)
html = re.sub(r'<!-- DIAGRAM-([a-z0-9-]+) -->', diagram, html)
# een tekening die niet is ingevuld mag nooit stil in de pagina blijven staan
over = sorted(set(re.findall(r'<!-- DIAGRAM-[^>]*-->', html)))
if over:
    raise SystemExit('Niet gebouwd. Tekening ontbreekt of naam klopt niet (alleen kleine letters): ' + ', '.join(over))
open(os.path.join(hier, '..', 'index.html'), 'w', encoding='utf-8').write(html)
print(len(delen), 'hoofdstukken,', len(html) // 1024, 'kB')
