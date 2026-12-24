// Jeder Abend, jeder Zahlensatz: Abspieler gegen echtes JavaScript, dazu Antworten, Längen und Untertitel
// Aufruf: node werkzeug/abendkurs/pruefe-kurs.js            (alles prüfen)
//         node werkzeug/abendkurs/pruefe-kurs.js 1.2.0      (Band 1, Abend 2, Zahlensatz 0 ausführlich zeigen)
require('../../abendkurs/sprache.js'); const AK = require('../../abendkurs/kurs.js')
let n = 0, mist = 0, maxZ = 0, maxL = 0, maxS = 0, maxU = 0, maxE = 0; const rot = (...a) => { mist++; console.log('FEHLER', ...a) }
AK.kurs.forEach((b, bi) => b.abende.forEach((a, ai) => a.zahlen.forEach((p, si) => {
  n++; const x = AK.abend(bi, ai, si), wo = `${bi}.${ai + 1}.${si}`, echt = new Function(x.code + '\nreturn ' + x.ziel)()
  if (JSON.stringify(echt) !== JSON.stringify(x.lauf.wert)) rot(wo, 'falsch gerechnet', echt, x.lauf.wert)
  if (x.lauf.halt || x.lauf.fehler) rot(wo, x.lauf.halt, x.lauf.fehler)
  if (x.karten.length !== 4) rot(wo, 'nur', x.karten.length, 'Karten', x.karten.map(k => AK.zeig(k.wert)))
  const zl = x.code.split('\n'); maxZ = Math.max(maxZ, zl.length); maxL = Math.max(maxL, ...zl.map(s => s.length)); maxS = Math.max(maxS, x.lauf.band.length)
  x.karten.forEach(k => { if (!k.richtig) { if (!zl[k.zeile - 1]) rot(wo, 'Zeile', k.zeile); if (/undefined(?!`)|NaN/.test(k.warum) && !/`undefined`/.test(k.warum)) rot(wo, k.warum); maxE = Math.max(maxE, k.warum.length) } })
  x.lauf.band.forEach(s => { const u = AK.untertitel(b, s); if (!u || /NaN|\[object/.test(u)) rot(wo, s.art, u); maxU = Math.max(maxU, u.length) })
  if (process.argv[2] === wo || process.argv[2] === 'alle' && si === 0) { console.log(`\n### ${wo} ${a.titel}\n${x.code}\n${x.frage}  →  ${AK.zeig(x.lauf.wert)}`); x.karten.forEach(k => k.richtig || console.log('  ', AK.zeig(k.wert), 'Z' + k.zeile, k.warum)); x.lauf.band.forEach(s => console.log('   ▸', s.zeile, AK.untertitel(b, s))) }
})))
console.log(`\n${n} Fassungen geprüft, ${mist} Fehler. Längste Zeile ${maxL}, meiste Zeilen ${maxZ}, meiste Schritte ${maxS}, längster Untertitel ${maxU}, längste Erklärung ${maxE}`)
process.exit(mist ? 1 : 0)
