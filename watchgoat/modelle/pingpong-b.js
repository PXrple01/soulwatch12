// Ping Pong · Der Ball.
// Ruhe: Der Ball tanzt mit Topspin auf der Tischkante, Nachbilder ziehen hinter ihm her.
// Berührung: Er verliert seinen Drall, rollt aus, dreht sich zu dir und sein Stempel zeigt die Folge.
AL.model('pingpong-b', {
  cam: { eye: [.25, .55, 2.45], at: [0, -.06, 0], fov: 33 },
  light: { key: [-.5, .85, .45], shade: '#6a7a9a', rim: '#ffffff', ink: '#0d1a28' },
  open: 1.1, close: .55,
  build(k) {
    const { X, T, S, RX, RY, RZ, seg, settle, PI, TAU, qAxis, qMul, qSlerp, qMat } = k
    const TOP = -.38, R = .25
    const table = k.part(k.geo()
      .at(T(-.45, TOP - .03, -.25)).box(1.5, .06, 1.2, '#1f6b4f')
      .at(T(.295, TOP + .002, -.25)).box(.02, .004, 1.2, '#f6f2e8', { f: 2 })
      .at(T(-.45, TOP + .002, .345)).box(1.5, .004, .02, '#f6f2e8', { f: 2 }), { outline: .01 })
    const netTex = k.tex(256, 64, c => { c.strokeStyle = '#ffffffaa'; c.lineWidth = 2; for (let x = 0; x < 256; x += 12) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 64); c.stroke() } for (let y = 0; y < 64; y += 12) { c.beginPath(); c.moveTo(0, y); c.lineTo(256, y); c.stroke() } c.fillStyle = '#f6f2e8'; c.fillRect(0, 0, 256, 8) })
    const net = k.part(k.geo().at(X(T(-.45, TOP + .09, -.62))).plane(1.5, .18, 1, 1, '#ffffff', { f: 1 | 8 }), { tex: netTex, blend: 1 })
    const stamp = k.tex(1024, 512)
    const ball = k.part(k.geo().sphere(R, 24, '#ffffff', { f: 1 }), { tex: stamp, outline: .01 })
    const trail = k.part(k.geo().sphere(R, 12, '#fff6e0', { f: 2 }), { blend: 1, inst: [] })
    for (let j = 0; j < 3; j++) trail.inst.push({ m: k.I(), tint: [1, 1, 1, 0] })
    const shadow = k.part(k.geo().at(RX(-PI / 2)).disc(R * .9, 24, '#000000', { f: 2 }), { blend: 1, tint: [1, 1, 1, .3] })
    const qEnd = qAxis([0, 1, 0], PI)
    return {
      number(n, i) {
        stamp.paint(c => {
          c.translate(0, 512); c.scale(1, -1) // v läuft von unten nach oben
          c.fillStyle = '#f6f2e8'; c.fillRect(0, 0, 1024, 512)
          c.fillStyle = '#e2352b'; c.textAlign = 'center'
          c.font = '800 46px Barlow, sans-serif'; c.fillText('★★★', 512, 170)
          const v = String(i.e || n)
          c.font = '800 150px Barlow, sans-serif'; AL.numFont(c, v, 150, 210); c.fillText(v, 512, 312)
          c.font = '800 34px Barlow, sans-serif'; c.fillText(i.multi ? 'S' + i.s + ' · ' + (i.wort || 'FOLGE') : (i.wort || 'FOLGE'), 512, 356)
          c.fillStyle = '#13304b'; c.font = '800 40px Barlow, sans-serif'; c.fillText('HERO', 0, 280); c.fillText('HERO', 1024, 280)
        })
      },
      frame(t, p, dt, clock) {
        const calm = settle(seg(p, 0, .75), .8), bounceK = 1 - seg(p, 0, .5)
        const ph = t * 2.6
        const hop = Math.abs(Math.sin(ph)) * .38 * bounceK
        const x = .12 * Math.sin(t * 1.1) * (1 - calm), z = .05 * Math.cos(t * .9) * (1 - calm)
        const y = TOP + R + hop
        const qSpin = qMul(qAxis([1, .15, 0], t * 9), qAxis([0, 1, 0], t * .7))
        const q = qSlerp(qSpin, qEnd, calm)
        ball.m = X(T(x, y, z), qMat(q))
        trail.inst.forEach((it, j) => {
          const back = (j + 1) * .045
          const hy = Math.abs(Math.sin(ph - (j + 1) * .12)) * .38 * bounceK
          it.m = T(x - Math.cos(t * 1.1) * .12 * back * 3 * (1 - calm), TOP + R + hy, z - back * 1.5)
          it.tint = [1, 1, 1, (.22 - j * .06) * (1 - seg(p, 0, .35))]
        })
        shadow.m = X(T(x, TOP + .004, z), S(1 - hop * 1.2))
        shadow.tint = [1, 1, 1, .32 - hop * .4]
      }
    }
  }
})
