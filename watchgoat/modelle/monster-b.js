// Monster · Die Krankenakte.
// Ruhe: Eine Patientenakte liegt unter der Schreibtischlampe, der Deckel zittert im Luftzug, das Licht flackert.
// Berührung: Die Klammer springt ab, der Deckel klappt nach links auf. Auf dem Aufnahmebogen steht die Folge
// als Aktenzeichen.
AL.model('monster-b', {
  cam: { eye: [0, 2.25, 1.85], at: [0, -.32, -.05], fov: 34 },
  light: { key: [-.35, .9, .35], shade: '#6a5a6a', rim: '#ffe2a8', ink: '#120e0c' },
  open: 1, close: .6,
  build(k) {
    const { X, T, S, RX, RY, RZ, seg, settle, PI, TAU } = k
    const Y = -.34, W = .82, H = 1.1
    const desk = k.part(k.geo().at(T(0, Y - .04, 0)).box(3.2, .06, 2.2, '#3e2618', { cols: { py: '#4b2e1d' } }))
    const pool = k.part(k.geo().at(X(T(.15, Y - .008, -.1), RX(-PI / 2))).disc(1, 40, '#ffcf7a', { f: 2 }), { blend: 2, tint: [1, .8, .45, .18] })
    // Unterseite der Akte und Bogen
    const back = k.part(k.geo().at(T(W / 2, Y, 0)).box(W, .012, H, '#c9a466'), { outline: .006 })
    const form = k.tex(512, 700)
    const sheet = k.part(k.geo().at(X(T(W / 2, Y + .008, 0), RX(-PI / 2))).plane(W - .07, H - .08, 1, 1, '#ffffff', { f: 1 }), { tex: form })
    // Deckel (Scharnier bei x = 0), außen mit Schild
    const label = k.tex(512, 700, c => {
      c.fillStyle = '#dcbb7e'; c.fillRect(0, 0, 512, 700)
      c.fillStyle = '#00000010'; for (let i = 0; i < 300; i++) c.fillRect((i * 89) % 512, (i * 53) % 700, 3, 2)
      c.fillStyle = '#f4ecd6'; c.fillRect(120, 90, 280, 120); c.strokeStyle = '#6a4a2a'; c.lineWidth = 4; c.strokeRect(120, 90, 280, 120)
      c.fillStyle = '#2a2018'; c.textAlign = 'center'; c.font = '700 30px Georgia, serif'; c.fillText('PATIENTENAKTE', 260, 140)
      c.font = '700 22px "Courier New", monospace'; c.fillText('NEUROCHIRURGIE', 260, 180)
      c.save(); c.translate(270, 420); c.rotate(-.22); c.strokeStyle = '#b3261e'; c.lineWidth = 8; c.strokeRect(-150, -46, 300, 92)
      c.fillStyle = '#b3261e'; c.font = '800 54px Barlow, sans-serif'; c.fillText('VERTRAULICH', 0, 20); c.restore()
    })
    const cover = k.part(k.geo().at(T(W / 2, 0, 0)).box(W + .02, .012, H + .02, '#d4b170', { tex: 'py', cols: { ny: '#e3c995' } }), { tex: label, outline: .006 })
    // Klammer
    const clip = k.part(k.geo().box(.16, .03, .06, '#1a1a1e', { f: 4 }).at(T(-.04, .045, 0)).torus(.035, .006, 12, 5, '#b9bcc4', { f: 4 }).at(T(.04, .045, 0)).torus(.035, .006, 12, 5, '#b9bcc4', { f: 4 }), { outline: .005 })
    // Lampe hinten rechts
    const lamp = k.part(k.geo()
      .at(T(.95, Y, -.75)).cyl(.14, .04, 24, '#2c3a2e', { f: 4 })
      .at(k.I()).tube([[.95, Y, -.75], [.92, Y + .5, -.72], [.7, Y + .78, -.5]], .02, 6, '#2c3a2e', { f: 4 })
      .at(X(T(.62, Y + .74, -.42), RX(-.5), RZ(.5))).lathe([[.04, .1], [.08, .06], [.2, -.1]], 24, '#2f5a3a', { f: 4 }), { outline: .008 })
    const bulb = k.part(k.geo().at(X(T(.57, Y + .66, -.37))).sphere(.05, 8, '#fff2c8', { f: 2 }))
    return {
      number(n, i) {
        form.paint(c => {
          c.fillStyle = '#f6f0e2'; c.fillRect(0, 0, 512, 700)
          c.fillStyle = '#2a2420'; c.textAlign = 'left'
          c.font = '700 22px Georgia, serif'; c.fillText('EISLER-GEDÄCHTNISKLINIK', 34, 54)
          c.font = '600 16px Georgia, serif'; c.fillText('DÜSSELDORF · NEUROCHIRURGIE', 34, 80)
          c.fillStyle = '#b3261e'; c.fillRect(34, 96, 444, 4)
          c.fillStyle = '#2a2420'; c.font = '800 30px Barlow, sans-serif'; c.fillText('AUFNAHMEBOGEN', 34, 140)
          c.font = '600 17px "Courier New", monospace'
          const rows = ['Patient ......  unbekannt', 'Aufnahme .....  Nacht, Regen', 'Arzt .........  Dr. K. Tenma', 'Befund .......  Kopfschuss']
          rows.forEach((r, j) => { c.fillText(r, 34, 186 + j * 32); c.fillStyle = '#0000002a'; c.fillRect(34, 192 + j * 32, 300, 1.5); c.fillStyle = '#2a2420' })
          // Fotofeld ohne Foto
          c.strokeStyle = '#8a7a66'; c.lineWidth = 3; c.strokeRect(370, 160, 106, 130)
          c.beginPath(); c.moveTo(370, 160); c.lineTo(476, 290); c.moveTo(476, 160); c.lineTo(370, 290); c.stroke()
          // Aktenzeichen
          c.strokeStyle = '#2a2420'; c.lineWidth = 6; c.strokeRect(34, 340, 444, 300)
          c.font = '800 26px Barlow, sans-serif'; c.fillText('AKTENZEICHEN', 56, 380)
          c.textAlign = 'right'; c.font = '700 20px "Courier New", monospace'
          c.fillText((i.multi ? 'S' + i.s + ' · ' : '') + (i.n || n) + ' / ' + (i.total || ''), 456, 380)
          c.textAlign = 'center'; c.fillStyle = '#1a1612'
          const v = String(i.e || n).padStart(2, '0')
          AL.numFont(c, v, 230, 360); c.fillText(v, 256, 580)
          c.font = '800 28px Barlow, sans-serif'; c.fillStyle = '#b3261e'; c.fillText(i.wort || 'FOLGE', 256, 622)
        })
      },
      frame(t, p, dt, clock) {
        const o = settle(seg(p, .2, .95), .9), lift = seg(p, 0, .25)
        const G = X(T(-W / 2 * (1 - seg(p, .15, .8)), 0, 0))
        back.m = sheet.m = G
        const flutter = (.035 + .025 * Math.sin(t * 6.3) + .015 * Math.sin(t * 11.7)) * (1 - lift)
        const a = flutter + o * (PI - .06)
        cover.m = X(G, T(0, Y + .014, 0), RZ(a))
        const fly = seg(p, .05, .45)
        clip.on = fly < 1
        clip.m = X(G, T(W * .5 + fly * .2, Y + .03 + fly * .55 - fly * fly * .2, -H / 2 + .02 - fly * .3), RX(fly * 5), RZ(fly * 3), S(1 - fly * .4))
        const fl = Math.sin(clock * 23) > .93 && p < .5 ? .5 : 1
        bulb.glow = .4 * fl; pool.tint = [1, .8, .45, .16 * fl + .08 * seg(p, .3, 1)]
        desk.m = lamp.m = k.I()
      }
    }
  }
})
