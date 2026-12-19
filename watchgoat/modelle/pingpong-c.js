// Ping Pong · Der Pokal.
// Ruhe: Der Pokal steht auf seinem Sockel und dreht sich leise hin und her, Lichtblitze wandern über das Gold.
// Berührung: Er hebt sich, dreht sich einmal ganz, Konfetti fällt und auf dem Schild ist die Folge eingraviert.
AL.model('pingpong-c', {
  cam: { eye: [0, .3, 2.75], at: [0, .0, 0], fov: 33 },
  light: { key: [-.5, .8, .5], shade: '#6a5a4a', rim: '#fff6e0', ink: '#1a1208', sky: '#fff2c0' },
  open: 1.2, close: .6,
  build(k) {
    const { X, T, S, RX, RY, RZ, seg, settle, PI, TAU } = k
    const plateTex = k.tex(512, 256)
    const base = k.part(k.geo()
      .at(T(0, -.6, 0)).box(.66, .16, .5, '#3a2416')
      .at(T(0, -.47, 0)).box(.5, .1, .38, '#4a2e1c')
      .at(T(0, -.6, .2505)).plane(.5, .12, 1, 1, '#ffffff', { f: 1 | 4 }), { tex: plateTex, outline: .01 })
    const gold = '#e3b440'
    const cup = k.geo()
      .at(T(0, -.42, 0)).lathe([[0, 0], [.14, 0], [.12, .03], [.05, .06], [.04, .2], [.07, .24], [.1, .25], [.2, .33], [.25, .47], [.26, .55], [.235, .56], [.22, .5], [0, .5]], 36, gold, { f: 4 })
      .at(T(0, -.42, 0)).torus(.255, .014, 36, 6, '#f6d878', { f: 4 })
    for (const sx of [-1, 1]) {
      const path = []
      for (let j = 0; j <= 12; j++) { const a = -PI / 2 + PI * j / 12; path.push([sx * (.24 + .12 * Math.cos(a)), -.42 + .4 + .1 * Math.sin(a), 0]) }
      cup.at(k.I()).tube(path, .022, 8, gold, { f: 4 })
    }
    cup.at(T(0, -.42 + .62, 0)).sphere(.07, 10, '#fff6e0').at(T(0, -.42 + .56, 0)).cyl(.02, .04, 8, gold, { f: 4 })
    const trophy = k.part(cup, { outline: .011 })
    const glint = k.part(k.geo().plane(.16, .16, 1, 1, '#ffffff', { f: 1 | 2 | 8 }), { tex: k.tex(64, 64, c => { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(32, 0); c.lineTo(36, 28); c.lineTo(64, 32); c.lineTo(36, 36); c.lineTo(32, 64); c.lineTo(28, 36); c.lineTo(0, 32); c.lineTo(28, 28); c.fill() }), blend: 2 })
    const conf = k.part(k.geo().plane(.035, .055, 1, 1, '#ffffff', { f: 2 }), { inst: [], blend: 1 })
    const pal = ['#e2352b', '#3fb37a', '#fff6e0', '#f5c400', '#3a8be2']
    for (let j = 0; j < 26; j++) conf.inst.push({ m: k.I(), tint: [...k.col(pal[j % 5]), 1], x: ((j * 37) % 26) / 26 * 1.5 - .75, z: ((j * 17) % 13) / 13 * .6 - .2, d: (j % 7) / 7 })
    return {
      number(n, i) {
        plateTex.paint(c => {
          const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#f2d27a'); g.addColorStop(1, '#b38a2e')
          c.fillStyle = g; c.fillRect(0, 0, 512, 256)
          c.strokeStyle = '#5a3f10'; c.lineWidth = 6; c.strokeRect(12, 12, 488, 232)
          c.fillStyle = '#3a2808'; c.textAlign = 'left'; c.font = '800 34px Barlow, sans-serif'
          c.fillText('INTER-HIGH', 36, 76)
          c.font = '800 30px Barlow, sans-serif'; c.fillText(i.multi ? 'STAFFEL ' + i.s : 'TURNIER', 36, 126)
          c.fillText(i.wort || 'FOLGE', 36, 210)
          const v = String(i.e || n).padStart(2, '0')
          c.textAlign = 'right'; AL.numFont(c, v, 200, 230); c.fillText(v, 480, 222)
        })
      },
      frame(t, p, dt, clock) {
        const lift = settle(seg(p, 0, .4)), spin = settle(seg(p, .15, .95), .7)
        const idleYaw = .4 * Math.sin(t * .8)
        const yaw = idleYaw * (1 - spin) + TAU * spin
        const G = X(T(0, .1 * lift, 0), RY(yaw))
        trophy.m = base.m = G
        const gp = (clock * .5) % 1
        glint.m = k.bill(-.18 + gp * .4, -.1 + Math.sin(gp * PI) * .25, .27, .4 + .8 * Math.sin(gp * PI), clock)
        glint.tint = [1, 1, 1, Math.sin(gp * PI)]
        const fall = seg(p, .2, 1)
        conf.inst.forEach(it => {
          const f = (fall * 1.3 + it.d) % 1.3
          it.on = fall > 0
          it.m = X(T(it.x + .05 * Math.sin(f * 9 + it.d * 6), .9 - f * 1.4, it.z), RY(f * 7 + it.d * 5), RX(f * 11))
        })
      }
    }
  }
})
