// Fullmetal Alchemist · Der Transmutationskreis.
// Ruhe: Ein Kreidekreis auf einer runden Steinplatte dreht sich langsam, Staub glimmt am Rand.
// Berührung: Der Kreis leuchtet blau auf, Blitze zucken, Splitter springen und aus der Mitte wächst eine Steinsäule.
// Die Zahl ist in die Tafel der Säule gemeißelt.
AL.model('fmab-b', {
  cam: { eye: [0, 1.4, 3.05], at: [0, .08, 0], fov: 34 },
  light: { key: [-.5, .85, .45], shade: '#5d4a5a', rim: '#9fd8ff', ink: '#1a0d0c' },
  open: 1.15, close: .6,
  build(k) {
    const { X, T, S, RX, RY, RZ, seg, settle, PI, TAU } = k
    const FY = -.42
    // Steinplatte mit Fugen
    const floorTex = k.tex(512, 512, c => {
      c.fillStyle = '#8a8174'; c.fillRect(0, 0, 512, 512)
      c.strokeStyle = '#5f574d'; c.lineWidth = 4
      for (let i = 1; i < 4; i++) { c.beginPath(); c.arc(256, 256, i * 64, 0, TAU); c.stroke() }
      for (let i = 0; i < 12; i++) { const a = i * TAU / 12; c.beginPath(); c.moveTo(256 + 64 * Math.cos(a), 256 + 64 * Math.sin(a)); c.lineTo(256 + 256 * Math.cos(a), 256 + 256 * Math.sin(a)); c.stroke() }
      c.fillStyle = '#00000022'; for (let i = 0; i < 400; i++) c.fillRect((i * 97) % 512, (i * 61) % 512, 3, 3)
    })
    const floor = k.part(k.geo().at(T(0, FY - .05, 0)).cyl(.92, .1, 48, '#6d655b'), { outline: .012 })
    const top = k.part(k.geo().at(X(T(0, FY + .001, 0), RX(-PI / 2))).disc(.92, 48, '#ffffff', { f: 1 }), { tex: floorTex })
    // Kreidekreis mit Transparenz
    const chalk = k.tex(1024, 1024, c => {
      c.translate(512, 512); c.strokeStyle = '#ffffff'; c.fillStyle = '#ffffff'; c.lineCap = 'round'
      c.lineWidth = 14; c.beginPath(); c.arc(0, 0, 470, 0, TAU); c.stroke()
      c.lineWidth = 8; c.beginPath(); c.arc(0, 0, 420, 0, TAU); c.stroke()
      c.beginPath(); c.arc(0, 0, 150, 0, TAU); c.stroke()
      for (const r of [0, PI]) { c.beginPath(); for (let i = 0; i <= 3; i++) { const a = r + i * TAU / 3 - PI / 2; c[i ? 'lineTo' : 'moveTo'](420 * Math.cos(a), 420 * Math.sin(a)) } c.stroke() }
      for (let i = 0; i < 6; i++) { const a = i * TAU / 6 - PI / 2; c.beginPath(); c.arc(420 * Math.cos(a), 420 * Math.sin(a), 44, 0, TAU); c.stroke() }
      c.font = '700 46px Georgia, serif'; c.textAlign = 'center'
      const glyph = ['☉', '☽', '♂', '♀', '☿', '♃']
      for (let i = 0; i < 6; i++) { const a = i * TAU / 6 - PI / 2; c.fillText(glyph[i], 420 * Math.cos(a), 420 * Math.sin(a) + 16) }
      c.lineWidth = 6; c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; c[i ? 'lineTo' : 'moveTo'](150 * Math.cos(a), 150 * Math.sin(a)) } c.closePath(); c.stroke()
    })
    const circle = k.part(k.geo().disc(1, 48, '#ffffff', { f: 1 | 2 | 8 }), { tex: chalk, blend: 1 })
    // Säule mit gezackter Krone, vorn die Tafel
    const tab = k.tex(512, 900)
    const poly = [[-.3, -.62], [.3, -.62], [.31, .26], [.2, .4], [.1, .3], [.02, .46], [-.08, .33], [-.2, .42], [-.31, .27]]
    const pillar = k.part(k.geo().extrude(poly, .34, '#9a9083', { tex: true, side: '#7b7268' }), { tex: tab, outline: .012 })
    // Splitter
    const chip = k.part(k.geo().box(.07, .05, .06, '#8a8174'), { inst: [], outline: .006 })
    for (let i = 0; i < 9; i++) chip.inst.push({ m: k.I(), a: i * TAU / 9 + .3, v: .5 + (i % 3) * .2, r: .2 + (i % 4) * .05 })
    // Blitze und Staub
    const boltTex = k.tex(128, 256, c => {
      c.strokeStyle = '#bfe8ff'; c.lineWidth = 9; c.lineJoin = 'round'; c.shadowColor = '#4fb3ff'; c.shadowBlur = 16
      c.beginPath(); c.moveTo(64, 8); c.lineTo(38, 80); c.lineTo(80, 110); c.lineTo(40, 180); c.lineTo(76, 200); c.lineTo(58, 250); c.stroke()
    })
    const bolt = k.part(k.geo().plane(.22, .44, 1, 1, '#ffffff', { f: 1 | 2 | 8 }), { tex: boltTex, blend: 2, inst: [] })
    for (let i = 0; i < 7; i++) bolt.inst.push({ m: k.I(), tint: [1, 1, 1, 0] })
    const dust = k.part(k.geo().sphere(.018, 4, '#bfe8ff', { f: 2 }), { inst: [] })
    for (let i = 0; i < 10; i++) dust.inst.push({ m: k.I(), tint: [1, 1, 1, 1] })
    return {
      number(n, i) {
        tab.paint(c => {
          c.fillStyle = '#9a9083'; c.fillRect(0, 0, 512, 900)
          c.fillStyle = '#00000018'; for (let j = 0; j < 260; j++) c.fillRect((j * 131) % 512, (j * 71) % 900, 4, 3)
          c.fillStyle = '#857b6f'; c.fillRect(70, 270, 372, 420)
          c.strokeStyle = '#5c5348'; c.lineWidth = 10; c.strokeRect(84, 284, 344, 392)
          c.textAlign = 'center'
          const head = i.multi ? 'STAFFEL ' + i.s : (i.wort || 'FOLGE')
          c.font = '800 44px Barlow, sans-serif'
          c.fillStyle = '#c9c0b2'; c.fillText(head, 258, 352); c.fillStyle = '#3d342c'; c.fillText(head, 256, 348)
          const v = String(i.e || n)
          const s = AL.numFont(c, v, 250, 300)
          c.fillStyle = '#c9c0b2'; c.fillText(v, 260, 586); c.fillStyle = '#3d342c'; c.fillText(v, 256, 580)
          c.font = '700 40px Georgia, serif'; c.fillStyle = '#5c5348'; c.fillText('☉ ☽ ☿', 256, 650)
        })
      },
      frame(t, p, dt, clock) {
        const rise = settle(seg(p, .22, .92)), glow = seg(p, 0, .35)
        circle.m = X(T(0, FY + .004, 0), RY(t * .18), RX(-PI / 2), S(.9))
        circle.tint = [1 - .45 * glow, 1 - .12 * glow, 1, .85 + .15 * glow]
        circle.glow = glow * 1.4 + .1 * Math.sin(clock * 3) * (1 - glow)
        pillar.m = X(T(0, -1.08 * (1 - rise) + .02 * Math.sin(clock * 40) * seg(p, .2, .5) * (1 - seg(p, .6, .9)), -.02), RY(-.08))
        const burst = seg(p, .2, .85)
        chip.inst.forEach(it => {
          const h = it.v * Math.sin(burst * PI) * .9, r = it.r + burst * .45
          it.on = burst > 0 && burst < 1
          it.m = X(T(Math.cos(it.a) * r, FY + .03 + h, Math.sin(it.a) * r), RX(burst * 9 + it.a), RZ(burst * 7))
        })
        bolt.inst.forEach((it, i) => {
          const a = i * 2.4 + Math.floor(clock * 9 + i) * 1.7, r = .55 + .3 * ((i * 37) % 10) / 10
          const flick = Math.sin(clock * 31 + i * 5) > .2 ? 1 : 0
          it.m = k.bill(Math.cos(a) * r, FY + .18, Math.sin(a) * r, .8 + .5 * (i % 2), Math.sin(a) * .6)
          it.tint = [1, 1, 1, flick * (seg(p, .05, .3) * (1 - seg(p, .85, 1) * .7))]
        })
        dust.inst.forEach((it, i) => {
          const a = i * TAU / 10 + t * .4, r = .86 + .04 * Math.sin(clock * 2 + i)
          it.m = T(Math.cos(a) * r, FY + .08 + .06 * Math.sin(clock * 1.7 + i * 2) + glow * .25 * ((i % 3) + 1) / 3, Math.sin(a) * r)
          it.glow = .3 + glow
        })
      }
    }
  }
})
