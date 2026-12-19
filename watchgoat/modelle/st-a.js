// Stranger Things · Der W20.
// Ruhe: Der Zwanzigseiter wirbelt durch die Luft, hinter ihm blinkt eine Lichterkette. Berührung: Er fällt,
// springt zweimal auf und dreht sich so, dass die Seite mit der Zahl aufrecht zu dir zeigt. Die Lichter gehen ganz an.
AL.model('st-a', {
  cam: { eye: [0, .3, 2.7], at: [0, -.03, 0], fov: 34 },
  light: { key: [-.45, .8, .55], shade: '#3b1a3a', rim: '#ff8a8a', ink: '#0b0710' },
  open: 1.15, close: .6,
  build(k) {
    const { X, T, S, RX, RY, RZ, seg, settle, PI, TAU, norm, cross, sub, dot, qAxis, qMul, qSlerp, qMat, qFromTo, apply } = k
    const g = (1 + Math.sqrt(5)) / 2
    const V = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]].map(v => norm(v).map(x => x * .5))
    const F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]
    // Aufdruck der übrigen Seiten (Seite 0 trägt die Folge)
    const labels = [20, 2, 14, 8, 12, 18, 6, 16, 4, 10, 1, 19, 7, 13, 9, 3, 15, 5, 17, 11]
    const atlas = k.tex(1280, 1024)
    const cell = i => [(i % 5) / 5, Math.floor(i / 5) / 4]
    const geo = k.geo()
    F.forEach((f, i) => {
      let [a, b, c] = f.map(j => V[j])
      const cen = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3]
      if (dot(cross(sub(b, a), sub(c, a)), cen) < 0) [b, c] = [c, b]
      const [u, v] = cell(i), du = .2, dv = .25
      geo.tri(a, b, c, '#ffffff', 1, [[u + du * .5, v + dv * .06], [u + du * .04, v + dv * .86], [u + du * .96, v + dv * .86]])
      F[i] = { a, b, c, cen }
    })
    const die = k.part(geo, { tex: atlas, outline: .012 })
    const bulb = k.part(k.geo().sphere(.035, 6, '#ffffff', { f: 2 }), { inst: [] })
    const wire = []
    for (let i = 0; i <= 40; i++) { const x = -1.1 + i * 2.2 / 40; wire.push([x, .62 - .22 * Math.cos(x * 1.4) + .05 * Math.sin(x * 9), -.6]) }
    const cord = k.part(k.geo().tube(wire, .007, 5, '#1a2a1a'))
    const colors = ['#ff3b3b', '#ffd447', '#3bd16f', '#3b8bff', '#ff8a2a', '#ff4fd1', '#ffd447']
    for (let i = 0; i < 9; i++) bulb.inst.push({ m: X(T(...wire[2 + i * 4.5 | 0]), T(0, -.03, 0)), tint: [...k.col(colors[i % 7]), 1], glow: .4 })
    function paint(n, i) {
      atlas.paint(c => {
        for (let f = 0; f < 20; f++) {
          const x = (f % 5) * 256, y = Math.floor(f / 5) * 256
          c.fillStyle = '#a3121b'; c.fillRect(x, y, 256, 256)
          const lbl = f === 0 ? String(i.e || n) : String(labels[f])
          c.fillStyle = '#ffe9c2'; c.textAlign = 'center'
          AL.numFont(c, lbl, f === 0 ? 120 : 96, f === 0 ? 150 : 120)
          c.fillText(lbl, x + 128, y + 170)
          if (f === 0) { c.font = '800 26px Barlow, sans-serif'; c.fillText(i.multi ? 'S' + i.s : (i.wort || 'FOLGE'), x + 128, y + 205) }
          if (lbl === '6' || lbl === '9') c.fillRect(x + 100, y + 182, 56, 6)
        }
      })
    }
    paint(1, { e: 1 })
    // Endlage: Seite 0 zeigt zur Kamera, ihre Spitze nach oben
    const cam = norm([0, .3, 2.7])
    const f0 = F[0], n0 = norm(f0.cen), up0 = norm(sub(f0.a, f0.cen))
    const q1 = qFromTo(n0, cam)
    const rot = (q, v) => apply(qMat(q), v)
    const u1 = rot(q1, up0), wantUp = norm(sub([0, 1, 0], cam.map(x => x * dot([0, 1, 0], cam))))
    const ang = Math.atan2(dot(cross(u1, wantUp), cam), dot(u1, wantUp))
    const qEnd = qMul(qAxis(cam, ang), q1)
    return {
      number(n, i) { paint(n, i) },
      frame(t, p, dt, clock) {
        const qIdle = qMul(qAxis([.3, 1, .2], t * 2.1), qAxis([1, .2, 0], t * 1.3))
        const s = seg(p, .05, .85)
        const q = qSlerp(qIdle, qEnd, settle(s))
        const fall = seg(p, 0, .7)
        const hop = Math.abs(Math.sin(fall * PI * 2.5)) * (1 - fall) * .35
        const y = (.1 + .08 * Math.sin(t * 2.6)) * (1 - fall) + (-.05 + hop) * fall
        die.m = X(T(0, y, 0), qMat(q), S(1.02))
        bulb.inst.forEach((it, i) => { const on = p > .5 || Math.sin(clock * 3 + i * 1.7) > -.2; it.glow = on ? .6 : -.55 })
      }
    }
  }
})
