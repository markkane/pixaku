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
  /* Der Startknopf ist eine Platte mit Dicke: Der Sockel bleibt stehen, die Platte fährt beim Drücken in ihn hinein */
  $('#ninjaPlay').innerHTML = '<em id="ninjaSockel" aria-hidden="true"></em><span id="ninjaPlatte"><b>Parcours des Tages</b><span id="ninjaHeute"></span><i id="ninjaStrecke" aria-hidden="true"></i></span>'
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

  /* ---------- Was der Finger gerade hält ----------
     Die Bühne fragt daraus ab, wie tief die Platte sitzt, wohin die Scheinwerfer schwenken und was der Ninja tut. */
  const TIEFE = 9
  const griff = { art: '', x: 0, y: 0, ab: -1e9, auf: 0, }
  /* 0 bis 1 beim Halten, nach dem Loslassen schwingt der Wert über null hinaus aus */
  const kraft = (now, ab = 40, feder = 15) => {
    const tief = 1 - Math.exp(-(Math.min(now, griff.auf || now) - griff.ab) / ab)
    if (!griff.auf) return tief
    const s = (now - griff.auf) / 1000
    return tief * Math.exp(-s * feder) * Math.cos(s * 26)
  }
  const gespannt = now => !griff.auf || now - griff.auf < 700
  const licht = { q: 0, x: 0, y: 0, }
  const mische = (a, b, q) => a.map((v, i) => v + (b[i] - v) * q)
  const posen = (A, B, q) => Object.fromEntries(Object.keys(A).map(k => [k, mische(A[k], B[k], q)]))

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
    r.turm = { mitte, fuss, hoch, bei, }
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
    return cv
  }

  /* Deckfläche der Plattform, leicht von oben gesehen. Sie sinkt mit der Platte. */
  function deckMalen(c, r, dy) {
    const tief = r.tief
    const y = r.y + dy
    const deck = c.createLinearGradient(r.x0, 0, r.x1, 0)
    deck.addColorStop(0, '#5b3fae'); deck.addColorStop(0.45, '#8a62d8'); deck.addColorStop(1, '#4a3398')
    c.fillStyle = '#0a0820'
    c.fillRect(r.x0, y, r.x1 - r.x0, TIEFE + 8)
    c.fillStyle = deck
    c.beginPath(); c.moveTo(r.x0 - (r.x0 < 8 ? 20 : 0), y + 1); c.lineTo(r.x0 + (r.x0 < 8 ? -20 : tief), y - tief); c.lineTo(r.x1 - tief * 1.1, y - tief); c.lineTo(r.x1, y + 1); c.fill()
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(r.x0, y - 1, r.x1 - r.x0, 2)
  }

  const HOCKE = { hip: [-0.1, 0.5], sh: [0.17, 0.97], head: [0.29, 1.17], fl: [0.3, 0], fr: [-0.27, 0], hl: [-0.3, 0.74], hr: [-0.46, 0.66], }
  const FLUG = { hip: [0, 0.98], sh: [0.2, 1.48], head: [0.3, 1.7], fl: [0.52, 0.62], fr: [-0.5, 0.34], hl: [0.66, 1.92], hr: [-0.3, 1.78], }
  const KRAFTPOSE = { hip: [0, 0.87], sh: [0, 1.42], head: [0.05, 1.66], fl: [0.32, 0], fr: [-0.3, 0], hl: [0.36, 1.86], hr: [-0.34, 1.84], }
  const ZEIGT = { hip: [0.01, 0.84], sh: [0.13, 1.36], head: [0.24, 1.55], fl: [0.3, 0], fr: [-0.27, 0], hl: [0.66, 0.86], hr: [0.2, 1.02], }
  const HIEB = { hip: [0.03, 0.85], sh: [0.14, 1.38], head: [0.18, 1.61], fl: [0.34, 0], fr: [-0.3, 0], hl: [0.82, 1.42], hr: [0.24, 1.2], }
  const HIEB2 = { ...HIEB, hl: [0.32, 1.22], hr: [0.84, 1.36], }
  const STRECKT = { hip: [0, 0.9], sh: [0.02, 1.47], head: [0.04, 1.7], fl: [0.2, 0], fr: [-0.2, 0], hl: [0.14, 2.08], hr: [-0.08, 2.06], }

  /* Zwischendurch macht sich der Ninja warm: abwechselnd zwei schnelle Hiebe und einmal strecken */
  function geste(t, J) {
    const T = t % 9
    const glocke = (a, b) => { const q = (T - a) / (b - a); return q <= 0 || q >= 1 ? 0 : Math.min(1, Math.sin(q * Math.PI) * 1.5) }
    if (Math.floor(t / 9) % 2) return posen(J, STRECKT, glocke(5.4, 7.8))
    J = posen(J, HIEB, glocke(5.2, 5.62))
    J = posen(J, HIEB2, glocke(5.56, 5.98))
    return posen(J, HIEB, glocke(6.5, 6.95))
  }

  /* Haltungen in Metern, Füße auf 0 */
  function haltung(t) {
    const a = Math.sin(t * 1.9)
    const now = performance.now()
    if (abgang) {
      /* Erst strecken, dann im Bogen nach rechts oben aus dem Bild */
      const ms = now - abgang
      const q = Math.max(0, ms - 40) / 360
      return { x: 2.5 * q * (0.6 + q * 0.5), y: Math.max(0, 2.5 * q - 0.85 * q * q), J: posen(HOCKE, FLUG, Math.min(1, ms / 90)), }
    }
    const nick = Math.max(0, Math.sin(t * 0.7)) ** 8
    const b = 0.018 * a
    let J = { hip: [0, 0.88 + b], sh: [0.05, 1.43 + b * 1.4], head: [0.09 + nick * 0.02, 1.665 + b * 1.5], fl: [0.3, 0], fr: [-0.27, 0], hl: [0.43, 1.2 + b * 2], hr: [0.31, 1.06 + b * 2.4], }
    if (!gespannt(now)) return { x: 0, y: 0, J: reduce ? J : geste(t, J), }
    if (griff.art === 'start') {
      /* Je länger gehalten wird, desto tiefer geht er, und desto mehr zittert die Spannung */
      const k = Math.max(-0.12, kraft(now, 70, 9))
      const lang = griff.auf ? 0 : Math.min(1, (now - griff.ab) / 900)
      J = posen(J, HOCKE, Math.min(1.08, k * (0.9 + lang * 0.16)))
      const z = Math.sin(now / 17) * 0.008 * lang
      for (const g of ['hip', 'sh', 'head', 'hl', 'hr']) J[g] = [J[g][0] + z, J[g][1]]
    } else if (griff.art) J = posen(J, griff.art === 'ninja' ? KRAFTPOSE : ZEIGT, Math.max(0, kraft(now, 60, 7)))
    return { x: 0, y: 0, J, }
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
    const now = performance.now()
    const hebel = gespannt(now) ? kraft(now) : 0
    const sinkt = griff.art === 'start' ? hebel * TIEFE : 0
    /* Die beiden bewegten Scheinwerfer zucken zu dem, was der Finger hält */
    const dt = Math.min(0.1, t - (licht.t || t))
    licht.t = t
    const ruft = griff.art && !griff.auf
    licht.q += ((ruft ? 1 : 0) - licht.q) * (1 - Math.exp(-dt / (ruft ? 0.045 : 0.32)))
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.drawImage(kulisse, 0, 0)
    c.setTransform(d, 0, 0, d, 0, 0)
    /* Leuchtstäbe wiegen sich im Publikum */
    const zs = mulberry32(41)
    c.lineCap = 'round'
    for (let i = 0; i < 11; i++) {
      const x = ((i + 0.2 + zs() * 0.6) / 11) * r.W
      const y = r.y - r.u * (0.42 + zs() * 0.62)
      const w = Math.sin(t * 1.5 + i * 0.55) * 0.42
      const l = r.u * 0.15
      c.strokeStyle = ['rgba(255,86,140,.62)', 'rgba(110,220,255,.55)', 'rgba(255,205,90,.55)'][i % 3]
      c.lineWidth = Math.max(2, r.u * 0.026)
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(w) * l, y - Math.cos(w) * l); c.stroke()
    }
    c.lineCap = 'butt'
    c.globalCompositeOperation = 'lighter'
    const ly = r.ty + 40
    const s = Math.sin(t * 0.35)
    const q = licht.q
    for (const [l, farbe, seite] of [[r.lampen[1], '130,110,255', 1], [r.lampen[2], '255,80,140', -1]]) {
      const ruhe = [r.W * (0.5 + seite * (0.12 + 0.12 * s)), r.y - r.u * 1.2]
      const ziel = mische(ruhe, [licht.x + seite * 10, licht.y], q)
      const hell = 0.2 + q * 0.34
      kegel(c, l.x, ly, ziel, r.W * (0.09 + q * 0.05), hell, farbe)
      if (q > 0.02) {
        /* Lichtfleck auf der getroffenen Bahn */
        const R = r.W * 0.34
        const g = c.createRadialGradient(0, 0, 0, 0, 0, R)
        g.addColorStop(0, `rgba(${farbe},${0.5 * q})`); g.addColorStop(1, `rgba(${farbe},0)`)
        c.save(); c.translate(...ziel); c.scale(1, 0.32); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.restore()
      }
    }
    /* Wer das Turnier anfasst, sieht die Ringe des Turms von unten nach oben angehen */
    if (r.turm && griff.art === 'turnier' && gespannt(now)) {
      const T = r.turm
      const aus = griff.auf ? Math.max(0, 1 - (now - griff.auf) / 420) : 1
      const bis = griff.auf ? 6 : (now - griff.ab) / 55
      for (let i = 0; i < 6; i++) {
        const an = Math.min(1, Math.max(0, bis - i)) * aus
        if (!an) continue
        const h = (i + 0.7) / 6
        const b = T.bei(h) + 7
        const y = T.fuss - T.hoch * h
        const g = c.createRadialGradient(T.mitte, y, 0, T.mitte, y, b * 1.7)
        g.addColorStop(0, `rgba(255,190,70,${0.5 * an})`); g.addColorStop(1, 'rgba(255,190,70,0)')
        c.fillStyle = g; c.fillRect(T.mitte - b * 1.7, y - b * 1.7, b * 3.4, b * 3.4)
        c.fillStyle = `rgba(255,212,103,${an})`; c.fillRect(T.mitte - b, y - 3, b * 2, 6)
      }
    }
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
    const fy = r.y + sinkt - r.tief * 0.42
    c.globalCompositeOperation = 'source-over'
    deckMalen(c, r, sinkt)
    c.globalCompositeOperation = 'lighter'
    /* Der Hauptscheinwerfer flammt auf, wenn es losgeht, und tritt zurück, wenn eine Bahn dran ist */
    const flamme = griff.art === 'start' || abgang ? Math.max(0, abgang ? 1 : hebel) : 0
    kegel(c, r.lampen[0].x, ly, [r.x, fy], r.u * (0.95 + flamme * 0.14), 0.42 + flamme * 0.3 - (griff.art === 'start' ? 0 : q * 0.16), '255,232,180')
    /* Staub im Lichtkegel */
    const zk = mulberry32(7)
    for (let i = 0; i < 16; i++) {
      const weg = (zk() + t * (0.018 + zk() * 0.02)) % 1
      const h = 1 - weg
      const quer = (zk() * 2 - 1) * (0.15 + h * 0.75) + Math.sin(t * 0.5 + i) * 0.05
      const x = r.lampen[0].x + (r.x - r.lampen[0].x) * h + quer * r.u * h
      c.fillStyle = `rgba(255,236,196,${Math.sin(weg * Math.PI) * 0.55})`
      c.fillRect(x, ly + (fy - ly) * h, 1.6, 1.6)
    }
    const pool = c.createRadialGradient(0, 0, 0, 0, 0, r.u)
    pool.addColorStop(0, 'rgba(255,226,160,.75)'); pool.addColorStop(0.7, 'rgba(255,200,120,.35)'); pool.addColorStop(1, 'rgba(255,200,120,0)')
    c.save(); c.beginPath(); c.rect(0, r.y + sinkt - r.tief, r.W, r.tief); c.clip(); c.translate(r.x, fy); c.scale(1, 0.16); c.fillStyle = pool; c.beginPath(); c.arc(0, 0, r.u, 0, TAU); c.fill(); c.restore()
    c.globalCompositeOperation = 'source-over'
    /* Der Scheinwerfer hängt rechts vom Ninja, der Schatten fällt nach links */
    const sch = Math.min(1, Math.max(0, h.y))
    c.fillStyle = `rgba(20,8,60,${0.6 - sch * 0.4})`
    if (sinkt > 0.5) {
      /* Licht tritt unter der eingedrückten Platte aus */
      const g = c.createLinearGradient(0, r.y1, 0, r.y1 + 46)
      g.addColorStop(0, `rgba(255,190,70,${0.55 * hebel})`); g.addColorStop(1, 'rgba(255,190,70,0)')
      const sch0 = c.fillStyle
      c.fillStyle = g; c.fillRect(r.x0, r.y1, r.x1 - r.x0 - 20, 46); c.fillStyle = sch0
    }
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
      /* In Ruhe reichen 30 Bilder pro Sekunde, unter dem Finger läuft sie voll mit, unter einem Blatt steht sie still */
      if ((now - letzte > 30 || gespannt(now) || abgang) && !(sheetOpen && letzte)) { letzte = now; zeichnen(c, d, now / 1000) }
      if (!reduce) requestAnimationFrame(bild)
    }
    bild(performance.now())
  }

  /* ---------- Übergang: Die gedrückte Platte wächst über das Bild und fährt dann wie ein Tor nach oben weg ---------- */
  const tor = bau('div', 'ninjaTor')
  tor.setAttribute('aria-hidden', 'true')
  document.body.append(tor)
  let faehrt = false
  function durchsTor(el, farbe, tun) {
    if (faehrt) return
    if (reduce) { tun(); return }
    faehrt = true
    const k = el.getBoundingClientRect()
    const mitte = k.top + k.height / 2
    const hoch = (Math.max(mitte, innerHeight - mitte) * 2 + innerWidth * 0.3) / k.height
    Object.assign(tor.style, { top: k.top + 'px', height: k.height + 'px', background: farbe, display: 'block', })
    const zu = tor.animate([{ transform: 'none', }, { transform: `skewY(-5deg) scaleY(${hoch})`, }], { duration: 210, easing: 'cubic-bezier(.5,0,.7,.4)', fill: 'forwards', })
    zu.onfinish = () => {
      try { tun() } finally {
        requestAnimationFrame(() => requestAnimationFrame(() => {
          const auf = tor.animate([{ transform: `skewY(-5deg) scaleY(${hoch})`, }, { transform: `translateY(-${Math.round(innerHeight * 1.5)}px) skewY(-5deg) scaleY(${hoch})`, }], { duration: 340, easing: 'cubic-bezier(.5,0,.75,.5)', fill: 'forwards', })
          auf.onfinish = () => { tor.style.display = ''; zu.cancel(); auf.cancel(); faehrt = false }
        }))
      }
    }
  }

  /* Beim Loslassen springt der Ninja ab, dann schließt sich das Tor, dahinter beginnt der Parcours */
  const los = $('#ninjaPlay').onclick
  $('#ninjaPlay').onclick = () => {
    if (!reduce && !abgang) abgang = performance.now()
    setTimeout(() => durchsTor($('#ninjaPlay'), 'linear-gradient(180deg,#ffd873,#ffb52e 62%,#f59a1c)', los), reduce ? 0 : 50)
  }
  const zufall = $('#ninjaRnd').onclick
  $('#ninjaRnd').onclick = () => durchsTor($('#ninjaRnd'), '#6b56d8', zufall)

  /* ---------- Klang: Tatami, Holz und gedämpftes Metall ----------
     Alles kurz und tief, jede Wiederholung klingt ein wenig anders. */
  let rauschen = null
  const bereit = () => {
    if (!S.sound) return null
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)()
      if (AC.state === 'suspended') AC.resume()
      if (!rauschen) {
        rauschen = AC.createBuffer(1, AC.sampleRate * 0.5, AC.sampleRate)
        const w = rauschen.getChannelData(0)
        for (let i = 0; i < w.length; i++) w[i] = Math.random() * 2 - 1
      }
      return AC
    } catch (e) { return null }
  }
  const huelle = (ac, t, d, v) => {
    const g = ac.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(v, t + 0.003)
    g.gain.exponentialRampToValueAtTime(0.0001, t + d)
    g.connect(ac.destination)
    return g
  }
  const ton = (f, f2, d, v, w = 0) => {
    const ac = bereit()
    if (!ac) return
    const t = ac.currentTime + w
    const o = ac.createOscillator()
    o.frequency.setValueAtTime(f, t)
    o.frequency.exponentialRampToValueAtTime(f2, t + d * 0.7)
    o.connect(huelle(ac, t, d, v))
    o.start(t); o.stop(t + d + 0.02)
  }
  const schlag = (art, f, f2, d, v, w = 0) => {
    const ac = bereit()
    if (!ac) return
    const t = ac.currentTime + w
    const n = ac.createBufferSource()
    const q = ac.createBiquadFilter()
    n.buffer = rauschen
    q.type = art
    q.Q.value = 0.9
    q.frequency.setValueAtTime(f, t)
    q.frequency.exponentialRampToValueAtTime(f2, t + d)
    n.connect(q); q.connect(huelle(ac, t, d, v))
    n.start(t, Math.random() * 0.1); n.stop(t + Math.min(0.38, d) + 0.02)
  }
  const KLEIN = '.ib,.ninjaStern,.ninjaSw button,.ninjaChips button,.ninjaOSx,#ninjaSuchX,#ninjaShopBtn,#ninjaLookBtn'
  const SCHALTER = '[role=switch],.seg button,.ninjaOwnBtns button,[aria-expanded],summary,#ninjaRep button,.ninjaOwnCnt button'
  let zuletzt = -1e9
  const klang = (el, phase) => {
    zuletzt = performance.now()
    const p = 0.95 + Math.random() * 0.1
    const ab = phase === 'ab'
    if (el.id === 'ninjaPlay') {
      if (ab) {
        ton(104 * p, 48, 0.2, 0.2)
        schlag('lowpass', 420, 160, 0.09, 0.2)
        for (const [f, v] of [[311, 0.018], [524, 0.012], [816, 0.007]]) ton(f * p, f * p * 0.995, 0.3, v)
      } else {
        schlag('bandpass', 420, 2600, 0.3, 0.09)
        for (const [f, v, d] of [[174, 0.06, 0.9], [258, 0.03, 0.7], [352, 0.026, 0.55], [477, 0.014, 0.4]]) ton(f, f * 0.997, d, v)
      }
    } else if (el.matches(KLEIN)) {
      if (ab) { ton(430 * p, 320, 0.045, 0.07); schlag('bandpass', 2300 * p, 1700, 0.014, 0.08) } else ton(570 * p, 640, 0.04, 0.035)
    } else if (el.matches(SCHALTER)) {
      if (ab) { ton(210 * p, 150, 0.05, 0.08); schlag('bandpass', 1500 * p, 1100, 0.016, 0.08) } else { ton(520 * p, 500, 0.05, 0.05); schlag('bandpass', 3000 * p, 2400, 0.012, 0.07) }
    } else if (ab) {
      ton(138 * p, 74, 0.11, 0.13)
      schlag('lowpass', 560 * p, 200, 0.07, 0.2)
      schlag('bandpass', 1900 * p, 1500, 0.012, 0.05)
    } else {
      ton(176 * p, 262 * p, 0.07, 0.05)
      schlag('bandpass', 1300 * p, 1900, 0.03, 0.035)
    }
    return true
  }
  /* Der Tick vieler Klickbehandlungen steckt schon im Druckklang, gleich danach bleibt er stumm */
  const tickAlt = sfx.tick
  sfx.tick = () => { if (performance.now() - zuletzt > 320) tickAlt() }

  /* ---------- Antwort der Fläche ---------- */
  const ARTEN = { ninjaPlay: 'start', ninjaTourBtn: 'turnier', ninjaTrain: 'bahn', ninjaRnd: 'bahn', ninjaLookBtn: 'ninja', }
  function druck(el, phase) {
    const blatt = el.closest('#sheet')
    if (blatt) {
      if (phase === 'ab') blatt.style.setProperty('--ninjaNeigt', (((el.getBoundingClientRect().left + el.offsetWidth / 2) / innerWidth - 0.5) * 1.6).toFixed(2) + 'deg')
      blatt.classList.toggle('ninjaGibtNach', phase === 'ab')
      return
    }
    if (!$('#home').classList.contains('on') || !ARTEN[el.id]) return
    const now = performance.now()
    if (phase === 'ab') {
      const k = el.getBoundingClientRect()
      Object.assign(griff, { art: ARTEN[el.id], ab: now, auf: 0, })
      licht.x = el.id === 'ninjaLookBtn' || el.id === 'ninjaPlay' ? raum.x : k.left + k.width * 0.42
      licht.y = el.id === 'ninjaLookBtn' || el.id === 'ninjaPlay' ? raum.y - raum.tief * 0.5 : k.top + k.height / 2
      abgang = 0
      return
    }
    griff.auf = now
    if (phase !== 'auf' || griff.art !== 'start' || reduce) return
    abgang = now
    /* Blieb der Klick aus, steht er wieder da */
    setTimeout(() => { if (abgang === now && !faehrt) abgang = 0 }, 900)
  }

  /* ---------- Blätter ---------- */
  Shell.look = {
    layout: anordnen,
    druck,
    klang,
    sheet(el, fest) {
      const tafel = fest || !!el.querySelector('#ninjaRep')
      el.classList.toggle('ninjaTafel', tafel)
      el.classList.toggle('ninjaSeite', !tafel)
    },
  }
  if (document.fonts) document.fonts.ready.then(() => { if ($('#home').classList.contains('on')) { anordnen(); heroStart() } })
})()
