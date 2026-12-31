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
  const ort = bau('div', 'questOrt')
  $('.z2').append(pia)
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
    pia.classList.remove('los')
    inselMalen($('#hero'), w, endlos ? LW_N : feld, HOME.col)
  }

  /* Ein Tipp auf den Knopf oder auf die Insel: Pia hüpft los, dann beginnt das Level */
  const los = $('#blGo').onclick
  const start = () => {
    if (pia.classList.contains('los')) return
    if (reduce) { los(); return }
    teil(pia.querySelectorAll('i')[1], 'froh')
    pia.classList.add('los')
    klang('klick')
    setTimeout(los, 330)
  }
  $('#blGo').onclick = start
  $('#hero').onclick = start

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
    sheet(el) {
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
  new MutationObserver(() => { if (!sheetOpen && $('#home').classList.contains('on')) refreshHome() }).observe($('#sheet'), { attributes: true, attributeFilter: ['class'], })
  if (document.fonts) document.fonts.ready.then(() => { if ($('#home').classList.contains('on')) { anordnen(); heroStart() } })
  for (const [i, el] of [...wolken.children].entries()) el.style.backgroundImage = `url(${quelle(W.wolken[i % 2])})`
})()
