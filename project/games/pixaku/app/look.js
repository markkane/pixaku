/* ================= Pixaku, Look der App: das Fenster über dem Leuchttisch =================
   Das Menü ist selbst ein gelöstes Shikaku: Der Bildschirm ist lückenlos in Glasscheiben geteilt, gefasst in Blei.
   Gemalt wird das Fenster in fenster.js (WebGL). Darüber liegen die echten Knöpfe mit ihrer Schrift, sie behalten Kennung und Aufgabe.
   Jede Scheibe hat eine Feder: Sie gibt unter dem Finger nach, ihre Nachbarn ein wenig mit, und federt beim Loslassen zurück.
   Ohne WebGL tragen die Knöpfe ihr Glas selbst (Klasse ohnegl), das Blei malt dann bleiMalen(). */
%%INCLUDE games/pixaku/app/fenster.js%%
;(() => {
  const spiel = Shell.games.find(g => g.id === 'pixaku')
  if (!spiel) return
  const wurzel = document.documentElement
  wurzel.id = 'pixakuApp'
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
  const klemme = (v, a, b) => Math.max(a, Math.min(b, v))
  const mische = (l, z) => {
    for (let i = l.length - 1; i > 0; i--) {
      const j = z() * (i + 1) | 0;
      [l[i], l[j]] = [l[j], l[i]]
    }
    return l
  }

  /* ---------- Umbau der Startseite ---------- */
  const home = $('#home')
  const hm = $('.hm')
  const hero = $('#hero')
  const menue = $('.gmenu[data-game="pixaku"]')
  const MENUE = ['bDaily', 'bCamp', 'bPlay', 'bArcade', 'bUpload', 'bGal']
  const licht = bau('canvas', 'pixakuLicht')
  const blei = bau('canvas', 'pixakuBlei')
  for (const c of [licht, blei]) c.setAttribute('aria-hidden', 'true')
  home.prepend(licht, blei)
  const marke = bau('div', 'pixakuMarke', [...'Pixaku'].map(b => `<b>${b}</b>`).join(''))
  marke.setAttribute('aria-hidden', 'true')
  $('.z1').append(marke)
  const fenster = bau('button', 'pixakuFenster', '', 'gbtn')
  const alle = $('#bAlle')
  alle.innerHTML = svg('<path d="M7.5 7L2.5 12l5 5"/><path d="M11.5 5h4v4h-4zM18.5 5h4v4h-4zM11.5 15h4v4h-4zM18.5 15h4v4h-4z"/>')
  alle.after(fenster)
  const haupt = bau('div', 'pixakuHaupt')
  const pfeil = () => bau('canvas', '', '', 'pixakuPfeil')
  const naechstes = bau('button', 'pixakuNaechstes', '<span><b></b><small></small></span>', 'gbtn')
  naechstes.append(pfeil())
  const weiter = $('#bCont')
  weiter.append(pfeil())
  haupt.append(naechstes, weiter, hero)
  $('.z2').append(haupt)
  menue.append(...MENUE.map(id => $('#' + id)), $('#file'))
  for (const d of menue.querySelectorAll('.duo,.quad')) d.remove()
  /* Beschriftung in ein eigenes Element, damit sie sich setzen lässt. Bild und Zähler bleiben dieselben. */
  for (const id of MENUE) {
    const b = $('#' + id)
    const text = [...b.childNodes].filter(n => n.nodeType === 3 && n.data.trim())
    const name = bau('b', '', text.map(n => n.data.trim()).join(' '))
    text.forEach(n => n.remove())
    b.prepend(name)
  }
  $('#bCamp b').textContent = 'Fenster von Lumen'
  $('#camp .top h1').textContent = 'Fenster von Lumen'
  $('#bPlay b').textContent = 'Freies Bild'
  $('#bPlay').append(bau('small', '', 'Motiv, Größe und Farben selbst wählen'), bau('canvas', 'pixakuFrei', '', 'px'))
  $('#bUpload').append(bau('small', '', 'Eigene Fotos'))
  /* Lichtschein unter dem Finger für alle Flächen außerhalb des Fensters, und die Scheibe, aus der ein neuer Bildschirm wächst */
  const schein = bau('i', 'pixakuSchein')
  const blende = bau('div', 'pixakuBlende')
  for (const e of [schein, blende]) e.setAttribute('aria-hidden', 'true')
  document.body.append(schein)
  $('#sheet').before(blende)

  /* ---------- Glas für alle übrigen Flächen: Schlieren einmal malen und als Bild darüberlegen ---------- */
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
    return `url(${cv.toDataURL()})`
  }
  wurzel.style.setProperty('--schlieren', schlieren(false))
  wurzel.style.setProperty('--hellglas', schlieren(true))

  /* ---------- Bilder aus echten Steinen: gleiche Nachbarfelder werden zu einem Glasstein ---------- */
  function steine(img, grund) {
    const { W, H, cells, } = img
    const frei = new Uint8Array(W * H)
    const out = []
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const f = cells[y * W + x]
        if (frei[y * W + x] || f === grund) continue
        const passt = (a, b) => a < W && b < H && !frei[b * W + a] && cells[b * W + a] === f
        let w = 1
        while (w < 4 && passt(x + w, y)) w++
        let h = 1
        while (h < 4 && [...Array(w)].every((_, i) => passt(x + i, y + h))) h++
        for (let b = y; b < y + h; b++) frei.fill(1, b * W + x, b * W + x + w)
        out.push({ x, y, w, h, farbe: img.colors[f], })
      }
    }
    return out
  }
  function steinBild(cv, img, mitGrund) {
    if (!cv) return
    const n = 168
    cv.width = cv.height = n
    const c = cv.getContext('2d')
    const s = n * 0.92 / Math.max(img.W, img.H)
    c.translate((n - img.W * s) / 2, (n - img.H * s) / 2)
    const S = steine(img, mitGrund ? -1 : img.cells[0])
    c.save()
    c.shadowColor = 'rgba(0,0,0,.55)'
    c.shadowBlur = 12
    c.shadowOffsetY = 5
    c.fillStyle = '#0b1420'
    for (const r of S) c.fillRect(r.x * s + 1, r.y * s + 1, r.w * s - 2, r.h * s - 2)
    c.restore()
    for (const r of S) glasTile(c, r.x * s, r.y * s, r.w * s, r.h * s, r.farbe, s, 1, r.w, r.h)
  }
  const FREI = ['katze', 'ente', 'kaktus', 'pilz', 'tulpe', 'fisch']
  const freiMotiv = FREI[Math.random() * FREI.length | 0]
  function bilderMalen() {
    const sprite = id => spriteImage(SPRITES.find(s => s.id === id) || SPRITES[0])
    steinBild($('#icDaily'), compact(pixling(12, 12, mulberry32(hashStr('daily-' + today())))))
    steinBild($('#icArcade'), sprite('rakete'))
    steinBild($('#icGal'), sprite('diamant'))
    steinBild($('#icUpload'), spriteImage(pixakuPackItem('hm-diskette').sp))
    steinBild($('#pixakuFrei'), sprite(freiMotiv))
    /* Der Startknopf ist ein einzelner Rubinstein mit eingeschliffenem Pfeil */
    for (const cv of document.querySelectorAll('.pixakuPfeil')) {
      const n = 168
      cv.width = cv.height = n
      const c = cv.getContext('2d')
      c.save()
      c.shadowColor = 'rgba(120,30,20,.5)'
      c.shadowBlur = 14
      c.shadowOffsetY = 8
      c.fillStyle = '#8a1226'
      glasPath(c, 14, 12, n - 28, n - 28, 22)
      c.fill()
      c.restore()
      glasTile(c, 8, 6, n - 16, n - 16, '#dc2340', n - 16, 1, 1, 1)
      for (const [dy, farbe] of [[3, 'rgba(70,0,14,.55)'], [0, '#fff']]) {
        c.fillStyle = c.strokeStyle = farbe
        c.lineJoin = 'round'
        c.lineWidth = 10
        c.beginPath()
        c.moveTo(66, 51 + dy)
        c.lineTo(116, 82 + dy)
        c.lineTo(66, 113 + dy)
        c.closePath()
        c.fill()
        c.stroke()
      }
    }
  }
  const initAlt = spiel.init
  spiel.init = () => {
    initAlt()
    bilderMalen()
  }
  const wachAlt = spiel.onWake
  spiel.onWake = () => {
    wachAlt()
    bilderMalen()
    brettSchluessel = ''
  }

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
      text.textContent = 'Fünf kleine Schritte zum Start'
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
  /* Die Leuchtscheibe führt immer ins neueste Bild, nur das Schild „3 offen“ oben rechts öffnet die Liste */
  weiter.onclick = () => {
    const ort = ['--dx', '--dy'].map(k => parseFloat(weiter.style.getPropertyValue(k)))
    const [x, y] = [ort[0] * weiter.offsetWidth, ort[1] * weiter.offsetHeight]
    const t = $('#contN')
    if (saves().length > 1 && x > t.offsetLeft - 14 && y < t.offsetTop + t.offsetHeight + 14) openSaves()
    else resume()
  }

  /* ---------- Scheiben ---------- */
  const FARBE = {
    pixakuFenster: '#41707e', bAlle: '#41707e', bAch: '#41707e', bSet: '#41707e', bHelp: '#41707e',
    haupt: '#ffe2a0',
    bDaily: '#c22a50', bCamp: '#11896a', bPlay: '#2566c4', bArcade: '#bd7410', bUpload: '#187f8f', bGal: '#7446ac',
    P: '#e23b28', i: '#cf7d08', x: '#0fa27a', a: '#d52f66', k: '#2477da', u: '#cf7d08',
  }
  /* Stufe auf der Tonleiter des Pixaku-Themas. Die Buchstaben spielen von links nach rechts seinen Anfang. */
  const STUFE = { haupt: 0, bCamp: 1, bDaily: 2, bPlay: 3, bArcade: 4, bUpload: 5, bGal: 6, pixakuFenster: 5, bAlle: 5, bAch: 6, bSet: 7, bHelp: 8, }
  const THEMA = [2, 3, 5, 4, 3, 5]
  const farbe01 = h => hex2rgb(h).map(v => v / 255)
  let scheiben = []
  let steg = 4
  let schluessel = ''
  const scheibeVon = el => scheiben.find(s => s.el === el)

  /* ---------- Zeichenfläche ---------- */
  let GLF = null
  try {
    GLF = pixakuFensterGL(licht)
  } catch (e) {
    console.error(e)
  }
  const ohneGL = () => {
    wurzel.classList.toggle('ohnegl', !GLF)
    licht.hidden = !GLF
    blei.hidden = !!GLF
  }
  ohneGL()
  licht.addEventListener('webglcontextlost', e => {
    e.preventDefault()
    GLF = null
    ohneGL()
    schluessel = ''
    if (home.classList.contains('on')) anordnen()
  })
  licht.addEventListener('webglcontextrestored', () => {
    try {
      GLF = pixakuFensterGL(licht)
    } catch (e) {
      GLF = null
    }
    ohneGL()
    schluessel = ''
    if (home.classList.contains('on')) anordnen()
  })
  /* Was draußen vor dem Fenster liegt, folgt der Tageszeit */
  const szene = () => {
    const h = new Date().getHours()
    return h < 5 || h > 20 ? 'polar' : h < 9 ? 'herbst' : h < 17 ? 'wolken' : 'meer'
  }

  /* Auflösung des Fensters in Stufen. Der Start ist vorsichtig, dann wird gemessen, wie lange die Grafik wirklich braucht, und passend gewählt.
     Die letzte Stufe ist das ruhende Fenster für sehr schwache Geräte: Es wird nur neu gemalt, wenn ein Finger etwas bewegt. Die Stufe wird gemerkt. */
  const GUETE = [1.75, 1.3, 0.9, 0.6]
  const STAND = GUETE.length - 1
  const gemerkt = store.get('fensterstufe', -1)
  let guteStufe = GUETE[gemerkt] ? gemerkt : 2
  let guete = Math.min(GUETE[guteStufe], devicePixelRatio || 1)
  let proben = []
  function stufeSetzen(n) {
    proben = null
    store.set('fensterstufe', n)
    if (n === guteStufe) return
    guteStufe = n
    guete = Math.min(GUETE[n], devicePixelRatio || 1)
    anordnen()
  }
  /* Die ersten Bilder messen: Bild 1 und 2 enthalten das Übersetzen, die nächsten vier zählen */
  function probe(ms) {
    proben.push(ms)
    if (proben.length > 1 && ms > 250) return stufeSetzen(STAND)
    if (proben.length < 6) return
    const kosten = proben.slice(2).sort((a, b) => a - b)[1]
    const je = kosten / (guete * guete)
    const passt = GUETE.findIndex((g, i) => i < STAND && je * Math.min(g, devicePixelRatio || 1) ** 2 < 15)
    stufeSetzen(passt >= 0 ? passt : kosten > 70 ? STAND : 2)
  }
  function anordnen() {
    for (const s of scheiben) s.el.style.transform = ''
    hero.style.transform = ''
    const r = haupt.getBoundingClientRect()
    if (!r.width) return
    const b = home.getBoundingClientRect()
    const knopf = weiter.hidden ? naechstes : weiter
    const text = knopf.querySelector('span').getBoundingClientRect()
    const rand = Math.max(12, Math.min(26, r.width * 0.035))
    HOME.col = Math.round(r.width - 2 * rand)
    HOME.hh = Math.round(Math.max(60, text.top - r.top - rand - 10))
    hero.style.width = HOME.col + 'px'
    hero.style.height = HOME.hh + 'px'
    hero.style.left = rand + 'px'
    hero.style.top = rand + 'px'
    const alt = new Map(scheiben.map(s => [s.el, s]))
    steg = parseFloat(getComputedStyle(hm).columnGap) / 2 || 4
    scheiben = [...hm.querySelectorAll('.gbtn,.ib,#pixakuMarke b')].filter(e => e.offsetParent).map((el, i) => {
      const q = el.getBoundingClientRect()
      const gross = el === naechstes || el === weiter
      const name = gross ? 'haupt' : el.id || el.textContent
      return Object.assign(alt.get(el) || { p: 0, v: 0, ziel: 0, ab: 0, puls: 0, auf: aufbau.fertig ? 1 : 0, ein: 0, fx: -999, fy: -999, saat: i + 1, }, {
        el, name, x: q.left - b.left, y: q.top - b.top, w: q.width, h: q.height, art: gross ? 1 : el.id ? 0 : 0.2, farbe: farbe01(FARBE[name] || '#41707e'), stufe: el.id || gross ? STUFE[name] : THEMA[i % 6],
        hub: gross ? 7 : q.width > 90 ? 5 : 4,
      })
    })
    const buchstaben = scheiben.filter(s => !s.el.id)
    buchstaben.forEach((s, i) => { s.stufe = THEMA[i] })
    const neu = [b.width, b.height, guete, ...scheiben.map(s => [s.x, s.y, s.w, s.h].map(v => v.toFixed(1)))].join()
    if (neu !== schluessel) {
      schluessel = neu
      if (GLF) GLF.groesse(b.width, b.height, guete, steg)
      else bleiMalen(b)
    }
    tafel()
    if (!aufbau.ab && !aufbau.fertig) aufbau.ab = performance.now()
    bild(performance.now(), 0)
    weiterlaufen()
  }

  /* ---------- Blei ohne WebGL, mit Lötpunkten an den Stößen ---------- */
  function bleiMalen(b) {
    const d = Math.min(2, devicePixelRatio || 1)
    blei.width = Math.round(b.width * d)
    blei.height = Math.round(b.height * d)
    const c = blei.getContext('2d')
    c.scale(d, d)
    c.fillStyle = '#1b2326'
    c.fillRect(0, 0, b.width, b.height)
    for (const s of scheiben) {
      /* farbiger Schein jeder Scheibe auf ihrer Fassung */
      const [r, g, u] = s.farbe.map(v => v * 255 | 0)
      c.fillStyle = `rgba(${r},${g},${u},.34)`
      c.fillRect(s.x - steg, s.y - steg, s.w + steg * 2, s.h + steg * 2)
    }
    c.lineWidth = 1.2
    for (const { x, y, w, h, } of scheiben) {
      c.strokeStyle = 'rgba(225,236,236,.38)'
      c.strokeRect(x - steg, y - steg, w + 2 * steg, h + 2 * steg)
      c.strokeStyle = 'rgba(0,0,0,.7)'
      c.strokeRect(x - 0.6, y - 0.6, w + 1.2, h + 1.2)
    }
    const punkte = new Map()
    for (const { x, y, w, h, } of scheiben) for (const [a, o] of [[x - steg, y - steg], [x + w + steg, y - steg], [x - steg, y + h + steg], [x + w + steg, y + h + steg]]) punkte.set(Math.round(a / 6) + ',' + Math.round(o / 6), [a, o])
    for (const [x, y] of punkte.values()) {
      const r = steg * 1.75
      const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, 0, x, y, r)
      g.addColorStop(0, '#c9d2d0'); g.addColorStop(0.45, '#77827f'); g.addColorStop(1, '#333d3f')
      c.fillStyle = g
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill()
    }
  }

  /* ---------- Bewegung ---------- */
  const aufbau = { ab: 0, fertig: reduce, }
  const wellen = [0, 1].map(() => ({ x: 0, y: 0, ab: -1e9, kraft: 0, farbe: [1, 1, 1], }))
  const sonne = [0, 0, 1]
  const neig = [0, 0]
  const neigZiel = [0, 0]
  let zug = null
  let raf = 0
  let letzte = 0
  let zeit = 20 + Math.random() * 300
  let ruheAb = 0
  let naechsteWelle = 0
  const mess = []

  function welle(x, y, farbe, kraft) {
    if (reduce) return
    Object.assign(wellen[naechsteWelle = 1 - naechsteWelle], { x, y, farbe, kraft, ab: performance.now(), })
  }
  const aufFertig = () => {
    aufbau.fertig = true
    for (const s of scheiben) s.auf = 1
  }

  /* Feder einer Scheibe: hinein hart und ohne Nachschwingen, heraus weich mit einem kleinen Überschwung */
  function feder(s, now, dt) {
    const ziel = now >= s.ab ? s.ziel : s.p > 0.02 ? s.p : 0
    if (reduce) {
      s.p = s.ziel
      s.puls = 0
      return false
    }
    const [k, d] = ziel > s.p + 0.01 && s.ziel === 1 ? [2600, 92] : [560, 21]
    for (let i = 0, n = Math.ceil(dt / 8); i < n; i++) {
      const h = dt / n / 1000
      s.v += ((ziel - s.p) * k - s.v * d) * h
      s.p += s.v * h
    }
    s.puls *= Math.exp(-dt / 210)
    if (s.puls < 0.004) s.puls = 0
    if (Math.abs(s.p - ziel) < 0.002 && Math.abs(s.v) < 0.05 && now >= s.ab) {
      s.p = ziel
      s.v = 0
      return s.puls > 0
    }
    return true
  }

  /* Ein Bild malen. Liefert true, solange sich noch etwas bewegt, das volle Bildrate braucht. */
  function bild(now, dt) {
    const W = home.clientWidth
    const H = home.clientHeight
    if (!W || !scheiben.length) return false
    let aktiv = false
    if (!aufbau.fertig && aufbau.ab) {
      aktiv = true
      let offen = false
      for (const s of scheiben) {
        const spaet = ((s.x + s.w / 2) / W * 0.35 + (s.y + s.h / 2) / H * 0.65) * 430
        const t = klemme((now - aufbau.ab - spaet) / 340, 0, 1)
        s.auf = 1 - Math.pow(1 - t, 3)
        if (t < 1) offen = true
      }
      if (!offen) aufFertig()
    }
    for (const s of scheiben) {
      if (dt ? feder(s, now, dt) : false) aktiv = true
      s.ein = s.hub * Math.max(-0.35, s.p) - (1 - s.auf) * 12
      const k = 1 - 2 * s.ein / Math.min(260, Math.max(s.w, s.h))
      const ruhig = !s.p && s.auf === 1
      const t = ruhig ? '' : `translateY(${(s.p * 1.6).toFixed(2)}px) scale(${k.toFixed(4)})`
      if (s.t !== t) {
        s.t = t
        s.el.style.transform = t
        s.el.style.opacity = s.auf < 1 ? s.auf.toFixed(3) : ''
        if (s.art === 1) {
          hero.style.transform = t
          hero.style.transformOrigin = `${s.w / 2 - hero.offsetLeft}px ${s.h / 2 - hero.offsetTop}px`
          hero.style.opacity = s.el.style.opacity
        }
      }
    }
    const t = zeit
    const zielX = W * (0.5 + 0.40 * Math.sin(t * 0.13))
    const zielY = H * (0.36 + 0.27 * Math.sin(t * 0.097 + 1.1))
    sonne[2] = Math.hypot(W, H) * 0.31
    const zx = zug ? zielX + (zug[0] - zielX) * 0.6 : zielX
    const zy = zug ? zielY + (zug[1] - zielY) * 0.6 : zielY
    const g = dt ? Math.min(1, dt / 420) : 1
    sonne[0] += (zx - sonne[0]) * g
    sonne[1] += (zy - sonne[1]) * g
    for (const i of [0, 1]) neig[i] += (neigZiel[i] - neig[i]) * Math.min(1, dt / 130)
    if (GLF) {
      const ww = new Float32Array(8)
      const wf = new Float32Array(6)
      wellen.forEach((w, i) => {
        const a = now - w.ab
        const k = a > 1100 ? 0 : w.kraft * Math.exp(-a / 290)
        if (k > 0.01) aktiv = true
        ww.set([w.x, w.y, a * 0.95, k], i * 4)
        wf.set(w.farbe, i * 3)
      })
      GLF.male(scheiben, { zeit, jetzt: now, sonne, neig, wellen: ww, wellenfarben: wf, })
    }
    if (brettTakt(now)) aktiv = true
    return aktiv
  }

  /* Läuft nur, solange das Menü vorn liegt. Nach einem Druck darf die Scheibe noch kurz ausfedern, auch wenn schon ein Blatt kommt. */
  const darf = now => !document.hidden && home.classList.contains('on') && (!sheetOpen || now < ruheAb)
  let volle = false
  function takt(now) {
    raf = 0
    if (!darf(now)) {
      letzte = 0
      return
    }
    raf = requestAnimationFrame(takt)
    const d = letzte ? now - letzte : 32
    if (!volle && d < 31) return
    /* Zu langsam? Dann in Stufen weniger Bildpunkte, das Glas verzeiht es */
    if (GLF && !proben && guteStufe < STAND && aufbau.fertig) {
      mess.push(Math.min(d, 1000))
      const lahm = mess.length >= 6 && mess.slice(-6).every(x => x > 150)
      if (lahm || mess.length >= 50) {
        if (lahm || mess.sort((a, b) => a - b)[25] > 44) stufeSetzen(lahm ? STAND : guteStufe + 1)
        mess.length = 0
      }
    }
    letzte = now
    zeit += Math.min(0.1, d / 1000)
    const ab = performance.now()
    volle = bild(now, Math.min(50, d))
    if (GLF && proben) {
      GLF.abwarten()
      probe(performance.now() - ab)
    }
    /* Bei reduzierter Bewegung bleibt es bei diesem einen Bild */
    if (reduce || (guteStufe === STAND && !proben && !volle)) {
      cancelAnimationFrame(raf)
      raf = 0
      letzte = 0
    }
  }
  function weiterlaufen() {
    if (raf || !darf(performance.now())) return
    letzte = 0
    raf = requestAnimationFrame(takt)
  }
  document.addEventListener('visibilitychange', weiterlaufen)

  /* ---------- Finger ---------- */
  const abstand = (a, b) => Math.hypot(Math.max(0, a.x - b.x - b.w, b.x - a.x - a.w), Math.max(0, a.y - b.y - b.h, b.y - a.y - a.h))
  function scheibeDruck(s, phase, x, y) {
    const now = performance.now()
    aufFertig()
    volle = true
    if (phase === 'ab') {
      s.fx = s.x + s.w * x
      s.fy = s.y + s.h * y
      s.ziel = 1
      s.ab = 0
      welle(s.fx, s.fy, s.farbe, 0.34)
      /* Nachbarn geben ein wenig mit, erst wenn die Welle bei ihnen ist */
      for (const n of scheiben) {
        if (n === s || abstand(n, s) > steg * 2 + 6) continue
        n.ziel = 0.17
        n.ab = now + 35
        n.fx = klemme(s.fx, n.x, n.x + n.w)
        n.fy = klemme(s.fy, n.y, n.y + n.h)
      }
    } else {
      for (const n of scheiben) {
        n.ziel = 0
        n.ab = 0
      }
      if (phase === 'auf') {
        s.puls = 1
        welle(s.fx, s.fy, s.farbe.map(v => v * 0.8 + 0.3), 1.4)
        ruheAb = now + 520
      }
    }
    if (reduce) bild(now, 1)
    weiterlaufen()
  }

  /* Die Buchstaben sind keine Knöpfe, aber ein Spielzeug: Jeder klingt und leuchtet */
  let buchstabe = null
  const buchstabeLos = phase => {
    if (!buchstabe) return
    scheibeDruck(buchstabe, phase)
    if (phase === 'auf') PixakuKlang.druck('auf', { i: buchstabe.stufe, groesse: 0.35, })
    buchstabe = null
  }
  marke.addEventListener('pointerdown', e => {
    const s = scheibeVon(e.target.closest('b'))
    if (!s || !e.isPrimary) return
    buchstabe = s
    scheibeDruck(s, 'ab', (e.clientX - s.x) / s.w, (e.clientY - s.y) / s.h)
    PixakuKlang.druck('ab', { i: s.stufe, groesse: 0.35, })
  })
  addEventListener('pointerup', () => buchstabeLos('auf'))
  addEventListener('pointercancel', () => buchstabeLos('weg'))

  /* Das Licht folgt dem Finger ein Stück, der Glanz auch der Neigung des Geräts */
  home.addEventListener('pointermove', e => {
    zug = [e.clientX, e.clientY]
    neigZiel[0] = (e.clientX / innerWidth - 0.5) * 1.2
    neigZiel[1] = (e.clientY / innerHeight - 0.5) * 1.2
  }, { passive: true, })
  home.addEventListener('pointerdown', e => {
    aufFertig()
    zug = [e.clientX, e.clientY]
  }, { passive: true, capture: true, })
  for (const a of ['pointerup', 'pointercancel']) addEventListener(a, () => { zug = null }, { passive: true, })
  let mitte = null
  if (!reduce) {
    addEventListener('deviceorientation', e => {
      if (e.gamma === null || !home.classList.contains('on')) return
      mitte = mitte || [e.gamma, e.beta]
      const v = [e.gamma, e.beta]
      for (const i of [0, 1]) {
        mitte[i] += (v[i] - mitte[i]) * 0.008
        neigZiel[i] = klemme((v[i] - mitte[i]) / 22, -1, 1)
      }
    }, { passive: true, })
  }

  /* ---------- Druck auf allen übrigen Flächen ----------
     Den Knopf selbst bewegt look.css. Hier antwortet die Umgebung: Licht breitet sich vom Finger aus, direkte Nachbarn geben mit. */
  let neben = []
  let herkunft = null
  const nebenLos = () => {
    neben.forEach(n => n.classList.remove('neben'))
    neben = []
  }
  function flaecheDruck(el, phase, x, y) {
    if (phase !== 'ab') {
      nebenLos()
      schein.className = phase === 'auf' ? 'auf' : ''
      return
    }
    nebenLos()
    const r = el.getBoundingClientRect()
    schein.style.left = r.left + r.width * x + 'px'
    schein.style.top = r.top + r.height * y + 'px'
    schein.className = ''
    void schein.offsetWidth
    schein.className = 'ab'
    neben = [el.previousElementSibling, el.nextElementSibling].filter(n => n && n.matches('button,[role=button]'))
    neben.forEach(n => n.classList.add('neben'))
  }

  /* ---------- Klang ---------- */
  const rollt = el => !!el.closest('#sheet,.scroll')
  let wartet = null
  function stufeVon(el) {
    const s = scheibeVon(el)
    if (s) return { i: s.stufe, groesse: s.art === 1 ? 1 : s.w > 90 ? 0.5 : 0.15, }
    const reihe = [...el.parentElement.children].indexOf(el)
    if (el.matches('.primary')) return { i: 2, groesse: 0.8, }
    if (el.matches('.tb')) return { i: 2 + reihe, groesse: 0.1, v: 0.6, }
    if (el.matches('.nd')) return { i: 1 + klemme(reihe - 2, 0, 6), groesse: 0.5, }
    /* Schalter: beim Ausschalten fällt der Ton, beim Einschalten steigt er */
    if (el.matches('[role=switch]')) return { i: el.classList.contains('on') ? 2 : 5, groesse: 0.3, v: 0.9, }
    if (el.matches('.ib,.ar')) return { i: 5, groesse: 0.12, v: 0.9, }
    if (el.matches('.seg *,.mo,.pal,.wkd *,.edPals *,#pxHimmelWahl *')) return { i: 2 + reihe % 7, groesse: 0.15, v: 0.85, }
    if (el.matches('.ghost')) return { i: 3, groesse: 0.35, v: 0.9, }
    return { i: 2 + reihe % 4, groesse: 0.4, v: 0.9, }
  }
  function klang(el, phase) {
    const o = stufeVon(el)
    if (phase === 'ab') {
      /* In rollenden Listen kurz warten: Wer nur blättert, hört nichts */
      if (!rollt(el)) PixakuKlang.druck('ab', o)
      else wartet = { o, uhr: setTimeout(() => {
        wartet = null
        PixakuKlang.druck('ab', o)
      }, 70), }
      return true
    }
    if (wartet) {
      clearTimeout(wartet.uhr)
      wartet = null
      PixakuKlang.druck('ab', o)
    }
    PixakuKlang.druck('auf', o)
    return true
  }

  function druck(el, phase, x, y) {
    if (phase === 'weg' && wartet) {
      clearTimeout(wartet.uhr)
      wartet = null
    }
    const s = scheibeVon(el)
    if (s && home.classList.contains('on')) scheibeDruck(s, phase, x, y)
    else flaecheDruck(el, phase, x, y)
    if (phase === 'auf') {
      const r = el.getBoundingClientRect()
      herkunft = { r, farbe: s ? s.art === 1 ? '#ffe9b8' : FARBE[s.name] : getComputedStyle(el).getPropertyValue('--blende').trim() || '#3b5157', zeit: performance.now(), el, }
    }
  }

  /* ---------- Übergang: Aus der gedrückten Scheibe wächst der nächste Bildschirm oder das Blatt ---------- */
  function wachse(ziel, dauer) {
    const h = herkunft
    herkunft = null
    if (!h || performance.now() - h.zeit > 6000 || reduce || !blende.animate) return false
    const { r, } = h
    Object.assign(blende.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', })
    blende.style.setProperty('--blende', h.farbe)
    const fern = `translate(${ziel.x - r.left}px,${ziel.y - r.top}px) scale(${ziel.w / r.width},${ziel.h / r.height})`
    blende.getAnimations().forEach(a => a.cancel())
    blende.animate([
      { transform: 'none', opacity: 0.55, easing: 'cubic-bezier(.5,.05,.2,1)', },
      { transform: fern, opacity: 1, offset: 0.62, },
      { transform: fern, opacity: 0, },
    ], { duration: dauer, })
    return true
  }
  let ort = 'home'
  const zeigAlt = spiel.onShow
  spiel.onShow = id => {
    const von = ort
    ort = id
    zeigAlt(id)
    const neu = $('#' + id)
    if (id === 'home') {
      /* Zurück im Menü: Die Scheibe, durch die man ging, leuchtet noch einmal auf */
      const s = scheiben.find(q => q.zuletzt)
      if (s) {
        s.puls = 0.8
        welle(s.x + s.w / 2, s.y + s.h / 2, s.farbe, 0.7)
      }
      weiterlaufen()
      return
    }
    scheiben.forEach(s => { s.zuletzt = herkunft ? herkunft.el === s.el : s.zuletzt })
    if (wachse({ x: 0, y: 0, w: innerWidth, h: innerHeight, }, 460) && neu) {
      neu.classList.add('kommt')
      /* Das Fenster bleibt stehen, bis die Scheibe es ganz verdeckt */
      if (von === 'home') home.classList.add('geht')
      setTimeout(() => home.classList.remove('geht'), 300)
      setTimeout(() => neu.classList.remove('kommt'), 480)
    }
  }

  /* ---------- Blätter ---------- */
  function reglerStand(e) {
    e.style.setProperty('--w', ((e.value - e.min) / ((e.max - e.min) || 1) * 100).toFixed(1) + '%')
  }
  function blatt(s) {
    s.querySelectorAll('input[type=range]').forEach(reglerStand)
    /* Die Regler setzt das Spiel oft erst nach diesem Aufruf */
    setTimeout(() => s.querySelectorAll('input[type=range]').forEach(reglerStand), 0)
    const st = s.querySelector('.stars')
    if (st && !reduce) st.innerHTML = [...st.childNodes].flatMap(n => [...n.textContent].map(z => n.nodeType === 3 ? `<b>${z}</b>` : `<i>${z}</i>`)).join('')
    if (!reduce) {
      s.classList.remove('neu')
      void s.offsetWidth
      s.classList.add('neu')
    }
    const offenVorher = blattOffen
    blattOffen = true
    if (offenVorher || !herkunft || reduce) return
    scheiben.forEach(q => { q.zuletzt = herkunft.el === q.el })
    s.style.setProperty('--quelle', herkunft.farbe)
    const breit = innerWidth >= 720
    const w = s.offsetWidth
    const h = s.offsetHeight
    const fest = breit ? 'translate(-50%,50%) ' : ''
    if (wachse({ x: (innerWidth - w) / 2, y: breit ? (innerHeight - h) / 2 : innerHeight - h, w, h, }, 430)) {
      s.animate([
        { opacity: 0, transform: fest + 'translateY(26px)', },
        { opacity: 0, transform: fest + 'translateY(26px)', offset: 0.34, easing: 'cubic-bezier(.16,.9,.3,1)', },
        { opacity: 1, transform: fest || 'none', },
      ], { duration: 400, })
    }
  }
  let blattOffen = false
  new MutationObserver(() => {
    if (sheetOpen) return
    if (blattOffen) $('#sheet').style.removeProperty('--quelle')
    blattOffen = false
    if (home.classList.contains('on')) {
      refreshHome()
      weiterlaufen()
    }
  }).observe($('#sheet'), { attributes: true, attributeFilter: ['class'], })

  /* Regler: Der Griff gibt nach, jede Stufe klickt wie Glas auf Glas und wird nach rechts heller */
  let regler = null
  let stufeAlt = 0
  addEventListener('pointerdown', e => {
    const r = e.target.closest && e.target.closest('input[type=range]')
    if (!r || r.disabled) return
    regler = r
    r.classList.add('druck')
    stufeAlt = r.value
    PixakuKlang.druck('ab', { i: 3, groesse: 0.15, v: 0.8, })
  }, true)
  const reglerLos = () => {
    if (!regler) return
    regler.classList.remove('druck')
    PixakuKlang.druck('auf', { i: 3, groesse: 0.15, v: 0.7, })
    regler = null
  }
  for (const a of ['pointerup', 'pointercancel', 'touchend']) addEventListener(a, reglerLos, true)
  let reglerZeit = 0
  addEventListener('input', e => {
    const r = e.target
    if (r.type !== 'range') return
    reglerStand(r)
    const now = performance.now()
    if (r.value === stufeAlt || now - reglerZeit < 45) return
    stufeAlt = r.value
    reglerZeit = now
    PixakuKlang.druck('ab', { i: 2 + Math.round((r.value - r.min) / ((r.max - r.min) || 1) * 7), groesse: 0, v: 0.45, })
  }, true)
  document.addEventListener('click', () => setTimeout(() => { if (sheetOpen) $('#sheet').querySelectorAll('input[type=range]').forEach(reglerStand) }, 0))

  /* ---------- Das Brett auf der Leuchtscheibe ----------
     Ein angefangenes Bild liegt genau so da, wie man es verlassen hat; beim Öffnen setzen sich seine Steine noch einmal.
     Sonst entsteht langsam, Stein für Stein, ein Motiv nach dem anderen. Das nächste Fenster wird dabei nicht verraten. */
  const ZELLEN = 14
  let brettVon = ''
  let brett = null
  let brettSchluessel = ''
  let feld = null
  let lager = null
  let folge = null
  let motive = []

  async function brettHolen() {
    const sv = saves()[0]
    if (sv) {
      const v = store.get('sv.' + sv.sid, null)
      if (!v) return null
      const rects = []
      for (let i = 0; i < v.sol.length; i += 6) rects.push({ x: v.sol[i], y: v.sol[i + 1], w: v.sol[i + 2], h: v.sol[i + 3], cx: v.sol[i + 4], cy: v.sol[i + 5], })
      const liegt = new Set(v.pl.map(r => r.slice(0, 4).join()))
      return { W: v.W, H: v.H, colors: v.colors, cells: dec(v.data), rects, eigen: true, soll: rects.filter(r => r.w * r.h > 1 && liegt.has([r.x, r.y, r.w, r.h].join())), }
    }
    const n = stand()
    const geheim = n ? lvDef(n.id).motif : ''
    if (!motive.length) motive = mische(SPRITES.filter(s => s.id !== geheim && s.rows.length <= 10 && s.rows[0].length <= 12), Math.random)
    const p = await buildPuzzle(spriteImage(motive.pop()), 8, mulberry32(Math.random() * 1e9 | 0))
    return { ...p, eigen: false, soll: mische(p.rects.filter(r => r.w * r.h > 1), Math.random), }
  }

  /* Kasten, Mulden und Zahlen. Gelandete Steine kommen nach und nach dazu. */
  function tafel() {
    if (!brett || !HOME.col) return
    const d = Math.min(2, devicePixelRatio || 1)
    const neu = [brett.nr, HOME.col, HOME.hh, d].join()
    if (neu === brettSchluessel) return
    const wechsel = brettSchluessel && feld && feld.p !== brett ? lager : null
    brettSchluessel = neu
    const p = brett
    const w = HOME.col
    const h = HOME.hh
    const offen = p.rects.find(r => !p.soll.includes(r) && r.w * r.h > 1) || p.rects[0]
    const vw = Math.min(p.W, ZELLEN)
    const vh = Math.min(p.H, ZELLEN)
    const x0 = p.eigen ? klemme(offen.x - (vw >> 1), 0, p.W - vw) : 0
    const y0 = p.eigen ? klemme(offen.y - (vh >> 1), 0, p.H - vh) : 0
    const s = Math.floor(Math.min((w - 34) / vw, (h - 40) / vh) * d) / d
    const ox = Math.round((w - vw * s) / 2 * d) / d
    const oy = Math.round((h - 6 - vh * s) / 2 * d) / d
    if (hero.width !== Math.round(w * d) || hero.height !== Math.round(h * d)) {
      hero.width = Math.round(w * d)
      hero.height = Math.round(h * d)
    }
    lager = document.createElement('canvas')
    lager.width = hero.width
    lager.height = hero.height
    const c = lager.getContext('2d')
    c.scale(d, d)
    feld = { p, s, ox, oy, x0, y0, vw, vh, w, h, d, }
    /* Kasten: dunkles Holz mit gefaster Kante, wirft Schatten auf das helle Glas */
    const f = 9
    c.save()
    c.shadowColor = 'rgba(96,52,8,.62)'
    c.shadowBlur = 16 * d
    c.shadowOffsetY = 7 * d
    c.fillStyle = '#26344a'
    glasPath(c, ox - f, oy - f, vw * s + f * 2, vh * s + f * 2, 7)
    c.fill()
    c.restore()
    const g = c.createLinearGradient(0, oy - f, 0, oy + vh * s + f)
    g.addColorStop(0, '#5d7596'); g.addColorStop(0.06, '#35496a'); g.addColorStop(0.94, '#25354f'); g.addColorStop(1, '#121b2b')
    c.fillStyle = g
    glasPath(c, ox - f, oy - f, vw * s + f * 2, vh * s + f * 2, 7)
    c.fill()
    c.strokeStyle = 'rgba(180,210,245,.5)'
    c.lineWidth = 1
    glasPath(c, ox - f + 0.5, oy - f + 0.5, vw * s + f * 2 - 1, vh * s + f * 2 - 1, 6.5)
    c.stroke()
    c.fillStyle = '#131c2a'
    glasPath(c, ox - 2, oy - 2, vw * s + 4, vh * s + 4, 3)
    c.fill()
    c.save()
    c.beginPath(); c.rect(ox, oy, vw * s, vh * s); c.clip()
    const mulde = glasWell(Math.max(2, Math.round(s * d)))
    for (let y = 0; y < vh; y++) for (let x = 0; x < vw; x++) c.drawImage(mulde, ox + x * s, oy + y * s, s, s)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    for (const r of p.rects) if (r.w * r.h > 1) glasNumber(c, r.w * r.h, ox + (r.cx - x0) * s, oy + (r.cy - y0) * s, s, '#ffffff')
    for (const r of p.rects) if (r.w * r.h === 1) steinLegen(c, r)
    c.restore()
    const now = performance.now()
    const da = folge && folge.p === p ? folge.liegt : 0
    for (let i = 0; i < da; i++) steinLegen(c, p.soll[i])
    folge = {
      p, liegt: da, alt: wechsel, altAb: now,
      /* eigenes Bild zügig, fremde Motive in aller Ruhe */
      ab: now + (wechsel ? 700 : aufbau.fertig ? 250 : 800),
      schritt: p.eigen ? klemme(1500 / Math.max(1, p.soll.length), 24, 130) : 620,
      dauer: p.eigen ? 260 : 430, glanz: 0,
    }
    if (reduce) {
      while (folge.liegt < p.soll.length) steinLegen(c, p.soll[folge.liegt++])
    }
    brettZeigen(now)
  }
  const ort2 = r => [feld.ox + (r.x - feld.x0) * feld.s, feld.oy + (r.y - feld.y0) * feld.s, r.w * feld.s, r.h * feld.s]
  const farbeVon = r => feld.p.colors[feld.p.cells[r.cy * feld.p.W + r.cx]]
  const sichtbar = r => r.x < feld.x0 + feld.vw && r.y < feld.y0 + feld.vh && r.x + r.w > feld.x0 && r.y + r.h > feld.y0
  function kasten(c) {
    c.beginPath()
    c.rect(feld.ox - 1, feld.oy - 1, feld.vw * feld.s + 2, feld.vh * feld.s + 2)
    c.clip()
  }
  function steinLegen(c, r) {
    if (!sichtbar(r)) return
    const [x, y, w, h] = ort2(r)
    const { s, } = feld
    c.save()
    kasten(c)
    /* Der Stein färbt das Licht auf dem Boden um sich herum */
    const q = c.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, Math.max(w, h) / 2 + s * 1.1)
    const [a, b, e] = hex2rgb(farbeVon(r))
    q.addColorStop(0, `rgba(${a},${b},${e},.5)`); q.addColorStop(1, `rgba(${a},${b},${e},0)`)
    c.globalCompositeOperation = 'lighter'
    c.globalAlpha = 0.45
    c.fillStyle = q
    c.fillRect(x - s * 1.2, y - s * 1.2, w + s * 2.4, h + s * 2.4)
    c.globalCompositeOperation = 'source-over'
    c.globalAlpha = 1
    glasTile(c, x, y, w, h, farbeVon(r), s, 1, r.w, r.h)
    c.restore()
  }
  function brettZeigen(now) {
    const c = hero.getContext('2d')
    const { d, w, h, s, } = feld
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.globalAlpha = 1
    c.clearRect(0, 0, hero.width, hero.height)
    c.drawImage(lager, 0, 0)
    if (folge.alt) {
      c.globalAlpha = 1 - klemme((now - folge.altAb) / 600, 0, 1)
      c.drawImage(folge.alt, 0, 0)
      c.globalAlpha = 1
    }
    c.scale(d, d)
    for (let i = folge.liegt; i < folge.p.soll.length; i++) {
      const t = (now - folge.ab - i * folge.schritt) / folge.dauer
      if (t <= 0) break
      const r = folge.p.soll[i]
      if (!sichtbar(r)) continue
      const [x, y, b, e] = ort2(r)
      /* Der Stein kommt von vorn, setzt auf und drückt sich kurz in die Mulde */
      const k = t < 0.62 ? 1 + 0.34 * Math.pow(1 - t / 0.62, 2) : 1 - 0.045 * Math.sin((t - 0.62) / 0.38 * Math.PI)
      const hoch = t < 0.62 ? Math.pow(1 - t / 0.62, 2) : 0
      c.save()
      c.globalAlpha = Math.min(1, t * 4)
      c.fillStyle = `rgba(0,0,0,${0.34 * Math.min(1, t * 3)})`
      glasPath(c, x + 2 + hoch * 8, y + 3 + hoch * 15, b - 4, e - 4, s * 0.15)
      c.fill()
      c.translate(x + b / 2, y + e / 2 - hoch * s * 0.8)
      c.scale(k, k)
      glasTile(c, -b / 2, -e / 2, b, e, farbeVon(r), s, 1, r.w, r.h)
      if (t > 0.55) {
        glasPath(c, -b / 2, -e / 2, b, e, s * 0.15)
        c.fillStyle = `rgba(255,255,255,${0.5 * (1 - (t - 0.55) / 0.45)})`
        c.fill()
      }
      c.restore()
    }
    /* Ist alles gelegt, läuft Licht einmal schräg über die Steine */
    if (folge.glanz) {
      const t = (now - folge.glanz) / 1100
      if (t > 0 && t < 1) {
        const x = feld.ox + (feld.vw + feld.vh) * s * (t * 1.25 - 0.12)
        c.save()
        kasten(c)
        c.globalCompositeOperation = 'overlay'
        c.translate(x, feld.oy)
        c.transform(1, 0, -1, 1, 0, 0)
        const g = c.createLinearGradient(-s * 2, 0, s * 2, 0)
        g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)')
        c.fillStyle = g
        c.fillRect(-s * 2, 0, s * 4, feld.vh * s)
        c.restore()
      }
    }
  }
  let stumm = false
  function brettTakt(now) {
    if (!folge || reduce || folge.p !== brett) return false
    const F = folge
    const n = F.p.soll.length
    const faellt = F.liegt < n && now > F.ab + F.liegt * F.schritt
    const blendet = F.alt && now < F.altAb + 650
    while (F.liegt < n && now >= F.ab + F.liegt * F.schritt + F.dauer) {
      steinLegen(lager.getContext('2d'), F.p.soll[F.liegt++])
      if (F.liegt === n) F.glanz = now + (F.p.eigen ? 500 : 350)
    }
    if (F.alt && !blendet) F.alt = null
    const glaenzt = F.glanz && now > F.glanz && now < F.glanz + 1150
    if (F.glanz && now > F.glanz + (F.p.eigen ? 9000 : 5200)) {
      if (F.p.eigen) F.glanz = now
      else if (!stumm) {
        stumm = true
        brettHolen().then(p => {
          stumm = false
          if (p && home.classList.contains('on') && !saves().length) {
            brett = p
            p.nr = ++zaehler
            tafel()
          }
        }).catch(() => { stumm = false })
      }
    }
    if (!faellt && !blendet && !glaenzt && !F.rest) return false
    F.rest = faellt || blendet || glaenzt
    brettZeigen(now)
    return !!F.rest
  }
  let zaehler = 0
  spiel.logo = () => {}
  spiel.hero = () => {
    ++heroRun
    const sv = saves()[0]
    const n = stand()
    const jetzt = sv ? sv.sid + sv.at : n ? n.id : today()
    if (jetzt === brettVon) return
    brettVon = jetzt
    brettHolen().then(p => {
      if (jetzt !== brettVon || !p) return
      brett = p
      p.nr = ++zaehler
      tafel()
      weiterlaufen()
    }).catch(() => {})
  }

  /* ---------- Start ---------- */
  Shell.look = { layout: anordnen, druck, klang, sheet: blatt, }
  /* Der Knopf zur Sammlung kann nachträglich erscheinen, dann ordnet sich die Kopfzeile neu */
  new MutationObserver(() => { if (home.classList.contains('on')) anordnen() }).observe(alle, { attributes: true, attributeFilter: ['hidden'], })
  const los = () => {
    if (!home.classList.contains('on')) return
    refreshHome()
    /* Die Landschaft erst nach dem Aufbau holen, damit die ersten Bilder flüssig laufen */
    setTimeout(() => { if (GLF && guteStufe < STAND) GLF.szene(szene()) }, reduce ? 50 : 950)
  }
  if (document.fonts && document.fonts.status !== 'loaded') Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 600))]).then(los)
  else los()
})()
