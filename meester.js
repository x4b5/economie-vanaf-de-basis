/* De meesterproef: dertig jaar, zes keuzes. Alles wordt echt doorgerekend; sim() is de enige plek met aannames. */
(function () {
  'use strict';
  const { $, svg, h, rng, nl, euro, plot, lab, reduced, smal } = ECO;
  const JAREN = 30, INLEG = 3000, START = 10000, KOSTEN = 6000, INFLATIE = 0.02, SPAAR = 0.02, LEVENS = 200;
  const MOMENT = [0, 6, 10, 15, 20, 25];

  /* Een lot: wat de wereld doet, los van wat jij kiest. Zo speelt elke keuze tegen precies dezelfde 200 werelden. */
  const r = rng(2026), z = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const LOT = Array.from({ length: LEVENS }, () => Array.from({ length: JAREN }, (_, j) => ({
    beurs: j === 5 ? 0.67 : Math.exp(0.066 + 0.15 * z()), // gemiddeld ruim 8% per jaar, en in jaar 6 altijd een krach
    eigen: Math.exp(-0.045 + 0.3 * z()), failliet: r() < 0.02, // één bedrijf schommelt extra en kan omvallen
    crypto: Math.exp(-0.1 + 0.65 * z()), kwijt: r() < 0.04
  })));

  function sim(k, lot) {
    const b = { spaar: START, fonds: 0, duur: 0, aandeel: 0, crypto: 0 }, BELEGD = ['fonds', 'duur', 'aandeel', 'crypto'];
    let schuld = 0, naar = 'spaar';
    const pad = [START], som = w => w.reduce((s, x) => s + b[x], 0);
    const haal = (uit, bedrag) => { const t = som(uit), n = Math.min(t, bedrag); if (t > 0) uit.forEach(x => { b[x] -= n * b[x] / t; }); return n; };
    for (let j = 0; j < JAREN; j++) {
      const m = MOMENT.indexOf(j), c = m < 0 ? null : k[m];
      if (m >= 0 && c == null) break;
      if (m === 0) { if (c === 1) naar = 'fonds'; if (c === 2) { b.aandeel = b.spaar; b.spaar = 0; naar = 'aandeel'; } }
      if (m === 1) { if (c === 1) { b.spaar += haal(BELEGD, Infinity); naar = 'spaar'; } if (c === 2) b.fonds += haal(['spaar'], 5000); }
      if (m === 2) schuld += KOSTEN - (c === 0 ? haal(['spaar'], KOSTEN) : c === 2 ? haal(BELEGD, KOSTEN) : 0);
      if (m === 3 && c) b.crypto += haal(['spaar', 'fonds', 'aandeel'], som(['spaar', 'fonds', 'aandeel']) * (c === 1 ? 0.05 : 0.5));
      if (m === 4 && c) { const w = c === 1 ? 'duur' : 'fonds', n = haal(['fonds', 'aandeel'], Infinity); b[w] += n; // eerst opnemen, dan storten
        naar = w; }
      if (m === 5 && c === 2) b.spaar += haal(BELEGD, Infinity);
      if (j >= 25 && k[5]) { naar = 'spaar'; if (k[5] === 1) b.spaar += haal(BELEGD, som(BELEGD) / (JAREN - j)); }
      const los = Math.min(schuld, INLEG); schuld -= los; b[naar] += INLEG - los;
      const w = lot[j];
      b.spaar *= 1 + SPAAR; b.fonds *= w.beurs * 0.997; b.duur *= w.beurs * 0.982;
      b.aandeel *= w.failliet ? 0 : w.beurs * w.eigen; b.crypto *= w.kwijt ? 0 : w.crypto; schuld *= 1.1;
      pad.push(som(['spaar']) + som(BELEGD) - schuld);
    }
    return { pad, b, schuld };
  }
  const nu = x => x / Math.pow(1 + INFLATIE, JAREN); // in euro's van vandaag
  const eind = k => LOT.map((l, i) => ({ i, v: nu(sim(k, l).pad[JAREN]) })).sort((a, b) => a.v - b.v);
  const rond = v => euro(Math.round(v / 1000) * 1000);

  const RONDE = [
    { t: 'Je hebt €\u00a010.000 en legt elk jaar €\u00a03.000 opzij. Waar gaat het heen?', kort: 'Begin', hfst: ['spreiden', 11],
      o: [['Alles op de spaarrekening', 'Sparen'], ['Die €\u00a010.000 als buffer, en elk jaar €\u00a03.000 in een wereldwijd indexfonds', 'Buffer en fonds'], ['Alles in aandelen van één bedrijf waar iedereen in gelooft', 'Eén aandeel']],
      les: 'Eén bedrijf kan sterk groeien, maar ook failliet gaan, en dan ben je alles kwijt. Een wereldwijd fonds kan flink dalen, maar gaat niet failliet doordat één bedrijf omvalt.' },
    { t: 'De beurs is in één jaar een derde gezakt. Het nieuws is somber. Wat doe je?', kort: 'Krach', hfst: ['gedrag', 12],
      o: [['Niets, ik houd me aan mijn plan', 'Niets'], ['Alles verkopen en voortaan sparen', 'Verkopen'], ['€\u00a05.000 van mijn spaargeld in het indexfonds zetten', 'Bijkopen']],
      les: 'Wie na een krach alles verkoopt, maakt het verlies definitief. Stijgen de koersen daarna weer, dan verdient hij daar niets meer aan.' },
    { t: 'De auto en de cv-ketel gaan in hetzelfde jaar stuk. Dat kost €\u00a06.000. Hoe betaal je dat?', kort: 'Pech', hfst: ['lenen', 20],
      o: [['Van mijn spaargeld', 'Spaargeld'], ['Met een lening tegen 10% rente', 'Lenen'], ['Ik verkoop beleggingen', 'Verkopen']],
      les: 'Staat er te weinig op je spaarrekening, dan leent het model de rest tegen 10% rente. Met een buffer voorkom je dat.' },
    { t: 'Een vriend verdiende veel met crypto en laat het je graag weten. Doe je mee?', kort: 'Crypto', hfst: ['crypto-risico', 16],
      o: [['Nee', 'Niets'], ['Ja, met 5% van alles wat ik heb', '5%'], ['Ja, met de helft', 'De helft']],
      les: 'Vergelijk hier vooral de bedragen achter ‘laag’. Met 5% in crypto kost een mislukking weinig, met de helft van je geld kost ze veel.' },
    { t: 'Een adviseur biedt een fonds aan dat volgens hem meer oplevert dan de markt. Het kost elk jaar 1,8% van je geld. Een gewoon indexfonds kost 0,3%. Stap je over?', kort: 'Kosten', hfst: ['gedrag', 12],
      o: [['Ik laat alles zoals het is', 'Niets'], ['Ik stap over naar zijn fonds', 'Duur fonds'], ['Ik zet mijn aandelen en mijn nieuwe inleg in het goedkope indexfonds', 'Indexfonds']],
      les: 'In dit model verdienen beide fondsen vóór kosten evenveel. Het verschil tussen ‘Duur fonds’ en ‘Indexfonds’ komt dus alleen door de kosten.' },
    { t: 'Over vijf jaar heb je het geld nodig. Wat doe je met wat er belegd is?', kort: 'Einde', hfst: ['sparen-beleggen', 17],
      o: [['Laten staan tot het laatst', 'Laten staan'], ['Elk jaar een deel naar mijn spaarrekening', 'Afbouwen'], ['Nu alles naar mijn spaarrekening', 'Alles sparen']],
      les: 'Wie afbouwt, houdt in een doorsnee leven wat minder over, maar verliest ook minder als de beurs vlak voor het eind daalt.' }
  ];

  lab('overzicht', () => {
    const doos = $('#mp'); let k = [], lot = 0, klok = 0;
    // jouw leven: een doorsnee wereld, gekozen op het fonds zonder ingrepen
    const doorsnee = eind([1, 0, 0, 0, 0, 0])[LEVENS / 2].i;

    function grafiek(box, keuzes, welk, tot) {
      box.textContent = '';
      const pad = sim(keuzes, LOT[welk]).pad.slice(0, tot + 1), hoog = Math.max(...pad) * 1.08;
      const top = [2e4, 5e4, 1e5, 2e5, 4e5, 8e5, 1.6e6, 4e6, 1e7, 1e8].find(x => x >= hoog) || hoog, laag = Math.min(0, ...pad) < 0 ? -top / 4 : 0;
      const P = plot(box, { W: smal() ? 400 : 620, H: 250, xmin: 0, xmax: JAREN, ymin: laag, ymax: top, xt: [0, 5, 10, 15, 20, 25, 30], yt: [0, top / 2, top], fy: v => v >= 1e6 ? '€ ' + nl(v / 1e6, 1) + ' mln' : '€ ' + nl(v / 1000, 0) + 'k', xl: 'jaren', label: 'Jouw geld door de jaren heen: na ' + (pad.length - 1) + ' jaar ' + euro(pad[pad.length - 1]) });
      const lijn = p => p.map((v, j) => (j ? 'L' : 'M') + P.sx(j).toFixed(1) + ' ' + P.sy(v).toFixed(1)).join(' ');
      svg('path', { d: lijn(pad.map((_, j) => START + INLEG * j)), class: 's-muted f-none', 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, P.s);
      svg('path', { d: lijn(pad), class: 's-b f-none', 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, P.s);
      svg('circle', { cx: P.sx(pad.length - 1), cy: P.sy(pad[pad.length - 1]), r: 6, class: 'mp-munt' }, P.s);
    }

    function speel() {
      const n = k.length, R = RONDE[n], j = MOMENT[n], b = sim(k, LOT[lot]);
      doos.textContent = '';
      const kop = h('p', { class: 'mp-vraag', tabindex: '-1', text: R.t }), beeld = h('div');
      const stand = b.pad[b.pad.length - 1];
      doos.append(h('p', { class: 'sub', text: 'Keuze ' + (n + 1) + ' van 6, jaar ' + (j + 1) }),
        h('p', { class: 'mp-stand', text: 'Je hebt nu ' + euro(stand) + (b.schuld > 1 ? ', na aftrek van een schuld van ' + euro(b.schuld) : '') + (n ? '. Op je spaarrekening staat ' + euro(b.b.spaar) + '.' : '.') }),
        beeld, kop, h('div', { class: 'mp-keuzes' }, R.o.map(([t], i) => { const x = h('button', { type: 'button', class: 'keus-knop', text: t }); x.addEventListener('click', () => kies(i)); return x; })));
      grafiek(beeld, k, lot, j);
      return { kop, beeld };
    }
    function kies(i) {
      const van = MOMENT[k.length]; k = k.concat(i);
      const tot = k.length < 6 ? MOMENT[k.length] : JAREN;
      const klaar = () => { const x = k.length < 6 ? speel() : slot(); x.kop.focus({ preventScroll: true }); };
      if (reduced()) { klaar(); return; }
      doos.querySelectorAll('button').forEach(b => { b.disabled = true; });
      const beeld = doos.querySelector('svg').parentNode; let j = van;
      clearInterval(klok); klok = setInterval(() => { j++; if (j > tot) { clearInterval(klok); klaar(); } else grafiek(beeld, k, lot, j); }, 110);
    }

    function slot() {
      doos.textContent = '';
      const kop = h('h3', { class: 'mp-vraag', tabindex: '-1' }), uit = h('p', { 'aria-live': 'polite' }), beeld = h('div'), wolk = h('div'), tekst = h('p', { 'aria-live': 'polite' }), rijen = h('div', { class: 'mp-rijen' });
      const ander = h('button', { type: 'button', class: 'btn', text: 'Toon een ander leven' }), opnieuw = h('button', { type: 'button', class: 'btn', text: 'Speel opnieuw' });
      ander.addEventListener('click', () => { lot = (lot + 37) % LEVENS; teken(); });
      opnieuw.addEventListener('click', () => { k = []; lot = doorsnee; speel().kop.focus({ preventScroll: true }); });
      doos.append(kop, uit, beeld, h('h3', { text: 'Dezelfde keuzes in 200 mogelijke levens' }), h('p', { text: 'Elke munt is één leven: jouw keuzes, maar met andere beursjaren. Klik op een munt om dat leven hierboven te zien.' }), wolk, tekst, h('div', { class: 'row' }, [ander, opnieuw]),
        h('h3', { text: 'Verander één keuze' }), h('p', { text: 'Onder elke keuze staat het middelste van de 200 levens, als je verder niets verandert. Bij «laag» zie je het bedrag waar 1 op de 10 levens onder blijft.' }), rijen);
      function teken() {
        const p = sim(k, LOT[lot]).pad[JAREN], L = eind(k), spaar = nu(sim([0, 0, 0, 0, 0, 0], LOT[0]).pad[JAREN]);
        kop.textContent = 'Na dertig jaar heb je ' + rond(p);
        uit.textContent = 'Omdat alles in die tijd duurder wordt, koop je daar evenveel voor als nu met ' + rond(nu(p)) + '. Je legde zelf €\u00a0100.000 in en betaalde daarvan €\u00a06.000 voor de auto en de ketel. De stippellijn is je inleg.';
        grafiek(beeld, k, lot, JAREN);
        muntjes(wolk, L, spaar);
        const m = i => rond(L[i].v), onder = L.filter(x => x.v < spaar - 1).length;
        tekst.textContent = 'In euro’s van nu: het middelste leven eindigt op ' + m(100) + ', 1 op de 10 blijft onder ' + m(20) + ' en 1 op de 10 komt boven ' + m(179) + '. ' +
          (onder ? 'In ' + onder + ' van de 200 levens had je met alleen sparen meer gehad.' : L[199].v - L[0].v < 1 ? 'Alle levens zijn gelijk: sparen is voorspelbaar, en houdt in dit model de prijzen precies bij.' : 'In geen enkel leven had je met alleen sparen meer gehad.');
        rijen.textContent = '';
        RONDE.forEach((R, i) => {
          const seg = h('div', { class: 'seg', role: 'group', 'aria-label': R.kort }, R.o.map(([, t], c) => {
            const b = h('button', { type: 'button', 'aria-pressed': String(k[i] === c) }, [h('span', { text: t }), ...(M => [h('small', { text: rond(M[100].v) }), h('small', { class: 'laag', text: 'laag ' + rond(M[20].v) })])(eind(k.map((x, q) => q === i ? c : x)))]);
            b.addEventListener('click', () => { k = k.map((x, q) => q === i ? c : x); teken(); rijen.children[i].querySelectorAll('button')[c].focus({ preventScroll: true }); }); return b;
          }));
          rijen.append(h('div', { class: 'mp-rij' }, [h('b', { text: R.kort }), seg, h('p', { html: R.les + ' <a href="#' + R.hfst[0] + '">Hoofdstuk ' + R.hfst[1] + '</a>' })]));
        });
      }
      function muntjes(box, L, spaar) {
        box.textContent = '';
        const W = smal() ? 400 : 620, H = 270, MAX = 400000, V = 20, stap = MAX / V;
        const s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'plot', role: 'img', 'aria-label': '200 munten boven een as van 0 tot 400.000 euro of meer. Het midden ligt bij ' + rond(L[100].v) + '.' }, box);
        const X = v => 14 + Math.max(0, Math.min(1, v / MAX)) * (W - 40), b = X(stap) - X(0), bak = {}, vak = v => Math.max(0, Math.min(V - 1, Math.floor(v / stap)));
        // de grootste munt waarbij ook de hoogste stapel past
        const vol = {}; L.forEach(x => { vol[vak(x.v)] = (vol[vak(x.v)] || 0) + 1; });
        const hoogst = Math.max(...Object.values(vol)); let rij = 1; while (Math.ceil(hoogst / rij) * b / rij > H - 62) rij++;
        const D = b / rij;
        svg('line', { x1: 14, x2: W - 14, y1: H - 26, y2: H - 26, class: 'ax' }, s);
        (smal() ? [0, 2e5, 4e5] : [0, 1e5, 2e5, 3e5, 4e5]).forEach(v => svg('text', { x: X(v), y: H - 9, 'text-anchor': v === MAX ? 'end' : v ? 'middle' : 'start', text: v ? '€ ' + v / 1000 + 'k' + (v === MAX ? '+' : '') : '€ 0' }, s));
        svg('line', { x1: X(spaar), x2: X(spaar), y1: 20, y2: H - 26, class: 's-ink', 'stroke-dasharray': '4 4' }, s);
        svg('text', { x: X(spaar) + 5, y: 16, class: 'axl', text: 'alleen sparen' }, s);
        L.forEach(({ i, v }) => {
          const q = vak(v), n = bak[q] = (bak[q] || 0) + 1, c = (n - 1) % rij, y = Math.floor((n - 1) / rij);
          const m = svg('circle', { cx: X(q * stap) + D / 2 + c * D, cy: H - 31 - y * D, r: i === lot ? Math.max(D * 0.5, 5.5) : D * 0.44, class: 'mp-munt' + (i === lot ? ' jij' : '') }, s);
          m.addEventListener('click', () => { lot = i; teken(); });
          if (i === lot) requestAnimationFrame(() => s.appendChild(m));
        });
      }
      teken();
      return { kop };
    }
    lot = doorsnee; speel();
    window.MEESTER = { sim, eind, LOT };
  });
})();
