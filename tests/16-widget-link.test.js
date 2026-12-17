// Bewerten per Link vom Marvel-Widget: ?bewerten=<Film-ID>&titel=<Titel>&punkte=<1–10>
const L = require('./lib.js');
const link = q => L.BASE + '?' + new URLSearchParams(q).toString();
L.run('16 Bewerten per Widget-Link', async (b, t) => {
  const dump = await L.makeData(b);
  const base = Object.assign({}, dump, { 'anime-theme-v1': 'light', 'wl-howto-hide': '1' });

  // 1) Film aus dem Katalog per ID: gesehen + 8/10 für Johann, Link verschwindet aus der Adresse
  {
    const { c, page } = await L.ctx(b, L.M_VP, base);
    t.watch(page);
    await page.goto(link({ bewerten: 'tt3498820', titel: 'Captain America: Civil War', punkte: '8' }));
    await page.waitForTimeout(2600);
    const r = await page.evaluate(() => ({ w: (ST.film.w.tt3498820 || {}).r, done: ST.film.lists.joh.done.some(d => d.id === 'tt3498820' && !d.pre), seen: !!ST.film.lists.joh.seen.tt3498820,
      search: location.search, tab: topTab, view, toast: wgMsg, stored: JSON.parse(localStorage.getItem('film-watchlist-v1')).w.tt3498820 }));
    t.ok(r.w && r.w.joh === 8, 'Bewertung 8 für Johann gespeichert', r.w);
    t.ok(r.done, 'Film steht in Johanns Verlauf (nicht als „schon vorher gesehen“)');
    t.ok(r.seen, 'Film ist als gesehen markiert');
    t.ok(r.stored && r.stored.r && r.stored.r.joh === 8, 'auch im Gerätespeicher', r.stored);
    t.ok(!/bewerten|punkte/.test(r.search), 'Link-Parameter sind aus der Adresse entfernt', r.search);
    t.ok(r.tab === 'film' && r.view === 'joh', 'Filme und die eigene Liste sind offen', { tab: r.tab, view: r.view });
    t.ok(/8\/10/.test(r.toast), 'Hinweis nennt die Punktzahl', r.toast);
    // Neu laden: kein zweites Eintragen
    await page.reload(); await page.waitForTimeout(2000);
    const n = await page.evaluate(() => ST.film.lists.joh.done.filter(d => d.id === 'tt3498820').length);
    t.eq(n, 1, 'nach dem Neuladen genau ein Eintrag im Verlauf');
    await c.close();
  }

  // 2) Film nur über den Originaltitel (ID unbekannt), Kommazahl
  {
    const { c, page } = await L.ctx(b, L.M_VP, base);
    t.watch(page);
    await page.goto(link({ bewerten: 'unbekannt', titel: 'The Incredible Hulk', punkte: '6,5' }));
    await page.waitForTimeout(2600);
    const r = await page.evaluate(() => (ST.film.w.tt0800080 || {}).r);
    t.ok(r && r.joh === 6.5, 'Film über den Originaltitel gefunden, 6,5 gespeichert', r);
    await c.close();
  }

  // 3) Film, den es im Katalog nicht gibt, und Text mit HTML: nichts gespeichert, Text nicht als HTML
  {
    const { c, page } = await L.ctx(b, L.M_VP, base);
    t.watch(page);
    await page.goto(link({ bewerten: 'tt0000000', titel: '<img src=x onerror="window.__x=1">Doomsday', punkte: '7' }));
    await page.waitForTimeout(2600);
    const r = await page.evaluate(() => ({ w: ST.film.w.tt0000000, toast: wgMsg, img: !!document.querySelector('#toast img'), x: window.__x }));
    t.ok(!r.w, 'nichts gespeichert');
    t.ok(/noch nicht im Katalog/.test(r.toast), 'Hinweis: noch nicht im Katalog', r.toast);
    t.ok(!r.img && !r.x, 'Titel aus dem Link wird nicht als HTML eingefügt');
    await c.close();
  }

  // 4) Ungültige Punktzahl
  {
    const { c, page } = await L.ctx(b, L.M_VP, base);
    t.watch(page);
    await page.goto(link({ bewerten: 'tt1211837', titel: 'Doctor Strange', punkte: '42' }));
    await page.waitForTimeout(2600);
    const r = await page.evaluate(() => ({ w: ST.film.w.tt1211837, toast: wgMsg }));
    t.ok(!r.w || !r.w.r || !r.w.r.joh, 'ungültige Punktzahl wird nicht gespeichert', r.w);
    t.ok(/ungültig/.test(r.toast), 'Hinweis: ungültig', r.toast);
    await c.close();
  }

  // 5) Noch niemand gewählt: erst nach der Wahl eintragen
  {
    const ls = Object.assign({}, base); delete ls['wl-user'];
    const { c, page } = await L.ctx(b, L.M_VP, ls);
    t.watch(page);
    await page.goto(link({ bewerten: 'tt2015381', titel: 'Guardians of the Galaxy', punkte: '9' }));
    await page.waitForTimeout(2600);
    const before = await page.evaluate(() => !!(ST.film.w.tt2015381 && ST.film.w.tt2015381.r && ST.film.w.tt2015381.r.jos));
    t.ok(!before, 'ohne Person noch nichts eingetragen');
    await page.evaluate(() => { act({ who: 'jos' }) }); await page.waitForTimeout(800);
    const r = await page.evaluate(() => ({ r: (ST.film.w.tt2015381 || {}).r, done: ST.film.lists.jos.done.some(d => d.id === 'tt2015381') }));
    t.ok(r.r && r.r.jos === 9 && r.done, 'nach der Wahl für Josefine eingetragen', r);
    await c.close();
  }
});
