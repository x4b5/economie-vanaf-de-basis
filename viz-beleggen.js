/* Labs deel 2: aandelen en beleggen. */
(function () {
  'use strict';
  const { $, $$, svg, h, rng, nl, euro, reduced, plot, lab, seg, smal } = ECO;
  const plusmin = v => (Math.round(v) > 0 ? '+' : Math.round(v) < 0 ? '−' : '') + Math.abs(Math.round(v));

  /* ------- hoofdstuk 7: lenen of aandelen verkopen ------- */
  lab('aandeel', () => {
    let fin = 'lening', winst = 30000;
    const box = $('#aa-plot');
    function teken() {
      const rente = fin === 'lening' ? 12000 : 0;
      const ander = fin === 'aandelen' ? winst / 2 : 0;
      const bakker = winst - rente - ander;
      box.textContent = '';
      const nauw = smal(), W = nauw ? 340 : 560, H = nauw ? 340 : 230;
      const s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'plot', role: 'img', 'aria-label': 'Wie de bakkerij bezit, en hoe de winst van dit jaar verdeeld wordt.' }, box);
      // taart: wie is eigenaar
      const cx = nauw ? 170 : 90, cy = nauw ? 76 : 110, r = nauw ? 56 : 62;
      svg('circle', { cx, cy, r, style: 'fill:var(--marker)', stroke: 'var(--ink)', 'stroke-width': 1.5 }, s);
      if (fin === 'aandelen') svg('path', { d: 'M' + cx + ' ' + (cy - r) + ' A' + r + ' ' + r + ' 0 0 1 ' + cx + ' ' + (cy + r) + ' Z', style: 'fill:var(--accent-soft)', stroke: 'var(--ink)', 'stroke-width': 1.5 }, s);
      svg('text', { x: cx, y: cy + r + 20, 'text-anchor': 'middle', class: 'axl', text: 'eigenaars' }, s);
      if (fin === 'aandelen') { svg('text', { x: cx - 30, y: cy + 4, 'text-anchor': 'middle', style: 'fill:var(--on-marker)', text: 'bakker' }, s); svg('text', { x: cx + 30, y: cy + 4, 'text-anchor': 'middle', text: 'beleggers' }, s); }
      else svg('text', { x: cx, y: cy + 4, 'text-anchor': 'middle', style: 'fill:var(--on-marker)', text: 'bakker 100%' }, s);
      // staven: verdeling van de winst
      const x0 = nauw ? 16 : 230, x1 = W - 20, y0 = nauw ? 190 : 24, nul = x0 + (x1 - x0) * 0.32, sch = (x1 - nul) / 62000;
      const rij = [['winst van het jaar', winst, 'var(--muted)'], ['naar de bank (rente)', rente, 'var(--a)'], ['naar de beleggers', ander, 'var(--accent)'], ['voor de bakker', bakker, 'var(--marker)']];
      rij.forEach(([naam, v, kleur], i) => {
        const y = y0 + i * 38, w = Math.abs(v) * sch;
        svg('text', { x: x0, y: y + 4, class: 'lbl', text: naam }, s);
        svg('rect', { x: v >= 0 ? nul : nul - w, y: y + 9, width: Math.max(1, w), height: 16, style: 'fill:' + (v < 0 ? 'var(--loss)' : kleur), stroke: 'var(--ink)', 'stroke-width': 1 }, s);
        svg('line', { x1: nul, x2: nul, y1: y + 6, y2: y + 28, class: 's-ink', 'stroke-width': 1.5 }, s);
        svg('text', { x: v >= 0 ? nul + w + 6 : nul + 6, y: y + 22, text: euro(v) }, s);
      });
      $('#aa-uit').textContent = euro(bakker);
      $('#aa-uit2').textContent = 'voor de bakker dit jaar, ' + (fin === 'lening' ? 'na € 12.000 rente aan de bank.' : 'nadat de winst of het verlies eerlijk is gedeeld met de nieuwe aandeelhouders, die de helft bezitten.');
    }
    seg($('#aa-fin'), v => { fin = v; teken(); });
    seg($('#aa-jaar'), v => { winst = +v; teken(); });
    teken();
    return { redraw: teken };
  });

  /* ------- hoofdstuk 8: het orderboek ------- */
  lab('koers', () => {
    const geld = v => '€\u00a0' + nl(v, 2);
    let laten, biedingen, koers, ruilen, kant = 'koop', soort = 'markt', nieuweP = null;
    function reset() {
      laten = [[20.1, 300], [20.2, 500], [20.4, 400], [20.6, 800], [21, 1000]].map(([p, n]) => ({ p, n }));
      biedingen = [[19.9, 400], [19.8, 600], [19.6, 500], [19.4, 700], [19, 1000]].map(([p, n]) => ({ p, n }));
      koers = 20; ruilen = [20]; nieuweP = null;
      teken(); melding('');
    }
    const rond = p => Math.round(p * 100) / 100;
    // houd beide kanten van het boek gevuld: andere beleggers zetten nieuwe orders verder weg
    function aanvullen() {
      while (laten.length < 5) { const p = rond((laten.length ? laten[laten.length - 1].p : Math.max(koers, biedingen.length ? biedingen[0].p : koers) + 0.1) + 0.3); laten.push({ p, n: 400 + 100 * (laten.length % 4) }); }
      while (biedingen.length < 5) { const p = rond((biedingen.length ? biedingen[biedingen.length - 1].p : Math.min(koers, laten[0].p) - 0.1) - 0.3); biedingen.push({ p, n: 400 + 100 * (biedingen.length % 4) }); }
    }
    // voer een order uit tegen het boek; wat met een limiet overblijft, komt in het boek
    function order(k, n, lim, nieuws) {
      const tegen = k === 'koop' ? laten : biedingen, eigen = k === 'koop' ? biedingen : laten;
      const past = p => lim == null || (k === 'koop' ? p <= lim + 1e-9 : p >= lim - 1e-9);
      const stukken = [];
      while (n > 0 && tegen.length && past(tegen[0].p)) {
        const q = Math.min(n, tegen[0].n), p = tegen[0].p;
        stukken.push([q, p]); n -= q; tegen[0].n -= q; koers = p; ruilen.push(p);
        if (!tegen[0].n) tegen.shift();
      }
      let rest = 0;
      if (n > 0 && lim != null) {
        const pr = rond(lim);
        const hier = eigen.find(o => Math.abs(o.p - pr) < 1e-9);
        if (hier) { hier.n += n; hier.eigen = hier.eigen || !nieuws; } else eigen.push({ p: pr, n, eigen: !nieuws });
        eigen.sort((a, b) => k === 'koop' ? b.p - a.p : a.p - b.p);
        nieuweP = pr; rest = n;
      } else nieuweP = null;
      if (ruilen.length > 40) ruilen = ruilen.slice(-40);
      return { stukken, rest, over: lim == null ? n : 0 };
    }
    // na nieuws zetten andere beleggers nieuwe orders rond de nieuwe koers; jouw eigen wachtende orders blijven staan
    function herbouw() {
      const MAAT = [500, 700, 400, 800, 1000], AF = [0.1, 0.3, 0.5, 0.8, 1.2];
      laten = laten.filter(o => o.eigen && o.p > koers).concat(AF.map((d, i) => ({ p: rond(koers + d), n: MAAT[i] })));
      biedingen = biedingen.filter(o => o.eigen && o.p < koers).concat(AF.map((d, i) => ({ p: rond(koers - d), n: MAAT[(i + 2) % 5] })));
      const samen = (lijst, richting) => { const m = new Map(); lijst.forEach(o => { const k = o.p.toFixed(2), x = m.get(k); if (x) { x.n += o.n; x.eigen = x.eigen || o.eigen; } else m.set(k, Object.assign({}, o)); }); return [...m.values()].sort((a, b) => richting * (a.p - b.p)); };
      laten = samen(laten, 1); biedingen = samen(biedingen, -1);
    }
    function melding(t, sk) { const m = $('#ob-msg'); m.textContent = t; m.className = 'melding' + (sk ? ' ' + sk : ''); }
    function verslag(k, r) {
      const n = r.stukken.reduce((t, x) => t + x[0], 0), bedrag = r.stukken.reduce((t, x) => t + x[0] * x[1], 0);
      let t = '';
      if (n) t += (k === 'koop' ? 'Gekocht: ' : 'Verkocht: ') + r.stukken.map(([q, p]) => q + ' × ' + geld(p)).join(', ') + (r.stukken.length > 1 ? '. Gemiddeld ' + geld(bedrag / n) : '') + '. De koers is nu ' + geld(koers) + '.';
      if (r.rest) t += (n ? ' ' : '') + 'Er is nu niemand die ' + (k === 'koop' ? 'zo goedkoop wil verkopen' : 'zoveel wil betalen') + '. Je order voor ' + r.rest + ' aandelen staat in het boek en wacht.';
      if (r.over) t += ' Er was niet genoeg in het boek voor de laatste ' + r.over + ' aandelen.';
      return t;
    }
    function teken() {
      aanvullen();
      const box = $('#ob-boek'); box.textContent = '';
      const max = Math.max(...laten.slice(0, 5).concat(biedingen.slice(0, 5)).map(o => o.n), 1);
      const rij = (o, kl) => {
        const r = h('div', { class: 'ob-rij ' + kl + (nieuweP !== null && Math.abs(o.p - nieuweP) < 1e-9 ? ' nieuw' : '') }, [h('span', { class: 'p', text: nl(o.p, 2) }), h('span', { class: 'bar', style: 'width:' + Math.max(4, o.n / max * 100) + '%' }), h('span', { text: o.n.toLocaleString('nl-NL') })]);
        box.appendChild(r);
      };
      box.appendChild(h('div', { class: 'ob-kop' }, [h('span', { text: 'prijs' }), h('span', { text: 'verkopers: laat' }), h('span', { text: 'aantal' })]));
      laten.slice(0, 5).reverse().forEach(o => rij(o, 'laat'));
      const spread = laten[0].p - biedingen[0].p;
      box.appendChild(h('div', { class: 'ob-mid' }, [h('span', null, [document.createTextNode('koers '), h('b', { text: geld(koers) })]), h('span', { text: 'spread ' + geld(spread) })]));
      biedingen.slice(0, 5).forEach(o => rij(o, 'bod'));
      box.appendChild(h('div', { class: 'ob-kop', style: 'border-top:1px solid var(--line);border-bottom:0' }, [h('span', { text: 'prijs' }), h('span', { text: 'kopers: bod' }), h('span', { text: 'aantal' })]));
      // koersverloop
      const pb = $('#ob-plot'); pb.textContent = '';
      const lo = Math.min(...ruilen, 19) - 0.3, hi = Math.max(...ruilen, 21) + 0.3;
      const P = plot(pb, { W: 360, H: 260, xmin: 0, xmax: Math.max(10, ruilen.length - 1), ymin: lo, ymax: hi, yt: [Math.ceil(lo), Math.round((lo + hi) / 2), Math.floor(hi)], fy: v => '€\u00a0' + v, xl: 'ruilen, van oud naar nieuw', label: 'Het verloop van de koers over de laatste ruilen.', m: { l: 48, b: 34 } });
      svg('path', { d: ruilen.map((p, i) => (i ? 'L' : 'M') + P.sx(i).toFixed(1) + ' ' + P.sy(p).toFixed(1)).join(' '), class: 's-ink f-none', 'stroke-width': 2 }, P.s);
      svg('circle', { cx: P.sx(ruilen.length - 1), cy: P.sy(koers), r: 5, style: 'fill:var(--marker)', stroke: 'var(--ink)', 'stroke-width': 1.5 }, P.s);
    }
    const sn = $('#ob-n'), lim = $('#ob-lim');
    sn.addEventListener('input', () => { $('#ob-n-out').textContent = (+sn.value).toLocaleString('nl-NL'); });
    const limTekst = () => { $('.ob-lim span').textContent = kant === 'koop' ? 'Koop voor hoogstens (€ per aandeel)' : 'Verkoop voor minstens (€ per aandeel)'; };
    seg($('#ob-kant'), v => { kant = v; lim.value = (v === 'koop' ? biedingen[0].p - 0.3 : laten[0].p + 0.3).toFixed(1); limTekst(); });
    limTekst();
    seg($('#ob-soort'), v => { soort = v; $('.ob-lim').hidden = v !== 'limiet'; });
    $('#ob-plaats').addEventListener('click', () => {
      const l = soort === 'limiet' ? parseFloat(String(lim.value).replace(',', '.')) : null;
      if (soort === 'limiet' && !(l > 0)) { melding('Vul een limietprijs in.', 'fout'); return; }
      const r = order(kant, +sn.value, l);
      teken(); melding(verslag(kant, r), r.stukken.length ? 'goed' : '');
    });
    $('#ob-goed').addEventListener('click', () => {
      const op = Math.max(koers, laten.length ? laten[0].p : koers); order('koop', 900, rond(op + 0.6), true); order('koop', 600, rond(op + 0.4), true);
      herbouw(); nieuweP = null; teken();
      melding('Het bedrijf verwacht meer winst. Kopers bieden ineens meer en kopen de goedkoopste aandelen op, en de overige verkopers vragen een hogere prijs. De koers is nu ' + geld(koers) + '.', 'goed');
    });
    $('#ob-slecht').addEventListener('click', () => {
      const op = Math.min(koers, biedingen.length ? biedingen[0].p : koers); order('verkoop', 900, rond(op - 0.6), true); order('verkoop', 600, rond(op - 0.4), true);
      herbouw(); nieuweP = null; teken();
      melding('Het bedrijf verliest een grote klant en gaat waarschijnlijk minder winst maken. Verkopers nemen genoegen met een lagere prijs en kopers bieden minder. De koers is nu ' + geld(koers) + '.', 'fout');
    });
    $('#ob-reset').addEventListener('click', reset);
    reset();
    return { redraw: teken };
  });

  /* ------- hoofdstuk 9: duizend jaren in één klik ------- */
  lab('risico', () => {
    const KEUZE = [['Spaarrekening', 2, 0, 'var(--good)'], ['Obligaties', 3, 4, 'var(--a)'], ['Aandelen', 7, 17, 'var(--b)']];
    const X0 = -45, X1 = 55, BIN = 2.5, NB = (X1 - X0) / BIN;
    let r = rng(42), jaren = KEUZE.map(() => []), laatste = null;
    const normaal = () => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    const trek = () => KEUZE.map(([n, m, sd]) => Math.max(-60, m + sd * normaal()));
    function teken() {
      const box = $('#rr-plot'); box.textContent = '';
      const nauw = smal(), W = nauw ? 340 : 560, rijH = 96, H = 3 * rijH + 40, l = 10, rr = W - 10;
      const sx = v => l + (Math.max(X0, Math.min(X1, v)) - X0) / (X1 - X0) * (rr - l);
      const s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'plot', role: 'img', 'aria-label': 'Drie histogrammen van jaarrendementen: spaarrekening, obligaties en aandelen.' }, box);
      svg('line', { x1: sx(0), x2: sx(0), y1: 4, y2: 3 * rijH + 6, class: 's-ink', 'stroke-width': 1, 'stroke-dasharray': '3 3' }, s);
      [-40, -20, 0, 20, 40].forEach(v => svg('text', { x: sx(v), y: 3 * rijH + 24, 'text-anchor': 'middle', class: 'axl', text: (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + '%' }, s));
      svg('text', { x: W / 2, y: H - 2, 'text-anchor': 'middle', class: 'axl', text: 'rendement in één jaar' }, s);
      KEUZE.forEach(([naam, m, sd, kleur], k) => {
        const y0 = k * rijH + rijH - 6, lijst = jaren[k];
        const tel = Array(NB).fill(0); lijst.forEach(v => { tel[Math.max(0, Math.min(NB - 1, Math.floor((v - X0) / BIN)))]++; });
        const max = Math.max(1, ...tel);
        tel.forEach((c, i) => { if (!c) return; const hg = c / max * (rijH - 34); svg('rect', { x: sx(X0 + i * BIN) + 0.5, y: y0 - hg, width: Math.max(1, sx(X0 + BIN) - sx(X0) - 1), height: hg, style: 'fill:' + kleur, opacity: X0 + i * BIN < 0 ? 0.55 : 1 }, s); });
        svg('line', { x1: l, x2: rr, y1: y0, y2: y0, class: 's-ink', 'stroke-width': 1 }, s);
        svg('text', { x: l, y: y0 - rijH + 24, class: 'lbl halo', text: naam }, s);
        if (lijst.length) {
          const gem = lijst.reduce((a, b) => a + b, 0) / lijst.length, verlies = lijst.filter(v => v < 0).length / lijst.length;
          const sorted = lijst.slice().sort((a, b) => a - b), p5 = sorted[Math.floor(lijst.length * 0.05)];
          const tekst = lijst.length >= 20 ? 'gemiddeld ' + nl(gem, 1) + '% · verlies in ' + Math.round(verlies * 100) + '% van de jaren · slechtste jaar op 20: ' + (p5 < 0 ? '−' : '+') + nl(Math.abs(p5), 0) + '%' : lijst.length + (lijst.length === 1 ? ' jaar' : ' jaren') + ' getrokken';
          svg('text', { x: l, y: y0 - rijH + 40, class: 'axl halo', text: nauw && lijst.length >= 20 ? nl(gem, 1) + '% gem. · ' + Math.round(verlies * 100) + '% verlies · 1 op 20: ' + (p5 < 0 ? '−' : '+') + nl(Math.abs(p5), 0) + '%' : tekst }, s);
        }
        if (laatste) svg('path', { d: 'M' + sx(laatste[k]) + ' ' + (y0 + 2) + ' l-6 10 h12 z', class: 'f-ink' }, s);
      });
    }
    $('#rr-trek').addEventListener('click', () => {
      for (let i = 0; i < 1000; i++) trek().forEach((v, k) => jaren[k].push(v));
      laatste = null; teken();
      $('#rr-msg').className = 'melding'; $('#rr-msg').textContent = jaren[0].length.toLocaleString('nl-NL') + ' jaren getrokken. De lichtere staven zijn jaren met verlies.';
    });
    $('#rr-een').addEventListener('click', () => {
      laatste = trek(); laatste.forEach((v, k) => jaren[k].push(v)); teken();
      const f = v => (v < 0 ? '−' : '+') + nl(Math.abs(v), 1) + '%';
      $('#rr-msg').className = 'melding'; $('#rr-msg').textContent = 'Dit jaar: spaarrekening ' + f(laatste[0]) + ', obligaties ' + f(laatste[1]) + ', aandelen ' + f(laatste[2]) + '. Het driehoekje wijst het jaar aan.';
    });
    teken();
    return { redraw: teken };
  });

  /* ------- hoofdstuk 10: samengestelde groei ------- */
  lab('rente-op-rente', () => {
    let modus = 'een';
    const M = 100, sr = $('#sb-r'), sj = $('#sb-j');
    // vermogen per maand bij een inlegschema (inleg(k) = bedrag in maand k)
    function reeks(maanden, inleg, rJaar) {
      const m = Math.pow(1 + rJaar, 1 / 12) - 1; let v = 0, ing = 0; const uit = [{ v: 0, ing: 0 }];
      for (let k = 0; k < maanden; k++) { v = v * (1 + m) + inleg(k); ing += inleg(k); uit.push({ v, ing }); }
      return uit;
    }
    // ronde as-stappen: 1, 2, 2,5 of 5 maal een macht van tien, ongeveer vier stappen
    function nette(max) {
      const ruw = max / 4, e = Math.pow(10, Math.floor(Math.log10(ruw)));
      const stap = [1, 2, 2.5, 5, 10].map(f => f * e).find(x => x >= ruw);
      const top = Math.ceil(max / stap) * stap;
      return { top, yt: Array.from({ length: Math.round(top / stap) + 1 }, (x, i) => i * stap) };
    }
    const kort = v => v >= 1e6 ? '€\u00a0' + nl(v / 1e6, v % 1e6 ? 1 : 0) + ' mln' : '€\u00a0' + nl(v / 1000, v % 1000 ? 1 : 0) + 'k';
    function teken() {
      const r = +sr.value / 100, J = +sj.value;
      $('#sb-r-out').textContent = nl(+sr.value, sr.value % 1 ? 1 : 0) + '%'; $('#sb-j-out').textContent = J;
      $('#sb-j-l').hidden = modus !== 'een';
      const box = $('#sb-plot'); box.textContent = '';
      if (modus === 'een') {
        const d = reeks(J * 12, () => M, r), eind = d[d.length - 1];
        const { top, yt } = nette(Math.max(10000, eind.v * 1.04));
        const P = plot(box, { W: smal() ? 400 : 560, H: 300, xmin: 0, xmax: J, ymin: 0, ymax: top, xt: [0, 10, 20, 30, 40].filter(v => v <= J), yt,
          fy: kort, xl: 'jaren', label: 'Het vermogen per jaar, verdeeld in wat je zelf inlegde en de groei.', m: { l: 62 } });
        const jaar = Array.from({ length: J + 1 }, (x, j) => d[j * 12]);
        const bw = Math.max(2, (P.sx(1) - P.sx(0)) * 0.8);
        jaar.forEach((x, j) => {
          if (!j) return;
          svg('rect', { x: P.sx(j) - bw / 2, y: P.sy(x.ing), width: bw, height: P.sy(0) - P.sy(x.ing), style: 'fill:var(--accent-soft)', stroke: 'var(--accent)', 'stroke-width': 0.6 }, P.s);
          svg('rect', { x: P.sx(j) - bw / 2, y: P.sy(x.v), width: bw, height: Math.max(0, P.sy(x.ing) - P.sy(x.v)), style: 'fill:var(--marker)', stroke: 'var(--ink)', 'stroke-width': 0.6 }, P.s);
        });
        $('#sb-leg').innerHTML = '<span><i class="stip" style="background:var(--accent-soft);border:1px solid var(--accent)"></i>zelf ingelegd</span><span><i class="stip" style="background:var(--marker);border:1px solid var(--ink)"></i>groei: rendement en rente-op-rente</span>';
        $('#sb-uit').textContent = euro(eind.v);
        $('#sb-uit2').textContent = 'na ' + J + ' jaar. Zelf ingelegd: ' + euro(eind.ing) + '. Groei: ' + euro(eind.v - eind.ing) + (eind.v > 0 ? ' (' + Math.round((eind.v - eind.ing) / eind.v * 100) + '% van het totaal).' : '.');
      } else {
        const anna = reeks(40 * 12, k => k < 120 ? M : 0, r), bob = reeks(40 * 12, k => k >= 120 ? M : 0, r);
        const ea = anna[480], eb = bob[480], { top, yt } = nette(Math.max(10000, Math.max(ea.v, eb.v) * 1.12));
        const P = plot(box, { W: smal() ? 400 : 560, H: 300, xmin: 25, xmax: 65, ymin: 0, ymax: top, xt: [25, 35, 45, 55, 65], yt,
          fy: kort, xl: 'leeftijd', label: 'Twee lijnen: het vermogen van Anna en van Bob per leeftijd.', m: { l: 62 } });
        svg('rect', { x: P.sx(25), y: P.sy(top), width: P.sx(35) - P.sx(25), height: P.sy(0) - P.sy(top), style: 'fill:var(--b)', opacity: 0.08 }, P.s);
        svg('rect', { x: P.sx(35), y: P.sy(top), width: P.sx(65) - P.sx(35), height: P.sy(0) - P.sy(top), style: 'fill:var(--a)', opacity: 0.06 }, P.s);
        // labels minstens 18 px uit elkaar; de hoogste gaat omhoog
        const ya = P.sy(ea.v) - 8, yb = P.sy(eb.v) - 8, ly = { Anna: ya, Bob: yb };
        if (Math.abs(ya - yb) < 18) { if (ya <= yb) ly.Anna = yb - 18; else ly.Bob = ya - 18; }
        [[anna, 'b', 'Anna'], [bob, 'a', 'Bob']].forEach(([d, k, naam]) => {
          svg('path', { d: d.filter((x, i) => i % 3 === 0 || i === 480).map((x, i, arr) => (i ? 'L' : 'M') + P.sx(25 + (i === arr.length - 1 ? 40 : i * 3 / 12)).toFixed(1) + ' ' + P.sy(x.v).toFixed(1)).join(' '), class: 's-' + k + ' f-none', 'stroke-width': 3 }, P.s);
          svg('text', { x: P.sx(65) - 4, y: Math.max(12, ly[naam]), 'text-anchor': 'end', class: 'lbl halo', style: 'fill:var(--' + k + ')', text: naam + ' ' + euro(d[480].v) }, P.s);
        });
        $('#sb-leg').innerHTML = '<span><i class="stip b"></i>Anna: inleg van 25 tot 35</span><span><i class="stip"></i>Bob: inleg van 35 tot 65</span>';
        const wie = ea.v > eb.v ? 'Anna' : 'Bob';
        $('#sb-uit').textContent = wie + ' heeft meer';
        $('#sb-uit2').textContent = 'Anna legde ' + euro(ea.ing) + ' in en heeft ' + euro(ea.v) + '. Bob legde ' + euro(eb.ing) + ' in en heeft ' + euro(eb.v) + '.';
      }
    }
    [sr, sj].forEach(x => x.addEventListener('input', teken));
    seg($('#rr2-modus'), v => { modus = v; teken(); });
    teken();
    return { redraw: teken };
  });
  // ---------- 11. Spreiden: één aandeel, tien of de hele markt ----------
  lab('spreiden', () => {
    const NB = 500, JAREN = 20, INLEG = 10000, BEL = 200;
    let MAX = 100000, BIN = 2500, NBIN = 40, histSeed = 10, pickSeed = 1, F = [], markt = 0, rijen = [];
    const normaal = r => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    // een geschiedenis: marktrendement per jaar, en per bedrijf een eigen schommeling en een kleine kans op faillissement
    function geschiedenis() {
      const r = rng(histSeed), FAIL = 0.008, SB = 0.30;
      const m = Array.from({ length: JAREN }, () => 0.055 + 0.16 * normaal(r));
      F = Array.from({ length: NB }, () => {
        let f = 1;
        for (let t = 0; t < JAREN; t++) {
          if (r() < FAIL) return 0;
          f *= Math.exp(m[t] + SB * normaal(r) - SB * SB / 2) / (1 - FAIL);
        }
        return f;
      });
      markt = F.reduce((a, b) => a + b, 0) / NB;
      // de as schaalt mee als de markt het heel goed deed
      MAX = Math.max(100000, Math.ceil(markt * INLEG * 1.5 / 100000) * 100000); BIN = MAX / 40; NBIN = 40;
    }
    function kies() {
      const r = rng(pickSeed);
      const een = Array.from({ length: BEL }, () => F[Math.floor(r() * NB)] * INLEG);
      const tien = Array.from({ length: BEL }, () => {
        const gekozen = new Set(); while (gekozen.size < 10) gekozen.add(Math.floor(r() * NB));
        let som = 0; gekozen.forEach(i => som += F[i]); return som / 10 * INLEG;
      });
      rijen = [['Eén aandeel', een, 'var(--b)'], ['Tien aandelen', tien, 'var(--a)'], ['De hele markt', Array(BEL).fill(markt * INLEG), 'var(--good)']];
    }
    const kortEuro = v => v >= 1e6 ? '€\u00a0' + nl(v / 1e6, 1) + ' mln' : euro(Math.round(v / 100) * 100);
    function teken() {
      const box = $('#sp-plot'); box.textContent = '';
      const nauw = smal(), W = nauw ? 340 : 560, rijH = 100, H = 3 * rijH + 40, l = 10, rr = W - 10;
      const sx = v => l + Math.min(v, MAX + BIN) / (MAX + BIN) * (rr - l);
      const s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'plot', role: 'img', 'aria-label': 'Drie histogrammen van wat 200 beleggers na twintig jaar overhouden: met één aandeel, met tien aandelen en met de hele markt.' }, box);
      svg('line', { x1: sx(INLEG), x2: sx(INLEG), y1: 4, y2: 3 * rijH + 6, class: 's-ink', 'stroke-width': 1, 'stroke-dasharray': '3 3' }, s);
      (nauw ? [0, 0.5, 1] : [0, 0.25, 0.5, 0.75, 1]).map(f => f * MAX).forEach(v => svg('text', { x: v === MAX ? rr : sx(v), y: 3 * rijH + 24, 'text-anchor': !v ? 'start' : v === MAX ? 'end' : 'middle', class: 'axl', text: v ? '€\u00a0' + v / 1000 + 'k' + (v === MAX ? '+' : '') : '€ 0' }, s));
      svg('text', { x: W / 2, y: H - 2, 'text-anchor': 'middle', class: 'axl', text: nauw ? 'na twintig jaar (inleg € 10.000)' : 'wat je na twintig jaar hebt (ingelegd: € 10.000)' }, s);
      rijen.forEach(([naam, lijst, kleur], k) => {
        const y0 = k * rijH + rijH - 6, tel = Array(NBIN + 1).fill(0);
        lijst.forEach(v => tel[Math.min(NBIN, Math.floor(v / BIN))]++);
        const max = Math.max(...tel), bw = sx(BIN) - sx(0);
        tel.forEach((c, i) => { if (!c) return; const hg = Math.max(2, c / max * (rijH - 50)); svg('rect', { x: sx(i * BIN) + 0.5, y: y0 - hg, width: Math.max(1, bw - 1), height: hg, style: 'fill:' + kleur, opacity: (i + 1) * BIN <= INLEG ? 0.5 : 1 }, s); });
        svg('line', { x1: l, x2: rr, y1: y0, y2: y0, class: 's-ink', 'stroke-width': 1 }, s);
        svg('text', { x: l, y: y0 - rijH + 24, class: 'lbl halo', text: naam }, s);
        const sorted = lijst.slice().sort((a, b) => a - b), mid = sorted[BEL / 2], verlies = lijst.filter(v => v < INLEG).length / BEL;
        const tekst = k === 2 ? (nauw ? 'iedereen: ' : 'alle 200 beleggers krijgen hetzelfde: ') + kortEuro(mid)
          : (nauw ? 'midden ' : 'middelste belegger ') + kortEuro(mid) + ' · ' + Math.round(verlies * 100) + '% verlies' + (nauw ? '' : ' · beste ' + kortEuro(sorted[BEL - 1]));
        svg('text', { x: l, y: y0 - rijH + 40, class: 'axl halo', text: tekst }, s);
        const hoger = lijst.filter(v => v >= MAX).length;
        if (hoger && k < 2) svg('text', { x: rr, y: y0 - rijH + 24, 'text-anchor': 'end', class: 'axl halo', text: hoger + ' boven € ' + MAX / 1000 + 'k' }, s);
        // het middelste punt als driehoekje
        svg('path', { d: 'M' + sx(mid).toFixed(1) + ' ' + (y0 + 2) + ' l-6 10 h12 z', class: 'f-ink' }, s);
      });
    }
    $('#sp-nieuw').addEventListener('click', () => {
      pickSeed++; kies(); teken();
      $('#sp-msg').className = 'melding'; $('#sp-msg').textContent = 'Andere beleggers, dezelfde twintig jaar. Bovenaan verandert er veel, onderaan niets: wie alles koopt, hoeft niet te kiezen.';
    });
    $('#sp-markt').addEventListener('click', () => {
      histSeed++; pickSeed++; geschiedenis(); kies(); teken();
      const g = Math.pow(markt, 1 / JAREN) - 1;
      $('#sp-msg').className = 'melding'; $('#sp-msg').textContent = 'Een andere twintig jaar. De hele markt groeide gemiddeld ' + (g < 0 ? '−' : '') + nl(Math.abs(g * 100), 1) + '% per jaar en eindigt op ' + kortEuro(markt * INLEG) + '. Alle drie de rijen veranderen mee, want deze winsten en verliezen raken alle bedrijven tegelijk. Dat heet marktrisico.';
    });
    geschiedenis(); kies(); teken();
    return { redraw: teken };
  });
  // ---------- 12. Kosten en gedrag: de kostenvreter en de paniekknop ----------
  lab('gedrag', () => {
    let modus = 'kosten';
    const nette = max => { const ruw = max / 4, e = Math.pow(10, Math.floor(Math.log10(ruw))); const stap = [1, 2, 2.5, 5, 10].map(f => f * e).find(x => x >= ruw); const top = Math.ceil(max / stap) * stap; return { top, yt: Array.from({ length: Math.round(top / stap) + 1 }, (x, i) => i * stap) }; };
    const kort = v => v >= 1e6 ? '€\u00a0' + nl(v / 1e6, 1) + ' mln' : '€\u00a0' + nl(v / 1000, v % 1000 ? 1 : 0) + 'k';

    // --- de kostenvreter ---
    const sk = $('#gd-k'), M = 200, R = 0.06, J = 30;
    const reeks = c => { const m = Math.pow((1 + R) * (1 - c), 1 / 12) - 1; let v = 0; const uit = [0]; for (let k = 1; k <= J * 12; k++) { v = v * (1 + m) + M; if (k % 12 === 0) uit.push(v); } return uit; };
    function tekenKosten() {
      const c = +sk.value / 100; $('#gd-k-out').textContent = nl(+sk.value, 1) + '%';
      const zonder = reeks(0), met = reeks(c), box = $('#gd-k-plot'); box.textContent = '';
      const { top, yt } = nette(zonder[J] * 1.02);
      const P = plot(box, { W: smal() ? 400 : 560, H: 280, xmin: 0, xmax: J, ymin: 0, ymax: top, xt: [0, 10, 20, 30], yt, fy: kort, xl: 'jaren', label: 'Twee lijnen: je vermogen zonder kosten en met kosten. Het vlak ertussen is wat aan kosten weglekt.', m: { l: 62 } });
      const pad = d => d.map((v, j) => (j ? 'L' : 'M') + P.sx(j).toFixed(1) + ' ' + P.sy(v).toFixed(1)).join(' ');
      svg('path', { d: pad(zonder) + ' ' + met.slice().reverse().map((v, i) => 'L' + P.sx(J - i).toFixed(1) + ' ' + P.sy(v).toFixed(1)).join(' ') + ' Z', style: 'fill:var(--loss)', opacity: 0.3 }, P.s);
      svg('path', { d: pad(zonder), class: 's-good f-none', 'stroke-width': 3 }, P.s);
      svg('path', { d: pad(met), class: 's-b f-none', 'stroke-width': 3 }, P.s);
      const lek = zonder[J] - met[J];
      $('#gd-k-uit').textContent = euro(lek) + ' weggelekt';
      $('#gd-k-uit2').textContent = 'Zonder kosten: ' + euro(zonder[J]) + '. Met ' + nl(+sk.value, 1) + '% kosten: ' + euro(met[J]) + '. Dat is ' + Math.round(lek / zonder[J] * 100) + '% minder. Je legde zelf ' + euro(M * 12 * J) + ' in.';
    }
    sk.addEventListener('input', tekenKosten);

    // --- de paniekknop: een vast koersverloop van 15 jaar met één grote crisis ---
    const N = 180, koers = [100];
    (() => {
      const r = rng(3);
      const drift = t => t < 48 ? 0.008 : t < 66 ? -0.033 : t < 108 ? 0.016 : 0.007;
      for (let t = 1; t <= N; t++) { const u = r() + r() + r() - 1.5; koers.push(koers[t - 1] * Math.exp(drift(t - 1) + 0.05 * u)); }
    })();
    const INLEG = 10000, vastHouden = koers.map(p => INLEG * p / koers[0]);
    let t = 0, timer = null, stukken = INLEG / koers[0], kas = 0, events = [], jij = [INLEG], drempel = 0, top = koers[0];
    const knop = $('#gd-knop'), startKnop = $('#gd-start'), msg = $('#gd-msg');
    const waarde = () => stukken * koers[t] + kas;
    const zeg = (tekst, kl) => { msg.className = 'melding' + (kl ? ' ' + kl : ''); msg.textContent = tekst; };
    function tekenPaniek() {
      const box = $('#gd-p-plot'); box.textContent = '';
      const hoogste = Math.max(30000, ...vastHouden.slice(0, t + 1), ...jij);
      const { top: ymax, yt } = nette(hoogste * 1.05);
      const P = plot(box, { W: smal() ? 400 : 560, H: 280, xmin: 0, xmax: 15, ymin: 0, ymax, xt: [0, 5, 10, 15], yt, fy: kort, xl: 'jaren', label: 'Het verloop van € 10.000: wie bleef zitten en wat jij deed.', m: { l: 62 } });
      svg('line', { x1: P.sx(0), x2: P.sx(15), y1: P.sy(INLEG), y2: P.sy(INLEG), class: 's-muted', 'stroke-dasharray': '3 3' }, P.s);
      const pad = (d, n) => d.slice(0, n + 1).map((v, j) => (j ? 'L' : 'M') + P.sx(j / 12).toFixed(1) + ' ' + P.sy(v).toFixed(1)).join(' ');
      svg('path', { d: pad(vastHouden, t), class: 's-muted f-none', 'stroke-width': 2 }, P.s);
      svg('path', { d: pad(jij, t), class: 's-a f-none', 'stroke-width': 3 }, P.s);
      events.forEach(e => {
        const x = P.sx(e.t / 12), y = P.sy(jij[e.t]);
        svg('circle', { cx: x, cy: y, r: 5, style: 'fill:' + (e.soort === 'uit' ? 'var(--loss)' : 'var(--good)'), stroke: 'var(--ink)', 'stroke-width': 1.5 }, P.s);
        svg('text', { x, y: y - 10, 'text-anchor': 'middle', class: 'axl halo', text: e.soort === 'uit' ? 'verkocht' : 'ingestapt' }, P.s);
      });
      if (t > 0) svg('text', { x: P.sx(t / 12) + (t > 150 ? -6 : 6), y: P.sy(jij[t]) + (jij[t] < vastHouden[t] ? 16 : -8), 'text-anchor': t > 150 ? 'end' : 'start', class: 'lbl halo', style: 'fill:var(--a)', text: euro(jij[t]) }, P.s);
    }
    function stap() {
      if (t >= N) return einde();
      t++; jij.push(waarde()); top = Math.max(top, koers[t]);
      const daling = 1 - koers[t] / top;
      if (stukken > 0 && daling >= 0.1 * (drempel + 1) && drempel < 4) {
        drempel = Math.floor(daling * 10);
        zeg('De koers staat ' + Math.round(daling * 100) + '% onder de hoogste stand tot nu toe. Je € 10.000 is nu ' + euro(jij[t]) + ' waard.' + (drempel >= 3 ? ' Het nieuws is somber.' : ''), drempel >= 3 ? 'fout' : '');
      }
      tekenPaniek();
    }
    function einde() {
      clearInterval(timer); timer = null; knop.disabled = true;
      startKnop.textContent = 'Opnieuw'; startKnop.disabled = false;
      const a = jij[N], b = vastHouden[N], verschil = a - b;
      zeg('Klaar. Jij: ' + euro(a) + '. Blijven zitten: ' + euro(b) + '. ' + (events.length === 0 ? 'Je bleef zelf ook zitten.' : verschil >= 0 ? 'Je hield ' + euro(verschil) + ' meer over. Dat vraagt geluk met het moment: bijna niemand verkoopt vlak bij de top en koopt vlak bij de bodem.' : 'Je hield ' + euro(-verschil) + ' minder over. Terwijl je geld stilstond, is de koers per saldo gestegen, en die stijging heb je gemist.'), events.length && verschil < 0 ? 'fout' : 'goed');
      tekenPaniek();
    }
    function reset() { t = 0; stukken = INLEG / koers[0]; kas = 0; events = []; jij = [INLEG]; drempel = 0; top = koers[0]; knop.textContent = 'Verkoop alles'; }
    const pauze = () => { if (timer) { clearInterval(timer); timer = null; startKnop.textContent = 'Verder'; startKnop.disabled = false; } };
    startKnop.addEventListener('click', () => {
      if (t >= N) { reset(); zeg(''); }
      startKnop.disabled = true; startKnop.textContent = 'Bezig…'; knop.disabled = false;
      timer = setInterval(stap, 80);
      knop.focus();
    });
    knop.addEventListener('click', () => {
      if (t >= N) return;
      if (stukken > 0) { kas = stukken * koers[t]; stukken = 0; events.push({ t, soort: 'uit' }); knop.textContent = 'Koop weer in'; zeg('Verkocht voor ' + euro(kas) + '. Je geld staat nu stil. Wanneer stap je weer in?'); }
      else { stukken = kas / koers[t]; kas = 0; events.push({ t, soort: 'in' }); knop.textContent = 'Verkoop alles'; top = koers[t]; drempel = 0; zeg('Weer ingestapt met ' + euro(stukken * koers[t]) + '.'); }
      jij[t] = waarde(); tekenPaniek();
    });

    function teken() { $('#gd-kosten').hidden = modus !== 'kosten'; $('#gd-paniek').hidden = modus !== 'paniek'; if (modus === 'kosten') tekenKosten(); else tekenPaniek(); }
    seg($('#gd-modus'), v => { modus = v; if (v === 'kosten') pauze(); teken(); });
    teken();
    return { redraw: teken, stop: pauze };
  });
})();
