// Band 0 · Die Schublade (let)
// let steckt ein Namensschild in den Messingrahmen und legt eine Karte mit dem Wert hinein. Ein neuer Wert wirft die alte Karte hinaus.
;(() => {
  'use strict'
  const AK = globalThis.AK
  const DREH = -.2, B = 2.24, H = 2.06, D = .98
  AK.modell('schublade', {
    buehne: { eye: [-1.55, 2.25, 6], t: .125, b: -.415, cx: -.085 },
    fuss: { x: .02, z: 0, w: B / 2 + .03, d: D / 2 + .04, dreh: DREH, weich: 5, tief: .72, schatten: .5, reich: 3.4 },
    licht: { richtung: [-.5, .95, .9], sonne: '#ffe2bd', kraft: 1.02, himmel: '#8fb9bd', boden: '#6a4128', hell: .38, mitte: [0, 1.1, .2], radius: 2.1, lampe1: [-1.72, .8, .45, '#ffb050', 1.15], lampe2: [0, 1.2, 1.5, '#ffd9a0', 0], schimmer: [0, .02, .04] },
    bauen(k) {
      const { T, S, RX, RY, RZ, X, geo, teil, misch, sanft, wippe, klemm } = k
      const lack = { f: '#1d5b57', rau: .34 }, lackH = { f: '#2b756f', rau: .3 }, innen = { f: '#2b1b14', rau: .9 }, holz = { f: '#b8773a', rau: .46, holz: 'x' }, holz2 = { f: '#c98846', rau: .42, holz: 'x' }, roh = { f: '#c79a63', rau: .7, holz: 'z' }
      const messing = { f: '#d39a3e', rau: .26, metall: .92, glatt: true }, papier = { f: '#f6ead0', rau: .85, glatt: true }
      // Korpus mit echten Fächern
      const g = geo(), W = .07, zb = (B - 2 * W - .06) / 2, zh = (H - .14 - .07 - 2 * .05) / 3
      g.an(T(0, 0, 0)).kiste(B + .1, .1, D + .06, lack, { boden: true, fase: .02 })
      g.an(T(-B / 2 + W / 2, .1, 0)).kiste(W, H - .1, D, lack, { boden: true, fase: .012 }); g.an(T(B / 2 - W / 2, .1, 0)).kiste(W, H - .1, D, lack, { boden: true, fase: .012 })
      g.an(T(0, .1, 0)).kiste(B - W, .05, D - .02, lack, { boden: true }); g.an(T(0, .1, -D / 2 + .03)).kiste(B - W, H - .1, .04, innen, { boden: true }); g.an(T(0, .1, -.01)).kiste(.06, H - .12, D - .02, lack, { boden: true, fase: .008 })
      for (let r = 1; r < 3; r++) g.an(T(0, .15 + r * zh + (r - 1) * .05, -.01)).kiste(B - 2 * W, .05, D - .02, lack, { boden: true, fase: .008 })
      g.an(T(0, H - .02, 0)).kiste(B + .06, .06, D + .04, lackH, { boden: true, fase: .02 }); g.an(T(0, H + .04, 0)).kiste(B + .18, .055, D + .13, lackH, { boden: true, fase: .02 })
      // Seitenfüllung und Füße
      for (const s of [-1, 1]) { g.an(T(s * (B / 2 + .004), .3, 0)).kiste(.03, H - .52, D - .3, lackH, { boden: true, fase: .014 }); for (const t of [-1, 1]) g.an(T(s * (B / 2 - .1), -.0, t * (D / 2 - .06))).rund(.05, .02, 12, messing) }
      k.teil3(g)
      // Eine Schublade: Kasten, Front, Schildrahmen, Muschelgriff
      const sg = geo(), fb = zb - .025, fh = zh - .02, t = .8
      sg.an(T(0, 0, 0)).kiste(fb, fh, .05, holz, { fase: .014 }); sg.an(T(0, 0, .03)).kiste(fb - .09, fh - .09, .02, holz2, { fase: .009 })
      sg.an(T(0, -fh / 2 + .05, -t / 2 - .02)).kiste(fb - .06, .02, t, roh); for (const s of [-1, 1]) sg.an(T(s * (fb / 2 - .05), -.05, -t / 2 - .02)).kiste(.03, fh - .14, t, roh); sg.an(T(0, -.05, -t - .01)).kiste(fb - .08, fh - .14, .03, roh)
      const lb = .6, lh = .165, ly = .105
      for (const [x, y, w, h] of [[0, ly + lh / 2, lb + .05, .024], [0, ly - lh / 2, lb + .05, .024], [-lb / 2, ly, .024, lh], [lb / 2, ly, .024, lh]]) sg.an(T(x, y, .052)).kiste(w, h, .026, messing, { fase: .007 })
      for (const s of [-1, 1]) sg.an(X(T(s * (lb / 2 + .034), ly, .046), RX(Math.PI / 2))).rund(.012, .012, 8, messing)
      sg.an(X(T(0, -.135, .04), RX(Math.PI / 2), S(1, 1, .72))).dreh([[.15, 0], [.15, .02], [.125, .075], [.07, .1], [0, .106]], 22, messing, { weich: true, von: -Math.PI / 2, bis: Math.PI / 2 })
      sg.an(T(0, -.128, .043)).kiste(.33, .018, .012, messing, { fase: .004 })
      const laden = []
      for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
        const y = .15 + zh / 2 + (2 - r) * (zh + .05), x = (c ? 1 : -1) * (zb / 2 + .03)
        laden.push({ x, y, auf: 0, t: k.teil3(laden.g || sg), zettel: k.teil3(geo().flaeche(lb - .01, lh - .01, { ...papier, bild: true })), an: false })
      }
      const zettel = n => k.schrift(n, { w: 384, h: 104, gr: 66, dick: 700, font: '"Sometype Mono", monospace', grund: '#f6ead0', farbe: '#231c1a', vorher: (x, w, h) => { x.strokeStyle = '#b5402f'; x.lineWidth = 4; x.strokeRect(9, 9, w - 18, h - 18) } })
      const leer = k.bild(64, 24, (x, w, h) => { x.fillStyle = '#d9c9a4'; x.fillRect(0, 0, w, h) })
      // Karten: Körper, Vorder- und Rückseite
      const kb = .52, kh = .66, karteG = geo().platte(k.rundeck(kb, kh, .035), .014, papier), seite = geo().flaeche(kb - .012, kh - .012, { f: '#ffffff', rau: .85, bild: true, glatt: true })
      const wert = v => k.schrift(AK.zeig(v), { w: 256, h: 324, gr: 250, breit: .86, dy: 16, grund: '#fbf2dc', farbe: '#16202a', vorher: (x, w, h) => { x.fillStyle = '#2f7fae22'; for (let y = 66; y < h; y += 26) x.fillRect(0, y, w, 2); x.fillStyle = '#c23a2d'; x.fillRect(0, 40, w, 5); x.fillStyle = '#231c1a55'; x.beginPath(); x.arc(w / 2, 20, 8, 0, 7); x.fill() } })
      const karte = () => { const a = [k.teil3(karteG), k.teil3(seite), k.teil3(seite)]; return { zeig(m, vorn, hinten = vorn, ton = 1) { a.forEach(q => { q.an = true; q.ton = [ton, ton, ton, 1] }); a[0].m = m; a[1].m = X(m, T(0, 0, .0085)); a[1].bild = wert(vorn); a[2].m = X(m, RY(Math.PI), T(0, 0, .0085)); a[2].bild = wert(hinten) }, weg() { a.forEach(q => q.an = false) } } }
      const K = [karte(), karte(), karte()]
      const schein = k.schein({ f: '#ffc25c', an: false })
      let lauf = { band: [] }, platz = {}, ziel = null
      const M = { welt: RY(DREH), lampe2: 0,
        lade(l) {
          lauf = l; platz = {}; let n = 0
          for (const s of l.band) if (s.name && !(s.name in platz)) platz[s.name] = [2, 3, 0, 1, 4, 5][n++ % 6]
          const f = l.band[l.band.length - 1]; ziel = f && f.name
        },
        bild(x, uhr, neugier) {
          const n = lauf.band.length, i = klemm(Math.floor(x), 0, Math.max(0, n - 1)), u = klemm(x - i), s = lauf.band[i]
          laden.forEach(l => { l.auf = 0; l.schild = null }); K.forEach(q => q.weg()); schein.an = false; M.lampe2 = 0
          // Was bisher passiert ist
          const inhalt = {}
          for (let j = 0; j < i; j++) { const q = lauf.band[j]; if (q.name) inhalt[q.name] = q.wert }
          for (const q in inhalt) laden[platz[q]].schild = [q, 1]
          const fach = q => laden[platz[q]], drin = (l, h, z = -.3) => X(T(l.x, l.y - .06 + h, D / 2 - .03 + l.auf + z), RX(-.16))
          if (s && s.name) {
            const l = fach(s.name)
            if (s.art === 'let' || s.art === '=') {
              const r = s.rechnung, q = r && r.liest[0], selbst = r && r.op && r.liest.some(e => e.name === s.name), kopie = q && !r.op && q.name !== s.name
              if (s.art === 'let') l.schild = u > .01 ? [s.name, wippe(teil(u, .0, .24))] : null
              const auf = teil(u, kopie ? .26 : .06, kopie ? .44 : .28) * (1 - teil(u, .82, 1))
              l.auf = auf * .56
              if (selbst) { // Karte steigt heraus, dreht sich um und trägt danach den neuen Wert
                const h = teil(u, .2, .4) * (1 - teil(u, .66, .82)), d = sanft(teil(u, .36, .64)) * Math.PI
                K[0].zeig(X(drin(l, h * .66), RX(.16 * h), RY(d)), s.alt, s.wert)
              } else {
                if (s.art === '=') { const a = klemm((u - .2) / .56); if (a < 1) K[1].zeig(X(T(l.x - a * 1.5, l.y - .06 + 3.3 * a - 5.6 * a * a, D / 2 - .33 + l.auf + teil(a, .1, .6) * 1.1), RX(-.16 - a * .8), RZ(a * 3.4)), s.alt) }
                if (kopie) { // Original bleibt liegen, eine Kopie wandert
                  const o = fach(q.name); o.auf = Math.max(o.auf, teil(u, .02, .2) * (1 - teil(u, .5, .68)) * .56)
                  K[2].zeig(drin(o, .1 * teil(u, .1, .24)), q.wert)
                  const a = teil(u, .2, .36), b = teil(u, .36, .62), c = teil(u, .62, .8), A = [o.x, o.y + .62 * a, D / 2 - .33 + o.auf + .12 * a], Z = [l.x, l.y - .06 + .62 * (1 - c), D / 2 - .33 + l.auf]
                  if (u > .18) K[0].zeig(X(T(misch(A[0], Z[0], b), misch(A[1], Z[1], b) + Math.sin(b * Math.PI) * .2, misch(A[2], Z[2], b) + Math.sin(b * Math.PI) * .25), RX(-.16), RZ(-Math.sin(b * Math.PI) * .3)), s.wert)
                } else {
                  const f = klemm((u - (s.art === '=' ? .44 : .3)) / .38), h = (1 - k.fall(f)) * 1.9
                  if (f > 0) K[0].zeig(X(drin(l, h), RZ((1 - f) * .5), RX((1 - f) * -.5)), s.wert)
                }
              }
            } else if (s.art === 'fertig') {
              const a = teil(u, 0, .3), b = wippe(teil(u, .22, .78)), ruhe = Math.sin(uhr * 1.1) * .012 * b
              l.auf = a * .6
              K[0].zeig(X(T(misch(l.x, l.x * .8, b), misch(l.y - .06, l.y + .83, b) + ruhe, misch(D / 2 - .33 + l.auf, D / 2 + .72, b)), RX(misch(-.16, .02, b)), RY(misch(0, -.02, b) + ruhe), S(misch(1, 1.72, b))), s.wert)
              M.lampe2 = b; schein.an = true; schein.m = X(T(l.x, l.y + .16, D / 2 + .34), S(1.5 * b, 1.1 * b, 1)); schein.ton = [1, 1, 1, .42 * b]
            }
          }
          if (neugier && ziel && platz[ziel] !== undefined && !(s && s.art === 'fertig')) { const l = laden[platz[ziel]]; l.auf = Math.max(l.auf, .1 * neugier) }
          laden.forEach(l => {
            const z = D / 2 - .03 + l.auf; l.t.m = T(l.x, l.y, z)
            const [name, a] = l.schild || ['', 1]; l.zettel.bild = name ? zettel(name) : leer; l.zettel.m = T(l.x + (name ? (1 - a) * .5 : 0), l.y + ly, z + .052 + (name ? (1 - a) * .1 : 0))
            if (name) l.zettel.ton = [1, 1, 1, 1]; else l.zettel.ton = [.62, .6, .55, 1]
          })
        }
      }
      return M
    }
  })
})()
