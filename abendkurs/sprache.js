// Abendkurs · winziger Abspieler für JavaScript
// Liest ein paar Zeilen Code, führt sie wirklich aus und schreibt jeden Handgriff auf ein „Band“ (eine Liste von Schritten).
// Weil das ganze Band vorher feststeht, kann die Seite vorspulen, zurückspulen und einzelne Bilder zeigen.
// Verstanden wird nur, was im Kurs vorkommt: let, =, if/else, for, function/return, Listen, Rechnen und Vergleichen.
;(() => {
  'use strict'
  const WORTE = new Set(['let', 'const', 'if', 'else', 'for', 'function', 'return', 'true', 'false', 'undefined'])
  const ZEICHEN = ['===', '!==', '<=', '>=', '==', '!=', '&&', '||', '++', '--', '+=', '-=', '*=', '<', '>', '=', '+', '-', '*', '/', '%', '!', '(', ')', '{', '}', '[', ']', ',', ';', '.']
  const MAX_SCHRITTE = 160, MAX_RUNDEN = 9

  class Fehler extends Error { constructor(text, zeile) { super(text); this.zeile = zeile } }

  // ---------- 1. Text in Wörter und Zeichen zerlegen ----------
  function zerlege(text) {
    const aus = []
    let i = 0, zeile = 1
    while (i < text.length) {
      const c = text[i]
      if (c === '\n') { zeile++; i++; continue }
      if (/\s/.test(c)) { i++; continue }
      if (text.startsWith('//', i)) { while (i < text.length && text[i] !== '\n') i++; continue }
      let m = /^\d+(\.\d+)?/.exec(text.slice(i))
      if (m) { aus.push({ art: 'zahl', wert: m[0], von: i, bis: i += m[0].length, zeile }); continue }
      m = /^[A-Za-zÄÖÜäöüß_$][\wÄÖÜäöüß$]*/.exec(text.slice(i))
      if (m) { aus.push({ art: WORTE.has(m[0]) ? 'wort' : 'name', wert: m[0], von: i, bis: i += m[0].length, zeile }); continue }
      const z = ZEICHEN.find(s => text.startsWith(s, i))
      if (!z) throw new Fehler(`Das Zeichen ${c} kenne ich nicht.`, zeile)
      aus.push({ art: 'zeichen', wert: z, von: i, bis: i += z.length, zeile })
    }
    return aus
  }

  // ---------- 2. Aus den Wörtern einen Baum bauen ----------
  const STUFE = { '||': 1, '&&': 2, '===': 3, '!==': 3, '==': 3, '!=': 3, '<': 4, '>': 4, '<=': 4, '>=': 4, '+': 5, '-': 5, '*': 6, '/': 6, '%': 6 }
  function lies(text) {
    const w = zerlege(text)
    let p = 0
    const da = v => p < w.length && w[p].wert === v
    const nimm = v => {
      if (!da(v)) throw new Fehler(`Hier fehlt ${v}`, (w[p] || w[w.length - 1] || { zeile: 1 }).zeile)
      return w[p++]
    }
    const name = () => {
      const t = w[p++]
      if (!t || t.art !== 'name') throw new Fehler('Hier fehlt ein Name', (t || w[w.length - 1]).zeile)
      return t.wert
    }
    function block() {
      nimm('{')
      const b = []
      while (!da('}')) { if (p >= w.length) throw new Fehler('Hier fehlt }', w[w.length - 1].zeile); b.push(satz()) }
      const ende = nimm('}').zeile
      return { b, ende }
    }
    function satz() {
      const t = w[p], zeile = t.zeile
      if (da('let') || da('const')) { p++; const n = name(); nimm('='); const wert = ausdruck(); strich(); return { art: 'let', name: n, wert, zeile } }
      if (da('if')) return wenn()
      if (da('for')) {
        p++; nimm('('); nimm('let'); const n = name(); nimm('='); const von = ausdruck(); nimm(';'); const solange = ausdruck(); nimm(';'); const weiter = zuweisung(); nimm(')')
        const k = block(); return { art: 'for', name: n, von, solange, weiter, tun: k.b, ende: k.ende, zeile }
      }
      if (da('function')) {
        p++; const n = name(); nimm('('); const zutaten = []
        while (!da(')')) { zutaten.push(name()); if (da(',')) p++ }
        nimm(')'); const k = block(); return { art: 'function', name: n, zutaten, tun: k.b, ende: k.ende, zeile }
      }
      if (da('return')) { p++; const wert = da('}') || (w[p] && w[p].zeile !== zeile) ? null : ausdruck(); strich(); return { art: 'return', wert, zeile } }
      const z = zuweisung(); strich(); return z
    }
    const strich = () => { if (da(';')) p++ }
    function wenn() {
      const zeile = nimm('if').zeile
      nimm('('); const frage = ausdruck(); nimm(')')
      const ja = block()
      let nein = null
      if (da('else')) { p++; nein = da('if') ? { b: [wenn()], ende: 0 } : block() }
      return { art: 'if', frage, ja: ja.b, nein: nein && nein.b, ende: nein ? nein.ende : ja.ende, zeile }
    }
    function zuweisung() {
      const zeile = w[p].zeile, ziel = ausdruck()
      if (da('++') || da('--')) { const v = w[p++].wert[0]; return { art: '=', ziel, wert: { art: 'rechne', op: v, a: ziel, b: { art: 'zahl', wert: 1 } }, zeile, kurz: true } }
      for (const k of ['+=', '-=', '*=']) if (da(k)) { p++; return { art: '=', ziel, wert: { art: 'rechne', op: k[0], a: ziel, b: ausdruck() }, zeile } }
      if (da('=')) { p++; return { art: '=', ziel, wert: ausdruck(), zeile } }
      return { art: 'tu', wert: ziel, zeile }
    }
    function ausdruck(stufe = 1) {
      let a = vorne()
      while (p < w.length && w[p].art === 'zeichen' && STUFE[w[p].wert] >= stufe) { const op = w[p++].wert; a = { art: 'rechne', op, a, b: ausdruck(STUFE[op] + 1) } }
      return a
    }
    function vorne() {
      if (da('-') || da('!')) { const op = w[p++].wert; return { art: 'vor', op, a: vorne() } }
      let a = kern()
      for (;;) {
        if (da('(')) { const zeile = w[p].zeile; p++; const mit = []; while (!da(')')) { mit.push(ausdruck()); if (da(',')) p++ } nimm(')'); a = { art: 'ruf', wen: a, mit, zeile } }
        else if (da('[')) { p++; const nr = ausdruck(); nimm(']'); a = { art: 'fach', liste: a, nr } }
        else if (da('.')) { p++; a = { art: 'punkt', von: a, was: name() } }
        else return a
      }
    }
    function kern() {
      const t = w[p++]
      if (!t) throw new Fehler('Der Code hört mittendrin auf', w[w.length - 1].zeile)
      if (t.art === 'zahl') return { art: 'zahl', wert: Number(t.wert) }
      if (t.wert === 'true' || t.wert === 'false') return { art: 'zahl', wert: t.wert === 'true' }
      if (t.wert === 'undefined') return { art: 'zahl', wert: undefined }
      if (t.art === 'name') return { art: 'name', name: t.wert }
      if (t.wert === '(') { const a = ausdruck(); nimm(')'); return { art: 'klammer', a } }
      if (t.wert === '[') { const werte = []; while (!da(']')) { werte.push(ausdruck()); if (da(',')) p++ } nimm(']'); return { art: 'liste', werte } }
      throw new Fehler(`Mit ${t.wert} fängt hier nichts an`, t.zeile)
    }
    const baum = []
    while (p < w.length) baum.push(satz())
    return baum
  }

  // ---------- 3. Ausführen und dabei jeden Schritt aufschreiben ----------
  const zeig = v => Array.isArray(v) ? '[' + v.map(zeig).join(', ') + ']' : typeof v === 'number' ? String(Math.round(v * 1000) / 1000) : String(v)
  const kopie = v => Array.isArray(v) ? v.slice() : v
  class Zurueck { constructor(wert) { this.wert = wert } }
  class Halt { constructor(grund) { this.grund = grund } }

  function spiele(text, gesucht) {
    const baum = lies(text), band = [], rezepte = {}
    let tiefe = 0
    // Ein Raum kennt seine eigenen Namen und den Raum darüber
    const raum = oben => ({ oben, werte: new Map(), fn: oben ? oben.fn : null })
    const wo = (r, n) => { for (; r; r = r.oben) if (r.werte.has(n)) return r; return null }
    const welt = raum(null)
    const sicht = r => { const a = []; for (; r; r = r.oben) a.unshift(...[...r.werte].map(([name, wert]) => ({ name, wert: kopie(wert) }))); return a }
    function schritt(r, s) {
      if (band.length >= MAX_SCHRITTE) throw new Halt('lang')
      s.tiefe = tiefe; s.sicht = sicht(r); band.push(s); return s
    }
    // Rechnet einen Ausdruck aus. „text“ ist die Rechnung mit eingesetzten Werten, „liest“ sagt, wo nachgeschaut wurde.
    function rechne(a, r, zeile) {
      switch (a.art) {
        case 'zahl': return { wert: a.wert, text: zeig(a.wert), liest: [] }
        case 'name': {
          const o = wo(r, a.name)
          if (!o) throw new Fehler(rezepte[a.name] ? `${a.name} ist eine Funktion. Zum Aufrufen fehlen die Klammern.` : `Den Namen ${a.name} gibt es hier noch nicht.`, zeile)
          const v = o.werte.get(a.name); return { wert: v, text: zeig(v), liest: [{ name: a.name, wert: kopie(v) }] }
        }
        case 'klammer': { const x = rechne(a.a, r, zeile); return { wert: x.wert, text: `(${x.text})`, liest: x.liest } }
        case 'vor': { const x = rechne(a.a, r, zeile); return { wert: a.op === '-' ? -x.wert : !x.wert, text: a.op + x.text, liest: x.liest } }
        case 'rechne': {
          const x = rechne(a.a, r, zeile)
          if (a.op === '&&' && !x.wert) return x
          if (a.op === '||' && x.wert) return x
          const y = rechne(a.b, r, zeile), A = x.wert, B = y.wert
          const wert = { '+': () => A + B, '-': () => A - B, '*': () => A * B, '/': () => A / B, '%': () => A % B, '<': () => A < B, '>': () => A > B, '<=': () => A <= B, '>=': () => A >= B,
            '===': () => A === B, '!==': () => A !== B, '==': () => A === B, '!=': () => A !== B, '&&': () => B, '||': () => B }[a.op]()
          return { wert, text: `${x.text} ${a.op} ${y.text}`, liest: x.liest.concat(y.liest), op: a.op, a: A, b: B }
        }
        case 'liste': { const x = a.werte.map(v => rechne(v, r, zeile)); return { wert: x.map(v => v.wert), text: '[' + x.map(v => v.text).join(', ') + ']', liest: x.flatMap(v => v.liest) } }
        case 'fach': {
          const l = rechne(a.liste, r, zeile), n = rechne(a.nr, r, zeile), v = Array.isArray(l.wert) ? l.wert[n.wert] : undefined
          return { wert: v, text: zeig(v), liest: n.liest.concat([{ name: a.liste.name, nr: n.wert, wert: v }]) }
        }
        case 'punkt': {
          const l = rechne(a.von, r, zeile)
          if (a.was !== 'length') throw new Fehler(`.${a.was} kennt dieser Rekorder nicht.`, zeile)
          return { wert: l.wert.length, text: zeig(l.wert.length), liest: [{ name: a.von.name, laenge: true, wert: l.wert.length }] }
        }
        case 'ruf': {
          if (a.wen.art === 'punkt' && a.wen.was === 'push') {
            const l = rechne(a.wen.von, r, zeile).wert, v = rechne(a.mit[0], r, zeile)
            l.push(v.wert); schritt(r, { art: 'push', zeile, name: a.wen.von.name, wert: v.wert, nr: l.length - 1, laenge: l.length })
            return { wert: l.length, text: zeig(l.length), liest: [], still: true }
          }
          const f = rezepte[a.wen.name]
          if (!f) throw new Fehler(`Die Funktion ${a.wen.name || ''} gibt es nicht.`, zeile)
          const mit = a.mit.map(v => rechne(v, r, zeile).wert)
          const innen = raum(welt); innen.fn = f.name
          f.zutaten.forEach((n, i) => innen.werte.set(n, mit[i]))
          if (tiefe > 6) throw new Halt('tief')
          tiefe++
          schritt(innen, { art: 'ruf', zeile: f.zeile, von: zeile, fn: f.name, zutaten: f.zutaten.map((n, i) => ({ name: n, wert: mit[i] })) })
          let raus
          try { tu(f.tun, innen); schritt(innen, { art: 'leer', zeile: f.ende, fn: f.name, wert: undefined }) }
          catch (e) { if (!(e instanceof Zurueck)) throw e; raus = e.wert }
          tiefe--
          return { wert: raus, text: zeig(raus), liest: [], ruf: f.name }
        }
      }
    }
    function tu(liste, r) {
      for (const s of liste) {
        if (s.art === 'let') {
          const x = rechne(s.wert, r, s.zeile); r.werte.set(s.name, kopie(x.wert))
          schritt(r, { art: 'let', zeile: s.zeile, name: s.name, wert: kopie(x.wert), rechnung: x })
        } else if (s.art === '=') setze(s, r)
        else if (s.art === 'tu') {
          const x = rechne(s.wert, r, s.zeile)
          if (!x.still) schritt(r, { art: 'verpufft', zeile: s.zeile, wert: kopie(x.wert), rechnung: x })
        } else if (s.art === 'if') {
          const x = rechne(s.frage, r, s.zeile), ja = !!x.wert
          schritt(r, { art: 'if', zeile: s.zeile, ja, sonst: !!s.nein, rechnung: x })
          if (ja) tu(s.ja, raum(r)); else if (s.nein) tu(s.nein, raum(r))
        } else if (s.art === 'for') {
          const innen = raum(r); innen.werte.set(s.name, rechne(s.von, r, s.zeile).wert)
          for (let nr = 1; ; nr++) {
            const x = rechne(s.solange, innen, s.zeile), ja = !!x.wert
            if (nr > MAX_RUNDEN && ja) { schritt(innen, { art: 'endlos', zeile: s.zeile, name: s.name, wert: innen.werte.get(s.name), nr }); throw new Halt('endlos') }
            schritt(innen, { art: 'runde', zeile: s.zeile, name: s.name, wert: innen.werte.get(s.name), ja, nr, rechnung: x })
            if (!ja) break
            tu(s.tun, raum(innen))
            setze(s.weiter, innen, true)
          }
        } else if (s.art === 'function') {
          rezepte[s.name] = s; schritt(r, { art: 'function', zeile: s.zeile, fn: s.name, zutaten: s.zutaten.slice() })
        } else if (s.art === 'return') {
          const x = s.wert ? rechne(s.wert, r, s.zeile) : { wert: undefined, text: 'undefined', liest: [] }
          schritt(r, { art: 'return', zeile: s.zeile, fn: r.fn, wert: x.wert, rechnung: x }); throw new Zurueck(x.wert)
        }
      }
    }
    function setze(s, r, leise) {
      const x = rechne(s.wert, r, s.zeile)
      if (s.ziel.art === 'fach') {
        const l = rechne(s.ziel.liste, r, s.zeile).wert, nr = rechne(s.ziel.nr, r, s.zeile).wert, alt = l[nr]
        l[nr] = x.wert; schritt(r, { art: '=', zeile: s.zeile, name: s.ziel.liste.name, nr, wert: x.wert, alt, rechnung: x }); return
      }
      if (s.ziel.art !== 'name') throw new Fehler('Links vom = muss ein Name stehen.', s.zeile)
      const o = wo(r, s.ziel.name)
      if (!o) throw new Fehler(`Den Namen ${s.ziel.name} gibt es noch nicht. Beim ersten Mal gehört let davor.`, s.zeile)
      const alt = o.werte.get(s.ziel.name); o.werte.set(s.ziel.name, kopie(x.wert))
      if (!leise) schritt(r, { art: '=', zeile: s.zeile, name: s.ziel.name, wert: kopie(x.wert), alt, rechnung: x })
    }
    // Wie im echten JavaScript sind Funktionen schon bekannt, bevor ihre Zeile dran ist
    for (const s of baum) if (s.art === 'function') rezepte[s.name] = s
    let halt = null, fehler = null
    try { tu(baum, welt) } catch (e) {
      if (e instanceof Halt) halt = e.grund
      else if (e instanceof Fehler) { fehler = { text: e.message, zeile: e.zeile }; schritt(welt, { art: 'fehler', zeile: e.zeile, satz: e.message }) }
      else throw e
    }
    const wert = kopie(welt.werte.get(gesucht))
    if (!halt && !fehler) schritt(welt, { art: 'fertig', zeile: 0, name: gesucht, wert })
    return { band, wert, halt, fehler, baum, text }
  }

  const AK = globalThis.AK = globalThis.AK || {}
  Object.assign(AK, { zerlege, lies, spiele, zeig })
  if (typeof module !== 'undefined') module.exports = AK
})()
