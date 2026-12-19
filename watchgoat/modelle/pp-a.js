// Psycho-Pass · Der Dominator.
// Ruhe: Die Waffe schwebt, dreht sich leicht und ihre Leuchtlinien pulsieren. Berührung: Sie dreht sich ins Profil,
// die vordere Schale fährt nach vorn oben, die hintere nach hinten. Im freigelegten Kern steht die Zahl als Messwert.
AL.model('pp-a', {
  cam: { eye: [.15, .3, 3.3], at: [0, -.05, 0], fov: 34 },
  light: { key: [-.4, .8, .6], shade: '#2c4a5c', rim: '#7af3ff', ink: '#030b10', sky: '#bff8ff' },
  open: .9, close: .6,
  build(k) {
    const { X, T, S, RX, RY, RZ, seg, settle, PI, TAU } = k
    const D = .2, body = '#18212b', shellC = '#1f2b37', glowC = '#3fe9ff'
    // Leuchtlinien als flache, selbstleuchtende Streifen auf beiden Seiten
    const lines = (g, segs) => { for (const [x0, y0, x1, y1] of segs) for (const z of [D / 2 + .002, -D / 2 - .002]) {
      const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0)
      g.at(X(T((x0 + x1) / 2, (y0 + y1) / 2, z), RZ(a))).box(L, .022, .002, glowC, { f: 2 }) } }
    const front = k.geo().extrude([[-.12, .02], [.72, .02], [.88, .1], [.86, .22], [.64, .31], [0, .34], [-.12, .3]], D, shellC, { f: 4 })
    lines(front, [[-.05, .2, .55, .24], [.55, .24, .78, .16], [.05, .09, .7, .08]])
    const rear = k.geo().extrude([[-.84, .07], [-.12, .02], [-.12, .3], [-.3, .37], [-.66, .33], [-.86, .2]], D, shellC, { f: 4 })
    lines(rear, [[-.75, .2, -.2, .27], [-.7, .11, -.2, .08]])
    const lower = k.geo().extrude([[-.7, .05], [-.66, -.06], [-.44, -.1], [-.47, -.6], [-.25, -.58], [-.18, -.1], [.62, -.08], [.68, .04]], D * .82, body, { f: 4 })
    lines(lower, [[-.4, -.16, -.3, -.5]])
    lower.at(X(T(-.08, -.17, 0), RX(PI / 2))).torus(.1, .022, 24, 8, body, { f: 4 })
    lower.at(X(T(.86, .16, 0), RZ(-PI / 2))).cyl(.05, .05, 20, '#0b1218', { f: 4 })
    const pFront = k.part(front, { outline: .011 }), pRear = k.part(rear, { outline: .011 }), pLow = k.part(lower, { outline: .011 })
    const tex = k.tex(1024, 320)
    const core = k.part(k.geo().at(T(.12, .17, 0)).box(.9, .26, .13, '#0a1a22', { tex: 'pz' }), { tex, outline: .006 })
    const glowParts = [pFront, pRear, pLow]
    return {
      number(n, i) {
        tex.paint(c => {
          c.fillStyle = '#04161d'; c.fillRect(0, 0, 1024, 320)
          c.strokeStyle = '#1b6f7c'; c.lineWidth = 2
          for (let x = 0; x < 1024; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 320); c.globalAlpha = .35; c.stroke() }
          c.globalAlpha = 1; c.fillStyle = '#7af3ff'; c.textAlign = 'left'
          c.font = '700 30px ui-monospace, Consolas, monospace'
          c.fillText(i.wort === 'TEIL' ? 'TEIL' : 'FOLGE', 40, 64)
          c.fillText(i.multi ? 'STAFFEL ' + i.s : 'SIBYL', 40, 104)
          c.fillStyle = '#3fe9ff'; c.fillRect(40, 124, 220, 6)
          c.font = '700 22px ui-monospace, Consolas, monospace'; c.fillStyle = '#5fc9d6'
          c.fillText('KOEFFIZIENT', 40, 170); c.fillText('ZIEL ERFASST', 40, 204)
          c.textAlign = 'right'; c.fillStyle = '#eaffff'
          c.shadowColor = '#3fe9ff'; c.shadowBlur = 18
          const txt = String(i.e || n).padStart(2, '0')
          AL.numFont(c, txt, 290, 600)
          c.fillText(txt, 990, 282)
        })
      },
      frame(t, p, dt, clock) {
        const o = settle(seg(p, .3, 1))
        const yaw = (.55 * Math.sin(t * .7) + .25) * (1 - seg(p, 0, .5))
        const G = X(T(-.05, .05 * Math.sin(t * 1.6) * (1 - seg(p, 0, .4)) - .08 * o, 0), RY(yaw), RX(.12 * Math.sin(t * .9) * (1 - seg(p, 0, .4))), S(.8))
        pLow.m = G
        pFront.m = X(G, T(.16 * o, .36 * o, -.02 * o), RZ(-.16 * o))
        pRear.m = X(G, T(-.16 * o, .33 * o, -.02 * o), RZ(.14 * o))
        core.m = X(G, T(0, .04 * o, .06 * o))
        const pulse = .3 + .3 * Math.sin(clock * 3.2)
        for (const g of glowParts) g.glow = pulse * (1 - o) + .55 * o
        core.glow = .5 * o
      }
    }
  }
})
