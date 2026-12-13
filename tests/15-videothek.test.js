// Videothek: flache Regalwand (immer) und 3D-Regalwand (wenn der Browser WebGL kann)
// Regale (eure Listen, Gesehen, Gänge nach Genre), Hülle nehmen, Aktionen, umdrehen, zurückstellen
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
    await page.evaluate(() => vt3Go('Gesehen')); await page.waitForTimeout(1500);
    const hit = await page.evaluate(() => { const S = VT3.s, r = S.cv.getBoundingClientRect(), top = document.querySelector('#vt .vt-top').getBoundingClientRect().bottom; for (const o of S.built.values()) for (const m of o.meshes) if (!m.userData.face) for (let i = 1; i < m.userData.boxes.length; i++) { const bx = m.userData.boxes[i], v = new THREE.Vector3(bx.x, bx.y, bx.z + .06).project(S.cam), x = r.left + (v.x + 1) / 2 * r.width, y = r.top + (1 - v.y) / 2 * r.height; if (x > r.left + 30 && x < r.right - 420 && y > top + 30 && y < r.bottom - 60) return { x, y, id: m.userData.ids[i] } } return null });
    t.ok(!!hit, 'Hülle im Gang „Gesehen“ sichtbar');
    if (hit) { await page.mouse.click(hit.x, hit.y); await page.waitForTimeout(1800);
      t.ok(await page.evaluate(id => !!VT3.s.held && vt.held && vt.held.id === id, hit.id), '3D: Klick nimmt die Hülle in die Hand');
      await page.click('#vt [data-vtf]'); await page.waitForTimeout(900);
      t.ok(await page.evaluate(() => Math.abs(Math.cos(VT3.s.held.ry)) > .9 && Math.cos(VT3.s.held.ry) < 0), '3D: Umdrehen zeigt die Rückseite');
      await page.keyboard.press('Escape'); await page.waitForTimeout(1200);
      t.ok(await page.evaluate(() => !VT3.s.held && !vt.held), '3D: Escape stellt zurück') }
    await page.click('#vt [data-vtm]'); await page.waitForTimeout(800);
    t.ok(await page.evaluate(() => vt.mode === 'dom' && !VT3.on && document.querySelectorAll('#vt .vt-sh').length > 5), 'Schalter wechselt zur flachen Regalwand');
    await c.close();
  } finally { await b3.close() }
});
