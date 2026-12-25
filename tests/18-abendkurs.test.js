// Abendkurs (abendkurs.html): Programmieren lernen auf fünf Kassetten.
// Rechnet der Rekorder wie echtes JavaScript? Tippen (richtig, falsch, gar nicht), Überspielen, alle 20 Abende am Stück,
// Fortschritt nach dem Neuladen. Handy, Tastatur und Breiten prüft 19-abendkurs-geraete.
const L = require('./lib.js'), path = require('path');
const { chromium } = require('playwright'), { spawnSync } = require('child_process');
const { GL_ARGS, oeffne, stand, modus, vorspulen, karte, tippe, text } = require('./abendkurs-helfer.js');

L.run('18 Abendkurs', async (b0, t) => {
  const k = spawnSync(process.execPath, [path.join(__dirname, '../werkzeug/abendkurs/pruefe-kurs.js')], { encoding: 'utf8' });
  t.ok(k.status === 0 && /80 Fassungen geprüft, 0 Fehler/.test(k.stdout), 'alle 80 Fassungen und 3000 überspielte rechnen wie echtes JavaScript', (k.stdout + k.stderr).slice(-400));

  const b = await chromium.launch({ args: GL_ARGS });
  // Zwei Bahnen nebeneinander, sonst dauert es mit Software-WebGL zu lange. Jede Prüfung hat ihr eigenes Fenster.
  try { await Promise.all([(async () => {
    // ---------- Desktop: ein Abend von der Frage bis zum Merksatz ----------
    { const { c, page } = await L.ctx(b, L.D_VP); t.watch(page, 'Desktop');
      const fremd = []; page.on('request', r => { if (!r.url().startsWith('http://localhost')) fremd.push(r.url()) });
      await oeffne(page);
      let s = await stand(page); t.ok(s.modus === 'frage' && s.band === 0 && s.nr === 0 && s.bild, 'startet mit Band 0, Abend 1, und die 3D-Bühne läuft', s);
      t.ok(/#schublade-1$/.test(page.url()), 'Adresse nennt Band und Abend');
      await page.click(`#karten .karte >> nth=${await karte(page, true)}`);
      t.ok((await stand(page)).laeuft && await page.evaluate(() => document.querySelectorAll('#karten .karte:disabled').length === 4), 'nach dem Tipp läuft das Band, und die Karten sind gesperrt');
      await vorspulen(page); await page.click('#play');
      t.ok(await modus(page, 'richtig'), 'richtiger Tipp');
      t.ok(await page.evaluate(() => document.querySelector('#stempel').classList.contains('da') && document.activeElement.id === 'abendtitel'), 'Stempel „Stimmt“, und der Fokus liegt beim Ergebnis');
      t.ok(/^1 von 20/.test(await text(page, '#punkte')) && await page.evaluate(() => document.querySelectorAll('#seiten [data-stand="2"] + p').length === 1), 'zählt als geschafft, und der Merksatz steht im Heft');
      await page.click('[data-was="weiter"]'); s = await stand(page); t.ok(s.nr === 1 && s.modus === 'frage', 'weiter zu Abend 2');
      // Falscher Tipp: Motte, Erklärung, andere Zahlen
      const alt = s.text; t.ok(await tippe(page, false), 'falscher Tipp');
      t.ok(await page.evaluate(() => !document.querySelector('#motte').hidden && document.querySelectorAll('#code .falsch').length === 1 && !document.querySelector('#stempel').classList.contains('da')), 'die Motte sitzt an der Zeile, um die es geht');
      t.ok(/^1 von 20/.test(await text(page, '#punkte')), 'ein falscher Tipp zählt nicht als geschafft');
      await page.click('#karten [data-richtig]'); t.ok(await page.evaluate(() => document.querySelector('#karten [data-richtig]').getAttribute('aria-expanded') === 'true'), 'jede Karte erklärt sich auf Antippen');
      await page.click('[data-was="andere"]'); s = await stand(page); t.ok(s.text !== alt && s.modus === 'frage' && await page.evaluate(() => document.querySelector('#motte').hidden), 'neuer Versuch mit anderen Zahlen');
      t.ok(await tippe(page, true) && /^2 von 20/.test(await text(page, '#punkte')), 'der neue Versuch zählt');
      // Ohne Tipp abspielen
      await page.click('#register button >> nth=2'); await vorspulen(page); await page.click('#play');
      t.ok(await modus(page, 'gesehen') && /^2 von 20/.test(await text(page, '#punkte')), 'nur zuschauen zählt halb');
      // Schritt vor und zurück
      await page.click('#register button >> nth=0'); await page.click('#vor'); await page.waitForFunction(() => { const p = AK.pruef(); return !p.laeuft && p.i === 0 && p.x > .99 }, null, { timeout: 15000 });
      await page.click('#vor'); await page.waitForFunction(() => { const p = AK.pruef(); return !p.laeuft && p.i === 1 && p.x > 1.99 }, null, { timeout: 15000 });
      await page.click('#zurueck'); await page.waitForFunction(() => { const p = AK.pruef(); return !p.spult && p.i === 0 }, null, { timeout: 5000 });
      t.ok(true, 'Schritt vor und Schritt zurück halten an der richtigen Stelle');
      await page.click('#huelle'); t.ok(await page.evaluate(() => document.querySelector('#huelle').getAttribute('aria-pressed') === 'true' && document.querySelectorAll('#hinten li').length === 4), 'die Hülle lässt sich umdrehen, hinten stehen die vier Abende');
      await page.click('#ton'); t.ok(await page.evaluate(() => document.querySelector('#ton').getAttribute('aria-pressed') === 'true' && JSON.parse(localStorage.abendkurs).ton === true), 'Ton lässt sich einschalten und wird gemerkt');
      // Neu laden
      await page.click('#stapel button >> nth=2'); await page.click('#register button >> nth=1'); await page.reload(); await page.waitForFunction(() => document.documentElement.dataset.bereit);
      s = await stand(page); t.ok(s.band === 2 && s.nr === 1 && /^2 von 20/.test(await text(page, '#punkte')), 'nach dem Neuladen sind Band, Abend und Fortschritt noch da', s);
      t.eq(fremd, [], 'keine Anfragen an fremde Server');
      await t.shot(page, 'desktop'); await c.close(); }

  })(), (async () => {
    // ---------- Überspielen ----------
    { const { c, page } = await L.ctx(b, L.D_VP); t.watch(page, 'Überspielen');
      await oeffne(page, '#karussell-2'); const vorher = await stand(page);
      await page.click('#rec'); t.ok(await modus(page, 'aufnahme') && await page.evaluate(() => document.querySelectorAll('#code .stelle').length >= 3), 'REC macht Zahlen und Zeichen änderbar');
      await page.evaluate(() => [...document.querySelectorAll('#code .stelle')].find(q => q.textContent === '<=').click()); await page.click('#karten [data-op="<"]');
      await page.click('#code .stelle >> nth=0'); for (let i = 0; i < 3; i++) await page.click('#karten [data-dreh="1"]');
      const neu = (await stand(page)).text, echt = new Function(neu + '\nreturn summe')();
      t.ok(neu !== vorher.text && /i < /.test(neu), 'Zeichen und Zahl sind im Code geändert', neu);
      await page.click('[data-was="probe"]'); await vorspulen(page); await page.click('#play');
      t.ok(await modus(page, 'eigen') && (await stand(page)).wert === echt && new RegExp(`die ${echt}\\.`).test(await text(page, '#text h2')), `eigene Fassung ergibt ${echt} wie in echtem JavaScript`);
      await page.click('[data-was="original"]'); const s = await stand(page); t.ok(s.text === vorher.text && s.modus === 'frage' && /^0 von 20/.test(await text(page, '#punkte')), 'Original zurückgeholt, eigene Fassungen ändern den Fortschritt nicht');
      // Endlosschleife: x wird nie größer als 99
      await page.click('#rec'); await page.evaluate(() => [...document.querySelectorAll('#code .stelle')].find(q => q.textContent === '<=').click()); await page.click('#karten [data-op=">="]');
      await page.evaluate(() => { const q = [...document.querySelectorAll('#code .stelle')].filter(q => /^\d+$/.test(q.textContent)); q[2].click() }); for (let i = 0; i < 4; i++) await page.click('#karten [data-dreh="-1"]');
      await page.click('[data-was="probe"]'); await vorspulen(page); await page.click('#play'); t.ok(await modus(page, 'eigen') && /hört nie auf/.test(await text(page, '#text h2')), 'eine Endlosschleife hält an und wird erklärt', await stand(page));
      // Hausnummern bleiben im Haus
      await page.evaluate(() => { location.hash = '#aufzug-1' }); await page.waitForFunction(() => AK.pruef().band === 4); await page.click('#rec');
      await page.evaluate(() => { const q = [...document.querySelectorAll('#code .stelle')]; q[q.length - 1].click() }); for (let i = 0; i < 9; i++) await page.click('#karten [data-dreh="1"]');
      t.ok(/haus\[5\]/.test((await stand(page)).text), 'Stockwerke gehen nur bis 5'); await page.click('[data-was="probe"]'); await vorspulen(page); await page.click('#play');
      t.ok(await modus(page, 'eigen') && /undefined/.test(await text(page, '#text h2')), 'leeres Stockwerk ergibt undefined');
      await c.close(); }

    // ---------- Alle 20 Abende am Stück ----------
    { const { c, page } = await L.ctx(b, { width: 1000, height: 760 }); t.watch(page, 'alle Abende'); await oeffne(page); const weg = [];
      for (let i = 0; i < 20; i++) { const s = await stand(page); if (await tippe(page, true)) weg.push(`${s.band}.${s.nr + 1}`); if (i < 19) await page.click('[data-was="weiter"]') }
      t.eq(weg, [0, 1, 2, 3, 4].flatMap(x => [1, 2, 3, 4].map(y => `${x}.${y}`)), 'alle 20 Abende lassen sich nacheinander lösen');
      t.ok(/^20 von 20/.test(await text(page, '#punkte')) && await page.evaluate(() => document.querySelectorAll('#seiten p:not(.katze)').length === 20 && !document.querySelector('#sticker').hidden && !document.querySelector('[data-was="weiter"]')), 'danach: 20 von 20, volles Heft, Aufkleber, Schlusswort');
      page.on('dialog', d => d.dismiss()); await page.click('#vergessen'); t.ok(/^20 von 20/.test(await text(page, '#punkte')), 'Löschen fragt erst nach'); await page.click('#vergessen'); t.ok(/^0 von 20/.test(await text(page, '#punkte')), 'zweites Antippen löscht den Fortschritt');
      await c.close(); }

  })()]);
  } finally { await b.close().catch(() => {}); }
});
