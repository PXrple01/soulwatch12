// Breaking Bad · Das Wohnmobil.
// Ruhe: Das Wohnmobil wippt im Sand, aus dem Dachrohr steigen Dampfwolken. Berührung: Es kommt zur Ruhe,
// es steigt kein neuer Dampf auf, die Tür schwingt weit auf. Innen hängt die grüne Elementkachel mit der Zahl.
AL.model('bb-a', {
  cam: { eye: [1.15, .75, 2.85], at: [.05, -.02, 0], fov: 34 },
  light: { key: [-.35, .85, .5], shade: '#8a6a6a', rim: '#ffe0a0', ink: '#1d150c' },
  open: 1, close: .6,
  build(k) {
    const { X, T, S, RX, RY, RZ, seg, settle, PI, TAU } = k
    const D = .62
    const side = k.tex(1024, 512, c => {
      c.fillStyle = '#efe6cf'; c.fillRect(0, 0, 1024, 512)
      c.fillStyle = '#8a5a2b'; c.fillRect(0, 300, 1024, 26); c.fillStyle = '#c98a3c'; c.fillRect(0, 334, 1024, 14); c.fillStyle = '#e0b060'; c.fillRect(0, 354, 1024, 8)
      c.fillStyle = '#2d3a44'; c.fillRect(60, 120, 170, 110); c.fillRect(300, 120, 120, 110); c.fillRect(870, 150, 110, 120)
      c.fillStyle = '#4f6878'; c.fillRect(66, 126, 60, 98); c.fillRect(306, 126, 40, 98)
      c.fillStyle = '#100c08'; c.fillRect(549, 64, 151, 424) // Türöffnung
      c.fillStyle = '#3a2a18'; c.fillRect(560, 330, 128, 60)
      c.fillStyle = '#00000018'; for (let i = 0; i < 1024; i += 64) c.fillRect(i, 0, 2, 512)
    })
    const body = k.part(k.geo().extrude([[-.8, -.2], [.95, -.2], [.97, .03], [.86, .12], [.74, .3], [.62, .34], [.62, .44], [-.8, .44]], D, '#efe6cf', { tex: true, side: '#e4d8bb' }), { tex: side, outline: .012 })
    const parts = k.geo()
      .at(T(.3, .47, -.05)).box(.3, .05, .3, '#d8ccb0')
      .at(T(-.45, .54, .12)).cyl(.035, .2, 12, '#8d8f96', { f: 4 })
      .at(T(.94, -.1, 0)).box(.06, .08, .55, '#b9bcc4', { f: 4 })
    for (const [x, z] of [[-.5, .31], [.62, .31], [-.5, -.31], [.62, -.31]]) parts.at(X(T(x, -.24, z), RX(PI / 2))).cyl(.14, .1, 20, '#1b1917').at(X(T(x, -.24, z + Math.sign(z) * .051), RX(PI / 2))).cyl(.07, .01, 14, '#a9adb6', { f: 4 })
    const extra = k.part(parts, { outline: .009 })
    const ground = k.part(k.geo().at(T(.05, -.395, 0)).cyl(1.5, .03, 48, '#e2b26a').at(T(-.95, -.36, .55)).sphere(.08, 6, '#c98a3c').at(T(1.1, -.37, -.4)).sphere(.06, 6, '#b07a34'))
    // Tür (Scharnier an der Vorderkante x = .41), innen die Kachel
    const tile = k.tex(256, 512)
    const door = k.part(k.geo().at(T(-.13, 0, 0)).box(.26, .53, .02, '#e9dfc6', { tex: 'nz', cols: { pz: '#e9dfc6' } }), { tex: tile, outline: .006 })
    const puff = k.part(k.geo().disc(.1, 14, '#f4f1ea', { f: 2 }), { inst: [], blend: 1 })
    for (let i = 0; i < 7; i++) puff.inst.push({ m: k.I(), tint: [1, 1, 1, 0] })
    return {
      number(n, i) {
        tile.paint(c => {
          c.fillStyle = '#e9dfc6'; c.fillRect(0, 0, 256, 512)
          c.fillStyle = '#2e7a3a'; c.fillRect(22, 110, 212, 250)
          c.strokeStyle = '#f2ecd8'; c.lineWidth = 6; c.strokeRect(30, 118, 196, 234)
          c.fillStyle = '#f2ecd8'; c.textAlign = 'left'; c.font = '800 34px Barlow, sans-serif'
          c.fillText(i.multi ? 'S' + i.s : String(i.total || ''), 42, 160)
          c.textAlign = 'center'
          const v = String(i.e || n)
          AL.numFont(c, v, 170, 170); c.fillText(v, 128, 300)
          c.font = '700 22px Barlow, sans-serif'; c.fillText(i.wort === 'TEIL' ? 'TEIL' : 'FOLGE', 128, 340)
          c.fillStyle = '#8a5a2b'; c.fillRect(0, 404, 256, 22)
        })
      },
      frame(t, p, dt, clock) {
        const calm = 1 - seg(p, 0, .4)
        const G = X(T(-.05, 0, 0), RY(-.12), S(.9))
        const roll = .035 * Math.sin(t * 3.1) * calm, bob = .012 * Math.abs(Math.sin(t * 3.1)) * calm
        const B = X(G, T(0, bob, 0), RX(roll), RZ(.015 * Math.sin(t * 2.3) * calm))
        body.m = extra.m = B; ground.m = G
        const sw = settle(seg(p, .25, .95)) * 2.55
        door.m = X(B, T(.41, .095, D / 2 + .012), RY(sw))
        // Dampf: neue Wolken nur in Ruhe, vorhandene ziehen weiter
        puff.inst.forEach((it, i) => {
          const age = ((clock * .35 + i / 7) % 1)
          const born = age > seg(p, 0, .6)
          const pos = k.apply(B, [-.45 + age * .25, .66 + age * .8, .12])
          it.m = k.bill(pos[0], pos[1], pos[2], .4 + age * 1.6, i)
          it.tint = [1, 1, 1, born ? .85 * Math.sin(age * PI) : 0]
        })
      }
    }
  }
})
