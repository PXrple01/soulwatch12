// Berserk · Der Söldnerhelm.
// Ruhe: Ein eiserner Helm steckt auf einer Lanze im Feldlager, schaut zur Seite, der rote Federbusch flattert.
// Berührung: Er dreht sich zu dir, das Visier klappt hoch und im Lederfutter ist die Folge eingeritzt.
AL.model('berserk-c', {
  cam: { eye: [0, .22, 2.6], at: [0, .02, 0], fov: 32 },
  light: { key: [-.55, .8, .45], shade: '#4a3a3a', rim: '#ffd6a0', ink: '#120a08' },
  open: 1, close: .6,
  build(k) {
    const { X, T, S, RX, RY, RZ, seg, settle, PI, TAU } = k
    const OPEN = 1.15
    const lance = k.part(k.geo().at(T(0, -.6, 0)).cyl(.028, .9, 10, '#6a4a2a').at(T(0, -.92, 0)).cyl(.04, .05, 10, '#3a3a40', { f: 4 }), { outline: .008 })
    // Helm: Kuppel ganz, darunter hinten offen für das Visier
    const crown = [[0, .36], [.12, .35], [.21, .3], [.265, .2], [.28, .1]]
    const back = [[.28, .1], [.285, -.04], [.275, -.16], [.25, -.22]]
    const helm = k.part(k.geo()
      .lathe(crown, 40, '#6d7078', { f: 4 })
      .lathe(back, 40, '#5f6269', { f: 4, a0: OPEN, a1: TAU - OPEN })
      .at(T(0, .1, 0)).torus(.283, .012, 40, 6, '#8a8d96', { f: 4 })
      .at(T(0, .36, 0)).cyl(.03, .05, 10, '#8a8d96', { f: 4 }), { outline: .012 })
    // Inneres: dunkle Schale und das Lederfutter mit der Zahl
    const inner = k.part(k.geo().lathe(back.map(([r, y]) => [r - .012, y]), 36, '#1a1210', { a0: OPEN, a1: TAU - OPEN }))
    const lining = k.tex(512, 400)
    const pad = k.part(k.geo().at(T(0, -.04, -.03)).plane(.46, .36, 1, 1, '#ffffff', { f: 1 }), { tex: lining })
    // Visier mit Sehschlitzen (Drehkörper vorn, dreht um die Achse durch die Seiten)
    const slits = k.tex(512, 256, c => {
      c.fillStyle = '#7a7d86'; c.fillRect(0, 0, 512, 256)
      c.fillStyle = '#0d0a0a'; c.fillRect(70, 70, 160, 22); c.fillRect(282, 70, 160, 22)
      for (let j = 0; j < 7; j++) c.fillRect(170 + j * 26, 150, 10, 60)
      c.fillStyle = '#ffffff22'; c.fillRect(0, 120, 512, 6)
    })
    const visor = k.part(k.geo().lathe([[.296, .1], [.3, -.04], [.29, -.16], [.265, -.225]], 24, '#ffffff', { f: 1 | 4, a0: -OPEN - .05, a1: OPEN + .05 }), { tex: slits, outline: .01 })
    // Federbusch
    const plume = k.part(k.geo().extrude([[0, 0], [.05, .03], [.32, .16], [.42, .1], [.2, .02], [.05, -.03]], .03, '#a3221a', { side: '#7a1610' }), { inst: [], outline: .006 })
    for (let j = 0; j < 5; j++) plume.inst.push({ m: k.I(), j })
    return {
      number(n, i) {
        lining.paint(c => {
          c.fillStyle = '#5a3a24'; c.fillRect(0, 0, 512, 400)
          c.strokeStyle = '#3a2416'; c.lineWidth = 4
          for (let y = 30; y < 400; y += 70) { c.setLineDash([12, 10]); c.beginPath(); c.moveTo(20, y); c.lineTo(492, y); c.stroke() }
          c.setLineDash([])
          c.textAlign = 'center'
          const v = String(i.e || n)
          c.font = 'bold 40px Georgia, serif'; c.fillStyle = '#d9c19a'; c.fillText(i.multi ? 'S' + i.s + ' · ' + (i.wort || 'FOLGE') : (i.wort || 'FOLGE'), 256, 86)
          c.font = 'bold 230px Georgia, serif'
          let s = 230; while (c.measureText(v).width > 400 && s > 60) { s -= 10; c.font = `bold ${s}px Georgia, serif` }
          c.lineWidth = 10; c.strokeStyle = '#2a170c'; c.strokeText(v, 256, 320)
          c.fillStyle = '#e8d2a8'; c.fillText(v, 256, 320)
        })
      },
      frame(t, p, dt, clock) {
        const face = settle(seg(p, 0, .45)), lift = settle(seg(p, .3, .9), .9)
        const sway = .05 * Math.sin(t * 1.3) * (1 - face)
        const G = X(T(0, -.05, 0), RZ(sway), RY(.95 * (1 - face) + .15 * Math.sin(t * .7) * (1 - face)))
        lance.m = X(RZ(sway))
        helm.m = inner.m = pad.m = G
        visor.m = X(G, T(0, .1, 0), RX(-1.45 * lift), T(0, -.1, 0))
        plume.inst.forEach(it => {
          const f = Math.sin(t * 4 + it.j * .9) * .12 * (1 - .6 * face)
          it.m = X(G, T(0, .37, -.02), RY(PI + (it.j - 2) * .14), RZ(.35 - it.j * .04 + f), RX(f * .5))
        })
      }
    }
  }
})
