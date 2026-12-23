/* Jouw kraam: het verhaal op de startpagina. Je begint met dertig appels en eindigt met je pensioen.
   MOMENTEN is de route. Elk moment heeft:
   - wanneer en vraag: de kop; tekst(): wat er gebeurt (html);
   - paneel(vak): iets om aan te draaien; keuzes(): knoppen { t, doe, hoofd, gedrukt };
   - plaat(): de tekening bij de stand van dat moment; uitkomst(): wat je leerde, zodra S.af[id] waar is;
   - leer: de hoofdstukken die hier vandaan komen.
   De stand S staat bij de rest van de voortgang van de lezer (state.kraam in core.js). Alle bedragen zijn verzonnen, behalve de regels van box 3. */
(function () {
  'use strict';
  const { $, h, nl, euro } = ECO, V = window.VERF, { vak, rond, vlak, lijn, stippel, ovaal, schrift, groep, mens, munt, stapel, zon, wolk, boom, reeks } = V;
  const INKT = '#10223a', WIT = '#ffffff', GROEN = '#43b078', GROEN2 = '#2c8a5b', ROOD = '#ee5a45', ROOD2 = '#c8402f', HOUT = '#c98b51', HOUT2 = '#a56c37', ZAND = '#f8dfae', ZAND2 = '#ecc98a', STAAL = '#8fa6bc', STAAL2 = '#647d96', LICHT = '#dfe9f2', BLAUW = '#2b63cf', BLAUW2 = '#1d4694', CREME = '#fff4dc', TEAL = '#1fa7a0', TEAL2 = '#14807a';
  const centen = x => '€\u00a0' + nl(x, 2), graan = x => euro(x).replace('\u00a0', ' ');

  /* ------- de stand ------- */
  const begin = () => ({ m: 0, ver: 0, af: {}, hand: 'appels', mis: 0, ruil: 0, gevraagd: {}, dag: 0, prijs: 2, dagen: [], marge: '', rente: 2, gok: '', storm: '', geldvoor: '', jaar: '', combi: {}, koers: [20], nieuws: '', beleg: 10000, jaar2: null, levens: { een: [], veel: [], bank: [] }, krach: '', munt: '', zin: '', belegd: 20, laag: 0, hoog: 0, hypo: '', gezienH: {}, opzij: 150 });
  let S = begin(), melding = '';
  const vast = t => t.replace(/€ (?=[\d−])/g, '€\u00a0'); // een bedrag blijft op één regel
  const klaar = id => { S.af[id] = true; S.ver = Math.max(S.ver, S.m + 1); };

  /* ------- tekenen: het plein en de kraam ------- */
  const bord = (x, y, t, maat, kl) => { const b = Math.max(60, t.length * (maat || 24) * 0.56 + 26), H = (maat || 24) * 1.6; return vak(x - b / 2, y - H / 2, b, H, kl || WIT, 10) + schrift(x, y + (maat || 24) * 0.35, t, maat || 24, kl && kl !== WIT && kl !== '#ffb938' ? WIT : INKT); };
  const appel = (x, y, r, rot) => rond(x, y, r, rot ? '#a98a5a' : GROEN) + rond(x + r * 0.3, y + r * 0.25, r * 0.62, rot ? '#94764a' : GROEN2) + rond(x - r * 0.3, y - r * 0.3, r * 0.25, 'rgba(255,255,255,.6)') + lijn(`M${x} ${y - r * 0.8}q1 -5 4 -7`, HOUT2, 2.4);
  const lucht = soort => { const k = { dag: ['#a9ddf8', '#d3eefc'], grijs: ['#b9c6d3', '#d9e1e9'], avond: ['#ffc98f', '#ffe3bf'] }[soort || 'dag']; return vak(0, 0, 640, 440, k[0]) + vak(0, 160, 640, 160, k[1]); };
  const gevel = (x, b, H, k, d) => vak(x, 300 - H, b, H, k) + vlak(`M${x - 6} ${300 - H}l${b / 2 + 6} -34l${b / 2 + 6} 34Z`, d) + reeks(2, i => vak(x + b * 0.18 + i * b * 0.38, 300 - H + 22, b * 0.24, 28, 'rgba(255,255,255,.65)', 3)).toString();
  const plein = (soort, leeg) => lucht(soort) + (soort === 'grijs' ? wolk(80, 60, 1.3) + wolk(430, 44, 1.5) : soort === 'avond' ? zon(500, 220, 44) : zon(590, 50, 20) + wolk(330, 50, 0.8)) +
    (leeg ? '' : gevel(8, 86, 96, '#f5b9a6', '#dd8d76') + gevel(100, 74, 124, '#c5e6d6', '#8cc7ac') + gevel(180, 92, 86, '#fbe3a4', '#e6bd62') + gevel(560, 90, 110, '#c9d8f3', '#96b2e2') + boom(296, 300, 1.1)) + vak(0, 296, 640, 144, ZAND) + vlak('M0 404q180 -18 340 -4t300 -8V440H0Z', ZAND2);
  function kraam(x, y, o) { // x en y: linksonder; o: { n appels, prijs, wie, dicht, s }
    o = o || {}; const s = o.s || 1;
    return `<g transform="translate(${x} ${y}) scale(${s})">` + vak(8, -190, 9, 190, HOUT2) + vak(223, -190, 9, 190, HOUT2) + (o.dicht ? '' : mens(120, -52, 1.45, o.wie == null ? 4 : o.wie)) +
      vak(0, -92, 240, 92, HOUT) + vak(0, -92, 240, 12, HOUT2) + reeks(3, i => vak(12 + i * 76, -70, 64, 58, '#b87a42', 4)) +
      reeks(Math.min(30, o.n == null ? 18 : o.n), i => appel(24 + (i % 10) * 21.3 + (Math.floor(i / 10) % 2) * 6, -101 - Math.floor(i / 10) * 15, 10)) +
      reeks(6, i => vlak(`M${-10 + i * 43.4} -190h43.4l-6 -44h-31.4Z`, i % 2 ? WIT : GROEN) + `<path d="M${-10 + i * 43.4} -190h43.4v12a21.7 14 0 0 1 -43.4 0Z" fill="${i % 2 ? LICHT : GROEN2}"/>`) +
      (o.prijs ? bord(120, -40, o.prijs, 28) : '') + (o.dicht ? vak(20, -150, 200, 48, STAAL, 4) + schrift(120, -117, 'dicht', 28, WIT) : '') + '</g>';
  }
  const DING = {
    appels: (x, y) => appel(x - 9, y + 4, 11) + appel(x + 10, y + 5, 11) + appel(x, y - 9, 11),
    vis: (x, y) => vlak(`M${x - 24} ${y}q20 -20 38 -2l12 -10v22l-12 -9q-18 16 -38 -1Z`, '#2f97d4') + rond(x - 14, y - 2, 2.4, INKT),
    trui: (x, y) => vlak(`M${x - 10} ${y - 17}l-16 10l6 12l7 -4v18h26v-18l7 4l6 -12l-16 -10q-10 8 -20 0Z`, '#8b5fd0'),
    brood: (x, y) => ovaal(x, y, 24, 14, HOUT) + ovaal(x, y - 2, 21, 10, '#dda669') + lijn(`M${x - 10} ${y - 7}l6 8M${x} ${y - 8}l6 8M${x + 10} ${y - 7}l5 7`, CREME, 2.6),
    honing: (x, y) => vak(x - 14, y - 12, 28, 30, '#f2a43a', 6) + vak(x - 16, y - 19, 32, 9, INKT, 3) + vak(x - 14, y - 3, 28, 11, CREME)
  };
  const wolkje = (x, y, wat) => rond(x, y, 31, WIT) + vlak(`M${x - 9} ${y + 27}l9 16l9 -16Z`, WIT) + DING[wat](x, y);
  const naam = (x, y, t) => bord(x, y, t, 20);
  const bank = (x, y, s) => groep(x, y, `<g transform="scale(${s || 1})">` + vlak('M-10 -120L90 -172L190 -120Z', '#b8c8da') + vak(-4, -122, 188, 14, STAAL2) + vak(4, -108, 172, 96, LICHT) + reeks(4, i => vak(14 + i * 45, -108, 18, 96, WIT)) + vak(-4, -12, 188, 14, STAAL2) + schrift(90, -132, 'bank', 24, INKT) + '</g>');
  const grafiek = (lijst, x, y, b, H, laag, hoog, k) => { const X = i => x + i * b / Math.max(1, lijst.length - 1), Y = v => y + H - (v - laag) / (hoog - laag) * H, d = lijst.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join(''); return lijn(d, k || '#e8921a', 6) + rond(X(lijst.length - 1), Y(lijst[lijst.length - 1]), 9, INKT); };
  const paneelbord = (x, y, b, H) => vak(x + 20, y + H, 12, 60, HOUT2) + vak(x + b - 32, y + H, 12, 60, HOUT2) + vak(x, y, b, H, HOUT, 12) + vak(x + 10, y + 10, b - 20, H - 20, WIT, 6);

  /* ------- wat de momenten delen ------- */
  const BUREN = { wever: ['trui', 'appels', 5, 330], visser: ['vis', 'trui', 1, 412], imker: ['honing', 'brood', 3, 496], bakker: ['brood', 'vis', 0, 580] };
  const LID = { appels: 'appels', trui: 'een trui', vis: 'vis', brood: 'brood', honing: 'honing' };
  const FEEST = () => S.dag >= 2, wil = p => Math.max(0, Math.round((FEEST() ? 110 : 80) - 20 * p));
  const winst = (hoe, jaar) => hoe === 'lenen' ? (jaar === 'goed' ? 20000 : -6000) : (jaar === 'goed' ? 15000 : 2000);
  const box3 = deel => { const b = deel / 100, r = b * 0.06 + (1 - b) * 0.0128; return Math.round(0.36 * r * (100000 - 59357)); };
  const POT = m => { const i = 0.03 / 12, k = 32 * 12; return m * (Math.pow(1 + i, k) - 1) / i; };
  const HYPO = { gelijk: { eerst: 1432, laatst: 1432, rente: 215600 }, dalend: { eerst: 1833, laatst: 836, rente: 180500 } };
  function leven(soort) { // twintig jaar in één worp
    const z = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()); let w = 10000;
    for (let j = 0; j < 20; j++) { if (soort === 'bank') w *= 1.02; else { w *= Math.exp(0.055 + 0.16 * z()); if (soort === 'een') w *= Math.random() < 0.02 ? 0 : Math.exp(-0.045 + 0.3 * z()); } }
    return Math.round(w);
  }
  const middelste = a => a.slice().sort((x, y) => x - y)[Math.floor((a.length - 1) / 2)];

  /* ------- de route ------- */
  const MOMENTEN = [
    { id: 'ruil', wanneer: 'Je eerste dag', vraag: 'Je hebt appels. Je wilt brood.', leer: ['geld'],
      tekst: () => `<p>In dit dorp bestaat nog geen geld. Iedereen ruilt. Je hebt nu <b>${LID[S.hand]}</b> in je handen.</p>`,
      keuzes: () => S.af.ruil ? [] : Object.keys(BUREN).map(wie => ({ t: 'Ruil met de ' + wie, doe() {
        const [heeft, zoekt] = BUREN[wie]; S.gevraagd[wie] = 1;
        if (zoekt !== S.hand) { S.mis++; melding = `De ${wie} schudt nee. Hij zoekt ${LID[zoekt]}.`; return; }
        S.hand = heeft; S.ruil++; melding = `Gelukt. Je hebt nu ${LID[heeft]}.`; if (heeft === 'brood') klaar('ruil');
      } })),
      uitkomst: () => `<p>Eindelijk brood. Het kostte je ${S.ruil} keer ruilen${S.mis ? ` en ${S.mis} keer nee` : ''}. Het dorp is er klaar mee en spreekt iets af: vanaf nu neemt iedereen munten aan.</p>`,
      plaat: () => plein() + kraam(28, 400, { n: 24 }) + Object.keys(BUREN).map(w => { const [heeft, zoekt, i, x] = BUREN[w]; return mens(x, 392, 1.35, i) + (S.af.ruil ? wolkje(x, 244, heeft) : S.gevraagd[w] ? wolkje(x, 244, zoekt) : rond(x, 244, 31, WIT) + vlak(`M${x - 9} 271l9 16l9 -16Z`, WIT) + schrift(x, 255, '?', 32)) + naam(x, 416, w); }).join('') + rond(262, 262, 34, '#ffb938') + DING[S.hand](262, 262) },

    { id: 'prijs', wanneer: 'De eerste zaterdag met geld', vraag: 'Wat vraag je voor een kilo?', leer: ['prijzen'],
      tekst: () => S.af.prijs ? '' : FEEST() ? '<p><b>Het is feest op het plein.</b> Er komen veel meer mensen langs. Je hebt weer 40 kilo.</p>' : `<p>Je hebt 40 kilo appels. Wat overblijft, rot weg. Kies een prijs en open de kraam.${S.dag ? ' Morgen mag je het nog eens proberen.' : ''}</p>`,
      paneel: vak_ => { if (!S.af.prijs) schuif(vak_, 'Prijs per kilo', 0.5, 5, 0.25, S.prijs, centen, x => { S.prijs = x; S.vers = 0; }); logboek(vak_); },
      keuzes: () => S.af.prijs ? [] : [{ t: 'Open de kraam', hoofd: 1, doe() {
        const w = wil(S.prijs), v = Math.min(40, w), feest = FEEST(); S.dagen.push({ feest, p: S.prijs, w, v }); S.vers = 1;
        melding = w > 40 ? `Om elf uur was alles op. ${w - 40} mensen gingen met lege handen naar huis.` : w < 40 ? `Je verkocht ${v} kilo. De andere ${40 - v} kilo rot weg.` : 'Precies uitverkocht, en niemand hoefde weg te lopen.';
        S.dag++; if (S.dag >= 4) klaar('prijs');
      } }],
      uitkomst: () => { const top = f => Math.max(0, ...S.dagen.filter(d => d.feest === f).map(d => d.v * d.p)); return `<p>Je beste gewone dag bracht ${euro(top(false))} op, je beste feestdag ${euro(top(true))}. ${top(false) >= 80 && top(true) >= 140 ? 'Meer zit er niet in. Dat lukt' : 'Er zat € 80 en € 140 in. Dat lukt'} bij de prijs waarbij de bak precies leeg raakt. Op een feestdag ligt die hoger, zonder dat jouw appels beter zijn.</p>`; },
      plaat() { const d = S.vers && S.dagen[S.dagen.length - 1], n = d ? Math.min(18, Math.round(d.w / 5)) : 0, mee = d ? Math.round(d.v / 5) : 0; return plein() + (FEEST() && !S.af.prijs || d && d.feest ? lijn('M0 60q160 60 320 0t320 0', INKT, 2) + reeks(12, i => vlak(`M${20 + i * 54} ${64 + Math.sin(i * 1.05) * 22}h26l-13 28Z`, [ROOD, '#ffb938', BLAUW, TEAL][i % 4])) : '') + kraam(28, 400, { n: d ? Math.round((40 - d.v) * 0.75) : 30, prijs: centen(d ? d.p : S.prijs) }) + reeks(n, i => mens(312 + (i % 9) * 36, i < 9 ? 418 : 366, 1.05, i, i >= mee)) + (d ? bord(460, 236, euro(d.p * d.v) + ' in de kassa', 26, '#ffb938') : ''); } },

    { id: 'duurder', wanneer: 'Een paar jaar later', vraag: 'Alles werd bijna een derde duurder.', leer: ['inflatie'],
      tekst: () => '<p>Een kilo appels kocht je in voor € 1. Nu vraagt de teler € 1,30. De huur van je plek, het brood, een jas: alles ging mee omhoog. Jij verkoopt nog steeds voor € 2.</p>',
      keuzes: () => [['blijf', 'Ik houd € 2 aan'], ['mee', 'Ik ga naar € 2,60']].map(([k, t]) => ({ t, gedrukt: S.marge === k, doe() { S.marge = k; klaar('duurder'); } })),
      uitkomst: () => (S.marge === 'blijf' ? '<p>Je verkoopt net zoveel als eerst. Maar je houdt nog 70 cent per kilo over in plaats van een euro. En voor die 70 cent krijg je ook nog minder brood.</p>' : '<p>Je klanten mopperen, maar hun loon ging ook omhoog. Je houdt € 1,30 per kilo over. Daar koop je precies evenveel brood van als vroeger voor een euro.</p>') + '<p>En de € 300 in je trommel? De kar die je daarvoor wilde kopen, kost nu € 390.</p>',
      plaat: () => plein() + kraam(28, 400, { n: 26, prijs: S.marge === 'mee' ? '€ 2,60' : '€ 2,00' }) + vak(330, 356, 120, 60, TEAL, 10) + vak(324, 344, 132, 18, TEAL2, 6) + schrift(390, 398, '€ 300', 28, WIT) + stapel(390, 342, 3, 26, 9) + groep(540, 360, vak(-52, -52, 104, 44, HOUT, 5) + lijn('M52 -44l28 -24', HOUT2, 7) + rond(-26, 8, 20, INKT) + rond(-26, 8, 8, LICHT) + rond(28, 8, 20, INKT) + rond(28, 8, 8, LICHT)) + stippel('M500 262h76', ROOD, 5) + bord(538, 262, 'was € 300', 20) + bord(538, 226, '€ 390', 30, ROOD) },

    { id: 'tweede', wanneer: 'De zaken gaan goed', vraag: 'Bij welke rente haak je af?', leer: ['rente'],
      tekst: () => '<p>Een tweede kraam kost € 20.000. Hij levert je elk jaar € 1.600 op. De bank wil het geld wel lenen, maar vraagt daar rente voor. Schuif tot lenen geen zin meer heeft.</p>',
      paneel: v => schuif(v, 'Rente per jaar', 1, 12, 0.5, S.rente, x => nl(x, x % 1 ? 1 : 0) + '%', x => { S.rente = x; }),
      keuzes: () => S.af.tweede ? [] : [{ t: 'Hier haak ik af', hoofd: 1, doe() { const r = S.rente * 200; if (S.rente === 8) klaar('tweede'); else melding = S.rente < 8 ? `Bij deze rente betaal je ${euro(r)} en houd je nog ${euro(1600 - r)} per jaar over. Je kunt verder.` : `Nu betaal je ${euro(r)}, dus je legt er elk jaar ${euro(r - 1600)} op toe. Je had eerder moeten stoppen.`; } }],
      uitkomst: () => '<p>Bij 8 procent gaat alles wat de kraam verdient naar de bank. Je begint er niet aan, en al die andere ondernemers ook niet. Zo remt een hoge rente een heel land af. Gelukkig is hij nu 4 procent. Je doet het.</p>',
      plaat() { const r = S.rente * 200, over = Math.max(0, 1600 - r); return plein() + kraam(10, 300, { n: 16, s: 0.72 }) + (over > 0 ? kraam(210, 300, { n: 16, s: 0.72, wie: 5 }) : `<g opacity=".35">${kraam(210, 300, { n: 0, s: 0.72, dicht: 1 })}</g>`) + bank(438, 300, 0.95) + stapel(150, 388, over / 160, 38, 9) + stapel(524, 388, r / 160, 38, 9, S.rente > 8 ? [ROOD, ROOD2, '#ffb5a6'] : null) + bord(150, 414, 'jij ' + graan(1600 - r), 22) + bord(524, 414, 'bank ' + graan(r), 22); } },

    { id: 'lening', wanneer: 'Aan het loket', vraag: 'Waar haalt de bank jouw € 20.000 vandaan?', leer: ['banken'],
      tekst: () => '<p>Je tekent, en meteen staat het geld op je rekening. Wijs aan waar het vandaan kwam.</p>',
      keuzes: () => [['kluis', 'Uit de kluis'], ['spaar', 'Van andere spaarders'], ['typ', 'De bank typt het erbij']].map(([k, t]) => ({ t, gedrukt: S.gok === k, doe() { S.gok = k; if (k === 'typ') klaar('lening'); else melding = k === 'kluis' ? 'Je kijkt in de kluis. Er is niets uit weg.' : 'Je vraagt het de andere spaarders. Niemand heeft een cent minder.'; } })),
      uitkomst: () => '<p>De bank zet € 20.000 op jouw rekening, en schrijft tegelijk op dat jij haar € 20.000 schuldig bent. Dat geld bestond een minuut geleden nog niet. Los je af, dan verdwijnt het weer.</p>',
      plaat: () => vak(0, 0, 640, 440, '#d7e6f5') + vak(0, 350, 640, 90, HOUT) + vak(0, 350, 640, 14, HOUT2) + vak(24, 96, 170, 200, STAAL, 14) + vak(40, 112, 138, 168, STAAL2, 10) + rond(110, 196, 40, LICHT) + lijn('M110 164v64M78 196h64', STAAL2, 8) + bord(110, 66, 'kluis', 24, S.gok === 'kluis' ? ROOD : WIT) + reeks(3, i => vak(458 + i * 56, 232, 46, 64, 'rgba(255,255,255,.7)', 8) + vak(456 + i * 56, 224, 50, 12, TEAL, 4) + stapel(481 + i * 56, 290, 4 + i, 16, 8)) + bord(536, 196, 'spaarders', 24, S.gok === 'spaar' ? ROOD : WIT) + mens(326, 350, 2, 1) + vak(230, 268, 192, 104, INKT, 10) + vak(240, 278, 172, 84, S.af.lening ? '#e3f6ec' : WIT, 5) + schrift(326, 306, 'jouw rekening', 20) + schrift(326, 344, S.af.lening ? '+ € 20.000' : '€ 0', 30, S.af.lening ? GROEN2 : INKT) },

    { id: 'gerucht', wanneer: 'Het loopt storm', vraag: 'Leen je nog drie kramen erbij?', leer: ['crises'],
      tekst: () => '<p>Iedereen op het plein leent en breidt uit. Kramen worden elke maand duurder, dus wie koopt, wordt vanzelf rijker. De bank biedt je nog eens € 60.000.</p>',
      keuzes: () => [['ja', 'Ja, drie erbij'], ['nee', 'Nee, twee is genoeg']].map(([k, t]) => ({ t, gedrukt: S.storm === k, doe() { S.storm = k; klaar('gerucht'); } })),
      uitkomst: () => '<p>Dan slaat het om. Klanten blijven weg, en kramen die gisteren goud waard waren, wil niemand meer hebben.</p>' + (S.storm === 'ja' ? '<p>Je moet er drie verkopen voor de helft van de prijs. Je krijgt € 30.000 en was er € 60.000 voor schuldig. De andere helft betaal je nog jaren af, voor kramen die je niet meer hebt.</p>' : '<p>Je buren moeten verkopen voor de helft van de prijs. Jij betaalt € 800 rente per jaar en kunt dat van je spaargeld doen. Het is krap, maar je blijft open.</p>'),
      plaat() { const om = S.af.gerucht, ja = S.storm === 'ja'; return plein(om ? 'grijs' : 'dag') + reeks(3, i => kraam(16 + i * 212, 282, { s: 0.7, n: 14, wie: i, dicht: om })) + kraam(60, 420, { s: 0.74, n: om ? 26 : 14 }) + kraam(290, 420, { s: 0.74, n: 14, wie: 5, dicht: false }) + (om ? bord(528, 318, ja ? 'schuld € 30.000' : 'je blijft open', 22, ja ? ROOD : GROEN2) + mens(556, 420, 1, 3) : reeks(4, i => mens(500 + i * 34, 420, 1, i + 1))); } },

    { id: 'fabriek', wanneer: 'Een groter plan', vraag: 'Hoe betaal je een sapfabriek?', leer: ['aandeel'],
      tekst: () => '<p>Van appels die niemand koopt, wil je sap maken. Zo’n fabriekje kost € 200.000. Je kunt het lenen tegen 5 procent, of de helft van je bedrijf verkopen. Probeer beide, in een goed en in een slecht jaar.</p>',
      keuzes: () => { const zet = (a, b) => ({ doe() { S[a] = b; if (S.geldvoor && S.jaar) S.combi[S.geldvoor + S.jaar] = 1; if (Object.keys(S.combi).length >= 4) klaar('fabriek'); }, gedrukt: S[a] === b }); return [{ t: 'Lenen', ...zet('geldvoor', 'lenen') }, { t: 'De helft verkopen', ...zet('geldvoor', 'delen') }, { t: 'Goed jaar', ...zet('jaar', 'goed') }, { t: 'Slecht jaar', ...zet('jaar', 'slecht') }]; },
      onder: () => S.geldvoor && S.jaar ? `De fabriek verdient ${euro(S.jaar === 'goed' ? 30000 : 4000)}. ${S.geldvoor === 'lenen' ? 'De bank krijgt € 10.000 rente, wat er ook gebeurt.' : 'Je mede-eigenaars krijgen de helft.'} Voor jou: <b>${euro(winst(S.geldvoor, S.jaar))}</b>.${S.af.fabriek ? '' : ` Je zag ${Object.keys(S.combi).length} van de 4 uitkomsten.`}` : '',
      uitkomst: () => '<p>Lenen is het voordeligst als het goed gaat. Gaat het slecht, dan wil de bank toch haar rente. Wie een deel van je bedrijf koopt, deelt ook in de pech. Zo’n deel heet een aandeel. Zo doe je het.</p>',
      plaat() { const k = S.geldvoor && S.jaar, tot = S.jaar === 'goed' ? 30000 : 4000, jij = k ? winst(S.geldvoor, S.jaar) : 0, ander = k ? tot - jij : 0; return plein('dag', 1) + boom(40, 300, 1.3) + vak(70, 130, 320, 236, '#f2b8a2') + vak(82, 142, 296, 212, CREME) + vlak('M70 130v-46l80 46v-46l80 46v-46l80 46v-46l80 46Z', ROOD) + vak(340, 44, 30, 60, ROOD2) + rond(362, 26, 16, WIT) + rond(384, 14, 12, WIT) +
        vlak('M100 170h84l-20 36h-44Z', STAAL) + reeks(6, i => appel(114 + i * 11, 164 - (i % 2) * 8, 9)) + vak(132, 206, 20, 22, STAAL2) + vak(108, 228, 96, 84, BLAUW, 8) + rond(156, 270, 26, LICHT) + lijn('M156 252v36M138 270h36', STAAL2, 6) + lijn('M204 292h34v22', STAAL2, 10) + vak(212, 330, 160, 10, INKT, 5) + reeks(5, i => vak(222 + i * 30, 298, 18, 32, i > (S.jaar === 'slecht' ? 0 : 4) ? LICHT : '#ffd35c', 5) + vak(226 + i * 30, 290, 10, 9, GROEN2)) +
        stapel(460, 372, Math.max(0, jij) / 1500, 36, 9) + stapel(584, 372, ander / 1500, 36, 9, [BLAUW, BLAUW2, '#a9c4f5']) + bord(460, 404, k ? 'jij ' + graan(jij) : 'jij', 20, jij < 0 ? ROOD : WIT) + bord(584, 404, S.geldvoor === 'delen' ? 'zij' : 'bank', 20); } },

    { id: 'bel', wanneer: 'De bel gaat', vraag: 'Je fabriek staat op de beurs. Wat doet nieuws met de koers?', leer: ['koers'],
      tekst: () => `<p>Iedereen kan nu een stukje van je fabriek kopen, en weer doorverkopen. Vanmorgen kostte een aandeel € 20. Nu kost het <b>${centen(S.koers[S.koers.length - 1])}</b>. Verspreid eens wat nieuws.</p>`,
      keuzes: () => [['Hagel in de boomgaarden', 0.88], ['Een supermarkt bestelt', 1.13], ['Geen nieuws', 0]].map(([t, f]) => ({ t, doe() { const n = S.koers[S.koers.length - 1]; S.koers.push(Math.round(Math.max(4, Math.min(60, n * (f || 0.98 + Math.random() * 0.04))) * 100) / 100); if (S.koers.length > 12) S.koers.shift(); S.nieuws = t; S.zagen = (S.zagen || 0) + 1; if (S.zagen >= 3) klaar('bel'); melding = f === 0 ? 'Zelfs zonder nieuws beweegt hij een beetje. Er is altijd iemand die koopt en iemand die verkoopt.' : f < 1 ? 'Verkopers willen er snel vanaf en vragen minder.' : 'Kopers willen er graag bij en bieden meer.'; } })),
      uitkomst: () => '<p>Er is geen appel anders geperst. Alleen wat mensen verwachten veranderde, en daarmee wat ze willen betalen.</p>',
      plaat() { const k = S.koers, l = Math.min(...k, 14) - 2, t = Math.max(...k, 26) + 2; return plein('dag', 1) + paneelbord(120, 40, 400, 270) + reeks(4, i => lijn(`M140 ${90 + i * 55}h360`, LICHT, 2)) + grafiek(k.length > 1 ? k : [20, 20], 160, 76, 310, 190, l, t) + bord(320, 66, S.nieuws || 'nog geen nieuws', 22, '#ffb938') + reeks(3, i => mens(36 + i * 32, 410, 1.35, i)) + reeks(3, i => mens(546 + i * 32, 410, 1.35, i + 3)) + bord(320, 340, centen(k[k.length - 1]), 34) + bord(68, 262, 'kopers', 20) + bord(566, 262, 'verkopers', 20); } },

    { id: 'over', wanneer: 'Je houdt geld over', vraag: 'Hoeveel van je € 10.000 beleg je?', leer: ['sparen-beleggen'],
      tekst: () => '<p>Volgend jaar moet het dak van de fabriek gemaakt worden. Dat kost € 4.000. De rest heb je voorlopig niet nodig.</p>',
      paneel: v => schuif(v, 'Beleggen', 0, 10000, 1000, S.beleg, euro, x => { S.beleg = x; S.jaar2 = null; }),
      keuzes: () => [{ t: 'Een jaar later', hoofd: !S.af.over, doe() { S.jaar2 = S.beleg; const te = S.beleg - 6000; if (te <= 0) klaar('over'); melding = 'De beurs zakte dit jaar 30 procent. ' + (te > 0 ? `Je komt ${euro(te)} tekort voor het dak. Je moet beleggingen verkopen, net nu ze het minst waard zijn.` : S.beleg ? 'Je betaalt het dak van je spaargeld. Je beleggingen staan lager, maar je hoeft ze niet te verkopen.' : 'Jij merkt er niets van. Je spaargeld groeit alleen nauwelijks, ook niet in de goede jaren.'); } }],
      uitkomst: () => '<p>De vraag was niet hoe de beurs het zou doen. Dat wist je niet. De vraag was welk geld je volgend jaar nodig had.</p>',
      plaat() { const d = S.jaar2 != null, b = d ? S.beleg * 0.7 : S.beleg, s = 10000 - S.beleg; return plein(d ? 'grijs' : 'dag', 1) + vak(40, 190, 230, 180, '#f2b8a2') + vlak('M24 190L156 104L286 190Z', d && s < 4000 ? '#94a3b3' : ROOD) + (d && s >= 4000 ? '' : vlak('M112 162l30 -22l18 16l22 -4l-14 24h-48Z', INKT) + reeks(4, i => lijn(`M${120 + i * 18} 206v16`, '#2f97d4', 4))) + vak(130, 290, 50, 80, ROOD2, 4) + bord(155, 254, 'dak € 4.000', 22) + stapel(390, 372, s / 700, 44, 13, [BLAUW, BLAUW2, '#a9c4f5']) + stapel(530, 372, b / 700, 44, 13) + (d && S.beleg ? stippel(`M486 ${372 - S.beleg / 700 * 13}h88`, ROOD, 5) : '') + bord(390, 404, 'sparen', 22) + bord(530, 404, 'beleggen', 22); } },

    { id: 'twintig', wanneer: 'Het geld voor later', vraag: 'Laat € 10.000 twintig jaar staan.', leer: ['risico', 'rente-op-rente', 'spreiden'],
      tekst: () => '<p>Eén keer leven is te weinig om te zien wat verstandig was. Hier mag het vaker. Elke klik is een heel ander leven van twintig jaar.</p>',
      keuzes: () => [['een', 'Alles in één bedrijf'], ['veel', 'Een stukje van 500 bedrijven'], ['bank', 'Op de spaarrekening']].map(([k, t]) => ({ t, doe() { const v = leven(k); S.levens[k].push(v); if (S.levens[k].length > 40) S.levens[k].shift(); melding = v < 1 ? 'Het bedrijf ging failliet. Er is niets over.' : `Na twintig jaar heb je ${euro(v)}.`; const n = Object.values(S.levens); if (n.every(x => x.length) && n[0].length > 2 && n[1].length > 2) klaar('twintig'); } })).concat(S.af.twintig ? [{ t: 'Nog tien levens van elk', doe() { for (const k in S.levens) { for (let i = 0; i < 10; i++) S.levens[k].push(leven(k)); S.levens[k] = S.levens[k].slice(-40); } melding = `De middelste uitkomst: ${euro(middelste(S.levens.een))} met één bedrijf, ${euro(middelste(S.levens.veel))} met vijfhonderd en ${euro(middelste(S.levens.bank))} op de spaarrekening.`; } }] : []),
      onder: () => S.af.twintig ? '' : 'Probeer de eerste twee minstens drie keer, en de spaarrekening één keer.',
      uitkomst: () => '<p>Eén bedrijf kan alles worden of niets. Met vijfhonderd bedrijven tegelijk valt de pech van één weg. En in alle gevallen doen de laatste jaren het meeste werk, omdat groei ook zelf weer groeit.</p>',
      plaat() { const X = v => v < 1 ? 60 : Math.max(96, Math.min(610, 96 + Math.log(Math.max(1000, v) / 1000) / Math.log(200) * 514)); return vak(0, 0, 640, 440, '#d3eefc') + [['een', 'één bedrijf', ROOD], ['veel', '500 bedrijven', BLAUW], ['bank', 'spaarrekening', TEAL]].map(([k, t, c], r) => { const y = 118 + r * 122; return vak(24, y - 76, 592, 100, WIT, 14) + `<text x="40" y="${y - 48}" style="font:700 22px var(--titel);fill:${INKT}">${t}</text>` + S.levens[k].map((v, i) => rond(X(v), y - 4 - (i % 5) * 7, 9, v < 1 ? INKT : c)).join(''); }).join('') + stippel(`M${X(10000)} 34V390`, INKT, 3) + [[60, 'niets'], [X(10000), '€ 10.000'], [X(100000), '€ 100.000']].map(([x, t]) => schrift(x, 422, t, 21)).join(''); } },

    { id: 'krach', wanneer: 'Jaar zes', vraag: 'Een derde is weg. Verkoop je?', leer: ['gedrag'],
      tekst: () => '<p>Je belegde geld was € 15.000 waard. Nu is het € 10.000. De krant schrijft dat dit nog maar het begin is.</p>',
      keuzes: () => [['weg', 'Verkopen, voor het erger wordt'], ['blijf', 'Niets doen']].map(([k, t]) => ({ t, gedrukt: S.krach === k, doe() { S.krach = k; klaar('krach'); } })),
      uitkomst: () => (S.krach === 'weg' ? '<p>Het zakte inderdaad nog verder, naar € 8.500. Je voelde je slim. Daarna klom de koers, en jij wachtte op een goed moment. Na vijf jaar heb je € 11.000. Had je niets gedaan, dan was het € 17.000 geweest.</p>' : '<p>Het zakte nog verder, naar € 8.500. Je sliep slecht. Na vijf jaar staat er € 17.000. Wie verkocht en ging sparen, heeft € 11.000.</p>') + '<p>Zo liep het in dit verhaal. Vooraf weet niemand hoe lang een dal duurt. Daarom maken veel mensen hun plan voordat het eng wordt.</p>',
      plaat() { const af = S.af.krach, p = [10000, 11200, 10800, 12900, 13600, 15000, 10000].concat(af ? [8500, 10900, 12600, 14800, 17000] : []); return lucht(af ? 'dag' : 'grijs') + vak(0, 360, 640, 80, ZAND) + reeks(4, i => lijn(`M40 ${90 + i * 75}h560`, 'rgba(255,255,255,.7)', 2)) + (af ? lijn('M322 247L590 233', TEAL, 6, 'stroke-dasharray="4 12"') : '') + grafiek(p, 50, 60, af ? 540 : 295, 270, 6000, 18000, af ? '#e8921a' : ROOD) + mens(af ? 200 : 440, 420, 1.5, 4) + (af ? bord(520, 54, '€ 17.000', 26, '#ffb938') + bord(530, 276, 'sparen € 11.000', 20, TEAL2) : bord(440, 250, '€ 10.000', 30, ROOD)); } },

    { id: 'telefoon', wanneer: 'Een klant houdt zijn telefoon op', vraag: '«Kan ik met bitcoin betalen?»', leer: ['digitaal-geld', 'blockchain', 'mining'],
      tekst: () => '<p>Hij wil een hele kar appels. Op je scherm staat dat zijn betaling onderweg is. Er zit geen bank tussen die dat bevestigt. Hij heeft haast.</p>',
      keuzes: () => S.af.telefoon ? [] : [{ t: 'Geef de appels vast mee', doe() { S.munt = 'mee'; melding = 'De kar is weg, en de betaling ook. Hij stuurde dezelfde munt tegelijk naar iemand anders, en die betaling telde. Probeer het bij de volgende klant anders.'; } }, { t: 'Wacht tot het vaststaat', hoofd: S.munt === 'mee', doe() { S.munt = 'wacht'; klaar('telefoon'); } }],
      uitkomst: () => '<p>Na een uur liggen er zes bladzijden bovenop jouw betaling in het kasboek. Duizenden computers hebben er een kopie van. Terugdraaien kan bijna niet meer, dus nu mag de kar mee.</p>',
      plaat: () => plein() + kraam(20, 400, { n: S.munt === 'mee' ? 0 : 28 }) + mens(330, 404, 1.7, 3) + vak(352, 300, 34, 56, INKT, 6) + vak(356, 306, 26, 42, '#e3f6ec', 2) + rond(369, 326, 8, '#ffb938') + (S.munt === 'mee' ? bord(480, 200, 'betaling verdwenen', 24, ROOD) + groep(520, 372, vak(-60, -54, 120, 46, HOUT, 5) + reeks(9, i => appel(-48 + i * 12, -60 - (i % 2) * 8, 10)) + rond(-30, 8, 18, INKT) + rond(32, 8, 18, INKT)) : S.munt === 'wacht' ? reeks(7, i => vak(408 + (i % 4) * 56, 150 + Math.floor(i / 4) * 62, 46, 46, i ? [BLAUW, TEAL, '#8b5fd0', '#ff8f4d'][i % 4] : '#ffb938', 6) + (i % 4 < 3 && i < 6 ? vak(452 + (i % 4) * 56, 168 + Math.floor(i / 4) * 62, 14, 9, INKT) : '') + schrift(431 + (i % 4) * 56, 181 + Math.floor(i / 4) * 62, i || '✓', 24, i ? WIT : INKT)) + bord(516, 306, '6 erbovenop', 22) : bord(490, 220, 'onderweg …', 26)) },

    { id: 'helpdesk', wanneer: 'Diezelfde avond', vraag: 'Een bericht van de helpdesk.', leer: ['crypto-risico'],
      tekst: () => '<p>De bitcoins staan in een wallet op je telefoon. Bij het aanmaken kreeg je twaalf woorden die je moest bewaren. Nu vraagt iemand erom.</p>',
      keuzes: () => [['stuur', 'Stuur de twaalf woorden'], ['niet', 'Niet antwoorden']].map(([k, t]) => ({ t, gedrukt: S.zin === k, doe() { S.zin = k; klaar('helpdesk'); } })),
      uitkomst: () => S.zin === 'stuur' ? '<p>Tien minuten later is je wallet leeg. Je belt de bank, maar die gaat hier niet over. Niemand kan dit terugdraaien. Wie de woorden heeft, heeft het geld.</p>' : '<p>Goed. Een echte helpdesk vraagt nooit om die woorden. Wie ze heeft, heeft het geld, en er is geen bank die het terughaalt.</p>',
      plaat: () => vak(0, 0, 640, 440, '#2a3f63') + rond(560, 70, 34, '#ffe09a') + reeks(12, i => rond(30 + i * 53, 40 + (i * 67) % 130, 2.5, WIT)) + vak(170, 24, 300, 440, INKT, 34) + vak(184, 40, 272, 420, WIT, 22) + vak(204, 66, 232, 146, LICHT, 16) + rond(232, 94, 15, ROOD) + ['Helpdesk'].map(t => `<text x="256" y="101" style="font:700 21px var(--titel);fill:${INKT}">${t}</text>`).join('') + ['Storing! Stuur nu je', '12 woorden, anders', 'ben je alles kwijt.'].map((t, i) => `<text x="220" y="${136 + i * 27}" style="font:400 21px var(--tekst);fill:${INKT}">${t}</text>`).join('') + (S.zin === 'stuur' ? vak(230, 230, 210, 62, ROOD, 16) + reeks(12, i => vak(244 + (i % 4) * 47, 240 + Math.floor(i / 4) * 16, 38, 9, 'rgba(255,255,255,.8)', 4)) + schrift(320, 348, 'wallet', 24) + schrift(320, 394, '€ 0', 44, ROOD2) : schrift(320, 330, 'wallet', 24) + stapel(320, 420, 6, 46, 12)) },

    { id: 'brief', wanneer: 'Januari', vraag: 'Belasting over je vermogen.', leer: ['box3'],
      tekst: () => '<p>Je hebt € 100.000. De belastingdienst vraagt niet wat je ermee verdiende. Er wordt gekeken waar het staat. Schuif van links naar rechts en let op het bedrag.</p>',
      paneel: v => schuif(v, 'Deel dat je belegt', 0, 100, 5, S.belegd, x => x + '%', x => { S.belegd = x; if (x <= 20) S.laag = 1; if (x >= 80) S.hoog = 1; if (S.laag && S.hoog && !S.af.brief) klaar('brief'); }),
      keuzes: () => [], onder: () => `Je betaalt <b>${euro(box3(S.belegd))}</b> over 2026.${S.af.brief ? '' : ' Zoek de laagste en de hoogste aanslag.'}`,
      uitkomst: () => `<p>Alles gespaard: ${euro(box3(0))}. Alles belegd: ${euro(box3(100))}. Voor beleggingen rekent de belastingdienst met 6 procent winst, ook als de beurs dat jaar zakte. Was je echte rendement lager, dan mag je dat aantonen.</p>`,
      plaat() { const b = S.belegd / 10, t = box3(S.belegd); return vak(0, 0, 640, 440, '#ffe3bf') + vak(0, 360, 640, 80, HOUT) + vak(0, 360, 640, 12, HOUT2) + vlak('M340 150L472 60L604 150V340H340Z', BLAUW2) + vak(360, 84, 224, 190, WIT, 4) + schrift(472, 122, 'box 3', 28) + vak(400, 136, 144, 7, LICHT, 3) + schrift(472, 190, graan(t), 42, ROOD2) + vlak('M340 170L472 286L604 170V340H340Z', BLAUW) + lijn('M340 340L440 262M604 340L504 262', BLAUW2, 3) + stapel(100, 370, 10 - b, 48, 20, [TEAL, TEAL2, '#9fe0dc']) + stapel(236, 370, b, 48, 20) + bord(100, 412, 'sparen', 22) + bord(236, 412, 'beleggen', 22); } },

    { id: 'huis', wanneer: 'Een huis naast het plein', vraag: 'Elke maand gelijk, of eerst veel?', leer: ['lenen'],
      tekst: () => '<p>Je leent € 300.000 voor dertig jaar, tegen 4 procent. Je mag kiezen hoe je het terugbetaalt. Bekijk ze allebei.</p>',
      keuzes: () => [['gelijk', 'Elke maand hetzelfde'], ['dalend', 'Eerst veel, later minder']].map(([k, t]) => ({ t, gedrukt: S.hypo === k, doe() { S.hypo = k; S.gezienH[k] = 1; if (S.gezienH.gelijk && S.gezienH.dalend) klaar('huis'); } })),
      onder: () => S.hypo ? `Eerste maand ${euro(HYPO[S.hypo].eerst)}, laatste maand ${euro(HYPO[S.hypo].laatst)}. In totaal betaal je <b>${euro(HYPO[S.hypo].rente)}</b> rente.` : '',
      uitkomst: () => '<p>Eerst veel betalen scheelt ruim € 35.000 rente, omdat je schuld sneller kleiner wordt. Je moet het dan wel kunnen missen in de jaren dat je er net woont.</p>',
      plaat() { const k = S.hypo || 'gelijk'; let schuld = 300; return plein('dag', 1) + vak(30, 200, 170, 180, '#fbe3a4') + vlak('M14 200L115 110L216 200Z', ROOD) + vak(94, 296, 44, 84, BLAUW, 4) + vak(48, 226, 40, 40, '#e9fbff', 4) + vak(142, 226, 40, 40, '#e9fbff', 4) + vak(236, 96, 388, 290, WIT, 14) + (S.hypo ? reeks(15, i => { const r = schuld * 0.04 / 12 * 1000, m = k === 'gelijk' ? 1432 : 833.3 + r, a = m - r; schuld -= a * 24 / 1000; const x = 254 + i * 24; return vak(x, 350 - a * 0.115, 18, a * 0.115, GROEN) + vak(x, 350 - m * 0.115, 18, r * 0.115, ROOD); }) + schrift(302, 376, 'nu', 20) + schrift(556, 376, 'na 30 jaar', 20) + rond(278, 122, 9, ROOD) + `<text x="294" y="129" style="font:700 21px var(--titel);fill:${INKT}">rente</text>` + rond(390, 122, 9, GROEN) + `<text x="406" y="129" style="font:700 21px var(--titel);fill:${INKT}">je lost af</text>` : schrift(430, 250, 'je maandbedrag', 28)); } },

    { id: 'laatste', wanneer: 'Je bent 67', vraag: 'Je laatste marktdag.', leer: ['pensioen'],
      tekst: () => '<p>Wie bij een baas werkt, spaart meestal vanzelf voor zijn pensioen. Jij had geen baas. Hoeveel legde je vanaf je 35e zelf opzij?</p>',
      paneel: v => schuif(v, 'Opzij per maand', 0, 500, 25, S.opzij, euro, x => { S.opzij = x; }),
      keuzes: () => S.af.laatste ? [] : [{ t: 'Doe de kraam dicht', hoofd: 1, doe() { klaar('laatste'); } }],
      onder: () => { const p = POT(S.opzij); return `Met 3 procent rendement per jaar zit er ${euro(Math.round(p / 1000) * 1000)} in je pot. Zelf ingelegd: ${euro(S.opzij * 384)}.`; },
      uitkomst: () => `<p>De AOW is de basis: in dit verhaal ongeveer € 1.500 per maand, betaald door wie nu werkt. Uit je eigen pot komt daar twintig jaar lang ${euro(Math.round(POT(S.opzij) / 2400) * 10)} per maand bij. ${S.opzij < 75 ? 'Het wordt zuinig aan.' : 'Er zit weer iemand anders achter je kraam, en jij koopt er appels.'}</p>`,
      plaat() { const e = POT(S.opzij) / 240; return plein('avond', 1) + kraam(18, 390, { n: 22, dicht: !S.af.laatste, wie: 6, s: 0.95 }) + (S.af.laatste ? mens(292, 402, 1.4, 4) : '') + stapel(410, 376, 10, 46, 13, [BLAUW, BLAUW2, '#a9c4f5']) + stapel(548, 376, e / 150, 46, 13) + bord(410, 410, 'AOW', 24) + bord(548, 410, 'zelf', 24); } },

    { id: 'einde', wanneer: 'Terugkijken', vraag: 'Van dertig appels naar een heel leven.', leer: ['overzicht'],
      tekst: () => { const r = [S.mis > 3 && `Je kreeg ${S.mis} keer nee voordat je brood had.`, S.storm === 'ja' && 'Je leende mee toen iedereen het deed, en betaalde er lang voor.', S.storm === 'nee' && 'Je bleef klein toen iedereen groot wilde worden.', S.krach === 'weg' && 'Je verkocht op het engste moment.', S.krach === 'blijf' && 'Je bleef zitten toen alles zakte.', S.zin === 'stuur' && 'Je gaf je twaalf woorden weg.', S.munt && 'Je leerde dat onderweg nog niet betaald is.'].filter(Boolean); return `<p>${r.join(' ')}</p><p>Je kunt overal nog heen: klik op een moment hieronder en kies eens anders. Of speel <a href="#overzicht">dertig jaar met je geld</a>, waarin je zes keuzes maakt en ze daarna in 200 levens uitprobeert.</p>`; },
      keuzes: () => [{ t: 'Begin opnieuw met dertig appels', doe() { S = begin(); } }],
      plaat: () => plein('avond') + kraam(20, 400, { n: 30, wie: 6 }) + mens(330, 404, 1.5, 4) + reeks(6, i => mens(400 + i * 40, 410 - (i % 2) * 16, 1.2, i)) + reeks(7, i => munt(330 + i * 44, 130 + (i % 2) * 26, 15, 1)) }
  ];
  const BIJ = {}; MOMENTEN.forEach((m, i) => m.leer.forEach(id => { BIJ[id] = i; }));

  /* ------- bediening ------- */
  let doos, plaatEl, bewaar;
  function schuif(vak_, l, min, max, stap, v, lees, zet) {
    const uit = h('output', { text: lees(v) }), inp = h('input', { type: 'range', min, max, step: stap, id: 'kraam-schuif', 'aria-valuetext': lees(v) }); inp.value = v;
    inp.addEventListener('input', () => { const af = S.af[MOMENTEN[S.m].id]; zet(+inp.value); uit.textContent = lees(+inp.value); inp.setAttribute('aria-valuetext', lees(+inp.value)); teken(); onder(); bewaar(); if (af !== S.af[MOMENTEN[S.m].id]) toon('kraam-schuif'); else uitkomst(); });
    vak_.append(h('div', { class: 'kraam-schuif' }, [h('label', { for: 'kraam-schuif', text: l }), uit, inp]));
  }
  function logboek(vak_) {
    if (!S.dagen.length) return;
    vak_.append(h('ul', { class: 'kraam-log' }, S.dagen.map(d => h('li', { html: `<b>${euro(d.p * d.v)}</b> ${d.feest ? 'feestdag' : 'gewone dag'}, ${centen(d.p)} per kilo` }))));
  }
  const teken = () => { plaatEl.innerHTML = MOMENTEN[S.m].plaat(); };
  const onder = () => { const M = MOMENTEN[S.m], e = $('.kraam-onder', doos), t = M.onder ? M.onder() : ''; e.innerHTML = vast(t); e.hidden = !t; };
  const titel = id => ECO.titel(id);
  function uitkomst() {
    const M = MOMENTEN[S.m], e = $('.kraam-uitkomst', doos), af = S.af[M.id] && M.uitkomst;
    e.innerHTML = af ? vast(M.uitkomst()) : ''; e.hidden = !af;
  }
  function toon(focus) {
    const M = MOMENTEN[S.m], af = S.af[M.id];
    const paneel = h('div', { class: 'kraam-paneel' }); if (M.paneel) M.paneel(paneel);
    const knoppen = M.keuzes().map((k, i) => { const b = h('button', { type: 'button', class: 'btn' + (k.hoofd ? ' primair' : ''), id: 'kraam-k' + i, text: vast(k.t) }); if (k.gedrukt != null) b.setAttribute('aria-pressed', k.gedrukt ? 'true' : 'false'); b.addEventListener('click', () => { melding = ''; k.doe(); bewaar(); toon('kraam-k' + i); }); return b; });
    const verder = af && S.m < MOMENTEN.length - 1 ? h('button', { type: 'button', class: 'btn primair', id: 'kraam-verder', text: 'Verder' }) : null;
    if (verder) verder.addEventListener('click', () => ga(S.m + 1));
    const meer = af || M.id === 'einde' ? h('p', { class: 'kraam-meer' }, [document.createTextNode('Meer hierover: ')].concat(...M.leer.map((id, i) => [i ? document.createTextNode(', ') : null, h('a', { href: '#' + id, text: titel(id) })]))) : null;
    doos.replaceChildren(h('p', { class: 'kraam-tijd', text: M.wanneer }), h('h2', { tabindex: '-1', id: 'kraam-vraag', text: vast(M.vraag) }), h('div', { html: vast(M.tekst()) }), paneel, h('div', { class: 'kraam-keuzes' }, knoppen), h('p', { class: 'kraam-onder' }),
      h('div', { 'aria-live': 'polite', class: 'kraam-nieuws' }, [h('p', { class: 'kraam-melding', text: vast(melding), ...(melding ? {} : { hidden: '' }) }), h('div', { class: 'kraam-uitkomst' })]), ...[meer, verder ? h('div', {}, [verder]) : null].filter(Boolean));
    onder(); uitkomst(); teken(); spoor();
    const f = focus && (document.getElementById(focus) || verder || document.getElementById('kraam-vraag')); if (f) f.focus({ preventScroll: true });
  }
  function ga(i) {
    S.m = i; melding = ''; bewaar(); toon('kraam-vraag');
    const r = plaatEl.closest('.kraam').getBoundingClientRect(); if (r.top < 0) window.scrollTo({ top: window.scrollY + r.top - 12, behavior: ECO.reduced() ? 'auto' : 'smooth' });
  }
  function spoor() {
    const lijst = $('#kraam-spoor');
    lijst.replaceChildren(...MOMENTEN.map((M, i) => { const kan = i <= S.ver, b = h('button', { type: 'button', 'aria-label': M.wanneer + (kan ? '' : ', nog niet geweest'), title: M.wanneer }); b.disabled = !kan; if (i === S.m) b.setAttribute('aria-current', 'step'); b.addEventListener('click', () => ga(i)); return h('li', { class: S.af[M.id] ? 'af' : '' }, [b]); }));
    $('#kraam-waar').textContent = MOMENTEN[S.m].wanneer;
  }

  window.KRAAM = {
    bij: id => BIJ[id], moment: i => MOMENTEN[i],
    ga(i) { S.ver = Math.max(S.ver, i); ga(i); },
    wis() { S = begin(); melding = ''; toon(); },
    start(oud, opslaan) {
      if (oud && oud.af && MOMENTEN[oud.m]) S = Object.assign(begin(), oud);
      bewaar = () => opslaan(S); doos = $('#kraam-verhaal'); plaatEl = $('#kraam-plaat'); toon();
    }
  };
})();
