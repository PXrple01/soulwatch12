// Monster · Die Schreibmaschine.
// Ruhe: Eine alte Schreibmaschine tippt von allein, Tasten sinken, ein Typenhebel schlägt an, der Wagen ruckt
// nach links. Berührung: Der Wagen fährt zurück, das Papier rollt hoch. Darauf ist die Folge getippt.
AL.model('monster-c', {
  cam: { eye: [.95, 1.05, 2.5], at: [0, .06, 0], fov: 34 },
  light: { key: [-.45, .85, .4], shade: '#4a5262', rim: '#ffe6b0', ink: '#0d0f12' },
  open: 1.1, close: .6,
  build(k) {
    const { X, T, S, RX, RY, RZ, seg, settle, PI, TAU } = k
    const desk = k.part(k.geo().at(T(0, -.29, 0)).box(3, .06, 2, '#4a2e1d'))
    // Gehäuse: Seitenprofil (vorn +u) als Körper, quer liegt es in x
    const prof = [[.52, -.26], [-.42, -.26], [-.42, .08], [-.22, .16], [.14, .02], [.52, -.13]]
    const body = k.part(k.geo().at(RY(-PI / 2)).extrude(prof, .92, '#23342c', { side: '#1b2822' })
      .at(T(0, -.18, .53)).box(.86, .08, .02, '#c9b98a', { f: 4 }), { outline: .012 })
    // Tasten auf der Schräge
    const keyG = k.geo().cyl(.034, .03, 14, '#1d1d1d').at(T(0, .017, 0)).cyl(.028, .006, 14, '#ece4d0')
    const keys = k.part(keyG, { inst: [], outline: .004 })
    const slope = u => .02 + (u - .14) * (-.15 / .38) + .02
    for (let r = 0; r < 3; r++) for (let j = 0; j < 9; j++) {
      const u = .22 + r * .1, x = -.36 + j * .09 + (r % 2) * .03
      keys.inst.push({ x, y: slope(u), u, m: T(x, slope(u), u) })
    }
    const space = k.part(k.geo().box(.42, .025, .05, '#1d1d1d'), { outline: .004 })
    // Wagen: Walze, Knöpfe, Hebel, Papier
    const paperTex = k.tex(512, 520)
    const carriage = k.part(k.geo()
      .at(X(T(0, .24, -.3), RZ(PI / 2))).cyl(.085, 1.02, 24, '#151515')
      .at(X(T(-.55, .24, -.3), RZ(PI / 2))).cyl(.07, .08, 20, '#d8d0bb', { f: 4 })
      .at(X(T(.55, .24, -.3), RZ(PI / 2))).cyl(.07, .08, 20, '#d8d0bb', { f: 4 })
      .at(k.I()).tube([[-.5, .26, -.24], [-.62, .34, -.1], [-.66, .36, .02]], .012, 6, '#d8d0bb', { f: 4 })
      .at(T(0, .2, -.2)).box(.98, .03, .05, '#c9b98a', { f: 4 }), { outline: .009 })
    const paper = k.part(k.geo().plane(.6, .62, 1, 1, '#ffffff', { f: 1 }), { tex: paperTex, outline: .004 })
    const bar = k.part(k.geo().at(T(0, .17, 0)).box(.012, .34, .012, '#8d8f96', { f: 4 }))
    return {
      number(n, i) {
        paperTex.paint(c => {
          c.fillStyle = '#fbf7ec'; c.fillRect(0, 0, 512, 520)
          c.fillStyle = '#1e1e26'; c.textAlign = 'left'
          c.font = '700 22px "Courier New", Courier, monospace'
          c.fillText('BKA WIESBADEN', 40, 50)
          c.fillText('Akte: Fall Tenma', 40, 80)
          c.fillText('Notiz H. Lunge', 40, 110)
          c.fillStyle = '#b3261e'; c.fillText('>', 40, 175); c.fillStyle = '#1e1e26'
          c.font = '700 44px "Courier New", Courier, monospace'
          c.fillText((i.wort || 'FOLGE'), 74, 180)
          const v = String(i.e || n).padStart(2, '0')
          c.font = '700 150px "Courier New", Courier, monospace'
          c.fillText(v, 70, 320)
          c.font = '700 22px "Courier New", Courier, monospace'
          c.fillText((i.multi ? 'Staffel ' + i.s + ', ' : '') + 'Folge ' + (i.n || n) + ' von ' + (i.total || '?'), 40, 368)
          c.fillStyle = '#1e1e2655'; c.fillText('- - - - - - - - - - - -', 40, 410)
        })
      },
      frame(t, p, dt, clock) {
        const calm = 1 - seg(p, 0, .25), back = settle(seg(p, .1, .6)), up = settle(seg(p, .35, 1))
        const step = Math.floor(t * 6)
        const x0 = .24 - (step % 14) * .035
        const cx = x0 * (1 - back)
        carriage.m = T(cx, 0, 0)
        const pb = (t * 6) % 1
        paper.m = X(T(cx, .04 + (step % 14) * .004 * (1 - back) + up * .42, -.36), RX(-.22))
        // Typenhebel schlägt auf jeden Schritt an
        const strike = calm * Math.max(0, Math.sin(pb * PI)) * (pb < .5 ? 1 : 0)
        bar.m = X(T(0, .02, .06), RX(-1.45 * strike - .1))
        bar.on = calm > .02
        const hit = (step * 7) % 27
        keys.inst.forEach((it, j) => {
          const d = j === hit ? .018 * calm * Math.sin(pb * PI) : 0
          it.m = X(T(it.x, it.y - d, it.u), RX(.38))
        })
        space.m = X(T(0, slope(.5) - .01, .5), RX(.38))
        desk.m = body.m = k.I()
      }
    }
  }
})
