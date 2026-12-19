// Der Herr der Ringe · Stich.
// Ruhe: Das Elbenschwert steckt schräg in seiner Scheide und schwebt leise, es wartet.
// Berührung: Es dreht sich waagerecht, gleitet aus der Scheide, die Klinge glüht blau auf und in der Inschrift steht der Teil.
AL.model('lotr-b', {
  cam: { eye: [0, .2, 2.7], at: [0, 0, 0], fov: 33 },
  light: { key: [-.45, .85, .5], shade: '#5a4a40', rim: '#a8d8ff', ink: '#120c06', sky: '#e8f4ff' },
  open: 1.4, close: .7,
  build(k) {
    const { X, T, S, RX, RY, RZ, seg, settle, lerp, PI, TAU } = k
    const leaf = (L, w, w2, tip) => [[0, -w], [L * .62, -w2], [L * .88, -w * .5], [L * tip, 0], [L * .88, w * .5], [L * .62, w2], [0, w]]
    const BL = .95
    const runes = k.tex(1024, 180)
    const blade = k.part(k.geo()
      .extrude(leaf(BL, .07, .086, 1), .014, '#8e9aa8', { f: 4, side: '#c8d2dc' })
      .at(T(.02, 0, 0)).box(.62, .008, .02, '#aab4be', { f: 4 }), { outline: .006 })
    const glowRun = k.part(k.geo().at(T(.07, 0, .0075)).plane(.68, .12, 1, 1, '#ffffff', { f: 1 | 2 | 8, x0: 0 }), { tex: runes, blend: 1 })
    const halo = k.part(k.geo().at(T(.48, 0, -.002)).plane(1.15, .4, 1, 1, '#ffffff', { f: 1 | 2 | 8 }), { tex: k.tex(256, 64, c => { const g = c.createRadialGradient(128, 32, 4, 128, 32, 120); g.addColorStop(0, '#7ac8ff99'); g.addColorStop(1, '#7ac8ff00'); c.setTransform(1, 0, 0, .27, 0, 23); c.fillStyle = g; c.fillRect(0, -100, 256, 300) }), blend: 2 })
    const hilt = k.part(k.geo()
      .at(T(-.012, 0, 0)).box(.024, .26, .04, '#8a7350', { f: 4 })
      .at(T(-.012, .13, 0)).sphere(.022, 8, '#8a7350', { f: 4 })
      .at(T(-.012, -.13, 0)).sphere(.022, 8, '#8a7350', { f: 4 })
      .at(X(T(-.13, 0, 0), RZ(PI / 2))).cyl(.024, .21, 12, '#4a3222')
      .at(X(T(-.07, 0, 0), RZ(PI / 2))).torus(.026, .005, 12, 4, '#b8a070', { f: 4 })
      .at(X(T(-.13, 0, 0), RZ(PI / 2))).torus(.026, .005, 12, 4, '#b8a070', { f: 4 })
      .at(X(T(-.19, 0, 0), RZ(PI / 2))).torus(.026, .005, 12, 4, '#b8a070', { f: 4 })
      .at(T(-.26, 0, 0)).sphere(.036, 10, '#8a7350', { f: 4 }), { outline: .006 })
    const sheath = k.part(k.geo()
      .at(T(-.01, 0, 0)).extrude(leaf(BL + .05, .088, .1, 1), .04, '#4a2e1a', { side: '#3a2414' })
      .at(T(.015, 0, 0)).box(.05, .2, .05, '#b8a070', { f: 4 })
      .at(T(.36, 0, 0)).box(.022, .2, .046, '#b8a070', { f: 4 })
      .at(T(.92, 0, 0)).box(.06, .05, .046, '#b8a070', { f: 4 }), { outline: .008 })
    const spark = k.part(k.geo().plane(.05, .05, 1, 1, '#ffffff', { f: 1 | 2 | 8 }), { tex: k.tex(64, 64, c => { const g = c.createRadialGradient(32, 32, 1, 32, 32, 30); g.addColorStop(0, '#ffffff'); g.addColorStop(.35, '#9ad8ff'); g.addColorStop(1, '#4ab4ff00'); c.fillStyle = g; c.fillRect(0, 0, 64, 64) }), inst: [], blend: 2 })
    for (let j = 0; j < 10; j++) spark.inst.push({ m: k.I(), tint: [1, 1, 1, 0], x: .1 + j * .085, d: j / 10 })
    return {
      number(n, i) {
        runes.paint(c => {
          c.clearRect(0, 0, 1024, 180)
          c.textBaseline = 'middle'; c.lineJoin = 'round'
          const put = (txt, x, y) => { c.shadowColor = '#5ac0ff'; c.shadowBlur = 22; c.lineWidth = 8; c.strokeStyle = '#eaf7ff'; c.strokeText(txt, x, y); c.shadowBlur = 0; c.fillStyle = '#0a3f8c'; c.fillText(txt, x, y) }
          c.font = '700 84px Georgia, serif'; c.textAlign = 'left'
          put('✦ ' + (i.wort || 'TEIL'), 20, 94)
          const v = String(i.e || n)
          c.font = '700 168px Georgia, serif'; c.textAlign = 'center'; AL.numFont(c, v, 168, 200); put(v, 520, 98)
          c.font = '700 76px Georgia, serif'; c.textAlign = 'left'; put('✦ ᛟ ᚱ ᚲ', 650, 94)
        })
      },
      frame(t, p, dt, clock) {
        const level = settle(seg(p, 0, .4), .8), draw = settle(seg(p, .25, .8), .75), glow = seg(p, .55, .95)
        const zoom = settle(seg(p, .3, 1))
        k.camera([lerp(0, .02, zoom), lerp(.2, .04, zoom), lerp(2.7, 1.3, zoom)], [lerp(0, .02, zoom), 0, 0])
        const bob = .03 * Math.sin(t * 1.4) * (1 - level)
        const G = X(T(0, bob, 0), RZ(lerp(.55, 0, level)), RY(.18 * Math.sin(t * .6) * (1 - level)))
        const S0 = X(G, T(-.33 - 1.25 * draw, -.12 * draw, -.1 * draw))
        const W = X(G, T(-.33 - .02 * draw, 0, 0))
        blade.m = hilt.m = glowRun.m = halo.m = W
        sheath.m = S0
        sheath.on = draw < .99
        glowRun.tint = [1, 1, 1, glow]
        halo.tint = [1, 1, 1, .7 * glow * (.85 + .15 * Math.sin(clock * 3))]
        blade.glow = .12 * glow
        blade.tint = [lerp(1, .72, glow), lerp(1, .88, glow), 1, 1]
        spark.inst.forEach(it => {
          const f = (clock * .6 + it.d) % 1
          const w = k.apply(W, [it.x, (f - .5) * .24, .02])
          it.m = k.bill(w[0], w[1], w[2], .5 + .7 * Math.sin(f * PI), f * 4)
          it.tint = [1, 1, 1, glow * Math.sin(f * PI) * .8]
        })
      }
    }
  }
})
