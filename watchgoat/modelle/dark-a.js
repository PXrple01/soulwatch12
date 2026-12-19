// Dark · Die Triquetra.
// Ruhe: Ein verschlungener Knoten aus drei Bögen und ein Ring drehen sich gegeneinander, Regen fällt.
// Berührung: Beide bremsen und legen sich flach zum Zeichen von Winden; aus der Mitte kommt eine Münze nach vorn
// und dreht sich von der Jahreszahl auf die Zahl der Folge.
AL.model('dark-a', {
  cam: { eye: [0, .25, 3.0], at: [0, 0, 0], fov: 34 },
  light: { key: [-.45, .75, .6], shade: '#3c4a46', rim: '#e6f0ea', ink: '#050807', sky: '#d9e6e0' },
  open: 1.1, close: .65,
  build(k) {
    const { X, T, S, RX, RY, RZ, seg, settle, PI, TAU } = k
    const path = []
    for (let i = 0; i < 240; i++) {
      const a = i / 240 * TAU
      path.push([.24 * (Math.sin(a) + 2 * Math.sin(2 * a)), .24 * (Math.cos(a) - 2 * Math.cos(2 * a)) - .02, -.12 * Math.sin(3 * a)])
    }
    const knot = k.part(k.geo().tube(path, .052, 10, '#8f8670', { closed: true, f: 4 }), { outline: .011 })
    const ring = k.part(k.geo().at(RX(PI / 2)).torus(.5, .032, 64, 8, '#8f8670', { f: 4 }), { outline: .009 })
    const front = k.tex(512, 512), backT = k.tex(512, 512, c => {
      c.fillStyle = '#b8964f'; c.beginPath(); c.arc(256, 256, 256, 0, TAU); c.fill()
      c.fillStyle = '#5b4520'; c.textAlign = 'center'; c.font = '800 120px Barlow, sans-serif'
      c.fillText('1986', 256, 230); c.fillText('2019', 256, 350)
    })
    const coin = k.part(k.geo().at(RX(PI / 2)).cyl(.3, .045, 40, '#9c7c3c', { f: 4 }), { outline: .008 })
    const face = k.part(k.geo().disc(.29, 40, '#ffffff', { f: 1 }), { tex: front })
    const rear = k.part(k.geo().at(RY(PI)).disc(.29, 40, '#ffffff', { f: 1 }), { tex: backT })
    const rain = k.part(k.geo().box(.006, .16, .006, '#cfe3ea', { f: 2 }), { inst: [], blend: 1 })
    for (let i = 0; i < 26; i++) rain.inst.push({ m: k.I(), tint: [1, 1, 1, .5] })
    const wrap = a => ((a + PI) % TAU + TAU) % TAU - PI
    return {
      number(n, i) {
        front.paint(c => {
          const g = c.createRadialGradient(200, 180, 10, 256, 256, 280)
          g.addColorStop(0, '#f3d88a'); g.addColorStop(1, '#9c7c3c')
          c.fillStyle = g; c.beginPath(); c.arc(256, 256, 256, 0, TAU); c.fill()
          c.strokeStyle = '#5b4520'; c.lineWidth = 6; c.beginPath(); c.arc(256, 256, 226, 0, TAU); c.stroke()
          c.fillStyle = '#5b4520'; c.font = '700 28px Georgia, serif'; c.textAlign = 'center'
          const ring = 'SIC MUNDUS CREATUS EST · '
          for (let j = 0; j < ring.length; j++) { const a = j / ring.length * TAU; c.save(); c.translate(256 + 200 * Math.sin(a), 256 - 200 * Math.cos(a)); c.rotate(a); c.fillText(ring[j], 0, 10); c.restore() }
          c.font = '800 40px Barlow, sans-serif'; c.fillText(i.multi ? 'STAFFEL ' + i.s : (i.wort || 'FOLGE'), 256, 168)
          c.fillStyle = '#2a1e0c'
          AL.numFont(c, String(i.e || n), 230, 250); c.fillText(String(i.e || n), 256, 372)
        })
      },
      frame(t, p, dt, clock) {
        const s = settle(seg(p, 0, .7)), q = 1 - s
        knot.m = X(RY(wrap(t * .7) * q), RX(wrap(Math.sin(t * .45) * 1.2 + t * .3) * q), RZ(wrap(t * .2) * q))
        ring.m = X(RX(wrap(t * .9 + 1) * q), RY(wrap(Math.sin(t * .6) * 1.4) * q))
        const c = seg(p, .35, .95), turn = settle(seg(p, .45, 1))
        const C = X(T(0, 0, -.35 + .55 * c), RY(PI * (1 - turn)), S(.4 + .6 * c))
        coin.m = C; face.m = X(C, T(0, 0, .0235)); rear.m = X(C, T(0, 0, -.0235))
        coin.on = face.on = rear.on = c > 0
        rain.inst.forEach((it, i) => {
          const y = 1.1 - ((clock * 1.6 + i * .37) % 2.2)
          it.m = X(T(((i * .61) % 2.2) - 1.1, y, -.5 + (i % 3) * .15), RZ(.12))
          it.tint = [1, 1, 1, .45 * (1 - seg(p, 0, .5))]
        })
      }
    }
  }
})
