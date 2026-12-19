// Stranger Things · Das Funkgerät.
// Ruhe: Das Walkie-Talkie rauscht in der Hand, die kurze Antenne wackelt, auf der Anzeige flimmert nur Rauschen.
// Berührung: Die Antenne fährt aus, Funkringe laufen, die Kanalanzeige flackert und bleibt bei der Folge stehen. Over.
AL.model('st-b', {
  cam: { eye: [.32, .18, 2.45], at: [0, .02, 0], fov: 33 },
  light: { key: [-.5, .8, .5], shade: '#3e3a5a', rim: '#ffb0a0', ink: '#08080f' },
  open: 1.4, close: .6,
  build(k) {
    const { X, T, S, RX, RY, RZ, seg, settle, lerp, PI, TAU } = k
    const BY = -.24 // Mitte des Gehäuses
    const grill = k.tex(256, 256, c => {
      c.fillStyle = '#2a2c30'; c.fillRect(0, 0, 256, 256)
      c.fillStyle = '#111214'; for (let y = 18; y < 240; y += 20) for (let x = 18; x < 240; x += 20) { c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill() }
      c.fillStyle = '#c9ccd2'; c.font = '700 22px Barlow, sans-serif'; c.textAlign = 'center'; c.fillText('REALISTIC', 128, 250)
    })
    const body = k.part(k.geo()
      .at(T(0, BY, 0)).box(.36, .64, .13, '#3a3c42')
      .at(T(0, BY + .33, 0)).box(.32, .04, .11, '#2c2e33')
      .at(T(0, BY - .33, 0)).box(.32, .04, .11, '#2c2e33')
      .at(T(.19, BY + .04, 0)).box(.03, .14, .05, '#1a1b1e')
      .at(T(-.11, BY + .36, 0)).cyl(.034, .05, 14, '#1a1b1e')
      .at(T(.08, BY + .37, 0)).cyl(.02, .06, 10, '#9a2a2a')
      .at(T(0, BY - .1, .0655)).plane(.3, .28, 1, 1, '#ffffff', { f: 1 }), { tex: grill, outline: .01 })
    // Anzeige: Band mit Zeilen (0 = Folge, 1 = Rauschen, 2–9 = andere Kanäle)
    const N = 10, RH = 128
    const lcd = k.tex(512, RH * N)
    const screen = k.part(k.geo().at(T(0, BY + .17, .069)).plane(.29, .15, 1, 1, '#ffffff', { f: 1 | 2 }), { tex: lcd, uv: [0, 1 / N, 1, 1 / N] })
    const bezel = k.part(k.geo().at(T(0, BY + .17, .062)).box(.32, .19, .01, '#141518'), {})
    const led = k.part(k.geo().at(T(-.12, BY + .27, .066)).disc(.012, 12, '#ff3a2a', { f: 2 }), {})
    // Antenne: drei Teleskopstücke
    const segs = [[.016, .2, '#1c1d20'], [.011, .2, '#b8bcc4'], [.007, .2, '#d8dce2']]
    const ant = segs.map(([r, h, c]) => k.part(k.geo().at(T(0, h / 2, 0)).cyl(r, h, 10, c, { f: c === '#1c1d20' ? 0 : 4 }), { outline: .004 }))
    const tip = k.part(k.geo().sphere(.014, 8, '#d8dce2', { f: 4 }), {})
    const rings = k.part(k.geo().at(RX(PI / 2)).torus(.1, .006, 40, 4, '#ff5a4a', { f: 2 }), { blend: 2, inst: [0, 1, 2].map(d => ({ m: k.I(), tint: [1, 1, 1, 0], d: d / 3 })) })
    const chans = ['13', '42', '88', '05', '61', '27', '99', '34']
    return {
      number(n, i) {
        lcd.paint(c => {
          c.fillStyle = '#9fb36a'; c.fillRect(0, 0, 512, RH * N)
          c.textBaseline = 'middle'
          const row = (j, big, small) => {
            const y = j * RH + RH / 2
            c.fillStyle = '#a9bd72'; c.fillRect(0, j * RH, 512, RH)
            c.fillStyle = '#26301a'; c.textAlign = 'left'; c.font = '700 30px "Courier New", monospace'
            c.fillText(small[0], 24, y - 28); c.fillText(small[1], 24, y + 26)
            c.textAlign = 'right'; c.font = '700 110px "Courier New", monospace'; c.fillText(big, 492, y + 6)
          }
          const v = String(i.e || n).padStart(2, '0')
          row(0, v, [i.multi ? 'KANAL ' + i.s : 'KANAL', i.wort || 'FOLGE'])
          // Rauschen
          c.fillStyle = '#a9bd72'; c.fillRect(0, RH, 512, RH)
          for (let j = 0; j < 260; j++) { c.fillStyle = j % 3 ? '#26301a55' : '#26301a99'; c.fillRect((j * 97) % 512, RH + (j * 53) % RH, 6 + (j % 5) * 4, 4) }
          chans.forEach((ch, j) => row(j + 2, ch, ['KANAL', '· · ·']))
        })
      },
      frame(t, p, dt, clock) {
        const ext = settle(seg(p, 0, .55), .7), flick = seg(p, .2, .8), done = p > .82
        const hold = 1 - seg(p, 0, .4), come = settle(seg(p, .1, .8))
        k.camera([lerp(.32, .12, come), lerp(.18, .06, come), lerp(2.45, 1.95, come)], [0, lerp(.02, .04, come), 0])
        const G = X(T(0, .03 * Math.sin(t * 1.3) * hold - .06 * come, .35 * come), RZ(.06 * Math.sin(t * .8) * hold), RY((-.25 + .1 * Math.sin(t * .5) * hold) * (1 - come)))
        body.m = screen.m = bezel.m = led.m = G
        // Antenne fährt Stück für Stück aus
        let y = BY + .34
        const base = X(G, T(-.11, 0, 0), RZ(.05 * Math.sin(t * 3.4) * hold))
        ant.forEach((a, j) => {
          const out = j === 0 ? 1 : seg(ext, (j - 1) * .45, (j - 1) * .45 + .55)
          a.m = X(base, T(0, y, 0))
          y += j === 0 ? .17 : .03 + .17 * out
        })
        tip.m = X(base, T(0, y + .005, 0))
        // Anzeige: Rauschen in Ruhe, Flackern beim Öffnen, dann die Folge
        let row = 1
        if (done) row = 0
        else if (flick > 0) row = 2 + Math.floor(clock * 14) % 8
        else if (Math.sin(t * 7) > .96) row = 2 + Math.floor(t) % 8
        screen.uv = [0, row / N, 1, 1 / N]
        led.tint = [1, 1, 1, 1]; led.glow = done ? .8 : .2 * Math.max(0, Math.sin(clock * 9))
        const tipW = k.apply(tip.m, [0, 0, 0])
        rings.inst.forEach(it => {
          const f = (clock * (.5 + 1.2 * ext) + it.d) % 1
          it.m = X(T(tipW[0], tipW[1], tipW[2]), S(.3 + f * (1 + 2.2 * ext)))
          it.tint = [1, 1, 1, (.25 + .55 * ext) * (1 - f)]
        })
      }
    }
  }
})
