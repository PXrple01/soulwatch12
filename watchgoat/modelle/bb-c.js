// Breaking Bad · Der Kolben.
// Ruhe: Über der Flamme blubbert der Erlenmeyerkolben, die Lösung ist trüb und gelblich.
// Berührung: Die Lösung färbt sich blau, Kristalle sinken zu Boden und auf dem Etikett erscheint die Folge.
AL.model('bb-c', {
  cam: { eye: [.12, .32, 2.3], at: [0, .0, 0], fov: 32 },
  light: { key: [-.5, .8, .5], shade: '#56685e', rim: '#e8fff0', ink: '#0c1410' },
  open: 1.4, close: .7,
  build(k) {
    const { X, T, S, RX, RY, RZ, seg, settle, lerp, PI, TAU } = k
    const B = -.05 // Boden des Kolbens
    // Kolben-Außenform (Radius bei Höhe y)
    const R = y => y < .06 ? .3 : y < .42 ? .3 - (y - .06) / .36 * .19 : .105
    const glassProf = [[0, 0], [.28, 0], [.3, .02], [.3, .06], [.11, .42], [.105, .58], [.125, .6], [.125, .62], [.095, .62], [.088, .58], [.09, .42], [.28, .07], [.28, .025], [0, .025]]
    const glass = k.part(k.geo().at(T(0, B, 0)).lathe(glassProf, 48, '#dff5ff', { smooth: true }), { blend: 1, tint: [1, 1, 1, .26], outline: .008 })
    const LV = .3, rl = R(LV) - .022
    const liquid = k.part(k.geo().at(T(0, B, 0)).lathe([[0, .026], [.276, .026], [.276, .07], [rl, LV], [0, LV]], 48, '#ffffff', { smooth: true }), {})
    const bub = k.part(k.geo().sphere(.016, 6, '#ffffff', { f: 2 }), { inst: [], blend: 1 })
    for (let j = 0; j < 14; j++) bub.inst.push({ m: k.I(), tint: [1, 1, 1, .7], x: Math.sin(j * 2.4) * .17, z: Math.cos(j * 2.4) * .12, d: j / 14, s: .6 + (j % 4) * .2 })
    const crys = k.part(k.geo().lathe([[0, -.03], [.025, 0], [0, .03]], 4, '#8fd6ff', { f: 2 }), { inst: [] })
    for (let j = 0; j < 9; j++) crys.inst.push({ m: k.I(), x: Math.sin(j * 1.9 + .4) * .16, z: Math.cos(j * 1.9 + .4) * .1, d: (j % 5) / 5 * .3, r: j * .7 })
    // Etikett auf der Schräge (eigener Drehkörper-Ausschnitt, damit es anliegt)
    const lab = (y0, y1) => [[R(y0) + .004, B + y0], [R(y1) + .004, B + y1]]
    const labTex = k.tex(512, 256), numTex = k.tex(512, 256)
    const label = k.part(k.geo().lathe(lab(.085, .34), 14, '#ffffff', { a0: -.8, a1: .8, f: 1 }), { tex: labTex })
    const number = k.part(k.geo().lathe(lab(.085, .34), 14, '#ffffff', { a0: -.8, a1: .8, f: 1 | 8 }), { tex: numTex, blend: 1 })
    // Dreifuß mit Drahtnetz und Brenner
    const stand = k.geo()
      .at(T(0, B - .015, 0)).torus(.25, .012, 32, 6, '#4a5250')
      .at(T(0, B - .02, 0)).box(.5, .006, .5, '#7a8280')
    for (let j = 0; j < 3; j++) { const a = j * TAU / 3 + .5; stand.at(k.I()).tube([[Math.sin(a) * .25, B - .02, Math.cos(a) * .25], [Math.sin(a) * .31, -.62, Math.cos(a) * .31]], .012, 6, '#3a4240') }
    stand.at(T(0, -.6, 0)).lathe([[0, 0], [.12, 0], [.12, .03], [.04, .05], [.03, .3], [.035, .31], [0, .31]], 24, '#5a5f5e')
    const tripod = k.part(stand, { outline: .008 })
    const flameO = k.part(k.geo().at(T(0, -.29, 0)).lathe([[.035, 0], [.05, .06], [.03, .16], [0, .25]], 18, '#ff9a3a', { f: 2 }), { blend: 2, tint: [1, 1, 1, .8] })
    const flameI = k.part(k.geo().at(T(0, -.29, 0)).lathe([[.022, 0], [.03, .04], [.012, .1], [0, .14]], 14, '#6ac8ff', { f: 2 }), { blend: 2, tint: [1, 1, 1, .9] })
    const steam = k.part(k.geo().plane(.14, .14, 1, 1, '#ffffff', { f: 1 | 2 | 8 }), { tex: k.tex(64, 64, c => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, '#ffffffaa'); g.addColorStop(1, '#ffffff00'); c.fillStyle = g; c.fillRect(0, 0, 64, 64) }), blend: 1, inst: [] })
    for (let j = 0; j < 4; j++) steam.inst.push({ m: k.I(), tint: [1, 1, 1, 0], d: j / 4 })
    const murky = k.col('#c9c25a'), blue = k.col('#3aa6f0')
    return {
      number(n, i) {
        const base = (c, v) => {
          c.translate(0, 256); c.scale(1, -1)
          c.fillStyle = '#f3ecd6'; c.fillRect(0, 0, 512, 256)
          c.strokeStyle = '#2e7a3a'; c.lineWidth = 8; c.strokeRect(10, 10, 492, 236)
          c.fillStyle = '#2e7a3a'; c.font = '800 34px Barlow, sans-serif'; c.textAlign = 'left'
          c.fillText(i.multi ? 'STAFFEL ' + i.s : 'PROBE', 30, 58)
          c.fillStyle = '#7a8a80'; for (let y = 120; y < 230; y += 34) c.fillRect(30, y, 180, 4)
        }
        labTex.paint(c => base(c))
        numTex.paint(c => {
          c.translate(0, 256); c.scale(1, -1)
          c.fillStyle = '#2e7a3a'; c.fillRect(236, 18, 258, 222)
          c.strokeStyle = '#fff3d0'; c.lineWidth = 4; c.strokeRect(248, 30, 234, 198)
          c.fillStyle = '#fff3d0'; c.textAlign = 'center'
          const v = String(i.e || n)
          c.font = '800 160px Barlow, sans-serif'; AL.numFont(c, v, 160, 210); c.fillText(v, 365, 180)
          c.font = '700 30px Barlow, sans-serif'; c.fillText(i.wort || 'FOLGE', 365, 218)
          c.fillStyle = '#2e7a3a'; c.textAlign = 'left'; c.font = '800 30px Barlow, sans-serif'; c.fillText('99,1 %', 30, 140)
        })
      },
      frame(t, p, dt, clock) {
        const hue = seg(p, .05, .6), sink = seg(p, .25, 1), show = seg(p, .55, .95)
        const c = [lerp(murky[0], blue[0], hue), lerp(murky[1], blue[1], hue), lerp(murky[2], blue[2], hue)]
        liquid.tint = [c[0], c[1], c[2], 1]
        liquid.glow = .25 * hue
        const boil = 1 - .7 * hue
        bub.inst.forEach(it => {
          const f = (clock * (.5 + .5 * it.s) * boil + it.d) % 1
          const y = B + .04 + f * (LV - .06)
          const r = R(y - B) - .05, sc = Math.min(1, r / Math.hypot(it.x, it.z || 1e-3))
          it.m = X(T(it.x * sc, y, it.z * sc), S(.6 + f * .8))
          it.tint = [1, 1, 1, .6 * Math.sin(f * PI) * boil]
        })
        crys.inst.forEach(it => {
          const f = settle(Math.max(0, Math.min(1, (sink - it.d) / (1 - it.d))), .8)
          it.on = sink > it.d
          it.m = X(T(it.x * lerp(.6, 1, f), lerp(B + LV - .03, B + .05, f), it.z), RY(it.r + f * 3), RX(.4), S(.6 + .4 * f))
        })
        number.tint = [1, 1, 1, show]
        number.on = show > 0
        const fl = 1 + .08 * Math.sin(clock * 23) + .05 * Math.sin(clock * 37)
        flameO.m = X(T(0, -.29, 0), S(1, fl * (1 - .25 * hue), 1), T(0, .29, 0))
        flameI.m = X(T(0, -.29, 0), S(1, fl, 1), T(0, .29, 0))
        steam.inst.forEach(it => {
          const f = (clock * .3 + it.d) % 1
          it.m = k.bill(Math.sin(f * 5 + it.d * 9) * .05, B + .62 + f * .4, 0, .6 + f * 1.2, f)
          it.tint = [1, 1, 1, .5 * Math.sin(f * PI) * (1 - .6 * hue)]
        })
      }
    }
  }
})
