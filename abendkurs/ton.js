// Abendkurs · Töne, alle im Browser erzeugt (WebAudio). Es klingt nur etwas, wenn der Tonknopf gedrückt ist.
;(() => {
  'use strict'
  const AK = globalThis.AK = globalThis.AK || {}
  let c = null, aus = null, rausch = null, an = false, motor = null, spule = null
  function bereit() {
    if (!c) {
      const K = globalThis.AudioContext || globalThis.webkitAudioContext
      if (!K) return false
      c = new K(); aus = c.createGain(); aus.gain.value = .42; const d = c.createDynamicsCompressor(); aus.connect(d); d.connect(c.destination)
      rausch = c.createBuffer(1, c.sampleRate, c.sampleRate); const w = rausch.getChannelData(0); for (let i = 0; i < w.length; i++) w[i] = Math.random() * 2 - 1
    }
    if (c.state === 'suspended') c.resume().catch(() => {})
    return true
  }
  // Ein Klang mit Tonhöhe: von f nach g in d Sekunden
  function ton(f, nach, d, o = {}) {
    const t = c.currentTime + (o.ab || 0), s = c.createOscillator(), g = c.createGain()
    s.type = o.art || 'sine'; s.frequency.setValueAtTime(f, t); if (nach && nach !== f) s.frequency.exponentialRampToValueAtTime(nach, t + d)
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.laut || .3, t + (o.an || .006)); g.gain.exponentialRampToValueAtTime(.0008, t + d)
    s.connect(g); g.connect(aus); s.start(t); s.stop(t + d + .03)
  }
  // Ein Geräusch: gefiltertes Rauschen
  function zisch(von, nach, d, o = {}) {
    const t = c.currentTime + (o.ab || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain()
    s.buffer = rausch; s.loop = true; f.type = o.art || 'bandpass'; f.Q.value = o.q || 1; f.frequency.setValueAtTime(von, t); f.frequency.exponentialRampToValueAtTime(nach, t + d)
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.laut || .2, t + (o.an || .01)); g.gain.exponentialRampToValueAtTime(.0008, t + d)
    s.connect(f); f.connect(g); g.connect(aus); s.start(t, Math.random()); s.stop(t + d + .03)
  }
  const holz = ab => { ton(150, 62, .16, { ab, laut: .5 }); zisch(900, 300, .05, { ab, laut: .16 }) }
  const glocke = (f, ab = 0, laut = .16) => { ton(f, f, .9, { ab, laut }); ton(f * 2.76, f * 2.76, .35, { ab, laut: laut * .3 }) }
  function dauer(art) {
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), o = c.createOscillator(), og = c.createGain()
    s.buffer = rausch; s.loop = true; f.type = 'bandpass'; f.frequency.value = art === 'spulen' ? 1500 : 480; f.Q.value = art === 'spulen' ? 3 : .7; o.type = 'sawtooth'; o.frequency.value = art === 'spulen' ? 190 : 58
    if (art === 'spulen') { o.frequency.linearRampToValueAtTime(520, c.currentTime + 1.2); f.frequency.linearRampToValueAtTime(3600, c.currentTime + 1.2) }
    og.gain.value = art === 'spulen' ? .05 : .028; g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(art === 'spulen' ? .13 : .05, c.currentTime + .1)
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = art === 'spulen' ? 1400 : 220
    s.connect(f); f.connect(g); o.connect(og); og.connect(lp); lp.connect(g); g.connect(aus); s.start(); o.start()
    return () => { const t = c.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .04); s.stop(t + .3); o.stop(t + .3) }
  }
  const LEITER = [392, 440, 494, 523, 587, 659, 740, 784, 880, 988]
  const JE = {
    schublade: s => { if (s.art === 'fertig') return glocke(988, .3); zisch(420, 900, .3, { laut: .2 }); holz(.34); if (s.alt !== undefined) zisch(1800, 700, .3, { ab: .5, laut: .08 }); holz(1.25) },
    weiche: s => {
      if (s.art === 'if') { ton(190, 90, .08, { laut: .4 }); holz(.62); glocke(s.ja ? 1175 : 587, .7, .12); return }
      if (s.art === 'fertig') { for (const f of [622, 740, 932]) ton(f, f, .55, { ab: .25, laut: .08, art: 'triangle', an: .05 }); return }
      for (let i = 0; i < 9; i++) zisch(2600, 1500, .028, { ab: .3 + i * .045, laut: .22 })
    },
    karussell: s => {
      if (s.art === 'endlos') { ton(220, 1400, 1.5, { art: 'triangle', laut: .16, an: .1 }); ton(300, 40, .7, { ab: 1.5, laut: .4 }); return }
      if (s.art === 'fertig') { [523, 659, 784, 1047].forEach((f, i) => ton(f, f, .5, { ab: .12 + i * .12, laut: .13, art: 'triangle' })); return }
      if (s.art === 'runde') { const f = LEITER[(s.nr || 0) % LEITER.length]; for (const k of [1, 1.5, 2]) ton(f * k, f * k, .5, { laut: .09, art: 'triangle', an: .03 }); return }
      glocke(1047, .5, .09)
    },
    waffeleisen: s => {
      if (s.art === 'ruf') { zisch(500, 180, .22, { ab: .4, laut: .4 }); ton(420, 210, .12, { ab: 1.5, laut: .22, art: 'square' }); return }
      if (s.art === 'return') { zisch(5200, 3200, 1.1, { laut: .12, art: 'highpass' }); glocke(1319, 1.1, .12); return }
      if (s.art === 'verpufft' || s.art === 'leer') { zisch(3800, 1100, 1.5, { laut: .16, art: 'highpass' }); return }
      s.art === 'fertig' ? glocke(1047, .3) : holz(.4)
    },
    aufzug: s => {
      if (s.art === 'fertig') { ton(118, 118, .22, { art: 'sawtooth', laut: .1, ab: .22 }); ton(118, 118, .5, { art: 'sawtooth', laut: .08, ab: .6 }); glocke(880, .9, .1); return }
      if (s.art === 'push') { for (let i = 0; i < 8; i++) ton(260, 200, .03, { ab: i * .09, laut: .16, art: 'square' }); holz(1.25); return }
      if (s.art === 'let' && Array.isArray(s.wert)) { s.wert.slice(0, 6).forEach((v, i) => zisch(1500, 800, .07, { ab: .12 + i * .16, laut: .2 })); return }
      ton(82, 104, 1.1, { art: 'triangle', laut: .24, an: .1 }); glocke(784, .75, .12); glocke(622, .98, .1)
    }
  }
  const nur = f => (...a) => { if (an && bereit()) try { f(...a) } catch { /* ohne Ton geht es auch */ } }
  AK.ton = {
    schalte(v) { an = v; if (v) { bereit(); this.taste() } else { this.motor(false); this.spulen(false) } },
    taste: nur(() => { zisch(2400, 1200, .03, { laut: .2 }); ton(120, 70, .06, { laut: .3 }) }),
    band: nur(() => { zisch(700, 300, .18, { laut: .22 }); ton(95, 55, .2, { ab: .2, laut: .5 }); zisch(1600, 900, .05, { ab: .33, laut: .2 }) }),
    schritt: nur((id, s) => JE[id] && JE[id](s)),
    stempel: nur(() => { ton(110, 48, .2, { laut: .7 }); zisch(1200, 300, .07, { laut: .3 }); glocke(784, .16, .12); glocke(1175, .28, .12) }),
    motte: nur(() => { for (let i = 0; i < 16; i++) zisch(700, 420, .035, { ab: i * .075, laut: .09 }); ton(196, 147, .4, { ab: 1.25, laut: .16, art: 'triangle' }) }),
    motor(v) { if (motor && !v) { motor(); motor = null } else if (v && !motor && an && bereit()) motor = dauer('motor') },
    spulen(v) { if (spule && !v) { spule(); spule = null } else if (v && !spule && an && bereit()) spule = dauer('spulen') }
  }
})()
