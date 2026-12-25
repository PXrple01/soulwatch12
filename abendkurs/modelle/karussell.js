// Band 2 · Das Karussell (for)
// Eine Umdrehung ist eine Runde der Schleife. Die Zahl auf der Trommel wechselt genau dann, wenn sie hinten vorbeifährt,
// darum bringt jede Runde sichtbar den neuen Wert mit nach vorn. Auf dem Schild links steht der Rundenzähler.
;(() => {
  'use strict'
  const AK = globalThis.AK
  const ZIFFER = { 0: '01110100011000110001100011000101110', 1: '00100011000010000100001000010001110', 2: '01110100010000100010001000100011111', 3: '11111000100010000010000011000101110', 4: '00010001100101010010111110001000010', 5: '11111100001111000001000011000101110', 6: '00110010001000011110100011000101110', 7: '11111000010001000100010000100001000', 8: '01110100011000101110100011000101110', 9: '01110100011000101111000010001001100', '-': '00000000000000011111000000000000000', '.': '00000000000000000000000000110001100', '?': '01110100010000100010001000000000100', e: '00000000000111010001111111000001110' }
  // Bis fünf Stellen passen auf die Trommel, darüber schreibt sie wie ein Taschenrechner: 9.6e7
  const passend = v => { const s = AK.zeig(v); return s.length <= 5 ? s : Number(v).toExponential(1).replace('+', '') }
  AK.modell('karussell', {
    buehne: { eye: [-3, 2.15, 8.6], t: .155, b: -.325, cx: .06 },
    fuss: { x: 0, z: 0, w: 1.38, d: 1.38, rund: true, weich: 2.6, tief: .7, schatten: .4, reich: 4.4 }, nass: .34,
    licht: { richtung: [-.45, .9, .85], sonne: '#ffc490', kraft: .95, himmel: '#8a66d8', boden: '#6a3540', hell: .5, mitte: [0, 1.5, 0], radius: 2.7, lampe1: [-.6, 2.0, 2.1, '#ffb65e', 1.3], lampe2: [0, 1.5, 1.6, '#ffcf80', 0], schimmer: [.03, 0, .06] },
    bauen(k) {
      const { T, S, RX, RY, RZ, X, geo, teil, misch, sanft, klemm, TAU } = k
      const creme = { f: '#f6e6c3', rau: .45, glatt: true }, himbeer = { f: '#c22f55', rau: .38 }, pflaume = { f: '#3a1f57', rau: .4 }, gold = { f: '#dca03c', rau: .26, metall: .9, glatt: true }, petrol = { f: '#1f8f92', rau: .4 }, nacht = { f: '#1a1536', rau: .5, glatt: true }, eisen = { f: '#3a3550', rau: .35, metall: .7, glatt: true }
      // Podest
      const p = geo(); p.rund(1.42, .09, 48, pflaume, { fase: .02 }); p.an(T(0, .09, 0)).dreh([[1.28, 0], [1.28, .19]], 32, creme, { streifen: [himbeer, creme], kantig: true }); p.an(T(0, .28, 0)).rund(1.33, .05, 48, gold, { fase: .015 }); p.an(T(0, .33, 0)).dreh([[0, .001], [1.31, .001]].reverse(), 40, { f: '#8a5a3a', rau: .5, holz: 'x' })
      k.teil3(p)
      // Drehender Teil: Säule, Trommel, Dach
      const d = geo(); d.an(T(0, .33, 0)).dreh([[.56, 0], [.56, .06], [.46, .1], [.46, .68], [.56, .74], [.72, .8]], 12, creme, { kantig: true, streifen: [petrol, creme] })
      d.an(T(0, 1.13, 0)).dreh([[.74, 0], [.78, .02], [.78, .06], [.735, .075], [.735, .805], [.78, .82], [.78, .86], [.74, .88]], 48, nacht, { stoffe: [gold, gold, gold, nacht, gold, gold, gold] })
      d.an(T(0, 2.0, 0)).dreh([[.7, 0], [.5, .1], [.5, .3]], 24, himbeer, { kantig: true })
      const dach = 24; d.an(T(0, 2.3, 0)).dreh([[1.46, 0], [.95, .3], [.42, .55], [.12, .78]], dach, creme, { streifen: [himbeer, creme], kantig: true }); d.an(T(0, 2.29, 0)).dreh([[.4, .01], [1.46, .0]], dach, pflaume)
      d.an(T(0, 2.13, 0)).dreh([[1.44, 0], [1.5, .02], [1.5, .2], [1.46, .22]], dach, himbeer, { streifen: [pflaume, himbeer], kantig: true })
      for (const y of [2.12, 2.33]) d.an(T(0, y, 0)).ring(1.49, .022, 48, 6, gold)
      for (let i = 0; i < dach / 2; i++) { const a = (i + .5) * TAU / dach * 2; d.an(X(RY(a), T(0, 2.13, 1.485))).dreh([[.001, -.13], [.12, -.05], [.17, 0]], 14, i % 2 ? creme : petrol, { von: -Math.PI / 2, bis: Math.PI / 2 }) }
      d.an(T(0, 3.06, 0)).dreh([[.13, 0], [.16, .04], [.1, .1], [.03, .16]], 16, gold, { weich: true }); d.an(T(0, 3.28, 0)).kugel(.075, 10, gold); d.an(T(0, 3.3, 0)).rund(.012, .36, 8, gold)
      const dreher = k.teil3(d), fahne = k.teil3(geo().dreieck([0, .16, 0], [0, -.02, 0], [.36, .07, .02], himbeer).dreieck([0, -.02, -.001], [0, .16, -.001], [.36, .07, .019], himbeer))
      // Sitze an Ketten
      const SITZE = 10, sitz = []
      for (let i = 0; i < SITZE; i++) {
        const f = [himbeer, petrol, { f: '#e8ad3e', rau: .4 }, { f: '#4a68c8', rau: .4 }, creme][i % 5], s = geo()
        for (const x of [-.12, .12]) s.an().rohr([[x, 0, 0], [x, -1.17, 0]], .007, 5, eisen)
        s.an(T(0, -1.22, .01)).kiste(.3, .045, .26, f, { fase: .015 }); s.an(X(T(0, -1.1, -.12), RX(-.12))).kiste(.3, .27, .035, f, { fase: .014 }); s.an(T(0, -1.03, .13)).rohr([[-.13, 0, 0], [.13, 0, 0]], .012, 6, gold)
        sitz.push(k.teil3(s))
      }
      // Glühbirnen: Zahl auf der Trommel, Kranz am Dach, Rand am Podest
      const bg = geo().kugel(1, 6, { f: '#ffffff', rau: .18, glatt: true }), zahl = k.teil3(bg, { viele: 7 * 41, schatten: false }), kranz = k.teil3(bg, { viele: 48, schatten: false }), rand = k.teil3(bg, { viele: 32, schatten: false })
      const hof = k.schein({ f: '#ffb84a' }), hof2 = k.schein({ f: '#ff9a4a' })
      // Schild mit dem Rundenzähler
      const sg = geo(); sg.an(T(0, 0, 0)).rund(.17, .05, 20, pflaume); sg.an(T(0, .05, 0)).rund(.026, .92, 10, gold); const mast = k.teil3(sg)
      const tg = geo().platte(k.rundeck(.78, .42, .08), .05, himbeer, { rand: gold }), brett = k.teil3(tg), blatt = [0, 1].map(() => k.teil3(geo().flaeche(.7, .34, { f: '#ffffff', rau: .6, bild: true, glatt: true })))
      const schild = t => k.schrift(t, { w: 420, h: 204, gr: 128, dick: 700, font: '"Sometype Mono", monospace', grund: '#fff3d6', farbe: '#3a1f57', dy: 4 })
      const ampel = k.teil3(geo().kugel(.062, 8, { f: '#ffffff', rau: .3, glatt: true })), ahof = k.schein({ f: '#ffffff' })
      let lauf = { band: [] }, runden = [], zielname = ''
      const wertBis = (i, name) => { let w; for (let j = 0; j < i; j++) { const q = lauf.band[j]; if (q.name === name && (q.art === 'let' || q.art === '=')) w = q.wert } return w }
      const M = { welt: null, lampe2: 0,
        lade(l) {
          lauf = l; runden = []; const f = l.band[l.band.length - 1], e = l.band.find(s => s.art === 'let'); zielname = f && f.art === 'fertig' ? f.name : e ? e.name : ''
          l.band.forEach((s, i) => { if (s.art === 'runde' && s.ja) runden.push({ von: i, bis: i + 1 }); else if (runden.length && s.art !== 'runde' && s.art !== 'fertig' && s.art !== 'endlos') runden[runden.length - 1].bis = i + 1 })
        },
        bild(x, uhr, neugier) {
          const n = lauf.band.length, i = klemm(Math.floor(x), 0, Math.max(0, n - 1)), u = klemm(x - i), s = lauf.band[i] || {}, N = runden.length
          // Drehwinkel: jede Runde genau einmal herum, am Anfang anlaufen, am Ende ausrollen
          let w = 0, tempo = 0, teilrunde = null
          runden.forEach((r, j) => {
            if (x <= r.von) return
            const v = klemm((x - r.von) / (r.bis - r.von)), a = j === 0 ? 1 : 0, z = j === N - 1 && s.art !== 'endlos' && !lauf.halt ? 1 : 0
            const g = a && z ? sanft(v) : a ? v * v * (1.6 - .6 * v) : z ? 1 - (1 - v) * (1 - v) * (1.6 - .6 * (1 - v)) : v
            w += g; if (v < 1) teilrunde = { j, g, r }
          })
          if (N) { const A = runden[0].von, Z = runden[N - 1].bis; tempo = teil(x, A, A + 1.5) * (lauf.halt ? 1 : 1 - teil(x, Z - 1.1, Z + .4)) }
          let strom = 1; if (s.art === 'endlos') { w += 7 * u * u; tempo = 1 + u * .5; strom = u < .72 ? (Math.sin(u * 90) > -.6 + u ? 1 : .35) : .04 }
          const ruhe = 1 - tempo, W = w * TAU - .33 + Math.sin(uhr * .5) * .035 * ruhe + neugier * .06, D = RY(W); dreher.m = D
          fahne.m = X(D, T(0, 3.46, 0), RY(-W + .25 * Math.sin(uhr * 2.2) + tempo * .8))
          const phi = .05 + tempo * .7 + Math.sin(uhr * 1.3) * .02 * ruhe
          sitz.forEach((t, j) => { t.m = X(RY(W + (j + .5) * TAU / SITZE), T(0, 2.16, 1.28), RZ(tempo * .1), RX(-phi - Math.sin(uhr * 1.7 + j * 1.9) * .018)) })
          // Welche Zahl steht gerade auf der Trommel?
          let wert = wertBis(i, zielname)
          if (s.art === 'let' && s.name === zielname) wert = u > .45 ? s.wert : undefined
          if (teilrunde) { const vor = wertBis(teilrunde.r.von + 1, zielname), nach = wertBis(teilrunde.r.bis, zielname); wert = teilrunde.g < .5 ? vor : nach }
          if (s.art === 'fertig') wert = s.wert
          const text = wert === undefined ? '' : passend(wert), sp = Math.max(17, text.length * 6 - 1), g = 17 / sp, da = s.art === 'let' && s.name === zielname ? teil(u, .45, .75) : 1, jubel = s.art === 'fertig' ? teil(u, .1, .5) : 0
          const L = zahl.werte, start = Math.floor((sp - (text.length * 6 - 1)) / 2); let c = 0
          for (let r = 0; r < 7; r++) for (let q = 0; q < sp; q++) {
            const o = q - start, z = Math.floor(o / 6), m = o - z * 6, an = o >= 0 && z < text.length && m < 5 && (ZIFFER[text[z]] || ZIFFER['?'])[r * 5 + m] === '1', a = (q - (sp - 1) / 2) * .134 * g, R = .75
            const puls = jubel ? 1 + jubel * .5 * Math.sin(uhr * 5 - q * .5) : 1
            L.set([R * Math.sin(a), 1.57 + (3 - r) * .099 * (.55 + .45 * g), R * Math.cos(a), .041 * g ** .8 * (an ? 1.08 : .8), ...(an ? [1, .62, .16, (1.5 + jubel * 1.1) * da * strom * puls] : [.055, .04, .075, 0])], c++ * 8)
          }
          zahl.zahl = c; zahl.neu = true; zahl.m = D
          const K = kranz.werte; for (let q = 0; q < 48; q++) { const a = q / 48 * TAU, an = tempo > .1 || jubel ? (Math.floor(uhr * 5 + q) % 3 ? .5 : 2.2) : q % 2 ? 1.5 : .7; K.set([1.525 * Math.sin(a), 2.235, 1.525 * Math.cos(a), .034, 1, .78, .42, an * strom], q * 8) } kranz.neu = true; kranz.m = D
          const P = rand.werte; for (let q = 0; q < 32; q++) { const a = q / 32 * TAU; P.set([1.35 * Math.sin(a), .305, 1.35 * Math.cos(a), .026, 1, .7, .36, (jubel && (q + Math.floor(uhr * 6)) % 2 ? 2.4 : 1.1) * strom], q * 8) } rand.neu = true
          const vorn = Math.max(0, Math.cos(W + .33)); hof.m = X(T(Math.sin(W) * .8, 1.57, .3 + .6 * vorn), S(text.length > 1 ? 2.3 : 1.7, 1.7, 1)); hof.ton = [1, 1, 1, (.16 + .22 * jubel) * vorn * (text ? da : 0) * strom]
          hof2.m = X(T(0, 2.3, 1.2), S(4.6, 1.7, 1)); hof2.ton = [1, 1, 1, .16 * strom]
          M.lampe1 = strom; M.lampe2 = (.5 + jubel) * vorn * (text ? 1 : 0) * strom
          // Schild: dreht sich bei jeder Runde einmal um
          const SM = X(T(-1.86, 0, 1.0), RY(-.2)); mast.m = SM
          let vorher = 'i', jetzt = 'i', dr = 0
          for (let j = 0; j <= i; j++) { const q = lauf.band[j]; if (q && (q.art === 'runde' || q.art === 'endlos')) { if (j < i) vorher = `${q.name} = ${AK.zeig(q.wert)}`; jetzt = `${q.name} = ${AK.zeig(q.wert)}` } }
          if (s.art === 'runde' || s.art === 'endlos') dr = teil(u, .02, .32); else { vorher = jetzt; dr = 1 }
          const BM = X(SM, T(0, 1.16, 0), RY(dr * Math.PI)), seite = dr < .5 ? 0 : 1
          brett.m = BM; blatt[0].m = X(BM, T(0, 0, .027)); blatt[0].bild = schild(vorher); blatt[1].m = X(BM, RY(Math.PI), T(0, 0, .027)); blatt[1].bild = schild(jetzt); blatt[0].an = !seite; blatt[1].an = !!seite
          const t = s.art === 'runde' ? teil(u, .4, .52) : 0, gruen = s.art === 'runde' ? s.ja : tempo > .1; const h = Math.max(t, s.art === '=' ? .5 : 0)
          ampel.m = X(SM, T(0, 1.45, 0)); ampel.ton = h ? (gruen ? [.15, 1, .5, 1] : [1, .18, .12, 1]) : [.2, .16, .24, 1]; ampel.licht = h * 2.2; ahof.m = X(SM, T(0, 1.45, .05), S(.75)); ahof.ton = gruen ? [.3, 1, .6, h * .6] : [1, .3, .2, h * .6]
        }
      }
      return M
    }
  })
})()
