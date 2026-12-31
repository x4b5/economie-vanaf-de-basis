/* Labs deel 4: de Nederlandse praktijk. */
(function () {
  'use strict';
  const { $, svg, rng, nl, euro, reduced, plot, lab, seg, smal } = ECO;
  // standaardnormale verdeling (benadering van Abramowitz en Stegun)
  const Phi = x => { const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989423 * Math.exp(-x * x / 2); const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; };
  const nette = max => { const ruw = max / 4, e = Math.pow(10, Math.floor(Math.log10(ruw))); const stap = [1, 2, 2.5, 5, 10].map(f => f * e).find(x => x >= ruw); const top = Math.ceil(max / stap) * stap; return { top, yt: Array.from({ length: Math.round(top / stap) + 1 }, (x, i) => i * stap) }; };
  const kort = v => v >= 1e6 ? '€ ' + nl(v / 1e6, 1) + ' mln' : '€ ' + nl(v / 1000, v % 1000 ? 1 : 0) + 'k';
  const kans = p => p < 0.005 ? 'minder dan 1%' : Math.round(p * 100) + '%';

  // ---------- 17. Hoe lang kun je wachten? ----------
  lab('sparen-beleggen', () => {
    const INLEG = 10000, GEM = 0.07, SD = 0.17, SPAAR = 0.02, MAXJ = 30;
    const s2 = Math.log(1 + (SD / (1 + GEM)) ** 2), sl = Math.sqrt(s2), mu = Math.log(1 + GEM) - s2 / 2;
    const q = (n, z) => INLEG * Math.exp(n * mu + z * sl * Math.sqrt(n));
    const sj = $('#hz-j');
    function teken() {
      const n = +sj.value; $('#hz-j-out').textContent = n + (n === 1 ? ' jaar' : ' jaar');
      const box = $('#hz-plot'); box.textContent = '';
      const { top, yt } = nette(Math.max(30000, q(n, 1.645) * 1.3));
      const P = plot(box, { W: smal() ? 400 : 560, H: 290, xmin: 0, xmax: MAXJ, ymin: 0, ymax: top, xt: [0, 5, 10, 15, 20, 25, 30], yt, fy: kort, xl: 'jaren', label: 'Wat € 10.000 kan worden: de middelste uitkomst van beleggen, een band waarin 9 van de 10 uitkomsten vallen, en sparen tegen 2%.', m: { l: 62 } });
      const cp = svg('clipPath', { id: 'hz-clip' }, svg('defs', {}, P.s)); svg('rect', { x: P.sx(0), y: P.sy(top), width: P.sx(MAXJ) - P.sx(0), height: P.sy(0) - P.sy(top) }, cp);
      const g = svg('g', { 'clip-path': 'url(#hz-clip)' }, P.s);
      const jaren = Array.from({ length: MAXJ * 4 + 1 }, (x, i) => i / 4);
      const lijn = f => jaren.map((j, i) => (i ? 'L' : 'M') + P.sx(j).toFixed(1) + ' ' + P.sy(f(j)).toFixed(1)).join(' ');
      svg('path', { d: lijn(j => q(j, 1.645)) + ' ' + jaren.slice().reverse().map(j => 'L' + P.sx(j).toFixed(1) + ' ' + P.sy(q(j, -1.645)).toFixed(1)).join(' ') + ' Z', style: 'fill:var(--b)', opacity: 0.18 }, g);
      svg('line', { x1: P.sx(0), x2: P.sx(MAXJ), y1: P.sy(INLEG), y2: P.sy(INLEG), class: 's-muted', 'stroke-dasharray': '3 3' }, P.s);
      svg('text', { x: P.sx(0.3), y: P.sy(INLEG) + 14, class: 'axl halo', text: 'inleg' }, P.s);
      svg('path', { d: lijn(j => INLEG * Math.pow(1 + SPAAR, j)), class: 's-good f-none', 'stroke-width': 2.5 }, g);
      svg('path', { d: lijn(j => q(j, 0)), class: 's-b f-none', 'stroke-width': 3 }, g);
      // de gekozen horizon
      svg('line', { x1: P.sx(n), x2: P.sx(n), y1: P.sy(top), y2: P.sy(0), class: 's-ink', 'stroke-width': 1.5 }, P.s);
      const lo = q(n, -1.645), mid = q(n, 0), hi = q(n, 1.645);
      // labels minstens 15 px uit elkaar, van onder naar boven
      let vorigeY = Infinity;
      [[lo, 'slecht'], [mid, 'midden'], [hi, 'goed']].forEach(([v, t]) => {
        svg('circle', { cx: P.sx(n), cy: P.sy(v), r: 4, style: 'fill:var(--b)', stroke: 'var(--ink)', 'stroke-width': 1.2 }, P.s);
        const y = Math.min(P.sy(v) + 4, vorigeY - 15); vorigeY = y;
        svg('text', { x: P.sx(n) + (n > 20 ? -8 : 8), y, 'text-anchor': n > 20 ? 'end' : 'start', class: 'axl halo', text: t + ': ' + kort(Math.round(v / 100) * 100) }, P.s);
      });
      const pVerlies = Phi(-n * mu / (sl * Math.sqrt(n))), pSparen = Phi((n * Math.log(1 + SPAAR) - n * mu) / (sl * Math.sqrt(n)));
      $('#hz-uit').textContent = kans(pVerlies) + ' kans op verlies';
      $('#hz-uit2').textContent = 'na ' + n + ' jaar beleggen. Kans dat beleggen minder oplevert dan sparen: ' + kans(pSparen) + '. In de slechtste 1 van de 20 gevallen heb je ' + euro(Math.round(lo / 100) * 100) + ' of minder; sparen geeft ' + euro(INLEG * Math.pow(1 + SPAAR, n)) + '.';
    }
    sj.addEventListener('input', teken);
    teken();
    return { redraw: teken };
  });

  // ---------- 18. Box 3: fictief tegen werkelijk (cijfers belastingjaar 2026) ----------
  lab('box3', () => {
    const HV = 59357, FS = 0.0128, FB = 0.06, TARIEF = 0.36;
    let partners = 1;
    const ss = $('#b3-s'), sb = $('#b3-b'), srs = $('#b3-rs'), srb = $('#b3-rb'), msg = $('#b3-msg');
    const pct = v => (v < 0 ? '−' : '') + nl(Math.abs(v), v % 1 ? 2 : 0) + '%';
    function teken() {
      const S = +ss.value, B = +sb.value, rs = +srs.value / 100, rb = +srb.value / 100;
      $('#b3-s-out').textContent = euro(S); $('#b3-b-out').textContent = euro(B); $('#b3-rs-out').textContent = pct(+srs.value); $('#b3-rb-out').textContent = pct(+srb.value);
      const G = S + B, fictief = FS * S + FB * B, perc = G ? fictief / G : 0;
      const grond = Math.max(0, G - HV * partners), belasting = TARIEF * perc * grond, echt = rs * S + rb * B;
      // staafjes: fictief rendement, echt rendement, belasting
      const box = $('#b3-plot'); box.textContent = '';
      const nauw = smal(), W = nauw ? 340 : 560, rijen = [['fictief rendement', fictief, 'var(--muted)'], ['echt rendement', echt, echt >= 0 ? 'var(--good)' : 'var(--loss)'], ['belasting', belasting, 'var(--b)']];
      const H = rijen.length * 54 + 8, l = 10, r = 10;
      const maxPos = Math.max(1000, ...rijen.map(x => x[1])), maxNeg = Math.max(0, ...rijen.map(x => -x[1]));
      const schaal = (W - l - r - 70) / (maxPos + maxNeg), x0 = l + maxNeg * schaal;
      const s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'plot', role: 'img', 'aria-label': 'Drie staven: het fictieve rendement, je echte rendement en de belasting die je betaalt.' }, box);
      svg('line', { x1: x0, x2: x0, y1: 20, y2: H - 4, class: 's-ink', 'stroke-width': 1 }, s);
      rijen.forEach(([naam, v, kleur], i) => {
        const y = 22 + i * 54, w = Math.abs(v) * schaal, x = v >= 0 ? x0 : x0 - w;
        svg('text', { x: l, y: y - 5, class: 'axl', text: naam }, s);
        svg('rect', { x, y, width: Math.max(1, w), height: 26, rx: 3, style: 'fill:' + kleur }, s);
        const binnen = w > 90, tx = v >= 0 ? (binnen ? x + w - 6 : x + w + 6) : (binnen ? x + 6 : x - 6);
        svg('text', { x: tx, y: y + 18, 'text-anchor': (v >= 0) === binnen ? 'end' : 'start', class: 'lbl', style: binnen ? 'fill:var(--surface);font-weight:600' : 'font-weight:600', text: euro(v) }, s);
      });
      $('#b3-uit').textContent = euro(belasting) + ' belasting';
      $('#b3-uit2').textContent = G <= HV * partners ? 'Je vermogen blijft onder het heffingsvrij vermogen van ' + euro(HV * partners) + '.' : 'Fictief rendement ' + nl(perc * 100, 2) + '% over ' + euro(grond) + ' boven het heffingsvrij vermogen, daarvan 36%.';
      if (belasting < 1) { msg.className = 'melding'; msg.textContent = 'Geen box 3-belasting in deze situatie.'; }
      else if (echt <= 0) { msg.className = 'melding fout'; msg.textContent = (echt < 0 ? 'Je verloor dit jaar ' + euro(-echt) + ', maar betaalt toch ' : 'Je verdiende dit jaar niets, maar betaalt toch ') + euro(belasting) + ' belasting over een rendement dat je niet had. Met de tegenbewijsregeling kun je aantonen dat je geen winst had, en dan betaal je niets.'; }
      else if (echt < fictief) { msg.className = 'melding'; msg.textContent = 'Je echte rendement is lager dan het fictieve. De belasting is ' + Math.round(belasting / echt * 100) + '% van wat je echt verdiende. ' + (TARIEF * echt < belasting ? 'Als je dat aantoont met de tegenbewijsregeling, betaal je ' + euro(TARIEF * echt) + '.' : 'Aantonen helpt hier niet: over je echte rendement geldt geen vrijstelling, en dan zou je ' + euro(TARIEF * echt) + ' betalen.'); }
      else { msg.className = 'melding'; msg.textContent = 'Je echte rendement is hoger dan het fictieve. De belasting is maar ' + Math.round(belasting / echt * 100) + '% van wat je echt verdiende.'; }
    }
    [ss, sb, srs, srb].forEach(x => x.addEventListener('input', teken));
    seg($('#b3-partner'), v => { partners = +v; teken(); });
    teken();
    return { redraw: teken };
  });

  // ---------- 19. Hoeveel mensen dragen één AOW'er? ----------
  lab('pensioen', () => {
    const RATIO = { 1957: 7, 1990: 5, 2025: 3, 2040: 2 }, NAAM = { 1957: 'In 1957', 1990: 'In 1990', 2025: 'Nu', 2040: 'Rond 2040' };
    let jaar = 2025;
    const sb = $('#aow-b');
    const poppetje = (s, x, y, kleur, schaal) => {
      const g = svg('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + schaal + ')' }, s);
      svg('circle', { cx: 0, cy: -34, r: 9, style: 'fill:' + kleur }, g);
      svg('path', { d: 'M-13 0 V-14 C-13 -22 -8 -24 0 -24 S13 -22 13 -14 V0 Z', style: 'fill:' + kleur }, g);
    };
    function teken() {
      const n = RATIO[jaar], B = +sb.value; $('#aow-b-out').textContent = euro(B);
      const box = $('#aow-plot'); box.textContent = '';
      const nauw = smal(), W = nauw ? 340 : 560, H = 190, sc = nauw ? 0.85 : 1;
      const s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'plot', role: 'img', 'aria-label': NAAM[jaar] + ': ongeveer ' + n + ' mensen in de werkende leeftijd per AOW-gerechtigde.' }, box);
      // de AOW'er bovenaan, de werkenden eronder met lijntjes omhoog
      const ax = W / 2, ay = 70;
      const xs = Array.from({ length: n }, (x, i) => W / 2 + (i - (n - 1) / 2) * Math.min(nauw ? 44 : 64, (W - 40) / n));
      xs.forEach(x => svg('line', { x1: x, y1: 128, x2: ax, y2: ay + 4, class: 's-muted', 'stroke-width': 1.2 }, s));
      poppetje(s, ax, ay, 'var(--b)', sc * 1.1);
      svg('text', { x: ax + 22, y: ay - 26, class: 'lbl', style: 'fill:var(--b)', text: 'AOW: ' + euro(B) }, s);
      xs.forEach(x => {
        poppetje(s, x, 170, 'var(--a)', sc);
        svg('text', { x, y: 186, 'text-anchor': 'middle', class: 'axl', text: euro(B / n) }, s);
      });
      $('#aow-uit').textContent = euro(B / n) + ' per maand';
      $('#aow-uit2').textContent = NAAM[jaar] + (jaar < 2020 ? ' waren er ongeveer ' : jaar > 2030 ? ' zijn er naar verwachting ongeveer ' : ' zijn er ongeveer ') + n + ' mensen in de werkende leeftijd per AOW’er. Elk van hen draagt in dit rekenvoorbeeld ' + euro(B / n) + ' per maand bij.';
    }
    sb.addEventListener('input', teken);
    seg($('#aow-jaar'), v => { jaar = +v; teken(); });
    teken();
    return { redraw: teken };
  });

  // ---------- 20. Annuïteit of lineair? ----------
  lab('lenen', () => {
    const L = 300000, N = 360;
    let vorm = 'annuiteit';
    const sr = $('#hy-r');
    // per maand: [rente, aflossing]
    function schema(soort, i) {
      const uit = []; let schuld = L;
      const ann = i ? L * i / (1 - Math.pow(1 + i, -N)) : L / N;
      for (let k = 0; k < N; k++) {
        const rente = schuld * i, afl = soort === 'lineair' ? L / N : ann - rente;
        uit.push([rente, afl]); schuld -= afl;
      }
      return uit;
    }
    function teken() {
      const r = +sr.value / 100, i = r / 12; $('#hy-r-out').textContent = nl(+sr.value, sr.value % 1 ? 2 : 0) + '%';
      const dit = schema(vorm, i), ander = schema(vorm === 'lineair' ? 'annuiteit' : 'lineair', i);
      const box = $('#hy-plot'); box.textContent = '';
      const maxL = Math.max(dit[0][0] + dit[0][1], ander[0][0] + ander[0][1]);
      const { top, yt } = nette(maxL * 1.08);
      const P = plot(box, { W: smal() ? 400 : 560, H: 280, xmin: 0, xmax: 30, ymin: 0, ymax: top, xt: [0, 5, 10, 15, 20, 25, 30], yt, fy: v => euro(v), xl: 'jaren', label: 'Maandlast van een hypotheek over dertig jaar, verdeeld in rente en aflossing, met de maandlast van de andere vorm als stippellijn.', m: { l: 66 } });
      // gestapelde vlakken per maand (elke derde maand is genoeg voor een vloeiend beeld)
      const pts = dit.map((x, k) => [k / 12, x[0], x[0] + x[1]]).filter((x, k) => k % 3 === 0).concat([[30, dit[N - 1][0], dit[N - 1][0] + dit[N - 1][1]]]);
      const pad = f => pts.map((p, k) => (k ? 'L' : 'M') + P.sx(p[0]).toFixed(1) + ' ' + P.sy(f(p)).toFixed(1)).join(' ');
      const terug = f => pts.slice().reverse().map(p => 'L' + P.sx(p[0]).toFixed(1) + ' ' + P.sy(f(p)).toFixed(1)).join(' ');
      svg('path', { d: pad(p => p[1]) + ' ' + terug(() => 0) + ' Z', style: 'fill:var(--loss)', opacity: 0.75 }, P.s);
      svg('path', { d: pad(p => p[2]) + ' ' + terug(p => p[1]) + ' Z', style: 'fill:var(--good)', opacity: 0.75 }, P.s);
      const anderPts = ander.map((x, k) => [k / 12, x[0] + x[1]]).filter((x, k) => k % 3 === 0).concat([[30, ander[N - 1][0] + ander[N - 1][1]]]);
      svg('path', { d: anderPts.map((p, k) => (k ? 'L' : 'M') + P.sx(p[0]).toFixed(1) + ' ' + P.sy(p[1]).toFixed(1)).join(' '), class: 's-ink f-none', 'stroke-width': 2, 'stroke-dasharray': '5 4' }, P.s);
      const totRente = d => d.reduce((a, x) => a + x[0], 0);
      const naam = v => v === 'lineair' ? 'lineair' : 'annuïteit';
      $('#hy-uit').textContent = euro(dit[0][0] + dit[0][1]) + ' in de eerste maand';
      $('#hy-uit2').textContent = 'Bij ' + naam(vorm) + (vorm === 'lineair' ? ' daalt de maandlast tot ' + euro(dit[N - 1][0] + dit[N - 1][1]) + ' in de laatste maand.' : ' blijft de maandlast gelijk.') + ' Totaal aan rente: ' + euro(totRente(dit)) + ', tegen ' + euro(totRente(ander)) + ' bij ' + naam(vorm === 'lineair' ? 'annuiteit' : 'lineair') + '.';
    }
    sr.addEventListener('input', teken);
    seg($('#hy-vorm'), v => { vorm = v; teken(); });
    teken();
    return { redraw: teken };
  });
})();
