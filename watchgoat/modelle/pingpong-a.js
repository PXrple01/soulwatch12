// Ping Pong the Animation · Die Zähltafel.
// Ruhe: Ein Ball springt im Ballwechsel über der Tafel hin und her. Berührung: Der Ball fällt in die Ablage,
// dann klappen die Karten beider Stapel nacheinander über den Bügel nach vorn. Der Spielstand ist die Zahl.
AL.model('pingpong-a', {
  cam: { eye: [.2, .32, 3.0], at: [0, -.04, 0], fov: 34 },
  light: { key: [-.5, .8, .55], shade: '#3b5a7a', rim: '#ffe7b0', ink: '#0d1a2a' },
  open: 1.2, close: .6,
  build(k) {
    const { X, T, S, RX, RY, RZ, seg, settle, PI, TAU } = k
    const green = '#2f8f5b', CW = .4, CH = .52
    // Ziffernatlas 5 × 2, Karten weiß mit schwarzer Ziffer
    const atlas = k.tex(1280, 1024, c => {
      for (let d = 0; d < 10; d++) {
        const x = (d % 5) * 256, y = Math.floor(d / 5) * 512
        c.fillStyle = '#fbf7ec'; c.fillRect(x + 4, y + 4, 248, 504)
        c.fillStyle = '#dcd3bf'; c.fillRect(x + 4, y + 4, 248, 24)
        c.fillStyle = '#13304b'; c.textAlign = 'center'; c.font = '800 400px Barlow, sans-serif'
        c.fillText(String(d), x + 128, y + 420)
      }
    })
    const uvOf = d => [(d % 5) / 5, Math.floor(d / 5) / 2, 1 / 5, 1 / 2]
    const frame = k.part(k.geo()
      .at(X(T(-.62, -.12, -.06), RZ(.06))).box(.06, .96, .14, green)
      .at(X(T(.62, -.12, -.06), RZ(-.06))).box(.06, .96, .14, green)
      .at(T(0, .33, -.02)).box(1.34, .06, .1, green)
      .at(T(0, -.52, .02)).box(1.36, .08, .3, '#24734a')
      .at(T(0, -.46, .13)).box(1.2, .06, .06, '#24734a'), { outline: .01 })
    const rings = k.part(k.geo().at(X(T(-.34, .33, .045), RY(PI / 2))).torus(.04, .008, 16, 6, '#c9ccd6', { f: 4 })
      .at(X(T(-.12, .33, .045), RY(PI / 2))).torus(.04, .008, 16, 6, '#c9ccd6', { f: 4 })
      .at(X(T(.12, .33, .045), RY(PI / 2))).torus(.04, .008, 16, 6, '#c9ccd6', { f: 4 })
      .at(X(T(.34, .33, .045), RY(PI / 2))).torus(.04, .008, 16, 6, '#c9ccd6', { f: 4 }))
    // Eine Karte: hängt an der Oberkante (Drehachse x), Vorderseite mit Ziffer
    const card = k.part(k.geo().at(T(0, -CH / 2, 0)).box(CW, CH, .006, '#fbf7ec', { tex: 'pz' }), { tex: atlas, inst: [] })
    const N = 4 // Karten pro Stapel: Startkarte + 3 Klappkarten
    for (let i = 0; i < N * 2; i++) card.inst.push({ m: k.I(), uv: uvOf(0) })
    const ball = k.part(k.geo().sphere(.055, 10, '#ff8a2a'), { outline: .006 })
    const paddle = k.part(k.geo().at(X(T(.58, -.3, .34), RZ(-.5), RX(.25))).cyl(.15, .02, 24, '#d42b22').at(X(T(.58, -.3, .34), RZ(-.5), RX(.25), T(0, -.01, 0))).cyl(.152, .012, 24, '#1a1a1a')
      .at(X(T(.58, -.3, .34), RZ(-.5), RX(.25), RX(PI / 2), T(0, .2, 0))).box(.05, .14, .03, '#c08a50'), { outline: .008 })
    let digits = [0, 1], seqs = [[0, 0, 0, 0], [0, 0, 0, 1]]
    return {
      number(n, i) {
        const v = Math.min(99, i.e || n), d = [Math.floor(v / 10), v % 10]
        digits = d
        // Zwischenkarten zählen hoch bis zur Zielziffer
        seqs = d.map(x => [0, Math.max(0, x - 2) % 10, Math.max(0, x - 1) % 10, x])
        seqs.forEach((s, st) => s.forEach((dd, j) => card.inst[st * N + j].uv = uvOf(dd)))
      },
      frame(t, p, dt, clock) {
        const G = X(RY(-.22 + .04 * Math.sin(t * .6)), S(.95))
        frame.m = rings.m = paddle.m = G
        // Karten: Startkarte hängt vorn; Klappkarten liegen hinten über dem Bügel und klappen nacheinander nach vorn
        for (let st = 0; st < 2; st++) for (let j = 0; j < N; j++) {
          const it = card.inst[st * N + j]
          const a = .32 + st * .1 + (j - 1) * .17, flip = j ? seg(p, a, a + .22) : 1
          // Wartende Karten hängen hinten; beim Umklappen geht die Karte über den Bügel nach vorn
          const ang = .35 * (1 - flip) + TAU * flip
          const x = st ? .23 : -.23
          it.m = X(G, T(x, .33, -.035 + (.065 + j * .004) * flip), RX(ang))
        }
        // Ball: Ballwechsel in der Ruhe, beim Öffnen fällt er in die Ablage und springt aus
        const fall = seg(p, 0, .5)
        const bx = .55 * Math.sin(t * 2.4), by = .55 + Math.abs(Math.sin(t * 4.8)) * .32
        const land = [.38, -.4], b = Math.abs(Math.cos(fall * PI * 2.5)) * (1 - fall) * .25
        const x = bx + (land[0] - bx) * fall, y = by + (land[1] - by) * fall + b * fall
        ball.m = X(G, T(x, y, .2 + .05 * fall))
      }
    }
  }
})
