// Stranger Things · Der Spielautomat.
// Ruhe: Im Palace Arcade blinkt der Automat im Vorführmodus, der Joystick wackelt.
// Berührung: Eine Münze fällt in den Schlitz, der Bildschirm springt um und in der Bestenliste steht die Folge ganz oben.
AL.model('st-c', {
  cam: { eye: [.55, .25, 3.1], at: [0, -.02, 0], fov: 34 },
  light: { key: [-.5, .8, .5], shade: '#3a3260', rim: '#ff7ab0', ink: '#07060f' },
  open: 1.6, close: .7,
  build(k) {
    const { X, T, S, RX, RY, RZ, seg, settle, lerp, PI, TAU } = k
    const sideArt = k.tex(256, 512, c => {
      c.fillStyle = '#16122a'; c.fillRect(0, 0, 256, 512)
      c.fillStyle = '#c21f1f'; c.fillRect(0, 300, 256, 18); c.fillStyle = '#ffd447'; c.fillRect(0, 326, 256, 8); c.fillStyle = '#3a8be2'; c.fillRect(0, 342, 256, 6)
    })
    const prof = [[-.25, -.8], [.28, -.8], [.28, -.12], [.42, -.06], [.42, -.01], [.22, .06], [.25, .5], [.3, .52], [.3, .74], [-.25, .74]]
    const side = k.geo()
    for (const sx of [-1, 1]) side.at(X(T(sx * .33, 0, 0), RY(-PI / 2))).extrude(prof, .03, '#16122a', { side: '#0a0814' })
    const cab = k.part(side
      .at(T(0, -.45, .02)).box(.63, .7, .5, '#1d1838')
      .at(T(0, -.065, .26)).box(.63, .05, .3, '#2a2450')
      .at(T(0, .28, -.0)).box(.63, .46, .44, '#120f24')
      .at(T(0, .63, .02)).box(.63, .2, .52, '#1d1838'), { outline: .012 })
    const marqTex = k.tex(512, 160, c => {
      const g = c.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, '#2b1240'); g.addColorStop(1, '#120720')
      c.fillStyle = g; c.fillRect(0, 0, 512, 160)
      c.textAlign = 'center'; c.font = '800 64px Barlow, sans-serif'; c.lineWidth = 8
      c.strokeStyle = '#c21f1f'; c.strokeText('PALACE', 256, 78); c.fillStyle = '#ffd447'; c.fillText('PALACE', 256, 78)
      c.font = '800 38px Barlow, sans-serif'; c.fillStyle = '#7ad8ff'; c.fillText('A R C A D E', 256, 128)
    })
    const marquee = k.part(k.geo().at(T(0, .63, .282)).plane(.58, .17, 1, 1, '#ffffff', { f: 1 | 2 }), { tex: marqTex })
    // Bildschirm: Vorführmodus und Bestenliste
    const attract = k.tex(512, 400), scores = k.tex(512, 400)
    const SCR = X(T(0, .28, .238), RX(-.05))
    const scrA = k.part(k.geo().at(SCR).plane(.48, .375, 1, 1, '#ffffff', { f: 1 | 2 }), { tex: attract })
    const scrB = k.part(k.geo().at(X(SCR, T(0, 0, .002))).plane(.48, .375, 1, 1, '#ffffff', { f: 1 | 2 | 8 }), { tex: scores, blend: 1 })
    const glare = k.part(k.geo().at(X(SCR, T(.1, .08, .004), RZ(.5))).plane(.05, .5, 1, 1, '#ffffff', { f: 2 }), { blend: 2, tint: [1, 1, 1, .06] })
    // Steuerpult
    const stickBase = k.part(k.geo().at(T(-.13, -.035, .28)).cyl(.04, .012, 16, '#111'), {})
    const stick = k.part(k.geo().at(T(0, .04, 0)).cyl(.009, .08, 8, '#bbb', { f: 4 }).at(T(0, .095, 0)).sphere(.032, 10, '#e0262a'), { outline: .005 })
    const btn = k.part(k.geo().cyl(.025, .02, 14, '#ffd447'), { inst: [{ m: T(.07, -.03, .29) }, { m: T(.16, -.03, .29) }], outline: .004 })
    // Münztür
    const door = k.part(k.geo().at(T(0, -.42, .272)).box(.24, .22, .01, '#2a2a30', { f: 4 }), { outline: .005 })
    const slots = k.part(k.geo().at(T(-.05, -.36, .279)).box(.012, .05, .01, '#ff3a2a', { f: 2 }).at(T(.05, -.36, .279)).box(.012, .05, .01, '#ff3a2a', { f: 2 }), {})
    const coin = k.part(k.geo().at(RZ(PI / 2)).cyl(.032, .008, 20, '#e6b84a', { f: 4 }), { outline: .004 })
    const blink = k.part(k.geo().plane(.012, .012, 1, 1, '#ffffff', { f: 2 }), { inst: [], blend: 2 })
    for (let j = 0; j < 16; j++) blink.inst.push({ m: T(-.29 + j * .0387, .74, .285), tint: [...k.col(['#ff3a6a', '#ffd447', '#7ad8ff'][j % 3]), 1], d: j })
    let drawn = -1
    function paintAttract(ph) {
      attract.paint(c => {
        c.fillStyle = '#05040c'; c.fillRect(0, 0, 512, 400)
        for (let j = 0; j < 70; j++) { const y = ((j * 61) + ph * (40 + (j % 3) * 30)) % 400; c.fillStyle = j % 4 ? '#ffffff66' : '#7ad8ff'; c.fillRect((j * 137) % 512, y, 3, 3) }
        c.textAlign = 'center'; c.fillStyle = '#ffd447'; c.font = '800 46px "Courier New", monospace'; c.fillText('PALACE', 256, 120)
        c.fillStyle = '#ff3a6a'; c.font = '800 30px "Courier New", monospace'; c.fillText('★ 1984 ★', 256, 168)
        if (Math.floor(ph * 2) % 2 === 0) { c.fillStyle = '#ffffff'; c.font = '700 34px "Courier New", monospace'; c.fillText('INSERT COIN', 256, 300) }
      })
    }
    return {
      number(n, i) {
        scores.paint(c => {
          c.fillStyle = '#05040c'; c.fillRect(0, 0, 512, 400)
          c.textAlign = 'center'; c.fillStyle = '#7ad8ff'; c.font = '800 36px "Courier New", monospace'; c.fillText('HIGH SCORES', 256, 50)
          const v = String(i.e || n).padStart(2, '0')
          c.fillStyle = '#ffd447'; c.fillRect(24, 70, 464, 150)
          c.fillStyle = '#05040c'; c.textAlign = 'left'; c.font = '800 34px "Courier New", monospace'
          c.fillText('1ST', 44, 116); c.fillText(i.multi ? 'S' + i.s : '', 44, 160); c.fillText(i.wort || 'FOLGE', 44, 204)
          c.textAlign = 'right'; c.font = '800 150px "Courier New", monospace'; AL.numFont(c, v, 150, 250); c.fillText(v, 472, 200)
          c.font = '700 30px "Courier New", monospace'
          ;[['2ND', 'MAD', '751300'], ['3RD', 'DUS', '622000'], ['4TH', 'LUC', '548900']].forEach(([r, a, s], j) => {
            const y = 270 + j * 42
            c.fillStyle = ['#ff3a6a', '#ffffff', '#ffffffaa'][j]; c.textAlign = 'left'; c.fillText(r + '  ' + a, 44, y); c.textAlign = 'right'; c.fillText(s, 468, y)
          })
        })
      },
      frame(t, p, dt, clock) {
        const ins = settle(seg(p, 0, .35), .8), fade = seg(p, .4, .7)
        const zoom = settle(seg(p, .35, 1))
        k.camera([lerp(.55, .14, zoom), lerp(.25, .32, zoom), lerp(3.1, 1.5, zoom)], [0, lerp(-.02, .27, zoom), 0])
        const ph = Math.floor(clock * 4) / 4
        if (ph !== drawn && fade < 1) { drawn = ph; paintAttract(ph) }
        scrB.tint = [1, 1, 1, fade]; scrB.on = fade > 0
        const wig = 1 - seg(p, 0, .3)
        stick.m = X(T(-.13, -.03, .28), RZ(.35 * Math.sin(t * 5.3) * wig), RX(.3 * Math.sin(t * 3.7 + 1) * wig))
        coin.on = p > 0 && p < .45
        coin.m = X(T(.05, lerp(-.06, -.36, ins), lerp(.42, .25, seg(p, .2, .4))), RY(1.1 * (1 - ins)))
        slots.glow = .4 + .4 * Math.sin(clock * 4)
        blink.inst.forEach(it => { it.tint[3] = .4 + .6 * (Math.sin(clock * 6 - it.d * .7) > 0 ? 1 : 0) })
      }
    }
  }
})
