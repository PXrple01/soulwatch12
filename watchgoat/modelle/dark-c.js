// Dark · Die Tür in der Höhle.
// Ruhe: Tief in der Höhle steht eine Stahltür im Fels, ein Taschenlampenkegel tastet über sie, durch die Ritzen dringt Licht.
// Berührung: Das Rad dreht sich, die Tür schwingt auf, Licht fällt heraus und innen steht die Folge an der Wand.
AL.model('dark-c', {
  cam: { eye: [.35, .08, 2.7], at: [0, -.02, 0], fov: 34 },
  light: { key: [-.45, .75, .55], shade: '#3c4a46', rim: '#f3e2b0', ink: '#050807', sky: '#cfd8d0' },
  open: 1.8, close: .8,
  build(k) {
    const { X, T, S, RX, RY, RZ, seg, settle, lerp, PI, TAU } = k
    const W = .56, H = .92
    // Fels: grobe Brocken um die Öffnung
    const rock = k.geo()
    const stones = [[-.6, .08, .64, 1.2, .3], [.6, .04, .64, 1.16, .3], [0, .68, 1.3, .44, .3], [-.02, -.6, 1.3, .28, .32], [-.66, .68, .5, .5, .26], [.64, .66, .46, .54, .28], [-.72, -.5, .44, .44, .24], [.7, -.5, .4, .44, .26]]
    stones.forEach(([x, y, w, h, d], j) => {
      rock.at(X(T(x, y, -.04), RZ((j % 3 - 1) * .06), RY((j % 2 - .5) * .1), S(w / .5, h / .5, d / .5))).sphere(.25, 5, j % 2 ? '#3d413c' : '#474b44')
    })
    const cave = k.part(rock, { outline: .012 })
    // Tunnel hinter der Tür, Rückwand mit Zahl
    const wallTex = k.tex(512, 840)
    const tunnel = k.part(k.geo()
      .at(T(0, 0, -.42)).plane(W, H, 1, 1, '#ffffff', { f: 1 | 2 })
      .at(X(T(-W / 2, 0, -.21), RY(PI / 2))).plane(.42, H, 1, 1, '#d9d2b8', { f: 2 })
      .at(X(T(W / 2, 0, -.21), RY(-PI / 2))).plane(.42, H, 1, 1, '#d9d2b8', { f: 2 })
      .at(X(T(0, -H / 2, -.21), RX(-PI / 2))).plane(W, .42, 1, 1, '#c9c2a8', { f: 2 })
      .at(X(T(0, H / 2, -.21), RX(PI / 2))).plane(W, .42, 1, 1, '#e8e2cc', { f: 2 }), { tex: wallTex })
    // Stahltür mit Inschrift, Scharnier links
    const doorTex = k.tex(512, 840, c => {
      const g = c.createLinearGradient(0, 0, 512, 840); g.addColorStop(0, '#6d7470'); g.addColorStop(1, '#4a514d')
      c.fillStyle = g; c.fillRect(0, 0, 512, 840)
      c.strokeStyle = '#2e3431'; c.lineWidth = 8; c.strokeRect(22, 22, 468, 796)
      c.fillStyle = '#2e3431'
      for (let y = 46; y < 820; y += 62) { c.beginPath(); c.arc(44, y, 7, 0, TAU); c.arc(468, y, 7, 0, TAU); c.fill() }
      c.fillStyle = '#1e2421'; c.fillRect(60, 60, 392, 92)
      c.fillStyle = '#cfd3cc'; c.textAlign = 'center'; c.font = '700 33px Georgia, serif'
      c.fillText('SIC MUNDUS', 256, 100); c.fillText('CREATUS EST', 256, 138)
      c.fillStyle = '#00000022'; for (let j = 0; j < 30; j++) c.fillRect((j * 97) % 470 + 20, (j * 173) % 780 + 30, 30 + (j % 4) * 20, 3)
    })
    const doorG = k.geo().at(T(W / 2, 0, 0)).box(W - .02, H - .02, .05, '#5c625e', { f: 0 })
      .at(T(W / 2, 0, .026)).plane(W - .02, H - .02, 1, 1, '#ffffff', { f: 1 })
      .at(T(.01, .3, .0)).cyl(.022, .14, 10, '#2a2f2c')
      .at(T(.01, -.3, .0)).cyl(.022, .14, 10, '#2a2f2c')
    const door = k.part(doorG, { tex: doorTex, outline: .01 })
    const wheel = k.geo().at(RX(PI / 2)).torus(.1, .013, 28, 6, '#8a8f88', { f: 4 })
    for (let j = 0; j < 4; j++) wheel.at(X(RZ(j * PI / 4))).box(.2, .016, .016, '#8a8f88', { f: 4 })
    wheel.at(RX(PI / 2)).cyl(.022, .05, 12, '#6a6f68', { f: 4 })
    const wheelP = k.part(wheel, { outline: .006 })
    // Licht: Ritzen, Strahl aus der Tür, Taschenlampe, Staub
    const crack = k.part(k.geo().at(T(0, 0, .005)).plane(W + .03, H + .03, 1, 1, '#fff3c8', { f: 2 }), { blend: 2, tint: [1, 1, 1, .3] })
    const beamTex = k.tex(128, 128, c => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#ffffffcc'); g.addColorStop(1, '#ffffff00'); c.fillStyle = g; c.fillRect(0, 0, 128, 128) })
    const beam = k.part(k.geo().plane(W, .9, 1, 1, '#fff2c0', { f: 1 | 2 | 8, y0: 0 }), { tex: beamTex, blend: 2, inst: [{ m: k.I() }, { m: k.I() }, { m: k.I() }] })
    const torch = k.part(k.geo().disc(.2, 32, '#ffffff', { f: 1 | 2 | 8 }), { tex: k.tex(128, 128, c => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, '#fff6d8cc'); g.addColorStop(.6, '#fff6d855'); g.addColorStop(1, '#fff6d800'); c.fillStyle = g; c.fillRect(0, 0, 128, 128) }), blend: 2 })
    const dust = k.part(k.geo().disc(.006, 6, '#fff6d8', { f: 2 }), { inst: [], blend: 2 })
    for (let j = 0; j < 22; j++) dust.inst.push({ m: k.I(), tint: [1, 1, 1, .8], x: ((j * 37) % 22) / 22 - .5, y: ((j * 13) % 22) / 22 - .5, z: (j % 5) / 5 * .6, d: j / 22 })
    return {
      number(n, i) {
        wallTex.paint(c => {
          const g = c.createRadialGradient(256, 380, 30, 256, 420, 520); g.addColorStop(0, '#fffbea'); g.addColorStop(1, '#e9dfbf')
          c.fillStyle = g; c.fillRect(0, 0, 512, 840)
          c.strokeStyle = '#2f4c40'; c.lineWidth = 14
          // Triquetra
          c.save(); c.translate(256, 200)
          for (let j = 0; j < 3; j++) { const a = j * TAU / 3 - PI / 2; c.beginPath(); c.arc(Math.cos(a) * 34, Math.sin(a) * 34, 52, a + PI - 1.05, a + PI + 1.05, false); c.stroke() }
          c.restore()
          c.fillStyle = '#2f4c40'; c.textAlign = 'center'; c.font = '700 46px Georgia, serif'
          c.fillText(i.multi ? 'ZYKLUS ' + i.s : 'ZYKLUS', 256, 340)
          const v = String(i.e || n).padStart(2, '0')
          c.font = '700 300px Georgia, serif'; AL.numFont(c, v, 300, 420); c.fillText(v, 256, 620)
          c.font = '700 46px Georgia, serif'; c.fillText(i.wort || 'FOLGE', 256, 700)
        })
      },
      frame(t, p, dt, clock) {
        const turn = settle(seg(p, 0, .35), .8), swing = settle(seg(p, .3, .85), .75), light = seg(p, .35, .8)
        const jig = .06 * Math.sin(t * 3.1) * Math.max(0, Math.sin(t * .7))
        const DM = X(T(-W / 2, 0, .01), RY(-1.95 * swing))
        door.m = DM
        wheelP.m = X(DM, T(W / 2 + .08, -.02, .06), RZ(jig + turn * TAU * 1.25))
        tunnel.tint = [lerp(.15, 1, light), lerp(.15, 1, light), lerp(.14, .96, light), 1]
        crack.tint = [1, 1, 1, .22 + .08 * Math.sin(clock * 3) - .22 * swing]
        crack.on = swing < .9
        beam.inst.forEach((it, j) => {
          const a = (j - 1) * .22
          it.m = X(T(0, -H / 2 + .02, .02), RX(-1.38 + j * .05), RY(a), S(1 + j * .25, 1.2, 1))
          it.tint = [1, 1, 1, .18 * light * (1 - j * .2)]
        })
        const sweep = Math.sin(t * .6)
        torch.m = X(T(.35 * sweep, .1 * Math.sin(t * .9), .06), S(1.1, 1, 1))
        torch.tint = [1, 1, 1, .55 * (1 - light)]
        dust.inst.forEach(it => {
          const f = (clock * .05 + it.d) % 1
          it.m = k.bill(it.x * W, it.y * H + Math.sin(f * TAU) * .04, .08 + it.z, 1, 0)
          it.tint = [1, 1, 1, .7 * light * Math.sin(f * PI)]
        })
      }
    }
  }
})
