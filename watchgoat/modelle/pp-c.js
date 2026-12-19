// Psycho-Pass · Das Absperrband.
// Ruhe: Zwei Pfosten am Tatort, die Warnlichter blinken rot und blau, das Hologramm-Band flackert und reißt immer
// wieder ab. Berührung: Das Band schießt ganz hinüber, die Schrift läuft aus und bleibt bei der Folge stehen.
AL.model('pp-c', {
  cam: { eye: [.35, .32, 2.9], at: [0, .06, 0], fov: 34 },
  light: { key: [-.5, .8, .5], shade: '#3a4a62', rim: '#7af3ff', ink: '#040c14' },
  open: 1, close: .55, live: true,
  build(k) {
    const { X, T, S, RX, RY, RZ, seg, settle, PI, TAU } = k
    const XL = -.66, XR = .66, W = XR - XL, Y = .16
    const post = k.geo()
      .at(T(0, -.6, 0)).cyl(.13, .05, 24, '#20262e', { f: 4 })
      .at(T(0, -.2, 0)).cyl(.032, .78, 12, '#e8eef2', { f: 4 })
      .at(T(0, -.06, 0)).cyl(.036, .1, 12, '#ffd02a')
      .at(T(0, .22, 0)).cyl(.06, .08, 16, '#20262e', { f: 4 })
      .at(T(.04, Y, 0)).box(.05, .1, .06, '#20262e', { f: 4 })
    const posts = k.part(post, { inst: [{ m: T(XL, 0, 0) }, { m: X(T(XR, 0, 0), RY(PI)) }], outline: .01 })
    const lamp = k.part(k.geo().sphere(.05, 10, '#ffffff', { f: 2 }), { inst: [{ m: T(XL, .29, 0) }, { m: T(XR, .29, 0) }] })
    // Laufband mit Warnschrift (wiederholt) und Band mit der Zahl
    const runTex = k.tex(1024, 128, c => {
      c.fillStyle = 'rgba(255,214,40,.9)'; c.fillRect(0, 0, 1024, 128)
      c.fillStyle = '#10161c'; for (let x = -40; x < 1100; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 24, 0); c.lineTo(x - 8, 22); c.lineTo(x - 32, 22); c.fill(); c.beginPath(); c.moveTo(x, 106); c.lineTo(x + 24, 106); c.lineTo(x - 8, 128); c.lineTo(x - 32, 128); c.fill() }
      c.font = '800 62px Barlow, sans-serif'; c.textAlign = 'center'
      c.fillText('KEEP OUT', 256, 87); c.fillText('立入禁止', 768, 87)
    }, { repeat: true })
    const run = k.part(k.geo().plane(W, .17, 24, 1, '#ffffff', { f: 1 | 2 | 8, x0: 0 }), { tex: runTex, blend: 1 })
    const numTex = k.tex(1024, 128)
    const tape = k.part(k.geo().plane(W, .17, 24, 1, '#ffffff', { f: 1 | 2 | 8, x0: 0 }), { tex: numTex, blend: 1 })
    const scan = k.part(k.geo().plane(.025, .24, 1, 1, '#bff8ff', { f: 2 }), { blend: 2 })
    return {
      number(n, i) {
        numTex.paint(c => {
          c.fillStyle = 'rgba(95,240,255,.92)'; c.fillRect(0, 0, 1024, 128)
          c.fillStyle = '#04202a'; c.fillRect(0, 0, 1024, 10); c.fillRect(0, 118, 1024, 10)
          c.font = '800 40px Barlow, sans-serif'; c.textAlign = 'left'
          c.fillText('MWPSB · TATORT', 30, 80)
          c.textAlign = 'right'; c.fillText(i.multi ? 'STAFFEL ' + i.s : (i.n || n) + ' / ' + (i.total || ''), 994, 80)
          c.textAlign = 'center'; c.font = '800 86px Barlow, sans-serif'
          c.fillText((i.wort || 'FOLGE') + ' ' + String(i.e || n).padStart(2, '0'), 512, 96)
        })
      },
      frame(t, p, dt, clock) {
        const fire = settle(seg(p, 0, .5), .8), fade = seg(p, .45, .85)
        const jitter = (Math.sin(clock * 13) > .7 ? .12 : 0) + .15 * Math.sin(t * 1.7)
        const ext = (.5 + jitter) * (1 - fire) + fire
        const amp = .03 * (1 - fire)
        const M = X(T(XL + .06, Y, 0), S(ext * (W - .12) / W, 1, 1))
        run.m = tape.m = M
        run.wave = tape.wave = [amp, 5, clock * 6, 0]
        run.waveB = tape.waveB = [0, W, 0, 0]
        const scroll = (clock * .35 * (1 - seg(p, .3, .8))) % 1
        run.uv = [scroll, 0, 2.6 * ext, 1]
        run.tint = [1, 1, 1, (1 - fade) * (Math.sin(clock * 37) > .9 && p < .3 ? .3 : .95)]
        tape.on = fade > 0
        tape.tint = [1, 1, 1, fade]
        scan.on = fade > 0 && fade < 1
        scan.m = T(XL + .06 + (W - .12) * fade, Y, .01)
        const blink = Math.floor(clock * 3) % 2
        lamp.inst[0].tint = blink ? [1, .2, .25, 1] : [.25, .45, 1, 1]
        lamp.inst[1].tint = blink ? [.25, .45, 1, 1] : [1, .2, .25, 1]
        lamp.inst[0].glow = lamp.inst[1].glow = .5
      }
    }
  }
})
