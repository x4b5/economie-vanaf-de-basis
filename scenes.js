/* De platen van Economie vanaf de basis: per hoofdstuk één gearceerde doorsnede in een vlak van 640 bij 440.
   teken(v, t) geeft de tekening bij stand v van de schuif (0 tot 1) en tijd t; plek(v, t) zegt waar de cijfers staan:
   [x en y van het cijfer, x en y van het onderdeel]. delen zijn de namen en de uitleg bij die cijfers.
   knop.proef = [vraag, patroon, uitleg]: gelukt als de tekst bij de stand aan het patroon voldoet. */
(function () {
  'use strict';
  const { scene, klem, zacht, mix } = window.TONEEL, { pad, vak, rond, doos, dobbel } = window.Plaat;
  const ACC = 'var(--accent)', PAP = 'var(--papier)', DIEP = 'var(--papier-diep)', INKT = 'var(--inkt)';
  const LICHT = 'url(#ets-licht)', HALF = 'url(#ets-half)', DONKER = 'url(#ets-diep)', VLAK = 'url(#ets-vlak)', STEEN = 'url(#ets-steen)', AARDE = 'url(#ets-aarde)', EA = 'url(#ets-accent)';
  const TAU = Math.PI * 2, f = x => +x.toFixed(1), reeks = (n, g) => Array.from({ length: Math.max(0, n) }, (_, i) => g(i)).join('');
  const lijn = (d, dik, extra) => pad(d, 'none', dik || 1, extra);
  const stippel = (d, dik) => lijn(d, dik || 1.2, 'stroke-dasharray="5 4"');
  const groep = (x, y, s, draai) => `<g transform="translate(${f(x)} ${f(y)})${draai ? ` rotate(${f(draai)})` : ''}">${s}</g>`;
  const schrift = (x, y, s, maat, extra) => `<text x="${x}" y="${y}" text-anchor="middle" style="font:700 ${maat || 20}px var(--titel)" ${extra || ''}>${s}</text>`;

  /* een munt van voren; plat maakt hem smaller, alsof hij draait */
  function munt(x, y, r, plat, vul) {
    const b = r * (plat == null ? 1 : Math.max(0.18, plat));
    return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(b)}" ry="${r}" fill="${vul || ACC}" stroke="var(--inkt)" stroke-width="1.2"/>` +
      (r > 5 ? `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(b * 0.68)}" ry="${f(r * 0.68)}" fill="none" stroke="${vul && vul !== ACC ? INKT : 'var(--op-accent)'}" stroke-width=".9"/>` : '');
  }
  /* een stapel munten van opzij: n munten van h hoog, met de voet op y */
  function stapel(x, y, n, rx, h, vul) {
    if (n <= 0) return '';
    const ry = rx * 0.3, H = n * h;
    return pad(`M${f(x - rx)} ${f(y)}v${f(-H)}h${2 * rx}v${f(H)}a${rx} ${f(ry)} 0 0 1 ${-2 * rx} 0Z`, vul || ACC, 1.2) +
      lijn(reeks(Math.ceil(n) - 1, i => `M${f(x - rx)} ${f(y - (i + 1) * h)}a${rx} ${f(ry)} 0 0 0 ${2 * rx} 0`), 0.9, vul && vul !== ACC ? '' : 'style="stroke:var(--papier)"') +
      `<ellipse cx="${f(x)}" cy="${f(y - H)}" rx="${rx}" ry="${f(ry)}" fill="var(--papier)" stroke="var(--inkt)" stroke-width="1.2"/>`;
  }
  /* een mens van opzij, hoogte ongeveer 62 maal s */
  const mens = (x, y, vul, s) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s || 1})">` +
    pad('M-6 0l1 -24h10l1 24M0 -22V0', PAP, 1.2) + pad('M-10 -22c-1 -14 1 -24 10 -24s11 10 10 24Z', vul || PAP, 1.3) + lijn('M4 -40l3 14l5 4', 1) +
    rond(0, -54, 7.5, PAP, 1.3) + pad('M-8 -55c0 -11 16 -11 16 -1c-5 -3 -11 -3 -16 1Z', DONKER, 1) + '</g>';
  const grond = (y, x1, x2) => vak(x1 || 0, y, (x2 || 640) - (x1 || 0), 440 - y, AARDE, 0) + lijn(`M${x1 || 0} ${y}H${x2 || 640}`, 1.8);
  /* een doorgesneden wand: dik en donker gearceerd */
  const wand = (x, y, b, h) => vak(x, y, b, h, HALF, 1.4);

  /* 1 · drie werkplaatsen, met eronder de buis waar het geld rondgaat */
  scene('geld', (() => {
    const lus = u => { // buis: rechthoek met ronde hoeken, u van 0 tot 1
      const x0 = 74, x1 = 566, y0 = 318, y1 = 392, r = (y1 - y0) / 2, L = x1 - x0 - 2 * r, B = Math.PI * r, T = 2 * L + 2 * B; let d = ((u % 1) + 1) % 1 * T;
      if (d < L) return [x0 + r + d, y0]; d -= L;
      if (d < B) { const a = d / r - Math.PI / 2; return [x1 - r + r * Math.cos(a), y0 + r + r * Math.sin(a)]; } d -= B;
      if (d < L) return [x1 - r - d, y1]; d -= L;
      const a = d / r + Math.PI / 2; return [x0 + r + r * Math.cos(a), y0 + r + r * Math.sin(a)];
    };
    const huis = (x, binnen) => pad(`M${x - 6} 118L${x + 88} 52L${x + 182} 118Z`, LICHT, 1.6) + pad(`M${x + 16} 112L${x + 88} 64L${x + 160} 112Z`, PAP, 1) + lijn(`M${x + 88} 64V112M${x + 52} 88V112M${x + 124} 88V112`, 0.9) +
      vak(x, 118, 176, 146, PAP, 1.6) + wand(x, 118, 11, 146) + wand(x + 165, 118, 11, 146) + wand(x, 112, 176, 8) + binnen(x);
    const vast = grond(272) + huis(24, x =>
      pad(`M${x + 24} 264v-62q0 -34 38 -34t38 34v62Z`, STEEN, 1.4) + pad(`M${x + 42} 250v-34q0 -18 20 -18t20 18v34Z`, DONKER, 1.2) + pad(`M${x + 48} 250q14 -30 28 0Z`, PAP, 1) + lijn(`M${x + 62} 168V120M${x + 52} 170V120`, 1) +
      vak(x + 104, 222, 58, 6, HALF, 1) + lijn(`M${x + 110} 228V264M${x + 156} 228V264`) + reeks(3, i => pad(`M${x + 107 + i * 18} 222q0 -13 8 -13t8 13Z`, LICHT, 1))) +
    huis(232, x =>
      vak(x + 22, 146, 46, 62, LICHT, 1.4) + lijn(`M${x + 28} 200l32 -46M${x + 40} 202l24 -34`, 0.8) + vak(x + 18, 214, 56, 5, HALF, 1) + lijn(`M${x + 24} 219V264M${x + 68} 219V264`) +
      pad(`M${x + 100} 232h42v-52h9v60h-51Z`, HALF, 1.3) + vak(x + 116, 240, 9, 18, PAP, 1.2) + pad(`M${x + 102} 264h38l-8 -7h-22Z`, HALF, 1.2) + mens(x + 118, 240, LICHT, 0.95) + lijn(`M${x + 82} 170l16 12M${x + 82} 182l16 -12`, 1.4) + rond(x + 79, 168, 3.5, PAP, 1.2) + rond(x + 79, 184, 3.5, PAP, 1.2)) +
    huis(440, x =>
      pad(`M${x + 24} 206h52l-5 58h-42Z`, LICHT, 1.4) + lijn(`M${x + 26} 222h48M${x + 28} 248h44`, 2) + reeks(3, i => pad(`M${x + 28 + i * 15} 206q4 -18 12 -18t8 18`, PAP, 1) + rond(x + 40 + i * 15, 194, 1, INKT, 0.5)) +
      lijn(`M${x + 88} 142H${x + 156}`, 1.6) + reeks(3, i => lijn(`M${x + 98 + i * 23} 142v10`) + pad(`M${x + 98 + i * 23} 152c11 10 11 32 0 44l-8 12h16l-8 -12c-11 -12 -11 -34 0 -44Z`, VLAK, 1.1) + rond(x + 98 + i * 23, 162, 1.4, INKT, 0.5)));
    const buis = (x, r) => `<rect x="${74 - r}" y="${318 - r}" width="${492 + 2 * r}" height="${74 + 2 * r}" rx="${37 + r}" fill="${PAP}" stroke="var(--inkt)" stroke-width="1.6"/>` + `<rect x="${74 + r}" y="${318 + r}" width="${492 - 2 * r}" height="${74 - 2 * r}" rx="${37 - r}" fill="${AARDE}" stroke="var(--inkt)" stroke-width="1.6"/>`;
    const kokers = [112, 320, 528].map(x => vak(x - 13, 264, 26, 42, PAP, 1.4) + vak(x - 20, 258, 40, 8, HALF, 1.2)).join('');
    const aantal = v => Math.round(v * 79) + 1;
    return {
      alt: 'Doorsnede van een dorp met een bakker, een kapper en een visser. Onder de vloer gaan munten door een buis van de een naar de ander.',
      knop: { proef: ['Laat de kring draaien met minder dan twintig munten.', /^(Eén|1?\d) munt/, 'De ruil gaat gewoon door. Een munt raakt niet op: wie hem krijgt, betaalt er de volgende mee.'],
        l: 'Munten in omloop', v: 0.6, lees: v => aantal(v) === 1 ? 'Eén munt gaat de kring rond' : aantal(v) + ' munten gaan de kring rond' },
      delen: [['de bakker', 'De bakker heeft brood en wil een knipbeurt. De kapper hoeft geen brood te willen, want de bakker betaalt met geld.'], ['de kapper', 'De kapper neemt het geld aan, omdat de visser het straks ook aanneemt.'], ['de visser', 'De visser verkoopt vis en koopt met dat geld brood. Zo is de kring rond.'], ['het geld', 'De munten gaan steeds door dezelfde kring. Er raakt er geen een op.']],
      loopt: true,
      teken(v, t) { const n = aantal(v); return vast + buis(0, 15) + kokers + reeks(n, i => { const u = i / n + t * 0.035, [x, y] = lus(u); return munt(x, y, 10, Math.abs(Math.cos(t * 1.3 + i))); }); },
      plek: () => [[40, 40, 78, 190], [248, 40, 340, 205], [600, 40, 500, 208], [320, 355, 320, 318]]
    };
  })());

  /* 2 · een ijskar: de prijs bepaalt de rij en de voorraad */
  scene('prijzen', (() => {
    const kopers = v => 1 + Math.round(8 * (1 - v)), ijs = v => 1 + Math.round(8 * v), prijs = v => '€ ' + (0.5 + v * 4).toFixed(2).replace('.', ',');
    const hoorn = (x, y) => pad(`M${x - 8} ${y}l8 30l8 -30Z`, LICHT, 1.1) + pad(`M${x - 10} ${y}c-3 -17 23 -17 20 0Z`, ACC, 1.2);
    const vast = grond(392) + pad('M362 96h238l22 34H340Z', PAP, 1.6) + reeks(6, i => pad(`M${362 + i * 39.7} 96h19.8l${-0.5 + i * 0.6} 34h-23Z`, HALF, 1)) + lijn('M340 130q11 14 23.5 0q11 14 23.5 0q11 14 23.5 0q11 14 23.5 0q11 14 23.5 0q11 14 23.5 0q11 14 23.5 0q11 14 23.5 0q11 14 23.5 0q11 14 23.5 0q11 14 23.5 0q11 14 23.5 0', 1.3) +
      vak(356, 136, 7, 80, PAP, 1.3) + vak(599, 136, 7, 80, HALF, 1.3) + vak(346, 214, 270, 12, HALF, 1.5) +
      vak(352, 226, 258, 128, HALF, 1.6) + vak(364, 238, 234, 104, PAP, 1.3) + lijn('M364 290H598', 1.6) +
      [404, 560].map(x => rond(x, 372, 27, PAP, 1.8) + rond(x, 372, 21, PAP, 1) + rond(x, 372, 5, HALF, 1.2) + lijn(reeks(8, i => { const a = i * TAU / 8; return `M${f(x + 5 * Math.cos(a))} ${f(372 + 5 * Math.sin(a))}L${f(x + 21 * Math.cos(a))} ${f(372 + 21 * Math.sin(a))}`; }), 1.1)).join('');
    return {
      alt: 'Opengewerkte ijskar. Links staat een rij kopers, in de koelbak liggen ijsjes. Bij een hogere prijs wordt de rij korter en ligt er meer ijs.',
      knop: { proef: ['Zet de prijs zo dat er te weinig is.', /^Te laag/, 'Meer mensen willen kopen dan er te koop is. Verkopers merken dat en verhogen de prijs.'],
        l: 'Prijs', v: 0.5, lees: v => kopers(v) === ijs(v) ? 'In evenwicht: evenveel vraag als aanbod' : ijs(v) > kopers(v) ? 'Te hoog: er blijft over' : 'Te laag: er is te weinig' },
      delen: [['de prijs', 'De prijs is het enige wat je hier verandert. Vraag en aanbod reageren er allebei op.'], ['de rij kopers', 'Hoe lager de prijs, hoe meer mensen een ijsje willen. Dat is de vraag.'], ['het ijs dat te koop is', 'Hoe hoger de prijs, hoe meer ijs de verkoper wil maken. Dat is het aanbod.'], ['het verschil', 'Een koper zonder ijsje is een tekort. Een ijsje zonder koper is een overschot. Alleen bij de evenwichtsprijs is er geen verschil.']],
      teken(v) {
        const k = kopers(v), n = ijs(v), over = Math.abs(k - n);
        return vast + reeks(k, i => mens(316 - i * 34, 392, i < n ? LICHT : DONKER, 1.7)) + reeks(n, i => hoorn(390 + (i % 5) * 46, i < 5 ? 256 : 308)) +
          vak(414, 150, 132, 46, PAP, 1.6) + lijn('M430 130V150M530 130V150', 1.2) + schrift(480, 182, prijs(v), 27) +
          (over ? stippel(k > n ? `M${f(316 - k * 34 + 16)} 268v-12H${f(316 - n * 34 + 16)}v12` : `M${f(378 + (k % 5) * 46)} 346v4H${n > 5 && k < 5 ? 594 : f(362 + ((n - 1) % 5 + 1) * 46)}v-4`, 1.6) : '');
      },
      plek(v) { const k = kopers(v), n = ijs(v); return [[584, 172, 546, 172], [30, 210, 316 - (k - 1) * 34, 300], [622, 262, 390 + (Math.min(n, 5) - 1) * 46 + 10, 262], k > n ? [190, 210, 316 - (k + n - 1) * 17, 256] : [480, 414, 480, 350]].slice(0, k === n ? 3 : 4); }
    };
  })());

  /* 3 · hetzelfde briefje, een steeds legere mand */
  scene('inflatie', (() => {
    const DING = [
      [170, 268, (x, y) => pad(`M${x - 46} ${y}c-8 -46 100 -46 92 0Z`, LICHT, 1.5) + lijn(`M${x - 24} ${y - 28}l10 14M${x - 4} ${y - 34}l10 16M${x + 16} ${y - 30}l10 14`, 1.2)],
      [268, 268, (x, y) => pad(`M${x - 20} ${y}v-66l10 -20v-14h20v14l10 20v66Z`, PAP, 1.5) + pad(`M${x - 20} ${y}v-50h40v50Z`, VLAK, 1) + vak(x - 12, y - 106, 24, 8, HALF, 1.2)],
      [340, 268, (x, y) => pad(`M${x - 38} ${y}v-34a38 14 0 0 1 76 0v34Z`, HALF, 1.4) + `<ellipse cx="${x}" cy="${y - 36}" rx="38" ry="13" fill="${PAP}" stroke="var(--inkt)" stroke-width="1.4"/>` + pad(`M${x} ${y - 36}l34 -6v0a38 13 0 0 1 -14 16Z`, DONKER, 1)],
      [424, 268, (x, y) => pad(`M${x - 30} ${y}v-58h60v58Z`, PAP, 1.4) + pad(`M${x - 30} ${y - 58}l8 -14h60l-8 14Z`, LICHT, 1.2) + pad(`M${x + 30} ${y}v-58l8 -14v58Z`, HALF, 1.2) + schrift(x, y - 22, 'meel', 17)],
      [232, 206, (x, y) => reeks(3, i => rond(x + i * 23 - 26, y - 12 - (i % 2) * 9, 14, i % 2 ? LICHT : PAP, 1.4) + lijn(`M${x + i * 23 - 26} ${y - 25 - (i % 2) * 9}q2 -8 8 -9`, 1.4))],
      [388, 210, (x, y) => pad(`M${x - 56} ${y - 14}q40 -32 84 0l22 -14v30l-22 -14q-44 26 -84 -2Z`, VLAK, 1.4) + rond(x - 38, y - 16, 2.4, INKT, 0.5) + lijn(`M${x - 24} ${y - 25}q8 12 0 22`, 1)]
    ], weg = [0.18, 0.34, 0.5, 0.66], volg = [5, 3, 4, 1];
    const over = v => 6 - weg.filter(w => v > w).length;
    return {
      alt: 'Opengewerkte boodschappenmand met naast zich steeds hetzelfde briefje van twintig euro. Naarmate de tijd verstrijkt, verdwijnen er boodschappen uit de mand.',
      begin: 0, rust: 5,
      knop: { proef: ['Zoek het moment waarop een groot deel van de mand leeg is.', /groot deel/, 'Op het briefje staat nog steeds 20 euro. Wat je ervoor koopt, werd ongemerkt minder.'],
        l: 'De tijd verstrijkt', tijd: [0, 10.2], per: 13, lees: v => over(v) === 6 ? 'Vandaag: een volle mand' : over(v) > 2 ? 'Je koopt er steeds minder voor' : 'Een groot deel van de mand is leeg' },
      delen: [['het briefje', 'Het getal op het briefje verandert nooit. Twintig euro blijft twintig euro.'], ['wat je ervoor krijgt', 'Dit is de koopkracht: de spullen die je voor je geld meeneemt.'], ['wat wegviel', 'De streepjes laten zien wat er eerst in de mand paste. De prijzen stegen, dus je neemt minder mee.'], ['de klok', 'Een beetje inflatie merk je in een jaar nauwelijks. Over tientallen jaren telt het op.']],
      teken(v) {
        const uit = volg.slice(0, 6 - over(v)), wijzer = v * TAU * 2;
        return lijn('M122 200C130 20 500 20 508 200', 7) + lijn('M122 200C130 20 500 20 508 200', 4.5, 'style="stroke:var(--papier)"') +
          [4, 5, 0, 1, 2, 3].map(i => { const [x, y, g] = DING[i], s = g(x, y); return uit.includes(i) ? `<g class="weg">${s}</g>` : s; }).join('') +
          pad('M104 268H526L492 404H138Z', PAP, 1.8) + reeks(5, r => reeks(12, k => { const y = 276 + r * 25, in_ = r * 6.3, b = (408 - 2 * in_) / 12; return vak(f(111 + in_ + k * b), y, f(b), 21, (r + k) % 2 ? HALF : PAP, 0.9, 3); })) + vak(96, 258, 438, 14, LICHT, 1.6, 6) +
          lijn('M20 408H620', 1.8) + groep(76, 372, vak(-58, -34, 116, 62, PAP, 1.6) + vak(-51, -27, 102, 48, LICHT, 0.9) + rond(22, -3, 17, PAP, 1) + schrift(-22, 6, '€ 20', 24, 'fill="var(--accent)" class="om"'), -7) +
          rond(570, 118, 42, PAP, 1.8) + rond(570, 118, 36, PAP, 0.9) + lijn(reeks(12, i => { const a = i * TAU / 12; return `M${f(570 + 31 * Math.cos(a))} ${f(118 + 31 * Math.sin(a))}L${f(570 + 36 * Math.cos(a))} ${f(118 + 36 * Math.sin(a))}`; }), 1.4) +
          lijn(`M570 118L${f(570 + 27 * Math.sin(wijzer * 6))} ${f(118 - 27 * Math.cos(wijzer * 6))}M570 118L${f(570 + 17 * Math.sin(wijzer))} ${f(118 - 17 * Math.cos(wijzer))}`, 2.4) + rond(570, 118, 3, INKT);
      },
      plek(v) { const weg_ = 6 - over(v); return [[40, 300, 62, 338], [40, 180, 128, 250], ...(weg_ ? [[606, 236, 440, 200]] : []), [606, 40, 592, 84]]; },
      nummers: v => over(v) < 6 ? [1, 2, 3, 4] : [1, 2, 4]
    };
  })());

  /* 4 · de rente als klep in een waterleiding */
  scene('rente', {
    alt: 'Doorsnede van een waterleiding. Een vat loopt via een klep leeg in een bak. Het handwiel op de klep is de rente: hoe hoger, hoe verder de klep dicht gaat en hoe lager de bak staat.',
    knop: { proef: ['De prijzen stijgen te hard en jij bent de centrale bank. Wat doe je?', /^Hoog/, 'Lenen wordt duurder, mensen geven minder uit en dat remt de prijzen.'],
      l: 'Rente', v: 0.45, lees: v => v < 0.33 ? 'Laag: lenen is goedkoop, mensen geven meer uit' : v > 0.67 ? 'Hoog: lenen is duur, mensen geven minder uit' : 'Ertussenin' },
    delen: [['het handwiel: de rente', 'De centrale bank draait alleen aan dit wiel. De rest volgt vanzelf, maar wel met vertraging.'], ['de klep: hoe duur lenen is', 'Bij een hoge rente gaat de klep dicht. Lenen kost dan veel, dus er wordt minder geleend.'], ['geleend geld', 'Wat er door de buis stroomt, is geld dat mensen en bedrijven lenen om uit te geven.'], ['de bestedingen', 'Staat de bak hoog, dan wordt er veel gekocht en stijgen de prijzen sneller. Zakt hij, dan koelt het af.']],
    loopt: true,
    teken(v, t) {
      const open = 1 - v * 0.86, peil = 370 - 104 * (1 - v), deint = Math.sin(t * 1.6) * 1.6, dikte = 34 * open;
      return grond(404) + wand(30, 60, 168, 170) + vak(44, 48, 140, 168, PAP, 1.4) + vak(44, 88, 140, 128, EA, 1.2) + lijn('M44 88H184', 1.8) + lijn('M60 100h26M108 106h34', 1.6, 'style="stroke:var(--papier)"') +
        vak(60, 230, 12, 174, HALF, 1.3) + vak(158, 230, 12, 174, HALF, 1.3) + lijn('M72 260L158 380M158 260L72 380', 1.2) +
        wand(184, 160, 262, 11) + wand(184, 205, 218, 11) + vak(184, 171, 262, 34, PAP, 0) + vak(184, 171, 122, 34, EA, 0) + 
        vak(306, 205 - dikte, 96, dikte, EA, 0) + vak(402, 205 - dikte * 0.9, 44, dikte * 0.9, EA, 0) +
        vak(402, 205, 44, 46, PAP, 0) + vak(402 + (44 - 40 * open) / 2, 200, 40 * open, peil - 200, EA, 0.8) +
        wand(394, 216, 9, 36) + wand(446, 160, 10, 92) +
        // klephuis met schuif
        pad('M284 160V126h44v34', PAP, 1.4) + wand(276, 118, 60, 10) + vak(294, 130 + 34 * v * 0.86, 24, 42, DONKER, 1.4) + vak(303, 66, 6, 72 + 28 * v, PAP, 1.2) + lijn(reeks(6, i => `M303 ${74 + i * 8}l6 4`), 1) +
        `<ellipse cx="306" cy="62" rx="54" ry="13" fill="${PAP}" stroke="var(--inkt)" stroke-width="2.4"/>` + `<ellipse cx="306" cy="62" rx="44" ry="8" fill="${PAP}" stroke="var(--inkt)" stroke-width="1"/>` +
        lijn(reeks(3, i => { const a = v * 9 + i * TAU / 6; return `M${f(306 - 46 * Math.cos(a))} ${f(62 - 10 * Math.sin(a))}L${f(306 + 46 * Math.cos(a))} ${f(62 + 10 * Math.sin(a))}`; }), 2.4) + rond(306, 62, 5, HALF, 1.4) +
        // bak met wat er wordt uitgegeven
        wand(330, 252, 12, 134) + wand(598, 252, 12, 134) + wand(330, 374, 280, 12) + vak(342, f(peil + deint), 256, f(374 - peil - deint), EA, 1.2) + lijn(`M342 ${f(peil + deint)}q32 ${f(deint * 2)} 64 0t64 0t64 0t64 0`, 2) +
        lijn(reeks(5, i => `M598 ${272 + i * 24}h-12`), 1.4) + vak(350, 386, 14, 18, HALF, 1.2) + vak(576, 386, 14, 18, HALF, 1.2);
    },
    plek(v) { return [[400, 40, 356, 58], [240, 118, 298, 150], [500, 200, 424, 212], [500, 325, 500, 370 - 104 * (1 - v) + 14]].map((p, i) => i === 3 ? [570, 226, 520, 370 - 104 * (1 - v) + 6] : p); }
  });

  /* 5 · een opengewerkte bank */
  scene('banken', (() => {
    const vast = grond(300) + pad('M150 92L320 22L490 92Z', LICHT, 1.8) + pad('M196 84L320 34L444 84Z', PAP, 1) + rond(320, 64, 12, PAP, 1.4) + schrift(320, 70, '€', 17) + vak(142, 92, 356, 14, HALF, 1.5) +
      wand(150, 106, 14, 194) + wand(476, 106, 14, 194) + vak(164, 106, 312, 194, PAP, 1.2) + lijn('M164 204H476', 1) + [186, 454].map(x => vak(x - 9, 118, 18, 172, VLAK, 1.3) + vak(x - 14, 108, 28, 10, PAP, 1.3) + vak(x - 14, 290, 28, 10, PAP, 1.3)).join('') +
      // de kluis in de kelder
      wand(196, 300, 248, 122) + vak(212, 314, 216, 94, PAP, 1.4) + rond(392, 361, 30, PAP, 1.8) + rond(392, 361, 21, HALF, 1.2) + rond(392, 361, 7, PAP, 1.4) + lijn('M392 340V382M371 361H413', 1.4) + stapel(240, 402, 5, 15, 7) + stapel(276, 402, 7, 15, 7) + stapel(312, 402, 4, 15, 7) + stapel(344, 402, 3, 13, 7) +
      // de balie
      mens(250, 298, HALF, 1.4) + vak(206, 252, 112, 48, LICHT, 1.5) + vak(200, 244, 124, 9, PAP, 1.4) + mens(350, 300, PAP, 1.35);
    return {
      alt: 'Opengewerkte bank. Aan de balie wordt een lening gegeven, in het grootboek groeien beide bladzijden even hard, en nieuwe munten rollen naar buiten. De kluis in de kelder verandert niet.',
      knop: { proef: ['Zorg dat er geen nieuw geld bij komt.', /^Geen/, 'Een bank maakt geld op het moment dat ze een lening geeft. Geen leningen, geen nieuw geld.'],
        l: 'Nieuwe leningen', v: 0.7, lees: v => v < 0.05 ? 'Geen leningen: er komt geen geld bij' : v < 0.6 ? 'Weinig leningen: er komt weinig geld bij' : 'Veel leningen: er komt veel geld bij' },
      delen: [['de balie', 'Hier vraagt iemand een lening. De bank kijkt of diegene kan terugbetalen en zet dan een bedrag op de rekening.'], ['het grootboek', 'Links komt de lening te staan, rechts het nieuwe geld op de rekening. Beide bladzijden groeien even hard.'], ['nieuw geld', 'Dit geld bestond daarvoor nog niet. Wie het krijgt, geeft het uit, en zo komt het in omloop.'], ['de kluis', 'Hier verandert niets. De bank leent dus niet het spaargeld van een ander uit de kluis uit.']],
      loopt: true,
      teken(v, t) {
        const n = v < 0.05 ? 0 : Math.round(v * 14), h = v < 0.05 ? 0 : v * 56;
        return vast + pad('M336 198V120q28 -10 50 2q22 -12 50 -2V198q-28 -10 -50 2q-22 -12 -50 -2Z', PAP, 1.6) + lijn('M386 122V200', 1.4) +
          lijn(reeks(6, i => `M342 ${130 + i * 11}h38M392 ${130 + i * 11}h38`), 0.7) + (h ? vak(346, f(192 - h), 30, f(h), HALF, 1.2) + vak(396, f(192 - h), 30, f(h), ACC, 1.2) : '') +
          reeks(n, i => { const u = (i / n + t * 0.07) % 1, x = 500 + u * 150; return munt(x, 288 - Math.abs(Math.sin(u * 9)) * 34 * (1 - u), 11, Math.abs(Math.cos(u * 14))); }) +
          reeks(n, i => { const u = (i / n + 0.5 / n + t * 0.07) % 1, x = 140 - u * 150; return munt(x, 288 - Math.abs(Math.sin(u * 9)) * 34 * (1 - u), 11, Math.abs(Math.cos(u * 14))); });
      },
      plek: v => [[96, 180, 214, 252], [540, 112, 428, 160], ...(v < 0.05 ? [] : [[584, 206, 556, 262]]), [500, 372, 414, 370]],
      nummers: v => v < 0.05 ? [1, 2, 4] : [1, 2, 3, 4]
    };
  })());

  /* 6 · negen banken als dominostenen */
  scene('crises', (() => {
    const n = 9, W = 22, V = 58, L = 196, raak = Math.asin((V - W) / L), hoek = new Array(n).fill(0);
    function reken(t) { // elke steen leunt op de volgende: de hoek volgt uit die van zijn buurman
      const g = klem((t - 1) / 0.3, 0, n - 1 + 2.2), m = Math.min(n - 1, Math.floor(g)); hoek.fill(0);
      hoek[m] = m === n - 1 ? 1.2 * Math.pow(klem((g - m) / 2.2, 0, 1), 2) : raak * (g - m);
      for (let k = m - 1; k >= 0; k--) hoek[k] = Math.min(1.5, hoek[k + 1] + Math.asin(klem((V * Math.cos(hoek[k + 1]) - W) / L, -1, 1)));
    }
    const geraakt = t => Math.min(n, Math.max(0, Math.ceil((t - 1) / 0.3)));
    const steen = (om, k) => pad(`M${-W} 0V${-L}h${W}V0Z`, k ? om ? HALF : PAP : EA, 1.6) + pad(`M${-W} ${-L}l9 -7h${W}l-9 7Z`, PAP, 1.2) + pad(`M0 ${-L}l9 -7V-7L0 0Z`, HALF, 1.2) +
      pad(`M${-W + 3} ${-L + 24}L-11 ${-L + 12}L-3 ${-L + 24}Z`, PAP, 1) + lijn(`M${-W + 5} ${-L + 28}V${-L + 48}M-11 ${-L + 28}V${-L + 48}M-5 ${-L + 28}V${-L + 48}M${-W + 3} ${-L + 50}H-3`, 1.2);
    return {
      alt: 'Negen banken als dominostenen op een tafel. Valt de eerste, dan leunt die op de volgende, en zo verder.',
      begin: 0, rust: 2.2,
      knop: { proef: ['Stop als er precies drie geraakt zijn.', /^3 van/, 'Eén bank in de problemen raakt de volgende. Wie vroeg ingrijpt, houdt de rest overeind.'],
        l: 'Geef de eerste een duwtje', tijd: [0.9, 4.06], per: 7, lees: (v, t) => { const om = geraakt(t); return om ? om + ' van de 9 geraakt' : 'Alles staat nog'; } },
      delen: [['de eerste bank', 'Deze bank gaf leningen die niet worden terugbetaald. Ze kan haar eigen schulden niet meer betalen.'], ['de volgende bank', 'Die had geld uitgeleend aan de eerste bank en krijgt het niet terug. Nu wankelt zij ook.'], ['de laatste bank', 'Die deed zelf niets verkeerd. Toch valt ze mee, als niemand de rij onderbreekt.']],
      teken(v, t) {
        reken(t);
        return vak(0, 330, 640, 26, LICHT, 0) + lijn('M0 330H640M0 356H640', 1.8) + vak(56, 356, 34, 84, HALF, 1.4) + vak(550, 356, 34, 84, HALF, 1.4) + lijn('M90 372H550', 1) +
          reeks(n, k => { const i = n - 1 - k; return groep(48 + i * V + W, 330, steen(i < geraakt(t), i), hoek[i] * 180 / Math.PI); });
      },
      plek(v, t) { reken(t); const top = (k, h) => { const x = 48 + k * V + W, a = hoek[k]; return [x - 11 * Math.cos(a) + h * Math.sin(a), 330 - h * Math.cos(a) - 11 * Math.sin(a)]; }, a = top(0, 120), b = top(1, 90), c = top(8, 120); return [[30, 60, ...a], [130, 60, ...b], [606, 60, ...c]]; }
    };
  })());

  /* 7 · een kaas in acht punten */
  scene('aandeel', (() => {
    const N = 8, R = 212, Q = 92, H = 96, CX = 306, CY = 196, deel = v => Math.round(v * N);
    const punt = (k, mijn) => {
      const a0 = -Math.PI / 2 + k * TAU / N, a1 = a0 + TAU / N, m = (a0 + a1) / 2, d = mijn ? 34 : 4, x = CX + d * Math.cos(m), y = CY + d * 0.55 * Math.sin(m);
      const P = a => [x + R * Math.cos(a), y + Q * Math.sin(a)], [ax, ay] = P(a0), [bx, by] = P(a1), vul = mijn ? EA : LICHT;
      const wandje = (px, py, c) => pad(`M${f(x)} ${f(y)}L${f(px)} ${f(py)}v${H}L${f(x)} ${f(y + H)}Z`, c, 1.3) + [[0.3, 0.3, 7], [0.55, 0.65, 10], [0.8, 0.35, 6]].map(([u, w, r]) => `<ellipse cx="${f(mix(x, px, u))}" cy="${f(mix(y, py, u) + H * w)}" rx="${r}" ry="${r * 0.8}" fill="${DIEP}" stroke="var(--inkt)" stroke-width="1"/>`).join('');
      let s = '';
      if (Math.cos(a0) < -0.01) s += wandje(ax, ay, PAP);
      if (Math.cos(a1) > 0.01) s += wandje(bx, by, PAP);
      const b0 = Math.max(a0, 0), b1 = Math.min(a1, Math.PI);
      if (b1 > b0 + 0.01) { const [cx, cy] = P(b0), [ex, ey] = P(b1); s += pad(`M${f(cx)} ${f(cy)}A${R} ${Q} 0 0 1 ${f(ex)} ${f(ey)}v${H}A${R} ${Q} 0 0 0 ${f(cx)} ${f(cy + H)}Z`, mijn ? 'url(#ets-accent-diep)' : HALF, 1.5); }
      s += pad(`M${f(x)} ${f(y)}L${f(ax)} ${f(ay)}A${R} ${Q} 0 0 1 ${f(bx)} ${f(by)}Z`, vul, 1.6);
      return { s, y: y + Q * 0.6 * Math.sin(m), top: [x + R * 0.62 * Math.cos(m), y + Q * 0.62 * Math.sin(m)] };
    };
    const alle = v => Array.from({ length: N }, (_, k) => punt(k, k < deel(v)));
    return {
      alt: 'Een kaas in acht punten. De punten die van jou zijn, staan een stukje naar buiten.',
      knop: { proef: ['Word eigenaar van precies de helft.', /^4 van/, 'De helft van de aandelen is ook de helft van elke winst die wordt uitgekeerd.'],
        l: 'Jouw deel van het bedrijf', v: 0.125, lees: v => deel(v) + ' van de 8 punten: ' + (deel(v) * 12.5).toString().replace('.', ',') + '% van het bedrijf' },
      delen: [['jouw aandelen', 'Elke punt is een aandeel. Je bezit een stukje van het hele bedrijf, niet een bepaalde machine of kamer.'], ['aandelen van anderen', 'Zij delen op dezelfde manier mee. Wie meer punten heeft, heeft ook meer stemmen.'], ['uitgekeerde winst', 'Keert het bedrijf winst uit, dan krijgt elke punt evenveel. Dat heet dividend.']],
      teken(v) {
        const p = alle(v), n = deel(v);
        return `<ellipse cx="${CX}" cy="${CY + H + 14}" rx="272" ry="118" fill="${PAP}" stroke="var(--inkt)" stroke-width="1.6"/><ellipse cx="${CX}" cy="${CY + H + 9}" rx="272" ry="118" fill="${VLAK}" stroke="var(--inkt)" stroke-width="1.2"/>` +
          p.slice().sort((a, b) => a.y - b.y).map(q => q.s).join('') + p.map((q, k) => munt(q.top[0], q.top[1], 11, 1.5, k < n ? ACC : PAP)).join('');
      },
      plek(v) { const p = alle(v), n = deel(v), u = []; if (n) u.push([590, 50, p[0].top[0] + 34, p[0].top[1] + 6]); if (n < N) u.push([34, 50, p[7].top[0] - 34, p[7].top[1] + 6]); u.push([606, 400, p[2].top[0] + 6, p[2].top[1] + 8]); return u; },
      nummers: v => [...(deel(v) ? [1] : []), ...(deel(v) < N ? [2] : []), 3]
    };
  })());

  /* 8 · een koersschrijver: een arm met twee gewichten tekent de lijn */
  scene('koers', (() => {
    const OUD = [58, 46, 62, 74, 55, 40, 52, 34, 47, 38];
    const gewicht = (x, y, s) => lijn(`M${f(x)} ${f(y - 40)}v28`, 1.6) + rond(x, f(y - 12), 5, PAP, 1.4) + pad(`M${f(x - 20 * s)} ${f(y + 56 * s)}l${f(6 * s)} ${f(-54 * s)}h${f(28 * s)}l${f(6 * s)} ${f(54 * s)}Z`, DONKER, 1.5);
    return {
      alt: 'Een apparaat dat de koers opschrijft. Een arm draait om een steunpunt. Kopers trekken aan de rechterkant, verkopers aan de linkerkant, en de pen aan de arm tekent een lijn op een rol papier.',
      knop: { proef: ['Laat de koers zakken.', /zakt/, 'Als veel mensen tegelijk willen verkopen, moeten ze genoegen nemen met minder.'],
        l: 'Wie dringt er harder aan?', v: 0.5, lees: v => v < 0.4 ? 'Meer verkopers: de koers zakt' : v > 0.6 ? 'Meer kopers: de koers stijgt' : 'Kopers en verkopers houden elkaar in evenwicht' },
      delen: [['de rol: koersen van eerder', 'De lijn laat zien voor welke prijs er eerder is gehandeld. Hij zegt niets over morgen.'], ['de pen: de koers nu', 'De koers is de prijs van de laatste koop. Niemand stelt hem vast, hij volgt uit wat kopers en verkopers doen.'], ['de verkopers', 'Willen er veel mensen tegelijk verkopen, dan wordt dit gewicht zwaarder en zakt de pen.'], ['de kopers', 'Willen er veel mensen kopen, dan trekt dit gewicht harder en gaat de pen omhoog.']],
      loopt: true,
      teken(v, t) {
        const hk = (v - 0.5) * 0.62 + Math.sin(t * 1.7) * 0.012, px = 440, py = 176, c = Math.cos(hk), s = Math.sin(hk), pen = [px - 218 * c, py - 218 * s], vk = [px - 72 * c, py - 72 * s], ko = [px + 128 * c, py + 128 * s];
        const pts = OUD.map((y, i) => [36 + i * 17, 96 + y * 1.55]);
        return grond(404) + vak(22, 380, 596, 24, HALF, 1.6) + // voetplaat en trommel
          vak(30, 72, 196, 270, PAP, 1.6) + vak(196, 72, 30, 270, LICHT, 0) + lijn('M30 72V342M226 72V342', 1.6) + `<ellipse cx="128" cy="72" rx="98" ry="18" fill="${LICHT}" stroke="var(--inkt)" stroke-width="1.6"/><path d="M30 342a98 18 0 0 0 196 0" fill="${PAP}" stroke="var(--inkt)" stroke-width="1.6"/>` +
          lijn(reeks(7, i => `M30 ${112 + i * 32}a98 18 0 0 0 196 0`), 0.6) + vak(122, 40, 12, 32, HALF, 1.3) + rond(128, 36, 9, PAP, 1.5) + pad('M60 358h136l14 22H46Z', HALF, 1.4) +
          `<path d="M${pts.map(p => p.map(f).join(' ')).join('L')}L${f(pen[0] - 8)} ${f(pen[1])}" fill="none" stroke="${ACC}" stroke-width="4" stroke-linejoin="round"/>` +
          vak(431, 176, 18, 204, HALF, 1.5) + pad('M404 380l27 -40h18l27 40Z', HALF, 1.4) + gewicht(vk[0], vk[1] + 40, 0.6 + (1 - v) * 0.95) + gewicht(ko[0], ko[1] + 40, 0.6 + v * 0.95) +
          pad(`M${f(pen[0])} ${f(pen[1])}L${f(px + 8 * s)} ${f(py - 8 * c)}L${f(ko[0] + 4 * s)} ${f(ko[1] - 4 * c)}l${f(12 * c - 8 * s)} ${f(12 * s + 8 * c)}L${f(px - 8 * s)} ${f(py + 8 * c)}Z`, PAP, 1.6) +
          pad(`M${f(pen[0] - 10)} ${f(pen[1])}l20 -7v14Z`, ACC, 1.3) + rond(px, py, 14, PAP, 1.8) + rond(px, py, 5, INKT, 1) + rond(f(vk[0]), f(vk[1]), 4, PAP, 1.4) + rond(f(ko[0]), f(ko[1]), 4, PAP, 1.4);
      },
      plek(v) { const hk = (v - 0.5) * 0.62, y = d => 176 + d * Math.sin(hk); return [[60, 36, 72, 100], [276, 60, 226, y(-218) - 4], [286, 330, 368 - 14 * (0.6 + (1 - v)), y(-72) + 80], [608, 140, 568, y(128) + 50]]; }
    };
  })());

  /* 9 · een bord met pinnen: vallende munten vormen een berg */
  scene('risico', (() => {
    const N = 13, B = 40, X0 = 60, cel = (k, v) => { const z = (k - 6) / (0.75 + 1.75 * v); return Math.exp(-z * z / 2); };
    const hoog = v => { const w = Array.from({ length: N }, (_, k) => cel(k, v)), s = w.reduce((a, b) => a + b); return w.map(x => x / s * 41); };
    const vast = wand(38, 60, 14, 346) + wand(588, 60, 14, 346) + wand(38, 392, 564, 16) + pad('M52 60H270L306 98V116H52Z', LICHT, 1.4) + pad('M588 60H370L334 98V116H588Z', HALF, 1.4) + vak(52, 116, 536, 276, PAP, 0) + lijn('M306 98V116M334 98V116', 1.6);
    return {
      alt: 'Doorsnede van een bord met pinnen. Munten vallen door een trechter, stuiteren langs de pinnen en stapelen zich op in dertien vakken: links verlies, rechts winst.',
      knop: { proef: ['Maak de uitkomst zo voorspelbaar mogelijk.', /^Laag/, 'Het grote verlies is weg, en de grote winst ook. Ze horen bij dezelfde berg.'],
        l: 'Risico', v: 1, lees: v => v < 0.35 ? 'Laag: de uitkomsten liggen dicht bij elkaar' : v < 0.75 ? 'Hoger: de uitkomsten lopen uiteen' : 'Hoog: veel winst kan, veel verlies ook' },
      delen: [['de inleg', 'Elke munt is één belegger met dezelfde inleg. Ze beginnen allemaal op dezelfde plek.'], ['de pinnen: toeval', 'Bij elke pin gaat het een beetje mee of een beetje tegen. Niemand weet vooraf waar hij uitkomt.'], ['verlies', 'De munten links leverden minder op dan er is ingelegd.'], ['het midden', 'De meeste munten belanden hier. Dat is de uitkomst die je mag verwachten, niet de uitkomst die je krijgt.'], ['winst', 'De munten rechts leverden veel op. Zonder kans op verlies links heb je die kans rechts ook niet.']],
      loopt: true,
      teken(v, t) {
        const h = hoog(v), breed = 0.34 + v * 0.66;
        return vast + reeks(6, r => reeks(r + 4, i => rond(f(320 + (i - (r + 3) / 2) * 44 * breed), 138 + r * 16, 3, INKT, 0.5))) +
          reeks(N + 1, k => vak(X0 + k * B - 1.5, 244, 3, 148, HALF, 1)) + h.map((n, k) => { const x = X0 + k * B + B / 2, m = Math.round(n); return stapel(x, 386, m, 16, 9.6, k < 5 ? HALF : k > 7 ? ACC : LICHT); }).join('') +
          reeks(9, i => munt(296 + (i % 5) * 12, 78 - Math.floor(i / 5) * 11, 8, 1)) +
          reeks(7, i => { const u = (i / 7 + t * 0.11) % 1, r = dobbel(i * 97 + 13 + Math.floor(i / 7 + t * 0.11) * 31), kant = (r() + r() + r() - 1.5) / 1.5; return munt(320 + kant * 220 * breed * Math.max(0, u - 0.12) + Math.sin(u * 40) * 5, 100 + u * 140, 8, 1); }) + lijn('M320 392V402', 1.6);
      },
      plek(v) { const h = hoog(v), top = k => 384 - Math.max(1, Math.round(h[k])) * 9.6; return [[420, 32, 340, 72], [110, 150, 320 - 66 * (0.34 + v * 0.66), 172], [80, 224, 160 + 40, top(3) - 6], [250, 30, 320, top(6) - 6], [560, 224, 480 - 40, top(9) - 6]].map((p, i) => i === 3 ? [320, 425, 320, 396] : p); }
    };
  })());

  /* 10 · twaalf stapels: inleg, rente en rente over rente */
  scene('rente-op-rente', (() => {
    const n = 12, G = 1.24, S = 26, Y = 384, bedrag = j => Math.pow(G, j), jaar = t => Math.min(n, Math.max(1, Math.ceil(t * 1.75)));
    return {
      alt: 'Twaalf stapels munten op een plank, voor elk jaar één. Onderop ligt steeds dezelfde inleg, daarop de rente over de inleg en bovenop de rente over de rente. Dat bovenste deel groeit het hardst.',
      begin: 0.3, rust: 7.6,
      knop: { proef: ['Wacht de volle twaalf jaar uit.', /^Jaar 12/, 'De laatste jaren groeit het bedrag het hardst, want ook je rente levert weer rente op.'],
        l: 'Jaren wachten', tijd: [0.3, 7.6], per: 11, lees: (v, t) => 'Jaar ' + jaar(t) + ' van ' + n },
      delen: [['je inleg', 'Dit deel leg je één keer in. Het blijft al die jaren even groot.'], ['rente over je inleg', 'Elk jaar komt er evenveel bij. Dit deel groeit in een rechte lijn.'], ['rente over je rente', 'Eerst zie je er bijna niets van. In de laatste jaren is dit het grootste deel. De groei is hier sterk overdreven, zodat je het verschil goed ziet.']],
      teken(v, t) {
        const m = jaar(t);
        return vak(0, Y + 4, 640, 16, LICHT, 0) + lijn(`M0 ${Y + 4}H640M0 ${Y + 20}H640`, 1.6) + pad(`M60 ${Y + 20}v36h22l18 -36Z`, HALF, 1.3) + pad(`M580 ${Y + 20}v36h-22l-18 -36Z`, HALF, 1.3) +
          reeks(n, k => { const x = 46 + k * 50, B = bedrag(k), a = S, b = (G - 1) * k * S, c = (B - 1 - (G - 1) * k) * S; if (k >= m) return `<ellipse cx="${x}" cy="${Y}" rx="19" ry="5.7" fill="none" stroke="var(--inkt)" stroke-width="1" stroke-dasharray="4 3"/>`;
            return stapel(x, Y, a / 6.5, 19, 6.5, LICHT) + stapel(x, Y - a, b / 6.5, 19, 6.5, HALF) + stapel(x, Y - a - b, c / 6.5, 19, 6.5); }) +
          `<path d="M${Array.from({ length: m }, (_, k) => `${46 + k * 50} ${f(Y - 14 - bedrag(k) * S)}`).join('L')}" fill="none" stroke="var(--inkt)" stroke-width="1.6" stroke-dasharray="2 5" stroke-linecap="round"/>`;
      },
      plek(v, t) { const k = jaar(t) - 1, x = 46 + k * 50, b = (G - 1) * k * S, c = (bedrag(k) - 1) * S - b, l = k > 3 ? x - 74 : x + 60, u = [[k > 3 ? 40 : l, k > 3 ? 300 : 330, k > 3 ? 46 : x + 12, Y - 14]]; if (k > 2) u.push([x - 100, Y - S - b - 60, x - 12, Y - S - b / 2]); if (k > 5) u.push([x - 90, Y - S - b - c + 4, x - 12, Y - S - b - c / 2]); return u; },
      nummers: (v, t) => [1, 2, 3].slice(0, jaar(t) > 6 ? 3 : jaar(t) > 3 ? 2 : 1)
    };
  })());

  /* 11 · een ladekast: één kapotte la op 1, of op 342 */
  scene('spreiden', (() => {
    const MAX = 342, aantal = v => Math.max(1, Math.round(Math.pow(MAX, v))), X = 92, Y = 56, B = 456, H = 312;
    // de vakken eerlijk over de planken verdeeld, zodat ze zo goed als even groot zijn
    const maat = v => { const n = aantal(v), r = Math.max(1, Math.round(Math.sqrt(n / 1.35))); return { n, r, stuk: Math.floor(n / 2) }; };
    const plaats = (m, i) => { const rij = Math.floor(i * m.r / m.n), eerst = Math.ceil(rij * m.n / m.r), in_ = Math.ceil((rij + 1) * m.n / m.r) - eerst, b = B / in_, h = H / m.r; return [X + (i - eerst) * b, Y + rij * h, b, h]; };
    return {
      alt: 'Doorsnede van een ladekast. Elk vak is een bedrijf waarin je belegt. Eén vak is leeg: dat bedrijf ging failliet. Hoe meer vakken, hoe kleiner het lege deel.',
      knop: { proef: ['Zorg dat één faillissement je ongeveer 10% kost.', /^(9|10|11) /, 'Van 1 naar 10 bedrijven scheelt je 90%. Van 10 naar 342 scheelt nog geen 10%. De eerste stappen helpen het meest.'],
        l: 'Aantal bedrijven in je kast', v: 0.55, lees: v => { const n = aantal(v), d = 100 / n; return n + (n === 1 ? ' bedrijf' : ' bedrijven') + ': gaat er één failliet, dan ben je ' + (d >= 10 ? Math.round(d) : d.toFixed(1).replace('.', ',')) + '% kwijt'; } },
      delen: [['de kast: al je geld', 'De kast is steeds even groot. Je verdeelt hetzelfde bedrag over meer of minder vakken.'], ['een bedrijf', 'Elk gevuld vak is een aandeel in één bedrijf. Gaat het daar goed, dan merk je dat maar een beetje.'], ['het failliete bedrijf', 'Dit vak is leeg. Met één bedrijf ben je alles kwijt, met honderd bedrijven een honderdste.']],
      teken(v) {
        const m = maat(v), d = klem(300 / Math.sqrt(m.n) / 12, 1, 7);
        return grond(408) + pad(`M${X - 22} ${Y - 22}l24 -16h${B + 34}l-14 16Z`, PAP, 1.4) + pad(`M${X + B + 22} ${Y - 22}l14 -16V388l-14 16Z`, DONKER, 1.4) + vak(X - 22, Y - 22, B + 44, H + 44, HALF, 1.8) + vak(X, Y, B, H, PAP, 1.4) +
          reeks(m.n, i => { const [x, y, b, h] = plaats(m, i), ix = x + d, iy = y + d, ib = b - 2 * d, ih = h - 2 * d;
            return i === m.stuk ? vak(f(ix), f(iy), f(ib), f(ih), DONKER, 1.4) : vak(f(ix), f(iy), f(ib), f(ih), PAP, m.n > 80 ? 0.8 : 1.2) + vak(f(ix), f(iy + ih * 0.3), f(ib), f(ih * 0.7), m.n > 80 ? ACC : EA, m.n > 80 ? 0.6 : 1) + (m.n < 60 ? rond(f(ix + ib / 2), f(iy + ih * 0.62), Math.min(9, f(ih * 0.13)), PAP, 1.2) : ''); }) +
          vak(X - 14, 390, 26, 18, HALF, 1.4) + vak(X + B - 12, 390, 26, 18, HALF, 1.4);
      },
      plek(v) { const m = maat(v), s = plaats(m, m.stuk), a = plaats(m, 0), u = [[36, 40, X - 10, Y - 6]]; if (m.n > 1) u.push([36, 200, a[0] + a[2] * 0.5, a[1] + a[3] * 0.6]); u.push([612, 200, s[0] + s[2] * 0.6, s[1] + s[3] / 2]); return u; },
      nummers: v => aantal(v) > 1 ? [1, 2, 3] : [1, 3]
    };
  })());

  /* 12 · een vat met een kraantje dat blijft lekken */
  scene('gedrag', (() => {
    const over = v => Math.pow(1 - v * 0.02, 30), kant = y => { const u = (y - 210) / 160; return 128 - 34 * u * u; };
    const rand = (y0, y1, uit) => { let l = [], r = []; for (let i = 0; i <= 16; i++) { const y = mix(y0, y1, i / 16), b = kant(y) + uit; l.push(f(290 - b) + ' ' + f(y)); r.unshift(f(290 + b) + ' ' + f(y)); } return 'M' + l.join('L') + 'L' + r.join('L') + 'Z'; };
    return {
      alt: 'Doorsnede van een houten vat met geld erin. Onderaan lekt het via een kraantje in een emmer. Hoe hoger de kosten per jaar, hoe lager het vat na dertig jaar staat.',
      knop: { proef: ['Laat er in dertig jaar minder dan 10% weglekken.', /is \d% weg/, 'Eén procent kosten per jaar lijkt weinig, maar kost je in dertig jaar ruim een kwart.'],
        l: 'Kosten per jaar', v: 0.5, lees: v => (v * 2).toFixed(1).replace('.', ',') + '%: na dertig jaar is ' + Math.round((1 - over(v)) * 100) + '% weggelekt' },
      delen: [['wat je overhoudt', 'Zo vol is het vat na dertig jaar, vergeleken met een vat zonder lek.'], ['wat er ontbreekt', 'Dit deel was van jou geweest als er geen kosten waren.'], ['het kraantje: kosten', 'Het druppelt elk jaar een beetje, ook in jaren dat je belegging daalt.'], ['de emmer van de aanbieder', 'Hier komen de kosten terecht. Lage kosten zijn een van de weinige dingen die je zelf kunt kiezen.']],
      loopt: true,
      teken(v, t) {
        const p = over(v), vol = 72, bodem = 348, peil = bodem - (bodem - vol) * p, emmer = 398 - 52 * (1 - p) / 0.46;
        return grond(404) + pad('M196 404l18 -30h152l18 30Z', HALF, 1.4) + pad(rand(48, 372, 14), HALF, 1.8) + pad(rand(56, 352, 0), PAP, 1.3) +
          pad(rand(peil, 348, -1), EA, 1.2) + lijn(`M${f(290 - kant(peil))} ${f(peil)}q32 ${f(3 * Math.sin(t * 1.8))} 64 0t64 0t64 0t${f(2 * kant(peil) - 192)} 0`, 2) + (peil - vol > 5 ? stippel(`M${f(291 - kant(vol))} ${vol}H${f(289 + kant(vol))}`, 1.6) : '') +
          [84, 150, 270, 334].map(y => [-1, 1].map(s => vak(f(290 + s * (kant(y) + 7) - 9), y - 7, 18, 15, DONKER, 1.2)).join('')).join('') +
          vak(398, 310, 62, 13, PAP, 1.4) + pad('M448 310h22v34h-13v-21h-9Z', LICHT, 1.4) + vak(430, 290, 6, 20, PAP, 1.2) + vak(418, 284, 30, 7, HALF, 1.3, 3) +
          reeks(Math.ceil(v * 6), i => { const u = (i / Math.ceil(v * 6) + t * 0.5) % 1; return munt(463.5, 346 + u * u * 46, 5.5, Math.abs(Math.cos(u * 8))); }) +
          (p < 0.995 ? pad(`M${f(418 + (emmer - 346) * 0.17)} ${f(emmer)}H${f(516 - (emmer - 346) * 0.17)}L507 402H427Z`, EA, 1) : '') + lijn('M416 338L427 402H507L518 338', 2.4) + lijn('M416 338q51 -46 102 0', 1.4);
      },
      plek(v) { const p = over(v), peil = 348 - 276 * p; return [[70, 290, 200, 300], ...(peil > 84 ? [[80, 60, 240, (72 + peil) / 2]] : []), [530, 256, 440, 300], [590, 372, 512, 372]]; },
      nummers: v => 276 * (1 - over(v)) > 12 ? [1, 2, 3, 4] : [1, 3, 4]
    };
  })());

  /* 13 · een kopieerpers: uit één munt komen er twee */
  scene('digitaal-geld', (() => {
    const penning = (x, y) => rond(f(x), y, 62, ACC, 1.8) + `<g style="--inkt:var(--op-accent)">${rond(f(x), y, 53, 'none', 1)}</g>` + `<g fill="var(--op-accent)">` + ['0110', '10011', '01101', '1010'].map((r, i) => `<text x="${f(x)}" y="${y - 24 + i * 20}" text-anchor="middle" class="om" style="font:700 19px var(--titel);fill:var(--op-accent);letter-spacing:4px">${r}</text>`).join('') + '</g>';
    return {
      alt: 'Doorsnede van een kopieerpers. Links ligt een digitale munt van nullen en enen. Rechts schuift er een tweede uit die precies hetzelfde is.',
      begin: 0.9, rust: 2.4,
      knop: { proef: ['Maak een volledige kopie.', /^Twee/, 'Een digitale munt is een bestand. Zonder iemand die bijhoudt wie wat heeft, geef je hem twee keer uit.'],
        l: 'Kopieer de munt', tijd: [0.9, 2.7], per: 6, lees: v => v < 0.1 ? 'Eén digitale munt' : v < 0.8 ? 'De munt wordt gekopieerd' : 'Twee munten, en je ziet geen verschil' },
      delen: [['het origineel', 'De munt is een rijtje nullen en enen. Hij blijft gewoon liggen terwijl je hem kopieert.'], ['de pers', 'Elke computer kan een bestand kopiëren. Dat kost bijna niets en laat geen spoor na.'], ['de kopie', 'De kopie bestaat uit precies dezelfde nullen en enen. Wie hem krijgt, kan niet zien dat hij al is uitgegeven.']],
      teken(v) {
        const x = mix(322, 536, zacht(klem((v - 0.1) / 0.7, 0, 1))), draai = v * 260;
        const rol = (y, a) => rond(320, y, 34, HALF, 1.8) + rond(320, y, 22, PAP, 1.2) + groep(320, y, lijn('M-22 0H22M0 -22V22', 1.6), a) + rond(320, y, 5, INKT, 1);
        return grond(392) + vak(20, 296, 600, 16, HALF, 1.5) + [60, 200, 430, 570].map(q => vak(q, 312, 14, 80, HALF, 1.3)).join('') + penning(104, 232) + stippel('M170 232H232', 1.8) + pad('M232 225l14 7l-14 7Z', INKT, 1) +
          `<clipPath id="uit-de-pers"><rect x="396" y="100" width="244" height="200"/></clipPath><g clip-path="url(#uit-de-pers)">${penning(x, 232)}</g>` +
          wand(246, 74, 150, 14) + wand(246, 74, 14, 222) + wand(382, 74, 14, 86) + vak(260, 88, 122, 208, PAP, 1.2) + rol(150, draai) + rol(232, -draai) + vak(272, 274, 96, 14, LICHT, 1.3) + lijn('M382 160V296', 1.2, 'stroke-dasharray="3 5"') +
          vak(312, 46, 16, 28, PAP, 1.4) + lijn(`M320 50L${f(320 + 62 * Math.cos(v * 2.4 - 2.6))} ${f(50 + 26 * Math.sin(v * 2.4 - 2.6))}`, 5) + rond(f(320 + 62 * Math.cos(v * 2.4 - 2.6)), f(50 + 26 * Math.sin(v * 2.4 - 2.6)), 8, PAP, 1.6);
      },
      plek: v => [[50, 120, 80, 172], [440, 60, 396, 100], ...(v > 0.45 ? [[604, 120, mix(322, 536, zacht(klem((v - 0.1) / 0.7, 0, 1))) + 24, 178]] : [])],
      nummers: v => v > 0.45 ? [1, 2, 3] : [1, 2]
    };
  })());

  /* 14 · bladzijden die met schakels aan elkaar zitten */
  scene('blockchain', (() => {
    const X = [18, 174, 330, 486], B = 124, Y = 110, H = 196, nep = v => Math.round(v * 4), eerste = v => 4 - nep(v), CODE = ['7f3a', 'c41e', '09bd', 'e562'], FOUT = ['b8d0', '2a97', '6ec3', '5f18'];
    return {
      alt: 'Vier opengewerkte kistjes in een rij, met schakels aan elkaar. In elk kistje zit een bladzijde met betalingen en een zegel. Vervals je er een, dan breken de schakels daarna.',
      knop: { proef: ['Vervals bladzijde 2.', /^Bladzijde 2/, 'Bladzijde 3 en 4 kloppen nu ook niet meer. Wie wil knoeien, moet alles erna opnieuw maken.'],
        l: 'Vervals een bladzijde', v: 0, lees: v => { const n = nep(v); return n ? 'Bladzijde ' + (5 - n) + ' vervalst: ' + (n === 1 ? 'die klopt niet meer' : 'alles vanaf daar klopt niet meer') : 'Niets vervalst: de ketting klopt'; } },
      delen: [['de betalingen', 'Elke bladzijde is een lijstje van wie wat aan wie betaalde.'], ['het zegel van de vorige', 'Elke bladzijde neemt de code van de vorige over. Zo zit hij eraan vast.'], ['het eigen zegel', 'Deze code wordt berekend uit alles op de bladzijde. Verander je één teken, dan komt er een heel andere code uit.'], ['de schakel', 'De schakel houdt alleen als de twee codes gelijk zijn. Na een vervalsing breekt hij.']],
      teken(v) {
        const e = eerste(v), n = nep(v), code = k => n && k >= e ? FOUT[k] : CODE[k];
        return grond(352) + X.map((x, k) => {
          const mis = n && k >= e, dit = n && k === e;
          return doos(x, Y, B - 16, H, 26, mis ? HALF : LICHT) + vak(x + 9, Y + 10, B - 34, H - 20, PAP, 1.3) + schrift(x + 54, Y - 22, k + 1, 22) +
            vak(x + 15, Y + 17, B - 46, 24, VLAK, 1) + schrift(x + 54, Y + 35, k ? CODE[k - 1] : '0000', 17, 'class="om"') +
            lijn(reeks(5, i => `M${x + 18} ${Y + 58 + i * 16}h${[60, 48, 66, 54, 62][i]}`), 1.3) + (dit ? lijn(`M${x + 16} ${Y + 74}l64 0`, 6, 'style="stroke:var(--accent)"') + lijn(`M${x + 14} ${Y + 90}l70 -34M${x + 14} ${Y + 56}l70 34`, 1.8) : '') +
            vak(x + 13, Y + 140, B - 42, 32, mis ? DONKER : ACC, 1.3, 14) + `<text x="${x + 54}" y="${Y + 162}" text-anchor="middle" class="om" style="font:700 18px var(--titel);${mis ? 'paint-order:stroke;stroke:var(--papier);stroke-width:5px' : 'fill:var(--op-accent)'}">${code(k)}</text>`;
        }).join('') + [0, 1, 2].map(k => { const x = X[k] + B - 12, heel = !(n && k >= e), y = Y + 156; // schakels tussen twee kistjes
          const ring = (cx, cy, r) => groep(cx, cy, `<rect x="-14" y="-8" width="28" height="16" rx="8" fill="none" stroke="var(--inkt)" stroke-width="7"/><rect x="-14" y="-8" width="28" height="16" rx="8" fill="none" stroke="${heel ? 'var(--accent)' : 'var(--papier)'}" stroke-width="4"/>`, r);
          return heel ? ring(x + 5, y, 0) + ring(x + 41, y, 0) + lijn(`M${x + 14} ${y}h18`, 8) + lijn(`M${x + 14} ${y}h18`, 5, 'style="stroke:var(--accent)"') : ring(x + 4, y + 10, 50) + ring(x + 40, y + 10, -50) + lijn(`M${x + 16} ${y - 20}l6 10M${x + 26} ${y - 22}v11M${x + 35} ${y - 19}l-5 9`, 1.8); }).join('');
      },
      plek: v => [[72, 400, 72, Y + 112], [318, 46, 268, Y + 24], [384, 400, 384, Y + 172], [540, 400, 470, Y + (nep(v) > 1 ? 170 : 164)]]
    };
  })());

  /* 15 · een cijferslot: blijven draaien tot alle inkepingen boven staan */
  scene('mining', (() => {
    const RAAK = 211, poging = t => Math.min(RAAK + 1, Math.floor(t / 6.2 * (RAAK + 1)));
    const hoeken = n => { if (n > RAAK) return [0, 0, 0, 0]; const r = dobbel(n * 7919 + 17); r(); return [0, 1, 2, 3].map(() => 28 + r() * 304); };
    return {
      alt: 'Opengewerkt cijferslot met vier schijven, elk met een inkeping. Pas als alle inkepingen tegelijk boven staan, valt de stang omlaag en is het raak.',
      begin: 0, rust: 6.9,
      knop: { proef: ['Blijf raden tot het raak is.', /: raak/, 'Er is geen slimme route: het blijft raden. Controleren of het klopt, kan wel in één keer.'],
        l: 'Pogingen', tijd: [0, 6.9], per: 9, lees: (v, t) => { const n = poging(t); return !n ? 'Nog geen poging' : n > RAAK ? 'Poging ' + n + ': raak' : 'Poging ' + n + ': mis'; } },
      delen: [['een schijf', 'Bij elke poging springen alle schijven op een willekeurige stand. Een vorige poging helpt je niet bij de volgende.'], ['de inkeping', 'Alleen als alle vier de inkepingen boven staan, klopt de combinatie.'], ['de stang', 'De stang past maar in één combinatie. Aan de stang zie je in één oogopslag of het raak is.'], ['de teller', 'Alle moeite zit in het aantal pogingen. Bij een echte blockchain zijn dat er ontelbaar veel.']],
      teken(v, t) {
        const n = poging(t), raak = n > RAAK, h = hoeken(n), y = raak ? 164 : 130;
        const schijf = (x, a) => groep(x, 230, pad('M-11 -57.0V-34H11V-57.0A58 58 0 1 1 -11 -57.0Z', raak ? EA : LICHT, 1.6) + rond(0, 0, 38, PAP, 0) + rond(0, 0, 30, PAP, 1.1) + rond(0, 0, 8, HALF, 1.5) + lijn(reeks(20, i => { const q = (i * 18) * Math.PI / 180; return i ? `M${f(47 * Math.sin(q))} ${f(-47 * Math.cos(q))}L${f(55 * Math.sin(q))} ${f(-55 * Math.cos(q))}` : ''; }), 1), a);
        return grond(400) + vak(24, 74, 592, 262, HALF, 1.9, 10) + vak(44, 94, 552, 222, PAP, 1.4) + [116, 252, 388, 524].map((x, i) => schijf(x, h[i])).join('') +
          vak(70, y - 22, 500, 15, raak ? ACC : PAP, 1.6) + [116, 252, 388, 524].map(x => vak(x - 8, y - 8, 16, 34, raak ? ACC : PAP, 1.4)).join('') + lijn('M44 300H596', 0.8) +
          vak(214, 350, 212, 46, PAP, 1.7) + [0, 1, 2].map(i => vak(230 + i * 62, 356, 56, 34, LICHT, 1.1) + schrift(258 + i * 62, 382, String(n).padStart(3, '0')[i], 26, 'class="om"')).join('') + pad('M120 336h30v64h-30Z', HALF, 1.4) + pad('M490 336h30v64h-30Z', HALF, 1.4) +
          pad(`M250 74V52a70 40 0 0 1 140 0V74h-18V52a52 25 0 0 0 -104 0V74Z`, LICHT, 1.6);
      },
      plek(v, t) { const h = hoeken(poging(t))[0] * Math.PI / 180, y = poging(t) > RAAK ? 164 : 130; return [[600, 256, 566, 244], [40, 210, 116 + 46 * Math.sin(h), 230 - 46 * Math.cos(h)], [580, 40, 548, y - 14], [160, 372, 226, 372]].map((p, i) => i === 3 ? [456, 372, 418, 372] : p); }
    };
  })());

  /* 16 · een slot in doorsnede: pinnen, cilinder en grendel */
  scene('crypto-risico', (() => {
    const T = [22, 40, 28, 48, 34];
    return {
      alt: 'Doorsnede van een slot met de sleutel erin. Vijf pinnen met veertjes rusten op de tanden van de sleutel. Draai je de sleutel, dan schuift de grendel open.',
      knop: { proef: ['Draai de sleutel helemaal om.', /^Open/, 'De sleutel is het bezit. Raak je hem kwijt, dan is er geen helpdesk die hem teruggeeft.'],
        l: 'Draai de sleutel om', v: 0, lees: v => v < 0.85 ? 'Op slot' : 'Open, voor iedereen die deze sleutel heeft' },
      delen: [['de sleutel', 'Bij crypto is dit een lang geheim getal. Wie het kent, kan bij het geld. Het slot vraagt niet wie je bent.'], ['de pinnen', 'Ze passen maar op één sleutel. Raden heeft geen zin, er zijn te veel mogelijke sleutels.'], ['de cilinder', 'Alleen met de goede sleutel draait hij mee. Een reservesleutel bij de bank bestaat hier niet.'], ['de grendel', 'Is die eenmaal open, dan is het geld weg te halen. Een betaling kun je niet terugdraaien.']],
      teken(v) {
        const plat = Math.max(0.2, Math.cos(v * Math.PI / 2)), schuif = v * 52, yS = 246;
        const tand = 'M214 ' + (yS + 24) + 'V' + (yS + 24 - 52 * plat) + T.map((h, i) => { const x = 232 + i * 40, y = yS + 24 - (h + 12) * plat; return `L${x} ${f(y)}h12l14 ${f(-12 * plat)}`; }).join('') + `L446 ${f(yS + 10)}L432 ${yS + 24}Z`;
        return vak(196, 40, 330, 336, LICHT, 1.9, 6) + vak(526, 24, 26, 370, HALF, 1.6) +
          vak(196, 186, 280, 116, HALF, 1.6) + vak(196, 210, 262, 68, PAP, 1.2) +
          T.map((h, i) => { const x = 238 + i * 40, onder = yS + 12 - h; // de pin rust op de tand
            return vak(x - 9, 72, 18, 116, PAP, 1.2) + lijn(`M${x - 6} 74` + reeks(7, k => `L${x + (k % 2 ? -6 : 6)} ${80 + k * 8}`), 1.3) + vak(x - 8, 132, 16, 54, DONKER, 1.2) + vak(x - 8, 186, 16, f(onder - 192), PAP, 1.3) + pad(`M${x - 8} ${f(onder - 7)}h16l-8 9Z`, PAP, 1.3); }).join('') +
          pad(tand, ACC, 1.6) + lijn('M196 186H476', 2.4) +
          // de kop van de sleutel: smaller naarmate hij draait
          vak(130, yS + 24 - 40 * plat, 86, 40 * plat, ACC, 1.6) + `<ellipse cx="86" cy="${yS + 4}" rx="62" ry="${f(62 * plat)}" fill="${ACC}" stroke="var(--inkt)" stroke-width="1.8"/><ellipse cx="72" cy="${yS + 4}" rx="22" ry="${f(22 * plat)}" fill="${PAP}" stroke="var(--inkt)" stroke-width="1.4"/>` +
          // nok en grendel
          groep(492, 244, pad('M-14 -12h28l-6 56h-16Z', PAP, 1.6) + rond(0, 0, 8, HALF, 1.4), -v * 46) + vak(f(470 - schuif), 318, 142, 34, HALF, 1.8) + lijn(`M${f(480 - schuif)} 326H${f(604 - schuif)}`, 1) +
          vak(556, 24, 70, 280, VLAK, 1.5) + vak(556, 366, 70, 28, VLAK, 1.5) + vak(612, 304, 14, 62, VLAK, 1.5);
      },
      plek: v => [[60, 130, 66, 246 - 48 * Math.max(0.2, Math.cos(v * Math.PI / 2))], [160, 70, 230, 158], [160, 340, 210, 296], [420, 410, 500 - v * 52, 340]]
    };
  })());

  /* 17 · een vlakke weg en een pad door de bergen */
  scene('sparen-beleggen', (() => {
    const w = [82, 74, 78, 66, 60, 68, 55, 47, 52, 70, 86, 81, 72, 75, 61, 53, 58, 44, 36, 41, 57, 63, 49, 38, 30, 34, 22].map((y, i) => [2 + i * 3.7, y]);
    const X = x => 14 + x * 6.1, Y = y => 20 + y * 3.7, hoogte = x => { const i = klem(Math.floor((x - 2) / 3.7), 0, 25); return mix(w[i][1], w[i + 1][1], klem((x - w[i][0]) / 3.7, 0, 1)); }, spaar = v => 82 - v * 16;
    const berg = 'M' + X(2) + ' ' + Y(82) + w.map(p => `L${f(X(p[0]))} ${f(Y(p[1]))}`).join('');
    const vlag = (x, y, vul) => lijn(`M${f(x)} ${f(y)}v-34`, 2) + pad(`M${f(x)} ${f(y - 34)}l22 7l-22 7Z`, vul, 1.3);
    return {
      alt: 'Doorsnede van een landschap. Een vlakke weg loopt rustig omhoog: sparen. Een bergpad gaat steil op en neer en komt aan het eind het hoogst uit: beleggen.',
      begin: 0, rust: 8.5,
      knop: { proef: ['Zoek een moment waarop je beter had kunnen sparen.', /onder/, 'Zulke momenten horen erbij. Moet je juist dan verkopen, dan is het verlies echt.'],
        l: 'Hoe lang kun je wachten?', tijd: [0, 8.5], per: 10.5, lees: v => v < 0.02 ? 'Hier begin je' : hoogte(2 + v * 96) < spaar(v) ? 'Hier staat beleggen boven sparen' : 'Hier staat beleggen onder sparen' },
      delen: [['het bergpad: beleggen', 'Het gaat op en neer. Over lange tijd komt het vaak hoger uit, maar dat is niet zeker.'], ['de vlakke weg: sparen', 'Je komt rustig vooruit en je valt niet. Veel hoger kom je ook niet.'], ['het dal', 'Wie hier zijn geld nodig heeft, moet met verlies verkopen. Daarom telt hoe lang je kunt wachten.']],
      teken(v) {
        const x = 2 + v * 96, yb = hoogte(x), ys = spaar(v);
        return pad(berg + `V404H${X(2)}Z`, LICHT, 0) + `<path d="${berg}" fill="none" stroke="var(--inkt)" stroke-width="1.8"/>` + lijn(w.map((p, i) => i % 2 ? `M${f(X(p[0]))} ${f(Y(p[1]) + 5)}l-7 20M${f(X(p[0]) + 6)} ${f(Y(p[1]) + 12)}l-6 18` : '').join(''), 0.9) +
          pad(`M${X(2)} ${Y(82)}L${f(X(98))} ${f(Y(66))}V424H${X(2)}Z`, AARDE, 1.6) + pad(`M${X(2)} ${Y(82)}L${f(X(98))} ${f(Y(66))}v13L${X(2)} ${Y(82) + 13}Z`, HALF, 1.4) +
          `<path d="${'M' + X(2) + ' ' + Y(82) + w.filter(p => p[0] < x).map(p => `L${f(X(p[0]))} ${f(Y(p[1]))}`).join('')}L${f(X(x))} ${f(Y(yb))}" fill="none" stroke="${ACC}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>` +
          stippel(`M${f(X(x))} 30V424`, 1.2) + mens(X(x), Y(ys) + 1, PAP, 0.8) + vlag(X(x), Y(yb), ACC) + munt(X(x), Y(yb), 8, 1);
      },
      plek: () => [[140, 110, X(w[7][0]), Y(47)], [560, 408, X(88), Y(82 - 0.9 * 16) + 8], [330, 90, X(w[10][0]), Y(86) - 2]]
    };
  })());

  /* 18 · drie kisten; alleen in de derde telt je vermogen */
  scene('box3', (() => {
    const kist = (x, b, binnen) => pad(`M${x} 150l18 -22h${b}l-18 22Z`, PAP, 1.5) + pad(`M${x + b} 150l18 -22V356l-18 22Z`, DONKER, 1.5) + vak(x, 150, b, 228, HALF, 1.8) + vak(x + 11, 161, b - 22, 206, PAP, 1.3) + binnen(x + b / 2);
    const V = 0.4, BODEM = 367, TOP = 176, y = q => BODEM - (BODEM - TOP) * q;
    const vast = grond(378) + kist(20, 134, x => pad(`M${x - 42} 300l42 -36l42 36Z`, LICHT, 1.4) + vak(x - 32, 300, 64, 60, PAP, 1.4) + vak(x - 8, 326, 16, 34, HALF, 1.2) + vak(x + 14, 312, 12, 13, LICHT, 1.1) + vak(x - 27, 312, 12, 13, LICHT, 1.1) + vak(x - 26, 210, 52, 34, LICHT, 1.4) + lijn(`M${x - 10} 210v-8h20v8M${x - 26} 225h52`, 1.4)) +
      kist(178, 134, x => pad(`M${x - 44} 360v-70l22 -18v18l22 -18v18l22 -18v88Z`, VLAK, 1.4) + vak(x + 24, 236, 14, 124, STEEN, 1.4) + lijn(`M${x + 31} 230q-12 -10 0 -18t0 -18`, 1.4) + reeks(3, i => vak(x - 37 + i * 20, 316, 12, 15, PAP, 1.1)));
    return {
      alt: 'Drie opengewerkte kisten. In box 1 zitten een huis en een werktas, in box 2 een eigen bedrijf, in box 3 spaargeld en beleggingen. Een streep in box 3 geeft de vrijstelling aan.',
      knop: { proef: ['Zoek een vermogen waarover je in box 3 niets betaalt.', /^Onder/, 'Onder de vrijstelling betaal je niets. Daarboven telt alleen het deel dat erbovenuit steekt.'],
        l: 'Je vermogen', v: 0.85, lees: v => v < V ? 'Onder de vrijstelling: geen belasting in box 3' : 'Boven de vrijstelling: over het volle groene deel betaal je' },
      delen: [['box 1: werk en eigen huis', 'Hier vallen je loon, je uitkering of pensioen en het huis waarin je woont.'], ['box 2: eigen bedrijf', 'Deze box is voor wie minstens 5% van een bv bezit.'], ['box 3: sparen en beleggen', 'Hier telt wat je op 1 januari aan spaargeld en beleggingen hebt.'], ['de vrijstelling', 'Tot deze streep betaal je niets, hoe het geld ook is belegd.'], ['het belaste deel', 'Alleen dit deel boven de streep telt mee voor de belasting.']],
      teken(v) {
        return vast + kist(336, 270, () => '') + (v > 0.01 ? vak(347, f(y(Math.min(v, V))), 248, f(BODEM - y(Math.min(v, V))), LICHT, 1.3) : '') + (v > V ? vak(347, f(y(v)), 248, f(y(V) - y(v)), ACC, 1.3) : '') +
          reeks(Math.floor(v * 10), i => lijn(`M347 ${f(y((i + 1) / 10))}H595`, 0.9, i + 1 > 4 ? 'style="stroke:var(--papier)"' : '')) + stippel(`M330 ${f(y(V))}H612`, 2.6) + schrift(87, 108, 1, 30) + schrift(245, 108, 2, 30) + schrift(480, 108, 3, 30);
      },
      plek: v => [[40, 408, 62, 340], [200, 408, 222, 345], ...[[560, 408, 520, v > 0.06 ? 356 : 366]], [622, 226, 604, y(V)], ...(v > V + 0.04 ? [[396, 60, 420, (y(v) + y(V)) / 2]] : [])],
      nummers: v => v > V + 0.04 ? [1, 2, 3, 4, 5] : [1, 2, 3, 4]
    };
  })());

  /* 19 · drie pijlers onder één dak */
  scene('pensioen', (() => {
    const X = [140, 320, 500], NAAM = ['AOW', 'werk', 'zelf'], stand = (t, k) => klem((t - k * 1.1 - 0.15) / 1.05, 0, 1);
    return {
      alt: 'Doorsnede van een tempel met drie zuilen op een fundering. De zuilen heten AOW, werk en zelf en worden een voor een opgebouwd.',
      begin: 0, rust: 3.8,
      knop: { proef: ['Stop als alleen de AOW er staat.', /^De AOW/, 'De AOW is de basis. Wat je via je werk en zelf opbouwt, komt erbovenop.'],
        l: 'Bouw de pijlers op', tijd: [0, 3.8], per: 7, lees: (v, t) => { const n = [0, 1, 2].filter(k => t > k * 1.1 + 1.2).length; return n ? ['De AOW staat', 'AOW en pensioen via je werk', 'Alle drie de pijlers staan'][n - 1] : 'Nog niets opgebouwd'; } },
      delen: [['de AOW', 'Iedereen die hier woont of werkt, bouwt AOW op. De werkenden van nu betalen de AOW van nu.'], ['pensioen via je werk', 'Jij en je werkgever leggen samen in. Het fonds belegt dat geld, vaak tientallen jaren.'], ['wat je zelf regelt', 'Denk aan een lijfrente of eigen spaargeld. Dit is extra belangrijk als je geen pensioen via je werk opbouwt.'], ['je inkomen later', 'Het dak rust op alle zuilen samen. Ontbreekt er een, dan moeten de andere meer dragen.']],
      teken(v, t) {
        const vol = X.map((x, k) => stand(t, k)), klaar = vol[2] >= 1;
        return grond(404) + vak(48, 384, 544, 20, HALF, 1.5) + vak(66, 364, 508, 20, LICHT, 1.5) + (klaar ? '' : '<g class="weg">') + pad('M44 116L320 22L596 116Z', LICHT, 1.8) + pad('M112 106L320 36L528 106Z', PAP, 1.2) + vak(44, 116, 552, 20, HALF, 1.6) + (klaar ? '' : '</g>') +
          [276, 320, 364].map((x, i) => mens(x, 106, i === 1 ? ACC : PAP, 0.72 - Math.abs(i - 1) * 0.12)).join('') +
          X.map((x, k) => { const n = 9, h = 22, af = vol[k] * n; return stippel(`M${x - 38} 364V136M${x + 38} 364V136`, 1) + reeks(Math.ceil(af), i => { const val = i === Math.floor(af) ? (1 - (af - i)) * -20 : 0, y = 352 - (i + 1) * h + val; return vak(x - 34, f(y), 68, h, ACC, 1.3) + lijn(`M${x - 34 + 14} ${f(y)}v${h}M${x - 6} ${f(y)}v${h}M${x + 8} ${f(y)}v${h}`, 1, 'style="stroke:var(--papier)"') + vak(x + 18, f(y), 16, h, 'url(#ets-accent-diep)', 1); }) +
            vak(x - 44, 352, 88, 12, PAP, 1.4) + (vol[k] >= 1 ? vak(x - 44, 136, 88, 18, PAP, 1.4) : '') + schrift(x, 432, NAAM[k], 22, 'class="om"'); }).join('');
      },
      plek: () => [[60, 250, 112, 300], [230, 250, 292, 300], [590, 250, 528, 300], [90, 40, 190, 84]]
    };
  })());

  /* 20 · een huis dat je steen voor steen van de bank terugkoopt */
  scene('lenen', (() => {
    const X = 120, B = 400, Y = 392, H = 224, R = 14, K = 16, h = H / R, b = B / K, N = R * K;
    return {
      alt: 'Een huis van baksteen met een doorgesneden dak. De stenen worden van onder naar boven groen: dat deel is afgelost.',
      begin: 0, rust: 4,
      knop: { proef: ['Los ongeveer de helft af.', /^(4[5-9]|5[0-5])%/, 'Over het deel dat je hebt afgelost, betaal je geen rente meer. De andere helft is nog van de lening.'],
        l: 'Afgelost', tijd: [0, 10], per: 13, lees: v => Math.round(v * 100) + '% afgelost' + (v > 0.995 ? ': het huis is helemaal van jou' : '') },
      delen: [['afgelost', 'Elke steen staat voor een stukje van de lening dat je hebt terugbetaald.'], ['nog geleend', 'Over dit deel betaal je elke maand rente. Het wordt kleiner, dus de rente ook.'], ['het onderpand', 'Je woont er vanaf de eerste dag in. Kun je niet meer betalen, dan mag de bank het huis verkopen.']],
      teken(v) {
        const n = v * N;
        return grond(Y) + pad(`M${X - 34} ${Y - H}L320 36L${X + B + 34} ${Y - H}Z`, HALF, 1.8) + pad(`M${X + 14} ${Y - H}L320 58L${X + B - 14} ${Y - H}Z`, PAP, 1.4) + lijn(`M320 58V${Y - H}M220 113V${Y - H}M420 113V${Y - H}M220 134H420`, 3) + lijn(`M320 134L252 ${Y - H}M320 134L388 ${Y - H}`, 1.6) + vak(450, 58, 34, 66, STEEN, 1.5) +
          vak(X, Y - H, B, H, PAP, 1.8) + reeks(N, i => { const r = Math.floor(i / K), x = X + (i % K) * b, y = Y - (r + 1) * h, schuin = r % 2 ? b / 2 : 0, x1 = Math.max(X, x - schuin), x2 = x + b - schuin; return vak(f(x1), f(y), f(x2 - x1), f(h), i < n ? ACC : PAP, 0.8) + (schuin && i % K === K - 1 ? vak(f(x2), f(y), f(schuin), f(h), i < n ? ACC : PAP, 0.8) : ''); }) +
          vak(356, 296, 80, 96, HALF, 1.8) + vak(366, 306, 60, 36, PAP, 1.2) + rond(424, 352, 3.5, PAP, 1.3) + vak(160, 290, 130, 58, LICHT, 1.8) + lijn('M225 290V348M160 319H290', 2.4) + [[184, 200], [372, 200]].map(([x, y]) => vak(x, y, 80, 46, LICHT, 1.8) + lijn(`M${x + 40} ${y}v46`, 2.4)).join('') + lijn(`M${X} ${Y - H}V${Y}M${X + B} ${Y - H}V${Y}`, 1.8);
      },
      plek(v) { const y = Y - v * H, u = []; if (v > 0.06) u.push([50, 330, X + 14, Math.max(y + 8, Y - 40)]); if (v < 0.94) u.push([594, 220, X + B - 12, Math.min(y - 8, Y - H + 40)]); u.push([540, 60, 400, 92]); return u; },
      nummers: v => [...(v > 0.06 ? [1] : []), ...(v < 0.94 ? [2] : []), 3]
    };
  })());

  /* 21 · de hele route: twintig haltes de berg op */
  scene('overzicht', (() => {
    const pad_ = u => [320 + (250 - 178 * u) * Math.sin(u * 15.6 + 0.4), 404 - u * 336];
    // haltes op gelijke afstand langs het pad
    const HALTE = (() => { const q = Array.from({ length: 801 }, (_, i) => pad_(i / 800)), l = [0]; for (let i = 1; i <= 800; i++) l.push(l[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); return Array.from({ length: 20 }, (_, k) => q[l.findIndex(d => d >= l[800] * k / 19 - 0.001)]); })(), halte = i => HALTE[i];
    const bocht = 'M' + Array.from({ length: 200 }, (_, i) => pad_(i / 199).map(f).join(' ')).join('L');
    const af = i => window.TONEEL.af(i);
    return {
      alt: 'Een berg met een slingerend pad langs twintig haltes, voor elk hoofdstuk één. Haltes die je hebt afgerond zijn groen.',
      delen: [['deel 1: geld en economie', 'Haltes 1 tot en met 6. Hier leer je wat geld, prijzen, rente en banken doen.'], ['deel 2: aandelen en beleggen', 'Haltes 7 tot en met 12, van je eerste aandeel tot wat kosten en gedrag je kosten.'], ['deel 3: crypto en blockchain', 'Haltes 13 tot en met 16, over geld zonder bank en de risico’s daarvan.'], ['deel 4: de Nederlandse praktijk', 'Haltes 17 tot en met 20, over je eigen spaargeld, belasting, pensioen en huis.']],
      teken() {
        return pad('M0 424L60 330L130 270L190 160L262 92L320 24L384 96L446 170L520 262L590 340L640 424Z', LICHT, 1.8) + pad('M320 24L384 96L446 170L520 262L590 340L640 424H420L400 330L360 240L372 150Z', HALF, 0) + lijn('M320 24L372 150L360 240L400 330L420 424', 0.8) +
          `<path d="${bocht}" fill="none" stroke="var(--inkt)" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><path d="${bocht}" fill="none" stroke="var(--papier)" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>` +
          reeks(20, i => { const [x, y] = halte(i), ja = af(i); return rond(f(x), f(y), 14, ja ? ACC : PAP, 1.5) + `<text x="${f(x)}" y="${f(y + 6)}" text-anchor="middle" class="om" style="font:700 17px var(--titel);fill:${ja ? 'var(--op-accent)' : 'var(--inkt)'}">${i + 1}</text>`; }) +
          lijn('M320 62V20', 2) + pad('M320 20l30 9l-30 9Z', ACC, 1.4) + vak(0, 424, 640, 16, AARDE, 0) + lijn('M0 424H640', 1.6);
      },
      cijfers: ['1–6', '7–12', '13–16', '17–20'], plek: () => []
    };
  })());
})();
