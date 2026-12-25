// Jeder Abend, jeder Zahlensatz: Abspieler gegen echtes JavaScript, dazu Antworten, Längen und Untertitel
// Aufruf: node werkzeug/abendkurs/pruefe-kurs.js            (alles prüfen)
//         node werkzeug/abendkurs/pruefe-kurs.js 1.2.0      (Band 1, Abend 2, Zahlensatz 0 ausführlich zeigen)
const fs = require('fs'), path = require('path')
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
// Die Beispiele unter „So … Soul Watch“ müssen wörtlich in der genannten Datei stehen (Leerzeichen zählen nicht, Zeilen mit // trennen Fundstellen)
const eng = t => t.replace(/\s+/g, '')
AK.kurs.forEach(b => { const quelle = eng(fs.readFileSync(path.join(__dirname, '../..', b.echt.datei), 'utf8'))
  b.echt.zeilen.map(z => z.trim().startsWith('//') ? '\u0000' : z).join('\n').split('\u0000').forEach(q => { if (eng(q) && !quelle.includes(eng(q))) rot(b.id, 'Beispiel steht nicht in', b.echt.datei, q) }) })
// Überspielen: zufällig geänderte Zahlen und Zeichen müssen dasselbe ergeben wie echtes JavaScript
let keim = 4711, eigene = 0, endlos = 0; const w = k => (keim = keim * 16807 % 2147483647) % k, ZEICHEN = [['<', '<=', '>', '>='], ['+', '-', '*']]
for (let r = 0; r < 3000; r++) {
  const x = AK.abend(w(5), w(4), w(4)); let t = x.code
  for (let j = 0, m = 1 + w(4); j < m; j++) {
    const M = AK.zerlege(t), S = M.map((q, i) => i).filter(i => M[i].art === 'zahl' || ZEICHEN.flat().includes(M[i].wert)), i = S[w(S.length)], q = M[i]
    const nummer = i > 1 && M[i - 1].wert === '[' && M[i - 2].art === 'name' && M[i + 1].wert === ']'
    t = t.slice(0, q.von) + (q.art === 'zahl' ? w(nummer ? 6 : 100) : ZEICHEN.find(z => z.includes(q.wert))[w(ZEICHEN.find(z => z.includes(q.wert)).length)]) + t.slice(q.bis)
  }
  const l = AK.spiele(t, x.ziel); if (l.halt) { endlos++; continue } if (l.fehler) { rot('eigene Fassung', l.fehler.text, t); continue }
  eigene++; const echt = new Function(t + '\nreturn ' + x.ziel)(); if (String(echt) !== String(l.wert)) rot('eigene Fassung falsch gerechnet', echt, l.wert, t)
}
console.log(`${eigene} zufällig überspielte Fassungen rechnen wie echtes JavaScript, ${endlos} weitere liefen endlos und wurden angehalten`)
console.log(`\n${n} Fassungen geprüft, ${mist} Fehler. Längste Zeile ${maxL}, meiste Zeilen ${maxZ}, meiste Schritte ${maxS}, längster Untertitel ${maxU}, längste Erklärung ${maxE}`)
process.exit(mist ? 1 : 0)
