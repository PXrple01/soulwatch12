// Gemeinsame Handgriffe für die beiden Abendkurs-Tests (18 und 19)
const L = require('./lib.js');
const GL_ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const URL = L.BASE.replace(/index\.html$/, 'abendkurs.html');

const oeffne = async (page, hash = '') => { await page.goto(URL + hash); await page.waitForFunction(() => document.documentElement.dataset.bereit, null, { timeout: 20000 }) };
const stand = page => page.evaluate(() => AK.pruef());
const modus = (page, m) => page.waitForFunction(m => AK.pruef().modus === m, m, { timeout: 20000 }).then(() => true, () => false);
// Den Regler ans Ende ziehen, dann läuft nur noch der letzte Rest des Bandes
const vorspulen = page => page.evaluate(() => { const r = document.querySelector('#regler'); r.value = AK.pruef().schritte - .03; r.dispatchEvent(new Event('input')); r.dispatchEvent(new Event('change')) });
const karte = (page, richtig) => page.evaluate(r => { const p = AK.pruef(); return AK.abend(p.band, p.nr, p.satz).karten.findIndex(k => !!k.richtig === r) }, richtig);
async function tippe(page, richtig) { await page.click(`#karten .karte >> nth=${await karte(page, richtig)}`); await vorspulen(page); await page.click('#play'); return modus(page, richtig ? 'richtig' : 'falsch') }
const text = (page, sel) => page.evaluate(s => document.querySelector(s).textContent.replace(/\s+/g, ' ').trim(), sel);

module.exports = { GL_ARGS, URL, oeffne, stand, modus, vorspulen, karte, tippe, text };
