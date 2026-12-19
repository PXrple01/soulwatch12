// Fullmetal Alchemist · Die Uhr der Staatsalchemisten.
// Ruhe: Die Uhr pendelt an ihrer Kette, der Sekundenzeiger läuft. Berührung: Sie hält an, dreht sich zu dir,
// der Deckel springt am Scharnier (9 Uhr) auf. Die Zahl ist innen in den Deckel graviert, wo Ed sein Datum eingeritzt hat.
AL.model('fmab-a', {
  cam: { eye: [.25, .28, 3.5], at: [0, -.06, 0], fov: 33 },
  light: { key: [-.55, .7, .6], shade: '#5d4a66', rim: '#ffd9a0', ink: '#1c0a0a', sky: '#fff4dc' },
  open: .95, close: .6,
  build(k) {
    const { X, T, S, RX, RY, RZ, seg, settle, PI, TAU } = k
    const silver = '#c3c7d2', dark = '#6d7180'
    // Gehäuse: Drehkörper um die Blickachse
    const body = k.part(k.geo().at(RX(PI / 2)).lathe([[0, -.09], [.4, -.09], [.49, -.065], [.52, -.02], [.515, .03], [.49, .066], [.445, .07], [.445, .05]], 48, silver, { f: 4 }), { outline: .012 })
    // Zifferblatt
    const dialTex = k.tex(512, 512, (c, w) => {
      c.fillStyle = '#f6eedb'; c.beginPath(); c.arc(256, 256, 256, 0, TAU); c.fill()
      c.strokeStyle = '#2a211c'; c.lineWidth = 5; c.beginPath(); c.arc(256, 256, 236, 0, TAU); c.stroke()
      c.lineWidth = 2; c.beginPath(); c.arc(256, 256, 214, 0, TAU); c.stroke()
      for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; c.lineWidth = i % 5 ? 2 : 6; c.beginPath(); c.moveTo(256 + 214 * Math.sin(a), 256 - 214 * Math.cos(a)); c.lineTo(256 + 234 * Math.sin(a), 256 - 234 * Math.cos(a)); c.stroke() }
      const R = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
      c.fillStyle = '#211814'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 44px Georgia, serif'
      R.forEach((r, i) => { if (i === 6) return; const a = i / 12 * TAU; c.save(); c.translate(256 + 172 * Math.sin(a), 256 - 172 * Math.cos(a)); c.rotate(a); c.fillText(r, 0, 0); c.restore() })
      c.lineWidth = 3; c.beginPath(); c.arc(256, 360, 48, 0, TAU); c.stroke()
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.beginPath(); c.moveTo(256 + 40 * Math.sin(a), 360 - 40 * Math.cos(a)); c.lineTo(256 + 48 * Math.sin(a), 360 - 48 * Math.cos(a)); c.stroke() }
    })
    const dial = k.part(k.geo().disc(.445, 48, '#ffffff', { f: 1 }), { tex: dialTex })
    const hand = (len, w, c) => k.part(k.geo().at(T(0, len / 2 - .03, 0)).box(w, len, .008, c))
    const hHour = hand(.2, .028, '#2b1d17'), hMin = hand(.3, .02, '#2b1d17'), hSec = hand(.08, .008, '#b3201c')
    // Krone, Bügel, Kette
    const crown = k.part(k.geo().at(T(0, .555, 0)).cyl(.032, .07, 16, silver, { f: 4 }).at(T(0, .615, 0)).lathe([[0, -.035], [.05, -.035], [.062, -.02], [.062, .02], [.05, .035], [0, .035]], 18, silver, { f: 4 }), { outline: .008 })
    const bow = k.part(k.geo().at(X(T(0, .73, 0), RX(PI / 2))).torus(.1, .02, 28, 10, silver, { f: 4 }), { outline: .008 })
    const links = k.geo()
    for (let i = 0; i < 9; i++) links.at(X(T(0, .86 + i * .095, 0), RX(PI / 2), RZ(i % 2 ? PI / 2 : 0), S(1, 1, 1.6))).torus(.032, .009, 14, 6, '#b8bcc8', { f: 4, sy: 1 })
    const chain = k.part(links, { outline: .005 })
    // Deckel: Kuppel außen mit Wappen, Gravur innen
    const lid = k.part(k.geo().at(RX(PI / 2)).lathe([[0, 0], [.5, 0], [.52, .012], [.505, .045], [.4, .07], [.31, .078], [0, .078]], 48, silver, { f: 4 }), { outline: .012 })
    const emblemTex = k.tex(512, 512, (c) => {
      c.fillStyle = '#c9ccd6'; c.fillRect(0, 0, 512, 512)
      c.strokeStyle = '#5f6372'; c.fillStyle = '#7b7f8e'; c.lineWidth = 10
      c.beginPath(); c.arc(256, 256, 236, 0, TAU); c.stroke()
      c.lineWidth = 5; c.beginPath(); c.arc(256, 256, 205, 0, TAU); c.stroke()
      // Sechsstern und ein stilisierter Löwe mit Kreuz (eigene Zeichnung)
      c.lineWidth = 9; c.beginPath()
      for (const off of [0, PI]) { for (let i = 0; i <= 3; i++) { const a = off + i * TAU / 3 - PI / 2; const x = 256 + 182 * Math.cos(a), y = 256 + 182 * Math.sin(a); i ? c.lineTo(x, y) : c.moveTo(x, y) } }
      c.stroke()
      c.fill(new Path2D('M196 330C170 290 178 230 214 206C232 166 286 160 314 190C346 196 360 232 344 262L366 300L330 296L316 334L292 306L262 338L244 300Z'))
      c.fillStyle = '#e8ebf2'; c.fill(new Path2D('M240 214L248 176L262 214L300 222L262 230L254 268L246 230L208 222Z'))
      c.strokeStyle = '#ffffff80'; c.lineWidth = 3
      for (let i = 0; i < 40; i++) { c.beginPath(); c.moveTo(Math.random() * 512, Math.random() * 512); c.lineTo(Math.random() * 512, Math.random() * 512); c.globalAlpha = .08; c.stroke() }
    })
    const emblem = k.part(k.geo().disc(.3, 40, '#ffffff', { f: 5 }), { tex: emblemTex })
    const inner = k.tex(512, 512)
    const engraving = k.part(k.geo().at(RY(PI)).disc(.495, 48, '#ffffff', { f: 1 }), { tex: inner })
    return {
      number(n, i) {
        inner.paint((c, w, h) => {
          const g = c.createRadialGradient(200, 170, 20, 256, 256, 300)
          g.addColorStop(0, '#f3f5fa'); g.addColorStop(.55, '#c3c7d2'); g.addColorStop(1, '#8b8f9c')
          c.fillStyle = g; c.beginPath(); c.arc(256, 256, 256, 0, TAU); c.fill()
          c.strokeStyle = '#6d7180'; c.lineWidth = 4; c.beginPath(); c.arc(256, 256, 226, 0, TAU); c.stroke()
          c.globalAlpha = .18; c.strokeStyle = '#ffffff'
          for (let r = 30; r < 226; r += 7) { c.beginPath(); c.arc(256, 256, r, 0, TAU); c.stroke() }
          c.globalAlpha = 1; c.textAlign = 'center'
          // Eingeritzt: dunkle Furche mit heller Kante darunter
          const carve = (text, y, size, font) => {
            c.font = font || AL.FONT.replace('{s}', size)
            c.fillStyle = '#f7f8fc'; c.fillText(text, 258, y + 3)
            c.fillStyle = '#2b2e3a'; c.fillText(text, 256, y)
          }
          carve(i.wort || 'FOLGE', 150, 52)
          const s = AL.numFont(c, String(i.e || n), 250, 330)
          carve(String(i.e || n), 352, s)
          carve(i.multi ? 'STAFFEL ' + i.s : 'Nicht vergessen', 418, 30, i.multi ? null : 'italic 30px Georgia, serif')
          c.strokeStyle = '#2b2e3a'; c.lineWidth = 3
          c.beginPath(); c.moveTo(150, 176); c.lineTo(362, 172); c.stroke()
        })
      },
      frame(t, p, dt, clock) {
        const swing = .3 * Math.sin(t * 1.9) * (1 - seg(p, 0, .4))
        const yaw = (.42 + .1 * Math.sin(t * .8)) * (1 - seg(p, .05, .55))
        const lift = .1 * seg(p, 0, .5)
        const open = settle(seg(p, .28, 1)) * PI * .985
        const shift = .5 * seg(p, .3, .9)
        const pivot = 1.75
        const G = X(T(shift, lift, 0), T(0, pivot, 0), RZ(swing), T(0, -pivot, 0), RY(yaw), S(1 - .12 * seg(p, .2, .9)))
        for (const part of [body, crown, bow, chain]) part.m = G
        dial.m = X(G, T(0, 0, .051))
        const sec = clock * TAU / 60 * 6, min = 1.1 + clock * .002, hr = 3.4 + clock * .0002
        hHour.m = X(G, T(0, 0, .058), RZ(-hr)); hMin.m = X(G, T(0, 0, .062), RZ(-min)); hSec.m = X(G, T(0, -.18, .066), RZ(-sec))
        const L = X(G, T(-.5, 0, .072), RY(-open), T(.5, 0, 0))
        lid.m = L; emblem.m = X(L, T(0, 0, .079)); engraving.m = X(L, T(0, 0, -.002))
      }
    }
  }
})
