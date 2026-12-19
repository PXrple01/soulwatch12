// Breaking Bad · Der Hut.
// Ruhe: Der schwarze Hut liegt neben der Sonnenbrille und dreht sich langsam.
// Berührung: Er hebt sich, kippt zu dir und innen im Hutfutter steht auf dem Etikett die Folge.
AL.model('bb-b', {
  cam: { eye: [0, .62, 2.45], at: [0, .02, 0], fov: 32 },
  light: { key: [-.45, .85, .5], shade: '#5a6a62', rim: '#fff0c8', ink: '#0c1410' },
  open: 1.1, close: .6,
  build(k) {
    const { X, T, S, RX, RY, RZ, seg, settle, PI, TAU } = k
    const FLOOR = -.36
    const wrap = a => { a = a % TAU; return a > PI ? a - TAU : a }
    const hat = k.geo()
      // Krempe, Krone mit Kniff oben (Porkpie)
      .lathe([[.5, .004], [.505, .02], [.47, .036], [.3, .03], [.255, .036], [.25, .2], [.25, .268], [.24, .294], [.214, .3], [.192, .276], [0, .276]], 64, '#1b1d1c', { smooth: true })
      .lathe([[.232, 0], [.5, .004]], 64, '#202322')
      .lathe([[.252, .042], [.256, .046], [.256, .1], [.252, .104]], 64, '#0b0c0c', { smooth: true })
      .at(X(T(.17, .07, .18), RY(.75))).box(.05, .05, .018, '#0b0c0c')
    const shell = k.part(hat, { outline: .012 })
    const lining = k.part(k.geo().lathe([[.232, .001], [.232, .25], [0, .25]], 48, '#6b4a2a'), {})
    const labelTex = k.tex(512, 512)
    const label = k.part(k.geo().at(X(T(0, .247, 0), RX(PI / 2))).disc(.2, 40, '#ffffff', { f: 1 }), { tex: labelTex })
    // Sonnenbrille
    const lensG = [[-.075, .02], [-.07, -.035], [-.04, -.05], [.06, -.04], [.075, -.005], [.07, .03], [-.06, .035]]
    const glasses = k.part(k.geo()
      .at(T(-.09, 0, 0)).extrude(lensG, .012, '#101414', { side: '#202020' })
      .at(X(T(.09, 0, 0), S(-1, 1, 1))).extrude(lensG, .012, '#101414', { side: '#202020' })
      .at(T(0, .02, 0)).box(.04, .01, .01, '#2a2a2a')
      .at(T(-.165, .015, -.11)).box(.008, .01, .22, '#2a2a2a')
      .at(T(.165, .015, -.11)).box(.008, .01, .22, '#2a2a2a'), { outline: .006 })
    const shine = k.part(k.geo().plane(.05, .012, 1, 1, '#9ad8ff', { f: 2 }), { inst: [{ m: k.I() }, { m: k.I() }], tint: [1, 1, 1, .7], blend: 1 })
    const shadow = k.part(k.geo().at(RX(-PI / 2)).disc(.52, 40, '#000000', { f: 2 }), { blend: 1 })
    const gShadow = k.part(k.geo().at(X(T(.42, FLOOR + .003, .5), RX(-PI / 2), S(1.6, .7, 1))).disc(.13, 24, '#000000', { f: 2 }), { blend: 1, tint: [1, 1, 1, .28] })
    return {
      number(n, i) {
        labelTex.paint(c => {
          c.fillStyle = '#efe3c4'; c.beginPath(); c.arc(256, 256, 256, 0, TAU); c.fill()
          c.strokeStyle = '#b8902e'; c.lineWidth = 10; c.beginPath(); c.arc(256, 256, 236, 0, TAU); c.stroke()
          c.lineWidth = 3; c.beginPath(); c.arc(256, 256, 218, 0, TAU); c.stroke()
          c.fillStyle = '#2e7a3a'; c.fillRect(116, 116, 280, 280)
          c.strokeStyle = '#fff3d0'; c.lineWidth = 5; c.strokeRect(130, 130, 252, 252)
          c.fillStyle = '#fff3d0'; c.textAlign = 'left'; c.font = '700 38px Barlow, sans-serif'
          c.fillText(i.multi ? String(i.s) : '1', 146, 176)
          c.textAlign = 'center'
          const v = String(i.e || n)
          c.font = '800 190px Barlow, sans-serif'; AL.numFont(c, v, 190, 230); c.fillText(v, 256, 330)
          c.font = '700 32px Barlow, sans-serif'; c.fillText(i.wort || 'FOLGE', 256, 372)
          c.fillStyle = '#4a3a1a'; c.font = '700 30px Georgia, serif'
          c.fillText(i.multi ? 'STAFFEL ' + i.s : 'HUTMACHER', 256, 92)
        })
      },
      frame(t, p, dt, clock) {
        const lift = settle(seg(p, 0, .55), .8), tilt = settle(seg(p, .2, .9), .7)
        const yaw = wrap(t * .5) * (1 - settle(seg(p, 0, .6)))
        const H = X(T(-.06, FLOOR + .42 * lift, 0), RX(-1.74 * tilt), T(0, -.15 * tilt, 0), RY(yaw))
        shell.m = lining.m = label.m = H
        glasses.m = X(T(.42, FLOOR + .052, .5), RY(-.5))
        shine.inst.forEach((it, j) => { const g = (clock * .35 + j * .5) % 1; it.m = X(glasses.m, T((j ? .09 : -.09) - .04 + g * .08, .01, .007), RZ(.5)); it.tint = [1, 1, 1, .7 * Math.sin(g * PI)] })
        shadow.m = X(T(-.06, FLOOR + .002, 0), RX(0), S(1 - .35 * lift, 1, 1 - .35 * lift))
        shadow.tint = [1, 1, 1, .32 - .2 * lift]
        gShadow.on = true
      }
    }
  }
})
