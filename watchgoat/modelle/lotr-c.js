// Der Herr der Ringe · Gandalfs Feuerwerk.
// Ruhe: Auf dem Karren steht eine Rakete mit Gandalfs Zeichen, die Lunte zischt und sprüht Funken.
// Berührung: Die Rakete schießt nach oben, zerplatzt in goldene Funken und am Himmel leuchtet der Teil.
AL.model('lotr-c', {
  cam: { eye: [.3, .05, 3], at: [0, -.12, 0], fov: 34 },
  light: { key: [-.45, .85, .5], shade: '#5a4a40', rim: '#ffd27a', ink: '#140e07' },
  open: 2, close: .8,
  build(k) {
    const { X, T, S, RX, RY, RZ, seg, settle, lerp, PI, TAU } = k
    const CY = -.62 // Ladefläche
    const cart = k.geo()
      .at(T(0, CY, 0)).box(.8, .05, .44, '#7a5530')
      .at(T(0, CY + .07, .2)).box(.8, .1, .03, '#6a4626')
      .at(T(0, CY + .07, -.2)).box(.8, .1, .03, '#6a4626')
      .at(T(.385, CY + .07, 0)).box(.03, .1, .44, '#6a4626')
      .at(T(-.385, CY + .07, 0)).box(.03, .1, .44, '#6a4626')
      .at(X(T(-.58, CY + .02, .12), RZ(.12))).box(.5, .025, .025, '#5a3a20')
      .at(X(T(-.58, CY + .02, -.12), RZ(.12))).box(.5, .025, .025, '#5a3a20')
      .at(T(0, CY + .1, 0)).box(.16, .14, .16, '#5a3a20')
    for (const z of [.25, -.25]) {
      cart.at(X(T(.18, CY - .1, z), RX(PI / 2))).torus(.12, .016, 24, 5, '#4a3018')
      for (let j = 0; j < 4; j++) cart.at(X(T(.18, CY - .1, z), RZ(j * PI / 4))).box(.24, .014, .014, '#5a3a20')
    }
    const cartP = k.part(cart, { outline: .01 })
    const bodyTex = k.tex(512, 256, c => {
      c.translate(0, 256); c.scale(1, -1) // v läuft von unten nach oben
      c.fillStyle = '#a8281c'; c.fillRect(0, 0, 512, 256)
      c.fillStyle = '#e9c65a'; c.fillRect(0, 0, 512, 18); c.fillRect(0, 238, 512, 18)
      c.strokeStyle = '#f4e2a8'; c.lineWidth = 14; c.lineCap = 'round'
      // Gandalfs Zeichen (G-Rune) vorn
      c.save(); c.translate(128, 128)
      c.beginPath(); c.moveTo(-34, -60); c.lineTo(34, 60); c.moveTo(34, -60); c.lineTo(-34, 60); c.moveTo(14, -24); c.lineTo(40, -38); c.stroke()
      c.restore()
      c.fillStyle = '#e9c65a'; for (let j = 0; j < 10; j++) { c.beginPath(); c.arc(300 + (j % 5) * 40, 70 + Math.floor(j / 5) * 110, 8, 0, TAU); c.fill() }
    })
    const RH = .5
    const rocket = k.part(k.geo()
      .at(RY(-PI / 2)).lathe([[.07, 0], [.07, RH]], 24, '#ffffff', { f: 1 })
      .at(T(0, RH, 0)).lathe([[.075, 0], [.08, .02], [.05, .12], [0, .2]], 24, '#e9c65a', { f: 4 })
      .at(T(0, .0, 0)).lathe([[0, -.02], [.075, -.02], [.075, .02], [0, .02]], 24, '#e9c65a', { f: 4 }), { tex: bodyTex, outline: .008 })
    const fins = k.geo()
    for (let j = 0; j < 4; j++) fins.at(X(RY(j * PI / 2 + PI / 4), T(.06, 0, 0))).extrude([[0, .14], [0, -.04], [.09, -.08], [.09, .0]], .012, '#e9c65a', { f: 4 })
    const finP = k.part(fins, { outline: .006 })
    const fuse = k.part(k.geo().tube([[0, .0, .05], [.05, -.04, .12], [.12, -.06, .16], [.18, -.02, .2]], .006, 5, '#3a2a1a'), {})
    const sparkTex = k.tex(64, 64, c => { const g = c.createRadialGradient(32, 32, 1, 32, 32, 30); g.addColorStop(0, '#ffffff'); g.addColorStop(.3, '#ffe08a'); g.addColorStop(1, '#ff7b1c00'); c.fillStyle = g; c.fillRect(0, 0, 64, 64) })
    const fizz = k.part(k.geo().plane(.06, .06, 1, 1, '#ffffff', { f: 1 | 2 | 8 }), { tex: sparkTex, blend: 2, inst: [] })
    for (let j = 0; j < 12; j++) fizz.inst.push({ m: k.I(), tint: [1, 1, 1, 0], a: j * 2.4, d: j / 12 })
    const trail = k.part(k.geo().plane(.09, .09, 1, 1, '#ffffff', { f: 1 | 2 | 8 }), { tex: sparkTex, blend: 2, inst: [] })
    for (let j = 0; j < 14; j++) trail.inst.push({ m: k.I(), tint: [1, 1, 1, 0], d: j / 14 })
    const burst = k.part(k.geo().plane(.07, .07, 1, 1, '#ffffff', { f: 1 | 2 | 8 }), { tex: sparkTex, blend: 2, inst: [] })
    for (let j = 0; j < 70; j++) {
      const u = (j * .618034) % 1, v = (j + .5) / 70
      const th = u * TAU, ph = Math.acos(1 - 2 * v)
      burst.inst.push({ m: k.I(), tint: [1, 1, 1, 0], dir: [Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)], s: .7 + (j % 4) * .2 })
    }
    const SKY = .95
    const numTex = k.tex(512, 256)
    const sky = k.part(k.geo().plane(1.3, .65, 1, 1, '#ffffff', { f: 1 | 2 | 8 }), { tex: numTex, blend: 1 })
    const glowTex = k.tex(128, 128, c => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 62); g.addColorStop(0, '#ffcf6aaa'); g.addColorStop(1, '#ffcf6a00'); c.fillStyle = g; c.fillRect(0, 0, 128, 128) })
    const flash = k.part(k.geo().plane(1.6, 1.6, 1, 1, '#ffffff', { f: 1 | 2 | 8 }), { tex: glowTex, blend: 2 })
    const RX0 = .02, RZ0 = 0, RY0 = CY + .17
    return {
      number(n, i) {
        numTex.paint(c => {
          c.textAlign = 'center'; c.textBaseline = 'middle'
          c.shadowColor = '#ff9a2a'; c.shadowBlur = 24
          c.fillStyle = '#fff2c4'; c.font = '700 54px Georgia, serif'; c.fillText(i.wort || 'TEIL', 256, 46)
          const v = String(i.e || n)
          c.font = '700 180px Georgia, serif'; AL.numFont(c, v, 180, 300)
          c.lineWidth = 10; c.strokeStyle = '#5a2a08'; c.shadowBlur = 0; c.strokeText(v, 256, 162)
          c.shadowBlur = 30; c.fillStyle = '#ffd86a'; c.fillText(v, 256, 162)
        })
      },
      frame(t, p, dt, clock) {
        const burn = seg(p, 0, .18), fly = seg(p, .15, .45), pop = seg(p, .43, .95), show = seg(p, .55, .9)
        const look = settle(seg(p, .2, .8), .9)
        k.camera([.3 * (1 - look), lerp(.05, .55, look), lerp(3, 2.6, look)], [0, lerp(-.12, .72, look), 0])
        const flyE = fly * fly
        const ry = RY0 + flyE * (SKY - RY0 + .05), wob = .04 * Math.sin(clock * 30) * fly
        const R = X(T(RX0 + wob * .3, ry, RZ0), RZ(wob * .4))
        rocket.m = finP.m = R
        rocket.on = finP.on = pop < .02
        fuse.m = T(RX0, RY0, RZ0); fuse.on = burn < 1
        // Lunte: in Ruhe zischt das Ende, beim Zünden läuft der Funke zur Rakete
        const tipF = 1 - burn
        const fp = [lerp(0, .18, tipF), lerp(.0, -.02, tipF) - .04 * Math.sin(tipF * PI), lerp(.05, .2, tipF)]
        fizz.inst.forEach(it => {
          const f = (clock * 1.8 + it.d) % 1, base = fly > 0 ? k.apply(R, [0, -.02, 0]) : [RX0 + fp[0], RY0 + fp[1], RZ0 + fp[2]]
          it.m = k.bill(base[0] + Math.cos(it.a) * f * .08, base[1] + Math.sin(it.a) * f * .08 - f * f * .05 * (1 - fly) - f * .25 * fly, base[2] + .02, .5 + .7 * (1 - f) * (1 + fly), 0)
          it.tint = [1, 1, 1, (1 - f) * (pop < .02 ? 1 : 0)]
        })
        trail.inst.forEach(it => {
          const yy = RY0 + (ry - RY0) * (1 - it.d)
          it.m = k.bill(RX0 + .015 * Math.sin(it.d * 20 + clock * 9), yy, RZ0, .6 + it.d * 1.4, 0)
          it.tint = [1, .85, .6, fly > 0 ? (1 - it.d) * .7 * (1 - pop) : 0]
        })
        const br = Math.sqrt(pop)
        burst.inst.forEach(it => {
          const r = .62 * br * it.s
          it.m = k.bill(it.dir[0] * r, SKY + it.dir[1] * r - .18 * pop * pop, it.dir[2] * r * .6, (1.1 - .5 * pop) * it.s, 0)
          it.tint = [1, lerp(.95, .7, pop), lerp(.7, .3, pop), pop > 0 ? 1 - .7 * pop : 0]
        })
        flash.m = T(0, SKY, -.05)
        flash.tint = [1, 1, 1, pop > 0 ? (1 - pop) * 1.2 + .25 * show : 0]
        sky.m = X(T(0, SKY + .01, .05), S(lerp(.7, 1, show)))
        sky.tint = [1, 1, 1, show]
        sky.on = show > 0
      }
    }
  }
})
