// Band 1 · Die Weiche (if)
// Ein Stellpult: Die Gleise auf der schrägen Platte sind der Code, die Zahlen in den Scheiben sind die Zeilen.
// Der Zug hält an jeder Zeile, die läuft. Auf der Klappzifferntafel stehen die Variablen.
;(() => {
  'use strict'
  const AK = globalThis.AK
  const DREH = -.17, B = 2.92
  AK.modell('weiche', {
    buehne: { eye: [-1.75, 2.15, 5.4], t: .115, b: -.475, cx: -.065 },
    fuss: { x: -.2, z: .02, w: B * .45 + .03, d: .7, dreh: DREH, weich: 5, tief: .75, schatten: .5, reich: 3.6 },
    licht: { richtung: [-.35, 1, .95], sonne: '#cfd8ff', kraft: .95, himmel: '#6f86d6', boden: '#3a2a35', hell: .42, mitte: [-.1, .9, 0], radius: 2.1, lampe1: [2.3, 1.55, .9, '#ffbe6e', 1.5], lampe2: [-.2, 1.5, 1.4, '#ffd9a0', 0], schimmer: [0, .01, .06] },
    bauen(k) {
      const { T, S, RX, RY, RZ, X, geo, teil, misch, sanft, klemm, wippe } = k
      const lack = { f: '#cdb98a', rau: .42 }, lackD = { f: '#a68f5f', rau: .45 }, metall = { f: '#2a2f3c', rau: .38, metall: .35 }, messing = { f: '#d39a3e', rau: .26, metall: .92, glatt: true }, creme = { f: '#efe4c6', rau: .5, glatt: true }
      const kiste = geo(), Rz = RY(Math.PI / 2)
      kiste.an(Rz).platte([[-.72, 0], [-.72, .2], [-.66, .26], [.52, 1.19], [.76, 1.19], [.76, 0]], B, lack)
      kiste.an(T(0, 0, .02)).kiste(B + .08, .09, 1.56, metall, { boden: true, fase: .02 })
      for (const s of [-1, 1]) kiste.an(X(T(s * (B / 2 + .012), 0, 0), Rz)).platte([[-.75, .02], [-.75, .22], [-.68, .3], [.51, 1.235], [.79, 1.235], [.79, .02]], .05, lackD)
      // Pult-Tasten vorn auf der Kante
      for (let i = 0; i < 9; i++) kiste.an(X(T(-1.2 + i * .3, .13, .735), RX(Math.PI / 2))).rund(.032, .03, 14, [{ f: '#c23a2d', rau: .4 }, creme, { f: '#e8b53a', rau: .4 }][(i * 2) % 3])
      k.teil3(kiste)
      // Schräge Platte: x nach rechts, y die Schräge hinauf, z aus der Platte heraus
      const PL0 = X(T(0, .735, .078), RX(-.905)), PL = PL0, PB = 2.72, PH = 1.36
      const rahmen = geo().an(PL)
      for (const [x, y, w, h] of [[0, PH / 2 + .02, PB + .08, .04], [0, -PH / 2 - .02, PB + .08, .04], [-PB / 2 - .02, 0, .04, PH], [PB / 2 + .02, 0, .04, PH]]) rahmen.an(X(PL, T(x, y, .012))).kiste(w, h, .04, messing, { fase: .01 })
      k.teil3(rahmen)
      let BY = 0 // ohne else rückt das Hauptgleis nach unten, damit die Platte nicht halb leer ist
      const PV = () => X(PL, T(0, BY, 0)), plan = k.bild(1088, 544), platte = k.teil3(geo().an(X(PL, T(0, 0, .004))).flaeche(PB, PH, { f: '#ffffff', rau: .5, bild: true, glatt: true }), { bild: plan })
      // Zug
      const zg = geo(), rot = { f: '#c4332b', rau: .3 }, dkl = { f: '#1b1d26', rau: .4 }
      zg.an(T(0, 0, .035)).kiste(.36, .13, .03, dkl, { fase: .006 }); zg.an(T(.04, 0, .1)).kiste(.26, .1, .1, rot, { fase: .015 }); zg.an(T(-.11, 0, .13)).kiste(.13, .13, .17, rot, { fase: .015 }); zg.an(T(-.11, 0, .222)).kiste(.16, .15, .02, creme, { fase: .006 })
      zg.an(X(T(.09, 0, .15), RX(Math.PI / 2))).rund(.026, .07, 12, messing, { r2: .034 }); zg.an(X(T(-.01, 0, .15), RX(Math.PI / 2))).rund(.024, .035, 12, messing); zg.an(T(.175, 0, .085)).kugel(.026, 8, { f: '#fff1c4', licht: 3, glatt: true })
      zg.an(T(-.11, 0, .15)).kiste(.07, .134, .07, { f: '#ffd98c', licht: .8, glatt: true }, { fase: .004 })
      for (const x of [-.12, .0, .12]) for (const s of [-1, 1]) zg.an(X(T(x, s * .062, .03))).rund(.03, .014, 12, metall, { fase: .002 })
      const zug = k.teil3(zg), licht = k.schein({ f: '#fff0c0' })
      // Lämpchen in den Gleisen, Weichenzungen, Signale
      const lampen = k.teil3(geo().kugel(1, 5, { f: '#ffffff', rau: .4, glatt: true }), { viele: 120, schatten: false })
      const zunge = [0, 1].map(() => k.teil3(geo().an(T(.13, 0, .016)).kiste(.28, .04, .022, { f: '#ffffff', rau: .3, metall: .2, glatt: true }, { fase: .006 })))
      const mast = [0, 1].map(() => k.teil3(geo().kiste(.15, .27, .07, dkl, { fase: .02 }))), auge = [0, 1, 2, 3].map(() => k.teil3(geo().an(T(0, 0, .035)).kugel(.045, 8, { f: '#ffffff', rau: .3, glatt: true }))), hof = [0, 1].map(() => k.schein({ f: '#ffffff' }))
      // Klappzifferntafel: vorn die Variablen, hinten groß das Ergebnis
      const TB = 2.5, TH = .92, tg = geo().kiste(TB, TH, .15, metall, { fase: .03 }), tafel = k.teil3(tg)
      const staender = geo(); for (const s of [-1, 1]) { staender.an(T(s * (TB / 2 + .06), 1.17, -.62)).kiste(.07, .6, .1, lackD, { boden: true, fase: .012 }); staender.an(X(T(s * (TB / 2 + .1), 1.7, -.62), RZ(s * Math.PI / 2))).rund(.05, .05, 14, messing) }
      k.teil3(staender)
      const zeichen = c => k.schrift(c, { w: 128, h: 184, gr: 158, grund: '#0e1016', farbe: '#f7efd8', nachher: (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, h / 2 - 2, w, 4); x.fillStyle = '#ffffff12'; x.fillRect(0, 0, w, h / 2) } })
      const halb = geo().flaeche(1, 1, { f: '#ffffff', rau: .55, bild: true, glatt: true })
      const klappe = (w, h) => { const o = k.teil3(halb), u = k.teil3(halb), a = k.teil3(halb), b = k.teil3(halb), W = w, HH = h / 2
        return (m, folge, p) => {
          const n = folge.length - 1, q = klemm(p) * n, i = Math.min(Math.floor(q), Math.max(0, n - 1)), v = n ? sanft(klemm(q - i)) : 1, A = folge[i], Z = folge[Math.min(i + 1, n)]
          for (const t of [o, u, a, b]) t.an = true
          o.bild = zeichen(Z); o.uv = [0, 0, 1, .5]; o.m = X(m, T(0, HH / 2, 0), S(W, HH, 1)); u.bild = zeichen(v >= 1 ? Z : A); u.uv = [0, .5, 1, .5]; u.m = X(m, T(0, -HH / 2, 0), S(W, HH, 1))
          a.an = v < .5; a.bild = zeichen(A); a.uv = [0, 0, 1, .5]; a.m = X(m, T(0, 0, .006), RX(v * Math.PI), T(0, HH / 2, 0), S(W, HH, 1))
          b.an = v >= .5 && v < 1; b.bild = zeichen(Z); b.uv = [0, .5, 1, .5]; b.m = X(m, T(0, 0, .006), RX((v - 1) * Math.PI), T(0, -HH / 2, 0), S(W, HH, 1))
        }
      }
      const zellen = [0, 1].map(() => [0, 1, 2].map(() => klappe(.27, .37))), gross = [0, 1, 2].map(() => klappe(.44, .74))
      const nameG = geo().flaeche(1, .3, { f: '#ffffff', rau: .7, bild: true, glatt: true }), namen = [0, 1, 2].map(() => k.teil3(nameG))
      const tafelname = n => k.schrift(n || ' ', { w: 384, h: 115, gr: 74, dick: 700, font: '"Sometype Mono", monospace', grund: '#2a2f3c', farbe: '#ffcf5a' })
      // Drei Klappfelder. Zahlen mit mehr als drei Stellen rücken zu zweit zusammen, damit keine Ziffer fehlt.
      const drei = v => { const s = v === undefined ? '' : AK.zeig(v), g = Math.max(1, Math.ceil(s.length / 3)), n = s.length; return [2, 1, 0].map(i => s.slice(Math.max(0, n - (i + 1) * g), Math.max(0, n - i * g)) || ' ') }
      const rausch = (a, b, i, n) => { const f = [a]; for (let j = 0; j < n; j++) f.push(String((j * 7 + i * 3 + (b.charCodeAt(0) || 0)) % 10)); f.push(b); return f }
      const drehe = (alt, neu, i, n) => alt === neu ? [neu] : neu === ' ' ? [alt, ' '] : rausch(alt, neu, i, n)

      let lauf = { band: [] }, gleise = null, weg = [], halte = [], lamp = [], weichen = [], reihen = [], ziel = '', orte = []
      // ---- Gleisplan aus dem Baum des Programms ----
      function plane(baum, band) {
        const OFF = .36, el = []; let x = .35; BY = baum.some(s => s.nein) ? 0 : -.15
        for (const s of baum) {
          if (s.art === 'if') {
            const n = Math.max(s.ja.length, s.nein ? s.nein.length : 0, 1), a = { art: 'if', s, xa: x + .1, block: [] }; x += .62
            for (let i = 0; i < n; i++) { a.block.push(x); x += .72 } x -= .12; a.xb = x + .05; x += .34; el.push(a)
          } else { el.push({ art: 'halt', s, x }); x += .62 }
        }
        const ende = x + .12, m = PB - .32, f = Math.min(1.15, m / (ende + .12)), X0 = -(ende + .02) * f / 2, U = v => X0 + v * f
        const strecken = [], scheiben = []; weichen = []; orte = []
        const schr = .24 / f
        let letzter = 0
        for (const e of el) {
          if (e.art === 'halt') { scheiben.push([U(e.x), 0, e.s.zeile]); e.o = [U(e.x), 0] }
          else {
            const a = e.xa, b = e.xb, no = e.s.nein ? -OFF : 0
            strecken.push([[U(letzter), 0], [U(a), 0]])
            const ja = [[U(a), 0], [U(a + schr), OFF], [U(b - schr), OFF], [U(b), 0]], nein = e.s.nein ? [[U(a), 0], [U(a + schr), -OFF], [U(b - schr), -OFF], [U(b), 0]] : [[U(a), 0], [U(b), 0]]
            strecken.push(ja, nein); letzter = b
            e.o = [U(a) - .1, 0]; e.ja = ja; e.nein = nein; e.wj = Math.atan2(OFF, U(a + schr) - U(a)); e.wn = Math.atan2(no, U(a + schr) - U(a))
            scheiben.push([U(a) - .1, 0, e.s.zeile]); e.s.ja.forEach((q, i) => scheiben.push([U(e.block[i]), OFF, q.zeile])); if (e.s.nein) e.s.nein.forEach((q, i) => scheiben.push([U(e.block[i]), -OFF, q.zeile]))
            weichen.push(e)
          }
        }
        strecken.push([[U(letzter), 0], [U(ende), 0]]); letzter = U(ende)
        // Der Weg, den der Zug bei diesem Band wirklich nimmt, und wo er bei welchem Schritt hält
        weg = [[U(0), 0]]; halte = []; const dazu = p => { const l = weg[weg.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 1e-4) weg.push(p) }
        const lang = () => { let s = 0; for (let i = 1; i < weg.length; i++) s += Math.hypot(weg[i][0] - weg[i - 1][0], weg[i][1] - weg[i - 1][1]); return s }
        let offen = null
        band.forEach((s, i) => {
          const zu = () => { if (offen) { offen.r.slice(offen.n).forEach(dazu); offen = null } }
          if (s.art === 'if') { zu(); const e = weichen.find(q => q.s.zeile === s.zeile); dazu(e.o); halte[i] = lang(); offen = { r: s.ja ? e.ja : e.nein, n: 0, e, ja: s.ja } }
          else if (s.art === 'fertig' || s.art === 'fehler') { zu(); dazu([letzter - .1, 0]); halte[i] = lang() }
          else {
            const im = offen && (offen.ja ? offen.e.s.ja : offen.e.s.nein || []).findIndex(q => q.zeile === s.zeile)
            if (offen && im >= 0) { offen.r.slice(offen.n, 2).forEach(dazu); offen.n = 2; dazu([U(offen.e.block[im]), offen.r[1][1]]); halte[i] = lang() }
            else { zu(); const e = el.find(q => q.art === 'halt' && q.s.zeile === s.zeile); if (e) dazu(e.o); halte[i] = lang() }
          }
        })
        // Schienen als flache Leisten
        if (gleise) k.entferne(gleise)
        const g = geo(), leiste = { f: '#d9cfae', rau: .45, glatt: true }, tief = { f: '#0a1413', rau: .8, glatt: true }
        lamp = []
        for (const st of strecken) for (let i = 1; i < st.length; i++) {
          const [ax, ay] = st[i - 1], [bx, by] = st[i], l = Math.hypot(bx - ax, by - ay), w = Math.atan2(by - ay, bx - ax), M = X(PV(), T((ax + bx) / 2, (ay + by) / 2, .012), RZ(w))
          g.an(M).kiste(l + .06, .1, .012, tief, { fase: 0 }); for (const s of [-1, 1]) g.an(X(M, T(0, s * .034, .01))).kiste(l + .03, .016, .022, leiste, { fase: .004 })
          const n = Math.max(1, Math.round(l / .12)); for (let j = 0; j < n; j++) { const v = (j + .5) / n; lamp.push([misch(ax, bx, v), misch(ay, by, v)]) }
        }
        // Prellbock am Ende
        g.an(X(PV(), T(letzter + .06, 0, .06))).kiste(.06, .22, .11, { f: '#c23a2d', rau: .4 }, { fase: .012 }); g.an(X(PV(), T(letzter + .025, 0, .07))).kiste(.03, .16, .05, creme, { fase: .006 })
        gleise = k.teil3(g)
        // Platte bemalen
        const px = v => (v / PB + .5) * 1088, py = v => (.5 - (v + BY) / PH) * 544
        plan.male((c, w, h) => {
          c.fillStyle = '#17332f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffffff0d'; c.lineWidth = 2
          for (let i = 0; i < w; i += 34) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke() } for (let i = 0; i < h; i += 34) { c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke() }
          c.textAlign = 'center'; c.textBaseline = 'middle'
          for (const e of weichen) {
            const x0 = px(e.ja[1][0]) - 6, x1 = px(e.ja[2][0]) + 6
            const feld = (y, r) => { c.fillStyle = '#efe4c61f'; c.beginPath(); c.roundRect(x0, r > 0 ? y - 34 : y - 104, x1 - x0, 138, 16); c.fill(); c.fillStyle = '#f3e8c9'; c.font = '700 74px "Sometype Mono", monospace'; const m = (x0 + x1) / 2, w = Math.max(48, (x1 - x0) / 2 - 22); c.fillText('{', m - w, y + r * 62); c.fillText('}', m + w, y + r * 62) }
            feld(py(OFF), -1); if (e.s.nein) feld(py(-OFF), 1)
            const mx = (px(e.ja[0][0]) + px(e.ja[1][0])) / 2
            c.font = '700 40px "Sometype Mono", monospace'; c.fillStyle = '#8fe0b0'; c.fillText('ja', mx - 44, py(OFF / 2) - 30); c.fillStyle = '#ffa08a'; c.fillText('nein', e.s.nein ? mx - 62 : (px(e.nein[0][0]) + px(e.nein[1][0])) / 2, e.s.nein ? py(-OFF / 2) + 34 : py(0) + 48)
          }
          for (const [x, y, z] of scheiben) { c.beginPath(); c.arc(px(x), py(y) + (y < 0 ? 62 : y > 0 ? -62 : 62), 27, 0, 7); c.fillStyle = '#e8b53a'; c.fill(); c.fillStyle = '#17201f'; c.font = `800 42px ${AK.SCHRIFT}`; c.fillText(z, px(x), py(y) + (y < 0 ? 65 : y > 0 ? -59 : 65)) }
        })
      }
      const ort = s => { s = Math.max(0, s); for (let i = 1; i < weg.length; i++) { const a = weg[i - 1], b = weg[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s <= l || i === weg.length - 1) { const v = klemm(s / (l || 1)); return [misch(a[0], b[0], v), misch(a[1], b[1], v)] } s -= l } return weg[0] || [0, 0] }
      const M = { welt: X(T(-.2, 0, .02), RY(DREH), S(.9)), lampe2: 0,
        lade(l) {
          lauf = l; const f = l.band[l.band.length - 1]; ziel = f ? f.name : ''
          reihen = []; for (const s of l.band) if (s.name && !reihen.includes(s.name)) reihen.push(s.name)
          reihen = reihen.slice(0, 2); plane(l.baum, l.band)
        },
        bild(x, uhr) {
          const n = lauf.band.length, i = klemm(Math.floor(x), 0, Math.max(0, n - 1)), u = klemm(x - i), s = lauf.band[i] || {}
          const fahrt = teil(u, 0, s.art === 'if' ? .42 : .5), st = misch(i ? halte[i - 1] || 0 : 0, halte[i] || 0, fahrt), [zx, zy] = ort(st), a = ort(st + .07), b = ort(st - .07), w = Math.atan2(a[1] - b[1], (a[0] - b[0]) || 1e-6)
          const rollt = fahrt > 0 && fahrt < 1 ? Math.sin(x * 60) * .002 : 0
          const PL = PV(); zug.m = X(PL, T(zx, zy, .012 + rollt), RZ(w)); licht.m = X(PL, T(zx + Math.cos(w) * .24, zy + Math.sin(w) * .24, .1), S(.34)); licht.ton = [1, 1, 1, .55]
          // Weichen und Signale
          zunge.forEach((t, j) => {
            const e = weichen[j]; t.an = mast[j].an = hof[j].an = auge[j * 2].an = auge[j * 2 + 1].an = !!e; if (!e) return
            const si = lauf.band.findIndex(q => q.art === 'if' && q.zeile === e.s.zeile), q = lauf.band[si], da = si < 0 ? 0 : i > si ? 1 : i === si ? u : 0, ent = teil(da, .56, .72)
            const zw = si >= 0 ? misch(j % 2 ? e.wj * .0 + e.wn : e.wn, q.ja ? e.wj : e.wn, wippe(ent)) : e.wn
            const frage = si >= 0 && da > .42 && ent < 1 ? .5 + .5 * Math.sin(uhr * 14) : 0
            t.m = X(PL, T(e.ja[0][0], 0, .012), RZ(misch(e.s.nein && !ent ? 0 : e.wn, zw, si >= 0 ? 1 : 0))); t.ton = [1, .8, .35, 1]; t.licht = .15 + ent * .5
            const mx = e.ja[0][0] - .16, my = .33; mast[j].m = X(PL, T(mx, my, .05))
            const gr = si >= 0 && q.ja ? ent : 0, ro = si >= 0 && !q.ja ? ent : 0
            auge[j * 2].m = X(PL, T(mx, my + .062, .06)); auge[j * 2].ton = [.2, .95, .5, 1]; auge[j * 2].licht = gr * 2.4 + frage * .5; auge[j * 2 + 1].m = X(PL, T(mx, my - .062, .06)); auge[j * 2 + 1].ton = [1, .2, .14, 1]; auge[j * 2 + 1].licht = ro * 2.4 + frage * .5
            if (!gr && !frage) auge[j * 2].ton = [.06, .2, .12, 1]; if (!ro && !frage) auge[j * 2 + 1].ton = [.25, .05, .04, 1]
            hof[j].m = X(PL, T(mx, my + (gr ? .062 : -.062), .12), S(.55)); hof[j].ton = gr ? [.3, 1, .6, .7 * gr] : [1, .3, .2, .7 * ro]
          })
          // Lämpchen: gefahrener Weg gelb, freigegebener Weg weiß
          const L = lampen.werte, vor = s.art === 'if' && u > .6 ? st + .95 * teil(u, .6, .95) : st; let c = 0
          const proben = []; for (let q = 0; q <= vor + .01; q += .06) proben.push([...ort(q), q])
          for (const [lx, ly] of lamp) { if (c >= 120) break; let an = 0; for (const p of proben) if (Math.abs(p[0] - lx) < .05 && Math.abs(p[1] - ly) < .05) { an = p[2] <= st ? 1 : 2; break } L.set([lx, ly + BY, .02, .017, ...(an === 1 ? [1, .72, .2, 1.5] : an ? [.75, 1, .85, 1.6] : [.1, .13, .12, 0])], c++ * 8) }
          lampen.zahl = c; lampen.neu = true; lampen.m = PL0
          // Tafel
          const ende = s.art === 'fertig', kipp = ende ? sanft(teil(u, .3, .62)) : 0, TM = X(T(0, 1.7, -.62), RX(-kipp * Math.PI)); tafel.m = TM
          const stand = {}; for (let j = 0; j < i; j++) { const q = lauf.band[j]; if (q.name && q.art !== 'if') stand[q.name] = q.wert }
          reihen.forEach((name, r) => {
            const eins = reihen.length === 1, y = eins ? 0 : r ? -.205 : .205, g = eins ? 1.35 : 1, neu = s.name === name && (s.art === 'let' || s.art === '='), alt = drei(stand[name]), jetzt = neu ? drei(s.wert) : alt, da = name in stand || (neu && u > .4)
            namen[r].an = true; namen[r].bild = tafelname(da ? name : ' '); namen[r].m = X(TM, T(-.62, y, .078), S(1.02 * (eins ? 1.1 : 1), eins ? 1.2 : 1, 1))
            zellen[r].forEach((z, c) => z(X(TM, T(.42 + (c - .5) * .3 * g - (eins ? .02 : 0), y, .084), S(g)), neu ? drehe(alt[c], jetzt[c], c + i, 3 + c) : [alt[c]], teil(u, .5, .9)))
          })
          for (let r = reihen.length; r < 2; r++) { namen[r].an = false; zellen[r].forEach(z => z(S(0), [' '], 1)) }
          // Rückseite: groß das Ergebnis (steht auf dem Kopf, bis die Tafel kippt)
          const RM = X(TM, RX(Math.PI)), erg = ende ? drei(s.wert) : [' ', ' ', ' ']
          namen[2].an = kipp > 0; namen[2].bild = tafelname(ziel); namen[2].m = X(RM, T(-.76, 0, .078), S(.9, 1.2, 1))
          gross.forEach((z, c) => z(X(RM, T(.02 + c * .47, 0, .084)), ende ? drehe(' ', erg[c], c + 4, 4 + c) : [' '], teil(u, .55, .92)))
          M.lampe2 = ende ? teil(u, .6, .95) * .7 : 0
        }
      }
      return M
    }
  })
})()
