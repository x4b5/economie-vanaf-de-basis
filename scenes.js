/* De platen van Economie vanaf de basis: per hoofdstuk één doorsnede als reisaffiche, in een vlak van 640 bij 440.
   Tekenregels: grote vlakken zonder omtrek, schaduw is een tweede tint, goud is altijd geld, rood is wat misgaat.
   De plaat blijft licht op een donker scherm, dus alle kleuren hier liggen vast.
   teken(v, t) geeft de tekening bij stand v van de schuif (0 tot 1) en tijd t; plek(v, t) zegt waar de cijfers staan:
   [x en y van het cijfer, x en y van het onderdeel]. delen zijn de namen en de uitleg bij die cijfers, kort de namen in de tekening.
   knop.proef = [vraag, patroon, uitleg]: gelukt als de tekst bij de stand aan het patroon voldoet. */
(function () {
  'use strict';
  const { scene, klem, zacht, mix } = window.TONEEL, { reeks, f1: f } = window.Helder;
  const INKT = '#10223a', WIT = '#ffffff', LUCHT = '#a9ddf8', LUCHT2 = '#d3eefc', ZEE = '#2f97d4', ZEE2 = '#1f7ab5', GOUD = '#ffb938', GOUD2 = '#e8921a', GOUD3 = '#ffe09a', ROOD = '#ee5a45', ROOD2 = '#c8402f',
    GROEN = '#43b078', GROEN2 = '#2c8a5b', GRAS = '#9bd6a0', AARDE = '#dba566', AARDE2 = '#c58d4e', ZAND = '#f8dfae', CREME = '#fff4dc', STAAL = '#8fa6bc', STAAL2 = '#647d96', LICHT = '#dfe9f2', HOUT = '#c98b51', HOUT2 = '#a56c37', ROZE = '#f8a792', BLAUW = '#2a62c9', BLAUW2 = '#1d4696';
  const SCHADUW = 'rgba(16,34,58,.16)', GLANS = 'rgba(255,255,255,.34)', TAU = Math.PI * 2;
  const vlak = (d, k, extra) => `<path d="${d}" fill="${k}" ${extra || ''}/>`;
  const vak = (x, y, b, h, k, rx) => `<rect x="${f(x)}" y="${f(y)}" width="${f(Math.max(0, b))}" height="${f(Math.max(0, h))}" fill="${k}"${rx ? ` rx="${rx}"` : ''}/>`;
  const rond = (x, y, r, k) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${k}"/>`;
  const ovaal = (x, y, a, b, k) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(a)}" ry="${f(b)}" fill="${k}"/>`;
  const lijn = (d, k, dik, extra) => `<path d="${d}" fill="none" stroke="${k}" stroke-width="${dik || 3}" stroke-linecap="round" stroke-linejoin="round" ${extra || ''}/>`;
  const stippel = (d, k, dik) => lijn(d, k || INKT, dik || 2.4, 'stroke-dasharray="1 7"');
  const groep = (x, y, s, draai) => `<g transform="translate(${f(x)} ${f(y)})${draai ? ` rotate(${f(draai)})` : ''}">${s}</g>`;
  const schrift = (x, y, s, maat, k) => `<text x="${f(x)}" y="${f(y)}" text-anchor="middle" style="font:700 ${maat || 20}px var(--titel);fill:${k || INKT}">${s}</text>`;
  const dobbel = zaad => () => (zaad = (zaad * 16807) % 2147483647) / 2147483647; // steeds dezelfde worpen, zodat een plaat niet verspringt

  /* ------- omgeving ------- */
  const lucht = (a, b) => vak(0, 0, 640, 440, a || LUCHT) + (b ? vak(0, 150, 640, 290, b) : '');
  const zon = (x, y, r) => rond(x, y, r * 2.1, 'rgba(255,255,255,.22)') + rond(x, y, r * 1.55, 'rgba(255,255,255,.28)') + rond(x, y, r, '#ffd35c');
  const wolk = (x, y, s) => groep(x, y, `<g transform="scale(${s || 1})">${rond(0, 0, 15, WIT)}${rond(20, -9, 20, WIT)}${rond(43, 0, 14, WIT)}${vak(-15, 0, 72, 15, WIT, 7.5)}</g>`);
  const boom = (x, y, s) => vak(x - 3 * s, y - 34 * s, 6 * s, 34 * s, HOUT2) + rond(x, y - 48 * s, 22 * s, GROEN) + rond(x + 7 * s, y - 43 * s, 15 * s, GROEN2);

  /* ------- munten ------- */
  function munt(x, y, r, plat, k) { // plat maakt de munt smaller, alsof hij draait
    const b = r * (plat == null ? 1 : Math.max(0.22, plat));
    return ovaal(x, y, b, r, k ? k[1] : GOUD2) + ovaal(x - b * 0.1, y - r * 0.1, b * 0.84, r * 0.84, k ? k[0] : GOUD) + (r > 7 ? ovaal(x - b * 0.1, y - r * 0.1, b * 0.2, r * 0.46, k ? k[1] : GOUD2) : '');
  }
  const GELD = [GOUD, GOUD2, GOUD3], WINST = [GROEN, GROEN2, '#a8e3c2'], VERLIES = [ROOD, ROOD2, '#ffb5a6'], INLEG = [BLAUW, BLAUW2, '#a9c4f5'];
  function stapel(x, y, n, rx, h, k) { // n munten van h hoog, met de voet op y
    if (n <= 0) return ''; k = k || GELD;
    const ry = rx * 0.3, H = n * h;
    return vlak(`M${f(x - rx)} ${f(y)}v${f(-H)}h${2 * rx}v${f(H)}a${rx} ${f(ry)} 0 0 1 ${-2 * rx} 0Z`, k[0]) + vlak(`M${f(x + rx * 0.35)} ${f(y + ry * 0.9)}V${f(y - H)}h${f(rx * 0.65)}v${f(H)}q${f(-rx * 0.15)} ${f(ry * 0.7)} ${f(-rx * 0.65)} ${f(ry * 0.9)}Z`, k[1]) +
      lijn(reeks(Math.max(0, Math.ceil(n) - 1), i => `M${f(x - rx)} ${f(y - (i + 1) * h)}a${rx} ${f(ry)} 0 0 0 ${2 * rx} 0`), k[2], 1.3) + ovaal(x, y - H, rx, ry, k[2]);
  }

  /* ------- mensen: nummer i kiest kleding, haar en huid; grijs voor wie misgrijpt ------- */
  const KLEREN = [[ROOD, ROOD2], [BLAUW, BLAUW2], [GROEN, GROEN2], ['#8b5fd0', '#6c43ae'], ['#ff8f4d', '#dd6d2b'], ['#1fa7a0', '#14807a'], ['#e85d9a', '#c23f79']], HUID = ['#f7c9a3', '#b97a4e', '#f2b98c', '#8a5533', '#fbd7b8'], HAAR = ['#5b3420', '#1f1a24', '#c9762c', '#2d2019', '#e6b04a'];
  function mens(x, y, s, i, grijs) {
    const [k, d] = grijs ? ['#c4d0db', '#a9b8c6'] : KLEREN[i % 7], h = grijs ? '#dbe3ea' : HUID[i % 5], r = grijs ? '#a9b8c6' : HAAR[(i * 3 + 1) % 5], b = grijs ? '#a9b8c6' : i % 2 ? '#34455e' : '#4b5f86';
    return `<g transform="translate(${f(x)} ${f(y)}) scale(${s || 1})">` + vak(-9, -26, 8, 26, b, 3) + vak(1, -26, 8, 26, b, 3) + vlak('M-13 -20v-16q0 -12 13 -12t13 12v16Z', k) + lijn('M10 -37l3 16', d, 6) + vak(-3.5, -53, 7, 8, h) + rond(0, -60, 10, h) + vlak('M-11 -58c-2 -18 24 -18 22 0c-3 -5 -8 -7 -13 -6t-9 6Z', r) + '</g>';
  }

  /* 1 · drie werkplaatsen, met eronder de buis waar het geld rondgaat */
  scene('geld', (() => {
    const lus = u => { // buis: rechthoek met ronde hoeken, u van 0 tot 1
      const x0 = 74, x1 = 566, y0 = 322, y1 = 396, r = (y1 - y0) / 2, L = x1 - x0 - 2 * r, B = Math.PI * r, T = 2 * L + 2 * B; let d = ((u % 1) + 1) % 1 * T;
      if (d < L) return [x0 + r + d, y0]; d -= L;
      if (d < B) { const a = d / r - Math.PI / 2; return [x1 - r + r * Math.cos(a), y0 + r + r * Math.sin(a)]; } d -= B;
      if (d < L) return [x1 - r - d, y1]; d -= L;
      const a = d / r + Math.PI / 2; return [x0 + r + r * Math.cos(a), y0 + r + r * Math.sin(a)];
    };
    const huis = (x, muur, dak, dak2, binnen) => vak(x + 6, 116, 164, 152, muur) + vak(x + 6, 254, 164, 14, HOUT) + vlak(`M${x - 12} 122L${x + 88} 46L${x + 188} 122Z`, dak) + vlak(`M${x + 88} 46L${x + 188} 122H${x + 160}L${x + 88} 67Z`, dak2) + vlak(`M${x + 24} 116L${x + 88} 67L${x + 152} 116Z`, CREME) +
      vak(x, 114, 176, 9, dak2) + vak(x, 114, 11, 154, dak) + vak(x + 165, 114, 11, 154, dak2) + binnen(x);
    const vast = lucht() + zon(212, 46, 17) + wolk(400, 36, 0.8) + wolk(20, 74, 0.6) + vlak('M0 272V206q90 -60 190 -20t210 -14t240 18V272Z', GRAS) + vak(0, 266, 640, 174, AARDE) + vlak('M0 424q160 -20 330 -6t310 -8V440H0Z', AARDE2) + vak(0, 264, 640, 10, GROEN) +
      huis(24, '#ffe3a6', ROOD, ROOD2, x =>
        vak(x + 44, 118, 18, 60, '#cf6b46') + vlak(`M${x + 18} 256v-46a36 36 0 0 1 72 0v46Z`, '#e98a5f') + lijn(`M${x + 24} 226h12M${x + 72} 226h12M${x + 28} 198h10M${x + 68} 198h10M${x + 46} 182h14M${x + 24} 244h10M${x + 74} 244h10`, '#cf6b46', 3) + vlak(`M${x + 34} 254v-34a20 20 0 0 1 40 0v34Z`, '#6d2413') + vlak(`M${x + 38} 254q2 -22 9 -26q0 9 5 11q2 -14 8 -19q1 16 7 20q3 6 3 14Z`, '#ff9d2e') + ovaal(x + 54, 250, 13, 6, '#f3c47d') +
        mens(x + 112, 256, 1.12, 0) + vak(x + 102, 176, 20, 8, WIT, 3) + rond(x + 105, 175, 7, WIT) + rond(x + 113, 172, 8, WIT) + rond(x + 120, 175, 7, WIT) + vak(x + 122, 226, 42, 7, HOUT2) + vak(x + 126, 232, 5, 24, HOUT2) + vak(x + 156, 232, 5, 24, HOUT2) + ovaal(x + 134, 220, 11, 7, '#d9914a') + ovaal(x + 152, 220, 11, 7, '#d9914a') + ovaal(x + 143, 211, 11, 7, '#eaa95e')) +
      huis(232, '#c9efe3', BLAUW, BLAUW2, x =>
        vak(x + 20, 140, 46, 66, '#7fc4b4', 23) + vak(x + 25, 145, 36, 56, '#e9fbff', 18) + lijn(`M${x + 34} 178l16 -20`, WIT, 4) + vak(x + 16, 214, 56, 7, HOUT2) + vak(x + 24, 203, 7, 11, ROZE, 2) + vak(x + 36, 200, 7, 14, '#8b5fd0', 2) + vak(x + 60, 221, 5, 35, HOUT2) + vak(x + 22, 221, 5, 35, HOUT2) +
        vlak(`M${x + 82} 232h44v-46q0 -5 5 -5h3q5 0 5 5v58h-57Z`, ROOD) + vak(x + 106, 244, 8, 10, STAAL2) + vak(x + 92, 252, 36, 5, STAAL2, 2) + `<g transform="translate(${x + 110} 246)">${rond(0, -62, 10, HUID[1])}${vlak('M-11 -61c-2 -17 24 -17 22 0c-6 -6 -16 -6 -22 0Z', HAAR[1])}${vlak('M-20 -6v-30q0 -13 20 -13t18 13v30Z', WIT)}${vlak('M4 -48q14 1 14 12v30h-10Z', LICHT)}</g>` +
        mens(x + 151, 256, 1.12, 5) + lijn(`M${x + 146} 204l-14 -16M${x + 146} 196l-15 -3`, STAAL2, 3)) +
      huis(440, '#bfe3f7', '#1fa7a0', '#14807a', x =>
        lijn(`M${x + 20} 138H${x + 100}`, STAAL2, 4) + reeks(3, i => `<g transform="translate(${x + 34 + i * 26} 138)">${lijn('M0 0v8', STAAL2, 2)}${vlak('M0 6c12 10 11 30 0 40l-9 12h18l-9 -12c-11 -10 -12 -30 0 -40Z', i % 2 ? ROZE : ZEE)}${rond(0, 16, 2, INKT)}</g>`) +
        mens(x + 122, 256, 1.12, 1) + vlak(`M${x + 112} 186h20l3 -7q-13 -12 -26 0Z`, '#ffd35c') + vak(x + 18, 222, 84, 34, HOUT2, 3) + vak(x + 18, 234, 84, 4, HOUT) + vak(x + 14, 212, 92, 14, WIT, 5) + reeks(3, i => vlak(`M${x + 20 + i * 27} 212q10 -12 20 -1l6 -5v11l-6 -5q-10 9 -20 0Z`, i % 2 ? ROOD : ZEE2)));
    const buis = `<rect x="56" y="304" width="528" height="110" rx="55" fill="${WIT}"/><rect x="92" y="340" width="456" height="38" rx="19" fill="${AARDE2}"/>`;
    const kokers = [112, 320, 528].map(x => vak(x - 15, 262, 30, 50, WIT) + vak(x - 21, 258, 42, 9, LICHT, 3)).join('');
    const aantal = v => Math.round(v * 79) + 1;
    return {
      alt: 'Doorsnede van een dorp met een bakker, een kapper en een visser. Onder de vloer gaan munten door een buis van de een naar de ander.',
      knop: { proef: ['Laat de kring draaien met minder dan twintig munten.', /^(Eén|1?\d) munt/, 'De ruil gaat gewoon door. Een munt raakt niet op: wie hem krijgt, betaalt er de volgende mee.'],
        l: 'Munten in omloop', v: 0.6, lees: v => aantal(v) === 1 ? 'Eén munt gaat de kring rond' : aantal(v) + ' munten gaan de kring rond' },
      kijk: 'Drie winkels boven de grond, met daaronder het geld dat tussen hen rondgaat. Verander met de schuif het aantal munten en kijk of de kring blijft draaien. Klik op een cijfer voor uitleg.',
      delen: [['de bakker', 'De bakker heeft brood en wil een knipbeurt. De kapper hoeft geen brood te willen, want de bakker betaalt met geld.'], ['de kapper', 'De kapper neemt het geld aan, omdat de visser het straks ook aanneemt.'], ['de visser', 'De visser verkoopt vis en koopt met dat geld brood. Zo is de kring rond.'], ['het geld', 'De munten gaan steeds door dezelfde kring. Door ermee te betalen raken ze niet op.']],
      loopt: true,
      kort: ['Bakker', 'Kapper', 'Visser', 'Geld'],
      teken(v, t) { const n = aantal(v); return vast + buis + kokers + reeks(n, i => { const u = i / n + t * 0.035, [x, y] = lus(u); return munt(x, y, 12, Math.abs(Math.cos(t * 1.3 + i))); }); },
      plek: () => [[34, 30, 74, 190], [262, 30, 366, 186], [606, 30, 556, 180], [272, 359, 320, 322]]
    };
  })());

  /* 2 · een ijskar op het strand: de prijs bepaalt de rij en de voorraad */
  scene('prijzen', (() => {
    const kopers = v => 1 + Math.round(8 * (1 - v)), ijs = v => 1 + Math.round(8 * v), prijs = v => '€ ' + (0.5 + v * 4).toFixed(2).replace('.', ',');
    const BOL = [['#ff9fb5', '#e87d97'], ['#a5e3c3', '#7fc9a4'], ['#fff0b8', '#ecd58a'], ['#c99a6b', '#a97b4e']];
    const hoorn = (x, y, i, s) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s || 1})">` + vlak('M-10 0l10 32l10 -32Z', '#e3a657') + lijn('M-5 6l9 10M5 6l-9 10', HOUT, 1.6) + rond(0, -7, 13, BOL[i % 4][0]) + vlak('M3 5a13 13 0 0 0 6 -21a17 17 0 0 1 -6 21Z', BOL[i % 4][1]) + '</g>';
    const wiel = x => rond(x, 384, 30, INKT) + rond(x, 384, 23, WIT) + lijn(reeks(4, i => { const a = i * TAU / 8, c = 23 * Math.cos(a), s = 23 * Math.sin(a); return `M${f(x - c)} ${f(384 - s)}L${f(x + c)} ${f(384 + s)}`; }), STAAL, 3) + rond(x, 384, 7, ROOD);
    const vast = lucht() + zon(92, 78, 34) + wolk(200, 56, 0.9) + vak(0, 214, 640, 120, ZEE) + vak(0, 214, 640, 26, '#58b2e4') + lijn('M40 262q12 -7 24 0t24 0M190 286q12 -7 24 0t24 0M250 254q12 -7 24 0t24 0', GLANS, 3) + vlak('M196 214l0 -52l34 46h-34Z', WIT) + vlak('M192 214v-40l-22 34h22Z', ROZE) + vlak('M168 212h62l-9 14h-44Z', ROOD) +
      vlak('M0 312q160 -20 330 0t310 -8V440H0Z', ZAND) + vlak('M0 414q200 -14 640 0V440H0Z', '#eccb8c') +
      vak(360, 128, 9, 96, STAAL2) + vak(596, 128, 9, 96, STAAL2) + vak(340, 214, 284, 16, WIT, 5) + vak(350, 228, 264, 140, '#1fa7a0', 10) + vak(350, 352, 264, 16, '#14807a', 8) + vak(364, 240, 236, 108, '#e3f8fb', 6) + vak(364, 292, 236, 5, '#a9dde6') + wiel(404) + wiel(560) +
      reeks(8, i => { const a = 358 + i * 31, b = 340 + i * 35.5; return vlak(`M${a} 84h31L${b + 35.5} 128a17.75 15 0 0 1 -35.5 0Z`, i % 2 ? WIT : ROOD); });
    return {
      alt: 'Opengewerkte ijskar. Links staat een rij kopers, in de koelbak liggen ijsjes. Bij een hogere prijs wordt de rij korter en ligt er meer ijs.',
      knop: { proef: ['Zet de prijs zo dat er te weinig is.', /^Te laag/, 'Meer mensen willen kopen dan er te koop is. Verkopers merken dat en verhogen de prijs.'],
        l: 'Prijs', v: 0.5, lees: v => kopers(v) === ijs(v) ? 'In evenwicht: evenveel vraag als aanbod' : ijs(v) > kopers(v) ? 'Te hoog: er blijft over' : 'Te laag: er is te weinig' },
      kijk: 'Een ijskar op het strand. Verschuif de prijs op het bord en vergelijk twee dingen: hoeveel mensen er staan en hoeveel ijsjes er te koop zijn.',
      delen: [['de prijs', 'De prijs is het enige wat je hier verandert. Vraag en aanbod reageren er allebei op.'], ['de rij kopers', 'Hoe lager de prijs, hoe meer mensen een ijsje willen. Dat is de vraag.'], ['het ijs dat te koop is', 'Hoe hoger de prijs, hoe meer ijs de verkoper wil maken. Dat is het aanbod.'], ['het verschil', 'Zijn er kopers zonder ijsje, dan is er een tekort. Blijven er ijsjes over, dan is er een overschot. Alleen bij de evenwichtsprijs is er geen verschil.']],
      kort: ['Prijs', 'Kopers', 'IJs te koop', 'Verschil'],
      teken(v) {
        const k = kopers(v), n = ijs(v), over = Math.abs(k - n);
        return vast + reeks(k, j => { const i = k - 1 - j, x = 312 - i * 34; return mens(x, 412, 1.75, i, i >= n) + (i < n ? hoorn(x + 19, 350, i, 0.62) : ''); }) + reeks(n, i => (i >= k ? ovaal(388 + (i % 5) * 47, (i < 5 ? 267 : 319), 22, 25, 'rgba(238,90,69,.24)') : '') + hoorn(388 + (i % 5) * 47, i < 5 ? 261 : 313, i)) +
          vak(408, 146, 148, 54, WIT, 10) + lijn('M430 128V148M534 128V148', STAAL2, 3) + schrift(482, 184, prijs(v), 32) +
          (over && k > n ? lijn(`M${f(312 - (k - 1) * 34 - 14)} 266v-10H${f(312 - n * 34 + 14)}v10`, ROOD, 4) : '');
      },
      plek(v) { const k = kopers(v), n = ijs(v), x = i => 388 + (i % 5) * 47, y = i => i < 5 ? 262 : 314; return [[606, 34, 520, 156], [30, 172, 312 - (k > 1 ? 1 : 0) * 34, 310], [610, 416, x(n - 1), y(n - 1)], k > n ? [120, 220, 312 - (k + n - 1) * 17, 256] : [306, 200, x(k), y(k)]].slice(0, k === n ? 3 : 4); },
      nummers: v => kopers(v) === ijs(v) ? [1, 2, 3] : [1, 2, 3, 4]
    };
  })());

  /* 3 · hetzelfde briefje, een steeds legere mand */
  scene('inflatie', (() => {
    const DING = [
      [170, 268, (x, y) => vlak(`M${x - 50} ${y}c-10 -56 110 -56 100 0Z`, '#dd9549') + vlak(`M${x + 14} ${y}q22 -20 8 -40c18 6 30 20 28 40Z`, '#bd7630') + lijn(`M${x - 28} ${y - 26}l12 14M${x - 6} ${y - 34}l12 16M${x + 16} ${y - 32}l10 14`, '#f6cd92', 5)],
      [268, 268, (x, y) => vlak(`M${x - 22} ${y}v-66l11 -22v-14h22v14l11 22v66Z`, '#eaf7ff') + vlak(`M${x - 22} ${y}v-52h44v52Z`, WIT) + vlak(`M${x + 8} ${y}v-88l3 -2l11 22v68Z`, '#c5e2f2') + vak(x - 13, y - 112, 26, 12, ROOD, 3)],
      [340, 268, (x, y) => vlak(`M${x - 40} ${y}v-36l80 -10v46Z`, '#ffd24d') + vlak(`M${x - 40} ${y - 36}l54 -26l26 16Z`, '#ffe48c') + rond(x - 16, y - 16, 7, '#eab02a') + rond(x + 14, y - 26, 8, '#eab02a') + rond(x + 22, y - 6, 5, '#eab02a')],
      [424, 268, (x, y) => vak(x - 32, y - 62, 64, 62, ROOD) + vak(x + 18, y - 62, 14, 62, ROOD2) + vlak(`M${x - 32} ${y - 62}l8 -16h48l8 16Z`, '#ffb5a6') + vak(x - 25, y - 44, 44, 26, WIT, 4) + schrift(x - 3, y - 25, 'meel', 17)],
      [232, 206, (x, y) => reeks(3, i => { const a = x + i * 25 - 28, b = y - 13 - (i % 2) * 9; return rond(a, b, 16, i % 2 ? GROEN : ROOD) + rond(a - 5, b - 5, 4, GLANS) + lijn(`M${a} ${b - 14}q2 -8 7 -9`, HOUT2, 3); })],
      [388, 210, (x, y) => vlak(`M${x - 60} ${y - 14}q42 -38 88 0l26 -16v34l-26 -16q-46 32 -88 -2Z`, ZEE) + vlak(`M${x - 60} ${y - 14}q44 12 88 0q-46 30 -88 0Z`, '#a9ddf8') + rond(x - 40, y - 18, 3.4, INKT)]
    ], weg = [0.18, 0.34, 0.5, 0.66], volg = [5, 3, 4, 1];
    const over = v => 6 - weg.filter(w => v > w).length;
    const achter = lucht('#c7eafb') + reeks(8, i => vak(i * 80, 0, 40, 440, '#d8f1fd')) + vak(0, 392, 640, 48, HOUT) + vak(0, 392, 640, 10, '#e0a469');
    const mandje = vlak('M100 268H530L496 408H134Z', '#d99a55') + reeks(5, r => reeks(12, k => { const y = 280 + r * 25, in_ = r * 6.3, b = (412 - 2 * in_) / 12; return (r + k) % 2 ? '' : vak(109 + in_ + k * b, y, b, 21, '#f0be7e', 6); })) + vak(92, 256, 446, 18, HOUT2, 9);
    return {
      alt: 'Opengewerkte boodschappenmand met naast zich steeds hetzelfde briefje van twintig euro. Naarmate de tijd verstrijkt, verdwijnen er boodschappen uit de mand.',
      begin: 0, rust: 5,
      knop: { proef: ['Zoek het moment waarop een groot deel van de mand leeg is.', /groot deel/, 'Op het briefje staat nog steeds 20 euro. Wat je ervoor koopt, werd ongemerkt minder.'],
        l: 'De tijd verstrijkt', tijd: [0, 10.2], per: 13, lees: v => over(v) === 6 ? 'Vandaag: een volle mand' : over(v) > 2 ? 'Je koopt er steeds minder voor' : 'Een groot deel van de mand is leeg' },
      kijk: 'Links ligt een briefje van € 20, rechts loopt de klok. Let op de mand: wat bleek wordt, kun je voor dat briefje niet meer kopen. De schuif zet de tijd vooruit of terug.',
      delen: [['het briefje', 'Het getal op het briefje verandert nooit. Twintig euro blijft twintig euro.'], ['wat je ervoor krijgt', 'Dit is de koopkracht: de spullen die je voor je geld meeneemt.'], ['wat wegviel', 'De bleke spullen pasten er eerst nog bij. De prijzen stegen, dus je neemt minder mee.'], ['de klok', 'Een beetje inflatie merk je in een jaar nauwelijks. Over tientallen jaren telt het op.']],
      kort: ['Briefje', 'Koopkracht', 'Weggevallen', 'Tijd'],
      teken(v) {
        const uit = volg.slice(0, 6 - over(v)), wijzer = v * TAU * 2;
        return achter + lijn('M122 262C120 10 510 10 508 262', HOUT2, 13) + lijn('M122 262C120 10 510 10 508 262', '#d99a55', 5) +
          [4, 5, 0, 1, 2, 3].map(i => { const [x, y, g] = DING[i], s = g(x, y); return uit.includes(i) ? `<g class="weg">${s}</g>` : s; }).join('') + mandje +
          groep(84, 386, vak(-68, -38, 136, 72, SCHADUW, 8) + vak(-70, -42, 136, 72, '#4f8fe6', 8) + vak(-62, -34, 120, 56, '#8fbcf5', 5) + rond(30, -6, 19, '#d5e6fd') + schrift(-24, 5, '€ 20', 30, WIT), -7) +
          rond(570, 104, 52, ROOD) + rond(570, 104, 42, WIT) + lijn(reeks(12, i => { const a = i * TAU / 12; return `M${f(570 + 34 * Math.cos(a))} ${f(104 + 34 * Math.sin(a))}L${f(570 + 36 * Math.cos(a))} ${f(104 + 36 * Math.sin(a))}`; }), STAAL, 3) +
          lijn(`M570 104L${f(570 + 28 * Math.sin(wijzer * 6))} ${f(104 - 28 * Math.cos(wijzer * 6))}`, INKT, 4) + lijn(`M570 104L${f(570 + 18 * Math.sin(wijzer))} ${f(104 - 18 * Math.cos(wijzer))}`, INKT, 6) + rond(570, 104, 5, ROOD);
      },
      plek(v) { const weg_ = 6 - over(v); return [[30, 300, 62, 350], [30, 172, 130, 246], ...(weg_ ? [[610, 220, 440, 200]] : []), [606, 30, 588, 70]]; },
      nummers: v => over(v) < 6 ? [1, 2, 3, 4] : [1, 2, 4]
    };
  })());

  /* 4 · de rente als klep in een waterleiding */
  scene('rente', (() => {
    const W = [LICHT, '#c3d3e1'], G = GOUD, muur = lucht('#c7eafb') + vak(0, 0, 640, 60, '#b5e3f9') + vak(0, 404, 640, 36, STAAL) + vak(0, 404, 640, 8, '#b4c6d6');
    return {
      alt: 'Doorsnede van een waterleiding. Een vat loopt via een klep leeg in een bak. Het handwiel op de klep is de rente: hoe hoger, hoe verder de klep dicht gaat en hoe lager de bak staat.',
      knop: { proef: ['De prijzen stijgen te hard en jij bent de centrale bank. Wat doe je?', /^Hoog/, 'Lenen wordt duurder, mensen geven minder uit en dat remt de prijzen.'],
        l: 'Rente', v: 0.45, lees: v => v < 0.33 ? 'Laag: lenen is goedkoop, mensen geven meer uit' : v > 0.67 ? 'Hoog: lenen is duur, mensen geven minder uit' : 'Ertussenin' },
      kijk: 'Het linkervat staat voor alle leningen die mensen en bedrijven zouden willen, de bak rechts voor wat ze uitgeven. Het rode wiel is de rente. Draai eraan met de schuif en kijk hoeveel er nog door de buis stroomt.',
      delen: [['het handwiel: de rente', 'De centrale bank draait alleen aan dit wiel. De rest volgt vanzelf, maar wel met vertraging.'], ['de klep: hoe duur lenen is', 'Bij een hoge rente gaat de klep dicht. Lenen kost dan veel, dus er wordt minder geleend.'], ['geleend geld', 'Wat er door de buis stroomt, is geld dat mensen en bedrijven lenen om uit te geven.'], ['de bestedingen', 'Staat de bak hoog, dan wordt er veel gekocht en stijgen de prijzen sneller. Zakt hij, dan wordt er minder gekocht en stijgen de prijzen minder snel.']],
      loopt: true,
      kort: ['Rente', 'Klep', 'Geleend geld', 'Bestedingen'],
      teken(v, t) {
        const open = 1 - v * 0.86, peil = 370 - 104 * (1 - v), deint = Math.sin(t * 1.6) * 1.6, dikte = 34 * open;
        const drijf = (n, x0, x1, y, tempo) => reeks(n, i => { const u = (i / n + t * tempo) % 1; return munt(mix(x0, x1, u), y + Math.sin(t * 2 + i * 2) * 1.5, 9, Math.abs(Math.cos(t + i * 1.7))); });
        return muur + vak(54, 230, 16, 176, STAAL2) + vak(160, 230, 16, 176, STAAL2) + lijn('M62 262L168 380M168 262L62 380', STAAL, 6) +
          vak(26, 44, 178, 190, STAAL, 14) + vak(42, 44, 146, 174, '#eef6fb', 6) + vak(42, 86, 146, 132, G, 6) + vak(42, 86, 146, 12, GOUD3) + vak(26, 38, 178, 12, STAAL2, 6) + reeks(9, i => munt(64 + (i % 4) * 34 + (i > 3 && i < 8 ? 14 : 0), 122 + Math.floor(i / 4) * 34 + Math.sin(t * 1.3 + i) * 2, 12, 0.5 + 0.5 * Math.abs(Math.cos(i * 1.3)))) +
          vak(188, 158, 268, 62, STAAL) + vak(188, 171, 268, 36, '#eef6fb') + vak(394, 171, 74, 86, STAAL) + vak(406, 171, 48, 90, '#eef6fb') + vak(188, 171, 118, 36, G) + vak(306, 207 - dikte, 100, dikte, G) + vak(406, 207 - dikte * 0.9, 48, dikte * 0.9, G) + vak(406 + (48 - 44 * open) / 2, 202, 44 * open, peil - 200, G) +
          (open > 0.35 ? drijf(3, 196, 400, 207 - Math.min(dikte, 26) / 2, 0.16) : drijf(2, 196, 280, 190, 0.05)) +
          // klephuis met schuif en handwiel
          vak(276, 116, 62, 46, STAAL2, 6) + vak(292, 126 + 34 * v * 0.86, 30, 48, ROOD2, 4) + vak(302, 62, 10, 74 + 28 * v, STAAL2) +
          ovaal(307, 60, 62, 18, ROOD) + ovaal(307, 58, 48, 11, '#c7eafb') + lijn(reeks(3, i => { const a = v * 9 + i * TAU / 6; return `M${f(307 - 52 * Math.cos(a))} ${f(59 - 13 * Math.sin(a))}L${f(307 + 52 * Math.cos(a))} ${f(59 + 13 * Math.sin(a))}`; }), ROOD, 6) + ovaal(307, 57, 12, 7, ROOD2) +
          // bak met wat er wordt uitgegeven
          vak(330, 252, 284, 140, STAAL, 10) + vak(344, 252, 256, 126, '#eef6fb', 4) + vak(406 + (48 - 44 * open) / 2, 252, 44 * open, peil - 250, G) + vlak(`M344 ${f(peil + deint)}q32 ${f(deint * 2 - 5)} 64 0t64 0t64 0t64 0V374a4 4 0 0 1 -4 4H348a4 4 0 0 1 -4 -4Z`, G) + reeks(Math.round(2 + (1 - v) * 9), i => munt(366 + (i % 6) * 42 + (i > 5 ? 20 : 0), 362 - Math.floor(i / 6) * 28 + Math.sin(t * 1.4 + i) * 2, 11, 0.45 + 0.5 * Math.abs(Math.cos(i * 2.1)))) +
          lijn(reeks(4, i => `M600 ${278 + i * 24}h-14`), STAAL2, 3) + vak(350, 390, 18, 16, STAAL2) + vak(576, 390, 18, 16, STAAL2);
      },
      plek(v) { return [[420, 34, 362, 56], [222, 118, 300, 150], [500, 190, 430, 214], [606, 226, 540, 370 - 104 * (1 - v) + 8]]; }
    };
  })());

  /* 5 · een opengewerkte bank */
  scene('banken', (() => {
    const zuil = x => vak(x - 11, 116, 22, 178, WIT) + vak(x + 3, 116, 8, 178, LICHT) + vak(x - 17, 108, 34, 12, WIT, 3) + vak(x - 17, 288, 34, 12, WIT, 3);
    const vast = lucht() + wolk(40, 60, 0.9) + wolk(530, 46, 0.8) + vlak('M0 300V220q80 -40 160 -10t320 0t160 -6V300Z', GRAS) + boom(60, 300, 1.2) + boom(596, 300, 1.05) + vak(0, 300, 640, 140, AARDE) + vlak('M0 420q160 -16 330 -4t310 -8V440H0Z', AARDE2) + vak(0, 296, 640, 10, GROEN) +
      vak(156, 104, 328, 198, '#ffe9bd') + vak(156, 206, 328, 94, '#ffdf9f') + vlak('M130 94L320 12L510 94Z', BLAUW) + vlak('M320 12L510 94H470L320 30Z', BLAUW2) + rond(320, 62, 20, GOUD) + schrift(320, 71, '€', 25) + vak(130, 90, 380, 20, WIT, 3) + vak(130, 104, 380, 6, LICHT) + zuil(164) + zuil(476) +
      vak(188, 304, 264, 122, STAAL2, 8) + vak(204, 316, 232, 98, '#d9e6f1', 4) + rond(392, 365, 36, STAAL) + rond(392, 365, 27, LICHT) + lijn('M392 344V386M371 365H413', STAAL2, 5) + rond(392, 365, 8, STAAL2) + stapel(232, 406, 5, 17, 8) + stapel(272, 406, 7, 17, 8) + stapel(312, 406, 4, 17, 8) +
      mens(246, 300, 1.55, 1) + vak(204, 252, 104, 50, HOUT) + vak(204, 252, 104, 8, '#e3ad72') + vak(196, 244, 120, 10, HOUT2, 4) + mens(342, 302, 1.55, 4) + vak(286, 236, 22, 8, WIT, 1);
    return {
      alt: 'Opengewerkte bank. Aan de balie wordt een lening gegeven, in het grootboek groeien beide bladzijden even hard, en nieuwe munten rollen naar buiten. De kluis in de kelder verandert niet.',
      knop: { proef: ['Zorg dat er geen nieuw geld bij komt.', /^Geen/, 'Een bank maakt geld op het moment dat ze een lening geeft. Geen leningen, geen nieuw geld.'],
        l: 'Nieuwe leningen', v: 0.7, lees: v => v < 0.05 ? 'Geen leningen: er komt geen geld bij' : v < 0.6 ? 'Weinig leningen: er komt weinig geld bij' : 'Veel leningen: er komt veel geld bij' },
      kijk: 'Een bank, opengewerkt. In het midden de balie, onder de grond de kluis, buiten het geld dat al rondgaat. Geef met de schuif meer of minder leningen en kijk waar er geld bij komt.',
      delen: [['de balie', 'Hier vraagt iemand een lening. De bank kijkt of diegene kan terugbetalen en zet dan een bedrag op de rekening.'], ['het grootboek', 'Links komt de lening te staan, rechts het nieuwe geld op de rekening. Beide bladzijden groeien even hard.'], ['nieuw geld', 'Dit geld bestond daarvoor nog niet. Wie het krijgt, geeft het uit, en zo komt het in omloop.'], ['de kluis', 'Hier verandert niets. De bank leent dus niet het spaargeld van een ander uit de kluis uit.']],
      loopt: true,
      kort: ['Balie', 'Grootboek', 'Nieuw geld', 'Kluis'],
      teken(v, t) {
        const n = v < 0.05 ? 0 : Math.round(v * 14), h = v < 0.05 ? 0 : v * 62, rol = (i, kant) => { const u = (i / n + (kant < 0 ? 0.5 / n : 0) + t * 0.07) % 1; return munt(kant < 0 ? 128 - u * 140 : 512 + u * 140, 284 - Math.abs(Math.sin(u * 9)) * 40 * (1 - u), 13, Math.abs(Math.cos(u * 14))); };
        return vast + vlak('M368 204V122q26 -10 45 2q19 -12 45 -2V204q-26 -10 -45 2q-19 -12 -45 -2Z', HOUT2) + vlak('M373 199V120q22 -8 40 2q18 -10 40 -2V199q-22 -8 -40 2q-18 -10 -40 -2Z', WIT) + lijn('M413 124V200', LICHT, 3) + (h ? vak(380, 196 - h, 26, h, ROOD, 2) + vak(420, 196 - h, 26, h, GOUD, 2) : '') + lijn('M380 197h26M420 197h26', STAAL2, 2.5) +
          reeks(n, i => rol(i, 1)) + reeks(n, i => rol(i, -1));
      },
      plek: v => [[34, 146, 214, 250], [606, 126, 446, 150], ...(v < 0.05 ? [] : [[606, 200, 560, 262]]), [560, 372, 420, 372]],
      nummers: v => v < 0.05 ? [1, 2, 4] : [1, 2, 3, 4]
    };
  })());

  /* 6 · negen banken als dominostenen */
  scene('crises', (() => {
    const n = 9, W = 26, V = 58, L = 196, raak = Math.asin((V - W) / L), hoek = new Array(n).fill(0);
    function reken(t) { // elke steen leunt op de volgende: de hoek volgt uit die van zijn buurman
      const g = klem((t - 1) / 0.3, 0, n - 1 + 2.2), m = Math.min(n - 1, Math.floor(g)); hoek.fill(0);
      hoek[m] = m === n - 1 ? 1.2 * Math.pow(klem((g - m) / 2.2, 0, 1), 2) : raak * (g - m);
      for (let k = m - 1; k >= 0; k--) hoek[k] = Math.min(1.5, hoek[k + 1] + Math.asin(klem((V * Math.cos(hoek[k + 1]) - W) / L, -1, 1)));
    }
    const geraakt = t => Math.min(n, Math.max(0, Math.ceil((t - 1) / 0.3)));
    const steen = om => vlak(`M0 ${-L}l12 -9V-9L0 0Z`, om ? ROOD2 : BLAUW2) + vlak(`M${-W} ${-L}l12 -9h${W}l-12 9Z`, om ? '#ffb5a6' : '#8fb2f2') + vak(-W, -L, W, L, om ? ROOD : BLAUW) + vlak(`M${-W + 3} ${-L + 26}L${-W / 2} ${-L + 13}L-3 ${-L + 26}Z`, WIT) + reeks(3, i => vak(-W + 4 + i * 7, -L + 29, 4, 22, WIT)) + vak(-W + 3, -L + 53, W - 6, 4, WIT) + reeks(6, i => vak(-W + 5, -L + 68 + i * 19, 6, 10, GLANS) + vak(-11, -L + 68 + i * 19, 6, 10, GLANS));
    const tafel = lucht('#ffe6b3') + rond(320, 330, 270, '#ffeec9') + rond(320, 330, 200, '#fff5de') + vak(0, 330, 640, 22, '#e0a469') + vak(0, 350, 640, 16, HOUT) + vak(52, 366, 40, 74, HOUT2) + vak(548, 366, 40, 74, HOUT2);
    return {
      alt: 'Negen banken als dominostenen op een tafel. Valt de eerste, dan leunt die op de volgende, en zo verder.',
      begin: 0, rust: 2.2,
      knop: { proef: ['Zet de schuif zo dat er precies drie banken geraakt zijn.', /^3 van/, 'Eén bank in de problemen raakt de volgende. Grijpt een overheid of centrale bank op tijd in, bijvoorbeeld door banken geld te lenen, dan blijft de rest overeind.'],
        l: 'Geef de eerste een duwtje', tijd: [0.9, 4.06], per: 7, lees: (v, t) => { const om = geraakt(t); return om ? om + ' van de 9 geraakt' : 'Alles staat nog'; } },
      kijk: 'Elke steen is een bank. Ze leenden elkaar geld en staan daarom dicht op elkaar. Rood is een bank die omvalt. Geef met de schuif de eerste een duwtje en kijk hoe ver het doorloopt.',
      delen: [['de eerste bank', 'Deze bank gaf leningen die niet worden terugbetaald. Ze kan haar eigen schulden niet meer betalen.'], ['de volgende bank', 'Die had geld uitgeleend aan de eerste bank en krijgt het niet terug. Nu wankelt zij ook.'], ['de laatste bank', 'Die deed zelf niets verkeerd. Toch valt ze ook om, als niemand op tijd ingrijpt.']],
      kort: ['Eerste bank', 'Volgende bank', 'Laatste bank'],
      teken(v, t) {
        reken(t);
        return tafel + reeks(n, k => { const i = n - 1 - k; return groep(48 + i * V + W, 330, steen(i < geraakt(t)), hoek[i] * 180 / Math.PI); });
      },
      plek(v, t) { reken(t); const top = (k, h) => { const x = 48 + k * V + W, a = hoek[k]; return [x - 13 * Math.cos(a) + h * Math.sin(a), 330 - h * Math.cos(a) - 13 * Math.sin(a)]; }, a = top(0, 120), b = top(1, 90), c = top(8, 120); return [[30, 34, ...a], [190, 74, ...b], [606, 34, ...c]]; }
    };
  })());

  /* 7 · een taart in acht punten */
  scene('aandeel', (() => {
    const N = 8, R = 212, Q = 92, H = 92, CX = 306, CY = 196, deel = v => Math.round(v * N);
    const punt = (k, mijn) => {
      const a0 = -Math.PI / 2 + k * TAU / N, a1 = a0 + TAU / N, m = (a0 + a1) / 2, d = mijn ? 34 : 4, x = CX + d * Math.cos(m), y = CY + d * 0.55 * Math.sin(m);
      const P = a => [x + R * Math.cos(a), y + Q * Math.sin(a)], [ax, ay] = P(a0), [bx, by] = P(a1), [top, zij, zij2] = mijn ? ['#58b4ea', ZEE, ZEE2] : ['#ffc3d1', '#f59ab1', '#e27f99'];
      // het snijvlak: glazuur, cake, jam, cake
      const snede = (px, py) => { const band = (u, w, c) => vlak(`M${f(x)} ${f(y + H * u)}L${f(px)} ${f(py + H * u)}v${f(H * w)}L${f(x)} ${f(y + H * (u + w))}Z`, c); return band(0, 0.14, top) + band(0.14, 0.33, '#ffe3a3') + band(0.47, 0.1, ROOD) + band(0.57, 0.33, '#ffd98a') + band(0.9, 0.1, '#e6b45c'); };
      let s = '';
      if (Math.cos(a0) < -0.01) s += snede(ax, ay);
      if (Math.cos(a1) > 0.01) s += snede(bx, by);
      const b0 = Math.max(a0, 0), b1 = Math.min(a1, Math.PI);
      if (b1 > b0 + 0.01) {
        const [cx, cy] = P(b0), [ex, ey] = P(b1); s += vlak(`M${f(cx)} ${f(cy)}A${R} ${Q} 0 0 1 ${f(ex)} ${f(ey)}v${H}A${R} ${Q} 0 0 0 ${f(cx)} ${f(cy + H)}Z`, zij) + vlak(`M${f(cx)} ${f(cy + H * 0.8)}A${R} ${Q} 0 0 1 ${f(ex)} ${f(ey + H * 0.8)}v${f(H * 0.2)}A${R} ${Q} 0 0 0 ${f(cx)} ${f(cy + H)}Z`, zij2);
        s += reeks(4, i => { const [px, py] = P(mix(b0, b1, (i + 0.5) / 4)); return vak(px - 8, py - 2, 16, 18 + (i * 7 + k * 5) % 13, top, 8); });
      }
      s += vlak(`M${f(x)} ${f(y)}L${f(ax)} ${f(ay)}A${R} ${Q} 0 0 1 ${f(bx)} ${f(by)}Z`, top) + lijn(`M${f(x + 10 * Math.cos(m))} ${f(y + 5 * Math.sin(m))}L${f(mix(x, ax, 0.94))} ${f(mix(y, ay, 0.94))}`, GLANS, 2.5);
      return { s, y: y + Q * 0.6 * Math.sin(m), top: [x + R * 0.64 * Math.cos(m), y + Q * 0.64 * Math.sin(m)] };
    };
    const alle = v => Array.from({ length: N }, (_, k) => punt(k, k < deel(v)));
    return {
      alt: 'Een aangesneden taart in acht punten. De punten die van jou zijn, staan een stukje naar buiten.',
      knop: { proef: ['Word eigenaar van precies de helft.', /^4 van/, 'De helft van de aandelen is ook de helft van elke winst die wordt uitgekeerd.'],
        l: 'Jouw deel van het bedrijf', v: 0.125, lees: v => deel(v) + ' van de 8 punten: ' + (deel(v) * 12.5).toString().replace('.', ',') + '% van het bedrijf' },
      kijk: 'De taart is een heel bedrijf, verdeeld in acht gelijke aandelen. Blauw is van jou, roze van anderen, en elke munt is uitgekeerde winst. Verander met de schuif hoeveel punten je hebt.',
      delen: [['jouw aandelen', 'Elke punt is een aandeel. Je bezit een stukje van het hele bedrijf, niet een bepaalde machine of kamer.'], ['aandelen van anderen', 'Zij delen op dezelfde manier mee. Wie meer punten heeft, heeft ook meer stemmen.'], ['uitgekeerde winst', 'Keert het bedrijf winst uit, dan krijgt elke punt evenveel. Dat heet dividend.']],
      kort: ['Van jou', 'Van anderen', 'Winst per punt'],
      teken(v) {
        const pt = alle(v);
        return lucht('#ffe6b3') + rond(306, 250, 250, '#ffeec9') + vlak('M0 330H640V440H0Z', '#1fa7a0') + vlak('M0 330H640V344H0Z', '#4cc4bb') + ovaal(CX, CY + H + 28, 284, 112, SCHADUW) + ovaal(CX, CY + H + 16, 284, 116, LICHT) + ovaal(CX, CY + H + 9, 284, 116, WIT) + ovaal(CX, CY + H + 8, 250, 100, '#eef4f9') +
          pt.slice().sort((a, b) => a.y - b.y).map(q => q.s).join('') + pt.map(q => ovaal(q.top[0], q.top[1] + 5, 19, 11, SCHADUW) + ovaal(q.top[0], q.top[1] + 1, 18, 11, GOUD2) + ovaal(q.top[0], q.top[1] - 3, 18, 11, GOUD) + ovaal(q.top[0], q.top[1] - 3, 11, 6, GOUD3)).join('');
      },
      plek(v) { const pt = alle(v), n = deel(v), u = []; if (n) u.push([606, 40, pt[0].top[0] + 40, pt[0].top[1] + 12]); if (n < N) u.push([34, 40, pt[7].top[0] - 34, pt[7].top[1] + 10]); u.push([606, 410, pt[2].top[0] + 10, pt[2].top[1] + 4]); return u; },
      nummers: v => [...(deel(v) ? [1] : []), ...(deel(v) < N ? [2] : []), 3]
    };
  })());

  /* 8 · een wip met een pen: kopers en verkopers trekken de lijn omhoog of omlaag */
  scene('koers', (() => {
    const OUD = [58, 46, 62, 74, 55, 40, 52, 34, 47, 38];
    const bak = (x, y, n, k, k2, i0) => lijn(`M${f(x)} ${f(y)}L${f(x - 40)} ${f(y + 62)}M${f(x)} ${f(y)}L${f(x + 40)} ${f(y + 62)}`, STAAL2, 3) + reeks(n, i => mens(x + (i - (n - 1) / 2) * 20, y + 112, 1.05, i0 + i * 3)) + vlak(`M${f(x - 46)} ${f(y + 84)}h92l-9 38h-74Z`, k) + vak(x - 48, y + 80, 96, 9, k2, 4);
    return {
      alt: 'Een wip met een pen. Rechts hangt een bak met kopers, links een bak met verkopers. De pen aan het uiteinde tekent de koers op een bord.',
      knop: { proef: ['Laat de koers zakken.', /zakt/, 'Als veel mensen tegelijk willen verkopen, moeten ze genoegen nemen met minder.'],
        l: 'Zijn er meer verkopers of meer kopers?', v: 0.5, lees: v => v < 0.4 ? 'Meer verkopers: de koers zakt' : v > 0.6 ? 'Meer kopers: de koers stijgt' : 'Kopers en verkopers houden elkaar in evenwicht' },
      kijk: 'Een weegschaal met verkopers in de rode bak en kopers in de groene. De arm houdt een pen vast die de koers op het bord tekent. Maak met de schuif een van de twee groepen groter en volg de pen.',
      delen: [['het bord: koersen van eerder', 'De lijn laat zien voor welke prijs er eerder is gehandeld. Hij zegt niets over morgen.'], ['de pen: de koers nu', 'De koers is de prijs van de laatste koop. Niemand stelt hem vast, hij volgt uit wat kopers en verkopers doen.'], ['de verkopers', 'Willen er veel mensen tegelijk verkopen, dan wordt deze bak zwaarder en zakt de pen.'], ['de kopers', 'Willen er veel mensen kopen, dan trekt deze bak harder en gaat de pen omhoog.']],
      loopt: true,
      kort: ['Eerdere koersen', 'Koers nu', 'Verkopers', 'Kopers'],
      teken(v, t) {
        const hk = (v - 0.5) * 0.62 + Math.sin(t * 1.7) * 0.012, px = 446, py = 168, c = Math.cos(hk), s = Math.sin(hk), pen = [px - 218 * c, py - 218 * s], vk = [px - 92 * c, py - 92 * s], ko = [px + 128 * c, py + 128 * s];
        const pts = OUD.map((y, i) => [40 + i * 17, 90 + y * 1.55]);
        return lucht('#cdeafa') + wolk(496, 84, 0.7) + vak(0, 392, 640, 48, GROEN) + vak(0, 392, 640, 8, '#6cc897') +
          vak(56, 340, 14, 56, HOUT2) + vak(196, 340, 14, 56, HOUT2) + vak(18, 58, 230, 288, HOUT, 10) + vak(28, 68, 210, 268, WIT, 4) + lijn(reeks(6, i => `M36 ${104 + i * 40}H230`), LICHT, 2.5) +
          vlak(`M${pts.map(p => p.map(f).join(' ')).join('L')}L${f(pen[0] - 6)} ${f(pen[1])}V336H40Z`, 'rgba(255,185,56,.32)') + lijn(`M${pts.map(p => p.map(f).join(' ')).join('L')}L${f(pen[0] - 6)} ${f(pen[1])}`, GOUD2, 7) +
          vlak('M446 168L484 392H408Z', STAAL2) + vlak('M446 168L484 392H450Z', '#4f6781') + bak(vk[0], vk[1], Math.round(4 - v * 3), ROOD, ROOD2, 0) + bak(ko[0], ko[1], Math.round(1 + v * 3), GROEN, GROEN2, 1) +
          lijn(`M${f(pen[0] + 20 * c)} ${f(pen[1] + 20 * s)}L${f(ko[0] + 10 * c)} ${f(ko[1] + 10 * s)}`, INKT, 13) + groep(pen[0], pen[1], vlak('M-10 0L16 -10V10Z', GOUD) + vak(14, -10, 12, 20, GOUD2), hk * 180 / Math.PI) + rond(px, py, 15, GOUD) + rond(px, py, 6, INKT);
      },
      plek(v) { const hk = (v - 0.5) * 0.62, y = d => 168 + d * Math.sin(hk); return [[34, 28, 74, 186], [270, 28, 236, y(-218) - 4], [280, 368, 330, y(-92) + 102], [610, 28, 582, y(128) + 40]]; }
    };
  })());

  /* 9 · een bord met pinnen: vallende munten vormen een berg */
  scene('risico', (() => {
    const N = 13, B = 40, X0 = 60, cel = (k, v) => { const z = (k - 6) / (0.75 + 1.75 * v); return Math.exp(-z * z / 2); };
    const hoog = v => { const w = Array.from({ length: N }, (_, k) => cel(k, v)), s = w.reduce((a, b) => a + b); return w.map(x => x / s * 41); };
    const vast = lucht('#9fd8f6') + zon(92, 60, 30) + wolk(520, 48, 0.9) + vak(0, 404, 640, 36, HOUT) + vak(0, 404, 640, 8, '#e0a469') + vak(34, 104, 572, 304, BLAUW, 16) + vak(50, 118, 540, 276, '#e6f4fc', 6) + vak(50, 250, 200, 144, '#fde3dd') + vak(250, 250, 140, 144, '#fff4dc') + vak(390, 250, 200, 144, '#d9f2e4') +
      vlak('M236 30H404L342 96V122H298V96Z', BLAUW) + vlak('M250 40H390L332 98H308Z', '#1d4696');
    return {
      alt: 'Doorsnede van een bord met pinnen. Munten vallen door een trechter, stuiteren langs de pinnen en stapelen zich op in dertien vakken: links verlies, rechts winst.',
      knop: { proef: ['Maak de uitkomst zo voorspelbaar mogelijk.', /^Laag/, 'Bij weinig risico verlies je bijna nooit veel, maar je maakt ook bijna nooit veel winst.'],
        l: 'Risico', v: 1, lees: v => v < 0.35 ? 'Laag: de uitkomsten liggen dicht bij elkaar' : v < 0.75 ? 'Hoger: de uitkomsten lopen uiteen' : 'Hoog: veel winst kan, veel verlies ook' },
      kijk: 'Bovenin vallen munten naar beneden en elke pin duwt ze toevallig naar links of rechts. Links is verlies, rechts winst. Verander met de schuif het risico en kijk hoe breed de stapels uitwaaieren.',
      delen: [['de inleg', 'Elke munt is één belegger met dezelfde inleg. Ze beginnen allemaal op dezelfde plek.'], ['de pinnen: toeval', 'Bij elke pin heeft de munt een beetje geluk of een beetje pech. Niemand weet vooraf in welk vak een munt terechtkomt.'], ['verlies', 'De munten links leverden minder op dan er is ingelegd.'], ['het midden', 'De meeste munten belanden hier. Dat is de meest waarschijnlijke uitkomst, maar die van jou kan er ver naast liggen.'], ['winst', 'De munten rechts leverden veel op. Wie die kans op veel winst wil, moet ook de kans op verlies accepteren.']],
      loopt: true,
      kort: ['Inleg', 'Toeval', 'Verlies', 'Midden', 'Winst'],
      teken(v, t) {
        const h = hoog(v), breed = 0.34 + v * 0.66;
        return vast + reeks(6, r => reeks(r + 4, i => rond(320 + (i - (r + 3) / 2) * 44 * breed, 146 + r * 17, 4.6, '#8b5fd0'))) +
          reeks(N - 1, k => vak(X0 + (k + 1) * B - 2.5, 250, 5, 144, BLAUW)) + h.map((n, k) => stapel(X0 + k * B + B / 2, 388, Math.round(n), 16.5, 9.6, k < 5 ? VERLIES : k > 7 ? WINST : GELD)).join('') +
          reeks(9, i => munt(290 + (i % 5) * 15, 58 - Math.floor(i / 5) * 15, 10, 1)) +
          reeks(7, i => { const u = (i / 7 + t * 0.11) % 1, r = dobbel(i * 97 + 13 + Math.floor(i / 7 + t * 0.11) * 31), kant = (r() + r() + r() - 1.5) / 1.5; return munt(320 + kant * 220 * breed * Math.max(0, u - 0.12) + Math.sin(u * 40) * 5, 104 + u * 146, 10, 1); });
      },
      plek(v) { const h = hoog(v), top = k => 384 - Math.max(1, Math.round(h[k])) * 9.6; return [[470, 28, 360, 52], [34, 160, 320 - 66 * (0.34 + v * 0.66), 180], [34, 236, 200, top(3) - 4], [470, 160, 330, top(6) - 4], [606, 236, 440, top(9) - 4]]; }
    };
  })());

  /* 10 · twaalf stapels op de kade: inleg, rente en rente over rente */
  scene('rente-op-rente', (() => {
    const n = 12, G = 1.24, S = 26, Y = 384, bedrag = j => Math.pow(G, j), jaar = t => Math.min(n, Math.max(1, Math.ceil(t * 1.75)));
    const kade = lucht('#ffd9a8') + rond(150, 250, 190, '#ffe3bd') + rond(150, 250, 130, '#ffecd2') + rond(150, 250, 74, '#ff9d5c') + vak(0, 262, 640, 130, ZEE) + lijn('M70 286H230M100 306H200M120 326H184', '#ffb27d', 6) + lijn('M300 292q12 -7 24 0t24 0M420 326q12 -7 24 0t24 0', GLANS, 3) + vak(0, 382, 640, 58, STAAL2) + vak(0, 380, 640, 14, LICHT) + reeks(8, i => vak(i * 84 + (i % 2) * 10, 402, 76, 16, 'rgba(255,255,255,.12)', 2) + vak(i * 84 - 30, 422, 76, 16, 'rgba(255,255,255,.12)', 2));
    return {
      alt: 'Twaalf stapels munten op een plank, voor elk jaar één. Onderop ligt steeds dezelfde inleg, daarop de rente over de inleg en bovenop de rente over de rente. Dat bovenste deel groeit het hardst.',
      begin: 0.3, rust: 7.6,
      knop: { proef: ['Wacht de volle twaalf jaar uit.', /^Jaar 12/, 'De laatste jaren groeit het bedrag het hardst, want ook je rente levert weer rente op.'],
        l: 'Jaren wachten', tijd: [0.3, 7.6], per: 11, lees: (v, t) => 'Jaar ' + jaar(t) + ' van ' + n },
      kijk: 'Elke stapel is een jaar, van links naar rechts. Blauw heb je ingelegd, goud is rente over je inleg, groen is rente over eerdere rente. Let op hoe laat het groen pas zichtbaar wordt.',
      delen: [['je inleg', 'Dit deel leg je één keer in. Het blijft al die jaren even groot.'], ['rente over je inleg', 'Elk jaar komt er evenveel bij. Dit deel groeit in een rechte lijn.'], ['rente over je rente', 'Eerst zie je er bijna niets van. In de laatste jaren is dit het grootste deel. De groei is hier sterk overdreven, zodat je het verschil goed ziet.']],
      kort: ['Inleg', 'Rente', 'Rente over rente'],
      teken(v, t) {
        const m = jaar(t);
        return kade + reeks(n, k => { const x = 46 + k * 50, B = bedrag(k), a = S, b = (G - 1) * k * S, c = (B - 1 - (G - 1) * k) * S; if (k >= m) return ovaal(x, Y, 20, 6, 'rgba(16,34,58,.22)');
            return stapel(x, Y, a / 6.5, 20, 6.5, INLEG) + stapel(x, Y - a, b / 6.5, 20, 6.5) + stapel(x, Y - a - b, c / 6.5, 20, 6.5, WINST); });
      },
      plek(v, t) { const k = jaar(t) - 1, x = 46 + k * 50, b = (G - 1) * k * S, c = (bedrag(k) - 1) * S - b, u = [[k > 5 ? 34 : x + 70, k > 5 ? 300 : 330, k > 5 ? 46 : x + 12, Y - 14]]; if (k > 2) u.push([k > 5 ? 34 : x + 60, k > 5 ? 200 : 240, x - 12, Y - S - b / 2]); if (k > 5) u.push([34, 100, x - 12, Y - S - b - c / 2]); return u; },
      nummers: (v, t) => [1, 2, 3].slice(0, jaar(t) > 6 ? 3 : jaar(t) > 3 ? 2 : 1)
    };
  })());

  /* 11 · een containerschip: één lege container op 1, of op 342 */
  scene('spreiden', (() => {
    const MAX = 342, aantal = v => Math.max(1, Math.round(Math.pow(MAX, v))), X = 84, Y = 50, B = 432, H = 256;
    // de containers eerlijk over de lagen verdeeld, zodat ze zo goed als even groot zijn
    const maat = v => { const n = aantal(v), r = Math.max(1, Math.round(Math.sqrt(n / 1.35))); return { n, r, stuk: Math.floor(n / 2) }; };
    const plaats = (m, i) => { const rij = Math.floor(i * m.r / m.n), eerst = Math.ceil(rij * m.n / m.r), in_ = Math.ceil((rij + 1) * m.n / m.r) - eerst, b = B / in_, h = H / m.r; return [X + (i - eerst) * b, Y + rij * h, b, h]; };
    const LAK = [[BLAUW, BLAUW2], [GROEN, GROEN2], [GOUD, GOUD2], ['#1fa7a0', '#14807a'], ['#8b5fd0', '#6c43ae'], ['#ff8f4d', '#dd6d2b'], [WIT, LICHT]];
    const zee = lucht('#c7eafb') + wolk(18, 130, 0.7) + rond(590, 60, 60, GLANS) + rond(590, 60, 38, '#ffd35c') + vak(0, 336, 640, 104, ZEE);
    const romp = vak(532, 196, 62, 114, WIT, 4) + vak(526, 186, 74, 14, ROOD, 4) + reeks(2, i => reeks(3, k => vak(541 + k * 16, 212 + i * 26, 11, 13, ZEE2, 2))) + vak(554, 148, 20, 40, ROOD) + vak(554, 156, 20, 9, WIT) + vlak('M22 306H622L590 388H74Z', INKT) + vlak('M44 340L62 362H600L590 388H74Z', ROOD) + vak(22, 300, 600, 9, WIT, 3) + schrift(130, 333, 'ZEEWAARDIG', 18, WIT);
    const golf = vlak('M0 378q20 -12 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0V440H0Z', ZEE2);
    return {
      alt: 'Een schip vol containers. Elke container is een bedrijf waarin je belegt. Eén container is leeg: dat bedrijf ging failliet. Hoe meer containers, hoe kleiner het lege deel.',
      knop: { proef: ['Zorg dat één faillissement je ongeveer 10% kost.', /^(9|10|11) /, 'Van 1 naar 10 bedrijven scheelt je 90%. Van 10 naar 342 scheelt nog geen 10%. De eerste stappen helpen het meest.'],
        l: 'Aantal bedrijven op je schip', v: 0.55, lees: v => { const n = aantal(v), d = 100 / n; return n + (n === 1 ? ' bedrijf' : ' bedrijven') + ': gaat er één failliet, dan ben je ' + (d >= 10 ? Math.round(d) : d.toFixed(1).replace('.', ',')) + '% kwijt'; } },
      kijk: 'Het schip is al je geld, elke container is één bedrijf. De donkere container met het rode kruis is failliet. Laad met de schuif meer bedrijven aan boord en lees hoeveel dat ene faillissement je kost.',
      delen: [['het schip: al je geld', 'Het schip is steeds even groot. Je verdeelt hetzelfde bedrag over meer of minder containers.'], ['een bedrijf', 'Elke container is een aandeel in één bedrijf. Gaat het daar goed, dan merk je dat maar een beetje.'], ['het failliete bedrijf', 'Deze container is leeg. Met één bedrijf ben je alles kwijt, met honderd bedrijven een honderdste.']],
      kort: ['Al je geld', 'Eén bedrijf', 'Failliet'],
      teken(v) {
        const m = maat(v), d = klem(300 / Math.sqrt(m.n) / 22, 0.7, 4);
        return zee + romp + reeks(m.n, i => { const [x, y, b, h] = plaats(m, i), ix = x + d, iy = y + d, ib = b - 2 * d, ih = h - 2 * d, [k, k2] = LAK[(i * 5 + Math.floor(i / 7)) % 7];
          return i === m.stuk ? vak(ix, iy, ib, ih, '#3b2230', 2) + (m.n < 90 ? lijn(`M${f(ix + ib * 0.3)} ${f(iy + ih * 0.25)}L${f(ix + ib * 0.7)} ${f(iy + ih * 0.75)}M${f(ix + ib * 0.7)} ${f(iy + ih * 0.25)}L${f(ix + ib * 0.3)} ${f(iy + ih * 0.75)}`, ROOD, klem(ih * 0.12, 3, 16)) : vak(ix, iy, ib, ih, ROOD))
            : vak(ix, iy, ib, ih, k, 2) + (m.n < 60 ? reeks(5, q => vak(ix + ib * (0.13 + q * 0.165), iy + ih * 0.14, ib * 0.055, ih * 0.72, k2, 1)) : vak(ix, iy + ih * 0.72, ib, ih * 0.28, k2)); }) + golf;
      },
      plek(v) { const m = maat(v), s = plaats(m, m.stuk), a = plaats(m, 0), u = [[34, 416, 50, 320]]; if (m.n > 1) u.push([34, 28, a[0] + a[2] * 0.5, a[1] + a[3] * 0.5]); u.push([606, 140, s[0] + s[2] * 0.6, s[1] + s[3] / 2]); return u; },
      nummers: v => aantal(v) > 1 ? [1, 2, 3] : [1, 3]
    };
  })());

  /* 12 · een vat met een kraantje dat blijft lekken */
  scene('gedrag', (() => {
    const over = v => Math.pow(1 - v * 0.02, 30), kant = y => { const u = (y - 210) / 160; return 128 - 34 * u * u; };
    const rand = (y0, y1, uit) => { let l = [], r = []; for (let i = 0; i <= 16; i++) { const y = mix(y0, y1, i / 16), b = kant(y) + uit; l.push(f(290 - b) + ' ' + f(y)); r.unshift(f(290 + b) + ' ' + f(y)); } return 'M' + l.join('L') + 'L' + r.join('L') + 'Z'; };
    const schuur = lucht('#cfeee2') + reeks(9, i => vak(i * 76, 0, 4, 400, '#b9e2d3')) + vak(460, 60, 120, 130, WIT, 6) + vak(470, 70, 100, 110, LUCHT, 4) + vlak('M470 150q30 -24 56 -8t44 -4v38q0 4 -4 4h-92q-4 0 -4 -4Z', GRAS) + vak(516, 70, 7, 110, WIT) + vak(0, 400, 640, 40, HOUT) + vak(0, 400, 640, 8, '#e0a469') +
      vlak('M188 402l22 -36h160l22 36Z', HOUT2) + vlak(rand(44, 374, 18), '#d1904f') + vlak(rand(56, 354, 0), '#fff8ea');
    const hoepels = [80, 150, 270, 334].map(y => vak(290 - kant(y) - 21, y - 8, 21, 17, STAAL2, 3) + vak(290 + kant(y), y - 8, 21, 17, STAAL2, 3)).join('');
    return {
      alt: 'Doorsnede van een houten vat met geld erin. Onderaan lekt het via een kraantje in een emmer. Hoe hoger de kosten per jaar, hoe lager het vat na dertig jaar staat.',
      knop: { proef: ['Laat er in dertig jaar minder dan 10% weglekken.', /is \d% weg/, 'Eén procent kosten per jaar lijkt weinig, maar kost je in dertig jaar ruim een kwart.'],
        l: 'Kosten per jaar', v: 0.5, lees: v => (v * 2).toFixed(1).replace('.', ',') + '%: na dertig jaar is ' + Math.round((1 - over(v)) * 100) + '% weggelekt' },
      kijk: 'Het vat is één bedrag dat je dertig jaar geleden in een keer hebt belegd. Uit het kraantje lekken elk jaar kosten weg. Het deel dat weglekt is hier groter dan in het proefje met een maandelijkse inleg, omdat daar een deel van het geld korter is belegd. De rode streep geeft aan hoe vol het vat zonder kosten was geweest. Verschuif de kosten en kijk naar het lege deel.',
      delen: [['wat je overhoudt', 'Zo vol is het vat na dertig jaar, vergeleken met een vat zonder lek.'], ['wat er ontbreekt', 'Dit deel was van jou geweest als er geen kosten waren.'], ['het kraantje: kosten', 'Het druppelt elk jaar een beetje, ook in jaren dat je belegging daalt.'], ['de emmer van de aanbieder', 'Hier komen de kosten terecht. Lage kosten zijn een van de weinige dingen die je zelf kunt kiezen.']],
      loopt: true,
      kort: ['Houd je over', 'Ontbreekt', 'Kosten', 'Aanbieder'],
      teken(v, t) {
        const o = over(v), vol = 72, bodem = 348, peil = bodem - (bodem - vol) * o, emmer = 398 - 52 * (1 - o) / 0.46, golf = 3 * Math.sin(t * 1.8), k = kant(peil);
        return schuur + (peil - vol > 5 ? vlak(rand(vol, peil, -1), 'rgba(238,90,69,.2)') + lijn(`M${f(296 - kant(vol))} ${vol}H${f(284 + kant(vol))}`, ROOD, 4, 'stroke-dasharray="10 9"') : '') +
          vlak(rand(peil, 354, 0), GOUD) + lijn(`M${f(292 - k)} ${f(peil + 2)}q32 ${f(golf)} 64 0t64 0t64 0t${f(2 * k - 196)} 0`, GOUD3, 7) + reeks(Math.round(o * 22), i => munt(212 + (i % 5) * 39 + (Math.floor(i / 5) % 2) * 10, 332 - Math.floor(i / 5) * 50 + Math.sin(t + i) * 2, 13, 0.45 + 0.5 * Math.abs(Math.cos(i * 1.9)))) + hoepels +
          vak(396, 306, 62, 18, STAAL2, 4) + vlak('M446 306h28v40h-18v-24h-10Z', STAAL) + vak(428, 288, 10, 20, STAAL2) + vak(412, 280, 42, 11, ROOD, 5) +
          vlak('M414 338L426 404H508L520 338Z', '#8ad0f0') + (o < 0.995 ? vlak(`M${f(414 + (emmer - 338) * 0.18)} ${f(emmer)}H${f(520 - (emmer - 338) * 0.18)}L508 404H426Z`, GOUD) : '') + vlak('M500 338h20l-12 66h-16Z', SCHADUW) + vak(408, 332, 118, 10, ZEE2, 5) +
          reeks(Math.ceil(v * 6), i => { const u = (i / Math.ceil(v * 6) + t * 0.5) % 1; return munt(465, 352 + u * u * 40, 7, Math.abs(Math.cos(u * 8))); });
      },
      plek(v) { const peil = 348 - 276 * over(v); return [[34, 290, 200, 300], ...(peil > 84 ? [[34, 60, 236, (72 + peil) / 2]] : []), [606, 250, 444, 286], [606, 422, 496, 392]]; },
      nummers: v => 276 * (1 - over(v)) > 12 ? [1, 2, 3, 4] : [1, 3, 4]
    };
  })());

  /* 13 · een kopieerapparaat: uit één munt komen er twee */
  scene('digitaal-geld', (() => {
    const penning = (x, y) => rond(x + 3, y + 5, 62, SCHADUW) + rond(x, y, 62, GOUD2) + rond(x - 3, y - 3, 55, GOUD) + ['0110', '10011', '01101', '1010'].map((r, i) => `<text x="${f(x - 2)}" y="${y - 25 + i * 20}" text-anchor="middle" style="font:700 19px var(--tekst);fill:#7a4300;letter-spacing:4px">${r}</text>`).join('');
    const tafel = lucht('#dcd3f8') + rond(320, 200, 230, '#e8e1fc') + rond(320, 200, 170, '#f2eefe') + vak(0, 396, 640, 44, '#8b7ad0') + vak(56, 306, 18, 92, '#5b4a9e') + vak(566, 306, 18, 92, '#5b4a9e') + vak(16, 294, 608, 18, '#6f5db8', 5);
    return {
      alt: 'Doorsnede van een kopieerapparaat. Links ligt een digitale munt van nullen en enen. Rechts schuift er een tweede uit die precies hetzelfde is.',
      begin: 0.9, rust: 2.4,
      knop: { proef: ['Maak een volledige kopie.', /^Twee/, 'Deze digitale munt is een gewoon bestand. Als niemand bijhoudt wie wat heeft, kun je hem dus twee keer uitgeven.'],
        l: 'Kopieer de munt', tijd: [0.9, 2.7], per: 6, lees: v => v < 0.1 ? 'Eén digitale munt' : v < 0.8 ? 'De munt wordt gekopieerd' : 'Twee munten, en je ziet geen verschil' },
      kijk: 'Links ligt een digitale munt: een bestand van nullen en enen. In het midden staat een kopieerapparaat, dat hier een computer voorstelt. Kijk wat er rechts uitkomt en zoek een verschil met het origineel.',
      delen: [['het origineel', 'De munt is een rijtje nullen en enen. Hij blijft gewoon liggen terwijl je hem kopieert.'], ['het kopieerapparaat', 'Elke computer kan een bestand kopiëren. Dat kost bijna niets en laat geen spoor na.'], ['de kopie', 'De kopie bestaat uit precies dezelfde nullen en enen. Wie hem krijgt, kan niet zien dat hij al is uitgegeven.']],
      kort: ['Origineel', 'Kopieerapparaat', 'Kopie'],
      teken(v) {
        const x = mix(322, 536, zacht(klem((v - 0.1) / 0.7, 0, 1))), draai = v * 260, a = v * 2.4 - 2.6, hx = 320 + 62 * Math.cos(a), hy = 48 + 26 * Math.sin(a);
        const rol = (y, w) => rond(320, y, 36, ZEE2) + rond(320, y, 27, '#7ccaf2') + groep(320, y, lijn('M-24 0H24M0 -24V24', ZEE2, 5), w) + rond(320, y, 8, WIT);
        return tafel + penning(104, 230) + lijn('M178 230h34', INKT, 5) + vlak('M206 216l22 14l-22 14Z', INKT) +
          `<clipPath id="uit-de-pers"><rect x="398" y="100" width="242" height="200"/></clipPath><g clip-path="url(#uit-de-pers)">${penning(x, 230)}</g>` +
          vak(312, 46, 16, 34, STAAL2) + lijn(`M320 50L${f(hx)} ${f(hy)}`, STAAL2, 8) + rond(hx, hy, 12, ROOD) + vak(238, 72, 164, 224, '#ff8f4d', 14) + vak(238, 278, 164, 18, '#dd6d2b', 8) + vak(254, 88, 132, 190, '#fff4ea', 8) + vak(386, 164, 18, 124, '#7a3512', 3) + rol(136, draai) + rol(222, -draai) + vak(272, 264, 96, 10, STAAL, 4) + [ROOD, GROEN, GOUD].map((k, i) => rond(376, 102 + i * 13, 4, k)).join('');
      },
      plek: v => [[34, 90, 72, 180], [596, 34, 400, 94], ...(v > 0.45 ? [[606, 130, mix(322, 536, zacht(klem((v - 0.1) / 0.7, 0, 1))) + 24, 176]] : [])],
      nummers: v => v > 0.45 ? [1, 2, 3] : [1, 2]
    };
  })());

  /* 14 · bladzijden als wagons van één trein */
  scene('blockchain', (() => {
    const X = [18, 174, 330, 486], B = 136, Y = 104, H = 196, nep = v => Math.round(v * 4), eerste = v => 4 - nep(v), CODE = ['7f3a', 'c41e', '09bd', 'e562'], FOUT = ['b8d0', '2a97', '6ec3', '5f18'];
    const WAGON = [[BLAUW, BLAUW2], ['#1fa7a0', '#14807a'], ['#8b5fd0', '#6c43ae'], ['#ff8f4d', '#dd6d2b']];
    const baan = lucht() + zon(622, 34, 20) + wolk(392, 40, 0.7) + vlak('M0 356V250q100 -60 220 -20t230 -10t190 10V356Z', GRAS) + vak(0, 346, 640, 94, '#d9b98a') + reeks(17, i => vak(i * 40 - 8, 354, 20, 12, HOUT2, 2)) + vak(0, 346, 640, 8, STAAL2);
    return {
      alt: 'Een trein met vier opengewerkte wagons. In elke wagon zit een bladzijde met betalingen en een code. Vervals je er een, dan breekt de koppeling met de wagon erachter, en zijn alle wagons daarna ook niet meer te vertrouwen.',
      knop: { proef: ['Vervals bladzijde 2.', /^Bladzijde 2/, 'Bladzijde 3 en 4 kloppen nu ook niet meer, omdat ze voortbouwen op de code van bladzijde 2. Wie wil knoeien, moet dus ook alle bladzijden erna opnieuw maken.'],
        l: 'Vervals een bladzijde', v: 0, lees: v => { const n = nep(v); return n ? 'Bladzijde ' + (5 - n) + ' vervalst: ' + (n === 1 ? 'dat valt niet op, want er komt geen bladzijde na' : 'alles vanaf daar klopt niet meer') : 'Niets vervalst: de ketting klopt'; } },
      kijk: 'Deze trein stelt een blockchain voor. Elke wagon is een blok: een bladzijde uit een kasboek. Bovenaan staat de code van de vorige wagon, onderaan de eigen code. Vervals met de schuif een bladzijde en kijk welke wagons daarna niet meer kloppen.',
      delen: [['de betalingen', 'Elke bladzijde is een lijstje van wie wat aan wie betaalde.'], ['de code van de vorige', 'Elke bladzijde neemt de code van de vorige over. Zo zit hij eraan vast.'], ['de eigen code', 'Deze code wordt berekend uit alles op de bladzijde. Verander je één teken, dan komt er een heel andere code uit.'], ['de schakel', 'De schakel houdt alleen als de twee codes gelijk zijn. Na een vervalsing breekt hij.']],
      kort: ['Betalingen', 'Vorige code', 'Eigen code', 'Schakel'],
      teken(v) {
        const e = eerste(v), n = nep(v), code = k => n && k === e ? FOUT[k] : CODE[k];
        return baan + X.map((x, k) => {
          const mis = n > 1 && k >= e, dit = n && k === e, [w, w2] = mis ? [ROOD, ROOD2] : WAGON[k];
          return vak(x + 4, Y + H - 4, B - 8, 14, INKT, 4) + [30, B - 30].map(d => rond(x + d, Y + H + 26, 17, INKT) + rond(x + d, Y + H + 26, 8, STAAL)).join('') + vak(x, Y, B, H, w, 10) + vak(x, Y + H - 14, B, 14, w2, 7) + vak(x - 4, Y - 8, B + 8, 15, w2, 7) + vak(x + 10, Y + 16, B - 20, H - 40, WIT, 5) +
            schrift(x + B / 2, Y - 18, k + 1, 26) + vak(x + 18, Y + 23, B - 36, 26, n && k === e + 1 ? '#ffd5cd' : LICHT, 5) + schrift(x + B / 2, Y + 42, k ? CODE[k - 1] : '0000', 18) +
            lijn(reeks(4, i => `M${x + 22} ${Y + 64 + i * 15}h${[70, 56, 78, 62][i]}`), dit ? '#f2a99d' : '#b9c8d6', 5) + (dit ? lijn(`M${x + 20} ${Y + 112}l${B - 42} -50M${x + 20} ${Y + 62}l${B - 42} 50`, ROOD, 7) : '') +
            vak(x + 18, Y + 126, B - 36, 34, w2, 17) + schrift(x + B / 2, Y + 150, code(k), 21, mis || k !== 3 ? WIT : INKT);
        }).join('') + [0, 1, 2].map(k => { const x = X[k] + B, heel = !(n && k === e), y = Y + H - 26; // koppeling tussen twee wagons
          return heel ? vak(x - 8, y - 9, 36, 18, INKT, 9) + vak(x - 2, y - 3.5, 24, 7, GOUD, 3.5) : groep(x + 1, y + 4, vak(-10, -8, 18, 16, INKT, 7), 24) + groep(x + 19, y + 4, vak(-8, -8, 18, 16, INKT, 7), -24) + lijn(`M${x + 3} ${y - 18}l4 8M${x + 10} ${y - 22}v11M${x + 17} ${y - 18}l-4 8`, ROOD, 4); }).join('');
      },
      plek: v => [[34, 26, 48, Y + 78], [174, 26, 200, Y + 34], [340, 416, 398, Y + 158], [606, 416, 476, Y + 172]]
    };
  })());

  /* 15 · een cijferslot: blijven draaien tot alle inkepingen boven staan */
  scene('mining', (() => {
    const RAAK = 211, poging = t => Math.min(RAAK + 1, Math.floor(t / 6.2 * (RAAK + 1)));
    const hoeken = n => { if (n > RAAK) return [0, 0, 0, 0]; const r = dobbel(n * 7919 + 17); r(); return [0, 1, 2, 3].map(() => 28 + r() * 304); };
    const SCHIJF = [[ROOD, ROOD2], [GOUD, GOUD2], ['#1fa7a0', '#14807a'], ['#8b5fd0', '#6c43ae']];
    const vast = lucht('#bfe8fa') + rond(320, 210, 260, '#cdeefc') + rond(320, 210, 190, '#dcf4fd') + vak(0, 400, 640, 40, ZEE2) + vlak('M232 84V52a88 46 0 0 1 176 0V84h-32V56a56 26 0 0 0 -112 0V84Z', STAAL2) + vak(110, 330, 44, 74, '#1d4696') + vak(486, 330, 44, 74, '#1d4696') + vak(20, 72, 600, 268, BLAUW, 26) + vak(40, 92, 560, 228, '#eaf3fd', 14);
    return {
      alt: 'Opengewerkt cijferslot met vier schijven, elk met een inkeping. Pas als alle inkepingen tegelijk boven staan, valt de stang omlaag en is het raak.',
      begin: 0, rust: 6.9,
      knop: { proef: ['Blijf raden tot het raak is.', /: raak/, 'Er is geen slimme route: het blijft raden. Controleren of het klopt, kan wel in één keer.'],
        l: 'Pogingen', tijd: [0, 6.9], per: 9, lees: (v, t) => { const n = poging(t); return !n ? 'Nog geen poging' : n > RAAK ? 'Poging ' + n + ': raak' : 'Poging ' + n + ': mis'; } },
      kijk: 'Dit slot laat zien hoe het rekenwerk van bitcoin gaat. Bij elke poging draaien de vier schijven naar een willekeurige stand. Het slot gaat pas open als alle vier de inkepingen boven staan. De teller onderaan telt de pogingen.',
      delen: [['een schijf', 'Bij elke poging springen alle schijven op een willekeurige stand. Een vorige poging helpt je niet bij de volgende.'], ['de inkeping', 'Alleen als alle vier de inkepingen boven staan, klopt de combinatie.'], ['de stang', 'De stang past maar in één combinatie. Aan de stang zie je in één oogopslag of het raak is.'], ['de teller', 'Alle moeite zit in het aantal pogingen. Bij bitcoin zijn dat er gemiddeld zo’n biljoen keer een biljoen per blok.']],
      kort: ['Schijf', 'Inkeping', 'Stang', 'Teller'],
      teken(v, t) {
        const n = poging(t), raak = n > RAAK, h = hoeken(n), y = raak ? 164 : 126;
        const schijf = (x, a, [k, k2]) => groep(x, 236, vlak('M-13 -60.6V-30H13V-60.6A62 62 0 1 1 -13 -60.6Z', raak ? GROEN : k) + rond(0, 0, 38, raak ? GROEN2 : k2) + rond(0, 0, 22, WIT) + rond(0, 0, 8, INKT) + lijn(reeks(16, i => { const q = (i * 22.5) * Math.PI / 180; return i ? `M${f(48 * Math.sin(q))} ${f(-48 * Math.cos(q))}L${f(55 * Math.sin(q))} ${f(-55 * Math.cos(q))}` : ''; }), GLANS, 3.5), a);
        return vast + [112, 251, 389, 528].map((x, i) => schijf(x, h[i], SCHIJF[i])).join('') +
          vak(66, y - 22, 508, 18, raak ? GROEN2 : INKT, 8) + [112, 251, 389, 528].map(x => vak(x - 9, y - 10, 18, 42, raak ? GROEN2 : INKT, 5)).join('') +
          vak(214, 346, 212, 60, INKT, 10) + [0, 1, 2].map(i => vak(226 + i * 64, 354, 60, 44, WIT, 6) + schrift(256 + i * 64, 388, String(n).padStart(3, '0')[i], 34, raak ? GROEN2 : INKT)).join('');
      },
      plek(v, t) { const h = hoeken(poging(t))[0] * Math.PI / 180, y = poging(t) > RAAK ? 164 : 126; return [[606, 30, 560, 210], [34, 30, 112 + 48 * Math.sin(h), 236 - 48 * Math.cos(h)], [450, 30, 460, y - 13], [606, 376, 416, 376]]; }
    };
  })());

  /* 16 · een slot in doorsnede: pinnen, cilinder en grendel */
  scene('crypto-risico', (() => {
    const T = [22, 40, 28, 48, 34], PIN = [ROOD, '#ff8f4d', GROEN, '#8b5fd0', '#e85d9a'];
    const vast = lucht('#ffd7c4') + rond(360, 210, 260, '#ffe2d4') + vak(186, 34, 344, 348, ZEE, 18) + vak(496, 34, 34, 348, ZEE2, 14) + vak(530, 14, 18, 394, STAAL) + vak(548, 0, 92, 306, '#1fa7a0') + vak(548, 364, 92, 76, '#1fa7a0') + vak(548, 0, 14, 306, '#14807a') + vak(548, 364, 14, 76, '#14807a') + vak(562, 306, 78, 58, '#0f625d') + vak(186, 184, 292, 120, STAAL2, 10) + vak(186, 208, 276, 72, LICHT, 4);
    return {
      alt: 'Doorsnede van een slot met de sleutel erin. Vijf pinnen met veertjes rusten op de tanden van de sleutel. Draai je de sleutel, dan schuift de grendel open.',
      knop: { proef: ['Draai de sleutel helemaal om.', /^Open/, 'Bij crypto kan iedereen met de goede sleutel bij het geld. Raak je de sleutel kwijt, dan is er geen helpdesk die je een nieuwe geeft.'],
        l: 'Draai de sleutel om', v: 0, lees: v => v < 0.85 ? 'Op slot' : 'Open, voor iedereen die deze sleutel heeft' },
      kijk: 'Dit opengewerkte slot stelt je crypto voor, en de sleutel je geheime code. De sleutel duwt vijf pinnen op hun plaats, en dan pas kan het slot draaien. Draai de sleutel om met de schuif en let op de grendel rechts.',
      delen: [['de sleutel', 'Bij crypto is dit een lang geheim getal. Wie het kent, kan bij het geld. Het slot vraagt niet wie je bent.'], ['de pinnen', 'Ze passen maar op één sleutel. Raden heeft geen zin, er zijn te veel mogelijke sleutels.'], ['de cilinder', 'Alleen met de goede sleutel draait hij mee. Een reservesleutel bij de bank bestaat hier niet.'], ['de grendel', 'Is die eenmaal open, dan is het geld weg te halen. Een betaling kun je niet terugdraaien.']],
      kort: ['Sleutel', 'Pinnen', 'Cilinder', 'Grendel'],
      teken(v) {
        const plat = Math.max(0.2, Math.cos(v * Math.PI / 2)), schuif = v * 52, yS = 246;
        const tand = 'M200 ' + (yS + 24) + 'V' + f(yS + 24 - 52 * plat) + T.map((h, i) => { const x = 232 + i * 40, y = yS + 24 - (h + 12) * plat; return `L${x} ${f(y)}h12l14 ${f(-12 * plat)}`; }).join('') + `L446 ${f(yS + 10)}L432 ${yS + 24}Z`;
        return vast + T.map((h, i) => { const x = 238 + i * 40, onder = yS + 12 - h; // de pin rust op de tand
            return vak(x - 12, 62, 24, 124, '#cbe7f8', 3) + lijn(`M${x - 7} 68` + reeks(7, k => `L${x + (k % 2 ? -7 : 7)} ${74 + k * 9}`), STAAL2, 3.4) + vak(x - 9, 134, 18, 52, INKT, 3) + vlak(`M${x - 9} 186h18V${f(onder - 8)}l-9 10l-9 -10Z`, PIN[i]); }).join('') +
          vlak(tand, GOUD) + vak(204, yS + 16, 232, 8, GOUD2) + vak(120, yS + 24 - 42 * plat, 90, 42 * plat, GOUD) + vak(120, yS + 16, 90, 8, GOUD2) + ovaal(80, yS + 6, 66, 66 * plat, GOUD2) + ovaal(78, yS + 2, 64, 64 * plat, GOUD) + ovaal(62, yS + 2, 24, 24 * plat, '#ffdccb') +
          vak(464 - schuif, 312, 150, 46, STAAL, 6) + vak(464 - schuif, 312, 150, 12, LICHT, 6) + groep(494, 246, vlak('M-16 -14h32l-7 70h-18Z', ROOD) + rond(0, 0, 10, WIT), -v * 46);
      },
      plek: v => [[34, 120, 60, 248 - 50 * Math.max(0.2, Math.cos(v * Math.PI / 2))], [34, 40, 229, 160], [34, 360, 210, 294], [420, 414, 500 - v * 52, 342]]
    };
  })());

  /* 17 · een vlakke weg en een pad door de bergen */
  scene('sparen-beleggen', (() => {
    const w = [82, 74, 78, 66, 60, 68, 55, 47, 52, 70, 86, 81, 72, 75, 61, 53, 58, 44, 36, 41, 57, 63, 49, 38, 30, 34, 22].map((y, i) => [2 + i * 3.7, y]);
    const X = x => 14 + x * 6.1, Y = y => 20 + y * 3.7, hoogte = x => { const i = klem(Math.floor((x - 2) / 3.7), 0, 25); return mix(w[i][1], w[i + 1][1], klem((x - w[i][0]) / 3.7, 0, 1)); }, spaar = v => 82 - v * 16;
    const kam = 'M' + X(2) + ' ' + Y(82) + w.map(p => `L${f(X(p[0]))} ${f(Y(p[1]))}`).join('');
    const vlag = (x, y, k) => { const s = x > 560 ? -28 : 28; return vak(x - 2, y - 42, 4, 42, INKT) + vlak(`M${f(x)} ${f(y - 42)}l${s} 9l${-s} 9Z`, k); };
    const land = lucht('#9fd8f6') + zon(110, 84, 34) + wolk(250, 60, 0.9) + vlak('M0 300L90 190L160 250L270 140L350 230L430 130L640 260V440H0Z', '#bfe6fa') + vlak(kam + `L640 100V440H0V${Y(82)}Z`, '#8b7ad0') + w.map((p, i) => i % 2 || i > 24 ? '' : vlak(`M${f(X(p[0]))} ${f(Y(p[1]))}L${f(X(w[i + 1][0]))} ${f(Y(w[i + 1][1]))}V440H${f(X(p[0]))}Z`, 'rgba(16,34,58,.08)')).join('') +
      w.filter((p, i) => i && w[i + 1] && p[1] < 48 && p[1] < w[i - 1][1] && p[1] < w[i + 1][1]).map(p => vlak(`M${f(X(p[0]))} ${f(Y(p[1]))}l12 22l-7 -4l-5 8l-6 -8l-8 5Z`, WIT)).join('');
    const weg = vlak(`M0 ${Y(82)}H${X(2)}L${f(X(98))} ${f(Y(66))}H640V440H0Z`, GROEN) + vlak(`M0 ${Y(82)}H${X(2)}L${f(X(98))} ${f(Y(66))}H640v24H${f(X(98))}L${X(2)} ${Y(82) + 24}H0Z`, '#5d6f86') + lijn(`M${X(2)} ${Y(82) + 12}L${f(X(98))} ${f(Y(66) + 12)}`, WIT, 3, 'stroke-dasharray="14 12"');
    return {
      alt: 'Doorsnede van een landschap. Een vlakke weg loopt rustig omhoog: sparen. Een bergpad gaat steil op en neer en komt aan het eind het hoogst uit: beleggen.',
      begin: 0, rust: 8.5,
      knop: { proef: ['Zoek een moment waarop je beter had kunnen sparen.', /onder/, 'Zulke momenten komen bij beleggen vaker voor. Als je kunt wachten, kan de koers nog herstellen. Heb je het geld juist dan nodig, dan moet je tegen die lage koers verkopen.'],
        l: 'Hoe lang kun je wachten?', tijd: [0, 8.5], per: 10.5, lees: v => v < 0.02 ? 'Hier begin je' : hoogte(2 + v * 96) < spaar(v) ? 'Hier staat beleggen boven sparen' : 'Hier staat beleggen onder sparen' },
      kijk: 'Naar rechts gaat de tijd vooruit, en hoger is meer geld. Het bergpad is beleggen, de vlakke weg is sparen. Zoek met de schuif momenten waarop het bergpad onder de weg ligt.',
      delen: [['het bergpad: beleggen', 'Het gaat op en neer. Over lange tijd komt het vaak hoger uit, maar dat is niet zeker.'], ['de vlakke weg: sparen', 'Je komt rustig vooruit en je valt niet. Veel hoger kom je ook niet.'], ['het dal', 'Wie hier zijn geld nodig heeft, moet met verlies verkopen. Daarom telt hoe lang je kunt wachten.']],
      kort: ['Beleggen', 'Sparen', 'Dal'],
      teken(v) {
        const x = 2 + v * 96, yb = hoogte(x), ys = spaar(v), route = 'M' + X(2) + ' ' + Y(82) + w.filter(p => p[0] < x).map(p => `L${f(X(p[0]))} ${f(Y(p[1]))}`).join('') + `L${f(X(x))} ${f(Y(yb))}`;
        return land + weg + lijn(route, WIT, 12) + lijn(route, '#ff7a3d', 7) + stippel(`M${f(X(x))} 30V424`) + vlag(X(x), Y(yb), '#ff7a3d') + munt(X(x), Y(yb), 12, 1) + mens(X(x), Y(ys) + 14, 1, 1);
      },
      plek: () => [[34, 34, X(w[7][0]), Y(47)], [600, 412, X(84), Y(82 - 0.85 * 16) + 12], [360, 34, X(w[10][0]), Y(86) - 6]]
    };
  })());

  /* 18 · drie kisten; alleen in de derde telt je vermogen */
  scene('box3', (() => {
    const kist = (x, b, k, k2, licht, binnen) => vlak(`M${x} 150l20 -24h${b}l-20 24Z`, licht) + vlak(`M${x + b} 150l20 -24V358l-20 26Z`, k2) + vak(x, 150, b, 234, k, 4) + vak(x + 13, 163, b - 26, 208, '#fffdf7', 4) + binnen(x + b / 2);
    const V = 0.4, BODEM = 371, TOP = 178, y = q => BODEM - (BODEM - TOP) * q;
    const vast = lucht() + wolk(120, 44, 0.8) + wolk(500, 40, 0.9) + vlak('M0 390V280q100 -60 230 -20t220 -10t190 10V390Z', GRAS) + vak(0, 380, 640, 60, GROEN) + vak(0, 380, 640, 8, '#6cc897') +
      kist(18, 134, BLAUW, BLAUW2, '#8fb2f2', x => vlak(`M${x - 46} 306l46 -40l46 40Z`, ROOD) + vak(x - 34, 304, 68, 62, ZAND) + vak(x - 9, 328, 18, 38, HOUT2) + vak(x + 15, 316, 13, 14, ZEE) + vak(x - 28, 316, 13, 14, ZEE) + lijn(`M${x - 11} 206v-9h22v9`, HOUT2, 5) + vak(x - 30, 206, 60, 40, HOUT, 5) + vak(x - 30, 222, 60, 6, HOUT2) + vak(x - 5, 219, 10, 12, GOUD, 2)) +
      kist(176, 134, '#1fa7a0', '#14807a', '#8edad4', x => vak(x + 22, 236, 18, 130, '#cf6b46') + vak(x + 22, 248, 18, 8, WIT) + rond(x + 32, 220, 9, LICHT) + rond(x + 22, 206, 12, LICHT) + rond(x + 6, 194, 9, LICHT) + vlak(`M${x - 48} 366v-72l24 -20v20l24 -20v20l24 -20v92Z`, '#8b5fd0') + reeks(3, i => vak(x - 40 + i * 21, 318, 13, 17, '#ffe48c', 2)));
    return {
      alt: 'Drie opengewerkte kisten. In box 1 zitten een huis en een werktas, in box 2 een eigen bedrijf, in box 3 spaargeld en beleggingen. Een streep in box 3 geeft de vrijstelling aan.',
      knop: { proef: ['Zoek een vermogen waarover je in box 3 niets betaalt.', /^Onder/, 'Onder de vrijstelling betaal je niets. Daarboven telt alleen het deel dat erbovenuit steekt.'],
        l: 'Je vermogen', v: 0.85, lees: v => v < V ? 'Onder de vrijstelling: geen belasting in box 3' : 'Boven de vrijstelling: over het rode deel betaal je' },
      kijk: 'Drie open kisten, een voor elke box van de inkomstenbelasting. In de derde ligt je vermogen. Het gele deel onder de stippellijn is onbelast, over het rode deel erboven betaal je belasting. Verander met de schuif hoeveel je hebt.',
      delen: [['box 1: werk en eigen huis', 'Hier vallen je loon, je uitkering of pensioen en het huis waarin je woont.'], ['box 2: eigen bedrijf', 'Deze box is voor wie minstens 5% van de aandelen in een bedrijf bezit, zoals een ondernemer met een eigen bv.'], ['box 3: sparen en beleggen', 'Hier telt wat je op 1 januari aan spaargeld en beleggingen hebt.'], ['de vrijstelling', 'Tot deze streep betaal je niets, hoe het geld ook is belegd.'], ['het belaste deel', 'Alleen dit deel boven de streep telt mee voor de belasting.']],
      kort: ['Werk en huis', 'Eigen bedrijf', 'Vermogen', 'Vrijstelling', 'Belast'],
      teken(v) {
        const laag = (a, b, k, k2) => vak(347, y(b), 244, y(a) - y(b), k) + reeks(Math.max(0, Math.floor(b * 10) - Math.ceil(a * 10)), i => vak(347, y((Math.ceil(a * 10) + i + 1) / 10) - 1, 244, 2, k2));
        return vast + kist(334, 270, '#ff8f4d', '#dd6d2b', '#ffc6a3', () => '') + (v > 0.01 ? laag(0, Math.min(v, V), GOUD, GOUD2) : '') + (v > V ? laag(V, v, ROOD, ROOD2) : '') +
          lijn(`M326 ${f(y(V))}H616`, INKT, 5, 'stroke-dasharray="12 9"') + schrift(95, 114, 1, 38) + schrift(253, 114, 2, 38) + schrift(480, 114, 3, 38);
      },
      plek: v => [[34, 416, 62, 340], [207, 416, 228, 345], [606, 416, 520, v > 0.06 ? 358 : 368], [606, 226, 600, y(V)], ...(v > V + 0.04 ? [[360, 34, 420, (y(v) + y(V)) / 2]] : [])],
      nummers: v => v > V + 0.04 ? [1, 2, 3, 4, 5] : [1, 2, 3, 4]
    };
  })());

  /* 19 · drie pijlers onder één dak */
  scene('pensioen', (() => {
    const X = [140, 320, 500], NAAM = ['AOW', 'werk', 'zelf'], stand = (t, k) => klem((t - k * 1.1 - 0.15) / 1.05, 0, 1), ZUIL = [[BLAUW, BLAUW2, '#6f97e8'], ['#1fa7a0', '#14807a', '#62ccc5'], ['#ff8f4d', '#dd6d2b', '#ffba8f']];
    const vast = lucht('#ffd9a8') + rond(320, 250, 250, '#ffe3bd') + rond(320, 250, 180, '#ffecd2') + rond(320, 250, 105, '#ffd35c') + vak(0, 318, 640, 60, ZEE) + lijn('M250 334H390M270 350H370', '#ffe09a', 5) + vak(0, 372, 640, 68, ZAND) + vak(44, 384, 552, 22, '#e6d3ad') + vak(64, 364, 512, 22, WIT, 3) + vak(64, 379, 512, 7, LICHT);
    return {
      alt: 'Doorsnede van een tempel met drie zuilen op een fundering. De zuilen heten AOW, werk en zelf en worden een voor een opgebouwd.',
      begin: 0, rust: 3.8,
      knop: { proef: ['Stop als alleen de AOW er staat.', /^De AOW/, 'De AOW is de basis. Wat je via je werk en zelf opbouwt, komt erbovenop.'],
        l: 'Bouw de pijlers op', tijd: [0, 3.8], per: 7, lees: (v, t) => { const n = [0, 1, 2].filter(k => t > k * 1.1 + 1.2).length; return n ? ['De AOW staat', 'AOW en pensioen via je werk', 'Alle drie de pijlers staan'][n - 1] : 'Nog niets opgebouwd'; } },
      kijk: 'Een gebouw op drie pijlers, met je inkomen voor later als dak. Laat de schuif de pijlers van links naar rechts opbouwen en let op wat er elke keer bij komt.',
      delen: [['de AOW', 'Iedereen die hier woont of werkt, bouwt AOW op. De werkenden van nu betalen de AOW van nu.'], ['pensioen via je werk', 'Jij en je werkgever leggen samen in. Het fonds belegt dat geld, vaak tientallen jaren.'], ['wat je zelf regelt', 'Denk aan een lijfrente of eigen spaargeld. Dit is extra belangrijk als je geen pensioen via je werk opbouwt.'], ['je inkomen later', 'Het dak rust op alle zuilen samen. Ontbreekt er een, dan moeten de andere meer dragen.']],
      kort: ['AOW', 'Via je werk', 'Zelf geregeld', 'Inkomen later'],
      teken(v, t) {
        const vol = X.map((x, k) => stand(t, k)), klaar = vol[2] >= 1;
        return vast + (klaar ? '' : '<g class="weg">') + vlak('M34 118L320 14L606 118Z', ROOD) + vlak('M320 14L606 118H560L320 32Z', ROOD2) + vlak('M116 112L320 40L524 112Z', CREME) + vak(34, 114, 572, 22, WIT, 3) + vak(34, 130, 572, 6, LICHT) + (klaar ? '' : '</g>') +
          mens(278, 112, 0.74, 2) + mens(362, 112, 0.74, 3) + stapel(308, 108, 4, 13, 7) + stapel(335, 108, 6, 13, 7) +
          X.map((x, k) => { const n = 9, h = 22, af = vol[k] * n, [a, b, c] = ZUIL[k]; return vak(x - 34, 136, 68, 218, 'rgba(255,255,255,.4)', 3) + reeks(Math.ceil(af), i => { const val = i === Math.floor(af) ? (1 - (af - i)) * -20 : 0, y = 352 - (i + 1) * h + val; return vak(x - 34, y + 1, 68, h - 2, a, 3) + vak(x + 14, y + 1, 20, h - 2, b, 3) + vak(x - 26, y + 1, 9, h - 2, c); }) +
            vak(x - 45, 352, 90, 14, WIT, 3) + (vol[k] >= 1 ? vak(x - 45, 136, 90, 18, WIT, 3) : '') + schrift(x, 431, NAAM[k], 25); }).join('');
      },
      plek: () => [[30, 220, 112, 280], [230, 220, 292, 280], [610, 220, 528, 280], [34, 34, 176, 92]]
    };
  })());

  /* 20 · een huis dat je steen voor steen van de bank terugkoopt */
  scene('lenen', (() => {
    const X = 120, B = 400, Y = 392, H = 224, R = 14, K = 16, h = H / R, b = B / K, N = R * K;
    const raam = (x, y, w, hh) => vak(x - 6, y - 6, w + 12, hh + 12, WIT, 3) + vak(x, y, w, hh, '#8fd2f5') + vlak(`M${x} ${y + hh}L${x + w * 0.6} ${y}H${x + w}V${y + hh * 0.2}L${x + w * 0.4} ${y + hh}Z`, GLANS) + vak(x + w / 2 - 2.5, y, 5, hh, WIT);
    const vast = lucht() + zon(70, 84, 28) + wolk(520, 60, 0.9) + vlak('M0 400V290q120 -60 260 -20t380 0V400Z', GRAS) + boom(52, 396, 1.7) + boom(592, 396, 1.5) + vak(0, 390, 640, 50, GROEN) + vak(0, 390, 640, 8, '#6cc897') + vak(448, 50, 40, 80, '#cf6b46') + vak(442, 44, 52, 12, '#a84f2f') + vlak(`M${X - 40} ${Y - H + 6}L320 26L${X + B + 40} ${Y - H + 6}Z`, BLAUW) + vlak(`M320 26L${X + B + 40} ${Y - H + 6}H${X + B - 10}L320 54Z`, BLAUW2) + vlak(`M${X + 22} ${Y - H}L320 58L${X + B - 22} ${Y - H}Z`, CREME) + lijn(`M320 62V${Y - H}M224 ${Y - H}V120M416 ${Y - H}V120M236 122H404`, HOUT, 7) + mens(278, Y - H, 0.6, 3);
    return {
      alt: 'Een huis van baksteen met een doorgesneden dak. De stenen krijgen van onder naar boven kleur: dat deel is afgelost.',
      begin: 0, rust: 4,
      knop: { proef: ['Los ongeveer de helft af.', /^(4[5-9]|5[0-5])%/, 'Over het deel dat je hebt afgelost, betaal je geen rente meer. De andere helft is nog van de lening.'],
        l: 'Afgelost', tijd: [0, 10], per: 13, lees: v => Math.round(v * 100) + '% afgelost' + (v > 0.995 ? ': het huis is helemaal van jou' : '') },
      kijk: 'Een huis dat met geleend geld is gekocht. Rode stenen zijn afgelost, bleke stenen zijn nog van de lening. Verschuif hoeveel er is afgelost en kijk hoe het huis van onderaf van jou wordt.',
      delen: [['afgelost', 'Elke steen staat voor een stukje van de lening dat je hebt terugbetaald.'], ['nog geleend', 'Over dit deel betaal je elke maand rente. Het wordt kleiner, dus de rente ook.'], ['het onderpand', 'Je woont er vanaf de eerste dag in. Kun je niet meer betalen, dan mag de bank het huis verkopen.']],
      kort: ['Afgelost', 'Nog geleend', 'Onderpand'],
      teken(v) {
        const n = v * N, G = [['#ef7d52', '#e06a40'], ['#e3ebf3', '#d5e0ea']];
        return vast + vak(X, Y - H, B, H, WIT) + reeks(N, i => { const r = Math.floor(i / K), x = X + (i % K) * b, y = Y - (r + 1) * h, schuin = r % 2 ? b / 2 : 0, x1 = Math.max(X, x - schuin), x2 = x + b - schuin, k = G[i < n ? 0 : 1][(i * 7 + r) % 3 ? 0 : 1]; return vak(x1 + 0.8, y + 0.8, x2 - x1 - 1.6, h - 1.6, k, 1.5) + (schuin && i % K === K - 1 ? vak(x2 + 0.8, y + 0.8, schuin - 1.6, h - 1.6, k, 1.5) : ''); }) +
          vak(354, 292, 84, 100, WIT) + vak(361, 299, 70, 93, '#1fa7a0') + vak(371, 309, 50, 32, '#8fd2f5') + rond(421, 356, 4.5, GOUD) + raam(162, 294, 128, 54) + raam(184, 196, 80, 48) + raam(372, 196, 80, 48);
      },
      plek(v) { const y = Y - v * H, u = []; if (v > 0.06) u.push([34, 416, X + 14, Math.max(y + 8, Y - 40)]); if (v < 0.94) u.push([606, 226, X + B - 12, Math.min(y - 8, Y - H + 40)]); u.push([34, 28, 230, 86]); return u; },
      nummers: v => [...(v > 0.06 ? [1] : []), ...(v < 0.94 ? [2] : []), 3]
    };
  })());

  /* 21 · de hele route: twintig haltes de berg op */
  scene('overzicht', (() => {
    const pad_ = u => [320 + (250 - 178 * u) * Math.sin(u * 15.6 + 0.4), 404 - u * 336];
    // haltes op gelijke afstand langs het pad
    const HALTE = (() => { const q = Array.from({ length: 801 }, (_, i) => pad_(i / 800)), l = [0]; for (let i = 1; i <= 800; i++) l.push(l[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); return Array.from({ length: 20 }, (_, k) => q[l.findIndex(d => d >= l[800] * k / 19 - 0.001)]); })(), halte = i => HALTE[i];
    const bocht = 'M' + Array.from({ length: 200 }, (_, i) => pad_(i / 199).map(f).join(' ')).join('L'), DEEL = i => i < 6 ? BLAUW : i < 12 ? '#ff7a3d' : i < 16 ? '#8b5fd0' : '#14807a';
    const af = i => window.TONEEL.af(i);
    return {
      alt: 'Een berg met een slingerend pad langs twintig haltes, voor elk hoofdstuk één. Haltes die je hebt afgerond zijn goud.',
      kijk: 'De route van deze site als bergpad, van onder naar boven. Elk rondje is een hoofdstuk, en elke kleur is een deel. Klik hieronder op een deel om te lezen waar het over gaat.',
      delen: [['deel 1: geld en economie', 'Haltes 1 tot en met 6. Hier leer je wat geld, prijzen, rente en banken doen.'], ['deel 2: aandelen en beleggen', 'Haltes 7 tot en met 12, van je eerste aandeel tot wat kosten en gedrag je kosten.'], ['deel 3: crypto en blockchain', 'Haltes 13 tot en met 16, over geld zonder bank en de risico’s daarvan.'], ['deel 4: de Nederlandse praktijk', 'Haltes 17 tot en met 20, over je eigen spaargeld, belasting, pensioen en huis.']],
      teken() {
        return lucht('#9fd8f6') + zon(92, 78, 32) + wolk(470, 74, 1) + wolk(150, 150, 0.7) + vlak('M0 440V330L110 220L190 300L300 200L640 330V440Z', '#c7eafb') + vlak('M0 440L60 330L130 270L190 160L262 92L320 24L384 96L446 170L520 262L590 340L640 440Z', '#6cc897') + vlak('M320 24L384 96L446 170L520 262L590 340L640 440H420L400 330L360 240L372 150Z', GROEN) + vlak('M320 24L384 96L372 128L346 104L326 138L300 106L272 122L250 104Z', WIT) + vlak('M320 24L384 96L372 128L346 104L334 122Z', LICHT) +
          lijn(bocht, WIT, 20) + reeks(20, i => { const [x, y] = halte(i), ja = af(i); return rond(x, y, 16, ja ? GOUD : DEEL(i)) + schrift(x, y + 6, i + 1, 17, ja || i > 5 && i < 12 ? INKT : WIT); }) + vak(318, 6, 4, 46, INKT) + vlak('M322 6l34 11l-34 11Z', ROOD);
      },
      cijfers: ['1–6', '7–12', '13–16', '17–20'], plek: () => []
    };
  })());

  // dezelfde penselen voor het verhaal op de startpagina (kraam.js)
  window.VERF = { vlak, vak, rond, ovaal, lijn, stippel, groep, schrift, zon, wolk, boom, munt, stapel, mens, reeks: (n, fn) => Array.from({ length: Math.max(0, Math.round(n)) }, (_, j) => fn(j)).join('') };
})();
