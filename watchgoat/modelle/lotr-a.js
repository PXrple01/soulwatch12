// Der Herr der Ringe · Der Eine Ring auf der Karte.
// Ruhe: Der Ring kreiselt auf der Kante wie eine Münze und taumelt dabei. Berührung: Er wird langsamer,
// fällt flach auf die Karte und federt aus. Die Inschrift glüht auf, im Kreis brennt sich der Teil ins Pergament.
AL.model('lotr-a', {
  cam: { eye: [0, 2.05, 1.75], at: [0, -.05, .05], fov: 34 },
  light: { key: [-.4, .85, .35], shade: '#6a4a3a', rim: '#ffd27a', ink: '#1d1205', sky: '#fff0c0' },
  open: 1.2, close: .7,
  build(k) {
    const { X, T, S, RX, RY, RZ, seg, settle, PI, TAU } = k
    const map = k.tex(1024, 704, c => {
      c.fillStyle = '#e8d3a2'; c.fillRect(0, 0, 1024, 704)
      const g = c.createRadialGradient(512, 352, 200, 512, 352, 620); g.addColorStop(0, '#00000000'); g.addColorStop(1, '#6b42144d')
      c.fillStyle = g; c.fillRect(0, 0, 1024, 704)
      c.strokeStyle = '#6b4a22'; c.fillStyle = '#6b4a22'; c.lineWidth = 3
      // Gebirge, Flüsse, Wald (eigene Kartenzeichnung)
      for (let i = 0; i < 16; i++) { const x = 560 + i * 18, y = 150 + Math.sin(i) * 30 + i * 8; c.beginPath(); c.moveTo(x - 16, y + 14); c.lineTo(x, y - 12); c.lineTo(x + 16, y + 14); c.stroke() }
      for (let i = 0; i < 10; i++) { const x = 790 + (i % 5) * 30, y = 470 + Math.floor(i / 5) * 40; c.beginPath(); c.moveTo(x - 14, y + 12); c.lineTo(x, y - 10); c.lineTo(x + 14, y + 12); c.stroke() }
      c.beginPath(); c.moveTo(120, 640); c.bezierCurveTo(300, 520, 260, 360, 470, 300); c.bezierCurveTo(620, 260, 640, 420, 760, 380); c.stroke()
      for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(150 + (i % 8) * 22, 160 + Math.floor(i / 8) * 20, 6, 0, TAU); c.globalAlpha = .55; c.fill() }
      c.globalAlpha = 1; c.font = 'italic 30px Georgia, serif'; c.fillText('Auenland', 120, 300); c.fillText('Mordor', 800, 620)
      c.fillStyle = '#3d1f0a55'; c.fillRect(760, 520, 220, 150)
      c.strokeStyle = '#7a5428'; c.lineWidth = 8; c.strokeRect(14, 14, 996, 676)
      // Windrose
      c.save(); c.translate(900, 120); c.fillStyle = '#6b4a22'
      for (let r = 0; r < 4; r++) { c.rotate(PI / 2); c.beginPath(); c.moveTo(0, -60); c.lineTo(10, 0); c.lineTo(-10, 0); c.fill() }
      c.restore()
    })
    const sheet = k.part(k.geo().at(RX(-PI / 2)).box(1.9, 1.3, .01, '#e8d3a2', { tex: 'pz' }), { tex: map })
    const R = .3, r = .062
    const ring = k.part(k.geo().torus(R, r, 72, 18, '#e8b33c', { f: 4, sy: .72 }), { outline: .008 })
    const glyphs = k.tex(1024, 128, c => {
      c.clearRect(0, 0, 1024, 128); c.strokeStyle = '#ffd27a'; c.lineWidth = 5; c.lineCap = 'round'
      for (let i = 0; i < 46; i++) { const x = 10 + i * 22, y = 64; c.beginPath(); c.moveTo(x, y + 10); c.quadraticCurveTo(x + 8, y - 22 + (i % 3) * 8, x + 14, y + 6); if (i % 2) { c.moveTo(x + 4, y - 14); c.lineTo(x + 9, y - 20) } c.stroke() }
    }, { repeat: true })
    const script = k.part(k.geo().torus(R, r + .002, 72, 18, '#ff7b1c', { f: 11, sy: .72 }), { tex: glyphs, uv: [0, .5, 3, 1], blend: 2, tint: [1, .6, .2, 0] })
    // Durch den Kreis gesehen: eingebrannte Zahl auf dem Pergament
    const mark = k.tex(512, 512)
    const burn = k.part(k.geo().at(RX(-PI / 2)).plane(.46, .46, 1, 1, '#ffffff', { f: 11 }), { tex: mark, blend: 1, tint: [1, 1, 1, 0] })
    const ember = k.part(k.geo().disc(.012, 6, '#ffb347', { f: 2 }), { inst: [], blend: 2 })
    for (let i = 0; i < 12; i++) ember.inst.push({ m: k.I(), tint: [1, .6, .2, 0] })
    return {
      number(n, i) {
        mark.paint(c => {
          c.textAlign = 'center'
          c.fillStyle = '#4a1d06'; c.shadowColor = '#ff7b1c'; c.shadowBlur = 22
          c.font = 'bold 64px Georgia, serif'; c.fillText(i.wort === 'TEIL' ? 'Teil' : 'Folge', 256, 150)
          AL.numFont(c, String(i.e || n), 280, 320); c.font = 'bold 300px Georgia, serif'
          c.fillText(['I', 'II', 'III', 'IV', 'V'][(i.e || n) - 1] || String(i.e || n), 256, 410)
        })
      },
      frame(t, p, dt, clock) {
        const fall = settle(seg(p, .05, .6))
        const tilt = PI / 2 * (1 - fall) + .1 * Math.sin(t * 2) * (1 - fall)
        const spin = t * 6.5
        const y = (R + r * .72) * Math.cos(PI / 2 - tilt) + r * .72 * Math.sin(PI / 2 - tilt) - .002
        const wob = .12 * Math.sin(t * 1.3) * (1 - fall)
        const M = X(T(wob, Math.max(r * .72, y), .05), RY(spin), RX(tilt), RY(-spin * .02))
        ring.m = script.m = M
        sheet.m = T(0, 0, 0)
        const heat = seg(p, .45, .85)
        script.tint = [1, .55, .15, heat * (.7 + .3 * Math.sin(clock * 6))]
        ring.glow = .25 * heat
        burn.m = T(0, .007, .05)
        burn.tint = [1, 1, 1, seg(p, .55, 1)]
        ember.inst.forEach((it, i) => {
          const a = ((clock * .6 + i / 12) % 1), ang = i * 2.4
          it.m = k.bill(Math.cos(ang) * R * 1.05, .05 + a * .5, .05 + Math.sin(ang) * R * 1.05, 1 + a)
          it.tint = [1, .6, .2, heat * Math.sin(a * PI) * .9]
        })
      }
    }
  }
})
