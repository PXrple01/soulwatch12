// Band 3 · Das Waffeleisen (function)
// Die Rezeptkarte ist die Funktion. Beim Aufruf kommt der Wert als Teig hinein, das Eisen dreht sich, return hebt die Waffel heraus.
// Fehlt return, verpufft das Ergebnis als Dampf und das Eisen ist leer.
;(() => {
  'use strict'
  const AK = globalThis.AK
  const R = .74
  AK.modell('waffeleisen', {
    buehne: { eye: [-1.75, 2, 5.2], t: .125, b: -.42, cx: 0 },
    fuss: { x: -.2, z: -.16, w: .66, d: .66, rund: true, weich: 3.4, tief: .72, schatten: .5, reich: 3.4 },
    licht: { richtung: [-.35, 1, .95], sonne: '#ffd0a0', kraft: 1.1, himmel: '#8fa6e0', boden: '#6a3522', hell: .42, mitte: [0, 1.1, 0], radius: 2.1, lampe1: [.9, 2.3, .5, '#ffbd6a', 1.1], lampe2: [0, 1.3, 1.5, '#ffd9a0', 0], schimmer: [0, .01, .05] },
    bauen(k) {
      const { T, S, RX, RY, RZ, X, geo, teil, misch, sanft, klemm, wippe, TAU } = k
      const rot = { f: '#b32f27', rau: .24 }, chrom = { f: '#cdd3dc', rau: .16, metall: .95, glatt: true }, guss = { f: '#23262e', rau: .5, metall: .4 }, holz = { f: '#8a5230', rau: .45, holz: 'z' }, gold = { f: '#e2a548', rau: .72, glatt: true }, creme = { f: '#fff1d0', rau: .6, glatt: true }
      // Ständer: Fuß, Säule hinten, Drehlager
      const POS = [-.2, .88, 0], KIPP = .46, C = X(T(...POS), RX(KIPP)), s = geo()
      s.an(T(-.2, 0, -.16)).dreh([[0, 0], [.62, 0], [.66, .02], [.64, .07], [.5, .1], [0, .11]], 40, rot, { weich: true }); s.an(T(-.2, 0, -.16)).ring(.655, .018, 40, 8, chrom)
      s.an().rohr([[-.2, .06, -.52], [-.2, .45, -.7], [-.2, .95, -.84], [-.2, 1.24, -.8]], .062, 14, guss); s.an(X(C, T(0, 0, -.86), RX(Math.PI / 2))).rund(.11, .16, 20, chrom)
      for (const [x, f] of [[-.4, '#3bd17a'], [.02, '#ff4a34']]) s.an(X(T(x, .1, .34), RX(.35))).rund(.035, .03, 14, { f, rau: .25, licht: .7, glatt: true })
      k.teil3(s)
      // Eine Eisenhälfte (beide sind gleich, darum merkt man das Umdrehen nur an der Bewegung)
      const N = 64, umriss = r => Array.from({ length: N }, (_, i) => { const a = i / N * TAU; return [r * Math.cos(a), r * Math.sin(a)] })
      // Kleine Leinwand weich hochziehen, damit die Kanten im Relief rund werden
      const weich = (c, w, klein, f) => { const o = document.createElement('canvas'); o.width = o.height = klein; f(o.getContext('2d'), klein); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(o, 0, 0, w, w) }
      const h = geo(); h.dreh([[0, .215], [.3, .205], [.56, .165], [.7, .1], [.745, .04], [.745, .008]].reverse(), 48, rot, { weich: true }); h.an(T(0, .022, 0)).ring(.748, .02, 48, 8, chrom)
      h.an(T(0, .2, 0)).rund(.13, .035, 24, chrom, { fase: .012 }); h.an(T(0, .05, .86)).kiste(.1, .045, .24, chrom, { fase: .012 }); h.an(X(T(0, .055, 1.06), RX(Math.PI / 2))).dreh([[0, -.13], [.042, -.13], [.052, -.02], [.05, .1], [.035, .15], [0, .155]], 16, holz, { weich: true }); h.an(T(0, .05, -.78)).kiste(.3, .07, .1, guss, { fase: .015 })
      const haelfte = [k.teil3(h), k.teil3(h)]
      const raster = (c, w, r = .5, dunkel = 46) => { // Waffelmuster als Höhenbild
        c.save(); c.beginPath(); c.arc(w / 2, w / 2, w * r, 0, 7); c.clip()
        const g = w / 8.6; for (let i = -1; i < 10; i++) for (let j = -1; j < 10; j++) { const x = w / 2 + (i - 4.5) * g, y = w / 2 + (j - 4.5) * g; for (let q = 0; q < 6; q++) { const v = 235 - (235 - dunkel) * (q + 1) / 6, z = g * (.14 + q * .022); c.fillStyle = `rgb(${v | 0},${215 + q * 6},255)`; c.beginPath(); c.roundRect(x + z, y + z, g - 2 * z, g - 2 * z, g * .16); c.fill() } }
        c.restore()
      }
      const eisenbild = k.bild(512, 512, (d, W) => weich(d, W, 200, (c, w) => { c.fillStyle = 'rgb(120,255,255)'; c.fillRect(0, 0, w, w); raster(c, w, .5, 210) }))
      const platteG = geo().platte(umriss(.66), .02, { f: '#3a3d46', rau: .42, metall: .55, glatt: true }, { vorn: { f: '#4a4d57', rau: .4, metall: .55, relief: true, glatt: true } }), platte = [k.teil3(platteG, { bild: eisenbild }), k.teil3(platteG, { bild: eisenbild })]
      // Waffel mit eingebrannter Zahl
      const waffelbild = new Map(), waffel = v => { const t = AK.zeig(v); if (!waffelbild.has(t)) waffelbild.set(t, k.bild(768, 768, (d, W) => weich(d, W, 300, (c, w) => {
        c.fillStyle = 'rgb(235,235,255)'; c.fillRect(0, 0, w, w); raster(c, w, .47)
        const breit = t.length > 2 ? .4 : .33; for (let q = 0; q < 6; q++) { c.fillStyle = `rgb(${150 + q * 14},${200 + q * 8},255)`; c.beginPath(); c.ellipse(w / 2, w / 2, w * (breit - q * .006), w * (.3 - q * .006), 0, 0, 7); c.fill() }
        let g = 188; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const f = () => { c.font = `800 ${g}px ${AK.SCHRIFT}` }; f(); while (c.measureText(t).width > w * breit * 1.62) { g -= 4; f() }
        const hh = c.measureText('0').actualBoundingBoxAscent; c.lineJoin = 'round'; c.strokeStyle = 'rgb(120,120,190)'; c.lineWidth = 8; c.strokeText(t, w / 2, w / 2 + hh / 2); c.fillStyle = 'rgb(36,60,0)'; c.fillText(t, w / 2, w / 2 + hh / 2)
      }))); return waffelbild.get(t) }
      const wG = geo().platte(umriss(.655), .12, gold, { vorn: { f: '#eeb45a', rau: .68, relief: true, glatt: true }, rand: { f: '#c98534', rau: .8, glatt: true } }), waffelT = k.teil3(wG)
      const teller = k.teil3(geo().dreh([[0, -.02], [.44, -.02], [.64, .06], [.655, .055], [.45, -.035], [0, -.035]], 36, { f: '#f6f2ea', rau: .7, glatt: true }, { weich: true })), tellerbild = k.teil3(geo().scheibe(.43, 32, { f: '#ffffff', rau: .7, durch: true, glatt: true }), { misch: true })
      // Teig mit der Zahl, die hineingeht
      const teigG = geo().dreh([[0, .05], [.5, .045], [.6, .03], [.64, 0]].reverse(), 36, { f: '#ffe9b4', rau: .35, glatt: true }, { weich: true }), teig = k.teil3(teigG), teigzahl = k.teil3(geo().scheibe(.5, 32, { f: '#ffffff', rau: .5, durch: true, glatt: true }), { misch: true }), klecks = [0, 1].map(() => k.teil3(geo().kugel(.2, 10, { f: '#ffe9b4', rau: .3, glatt: true })))
      const zutat = z => { const t = z.map(q => AK.zeig(q.wert)).join(' '); return k.schrift(t, { w: 400, h: 400, gr: 330, breit: z.length > 1 ? .84 : .7, farbe: '#7a3d12' }) }
      // Rezeptkarte
      const KB = .72, KH = .92, karteG = geo().platte(k.rundeck(KB, KH, .05), .025, creme), karte = k.teil3(karteG), kartenbild = k.bild(432, 552), kartenT = k.teil3(geo().flaeche(KB - .02, KH - .02, { f: '#ffffff', rau: .8, bild: true, glatt: true }), { bild: kartenbild })
      const klammer = k.teil3(geo().kiste(.26, .07, .12, holz, { boden: true, fase: .012 }))
      // Fähnchen mit dem Variablennamen
      const fahneG = geo(); fahneG.an(T(0, 0, 0)).rund(.012, .5, 8, { f: '#e6c48c', rau: .7 }); const fstab = k.teil3(fahneG), ftuch = k.teil3(geo().an(T(.17, .4, 0)).flaeche(.34, .2, { f: '#ffffff', rau: .7, bild: true, glatt: true })), ftuch2 = k.teil3(geo().an(X(T(.17, .4, -.002), RY(Math.PI))).flaeche(.34, .2, { f: '#1d35d4', rau: .7, glatt: true }))
      const name = n => k.schrift(n, { w: 272, h: 160, gr: 116, dick: 700, font: '"Sometype Mono", monospace', grund: '#1d35d4', farbe: '#ffffff', dy: 4 })
      const dampfbild = k.bild(128, 128, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, '#fff'); g.addColorStop(.45, '#ffffff88'); g.addColorStop(1, '#ffffff00'); c.fillStyle = g; c.fillRect(0, 0, w, w) })
      const dampf = Array.from({ length: 14 }, () => k.schein({ f: '#f4f1ff', dampf: true, bild: dampfbild })), geist = k.schein({ f: '#fffaf0', dampf: true, tiefe: false }), glanz = k.schein({ f: '#ffc56a' })
      let lauf = { band: [] }, rezept = null
      const M = { welt: null, lampe2: 0,
        lade(l) {
          lauf = l; rezept = l.baum.find(s => s.art === 'function') || null
          const zeilen = (l.text || '').split('\n')
          kartenbild.male((c, w, h) => {
            c.fillStyle = '#fff4d8'; c.fillRect(0, 0, w, h); c.fillStyle = '#c23a2d'; c.fillRect(0, 0, w, 96); c.fillStyle = '#fff4d8'; c.font = `800 66px ${AK.SCHRIFT}`; c.textBaseline = 'middle'; c.fillText('Rezept', 28, 52)
            c.fillStyle = '#c23a2d22'; for (let y = 190; y < h - 20; y += 62) c.fillRect(20, y, w - 40, 3)
            if (!rezept) return
            c.fillStyle = '#1d35d4'; let g = 76; const F = () => { c.font = `700 ${g}px "Sometype Mono", monospace` }; F(); while (c.measureText(rezept.name).width > w - 56) { g -= 2; F() } c.fillText(rezept.name, 28, 154)
            c.fillStyle = '#231c1a'; c.font = `800 44px ${AK.SCHRIFT}`; c.fillText('hinein', 28, 226); c.fillText('heraus', 28, 350)
            g = 50; F(); const zt = rezept.zutaten.join(', '); while (c.measureText(zt).width > w - 56) { g -= 2; F() } c.fillText(zt, 28, 284)
            const kr = rezept.tun[0], roh = kr ? zeilen[kr.zeile - 1].trim() : ''; const mit = roh.startsWith('return'); c.fillStyle = mit ? '#231c1a' : '#c23a2d'
            const teile = mit ? roh.slice(7).split(/ (?=\+)/) : ['?']; g = 54; F(); while (teile.some(t => c.measureText(t).width > w - 56)) { g -= 2; F() } teile.forEach((t, i) => c.fillText(t, 28, 412 + i * 62))
          })
        },
        bild(x, uhr, neugier) {
          const n = lauf.band.length, i = klemm(Math.floor(x), 0, Math.max(0, n - 1)), u = klemm(x - i), s = lauf.band[i] || {}, vor = lauf.band[i - 1] || {}
          // Zustand am Anfang des Schritts: offen oder zu, was liegt drin, was schwebt draußen
          const OFFEN = { function: 1, return: 1, leer: 1, let: 1, fertig: 1 }
          let auf = i ? OFFEN[vor.art] || 0 : 0, dreh = 0, drin = null, drinA = 0, oben = null, hoch = 0, karteDa = 0, fahne = 0, wort = '', leerT = 0, puff = 0, geistA = 0, gross = 0
          for (let j = 0; j < i; j++) if (lauf.band[j].art === 'function') karteDa = 1
          const letzteWaffel = (() => { for (let j = i - 1; j >= 0; j--) { const q = lauf.band[j]; if (q.art === 'return') return q.wert; if (q.art === 'leer' || q.art === 'ruf') return undefined } })()
          if (s.art === 'function') { karteDa = wippe(teil(u, .05, .5)); auf = teil(u, .5, .95) }
          else if (s.art === 'ruf') {
            if (vor.art === 'return') { oben = vor.wert; hoch = 1 - teil(u, .04, .42); drin = null; if (hoch <= 0) oben = vor.wert }
            else { drin = s.zutaten; drinA = klemm((u - .04) / .5) }
            auf = 1 - teil(u, .62, .95)
          } else if (s.art === 'return' || s.art === 'verpufft') {
            dreh = u < .4 ? teil(u, .02, .4) : 0; puff = teil(u, .2, .5) * (1 - teil(u, .85, 1) * .6)
            if (s.art === 'return') { auf = teil(u, .42, .66); if (u > .4) oben = s.wert; hoch = wippe(teil(u, .56, .92)) } else { auf = 0; geistA = u; puff = 1 }
          } else if (s.art === 'leer') { auf = teil(u, .1, .5); puff = 1 - teil(u, .3, 1) }
          else if (s.art === 'let') { wort = s.name; fahne = teil(u, .1, .6); if (s.wert !== undefined) { oben = s.wert; hoch = 1 } }
          else if (s.art === 'fertig') { wort = s.name; fahne = 1; gross = wippe(teil(u, .1, .7)); if (s.wert !== undefined) { oben = s.wert; hoch = 1 } else leerT = teil(u, .05, .65) }
          if (!auf && neugier) auf = neugier * .1
          // Eisen
          const zittern = dreh > 0 && dreh < 1 ? 0 : puff * Math.sin(uhr * 40) * .002, D = X(C, RZ(dreh * Math.PI + zittern)), klapp = -auf * 1.98
          const U = X(D, RX(Math.PI)), O = X(D, T(0, .02, -.8), RX(klapp), T(0, 0, .8))
          haelfte[0].m = X(D, S(1, -1, 1)); haelfte[1].m = O
          platte[0].m = X(D, T(0, .004, 0), RX(-Math.PI / 2)); platte[1].m = X(O, T(0, -.004, 0), RX(Math.PI / 2))
          // Teig
          teig.an = teigzahl.an = false; klecks.forEach(q => q.an = false)
          if (drin && drinA > 0) {
            const breit = teil(drinA, .42, .95), zwei = drin.length > 1
            klecks.forEach((q, j) => { if (j >= drin.length) return; const v = klemm((drinA - j * .14) / .42); q.an = v < 1; const f = X(D, T(zwei ? (j ? .26 : -.26) : 0, .12, 0)); q.m = X(T(0, (1 - v * v) * 1.5, 0), f, S(1 - .1 * v, 1 + .5 * (1 - v) + .1, 1)) })
            if (breit > 0) { teig.an = teigzahl.an = true; const w = .25 + .72 * wippe(breit); teig.m = X(D, T(0, .015, 0), S(w, 1, w)); teigzahl.m = X(D, T(0, .069, 0), S(w)); teigzahl.bild = zutat(drin); teigzahl.ton = [1, 1, 1, teil(breit, .3, .8)] }
          }
          // Waffel: liegt im Eisen und richtet sich zum Betrachter auf
          waffelT.an = oben !== null && oben !== undefined
          const pose = (h, g) => { const y = misch(POS[1] + .06, 1.3 - g * .06, h), z = misch(0, .5 + g * .3, h), sc = misch(.98, 1 + g * .06, h), ru = Math.sin(uhr * 1.2) * .02 * h; return X(T(POS[0] - .05 * h, y + ru, z), RY((-.3 + ru) * h), RX(misch(KIPP - Math.PI / 2, -.1, h)), S(sc)) }
          let W = null; if (waffelT.an) { W = pose(hoch, gross); waffelT.m = W; waffelT.bild = waffel(oben) }
          // Pappteller für undefined
          teller.an = tellerbild.an = leerT > 0; if (leerT > 0) { W = pose(wippe(leerT), gross); teller.m = X(W, RX(Math.PI / 2)); tellerbild.m = X(W, T(0, 0, -.012), RX(Math.PI / 2)); tellerbild.bild = k.schrift('undefined', { w: 512, h: 512, gr: 96, dick: 700, breit: .86, font: '"Sometype Mono", monospace', farbe: '#1d35d4' }) }
          // Fähnchen
          fstab.an = ftuch.an = ftuch2.an = fahne > 0 && !!wort
          if (fahne > 0 && wort) { const F = W ? X(W, T(-.3, .5 + (1 - fahne) * 1.1, .02), RZ(.1)) : X(D, T(.05, (1 - fahne) * 1.1, .1), RX(-KIPP)); fstab.m = F; ftuch.m = X(F, T(.008, 0, 0)); ftuch2.m = ftuch.m; ftuch.bild = name(wort) }
          // Rezeptkarte
          karte.an = kartenT.an = klammer.an = karteDa > 0
          if (karteDa > 0) { const K = X(T(1.17, 0, -.05), RY(-.36)); klammer.m = K; const Q = X(K, T(0, .05, 0), RX(-.12 - (1 - karteDa) * 1.4), T(0, KH / 2, 0)); karte.m = Q; kartenT.m = X(Q, T(0, 0, .014)) }
          // Dampf und Ergebnis als Wolke
          dampf.forEach((q, j) => { const v = (uhr * .45 + j * .618) % 1, a = j * 2.4; q.an = puff > .02; q.ton = [1, 1, 1, puff * .34 * Math.sin(v * Math.PI)]; q.m = X(T(POS[0] + Math.cos(a) * (.5 + .3 * v), POS[1] + .1 + v * 1.0, .2 + Math.sin(a) * .5), S(.35 + v * .6)) })
          geist.an = geistA > .3 && s.art === 'verpufft'; if (geist.an) { const v = klemm((geistA - .3) / .7); geist.bild = k.schrift(AK.zeig(s.wert), { w: 320, h: 320, gr: 280, farbe: '#ffffff', breit: .9 }); geist.m = X(T(POS[0], 1.35 + v * .7, .6), S(.75 + v * .5)); geist.ton = [1, 1, 1, .85 * Math.sin(Math.min(1, v * 1.02) * Math.PI)] }
          glanz.an = gross > 0; glanz.m = X(T(POS[0], 1.4, .1), S(2.6)); glanz.ton = [1, 1, 1, .2 * gross]; M.lampe2 = .25 * (waffelT.an ? hoch : 0) + gross * .35
        }
      }
      return M
    }
  })
})()
