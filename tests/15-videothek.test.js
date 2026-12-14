// Videothek: flache Regalwand (immer) und 3D-Regalwand (wenn der Browser WebGL kann)
// Regale (eure Listen, Gesehen, Gänge nach Genre), Hülle nehmen, Aktionen, umdrehen, zurückstellen,
// Suche, Lichtkegel-Filter, Tastatur; in 3D außerdem Theke mit Deko, Kassette einlegen, Gang-Übersicht und „Betreten“
// v3: Schatten und Leuchten je nach Grafik-Stufe, Ansicht-Menü (Licht Tag/Nacht, VHS-Filter), Popcorn, Ventilatoren, abgegriffene Hüllen
const L = require('./lib.js');
const { chromium } = require('playwright');
const GL_ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
L.run('15 Videothek', async (b, t) => {
  const dump = await L.makeData(b);
  // ---------- flach (2D) ----------
  { const { c, page } = await L.ctx(b, L.M_VP, Object.assign({}, dump, { 'anime-theme-v1': 'light', 'wl-howto-hide': '1', 'wl-vt-mode': '2d' })); t.watch(page, '2D');
    await page.goto(L.BASE); await page.waitForTimeout(1500); await page.evaluate(L.QUIET); await page.addStyleTag({ content: L.HIDE });
    await page.evaluate(() => { topTab = 'film'; S = ST.film; render() });
    await page.click('#vtb'); await page.waitForTimeout(900);
    const w = await page.evaluate(() => ({ open: !$('vt').hidden, mode: vt.mode, lists: document.querySelectorAll('#vt .vt-sh.face').length, aisles: [...document.querySelectorAll('#vt .vt-aisle')].map(a => a.dataset.aisle) }));
    t.ok(w.open && w.mode === 'dom', 'Videothek öffnet sich (2D)', w);
    t.eq(w.lists, 3, 'drei Listen-Regale mit Cover nach vorn');
    t.ok(w.aisles.includes('Eure Listen') && w.aisles.includes('Gesehen') && w.aisles.length >= 6, 'Gänge: Listen, Gesehen und Genres', w.aisles.join(', '));
    // Gang „Horror“ anspringen und eine Hülle nehmen
    await page.click('#vt .vt-na[data-vta="Horror"]'); await page.waitForTimeout(1200);
    await page.waitForFunction(() => { const a = [...document.querySelectorAll('#vt .vt-aisle')].find(x => x.dataset.aisle === 'Horror'); return a && a.nextElementSibling.querySelector('.vt-sp') }, null, { timeout: 10000 }).catch(() => {});
    const id = await page.evaluate(() => { const a = [...document.querySelectorAll('#vt .vt-aisle')].find(x => x.dataset.aisle === 'Horror'); const sp = a.nextElementSibling.querySelector('.vt-sp'); sp.scrollIntoView({ block: 'center' }); return sp.dataset.vtp });
    t.ok(!!id, 'Horror-Gang hat Rücken im Regal'); await page.waitForTimeout(400);
    { const r = await page.evaluate(id => { const e = document.querySelector(`#vt .vt-sp[data-vtp="${id}"]`).getBoundingClientRect(); return { x: e.left + e.width / 2, y: e.top + e.height / 2 } }, id); await page.mouse.click(r.x, r.y) } await page.waitForTimeout(1000);
    t.ok(await page.evaluate(id => vt.held && vt.held.id === id && !!document.querySelector('#vt .vt-pn h3') && document.querySelector('#vt .vt-sp.vt-out') !== null, id), 'Hülle in der Hand, Lücke im Regal');
    await page.click('#vt [data-vtn]'); await page.waitForTimeout(500);
    t.ok(await page.evaluate(id => (mvTonight() || {}).id === id, id), '„Für heute Abend“ setzt den Titel');
    await page.click(`#vt [data-vtl="both"]`); await page.waitForTimeout(700);
    t.ok(await page.evaluate(id => swapId === id || ST.film.lists.both.list.includes(id), id), '„Auf die gemeinsame Liste“ stellt ein bzw. fragt nach dem Tausch');
    await page.evaluate(() => { swapId = null; render() }); await page.waitForTimeout(300);
    await page.click('#vt [data-vtf]'); await page.waitForTimeout(800);
    await page.click('#vt .vt-b.main'); await page.waitForTimeout(1000);
    t.ok(await page.evaluate(() => !vt.held && !document.querySelector('#vt .vt-out')), 'zurückgestellt');
    // Suche: Titel tippen, Enter → Regal anspringen und Hülle nehmen
    await page.click('#vt .vt-qb'); await page.fill('#vt .vt-q', 'shin'); await page.waitForTimeout(300);
    const qn = await page.evaluate(() => document.querySelectorAll('#vt .vt-qr [role=option]').length);
    t.ok(qn > 0 && await page.evaluate(() => document.querySelector('#vt .vt-q').getAttribute('aria-expanded') === 'true'), 'Suche zeigt Treffer als Liste', qn);
    const want = await page.evaluate(() => vt.qres[0]); await page.keyboard.press('Enter'); await page.waitForTimeout(1600);
    t.ok(await page.evaluate(id => vt.held && vt.held.id === id, want), 'Enter springt hin und nimmt die Hülle');
    await page.keyboard.press('Escape'); await page.waitForTimeout(800);
    t.ok(await page.evaluate(() => !vt.held && !vt.qo && !!vt), 'Escape stellt zurück, Suche zu, Videothek bleibt offen');
    // Lichtkegel: „Unter 100 Min.“ dunkelt alles andere ab
    await page.click('#vt [data-vtfl="short"]'); await page.waitForTimeout(600);
    const f = await page.evaluate(() => ({ on: vt.f.short, dim: document.querySelectorAll('#vt .vt-d0').length, all: document.querySelectorAll('#vt [data-vtp]').length, cnt: document.querySelector('#vt .vt-fcnt').textContent }));
    t.ok(f.on && f.dim > 0 && f.dim < f.all && /Treffer/.test(f.cnt), 'Filter „Unter 100 Min.“ dunkelt Unpassendes ab', f);
    await page.click('#vt [data-vtfl="short"]'); await page.waitForTimeout(300);
    t.eq(await page.evaluate(() => document.querySelectorAll('#vt .vt-d0').length), 0, 'Filter aus: alles wieder hell');
    // Tastatur: Pfeile wandern von Hülle zu Hülle
    await page.focus('#vt .vt-row [data-vtp]'); const k0 = await page.evaluate(() => document.activeElement.dataset.vtp); await page.keyboard.press('ArrowRight');
    t.ok(await page.evaluate(k0 => document.activeElement.dataset.vtp && document.activeElement.dataset.vtp !== k0, k0), 'Pfeil rechts: nächste Hülle hat den Fokus');
    await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    t.ok(await page.evaluate(() => !vt && $('vt').hidden), 'Escape schließt die Videothek');
    await c.close(); }
  // ---------- 3D (nur mit WebGL) ----------
  const b3 = await chromium.launch({ args: GL_ARGS });
  try {
    const { c, page } = await L.ctx(b3, L.D_VP, Object.assign({}, dump, { 'anime-theme-v1': 'dark', 'wl-howto-hide': '1' })); t.watch(page, '3D');
    await page.goto(L.BASE); await page.waitForTimeout(1500); await page.evaluate(L.QUIET); await page.addStyleTag({ content: L.HIDE });
    await page.evaluate(() => { topTab = 'film'; S = ST.film; render() });
    await page.click('#vtb'); await page.waitForTimeout(800);
    if (await page.evaluate(() => vt.mode) !== '3d') { console.log('  (kein WebGL in diesem Browser – 3D-Teil übersprungen)'); await c.close(); return }
    const on = await page.waitForFunction(() => VT3.on && VT3.s.built.size > 0, null, { timeout: 30000 }).then(() => true, () => false);
    t.ok(on, '3D-Regalwand startet');
    t.ok(await page.evaluate(() => VT3.s.bays.length >= 6 && VT3.s.bays[0].aisle === 'Eure Listen'), 'Regale stehen in der richtigen Reihenfolge');
    const until = (f, a, ms) => page.waitForFunction(f, a, { timeout: ms || 20000 }).then(() => true, () => false);   // langsame Rechner: auf den Zustand warten statt feste Zeiten
    const fx = await page.evaluate(() => { const S = VT3.s; return { fx: S.fx, shadow: S.r.shadowMap.enabled && S.key.castShadow, bloom: !!(S.comp && S.bloom && S.bloom.enabled), glows: S.glows.size } });
    t.ok(fx.fx === 'hoch' && fx.shadow && fx.bloom && fx.glows > 3, 'Grafik „Hoch“ am PC: echte Schatten und Leuchten', fx);
    await page.evaluate(() => vt3Go('Gesehen')); await page.waitForTimeout(300); await until(() => !VT3.s.anim.length && !VT3.s.paint.length);
    const hit = await page.evaluate(() => { const S = VT3.s, r = S.cv.getBoundingClientRect(), top = document.querySelector('#vt .vt-top').getBoundingClientRect().bottom; for (const o of S.built.values()) for (const m of o.meshes) if (!m.userData.face) for (let i = 1; i < m.userData.boxes.length; i++) { const bx = m.userData.boxes[i], v = new THREE.Vector3(bx.x, bx.y, bx.z + .06).applyMatrix4(m.matrixWorld).project(S.cam), x = r.left + (v.x + 1) / 2 * r.width, y = r.top + (1 - v.y) / 2 * r.height; if (x > r.left + 30 && x < r.right - 420 && y > top + 30 && y < r.bottom - 60) return { x, y, id: m.userData.ids[i] } } return null });
    t.ok(!!hit, 'Hülle im Gang „Gesehen“ sichtbar');
    if (hit) t.ok(await page.evaluate(id => vtWear(id) > 0, hit.id), 'Gesehene Filme haben abgegriffene Hüllen', hit.id);
    if (hit) { await page.mouse.click(hit.x, hit.y);
      t.ok(await until(id => !!VT3.s.held && VT3.s.held.free && vt.held && vt.held.id === id, hit.id), '3D: Klick nimmt die Hülle in die Hand');
      await page.click('#vt [data-vtf]');
      t.ok(await until(() => Math.cos(VT3.s.held.ry) < -.9 && !VT3.s.anim.length), '3D: Umdrehen zeigt die Rückseite');
      await page.keyboard.press('Escape');
      t.ok(await until(() => !VT3.s.held && !vt.held), '3D: Escape stellt zurück') }
    // Theke: Fernseher, Popcorn-Maschine und Aufsteller „Film des Monats“ (Modelle aus assets/)
    const deco = await page.waitForFunction(() => { const D = VT3.s.deco; return D && D.scr && D.items.some(i => i.o.children.some(k => k.isMesh && k.geometry.attributes.position.count > 1000 && k.material.map && k !== D.scr)) && D.fdm }, null, { timeout: 20000 }).then(() => true, () => false);
    t.ok(deco, 'Theke: Fernseher, Popcorn-Maschine und Film des Monats stehen');
    await page.evaluate(() => vt3Go('Theke')); await until(() => !VT3.s.anim.length && !!VT3.s.deco.pop);
    const pop0 = await page.evaluate(() => VT3.s.deco.pop.P.map(k => k.st + ':' + k.y.toFixed(3)).join());
    t.ok(await until(p0 => VT3.s.deco.pop.P.map(k => k.st + ':' + k.y.toFixed(3)).join() !== p0, pop0, 10000), 'Theke: Popcorn hüpft in der Maschine');
    // Ansicht-Menü: Licht, Grafik, VHS-Filter
    await page.click('#vt [data-vtopt]');
    t.ok(await until(() => { const p = document.querySelector('#vt .vt-optp'); return !!p && !p.hidden && p.getBoundingClientRect().height > 50 }), 'Ansicht-Menü öffnet sich');
    const h0 = await page.evaluate(() => { vtOptSet('licht', 'abend'); vt3Mood(VT3.s, true); return VT3.s.hemi.intensity });
    await page.click('#vt .vt-optp [data-vto="licht|nacht"]');
    t.ok(await until(h0 => VT3.s.mood === 'nacht' && VT3.s.hemi.intensity < h0 * .8 && localStorage.getItem('wl-vt-licht') === 'nacht', h0), 'Licht „Nacht“ dimmt den Laden');
    await page.click('#vt .vt-optp [data-vto="licht|tag"]');
    t.ok(await until(h0 => VT3.s.mood === 'tag' && VT3.s.hemi.intensity > h0, h0), 'Licht „Tag“ macht es heller');
    await page.click('#vt .vt-optp [data-vto^="vhs"]');
    t.ok(await until(() => VT3.s.vhs && VT3.s.vhsP && VT3.s.vhsP.enabled && VT3.s.box.classList.contains('vhs') && !document.querySelector('#vt .vt-osd').hidden && /\d\d:\d\d/.test(document.querySelector('#vt .vt-osd').textContent)), 'VHS-Filter mit Camcorder-Datum');
    await page.click('#vt .vt-optp [data-vto="fx|sparsam"]');
    t.ok(await until(() => VT3.s.fx === 'sparsam' && !VT3.s.r.shadowMap.enabled && !(VT3.s.bloom && VT3.s.bloom.enabled)), 'Grafik „Sparsam“: ohne Schatten und Leuchten');
    // Bedienung ab hier mit „Mittel“ (Voreinstellung am Handy): echte Schatten kosten in Software-WebGL viel Zeit pro Bild, Leuchten und Bewegung bleiben an
    await page.click('#vt .vt-optp [data-vto^="vhs"]'); await page.click('#vt .vt-optp [data-vto="fx|mittel"]'); await page.click('#vt .vt-optp [data-vto="licht|auto"]');
    await until(() => VT3.s.fx === 'mittel' && !VT3.s.vhs && !VT3.s.r.shadowMap.enabled && !!(VT3.s.bloom && VT3.s.bloom.enabled));
    await page.keyboard.press('Escape');
    t.ok(await until(() => document.querySelector('#vt .vt-optp').hidden && VT3.on && document.activeElement && document.activeElement.hasAttribute('data-vtopt')), 'Escape schließt nur das Menü');
    // Suche in 3D: Kamera fliegt hin und nimmt die Hülle heraus
    const sid = await page.evaluate(() => { const s = vt.shelves.find(s => s.aisle === 'Horror'); return s.ids[1] });
    await page.click('#vt .vt-qb'); await page.fill('#vt .vt-q', await page.evaluate(id => M[id].name, sid)); await page.waitForTimeout(300);
    await page.evaluate(id => { const i = vt.qres.indexOf(id); if (i > 0) vtQMark(i) }, sid); await page.keyboard.press('Enter');
    const got = await page.waitForFunction(id => VT3.s.held && VT3.s.held.free && vt.held && vt.held.id === id, sid, { timeout: 20000 }).then(() => true, () => false);
    t.ok(got, '3D-Suche: Kamera fliegt hin, Hülle in der Hand');
    // Kassette herausnehmen und einlegen → „heute Abend“ und Fernseher zeigt den Film
    await page.click('#vt [data-vtc="aus"]');
    t.ok(await page.waitForFunction(() => VT3.s.held.tape && VT3.s.held.tape.out && !VT3.s.held.tape.busy && !!document.querySelector('#vt [data-vtc="ein"]'), null, { timeout: 10000 }).then(() => true, () => false), 'Kassette gleitet aus der Hülle, „Einlegen“ erscheint');
    await page.click('#vt [data-vtc="ein"]');
    // braucht rund sechs gezeichnete Bilder; Software-WebGL auf dem Prüfrechner schafft hier zum Teil nur eins alle 4 s
    const tn = await page.waitForFunction(id => (mvTonight() || {}).id === id && VT3.s.deco.tvId === id && VT3.s.held && !VT3.s.held.tape.out && !VT3.s.held.tape.busy && !!document.querySelector('#vt [data-vtc="aus"]'), sid, { timeout: 60000 }).then(() => true, () => false);
    t.ok(tn, 'Einlegen: läuft heute Abend, Fernseher zeigt ihn, Kassette zurück in der Hülle', tn ? '' : await page.evaluate(id => { const S = VT3.s, H = S.held, tp = H && H.tape; return JSON.stringify({ tonight: (mvTonight() || {}).id === id, tv: S.deco.tvId === id, held: !!H, out: tp && tp.out, busy: tp && tp.busy, aus: !!document.querySelector('#vt [data-vtc="aus"]'), anim: S.anim.length, paint: S.paint.length, bildMs: Math.round(S.fc || 0) }) }, sid));
    await page.keyboard.press('Escape'); await until(() => !VT3.s.held && !vt.held);
    // Lichtkegel in 3D: Farben der unpassenden Hüllen werden dunkel
    await page.click('#vt [data-vtfl="short"]'); await page.waitForTimeout(600);
    const dim3 = await page.evaluate(() => { let lo = 0, hi = 0; for (const o of VT3.s.built.values()) for (const m of o.meshes) { const C = m.geometry.attributes.color; for (let i = 0; i < m.userData.ids.length; i++) C.array[i * 72] < .5 ? lo++ : hi++ } return { lo, hi } });
    t.ok(dim3.lo > 0, '3D-Filter dunkelt unpassende Hüllen ab', dim3);
    await page.click('#vt [data-vtfl="short"]'); await page.waitForTimeout(300);
    // Gang-Übersicht: Tippen springt dorthin
    const x0 = await page.evaluate(() => VT3.s.x), mb = await page.locator('#vt .vt-map').boundingBox();
    await page.mouse.click(mb.x + mb.width * .85, mb.y + mb.height / 2);
    t.ok(await until(x0 => VT3.s.x > x0 + 5 && /Gang/.test(document.querySelector('#vt .vt-map').getAttribute('aria-valuetext') || ''), x0), 'Gang-Übersicht: Tippen springt weiter nach hinten');
    await until(() => !VT3.s.anim.length);
    // Tastatur: Pfeile setzen den Cursor, Enter nimmt die Hülle
    await page.focus('#vt canvas.vt-cv'); await page.keyboard.press('ArrowRight'); await until(() => VT3.s.cur && VT3.s.cur.mesh && !VT3.s.anim.length);
    const cur = await page.evaluate(() => VT3.s.cur && vt.shelves[VT3.s.bays[VT3.s.cur.b].boards[VT3.s.cur.j].si].ids[VT3.s.bays[VT3.s.cur.b].boards[VT3.s.cur.j].off + VT3.s.cur.i]);
    t.ok(!!cur && await page.evaluate(() => document.querySelector('#vt .vt-live').textContent.length > 3), 'Pfeiltaste: Cursor auf einer Hülle, Ansage für Screenreader');
    await page.keyboard.press('Enter');
    const took = await page.waitForFunction(id => vt.held && vt.held.id === id && VT3.s.held && VT3.s.held.free, cur, { timeout: 20000 }).then(() => true, () => false);   // langsame Rechner
    t.ok(took, 'Enter nimmt die markierte Hülle');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !vt.held && !VT3.s.held, null, { timeout: 20000 }).catch(() => {});
    // Betreten: Gang mit Laufen, Suche dort, Escape zurück an die Wand
    await page.click('#vt [data-vtwalk]');
    t.ok(await until(() => VT3.s.walk && $('vt').classList.contains('walk') && !!VT3.s.walkG && VT3.s.built.size > 0), '„Betreten“: begehbare Videothek');
    const p0 = await page.evaluate(() => ({ ...VT3.s.p })); await page.focus('#vt canvas.vt-cv'); await page.keyboard.down('w');
    const ran = await page.waitForFunction(p0 => Math.hypot(VT3.s.p.x - p0.x, VT3.s.p.z - p0.z) > .1, p0, { timeout: 8000 }).then(() => true, () => false);   // langsame Rechner: wenige Bilder pro Sekunde
    await page.keyboard.up('w'); await page.waitForTimeout(300);
    t.ok(ran, 'W läuft vorwärts');
    const fan0 = await page.evaluate(() => VT3.s.fans.length ? VT3.s.fans[0].rotation.y : null);
    t.ok(fan0 !== null && await until(r0 => VT3.s.fans[0].rotation.y !== r0, fan0, 10000), 'Ventilatoren an der Decke drehen sich');
    await page.evaluate(id => vt3Find(id), sid);
    t.ok(await page.waitForFunction(id => VT3.s.held && vt.held && vt.held.id === id, sid, { timeout: 15000 }).then(() => true, () => false), 'im Gang: Suche läuft hin und nimmt die Hülle');
    await until(() => VT3.s.held && VT3.s.held.free); await page.keyboard.press('Escape'); await until(() => !VT3.s.held && !vt.held); await page.keyboard.press('Escape');
    t.ok(await until(() => !VT3.s.walk && !VT3.s.held), 'Escape: erst zurückstellen, dann zurück an die Regalwand');
    await page.click('#vt .vt-mode');
    t.ok(await until(() => vt.mode === 'dom' && !VT3.on && document.querySelectorAll('#vt .vt-sh').length > 5), 'Schalter wechselt zur flachen Regalwand');
    await c.close();
  } finally { await b3.close() }
});
