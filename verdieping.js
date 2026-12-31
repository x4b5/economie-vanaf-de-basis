/* De verdieping: alles in <details class="diep">. De hoofdlijn is zonder deze blokken compleet.
   1. De knop «Klap alle verdieping open» boven elk hoofdstuk; de stand wordt bewaard bij de voortgang (core.js).
   2. De rekenmodellen: <div class="model" data-model="naam"></div> in zo'n blok. Een model bestaat uit
      schuiven: [naam, min, max, stap, begin, weergave]; plaat(p): assen, lijnen en een punt voor de grafiek (mag ontbreken);
      uit(p): wat er staat, als html. p is de lijst met schuifstanden. */
(function () {
  'use strict';
  const { $, $$, svg, h, nl, euro, plot, smal } = ECO;
  const pc = (x, d) => (x < 0 ? '−' : '') + nl(Math.abs(x), d == null ? 1 : d) + '%', pt = d => x => pc(x, d);
  const macht = (g, e, n) => { let r = 1; for (g %= n; e; e >>= 1) { if (e & 1) r = r * g % n; g = g * g % n; } return r; };
  const jaren = l => l < 0 ? 'minder dan een jaar' : l < 6 ? nl(Math.pow(10, l), 0) + ' jaar' : '10^' + nl(l, 0) + ' jaar'; // l: tienlogaritme van het aantal jaren
  const sup = t => t.replace(/\^(\d+)/g, '<sup>$1</sup>');

  const box3 = w => 0.36 * 0.06 * Math.max(0, w - 59357);
  const inhaal = (q, z) => { // Nakamoto (2008), paragraaf 11
    const p = 1 - q; if (q >= p) return 1;
    const l = z * q / p; let som = 1, pois = Math.exp(-l);
    for (let k = 0; k <= z; k++) { if (k) pois *= l / k; som -= pois * (1 - Math.pow(q / p, z - k)); }
    return Math.max(0, som);
  };

  const MODELLEN = {
    toeval: {
      schuiven: [['Aantal verschillende goederen', 2, 50, 1, 10, x => x]],
      plaat: ([n]) => ({ x: [0, 50], y: [0, 2500], xt: [0, 10, 20, 30, 40, 50], yt: [0, 500, 1000, 1500, 2000, 2500], fy: v => nl(v, 0), xl: 'aantal goederen', yl: 'ontmoetingen', lijnen: [[x => x * x, 'loss', 'ruilhandel'], [x => 2 * x, 'a', 'met geld']], punt: [n, n * n] }),
      uit: ([n]) => `Met ${n} goederen heeft een handelaar in ruilhandel gemiddeld <b>${nl(n * n, 0)}</b> ontmoetingen nodig. Met geld zijn het er <b>${2 * n}</b>: ${n} om te verkopen en ${n} om te kopen.`
    },
    belasting: {
      schuiven: [['Prijsgevoeligheid van kopers', 0.1, 3, 0.1, 0.3, x => nl(x, 1)], ['Prijsgevoeligheid van verkopers', 0.1, 3, 0.1, 1, x => nl(x, 1)]],
      plaat: ([d, s]) => ({ x: [0, 3], y: [0, 100], xt: [0, 1, 2, 3], yt: [0, 25, 50, 75, 100], fy: v => v + '%', xl: 'prijsgevoeligheid van kopers', yl: 'deel voor de koper', lijnen: [[x => 100 * s / (s + x), 'a']], punt: [d, 100 * s / (s + d)] }),
      uit: ([d, s]) => `Van een belasting komt <b>${pc(100 * s / (s + d), 0)}</b> bij de koper terecht en ${pc(100 * d / (s + d), 0)} bij de verkoper. Bij een belasting van 10 procent gaat daarnaast ongeveer ${pc(5 * s * d / (s + d))} van de opbrengst aan welvaart verloren, door ruilen die niet meer doorgaan.`
    },
    index: {
      schuiven: [['Prijsstijging van energie', 0, 150, 5, 60, x => '+' + x + '%'], ['Hoe makkelijk mensen uitwijken, σ', 0, 2, 0.1, 0.5, x => nl(x, 1)]],
      reken(e, sg) { const s = 0.1, p = 1 + e / 100, w = Math.pow(p, 1 - sg), L = s * p + 1 - s, s1 = s * w / (s * w + 1 - s), P = 1 / (s1 / p + 1 - s1), E = Math.abs(sg - 1) < 1e-6 ? Math.pow(p, s) : Math.pow(s * w + 1 - s, 1 / (1 - sg)); return [L, P, E].map(x => (x - 1) * 100); },
      plaat([e, sg]) { const r = this.reken; return { x: [0, 150], y: [0, 16], xt: [0, 50, 100, 150], yt: [0, 4, 8, 12, 16], fx: v => '+' + v + '%', fy: v => v + '%', xl: 'prijsstijging van energie', yl: 'inflatie', lijnen: [[x => r(x, sg)[0], 'a', 'oude mand'], [x => r(x, sg)[1], 'b', 'nieuwe mand']], punt: [e, r(e, sg)[0]] }; },
      uit([e, sg]) { const [L, P, E] = this.reken(e, sg); return `Energie is 10 procent van de uitgaven, de rest blijft even duur. Met de oude mand meet je <b>${pc(L, 2)}</b> inflatie, met de nieuwe mand ${pc(P, 2)}. De werkelijke stijging van de kosten van levensonderhoud is in dit model ${pc(E, 2)}.`; }
    },
    taylor: {
      schuiven: [['Inflatie', 0, 12, 0.1, 2, pt(1)], ['Productie boven (+) of onder (−) normaal', -4, 4, 0.5, 0, pt(1)]],
      plaat: ([i, y]) => ({ x: [0, 12], y: [-2, 22], xt: [0, 2, 4, 6, 8, 10, 12], yt: [0, 5, 10, 15, 20], fx: v => v + '%', fy: v => v + '%', xl: 'inflatie', yl: 'beleidsrente', lijnen: [[x => 2 + x + 0.5 * (x - 2) + 0.5 * y, 'a', 'r* = 2%'], [x => x + 0.5 * (x - 2) + 0.5 * y, 'b', 'r* = 0%']], punt: [i, 2 + i + 0.5 * (i - 2) + 0.5 * y] }),
      uit: ([i, y]) => `De regel adviseert <b>${pc(Math.max(-9, 2 + i + 0.5 * (i - 2) + 0.5 * y))}</b>. Met een neutrale reële rente van 0 in plaats van 2 procent wordt dat ${pc(i + 0.5 * (i - 2) + 0.5 * y)}.`
    },
    run: {
      schuiven: [['Direct beschikbaar', 0, 50, 1, 15, pt(0)], ['Opbrengst bij gedwongen verkoop', 40, 100, 1, 60, pt(0)]],
      reken: (c, f) => (c + (100 - c) * f / 100) / 0.92,
      plaat([c, f]) { return { x: [40, 100], y: [0, 120], xt: [40, 60, 80, 100], yt: [0, 25, 50, 75, 100], fx: v => v + '%', fy: v => v + '%', xl: 'opbrengst bij gedwongen verkoop', yl: 'kritieke uitstroom', lijnen: [[x => this.reken(c, x), 'a'], [() => 100, 'loss', 'alle tegoeden']], punt: [f, this.reken(c, f)] }; },
      uit([c, f]) { const w = this.reken(c, f); return w >= 100 ? 'De bank kan <b>iedereen</b> uitbetalen, ook als alle klanten tegelijk komen. Een run heeft dan geen zin en er is maar één evenwicht.' : `Zodra <b>${pc(w, 0)}</b> van de tegoeden wordt opgevraagd, is er voor de rest niets over. Wie verwacht dat anderen die grens halen, kan het best zelf ook gaan. Rust en paniek zijn dan allebei een evenwicht.`; }
    },
    spiraal: {
      schuiven: [['Hefboom: bezit gedeeld door eigen geld', 1, 30, 1, 10, x => x + '×'], ['Prijsdaling per procent dat verkocht wordt', 0, 0.2, 0.01, 0.05, x => nl(x, 2) + '%']],
      reken: (l, k) => { const f = k * (l - 1); return f >= 1 ? Infinity : 2 / (1 - f); },
      plaat([l, k]) { const y = x => Math.min(30, this.reken(x, k)); return { x: [1, 30], y: [0, 30], xt: [1, 10, 20, 30], yt: [0, 10, 20, 30], fx: v => v + '×', fy: v => v + '%', xl: 'hefboom', yl: 'totale daling', lijnen: [[y, 'loss']], punt: [l, y(l)] }; },
      uit([l, k]) { const t = this.reken(l, k); return `De eerste schok is 2 procent. ${t === Infinity ? '<b>De spiraal dooft niet uit</b>: elke ronde verkopen is minstens zo groot als de vorige.' : `Na alle gedwongen verkopen is de prijs <b>${pc(t)}</b> gedaald, ${nl(t / 2, 1)} keer de schok.`} De terugkoppeling is ${nl(k * (l - 1), 2)}.`; }
    },
    kapitaal: {
      schuiven: [['Deel gefinancierd met schuld', 0, 80, 1, 40, pt(0)], ['Winstbelasting', 0, 35, 0.1, 0, pt(1)]],
      plaat: ([d, t]) => { const w = x => 8 * (1 - t / 100 * x / 100), e = x => (w(x) - x / 100 * 4 * (1 - t / 100)) / (1 - x / 100); return { x: [0, 80], y: [0, 26], xt: [0, 20, 40, 60, 80], yt: [0, 5, 10, 15, 20, 25], fx: v => v + '%', fy: v => v + '%', xl: 'deel schuld', yl: 'vereist rendement', lijnen: [[e, 'b', 'aandeelhouders'], [w, 'a', 'gemiddeld'], [() => 4, 'good', 'schuld']], punt: [d, w(d)] }; },
      uit: ([d, t]) => { const w = 8 * (1 - t * d / 1e4), e = (w - d / 100 * 4 * (1 - t / 100)) / (1 - d / 100); return `Aandeelhouders eisen <b>${pc(e)}</b>, het gemiddelde blijft ${t && d ? 'niet gelijk maar zakt naar' : 'precies'} <b>${pc(w, 2)}</b>. ${t && d ? 'Het verschil met 8 procent komt helemaal van de aftrekbare rente.' : 'Goedkope schuld maakt het eigen vermogen precies zoveel duurder dat er niets verandert.'}`; }
    },
    gordon: {
      schuiven: [['Vereist rendement', 5, 12, 0.1, 7, pt(1)], ['Groei van het dividend', 0, 4.5, 0.1, 2, pt(1)]],
      plaat: ([r, g]) => ({ x: [5, 12], y: [0, 100], xt: [5, 7, 9, 11], yt: [0, 25, 50, 75, 100], fx: v => v + '%', fy: v => '€\u00a0' + v, xl: 'vereist rendement', yl: 'waarde', lijnen: [[x => Math.min(100, 100 / (x - g)), 'a']], punt: [r, Math.min(100, 100 / (r - g))] }),
      uit: ([r, g]) => { const P = 100 / (r - g), a = r - g > 0.5 ? (100 / (r - 0.5 - g) / P - 1) * 100 : null; return `Een aandeel dat volgend jaar € 1 dividend betaalt, is <b>€\u00a0${nl(P, 2)}</b> waard. ${a == null ? 'Bij zo’n klein verschil tussen rendement en groei loopt de waarde naar oneindig.' : `Zakt het vereiste rendement met een half procentpunt, dan stijgt de waarde met ${pc(a, 0)}, terwijl er aan het bedrijf niets verandert.`}`; }
    },
    meetkundig: {
      schuiven: [['Gemiddeld jaarrendement', 0, 12, 0.5, 7, pt(1)], ['Standaarddeviatie', 0, 60, 1, 17, pt(0)]],
      plaat: ([m, s]) => ({ x: [0, 60], y: [-12, 12], xt: [0, 20, 40, 60], yt: [-10, -5, 0, 5, 10], fx: v => v + '%', fy: v => pc(v, 0), xl: 'standaarddeviatie', yl: 'groei per jaar', lijnen: [[() => m, 'b', 'gemiddelde'], [x => Math.max(-12, m - x * x / 200), 'a', 'groei']], punt: [s, Math.max(-12, m - s * s / 200)] }),
      uit: ([m, s]) => { const g = m - s * s / 200; return `De typische groei is ongeveer <b>${pc(g)}</b> per jaar, ${nl(s * s / 200, 1)} procentpunt onder het gemiddelde. Van € 1.000 wordt na dertig jaar in het middelste geval ongeveer ${euro(1000 * Math.pow(1 + g / 100, 30))}, terwijl het gemiddelde over alle gevallen ${euro(1000 * Math.pow(1 + m / 100, 30))} is.`; }
    },
    verdubbeling: {
      schuiven: [['Rendement per jaar', 1, 20, 0.5, 7, pt(1)], ['Bijschrijvingen per jaar', 0, 5, 1, 0, x => [1, 2, 4, 12, 52, 365][x]]],
      plaat: ([r]) => ({ x: [1, 20], y: [0, 75], xt: [1, 5, 10, 15, 20], yt: [0, 25, 50, 75], fx: v => v + '%', xl: 'rendement per jaar', yl: 'jaren tot verdubbeling', lijnen: [[x => Math.log(2) / Math.log(1 + x / 100), 'a', 'exact'], [x => 72 / x, 'b', 'regel van 72']], punt: [r, Math.log(2) / Math.log(1 + r / 100)] }),
      uit: ([r, k]) => { const n = [1, 2, 4, 12, 52, 365][k], e = (Math.pow(1 + r / 100 / n, n) - 1) * 100; return `Bij ${n === 1 ? 'één bijschrijving' : n + ' bijschrijvingen'} per jaar is het effectieve rendement <b>${pc(e, 2)}</b>. De bovengrens, bij doorlopend bijschrijven, is ${pc((Math.exp(r / 100) - 1) * 100, 2)}. Verdubbelen duurt ${nl(Math.log(2) / Math.log(1 + e / 100), 1)} jaar; de vuistregel zegt ${nl(72 / r, 1)}.`; }
    },
    markowitz: {
      schuiven: [['Aantal aandelen', 1, 100, 1, 10, x => x], ['Gemiddelde correlatie', 0, 0.9, 0.05, 0.25, x => nl(x, 2)]],
      reken: (n, c) => 35 * Math.sqrt(1 / n + (1 - 1 / n) * c),
      plaat([n, c]) { return { x: [1, 100], y: [0, 36], xt: [1, 25, 50, 75, 100], yt: [0, 10, 20, 30], fy: v => v + '%', xl: 'aantal aandelen', yl: 'standaarddeviatie', lijnen: [[x => this.reken(x, c), 'a', 'portefeuille'], [() => 35 * Math.sqrt(c), 'loss', 'ondergrens']], punt: [n, this.reken(n, c)] }; },
      uit([n, c]) { return `Elk aandeel schommelt 35 procent per jaar, het mandje <b>${pc(this.reken(n, c))}</b>. Lager dan ${pc(35 * Math.sqrt(c))} kom je met spreiden niet, hoeveel aandelen je ook toevoegt.`; }
    },
    verlies: {
      schuiven: [['Verliesaversie, λ', 1, 4, 0.05, 2.25, x => nl(x, 2)], ['Afnemende gevoeligheid, α', 0.5, 1, 0.01, 0.88, x => nl(x, 2)]],
      plaat: ([l, a]) => ({ x: [-100, 100], y: [-400, 100], xt: [-100, -50, 0, 50, 100], yt: [-400, -200, 0, 100], fx: v => (v < 0 ? '−' : '') + '€\u00a0' + Math.abs(v), fy: v => String(v).replace('-', '−'), xl: 'winst of verlies', yl: 'gevoelswaarde', lijnen: [[x => x < 0 ? -l * Math.pow(-x, a) : Math.pow(x, a), 'a']], punt: [-100, -l * Math.pow(100, a)] }),
      uit: ([l, a]) => `Bij een munt met kans op € 100 verlies moet er in dit model minstens <b>${euro(100 * Math.pow(l, 1 / a))}</b> winst tegenover staan voordat iemand meedoet. Wie alleen de verwachting uitrekent, doet al mee vanaf € 100.`
    },
    blind: {
      schuiven: [['Serienummer van de munt, m', 2, 3000, 1, 1234, x => x], ['Geheime verhulling, r', 2, 52, 1, 7, x => x]],
      uit: ([m, r]) => { const n = 3233, b = m * macht(r, 17, n) % n, s1 = macht(b, 2753, n); let inv = 1; while (inv * r % n !== 1) inv++; const s = s1 * inv % n; return `De bank ziet alleen <b>${b}</b> en ondertekent dat: ${s1}. De klant deelt de verhulling eruit en houdt de handtekening <b>${s}</b> over. Controle met de openbare sleutel: ${s}<sup>17</sup> mod 3233 = <b>${macht(s, 17, n)}</b>, het serienummer. De bank heeft ${m} nooit gezien.`; }
    },
    merkle: {
      schuiven: [['Betalingen in het blok', 1, 14, 1, 11, x => nl(Math.pow(2, x), 0)]],
      plaat: ([k]) => ({ x: [1, 14], y: [0, 500], xt: [1, 4, 7, 10, 14], yt: [0, 100, 200, 300, 400, 500], fx: v => nl(Math.pow(2, v), 0), xl: 'betalingen in het blok', yl: 'bytes', lijnen: [[x => 32 * x, 'a']], punt: [k, 32 * k] }),
      uit: ([k]) => `Om te bewijzen dat één betaling in dit blok staat, zijn <b>${k}</b> hashes genoeg, samen ${32 * k} bytes. Zonder boom zou je alle ${nl(Math.pow(2, k), 0)} hashes moeten opsturen, ${nl(32 * Math.pow(2, k), 0)} bytes.`
    },
    inhalen: {
      schuiven: [['Rekenkracht van de aanvaller', 1, 50, 1, 10, pt(0)], ['Bevestigingen', 0, 60, 1, 6, x => x]],
      plaat: ([q, z]) => ({ x: [0, 60], y: [0, 100], xt: [0, 6, 20, 40, 60], yt: [0, 25, 50, 75, 100], fy: v => v + '%', xl: 'bevestigingen', yl: 'kans op succes', lijnen: [[x => 100 * inhaal(q / 100, Math.round(x)), 'loss']], punt: [z, 100 * inhaal(q / 100, z)] }),
      uit: ([q, z]) => { const k = inhaal(q / 100, z), n = z => { while (inhaal(q / 100, z) > 0.001) z++; return z; }; return `De aanval slaagt met kans <b>${k < 1e-6 ? 'minder dan één op een miljoen' : pc(100 * k, k < 0.001 ? 4 : k < 0.1 ? 2 : 0)}</b>. ${q >= 50 ? 'Vanaf de helft van de rekenkracht helpt wachten niet meer.' : `Voor een kans onder 0,1 procent zijn ${n(0)} bevestigingen nodig.`}`; }
    },
    zin: {
      schuiven: [['Onbekende woorden', 1, 12, 1, 12, x => x], ['Pogingen per seconde', 6, 24, 1, 15, x => '10^' + x]],
      reken: (k, r) => k * Math.log10(2048) - Math.log10(16) - Math.log10(2) - r - Math.log10(31557600),
      plaat([k, r]) { return { x: [1, 12], y: [-20, 20], xt: [1, 4, 8, 12], yt: [-20, -10, 0, 10, 20], fy: v => '10^' + String(v).replace('-', '−'), xl: 'onbekende woorden', yl: 'jaren zoeken', lijnen: [[x => Math.max(-20, Math.min(20, this.reken(x, r))), 'a'], [() => 10.14, 'loss', 'leeftijd heelal']], punt: [k, Math.max(-20, Math.min(20, this.reken(k, r)))] }; },
      uit([k, r]) { const l = this.reken(k, r); return `Gemiddeld duurt het raden <b>${sup(jaren(l))}</b>. ${l > 10.14 ? 'Dat is langer dan het heelal bestaat.' : l < 0 ? 'Wie de andere woorden al kent, kan de rest dus raden. De zin is dan niet meer veilig.' : ''}`; }
    },
    merton: {
      schuiven: [['Verwachte premie boven sparen', 0, 8, 0.25, 4, pt(2)], ['Hoe sterk je risico vermijdt (risicoaversie, γ)', 1, 10, 0.5, 4, x => nl(x, 1)]],
      plaat: ([m, g]) => ({ x: [1, 10], y: [0, 150], xt: [1, 4, 7, 10], yt: [0, 50, 100, 150], fy: v => v + '%', xl: 'risicoaversie', yl: 'deel in aandelen', lijnen: [[x => Math.min(150, 100 * m / 100 / (x * 0.0289)), 'a']], punt: [g, Math.min(150, m / (g * 0.0289))] }),
      uit: ([m, g]) => `Het model kiest <b>${pc(m / (g * 0.0289), 0)}</b> aandelen, bij een schommeling van 17 procent per jaar. Er staat geen tijd in de formule: over één jaar en over dertig jaar is het antwoord hetzelfde.${m / (g * 0.0289) > 100 ? ' Boven 100 procent beleg je met geleend geld.' : ''}`
    },
    box3: {
      schuiven: [['Werkelijk rendement', -10, 12, 0.5, 5, pt(1)], ['Inflatie', 0, 8, 0.5, 2.5, pt(1)]],
      reken: r => Math.min(box3(200000), 0.36 * Math.max(0, r / 100 * 200000)),
      plaat([r]) { return { x: [-10, 12], y: [0, 4000], xt: [-10, -5, 0, 5, 10], yt: [0, 1000, 2000, 3000, 4000], fx: v => pc(v, 0), fy: v => nl(v, 0), xl: 'werkelijk rendement', yl: 'belasting in euro', lijnen: [[() => box3(200000), 'b', 'volgens de vaste aanname'], [x => this.reken(x), 'a', 'als je je echte rendement aantoont']], punt: [r, this.reken(r)] }; },
      uit([r, i]) { const t = this.reken(r), reel = (r - i) * 2000; return `Met € 200.000 aan beleggingen betaal je <b>${euro(t)}</b>. ${r <= 0 ? 'Wie verlies aantoont, betaalt niets, maar krijgt ook niets terug.' : `Dat is ${pc(t / (r * 2000) * 100, 0)} van het werkelijke rendement. Na inflatie blijft er ${euro(reel)} rendement over, ${reel <= 0 ? 'en toch betaal je belasting.' : `en daarvan is de belasting ${pc(t / reel * 100, 0)}.`}`}`; }
    },
    omslag: {
      schuiven: [['Groei van het aantal werkenden', -1, 2, 0.1, 0.2, pt(1)], ['Groei van het loon', 0, 3, 0.1, 1, pt(1)], ['Reëel rendement op beleggingen', 0, 6, 0.1, 3, pt(1)]],
      plaat: ([n, g, r]) => ({ x: [0, 40], y: [0, 6], xt: [0, 10, 20, 30, 40], yt: [0, 1, 2, 3, 4, 5, 6], fy: v => v + '×', xl: 'jaren tussen premie en uitkering', yl: 'waarde van de inleg', lijnen: [[x => Math.min(6, Math.pow((1 + n / 100) * (1 + g / 100), x)), 'a', 'omslag'], [x => Math.min(6, Math.pow(1 + r / 100, x)), 'b', 'kapitaaldekking']] }),
      uit: ([n, g, r]) => { const i = ((1 + n / 100) * (1 + g / 100) - 1) * 100; return `Een omslagstelsel levert hier <b>${pc(i, 2)}</b> per jaar op, kapitaaldekking ${pc(r)}. Een ingelegde euro is na dertig jaar bij omslag ${nl(Math.pow(1 + i / 100, 30), 2)} euro waard, en bij kapitaaldekking ${nl(Math.pow(1 + r / 100, 30), 2)} euro. ${i > r ? 'Omslag levert hier dus meer op, omdat de lonen samen harder groeien dan de beleggingen.' : 'Kapitaaldekking levert hier dus meer op, maar beleggingen schommelen veel sterker dan alle lonen samen.'}`; }
    },
    ruimte: {
      schuiven: [['Maandlast', 500, 2500, 50, 1450, euro], ['Hypotheekrente', 0.5, 8, 0.1, 4, pt(1)]],
      reken: (m, r) => { const i = r / 1200; return m * (1 - Math.pow(1 + i, -360)) / i; },
      plaat([m, r]) { return { x: [0.5, 8], y: [0, 900], xt: [1, 2, 4, 6, 8], yt: [0, 300, 600, 900], fx: v => v + '%', fy: v => v + 'k', xl: 'hypotheekrente', yl: 'lening, duizend euro', lijnen: [[x => this.reken(m, x) / 1000, 'a']], punt: [r, this.reken(m, r) / 1000] }; },
      uit([m, r]) { const L = this.reken(m, r), w = this.reken(m, r + 1) / L - 1; return `Bij ${euro(m)} per maand hoort een lening van <b>${euro(Math.round(L / 1000) * 1000)}</b>. Eén procentpunt meer rente verkleint dat met ${pc(-w * 100, 0)}.`; }
    }
  };

  function bouw(doos) {
    const M = MODELLEN[doos.dataset.model], naam = doos.dataset.model, p = M.schuiven.map(s => s[4]);
    const graf = h('div', { class: 'model-graf' }), leg = h('div', { class: 'legenda lijnen' }), uit = h('p', { class: 'model-uit', 'aria-live': 'polite' });
    const regels = M.schuiven.map(([l, min, max, stap, v, f], i) => {
      const id = 'model-' + naam + '-' + i, o = h('output', { for: id }), inp = h('input', { type: 'range', id, min, max, step: stap });
      inp.value = v; const zeg = () => { o.innerHTML = sup(String(f(p[i]))); inp.setAttribute('aria-valuetext', String(f(p[i]))); };
      inp.addEventListener('input', () => { p[i] = +inp.value; zeg(); teken(); }); zeg();
      return h('label', { class: 'ctl', for: id }, [h('span', {}, [document.createTextNode(l + ': '), o]), inp]);
    });
    function teken() {
      uit.innerHTML = M.uit(p);
      if (!M.plaat) return;
      const a = M.plaat(p); graf.textContent = '';
      const P = plot(graf, { W: smal() ? 360 : 560, H: smal() ? 230 : 250, xmin: a.x[0], xmax: a.x[1], ymin: a.y[0], ymax: a.y[1], xt: a.xt, yt: a.yt, fx: a.fx, fy: a.fy, xl: a.xl, yl: a.yl, label: 'Grafiek: ' + a.yl + ' tegen ' + a.xl + '. De tekst eronder geeft de uitkomst.', m: { l: 62 } });
      $$('text', P.s).forEach(t => { const d = t.textContent.split('^'); if (d.length > 1) { t.textContent = d[0]; svg('tspan', { dy: -6, 'font-size': '0.75em', text: d[1] }, t); } });
      a.lijnen.forEach(([f, k]) => { let d = ''; for (let i = 0; i <= 160; i++) { const x = a.x[0] + (a.x[1] - a.x[0]) * i / 160, y = f(x); if (isFinite(y)) d += (d ? 'L' : 'M') + P.sx(x).toFixed(1) + ' ' + P.sy(y).toFixed(1); } svg('path', { d, class: 's-' + k + ' f-none', 'stroke-width': 3 }, P.s); });
      if (a.punt) svg('circle', { cx: P.sx(a.punt[0]), cy: P.sy(a.punt[1]), r: 7, style: 'fill:var(--marker)', stroke: 'var(--ink)', 'stroke-width': 2 }, P.s);
      if (!leg.children.length) a.lijnen.forEach(([, k, t]) => { if (t) leg.append(h('span', {}, [h('i', { class: 'stip ' + ({ a: '', b: 'b', loss: 'loss', good: 'goed' })[k] }), document.createTextNode(t)])); });
    }
    doos.append(h('div', { class: 'ctls' }, regels), ...(M.plaat ? [graf, leg] : []), uit); teken();
    return teken;
  }

  /* bouwen pas als een blok opengaat, en opnieuw als het scherm van smal naar breed gaat */
  const klaar = new Map();
  const maak = d => $$('.model', d).forEach(m => { if (!klaar.has(m)) klaar.set(m, bouw(m)); });
  window.matchMedia('(max-width: 640px)').addEventListener('change', () => klaar.forEach(t => t()));

  window.VERDIEPING = {
    MODELLEN,
    start(open, bewaar) {
      const alle = $$('.view.chapter details.diep');
      alle.forEach(d => { d.addEventListener('toggle', () => { if (d.open) maak(d); }); });
      const knoppen = $$('.view.chapter').filter(v => $('details.diep', v)).map(v => {
        const b = h('button', { type: 'button', class: 'btn diep-knop' }); $('.ch-head', v).append(h('div', { class: 'leeswijzer' }, [h('p', { text: 'De gewone tekst kun je volgen zonder voorkennis. Formules, meetgegevens en vakliteratuur staan in blokken die je zelf openklapt.' }), b]));
        b.addEventListener('click', () => { open = !open; bewaar(open); zet(); }); return b;
      });
      const zet = () => { alle.forEach(d => { d.open = open; }); knoppen.forEach(b => { b.textContent = open ? 'Klap alle verdieping dicht' : 'Klap alle verdieping open'; b.setAttribute('aria-pressed', open ? 'true' : 'false'); }); };
      zet();
    }
  };
})();
