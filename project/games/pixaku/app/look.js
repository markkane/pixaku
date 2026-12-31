/* ================= Pixaku, Look der App: das Fenster über dem Leuchttisch =================
   Das Menü ist selbst ein gelöstes Shikaku: Der Bildschirm ist lückenlos in Glasscheiben geteilt, gefasst in Blei.
   Voll durchleuchtet ist nur die große Scheibe, mit der es weitergeht. Auf ihr liegt das Brett, das als Nächstes dran ist.
   Vorhandene Knöpfe behalten Kennung und Aufgabe. */
;(() => {
  const spiel = Shell.games.find(g => g.id === 'pixaku')
  if (!spiel) return
  document.documentElement.id = 'pixakuApp'
  BRAND.skin = 'rund'
  setSkin('rund')
  /* Gezeichnete Kacheln im Spiel behalten ihre Kanten wie bisher */
  RND = 0

  const TAU = Math.PI * 2
  const bau = (tag, id, html = '', klasse = '') => {
    const e = document.createElement(tag)
    if (id) e.id = id
    if (klasse) e.className = klasse
    e.innerHTML = html
    return e
  }

  /* ---------- Umbau der Startseite ---------- */
  const hm = $('.hm')
  const menue = $('.gmenu[data-game="pixaku"]')
  const blei = bau('canvas', 'pixakuBlei')
  blei.setAttribute('aria-hidden', 'true')
  $('#home').prepend(blei)
  const marke = bau('div', 'pixakuMarke', [...'Pixaku'].map(b => `<b>${b}</b>`).join(''))
  marke.setAttribute('aria-hidden', 'true')
  $('.z1').append(marke)
  const fenster = bau('button', 'pixakuFenster', '', 'gbtn')
  $('.hm-top').prepend(fenster)
  const haupt = bau('div', 'pixakuHaupt')
  const naechstes = bau('button', 'pixakuNaechstes', '<span><b></b><small></small></span><i class="pixakuPfeil" aria-hidden="true"></i>', 'gbtn')
  const weiter = $('#bCont')
  weiter.append(bau('i', '', '', 'pixakuPfeil'))
  haupt.append(naechstes, weiter, $('#hero'))
  $('.z2').append(haupt)
  menue.append(...['bDaily', 'bCamp', 'bPlay', 'bArcade', 'bUpload', 'bGal'].map(id => $('#' + id)), $('#file'))
  for (const d of menue.querySelectorAll('.duo,.quad')) d.remove()
  /* Beschriftung in ein eigenes Element, damit sie sich setzen lässt. Bild und Zähler bleiben dieselben. */
  for (const id of ['bDaily', 'bCamp', 'bPlay', 'bArcade', 'bUpload', 'bGal']) {
    const b = $('#' + id)
    const text = [...b.childNodes].filter(n => n.nodeType === 3 && n.data.trim())
    const name = bau('b', '', text.map(n => n.data.trim()).join(' '))
    text.forEach(n => n.remove())
    b.prepend(name)
  }
  $('#bCamp b').textContent = 'Fenster von Lumen'
  $('#bPlay b').textContent = 'Freies Bild'
  $('#bPlay').append(bau('small', '', 'Motiv, Größe und Farben selbst wählen'))
  $('#bUpload').append(bau('small', '', 'Eigene Fotos'))

  /* ---------- Glas: Schlieren einmal malen und als Bild über alle Scheiben legen ---------- */
  function schlieren(hell) {
    const cv = document.createElement('canvas')
    cv.width = cv.height = 320
    const c = cv.getContext('2d')
    const z = mulberry32(12)
    for (let i = 0; i < 110; i++) {
      const y = z() * 420 - 50
      const x = z() * 320 - 60
      const l = 60 + z() * 220
      const a = 0.015 + z() * 0.04
      c.strokeStyle = z() < 0.6 ? `rgba(255,255,255,${hell ? a * 5 : a})` : `rgba(${hell ? '150,104,30' : '0,0,0'},${hell ? a * 0.5 : a})`
      c.lineWidth = 1 + z() * 9
      c.lineCap = 'round'
      for (const o of [-320, 0, 320]) {
        c.beginPath()
        c.moveTo(x + o, y)
        c.bezierCurveTo(x + o + l * 0.3, y - 26 * z(), x + o + l * 0.7, y + 26 * z(), x + o + l, y - 14)
        c.stroke()
      }
    }
    for (let i = 0; i < 26; i++) {
      const x = z() * 320
      const y = z() * 320
      const r = 0.8 + z() * 1.8
      c.fillStyle = 'rgba(255,255,255,.22)'
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill()
    }
    return `url(${cv.toDataURL()})`
  }
  document.documentElement.style.setProperty('--schlieren', schlieren(false))
  document.documentElement.style.setProperty('--hellglas', schlieren(true))

  /* ---------- Was liegt auf dem Leuchttisch? ---------- */
  function stand() {
    const c = campGet()
    for (const [wi, w] of WORLDS.entries()) {
      if (!worldOpen(wi, c)) break
      const j = w.lv.findIndex((_, k) => !c.lv[lvId(wi, k)])
      if (j >= 0) return { id: lvId(wi, j), wi, j, }
    }
    return null
  }
  const homeAlt = spiel.onHome
  spiel.onHome = () => {
    homeAlt()
    const c = campGet()
    const n = stand()
    const fertig = Object.keys(c.lv).length
    fenster.innerHTML = `<b>${fertig} von ${WORLDS.length * 6}</b><small>Fenster</small>`
    naechstes.hidden = !weiter.hidden
    const [titel, text] = naechstes.querySelectorAll('b,small')
    if (needTut()) {
      titel.textContent = 'Losspielen'
      text.textContent = 'Du beginnst mit fünf kleinen Schritten'
    } else if (n) {
      const d = lvDef(n.id)
      titel.textContent = `Fenster ${n.j + 1}`
      text.textContent = `${WORLDS[n.wi].name}, ${DIFFS.find(x => x.id === d.diff).name}`
    } else {
      titel.textContent = 'Heute'
      text.textContent = 'Alle Fenster leuchten. Weiter geht es mit den Tagesaufgaben'
    }
    const sv = saves()[0]
    if (sv) $('#contInfo').textContent = `${sv.W} × ${sv.H}, ${sv.pct} % fertig`
    $('#campTag').hidden = false
    $('#campTag').textContent = `★ ${campStars()}`
    $('#galTxt').textContent = `${store.get('gal', []).length} ${store.get('gal', []).length === 1 ? 'Bild' : 'Bilder'}`
    $('#galTxt').hidden = false
    const best = store.get('best', 0)
    $('#arcTxt').hidden = false
    $('#arcTxt').textContent = best ? `Rekord ${best}` : 'auf Zeit'
    $('#contN').textContent = saves().length + ' offen'
  }
  naechstes.onclick = () => {
    const n = stand()
    if (needTut()) startTutorial()
    else if (n) startLevel(n.id)
    else openToday()
  }
  fenster.onclick = () => $('#bCamp').onclick()

  /* ---------- Blei zwischen den Scheiben, mit Lötpunkten an den Stößen ---------- */
  function bleiMalen() {
    const b = $('#home').getBoundingClientRect()
    const d = Math.min(2, devicePixelRatio || 1)
    blei.width = Math.round(b.width * d)
    blei.height = Math.round(b.height * d)
    const c = blei.getContext('2d')
    c.scale(d, d)
    c.fillStyle = '#1b2326'
    c.fillRect(0, 0, b.width, b.height)
    const s = [...hm.querySelectorAll('.gbtn,.ib,#pixakuMarke b')].filter(e => e.offsetParent).map(e => {
      const r = e.getBoundingClientRect()
      return [r.left - b.left, r.top - b.top, r.right - b.left, r.bottom - b.top, e.closest('#pixakuHaupt')]
    })
    /* Schein der hellen Scheibe auf der Fassung ringsum */
    const h = s.find(r => r[4])
    if (h) {
      const x = (h[0] + h[2]) / 2
      const y = (h[1] + h[3]) / 2
      const R = Math.max(h[2] - h[0], h[3] - h[1]) * 0.82
      const g = c.createRadialGradient(x, y, R * 0.45, x, y, R)
      g.addColorStop(0, '#8d8a76'); g.addColorStop(0.55, '#4b5352'); g.addColorStop(1, 'rgba(27,35,38,0)')
      c.fillStyle = g
      c.fillRect(0, 0, b.width, b.height)
    }
    /* Gewölbte Rute: heller Grat in der Mitte des Stegs, Licht von oben links */
    const halb = parseFloat(getComputedStyle(hm).columnGap) / 2 || 3
    c.lineWidth = 1.2
    for (const [x0, y0, x1, y1] of s) {
      c.strokeStyle = 'rgba(210,226,226,.3)'
      c.strokeRect(x0 - halb, y0 - halb, x1 - x0 + 2 * halb, y1 - y0 + 2 * halb)
      c.strokeStyle = 'rgba(0,0,0,.6)'
      c.strokeRect(x0 - 0.6, y0 - 0.6, x1 - x0 + 1.2, y1 - y0 + 1.2)
    }
    const punkte = new Map()
    for (const [x0, y0, x1, y1] of s) for (const [x, y] of [[x0 - halb, y0 - halb], [x1 + halb, y0 - halb], [x0 - halb, y1 + halb], [x1 + halb, y1 + halb]]) punkte.set(Math.round(x / 6) + ',' + Math.round(y / 6), [x, y])
    for (const [x, y] of punkte.values()) {
      const r = halb * 1.75
      const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, 0, x, y, r)
      g.addColorStop(0, '#c9d2d0'); g.addColorStop(0.45, '#77827f'); g.addColorStop(1, '#333d3f')
      c.fillStyle = g
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill()
    }
  }

  /* ---------- Das Brett auf der hellen Scheibe ---------- */
  const ZELLEN = 14
  let brettVon = ''
  let brett = null
  async function brettHolen() {
    const sv = saves()[0]
    if (sv) {
      const v = store.get('sv.' + sv.sid, null)
      if (!v) return null
      const rects = []
      for (let i = 0; i < v.sol.length; i += 6) rects.push({ x: v.sol[i], y: v.sol[i + 1], w: v.sol[i + 2], h: v.sol[i + 3], cx: v.sol[i + 4], cy: v.sol[i + 5], })
      const cells = dec(v.data)
      const liegt = new Set(v.pl.map(r => r.slice(0, 4).join()))
      return { W: v.W, H: v.H, colors: v.colors, cells, rects, liegt, }
    }
    const n = stand()
    let img = null
    let max = 6
    let saat = 'pzstart'
    if (needTut()) img = spriteImage(SPRITES.find(s => s.id === 'herz'))
    else if (n) { img = lvImage(n.id); max = DIFFS.find(x => x.id === lvDef(n.id).diff).max; saat = 'pz' + n.id }
    else { img = compact(pixling(12, 12, mulberry32(hashStr('daily-' + today())))); max = 12 }
    /* Große Fenster brauchen lange zum Bauen, dann zeigt der Tisch einen Ausschnitt des Bilds als unbelegtes Brett */
    if (img.W * img.H > 700) {
      const w = Math.min(ZELLEN, img.W)
      const h = Math.min(ZELLEN, img.H)
      const x0 = (img.W - w) >> 1
      const y0 = (img.H - h) >> 1
      img = compact({ W: w, H: h, colors: img.colors, cells: Uint8Array.from({ length: w * h, }, (_, i) => img.cells[(y0 + (i / w | 0)) * img.W + x0 + i % w]), })
      max = 12
    }
    const p = await buildPuzzle(img, max, mulberry32(hashStr(saat)))
    /* Zwei Steine liegen schon da, damit man sieht, worum es geht */
    const lose = p.rects.filter(r => r.w * r.h > 2).sort((a, b) => b.w * b.h - a.w * a.h)
    return { ...p, liegt: new Set(lose.slice(0, 2).map(r => [r.x, r.y, r.w, r.h].join())), }
  }

  function tafel() {
    const cv = $('#hero')
    const p = brett
    if (!p || !HOME.col) return
    const d = Math.min(2, devicePixelRatio || 1)
    const w = HOME.col
    const h = HOME.hh
    cv.width = Math.round(w * d)
    cv.height = Math.round(h * d)
    const c = cv.getContext('2d')
    c.scale(d, d)
    /* Bei großen Bildern der Ausschnitt um das erste freie Feld */
    const offen = p.rects.find(r => !p.liegt.has([r.x, r.y, r.w, r.h].join()) && r.w * r.h > 1) || p.rects[0]
    const vw = Math.min(p.W, ZELLEN)
    const vh = Math.min(p.H, ZELLEN)
    const x0 = Math.max(0, Math.min(p.W - vw, offen.x - (vw >> 1)))
    const y0 = Math.max(0, Math.min(p.H - vh, offen.y - (vh >> 1)))
    const s = Math.min(w / vw, h / vh)
    c.translate((w - vw * s) / 2, (h - vh * s) / 2)
    c.beginPath(); c.rect(-2, -2, vw * s + 8, vh * s + 10); c.clip()
    for (let y = 0; y < vh; y++) for (let x = 0; x < vw; x++) {
      glasPath(c, x * s + s * 0.05, y * s + s * 0.05, s * 0.9, s * 0.9, s * 0.14)
      c.fillStyle = 'rgba(96,82,48,.13)'
      c.fill()
    }
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    for (const r of p.rects) {
      if (r.x + r.w <= x0 || r.y + r.h <= y0 || r.x >= x0 + vw || r.y >= y0 + vh) continue
      const x = (r.x - x0) * s
      const y = (r.y - y0) * s
      const liegt = r.w * r.h === 1 || p.liegt.has([r.x, r.y, r.w, r.h].join())
      const farbe = p.colors[p.cells[r.cy * p.W + r.cx]]
      if (liegt) {
        /* Das Licht kommt von unten: farbiger Schein auf dem Tisch, darüber der Stein */
        c.save()
        c.globalAlpha = 0.35
        c.fillStyle = farbe
        glasPath(c, x + s * 0.05, y + s * 0.1, r.w * s, r.h * s, s * 0.2)
        c.fill()
        c.restore()
        glasTile(c, x, y, r.w * s, r.h * s, farbe, s, 1, r.w, r.h)
      } else {
        c.font = `700 ${Math.min(34, s * (r.w * r.h > 9 ? 0.5 : 0.6))}px Jost,sans-serif`
        c.fillStyle = '#2b2a22'
        c.fillText(r.w * r.h, (r.cx - x0 + 0.5) * s, (r.cy - y0 + 0.54) * s)
      }
    }
  }

  /* ---------- Aufteilung ---------- */
  function anordnen() {
    const r = haupt.getBoundingClientRect()
    if (!r.width) return
    const knopf = weiter.hidden ? naechstes : weiter
    const text = knopf.querySelector('span').getBoundingClientRect()
    const rand = Math.max(16, Math.min(28, r.width * 0.05))
    HOME.col = Math.round(r.width - 2 * rand)
    HOME.hh = Math.round(Math.max(60, text.top - r.top - rand * 1.6))
    const cv = $('#hero')
    cv.style.width = HOME.col + 'px'
    cv.style.height = HOME.hh + 'px'
    cv.style.left = rand + 'px'
    cv.style.top = rand + 'px'
    bleiMalen()
    tafel()
  }
  spiel.logo = () => {}
  spiel.hero = () => {
    ++heroRun
    const sv = saves()[0]
    const n = stand()
    const jetzt = sv ? sv.sid + sv.at : needTut() ? 'neu' : n ? n.id : today()
    if (jetzt === brettVon) { tafel(); return }
    brettVon = jetzt
    brettHolen().then(p => { if (jetzt === brettVon) { brett = p; tafel() } }).catch(() => {})
  }

  /* ---------- Blätter ---------- */
  Shell.look = { layout: anordnen, }
  new MutationObserver(() => { if (!sheetOpen && $('#home').classList.contains('on')) refreshHome() }).observe($('#sheet'), { attributes: true, attributeFilter: ['class'], })
  if (document.fonts) document.fonts.ready.then(() => { if ($('#home').classList.contains('on')) { anordnen(); heroStart() } })
})()
