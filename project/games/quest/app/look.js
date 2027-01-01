%%INCLUDE games/quest/app/welten.js%%
/* ================= Pias Quest, Look der App: schwebende Inseln =================
   Die Startseite zeigt die Insel der aktuellen Welt. Ihr Weg hat fünfzehn Felder, eins je Level: geschaffte leuchten, Pia wartet auf dem nächsten.
   Die Reise reiht alle dreizehn Inseln übereinander auf. Bilder und Feldlagen kommen aus welten.js, die Knöpfe behalten Kennung und Aufgabe. */
;(() => {
  const spiel = Shell.games.find(g => g.id === 'quest')
  if (!spiel) return
  document.documentElement.id = 'questApp'
  BRAND.skin = 'rund'
  setSkin('rund')

  const W = questAppWelten
  const HIMMEL = [
    ['#0c2140', '#2f6f74'], ['#4fb2f4', '#ffe7a6'], ['#5cb9f0', '#dff2c4'], ['#4a3a86', '#ff9c78'], ['#0d1c48', '#3c6f8e'], ['#64afea', '#e0f0c8'], ['#151238', '#4f4c9c'],
    ['#6cbcf2', '#eef9ff'], ['#4c3c80', '#f2a578'], ['#150f1c', '#5c4640'], ['#0c241e', '#4c7a58'], ['#2a0e1c', '#b0442c'], ['#120738', '#6a3cb0'],
  ]
  const DUNKEL = [0, 4, 6, 9, 10, 11, 12]
  const quelle = s => 'data:image/webp;base64,' + s
  const bilder = {}
  /* Lädt ein Bild einmal und merkt sich das Versprechen */
  const lade = s => bilder[s.slice(0, 60) + s.length] ||= new Promise(fertig => { const i = new Image(); i.onload = () => fertig(i); i.onerror = () => fertig(null); i.src = quelle(s) })
  const bau = (tag, id, html = '') => {
    const e = document.createElement(tag)
    if (id) e.id = id
    e.innerHTML = html
    return e
  }
  const stand = () => {
    const d = labData()
    const alle = LW_N * LW_C
    const w = Math.min(LW_C - 1, Math.floor((d.max - 1) / LW_N))
    return { d, w, endlos: d.max > alle, feld: d.max > alle ? LW_N - 1 : (d.max - 1) % LW_N, sterne: Object.values(d.st).reduce((a, b) => a + b, 0), }
  }

  /* ---------- Umbau der Startseite ---------- */
  const menue = $('.gmenu[data-game="quest"]')
  const wolken = bau('div', 'questWolken', '<i></i><i></i><i></i>')
  $('#home').prepend(wolken)
  const marke = bau('div', 'questMarke', '<b>Pias</b> <b>Quest</b>')
  marke.setAttribute('aria-hidden', 'true')
  $('.z1').append(marke)
  const taler = bau('button', 'questTaler')
  taler.setAttribute('aria-label', 'Garderobe öffnen')
  taler.onclick = () => labWardrobe()
  $('.hm-top').prepend(taler)
  const pia = bau('div', 'questPia', '<u></u><span><i></i><i></i><i></i></span>')
  pia.setAttribute('aria-hidden', 'true')
  /* Lose Brocken schweben unter der Insel und sacken mit ihr ab */
  const brocken = bau('div', 'questBrocken', '<i></i><i></i><i></i><i></i>'.replace(/<i>/g, '<i><svg viewBox="0 0 24 28"><path class="o" d="M12 0L24 7 12 14 0 7z"/><path class="l" d="M0 7L12 14V28L0 21z"/><path class="r" d="M24 7L12 14V28L24 21z"/></svg>'))
  brocken.setAttribute('aria-hidden', 'true')
  const buehne = $('.z2')
  buehne.prepend(brocken)
  buehne.append(pia)
  const reihe = bau('div', 'questReihe')
  reihe.append($('#blLv'), $('#blRnd'))
  menue.append($('#blGo'), reihe, $('#blHelp'))
  for (const d of menue.querySelectorAll('.duo')) d.remove()
  $('#blHelp').hidden = true
  const zeichenKarte = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6l6-2.500 6 2.500 6-2.500v14.500L15 20.500 9 18l-6 2.500z"/><path d="M9 3.500V18M15 6v14.500"/></svg>'
  const zeichenWuerfel = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l8.500 4.700v9.600L12 21.500l-8.500-4.700V7.200z"/><path d="M3.500 7.200L12 12l8.500-4.800M12 12v9.500"/></svg>'
  $('#blRnd').innerHTML = zeichenWuerfel + '<b>Zufall</b>'

  /* ---------- Pia aus dem Bilderbogen, so gekleidet wie im Spiel ---------- */
  const SPALTEN = 7
  const zeilen = Math.ceil(Object.keys(W.teile).length / SPALTEN)
  const teil = (el, name) => {
    const i = W.teile[name]
    el.style.backgroundImage = `url(${quelle(W.pia)})`
    el.style.backgroundSize = `${SPALTEN * 100}% ${zeilen * 100}%`
    el.style.backgroundPosition = `${(i % SPALTEN) / (SPALTEN - 1) * 100}% ${Math.floor(i / SPALTEN) / (zeilen - 1) * 100}%`
  }
  const anziehen = (el, w) => {
    const [kugel, gesicht, hut] = el.querySelectorAll('i')
    const muster = labWear('muster')
    teil(kugel, muster === 'klassik' ? LTH[w].ball : muster)
    teil(gesicht, 'laecheln')
    teil(hut, labWear('kopf'))
  }

  /* ---------- Insel zeichnen ---------- */
  const farbeVon = (w, i) => {
    const f = labWear('farbe')
    if (f === 'gold') return '#ffcf3a'
    if (f === 'lava') return '#ff6a1e'
    if (f === 'sternenstaub') return '#d9c8ff'
    if (f === 'regenbogen') return `hsl(${i * 24} 85% 62%)`
    return LTH[w].paint
  }
  /* Leuchtende Wegfelder: gefärbte Vierecke, beschnitten auf das, was von den Feldern zu sehen ist */
  function leuchten(w, anzahl, maske, b, h) {
    const cv = document.createElement('canvas')
    cv.width = b
    cv.height = h
    const c = cv.getContext('2d')
    W.felder.slice(0, anzahl).forEach((f, i) => {
      const p = f.e.map(([x, y]) => [x / 100 * b, y / 100 * h])
      const weg = () => { c.beginPath(); p.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath() }
      weg()
      c.fillStyle = farbeVon(w, i)
      c.fill()
      const g = c.createLinearGradient(p[0][0], p[0][1], p[2][0], p[2][1])
      g.addColorStop(0, 'rgba(255,255,255,.5)')
      g.addColorStop(0.5, 'rgba(255,255,255,.08)')
      g.addColorStop(1, 'rgba(60,20,60,.16)')
      c.fillStyle = g
      c.fill()
    })
    /* Die Maske liegt als Graubild vor, gebraucht wird ihre Helligkeit als Deckkraft */
    const m = document.createElement('canvas')
    m.width = maske.width
    m.height = maske.height
    const q = m.getContext('2d')
    q.drawImage(maske, 0, 0)
    const daten = q.getImageData(0, 0, m.width, m.height)
    for (let i = 0; i < daten.data.length; i += 4) daten.data[i + 3] = Math.min(255, daten.data[i] * 1.6)
    q.putImageData(daten, 0, 0)
    c.globalCompositeOperation = 'destination-in'
    c.drawImage(m, 0, 0, b, h)
    return cv
  }
  async function inselMalen(cv, w, anzahl, breite) {
    const [bild, maske] = await Promise.all([lade(W.inseln[w]), lade(W.masken[w])])
    if (!bild) return
    const d = Math.min(2, devicePixelRatio || 1)
    const b = Math.min(1100, Math.round(breite * d))
    const h = Math.round(b * W.hoch / W.breit)
    cv.width = b
    cv.height = h
    const c = cv.getContext('2d')
    c.imageSmoothingQuality = 'high'
    c.drawImage(bild, 0, 0, b, h)
    if (!anzahl || !maske) return
    const licht = leuchten(w, anzahl, maske, b, h)
    c.globalAlpha = 0.9
    c.drawImage(licht, 0, 0)
    /* Schein in den dunklen Welten */
    if (DUNKEL.includes(w)) {
      c.globalCompositeOperation = 'lighter'
      c.globalAlpha = 0.4
      W.felder.slice(0, anzahl).forEach((f, i) => {
        const x = f.m[0] / 100 * b
        const y = f.m[1] / 100 * h
        c.save()
        c.translate(x, y)
        c.scale(1, 0.6)
        const g = c.createRadialGradient(0, 0, 0, 0, 0, b * 0.09)
        g.addColorStop(0, farbeVon(w, i))
        g.addColorStop(1, 'rgba(0,0,0,0)')
        c.fillStyle = g
        c.fillRect(-b * 0.09, -b * 0.09, b * 0.18, b * 0.18)
        c.restore()
      })
      c.globalCompositeOperation = 'source-over'
    }
    c.globalAlpha = 1
  }

  /* ---------- Startseite: Aufteilung ---------- */
  function anordnen() {
    const z2 = $('.z2')
    if (!z2.clientWidth) return
    const b = z2.clientWidth
    const h = z2.clientHeight
    /* Die Insel darf links und rechts etwas über den Rand ragen, ihr Bild ist dort leer */
    const breite = Math.floor(Math.min(b * 1.24, h * 1.16 * W.breit / W.hoch, 760))
    HOME.col = breite
    HOME.hh = Math.round(breite * W.hoch / W.breit)
    const cv = $('#hero')
    cv.style.width = HOME.col + 'px'
    cv.style.height = HOME.hh + 'px'
    brocken.style.width = HOME.col + 'px'
    brocken.style.height = HOME.hh + 'px'
    brocken.style.left = (b - breite) / 2 + 'px'
    brocken.style.top = (h - HOME.hh) / 2 + 'px'
    const { feld, } = stand()
    const f = W.felder[feld].m
    const g = breite * 0.145
    pia.style.width = pia.style.height = g + 'px'
    pia.style.left = (b - breite) / 2 + f[0] / 100 * HOME.col - g / 2 + 'px'
    pia.style.top = (h - HOME.hh) / 2 + f[1] / 100 * HOME.hh - g * 0.72 + 'px'
  }

  const homeAlt = spiel.onHome
  spiel.onHome = () => {
    homeAlt()
    const { d, w, endlos, feld, sterne, } = stand()
    const home = $('#home')
    home.style.setProperty('--oben', HIMMEL[w][0])
    home.style.setProperty('--unten', HIMMEL[w][1])
    home.classList.toggle('questNacht', DUNKEL.includes(w))
    $('#blGo').innerHTML = `<span><b>Level ${d.max}</b><small>${endlos ? 'Endlose Reise' : `${LTH[w].name}, ${LBOSSN[d.max] ? 'Bosskampf' : `Feld ${feld + 1} von ${LW_N}`}`}</small></span><i class="questPfeil" aria-hidden="true"></i>`
    $('#blLv').innerHTML = `${zeichenKarte}<b>Reise</b><small>★ ${sterne}</small>`
    $('#questTaler').innerHTML = `<i></i><b>${labWallet().coins}</b><span>Garderobe</span>`
    anziehen(pia, w)
  }
  spiel.logo = () => {}
  spiel.hero = () => {
    ++heroRun
    const { w, feld, endlos, } = stand()
    pia.classList.remove('los', 'duckt')
    inselMalen($('#hero'), w, endlos ? LW_N : feld, HOME.col)
  }

  /* ---------- Übergang: Aus dem gedrückten Klotz wächst eine Wand, dahinter wechselt das Bild, dann sackt sie wieder weg ---------- */
  const wand = bau('div', 'questWand')
  wand.setAttribute('aria-hidden', 'true')
  document.body.append(wand)
  let baut = false
  function durchDieWand(el, farbe, tun) {
    if (baut) return
    if (reduce) { tun(); return }
    baut = true
    const n = Math.max(5, Math.min(12, Math.round(innerWidth / 76)))
    const k = el.getBoundingClientRect()
    const mitte = (k.left + k.width * (parseFloat(el.style.getPropertyValue('--dx')) || 0.5)) / innerWidth * n - 0.5
    wand.className = farbe
    wand.innerHTML = '<i></i>'.repeat(n)
    const takt = [...wand.children].map((_, i) => Math.abs(i - mitte) * 18)
    const gehen = (von, nach, dauer, kurve) => Promise.all([...wand.children].map((e, i) => e.animate([{ transform: `translateY(${von})`, }, { transform: `translateY(${nach})`, }], { duration: dauer, delay: takt[i], easing: kurve, fill: 'both', }).finished))
    gehen('104%', '0%', 180, 'cubic-bezier(.3,.6,.4,1)').then(() => {
      try { tun() } catch (e) { console.error(e) }
      /* Der Aufbau eines Levels dauert etwas. Die Wand wartet darauf, aber nie länger als eine Sekunde. */
      const t0 = performance.now()
      const warte = () => {
        if (performance.now() - t0 < 1000 && (performance.now() - t0 < 60 || $('#loader').classList.contains('on'))) { setTimeout(warte, 30); return }
        requestAnimationFrame(() => gehen('0%', '106%', 260, 'cubic-bezier(.6,0,.9,.6)').then(() => { wand.className = ''; wand.innerHTML = ''; baut = false }))
      }
      warte()
    })
  }

  /* Ein Tipp auf den Knopf oder auf die Insel: Pia hüpft los, dann beginnt das Level */
  const gesicht = name => teil(pia.querySelectorAll('i')[1], name)
  const los = $('#blGo').onclick
  const start = e => {
    if (baut) return
    if (reduce) { los(); return }
    const von = e.currentTarget
    gesicht('froh')
    pia.classList.remove('duckt')
    pia.classList.add('los')
    setTimeout(() => durchDieWand(von, 'questGelb', los), 60)
  }
  $('#blGo').onclick = start
  const insel = $('#hero')
  insel.onclick = start
  insel.setAttribute('role', 'button')
  const zurReise = $('#blLv').onclick
  $('#blLv').onclick = () => durchDieWand($('#blLv'), 'questHell', zurReise)
  const zufall = $('#blRnd').onclick
  $('#blRnd').onclick = () => durchDieWand($('#blRnd'), 'questHell', zufall)

  /* ---------- Antwort der Fläche ---------- */
  let letzter = null
  const schau = (x, y) => {
    pia.style.setProperty('--sx', x.toFixed(1) + '%')
    pia.style.setProperty('--sy', y.toFixed(1) + '%')
  }
  const hoppla = el => { el.classList.remove('huepft'); void el.offsetWidth; el.classList.add('huepft') }
  function druck(el, phase, x) {
    const k = el.getBoundingClientRect()
    if (phase === 'ab') letzter = { x: k.left + k.width / 2, y: k.top + k.height / 2, t: performance.now(), }
    else if (letzter) letzter.t = performance.now()
    const blatt = el.closest('#sheet')
    if (blatt) {
      if (phase === 'ab') blatt.style.setProperty('--questKipp', (((letzter.x / innerWidth) - 0.5) * 0.9).toFixed(2) + 'deg')
      blatt.classList.toggle('questGibtNach', phase === 'ab')
      return
    }
    if (!$('#home').classList.contains('on')) return
    const springt = el === insel || el.id === 'blGo'
    if (phase === 'ab') {
      /* Die Insel sackt ab und neigt sich dorthin, wo gedrückt wird */
      const seite = el === insel ? x - 0.5 : letzter.x / innerWidth - 0.5
      buehne.style.setProperty('--questKipp', (seite * (springt ? 5 : 3.4)).toFixed(2) + 'deg')
      buehne.style.setProperty('--questTief', springt ? '16px' : '9px')
      buehne.classList.add('questSackt')
      const p = pia.getBoundingClientRect()
      const dx = letzter.x - p.left - p.width / 2
      const dy = letzter.y - p.top - p.height / 2
      const l = Math.hypot(dx, dy) || 1
      pia.classList.remove('huepft')
      if (springt) { pia.classList.add('duckt'); gesicht('grinsen') } else schau(dx / l * 13, dy / l * 9)
      return
    }
    buehne.classList.remove('questSackt')
    pia.classList.remove('duckt')
    schau(0, 0)
    if (springt && phase === 'auf') return
    gesicht('laecheln')
    if (phase === 'auf') hoppla(pia)
  }
  /* Ohne Berührung sieht sich Pia um und hüpft ab und zu auf der Stelle */
  const umsehen = () => {
    setTimeout(umsehen, 2600 + Math.random() * 3200)
    if (reduce || sheetOpen || document.hidden || !$('#home').classList.contains('on') || Druck.gehalten || baut) return
    const a = Math.random()
    if (a < 0.28) { hoppla(pia); return }
    schau((Math.random() * 2 - 1) * 8, (Math.random() - 0.35) * 6)
    setTimeout(() => { if (!Druck.gehalten) schau(0, 0) }, 1100)
  }
  umsehen()

  /* ---------- Klang: hohler Klotz und Plopp ----------
     Nutzt die Bausteine aus klang.js und damit auch den Regler für Geräusche. */
  const KLEIN = '.ib,.tb,.lgTabs button,#cnSkip,.lcGar,#questTaler'
  let zuletzt = -1e9
  const klotz = (f, v) => {
    klT(f, 0.1, 0.34 * v, { f2: f * 0.72, fd: 0.05, })
    klT(f * 2.42, 0.045, 0.13 * v)
    klN(900, 0.035, 0.3 * v, { q: 1.6, f2: 500, })
  }
  const plopp = (f, v) => {
    klT(f, 0.09, 0.3 * v, { f2: f * 1.9, fd: 0.06, })
    klN(1900, 0.014, 0.1 * v)
  }
  const klang2 = (el, phase) => {
    if (!S.sound) return true
    /* Der Nachhall wird beim ersten Mal erst nach dem Druck gebaut, damit der Knopf nicht stockt. So lange spielt der Klang des Rahmens. */
    if (!KL.ac) { setTimeout(klReady, 90); return false }
    if (!klReady()) return true
    zuletzt = performance.now()
    const p = 0.95 + Math.random() * 0.1
    const ab = phase === 'ab'
    const gross = el.id === 'blGo' || el === insel
    if (gross) {
      if (ab) { klotz(150 * p, 1.5); klT(64, 0.2, 0.5, { f2: 42, }) } else { plopp(330 * p, 1.5); klT(520 * p, 0.2, 0.16, { f2: 1240, fd: 0.16, }) }
    } else if (el.matches(KLEIN)) {
      if (ab) klotz(370 * p, 0.7)
      else plopp(620 * p, 0.6)
    } else if (el.matches('[role=switch],.seg button')) {
      if (ab) klotz(290 * p, 0.8)
      else { klotz(440 * p, 0.7); plopp(700 * p, 0.4) }
    } else if (ab) klotz(225 * p, 1)
    else plopp(430 * p, 0.9)
    return true
  }
  const klickAlt = LKLANG.klick
  LKLANG.klick = () => { if (performance.now() - zuletzt > 320) klickAlt() }

  /* ---------- Reise: Inselkette statt Pixelkarte ---------- */
  function reise() {
    const box = $('#lcMap')
    const knoten = [...$('#lcNodes').querySelectorAll('.mn')]
    if (!knoten.length || knoten[0].querySelector('.questInsel')) return
    const { d, w: jetzt, endlos, feld, } = stand()
    const B = box.clientWidth
    const breit = Math.min(330, B * 0.68)
    const hoch = breit * W.hoch / W.breit
    const schritt = hoch * 0.88
    const H = Math.round(schritt * (LW_C - 1) + hoch + 70)
    box.style.height = H + 'px'
    const mitte = i => [B / 2 + (i % 2 ? 1 : -1) * Math.min(B * 0.18, 130), H - 40 - hoch / 2 - i * schritt]
    /* Trittsteine zwischen den Inseln */
    let steine = ''
    for (let i = 1; i < LW_C; i++) {
      const [x0, y0] = mitte(i - 1)
      const [x1, y1] = mitte(i)
      const s = i % 2 ? 1 : -1
      const a = [x0 + s * breit * 0.4, y0 - hoch * 0.16]
      const z = [x1 + s * breit * 0.02, y1 + hoch * 0.42]
      for (let k = 1; k < 5; k++) {
        const u = k / 5
        const x = a[0] + (z[0] - a[0]) * u + s * Math.sin(u * Math.PI) * 16
        const y = a[1] + (z[1] - a[1]) * u
        steine += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"${i > jetzt && !endlos ? ' class="zu"' : ''}><path class="o" d="M0-7L12 0 0 7-12 0z"/><path class="l" d="M-12 0L0 7V14L-12 7z"/><path class="r" d="M12 0L0 7V14L12 7z"/></g>`
      }
    }
    let svg = box.querySelector('#questSteine')
    if (!svg) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.id = 'questSteine'; svg.setAttribute('aria-hidden', 'true'); box.prepend(svg) }
    svg.setAttribute('viewBox', `0 0 ${B} ${H}`)
    svg.innerHTML = steine
    knoten.forEach((b, i) => {
      const [x, y] = mitte(i)
      b.style.left = x + 'px'
      b.style.top = y + 'px'
      b.style.width = breit + 'px'
      b.style.height = hoch + 'px'
      const insel = document.createElement('canvas')
      insel.className = 'questInsel'
      b.prepend(insel)
      inselMalen(insel, i, i < jetzt || endlos ? LW_N : i === jetzt ? feld : 0, breit)
      const u = b.querySelector('u')
      if (u) {
        const p = bau('div', '', '<u></u><span><i></i><i></i><i></i></span>')
        p.className = 'questPiaKlein'
        const f = W.felder[feld].m
        p.style.left = f[0] + '%'
        p.style.top = f[1] + '%'
        anziehen(p, i)
        u.replaceWith(p)
      }
      const st = b.querySelector('em')
      if (st) st.textContent = st.textContent + ' / ' + LW_N * 3
    })
    /* Himmel wird nach oben hin wie die Welten, die dort liegen */
    box.style.background = `linear-gradient(${[...HIMMEL].reverse().map((h, k) => `${misch(h[0], h[1])} ${Math.round((k + 0.5) / LW_C * 100)}%`).join(',')})`
    $('#lcamp').style.background = misch(...HIMMEL[0])
    setTimeout(() => { const el = $('#lcNodes .cur') || $('#lcNodes .done:last-child'); if (el && $('#lcamp').classList.contains('on')) scrollTo(0, Math.max(0, el.getBoundingClientRect().top + scrollY - innerHeight * 0.32)) }, 60)
  }
  function misch(a, b) {
    const z = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16))
    const A = z(a)
    const E = z(b)
    return `rgb(${A.map((v, i) => Math.round(v * 0.45 + E[i] * 0.55)).join(' ')})`
  }
  new MutationObserver(reise).observe($('#lcNodes'), { childList: true, })
  $('#lcamp h1').textContent = 'Reise'

  /* ---------- Blätter ---------- */
  Shell.look = {
    layout: anordnen,
    druck,
    klang: klang2,
    sheet(el) {
      /* Die Tafel springt aus dem Knopf, der sie gerufen hat */
      const ruf = letzter && performance.now() - letzter.t < 700 ? letzter : null
      el.style.setProperty('--ux', ruf ? Math.round(ruf.x - innerWidth / 2) + 'px' : '0px')
      el.style.setProperty('--uy', ruf ? Math.round(ruf.y - innerHeight / 2) + 'px' : '-60px')
      el.style.setProperty('--us', ruf ? '.22' : '.92')
      const lw = el.querySelector('.lw')
      el.classList.toggle('questWelt', !!lw)
      if (lw) {
        const w = +lw.querySelector('.lw-h i').textContent - 1
        const kopf = bau('div', 'questKopf', `<img alt="" src="${quelle(W.inseln[w])}">`)
        kopf.style.background = `linear-gradient(${HIMMEL[w].join()})`
        lw.prepend(kopf)
      }
      for (const k of el.querySelectorAll('.lgIt')) {
        const id = (k.querySelector('[data-wear],[data-buy]') || { dataset: {}, }).dataset
        const name = k.querySelector('b').textContent
        const g = LGARB.find(x => x.id === (id.wear || id.buy)) || LGARB.find(x => x.name === name)
        if (!g || (g.slot !== 'kopf' && g.slot !== 'muster')) continue
        const p = bau('div', '', '<span><i></i><i></i><i></i></span>')
        p.className = 'questProbe'
        anziehen(p, stand().w)
        const [kugel, , hut] = p.querySelectorAll('i')
        if (g.slot === 'kopf') teil(hut, g.id)
        else teil(kugel, g.id === 'klassik' ? LTH[stand().w].ball : g.id)
        k.querySelector('.lgSw').replaceWith(p)
      }
    },
  }
  /* Nach der Garderobe steht Pia gleich in den neuen Sachen da */
  new MutationObserver(() => { $('#home').classList.toggle('questStill', sheetOpen); if (!sheetOpen && $('#home').classList.contains('on')) refreshHome() }).observe($('#sheet'), { attributes: true, attributeFilter: ['class'], })
  if (document.fonts) document.fonts.ready.then(() => { if ($('#home').classList.contains('on')) { anordnen(); heroStart() } })
  for (const [i, el] of [...wolken.children].entries()) el.style.backgroundImage = `url(${quelle(W.wolken[i % 2])})`
})()
