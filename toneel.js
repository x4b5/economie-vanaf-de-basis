/* Het toneel: de gearceerde platen bij de hoofdstukken en op de startpagina. De platen zelf staan in scenes.js.

   Een plek voor een plaat is een element met data-toneel="scène". Daarbinnen wijst een leeg vak (.toneel-vak)
   aan waar getekend wordt. Er zijn drie soorten plekken:
   - de opening van een hoofdstuk en van de startpagina: plaat met cijfers, uitleg, schuif en opdracht;
   - een stap van het verhaal op de startpagina: de plaat beweegt mee met het scrollen;
   - de vooruitblik op het volgende hoofdstuk: alleen de tekening. */
(function () {
  'use strict';
  const SCENES = {}, B = 640, H = 440;
  const klem = (x, a, b) => Math.min(b, Math.max(a, x));
  const zacht = x => { x = klem(x, 0, 1); return x * x * (3 - 2 * x); };
  const mix = (a, b, k) => a + (b - a) * k;
  const rustig = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BEWAAR = 'vanaf-de-basis-beweging';
  let stil = false; try { stil = localStorage.getItem(BEWAAR) === 'uit'; } catch (e) { /* geen opslag */ }
  const maak = (tag, klas, tekst) => { const e = document.createElement(tag); if (klas) e.className = klas; if (tekst != null) e.textContent = tekst; return e; };

  let platen = [], view = null, raf = null, vorig = 0, teller = 0;
  const gemaakt = new Map(); // element -> plaat

  function bouw(el) {
    const id = el.dataset.toneel, S = SCENES[id], K = S.knop, vak = el.querySelector('.toneel-vak');
    const soort = el.classList.contains('vooruit') ? 'vooruit' : el.classList.contains('reis-stap') && !el.classList.contains('hero') ? 'stap' : 'vol';
    const p = { el, id, S, K, soort, t: S.begin || 0, v: 0, doel: null, nul: 0, gekozen: 0, wijdte: 0, tekening: '', labels: '', nr: ++teller };
    const beginV = () => !K ? 0 : K.tijd ? klem(((S.rust == null ? K.tijd[1] : S.rust) - K.tijd[0]) / (K.tijd[1] - K.tijd[0]), 0, 1) : K.v == null ? 0 : K.v;
    p.v = beginV();

    const fig = maak('figure', 'plaat');
    fig.innerHTML = `<svg class="plaatje" viewBox="0 0 ${B} ${H}" role="img"><g></g><g></g></svg>`;
    p.svg = fig.firstChild; p.svg.setAttribute('aria-label', S.alt); [p.beeld, p.cijfers] = p.svg.children;
    p.fig = fig; vak.replaceChildren(fig);
    if (soort === 'vooruit') return p;

    // de knop om stil te zetten hoort bij een plaat die uit zichzelf beweegt
    if (soort === 'vol' && K && (S.loopt || K.tijd)) {
      p.stop = maak('button', 'toneel-knop'); p.stop.type = 'button';
      p.stop.addEventListener('click', () => { stil = !stil; try { localStorage.setItem(BEWAAR, stil ? 'uit' : 'aan'); } catch (e) { /* geen opslag */ } platen.forEach(toonStop); start_(); });
    }
    // de verklaring: dezelfde cijfers met naam en uitleg
    const kant = maak('div', 'toneel-kant'), lijst = maak('div', 'cijferlijst'), uitleg = maak('p', 'toneel-uitleg');
    lijst.setAttribute('role', 'group'); lijst.setAttribute('aria-label', 'Kies een onderdeel van de tekening'); uitleg.setAttribute('aria-live', 'polite');
    p.kies = (i) => { p.gekozen = i; p.knoppen.forEach((k, j) => k.setAttribute('aria-pressed', i === j ? 'true' : 'false')); uitleg.textContent = S.delen[i][1]; teken(p); };
    p.knoppen = S.delen.map(([naam], i) => { const k = maak('button'); k.type = 'button'; k.append(maak('b', '', S.cijfers ? S.cijfers[i] : i + 1), naam); k.addEventListener('click', () => p.kies(i)); lijst.append(k); return k; });
    p.cijfers.addEventListener('pointerdown', e => { const g = e.target.closest('[data-cijfer]'); if (g) p.kies(+g.dataset.cijfer - 1); });
    if (soort === 'vol' && K) kant.append(schuifregel(p));
    kant.append(lijst, uitleg); vak.append(kant);
    p.kies(0);
    p.terug = () => { p.doel = null; p.v = beginV(); zetSchuif(p, p.v); if (p.proef) toonProef(p, window.TONEEL.proef(id)); teken(p); };
    return p;
  }

  /* ------- de schuif onder een plaat -------
     knop: { l: opschrift, lees: tekst bij de stand }, met v (beginstand, 0 tot 1) of tijd: [van, tot] en per (duur van een ronde).
     Met tijd loopt de schuif uit zichzelf mee, als bij een filmpje, tot je hem vastpakt. */
  function schuifregel(p) {
    const { K, id } = p, regel = maak('div', 'toneel-regel'), opschrift = maak('label', '', K.l), stand = maak('output'), schuif = maak('input');
    schuif.type = 'range'; schuif.min = 0; schuif.max = 1000; schuif.id = opschrift.htmlFor = 'toneel-schuif-' + p.nr; stand.htmlFor = schuif.id; stand.setAttribute('aria-live', 'off');
    p.schuif = schuif; p.stand = stand; p.proef = maak('p', 'toneel-proef'); p.proef.setAttribute('role', 'status');
    const kop = maak('div', 'toneel-kop'); kop.append(opschrift); if (p.stop) { kop.append(p.stop); toonStop(p); }
    regel.append(kop, schuif, stand, p.proef);
    zetSchuif(p, p.v); toonProef(p, window.TONEEL.proef(id));
    schuif.addEventListener('input', () => { p.doel = schuif.value / 1000; toonStand(p, p.doel); kijkNa(p); if (rustig() || stil) { p.v = p.doel; teken(p); } else start_(); });
    // pijltjes: stappen van 5%; bladeren door de hoofdstukken doen ze hier niet (core.js slaat invoervelden over)
    schuif.addEventListener('keydown', e => {
      const n = { ArrowRight: 50, ArrowUp: 50, ArrowLeft: -50, ArrowDown: -50 }[e.key];
      if (!n || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault(); schuif.value = +schuif.value + n; schuif.dispatchEvent(new Event('input'));
    });
    return regel;
  }
  const tijd = (p, v) => p.K && p.K.tijd ? mix(p.K.tijd[0], p.K.tijd[1], v) : p.t;
  function toonStand(p, v) { const x = p.K.lees(v, tijd(p, v)); if (p.stand.textContent !== x) { p.stand.textContent = x; p.schuif.setAttribute('aria-valuetext', x); } }
  function zetSchuif(p, v) { if (!p.schuif) return; p.schuif.value = v * 1000; toonStand(p, v); }
  /* De opdracht: knop.proef = [vraag, patroon, uitleg]. Gelukt zodra de tekst bij de stand aan het patroon voldoet
     en je de schuif even laat staan; erlangs schuiven telt niet. */
  function toonProef(p, af) {
    const [vraag, , uitleg] = p.K.proef; p.proef.classList.toggle('af', af);
    p.proef.replaceChildren(maak('strong', '', af ? 'Gelukt. ' : 'Opdracht: '), af ? uitleg : vraag);
  }
  function kijkNa(p) {
    clearTimeout(p.klok);
    if (window.TONEEL.proef(p.id)) return;
    p.klok = setTimeout(() => {
      if (!p.K.proef[1].test(p.stand.textContent)) return;
      window.TONEEL.proef(p.id, true); platen.forEach(q => { if (q.id === p.id && q.proef) toonProef(q, true); }); feest(p.schuif, p.proef, 16);
    }, 450);
  }
  function toonStop(p) {
    if (!p.stop) return;
    p.stop.hidden = rustig(); p.stop.setAttribute('aria-pressed', stil ? 'true' : 'false'); p.stop.setAttribute('aria-label', 'Beweging stilzetten');
    p.stop.title = stil ? 'Laat het beeld weer bewegen' : 'Zet het beeld stil';
    p.stop.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">' + (stil ? '<path d="M8 5.5v13l10.5-6.5z"/>' : '<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/>') + '</svg>';
  }

  /* ------- tekenen ------- */
  function teken(p) {
    const t = tijd(p, p.v), s = p.S.teken(p.v, t);
    if (s !== p.tekening) p.beeld.innerHTML = p.tekening = s;
    if (p.soort === 'vooruit' || !p.wijdte) return;
    const maat = Math.max(16, 15.5 * B / p.wijdte), r = maat * 0.82 + 2, nrs = p.S.nummers ? p.S.nummers(p.v, t) : null;
    const l = p.S.plek(p.v, t).map(([x, y, a, b], i) => { const n = nrs ? nrs[i] : i + 1; return window.Plaat.label({ x: klem(x, r, B - r), y: klem(y, r, H - r), n, naar: [+a.toFixed(1), +b.toFixed(1)], maat, aan: n === p.gekozen + 1 }); }).join('');
    if (l !== p.labels) p.cijfers.innerHTML = p.labels = l;
  }
  const inBeeld = el => { const r = el.getBoundingClientRect(); return r.height > 0 && r.bottom > 0 && r.top < window.innerHeight; };
  // hoe ver een stap van het verhaal al langs is geschoven: 0 onderaan het scherm, 1 als de plaat bovenaan staat
  const langs = p => { const r = p.fig.getBoundingClientRect(), h = window.innerHeight; return klem((h * 0.8 - r.top) / (h * 0.75), 0, 1); };
  const beweegt = p => p.S.loopt || p.K && p.K.tijd && p.doel == null && p.soort === 'vol' || p.doel != null && Math.abs(p.doel - p.v) > 0.0005;
  function lus(nu) {
    raf = null;
    const dt = Math.min(0.05, (nu - vorig) / 1000 || 0.016); vorig = nu; let door = false;
    platen.forEach(p => {
      if (!inBeeld(p.fig)) return;
      if (p.doel != null) p.v = Math.abs(p.doel - p.v) < 0.001 ? p.doel : p.v + (p.doel - p.v) * Math.min(1, dt * 14);
      if (!stil && p.soort !== 'vooruit') {
        p.t += dt;
        if (p.soort === 'vol' && p.K && p.K.tijd && p.doel == null) { const [a, b] = p.K.tijd; p.loop = (p.loop == null ? 0 : p.loop + dt) % p.K.per; p.v = klem(p.loop / (b - a), 0, 1); zetSchuif(p, p.v); }
      }
      if (beweegt(p) && (!stil || p.doel != null && p.doel !== p.v) && p.soort !== 'vooruit') door = true;
      teken(p);
    });
    if (door) start_();
  }
  function start_() { if (!raf && !document.hidden && !rustig()) raf = requestAnimationFrame(lus); }
  let wacht = false;
  function bijScroll() {
    if (wacht) return; wacht = true;
    requestAnimationFrame(() => { wacht = false; platen.forEach(p => { if (p.soort === 'stap' && !rustig() && inBeeld(p.fig)) { p.v = langs(p); teken(p); } }); start_(); });
  }
  function meet() { platen.forEach(p => { p.wijdte = p.svg.getBoundingClientRect().width; teken(p); }); }

  /* ------- afgerond: een handvol munten vliegt naar je voortgang ------- */
  function feest(van, doelwit, n) {
    if (rustig() || stil) return;
    const vel = document.createElement('canvas'), k = vel.getContext('2d'), W = window.innerWidth, h = window.innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    vel.className = 'feest-doek'; vel.width = W * dpr; vel.height = h * dpr; vel.setAttribute('aria-hidden', 'true'); document.body.appendChild(vel);
    const a = van.getBoundingClientRect(), bar = (doelwit || document.querySelector('.voortgang-bar')).getBoundingClientRect(), r = Math.random;
    const naar = bar.width ? [bar.left + (doelwit ? 24 : bar.width / 2), bar.top + (doelwit ? 12 : 4)] : [W / 2, -30], s = getComputedStyle(document.documentElement);
    const [papier, inkt] = ['--papier', '--inkt'].map(x => s.getPropertyValue(x).trim());
    const kleur = document.createElement('i'); kleur.style.color = 'var(--accent)'; document.body.append(kleur); const acc = getComputedStyle(kleur).color; kleur.remove();
    const stuk = Array.from({ length: n || 44 }, () => ({ x: a.left + a.width * r(), y: a.top + a.height * r(), hx: (r() - 0.5) * 320, hy: -90 - r() * 200, s: 6 + r() * 7, w: r() * 0.35, h: r() * 6, c: r() < 0.7 }));
    let t0 = null;
    (function beeldje(nu) {
      if (t0 === null) t0 = nu; const T = (nu - t0) / 1500;
      k.setTransform(dpr, 0, 0, dpr, 0, 0); k.clearRect(0, 0, W, h); k.strokeStyle = inkt; k.lineWidth = 1.2;
      stuk.forEach(d => {
        const u = zacht((T - d.w) / 0.65), v = 1 - u; if (u >= 1) return;
        const x = v * v * d.x + 2 * v * u * (d.x + d.hx) + u * u * naar[0], y = v * v * d.y + 2 * v * u * (d.y + d.hy) + u * u * naar[1], g = d.s * (1 - u * 0.6), plat = Math.max(0.16, Math.abs(Math.cos(d.h + u * 9)));
        k.fillStyle = d.c ? acc : papier; k.beginPath(); k.ellipse(x, y, g * plat, g, 0, 0, Math.PI * 2); k.fill(); k.stroke();
      });
      if (T < 1.02) requestAnimationFrame(beeldje); else vel.remove();
    })(performance.now());
  }

  function start() {
    window.addEventListener('scroll', bijScroll, { passive: true });
    document.addEventListener('visibilitychange', () => { vorig = performance.now(); start_(); });
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => { platen.forEach(toonStop); start_(); });
    new ResizeObserver(meet).observe(document.getElementById('main'));
  }
  // core.js meldt welk hoofdstuk in beeld is
  function toon(v) {
    if (v !== view) {
      view = v;
      platen = Array.from(v.querySelectorAll('[data-toneel]')).map(el => { if (!gemaakt.has(el)) gemaakt.set(el, bouw(el)); return gemaakt.get(el); });
    }
    platen.forEach(toonStop); meet(); vorig = performance.now(); bijScroll(); start_();
  }

  window.TONEEL = { scene: (id, s) => { SCENES[id] = s; }, start, toon, feest, klem, zacht, mix, af: () => false, proef: () => false, patroon: id => SCENES[id].knop.proef[1],
    ververs: () => platen.concat([...gemaakt.values()]).forEach(p => { if (p.terug) p.terug(); }) };
})();
