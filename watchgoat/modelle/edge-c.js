// Cyberpunk: Edgerunners · Der Getränkeautomat.
// Ruhe: Der Automat brummt in der Gasse, die Werbung flackert, eine Taste blinkt.
// Berührung: Eine Taste leuchtet, eine Dose fällt ins Fach, rollt heraus, stellt sich auf und zeigt auf dem Etikett die Folge.
AL.model('edge-c', {
  cam: { eye: [.75, .35, 3.1], at: [0, -.04, 0], fov: 34 },
  light: { key: [-.5, .75, .55], shade: '#3a2a5a', rim: '#00e5ff', ink: '#08040f' },
  open: 1.2, close: .6, live: true,
  build(k) {
    const { X, T, S, RX, RY, RZ, seg, settle, PI, TAU } = k
    const BW = .74, BH = 1.28, BD = .52, GY = -.64
    const front = k.tex(512, 886, c => {
      const g = c.createLinearGradient(0, 0, 0, 520)
      g.addColorStop(0, '#ff2a6d'); g.addColorStop(.55, '#7a1fd0'); g.addColorStop(1, '#140b26')
      c.fillStyle = '#140b26'; c.fillRect(0, 0, 512, 886)
      c.fillStyle = g; c.fillRect(24, 24, 360, 520)
      // Dose als Werbebild
      c.save(); c.translate(204, 300); c.rotate(-.18)
      c.fillStyle = '#f5ea14'; c.fillRect(-70, -150, 140, 300); c.fillStyle = '#140b26'; c.fillRect(-70, -40, 140, 70)
      c.fillStyle = '#f5ea14'; c.font = '800 40px Barlow, sans-serif'; c.textAlign = 'center'; c.fillText('KOLD', 0, 10)
      c.fillStyle = '#d8d8e0'; c.fillRect(-70, -160, 140, 14); c.fillRect(-70, 146, 140, 14); c.restore()
      c.fillStyle = '#fff9c9'; c.font = '800 66px Barlow, sans-serif'; c.textAlign = 'left'; c.fillText('ICE', 44, 96)
      c.font = '700 44px "Hiragino Sans","Noto Sans CJK JP",sans-serif'; c.fillText('冷たい', 230, 520)
      c.fillStyle = '#00e5ff'; c.fillRect(24, 548, 360, 8)
      // Tastenfeld rechts
      c.fillStyle = '#0b0618'; c.fillRect(400, 24, 88, 520)
      c.fillStyle = '#1d1430'; c.fillRect(410, 560, 70, 110)
      c.fillStyle = '#00e5ff'; c.fillRect(424, 590, 42, 8)
      // Ausgabefach
      c.fillStyle = '#05030a'; c.fillRect(60, 700, 300, 130)
      c.strokeStyle = '#ff2a6d'; c.lineWidth = 6; c.strokeRect(60, 700, 300, 130)
      c.fillStyle = '#ff2a6d'; c.font = '800 26px Barlow, sans-serif'; c.fillText('PUSH', 176, 864)
    })
    const body = k.part(k.geo().box(BW, BH, BD, '#2a1f40', { cols: { py: '#3a2a5a' } }).at(T(0, BH / 2 + .02, 0)).box(BW + .04, .04, BD + .04, '#1a1428'), { outline: .012 })
    const panel = k.part(k.geo().at(T(0, 0, BD / 2 + .002)).plane(BW, BH, 1, 1, '#ffffff', { f: 1 | 2 }), { tex: front })
    const keys = k.part(k.geo().box(.07, .045, .02, '#ffffff', { f: 2 }), { inst: [] })
    for (let j = 0; j < 6; j++) keys.inst.push({ m: k.I(), tint: [...k.col(j % 2 ? '#00e5ff' : '#f5ea14'), 1], glow: 0 })
    const shadow = k.part(k.geo().at(X(T(0, GY + .002, .25), RX(-PI / 2), S(1, .75, 1))).disc(.75, 32, '#000000', { f: 2 }), { blend: 1, tint: [1, 1, 1, .45] })
    // Dose
    const label = k.tex(512, 256)
    const lid = k.geo().lathe([[0, -.11], [.058, -.11], [.07, -.095]], 24, '#c8c8d0', { f: 4 }).lathe([[.07, .095], [.058, .11], [0, .11]], 24, '#c8c8d0', { f: 4 })
    const canTop = k.part(lid, { outline: .006 })
    const can = k.part(k.geo().lathe([[.07, -.095], [.07, .095]], 32, '#ffffff', { f: 1 }), { tex: label, outline: .006 })
    return {
      number(n, i) {
        label.paint(c => {
          c.translate(0, 256); c.scale(1, -1) // v läuft am Mantel von unten nach oben
          c.fillStyle = '#f5ea14'; c.fillRect(0, 0, 512, 256)
          c.fillStyle = '#140b26'; c.fillRect(0, 70, 512, 120)
          c.fillStyle = '#ff2a6d'; c.fillRect(0, 60, 512, 10); c.fillRect(0, 190, 512, 10)
          c.textAlign = 'center'; c.fillStyle = '#f5ea14'
          const v = String(i.e || n).padStart(2, '0')
          c.font = '800 28px Barlow, sans-serif'; c.fillText(i.multi ? 'STAFFEL ' + i.s : (i.wort || 'FOLGE'), 256, 52)
          AL.numFont(c, v, 112, 160); c.fillText(v, 256, 172)
          c.fillStyle = '#140b26'; c.font = '800 30px Barlow, sans-serif'; c.fillText(i.wort || 'FOLGE', 256, 236)
          c.fillStyle = '#140b26'; c.fillText('KOLD', 64, 140); c.fillText('KOLD', 448, 140)
        })
      },
      frame(t, p, dt, clock) {
        const hum = .004 * Math.sin(clock * 60) * (1 - seg(p, 0, .3))
        const M = T(hum, GY + BH / 2, 0)
        body.m = panel.m = M
        const flick = Math.sin(clock * 9.3) > .93 || Math.sin(clock * 3.1) > .985 ? .55 : 1
        panel.tint = [flick, flick, flick, 1]
        panel.glow = .05
        const chosen = 2
        keys.inst.forEach((it, j) => {
          const x = .345 - .085 / 2, y = BH / 2 - .1 - j * .085
          it.m = X(M, T(BW / 2 - .085, BH / 2 - .1 - j * .085, BD / 2 + .012))
          const blink = j === Math.floor(clock * 1.5) % 6 ? .9 : .1
          it.glow = p > .05 ? (j === chosen ? 1.2 : .05) : blink
        })
        // Dose: fällt ins Fach, rollt heraus, stellt sich auf und dreht das Etikett zu dir
        const drop = seg(p, .12, .32), roll = seg(p, .32, .6), up = settle(seg(p, .58, .9))
        can.on = canTop.on = p > .12
        const slotY = GY + .02 + BH * ((886 - 830) / 886)
        const yLie = slotY + .07 + (1 - drop) * .14 - Math.abs(Math.sin(drop * PI * 2)) * .03 * (1 - drop)
        const z = BD / 2 + .02 + roll * .62
        const y = (yLie * (1 - roll) + (GY + .07) * roll) * (1 - up) + (GY + .11 + .06 * up) * up
        const spin = roll * 5.5
        can.m = canTop.m = X(T(-.04 + roll * .08, y, z), RY(PI * up), RZ(PI / 2 * (1 - up)), RY(spin * (1 - up)), S(1 + .45 * up))
      }
    }
  }
})
