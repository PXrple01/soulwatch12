// Berserk · Der Behelit.
// Ruhe: Das rote Ei wackelt auf seinem Stein, Augen, Nase und Mund wandern durcheinander über seine Haut.
// Berührung: Es steht still, dreht sich zu dir, das Gesicht rückt an seinen Platz, die Augen öffnen sich
// und auf der Stirn erscheint die Folge.
AL.model('berserk-b', {
  cam: { eye: [0, .2, 2.5], at: [0, .02, 0], fov: 28 },
  light: { key: [-.5, .8, .5], shade: '#4a1a22', rim: '#ffb080', ink: '#140606' },
  open: 1.1, close: .6,
  build(k) {
    const { X, T, S, RX, RY, RZ, seg, settle, lerp, PI, TAU } = k
    const H = .44, R = .34, Y0 = 0
    const prof = [], rr = y => { const s = (y - Y0) / H; return s <= -1 || s >= 1 ? 0 : R * Math.sqrt(1 - s * s) * (1 - .13 * s) }
    for (let i = 0; i <= 40; i++) { const a = -PI / 2 + PI * i / 40, y = Y0 + H * Math.sin(a); prof.push([rr(y) || 0, y]) }
    prof[0][0] = 0; prof[40][0] = 0
    const egg = k.part(k.geo().lathe(prof, 48, '#a3302a', { smooth: true }), { outline: .012 })
    const rock = k.part(k.geo().at(T(0, Y0 - H - .02, 0)).lathe([[0, -.1], [.3, -.1], [.36, -.04], [.26, .03], [0, .04]], 9, '#3a302c'), { outline: .01 })
    // Punkt auf der Eischale (Winkel a um die Hochachse, Höhe y), Fläche nach außen
    const surf = (a, y, lift = .006) => { const r = rr(y) + lift; return X(T(r * Math.sin(a), y, r * Math.cos(a)), RY(a), RX(Math.atan2(rr(y + .01) - rr(y - .01), .02))) }
    const eyeG = k.geo().extrude([[-.07, 0], [-.03, .028], [.03, .028], [.07, 0], [.03, -.028], [-.03, -.028]], .012, '#2a0808')
    const eyes = k.part(eyeG, { inst: [{ m: k.I() }, { m: k.I() }], outline: .004 })
    const iris = k.part(k.geo().disc(.018, 12, '#ff3a2a', { f: 2 }), { inst: [{ m: k.I() }, { m: k.I() }] })
    const nose = k.part(k.geo().extrude([[-.03, -.03], [.03, -.03], [0, .07]], .03, '#8a2420'), { outline: .004 })
    const mouth = k.part(k.geo().extrude([[-.09, 0], [-.04, .022], [.04, .022], [.09, 0], [.04, -.03], [-.04, -.03]], .012, '#240606'), { outline: .004 })
    const markTex = k.tex(512, 280)
    const mark = k.part(k.geo().plane(.46, .252, 1, 1, '#ffffff', { f: 1 | 8 }), { tex: markTex, blend: 1 })
    // Wanderwege der Gesichtsteile in Ruhe und ihre Endlage
    const F = [
      { pt: eyes.inst[0], a: -.34, y: .06, ph: 0, sa: .9, sy: .7 },
      { pt: eyes.inst[1], a: .34, y: .06, ph: 2.1, sa: -.7, sy: .9 },
      { pt: nose, a: 0, y: -.06, ph: 4.2, sa: .6, sy: -1.1 },
      { pt: mouth, a: 0, y: -.18, ph: 1.3, sa: -1, sy: .6 }
    ]
    return {
      number(n, i) {
        markTex.paint(c => {
          c.textAlign = 'center'; c.lineJoin = 'round'
          const v = String(i.e || n)
          c.font = '800 34px Georgia, serif'
          c.fillStyle = '#f1e6d0'; c.fillText(i.multi ? 'S' + i.s + ' · ' + (i.wort || 'FOLGE') : (i.wort || 'FOLGE'), 256, 44)
          c.font = 'bold 200px Georgia, serif'
          let s = 200; while (c.measureText(v).width > 380 && s > 60) { s -= 10; c.font = `bold ${s}px Georgia, serif` }
          c.lineWidth = 16; c.strokeStyle = '#2a0606'; c.strokeText(v, 256, 250)
          c.fillStyle = '#f1e6d0'; c.fillText(v, 256, 250)
        })
      },
      frame(t, p, dt, clock) {
        const still = settle(seg(p, 0, .4)), place = settle(seg(p, .2, .8)), wake = seg(p, .6, .95)
        const rollA = .22 * Math.sin(t * 1.5) * (1 - still)
        const yaw = (Math.sin(t * .45) * 1.4) * (1 - still)
        const G = X(T(0, Y0 - H, 0), RZ(rollA), T(0, H, 0), RY(yaw))
        egg.m = G
        rock.m = k.I()
        for (const f of F) {
          const a = lerp(f.a + 2.4 * Math.sin(t * .6 * f.sa + f.ph), f.a, place)
          const y = lerp(f.y + .18 * Math.sin(t * .8 * f.sy + f.ph * 1.7), f.y, place)
          const spin = (1 - place) * Math.sin(t + f.ph) * 1.2
          const open = f.pt === nose || f.pt === mouth ? 1 : .25 + .75 * wake
          f.pt.m = X(G, T(0, -Y0, 0), surf(a, y), RZ(spin), S(1, open, 1))
        }
        iris.inst.forEach((it, j) => { it.m = X(eyes.inst[j].m, T(0, 0, .008), S(1, 1, 1)); it.on = wake > .3; it.glow = .4 * wake })
        mark.on = wake > 0
        mark.m = X(G, T(0, -Y0, 0), surf(0, .23, .012))
        mark.tint = [1, 1, 1, wake]
      }
    }
  }
})
