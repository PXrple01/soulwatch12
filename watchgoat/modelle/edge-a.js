// Cyberpunk: Edgerunners · Die Hochbahn.
// Ruhe: Der Wagen rast am Ort, Schwellen, Stützen und Stadtlichter fliegen vorbei, der Wagen vibriert.
// Berührung: Die Fahrbahn bremst, der Wagen nickt nach vorn und federt aus, die Tür gleitet auf
// und die Zielanzeige über der Tür rollt von NIGHT CITY auf die Zahl.
AL.model('edge-a', {
  cam: { eye: [.75, .32, 3.1], at: [0, -.05, 0], fov: 34 },
  light: { key: [-.3, .85, .55], shade: '#3a2a6b', rim: '#ff4fa0', ink: '#0d0518', sky: '#00e5ff' },
  open: .95, close: .6,
  build(k) {
    const { X, T, S, RX, RY, RZ, seg, settle, PI, TAU } = k
    const side = k.tex(1024, 512, c => {
      c.fillStyle = '#2a2836'; c.fillRect(0, 0, 1024, 512)
      c.fillStyle = '#f5ea14'; c.fillRect(0, 330, 1024, 34); c.fillStyle = '#ff2a6d'; c.fillRect(0, 368, 1024, 10)
      c.fillStyle = '#0e1430'
      for (const x of [70, 230, 690, 850]) { c.beginPath(); c.roundRect(x, 120, 120, 150, 16); c.fill() }
      c.fillStyle = '#00e5ff33'; for (const x of [70, 230, 690, 850]) c.fillRect(x + 8, 128, 40, 134)
      c.fillStyle = '#f5ea14'; c.font = '800 46px Barlow, sans-serif'; c.fillText('NCART', 76, 440)
      c.fillStyle = '#ffffff55'; c.font = '700 22px ui-monospace, monospace'; c.fillText('LINIE 4 · WATSON', 76, 474)
      c.strokeStyle = '#11111a'; c.lineWidth = 6; c.strokeRect(400, 96, 224, 300)
    })
    // Wagenkasten: Seitenprofil, in die Breite gezogen
    const car = k.part(k.geo().extrude([[-.86, -.16], [.86, -.16], [.98, -.04], [.95, .2], [.74, .3], [-.74, .3], [-.95, .2], [-.98, -.04]], .5, '#33313f', { tex: true, side: '#26242f' }), { tex: side, outline: .012 })
    const roof = k.part(k.geo().at(T(0, .33, 0)).box(1.2, .05, .32, '#1a1924').at(T(-.35, .39, 0)).box(.22, .08, .18, '#1a1924').at(T(.4, .39, 0)).box(.18, .06, .14, '#f5ea14'), { outline: .008 })
    const lamp = k.part(k.geo().at(T(.97, .02, .14)).box(.03, .06, .08, '#fffbd0', { f: 2 }).at(T(.97, .02, -.14)).box(.03, .06, .08, '#fffbd0', { f: 2 }))
    const doorTex = k.tex(256, 512, c => {
      c.fillStyle = '#3a3848'; c.fillRect(0, 0, 256, 512); c.fillStyle = '#0e1430'; c.beginPath(); c.roundRect(40, 50, 176, 200, 14); c.fill()
      c.fillStyle = '#00e5ff40'; c.fillRect(52, 60, 50, 180); c.fillStyle = '#f5ea14'; c.fillRect(0, 380, 256, 30)
    })
    const door = k.part(k.geo().box(.25, .37, .02, '#3a3848', { tex: 'pz' }), { tex: doorTex, outline: .006 })
    const sign = k.tex(512, 256)
    const display = k.part(k.geo().box(.5, .1, .012, '#120a1c', { tex: 'pz', f: 2 }), { tex: sign, uv: [0, 0, 1, .5] })
    const bogie = k.part(k.geo().at(T(-.55, -.22, 0)).box(.36, .1, .3, '#15141c').at(T(.55, -.22, 0)).box(.36, .1, .3, '#15141c'), { outline: .008 })
    const beam = k.part(k.geo().at(T(0, -.32, 0)).box(3.2, .1, .2, '#2b2a33'), { outline: .01 })
    const tie = k.part(k.geo().box(.05, .03, .34, '#55536a'), { inst: [] })
    const pylon = k.part(k.geo().at(T(0, -.85, 0)).box(.12, 1, .12, '#22212b'), { inst: [] })
    const streak = k.part(k.geo().box(.5, .018, .01, '#ffffff', { f: 2 }), { inst: [], blend: 2 })
    for (let i = 0; i < 12; i++) tie.inst.push({ m: k.I() })
    for (let i = 0; i < 3; i++) pylon.inst.push({ m: k.I() })
    for (let i = 0; i < 9; i++) streak.inst.push({ m: k.I(), tint: [1, 1, 1, 1] })
    const lights = ['#ff2a6d', '#00e5ff', '#f5ea14']
    return {
      number(n, i) {
        sign.paint(c => {
          c.fillStyle = '#120a1c'; c.fillRect(0, 0, 512, 256)
          c.fillStyle = '#ff9a2e'; c.textAlign = 'center'; c.textBaseline = 'middle'
          c.font = '800 84px Barlow, sans-serif'; c.fillText('NIGHT CITY', 256, 66)
          const txt = (i.multi ? 'S' + i.s + ' · ' : '') + (i.wort || 'FOLGE') + ' ' + String(i.e || n).padStart(2, '0')
          AL.numFont(c, txt, 104, 490); c.fillStyle = '#f5ea14'; c.fillText(txt, 256, 192)
          c.fillStyle = '#00000040'; for (let y = 0; y < 256; y += 6) c.fillRect(0, y, 512, 2)
        })
      },
      frame(t, p, dt, clock) {
        const run = 1 - seg(p, 0, .45)
        const brake = Math.sin(seg(p, 0, .5) * PI) * .07
        const bob = .006 * Math.sin(clock * 37) * run + .01 * Math.sin(t * 3)
        const G = X(S(.8), RY(-.32))
        const C = X(G, T(0, bob, 0), RZ(-brake + .012 * Math.sin(t * 2.2) * run))
        car.m = roof.m = lamp.m = C
        bogie.m = G; beam.m = G
        door.m = X(C, T(.1 + .27 * settle(seg(p, .4, .85)), -.005, .262 + .02 * seg(p, .35, .45)))
        display.m = X(C, T(.1, .245, .256))
        display.uv = [0, .5 * seg(p, .55, .85), 1, .5]
        display.glow = .4
        const speed = t * 6
        tie.inst.forEach((it, i) => { let x = ((i * .3 - speed) % 3.6 + 3.6) % 3.6 - 1.8; const s = Math.max(0, Math.min(1, (1.8 - Math.abs(x)) / .4)); it.m = X(G, T(x, -.26, 0), S(s)) })
        pylon.inst.forEach((it, i) => { let x = ((i * 1.2 - speed * .999) % 3.6 + 3.6) % 3.6 - 1.8; const s = Math.max(0, Math.min(1, (1.8 - Math.abs(x)) / .5)); it.m = X(G, T(x, 0, 0), S(s, 1, s)) })
        streak.inst.forEach((it, i) => {
          let x = ((i * .41 - t * 9) % 4 + 4) % 4 - 2
          it.m = X(G, T(x, .1 + (i % 3) * .28 - .2, -.7 - (i % 2) * .3), S(1 + run, 1, 1))
          const c = k.col(lights[i % 3]); it.tint = [c[0], c[1], c[2], .75 * run * Math.min(1, (2 - Math.abs(x)) / .5)]
        })
      }
    }
  }
})
