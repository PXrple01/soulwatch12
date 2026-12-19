// Berserk · Das Banner der Falken.
// Ruhe: Das Banner schlägt am Querholz im Wind, der Mast wiegt sich. Berührung: Der Wind legt sich,
// der Stoff schwingt aus und hängt glatt zu dir gedreht. Unter dem Falken steht die Zahl wie aufgemalt.
AL.model('berserk-a', {
  cam: { eye: [.1, .05, 3.4], at: [0, 0, 0], fov: 36 },
  light: { key: [-.5, .7, .6], shade: '#4a2a35', rim: '#ffb46a', ink: '#120808' },
  open: 1.1, close: .7,
  build(k) {
    const { X, T, S, RX, RY, RZ, seg, settle, PI, TAU } = k
    const pole = k.part(k.geo().at(T(-.5, -.15, 0)).cyl(.028, 2.05, 14, '#5a3a22')
      .at(X(T(.0, .8, 0), RZ(PI / 2))).cyl(.022, 1.1, 12, '#5a3a22')
      .at(T(-.5, .92, 0)).lathe([[0, -.02], [.05, -.02], [.05, .03], [.035, .05], [.07, .1], [0, .3]], 16, '#b9b2a2', { f: 4 })
      .at(X(T(.5, .8, 0), RZ(PI / 2))).sphere(.035, 8, '#b9b2a2', { f: 4 }), { outline: .01 })
    const tex = k.tex(512, 704)
    const W = .9, H = 1.22
    const cloth = k.part(k.geo().plane(W, H, 22, 30, '#ffffff', { f: 9, x0: -.47, y0: .79 - H }), { tex, wave: [0, 0, 0, 0], waveB: [1, H, 0, 0] })
    return {
      number(n, i) {
        tex.paint(c => {
          // Wimpel mit Schwalbenschwanz: Alpha schneidet den Rand
          c.beginPath(); c.moveTo(0, 0); c.lineTo(512, 0); c.lineTo(512, 704); c.lineTo(256, 600); c.lineTo(0, 704); c.closePath()
          c.fillStyle = '#7e1912'; c.fill()
          c.save(); c.clip()
          c.fillStyle = '#5c100b'; c.fillRect(0, 0, 512, 40)
          c.strokeStyle = '#d6a243'; c.lineWidth = 10; c.strokeRect(26, 54, 460, 620)
          c.fillStyle = '#00000022'; for (let x = 0; x < 512; x += 9) c.fillRect(x, 0, 2, 704)
          // Falke mit ausgebreiteten Schwingen (eigene Zeichnung)
          c.translate(256, 210); c.fillStyle = '#16100e'
          c.fill(new Path2D('M0-92C22-92 34-74 30-52L60-40L30-30L26-8C70-40 140-60 210-40C160-20 120 10 90 40C120 34 150 40 170 54C120 60 70 70 40 96L28 140L10 108L0 150L-10 108L-28 140L-40 96C-70 70-120 60-170 54C-150 40-120 34-90 40C-120 10-160-20-210-40C-140-60-70-40-26-8L-30-30C-34-60-22-92 0-92Z'))
          c.fillStyle = '#d6a243'; c.beginPath(); c.arc(10, -62, 7, 0, TAU); c.fill()
          c.setTransform(1, 0, 0, 1, 0, 0)
          c.fillStyle = '#f1e6d0'; c.textAlign = 'center'
          c.font = 'bold 40px Georgia, serif'; c.fillText(i.wort === 'TEIL' ? 'TEIL' : 'FOLGE', 256, 418)
          const s = AL.numFont(c, String(i.e || n), 190, 340)
          c.fillStyle = '#0d0807'; c.fillText(String(i.e || n), 260, 584)
          c.fillStyle = '#f1e6d0'; c.fillText(String(i.e || n), 256, 578)
          c.restore()
        })
      },
      frame(t, p, dt, clock) {
        const calm = 1 - seg(p, 0, .55)
        const swingBack = Math.sin(seg(p, .2, 1) * PI * 2.2) * .02 * (1 - seg(p, .5, 1))
        cloth.wave = [.07 * calm + swingBack, 4.2, t * 5.2, .79]
        const yaw = (.55 + .12 * Math.sin(t * .9)) * (1 - settle(seg(p, .1, .85)))
        const sway = .025 * Math.sin(t * 1.3) * calm
        const G = X(S(.86), T(0, -.02, 0), RZ(sway), RY(yaw))
        pole.m = G; cloth.m = G
      }
    }
  }
})
