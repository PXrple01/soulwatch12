// Band 4 · Der Aufzug ([ ])
// Jedes Stockwerk ist ein Fach der Liste: blaues Hausnummernschild = Nummer, hinter dem Rollladen wohnt der Wert.
// Der Aufzug holt Werte ab und bringt sie aufs Dach. push setzt oben ein neues Stockwerk auf.
;(() => {
  'use strict'
  const AK = globalThis.AK
  const DREH = -.24, B = 1.66, D = .98, FX = -.2, SX = .56, FB = .72
  AK.modell('aufzug', {
    buehne: { eye: [-2.35, 1.45, 7], t: .215, b: -.25, cx: .03 },
    fuss: { x: .02, z: 0, y: .037, w: B / 2 + .02, d: D / 2 + .02, dreh: DREH, weich: 4, tief: .7, schatten: .42, reich: 3.6 },
    licht: { richtung: [-.75, .85, .9], sonne: '#ffd9a4', kraft: 1.0, himmel: '#8fcfd0', boden: '#5a5560', hell: .46, mitte: [0, 1.3, 0], radius: 2.1, lampe1: [1.8, .9, 1.5, '#ffc070', .5], lampe2: [0, 2.4, 1.0, '#ffb45a', 0], schimmer: [0, .03, .05] },
    bauen(k) {
      const { T, S, RX, RY, RZ, X, geo, teil, misch, sanft, klemm, wippe, fall } = k
      const putz = { f: '#cf5f45', rau: .85 }, putzD = { f: '#a94a38', rau: .85 }, band = { f: '#f0dcb8', rau: .6 }, beton = { f: '#8f8a86', rau: .85 }, tief = { f: '#141c26', rau: .8, glatt: true }, chrom = { f: '#c8d2da', rau: .2, metall: .9, glatt: true }, stahl = { f: '#2b3644', rau: .45, metall: .5, glatt: true }, emaille = { f: '#1d35d4', rau: .18, glatt: true }
      let FH = .5, stock = [], lauf = { band: [] }, max = 5
      // Ein Stockwerk von Einheitshöhe 1, wird auf FH gestreckt (nur die Höhe ändert sich)
      const g = geo(), w = .05, fu = .2, fo = .84
      g.an(T(-B / 2 + (FX - FB / 2 + B / 2) / 2, 0, 0)).kiste(FX - FB / 2 + B / 2, 1, D, putz, { boden: true, fase: 0 })       // links vom Fenster
      const m0 = FX + FB / 2, m1 = SX - .19; g.an(T((m0 + m1) / 2, 0, 0)).kiste(m1 - m0, 1, D, putz, { boden: true, fase: 0 })   // zwischen Fenster und Schacht
      const r0 = SX + .19; g.an(T((r0 + B / 2) / 2, 0, 0)).kiste(B / 2 - r0, 1, D, putz, { boden: true, fase: 0 })
      g.an(T(FX, 0, 0)).kiste(FB, fu, D, putz, { boden: true, fase: 0 }); g.an(T(FX, fo, 0)).kiste(FB, 1 - fo, D, putz, { boden: true, fase: 0 })
      g.an(T(FX, 0, -.1)).kiste(FB + .1, 1, D - .3, tief, { boden: true, fase: 0 }); g.an(T(SX, 0, -.14)).kiste(.44, 1, D - .3, tief, { boden: true, fase: 0 })
      g.an(T(0, .925, 0)).kiste(B + .07, .075, D + .07, band, { boden: true, fase: 0 }); g.an(T(FX, fu - .05, D / 2 + .015)).kiste(FB + .1, .05, .07, band, { boden: true, fase: 0 })
      for (const s of [-1, 1]) g.an(T(FX + s * (FB / 2 + .022), fu, D / 2 + .008)).kiste(.044, fo - fu, .03, band, { boden: true, fase: 0 })
      for (const s of [-1, 1]) g.an(T(SX + s * .185, 0, D / 2 + .008)).kiste(.022, 1, .03, chrom, { boden: true, fase: 0 })
      // Seitenfenster an der linken Wand
      for (const z of [-.27, .02, .31]) { g.an(T(-B / 2 - .006, .3, z)).kiste(.02, .46, .17, band, { boden: true, fase: 0 }); g.an(T(-B / 2 - .012, .33, z)).kiste(.02, .4, .13, z ? { f: '#ffcf7d', rau: .4, licht: z > .1 ? .9 : .5, glatt: true } : { f: '#1b2b3a', rau: .15, glatt: true }, { boden: true, fase: 0 }) }
      const wohnG = geo().flaeche(FB, 1, { f: '#ffffff', rau: .6, bild: true, glatt: true }), ladenG = geo().flaeche(FB, 1, { f: '#ffffff', rau: .5, bild: true, glatt: true }), schildG = geo().kiste(.19, .19, .018, emaille, { fase: .006 }), schildF = geo().flaeche(.185, .185, { f: '#ffffff', rau: .16, bild: true, glatt: true })
      const lamellen = k.bild(64, 256, (c, w, h) => { for (let y = 0; y < h; y += 16) { const q = c.createLinearGradient(0, y, 0, y + 16); q.addColorStop(0, '#dfe8dd'); q.addColorStop(.7, '#a9bdb4'); q.addColorStop(.86, '#5f756f'); q.addColorStop(1, '#3f524e'); c.fillStyle = q; c.fillRect(0, y, w, 16) } }, { kachel: true })
      const wohnt = v => k.schrift(AK.zeig(v), { w: 320, h: 210, gr: 178, breit: .86, farbe: '#2a1430', vorher: (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#ffdf96'); q.addColorStop(1, '#ffb851'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff40'; c.fillRect(0, 0, 34, h); c.fillRect(w - 34, 0, 34, h) } })
      const nummer = i => k.schrift(String(i), { w: 128, h: 128, gr: 104, grund: '#1d35d4', farbe: '#ffffff', vorher: (c, w, h) => { c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.roundRect(8, 8, w - 16, h - 16, 14); c.stroke() } })
      for (let i = 0; i < 6; i++) stock.push({ t: k.teil3(g), w: k.teil3(wohnG), l: k.teil3(ladenG, { bild: lamellen }), s: k.teil3(schildG), n: k.teil3(schildF) })
      const licht = [0, 1, 2, 3, 4, 5].map(() => k.schein({ f: '#ffc566' }))
      // Sockel, Dach, Aufzug
      const so = geo(); so.an(T(0, 0, 0)).kiste(B + .16, .05, D + .16, beton, { boden: true, fase: .012 }); so.an(T(0, .05, D / 2 + .16)).kiste(B - .2, .03, .3, beton, { boden: true, fase: .01 }); for (const x of [-.72, .2]) { so.an(T(x, .05, D / 2 + .14)).kiste(.17, .1, .13, { f: '#2f6f62', rau: .5 }, { boden: true, fase: .012 }); for (let i = 0; i < 5; i++) so.an(T(x - .055 + i * .028, .19 + (i % 2) * .02, D / 2 + .14 + (i % 3 - 1) * .03)).kugel(.045, 6, { f: ['#5d9a55', '#4a8550'][i % 2], rau: .9 }) } k.teil3(so)
      const da = geo(); da.kiste(B + .1, .07, D + .1, band, { boden: true, fase: .012 }); da.an(T(0, .07, 0)).kiste(B - .04, .02, D - .04, beton, { boden: true, fase: 0 }); da.an(T(.56, .07, -.2)).kiste(.34, .2, .34, putzD, { boden: true, fase: .012 }); for (const x of [-.62, -.2, .22, .64]) { da.an(T(x, .07, .3)).kiste(.03, .2, .03, stahl, { boden: true, fase: 0 }); da.an().rohr([[x, .07, .02], [x, .3, .27]], .012, 5, stahl) } da.an(T(-.55, .07, -.25)).rund(.012, .62, 6, stahl); da.an(T(-.55, .56, -.25)).kiste(.2, .012, .012, stahl); const dach = k.teil3(da)
      const TB = 1.58, TH = .6, tafel = k.teil3(geo().kiste(TB, TH, .07, stahl, { boden: true, fase: .015 })), schrift = k.teil3(geo().an(T(0, TH / 2, .037)).flaeche(TB - .07, TH - .07, { f: '#ffffff', rau: .5, bild: true, glatt: true })), birnen = k.teil3(geo().kugel(1, 5, { f: '#ffffff', rau: .3, glatt: true }), { viele: 44, schatten: false }), hof = k.schein({ f: '#ffb04a' })
      const leucht = (name, v, an) => k.schrift(AK.zeig(v), { w: 768, h: 270, gr: 1, marke: name + an, farbe: '#0000', nachher: (c, w, h) => {
        c.fillStyle = '#101a33'; c.fillRect(0, 0, w, h); const t = AK.zeig(v), un = v === undefined
        c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.font = '700 96px "Sometype Mono", monospace'; const lb = c.measureText(name + ' =').width; let gr = un ? 130 : 240; const f = () => { c.font = `800 ${gr}px ${AK.SCHRIFT}` }; f(); while (c.measureText(t).width > w - lb - 110) { gr -= 6; f() }
        const tb = c.measureText(t).width, x0 = (w - lb - 34 - tb) / 2, H = c.measureText('0').actualBoundingBoxAscent, y = h / 2 + H / 2
        const zug = (farbe, schein) => { c.shadowColor = schein; c.shadowBlur = an ? 26 : 0; c.fillStyle = farbe }
        zug(an ? '#9fd4ff' : '#26365c', '#4a8fff'); c.font = '700 96px "Sometype Mono", monospace'; c.fillText(name + ' =', x0, h / 2 + 30); f(); zug(an ? '#ffc247' : '#26365c', '#ff8a1f'); if (an) { c.fillText(t, x0 + lb + 34, y); c.fillText(t, x0 + lb + 34, y) }
      } })
      const kab = geo(); kab.an(T(0, .02, 0)).kiste(.33, .03, .3, chrom, { boden: true, fase: .006 }); kab.an(T(0, .93, 0)).kiste(.33, .05, .3, chrom, { boden: true, fase: .008 }); for (const x of [-.15, .15]) kab.an(T(x, .05, .13)).kiste(.02, .9, .02, chrom, { boden: true, fase: 0 }); const kabine = k.teil3(kab), innen = k.teil3(geo().an(T(0, .5, -.02)).flaeche(.29, .86, { f: '#ffffff', rau: .5, bild: true, glatt: true })), seil = k.teil3(geo().kiste(.012, 1, .012, stahl, { boden: true, fase: 0 })), kabschein = k.schein({ f: '#ffd88a' })
      const drin = t => k.schrift(t || ' ', { w: 160, h: 220, gr: 170, breit: .82, farbe: '#17203f', vorher: (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#fffbe6'); q.addColorStop(1, '#ffe9a8'); c.fillStyle = q; c.fillRect(0, 0, w, h) } })
      // Kran für push, fliegende Zahl
      const haken = k.teil3(geo().an(T(0, .0, 0)).kiste(.5, .03, .03, { f: '#f0b429', rau: .4 }, { boden: true, fase: .006 }).an(T(0, .03, 0)).rund(.01, 3, 6, stahl)), zahlT = [0, 1].map(() => k.teil3(geo().flaeche(1, 1, { f: '#ffffff', rau: .6, durch: true, glatt: true }), { misch: true }))
      const zahlB = v => k.schrift(AK.zeig(v), { w: 256, h: 256, gr: 230, breit: .92, farbe: '#ffe08a', vorher: () => {}, nachher: (c, w, h) => { c.globalCompositeOperation = 'destination-over'; c.shadowColor = '#5a1f10'; c.shadowBlur = 0; const t = AK.zeig(v); c.fillStyle = '#5a1f10'; c.textAlign = 'center'; const H = c.measureText('0').actualBoundingBoxAscent; for (const [x, y] of [[5, 5], [-3, 3], [3, -3], [-3, -3]]) c.fillText(t, w / 2 + x, h / 2 + H / 2 + y) } })
      const M = { welt: X(T(.02, .037, 0), RY(DREH)), lampe2: 0,
        lade(l) { lauf = l; max = 1; for (const s of l.band) for (const v of s.sicht || []) if (Array.isArray(v.wert)) max = Math.max(max, v.wert.length); max = Math.min(6, max); FH = Math.min(.47, 1.84 / max) },
        bild(x, uhr, neugier) {
          const n = lauf.band.length, i = klemm(Math.floor(x), 0, Math.max(0, n - 1)), u = klemm(x - i), s = lauf.band[i] || {}
          const liste = q => { const v = q && (q.sicht || []).find(e => Array.isArray(e.wert)); return v && v.wert }
          const erste = liste(lauf.band.find(liste)) || [], vorher = i ? liste(lauf.band[i - 1]) || erste : erste, jetzt = liste(s) || vorher
          const Y0 = .05, y = q => Y0 + q * FH, auf = new Array(6).fill(0), hell = new Array(6).fill(0), werte = vorher.slice()
          const alt = vorher.length; let hub = 0, neuX = 0, neuY = 0, schwebt = -1, z0 = alt, wuchs = 1, inKab = '', kabY = 0, zahl = []
          // Wo steht der Aufzug am Anfang dieses Schritts? Nach dem Abholen immer oben am Dach.
          const holt = q => q && q.art === 'let' && !Array.isArray(q.wert) && q.rechnung && q.rechnung.liest.some(e => e.nr !== undefined || e.laenge)
          let start = 0, tr = ''; for (let j = 0; j < i; j++) if (holt(lauf.band[j])) { start = (liste(lauf.band[j]) || []).length - .0; tr = AK.zeig(lauf.band[j].wert) }
          kabY = Math.min(start, Math.max(0, z0 - 1)); inKab = tr
          if (s.art === 'let' && Array.isArray(s.wert)) { const N = s.wert.length; for (let q = 0; q < N; q++) { auf[q] = teil(u, .06 + q * .4 / N, .24 + q * .4 / N) * (1 - teil(u, .8, .98)); hell[q] = auf[q] } }
          else if (s.art === '=' && s.nr !== undefined && s.nr < 6) {
            // Eine Nummer über dem Dach: Dann wachsen erst die fehlenden Stockwerke aus dem Haus
            const q = s.nr; if (q >= alt) { z0 = q + 1; wuchs = teil(u, .02, .34) } auf[q] = teil(u, .02, .2) * (1 - teil(u, .84, 1)) * (wuchs < 1 ? 0 : 1); const a = klemm((u - .2) / .36), b = klemm((u - .42) / .34)
            werte[q] = u < .2 ? s.alt : b >= 1 ? s.wert : undefined
            if (a > 0 && a < 1 && s.alt !== undefined) zahl.push([s.alt, FX - a * 1.5, y(q) + FH * .5 + .5 * a - 1.5 * a * a, D / 2 + .05 + a * .5, .34, a * 1.6]); if (b > 0 && b < 1) zahl.push([s.wert, FX, y(q) + FH * .52 + (1 - fall(b)) * 1.2, D / 2 + .05 + .4 * (1 - b), .34, 0])
          } else if (s.art === 'push') {
            hub = teil(u, .02, .26); schwebt = s.nr; werte[s.nr] = s.wert; z0 = jetzt.length; const a = teil(u, .16, .6), b = teil(u, .58, .72); neuX = (1 - a) * 2.4; neuY = (1 - b) * .16; auf[s.nr] = 1 - teil(u, .82, .98)
          } else if (holt(s)) {
            const l = s.rechnung.liest, zaehl = l.some(e => e.laenge), f = l.filter(e => e.nr !== undefined), N = jetzt.length, st = (zaehl ? 1 : 0) + f.length, W = .74 / st, von = 0
            let ab = 0, ort = kabY; inKab = ''
            if (zaehl) { const v = klemm(u / W), q = v * N; ort = Math.min(N - 1, misch(Math.min(kabY, 0), N - 1, sanft(v))); const c = v >= 1 ? N : Math.max(1, Math.min(N, Math.floor(ort + 1.15))); if (u > 0) inKab = String(c); for (let e = 0; e < c && u > .02; e++) hell[e] = .9 * (f.length ? 1 - teil(u, W, W + .1) : 1); ab = W }
            f.forEach((e, j) => {
              const v = klemm((u - ab - j * W) / W); if (v <= 0) return
              const nr = klemm(e.nr, 0, 5), gibt = e.nr >= 0 && e.nr < N, zielY = gibt ? e.nr : N - 1
              ort = misch(ort, zielY, teil(v, 0, .42)); if (gibt) { auf[nr] = Math.max(auf[nr], teil(v, .3, .55)); hell[nr] = auf[nr] }
              const c = teil(v, .6, .9); if (gibt && c > 0 && c < 1) zahl.push([e.wert, misch(FX, SX, c), y(e.nr) + FH * .5 + Math.sin(c * Math.PI) * .14, D / 2 + .06 + Math.sin(c * Math.PI) * .3, .34, 0])
              if (v > .02 && !(zaehl && v < .3)) inKab = j && c < 1 ? AK.zeig(f[0].wert) : c >= 1 ? AK.zeig(j === f.length - 1 ? s.wert : e.wert) : ''
              if (!gibt && v > .5) inKab = '?'
            })
            kabY = misch(ort, N - 1, teil(u, .76, .98)); if (u > .76) inKab = s.wert === undefined ? '?' : AK.zeig(s.wert)
          }
          const Z = z0, dachY = y(alt) + (schwebt >= 0 ? hub * FH : (z0 - alt) * FH * wuchs)
          stock.forEach((q, e) => {
            const da = e < Z || e === schwebt; for (const t of Object.values(q)) t.an = da; licht[e].an = da && auf[e] > .02; if (!da) return
            const dx = e === schwebt ? neuX : 0, yy = y(e) + (e === schwebt ? neuY : 0) - (e >= alt && e !== schwebt ? (e - alt + 1) * FH * (1 - wuchs) : 0), P = T(dx, yy, 0), v = werte[e], offen = Math.max(auf[e], neugier && e === 0 ? neugier * .12 : 0)
            q.t.m = X(P, S(1, FH, 1)); const fh = (fo - fu) * FH, my = (fo + fu) / 2 * FH
            q.w.m = X(P, T(FX, my, D / 2 - .07), S(1, fh, 1)); q.w.bild = v === undefined ? k.schrift(' ', { w: 64, h: 42, grund: '#5a3f3a' }) : wohnt(v); q.w.licht = .12 + offen * .55; q.w.an = offen > 0
            const zu = 1 - offen; q.l.an = zu > .01; q.l.m = X(P, T(FX, fo * FH - fh * zu / 2, D / 2 - .035), S(1, Math.max(.001, fh * zu), 1)); q.l.uv = [0, 1 - zu, 1, zu]
            const h = hell[e]; q.s.m = X(P, T(-B / 2 + .14, FH * .55, D / 2 + .012), S(1.02)); q.n.m = X(P, T(-B / 2 + .14, FH * .55, D / 2 + .0225), S(1.02)); q.n.bild = nummer(e); q.n.licht = h * .9; if (e >= alt && e !== schwebt) q.s.an = q.n.an = wuchs > .98
            licht[e].m = X(P, T(FX, my, D / 2 + .12), S(1.15, FH * 1.7, 1)); licht[e].ton = [1, 1, 1, .34 * auf[e]]
          })
          // Aufzug
          const ky = y(kabY) + .02 * FH; kabine.m = X(T(SX, ky, D / 2 - .16), S(1, FH * .94, 1)); innen.m = X(T(SX, ky, D / 2 - .04), S(1, FH * .94, 1)); innen.bild = drin(inKab); innen.licht = .3; seil.m = X(T(SX, ky + FH * .92, D / 2 - .16), S(1, Math.max(.01, dachY - ky - FH * .9), 1)); kabschein.m = X(T(SX, ky + FH * .5, D / 2 + .08), S(.8, FH * 1.5, 1)); kabschein.ton = [1, 1, 1, .26]
          // Dach und Leuchtreklame
          const DM = T(0, dachY, 0); dach.m = DM; const TM = X(DM, T(0, .2, .33)); tafel.m = TM; schrift.m = TM
          const f = lauf.band[n - 1], name = f && f.name || 'x', ende = s.art === 'fertig', an = ende ? (u > .5 || Math.sin(u * 95) > .2 && u > .12 ? 1 : 0) : 0
          schrift.bild = leucht(name, ende ? s.wert : undefined, an); schrift.licht = an * .75; hof.an = an > 0; hof.m = X(TM, T(0, TH / 2, .2), S(3, 1.6, 1)); hof.ton = [1, 1, 1, .4]; M.lampe2 = an
          const L = birnen.werte; let c = 0; for (const [ax, ay, bx, by, m] of [[-1, 1, 1, 1, 16], [1, 1, 1, 0, 6], [1, 0, -1, 0, 16], [-1, 0, -1, 1, 6]]) for (let q = 0; q < m; q++) { const v = q / m; L.set([misch(ax, bx, v) * (TB / 2 - .018), misch(ay, by, v) * (TH - .036) + .018, .042, .017, 1, .8, .45, an ? ((c + Math.floor(uhr * 7)) % 3 ? 1.2 : 2.6) : .12], c++ * 8) } birnen.zahl = c; birnen.neu = true; birnen.m = TM
          haken.an = schwebt >= 0 && u < .8; haken.m = T(neuX, y(schwebt) + neuY + FH + (u > .7 ? (u - .7) * 14 : 0), 0)
          zahlT.forEach((t, j) => { const q = zahl[j]; t.an = !!q; if (q) { t.m = X(T(q[1], q[2], q[3]), RZ(q[5]), S(q[4])); t.bild = zahlB(q[0]); t.licht = .3 } })
        }
      }
      return M
    }
  })
})()
