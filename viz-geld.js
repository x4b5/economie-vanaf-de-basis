/* Labs deel 1: geld en economie. */
(function () {
  'use strict';
  const { $, svg, h, rng, nl, euro, reduced, plot, lab, seg, smal } = ECO;
  // percentage met zo weinig decimalen als nodig: 2%, 1,5%, 1,25%
  const plusmin = v => (Math.round(v) > 0 ? '+' : Math.round(v) < 0 ? '−' : '') + Math.abs(Math.round(v));
  const pct = v => nl(v, Math.round(v * 100) % 10 ? 2 : Math.round(v * 100) % 100 ? 1 : 0) + '%';

  /* ------- startpagina: één munt gaat de kring rond ------- */
  lab('start', () => {
    // de kolom op de startpagina is ongeveer 320 breed; op 360 getekend blijft de tekst leesbaar zonder te groeien
    const W = 360, H = 300, cx = W / 2, cy = 150, R = 112, OVAAL = 100;
    const MENSEN = ['bakker', 'kapper', 'visser', 'boer', 'smid', 'kleermaker'];
    const s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'plot', role: 'img', 'aria-label': 'Zes mensen in een kring. Een munt gaat van de een naar de volgende, en elke keer gaat er een product de andere kant op.' }, $('#hero-viz'));
    const pos = MENSEN.map((m, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / MENSEN.length; return [cx + R * 1.28 * Math.cos(a), cy + R * Math.sin(a)]; });
    pos.forEach((p, i) => {
      const q = pos[(i + 1) % pos.length];
      svg('path', { d: 'M' + p[0] + ' ' + p[1] + ' L' + q[0] + ' ' + q[1], class: 's-muted f-none', 'stroke-dasharray': '3 5' }, s);
    });
    pos.forEach((p, i) => {
      svg('rect', { x: p[0] - OVAAL / 2, y: p[1] - 15, width: OVAAL, height: 30, rx: 15, class: 'f-surface s-ink', 'stroke-width': 1.5 }, s);
      svg('text', { x: p[0], y: p[1] + 5, 'text-anchor': 'middle', class: 'lbl', text: MENSEN[i] }, s);
    });
    const teller = svg('text', { x: cx, y: cy + 6, 'text-anchor': 'middle', class: 'big', text: '' }, s);
    const sub = svg('text', { x: cx, y: cy + 26, 'text-anchor': 'middle', class: 'axl', text: 'met één munt' }, s);
    const product = svg('rect', { width: 14, height: 14, rx: 3, class: 'f-a' }, s);
    const munt = svg('g', {}, s);
    svg('circle', { r: 12, style: 'fill:var(--marker)', stroke: 'var(--ink)', 'stroke-width': 1.5 }, munt);
    svg('text', { y: 5, 'text-anchor': 'middle', style: 'font-weight:700;fill:var(--on-marker)', text: '€' }, munt);
    let i = 0, n = 0, t0 = null, raf = null;
    const zet = (k, f) => {
      const a = pos[k], b = pos[(k + 1) % pos.length], e = f < 0.5 ? 2 * f * f : 1 - 2 * (1 - f) * (1 - f);
      munt.setAttribute('transform', 'translate(' + (a[0] + (b[0] - a[0]) * e) + ' ' + (a[1] + (b[1] - a[1]) * e - 8) + ')');
      product.setAttribute('x', b[0] + (a[0] - b[0]) * e - 7); product.setAttribute('y', b[1] + (a[1] - b[1]) * e + 2);
    };
    teller.textContent = '0 ruilen'; sub.textContent = 'met één munt';
    function stap(t) {
      if (t0 === null) t0 = t;
      const f = Math.min(1, (t - t0) / 1100);
      zet(i, f);
      if (f >= 1) { n++; i = (i + 1) % pos.length; t0 = t + 350; teller.textContent = n + (n === 1 ? ' ruil' : ' ruilen'); }
      raf = requestAnimationFrame(stap);
    }
    function start() { if (reduced()) { zet(0, 0.5); teller.textContent = 'elke stap een ruil'; return; } if (!raf) { t0 = null; raf = requestAnimationFrame(stap); } }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = null; }
    start();
    return { start, stop };
  });

  /* ------- hoofdstuk 1: een dag op de ruilmarkt ------- */
  lab('geld', () => {
    const GOED = ['brood', 'kaas', 'vis', 'appels', 'wol', 'melk', 'hout', 'zeep'];
    const N = GOED.length, PRIJS = 10, MAX = 400;
    const STANDAARD = [1, 0, 3, 4, 5, 6, 7, 2]; // één paar dat elkaar zoekt, en een kring van zes
    const nauw = smal(), W = nauw ? 340 : 560, H = nauw ? 400 : 340, cx = W / 2, cy = H / 2;
    const rx = nauw ? 118 : 210, ry = nauw ? 150 : 118, bw = nauw ? 92 : 104;
    const s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'plot', role: 'img', 'aria-label': 'Acht handelaren in een kring, elk met wat ze hebben en wat ze willen. Lijnen tonen wie elkaar tegenkomt.' }, $('#ruil-plot'));
    const pos = GOED.map((g, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / N; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
    const lijnen = svg('g', {}, s);
    const kaart = pos.map(p => {
      const g = svg('g', {}, s);
      const r = svg('rect', { x: p[0] - bw / 2, y: p[1] - 30, width: bw, height: 60, rx: 7, class: 'f-surface s-ink', 'stroke-width': 1.5 }, g);
      const t1 = svg('text', { x: p[0], y: p[1] - 11, 'text-anchor': 'middle', class: 'lbl' }, g);
      const t2 = svg('text', { x: p[0], y: p[1] + 6, 'text-anchor': 'middle', style: '--fs:12px' }, g);
      const t3 = svg('text', { x: p[0], y: p[1] + 22, 'text-anchor': 'middle', class: 'axl' }, g);
      return { r, t1, t2, t3 };
    });
    let modus = 'ruil', wil = STANDAARD.slice(), heeft, bezit, geld, teller, timer = null, zaad = 1, toeval;
    function reset() {
      heeft = GOED.map((g, i) => i); bezit = GOED.map(() => false); geld = GOED.map(() => PRIJS); teller = 0; toeval = rng(zaad * 7919);
      lijnen.textContent = '';
      $('#ruil-msg').textContent = ''; $('#ruil-msg').className = 'melding';
      teken();
    }
    const blij = i => bezit[i];
    function teken() {
      let n = 0;
      kaart.forEach((k, i) => {
        const ok = blij(i); if (ok) n++;
        k.r.setAttribute('class', ok ? 's-good' : 'f-surface s-ink');
        k.r.setAttribute('style', ok ? 'fill:var(--good-soft)' : '');
        k.r.setAttribute('stroke-width', ok ? 2.5 : 1.5);
        k.t1.textContent = (ok ? '✓ ' : 'wil ') + GOED[wil[i]];
        k.t2.textContent = heeft[i] === null ? GOED[i] + (modus === 'geld' ? ' verkocht' : ' geruild') : 'heeft ' + GOED[heeft[i]];
        k.t3.textContent = modus === 'geld' ? euro(geld[i]) : '';
      });
      $('#ruil-tevreden').textContent = n + ' van ' + N;
      $('#ruil-teller').textContent = teller + (teller === 1 ? ' ontmoeting' : ' ontmoetingen');
      return n;
    }
    // één ontmoeting tussen twee willekeurige handelaren; geeft terug of er geruild is
    function ontmoet() {
      const a = Math.floor(toeval() * N); let b = Math.floor(toeval() * (N - 1)); if (b >= a) b++;
      teller++;
      let ruil = false;
      if (modus === 'ruil') {
        if (!blij(a) && !blij(b) && heeft[b] === wil[a] && heeft[a] === wil[b]) { heeft[a] = heeft[b] = null; bezit[a] = bezit[b] = true; ruil = true; }
      } else {
        [[a, b], [b, a]].forEach(([k, v]) => {
          if (!ruil && !blij(k) && heeft[v] === wil[k] && geld[k] >= PRIJS) { geld[k] -= PRIJS; geld[v] += PRIJS; bezit[k] = true; heeft[v] = null; ruil = true; }
        });
      }
      return { a, b, ruil };
    }
    function lijn(o) {
      const p = pos[o.a], q = pos[o.b];
      $$kinderen(lijnen).forEach(l => { const op = +l.getAttribute('opacity') - 0.25; if (op <= 0) lijnen.removeChild(l); else l.setAttribute('opacity', op); });
      svg('path', { d: 'M' + p[0] + ' ' + p[1] + ' L' + q[0] + ' ' + q[1], class: o.ruil ? 's-good' : 's-muted', 'stroke-width': o.ruil ? 4 : 1.5, opacity: 1 }, lijnen);
    }
    const $$kinderen = el => Array.prototype.slice.call(el.childNodes);
    function klaar() {
      const n = teken(), m = $('#ruil-msg');
      if (n === N) { m.className = 'melding goed'; m.textContent = 'Iedereen tevreden na ' + teller + ' ontmoetingen.' + (modus === 'geld' ? ' Niemand hoefde te wachten op iemand die precies zijn product wilde.' : ''); }
      else { m.className = 'melding fout'; m.textContent = 'Na ' + teller + ' ontmoetingen zijn er ' + n + ' van de ' + N + ' tevreden. De rest zit vast: er is geen enkel paar meer dat elkaars spullen wil, hoe lang je ook wacht.'; }
      $('#ruil-start').disabled = false;
    }
    function draai() {
      stop(); reset();
      $('#ruil-start').disabled = true;
      if (reduced()) { while (teller < MAX && teken() < N) ontmoet(); klaar(); return; }
      timer = setInterval(() => {
        const o = ontmoet(); lijn(o);
        if (teken() === N || teller >= MAX) { stop(); klaar(); }
      }, 90);
    }
    function stop() { if (timer) clearInterval(timer); timer = null; $('#ruil-start').disabled = false; }
    seg($('#ruil-modus'), v => { modus = v; stop(); reset(); });
    $('#ruil-start').addEventListener('click', draai);
    $('#ruil-nieuw').addEventListener('click', () => {
      stop(); zaad++;
      const r = rng(zaad * 104729);
      do { wil = GOED.map((g, i) => i); for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = wil[i]; wil[i] = wil[j]; wil[j] = t; } } while (wil.some((w, i) => w === i));
      reset();
    });
    reset();
    return { stop };
  });

  /* ------- hoofdstuk 2: de ijsjesmarkt ------- */
  lab('prijzen', () => {
    const vraag = (p, w) => (w ? 1600 : 1000) - 300 * p, aanbod = (p, m) => (m ? -500 : -100) + 400 * p;
    const evenwicht = (w, m) => ((w ? 1600 : 1000) - (m ? -500 : -100)) / 700;
    const P = plot($('#vr-plot'), { W: smal() ? 400 : 560, H: 330, xmin: 0, xmax: 1800, ymin: 0, ymax: 5, xt: [0, 500, 1000, 1500], yt: [0, 1, 2, 3, 4, 5],
      fy: v => '€\u00a0' + v, xl: 'aantal ijsjes per dag', yl: 'prijs', label: 'Vraag- en aanbodlijn voor ijsjes, met de gekozen prijs als horizontale lijn.', m: { l: 52 } });
    const oudV = svg('path', { class: 's-a f-none', 'stroke-width': 1.5, 'stroke-dasharray': '4 4', opacity: 0.5 }, P.s);
    const oudA = svg('path', { class: 's-b f-none', 'stroke-width': 1.5, 'stroke-dasharray': '4 4', opacity: 0.5 }, P.s);
    const prijsLijn = svg('line', { class: 's-ink', 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }, P.s);
    const gat = svg('line', { 'stroke-width': 8, 'stroke-linecap': 'round', opacity: 0.75 }, P.s);
    const gatTekst = svg('text', { 'text-anchor': 'middle', class: 'halo', style: 'font-weight:600' }, P.s);
    const lv = svg('path', { class: 's-a f-none', 'stroke-width': 3 }, P.s);
    const la = svg('path', { class: 's-b f-none', 'stroke-width': 3 }, P.s);
    const tv = svg('text', { class: 'lbl halo', style: 'fill:var(--a)', text: 'vraag' }, P.s);
    const ta = svg('text', { class: 'lbl halo', style: 'fill:var(--b)', 'text-anchor': 'end', text: 'aanbod' }, P.s);
    const punt = svg('circle', { r: 6, style: 'fill:var(--marker)', stroke: 'var(--ink)', 'stroke-width': 2 }, P.s);
    // lijn tussen twee prijzen, afgekapt op hoeveelheid 0..1800
    function pad(f) {
      const pts = [];
      for (let p = 0; p <= 5.001; p += 0.05) { const q = f(p); if (q >= 0 && q <= 1800) pts.push(P.sx(q).toFixed(1) + ' ' + P.sy(p).toFixed(1)); }
      return 'M' + pts.join(' L');
    }
    let weer = 0, melk = 0, prijs = 1, raf = null;
    const slider = $('#vr-p');
    function teken() {
      const fv = p => vraag(p, weer), fa = p => aanbod(p, melk);
      lv.setAttribute('d', pad(fv)); la.setAttribute('d', pad(fa));
      oudV.setAttribute('d', weer ? pad(p => vraag(p, 0)) : ''); oudA.setAttribute('d', melk ? pad(p => aanbod(p, 0)) : '');
      const pv = Math.min(4.6, ((weer ? 1600 : 1000) - 140) / 300); tv.setAttribute('x', P.sx(fv(pv)) + 8); tv.setAttribute('y', P.sy(pv) + 4);
      ta.setAttribute('x', P.sx(fa(4.3)) - 6); ta.setAttribute('y', P.sy(4.3) + 4);
      const pe = evenwicht(weer, melk);
      punt.setAttribute('cx', P.sx(fv(pe))); punt.setAttribute('cy', P.sy(pe));
      const y = P.sy(prijs), qv = Math.max(0, fv(prijs)), qa = Math.max(0, fa(prijs)), d = qv - qa;
      prijsLijn.setAttribute('x1', P.sx(0)); prijsLijn.setAttribute('x2', P.sx(1800)); prijsLijn.setAttribute('y1', y); prijsLijn.setAttribute('y2', y);
      gat.setAttribute('x1', P.sx(Math.min(qv, qa))); gat.setAttribute('x2', P.sx(Math.max(qv, qa))); gat.setAttribute('y1', y); gat.setAttribute('y2', y);
      const kl = d > 0 ? 'loss' : 'b';
      gat.setAttribute('style', 'stroke:var(--' + kl + ')');
      gatTekst.setAttribute('style', 'font-weight:600;fill:var(--' + kl + ')');
      gatTekst.setAttribute('x', P.sx((qv + qa) / 2)); gatTekst.setAttribute('y', y - 10);
      gatTekst.textContent = Math.abs(d) < 15 ? '' : d > 0 ? 'tekort' : 'overschot';
      $('#vr-p-out').textContent = '€\u00a0' + nl(prijs, 2);
      const r = Math.round;
      $('#vr-uit').textContent = Math.abs(d) < 15 ? 'In evenwicht' : (d > 0 ? 'Tekort van ' + r(d) : 'Overschot van ' + r(-d));
      $('#vr-uit2').textContent = r(qv) + ' kopers willen een ijsje, ' + r(qa) + ' ijsjes te koop. Evenwichtsprijs: € ' + nl(pe, 2) + '.';
    }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = null; }
    slider.addEventListener('input', () => { stop(); prijs = +slider.value; teken(); });
    $('#vr-zoek').addEventListener('click', () => {
      stop();
      const doel = evenwicht(weer, melk);
      if (reduced()) { prijs = doel; slider.value = prijs; teken(); return; }
      const stap = () => {
        const d = Math.max(0, vraag(prijs, weer)) - Math.max(0, aanbod(prijs, melk));
        prijs += Math.max(-0.04, Math.min(0.04, d * 0.00012));
        if (Math.abs(prijs - doel) < 0.006) prijs = doel;
        slider.value = prijs; teken();
        raf = prijs === doel ? null : requestAnimationFrame(stap);
      };
      raf = requestAnimationFrame(stap);
    });
    seg($('#vr-weer'), v => { weer = +v; teken(); });
    seg($('#vr-melk'), v => { melk = +v; teken(); });
    teken();
    return { stop, redraw: teken };
  });

  /* ------- hoofdstuk 3: koopkracht van € 100 ------- */
  lab('inflatie', () => {
    const si = $('#inf-i'), sr = $('#inf-r'), box = $('#inf-plot');
    function teken() {
      const i = +si.value / 100, r = +sr.value / 100, J = 30;
      $('#inf-i-out').textContent = pct(+si.value);
      $('#inf-r-out').textContent = pct(+sr.value);
      const la = n => 100 / Math.pow(1 + i, n), reeel = n => 100 * Math.pow((1 + r) / (1 + i), n), nom = n => 100 * Math.pow(1 + r, n);
      const top = Math.max(200, Math.ceil(nom(J) / 50) * 50);
      box.textContent = '';
      const P = plot(box, { W: smal() ? 400 : 560, H: 300, xmin: 0, xmax: J, ymin: 0, ymax: top, xt: [0, 10, 20, 30], yt: top > 300 ? [0, 100, 200, 300, 400, 500, 600].filter(v => v <= top) : [0, 50, 100, 150, 200, 250, 300].filter(v => v <= top),
        fy: v => '€\u00a0' + v, xl: 'jaren vanaf nu', label: 'Drie lijnen over dertig jaar: de koopkracht van € 100 in een la, de koopkracht op een spaarrekening, en het bedrag op die rekening.', m: { l: 56 } });
      const pad = f => { let d = ''; for (let n = 0; n <= J; n += 0.5) d += (n ? ' L' : 'M') + P.sx(n).toFixed(1) + ' ' + P.sy(f(n)).toFixed(1); return d; };
      svg('path', { d: pad(nom), class: 's-a f-none', 'stroke-width': 2, 'stroke-dasharray': '5 4', opacity: 0.7 }, P.s);
      svg('path', { d: pad(reeel), class: 's-a f-none', 'stroke-width': 3 }, P.s);
      svg('path', { d: pad(la), class: 's-loss f-none', 'stroke-width': 3 }, P.s);
      [[la, 'loss'], [reeel, 'a']].forEach(([f, k]) => {
        svg('circle', { cx: P.sx(J), cy: P.sy(f(J)), r: 5, style: 'fill:var(--' + k + ')' }, P.s);
      });
      svg('line', { x1: P.sx(0), x2: P.sx(J), y1: P.sy(100), y2: P.sy(100), class: 's-ink', 'stroke-width': 1, 'stroke-dasharray': '2 3' }, P.s);
      $('#inf-uit').textContent = euro(la(J));
      $('#inf-uit2').textContent = 'Na 30 jaar kun je met € 100 uit de la nog kopen wat nu ' + euro(la(J)) + ' kost. Op de spaarrekening staat dan ' + euro(nom(J)) + ', goed voor wat nu ' + euro(reeel(J)) + ' kost.' + (i > 0 ? ' Je koopkracht in de la halveert in ongeveer ' + nl(Math.log(2) / Math.log(1 + i), 0) + ' jaar.' : '');
    }
    si.addEventListener('input', teken); sr.addEventListener('input', teken);
    teken();
    return { redraw: teken };
  });

  /* ------- hoofdstuk 3: jouw eigen inflatie ------- */
  lab('inflatie', () => {
    const POST = [['Huur', 4, 35, 'var(--a)'], ['Energie', 60, 10, 'var(--loss)'], ['Boodschappen', 12, 20, 'var(--b)'], ['Vervoer', 8, 15, 'var(--good)'], ['Overig', 3, 20, 'var(--muted)']];
    const box = $('#mand'), balk = h('div', { class: 'mand-balk', 'aria-hidden': 'true' });
    const rij = POST.map(([naam, stijg, deel], k) => {
      const id = 'mand-' + k, inp = h('input', { type: 'range', id, min: 0, max: 60, step: 1, value: deel });
      const out = h('output', { for: id });
      box.appendChild(h('div', { class: 'mand-rij' }, [h('label', { for: id }, [h('i', { class: 'mand-kleur', style: 'background:' + POST[k][3] }), document.createTextNode(naam)]), inp, out, h('span', { class: 'stijg', text: '+' + stijg + '%' })]));
      inp.addEventListener('input', teken);
      return { inp, out, stijg, kleur: POST[k][3], stuk: balk.appendChild(h('span', { style: 'background:' + POST[k][3] })) };
    });
    box.appendChild(h('p', { class: 'peil', text: 'Balk: hoeveel elke post bijdraagt aan jouw inflatie' }));
    box.appendChild(balk);
    function teken() {
      const tot = rij.reduce((t, r) => t + +r.inp.value, 0) || 1;
      let inf = 0;
      rij.forEach(r => { const a = +r.inp.value / tot; r.out.textContent = Math.round(a * 100) + '%'; inf += a * r.stijg; r.bij = a * r.stijg; });
      rij.forEach(r => { r.stuk.style.width = (inf ? r.bij / inf * 100 : 0) + '%'; });
      $('#mand-uit').textContent = nl(inf, 1) + '%';
      $('#mand-uit2').textContent = 'jouw inflatie dit jaar. Energie is ' + Math.round(rij[1].bij / (inf || 1) * 100) + '% daarvan.';
    }
    teken();
  });

  /* ------- hoofdstuk 4: jij bent de centrale bank ------- */
  lab('rente', () => {
    const N = 16, box = $('#cb-plot'), slider = $('#cb-r');
    // vereenvoudigd model: een energieschok die uitdooft, een kern die op de rente reageert met twee kwartalen vertraging
    function model(rente) {
      let kern = 3; const uit = [];
      for (let t = 0; t <= rente.length; t++) {
        const schok = 5 * Math.pow(0.7, t), r = t >= 2 ? rente[t - 2] : 0, eff = r - 2;
        const infl = kern + schok;
        uit.push({ infl, groei: 1.5 - 0.7 * eff });
        kern = kern - 0.3 * eff + 0.06 * (infl - kern) + 0.05 * (2 - kern);
      }
      return uit;
    }
    let rente = [];
    const recessie = u => u.some((x, i) => i > 0 && x.groei < 0 && u[i - 1].groei < 0);
    function teken() {
      const u = model(rente), t = rente.length, nu = +slider.value;
      $('#cb-r-out').textContent = nl(nu, nu % 1 ? 2 : 0).replace(/(,\d)0$/, '$1') + '%';
      box.textContent = '';
      const P = plot(box, { W: smal() ? 400 : 560, H: 300, xmin: 0, xmax: N, ymin: -3, ymax: 10, xt: [0, 4, 8, 12, 16], yt: [-2, 0, 2, 4, 6, 8, 10],
        fx: v => v ? (v / 4) + ' jr' : 'start', fy: v => v + '%', label: 'Inflatie, groei en de gekozen rente per kwartaal, over vier jaar.', m: { l: 44, r: smal() ? 24 : 14 } });
      svg('rect', { x: P.sx(0), width: P.sx(N) - P.sx(0), y: P.sy(2.5), height: P.sy(1.5) - P.sy(2.5), style: 'fill:var(--good-soft)' }, P.s);
      svg('line', { x1: P.sx(0), x2: P.sx(N), y1: P.sy(0), y2: P.sy(0), class: 's-ink', 'stroke-width': 1 }, P.s);
      // rente als trap, met de keuze voor dit kwartaal gestippeld
      let d = '';
      rente.forEach((r, i) => { d += (i ? ' L' : 'M') + P.sx(i) + ' ' + P.sy(r) + ' L' + P.sx(i + 1) + ' ' + P.sy(r); });
      if (d) svg('path', { d, class: 's-ink f-none', 'stroke-width': 2 }, P.s);
      if (t < N) svg('path', { d: 'M' + P.sx(t) + ' ' + P.sy(nu) + ' L' + P.sx(t + 1) + ' ' + P.sy(nu), class: 's-ink f-none', 'stroke-width': 2, 'stroke-dasharray': '4 3' }, P.s);
      [['infl', 'loss'], ['groei', 'a']].forEach(([k, kl]) => {
        svg('path', { d: u.map((x, i) => (i ? 'L' : 'M') + P.sx(i).toFixed(1) + ' ' + P.sy(Math.max(-3, Math.min(10, x[k]))).toFixed(1)).join(' '), class: 's-' + kl + ' f-none', 'stroke-width': 2.5 }, P.s);
        u.forEach((x, i) => { if (x.groei < 0 && k === 'groei') svg('circle', { cx: P.sx(i), cy: P.sy(x.groei), r: 4, class: 'f-loss' }, P.s); });
        svg('circle', { cx: P.sx(t), cy: P.sy(Math.max(-3, Math.min(10, u[t][k]))), r: 5, style: 'fill:var(--' + kl + ')' }, P.s);
      });
      const nu2 = u[t];
      $('#cb-stand').textContent = t < N ? 'Kwartaal ' + (t + 1) + ' van ' + N : 'Vier jaar voorbij';
      $('#cb-stand2').textContent = 'Inflatie ' + nl(nu2.infl, 1) + '% · groei ' + nl(nu2.groei, 1) + '%' + (nu2.groei < 0 ? ' (krimp)' : '');
      $('#cb-verder').disabled = t >= N;
      slider.disabled = t >= N;
      const m = $('#cb-msg');
      if (t < N) { m.textContent = ''; m.className = 'melding'; return; }
      const goed = nu2.infl >= 1.5 && nu2.infl <= 2.5, rec = recessie(u);
      m.className = 'melding ' + (goed && !rec ? 'goed' : 'fout');
      m.textContent = goed && !rec ? 'Gelukt: de inflatie is terug bij ' + nl(nu2.infl, 1) + '%, zonder recessie. Dat heet een zachte landing.'
        : goed ? 'De inflatie is terug bij ' + nl(nu2.infl, 1) + '%, maar onderweg kromp de economie minstens twee kwartalen op rij: een recessie. Probeer iets minder hard te remmen.'
        : nu2.infl > 2.5 ? 'De inflatie staat nog op ' + nl(nu2.infl, 1) + '%. Je hebt te weinig of te kort geremd.' + (rec ? ' En onderweg was er ook nog een recessie.' : '')
        : 'De inflatie is doorgeschoten naar ' + nl(nu2.infl, 1) + '%. Je remde te lang: de vertraging zorgde dat de rente bleef doorwerken.' + (rec ? ' Onderweg was er ook een recessie.' : '');
    }
    slider.addEventListener('input', teken);
    $('#cb-verder').addEventListener('click', () => { if (rente.length < N) { rente.push(+slider.value); teken(); } });
    $('#cb-opnieuw').addEventListener('click', () => { rente = []; slider.value = 0; teken(); });
    teken();
    return { redraw: teken };
  });

  /* ------- hoofdstuk 5: de balans van een bank ------- */
  lab('banken', () => {
    const box = $('#bal-plot'), MIN = 0.08, HYP = 200;
    let b;
    const reset = () => { b = { lening: 600, kas: 200, tegoed: 680, eigen: 120 }; };
    const buffer = x => x.eigen / x.lening;
    function teken(melding, soort) {
      box.textContent = '';
      const W = smal() ? 400 : 560, H = 330, top = 1800, sch = (H - 60) / top, voet = H - 30;
      const s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'plot', role: 'img', 'aria-label': 'De balans van de bank als twee staven: links leningen en kas, rechts tegoeden van klanten en eigen vermogen.' }, box);
      const kol = smal() ? [[40, 150], [220, 150]] : [[70, 180], [310, 180]];
      const blok = (x, w, y0, bedrag, kleur, naam) => {
        const hgt = bedrag * sch;
        if (hgt <= 0) return y0;
        svg('rect', { x, y: y0 - hgt, width: w, height: hgt, style: 'fill:' + kleur, stroke: 'var(--ink)', 'stroke-width': 1.5 }, s);
        const tk = kleur === 'var(--marker)' ? 'fill:var(--on-marker);' : '';
        if (hgt > 30) {
          svg('text', { x: x + w / 2, y: y0 - hgt / 2 - 2, 'text-anchor': 'middle', class: 'lbl', style: tk, text: naam }, s);
          svg('text', { x: x + w / 2, y: y0 - hgt / 2 + 14, 'text-anchor': 'middle', style: tk, text: euro(bedrag * 1000) }, s);
        } else svg('text', { x: x + w / 2, y: y0 - hgt / 2 + 4, 'text-anchor': 'middle', style: tk + '--fs:11px', text: (smal() ? naam.split(' ')[0] : naam) + ' ' + euro(bedrag * 1000) }, s);
        return y0 - hgt;
      };
      const [[xa, wa], [xb, wb]] = kol;
      let y = blok(xa, wa, voet, b.lening, 'var(--accent-soft)', 'leningen');
      blok(xa, wa, y, b.kas, 'var(--paper)', 'kas');
      y = blok(xb, wb, voet, b.tegoed, 'color-mix(in srgb, var(--b) 22%, var(--surface))', 'tegoeden klanten');
      if (b.eigen > 0) blok(xb, wb, y, b.eigen, 'var(--marker)', 'eigen vermogen');
      svg('text', { x: xa + wa / 2, y: voet + 20, 'text-anchor': 'middle', class: 'axl', text: 'bezittingen' }, s);
      svg('text', { x: xb + wb / 2, y: voet + 20, 'text-anchor': 'middle', class: 'axl', text: smal() ? 'schulden + eigen' : 'schulden + eigen vermogen' }, s);
      svg('line', { x1: 10, x2: W - 10, y1: voet, y2: voet, class: 's-ink', 'stroke-width': 1.5 }, s);
      $('#bal-geld').textContent = euro(b.tegoed * 1000);
      const bf = buffer(b);
      $('#bal-buffer').textContent = b.eigen > 0 ? nl(bf * 100, 1) + '%' : 'failliet';
      const m = $('#bal-msg'); m.textContent = melding || ''; m.className = 'melding' + (soort ? ' ' + soort : '');
      $('#bal-leen').disabled = b.eigen <= 0;
      $('#bal-los').disabled = b.eigen <= 0 || b.lening < HYP || b.tegoed < HYP;
      $('#bal-verlies').disabled = b.eigen <= 0 || b.lening < 100;
    }
    $('#bal-leen').addEventListener('click', () => {
      const na = { lening: b.lening + HYP, kas: b.kas, tegoed: b.tegoed + HYP, eigen: b.eigen };
      if (buffer(na) < MIN) { teken('Geweigerd: met deze lening erbij zakt de buffer naar ' + nl(buffer(na) * 100, 1) + '%, onder de 8% die de toezichthouder eist. De bank moet eerst meer eigen vermogen ophalen of minder lenen.', 'fout'); return; }
      b = na; teken('Er staat € 200.000 nieuw geld op een rekening. Links staat er een lening van dezelfde grootte tegenover.', 'goed');
    });
    $('#bal-los').addEventListener('click', () => { b.lening -= HYP; b.tegoed -= HYP; teken('De klant betaalt met geld van zijn rekening. Lening en tegoed verdwijnen allebei: er is € 200.000 minder geld.', 'goed'); });
    $('#bal-verlies').addEventListener('click', () => {
      b.lening -= 100; b.eigen -= 100;
      if (b.eigen <= 0) teken('Het eigen vermogen is op. De bank kan haar klanten niet meer volledig terugbetalen: ze is failliet. Nu moet het depositogarantiestelsel bijspringen.', 'fout');
      else teken('Een lening van € 100.000 wordt niet terugbetaald. De tegoeden van klanten blijven staan, dus het verlies gaat van het eigen vermogen af.', 'fout');
    });
    const knop = h('button', { class: 'btn', type: 'button', text: 'Begin opnieuw' });
    knop.addEventListener('click', () => { reset(); teken(); });
    $('#bal-verlies').parentNode.appendChild(knop);
    reset(); teken();
    return { redraw: () => teken() };
  });

  /* ------- hoofdstuk 5: een gerucht en een bankrun ------- */
  lab('banken', () => {
    const N = 100, KAS = 15, GROOT = [7, 23, 41, 58, 86]; // vijf klanten met meer dan € 100.000
    let garantie = 0, zaad = 3, timer = null;
    const W = smal() ? 340 : 560, H = smal() ? 300 : 220;
    const s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'plot', role: 'img', 'aria-label': 'Honderd klanten als stippen. Rood betekent: haalt zijn geld weg.' }, $('#run-plot'));
    const kol = smal() ? 10 : 20, dx = (W - 40) / kol, dy = smal() ? 26 : 34;
    const stip = [];
    for (let i = 0; i < N; i++) {
      const x = 20 + dx * (i % kol) + dx / 2, y = 20 + dy * Math.floor(i / kol) + 10;
      stip.push(svg(GROOT.includes(i) ? 'rect' : 'circle', GROOT.includes(i) ? { x: x - 8, y: y - 8, width: 16, height: 16, rx: 3 } : { cx: x, cy: y, r: 8 }, s));
    }
    const kasLijn = svg('text', { x: 20, y: H - 8, class: 'axl' }, s);
    let weg;
    function teken(dag) {
      stip.forEach((c, i) => c.setAttribute('class', weg[i] ? 'f-loss' : 'f-a'));
      const n = weg.filter(Boolean).length;
      $('#run-uit').textContent = n + ' van ' + N;
      $('#run-uit2').textContent = 'klanten hebben hun geld opgevraagd' + (dag ? ', na ' + dag + (dag === 1 ? ' dag' : ' dagen') : '') + '. De bank heeft ' + KAS + '% direct beschikbaar.';
      kasLijn.textContent = smal() ? 'vierkant: meer dan € 100.000' : 'vierkant: klant met meer dan € 100.000 · kas genoeg voor ' + KAS + ' klanten';
      return n;
    }
    function stop() { if (timer) clearInterval(timer); timer = null; $('#run-start').disabled = false; }
    function reset() { stop(); weg = Array(N).fill(false); teken(0); $('#run-msg').textContent = ''; }
    function draai() {
      reset();
      const r = rng(zaad++ * 7717);
      let dag = 0;
      $('#run-start').disabled = true;
      const stap = () => {
        dag++;
        const frac = weg.filter(Boolean).length / N;
        weg = weg.map((w, i) => {
          if (w) return true;
          const gevoelig = !garantie || GROOT.includes(i);
          const p = gevoelig ? 0.03 + 3 * frac : 0;
          return r() < p;
        });
        const n = teken(dag), m = $('#run-msg');
        if (n > KAS) { stop(); m.className = 'melding fout'; m.textContent = 'Dag ' + dag + ': ' + n + ' klanten willen hun geld, maar de bank heeft er maar genoeg voor ' + KAS + '. Ze moet leningen met verlies verkopen en valt om, alleen door angst.'; return true; }
        if (dag >= 10) { stop(); m.className = 'melding goed'; m.textContent = 'Na tien dagen is het gerucht uitgedoofd. ' + n + ' klanten haalden hun geld weg; de bank kon ze allemaal betalen.' + (garantie ? ' De gewone spaarders hadden geen reden om te rennen.' : ''); return true; }
        return false;
      };
      if (reduced()) { while (!stap()) { /* doorrekenen */ } return; }
      timer = setInterval(stap, 450);
    }
    seg($('#run-gar'), v => { garantie = +v; reset(); });
    $('#run-start').addEventListener('click', draai);
    reset();
    return { stop };
  });

  /* ------- hoofdstuk 6: een huis met geleend geld ------- */
  lab('crises', () => {
    const se = $('#hef-e'), sp = $('#hef-p'), box = $('#hef-plot'), PRIJS = 300000;
    function teken() {
      const e = +se.value / 100, p = +sp.value / 100;
      $('#hef-e-out').textContent = Math.round(e * 100) + '%';
      $('#hef-p-out').textContent = plusmin(p * 100) + '%';
      const lening = PRIJS * (1 - e), eigen0 = PRIJS * e, waarde = PRIJS * (1 + p), eigen1 = waarde - lening;
      box.textContent = '';
      const W = smal() ? 400 : 560, H = 300, voet = H - 34, top = 400000, sch = (voet - 16) / top;
      const s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'plot', role: 'img', 'aria-label': 'Twee staven: het huis bij aankoop en na de prijsverandering, verdeeld in lening en eigen geld.' }, box);
      const bw = smal() ? 120 : 150, xs = smal() ? [50, 230] : [90, 320];
      const staaf = (x, waarde, eigen, titel) => {
        const yl = voet - lening * sch;
        svg('rect', { x, y: yl, width: bw, height: lening * sch, style: 'fill:var(--accent-soft)', stroke: 'var(--ink)', 'stroke-width': 1.5 }, s);
        if (smal()) {
          svg('text', { x: x + bw / 2, y: yl + 20, 'text-anchor': 'middle', text: 'lening' }, s);
          svg('text', { x: x + bw / 2, y: yl + 36, 'text-anchor': 'middle', text: euro(lening) }, s);
        } else svg('text', { x: x + bw / 2, y: yl + 22, 'text-anchor': 'middle', text: 'lening ' + euro(lening) }, s);
        if (eigen > 0) {
          svg('rect', { x, y: yl - eigen * sch, width: bw, height: eigen * sch, style: 'fill:var(--marker)', stroke: 'var(--ink)', 'stroke-width': 1.5 }, s);
          if (eigen * sch > 18) svg('text', { x: x + bw / 2, y: yl - eigen * sch / 2 + 4, 'text-anchor': 'middle', style: 'fill:var(--on-marker)', text: euro(eigen) }, s);
          else svg('text', { x: x + bw + 6, y: yl - eigen * sch / 2 + 4, text: euro(eigen) }, s);
        } else if (eigen < 0) {
          const yw = voet - waarde * sch;
          svg('rect', { x, y: yl, width: bw, height: yw - yl, style: 'fill:var(--loss-soft)', stroke: 'var(--loss)', 'stroke-width': 2, 'stroke-dasharray': '5 3' }, s);
          svg('line', { x1: x - 8, x2: x + bw + 8, y1: yw, y2: yw, class: 's-loss', 'stroke-width': 2.5 }, s);
          svg('text', { x: x + bw / 2, y: yl - 8, 'text-anchor': 'middle', class: 'halo', style: 'fill:var(--loss);font-weight:600', text: 'onder water: ' + euro(-eigen) }, s);
        }
        svg('text', { x: x + bw / 2, y: voet + 20, 'text-anchor': 'middle', class: 'axl', text: titel }, s);
        svg('text', { x: x + bw / 2, y: voet - Math.max(waarde, lening) * sch - (eigen < 0 ? 26 : 8), 'text-anchor': 'middle', class: 'lbl', text: 'huis ' + euro(waarde) }, s);
      };
      svg('line', { x1: 10, x2: W - 10, y1: voet, y2: voet, class: 's-ink', 'stroke-width': 1.5 }, s);
      staaf(xs[0], PRIJS, eigen0, 'bij aankoop');
      staaf(xs[1], waarde, eigen1, 'na de verandering');
      const r = (eigen1 - eigen0) / eigen0;
      $('#hef-uit').textContent = plusmin(r * 100) + '%';
      $('#hef-uit2').textContent = 'op je eigen geld: van ' + euro(eigen0) + ' naar ' + euro(eigen1) + '. De huizenprijs veranderde ' + plusmin(p * 100) + '%: de hefboom is ' + nl(1 / e, e < 0.1 ? 0 : 1).replace(',0', '') + '.';
    }
    se.addEventListener('input', teken); sp.addEventListener('input', teken);
    teken();
    return { redraw: teken };
  });

  /* ------- hoofdstuk 6: de kettingreactie ------- */
  lab('crises', () => {
    const N = 20, BEREIK = [[40, 80], [8, 40], [4, 24]], IMPACT = 0.5, SCHOK = 5;
    let niv = 0, timer = null, daling = 0, weg = [];
    const eigen = () => Array.from({ length: N }, (x, i) => BEREIK[niv][0] + (BEREIK[niv][1] - BEREIK[niv][0]) * i / (N - 1));
    const W = smal() ? 400 : 560, H = 270, voet = 170;
    const s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'plot', role: 'img', 'aria-label': 'Twintig beleggers als staafjes naar hoeveel eigen geld ze inlegden, en een balk met hoe ver de prijs is gezakt.' }, $('#ket-plot'));
    const bw = (W - 40) / N;
    svg('text', { x: 20, y: 16, class: 'axl', text: 'eigen geld per belegger' }, s);
    const staaf = Array.from({ length: N }, (x, i) => svg('rect', { x: 20 + i * bw + 2, width: bw - 4, rx: 2 }, s));
    svg('line', { x1: 14, x2: W - 14, y1: voet, y2: voet, class: 's-ink', 'stroke-width': 1.5 }, s);
    svg('text', { x: 20, y: 206, class: 'axl', text: 'prijsdaling' }, s);
    svg('rect', { x: 20, y: 214, width: W - 40, height: 22, rx: 4, class: 'f-surface s-ink', 'stroke-width': 1.5 }, s);
    const balk = svg('rect', { x: 20, y: 214, height: 22, rx: 4, class: 'f-loss' }, s);
    [0, 10, 20, 30].forEach(v => { svg('text', { x: 20 + v / 30 * (W - 40), y: 254, 'text-anchor': v ? (v === 30 ? 'end' : 'middle') : 'start', class: 'axl', text: (v ? '−' : '') + v + '%' }, s); });
    const lo = svg('text', { 'text-anchor': 'middle', class: 'axl' }, s), hi = svg('text', { 'text-anchor': 'middle', class: 'axl' }, s);
    function teken() {
      const e = eigen();
      [[lo, 0], [hi, N - 1]].forEach(([t, i]) => { t.setAttribute('x', 20 + i * bw + bw / 2); t.setAttribute('y', voet - e[i] / 80 * (voet - 28) - 6); t.textContent = Math.round(e[i]) + '%'; });
      staaf.forEach((r, i) => { const hg = e[i] / 80 * (voet - 28); r.setAttribute('y', voet - hg); r.setAttribute('height', hg); r.setAttribute('class', weg[i] ? 'f-loss' : 'f-a'); });
      balk.setAttribute('width', Math.min(30, daling) / 30 * (W - 40));
      const n = weg.filter(Boolean).length;
      $('#ket-uit').textContent = daling ? '−' + nl(daling, 1).replace(',0', '') + '%' : '0%';
      $('#ket-uit2').textContent = daling ? 'prijsdaling. ' + n + (n === 1 ? ' belegger moest' : ' beleggers moesten') + ' gedwongen verkopen.' : 'De prijs is nog niet gezakt.';
    }
    function stop() { if (timer) clearInterval(timer); timer = null; $('#ket-start').disabled = false; }
    function reset() { stop(); daling = 0; weg = Array(N).fill(false); teken(); }
    function draai() {
      reset(); daling = SCHOK; teken();
      $('#ket-start').disabled = true;
      const stap = () => {
        const e = eigen(); let nieuw = 0;
        weg = weg.map((w, i) => { if (!w && daling >= e[i] / 2) { nieuw++; return true; } return w; });
        daling += nieuw * IMPACT;
        teken();
        if (!nieuw) { stop(); return true; }
        return false;
      };
      if (reduced()) { while (!stap()) { /* doorrekenen */ } return; }
      timer = setInterval(stap, 600);
    }
    seg($('#ket-niv'), v => { niv = +v; reset(); });
    $('#ket-start').addEventListener('click', draai);
    reset();
    return { stop };
  });
})();
