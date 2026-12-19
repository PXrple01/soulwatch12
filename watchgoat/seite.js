// WatchGoat · Seite: Regal mit zehn Bändern, Hülle, Kulisse, Modell (je drei Ausgaben A/B/C) und Folgenliste.
// Der Fortschritt kommt aus Soul Watch (gleiche Adresse, gleicher Browser) und wird nur gelesen, nie geschrieben.
'use strict'
;(() => {
  const $ = q => document.querySelector(q)
  const $$ = q => [...document.querySelectorAll(q)]
  const SERIEN = window.WG_SERIEN, FOLGEN = window.WG_FOLGEN, ABC = 'ABC'
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const WHO = { jos: 'Josefine', joh: 'Johann', both: 'Zusammen' }
  const KEYS = { anime: 'anime-watchlist-v3', serie: 'serie-watchlist-v1', film: 'film-watchlist-v1' }
  const CLOUD = { url: 'https://inqhfkoxmftyellmrxop.supabase.co', key: 'sb_publishable_Vet09NDckUvBVAZmyJ0CbQ_GhQn3fvX' }
  const TMDB = 'https://image.tmdb.org/t/p/'
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

  // ---------- Soul-Watch-Stand lesen ----------
  const ls = k => { try { return localStorage.getItem(k) } catch (e) { return null } }
  let cloud = null // Abschnitte aus der Cloud (nur gelesen)
  function soul(bereich) {
    if (cloud && cloud[bereich]) return { S: cloud[bereich], von: 'cloud' }
    try { const S = JSON.parse(ls(KEYS[bereich]) || 'null'); return S && S.lists ? { S, von: 'geraet' } : null } catch (e) { return null }
  }
  const hasSoul = () => Object.keys(KEYS).some(k => soul(k))
  async function cloudLesen() {
    const code = ls('wl-code')
    if (!code || !CLOUD.key || CLOUD.key.startsWith('__')) return
    try {
      const h = { 'Content-Type': 'application/json', apikey: CLOUD.key }
      if (!CLOUD.key.startsWith('sb_')) h.Authorization = 'Bearer ' + CLOUD.key
      const r = await fetch(CLOUD.url + '/rest/v1/rpc/wl_get', { method: 'POST', headers: h, body: JSON.stringify({ p_code: code }) })
      if (!r.ok) return
      const rows = await r.json(), c = {}
      for (const x of rows || []) if (KEYS[x.section] && x.data && x.data.lists) c[x.section] = x.data
      if (Object.keys(c).length) { cloud = c; zeigen() }
    } catch (e) { /* ohne Netz bleibt der Stand dieses Geräts */ }
  }

  // ---------- Daten je Band ----------
  const DATA = new Map()
  for (const [i, s] of SERIEN.entries()) {
    const F = FOLGEN[s.id] || FOLGEN[s.soul]
    const eps = []
    F.staffeln.forEach(([name, y, list], si) => list.forEach(([t, d], ei) => eps.push({ n: eps.length + 1, s: si + 1, e: ei + 1, t, d, staffel: name, y })))
    DATA.set(s.id, { s, F, eps, band: String(i + 1).padStart(2, '0'), multi: F.staffeln.length > 1, wort: s.wort || 'Folge' })
  }

  function stand(D, who) {
    const src = soul(D.s.bereich)
    if (!src) return null
    const S = src.S, L = (S.lists || {})[who] || {}
    const gesehen = id => (L.done || []).some(d => d && d.id === id) || !!(L.seen || {})[id]
    const aufListe = id => (L.list || []).includes(id)
    if (D.s.bereich === 'film') {
      const ids = D.F.ids, k = ids.findIndex(id => !gesehen(id))
      return { von: src.von, fertig: k < 0, next: k < 0 ? null : k + 1, seen: ids.filter(gesehen).length, liste: ids.some(aufListe) }
    }
    const id = D.s.soul
    if (gesehen(id)) return { von: src.von, fertig: true, next: null, seen: D.eps.length, liste: false }
    const prog = ((S.prog || {})[who] || {})[id] || 0, ep = ((S.ep || {})[who] || {})[id] || {}
    let seen = 0
    for (let s = 1; s <= D.F.staffeln.length; s++) {
      const c = D.F.staffeln[s - 1][2].length, k = prog >= s ? c : Math.min(ep[s] || 0, c)
      if (k < c) { const x = D.eps.find(e => e.s === s && e.e === k + 1); return { von: src.von, fertig: false, next: x.n, seen: seen + k, liste: aufListe(id) } }
      seen += c
    }
    return { von: src.von, fertig: true, next: null, seen, liste: aufListe(id) }
  }

  // ---------- Wortmarke als SVG ----------
  const measure = document.createElement('canvas').getContext('2d')
  function marke(s) {
    const m = s.marke, serif = m.schrift === 'serif', W = 640
    const fam = serif ? 'Georgia, "Times New Roman", serif' : 'Barlow, "Barlow Condensed", Impact, sans-serif'
    const fs = serif ? (m.zeilen.length > 1 ? 96 : 118) : (m.zeilen.length > 1 ? 118 : 150)
    const lh = fs * (serif ? .98 : .88), sp = m.sperrung || 0, id = 'g' + s.id
    let y = m.oben ? 54 : 8, body = ''
    const top = m.oben ? `<text x="${W / 2}" y="34" text-anchor="middle" font-family="${esc(fam)}" font-weight="700" font-size="26" letter-spacing="6" fill="${m.fill[0]}" stroke="${m.kante}" stroke-width="6" paint-order="stroke fill">${esc(m.oben)}</text>
      <path d="M40 26H${W / 2 - 18 - m.oben.length * 9}M${W / 2 + 18 + m.oben.length * 9} 26H${W - 40}" stroke="${m.akzent}" stroke-width="4" stroke-linecap="round"/>` : ''
    for (const z of m.zeilen) {
      y += lh
      measure.font = `${serif ? 'bold' : 800} ${fs}px ${fam}`
      let tile = '', text = z, x0 = 0
      const k = (m.kacheln || []).find(([sym]) => z.toUpperCase().startsWith(sym.toUpperCase()))
      if (k) {
        const ts = fs * .98
        tile = `<g transform="translate(0 ${y - ts * .86})"><rect width="${ts}" height="${ts}" fill="${m.akzent}" stroke="${m.fill[0]}" stroke-width="4"/>
          <text x="9" y="30" font-family="${esc(fam)}" font-weight="800" font-size="26" fill="${m.fill[0]}">${k[1]}</text>
          <text x="${ts / 2}" y="${ts * .8}" text-anchor="middle" font-family="${esc(fam)}" font-weight="800" font-size="${ts * .72}" fill="${m.fill[0]}">${esc(k[0])}</text></g>`
        text = z.slice(k[0].length).toLowerCase(); x0 = ts + 10
      }
      const nat = measure.measureText(text).width + sp * text.length
      const avail = W - x0 - 8, len = nat > avail ? ` textLength="${avail}" lengthAdjust="spacingAndGlyphs"` : ''
      const anchor = k ? `x="${x0}" text-anchor="start"` : `x="${W / 2}" text-anchor="middle"`
      const base = `${anchor} y="${y}" font-family="${esc(fam)}" font-weight="${serif ? 'bold' : 800}" font-size="${fs}" letter-spacing="${sp}"${len}`
      if (m.versatz) body += `<text ${base} transform="translate(7 6)" fill="${m.versatz}">${esc(text)}</text>`
      body += m.hohl
        ? `<text ${base} fill="none" stroke="${m.kante}" stroke-width="5">${esc(text)}</text>`
        : `<text ${base} fill="url(#${id})" stroke="${m.kante}" stroke-width="12" paint-order="stroke fill" stroke-linejoin="round">${esc(text)}</text>`
      body = tile + body
    }
    y += 22
    const under = m.hohl ? `<path d="M60 ${y - 6}H${W - 60}M90 ${m.oben ? 50 : 4}H${W - 90}" stroke="${m.akzent}" stroke-width="5"/>`
      : `<path d="M${W * .18} ${y - 6}L${W * .82} ${y - 12}L${W * .8} ${y - 2}L${W * .2} ${y + 2}Z" fill="${m.akzent}"/>`
    return `<svg viewBox="0 0 ${W} ${y + 8}" role="img" aria-label="${esc(s.titel + (s.zusatz ? ' ' + s.zusatz : ''))}">
      <defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop stop-color="${m.fill[0]}"/><stop offset=".55" stop-color="${m.fill[0]}"/><stop offset="1" stop-color="${m.fill[1]}"/></linearGradient></defs>
      ${top}${body}${under}</svg>`
  }

  // ---------- Regal ----------
  const rack = $('#rack')
  for (const [id, D] of DATA) {
    const b = document.createElement('button')
    b.className = 'tape'
    b.dataset.id = id
    for (const k in D.s.farben) b.style.setProperty('--' + k, D.s.farben[k])
    const r = (D.s.ruecken || D.s.titel).toUpperCase()
    b.innerHTML = `<b>VHS</b><strong style="font-size:${Math.min(17, 134 / (r.length * .6)).toFixed(1)}px">${esc(r)}</strong><i>WG–${D.band}</i>`
    b.setAttribute('aria-label', `Band ${D.band}: ${D.s.titel}${D.s.zusatz ? ' ' + D.s.zusatz : ''}`)
    b.onclick = () => { location.hash = id + '/' + (wahl.get(id) || D.s.regie) }
    rack.insertBefore(b, rack.querySelector('.schild'))
  }

  // ---------- Zustand ----------
  const object = $('#object'), pin = $('#peek'), flat = $('#flat'), stage = $('.panorama'), select = $('#number')
  let D = null, model = null, episode = 1, hold = false, hover = false, key = false, touch = false, combo = 'AAA', laden = 0
  const wahl = new Map(), views = new Map() // gewählte Kombination je Band, aufgebaute Modelle des aktuellen Bands
  let who = ls('wl-user'); if (!WHO[who]) who = 'both'
  try { const w = sessionStorage.getItem('watchgoat-who'); if (WHO[w]) who = w } catch (e) {}

  function lines(s) { return s.marke.kacheln ? [s.titel.toUpperCase()] : s.marke.zeilen }
  function ep() { return D.eps[episode - 1] }
  function info() { const x = ep(); return { e: x.e, s: x.s, n: x.n, multi: D.multi, wort: D.wort.toUpperCase(), total: D.eps.length } }
  function label(x) { return D.multi ? `S${x.s} · ${D.wort} ${x.e}` : `${D.wort} ${x.e}` }

  function setup(id) {
    D = DATA.get(id) || DATA.values().next().value
    const s = D.s, slot = $('.slot')
    try { sessionStorage.setItem('watchgoat-band', s.id) } catch (e) {}
    for (const k in s.farben) { slot.style.setProperty('--' + k, s.farben[k]); stage.style.setProperty('--' + k, s.farben[k]); document.body.style.setProperty('--' + k, s.farben[k]) }
    const L = lines(s), longest = Math.max(...L.map(z => z.length))
    slot.style.setProperty('--tsize', Math.min(3.1, 20 / longest).toFixed(2) + 'em')
    const words = (s.titel + ' ' + (s.zusatz || '')).trim().split(/\s+/), lw = Math.max(...words.map(w => w.length))
    slot.style.setProperty('--vsize', Math.min(10, 205 / lw).toFixed(1) + 'cqw')
    slot.style.setProperty('--lsize', Math.min(8, 150 / Math.max(...s.titel.split(' ').map(w => w.length))).toFixed(1) + 'cqw')
    slot.style.setProperty('--ssize', s.titel.length > 14 ? '1.3em' : '1.72em')
    $('.coverTitle').innerHTML = L.map(z => `<span>${esc(z)}</span>`).join('')
    $$('.vol').forEach(e => e.textContent = 'VOL. ' + D.band)
    $('.kana').textContent = s.kana
    $('.land').textContent = { JP: 'JAPAN', US: 'USA', DE: 'GERMANY', NZ: 'NEW ZEALAND' }[s.land] || s.land
    $('.year').textContent = D.F.y
    $('.versoMeta').textContent = `${s.genre}　/　${s.land}　/　${D.F.y}`
    $('.versoTitle').textContent = s.titel + (s.zusatz ? ' ' + s.zusatz : '')
    $$('.spineTitle').forEach(e => e.textContent = s.titel)
    $$('.spine .code').forEach(e => e.textContent = 'WG–' + D.band)
    $('.tapeTop').textContent = 'WATCHGOAT　▶　' + D.F.y
    $('.tapeTitle').textContent = s.titel
    // Kopf
    $('#band').textContent = D.band
    $('#crumb').textContent = s.titel
    document.title = s.titel + ' · WatchGoat'
    const art = { anime: 'Anime', serie: 'Serie', film: 'Filmreihe' }[s.bereich]
    $('#meta').textContent = `${art}　/　${D.F.y}　/　${s.studio}　/　${D.eps.length} ${D.wort === 'Teil' ? 'Teile' : 'Folgen'}${D.multi ? ' in ' + D.F.staffeln.length + ' Staffeln' : ''}`
    $('#title').innerHTML = esc(s.titel) + (s.zusatz ? ` <em>${esc(s.zusatz)}</em>` : '')
    $('#about').textContent = D.F.text
    $('#numlabel').textContent = D.wort
    for (const t of $$('.tape')) t.setAttribute('aria-current', String(t.dataset.id === s.id))
    $('#signature').innerHTML = marke(s) + `<small lang="ja">${esc(s.kana)}</small>`
    // Auswahlknöpfe je Ausgabe (Namen gehören zum Band)
    const namen = [s.huellen.map(h => h[0]), s.banner.map(b => b[0]), s.modelle.map(m => m[0].replace(/^(Der|Die|Das) /, ''))]
    for (const row of $$('.choices')) {
      const index = +row.dataset.choose
      row.setAttribute('role', 'group')
      row.setAttribute('aria-label', row.querySelector('h2').textContent.trim())
      for (const old of row.querySelectorAll('button')) old.remove()
      namen[index].forEach((name, i) => {
        const btn = document.createElement('button')
        btn.dataset.part = ABC[i]
        btn.title = name
        btn.setAttribute('aria-label', ABC[i] + ' · ' + name)
        btn.innerHTML = '<b>' + ABC[i] + '</b><span>' + esc(name) + '</span>'
        btn.onclick = () => go(s.id, combo.slice(0, index) + ABC[i] + combo.slice(index + 1))
        row.append(btn)
      })
    }
    // Modelle des vorigen Bands abbauen
    for (const v of views.values()) { v.model?.destroy(); v.canvas.remove() }
    views.clear(); model = null; combo = ''
    hold = hover = key = false
    // Folgenauswahl
    select.innerHTML = ''
    D.F.staffeln.forEach(([name, y], si) => {
      const g = document.createElement('optgroup')
      g.label = D.multi ? name + ' (' + y + ')' : name
      for (const x of D.eps.filter(e => e.s === si + 1)) g.append(new Option(`${x.e} · ${x.t || D.wort + ' ' + x.e}`, x.n))
      select.append(g)
    })
    renderList()
  }

  // Modell-Skript erst laden, wenn es gebraucht wird
  const geladen = new Map()
  function skript(key) {
    if (window.AL && AL.models[key]) return Promise.resolve(AL.models[key])
    if (!geladen.has(key)) geladen.set(key, new Promise(res => {
      const el = document.createElement('script')
      el.src = `watchgoat/modelle/${key}.js`
      el.onload = () => res(window.AL && AL.models[key] || null)
      el.onerror = () => res(null)
      document.head.append(el)
    }))
    return geladen.get(key)
  }
  function teil(i) { return combo[i].toLowerCase() }
  function m() { return D.s.modelle[ABC.indexOf(combo[2])] }

  // Kombination anwenden (Hülle, Banner, Modell)
  function choose(next) {
    const s = D.s, [cover, place, obj] = next, switched = combo[2] !== obj, changedCover = combo[0] !== cover
    combo = next
    wahl.set(s.id, next)
    $('.code').textContent = [...combo].join(' + ')
    for (const btn of $$('[data-set]')) btn.setAttribute('aria-pressed', String(btn.dataset.set === 'regie' ? next === s.regie : next === btn.dataset.set))
    for (const btn of $$('[data-part]')) btn.setAttribute('aria-pressed', String(btn.dataset.part === next[btn.parentElement.dataset.choose]))
    const slot = $('.slot')
    slot.dataset.art = cover
    // Poster von TMDB; darunter die gezeichnete Ersatzhülle, falls das Bild nicht lädt
    const ersatz = new URL(`watchgoat/huellen/${s.id}-a.svg`, location.href).href
    slot.style.setProperty('--cover', `url("${TMDB}w500${s.huellen[ABC.indexOf(cover)][1]}"), url("${ersatz}")`)
    if (changedCover) turn(false)
    stage.dataset.place = place
    stage.dataset.object = obj
    const [, alt, bild] = s.banner[ABC.indexOf(place)]
    $('#scene').hidden = false
    $('#scene').src = TMDB + 'w1280' + bild
    $('#zoom').href = TMDB + 'original' + bild
    $('#scene').alt = alt
    if (switched) {
      model?.setOpen(false, true)
      hover = key = hold = false
      const [titel, , handlung] = m()
      $('#name').textContent = titel
      $('#action').textContent = handlung
      for (const v of views.values()) v.canvas.hidden = true
      model = null
      const k = s.id + '-' + teil(2), nr = ++laden
      if (views.has(k)) zeige(views.get(k))
      else skript(k).then(def => {
        if (nr !== laden || D.s.id !== s.id) return // inzwischen etwas anderes gewählt
        const canvas = document.createElement('canvas')
        canvas.setAttribute('aria-hidden', 'true')
        object.append(canvas)
        let mod = null
        try { mod = def ? AL.mount(canvas, def) : null } catch (e) { console.error(e) }
        const v = { canvas, model: mod }
        views.set(k, v)
        zeige(v)
      })
    }
    display()
  }
  function zeige(v) {
    v.canvas.hidden = !v.model
    model = v.model
    model?.setEpisode(episode, info())
    display()
  }

  // Stand anzeigen und die nächste Folge wählen
  function zeigen(neu) {
    if (!D) return
    const has = hasSoul()
    $('#who').hidden = !has
    for (const b of $$('[data-who]')) b.setAttribute('aria-pressed', String(b.dataset.who === who))
    const st = stand(D, who), wort = D.wort, el = $('#stand')
    let next = 1
    if (!st) el.innerHTML = has ? 'In Soul Watch ist dieser Titel noch nicht angefangen. Es geht mit ' + wort + ' 1 los.'
      : 'Auf diesem Gerät gibt es noch keinen Soul-Watch-Stand. Wähle die ' + wort + ' unten selbst.'
    else {
      const wem = who === 'both' ? 'Zusammen' : WHO[who], quelle = st.von === 'cloud' ? ' (aus eurer Soul-Watch-Cloud)' : ''
      if (st.fertig) el.innerHTML = `<b>${esc(wem)}:</b> alles gesehen${quelle}. Zum Wiedersehen eine ${wort} wählen.`
      else if (!st.seen) el.innerHTML = `<b>${esc(wem)}:</b> noch nicht angefangen${st.liste ? ', steht auf der Watchlist' : ''}${quelle}. Es geht mit ${wort} 1 los.`
      else { const x = D.eps[st.next - 1]; next = st.next; el.innerHTML = `<b>${esc(wem)}:</b> ${st.seen} von ${D.eps.length} gesehen${quelle}. Als Nächstes <b>${esc(label(x))}</b>${x.t ? ' · „' + esc(x.t) + '“' : ''}.` }
    }
    for (const row of $$('#rows div[id]')) row.classList.toggle('seen', !!st && !st.fertig && +row.dataset.n < next || !!st && st.fertig)
    if (neu || !zeigen.manuell) { episode = next; select.value = String(episode); setEpisode() }
  }

  function display() {
    const show = hold || hover || key
    object.setAttribute('aria-expanded', String(show))
    const [titel, verb] = m(), wartet = !views.has(D.s.id + '-' + teil(2))
    object.setAttribute('aria-label', show ? `Zu ${label(ep())} springen` : `${verb} · ${titel}`)
    pin.setAttribute('aria-pressed', String(hold))
    pin.textContent = hold ? 'Schließen' : show ? 'Offen halten' : verb
    model?.setOpen(show)
    flat.hidden = !!model || wartet
    flat.textContent = show ? label(ep()).toUpperCase() : titel + ' +'
    $('#hint').textContent = wartet ? 'Das Modell wird geladen …' : !model ? 'WebGL2 fehlt hier. Die Textvorschau führt ebenfalls zur ' + D.wort + '.'
      : (touch || matchMedia('(hover: none)').matches)
        ? (show ? 'Modell noch einmal antippen, um zur ' + D.wort + ' zu springen.' : 'Antippen, um die ' + D.wort + ' zu entdecken.')
        : (show ? 'Auf das Modell klicken, um zur ' + D.wort + ' zu springen.' : 'Maus über das Modell bewegen, zum Springen anklicken.')
  }
  function turn(rear) {
    $('.poster').setAttribute('aria-pressed', String(rear))
    $('.flip span').textContent = rear ? 'Vorderseite ansehen' : 'Rückseite ansehen'
  }
  $('.flip').onclick = $('.poster').onclick = () => turn($('.poster').getAttribute('aria-pressed') !== 'true')

  function setEpisode() {
    episode = Number(select.value) || 1
    const x = ep()
    $('.versoEp').textContent = label(x)
    $('.tapeEp').textContent = label(x)
    $('.backTitle').textContent = x.t || (D.wort + ' ' + x.e)
    $('.backStats').textContent = (D.multi ? x.staffel + ' · ' : '') + x.n + ' / ' + D.eps.length + (x.d ? '　' + x.d.slice(0, 4) : '')
    const ratio = (x.n - 1) / D.eps.length
    $$('.reel').forEach((el, i) => el.style.setProperty('--radius', Math.sqrt(.13 + .87 * (i ? ratio : 1 - ratio))))
    $('#rows [aria-current]')?.removeAttribute('aria-current')
    $('#ep-' + x.n)?.setAttribute('aria-current', 'true')
    model?.setEpisode(x.n, info())
    display()
  }
  function scroll(el) {
    el.focus({ preventScroll: true })
    el.scrollIntoView({ block: 'center', behavior: reduced.matches ? 'instant' : 'smooth' })
  }
  function renderList() {
    const rows = $('#rows')
    rows.innerHTML = ''
    $('#listhead').textContent = `${D.eps.length} ${D.wort === 'Teil' ? 'Teile' : 'Folgen'}　/　${D.F.staffeln.length} ${D.F.staffeln.length === 1 ? 'Block' : 'Staffeln'}`
    $('#list').textContent = 'Alle ' + (D.wort === 'Teil' ? 'Teile' : 'Folgen') + ' ↓'
    for (const x of D.eps) {
      if (x.e === 1) { const h = document.createElement('h3'); h.textContent = x.staffel + (D.multi ? ' · ' + x.y : ''); rows.append(h) }
      const row = document.createElement('div')
      row.tabIndex = -1; row.id = 'ep-' + x.n; row.dataset.n = x.n
      row.innerHTML = `<b>${x.n}</b><strong><small>${esc(D.multi ? 'Staffel ' + x.s + ' · ' + D.wort + ' ' + x.e : D.wort + ' ' + x.e)}</small>${esc(x.t || D.wort + ' ' + x.e)}</strong><em>${x.d ? esc(x.d.length > 4 ? x.d.split('-').reverse().join('.') : x.d) : ''}</em>`
      rows.append(row)
    }
  }
  function jump() {
    $('#result').hidden = false
    scroll($('#ep-' + episode))
  }
  $('#list').onclick = jump
  $('#scene').onerror = () => { $('#scene').hidden = true } // ohne Netz bleibt die Bühne einfarbig
  object.onpointerenter = e => { touch = e.pointerType === 'touch'; hover = !touch; display() }
  object.onpointerleave = () => { hover = false; display() }
  object.onfocus = () => { key = !touch && object.matches(':focus-visible'); display() }
  object.onblur = () => { key = false; display() }
  object.onkeydown = e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault(); key = hover = false; hold = e.key === 'ArrowRight'; display()
  }
  object.onclick = e => {
    if ((e.pointerType === 'touch' || touch && e.detail) && !hold) { hold = true; display() }
    else jump()
  }
  pin.onclick = () => { hold = !hold; display() }
  select.onchange = () => { zeigen.manuell = true; setEpisode() }
  $('#back').onclick = () => { scroll(pin); $('#result').hidden = true }
  for (const b of $$('[data-who]')) b.onclick = () => {
    who = b.dataset.who
    try { sessionStorage.setItem('watchgoat-who', who) } catch (e) {}
    zeigen.manuell = false; zeigen()
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { hold = hover = key = false; display() } })
  window.addEventListener('storage', e => { if (Object.values(KEYS).includes(e.key)) zeigen() })
  // Adresse: #band/KOMBI, z. B. #fmab/BAC
  function go(id, c) { location.hash = id + '/' + c }
  function readHash() {
    const [id, c = ''] = decodeURIComponent(location.hash.slice(1)).split('/')
    let last = null; try { last = sessionStorage.getItem('watchgoat-band') } catch (e) {}
    const band = DATA.has(id) ? id : DATA.has(last) ? last : SERIEN[0].id
    const next = /^[ABC]{3}$/i.test(c) ? c.toUpperCase() : wahl.get(band) || DATA.get(band).s.regie
    if (!D || D.s.id !== band) { zeigen.manuell = false; setup(band); choose(next); zeigen(true) }
    else if (next !== combo) choose(next)
    if (location.hash !== '#' + band + '/' + next) history.replaceState(null, '', '#' + band + '/' + next)
  }
  for (const btn of $$('[data-set]')) btn.onclick = () => go(D.s.id, btn.dataset.set === 'regie' ? D.s.regie : btn.dataset.set)
  window.addEventListener('hashchange', readHash)
  readHash()
  document.fonts && document.fonts.ready.then(() => { $('#signature').innerHTML = marke(D.s) + `<small lang="ja">${esc(D.s.kana)}</small>`; for (const v of views.values()) v.model?.setEpisode(episode, info()) })
  cloudLesen()
  // Für Prüfungen
  window.WATCHGOAT = { get band() { return D.s.id }, get combo() { return combo }, get episode() { return episode }, get model() { return model }, get open() { return hold || hover || key } }
})()
