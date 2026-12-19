// WatchGoat (watchgoat.html): zweite Seite, die Soul Watch nur liest.
// Stand aus dem Gerät und aus der Cloud, alle zehn Bänder mit je drei Modellen (A/B/C), freie Kombination über die Adresse,
// Hover/Tastatur/Touch/Escape, reduzierte Bewegung, Textvorschau ohne WebGL, kein seitliches Scrollen.
// Wichtig: Die Seite schreibt nie in Soul Watch (localStorage bleibt gleich, die Cloud wird nur mit wl_get gelesen).
const L = require('./lib.js');
const { chromium } = require('playwright');
const GL_ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const URL = L.BASE.replace(/index\.html$/, 'watchgoat.html');
const BAENDER = ['fmab', 'monster', 'pp', 'edge', 'berserk', 'pingpong', 'bb', 'dark', 'st', 'lotr'];

// Testdaten im Soul-Watch-Format: FMA Brotherhood 12 Folgen gesehen (Johann), Herr der Ringe Teil 1 gesehen
const leer = () => ({ list: [], done: [], seen: {} });
const ANIME = { lists: { joh: leer(), jos: leer(), both: leer() }, prog: { joh: { fmab: 0 } }, ep: { joh: { fmab: { 1: 12 } } } };
const FILM = { lists: { joh: Object.assign(leer(), { done: [{ id: 'tt0120737', t: 1 }] }), jos: leer(), both: leer() } };
const LS = { 'wl-user': 'joh', 'anime-watchlist-v3': JSON.stringify(ANIME), 'film-watchlist-v1': JSON.stringify(FILM) };
// Cloud: Breaking Bad zusammen bis Staffel 3, Folge 4 (→ als Nächstes Folge 25 = S3 · E5)
const SERIE = { lists: { joh: leer(), jos: leer(), both: Object.assign(leer(), { list: ['tt0903747'] }) }, prog: { both: { tt0903747: 2 } }, ep: { both: { tt0903747: { 3: 4 } } } };

const modell = (page, band, combo) => page.waitForFunction(([b, c]) => window.WATCHGOAT && WATCHGOAT.band === b && WATCHGOAT.combo === c && !!WATCHGOAT.model, [band, combo], { timeout: 15000 }).then(() => true, () => false);
const dumpLS = page => page.evaluate(() => JSON.stringify(Object.fromEntries(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)]))));

L.run('17 WatchGoat', async (b0, t) => {
  const b = await chromium.launch({ args: GL_ARGS });
  try {
    // ---------- Desktop mit WebGL: Stand, Kombinationen, alle Modelle ----------
    { const { c, page } = await L.ctx(b, L.D_VP, LS); t.watch(page, 'Desktop');
      const fremd = []; page.on('request', r => { if (/supabase/.test(r.url()) && !/\/rpc\/wl_get$/.test(r.url())) fremd.push(r.url()) });
      await page.goto(URL + '#fmab/ABB'); await page.waitForTimeout(800);
      const vorher = await dumpLS(page);
      t.ok(await modell(page, 'fmab', 'ABB'), 'FMA Brotherhood startet mit Kombination A + B + B und Modell');
      const st = await page.evaluate(() => ({ text: document.querySelector('#stand').textContent, ep: WATCHGOAT.episode, sel: document.querySelector('#number').value, who: !document.querySelector('#who').hidden }));
      t.ok(/12 von 64 gesehen/.test(st.text) && st.ep === 13 && st.sel === '13' && st.who, 'Soul-Watch-Stand: 12 von 64 gesehen, als Nächstes Folge 13', st);
      t.eq(await page.evaluate(() => document.querySelectorAll('#rows .seen').length), 12, 'Liste markiert die zwölf gesehenen Folgen');
      // Sets und freie Wahl
      await page.click('[data-set="CCC"]'); t.ok(await modell(page, 'fmab', 'CCC'), 'Set C lädt Hülle, Banner und Modell C');
      t.ok(/#fmab\/CCC$/.test(page.url()) && await page.evaluate(() => document.querySelector('.code').textContent.replace(/\s/g, '') === 'C+C+C'), 'Adresse und Anzeige zeigen C + C + C');
      await page.click('.choices[data-choose="0"] [data-part="A"]'); await page.click('.choices[data-choose="2"] [data-part="B"]');
      t.ok(await modell(page, 'fmab', 'ACB'), 'Hülle A + Banner C + Modell B frei gemischt');
      const bild = await page.evaluate(() => ({ cover: getComputedStyle(document.querySelector('.slot')).getPropertyValue('--cover'), scene: document.querySelector('#scene').src }));
      t.ok(/image\.tmdb\.org\/t\/p\/w500\//.test(bild.cover) && /huellen\/fmab-a\.svg/.test(bild.cover) && /image\.tmdb\.org\/t\/p\/w1280\//.test(bild.scene), 'Hülle von TMDB mit gezeichneter Ersatzhülle, Banner von TMDB', bild);
      await page.click('[data-set="regie"]'); t.ok(await modell(page, 'fmab', 'ABB'), '★ Regiewahl stellt die Empfehlung wieder her');
      // Hover, Klick springt, Escape schließt
      await page.hover('#object'); await page.waitForTimeout(300);
      t.ok(await page.evaluate(() => WATCHGOAT.open && /springen/.test(document.querySelector('#object').getAttribute('aria-label'))), 'Hover öffnet das Modell');
      await page.click('#object'); await page.waitForTimeout(500);
      t.ok(await page.evaluate(() => !document.querySelector('#result').hidden && document.querySelector('#ep-13').getAttribute('aria-current') === 'true'), 'Klick springt zur Folge 13 in der Liste');
      await page.mouse.move(5, 5); await page.keyboard.press('Escape'); await page.waitForTimeout(200);
      t.ok(await page.evaluate(() => !WATCHGOAT.open), 'Escape schließt');
      // Tastatur: Pfeil rechts hält offen, Pfeil links schließt
      await page.focus('#object'); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(200);
      const k1 = await page.evaluate(() => WATCHGOAT.open); await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(200);
      t.ok(k1 && !(await page.evaluate(() => WATCHGOAT.open)), 'Tastatur: → öffnet, ← schließt');
      // Folge selbst wählen, auch zweistellig
      await page.selectOption('#number', '23'); await page.waitForTimeout(300);
      t.eq(await page.evaluate(() => WATCHGOAT.episode), 23, 'Folge 23 lässt sich wählen');
      // Herr der Ringe: Teil 2 als Nächstes (Teil 1 gesehen)
      await page.goto(URL + '#lotr/CAA'); await page.waitForTimeout(300);
      t.ok(await modell(page, 'lotr', 'CAA'), 'Herr der Ringe lädt');
      t.ok(await page.evaluate(() => WATCHGOAT.episode === 2 && /Teil 2/.test(document.querySelector('#stand').textContent)), 'Film-Reihe: als Nächstes Teil 2', await page.evaluate(() => document.querySelector('#stand').textContent));
      // Alle zehn Bänder mit je drei Modellen
      const kaputt = [];
      for (const band of BAENDER) for (const x of 'ABC') {
        await page.evaluate(h => { location.hash = h }, band + '/AA' + x);
        if (!(await modell(page, band, 'AA' + x))) { kaputt.push(band + '-' + x); continue }
        await page.hover('#object'); await page.waitForTimeout(150); await page.mouse.move(5, 5);
      }
      t.eq(kaputt, [], 'alle 30 Modelle (10 Bänder × A/B/C) laden und lassen sich öffnen');
      // Regal: Rücken führen zum Band
      await page.click('#rack .tape[data-id="bb"]'); await page.waitForTimeout(400);
      t.ok(await page.evaluate(() => WATCHGOAT.band === 'bb'), 'Rücken im Regal öffnet das Band');
      t.eq(await dumpLS(page), vorher, 'localStorage von Soul Watch bleibt unverändert');
      t.eq(fremd, [], 'keine Schreibzugriffe auf die Cloud');
      await t.shot(page, 'desktop');
      await c.close(); }

    // ---------- Cloud: Stand wird nur gelesen ----------
    { const { c, page } = await L.ctx(b, L.D_VP, { 'wl-user': 'both', 'wl-code': 'testcode' }); t.watch(page, 'Cloud');
      let body = null;
      await page.route('**/rest/v1/rpc/wl_get', r => { body = r.request().postData(); r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify([{ section: 'serie', data: SERIE }]) }) });
      await page.goto(URL + '#bb/BAC'); await page.waitForTimeout(1500);
      const st = await page.evaluate(() => ({ text: document.querySelector('#stand').textContent, ep: WATCHGOAT.episode }));
      t.ok(/Soul-Watch-Cloud/.test(st.text) && /24 von 62/.test(st.text) && st.ep === 25, 'Cloud-Stand: 24 von 62, als Nächstes S3 · Folge 5', st);
      t.ok(body && JSON.parse(body).p_code === 'testcode', 'Cloud wird nur über wl_get mit dem Haushalts-Code gelesen');
      await c.close(); }

    // ---------- Reduzierte Bewegung: sofort der Endzustand ----------
    { const { c, page } = await L.ctx(b, L.D_VP, null, { reducedMotion: 'reduce' }); t.watch(page, 'Reduziert');
      await page.goto(URL + '#dark/ABC'); await page.waitForTimeout(500);
      t.ok(await modell(page, 'dark', 'ABC'), 'Dark lädt');
      await page.hover('#object'); await page.waitForTimeout(250);
      t.ok(await page.evaluate(() => WATCHGOAT.model.progress === 1), 'reduzierte Bewegung zeigt sofort das offene Modell');
      await c.close(); }

    // ---------- Touch: erst entdecken, dann springen ----------
    { const { c, page } = await L.ctx(b, L.M_VP, LS, { hasTouch: true, isMobile: true }); t.watch(page, 'Touch');
      await page.goto(URL + '#fmab/ABB'); await page.waitForTimeout(500);
      t.ok(await modell(page, 'fmab', 'ABB'), 'Modell lädt auf dem Handy');
      await page.locator('#object').scrollIntoViewIfNeeded(); await page.tap('#object'); await page.waitForTimeout(400);
      const a = await page.evaluate(() => ({ open: WATCHGOAT.open, result: !document.querySelector('#result').hidden }));
      t.ok(a.open && !a.result, 'erstes Antippen enthüllt die Folge', a);
      await page.tap('#object'); await page.waitForTimeout(500);
      t.ok(await page.evaluate(() => !document.querySelector('#result').hidden), 'zweites Antippen springt zur Folge');
      await c.close(); }

    // ---------- Breiten: kein seitliches Scrollen ----------
    for (const w of [320, 390, 820, 1440]) {
      const { c, page } = await L.ctx(b, { width: w, height: 900 }, LS); t.watch(page, w + ' px');
      await page.goto(URL + '#edge/BAB'); await page.waitForTimeout(400); await modell(page, 'edge', 'BAB');
      const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
      t.ok(o.sw <= o.cw, `${w} px: kein seitliches Scrollen`, o);
      if (w === 390) await t.shot(page, 'handy');
      await c.close();
    }
  } finally { await b.close().catch(() => {}); }

  // ---------- Ohne WebGL: Textvorschau ----------
  const b2 = await chromium.launch({ args: ['--disable-webgl', '--disable-3d-apis'] });
  try {
    const { c, page } = await L.ctx(b2, L.D_VP, LS); t.watch(page, 'ohne WebGL');
    await page.goto(URL + '#monster/ACC'); await page.waitForTimeout(1200);
    const f = await page.evaluate(() => ({ model: !!WATCHGOAT.model, flat: !document.querySelector('#flat').hidden, hint: document.querySelector('#hint').textContent }));
    t.ok(!f.model && f.flat && /WebGL2 fehlt/.test(f.hint), 'ohne WebGL erscheint die Textvorschau', f);
    await page.hover('#object'); await page.waitForTimeout(200);
    t.ok(await page.evaluate(() => /FOLGE 1/.test(document.querySelector('#flat').textContent)), 'Textvorschau nennt die Folge');
    await page.click('#object'); await page.waitForTimeout(400);
    t.ok(await page.evaluate(() => !document.querySelector('#result').hidden), 'Textvorschau springt ebenfalls zur Folge');
    await c.close();
  } finally { await b2.close().catch(() => {}); }
});
