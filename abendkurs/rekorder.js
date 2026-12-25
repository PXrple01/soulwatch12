// Abendkurs · der Videorekorder: spielt den Code Schritt für Schritt vor und kümmert sich um
// Tippzettel, Überspielen, Kassettenstapel, Heft und Fortschritt.
// x ist die Stelle auf dem Band: 2.4 heißt, Schritt 2 ist zu 40 % gelaufen.
;(() => {
  'use strict'
  const AK = globalThis.AK, D = document, el = {}
  for (const e of D.querySelectorAll('[id]')) el[e.id] = e
  const ORT = ['apotheke', 'stellwerk', 'jahrmarkt', 'waffelstand', 'hochhaus'], ANZAHL = AK.kurs.reduce((n, b) => n + b.abende.length, 0)
  const klemm = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), z = v => AK.zeig(v)
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)')
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  const satz = t => esc(t).replace(/`([^`]+)`/g, '<code>$1</code>') // `so` wird zu Code

  // ---------- Fortschritt: nur in diesem Browser ----------
  const LAGER = 'abendkurs', stand = { abende: {}, saetze: {}, band: 0, nr: 0, ton: false }
  const schluessel = (b, n) => `${AK.kurs[b].id}/${n + 1}`
  function lade() {
    try {
      const g = JSON.parse(localStorage.getItem(LAGER)) || {}
      AK.kurs.forEach((b, i) => b.abende.forEach((a, n) => { const k = schluessel(i, n), v = g.abende && g.abende[k], s = g.saetze && g.saetze[k]; if (v === 1 || v === 2) stand.abende[k] = v; if (s >= 0 && s < 4) stand.saetze[k] = s | 0 }))
      if (AK.kurs[g.band] && AK.kurs[g.band].abende[g.nr]) { stand.band = g.band; stand.nr = g.nr }
      stand.ton = g.ton === true
    } catch { /* kein Speicher, dann eben ohne */ }
  }
  function sichere() { try { localStorage.setItem(LAGER, JSON.stringify(stand)) } catch { /* dito */ } }
  const wieWeit = (b, n) => stand.abende[schluessel(b, n)] || 0
  const geschafft = b => AK.kurs[b].abende.filter((a, n) => wieWeit(b, n) === 2).length
  const alle = () => AK.kurs.reduce((n, b, i) => n + geschafft(i), 0)
  function notiere(wert) { const k = schluessel(A.band, A.nr); if ((stand.abende[k] || 0) < wert) { stand.abende[k] = wert; sichere() } fortschritt() }

  // ---------- Zustand ----------
  // modus: frage → tipp → richtig | falsch, oder gesehen (ohne Tipp), oder aufnahme → probelauf → eigen
  let A, text, lauf, modus = 'frage', tipp = null, wahl = -1
  let x = 0, i = 0, zeit = 0, laeuft = false, bis = null, spult = null
  let bild = null, uhr = 1.3, neugier = 0, will = 0, gezeigt = '', sichtbar = true, guete = 1

  // ---------- Zeit ----------
  // Lange Sätze bekommen mehr Lesezeit, Wiederholungen laufen schneller.
  function dauer(j) {
    const s = lauf.band[j], oft = lauf.band.slice(0, j).filter(q => q.art === s.art && q.zeile === s.zeile).length
    return klemm(900 + AK.untertitel(A.b, s).length * 42, 2100, 4300) * (oft > 1 ? .62 : oft ? .8 : 1)
  }
  // Die Bewegung ist nach knapp zwei Sekunden fertig, danach bleibt Zeit zum Lesen.
  const M = d => Math.min(1900, d * .8)
  const stelle = (t, d) => t < M(d) ? .92 * t / M(d) : .92 + .0799 * klemm((t - M(d)) / (d - M(d)))
  const umkehr = (u, d) => u < .92 ? u / .92 * M(d) : M(d) + (u - .92) / .0799 * (d - M(d))

  function vor(dt) {
    if (spult) {
      spult.t += dt; const p = klemm(spult.t / spult.d), q = p * p * (3 - 2 * p)
      x = spult.von + (spult.nach - spult.von) * q
      if (p >= 1) { const f = spult.dann; setze(spult.nach); spult = null; AK.ton.spulen(false); el.stoerung.removeAttribute('data-art'); if (f) f() }
      return
    }
    if (!laeuft) return
    zeit += dt; const n = lauf.band.length, d = dauer(i)
    if (zeit >= d) {
      if (i >= n - 1) return ende()
      if (bis !== null && i >= bis) { x = i + .9999; zeit = d; return halte() }
      i++; zeit = 0; AK.ton.schritt(A.b.id, lauf.band[i])
    }
    x = i + stelle(zeit, dauer(i))
  }
  function setze(v) {
    const n = lauf.band.length; x = klemm(v, 0, n); i = Math.min(n - 1, Math.floor(x)); zeit = x >= n ? dauer(i) : umkehr(x - i, dauer(i))
  }
  function halte() { laeuft = false; bis = null; AK.ton.motor(false) }
  function spiele(nur = null) {
    if (modus === 'aufnahme') return probe()
    const n = lauf.band.length; if (spult) return
    if (x >= n) { if (nur !== null) return; setze(0) }
    if (modus === 'richtig' || modus === 'falsch') motteWeg()
    bis = nur; laeuft = true; AK.ton.motor(true)
    if (x === 0) AK.ton.schritt(A.b.id, lauf.band[0])
    imBild(); wach()
  }
  function spulNach(ziel, d, dann) {
    if (x === ziel) { if (dann) dann(); return }
    halte(); motteWeg()
    if (ruhig.matches) { setze(ziel); if (dann) dann(); return wach() }
    spult = { von: x, nach: ziel, t: 0, d, dann }; if (d > 450) { el.stoerung.dataset.art = 'spulen'; AK.ton.spulen(true) } wach()
  }
  const spule = dann => spulNach(0, klemm(350 + x * 110, 500, 1500), dann)
  function schrittVor() { if (spult || laeuft) { if (laeuft) halte(); wach(); return } if (x >= lauf.band.length) return; spiele(x > 0 && zeit >= dauer(i) - 1 ? i + 1 : i) }
  function schrittZurueck() { if (spult) return; const n = lauf.band.length, j = x >= n ? n - 2 : i - 1; spulNach(j < 0 ? 0 : j + .9999, 420) }
  function ende() {
    const n = lauf.band.length; x = n; i = n - 1; halte()
    if (modus === 'tipp') {
      modus = tipp.richtig ? 'richtig' : 'falsch'
      if (tipp.richtig) { notiere(2); AK.ton.stempel() } else { notiere(1); AK.ton.motte() }
    } else if (modus === 'frage') { modus = 'gesehen'; notiere(1) }
    else if (modus === 'probelauf') modus = 'eigen'
    else return wach()
    blatt(); zeige(); if (modus === 'falsch') motte(tipp.zeile); wach()
    // Tastatur und Vorleser: weiter geht es beim Ergebnis
    if (D.activeElement === el.play || D.activeElement === D.body) D.getElementById('abendtitel').focus({ preventScroll: true })
  }

  // ---------- Bildschirm ----------
  const ZEICHEN = { PLAY: 'M5 3v18l16-9z', PAUSE: 'M5 4h5v16H5zM14 4h5v16h-5z', REW: 'M12 5v14L2 12zM22 5v14L12 12z', STOP: 'M5 5h14v14H5z', REC: 'M12 5a7 7 0 1 0 .01 0z' }
  function osd(art) { if (el.osd.dataset.art === art) return; el.osd.dataset.art = art; el.osd.innerHTML = `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="${ZEICHEN[art]}"/></svg>${art}` }
  // Was nach einem Schritt neben seiner Zeile steht
  function echo(s) {
    if (s.art === 'let' || s.art === '=') return z(s.wert)
    if (s.art === 'if') return s.ja ? 'ja' : 'nein'
    if (s.art === 'runde') return `${s.name} = ${z(s.wert)}`
    if (s.art === 'endlos') return 'endlos'
    if (s.art === 'ruf') return s.zutaten.map(q => `${q.name} = ${z(q.wert)}`).join(', ')
    if (s.art === 'return' || s.art === 'verpufft') return z(s.wert)
    if (s.art === 'push') return z(s.wert)
    return ''
  }
  const STELLEN = ['<', '<=', '>', '>=', '+', '-', '*'], THEMA = { let: ['let'], if: ['if', 'else'], for: ['for'], function: ['function', 'return'], '[ ]': ['[', ']'] }
  let marken = []
  function schreibeCode() {
    marken = AK.zerlege(text); const rec = modus === 'aufnahme', thema = THEMA[A.b.wort] || []; let pos = 0
    el.code.innerHTML = text.split('\n').map((zeile, nr) => {
      let h = ''; const ende = pos + zeile.length
      marken.forEach((m, k) => {
        if (m.zeile !== nr + 1) return
        h += esc(text.slice(pos, m.von)); pos = m.bis; const t = esc(text.slice(m.von, m.bis))
        h += rec && (m.art === 'zahl' || STELLEN.includes(m.wert)) ? `<button class="stelle" data-k="${k}" aria-pressed="${k === wahl}" aria-label="${t} ändern, Zeile ${nr + 1}">${t}</button>` : thema.includes(m.wert) ? `<span class="thema">${t}</span>` : t
      })
      h += esc(text.slice(pos, ende)); pos = ende + 1
      return `<li><span class="z"><span class="nummer">${nr + 1}</span>${h}</span></li>`
    }).join('')
  }
  function felder() { el.felder.innerHTML = lauf.band.map(s => `<li class="${s.zeile ? '' : 'ende'}">${s.zeile || '<svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor"><path d="M4 4h16v16H4z"/></svg>'}</li>`).join(''); el.regler.max = lauf.band.length }
  function zeige() {
    const n = lauf.band.length, da = x > 0 || laeuft, j = da ? Math.min(n - 1, Math.floor(x)) : -1, halb = da && x - j > .5, neu = [j, halb, modus, text].join('|')
    osd(spult ? 'REW' : laeuft ? 'PLAY' : modus === 'aufnahme' ? 'REC' : da && x < n ? 'PAUSE' : 'STOP')
    D.body.classList.toggle('laeuft', laeuft); D.body.classList.toggle('spult', !!spult); el.playwort.textContent = laeuft ? 'Pause' : 'Abspielen'
    el.kopfstrich.style.transform = `translateX(${x / n * el.spur.clientWidth}px)`; el.regler.value = x
    if (neu === gezeigt) return
    gezeigt = neu
    const s = lauf.band[j], echos = []; lauf.band.slice(0, halb ? j + 1 : Math.max(0, j)).forEach(q => { if (q.zeile) echos[q.zeile] = echo(q) })
    el.code.querySelectorAll('li').forEach((li, k) => {
      const jetzt = s && s.zeile === k + 1; jetzt ? li.setAttribute('aria-current', 'step') : li.removeAttribute('aria-current')
      let e = li.querySelector('.echo'); const t = echos[k + 1]
      if (!t) { if (e) e.remove() } else if (!e || e.textContent !== t) { if (e) e.remove(); e = D.createElement('span'); e.className = 'echo'; e.textContent = t; li.append(e) }
    })
    el.unter.firstElementChild.textContent = s ? AK.untertitel(A.b, s) : modus === 'aufnahme' ? 'Aufnahme läuft. Ändere eine rote Stelle im Code.' : A.b.wozu
    ;[...el.felder.children].forEach((f, k) => { f.classList.toggle('war', k < j); f.classList.toggle('jetzt', k === j) })
    el.regler.setAttribute('aria-valuetext', s ? `Schritt ${j + 1} von ${n}${s.zeile ? `, Zeile ${s.zeile}` : ''}` : 'Anfang')
    el.anzeige.innerHTML = `<b>${j + 1}/${n}</b><span>Schritte</span>`; el.klappe.style.setProperty('--p', x / n)
    if (!bild && s) el.flach.innerHTML = s.sicht.map(q => `${esc(q.name)}<b>${esc(z(q.wert))}</b>`).join('') || '&nbsp;'
  }
  function motteWeg() { el.motte.hidden = true; for (const li of el.code.children) li.classList.remove('falsch') }
  function motte(zeile) {
    const li = el.code.children[zeile - 1]; if (!li) return
    li.classList.add('falsch'); el.motte.hidden = false; el.motte.className = 'motte sitzt'
    // Neben der Zeile landen, ohne Code zu verdecken. Auf dem Handy ist sie so klein, dass sie in die eigene Zeile passt.
    const s = el.schirm.getBoundingClientRect(), eng = s.width < 640, r = li.lastElementChild.getBoundingClientRect()
    const rand = Math.max(...[...el.code.children].slice(Math.max(0, zeile - 2), zeile + 1).map(q => eng && q !== li ? 0 : q.lastElementChild.getBoundingClientRect().right))
    const X = Math.min(rand - s.left + (eng ? 12 : 22), s.width - (eng ? 34 : 44)), Y = r.top - s.top + r.height / 2 + (eng ? 0 : 6), hin = `translate(${X}px,${Y}px)`
    el.motte.style.transform = hin; if (ruhig.matches || !el.motte.animate) return
    const b = el.schirm.clientWidth; el.motte.className = 'motte fliegt'
    el.motte.animate([[b * .97, -40], [b * .8, Y + 90], [b * .6, Y - 10], [X + b * .16, Y + 70], [X + b * .07, Y - 34], [X, Y]].map(([a, c]) => ({ transform: `translate(${a}px,${c}px)`, easing: 'ease-in-out' })), { duration: 1700 }).onfinish = () => { el.motte.className = 'motte sitzt' }
  }

  // ---------- Tippzettel ----------
  const knopf = (was, t, art = 'knopf') => `<button class="${art}" data-was="${was}">${t}</button>`
  const KREUZ = '<svg class="kreuz" viewBox="0 0 100 70" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M8 10C34 27 66 48 93 63"/><path pathLength="1" d="M91 7C70 22 34 48 9 65"/></svg>'
  const RING = '<svg class="ring" viewBox="0 0 100 70" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M62 5C28-2 2 14 4 37c2 24 38 33 65 27 24-5 31-25 24-40C86 8 60 1 36 9"/></svg>'
  function weiter() {
    if (A.nr < A.b.abende.length - 1) return { t: `Weiter zu Abend ${A.nr + 2}`, f: () => lege(A.band, A.nr + 1) }
    if (A.band < AK.kurs.length - 1) return { t: `Weiter zu Band ${A.band + 1}: ${AK.kurs[A.band + 1].titel}`, f: () => lege(A.band + 1, 0) }
    for (let b = 0; b < AK.kurs.length; b++) for (let n = 0; n < AK.kurs[b].abende.length; n++) if (wieWeit(b, n) < 2) return { t: `Noch offen: Band ${b}, Abend ${n + 1}`, f: () => lege(b, n) }
    return null
  }
  const nenne = v => typeof v === 'number' && v === v ? `die ${z(v)}` : `\`${z(v)}\`` // die 7, aber `undefined` und `NaN`
  function blatt(warum) {
    const w = weiter(), kommt = `Heraus kommt ${nenne(lauf.wert)}.`; let h = '', p = '', q = ''
    if (modus === 'frage') { h = satz(A.frage); p = 'Lies den Code und kreuz eine Zahl an. Dann läuft das Band.' }
    else if (modus === 'tipp') { h = `Dein Tipp: ${esc(z(tipp.wert))}`; p = 'Das Band läuft. Schau zu, was jede Zeile tut.' }
    else if (modus === 'richtig') { h = `<span class="nurton">Stimmt. </span>${satz(kommt)}`; p = satz(A.a.merke); q = (w ? knopf('weiter', esc(w.t)) : '<b>Alle Abende geschafft. Such dir in deinem eigenen Code eine Zeile und lies sie laut vor.</b>') + knopf('andere', 'Mit anderen Zahlen', 'schlicht') }
    else if (modus === 'falsch') { h = `Nicht ganz. ${satz(kommt)}`; p = satz(tipp.warum); q = knopf('andere', 'Mit anderen Zahlen') + knopf('zeile', `Zeile ${tipp.zeile} ansehen`, 'schlicht') }
    else if (modus === 'gesehen') { h = satz(kommt); p = 'Jetzt kennst du die Lösung. Mit anderen Zahlen kannst du selbst tippen.'; q = knopf('andere', 'Mit anderen Zahlen') + (w ? knopf('weiter', esc(w.t), 'schlicht') : '') }
    else if (modus === 'aufnahme') { h = 'Überspiel den Code'; p = 'Die roten Stellen im Bild kannst du ändern: antippen, neuen Wert wählen, abspielen. Kaputt machen kannst du nichts.'; q = knopf('probe', 'Meine Fassung abspielen') + knopf('original', 'Original zurückholen', 'schlicht') }
    else if (modus === 'probelauf') { h = 'Deine eigene Fassung läuft'; p = 'Stimmt sie mit dem überein, was du erwartet hast?' }
    else if (modus === 'eigen') {
      if (lauf.halt) { h = 'Das hört nie auf'; p = 'Programmierer nennen das eine Endlosschleife: Die Bedingung in der Mitte stimmt immer. Der Rekorder zieht darum nach ein paar Runden den Stecker.' }
      else if (lauf.fehler) { h = 'Hier bleibt das Band stehen'; p = satz(lauf.fehler.text) }
      else { h = satz(kommt); p = satz(lauf.wert !== lauf.wert ? '`NaN` heißt „keine Zahl“. Mit `undefined` kann man nicht rechnen.' : `Im Original kommt ${nenne(A.lauf.wert)} heraus.`) }
      q = knopf('rec', 'Weiter ändern') + knopf('original', 'Original zurückholen', 'schlicht')
    }
    if (warum) p = satz(warum)
    el.text.innerHTML = `<h2 id="abendtitel" tabindex="-1">${h}</h2><p>${p}</p>`; el.pulte.innerHTML = q
    const eigen = ['aufnahme', 'probelauf', 'eigen'].includes(modus); el.stempel.classList.toggle('da', modus === 'richtig')
    if (eigen) { steller(); return }
    const fest = modus !== 'frage', offen = modus !== 'frage' && modus !== 'tipp'
    el.karten.className = 'karten' + (fest ? ' fest' : '')
    el.karten.innerHTML = A.karten.map((k, n) => `<button class="karte${z(k.wert).length > 3 ? ' lang' : ''}" data-n="${n}"${k === tipp ? ' data-tipp' : ''}${offen && k.richtig ? ' data-richtig' : ''}${modus === 'tipp' ? ' disabled' : ''}${offen ? ` aria-expanded="${!!warum && warum === grund(k)}"` : ''} aria-label="${esc(z(k.wert))}${k === tipp ? ', dein Tipp' : ''}${offen ? k.richtig ? ', richtig' : ', falsch, warum?' : ''}">${esc(z(k.wert))}${k === tipp ? KREUZ : ''}${offen && k.richtig ? RING : ''}</button>`).join('')
  }
  const grund = k => k.richtig ? A.a.merke : `Warum nicht ${k.wert === undefined ? '`undefined`' : k.wert}? ${k.warum}`
  function steller() {
    el.karten.className = 'steller'; const m = modus === 'aufnahme' ? marken[wahl] : null
    el.karten.innerHTML = !m ? '' : m.art === 'zahl' ? `<button data-dreh="-1" aria-label="Eins weniger">−</button><b aria-live="polite">${esc(m.wert)}</b><button data-dreh="1" aria-label="Eins mehr">+</button>`
      : (['+', '-', '*'].includes(m.wert) ? ['+', '-', '*'] : ['<', '<=', '>', '>=']).map(o => `<button data-op="${esc(o)}" aria-pressed="${o === m.wert}">${esc(o)}</button>`).join('')
  }
  function tippe(n) {
    const k = A.karten[n]; AK.ton.taste()
    if (modus !== 'frage') { const da = el.karten.children[n].getAttribute('aria-expanded') === 'true'; blatt(da ? undefined : grund(k)); el.karten.children[n].focus({ preventScroll: true }); return }
    tipp = k; modus = 'tipp'; blatt(); el.play.focus({ preventScroll: true }); if (x > 0) spule(() => spiele()); else spiele()
  }

  // ---------- Überspielen ----------
  function aufnahme() {
    AK.ton.taste(); if (modus === 'aufnahme') return original()
    modus = 'aufnahme'; tipp = null; halte(); motteWeg(); if (wahl < 0) wahl = AK.zerlege(text).findIndex(m => m.art === 'zahl')
    const los = () => { schreibeCode(); gezeigt = ''; blatt(); zeige(); wach() }; x > 0 ? spule(los) : los(); knoepfe()
  }
  // Steht die Zahl in haus[…], ist sie eine Stockwerknummer. Mehr als sechs Stockwerke passen nicht ins Bild.
  const istNummer = k => k > 1 && marken[k - 1].wert === '[' && marken[k - 2].art === 'name' && marken[k + 1] && marken[k + 1].wert === ']'
  function aendere(neu) {
    const m = marken[wahl]; if (!m || m.wert === neu) return
    text = text.slice(0, m.von) + neu + text.slice(m.bis); AK.ton.taste(); schreibeCode(); gezeigt = ''; zeige(); steller()
  }
  function probe() { lauf = AK.spiele(text, A.ziel); modus = 'probelauf'; einlegen(); blatt(); knoepfe(); spiele() }
  function original() { text = A.code; lauf = A.lauf; wahl = -1; modus = 'frage'; tipp = null; einlegen(); blatt(); knoepfe() }
  function knoepfe() { const r = ['aufnahme', 'probelauf', 'eigen'].includes(modus); el.rec.setAttribute('aria-pressed', r) }

  // ---------- Band und Abend wechseln ----------
  function einlegen() { halte(); spult = null; el.stoerung.removeAttribute('data-art'); x = i = zeit = 0; gezeigt = ''; schreibeCode(); felder(); motteWeg(); if (bild) bild.lade(A.b.id, lauf); zeige(); wach() }
  function lege(band, nr, satzNr) {
    const neu = !A || A.band !== band, erst = !A, k = schluessel(band, nr); if (satzNr === undefined) satzNr = stand.saetze[k] || 0
    A = AK.abend(band, nr, satzNr); stand.band = band; stand.nr = nr; stand.saetze[k] = A.satz; sichere()
    modus = 'frage'; tipp = null; wahl = -1; text = A.code; lauf = A.lauf
    if (neu) wechsle(erst)
    einlegen(); register(); blatt(); knoepfe(); fortschritt()
    try { history.replaceState(null, '', `#${A.b.id}-${nr + 1}`) } catch { /* in manchen Rahmen gesperrt */ }
  }
  function wechsle(erst) {
    const b = A.b; D.body.dataset.band = A.band
    el.bild.style.backgroundImage = `url(abendkurs/bilder/${ORT[A.band]}.webp)`
    el.fachtitel.textContent = el.ruecken1.textContent = el.ruecken3.textContent = el.etikett.textContent = b.titel; el.ruecken2.textContent = el.ruecken4.textContent = b.wort; el.etikett2.textContent = `Band ${A.band}: ${b.thema}`
    el.vorn.style.backgroundImage = `url(abendkurs/druck/${b.id}.webp)`
    el.hinten.innerHTML = `<span class="streifbild" style="background-image:url(abendkurs/bilder/${ORT[A.band]}-klein.webp)"></span><em>${esc(b.thema)}</em><span>${esc(b.wozu)}</span><ol>${b.abende.map((a, n) => `<li><b>${n + 1}</b>${esc(a.titel)}</li>`).join('')}</ol>`
    el.huelle.setAttribute('aria-pressed', 'false'); el.huelle.setAttribute('aria-label', `Kassette Band ${A.band}, ${b.titel}: umdrehen`)
    const e = b.echt; el.echttitel.textContent = e.titel.replace('Soul Watch', 'Soul\u00a0Watch')
    el.echttext.innerHTML = satz(e.text); el.echtdatei.textContent = `Soul Watch, Datei ${e.datei}`
    el.echtcode.innerHTML = e.zeilen.map(t => t.trim().startsWith('//') ? `<span class="bemerkung">${esc(t)}</span>` : esc(t).replace(/\b(let|if|for|return|const)\b/g, '<span class="thema">$1</span>')).join('\n')
    if (erst) return
    for (const [q, k] of [[el.dose, 'neu'], [el.klappe, 'rein']]) { q.classList.remove(k); void q.offsetWidth; q.classList.add(k) }
    AK.ton.band(); el.stoerung.removeAttribute('data-art'); void el.stoerung.offsetWidth; el.stoerung.dataset.art = 'band'; setTimeout(() => { if (el.stoerung.dataset.art === 'band') el.stoerung.removeAttribute('data-art') }, 460)
  }
  function register() {
    el.register.innerHTML = A.b.abende.map((a, n) => `<li><button data-nr="${n}" data-stand="${wieWeit(A.band, n)}"${n === A.nr ? ' aria-current="true"' : ''} aria-label="Abend ${n + 1}: ${esc(a.titel)}${wieWeit(A.band, n) === 2 ? ', geschafft' : ''}"><b>${n + 1}</b><span>${esc(a.titel)}</span></button></li>`).join('')
  }
  function fortschritt() {
    const n = alle(), g = geschafft(A.band); el.punkte.innerHTML = `<b>${n}</b> von ${ANZAHL}<span> Abenden geschafft</span>`
    if (!el.stapel.children.length) el.stapel.innerHTML = AK.kurs.map((b, k) => `<li data-band="${k}"><button data-k="${k}"><b>${k}</b><strong>${esc(b.titel)}</strong><span class="vier">${'<i></i>'.repeat(b.abende.length)}</span></button></li>`).join('')
    AK.kurs.forEach((b, k) => {
      const q = el.stapel.children[k].firstElementChild; q.setAttribute('aria-label', `Band ${k}: ${b.titel}, ${b.thema}, ${geschafft(k)} von ${b.abende.length} geschafft`)
      k === A.band ? q.setAttribute('aria-current', 'true') : q.removeAttribute('aria-current')
      q.querySelectorAll('i').forEach((p, m) => { p.dataset.stand = wieWeit(k, m) })
    })
    el.huelle.style.setProperty('--voll', g / 4 || .02); el.sticker.hidden = g < 4
    if (A) register()
    el.seiten.innerHTML = AK.kurs.map((b, k) => `<section><h3>${k}. ${esc(b.titel)} <code>${esc(b.wort)}</code></h3><ol>${b.abende.map((a, m) => { const w = wieWeit(k, m); return `<li><button data-k="${k}" data-nr="${m}" data-stand="${w}">${esc(a.titel)}</button>${w === 2 ? `<p>${satz(a.merke)}</p>` : ''}</li>` }).join('')}</ol></section>`).join('') + '<p class="katze">Auf jedem Band sitzt übrigens dieselbe Katze. Hast du sie gefunden?</p>'
  }
  function imBild() { const r = el.schirm.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * .5) el.schirm.scrollIntoView({ block: 'start', behavior: ruhig.matches ? 'auto' : 'smooth' }) }

  // ---------- Bildtakt: läuft nur, wenn man das Bild sieht ----------
  const PAUSE = 25000 // so lange bewegt sich das Bild ohne Bedienung noch, dann schont es den Akku
  let laufend = 0, vorher = 0, gemalt = 0, regung = 0, traege = 0, stau = 0, lahm = false, scharf = true
  const malt = () => sichtbar && !D.hidden
  function wach() { regung = performance.now(); if (!laufend && malt()) { vorher = performance.now(); laufend = requestAnimationFrame(takt) } }
  function takt(t) {
    laufend = 0; const weg = t - vorher, dt = klemm(weg, 0, 250), regt = laeuft || spult || Math.abs(will - neugier) > .01
    if (regt) regung = t
    if (!regt && t - gemalt < 30) { laufend = requestAnimationFrame(takt); return }
    // Langsame Geräte: in Bewegung gröber zeichnen, im Stand wieder scharf und ohne Leerlauf-Bewegung.
    // Kommt das Bild schon im Leerlauf nicht nach, hört er nach etwa einer Sekunde auf. Sonst hingen die Knöpfe hinterher.
    if (laeuft && bild) { traege = traege * .95 + weg * .05; if (traege > (guete > .5 ? 30 : 80) && guete > .25) { guete -= .25; traege = 17; lahm = true; scharf = true } }
    else if (bild && !regt && !lahm) { stau = Math.max(0, stau + klemm(weg - 45, -15, 200)); if (stau > 500) lahm = true }
    if (bild && scharf === (lahm && !!regt)) { scharf = !scharf; masse() }
    vorher = t; gemalt = t; if (!ruhig.matches) uhr += dt / 1000
    neugier += (will - neugier) * Math.min(1, dt / 130); vor(dt); zeige(); male()
    if (malt() && (regt || laeuft || spult || !(ruhig.matches || lahm || t - regung > PAUSE))) laufend = requestAnimationFrame(takt)
  }
  function male() {
    if (!bild) return
    const n = lauf.band.length; bild.mal(ruhig.matches && laeuft && x < n ? Math.floor(x) + .9999 : x, uhr, neugier)
  }
  function masse() { if (!bild) return; const r = el.scheibe.getBoundingClientRect(), d = Math.max(Math.min(1, devicePixelRatio || 1) * (scharf || guete > .25 ? .7 : .45), Math.min(2, devicePixelRatio || 1) * (scharf ? 1 : guete)), k = Math.min(1, 1900 / (r.width * d || 1)); bild.groesse(Math.max(2, Math.round(r.width * d * k)), Math.max(2, Math.round(r.height * d * k))) }

  // ---------- Bedienung ----------
  el.play.onclick = () => { AK.ton.taste(); laeuft ? (halte(), wach()) : spiele() }
  el.spulen.onclick = () => { AK.ton.taste(); spule() }
  el.vor.onclick = () => { AK.ton.taste(); if (modus === 'aufnahme') return probe(); schrittVor() }
  el.zurueck.onclick = () => { AK.ton.taste(); schrittZurueck() }
  el.rec.onclick = aufnahme
  el.ton.onclick = () => { stand.ton = !stand.ton; AK.ton.schalte(stand.ton); if (stand.ton && laeuft) AK.ton.motor(true); el.ton.setAttribute('aria-pressed', stand.ton); sichere() }
  el.scheibe.onclick = () => el.play.click()
  el.scheibe.onpointerenter = e => { if (e.pointerType === 'mouse') { will = 1; wach() } }
  el.scheibe.onpointerleave = () => { will = 0; wach() }
  el.regler.oninput = () => { if (modus === 'aufnahme') return; halte(); spult = null; setze(+el.regler.value); wach(); if (!malt()) zeige() }
  el.regler.onchange = () => { if (x >= lauf.band.length && ['frage', 'tipp', 'probelauf'].includes(modus)) ende() }
  el.regler.onkeydown = e => { if (/^Arrow/.test(e.key)) { e.preventDefault(); /Right|Up/.test(e.key) ? schrittVor() : schrittZurueck() } else if (e.key === 'Home') { e.preventDefault(); spule() } }
  el.karten.onclick = e => {
    const k = e.target.closest('button'); if (!k || k.disabled) return
    if (k.dataset.n) return tippe(+k.dataset.n)
    const m = marken[wahl]; if (!m) return
    if (k.dataset.dreh) { aendere(String(klemm(+m.wert + +k.dataset.dreh, 0, istNummer(wahl) ? 5 : 99))); el.karten.querySelector(`[data-dreh="${k.dataset.dreh}"]`).focus({ preventScroll: true }) } else { const o = k.dataset.op; aendere(o); [...el.karten.children].find(q => q.dataset.op === o).focus({ preventScroll: true }) }
  }
  el.code.onclick = e => { const k = e.target.closest('.stelle'); if (!k) return; wahl = +k.dataset.k; AK.ton.taste(); schreibeCode(); gezeigt = ''; zeige(); steller(); const q = el.code.querySelector(`[data-k="${wahl}"]`); if (q) q.focus({ preventScroll: true }) }
  el.pulte.onclick = e => {
    const k = e.target.closest('button'); if (!k) return; AK.ton.taste(); const was = k.dataset.was, w = weiter()
    if (was === 'weiter' && w) w.f()
    else if (was === 'andere') lege(A.band, A.nr, (A.satz + 1) % A.a.zahlen.length)
    else if (was === 'zeile') { const j = lauf.band.findIndex(s => s.zeile === tipp.zeile); spulNach(Math.max(0, j), 700, () => { spiele(j) }); return }
    else if (was === 'probe') return probe()
    else if (was === 'original') original()
    else if (was === 'rec') { modus = 'eigen'; return aufnahme() }
    const h = D.getElementById('abendtitel'); if (h) h.focus({ preventScroll: true })
    imBild()
  }
  el.register.onclick = e => { const k = e.target.closest('button'); if (k) { AK.ton.taste(); lege(A.band, +k.dataset.nr); const q = el.register.querySelector('[aria-current]'); if (q) q.focus({ preventScroll: true }) } }
  el.stapel.onclick = e => {
    const k = e.target.closest('button'); if (!k) return; const b = +k.dataset.k; if (b === A.band) return imBild()
    const offen = AK.kurs[b].abende.findIndex((a, n) => wieWeit(b, n) < 2); lege(b, Math.max(0, offen)); imBild()
  }
  el.seiten.onclick = e => { const k = e.target.closest('button'); if (k) { lege(+k.dataset.k, +k.dataset.nr); D.getElementById('abendtitel').focus({ preventScroll: true }); imBild() } }
  el.huelle.onclick = () => { AK.ton.taste(); el.huelle.setAttribute('aria-pressed', el.huelle.getAttribute('aria-pressed') !== 'true') }
  el.huelle.onpointermove = e => { const r = el.huelle.getBoundingClientRect(); el.huelle.style.setProperty('--schwenk', `${((e.clientX - r.left) / r.width - .5) * 34}deg`); el.huelle.style.setProperty('--kipp', `${(.5 - (e.clientY - r.top) / r.height) * 18}deg`) }
  let sicher = 0
  el.vergessen.onclick = () => {
    if (!sicher) { el.vergessen.textContent = 'Wirklich alles löschen?'; sicher = setTimeout(() => { sicher = 0; el.vergessen.textContent = 'Fortschritt löschen' }, 4000); return }
    clearTimeout(sicher); sicher = 0; stand.abende = {}; stand.saetze = {}; sichere(); el.vergessen.textContent = 'Fortschritt gelöscht'; lege(0, 0, 0)
  }
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return
    if (e.key === ' ' && !e.target.closest('button,a')) { e.preventDefault(); el.play.click() }
    else if (e.key === 'ArrowRight' && !e.repeat) schrittVor()
    else if (e.key === 'ArrowLeft' && !e.repeat) schrittZurueck()
  })
  addEventListener('hashchange', () => { const h = ausAdresse(); if (h && (h[0] !== A.band || h[1] !== A.nr)) lege(...h) })
  D.addEventListener('visibilitychange', () => { if (D.hidden) { AK.ton.motor(false); AK.ton.spulen(false) } else { if (laeuft) AK.ton.motor(true); wach() } })
  function ausAdresse() { const m = /^#([a-z]+)-([1-4])$/.exec(location.hash); if (!m) return null; const b = AK.kurs.findIndex(k => k.id === m[1]); return b < 0 ? null : [b, m[2] - 1] }

  // ---------- Los ----------
  lade(); lege(...(ausAdresse() || [stand.band, stand.nr])); el.ton.setAttribute('aria-pressed', stand.ton)
  if (stand.ton) addEventListener('pointerdown', () => AK.ton.schalte(true), { once: true })
  // Wird die Seite neu veröffentlicht, während sie jemand offen hat, geht es an derselben Stelle weiter.
  const merke = () => ({ band: A.band, nr: A.nr, satz: A.satz, modus, text, wahl, x, tipp: A.karten.indexOf(tipp) })
  function wieder(d) {
    if (!d || !AK.kurs[d.band] || !AK.kurs[d.band].abende[d.nr] || typeof d.text !== 'string') return
    lege(d.band, d.nr, d.satz | 0); const eigen = ['aufnahme', 'probelauf', 'eigen'].includes(d.modus)
    if (eigen) { text = d.text; wahl = d.wahl | 0; if (d.modus !== 'aufnahme') lauf = AK.spiele(text, A.ziel) } else tipp = A.karten[d.tipp] || null
    modus = !eigen && d.modus !== 'frage' && d.modus !== 'gesehen' && !tipp ? 'frage' : d.modus
    einlegen(); if (modus !== 'aufnahme') setze(+d.x || 0); gezeigt = ''; blatt(); knoepfe(); zeige(); if (modus === 'falsch') motte(tipp.zeile); wach()
  }
  const heiss = globalThis.claude && globalThis.claude.hot
  if (heiss) { if (heiss.snapshot) heiss.snapshot(merke); heiss.ready ? heiss.ready(wieder) : wieder(heiss.data) }
  new IntersectionObserver(l => { sichtbar = l[l.length - 1].isIntersecting; if (laeuft) AK.ton.motor(sichtbar); wach() }).observe(el.scheibe)
  new ResizeObserver(() => { masse(); gezeigt = ''; zeige(); male(); if (!el.motte.hidden && tipp) motte.call(null, tipp.zeile) }).observe(el.scheibe)
  const schriften = D.fonts ? Promise.all(['800 40px "Barlow Condensed"', '700 40px "Sometype Mono"'].map(f => D.fonts.load(f))).catch(() => {}) : Promise.resolve()
  // Erst die Seite zeigen, dann die 3D-Bühne aufbauen: Das dauert auf langsamen Geräten einen Moment.
  schriften.then(() => new Promise(f => requestAnimationFrame(() => setTimeout(f)))).then(() => {
    try { bild = AK.buehne(el.buehne) } catch (e) { console.warn('3D nicht verfügbar', e) }
    if (bild) { masse(); bild.lade(A.b.id, lauf); bild.onzurueck = () => { male(); wach() } } else { el.flach.hidden = false; el.buehne.hidden = true; el.flach.innerHTML = '&nbsp;' }
    gezeigt = ''; zeige(); male(); wach(); D.documentElement.dataset.bereit = '1'
  })
  const spaeter = globalThis.requestIdleCallback || (f => setTimeout(f, 1200))
  spaeter(() => AK.kurs.forEach((b, k) => { for (const u of [`bilder/${ORT[k]}.webp`, `druck/${b.id}.webp`]) new Image().src = `abendkurs/${u}` }))
  AK.pruef = () => ({ x, i, laeuft, modus, band: A.band, nr: A.nr, satz: A.satz, text, wert: lauf.wert, schritte: lauf.band.length, spult: !!spult, bild: !!bild }) // für die Tests
})()
