// Dark · Die Wanduhr.
// Ruhe: In der Werkstatt des Uhrmachers tickt die Wanduhr, das Pendel schwingt, im Fenster rollen die Jahre 1953, 1986, 2019.
// Berührung: Die Zeiger rasen rückwärts, das Pendel steht still und im Fenster rastet die Folge ein.
AL.model('dark-b', {
  cam: { eye: [0, .12, 2.9], at: [0, .02, 0], fov: 34 },
  light: { key: [-.5, .8, .55], shade: '#4a5a55', rim: '#f3e2b0', ink: '#070b0a' },
  open: 1.5, close: .7,
  build(k) {
    const { X, T, S, RX, RY, RZ, seg, settle, lerp, PI, TAU } = k
    const wood = '#5a3a22', dark = '#3a2414'
    const caseG = k.geo()
      .at(T(0, -.05, -.06)).box(.66, 1.36, .16, wood)
      .at(T(0, .66, -.04)).box(.74, .06, .2, dark)
      .at(T(0, -.76, -.04)).box(.74, .07, .2, dark)
      .at(T(0, .74, -.05)).extrude([[-.32, 0], [.32, 0], [.2, .08], [.06, .12], [0, .16], [-.06, .12], [-.2, .08]], .14, dark)
      .at(T(0, -.84, -.05)).extrude([[-.22, .0], [.22, 0], [.1, -.08], [0, -.1], [-.1, -.08]], .12, dark)
      .at(T(0, .06, .04)).box(.62, .03, .06, dark)
      .at(T(-.3, -.05, .04)).box(.03, 1.36, .06, dark)
      .at(T(.3, -.05, .04)).box(.03, 1.36, .06, dark)
    const body = k.part(caseG, { outline: .01 })
    const faceTex = k.tex(512, 512, c => {
      c.fillStyle = '#efe6cc'; c.beginPath(); c.arc(256, 256, 256, 0, TAU); c.fill()
      c.strokeStyle = '#2a2016'; c.lineWidth = 6; c.beginPath(); c.arc(256, 256, 236, 0, TAU); c.stroke()
      c.lineWidth = 2; c.beginPath(); c.arc(256, 256, 196, 0, TAU); c.stroke()
      c.fillStyle = '#2a2016'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '600 44px Georgia, serif'
      const R = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
      R.forEach((r, j) => { const a = j / 12 * TAU; c.save(); c.translate(256 + Math.sin(a) * 162, 256 - Math.cos(a) * 162); c.rotate(a); c.fillText(r, 0, 0); c.restore() })
      for (let j = 0; j < 60; j++) { const a = j / 60 * TAU; c.save(); c.translate(256, 256); c.rotate(a); c.fillRect(-1.5, -232, 3, j % 5 ? 10 : 20); c.restore() }
      c.font = 'italic 22px Georgia, serif'; c.fillText('H. G. Tannhaus', 256, 330)
    })
    const face = k.part(k.geo().at(T(0, .36, .036)).disc(.25, 48, '#ffffff', { f: 1 }), { tex: faceTex })
    const bezel = k.part(k.geo().at(X(T(0, .36, .036), RX(PI / 2))).torus(.255, .016, 48, 8, '#c9a24a', { f: 4 }), { outline: .006 })
    const handG = (L, w) => k.geo().extrude([[-w, -.04], [w, -.04], [w * .6, L * .85], [0, L], [-w * .6, L * .85]], .006, '#1a1410')
    const hour = k.part(handG(.13, .014), {}), minute = k.part(handG(.2, .009), {})
    const pin = k.part(k.geo().at(T(0, .36, .052)).cyl(.016, .01, 12, '#c9a24a', { f: 4 }), {})
    // Fenster mit rollendem Band
    // Zeile 0 = Folge, 1–6 = Jahre, 7 = Kopie von Zeile 1 (nahtloser Umlauf)
    const YEARS = ['1888', '1921', '1953', '1986', '2019', '2052'], N = 8
    const RH = 160
    const strip = k.tex(512, RH * N, null, { repeat: true })
    const win = k.part(k.geo().at(T(0, -.015, .052)).plane(.5, .156, 1, 1, '#ffffff', { f: 1 }), { tex: strip, uv: [0, 1 / N, 1, 1 / N] })
    const winFrame = k.part(k.geo().at(T(0, -.015, .04)).box(.55, .2, .02, '#c9a24a', { f: 4 }), { outline: .005 })
    // Pendel hinter Glas
    const pend = k.part(k.geo()
      .at(T(0, -.32, .03)).box(.014, .56, .01, '#c9a24a', { f: 4 })
      .at(X(T(0, -.6, .035), RX(PI / 2))).cyl(.085, .02, 32, '#d8b35a', { f: 4 }), { outline: .006 })
    const glass = k.part(k.geo().at(T(0, -.4, .062)).plane(.57, .62, 1, 1, '#cfe3e0'), { blend: 1, tint: [1, 1, 1, .16] })
    const glint = k.part(k.geo().at(T(0, -.4, .064)).plane(.06, .66, 1, 1, '#ffffff', { f: 2 }), { blend: 2, tint: [1, 1, 1, .12] })
    const backP = k.part(k.geo().at(T(0, -.4, .021)).plane(.57, .62, 1, 1, '#1d130b'), {})
    let ep = '01'
    return {
      number(n, i) {
        ep = String(i.e || n).padStart(2, '0')
        strip.paint(c => {
          c.fillStyle = '#0e1412'; c.fillRect(0, 0, 512, strip.h)
          c.textAlign = 'center'; c.textBaseline = 'middle'
          ;[...YEARS, YEARS[0]].forEach((r, j) => {
            const y = (j + 1) * RH
            c.fillStyle = '#eeeee6'; c.font = '700 120px Georgia, serif'; c.fillText(r, 256, y + RH / 2 + 6)
            c.fillStyle = '#ffffff22'; c.fillRect(0, y, 512, 3)
          })
          const y = 0
          c.fillStyle = '#f3c533'; c.fillRect(0, y, 512, RH)
          c.fillStyle = '#0b1311'; c.textAlign = 'left'; c.font = '700 34px Georgia, serif'
          c.fillText(i.multi ? 'S' + i.s : '', 24, y + 44)
          c.fillText(i.wort === 'TEIL' ? 'TEIL' : 'FOLGE', 24, y + 118)
          c.textAlign = 'right'; c.font = '700 132px Georgia, serif'; AL.numFont(c, ep, 132, 300); c.fillText(ep, 492, y + RH / 2 + 8)
        })
      },
      frame(t, p, dt, clock) {
        const back = settle(seg(p, 0, .7), .9), land = settle(seg(p, .45, .95), .7), stop = seg(p, 0, .5)
        const zoom = settle(seg(p, .3, 1))
        k.camera([0, lerp(.12, .05, zoom), lerp(2.9, 2.05, zoom)], [0, lerp(.02, .06, zoom), 0])
        // Zeiger ticken in Ruhe, rasen beim Öffnen rückwärts
        const tick = Math.floor(t * 1.2) + seg((t * 1.2) % 1, 0, .15)
        const mA = tick / 60 * TAU - 7 * TAU * back, hA = tick / 720 * TAU + .9 - 7 * TAU * back / 12
        minute.m = X(T(0, .36, .044), RZ(-mA))
        hour.m = X(T(0, .36, .04), RZ(-hA))
        // Pendel schwingt und bleibt stehen
        pend.m = X(T(0, -.06, 0), RZ(.22 * Math.sin(t * 2.4) * (1 - stop)), T(0, .06, 0))
        // Band: Jahre rollen, beim Öffnen rastet die Folge ein
        const cyc = t / 2.2, f = seg(cyc % 1, .75, 1)
        const idlePos = 1 + (Math.floor(cyc) + f) % 6 // läuft über die Jahre 1–7
        const pos = lerp(idlePos, N * 3, land) // drei Runden, dann Zeile 0
        win.uv = [0, (pos % N) / N, 1, 1 / N]
        glint.m = T(-.22 + .44 * ((clock * .12) % 1), 0, 0)
      }
    }
  }
})
