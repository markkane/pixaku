/* ================= Ninja Gewinner, Look der App: die Halle bei Nacht =================
   Die Startseite ist die Startplattform. Der eigene Ninja steht im Scheinwerfer auf dem Hauptknopf, dahinter wartet der Drachenturm.
   An seinen sechs Ringen brennt für jede geschaffte Turnierrunde ein Licht. Bedient wird mit Bahnen statt Kacheln.
   Die vorhandenen Knöpfe ziehen nur um, ihre Aufgaben und Kennungen bleiben. */
(() => {
  const spiel = Shell.games.find(g => g.id === 'ninja')
  if (!spiel) return
  document.documentElement.id = 'ninjaApp'
  BRAND.skin = 'rund'
  setSkin('rund')

  const TAU = Math.PI * 2
  const FIGUR = 1.95
  const bau = (tag, id, html = '') => {
    const e = document.createElement(tag)
    if (id) e.id = id
    e.innerHTML = html
    return e
  }

  /* ---------- Umbau der Startseite ---------- */
  const hm = $('.hm')
  const oben = $('.hm-top')
  const menue = $('.gmenu[data-game="ninja"]')
  const marke = bau('div', 'ninjaMarke', '<b>Ninja</b><b>Gewinner</b>')
  marke.setAttribute('aria-hidden', 'true')
  $('.z1').append(marke)
  oben.prepend($('#ninjaShopBtn'))
  $('.z2').append($('#ninjaLookBtn'))
  const bahnen = bau('div', 'ninjaBahnen')
  bahnen.append($('#ninjaTourBtn'), $('#ninjaTrain'), $('#ninjaRnd'))
  menue.append($('#ninjaPlay'), bahnen)
  for (const id of ['ninjaRules', 'ninjaBest']) $('#' + id).hidden = true
  for (const d of menue.querySelectorAll('.duo')) d.remove()
  const bahn = (id, titel) => { $('#' + id).innerHTML = `<b>${titel}</b><span></span>` }
  bahn('ninjaTourBtn', 'Turnier')
  bahn('ninjaTrain', 'Training')
  bahn('ninjaRnd', 'Zufallsparcours')
  $('#ninjaPlay').innerHTML = '<b>Parcours des Tages</b><span id="ninjaHeute"></span><i id="ninjaStrecke" aria-hidden="true"></i>'
  const stufe = $('#ninjaSkTag')
  $('#ninjaLookBtn').innerHTML = '<b>Mein Ninja</b>'
  $('#ninjaLookBtn').append(stufe)
  stufe.textContent = 'Stufe frei'

  /* ---------- Zähler ---------- */
  const turnierStand = () => {
    const ts = ninjaTourSave()
    const sieg = ts.won === ts.season
    return { ts, sieg, geschafft: sieg ? 6 : Math.max(0, ts.best + 1), }
  }
  const homeAlt = spiel.onHome
  spiel.onHome = () => {
    homeAlt()
    const C = ninjaToday()
    const db = ninjaSave.get('bday', 0)
    const zeit = db && db.date === today() ? db.t : 0
    const { ts, sieg, geschafft, } = turnierStand()
    $('#ninjaHeute').textContent = zeit ? `Deine Zeit heute: ${ninjaT(zeit)} s` : `${C.zones.length} Hindernisse, jeden Tag neu`
    $('#ninjaStrecke').innerHTML = C.zones.map(z => {
      const art = NINJA_CATS.find(g => g.ks.includes(z.type))
      return `<u style="background:${art ? art.col : '#ffffff'}"></u>`
    }).join('')
    $('#ninjaTourBtn span').innerHTML = `<i class="ninjaRunden" aria-hidden="true">${NINJA_TOUR.map((r, i) => `<u${i < geschafft ? ' class="an"' : ''}></u>`).join('')}</i>${sieg ? 'gewonnen' : ts.best >= 0 ? NINJA_TOUR[Math.min(5, ts.best + 1)].name + ' ist offen' : 'sechs Runden'}`
    const trainiert = ninjaStats().pracK.length
    $('#ninjaTrain span').textContent = trainiert ? `${trainiert} von ${NINJA_CATS.reduce((n, g) => n + g.ks.length, 0)} geübt` : 'Hindernisse üben'
    $('#ninjaRnd span').textContent = NINJA.DIFF[ninjaDiff()].name
    $('#ninjaShopBtn').innerHTML = `<i class="ninjaCoin"></i><b>${ninjaCoins()}</b><span>Shop</span>`
  }

  /* ---------- Bühnenbild ---------- */
  const flaeche = $('#hero')
  let raum = null
  let kulisse = null
  let abgang = 0

  /* Alles hängt am Hauptknopf: seine Oberkante ist die Plattform, auf der der Ninja steht */
  function vermessen() {
    const r = $('#ninjaPlay').getBoundingClientRect()
    const b = $('#home').getBoundingClientRect()
    const m = marke.getBoundingClientRect()
    const W = b.width
    const H = b.height
    const y = r.top - b.top
    const quer = W > H * 1.2
    const frei = y - (m.bottom - b.top) + (quer ? 30 : 46)
    const u = Math.max(48, Math.min(quer ? 92 : 210, frei / FIGUR, W * 0.29))
    const x = r.left - b.left + Math.max(Math.min(r.width * 0.36, 190), quer ? 0 : u * 1.36)
    return { W, H, y, u, x, x0: r.left - b.left, x1: r.right - b.left, y1: r.bottom - b.top, }
  }

  function anordnen() {
    if (!hm.clientWidth) return
    raum = vermessen()
    HOME.col = Math.round(raum.W)
    HOME.hh = Math.round(raum.H)
    flaeche.style.width = raum.W + 'px'
    flaeche.style.height = raum.H + 'px'
    const knopf = $('#ninjaLookBtn')
    const z = $('.z2').getBoundingClientRect()
    knopf.style.left = raum.x - raum.u * 0.75 - z.left + 'px'
    knopf.style.top = raum.y - raum.u * FIGUR - z.top + 'px'
    knopf.style.width = raum.u * 1.5 + 'px'
    knopf.style.height = raum.u * FIGUR + 'px'
    kulisse = null
  }

  /* Fachwerk zwischen zwei Gurten, waagerecht oder senkrecht */
  function fachwerk(c, x, y, w, h, feld, farbe, strich) {
    c.strokeStyle = farbe
    c.lineWidth = strich
    c.beginPath()
    if (w > h) {
      c.moveTo(x, y); c.lineTo(x + w, y); c.moveTo(x, y + h); c.lineTo(x + w, y + h)
      for (let i = 0; i * feld < w; i++) { const a = x + i * feld; c.moveTo(a, y + (i % 2 ? h : 0)); c.lineTo(a + feld, y + (i % 2 ? 0 : h)) }
    } else {
      c.moveTo(x, y); c.lineTo(x, y + h); c.moveTo(x + w, y); c.lineTo(x + w, y + h)
      for (let i = 0; i * feld < h; i++) { const a = y + i * feld; c.moveTo(x + (i % 2 ? w : 0), a); c.lineTo(x + (i % 2 ? 0 : w), Math.min(y + h, a + feld)) }
    }
    c.stroke()
  }

  /* Der Turm der letzten Runde. Unten breit, oben schmal, sechs Ringe, darüber der Drachenkopf als Wetterfahne. */
  function turm(c, r) {
    const fuss = r.y - r.tief + 2
    const breit = Math.min(64, r.W * 0.13)
    const hoch = Math.min(fuss - r.ty - 60 - breit * 1.4, r.W * 1.15)
    /* Im Querformat fehlt die Höhe, dort bleibt der Turm weg */
    if (hoch < 150) return
    const mitte = Math.min(r.x1 - 30, r.x + Math.max(r.u * 1.75, r.W * 0.36))
    const an = turnierStand().geschafft
    const bei = q => breit * (1 - q * 0.52)
    const dunkel = '#0b0826'
    c.fillStyle = 'rgba(10,7,36,.72)'
    c.beginPath(); c.moveTo(mitte - bei(0), fuss); c.lineTo(mitte - bei(1), fuss - hoch); c.lineTo(mitte + bei(1), fuss - hoch); c.lineTo(mitte + bei(0), fuss); c.fill()
    c.strokeStyle = '#4b3b94'
    c.lineWidth = 1.6
    c.beginPath()
    for (let i = 0; i < 12; i++) {
      const a = i / 12
      const b = (i + 1) / 12
      c.moveTo(mitte - bei(a), fuss - hoch * a); c.lineTo(mitte + bei(b), fuss - hoch * b)
      c.moveTo(mitte + bei(a), fuss - hoch * a); c.lineTo(mitte - bei(b), fuss - hoch * b)
    }
    c.stroke()
    c.strokeStyle = '#7a66d2'
    c.lineWidth = 3
    c.beginPath()
    for (const s of [-1, 1]) { c.moveTo(mitte + s * bei(0), fuss); c.lineTo(mitte + s * bei(1), fuss - hoch) }
    c.stroke()
    for (let i = 0; i < 6; i++) {
      const q = (i + 0.7) / 6
      const y = fuss - hoch * q
      const b = bei(q) + 7
      const hell = i < an
      if (hell) {
        const g = c.createRadialGradient(mitte, y, 0, mitte, y, b * 2.1)
        g.addColorStop(0, 'rgba(255,190,70,.5)'); g.addColorStop(1, 'rgba(255,190,70,0)')
        c.fillStyle = g
        c.fillRect(mitte - b * 2.1, y - b * 2.1, b * 4.2, b * 4.2)
      }
      c.fillStyle = dunkel
      c.fillRect(mitte - b - 1, y - 5, b * 2 + 2, 11)
      c.fillStyle = hell ? '#ffd467' : '#38297c'
      c.fillRect(mitte - b, y - 3, b * 2, 6)
      if (hell) { c.fillStyle = '#fff6d8'; c.fillRect(mitte - b + 3, y - 2, b * 2 - 6, 2) }
    }
    /* Drachenkopf im Profil, aus geraden Schnitten, auf einem Mast */
    const k = breit / 44
    const y = fuss - hoch
    c.strokeStyle = '#7a66d2'; c.lineWidth = 3; c.beginPath(); c.moveTo(mitte, y); c.lineTo(mitte, y - 14 * k); c.stroke()
    c.save(); c.translate(mitte - 2 * k, y - 34 * k); c.scale(-k, k)
    c.fillStyle = an >= 6 ? '#ffc23d' : '#ff4b3e'
    c.beginPath()
    ;[[-22, 26], [-24, 12], [-36, 8], [-24, 2], [-38, -10], [-20, -10], [-32, -30], [-8, -17], [2, -15], [9, -22], [13, -12], [30, -7], [37, -9], [39, 0], [33, 3], [31, 9], [27, 3], [22, 9], [18, 4], [8, 8], [12, 13], [17, 9], [21, 14], [25, 10], [32, 15], [22, 21], [6, 22], [2, 26]].forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b)))
    c.closePath(); c.fill()
    c.fillStyle = '#0b0826'; c.beginPath(); c.moveTo(0, -8); c.lineTo(10, -5); c.lineTo(3, -2); c.fill()
    c.restore()
  }

  function publikum(c, W, y, hoch, gross, farben, seed) {
    const z = mulberry32(seed)
    const reihen = Math.ceil(hoch / (gross * 1.25))
    for (let i = 0; i < reihen; i++) {
      const q = i / reihen
      c.fillStyle = farben[0]
      for (let x = (i % 2) * gross * 0.8 - gross; x < W + gross; x += gross * 1.7) {
        const a = x + (z() - 0.5) * gross * 0.5
        const b = y + i * gross * 1.25 + (z() - 0.5) * gross * 0.5 + Math.pow((a / W - 0.5) * 2, 2) * -gross * 1.6
        c.fillStyle = z() < 0.25 ? farben[1] : farben[0]
        c.globalAlpha = 0.45 + q * 0.55
        c.beginPath(); c.arc(a, b, gross * 0.42, 0, TAU); c.fill()
        c.beginPath(); c.ellipse(a, b + gross * 0.95, gross * 0.78, gross * 0.62, 0, 0, TAU); c.fill()
      }
    }
    c.globalAlpha = 1
  }

  /* Der ruhende Teil des Bildes wird einmal gemalt */
  function kulisseMalen(r, d) {
    const cv = document.createElement('canvas')
    cv.width = Math.round(r.W * d)
    cv.height = Math.round(r.H * d)
    const c = cv.getContext('2d')
    c.scale(d, d)
    const g = c.createLinearGradient(0, 0, 0, r.y)
    g.addColorStop(0, '#0a0820'); g.addColorStop(0.45, '#1a1150'); g.addColorStop(0.8, '#3c1f86'); g.addColorStop(1, '#6a2c9c')
    c.fillStyle = g
    c.fillRect(0, 0, r.W, r.H)
    const rang = Math.max(90, r.u * 1.5)
    /* zwei Ränge mit Leuchtbrüstung */
    c.fillStyle = 'rgba(12,8,42,.6)'; c.fillRect(0, r.y - rang * 1.55, r.W, rang * 0.62)
    publikum(c, r.W, r.y - rang * 1.48, rang * 0.5, Math.max(8, r.u * 0.1), ['#241860', '#3a2888'], 5)
    c.fillStyle = '#0d0930'; c.fillRect(0, r.y - rang * 0.98, r.W, 12)
    c.fillStyle = '#e0407c'; c.fillRect(0, r.y - rang * 0.98 + 4, r.W, 2.5)
    publikum(c, r.W, r.y - rang * 0.78, rang * 0.9, Math.max(11, r.u * 0.14), ['#1a1150', '#2c1d74'], 11)
    const dunst = c.createLinearGradient(0, r.y - rang * 0.5, 0, r.y)
    dunst.addColorStop(0, 'rgba(30,14,80,0)'); dunst.addColorStop(1, 'rgba(24,12,66,.85)')
    c.fillStyle = dunst; c.fillRect(0, r.y - rang * 0.5, r.W, rang * 0.5)
    turm(c, r)
    /* unter der Plattform: dunkles Gerüst bis zum unteren Rand */
    c.fillStyle = '#0a0820'; c.fillRect(0, r.y + 6, r.W, r.H)
    c.globalAlpha = 0.5
    for (let x = r.x0 + 26; x < r.x1; x += Math.max(120, (r.x1 - r.x0) / 3.2)) fachwerk(c, x, r.y1, 20, r.H - r.y1, 20, '#231a5a', 2)
    c.globalAlpha = 1
    /* Traverse unter der Decke mit Scheinwerfern */
    const ty = r.ty
    c.fillStyle = 'rgba(6,5,22,.55)'; c.fillRect(0, 0, r.W, ty)
    fachwerk(c, -10, ty, r.W + 20, 16, 17, '#41347f', 2)
    r.lampen.forEach(l => {
      c.save(); c.translate(l.x, ty + 16); c.fillStyle = '#51429a'; c.fillRect(-2, 0, 4, 8)
      c.translate(0, 13); c.rotate(l.w); c.fillStyle = '#15103c'; c.fillRect(-9, -7, 18, 19); c.fillStyle = '#5a4ab0'; c.fillRect(-9, -7, 18, 3); c.fillStyle = '#fff3cf'; c.fillRect(-8, 10, 16, 4); c.restore()
    })
    /* Deckfläche der Plattform, leicht von oben gesehen */
    const tief = r.tief
    const deck = c.createLinearGradient(r.x0, 0, r.x1, 0)
    deck.addColorStop(0, '#5b3fae'); deck.addColorStop(0.45, '#8a62d8'); deck.addColorStop(1, '#4a3398')
    c.fillStyle = deck
    c.beginPath(); c.moveTo(r.x0 - (r.x0 < 8 ? 20 : 0), r.y + 1); c.lineTo(r.x0 + (r.x0 < 8 ? -20 : tief), r.y - tief); c.lineTo(r.x1 - tief * 1.1, r.y - tief); c.lineTo(r.x1, r.y + 1); c.fill()
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(r.x0, r.y - 1, r.x1 - r.x0, 2)
    return cv
  }

  /* Haltungen in Metern, Füße auf 0 */
  function haltung(t) {
    const a = Math.sin(t * 1.9)
    const nick = Math.max(0, Math.sin(t * 0.7)) ** 8
    if (abgang) {
      const q = Math.min(1.6, (performance.now() - abgang) / 260)
      const s = Math.sin(q * 8)
      return { x: q * q * 1.9 + q * 0.5, y: 0, J: { hip: [0, 0.9], sh: [0.2, 1.42], head: [0.3, 1.64], fl: [0.42 * s + 0.1, Math.max(0, 0.25 * Math.cos(q * 8))], fr: [-0.42 * s, Math.max(0, -0.25 * Math.cos(q * 8))], hl: [0.4 - 0.3 * s, 1.2], hr: [0.1 + 0.34 * s, 1.16], }, }
    }
    const b = 0.018 * a
    return { x: 0, y: 0, J: { hip: [0, 0.88 + b], sh: [0.05, 1.43 + b * 1.4], head: [0.09 + nick * 0.02, 1.665 + b * 1.5], fl: [0.3, 0], fr: [-0.27, 0], hl: [0.43, 1.2 + b * 2], hr: [0.31, 1.06 + b * 2.4], }, }
  }

  function kegel(c, x, y, ziel, breite, staerke, farbe) {
    const g = c.createLinearGradient(0, y, 0, ziel[1])
    g.addColorStop(0, `rgba(${farbe},${staerke})`); g.addColorStop(1, `rgba(${farbe},${staerke * 0.16})`)
    c.fillStyle = g
    c.beginPath(); c.moveTo(x - 7, y); c.lineTo(ziel[0] - breite, ziel[1]); c.lineTo(ziel[0] + breite, ziel[1]); c.lineTo(x + 7, y); c.fill()
  }

  function zeichnen(c, d, t) {
    const r = raum
    if (!kulisse) {
      r.ty = Math.max(46, marke.getBoundingClientRect().top - 24)
      r.tief = Math.max(16, r.u * 0.22)
      const nx = r.x + 40
      r.lampen = [
        { x: Math.min(r.W - 60, r.x + r.W * 0.26), ziel: 0, },
        { x: r.W * 0.1, ziel: 1, },
        { x: r.W * 0.88, ziel: 2, },
      ]
      r.lampen.forEach(l => { l.w = -Math.atan2((l.ziel === 0 ? nx : r.W * 0.5) - l.x, r.y - r.ty) })
      kulisse = kulisseMalen(r, d)
    }
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.drawImage(kulisse, 0, 0)
    c.setTransform(d, 0, 0, d, 0, 0)
    c.globalCompositeOperation = 'lighter'
    const ly = r.ty + 40
    const s = Math.sin(t * 0.35)
    kegel(c, r.lampen[1].x, ly, [r.W * (0.62 + 0.12 * s), r.y - r.u * 1.2], r.W * 0.09, 0.2, '130,110,255')
    kegel(c, r.lampen[2].x, ly, [r.W * (0.3 - 0.12 * s), r.y - r.u * 1.2], r.W * 0.09, 0.2, '255,80,140')
    /* Handylichter im Publikum */
    const z = mulberry32(99)
    for (let i = 0; i < 16; i++) {
      const x = z() * r.W
      const y = r.y - r.u * (0.7 + z() * 1.5)
      const a = Math.max(0, Math.sin(t * (0.6 + z()) + i * 2.1))
      c.fillStyle = `rgba(255,240,215,${0.75 * a * a})`
      c.beginPath(); c.arc(x, y, 1.5, 0, TAU); c.fill()
    }
    const h = haltung(t)
    const fx = r.x + h.x * r.u
    const fy = r.y - r.tief * 0.42
    kegel(c, r.lampen[0].x, ly, [r.x, fy], r.u * 0.95, 0.42, '255,232,180')
    const pool = c.createRadialGradient(0, 0, 0, 0, 0, r.u)
    pool.addColorStop(0, 'rgba(255,226,160,.75)'); pool.addColorStop(0.7, 'rgba(255,200,120,.35)'); pool.addColorStop(1, 'rgba(255,200,120,0)')
    c.save(); c.beginPath(); c.rect(0, r.y - r.tief, r.W, r.tief); c.clip(); c.translate(r.x, fy); c.scale(1, 0.16); c.fillStyle = pool; c.beginPath(); c.arc(0, 0, r.u, 0, TAU); c.fill(); c.restore()
    c.globalCompositeOperation = 'source-over'
    /* Der Scheinwerfer hängt rechts vom Ninja, der Schatten fällt nach links */
    const sch = Math.min(1, Math.max(0, h.y))
    c.fillStyle = `rgba(20,8,60,${0.6 - sch * 0.4})`
    c.beginPath(); c.ellipse(fx - r.u * 0.2, fy + 1, r.u * 0.55, r.u * 0.055, 0, 0, TAU); c.fill()
    const ink = ninjaNB.M
    ninjaNB.M = ninjaNB.LICHT.studio[0]
    c.save()
    ninjaFigur.zeichnen(c, r.u, v => fx + v * r.u, v => fy - (v + h.y) * r.u, h.J, t, abgang ? 7 : 2.4, ninjaLook(), { mode: 'pick', x: 0, y: 0, vx: abgang ? 6 : 1, freeze: 0, C: { plat: [], bars: [], zones: [], }, })
    c.restore()
    ninjaNB.M = ink
  }

  spiel.logo = () => {}
  spiel.hero = () => {
    const run = ++heroRun
    if (!raum) return
    const d = Math.min(2, devicePixelRatio || 1)
    flaeche.width = Math.round(raum.W * d)
    flaeche.height = Math.round(raum.H * d)
    kulisse = null
    abgang = 0
    const c = flaeche.getContext('2d')
    let letzte = 0
    const bild = now => {
      if (run !== heroRun || !$('#home').classList.contains('on')) return
      /* 30 Bilder pro Sekunde reichen, unter einem Blatt steht die Bühne still */
      if (now - letzte > 30 && !(sheetOpen && letzte)) { letzte = now; zeichnen(c, d, now / 1000) }
      if (!reduce) requestAnimationFrame(bild)
    }
    bild(performance.now())
  }

  /* Beim Start läuft der Ninja los, dann beginnt der Parcours */
  const los = $('#ninjaPlay').onclick
  $('#ninjaPlay').onclick = () => {
    if (abgang) return
    if (reduce) { los(); return }
    abgang = performance.now()
    tone(220, 0.1, 'square', 0.05)
    tone(440, 0.22, 'square', 0.05, 0.1)
    setTimeout(los, 340)
  }

  /* ---------- Blätter ---------- */
  Shell.look = {
    layout: anordnen,
    sheet(el, fest) {
      const tafel = fest || !!el.querySelector('#ninjaRep')
      el.classList.toggle('ninjaTafel', tafel)
      el.classList.toggle('ninjaSeite', !tafel)
    },
  }
  if (document.fonts) document.fonts.ready.then(() => { if ($('#home').classList.contains('on')) { anordnen(); heroStart() } })
})()
