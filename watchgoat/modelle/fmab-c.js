// Fullmetal Alchemist · Der Stein der Weisen.
// Ruhe: Ein roter Kristall schwebt über einem Glaskolben, dreht sich und pulsiert wie ein Herz.
// Berührung: Er dreht sich zu dir, bricht entlang seiner Mitte auf, die Hälften schweben auseinander
// und im leuchtenden Kern steht die Folge.
AL.model('fmab-c', {
  cam: { eye: [0, .22, 2.95], at: [0, -.07, 0], fov: 34 },
  light: { key: [-.5, .8, .55], shade: '#5a2a3a', rim: '#ffb080', ink: '#1a0808' },
  open: 1.05, close: .6,
  build(k) {
    const { X, T, S, RX, RY, RZ, seg, settle, PI, TAU } = k
    // Kristallhälfte: Doppelpyramide, nur x ≥ 0, mit leuchtender Schnittfläche bei x = 0
    function half(sign) {
      const g = k.geo(), r = .2, top = [0, .36, 0], bot = [0, -.32, 0], ring = []
      for (let j = 0; j <= 3; j++) { const a = j * PI / 3; ring.push([sign * r * Math.sin(a), 0, r * Math.cos(a)]) }
      const cols = ['#c4142a', '#a10f22', '#d8283a']
      for (let j = 0; j < 3; j++) { g.tri(top, ring[j], ring[j + 1], cols[j]); g.tri(bot, ring[j + 1], ring[j], cols[(j + 1) % 3]) }
      g.quad(top, ring[0], bot, ring[3], '#ff8a4a', 2)
      return k.part(g, { outline: .011 })
    }
    const L = half(-1), R = half(1)
    // Kern mit der Zahl
    const coreTex = k.tex(512, 512)
    const core = k.part(k.geo().disc(.21, 40, '#ffffff', { f: 1 | 2 | 8 }), { tex: coreTex, blend: 1 })
    const halo = k.part(k.geo().disc(.42, 40, '#ff6a3a', { f: 2 }), { blend: 2, tint: [1, .5, .3, 0] })
    // Ständer, Kolben und Flüssigkeit
    const stand = k.part(k.geo().at(T(0, -.74, 0)).cyl(.34, .08, 32, '#5a3a22').at(T(0, -.68, 0)).cyl(.3, .04, 32, '#7a5232'), { outline: .01 })
    const liquid = k.part(k.geo().at(T(0, -.66, 0)).lathe([[0, 0], [.22, 0], [.235, .05], [.235, .16], [.12, .24], [0, .24]], 28, '#8e0f1e'))
    const glass = k.part(k.geo().at(T(0, -.66, 0)).lathe([[.24, 0], [.25, .05], [.25, .2], [.1, .36], [.075, .44], [.09, .47]], 28, '#d8f0ff'), { blend: 1, tint: [1, 1, 1, .28] })
    // Funken
    const spark = k.part(k.geo().disc(.02, 6, '#ff7a4a', { f: 2 }), { inst: [], blend: 2 })
    for (let i = 0; i < 12; i++) spark.inst.push({ m: k.I(), tint: [1, 1, 1, 1] })
    return {
      number(n, i) {
        coreTex.paint(c => {
          const g = c.createRadialGradient(256, 256, 20, 256, 256, 256)
          g.addColorStop(0, '#fff6d8'); g.addColorStop(.7, '#ffc06a'); g.addColorStop(1, '#ff7a3a')
          c.fillStyle = g; c.beginPath(); c.arc(256, 256, 256, 0, TAU); c.fill()
          c.strokeStyle = '#a0141e'; c.lineWidth = 10; c.beginPath(); c.arc(256, 256, 226, 0, TAU); c.stroke()
          c.textAlign = 'center'; c.fillStyle = '#8a0f1a'
          c.font = '800 46px Barlow, sans-serif'; c.fillText(i.multi ? 'S' + i.s + ' · ' + (i.wort || 'FOLGE') : (i.wort || 'FOLGE'), 256, 150)
          const v = String(i.e || n)
          AL.numFont(c, v, 230, 300); c.fillText(v, 256, 380)
        })
      },
      frame(t, p, dt, clock) {
        const turn = settle(seg(p, 0, .5)), open = settle(seg(p, .3, .95))
        const bob = .03 * Math.sin(t * 2.2) * (1 - turn)
        const spin = (t * .9) % TAU
        const G = X(T(0, .2 + bob, 0), RY(spin + ((spin > PI ? TAU : 0) - spin) * turn), RZ(.12 * Math.sin(t * 1.3) * (1 - turn)))
        L.m = X(G, T(-.34 * open, 0, 0), RY(-.5 * open))
        R.m = X(G, T(.34 * open, 0, 0), RY(.5 * open))
        const pulse = .25 + .2 * Math.sin(clock * 4.2) * (1 - open)
        L.glow = R.glow = pulse * .6
        const sc = seg(p, .35, .9)
        core.on = sc > 0
        core.m = X(T(0, .2, .02), S(.2 + .8 * sc))
        core.glow = .15
        halo.m = X(T(0, .2, -.05), S(.5 + .7 * sc))
        halo.tint = [1, .55, .35, .18 * (1 - open) * (.5 + .5 * Math.sin(clock * 4.2)) + .35 * sc]
        spark.inst.forEach((it, i) => {
          const age = (clock * .35 + i / 12) % 1, a = i * 2.3
          it.m = k.bill(Math.cos(a) * (.12 + age * .3), -.25 + age * .9, Math.sin(a) * .1, 1 - age * .6)
          it.tint = [1, .7, .5, Math.sin(age * PI) * (.5 + .5 * open)]
        })
      }
    }
  }
})
