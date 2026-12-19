// Cyberpunk: Edgerunners · Der Sandevistan.
// Ruhe: Das Wirbelsäulen-Implantat schwebt im Neonlicht, Strom flackert durch die Wirbel, kleine Funken springen.
// Berührung: Die Segmente leuchten von unten nach oben grün auf, die Zeit wird zäh, grüne Nachbilder ziehen hinterher
// und die Anzeige am Sockel bleibt bei der Folge stehen.
AL.model('edge-b', {
  cam: { eye: [.55, .2, 3.25], at: [0, .03, 0], fov: 34 },
  light: { key: [-.5, .75, .55], shade: '#3a2a5a', rim: '#ff4fd1', ink: '#08040f' },
  open: 1.15, close: .6, live: true,
  build(k) {
    const { X, T, S, RX, RY, RZ, seg, settle, PI, TAU } = k
    const N = 7, Y0 = -.3, DY = .15
    const segG = () => k.geo()
      .cyl(.075, .09, 16, '#2b2a36', { f: 4 })
      .at(T(0, 0, .09)).box(.36, .07, .06, '#3b3a4a', { f: 4 })
      .at(X(T(.22, -.01, .06), RZ(-.35))).box(.14, .04, .05, '#2b2a36', { f: 4 })
      .at(X(T(-.22, -.01, .06), RZ(.35))).box(.14, .04, .05, '#2b2a36', { f: 4 })
      .at(T(0, 0, -.06)).box(.06, .05, .1, '#4a4858', { f: 4 })
    const vert = k.part(segG(), { inst: [], outline: .007 })
    const strip = k.part(k.geo().box(.26, .018, .012, '#39ff7a', { f: 2 }), { inst: [] })
    for (let j = 0; j < N; j++) { vert.inst.push({ m: k.I() }); strip.inst.push({ m: k.I(), tint: [1, 1, 1, 1], glow: 0 }) }
    // Kabel an beiden Seiten
    const cable = []
    for (const sx of [-1, 1]) { const path = []; for (let j = 0; j <= 20; j++) { const y = Y0 - .08 + j * (N * DY) / 20; path.push([sx * (.15 + .02 * Math.sin(j * 1.3)), y, -.02]) } cable.push(path) }
    const cables = k.part(k.geo().tube(cable[0], .012, 6, '#ff2a6d').tube(cable[1], .012, 6, '#ff2a6d'), { outline: .004 })
    // Sockel mit Anzeige
    const screen = k.tex(512, 224)
    const base = k.part(k.geo().at(T(0, -.5, .02)).box(.62, .24, .16, '#1f1e2a', { f: 4 }).at(T(0, -.5, .101)).plane(.54, .18, 1, 1, '#ffffff', { f: 1 | 2 }), { tex: screen, outline: .009 })
    // Bereitschaftsanzeige liegt über der Zahl, bis sich das Implantat öffnet
    const idleTex = k.tex(512, 224, c => {
      c.fillStyle = '#031208'; c.fillRect(0, 0, 512, 224)
      c.fillStyle = '#0a2a14'; for (let y = 0; y < 224; y += 6) c.fillRect(0, y, 512, 2)
      c.fillStyle = '#39ff7a'; c.font = '800 30px Barlow, sans-serif'; c.fillText('SANDEVISTAN', 22, 44)
      c.font = '800 70px Barlow, sans-serif'; c.fillText('BEREIT', 22, 170)
      c.fillRect(300, 120, 30, 50)
    })
    const idle = k.part(k.geo().at(T(0, -.5, .103)).plane(.54, .18, 1, 1, '#ffffff', { f: 1 | 2 }), { tex: idleTex, blend: 1 })
    // Nachbilder: die ganze Säule als ein Körper
    const ghostG = k.geo()
    for (let j = 0; j < N; j++) { ghostG.at(T(0, Y0 + j * DY, 0)).box(.38, .09, .14, '#39ff7a', { f: 2 }) }
    const ghost = k.part(ghostG, { blend: 2, inst: [{ m: k.I() }, { m: k.I() }, { m: k.I() }] })
    const spark = k.part(k.geo().plane(.06, .06, 1, 1, '#c8fff0', { f: 2 }), { blend: 2, inst: [] })
    for (let i = 0; i < 5; i++) spark.inst.push({ m: k.I(), tint: [1, 1, 1, 0] })
    return {
      number(n, i) {
        screen.paint(c => {
          c.fillStyle = '#031208'; c.fillRect(0, 0, 512, 224)
          c.fillStyle = '#0a2a14'; for (let y = 0; y < 224; y += 6) c.fillRect(0, y, 512, 2)
          c.fillStyle = '#39ff7a'; c.font = '800 30px Barlow, sans-serif'; c.textAlign = 'left'
          c.fillText('SANDEVISTAN', 22, 44)
          c.textAlign = 'right'; c.fillText(i.multi ? 'S' + i.s : 'MK.' + (i.total || ''), 490, 44)
          c.textAlign = 'left'; c.font = '800 34px Barlow, sans-serif'; c.fillText(i.wort || 'FOLGE', 22, 120)
          const v = String(i.e || n).padStart(2, '0')
          c.textAlign = 'right'; AL.numFont(c, v, 170, 300); c.fillText(v, 492, 200)
          c.fillStyle = '#ff2a6d'; c.fillRect(22, 150, 150, 14)
        })
      },
      frame(t, p, dt, clock) {
        const face = settle(seg(p, 0, .4)), dash = seg(p, .2, .55), trail = seg(p, .2, .5) * (1 - .55 * seg(p, .75, 1))
        const G = X(T(.06 * dash, .02 * Math.sin(t * 1.6) * (1 - face), 0), RY(.45 * (1 - face) + .12 * Math.sin(t * .8) * (1 - face)))
        for (let j = 0; j < N; j++) {
          const w = .06 * Math.sin(t * 2.2 - j * .5) * (1 - face)
          const m = X(G, T(w, Y0 + j * DY, 0), RZ(w * 1.5))
          vert.inst[j].m = m
          strip.inst[j].m = X(m, T(0, 0, .122))
          const lit = seg(p, .08 + j * .07, .18 + j * .07)
          const flick = Math.sin(clock * 23 + j * 7.1) > .6 ? .7 : .15
          strip.inst[j].tint = [1, 1, 1, 1]
          strip.inst[j].glow = flick * (1 - lit) + .9 * lit
          strip.inst[j].tint = lit > .01 ? [1, 1, 1, 1] : [.45, .6, .5, 1]
        }
        cables.m = G
        base.m = idle.m = X(T(.06 * dash, 0, 0), RY(.45 * (1 - face)))
        const show = seg(p, .55, .7)
        idle.on = show < 1
        idle.tint = [1, 1, 1, (1 - show) * (Math.sin(clock * 3) > -.6 ? 1 : .6)]
        ghost.inst.forEach((it, i) => {
          it.on = trail > .01
          it.m = X(T(-.13 * (i + 1) * trail, 0, -.03 * (i + 1)), G)
          it.tint = [1, 1, 1, (.22 / (i + 1)) * trail]
        })
        spark.inst.forEach((it, i) => {
          const ph = (clock * 1.7 + i * .37) % 1, j = (i * 3 + Math.floor(clock * 1.7 + i * .37)) % N
          const pos = k.apply(vert.inst[j].m, [(i % 2 ? .19 : -.19), .03, .1])
          it.m = k.bill(pos[0], pos[1], pos[2], 1 + ph, ph * 6)
          it.tint = [1, 1, 1, (1 - ph) * (1 - face) * .9]
        })
      }
    }
  }
})
