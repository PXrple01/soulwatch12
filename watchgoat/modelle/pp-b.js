// Psycho-Pass · Die Drohne.
// Ruhe: Eine Drohne des Büros für Öffentliche Sicherheit schwebt, die Rotoren surren, sie schwenkt ihren Scanner
// suchend hin und her. Berührung: Sie dreht sich zu dir, ein Lichtkegel tastet dich ab und über ihr erscheint
// ein Hologramm mit der Folge als Farbtonwert.
AL.model('pp-b', {
  cam: { eye: [0, .2, 3], at: [0, .08, 0], fov: 34 },
  light: { key: [-.5, .8, .5], shade: '#3a5a6a', rim: '#7af3ff', ink: '#03121a' },
  open: 1, close: .6, live: true,
  build(k) {
    const { X, T, S, RX, RY, RZ, seg, settle, PI, TAU } = k
    const body = k.part(k.geo()
      .lathe([[0, -.2], [.15, -.18], [.25, -.07], [.27, .03], [.21, .15], [.1, .21], [0, .22]], 32, '#e8f1f3')
      .at(T(0, -.23, 0)).cyl(.06, .07, 16, '#5c6c74', { f: 4 })
      .at(X(T(0, -.02, .2), RX(PI / 2))).cyl(.1, .14, 24, '#24343c')
      .at(X(T(.36, 0, 0), RZ(PI / 2))).cyl(.07, .18, 16, '#9fb0b8', { f: 4 })
      .at(X(T(-.36, 0, 0), RZ(PI / 2))).cyl(.07, .18, 16, '#9fb0b8', { f: 4 })
      .at(T(.36, .06, 0)).cyl(.015, .08, 8, '#5c6c74')
      .at(T(-.36, .06, 0)).cyl(.015, .08, 8, '#5c6c74'), { outline: .011 })
    const band = k.part(k.geo().torus(.272, .016, 40, 6, '#19d3e6', { f: 2 }))
    const lens = k.part(k.geo().disc(.075, 24, '#7af3ff', { f: 2 }))
    const rotor = k.part(k.geo().box(.3, .006, .035, '#c9d6dc').at(RY(PI / 2)).box(.3, .006, .035, '#c9d6dc'), { inst: [{ m: k.I() }, { m: k.I() }] })
    const blur = k.part(k.geo().at(RX(-PI / 2)).disc(.16, 24, '#bfefff', { f: 2 }), { blend: 1, inst: [{ m: k.I(), tint: [1, 1, 1, .12] }, { m: k.I(), tint: [1, 1, 1, .12] }] })
    // Lichtkegel des Scanners (Spitze an der Linse, öffnet nach vorn unten)
    const cone = k.part(k.geo().lathe([[0, 0], [.42, -1.2]], 32, '#5ff0ff', { f: 2 }), { blend: 2, tint: [1, 1, 1, 0] })
    // Hologramm
    const holoTex = k.tex(1024, 560)
    const holo = k.part(k.geo().plane(1.05, .574, 1, 1, '#ffffff', { f: 1 | 2 | 8 }), { tex: holoTex, blend: 1 })
    return {
      number(n, i) {
        holoTex.paint(c => {
          c.fillStyle = 'rgba(4,40,52,.72)'; c.fillRect(0, 0, 1024, 560)
          c.strokeStyle = '#5ff0ff'; c.lineWidth = 6; c.strokeRect(14, 14, 996, 532)
          c.lineWidth = 2; c.strokeRect(30, 30, 964, 500)
          c.fillStyle = '#5ff0ff'; c.font = '800 38px Barlow, sans-serif'; c.textAlign = 'left'
          c.fillText('SIBYL SYSTEM · SCAN', 56, 86)
          c.textAlign = 'right'; c.fillText(i.multi ? 'STAFFEL ' + i.s : 'ZIEL ERFASST', 968, 86)
          c.fillRect(56, 104, 912, 3)
          c.textAlign = 'left'; c.fillStyle = '#d8fdff'; c.font = '800 46px Barlow, sans-serif'
          c.fillText(i.wort || 'FOLGE', 60, 190)
          const v = String(i.e || n).padStart(2, '0')
          c.font = '800 300px Barlow, sans-serif'; AL.numFont(c, v, 300, 470); c.fillText(v, 52, 470)
          // Farbtonleiste
          const g = c.createLinearGradient(560, 0, 960, 0)
          g.addColorStop(0, '#f4fdff'); g.addColorStop(.35, '#7af3ff'); g.addColorStop(.7, '#1a6a7a'); g.addColorStop(1, '#0b1a22')
          c.fillStyle = g; c.fillRect(560, 250, 400, 46)
          c.strokeStyle = '#d8fdff'; c.lineWidth = 3; c.strokeRect(560, 250, 400, 46)
          c.fillStyle = '#ff4f7a'; c.beginPath(); c.moveTo(600, 238); c.lineTo(620, 238); c.lineTo(610, 254); c.fill()
          c.fillStyle = '#d8fdff'; c.font = '700 34px Barlow, sans-serif'
          c.fillText('FARBTON: KLAR', 560, 350)
          c.fillStyle = '#5ff0ff'; c.font = '600 26px Barlow, sans-serif'
          c.fillText((i.n || n) + ' VON ' + (i.total || '?') + ' · KEINE GEFAHR', 560, 396)
        })
      },
      frame(t, p, dt, clock) {
        const face = settle(seg(p, 0, .45)), show = settle(seg(p, .35, .95))
        const yaw = Math.sin(t * .9) * .75 * (1 - face)
        const D = X(T(0, -.12 + .05 * Math.sin(t * 2.1) * (1 - face), 0), RY(yaw), RX(.08 + .05 * Math.sin(t * 1.6) * (1 - face)), RZ(.05 * Math.sin(t * 1.3) * (1 - face)))
        body.m = band.m = D
        lens.m = X(D, T(0, -.02, .272))
        lens.tint = face > .2 && p < .5 ? [1, .4, .6, 1] : [1, 1, 1, 1]
        lens.glow = .3 + .5 * Math.abs(Math.sin(clock * 5)) * (1 - show)
        band.glow = .2 + .3 * show
        rotor.inst[0].m = X(D, T(.36, .105, 0), RY(clock * 30))
        rotor.inst[1].m = X(D, T(-.36, .105, 0), RY(-clock * 30))
        blur.inst[0].m = X(D, T(.36, .105, 0)); blur.inst[1].m = X(D, T(-.36, .105, 0))
        cone.m = X(D, T(0, -.02, .27), RX(-1.2 + .12 * Math.sin(clock * 2.4)))
        cone.tint = [1, 1, 1, .16 * seg(p, .15, .5) * (1 - .5 * seg(p, .8, 1))]
        holo.on = show > .01
        holo.m = X(T(0, .45, .05), S(.4 + .6 * show, show, 1))
        holo.tint = [1, 1, 1, show * (Math.sin(clock * 47) > .85 ? .75 : 1)]
      }
    }
  }
})
