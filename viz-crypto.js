/* Labs deel 3: crypto en blockchain. */
(function () {
  'use strict';
  const { $, svg, rng, nl, euro, reduced, plot, lab, seg, smal } = ECO;

  // SHA-256 van een tekst (UTF-8), als 64 hexadecimale tekens
  const SHA_K = new Uint32Array([0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2]);
  const SHA_W = new Uint32Array(64), UTF8 = new TextEncoder();
  function sha256(tekst) {
    const b = UTF8.encode(tekst), n = b.length, blokken = ((n + 9 + 63) >> 6), m = new Uint8Array(blokken * 64);
    m.set(b); m[n] = 0x80;
    const bits = n * 8; m[m.length - 4] = bits >>> 24; m[m.length - 3] = bits >>> 16; m[m.length - 2] = bits >>> 8; m[m.length - 1] = bits; m[m.length - 5] = Math.floor(bits / 4294967296);
    let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a, h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    const W = SHA_W, ror = (x, r) => (x >>> r) | (x << (32 - r));
    for (let o = 0; o < m.length; o += 64) {
      for (let i = 0; i < 16; i++) W[i] = (m[o + 4 * i] << 24) | (m[o + 4 * i + 1] << 16) | (m[o + 4 * i + 2] << 8) | m[o + 4 * i + 3];
      for (let i = 16; i < 64; i++) {
        const a = W[i - 15], c = W[i - 2];
        W[i] = (W[i - 16] + (ror(a, 7) ^ ror(a, 18) ^ (a >>> 3)) + W[i - 7] + (ror(c, 17) ^ ror(c, 19) ^ (c >>> 10))) | 0;
      }
      let a = h0, bb = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (ror(e, 6) ^ ror(e, 11) ^ ror(e, 25)) + ((e & f) ^ (~e & g)) + SHA_K[i] + W[i]) | 0;
        const t2 = ((ror(a, 2) ^ ror(a, 13) ^ ror(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
      }
      h0 = (h0 + a) | 0; h1 = (h1 + bb) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0; h4 = (h4 + e) | 0; h5 = (h5 + f) | 0; h6 = (h6 + g) | 0; h7 = (h7 + h) | 0;
    }
    return [h0, h1, h2, h3, h4, h5, h6, h7].map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
  }
  window.ECO.sha256 = sha256;

  // ---------- 13. Digitaal geld: één munt, twee keer uitgeven ----------
  lab('digitaal-geld', () => {
    let modus = 'bestand', gestuurd = false, ronde = 1, raf = null, aankomst = null, tNu = 0;
    const msg = $('#dg-msg');
    const zeg = (t, kl) => { msg.className = 'melding' + (kl ? ' ' + kl : ''); msg.textContent = t; };
    const munt = (s, x, y) => { svg('circle', { cx: x, cy: y, r: 11, style: 'fill:var(--marker)', stroke: 'var(--ink)', 'stroke-width': 1.5 }, s); svg('text', { x, y: y + 4, 'text-anchor': 'middle', class: 'lbl', style: '--fs:11px', text: '1' }, s); };
    const pijl = (s, x1, y1, x2, y2, kleur, streep) => svg('path', { d: 'M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2, style: 'stroke:' + kleur, 'stroke-width': 2.5, 'stroke-dasharray': streep ? '6 4' : null, 'marker-end': 'url(#dg-pijl)', class: 'f-none' }, s);
    const defs = s => { const d = svg('defs', {}, s); const m = svg('marker', { id: 'dg-pijl', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, d); svg('path', { d: 'M0 0 L10 5 L0 10 z', class: 'f-ink' }, m); };

    // netwerk van tien computers op een ovaal, met buren en een paar dwarsverbindingen
    const NN = 10, RAND = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 0], [0, 3], [5, 8], [1, 4], [6, 9], [8, 1]];
    function bereken() {
      const r = rng(ronde * 7 + 3), w = RAND.map(() => 0.7 + r() * 1.1);
      const kortste = bron => {
        const d = Array(NN).fill(Infinity), klaar = Array(NN).fill(false); d[bron] = 0.4;
        for (let k = 0; k < NN; k++) {
          let u = -1; for (let i = 0; i < NN; i++) if (!klaar[i] && (u < 0 || d[i] < d[u])) u = i;
          klaar[u] = true;
          RAND.forEach(([a, b], j) => { const v = a === u ? b : b === u ? a : -1; if (v >= 0 && d[u] + w[j] < d[v]) d[v] = d[u] + w[j]; });
        }
        return d;
      };
      // Ana zit dichter bij de ene kant van het netwerk dan bij de andere; dat verschilt per ronde
      const bob = kortste(Math.floor(r() * 3)), carla = kortste(5 + Math.floor(r() * 3));
      aankomst = bob.map((b, i) => ({ b, c: carla[i], wie: b <= carla[i] ? 'b' : 'c' }));
    }

    function teken() {
      const box = $('#dg-plot'); box.textContent = '';
      const nauw = smal(), W = nauw ? 340 : 560, H = 290;
      const s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'plot', role: 'img', 'aria-label': modus === 'samen' ? 'Een netwerk van tien computers. Elke computer kleurt naar de betaling waarover hij het eerst hoorde.' : modus === 'bank' ? 'Het kasboek van de bank met de saldo’s van Ana, Bob en Carla.' : 'De portemonnees van Ana, Bob en Carla met hun munten.' }, box);
      defs(s);
      if (modus === 'bestand') {
        const pos = { Ana: [W / 2, 60], Bob: [W * 0.2, 220], Carla: [W * 0.8, 220] };
        const heeft = gestuurd ? { Ana: 1, Bob: 1, Carla: 1 } : { Ana: 1, Bob: 0, Carla: 0 };
        if (gestuurd) { pijl(s, W / 2 - 30, 85, W * 0.2 + 20, 190, 'var(--b)'); pijl(s, W / 2 + 30, 85, W * 0.8 - 20, 190, 'var(--a)'); }
        Object.entries(pos).forEach(([naam, [x, y]]) => {
          svg('rect', { x: x - 50, y: y - 32, width: 100, height: 64, rx: 10, style: 'fill:var(--surface)', stroke: 'var(--ink)', 'stroke-width': 1.5 }, s);
          svg('text', { x, y: y - 12, 'text-anchor': 'middle', class: 'lbl', text: naam }, s);
          if (heeft[naam]) munt(s, x, y + 12); else svg('text', { x, y: y + 16, 'text-anchor': 'middle', class: 'axl', text: 'leeg' }, s);
        });
        svg('text', { x: W / 2, y: H - 8, 'text-anchor': 'middle', class: 'axl', text: 'munten in omloop: ' + (gestuurd ? 3 : 1) }, s);
      } else if (modus === 'bank') {
        const x0 = nauw ? 20 : W / 2 - 150, bw = nauw ? 300 : 300;
        svg('rect', { x: x0, y: 20, width: bw, height: 170, rx: 10, style: 'fill:var(--surface)', stroke: 'var(--ink)', 'stroke-width': 1.5 }, s);
        svg('text', { x: x0 + bw / 2, y: 44, 'text-anchor': 'middle', class: 'lbl', text: 'Kasboek van de bank' }, s);
        const saldo = gestuurd ? [['Ana', 0], ['Bob', 1], ['Carla', 0]] : [['Ana', 1], ['Bob', 0], ['Carla', 0]];
        saldo.forEach(([n, v], i) => {
          const y = 80 + i * 36;
          svg('line', { x1: x0 + 16, x2: x0 + bw - 16, y1: y + 12, y2: y + 12, class: 'gr' }, s);
          svg('text', { x: x0 + 24, y: y + 4, class: 'lbl', text: n }, s);
          svg('text', { x: x0 + bw - 24, y: y + 4, 'text-anchor': 'end', class: 'lbl', text: v + (v === 1 ? ' munt' : ' munten') }, s);
        });
        if (gestuurd) {
          svg('text', { x: x0 + 8, y: 222, class: 'lbl', style: 'fill:var(--good)', text: '✓ Ana → Bob: goedgekeurd' }, s);
          svg('text', { x: x0 + 8, y: 250, class: 'lbl', style: 'fill:var(--loss)', text: '✗ Ana → Carla: geweigerd, saldo is 0' }, s);
        }
        svg('text', { x: W / 2, y: H - 8, 'text-anchor': 'middle', class: 'axl', text: 'munten in omloop: 1' }, s);
      } else {
        const cx = W / 2, cy = 140, rx = nauw ? 140 : 230, ry = 105;
        const P = i => [cx + rx * Math.cos(Math.PI + i / NN * 2 * Math.PI), cy + ry * Math.sin(Math.PI + i / NN * 2 * Math.PI)];
        RAND.forEach(([a, b]) => { const [x1, y1] = P(a), [x2, y2] = P(b); svg('line', { x1, y1, x2, y2, class: 'gr', 'stroke-width': 1.5 }, s); });
        if (aankomst) {
          const bronB = aankomst.findIndex(a => a.b === 0.4), bronC = aankomst.findIndex(a => a.c === 0.4);
          [[bronB, 'var(--b)'], [bronC, 'var(--a)']].forEach(([i, k]) => { const [x, y] = P(i); const L = Math.hypot(x - cx, y - cy); svg('path', { d: 'M' + (cx + (x - cx) * 26 / L) + ' ' + (cy + (y - cy) * 26 / L) + ' L' + (x - (x - cx) * 22 / L) + ' ' + (y - (y - cy) * 22 / L), style: 'stroke:' + k, 'stroke-width': 2.5, 'stroke-dasharray': '6 4', 'marker-end': 'url(#dg-pijl)', class: 'f-none' }, s); });
        }
        svg('circle', { cx, cy, r: 24, style: 'fill:var(--surface)', stroke: 'var(--ink)', 'stroke-width': 1.5 }, s);
        svg('text', { x: cx, y: cy + 4, 'text-anchor': 'middle', class: 'lbl', text: 'Ana' }, s);
        let nb = 0, nc = 0;
        for (let i = 0; i < NN; i++) {
          const [x, y] = P(i), a = aankomst && aankomst[i], weet = a && Math.min(a.b, a.c) <= tNu;
          const kl = weet ? (a.wie === 'b' ? 'var(--b)' : 'var(--a)') : 'var(--surface)';
          if (weet) a.wie === 'b' ? nb++ : nc++;
          svg('circle', { cx: x, cy: y, r: 17, style: 'fill:' + kl, stroke: 'var(--ink)', 'stroke-width': 1.5 }, s);
          svg('text', { x, y: y + 4, 'text-anchor': 'middle', class: 'lbl', style: '--fs:13px;font-weight:600;fill:' + (weet ? 'var(--surface)' : 'var(--muted)'), text: weet ? (a.wie === 'b' ? 'B' : 'C') : '?' }, s);
        }
        svg('text', { x: 10, y: H - 8, class: 'axl', style: 'fill:var(--b)', text: (nauw ? 'Bob: ' : 'kasboek zegt Bob: ') + nb }, s);
        svg('text', { x: W - 10, y: H - 8, 'text-anchor': 'end', class: 'axl', style: 'fill:var(--a)', text: (nauw ? 'Carla: ' : 'kasboek zegt Carla: ') + nc }, s);
      }
    }

    function speel() {
      const eind = Math.max(...aankomst.map(a => Math.min(a.b, a.c))) + 0.05;
      const klaar = () => {
        const nb = aankomst.filter(a => a.wie === 'b').length, nc = NN - nb;
        zeg(nb && nc ? nb + ' kasboeken zeggen dat de munt van Bob is, ' + nc + ' dat hij van Carla is. Welke klopt? Er is geen bank die het mag beslissen.' : 'Deze keer kwam één betaling overal eerst aan. Maar dat is geluk: klik op «Opnieuw» en probeer het nog eens.', nb && nc ? 'fout' : '');
      };
      if (reduced()) { tNu = eind; teken(); klaar(); return; }
      const t0 = performance.now();
      const frame = nu => { tNu = (nu - t0) / 900; teken(); if (tNu < eind) raf = requestAnimationFrame(frame); else { raf = null; klaar(); } };
      raf = requestAnimationFrame(frame);
    }
    const stop = () => { if (raf) cancelAnimationFrame(raf); raf = null; };
    function reset() { stop(); gestuurd = false; aankomst = null; tNu = 0; $('#dg-stuur').disabled = false; zeg(''); teken(); }

    $('#dg-stuur').addEventListener('click', () => {
      gestuurd = true; $('#dg-stuur').disabled = true;
      if (modus === 'bestand') { teken(); zeg('Dit lukt, en dat is het probleem. Ana stuurde een kopie naar Bob en een kopie naar Carla, en heeft er zelf ook nog een. Er zijn nu drie munten, terwijl er maar één was. Zo zou iedereen zelf geld kunnen maken.', 'fout'); }
      else if (modus === 'bank') { teken(); zeg('De bank zag dat Ana haar munt al aan Bob had gegeven en weigerde de tweede betaling. Dat werkt, zolang je de bank vertrouwt.', 'goed'); }
      else { bereken(); tNu = 0; speel(); }
    });
    $('#dg-reset').addEventListener('click', () => { ronde++; reset(); });
    seg($('#dg-modus'), v => { modus = v; reset(); });
    teken();
    return { redraw: teken, stop };
  });

  // ---------- 14. SHA-256 ----------
  lab('blockchain', () => {
    const inp = $('#hs-in'), uit = $('#hs-uit'), msg = $('#hs-msg');
    let laatste = null;   // de hash van vóór de laatste wijziging
    function toon(vorige) {
      const h = sha256(inp.value);
      uit.innerHTML = '<span class="lbl-k">SHA-256-hash (64 tekens)</span>' + [...h].map((c, i) => vorige && vorige[i] === c ? '<span class="zelfde">' + c + '</span>' : c).join('');
      msg.className = 'melding';
      msg.textContent = vorige ? 'Vergeleken met de hash hiervoor staan ' + [...h].filter((c, i) => vorige[i] === c).length + ' van de 64 tekens nog op dezelfde plek (geel). De rest is veranderd.'
        : 'Je tekst is ' + [...inp.value].length + ' tekens lang. De hash is altijd 64 tekens.';
      laatste = h;
    }
    inp.addEventListener('input', () => toon(laatste));
    toon(null);
    return {};
  });

  // ---------- 14. Knoeien in de ketting ----------
  lab('blockchain', () => {
    const BEGIN = ['Ana krijgt 10 munten\nCarla krijgt 10 munten', 'Carla betaalt Bob 5 munten', 'Ana betaalt Carla 2 munten', 'Bob betaalt Ana 3 munten'];
    let tekst = BEGIN.slice(), vorig = [];
    const box = $('#kt-keten'), msg = $('#kt-msg');
    const hashVan = i => sha256((i + 1) + '|' + vorig[i] + '|' + tekst[i]);
    const kort = h => h.slice(0, 10) + '…';
    function herreken() { vorig = []; for (let i = 0; i < 4; i++) vorig[i] = i ? hashVan(i - 1) : '0'.repeat(64); }
    function bouw() {
      box.textContent = '';
      tekst.forEach((t, i) => {
        const el = document.createElement('div'); el.className = 'blok';
        el.innerHTML = '<h3>Blok ' + (i + 1) + '</h3><div class="schakel"></div><div class="veld">vorige: <b class="v-vorig"></b></div>' +
          '<label class="veld" for="kt-t' + i + '">betalingen</label><textarea id="kt-t' + i + '" spellcheck="false"></textarea><div class="veld">hash: <b class="v-hash"></b></div>';
        el.querySelector('textarea').value = t;
        el.querySelector('textarea').addEventListener('input', e => { tekst[i] = e.target.value; ververs(true); });
        box.appendChild(el);
      });
      ververs(false);
    }
    function ververs(gewijzigd) {
      let kapot = false;
      [...box.children].forEach((el, i) => {
        const h = hashVan(i), link = i === 0 || vorig[i] === hashVan(i - 1);
        if (!link) kapot = true;
        el.classList.toggle('kapot', kapot);
        const sch = el.querySelector('.schakel');
        sch.className = 'schakel ' + (i === 0 ? '' : link && !kapot ? 'ok' : 'mis');
        sch.textContent = i === 0 ? 'eerste blok' : !link ? '✗ past niet bij blok ' + i : kapot ? 'bouwt voort op een blok dat niet klopt' : '✓ past bij blok ' + i;
        el.querySelector('.v-vorig').textContent = kort(vorig[i]);
        el.querySelector('.v-hash').textContent = kort(h);
      });
      if (gewijzigd) {
        if (kapot) { msg.className = 'melding fout'; msg.textContent = 'De ketting is gebroken. Het blok dat je veranderde heeft een nieuwe hash, maar het blok erna verwijst nog naar de oude. Iedereen die controleert, ziet dat er geknoeid is.'; }
        else { msg.className = 'melding'; msg.textContent = 'Alle blokken passen bij elkaar. Verander je alleen blok 4, dan valt dat hier niet op, want er komt geen blok meer na dat naar de oude hash verwijst.'; }
      }
    }
    $('#kt-herstel').addEventListener('click', () => {
      const t0 = performance.now(); herreken(); ververs(false); const ms = performance.now() - t0;
      msg.className = 'melding fout'; msg.textContent = 'Alle hashes opnieuw uitgerekend in ' + (ms < 1 ? 'minder dan een milliseconde' : nl(ms, 0) + ' milliseconden') + '. De ketting klopt weer, en je vervalsing is niet meer te zien. Daarom zorgt bitcoin ervoor dat het maken van een blok veel rekenwerk kost. Dat heet proof of work (hoofdstuk 15).';
    });
    $('#kt-reset').addEventListener('click', () => { tekst = BEGIN.slice(); herreken(); bouw(); msg.className = 'melding'; msg.textContent = ''; });
    herreken(); bouw();
    return {};
  });

  // ---------- 15. Zoek de nonce ----------
  lab('mining', () => {
    const KOP = 'Blok 5 | vorige: 0000a3f29c… | Ana betaalt Bob 2 munten | nonce: ';
    const sd = $('#mn-d'), blok = $('#mn-blok'), uit = $('#mn-uit'), msg = $('#mn-msg'), knop = $('#mn-start'), check = $('#mn-check');
    let raf = null, nonce = 0, pogingen = 0, t0 = 0, gevonden = null;
    const zeg = (t, kl) => { msg.className = 'melding' + (kl ? ' ' + kl : ''); msg.textContent = t; };
    const D = () => +sd.value;
    const toonBlok = n => { blok.innerHTML = '<span class="lbl-k">Het blok</span>' + KOP.replace(/&/g, '&amp;') + '<b>' + n + '</b>'; };
    const toonHash = (h, d) => {
      let nul = 0; while (nul < h.length && h[nul] === '0') nul++;
      uit.innerHTML = '<span class="lbl-k">Hash</span><span class="' + (nul >= d ? 'nonce-ok' : '') + '" style="font-weight:600">' + h.slice(0, nul) + '</span>' + h.slice(nul);
    };
    function stop() { if (raf) cancelAnimationFrame(raf); raf = null; knop.textContent = 'Zoek de nonce'; }
    function frame() {
      const d = D(), doel = '0'.repeat(d), eind = performance.now() + 24;
      let h;
      do { h = sha256(KOP + nonce); pogingen++; if (h.startsWith(doel)) break; nonce++; } while (performance.now() < eind);
      toonBlok(nonce); toonHash(h, d);
      const sec = (performance.now() - t0) / 1000;
      if (h.startsWith(doel)) {
        gevonden = { nonce, d }; stop(); check.disabled = false;
        zeg('Gevonden! Nonce ' + nonce.toLocaleString('nl-NL') + ' geeft een hash met ' + d + (d === 1 ? ' nul' : ' nullen') + ' vooraan. Dat kostte ' + pogingen.toLocaleString('nl-NL') + ' pogingen in ' + nl(sec, 1) + ' seconde. Gemiddeld verwacht je er ' + Math.pow(16, d).toLocaleString('nl-NL') + '.', 'goed');
        return;
      }
      msg.className = 'melding'; msg.textContent = pogingen.toLocaleString('nl-NL') + ' pogingen… (gemiddeld nodig: ' + Math.pow(16, d).toLocaleString('nl-NL') + ')';
      raf = requestAnimationFrame(frame);
    }
    knop.addEventListener('click', () => {
      if (raf) { stop(); zeg('Gestopt na ' + pogingen.toLocaleString('nl-NL') + ' pogingen.'); return; }
      nonce = 0; pogingen = 0; gevonden = null; check.disabled = true; t0 = performance.now();
      knop.textContent = 'Stop'; raf = requestAnimationFrame(frame);
    });
    check.addEventListener('click', () => {
      if (!gevonden) return;
      const t = performance.now(), h = sha256(KOP + gevonden.nonce), ms = performance.now() - t;
      toonHash(h, gevonden.d);
      zeg('Gecontroleerd met één hash, in ' + (ms < 1 ? 'minder dan een milliseconde' : nl(ms, 1) + ' milliseconde') + ': de hash begint met ' + gevonden.d + (gevonden.d === 1 ? ' nul' : ' nullen') + ', dus het blok klopt. Het zoeken kostte veel pogingen, maar het controleren kost er maar één.', 'goed');
    });
    sd.addEventListener('input', () => {
      $('#mn-d-out').textContent = sd.value;
      if (D() >= 6) zeg('Zes nullen: gemiddeld ' + Math.pow(16, 6).toLocaleString('nl-NL') + ' pogingen. Dat kan in je browser een minuut duren.');
    });
    toonBlok(0); toonHash(sha256(KOP + 0), D());
    return { stop };
  });

  // ---------- 15. De race van de aanvaller ----------
  lab('mining', () => {
    const sq = $('#rc-q'), sz = $('#rc-z'), msg = $('#rc-msg'), knop = $('#rc-start');
    let eerlijk = 0, vals = 0, timer = null, ronde = 0, r = rng(5), geschiedenis = [];
    const zeg = (t, kl) => { msg.className = 'melding' + (kl ? ' ' + kl : ''); msg.textContent = t; };
    const kans = () => { const q = +sq.value / 100, p = 1 - q, z = +sz.value; return q >= p ? 1 : Math.pow(q / p, z + 1); };
    function teken() {
      $('#rc-q-out').textContent = sq.value + '%'; $('#rc-z-out').textContent = sz.value;
      const k = kans();
      $('#rc-kans').textContent = k >= 1 ? 'zeker' : k < 0.0001 ? '< 0,01%' : nl(k * 100, k < 0.01 ? 2 : 1) + '%';
      $('#rc-kans2').textContent = 'kans dat de aanvaller de eerlijke ketting ooit inhaalt';
      const box = $('#rc-plot'); box.textContent = '';
      const z = +sz.value, top = z + 13, X = Math.max(150, Math.ceil((geschiedenis.length - 1) / 50) * 50);
      const P = plot(box, { W: smal() ? 400 : 560, H: 240, xmin: 0, xmax: X, ymin: -2, ymax: top, xt: [0, 50, 100, 150, 200, 250, 300, 350, 400].filter(v => v <= X), yt: [0, z, z + 12], xl: 'nieuwe blokken sinds de start', yl: 'achterstand', label: 'De achterstand van de aanvaller per nieuw blok. Onder de nullijn heeft hij gewonnen.', m: { l: 48 } });
      svg('rect', { x: P.sx(0), y: P.sy(0), width: P.sx(X) - P.sx(0), height: P.sy(-2) - P.sy(0), style: 'fill:var(--loss)', opacity: 0.15 }, P.s);
      svg('text', { x: P.sx(X) - 4, y: P.sy(-1) + 4, 'text-anchor': 'end', class: 'axl', style: 'fill:var(--loss)', text: 'aanvaller voor: hij wint' }, P.s);
      svg('line', { x1: P.sx(0), x2: P.sx(X), y1: P.sy(0), y2: P.sy(0), class: 's-ink', 'stroke-width': 1.5 }, P.s);
      if (geschiedenis.length > 1) svg('path', { d: geschiedenis.map((v, k) => (k ? 'L' : 'M') + P.sx(k).toFixed(1) + ' ' + P.sy(Math.min(v, top)).toFixed(1)).join(' '), class: 's-b f-none', 'stroke-width': 2.5 }, P.s);
      if (geschiedenis.length) { const k = geschiedenis.length - 1, v = geschiedenis[k]; const yv = P.sy(Math.min(v, top)); svg('circle', { cx: P.sx(k), cy: yv, r: 5, style: 'fill:var(--b)', stroke: 'var(--ink)', 'stroke-width': 1.5 }, P.s); svg('text', { x: P.sx(k) + (k > X * 0.75 ? -9 : 9), y: v > top - 3 ? yv + 18 : yv - 9, 'text-anchor': k > X * 0.75 ? 'end' : 'start', class: 'lbl halo', text: v > 0 ? v + ' achter' : v === 0 ? 'gelijk' : 'voor!' }, P.s); }
    }
    function stop() { if (timer) clearInterval(timer); timer = null; knop.disabled = false; }
    knop.addEventListener('click', () => {
      stop(); ronde++; r = rng(5 + ronde * 13);
      eerlijk = +sz.value; vals = 0; geschiedenis = [eerlijk]; knop.disabled = true; zeg('De race loopt…'); teken();
      const q = +sq.value / 100;
      timer = setInterval(() => {
        if (r() < q) vals++; else eerlijk++;
        geschiedenis.push(eerlijk - vals);
        teken();
        if (vals > eerlijk) { stop(); zeg('De aanvaller heeft de eerlijke ketting ingehaald na ' + (eerlijk + vals - +sz.value) + ' nieuwe blokken. Iedereen stapt over op zijn ketting, en de betaling is teruggedraaid.', 'fout'); }
        else if (q < 0.5 && eerlijk - vals >= +sz.value + 12) { stop(); zeg('De aanvaller staat nu ' + (eerlijk - vals) + ' blokken achter en geeft op. De kans dat hij dit nog inhaalt, is heel klein.', 'goed'); }
        else if (eerlijk + vals - +sz.value >= (q < 0.5 ? 150 : 400)) { stop(); zeg('Na ' + (q < 0.5 ? 150 : 400) + ' blokken staat de aanvaller ' + (eerlijk - vals) + (q < 0.5 ? ' blokken achter. Hij geeft op.' : ' blokken achter. De race stopt hier, maar op den duur zou hij toch inhalen.'), q < 0.5 ? 'goed' : ''); }
      }, reduced() ? 15 : 60);
    });
    [sq, sz].forEach(x => x.addEventListener('input', () => { stop(); eerlijk = 0; vals = 0; geschiedenis = []; zeg(''); teken(); }));
    teken();
    return { redraw: teken, stop };
  });

  // ---------- 16. Rode vlaggen ----------
  lab('crypto-risico', () => {
    const SIT = [
      ['Een bericht op Instagram: «Stuur me 0,1 bitcoin en je krijgt er binnen een uur 0,2 terug. Alleen vandaag!»', true, 'Niemand verdubbelt zomaar je geld. Haast («alleen vandaag») is een klassieke truc, en wat je stuurt, zie je nooit meer terug.'],
      ['Een mail van «je cryptoplatform»: je account wordt geblokkeerd, tenzij je via deze link je herstelzin van 12 woorden invult.', true, 'Met je herstelzin kan iemand al je munten meenemen. Een echte aanbieder vraagt er nooit om, ook niet als er echt iets mis is.'],
      ['Een advertentie met een bekende Nederlander: «Met dit nieuwe handelsplatform verdien ik € 5.000 per week.»', true, 'Nepadvertenties met bekende mensen zijn een van de meest gebruikte trucs. Die mensen weten er meestal niets van.'],
      ['Een platform belooft een vast rendement van 3% per week op je crypto.', true, '3% per week is meer dan 300% per jaar. Hoog rendement zonder risico bestaat niet (hoofdstuk 9). Vaak worden oude klanten betaald met het geld van nieuwe: een piramidespel.'],
      ['Iemand die je via een datingapp leerde kennen, vertelt hoeveel hij verdient met een handelsapp en helpt je een account te openen.', true, 'Dit heet datingfraude. De oplichter wint eerst weken of maanden je vertrouwen en begint dan pas over geld. De app is nep: je ziet winst op een scherm, maar opnemen lukt nooit.'],
      ['Je koopt bitcoin bij een aanbieder die in het register van de AFM staat. Bij het inloggen vraagt de app om een extra code, die je op je telefoon opzoekt in een aparte beveiligingsapp.', false, 'Een vergunning en een extra inlogcode zijn goede tekenen. Let wel op dat je de echte app gebruikt. En de koers kan nog steeds hard dalen.'],
      ['Een cryptoplatform vraagt bij het aanmelden om een kopie van je paspoort.', false, 'Aanbieders met een vergunning moeten weten wie hun klanten zijn, volgens de regels tegen witwassen. Controleer wel of je op de echte website zit.'],
      ['Een onbekende munt is deze week 400% gestegen. In een groep op de chatapp Telegram roept iedereen dat je nu moet instappen, voordat het te laat is.', true, 'Dit lijkt op een «pump and dump», oppompen en dumpen: een groep jaagt de koers op en verkoopt dan alles aan de mensen die als laatste instappen. Daarna keldert de koers. Groepsdruk en haast zijn rode vlaggen.']
    ];
    const lijst = $('#rv-lijst'), msg = $('#rv-msg'), antwoord = Array(SIT.length).fill(null);
    SIT.forEach(([tekst, oplichting, uitleg], i) => {
      const el = document.createElement('div'); el.className = 'vlag';
      el.innerHTML = '<p></p><div class="knoppen"><button type="button" class="btn">Oplichting</button><button type="button" class="btn">Kan kloppen</button></div><div class="uitleg" hidden></div>';
      el.querySelector('p').textContent = tekst;
      const [kn1, kn2] = el.querySelectorAll('button'), ui = el.querySelector('.uitleg');
      const kies = keuze => {
        if (antwoord[i] !== null) return;
        const goed = keuze === oplichting; antwoord[i] = goed;
        el.classList.add(goed ? 'goed' : 'fout');
        ui.hidden = false; ui.innerHTML = '<b></b><span></span>';
        ui.querySelector('b').textContent = (goed ? 'Goed: ' : 'Niet goed: ') + (oplichting ? 'oplichting.' : 'dit kan kloppen.');
        ui.querySelector('span').textContent = uitleg;
        kn1.disabled = kn2.disabled = true;
        kn1.setAttribute('aria-pressed', keuze); kn2.setAttribute('aria-pressed', !keuze);
        const klaar = antwoord.filter(a => a !== null).length, score = antwoord.filter(a => a).length;
        msg.className = 'melding' + (klaar === SIT.length ? (score >= 7 ? ' goed' : '') : '');
        msg.textContent = klaar === SIT.length ? 'Klaar: ' + score + ' van de ' + SIT.length + ' goed. De rode vlaggen komen steeds terug: haast, zeker rendement, iemand die je net kent, en elke vraag naar je herstelzin.' : klaar + ' van de ' + SIT.length + ' beoordeeld, ' + score + ' goed.';
      };
      kn1.addEventListener('click', () => kies(true)); kn2.addEventListener('click', () => kies(false));
      lijst.appendChild(el);
    });
    return {};
  });
})();
