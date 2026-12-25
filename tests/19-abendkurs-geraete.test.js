// Abendkurs auf verschiedenen Geräten: Tastatur, Handy, schmale und breite Fenster, neue Fassung bei offener Seite,
// reduzierte Bewegung und die Ansicht ohne WebGL. Den Kurs selbst prüft 18-abendkurs.
const L = require('./lib.js');
const { chromium } = require('playwright');
const { GL_ARGS, oeffne, stand, modus, vorspulen, karte, tippe, text } = require('./abendkurs-helfer.js');

L.run('19 Abendkurs auf Geräten', async (b0, t) => {
  const b = await chromium.launch({ args: GL_ARGS });
  const b2 = await chromium.launch({ args: ['--disable-webgl', '--disable-3d-apis'] });
  try { await Promise.all([(async () => {
    // ---------- Tastatur ----------
    { const { c, page } = await L.ctx(b, L.D_VP); t.watch(page, 'Tastatur'); await oeffne(page, '#weiche-2');
      await page.keyboard.press('Space'); const s1 = await stand(page); await page.keyboard.press('Space'); const s2 = await stand(page); t.ok(s1.laeuft && !s2.laeuft, 'Leertaste startet und hält an', [s1, s2]);
      await page.keyboard.press('ArrowRight'); await page.waitForFunction(() => !AK.pruef().laeuft, null, { timeout: 15000 }); await page.keyboard.press('ArrowLeft'); await page.waitForFunction(() => { const p = AK.pruef(); return !p.spult && p.x < .01 }, null, { timeout: 8000 });
      t.ok(true, 'Pfeiltasten gehen schrittweise vor und zurück');
      await page.focus('#karten .karte'); await page.keyboard.press('Enter'); await vorspulen(page); await page.keyboard.press('Space'); await page.waitForFunction(() => /richtig|falsch/.test(AK.pruef().modus), null, { timeout: 15000 });
      await page.keyboard.press('Tab'); t.ok(await page.evaluate(() => !!document.activeElement.closest('#pulte')), 'nach dem Ergebnis führt Tab direkt zum nächsten Knopf', await page.evaluate(() => document.activeElement.outerHTML.slice(0, 90)));
      await c.close(); }

    // ---------- Handy ----------
    { const { c, page } = await L.ctx(b, L.M_VP, null, { hasTouch: true, isMobile: true }); t.watch(page, 'Handy'); await oeffne(page, '#aufzug-4');
      await page.evaluate(() => scrollTo(0, 400)); await page.tap(`#karten .karte >> nth=${await karte(page, false)}`); await page.waitForTimeout(900);
      t.ok(await page.evaluate(() => { const r = document.querySelector('#schirm').getBoundingClientRect(); return r.top >= 0 && r.bottom < innerHeight }), 'nach dem Tipp steht das Bild ganz im Blick');
      await vorspulen(page); await page.tap('#play'); await modus(page, 'falsch'); await page.waitForTimeout(400);
      t.ok(await page.evaluate(() => document.querySelector('#abendtitel').getBoundingClientRect().bottom < innerHeight), 'das Ergebnis ist ohne Scrollen zu sehen');
      const klein = await page.evaluate(() => [...document.querySelectorAll('button')].filter(q => { const r = q.getBoundingClientRect(); return r.width && (r.width < 40 || r.height < 30) }).map(q => q.id || q.className || q.textContent)); t.eq(klein, [], 'alle Knöpfe sind groß genug zum Tippen');
      await t.shot(page, 'handy'); await c.close(); }

    // ---------- Code und Echos auf schmalen Handys, alle 20 Abende ----------
    for (const w of [320, 360]) { const { c, page } = await L.ctx(b, { width: w, height: 760 }, null, { hasTouch: true, isMobile: true }); t.watch(page, w + ' px Code'); await oeffne(page);
      const raus = []; for (let n = 0; n < 20; n++) { await page.evaluate(n => { document.querySelectorAll('#seiten button')[n].click() }, n); await vorspulen(page); await page.waitForTimeout(60);
        raus.push(...await page.evaluate(() => { const R = document.querySelector('#schirm').getBoundingClientRect().right; return [...document.querySelectorAll('#code li>*')].filter(q => q.getBoundingClientRect().right > R).map(q => AK.pruef().band + '.' + (AK.pruef().nr + 1) + ' ' + q.textContent) })) }
      t.eq(raus, [], `${w} px: jede Codezeile passt samt Wert ins Bild`); await c.close(); }

    // ---------- Neue Fassung der Seite, während sie offen ist ----------
    { const { c, page } = await L.ctx(b, L.D_VP); t.watch(page, 'weiter an derselben Stelle');
      await page.addInitScript(() => { window.claude = { hot: { snapshot: f => { window.MERKE = f }, ready: f => f(JSON.parse(sessionStorage.getItem('stand') || '{}')) } } });
      const nochmal = async () => { await page.evaluate(() => sessionStorage.setItem('stand', JSON.stringify(MERKE()))); await page.reload(); await page.waitForFunction(() => document.documentElement.dataset.bereit) };
      await oeffne(page, '#karussell-1'); await page.click('#rec'); await page.click('#karten [data-dreh="1"]'); const s1 = await stand(page); await nochmal(); const s2 = await stand(page);
      t.ok(s2.modus === 'aufnahme' && s2.text === s1.text && await page.evaluate(() => document.querySelectorAll('.stelle').length > 1), 'ein geänderter Code überlebt eine neue Fassung der Seite', s2);
      await page.click('[data-was="original"]'); await tippe(page, false); await nochmal(); t.ok((await stand(page)).modus === 'falsch' && await page.evaluate(() => !!document.querySelector('#karten [data-tipp]') && !document.querySelector('#motte').hidden), 'ein beantworteter Zettel auch'); await c.close(); }

  })(), (async () => {
    // ---------- Breiten ----------
    for (const w of [320, 360, 701, 820, 1081, 1280, 1920]) { const { c, page } = await L.ctx(b, { width: w, height: 800 }); t.watch(page, w + ' px'); const zu = [];
      for (const h of ['#weiche-3', '#waffeleisen-4']) { await oeffne(page, h); await page.click('#rec'); zu.push(...await page.evaluate(() => {
        const B = document.documentElement.clientWidth, a = []; if (document.documentElement.scrollWidth > B) a.push('Seite zu breit')
        for (const q of document.querySelectorAll('.front button,.karte,.register button,.stapel button,.knopf,.schlicht,#code li,.unter span,h1,h2,h3')) { const r = q.getBoundingClientRect(); if (r.width && (r.left < -1 || r.right > B + 1)) a.push(q.id || q.className || q.textContent.slice(0, 30)) }
        const G = document.querySelector('.geraet').getBoundingClientRect(); for (const q of document.querySelectorAll('.front>*,#code li')) { const r = q.getBoundingClientRect(); if (r.width && r.right > G.right) a.push('ragt aus dem Gerät: ' + (q.id || q.className || q.textContent)) }
        return a })) }
      t.eq(zu, [], `${w} px: nichts ragt heraus`); await c.close(); }

    // ---------- Reduzierte Bewegung ----------
    { const { c, page } = await L.ctx(b, L.D_VP, null, { reducedMotion: 'reduce' }); t.watch(page, 'reduziert'); await oeffne(page, '#schublade-3'); await tippe(page, false);
      t.ok(await page.evaluate(() => document.querySelector('#motte').className === 'motte sitzt' && !document.querySelector('#motte').getAnimations().length), 'reduzierte Bewegung: die Motte sitzt sofort'); await page.click('#spulen'); t.eq((await stand(page)).x, 0, 'Zurückspulen springt sofort'); await c.close(); }
  })(), (async () => {
    // ---------- Ohne WebGL (eigener Browser) ----------
    { const { c, page } = await L.ctx(b2, L.D_VP); t.watch(page, 'ohne WebGL'); await oeffne(page, '#schublade-2'); t.ok(!(await stand(page)).bild, 'ohne WebGL startet die Seite trotzdem');
      t.ok(await tippe(page, true) && /folge/.test(await text(page, '#flach')), 'statt des Modells stehen Name und Wert im Bild', await text(page, '#flach')); await c.close(); }

    // ---------- Niedrige Fenster: Frage und Antworten ohne Scrollen, Untertitel verdecken keinen Code (alle Abende, alle Schritte) ----------
    for (const [w, h] of [[1200, 610], [1440, 730], [1024, 640], [701, 700]]) { const { c, page } = await L.ctx(b2, { width: w, height: h }, null, { reducedMotion: 'reduce' }); t.watch(page, `${w} × ${h}`); await oeffne(page, '#weiche-2');
      const e = await page.evaluate(async () => { const unten = q => document.querySelector(q).getBoundingClientRect().bottom, frei = [unten('#text h2'), unten('#karten')].map(v => Math.round(innerHeight - v)), q = document.querySelector('#regler'), zu = [];
        for (let n = 0; n < 20; n++) { document.querySelectorAll('#seiten button')[n].click(); const N = AK.pruef().schritte
          for (let i = 0; i <= N; i++) { if (i) { q.value = i - .02; q.dispatchEvent(new Event('input')) } await new Promise(f => requestAnimationFrame(f))
            const u = document.querySelector('#unter span').getBoundingClientRect(), code = Math.max(...[...document.querySelectorAll('#code li>*')].map(k => k.getBoundingClientRect()).filter(r => r.width && r.left < u.right && r.right > u.left).map(r => r.bottom)); if (code > u.top + 1) zu.push(`${AK.pruef().band}.${AK.pruef().nr + 1}/${i}`) } }
        return { frei, zu } });
      t.ok(e.frei.every(v => v >= 0), `${w} × ${h}: Frage und Antworten sind ohne Scrollen zu sehen`, e.frei); t.eq(e.zu, [], `${w} × ${h}: Untertitel verdecken nie den Code`); await c.close(); }
  })()]);
  } finally { await b.close().catch(() => {}); await b2.close().catch(() => {}); }
});
