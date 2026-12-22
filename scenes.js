/* De scènes van Economie vanaf de basis. Elk deeltje is een munt.
   Kleurnummers: 0 oranje munt, 1 inkt, 2 wit (waar het om gaat), 3 diepblauw (achtergrond). Tekenvlak: 100 bij 100. */
(function () {
  'use strict';
  const { scene } = window.TONEEL, TAU = Math.PI * 2;

  /* zo ziet één munt eruit, en zo reageert hij op de muis: munten rollen opzij en draaien om */
  window.DEELTJE = {
    teken(g, d, kleur, grond, inkt) {
      const plat = Math.max(0.16, Math.abs(Math.cos(d.h)));
      g.fillStyle = kleur; g.beginPath(); g.ellipse(d.x, d.y, d.s * plat, d.s, 0, 0, TAU); g.fill();
      if (d.s < 7) return;
      const a = g.globalAlpha; g.globalAlpha = a * 0.5; g.strokeStyle = grond; g.lineWidth = Math.max(1, d.s * 0.14);
      g.beginPath(); g.ellipse(d.x, d.y, d.s * plat * 0.66, d.s * 0.66, 0, 0, TAU); g.stroke(); g.globalAlpha = a;
    },
    muis(d, m, u) {
      const dx = d.x - m.x, dy = d.y - m.y, a = Math.hypot(dx, dy) || 1, R = 24 * u;
      if (a > R) return;
      const k = Math.pow(1 - a / R, 2) * m.k;
      d.x += dx / a * k * 13 * u; d.y += dy / a * k * 13 * u; d.h += k * 5;
    }
  };

  /* 1 · munten gaan de kring rond */
  scene('geld', (K, r) => {
    const M = ['bakker', 'kapper', 'visser', 'boer', 'smid', 'wever'].map((w, i) => { const a = -1.5708 + i * TAU / 6; return { w, x: 50 + 36 * Math.cos(a), y: 47 + 36 * Math.sin(a) }; });
    const p = M.flatMap(m => K.schijf(m.x, m.y, 6.4, 24).map(([x, y]) => ({ x, y, s: 1.35, c: 1 })));
    for (let i = 0; i < 150; i++) p.push({ u: i / 150 * 6, j: (r() - 0.5) * 3, s: 1 + r() * 0.8, f: r() * 6, reis: true });
    p.push({ reis: true, u: 0, j: 0, s: 4.2, c: 2, f: 0, een: true });
    return {
      p, mv(d, q, t) {
        if (!q.reis) return;
        const T = (q.u + t * (q.een ? 0.5 : 0.22)) % 6, i = Math.floor(T), f = q.een ? K.zacht((T - i) * 1.35) : T - i, a = M[i], b = M[(i + 1) % 6];
        d.x = K.mix(a.x, b.x, f) + q.j; d.y = K.mix(a.y, b.y, f) + q.j - Math.sin(f * Math.PI) * (q.een ? 5 : 1.5); d.h = t * 1.6 + q.f;
      },
      lijn(pen) { M.forEach((m, i) => { const kant = Math.round((50 - m.x) / 30); pen.tekst(m.w, m.x + kant * 9.5, m.y + (kant ? 0 : i ? -10.5 : 10.5), 4.6, { lijn: kant < 0 ? 'right' : kant ? 'left' : 'center' }); }); }
    };
  });

  /* 2 · vraag en aanbod kruisen elkaar */
  scene('prijzen', K => {
    const vraag = x => 6 + 80 * Math.pow(x / 100, 0.72), aanbod = x => 92 - 82 * Math.pow(x / 100, 1.25);
    let kx = 0; for (let x = 0; x < 100; x += 0.05) if (vraag(x) < aanbod(x)) kx = x;
    const ky = vraag(kx), p = [];
    for (let i = 0; i < 120; i++) { const x = 4 + i / 119 * 92; p.push({ x, y: vraag(x), s: 1.15, c: 1 }, { x, y: aanbod(x), s: 1.15, c: 0 }); }
    K.schijf(0, 0, 6, 34).forEach(([x, y]) => p.push({ x, y, s: 1.3, c: 2, prijs: true }));
    for (let i = 0; i < 40; i++) p.push({ u: i / 40, s: 0.6, c: 3, streep: i % 2 });
    return {
      begin: 0, rust: 7, p, mv(d, q, t) {
        if (q.prijs) { const z = Math.exp(-(t % 8) * 0.55) * Math.cos((t % 8) * 2.6) * 26, y = ky - z; d.x = kx + q.x; d.y = y + q.y; }
        else if (q.streep != null) { if (q.streep) { d.x = kx; d.y = K.mix(ky + 8, 98, q.u); } else { d.x = K.mix(2, kx - 8, q.u); d.y = ky; } }
      },
      lijn(pen) { pen.tekst('vraag', 88, 88, 5.2); pen.tekst('aanbod', 86, 5, 5.2); }
    };
  });

  /* 3 · dezelfde euro, maar er waait steeds iets van af */
  scene('inflatie', (K, r) => ({
    begin: 0, rust: 5,
    p: K.glief('€', 340, 215).map(([x, y]) => ({ x: x - 8, y, s: 1.5, w: (100 - x) / 100 * 0.6 + r() * 0.4, vx: 25 + r() * 35, vy: (r() - 0.7) * 34, h: 0 })),
    mv(d, q, t) {
      const T = t % 12, k = T < 10.4 ? K.klem((T - 1.2 - q.w * 9) / 2.4, 0, 1) : 0, terug = T >= 10.4 ? K.zacht((T - 10.4) / 1.4) : 1;
      if (T >= 10.4 && 1.2 + q.w * 9 < 10.4) { d.o = terug; d.s *= terug; return; }
      d.x += q.vx * k * k * 1.3; d.y += q.vy * k; d.o = 1 - k; d.s *= 1 - k * 0.6; d.h = k * 7;
    }
  }));

  /* 4 · de thermostaat van de centrale bank */
  scene('rente', K => {
    const boog = (u, R) => { const a = Math.PI * (0.83 + u * 1.34); return [50 + R * Math.cos(a), 58 + R * Math.sin(a)]; };
    const stand = t => 0.5 + 0.36 * Math.sin(t * 0.55) + 0.05 * Math.sin(t * 1.9), p = [];
    [47, 43, 39].forEach((R, j) => { for (let i = 0; i < 72 - j * 5; i++) p.push({ u: i / (71 - j * 5), R, s: 1.45, c: 3, boog: true }); });
    for (let i = 0; i < 46; i++) p.push({ n: i / 45, s: 1.7 - i / 45 * 0.7, c: 1 });
    K.schijf(50, 58, 8, 40).forEach(([x, y]) => p.push({ x, y, s: 1.4, c: 1 }));
    return {
      p, mv(d, q, t) { const v = stand(t); if (q.boog) { [d.x, d.y] = boog(q.u, q.R); if (q.u <= v) d.c = 0; } else if (q.n != null) [d.x, d.y] = boog(v, 6 + q.n * 29); },
      lijn(pen, t) { pen.tekst('laag', 12, 93, 5.2); pen.tekst('hoog', 88, 93, 5.2); }
    };
  });

  /* 5 · een bank, en leningen die als nieuw geld naar buiten rollen */
  scene('banken', (K, r) => {
    const p = [];
    for (let j = 0; j < 7; j++) for (let i = 0; i <= j * 2; i++) p.push({ x: 50 + (i - j) * 5.6, y: 5 + j * 3.7, s: 1.6, c: 1 });
    [18, 39.3, 60.6, 82].forEach(x => K.raster(x - 2.7, 35, x + 2.7, 72, 3, 13).forEach(([a, y]) => p.push({ x: a, y, s: 1.45, c: 1 })));
    K.raster(9, 78, 91, 81.6, 26, 2).forEach(([x, y]) => p.push({ x, y, s: 1.5, c: 1 }));
    for (let i = 0; i < 94; i++) p.push({ u: i / 94, kant: i % 2 ? 1 : -1, j: r(), s: 1.5 + r() * 0.7, uit: true });
    return {
      p, mv(d, q, t) {
        if (!q.uit) return;
        const u = (q.u + t * 0.09) % 1, v = K.klem(u / 0.4, 0, 1), w = K.klem((u - 0.4) / 0.6, 0, 1);
        d.x = 50 + q.kant * (2 + q.j * 5 + w * 46); d.y = 44 + v * v * 48 - Math.abs(Math.sin(w * 9)) * 7 * (1 - w); d.o = Math.min(1, u * 9, (1 - u) * 7); d.h = w * 9 * q.kant; d.s = q.s * (0.5 + 0.5 * v);
      }
    };
  });

  /* 6 · de kettingreactie */
  scene('crises', K => {
    // elke steen leunt op de volgende: de hoek volgt uit de hoek van zijn buurman
    const n = 9, W = 2.6, V = 8, L = 34, p = [], hoek = new Array(n).fill(0);
    for (let k = 0; k < n; k++) K.raster(0, 0, W, L, 2, 13).forEach(([a, b]) => p.push({ k, a, b, s: 1.3, c: k ? 0 : 2 }));
    const raak = Math.asin((V - W) / L);
    let vorig = -1;
    function reken(t) {
      const T = t % 10, f = K.klem((T - 1) / 0.3, 0, n - 1 + 2.2), m = Math.min(n - 1, Math.floor(f)), terug = 1 - K.zacht((T - 8.4) / 1.2);
      hoek.fill(0);
      hoek[m] = m === n - 1 ? 1.5 * Math.pow(K.klem((f - m) / 2.2, 0, 1), 2) : raak * (f - m);
      for (let k = m - 1; k >= 0; k--) hoek[k] = Math.min(1.5, hoek[k + 1] + Math.asin(K.klem((V * Math.cos(hoek[k + 1]) - W) / L, -1, 1)));
      for (let k = 0; k < n; k++) hoek[k] *= terug;
    }
    return {
      begin: 0, rust: 2.6, p,
      mv(d, q, t) {
        if (t !== vorig) { reken(t); vorig = t; }
        const h = hoek[q.k], dx = q.a - W, dy = -q.b;
        d.x = 1 + q.k * V + W + dx * Math.cos(h) - dy * Math.sin(h); d.y = 74 + dx * Math.sin(h) + dy * Math.cos(h);
      },
      lijn(pen) { pen.lijn([[0, 77], [100, 77]], 0.9, 1); }
    };
  });

  /* 7 · een bedrijf in punten, en één punt is van jou */
  scene('aandeel', K => ({
    p: K.schijf(48, 52, 43, 350).map(([x, y]) => { const a = (Math.atan2(y - 52, x - 48) + TAU) % TAU, i = Math.floor(a / (TAU / 8)), m = (i + 0.5) * TAU / 8; return { x, y, s: 2, c: i === 6 ? 2 : 0, i, mx: Math.cos(m), my: Math.sin(m) }; }),
    mv(d, q, t) { const k = q.i === 6 ? 4 + 5 * K.zacht(Math.sin(t * 0.9) + 0.5) : 1.6; d.x += q.mx * k; d.y += q.my * k; if (q.i === 6) d.h = Math.max(0, Math.sin(t * 0.9 - 1) - 0.6) * 4; }
  }));

  /* 8 · de koers: elke kaars is een gevecht tussen kopers en verkopers */
  scene('koers', K => {
    const p = [], SLOT = [58, 46, 62, 74, 55, 40, 52, 34, 47, 28, 38]; let v = 70;
    for (let k = 0; k < 11; k++) {
      const n = SLOT[k], a = Math.min(v, n), b = Math.max(Math.max(v, n), a + 5), x = 5 + k * 9;
      K.raster(x - 2, a, x + 2, b, 3, Math.max(3, Math.round((b - a) / 2))).forEach(([q, y]) => p.push({ x: q, y, s: 1.2, c: n < v ? 0 : 1, k }));
      K.raster(x, a - 9, x, a - 2, 1, 4).concat(K.raster(x, b + 2, x, b + 8, 1, 4)).forEach(([q, y]) => p.push({ x: q, y, s: 0.75, c: n < v ? 0 : 1, k }));
      v = n;
    }
    for (let i = 0; i < 40; i++) p.push({ x: i / 39 * 100, y: v, s: 0.6, c: 2, slot: true });
    return { p, mv(d, q, t) { if (q.slot) d.y += Math.sin(t * 1.4) * 2.4; else d.y += Math.sin(t * 1.1 + q.k * 0.9) * (q.k === 10 ? 2.4 : 0.8); } };
  });

  /* 9 · vallende munten stapelen zich tot een berg van uitkomsten */
  scene('risico', (K, r) => {
    const p = [], n = 25;
    for (let k = 0; k < n; k++) { const z = (k - 12) / 4.9, h = Math.round(24 * Math.exp(-z * z / 2)); for (let j = 0; j < Math.max(1, h); j++) p.push({ x: 2 + k * 4, y: 96 - j * 3.7, s: 1.45, c: k < 7 ? 1 : k > 17 ? 2 : 0, w: j * 0.2 + r() * 0.8 }); }
    return { begin: 1, rust: 9, p, mv(d, q, t) { const T = t % 12, k = K.klem((T - q.w) / 0.7, 0, 1), weg = K.zacht((T - 11) / 0.9); d.y = K.mix(-6, q.y, k * k); d.o = Math.min(1, k * 4) * (1 - weg); } };
  });

  /* 10 · elk jaar groeit ook de groei */
  scene('rente-op-rente', K => {
    const p = [], n = 12, H = j => 3.2 * Math.pow(1.335, j);
    for (let k = 0; k < n; k++) { const m = Math.max(1, Math.round(H(k) / 3.3)); for (let j = 0; j < m; j++) [-1.75, 1.75].forEach((a, i) => p.push({ x: 5 + k * 8.2 + a, y: 96 - j * 3.3, s: 1.6, c: j < 1 ? 1 : 0, k, j })); }
    for (let i = 0; i < 90; i++) { const x = i / 89 * (n - 1); p.push({ x: 5 + x * 8.2, y: 91 - H(x), s: 0.7, c: 2, u: i / 89 * n }); }
    return { begin: 5, rust: 8, p, mv(d, q, t) { const T = (t % 11) * 1.75, op = 1 - K.zacht((t % 11 - 10) / 0.9); if (q.u != null) { d.o = (T > q.u ? 1 : 0) * op; return; } const k = K.klem((T - q.k - q.j * 0.03) * 1.6, 0, 1); d.o = k * op; d.y = q.y + (1 - K.uit(k)) * 14; } };
  });

  /* 11 · in een groot veld valt één tegenvaller nauwelijks op */
  scene('spreiden', (K, r) => ({
    p: K.raster(3, 3, 97, 97, 19, 18).map(([x, y]) => ({ x, y, s: 1.9, f: r() * 40, v: 0.75 + r() * 0.5 })),
    mv(d, q, t) { const k = (t * q.v + q.f) % 40; if (k < 3) { const e = Math.sin(k / 3 * Math.PI); d.c = 1; d.s = 1.9 * (1 - e * 0.75); d.y += e * 2; } else d.s = 1.75 + 0.25 * Math.sin(t * 0.9 + q.x / 14 + q.y / 20); }
  }));

  /* 12 · de emmer met een klein lek */
  scene('gedrag', (K, r) => {
    const p = [], rand = K.langs(96, [[14, 8], [24, 78], [76, 78], [86, 8]]);
    rand.forEach(([x, y]) => p.push({ x, y, s: 1.4, c: 1 }));
    for (let j = 0; j < 14; j++) { const y = 74 - j * 4, w = 24 + (74 - y) / 70 * 9.6, n = Math.floor(w * 2 / 4); for (let i = 0; i < n; i++) p.push({ x: 50 + (i - (n - 1) / 2) * 4, y, s: 1.75, c: 0, j }); }
    for (let i = 0; i < 26; i++) p.push({ u: i / 26, s: 1.3, c: 2, lek: true, j: r() });
    return {
      p, mv(d, q, t) {
        if (q.lek) { const u = (q.u + t * 0.22) % 1; d.x = 75 + u * 15 + q.j; d.y = 70 + u * u * 29; d.o = Math.min(1, u * 10, (1 - u) * 6); d.h = u * 8; return; }
        if (q.j == null) return;
        const peil = 13.5 - 4.5 * (0.5 - 0.5 * Math.cos(t * 0.35)); d.o = K.klem(peil - q.j + 1, 0, 1); d.y += Math.sin(t * 1.6 + q.x / 9) * 0.35;
      }
    };
  });

  /* 13 · digitaal: de kopie is precies het origineel */
  scene('digitaal-geld', K => ({
    p: K.schijf(0, 0, 21, 170).flatMap(([x, y], i) => [0, 1].map(k => ({ x, y, k, s: 1.6, c: k ? 2 : 0, r: Math.hypot(x, y) }))),
    mv(d, q, t) { const T = t % 8, s = K.zacht((T - 1) / 1.6) * (1 - K.zacht((T - 6.6) / 1.2)); d.x = 50 + (q.k ? 1 : -1) * 25 * s + q.x; d.y = 50 + (q.k ? 6 : -6) * s + q.y; if (q.r > 13.4 && q.r < 15.8) d.c = 1; },
    lijn(pen, t, dek) { const T = t % 8, s = K.zacht((T - 1.6) / 1.2) * (1 - K.zacht((T - 6.4) / 0.8)); dek(s); pen.tekst('origineel', 25, 74, 4.8); pen.tekst('kopie', 75, 86, 4.8); dek(1); }
  }));

  /* 14 · bladzijden die aan elkaar vastzitten */
  scene('blockchain', K => {
    const B = [[20, 18], [66, 32], [30, 60], [77, 80]], p = [];
    B.forEach(([x, y], k) => {
      K.langs(48, [[x - 15, y - 11], [x + 15, y - 11], [x + 15, y + 11], [x - 15, y + 11], [x - 15, y - 11]]).forEach(([a, b]) => p.push({ x: a, y: b, k, s: 1.35, c: 1 }));
      K.raster(x - 9, y - 4.5, x + 9, y + 4.5, 6, 3).forEach(([a, b], i) => p.push({ x: a, y: b, k, s: 1.4, c: i < 6 ? 2 : 0, cel: i }));
    });
    [[0, 1], [1, 2], [2, 3]].forEach(([a, b], k) => { const van = [B[a][0] + (B[b][0] > B[a][0] ? 17 : -17), B[a][1] + 5], naar = [B[b][0] + (B[b][0] > B[a][0] ? -17 : 17), B[b][1] - 5]; for (let i = 0; i < 26; i++) p.push({ van, naar, u: i / 26, k, s: 1, c: 0, schakel: true }); });
    const deint = (k, t) => Math.sin(t * 0.8 + k * 1.1) * 1.1;
    return { p, mv(d, q, t) { if (q.schakel) { const u = (q.u + t * 0.18) % 1; d.x = K.mix(q.van[0], q.naar[0], u); d.y = K.mix(q.van[1], q.naar[1], u) + K.mix(deint(q.k, t), deint(q.k + 1, t), u); } else d.y += deint(q.k, t); } };
  });

  /* 15 · proberen, proberen, proberen, en dan raak */
  scene('mining', (K, r) => {
    const p = K.raster(3, 3, 97, 97, 19, 18).map(([x, y], i) => ({ x, y, s: 1.5, i })), raak = 211;
    return {
      begin: 1, rust: 6.9, p, mv(d, q, t) {
        const T = t % 9, kop = T / 6.2 * (raak + 1), i = q.i; d.c = 3;
        if (i < kop && i !== raak) { d.c = 1; d.s = 1.5 + 1 * Math.exp(-(kop - i) * 0.16); d.h = Math.max(0, 1 - (kop - i) / 24) * 6; }
        if (i === raak && kop > raak) { const k = K.zacht((T - 6.1) / 0.6) * (1 - K.zacht((T - 8.4) / 0.5)); d.c = 0; d.s = 1.5 + 8 * k; }
        else if (kop > raak) { const g = p[raak], dx = q.x - g.x, dy = q.y - g.y, a = Math.hypot(dx, dy), k = K.zacht((T - 6.1) / 0.6) * (1 - K.zacht((T - 8.4) / 0.5)); if (a < 24) { d.x += dx / a * (24 - a) * 0.42 * k; d.y += dy / a * (24 - a) * 0.42 * k; } }
      }
    };
  });

  /* 16 · de sleutel die alleen jij hebt */
  scene('crypto-risico', K => {
    const p = [];
    for (let i = 0; i < 300 && p.length < 170; i++) { const a = i * 2.39996, d = 21 * Math.sqrt((i + 0.5) / 215); if (d > 9.5 && d < 21) p.push({ x: 24 + d * Math.cos(a), y: 46 + d * Math.sin(a), s: 1.45 }); }
    K.raster(47, 42.5, 96, 49.5, 17, 3).forEach(([x, y]) => p.push({ x, y, s: 1.45 }));
    K.raster(74, 53, 80, 63, 3, 4).concat(K.raster(88, 53, 94, 67, 3, 5)).forEach(([x, y]) => p.push({ x, y, s: 1.45 }));
    return { p, mv(d, q, t) { const h = Math.sin(t * 0.7) * 0.16, dx = q.x - 24, dy = q.y - 46; d.x = 24 + dx * Math.cos(h) - dy * Math.sin(h); d.y = 46 + dx * Math.sin(h) + dy * Math.cos(h); const g = (q.x + q.y * 0.4 - (t * 34) % 210); if (g > 0 && g < 10) d.c = 2; } };
  });

  /* 17 · rustig sparen, of met schokken beleggen */
  scene('sparen-beleggen', K => {
    // met flinke dalen: na jaren kun je tijdelijk onder de spaarder zitten
    const w = [82, 74, 78, 66, 60, 68, 55, 47, 52, 70, 86, 81, 72, 75, 61, 53, 58, 44, 36, 41, 57, 63, 49, 38, 30, 34, 22].map((y, i) => [2 + i * 3.7, y]);
    return {
      begin: 1, rust: 8.5, p: K.langs(200, w).map(([x, y], i) => ({ x, y, s: 1.35, c: 0, i })).concat(K.langs(110, [[2, 82], [98, 66]]).map(([x, y]) => ({ x, y, s: 1.35, c: 1 }))).concat([{ s: 4, c: 2, kop: 0 }, { s: 4, c: 2, kop: 1 }]),
      mv(d, q, t) {
        if (q.kop == null) return;
        const u = K.klem((t % 10) / 8.5, 0, 1), x = 2 + u * 96, i = Math.min(25, Math.floor((x - 2) / 3.7)); d.x = x;
        d.y = q.kop ? 82 - u * 16 : K.mix(w[i][1], w[i + 1][1], (x - w[i][0]) / 3.7); d.h = u * 22;
      },
      lijn(pen) { pen.tekst('sparen', 88, 76, 5.2); pen.tekst('beleggen', 84, 14, 5.2); }
    };
  });

  /* 18 · drie vakken, en het derde gaat over vermogen */
  scene('box3', K => {
    const p = K.glief('3', 130, 150).map(([x, y]) => ({ x: 50 + (x - 50) * 0.8, y: 54 + (y - 50) * 0.8, s: 1.5, c: 0 }));
    [[0, 0], [5, -5]].forEach(([a, b], j) => K.langs(78, j ? [[16, 9], [94, 9], [94, 87]] : [[8, 15], [88, 15], [88, 95], [8, 95], [8, 15]]).forEach(([x, y]) => p.push({ x, y, s: 1.35, c: j ? 3 : 1 })));
    K.langs(66, [[25, 3], [100, 3], [100, 80]]).forEach(([x, y]) => p.push({ x, y, s: 1.35, c: 3 }));
    return { p, mv(d, q, t) { if (q.c === 0) { const g = Math.sin(t * 1.3 - q.y / 14); d.s = 1.5 + g * 0.2; if (g > 0.96) d.c = 2; } } };
  });

  /* 19 · drie pijlers onder één dak */
  scene('pensioen', K => {
    const p = [];
    K.langs(74, [[4, 30], [50, 6], [96, 30], [4, 30]]).forEach(([x, y]) => p.push({ x, y, s: 1.5, c: 1 }));
    [18, 50, 82].forEach((x, k) => K.raster(x - 6, 37, x + 6, 82, 5, 17).forEach(([a, y]) => p.push({ x: a, y, s: 1.5, c: 0, k })));
    K.raster(4, 98.5, 96, 98.5, 30, 1).forEach(([x, y]) => p.push({ x, y, s: 1.4, c: 1 }));
    return {
      begin: 1, rust: 7, p, mv(d, q, t) { if (q.k == null) return; const T = (t % 10) - q.k * 1.1, k = K.klem((T * 40 - (82 - q.y)) / 8, 0, 1), eind = 1 - K.zacht((t % 10 - 9.2) / 0.7); d.o = k * eind; d.y = q.y + (1 - k) * 4; },
      lijn(pen) { pen.tekst('AOW', 18, 90.5, 5); pen.tekst('werk', 50, 90.5, 5); pen.tekst('zelf', 82, 90.5, 5); }
    };
  });

  /* 20 · een huis dat je in termijnen van de bank terugkoopt */
  scene('lenen', K => {
    const p = [];
    K.langs(64, [[2, 48], [50, 6], [98, 48]]).forEach(([x, y]) => p.push({ x, y, s: 1.6, c: 1 }));
    for (let j = 0; j < 14; j++) for (let i = 0; i < 20; i++) { const x = 14 + i * 3.79, y = 95 - j * 3.75; if (!(x > 42 && x < 58 && y > 68)) p.push({ x, y, s: 1.6, c: 3, u: j * 20 + i }); }
    return { begin: 5, rust: 8, p, mv(d, q, t) { if (q.u == null) return; const T = (t % 13) / 10 * 285; if (q.u < T) { d.c = 0; d.s = 1.6 + 0.9 * Math.exp(-(T - q.u) * 0.12); d.h = Math.max(0, 1 - (T - q.u) / 20) * 6; } if (t % 13 > 12.3) d.c = 3; } };
  });

  /* 21 · alle twintig ideeën op één route */
  scene('overzicht', (K, r) => {
    const pad = u => [50 + 41 * Math.sin(u * 12.4 + 0.4), 96 - u * 92];
    const p = Array.from({ length: 20 }, (_, i) => { const [x, y] = pad(i / 19); return { x, y, s: 3.3, c: 1, i }; });
    for (let i = 0; i < 300; i++) p.push({ u: i / 300, j: (r() - 0.5) * 1.6, s: 0.8, c: 3 });
    return { p, mv(d, q, t) { const T = t * 0.085 % 1.15; if (q.i != null) { if (q.i / 19 <= T) { d.c = 0; d.s = 3.3 + 1.8 * Math.exp(-(T - q.i / 19) * 22); } } else { const [x, y] = pad(q.u); d.x = x + q.j; d.y = y; if (q.u <= T) d.c = 0; } } };
  });
})();
