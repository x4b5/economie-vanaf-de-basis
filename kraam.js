/* Van marktkraam tot pensioen: de route op de startpagina, één onderneming van ruilhandel tot pensioen.
   MOMENTEN is de route. Elk moment heeft:
   - wanneer en vraag: de kop; tekst(): wat er gebeurt (html);
   - paneel(vak): iets om aan te draaien; keuzes(): knoppen { t, doe, hoofd, gedrukt };
   - plaat(): de tekening bij de stand van dat moment; uitkomst(): wat je leerde, zodra S.af[id] waar is;
   - leer: de hoofdstukken die hier vandaan komen.
   DIEP geeft per moment de verdieping: [titel, html]; die staat ingeklapt onder de uitkomst.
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
    { id: 'ruil', wanneer: 'De eerste dag', vraag: 'Je hebt appels en zoekt brood', leer: ['geld'],
      tekst: () => `<p>Stel dat er geen geld bestaat. Dan moet je ruilen, en dat lukt alleen als de ander wil hebben wat jij aanbiedt. Probeer via de andere handelaren aan brood te komen. Je hebt nu <b>${LID[S.hand]}</b>.</p>`,
      keuzes: () => S.af.ruil ? [] : Object.keys(BUREN).map(wie => ({ t: 'Ruil met de ' + wie, doe() {
        const [heeft, zoekt] = BUREN[wie]; S.gevraagd[wie] = 1;
        if (zoekt !== S.hand) { S.mis++; melding = `Geen ruil: de ${wie} heeft ${LID[heeft]} en wil daar alleen ${LID[zoekt]} voor.`; return; }
        S.hand = heeft; S.ruil++; melding = `Geruild. Je hebt nu ${LID[heeft]}.`; if (heeft === 'brood') klaar('ruil');
      } })),
      uitkomst: () => `<p>Voor één brood waren ${S.ruil} ruilen nodig${S.mis ? ` en ${S.mis} vergeefse ${S.mis === 1 ? 'poging' : 'pogingen'}` : ''}. Met geld zijn er altijd maar twee stappen: je verkoopt je appels en koopt daarna brood. Dat werkt omdat iedereen geld aanneemt. Vanaf hier betalen de handelaren met geld.</p>`,
      plaat: () => plein() + kraam(28, 400, { n: 24 }) + Object.keys(BUREN).map(w => { const [heeft, zoekt, i, x] = BUREN[w]; return mens(x, 392, 1.35, i) + (S.af.ruil ? wolkje(x, 244, heeft) : S.gevraagd[w] ? wolkje(x, 244, zoekt) : rond(x, 244, 31, WIT) + vlak(`M${x - 9} 271l9 16l9 -16Z`, WIT) + schrift(x, 255, '?', 32)) + naam(x, 416, w); }).join('') + rond(262, 262, 34, '#ffb938') + DING[S.hand](262, 262) },

    { id: 'prijs', wanneer: 'De eerste zaterdag met geld', vraag: 'Hoeveel vraag je voor een kilo appels?', leer: ['prijzen'],
      tekst: () => S.af.prijs ? '' : FEEST() ? '<p><b>Vandaag is het jaarmarkt.</b> Er komen veel meer bezoekers, en je hebt opnieuw 40 kilo.</p>' : `<p>Je hebt 40 kilo appels, en wat overblijft bederft. Hoeveel er verkocht wordt, hangt af van je prijs.${S.dag ? ' Je hebt nog een gewone dag om een andere prijs te proberen.' : ''}</p>`,
      paneel: vak_ => { if (!S.af.prijs) schuif(vak_, 'Prijs per kilo', 0.5, 5, 0.25, S.prijs, centen, x => { S.prijs = x; S.vers = 0; }); logboek(vak_); },
      keuzes: () => S.af.prijs ? [] : [{ t: 'Open de kraam', hoofd: 1, doe() {
        const w = wil(S.prijs), v = Math.min(40, w), feest = FEEST(); S.dagen.push({ feest, p: S.prijs, w, v }); S.vers = 1;
        melding = w > 40 ? `Om elf uur was alles verkocht. Voor ${w - 40} kopers was er niets meer.` : w < 40 ? `Je verkocht ${v} kilo. De andere ${40 - v} kilo bederft.` : 'Precies uitverkocht, zonder kopers die misgrepen.';
        S.dag++; if (S.dag >= 4) klaar('prijs');
      } }],
      uitkomst: () => { const top = f => Math.max(0, ...S.dagen.filter(d => d.feest === f).map(d => d.v * d.p)); return `<p>Je beste gewone dag bracht ${euro(top(false))} op, je beste dag op de jaarmarkt ${euro(top(true))}. ${top(false) >= 80 && top(true) >= 140 ? 'Dat is het maximum, en het hoort' : 'Het maximum is € 80 en € 140, en dat hoort'} bij de prijs waarbij je precies al je appels verkoopt. Op de jaarmarkt ligt die prijs hoger, omdat er meer kopers zijn. De appels zijn dezelfde.</p>`; },
      plaat() { const d = S.vers && S.dagen[S.dagen.length - 1], n = d ? Math.min(18, Math.round(d.w / 5)) : 0, mee = d ? Math.round(d.v / 5) : 0; return plein() + (FEEST() && !S.af.prijs || d && d.feest ? lijn('M0 60q160 60 320 0t320 0', INKT, 2) + reeks(12, i => vlak(`M${20 + i * 54} ${64 + Math.sin(i * 1.05) * 22}h26l-13 28Z`, [ROOD, '#ffb938', BLAUW, TEAL][i % 4])) : '') + kraam(28, 400, { n: d ? Math.round((40 - d.v) * 0.75) : 30, prijs: centen(d ? d.p : S.prijs) }) + reeks(n, i => mens(312 + (i % 9) * 36, i < 9 ? 418 : 366, 1.05, i, i >= mee)) + (d ? bord(460, 236, euro(d.p * d.v) + ' in de kassa', 26, '#ffb938') : ''); } },

    { id: 'duurder', wanneer: 'Een paar jaar later', vraag: 'De inkoop is 30 procent duurder geworden', leer: ['inflatie'],
      tekst: () => '<p>Een kilo appels kocht je in voor € 1. Nu vraagt de teler € 1,30. De huur van je plek, het brood, een jas: vrijwel alle prijzen stegen mee. Jij verkoopt nog steeds voor € 2.</p>',
      keuzes: () => [['blijf', 'Ik houd € 2 aan'], ['mee', 'Ik ga naar € 2,60']].map(([k, t]) => ({ t, gedrukt: S.marge === k, doe() { S.marge = k; klaar('duurder'); } })),
      uitkomst: () => (S.marge === 'blijf' ? '<p>Je verkoopt evenveel als eerst, maar houdt 70 cent per kilo over in plaats van een euro. En met die 70 cent koop je ook nog minder dan vroeger.</p>' : '<p>De lonen van je klanten stegen ook, dus de verkoop blijft op peil. Je houdt € 1,30 per kilo over. Daarmee koop je evenveel als vroeger met een euro.</p>') + '<p>De € 300 die je contant had gespaard, is niet meegegroeid. De kar die je daarvoor wilde kopen, kost nu € 390.</p>',
      plaat: () => plein() + kraam(28, 400, { n: 26, prijs: S.marge === 'mee' ? '€ 2,60' : '€ 2,00' }) + vak(330, 356, 120, 60, TEAL, 10) + vak(324, 344, 132, 18, TEAL2, 6) + schrift(390, 398, '€ 300', 28, WIT) + stapel(390, 342, 3, 26, 9) + groep(540, 360, vak(-52, -52, 104, 44, HOUT, 5) + lijn('M52 -44l28 -24', HOUT2, 7) + rond(-26, 8, 20, INKT) + rond(-26, 8, 8, LICHT) + rond(28, 8, 20, INKT) + rond(28, 8, 8, LICHT)) + stippel('M500 262h76', ROOD, 5) + bord(538, 262, 'was € 300', 20) + bord(538, 226, '€ 390', 30, ROOD) },

    { id: 'tweede', wanneer: 'De zaken gaan goed', vraag: 'Bij welke rente loont lenen niet meer?', leer: ['rente'],
      tekst: () => '<p>Een tweede kraam kost € 20.000. Hij levert je elk jaar € 1.600 op. De bank wil je dat bedrag lenen en vraagt daar elk jaar rente voor. Zoek de rente waarbij je aan de tweede kraam niets meer overhoudt.</p>',
      paneel: v => schuif(v, 'Rente per jaar', 1, 12, 0.5, S.rente, x => nl(x, x % 1 ? 1 : 0) + '%', x => { S.rente = x; }),
      keuzes: () => S.af.tweede ? [] : [{ t: 'Dit is de grens', hoofd: 1, doe() { const r = S.rente * 200; if (S.rente === 8) klaar('tweede'); else melding = S.rente < 8 ? `Bij deze rente betaal je ${euro(r)} en houd je ${euro(1600 - r)} per jaar over. De grens ligt hoger.` : `Nu betaal je ${euro(r)}, dus de kraam kost je per saldo ${euro(r - 1600)} per jaar. De grens ligt lager.`; } }],
      uitkomst: () => '<p>Bij 8 procent gaat de hele opbrengst naar de bank. Elke onderneming maakt zo’n afweging, en bij een hogere rente gaan er minder plannen door. De centrale bank, die de rente voor alle banken beïnvloedt, kan zo afremmen hoeveel er in een heel land wordt uitgegeven. De rente is nu 4 procent, dus deze investering gaat door.</p>',
      plaat() { const r = S.rente * 200, over = Math.max(0, 1600 - r); return plein() + kraam(10, 300, { n: 16, s: 0.72 }) + (over > 0 ? kraam(210, 300, { n: 16, s: 0.72, wie: 5 }) : `<g opacity=".35">${kraam(210, 300, { n: 0, s: 0.72, dicht: 1 })}</g>`) + bank(438, 300, 0.95) + stapel(150, 388, over / 160, 38, 9) + stapel(524, 388, r / 160, 38, 9, S.rente > 8 ? [ROOD, ROOD2, '#ffb5a6'] : null) + bord(150, 414, 'jij ' + graan(1600 - r), 22) + bord(524, 414, 'bank ' + graan(r), 22); } },

    { id: 'lening', wanneer: 'Aan het loket', vraag: 'Waar haalt de bank jouw € 20.000 vandaan?', leer: ['banken'],
      tekst: () => '<p>De lening is getekend en het bedrag staat op je rekening. Waar komt het vandaan?</p>',
      keuzes: () => [['kluis', 'Uit de kluis'], ['spaar', 'Van andere spaarders'], ['typ', 'De bank boekt het bij']].map(([k, t]) => ({ t, gedrukt: S.gok === k, doe() { S.gok = k; if (k === 'typ') klaar('lening'); else melding = k === 'kluis' ? 'De hoeveelheid contant geld van de bank is niet veranderd.' : 'Geen enkel saldo van een andere klant is lager geworden.'; } })),
      uitkomst: () => '<p>De bank zet € 20.000 op jouw rekening, en schrijft tegelijk op dat jij haar € 20.000 schuldig bent. Dat tegoed is nieuw geld. Los je af, dan verdwijnt het weer.</p>',
      plaat: () => vak(0, 0, 640, 440, '#d7e6f5') + vak(0, 350, 640, 90, HOUT) + vak(0, 350, 640, 14, HOUT2) + vak(24, 96, 170, 200, STAAL, 14) + vak(40, 112, 138, 168, STAAL2, 10) + rond(110, 196, 40, LICHT) + lijn('M110 164v64M78 196h64', STAAL2, 8) + bord(110, 66, 'kluis', 24, S.gok === 'kluis' ? ROOD : WIT) + reeks(3, i => vak(458 + i * 56, 232, 46, 64, 'rgba(255,255,255,.7)', 8) + vak(456 + i * 56, 224, 50, 12, TEAL, 4) + stapel(481 + i * 56, 290, 4 + i, 16, 8)) + bord(536, 196, 'spaarders', 24, S.gok === 'spaar' ? ROOD : WIT) + mens(326, 350, 2, 1) + vak(230, 268, 192, 104, INKT, 10) + vak(240, 278, 172, 84, S.af.lening ? '#e3f6ec' : WIT, 5) + schrift(326, 306, 'jouw rekening', 20) + schrift(326, 344, S.af.lening ? '+ € 20.000' : '€ 0', 30, S.af.lening ? GROEN2 : INKT) },

    { id: 'gerucht', wanneer: 'Kramen worden snel duurder', vraag: 'Koop je er kramen bij met geleend geld?', leer: ['crises'],
      tekst: () => '<p>Veel ondernemers lenen en breiden uit. Kramen worden elke maand duurder. Wie er nu een koopt met geleend geld, denkt hem later met winst te kunnen verkopen. De bank wil je nog € 60.000 lenen voor drie kramen.</p>',
      keuzes: () => [['ja', 'Ja, drie erbij'], ['nee', 'Nee, twee is genoeg']].map(([k, t]) => ({ t, gedrukt: S.storm === k, doe() { S.storm = k; klaar('gerucht'); } })),
      uitkomst: () => '<p>Dan verkopen de kramen ineens minder. Ondernemers die hun lening niet meer kunnen betalen, moeten hun kramen verkopen. Omdat veel van hen dat tegelijk doen, halveert de prijs van een kraam.</p>' + (S.storm === 'ja' ? '<p>Je verdient te weinig om je lening nog te betalen. Daarom moet je de drie nieuwe kramen verkopen, voor de helft van de prijs. Je krijgt € 30.000, terwijl je € 60.000 had geleend. De andere helft los je nog jaren af, zonder de kramen.</p>' : '<p>Anderen moeten verkopen voor de helft van de prijs. Jij betaalt alleen de € 800 rente per jaar voor je tweede kraam, en dat kun je van je spaargeld doen. Zonder extra schuld blijft de onderneming overeind.</p>'),
      plaat() { const om = S.af.gerucht, ja = S.storm === 'ja'; return plein(om ? 'grijs' : 'dag') + reeks(3, i => kraam(16 + i * 212, 282, { s: 0.7, n: 14, wie: i, dicht: om })) + kraam(60, 420, { s: 0.74, n: om ? 26 : 14 }) + kraam(290, 420, { s: 0.74, n: 14, wie: 5, dicht: false }) + (om ? bord(528, 318, ja ? 'schuld € 30.000' : 'je blijft open', 22, ja ? ROOD : GROEN2) + mens(556, 420, 1, 3) : reeks(4, i => mens(500 + i * 34, 420, 1, i + 1))); } },

    { id: 'fabriek', wanneer: 'Een groter plan', vraag: 'Hoe financier je een sapfabriek?', leer: ['aandeel'],
      tekst: () => '<p>Van onverkochte appels kun je sap maken. De fabriek kost € 200.000. Dat bedrag kun je lenen tegen 5 procent, of ophalen door de helft van het bedrijf te verkopen. Vergelijk beide in een goed en in een slecht jaar.</p>',
      keuzes: () => { const zet = (a, b) => ({ doe() { S[a] = b; if (S.geldvoor && S.jaar) S.combi[S.geldvoor + S.jaar] = 1; if (Object.keys(S.combi).length >= 4) klaar('fabriek'); }, gedrukt: S[a] === b }); return [{ t: 'Lenen', ...zet('geldvoor', 'lenen') }, { t: 'De helft verkopen', ...zet('geldvoor', 'delen') }, { t: 'Goed jaar', ...zet('jaar', 'goed') }, { t: 'Slecht jaar', ...zet('jaar', 'slecht') }]; },
      onder: () => S.geldvoor && S.jaar ? `De fabriek verdient ${euro(S.jaar === 'goed' ? 30000 : 4000)}. ${S.geldvoor === 'lenen' ? 'De bank krijgt € 10.000 rente, wat er ook gebeurt.' : 'Je mede-eigenaars krijgen de helft.'} Voor jou: <b>${euro(winst(S.geldvoor, S.jaar))}</b>.${S.af.fabriek ? '' : ` Bekeken: ${Object.keys(S.combi).length} van de 4 combinaties.`}` : '',
      uitkomst: () => '<p>Lenen is voordeliger in een goed jaar, maar de rente loopt door in een slecht jaar. Wie een deel van het bedrijf koopt, deelt niet alleen in de winst maar ook in tegenvallers. Zo’n deel heet een aandeel. In dit verhaal verkoop je de helft van je bedrijf als aandelen.</p>',
      plaat() { const k = S.geldvoor && S.jaar, tot = S.jaar === 'goed' ? 30000 : 4000, jij = k ? winst(S.geldvoor, S.jaar) : 0, ander = k ? tot - jij : 0; return plein('dag', 1) + boom(40, 300, 1.3) + vak(70, 130, 320, 236, '#f2b8a2') + vak(82, 142, 296, 212, CREME) + vlak('M70 130v-46l80 46v-46l80 46v-46l80 46v-46l80 46Z', ROOD) + vak(340, 44, 30, 60, ROOD2) + rond(362, 26, 16, WIT) + rond(384, 14, 12, WIT) +
        vlak('M100 170h84l-20 36h-44Z', STAAL) + reeks(6, i => appel(114 + i * 11, 164 - (i % 2) * 8, 9)) + vak(132, 206, 20, 22, STAAL2) + vak(108, 228, 96, 84, BLAUW, 8) + rond(156, 270, 26, LICHT) + lijn('M156 252v36M138 270h36', STAAL2, 6) + lijn('M204 292h34v22', STAAL2, 10) + vak(212, 330, 160, 10, INKT, 5) + reeks(5, i => vak(222 + i * 30, 298, 18, 32, i > (S.jaar === 'slecht' ? 0 : 4) ? LICHT : '#ffd35c', 5) + vak(226 + i * 30, 290, 10, 9, GROEN2)) +
        stapel(460, 372, Math.max(0, jij) / 1500, 36, 9) + stapel(584, 372, ander / 1500, 36, 9, [BLAUW, BLAUW2, '#a9c4f5']) + bord(460, 404, k ? 'jij ' + graan(jij) : 'jij', 20, jij < 0 ? ROOD : WIT) + bord(584, 404, S.geldvoor === 'delen' ? 'zij' : 'bank', 20); } },

    { id: 'bel', wanneer: 'De beursgang', vraag: 'Wat doet nieuws met de koers?', leer: ['koers'],
      tekst: () => `<p>Iedereen kan nu aandelen van je fabriek kopen en verkopen op de beurs. De prijs van één aandeel heet de koers. Die begon op € 20 en is nu <b>${centen(S.koers[S.koers.length - 1])}</b>. Kies drie keer een bericht en kijk hoe de koers reageert.</p>`,
      keuzes: () => [['Hagel in de boomgaarden', 0.88], ['Een supermarkt bestelt', 1.13], ['Geen nieuws', 0]].map(([t, f]) => ({ t, doe() { const n = S.koers[S.koers.length - 1]; S.koers.push(Math.round(Math.max(4, Math.min(60, n * (f || 0.98 + Math.random() * 0.04))) * 100) / 100); if (S.koers.length > 12) S.koers.shift(); S.nieuws = t; S.zagen = (S.zagen || 0) + 1; if (S.zagen >= 3) klaar('bel'); melding = f === 0 ? 'Ook zonder nieuws beweegt de koers: er komen voortdurend koop- en verkooporders binnen.' : f < 1 ? 'Beleggers verwachten minder winst, en verkopers nemen genoegen met een lagere prijs.' : 'Beleggers verwachten meer winst, en kopers bieden meer.'; } })),
      uitkomst: () => '<p>In de fabriek zelf is vandaag niets veranderd. De verwachte winst wel, en daarmee wat beleggers willen betalen.</p>',
      plaat() { const k = S.koers, l = Math.min(...k, 14) - 2, t = Math.max(...k, 26) + 2; return plein('dag', 1) + paneelbord(120, 40, 400, 270) + reeks(4, i => lijn(`M140 ${90 + i * 55}h360`, LICHT, 2)) + grafiek(k.length > 1 ? k : [20, 20], 160, 76, 310, 190, l, t) + bord(320, 66, S.nieuws || 'nog geen nieuws', 22, '#ffb938') + reeks(3, i => mens(36 + i * 32, 410, 1.35, i)) + reeks(3, i => mens(546 + i * 32, 410, 1.35, i + 3)) + bord(320, 340, centen(k[k.length - 1]), 34) + bord(68, 262, 'kopers', 20) + bord(566, 262, 'verkopers', 20); } },

    { id: 'over', wanneer: 'Een overschot', vraag: 'Welk deel van € 10.000 beleg je?', leer: ['sparen-beleggen'],
      tekst: () => '<p>Je hebt € 10.000 over. Volgend jaar moet het dak van de fabriek worden vervangen, en dat kost € 4.000. De andere € 6.000 heb je voorlopig niet nodig. Kies hoeveel je belegt; de rest blijft op je spaarrekening.</p>',
      paneel: v => schuif(v, 'Beleggen', 0, 10000, 1000, S.beleg, euro, x => { S.beleg = x; S.jaar2 = null; }),
      keuzes: () => [{ t: 'Een jaar later', hoofd: !S.af.over, doe() { S.jaar2 = S.beleg; const te = S.beleg - 6000; if (te <= 0) klaar('over'); melding = 'De beurs zakte dit jaar 30 procent. ' + (te > 0 ? `Je komt ${euro(te)} tekort voor het dak. Je moet beleggingen met verlies verkopen. Zet de schuif lager en probeer het opnieuw.` : S.beleg ? 'Je betaalt het dak van je spaargeld. Je beleggingen staan lager, maar je hoeft ze niet te verkopen.' : 'Je spaargeld is niet geraakt. Het groeit ook in goede jaren nauwelijks.'); } }],
      uitkomst: () => '<p>Vooraf kon je niet weten wat de beurs zou doen. Je wist wel dat je volgend jaar € 4.000 nodig had. Houd je dat bedrag op je spaarrekening, dan hoef je voor het dak geen beleggingen met verlies te verkopen.</p>',
      plaat() { const d = S.jaar2 != null, b = d ? S.beleg * 0.7 : S.beleg, s = 10000 - S.beleg; return plein(d ? 'grijs' : 'dag', 1) + vak(40, 190, 230, 180, '#f2b8a2') + vlak('M24 190L156 104L286 190Z', d && s < 4000 ? '#94a3b3' : ROOD) + (d && s >= 4000 ? '' : vlak('M112 162l30 -22l18 16l22 -4l-14 24h-48Z', INKT) + reeks(4, i => lijn(`M${120 + i * 18} 206v16`, '#2f97d4', 4))) + vak(130, 290, 50, 80, ROOD2, 4) + bord(155, 254, 'dak € 4.000', 22) + stapel(390, 372, s / 700, 44, 13, [BLAUW, BLAUW2, '#a9c4f5']) + stapel(530, 372, b / 700, 44, 13) + (d && S.beleg ? stippel(`M486 ${372 - S.beleg / 700 * 13}h88`, ROOD, 5) : '') + bord(390, 404, 'sparen', 22) + bord(530, 404, 'beleggen', 22); } },

    { id: 'twintig', wanneer: 'De lange termijn', vraag: 'Wat wordt € 10.000 in twintig jaar?', leer: ['risico', 'rente-op-rente', 'spreiden'],
      tekst: () => '<p>Dezelfde keuze kan goed of slecht uitpakken, want niemand weet vooraf hoe de beurs het doet. Elke klik hieronder rekent een nieuwe, willekeurige periode van twintig jaar door. Zo zie je hoe ver de uitkomsten uiteenlopen.</p>',
      keuzes: () => [['een', 'Alles in één bedrijf'], ['veel', 'Verdeeld over 500 bedrijven'], ['bank', 'Op de spaarrekening']].map(([k, t]) => ({ t, doe() { const v = leven(k); S.levens[k].push(v); if (S.levens[k].length > 40) S.levens[k].shift(); melding = v < 1 ? 'Het bedrijf ging failliet. Er is niets over.' : `Na twintig jaar heb je ${euro(v)}.`; const n = Object.values(S.levens); if (n.every(x => x.length) && n[0].length > 2 && n[1].length > 2) klaar('twintig'); } })).concat(S.af.twintig ? [{ t: 'Nog tien perioden van elk', doe() { for (const k in S.levens) { for (let i = 0; i < 10; i++) S.levens[k].push(leven(k)); S.levens[k] = S.levens[k].slice(-40); } melding = `De middelste uitkomst: ${euro(middelste(S.levens.een))} met één bedrijf, ${euro(middelste(S.levens.veel))} met vijfhonderd en ${euro(middelste(S.levens.bank))} op de spaarrekening.`; } }] : []),
      onder: () => S.af.twintig ? '' : 'Probeer de eerste twee minstens drie keer, en de spaarrekening één keer.',
      uitkomst: () => '<p>Bij één bedrijf lopen de uitkomsten uiteen van niets tot een veelvoud. Over vijfhonderd bedrijven verdeeld valt de tegenslag van één bedrijf weg, maar de schommeling van de markt blijft. Een bedrag dat elk jaar groeit, krijgt er in de laatste jaren de meeste euro’s bij, omdat je dan ook winst maakt over eerdere winst.</p>',
      plaat() { const X = v => v < 1 ? 60 : Math.max(96, Math.min(610, 96 + Math.log(Math.max(1000, v) / 1000) / Math.log(200) * 514)); return vak(0, 0, 640, 440, '#d3eefc') + [['een', 'één bedrijf', ROOD], ['veel', '500 bedrijven', BLAUW], ['bank', 'spaarrekening', TEAL]].map(([k, t, c], r) => { const y = 118 + r * 122; return vak(24, y - 76, 592, 100, WIT, 14) + `<text x="40" y="${y - 48}" style="font:700 22px var(--titel);fill:${INKT}">${t}</text>` + S.levens[k].map((v, i) => rond(X(v), y - 4 - (i % 5) * 7, 9, v < 1 ? INKT : c)).join(''); }).join('') + stippel(`M${X(10000)} 34V390`, INKT, 3) + [[60, 'niets'], [X(10000), '€ 10.000'], [X(100000), '€ 100.000']].map(([x, t]) => schrift(x, 422, t, 21)).join(''); } },

    { id: 'krach', wanneer: 'Na zes jaar beleggen', vraag: 'De beurs is een derde gedaald. Verkoop je?', leer: ['gedrag'],
      tekst: () => '<p>Je beleggingen waren € 15.000 waard en zijn nu € 10.000 waard. Analisten sluiten een verdere daling niet uit.</p>',
      keuzes: () => [['weg', 'Verkopen'], ['blijf', 'Niets doen']].map(([k, t]) => ({ t, gedrukt: S.krach === k, doe() { S.krach = k; klaar('krach'); } })),
      uitkomst: () => (S.krach === 'weg' ? '<p>De koers daalde inderdaad verder, naar € 8.500, en herstelde daarna. Na vijf jaar sparen heb je € 11.000. Zonder verkoop was het € 17.000 geweest.</p>' : '<p>De koers daalde verder, naar € 8.500, en herstelde daarna. Na vijf jaar staat er € 17.000. Wie verkocht en ging sparen, heeft € 11.000.</p>') + '<p>Dat is één mogelijk verloop. Vooraf is niet bekend hoe lang een daling duurt, en het herstel kan ook uitblijven. Daarom helpt het om vooraf vast te leggen wat je bij een daling doet. Dan hoef je dat niet te beslissen op het moment dat je schrikt.</p>',
      plaat() { const af = S.af.krach, p = [10000, 11200, 10800, 12900, 13600, 15000, 10000].concat(af ? [8500, 10900, 12600, 14800, 17000] : []); return lucht(af ? 'dag' : 'grijs') + vak(0, 360, 640, 80, ZAND) + reeks(4, i => lijn(`M40 ${90 + i * 75}h560`, 'rgba(255,255,255,.7)', 2)) + (af ? lijn('M345 240L590 218', TEAL, 6, 'stroke-dasharray="4 12"') : '') + grafiek(p, 50, 60, af ? 540 : 295, 270, 6000, 18000, af ? '#e8921a' : ROOD) + mens(af ? 200 : 440, 420, 1.5, 4) + (af ? bord(520, 54, '€ 17.000', 26, '#ffb938') + bord(530, 276, 'sparen € 11.000', 20, TEAL2) : bord(440, 250, '€ 10.000', 30, ROOD)); } },

    { id: 'telefoon', wanneer: 'Een betaling zonder bank', vraag: 'Een klant wil met bitcoin betalen', leer: ['digitaal-geld', 'blockchain', 'mining'],
      tekst: () => '<p>De klant bestelt een volle kar appels. Bitcoin is digitaal geld zonder bank. Alle betalingen staan in één kasboek, de blockchain, waarvan duizenden computers een kopie bijhouden. De klant heeft de betaling verzonden, maar ze staat nog niet in dat kasboek. Geef je de appels al mee?</p>',
      keuzes: () => S.af.telefoon ? [] : [{ t: 'De appels direct meegeven', doe() { S.munt = 'mee'; melding = 'De koper had dezelfde bitcoins ook aan iemand anders betaald, en die betaling kwam als eerste in het kasboek. Jouw betaling vervalt daardoor, en de appels zijn weg. Hoe voorkom je dat bij een volgende klant?'; } }, { t: 'Wachten op bevestiging', hoofd: S.munt === 'mee', doe() { S.munt = 'wacht'; klaar('telefoon'); } }],
      uitkomst: () => '<p>Betalingen komen in groepjes in het kasboek. Zo’n groepje heet een blok, en ongeveer elke tien minuten komt er een blok bij. Na ongeveer een uur liggen er zes blokken op het blok met jouw betaling. Elk blok kost computers veel rekenwerk. Wie jouw betaling wil terugdraaien, moet al dat werk overdoen. Die kans is zo klein dat je de appels kunt meegeven.</p>',
      plaat: () => plein() + kraam(20, 400, { n: S.munt === 'mee' ? 0 : 28 }) + mens(330, 404, 1.7, 3) + vak(352, 300, 34, 56, INKT, 6) + vak(356, 306, 26, 42, '#e3f6ec', 2) + rond(369, 326, 8, '#ffb938') + (S.munt === 'mee' ? bord(480, 200, 'betaling verdwenen', 24, ROOD) + groep(520, 372, vak(-60, -54, 120, 46, HOUT, 5) + reeks(9, i => appel(-48 + i * 12, -60 - (i % 2) * 8, 10)) + rond(-30, 8, 18, INKT) + rond(32, 8, 18, INKT)) : S.munt === 'wacht' ? reeks(7, i => vak(408 + (i % 4) * 56, 150 + Math.floor(i / 4) * 62, 46, 46, i ? [BLAUW, TEAL, '#8b5fd0', '#ff8f4d'][i % 4] : '#ffb938', 6) + (i % 4 < 3 && i < 6 ? vak(452 + (i % 4) * 56, 168 + Math.floor(i / 4) * 62, 14, 9, INKT) : '') + schrift(431 + (i % 4) * 56, 181 + Math.floor(i / 4) * 62, i || '✓', 24, i ? WIT : INKT)) + bord(516, 306, '6 erbovenop', 22) : bord(490, 220, 'onderweg …', 26)) },

    { id: 'helpdesk', wanneer: 'Diezelfde avond', vraag: 'Een bericht dat van de helpdesk lijkt', leer: ['crypto-risico'],
      tekst: () => '<p>Je bewaart je bitcoins met een app op je telefoon, een wallet. Toen je die aanmaakte, kreeg je twaalf woorden, de herstelzin. Daarmee kun je weer bij je bitcoins als je telefoon kwijt is. Nu krijg je een bericht dat van de helpdesk lijkt te komen. Het vraagt je om die twaalf woorden op te sturen.</p>',
      keuzes: () => [['stuur', 'Stuur de twaalf woorden'], ['niet', 'Niet antwoorden']].map(([k, t]) => ({ t, gedrukt: S.zin === k, doe() { S.zin = k; klaar('helpdesk'); } })),
      uitkomst: () => S.zin === 'stuur' ? '<p>Tien minuten later is de wallet leeg. Een betaling op de blockchain is niet terug te draaien, en er is geen bank die het verlies dekt. Wie de herstelzin kent, beschikt over de munten.</p>' : '<p>Een echte aanbieder vraagt nooit om een herstelzin. Wie die kent, beschikt over de munten, en er is geen bank die het verlies dekt.</p>',
      plaat: () => vak(0, 0, 640, 440, '#2a3f63') + rond(560, 70, 34, '#ffe09a') + reeks(12, i => rond(30 + i * 53, 40 + (i * 67) % 130, 2.5, WIT)) + vak(170, 24, 300, 440, INKT, 34) + vak(184, 40, 272, 420, WIT, 22) + vak(204, 66, 232, 146, LICHT, 16) + rond(232, 94, 15, ROOD) + ['Helpdesk'].map(t => `<text x="256" y="101" style="font:700 21px var(--titel);fill:${INKT}">${t}</text>`).join('') + ['Storing! Stuur nu je', '12 woorden, anders', 'ben je alles kwijt.'].map((t, i) => `<text x="220" y="${136 + i * 27}" style="font:400 21px var(--tekst);fill:${INKT}">${t}</text>`).join('') + (S.zin === 'stuur' ? vak(230, 230, 210, 62, ROOD, 16) + reeks(12, i => vak(244 + (i % 4) * 47, 240 + Math.floor(i / 4) * 16, 38, 9, 'rgba(255,255,255,.8)', 4)) + schrift(320, 348, 'wallet', 24) + schrift(320, 394, '€ 0', 44, ROOD2) : schrift(320, 330, 'wallet', 24) + stapel(320, 420, 6, 46, 12)) },

    { id: 'brief', wanneer: 'Januari', vraag: 'Hoeveel belasting over € 100.000?', leer: ['box3'],
      tekst: () => '<p>Over spaargeld en beleggingen betaal je belasting in box 3. De Belastingdienst kijkt niet eerst wat je echt verdiende, maar gaat uit van een vast percentage winst. Dat percentage is voor beleggingen hoger dan voor spaargeld. Daardoor hangt het af van de verdeling hoeveel je betaalt.</p>',
      paneel: v => schuif(v, 'Deel dat je belegt', 0, 100, 5, S.belegd, x => x + '%', x => { S.belegd = x; if (x <= 20) S.laag = 1; if (x >= 80) S.hoog = 1; if (S.laag && S.hoog && !S.af.brief) klaar('brief'); }),
      keuzes: () => [], onder: () => `Je betaalt <b>${euro(box3(S.belegd))}</b> over 2026.${S.af.brief ? '' : ' Vergelijk de laagste en de hoogste aanslag.'}`,
      uitkomst: () => `<p>Alles gespaard: ${euro(box3(0))}. Alles belegd: ${euro(box3(100))}. Over de eerste € 59.357 van je vermogen betaal je niets. Voor de rest gaat de Belastingdienst bij beleggingen uit van 6 procent rendement, ook in een jaar waarin de beurs daalde. Heb je in werkelijkheid minder verdiend, dan mag je dat aantonen. Je betaalt dan minder.</p>`,
      plaat() { const b = S.belegd / 10, t = box3(S.belegd); return vak(0, 0, 640, 440, '#ffe3bf') + vak(0, 360, 640, 80, HOUT) + vak(0, 360, 640, 12, HOUT2) + vlak('M340 150L472 60L604 150V340H340Z', BLAUW2) + vak(360, 84, 224, 190, WIT, 4) + schrift(472, 122, 'box 3', 28) + vak(400, 136, 144, 7, LICHT, 3) + schrift(472, 190, graan(t), 42, ROOD2) + vlak('M340 170L472 286L604 170V340H340Z', BLAUW) + lijn('M340 340L440 262M604 340L504 262', BLAUW2, 3) + stapel(100, 370, 10 - b, 48, 20, [TEAL, TEAL2, '#9fe0dc']) + stapel(236, 370, b, 48, 20) + bord(100, 412, 'sparen', 22) + bord(236, 412, 'beleggen', 22); } },

    { id: 'huis', wanneer: 'Een huis naast het plein', vraag: 'Een vaste of een dalende maandlast?', leer: ['lenen'],
      tekst: () => '<p>Je leent € 300.000 voor dertig jaar, tegen 4 procent. Vergelijk de twee manieren om af te lossen.</p>',
      keuzes: () => [['gelijk', 'Elke maand hetzelfde'], ['dalend', 'Elke maand minder']].map(([k, t]) => ({ t, gedrukt: S.hypo === k, doe() { S.hypo = k; S.gezienH[k] = 1; if (S.gezienH.gelijk && S.gezienH.dalend) klaar('huis'); } })),
      onder: () => S.hypo ? `Eerste maand ${euro(HYPO[S.hypo].eerst)}, laatste maand ${euro(HYPO[S.hypo].laatst)}. In totaal betaal je <b>${euro(HYPO[S.hypo].rente)}</b> rente.` : '',
      uitkomst: () => '<p>Een dalende maandlast scheelt ruim € 35.000 rente, omdat de schuld sneller kleiner wordt. Daar staat een hogere last in de eerste jaren tegenover.</p>',
      plaat() { const k = S.hypo || 'gelijk'; let schuld = 300; return plein('dag', 1) + vak(30, 200, 170, 180, '#fbe3a4') + vlak('M14 200L115 110L216 200Z', ROOD) + vak(94, 296, 44, 84, BLAUW, 4) + vak(48, 226, 40, 40, '#e9fbff', 4) + vak(142, 226, 40, 40, '#e9fbff', 4) + vak(236, 96, 388, 290, WIT, 14) + (S.hypo ? reeks(15, i => { const r = schuld * 0.04 / 12 * 1000, m = k === 'gelijk' ? 1432 : 833.3 + r, a = m - r; schuld -= a * 24 / 1000; const x = 254 + i * 24; return vak(x, 350 - a * 0.115, 18, a * 0.115, GROEN) + vak(x, 350 - m * 0.115, 18, r * 0.115, ROOD); }) + schrift(302, 376, 'nu', 20) + schrift(556, 376, 'na 30 jaar', 20) + rond(278, 122, 9, ROOD) + `<text x="294" y="129" style="font:700 21px var(--titel);fill:${INKT}">rente</text>` + rond(390, 122, 9, GROEN) + `<text x="406" y="129" style="font:700 21px var(--titel);fill:${INKT}">je lost af</text>` : schrift(430, 250, 'je maandbedrag', 28)); } },

    { id: 'laatste', wanneer: 'Pensioen op je 67e', vraag: 'Hoeveel heb je zelf opzijgezet?', leer: ['pensioen'],
      tekst: () => '<p>Werknemers bouwen meestal via hun werkgever pensioen op. Een zelfstandige moet dat zelf regelen. Kies het bedrag dat je vanaf je 35e elke maand hebt ingelegd.</p>',
      paneel: v => schuif(v, 'Opzij per maand', 0, 500, 25, S.opzij, euro, x => { S.opzij = x; }),
      keuzes: () => S.af.laatste ? [] : [{ t: 'Bereken het pensioen', hoofd: 1, doe() { klaar('laatste'); } }],
      onder: () => { const p = POT(S.opzij); return `Met 3 procent rendement per jaar zit er ${euro(Math.round(p / 1000) * 1000)} in je pot. Zelf ingelegd: ${euro(S.opzij * 384)}.`; },
      uitkomst: () => `<p>De basis is de AOW, het pensioen dat iedereen van de overheid krijgt. In dit verhaal is dat ongeveer € 1.500 per maand, betaald door wie nu werkt. Uit je eigen pot komt daar twintig jaar lang ${euro(Math.round(POT(S.opzij) / 2400) * 10)} per maand bij. Het resultaat hangt sterk af van het rendement en van de leeftijd waarop je begint.</p>`,
      plaat() { const e = POT(S.opzij) / 240; return plein('avond', 1) + kraam(18, 390, { n: 22, dicht: !S.af.laatste, wie: 6, s: 0.95 }) + (S.af.laatste ? mens(292, 402, 1.4, 4) : '') + stapel(410, 376, 10, 46, 13, [BLAUW, BLAUW2, '#a9c4f5']) + stapel(548, 376, e / 150, 46, 13) + bord(410, 410, 'AOW', 24) + bord(548, 410, 'zelf', 24); } },

    { id: 'einde', wanneer: 'Terugblik', vraag: 'Wat waren de gevolgen van je keuzes?', leer: ['overzicht'],
      tekst: () => { const r = [S.mis > 3 && `Zonder geld mislukten er ${S.mis} ruilen voordat je brood had.`, S.storm === 'ja' && 'Je breidde uit met geleend geld en hield een restschuld over.', S.storm === 'nee' && 'Je leende niet mee toen de prijzen snel stegen, en je kraam bleef open.', S.krach === 'weg' && 'Je verkocht tijdens de koersdaling.', S.krach === 'blijf' && 'Je hield je beleggingen tijdens de koersdaling.', S.zin === 'stuur' && 'Je verloor je bitcoins door de herstelzin te delen.', S.munt && 'Een bitcoinbetaling telt pas als ze in het kasboek is bevestigd.'].filter(Boolean); return `<p>${r.join(' ')}</p><p>Elk moment hieronder is opnieuw te openen om een andere keuze te bekijken. De <a href="#overzicht">simulatie over dertig jaar</a> rekent zes keuzes door in 200 verschillende marktverlopen.</p>`; },
      keuzes: () => [{ t: 'Begin opnieuw', doe() { S = begin(); } }],
      plaat: () => plein('avond') + kraam(20, 400, { n: 30, wie: 6 }) + mens(330, 404, 1.5, 4) + reeks(6, i => mens(400 + i * 40, 410 - (i % 2) * 16, 1.2, i)) + reeks(7, i => munt(330 + i * 44, 130 + (i % 2) * 26, 15, 1)) }
  ];
  const DIEP = {
    ruil: ['Waarom ruilen zo zelden lukt', '<p>Met <i>n</i> soorten goederen is de kans dat een willekeurige ander precies bij je past 1 op <i>n</i>². Met geld worden het twee losse zoektochten van elk 1 op <i>n</i>. Dat is de kern van het model van Kiyotaki en Wright (1989). Historisch is een samenleving die volledig op ruil draaide overigens nooit gevonden; binnen gemeenschappen werd vooral op krediet geleverd.</p>'],
    prijs: ['Waarom de opbrengst een maximum heeft', '<p>De vraag is hier 80 − 20<i>p</i> kilo, op de jaarmarkt 110 − 20<i>p</i>. De opbrengst is prijs maal verkochte hoeveelheid, en die hoeveelheid kan nooit boven de voorraad van 40 komen. Onder de evenwichtsprijs laat je geld liggen, erboven blijft er voorraad over. Bij deze vraaglijn ligt het maximum op gewone dagen bij € 2 en op de jaarmarkt bij € 3,50.</p>'],
    duurder: ['Nominaal en reëel', '<p>Een bedrag in euro’s heet nominaal, een bedrag in koopkracht reëel. De marge van € 1,30 na 30 procent inflatie is reëel gelijk aan € 1: 1,30 / 1,30. Mensen beoordelen veranderingen vaak op het nominale bedrag. Irving Fisher noemde dat in 1928 geldillusie.</p>'],
    tweede: ['Van één investering naar de hele economie', '<p>Een investering loont zolang het rendement hoger is dan de rente. Hier is dat 1.600 / 20.000 = 8 procent. Tel alle plannen in een land bij elkaar op, en je krijgt een lijn die daalt als de rente stijgt. Onderzoek naar Amerikaanse rentestappen vindt het grootste effect op de productie pas na bijna twee jaar (Romer en Romer, 2004).</p>'],
    lening: ['Wat de Bank of England erover schreef', '<p>De Britse centrale bank noemde het in 2014 een misverstand dat banken spaargeld doorgeven: het meeste geld ontstaat doordat banken leningen verstrekken. De grens ligt bij de rente van de centrale bank, de kapitaaleisen en het aantal klanten dat kan terugbetalen.</p>'],
    gerucht: ['Hoe vaak snelle groei in een crisis eindigt', '<p>Een periode waarin prijzen en leningen snel stijgen, heet een hausse. In 42 landen sinds 1950 volgde na drie jaar sterke groei van krediet én vermogensprijzen in ongeveer 40 procent van de gevallen binnen drie jaar een financiële crisis. In gewone tijden is dat 7 procent (Greenwood en anderen, 2022). Een hausse eindigt dus vaker niet in een crisis dan wel, en dat maakt ingrijpen lastig.</p>'],
    fabriek: ['Wat financiering wel en niet verandert', '<p>Volgens Modigliani en Miller (1958) verandert de mix van schuld en aandelen de waarde van een bedrijf niet, zolang belastingen en faillissementskosten ontbreken. Ze verdeelt alleen wie welk risico draagt. In werkelijkheid bevoordeelt de aftrek van rente schuld, en maken de kosten van een faillissement veel schuld onaantrekkelijk.</p>'],
    bel: ['Waarom een klein bericht veel uitmaakt', '<p>De waarde van een aandeel is ongeveer het dividend van volgend jaar gedeeld door het vereiste rendement min de groei. Bij 7 procent rendement en 2 procent groei is dat 20 keer het dividend. Zakt de verwachte groei naar 1,5 procent, dan is het nog 18 keer: 9 procent minder door een half procentpunt.</p>'],
    over: ['De kans op verlies na één jaar en na twintig jaar', '<p>In een eenvoudig model met 7 procent gemiddeld rendement en 17 procent schommeling is de kans om na één jaar onder de inleg te staan ongeveer een op de drie, en na twintig jaar ongeveer een op de vijftien. Het bedrag dat je kunt verliezen, wordt met de tijd niet kleiner. De Amerikaanse econoom Paul Samuelson waarschuwde daar in 1963 al voor.</p>'],
    twintig: ['Waarom de meeste aandelen achterblijven', '<p>Van alle Amerikaanse aandelen sinds 1926 leverde meer dan de helft over het hele beursleven minder op dan kortlopend staatspapier. De beste 4 procent verklaart de volledige nettowinst van de markt (Bessembinder, 2018). Door samengestelde groei is de verdeling scheef: het gemiddelde ligt ver boven de middelste uitkomst.</p>'],
    krach: ['Hoe sterk mensen verlies wegen', '<p>In een overzicht van 607 schattingen uit 150 studies telt een verlies in keuzes gemiddeld ongeveer twee keer zo zwaar als een even grote winst (Brown en anderen, 2024). Volgens het UBS-jaarboek 2026 verloren aandelen en obligaties sinds 1900 meerdere keren meer dan 70 procent van hun koopkracht.</p>'],
    telefoon: ['Waarom juist zes blokken', '<p>Satoshi Nakamoto, de schuilnaam van de bedenker van bitcoin, berekende in 2008 de kans dat een aanvaller een betaling alsnog terugdraait. Met een tiende van de rekenkracht is die na vijf blokken kleiner dan 0,1 procent. Met 30 procent zijn daarvoor 24 blokken nodig. Zes is dus een vuistregel en geen garantie.</p>'],
    helpdesk: ['Waarom raden niet lukt en misleiden wel', '<p>Twaalf woorden uit een lijst van 2048 geven 2<sup>128</sup> mogelijke zinnen. Ook met een biljard pogingen per seconde duurt raden veel langer dan het heelal bestaat. De zwakke plek is daarom de eigenaar en niet de wiskunde.</p>'],
    brief: ['De regel over het werkelijke rendement', '<p>De Hoge Raad oordeelde in 2021 en 2024 dat het veronderstelde rendement niet mag gelden voor wie aantoont dat het werkelijke lager was. Dat wordt berekend over het hele vermogen, zonder vrijstelling, met niet-verkochte koerswinst erbij en zonder correctie voor inflatie.</p>'],
    huis: ['De maandlast als formule', '<p>Bij een vaste maandlast geldt: lening × <i>i</i> / (1 − (1 + <i>i</i>)<sup>−n</sup>), met maandrente <i>i</i> en <i>n</i> maanden. Bij 4 procent en 360 maanden is dat € 1.432. Een procentpunt meer rente verlaagt het bedrag dat iemand met dezelfde maandlast kan lenen met ongeveer 11 procent. Zo werkt rente door in huizenprijzen.</p>'],
    laatste: ['Omslag en kapitaaldekking', '<p>De AOW wordt betaald door wie nu werkt. Het rendement daarvan is gelijk aan de groei van de totale loonsom (Aaron, 1966). Een eigen pot groeit met het rendement op beleggingen. In 2025 waren er 2,8 mensen van 20 tot 65 jaar per 65-plusser; het CBS verwacht er 2,2 in 2040.</p>']
  };
  const BIJ = {}; MOMENTEN.forEach((m, i) => m.leer.forEach(id => { BIJ[id] = i; }));

  /* ------- bediening ------- */
  let doos, plaatEl, bewaar, diepOpen = false;
  function schuif(vak_, l, min, max, stap, v, lees, zet) {
    const uit = h('output', { text: lees(v) }), inp = h('input', { type: 'range', min, max, step: stap, id: 'kraam-schuif', 'aria-valuetext': lees(v) }); inp.value = v;
    inp.addEventListener('input', () => { const af = S.af[MOMENTEN[S.m].id]; zet(+inp.value); uit.textContent = lees(+inp.value); inp.setAttribute('aria-valuetext', lees(+inp.value)); teken(); onder(); bewaar(); if (af !== S.af[MOMENTEN[S.m].id]) toon('kraam-schuif'); else uitkomst(); });
    vak_.append(h('div', { class: 'kraam-schuif' }, [h('label', { for: 'kraam-schuif', text: l }), uit, inp]));
  }
  function logboek(vak_) {
    if (!S.dagen.length) return;
    vak_.append(h('ul', { class: 'kraam-log' }, S.dagen.map(d => h('li', { html: `<b>${euro(d.p * d.v)}</b> ${d.feest ? 'jaarmarkt' : 'gewone dag'}, ${centen(d.p)} per kilo` }))));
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
    const D = af && DIEP[M.id], diep = D ? h('details', { class: 'diep' }, [h('summary', { text: D[0] }), h('div', { class: 'diep-in', html: vast(D[1]) })]) : null;
    if (diep) { diep.open = diepOpen; diep.addEventListener('toggle', () => { diepOpen = diep.open; }); }
    const verder = af && S.m < MOMENTEN.length - 1 ? h('button', { type: 'button', class: 'btn primair', id: 'kraam-verder', text: 'Verder' }) : null;
    if (verder) verder.addEventListener('click', () => ga(S.m + 1));
    const meer = af || M.id === 'einde' ? h('p', { class: 'kraam-meer' }, [document.createTextNode('Meer hierover: ')].concat(...M.leer.map((id, i) => [i ? document.createTextNode(', ') : null, h('a', { href: '#' + id, text: titel(id) })]))) : null;
    doos.replaceChildren(h('p', { class: 'kraam-tijd', text: M.wanneer }), h('h2', { tabindex: '-1', id: 'kraam-vraag', text: vast(M.vraag) }), h('div', { html: vast(M.tekst()) }), paneel, h('div', { class: 'kraam-keuzes' }, knoppen), h('p', { class: 'kraam-onder' }),
      h('div', { 'aria-live': 'polite', class: 'kraam-nieuws' }, [h('p', { class: 'kraam-melding', text: vast(melding), ...(melding ? {} : { hidden: '' }) }), h('div', { class: 'kraam-uitkomst' })]), ...[diep, meer, verder ? h('div', {}, [verder]) : null].filter(Boolean));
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
