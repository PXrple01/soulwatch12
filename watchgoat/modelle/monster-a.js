// Monster · Das Monster ohne Namen (Bilderbuch).
// Ruhe: Wind hebt Einband und Seiten leicht an. Berührung: Der Wind legt sich, der Einband klappt nach links,
// zwei Seiten wenden sich nacheinander mit Biegung. Die Zahl steht auf der rechten Seite, links das namenlose Monster.
AL.model('monster-a', {
  cam: { eye: [0, .55, 2.75], at: [0, -.04, 0], fov: 34 },
  light: { key: [-.45, .8, .55], shade: '#4b5270', rim: '#ffd58a', ink: '#0d0f18' },
  open: 1.15, close: .7,
  build(k) {
    const { X, T, RX, RY, seg, settle, PI, TAU } = k
    const W = .6, H = .82
    // Atlas: links oben Monster-Seite, rechts oben Zahlseite, links unten Einband, rechts unten Vorsatz
    const atlas = k.tex(1024, 1024)
    const page = (c, x, y) => { c.fillStyle = '#f3e6c8'; c.fillRect(x, y, 512, 512); c.fillStyle = '#e5d2a8'; c.fillRect(x, y, 512, 10) }
    function paint(i) {
      atlas.paint(c => {
        // Monster-Seite (links nach dem Umblättern)
        page(c, 0, 0)
        c.save(); c.translate(256, 250)
        c.fillStyle = '#1b1a1f'
        c.fill(new Path2D('M-118 140C-140 40-100-60-40-96L-64-170L-12-112C8-120 30-120 48-112L92-172L78-92C132-50 150 60 120 140C60 170-60 170-118 140Z'))
        c.fillStyle = '#f3e6c8'
        c.fill(new Path2D('M-48-30a14 18 0 1 0 1 0ZM40-30a14 18 0 1 0 1 0Z'))
        c.strokeStyle = '#1b1a1f'; c.lineWidth = 3
        for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-180 + i * 6, 170 + i * 4); c.lineTo(180 - i * 8, 170 + i * 4); c.globalAlpha = .25; c.stroke() }
        c.restore(); c.globalAlpha = 1
        c.fillStyle = '#3a2d27'; c.font = 'italic 26px Georgia, serif'; c.textAlign = 'center'
        c.fillText('Es war einmal ein Monster,', 256, 446); c.fillText('das keinen Namen hatte …', 256, 478)
        // Zahlseite
        page(c, 512, 0)
        c.fillStyle = '#8e1f1a'; c.font = 'bold 40px Georgia, serif'
        c.fillText(i.wort === 'TEIL' ? 'Teil' : 'Kapitel', 768, 96)
        c.strokeStyle = '#8e1f1a'; c.lineWidth = 3; c.beginPath(); c.moveTo(640, 118); c.lineTo(896, 118); c.stroke()
        c.fillStyle = '#1b1a1f'
        const s = AL.numFont(c, String(i.e || 1), 300, 360)
        c.fillText(String(i.e || 1), 768, 380)
        c.font = 'italic 30px Georgia, serif'; c.fillStyle = '#3a2d27'
        c.fillText(i.multi ? 'Staffel ' + i.s : 'Folge ' + (i.e || 1), 768, 450)
        // Einband
        c.fillStyle = '#7d1c17'; c.fillRect(0, 512, 512, 512)
        c.strokeStyle = '#e9c37a'; c.lineWidth = 8; c.strokeRect(28, 540, 456, 456)
        c.fillStyle = '#e9c37a'; c.font = 'bold 44px Georgia, serif'
        c.fillText('Das Monster', 256, 640); c.font = 'italic 34px Georgia, serif'; c.fillText('ohne Namen', 256, 686)
        c.fillStyle = '#1b1a1f'
        c.fill(new Path2D('M176 950C160 860 190 790 230 770L214 724L250 760C262 756 274 756 286 760L322 724L306 770C346 790 372 860 352 950Z'))
        // Vorsatz
        c.fillStyle = '#d8c39a'; c.fillRect(512, 512, 512, 512)
        c.fillStyle = '#c4aa7c'
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if ((x + y) % 2) { c.beginPath(); c.arc(540 + x * 30, 540 + y * 30, 6, 0, TAU); c.fill() }
      })
    }
    // Buchrücken bei x = 0; Teile liegen von x = 0 bis W und werden im Shader um den Rücken gedreht
    const back = k.part(k.geo().at(T(W / 2 + .005, 0, -.055)).box(W + .03, H + .03, .022, '#6b1813'), { outline: .01 })
    const block = k.part(k.geo().at(T(W / 2, 0, -.012)).box(W - .01, H - .01, .064, '#efe2c2', { tex: 'pz', cols: { px: '#e2d0a8', py: '#e2d0a8', ny: '#e2d0a8' } }), { tex: atlas, uv: [.5, 0, .5, .5], outline: .006 })
    const spine = k.part(k.geo().at(T(-.012, 0, -.012)).box(.03, H + .03, .1, '#5e1510'), { outline: .008 })
    const cover = k.part(k.geo().at(T(W / 2 + .005, 0, .045)).box(W + .03, H + .03, .022, '#7d1c17', { tex: 'pz' }), { tex: atlas, uv: [0, .5, .5, .5], outline: .01, bend: [0, 0] })
    const endpaper = k.part(k.geo().at(T(W / 2 + .005, 0, .0335)).box(W + .01, H + .01, .001, '#d8c39a', { tex: 'nz' }), { tex: atlas, uv: [.5, .5, .5, .5], bend: [0, 0] })
    const p1 = k.part(k.geo().at(T(W / 2, 0, .029)).box(W - .02, H - .02, .003, '#f3e6c8'), { bend: [0, 0] })
    const p2 = k.part(k.geo().at(T(W / 2, 0, .025)).box(W - .02, H - .02, .003, '#f3e6c8', { tex: 'nz' }), { tex: atlas, uv: [0, 0, .5, .5], bend: [0, 0] })
    paint({ e: 1 })
    return {
      number(n, i) { paint(i) },
      frame(t, p) {
        const calm = 1 - seg(p, 0, .3)
        const gust = Math.max(0, Math.sin(t * 1.7)) * calm
        const turn = (a, b) => settle(seg(p, a, b))
        const th = (base, x) => base + (PI - base) * x
        const c0 = th(.05 + .16 * gust + .03 * Math.sin(t * 5.1) * calm, turn(.0, .5))
        const q1 = turn(.2, .72), q2 = turn(.34, .95)
        const a1 = th(.03 + .1 * gust * (.6 + .4 * Math.sin(t * 7.3)), q1), a2 = th(.015 + .06 * gust * (.5 + .5 * Math.sin(t * 6.1 + 1)), q2)
        cover.bend = endpaper.bend = [c0, 0]
        p1.bend = [a1, Math.sin(q1 * PI) * 1.6 + .5 * gust * calm]
        p2.bend = [a2, Math.sin(q2 * PI) * 1.6 + .4 * gust * calm]
        const G = X(T(-W / 2 * (1 - seg(p, .05, .6)), -.05, 0), RX(-.62 + .12 * seg(p, .3, 1)), RY(.18 * (1 - seg(p, .1, .7))))
        for (const part of [back, block, spine, cover, endpaper, p1, p2]) part.m = G
        // Die oberen Seiten liegen beim Umblättern leicht über dem Block
        p1.m = X(G, T(0, 0, .002)); p2.m = X(G, T(0, 0, .001))
      }
    }
  }
})
