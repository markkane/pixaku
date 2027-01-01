/* ================= Cosmodoku, Look der App: die Fallakte =================
   Die Startseite ist die Akte des Falls, an dem gerade ermittelt wird: oben das Bild vom Ort, darunter Aktenzeichen, Titel, Geschichte und die Leute an Bord.
   Die übrigen Bereiche stehen als Register an der Oberkante der Akte. Vorhandene Knöpfe behalten Kennung und Aufgabe.
   Texte kommen aus i18n unter cosmodoku.app, damit eine Übersetzung sie mitnimmt. */
;(() => {
  const spiel = Shell.games.find(g => g.id === 'cosmodoku')
  if (!spiel) return
  document.documentElement.id = 'cosmodokuApp'
  BRAND.skin = 'rund'
  setSkin('rund')

  const esc = I18n.esc
  const bau = (tag, id, html = '') => {
    const e = document.createElement(tag)
    if (id) e.id = id
    e.innerHTML = html
    return e
  }

  /* ---------- Umbau der Startseite ---------- */
  const menue = $('.gmenu[data-game="cosmodoku"]')
  const marke = bau('div', 'cosmodokuMarke', '<b>Cosmodoku</b>')
  marke.setAttribute('aria-hidden', 'true')
  $('.hm-top').prepend(marke)
  const register = bau('div', 'cosmodokuRegister')
  register.append($('#cosmodokuCamp'), $('#cosmodokuToday'), $('#cosmodokuSim'), $('#cosmodokuSky'))
  const akte = bau('div', 'cosmodokuAkte')
  const seite = bau('div', 'cosmodokuSeite')
  const knoepfe = bau('div', 'cosmodokuAktion')
  const neu = bau('button', 'cosmodokuNeu', `<b>${esc(cosmodokuT('app.oeffnen'))}</b>`)
  neu.className = 'gbtn go'
  const lesen = bau('button', 'cosmodokuLesen', esc(cosmodokuT('app.lesen')))
  lesen.className = 'gbtn'
  knoepfe.append(lesen, neu, $('#cosmodokuCont'))
  /* Der Schein einer Schreibtischlampe wandert langsam über die Akte und springt dorthin, wo der Finger liegt */
  const schein = bau('div', 'cosmodokuSchein', '<i></i>')
  schein.setAttribute('aria-hidden', 'true')
  const lampe = schein.firstChild
  akte.append(schein, seite, knoepfe)
  menue.append(register, akte)
  for (const d of menue.querySelectorAll('.duo')) d.remove()
  const reiter = (id, name) => {
    const b = $('#' + id)
    const zahl = b.querySelector('.tag')
    b.removeAttribute('data-i18n')
    b.innerHTML = `<b>${esc(name)}</b>`
    if (zahl) b.append(zahl)
  }
  reiter('cosmodokuCamp', cosmodokuT('app.reise'))
  reiter('cosmodokuToday', cosmodokuT('ui.heute'))
  reiter('cosmodokuSim', cosmodokuT('app.simulation'))
  reiter('cosmodokuSky', cosmodokuT('app.sterne'))

  /* Welcher Fall liegt obenauf? Der angefangene, sonst der nächste der Reise, sonst der Fall des Tages. */
  function fall() {
    if (cosmodokuNeedTut()) return { art: 'neu', bild: 'titel', }
    const cur = cosmodokuSave.get('cur', null)
    if (!$('#cosmodokuCont').hidden) {
      const def = cosmodokuDefOf(cur.key)
      if (def) return { art: 'weiter', def, bild: COSMODOKU_ART_OF[def.place || def.theme] || 'titel', }
    }
    const camp = cosmodokuCampGet()
    for (const [pi, p] of COSMODOKU_PLACES.entries()) {
      if (!cosmodokuPlaceOpen(COSMODOKU_PLACES, pi, camp)) continue
      const m = p.missions.find((x, mi) => !camp.lv[x.id] && cosmodokuMissionOpen(COSMODOKU_PLACES, pi, mi, camp))
      if (m) return { art: 'auftrag', key: m.id, def: cosmodokuDefOf(m.id), bild: COSMODOKU_ART_OF[p.id] || 'titel', }
    }
    const key = 'day-' + today()
    return { art: 'tag', key, def: cosmodokuDefOf(key), bild: 'titel', }
  }
  let jetzt = null

  const homeAlt = spiel.onHome
  spiel.onHome = () => {
    homeAlt()
    jetzt = fall()
    const { art, def, } = jetzt
    const ort = def && COSMODOKU_PLACES.find(p => p.id === def.place)
    const zeichen = art === 'neu' ? cosmodokuT('app.kopf_neu') : ort ? cosmodokuT('app.kopf_ort', { ort: ort.name, nr: def.mi + 1, n: ort.missions.length, }) : def.mode === 'sim' ? cosmodokuT('ui.simulation') : cosmodokuT('app.kopf_tag')
    const titel = art === 'neu' ? cosmodokuT('app.titel_neu') : ort ? def.title : cosmodokuHeadline(def).split(' · ').pop()
    const text = art === 'neu' ? cosmodokuT('app.text_neu') : def.story || (def.goal ? cosmodokuGoalText(def, 'rule') : '')
    const crew = art === 'neu' ? COSMODOKU_TUT.crew : def.crew
    $('#cosmodokuSeite').innerHTML = `<p id="cosmodokuZeichen">${esc(zeichen)}</p><h2 id="cosmodokuTitelH">${esc(titel)}</h2><p id="cosmodokuKurz">${esc(text)}</p>
      <div id="cosmodokuLeute" aria-label="${esc(cosmodokuT('ui.personen', { n: crew.length, }))}">${crew.slice(0, 8).map(id => `<i>${cosmodokuFace(id)}</i>`).join('')}${crew.length > 8 ? `<b>+${crew.length - 8}</b>` : ''}</div>`
    neu.hidden = art === 'weiter'
    neu.firstChild.textContent = art === 'neu' ? cosmodokuT('app.einweisung') : cosmodokuT('app.oeffnen')
    lesen.hidden = art === 'neu' || !ort
    const sv = art === 'weiter' ? cosmodokuSave.get('sv.' + def.key, null) || cosmodokuSave.get('sv.' + (cosmodokuSave.get('cur', {}) || {}).key, null) : null
    $('#cosmodokuContInfo').textContent = sv ? cosmodokuT('app.stand', { n: Object.keys(sv.place).length, m: def.crew.length, }) : ''
    $('#cosmodokuTodayTag').hidden = false
  }

  /* ---------- Übergang: Ein Blatt wächst aus dem gedrückten Gegenstand, dahinter wechselt das Bild, dann klappt es nach oben weg ---------- */
  const blende = bau('div', 'cosmodokuBlende')
  blende.setAttribute('aria-hidden', 'true')
  const stempel = bau('div', 'cosmodokuStempel', esc(cosmodokuT('app.stempel')))
  blende.append(stempel)
  document.body.append(blende)
  let blaettert = false
  function umblaettern(el, farbe, tun, vorher) {
    if (blaettert) return
    if (reduce) { tun(); return }
    blaettert = true
    const k = el.getBoundingClientRect()
    const klein = `translate(${k.left}px,${k.top}px) scale(${k.width / innerWidth},${Math.max(0.02, Math.min(k.height, innerHeight - k.top) / innerHeight)})`
    blende.style.setProperty('--cosmodokuB', farbe)
    blende.style.display = 'block'
    blende.style.transformOrigin = '0 0'
    const zu = blende.animate([{ transform: klein, }, { transform: 'none', }], { duration: 200, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'forwards', })
    zu.onfinish = async () => {
      if (vorher) await vorher()
      try { tun() } catch (e) { console.error(e) }
      requestAnimationFrame(() => requestAnimationFrame(() => {
        blende.style.transformOrigin = '50% 0'
        const auf = blende.animate([{ transform: 'perspective(1100px) rotateX(0deg)', }, { transform: 'perspective(1100px) rotateX(96deg)', }], { duration: 330, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'forwards', })
        auf.onfinish = () => { blende.style.display = ''; stempel.style.visibility = ''; zu.cancel(); auf.cancel(); blaettert = false }
      }))
    }
  }
  /* Die Hauptaktion legt ein Aktenblatt auf, der Stempel knallt darauf, dann klappt es auf */
  const stempeln = () => new Promise(fertig => {
    stempel.style.visibility = 'visible'
    stempelKlang()
    stempel.animate([{ transform: 'translate(-50%,-50%) rotate(-2deg) scale(2.2)', opacity: 0, }, { transform: 'translate(-50%,-50%) rotate(-9deg) scale(1)', opacity: 1, }], { duration: 110, easing: 'cubic-bezier(.6,0,.9,.5)', })
    setTimeout(fertig, 180)
  })
  const oeffnen = (el, tun) => umblaettern(el, '#131d4c', tun, stempeln)
  neu.onclick = () => oeffnen(neu, () => (jetzt.art === 'neu' ? cosmodokuTutStart() : cosmodokuOpen(jetzt.key)))
  const weiter = $('#cosmodokuCont').onclick
  $('#cosmodokuCont').onclick = () => oeffnen($('#cosmodokuCont'), weiter)
  const reise = $('#cosmodokuCamp').onclick
  $('#cosmodokuCamp').onclick = () => umblaettern($('#cosmodokuCamp'), '#f0c060', reise)

  /* ---------- Antwort der Fläche ---------- */
  let farbe = ''
  let gerufen = -1e9
  let nachlicht = 0
  function druck(el, phase, x, y) {
    const ab = phase === 'ab'
    /* Auf dem Plan zählt jeder Tipp sofort, auch der doppelte. Dasselbe gilt fürs Blättern und für die Wahl der Person. */
    if (ab && el.closest('#cosmodokuBoard,#cosmodokuTray,#cosmodokuTicker')) el.dataset.sofort = ''
    const blatt = el.closest('#sheet')
    if (blatt) { blatt.classList.toggle('cosmodokuGibtNach', ab); return }
    if (!$('#home').classList.contains('on')) return
    farbe = el.parentElement === register ? getComputedStyle(el).getPropertyValue('--r') : ''
    gerufen = performance.now()
    menue.classList.toggle('cosmodokuGibtNach', ab)
    clearTimeout(nachlicht)
    menue.classList.toggle('cosmodokuNachlicht', !ab)
    if (!ab) { nachlicht = setTimeout(() => menue.classList.remove('cosmodokuNachlicht'), 500); return }
    const k = el.getBoundingClientRect()
    const a = akte.getBoundingClientRect()
    lampe.style.setProperty('--cosmodokuX', Math.round(k.left + k.width * x - a.left) + 'px')
    lampe.style.setProperty('--cosmodokuY', Math.round(Math.max(-10, k.top + k.height * y - a.top)) + 'px')
  }

  /* ---------- Klang: Papier, Schalter, Stempel ---------- */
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
  const huelle = (ac, t, an, d, v) => {
    const g = ac.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(v, t + an)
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
    o.connect(huelle(ac, t, 0.002, d, v))
    o.start(t); o.stop(t + d + 0.02)
  }
  const reiben = (art, f, f2, d, v, an = 0.002, w = 0) => {
    const ac = bereit()
    if (!ac) return
    const t = ac.currentTime + w
    const n = ac.createBufferSource()
    const q = ac.createBiquadFilter()
    n.buffer = rauschen
    q.type = art
    q.Q.value = 0.7
    q.frequency.setValueAtTime(f, t)
    q.frequency.exponentialRampToValueAtTime(f2, t + d)
    n.connect(q); q.connect(huelle(ac, t, an, d, v))
    n.start(t, Math.random() * 0.1); n.stop(t + d + 0.02)
  }
  function stempelKlang() {
    ton(118, 46, 0.2, 0.24, 0.1)
    reiben('lowpass', 900, 200, 0.09, 0.26, 0.002, 0.1)
    reiben('bandpass', 2400, 1300, 0.12, 0.045, 0.01, 0.2)
  }
  let zuletzt = -1e9
  function klang(el, phase) {
    zuletzt = performance.now()
    const p = 0.94 + Math.random() * 0.12
    const ab = phase === 'ab'
    if (el.closest('#cosmodokuBoard')) {
      /* Bleistift auf dem Plan */
      if (ab) { reiben('bandpass', 3100 * p, 2200, 0.022, 0.07); ton(380 * p, 300, 0.03, 0.035) }
    } else if (el.parentElement === register || el.matches('.cosmodokuNode,.lvb,#cosmodokuSkies button,.cosmodokuTask,#cosmodokuClue')) {
      /* Karton rutscht im Ordner */
      if (ab) { reiben('bandpass', 1500 * p, 900, 0.075, 0.13, 0.012); ton(190 * p, 140, 0.05, 0.07, 0.03) } else reiben('bandpass', 1300 * p, 2600, 0.09, 0.08, 0.02)
    } else if (ab) {
      /* Schalter: erst der Hub, dann rastet er ein */
      ton(212 * p, 150, 0.05, 0.1)
      reiben('bandpass', 1900 * p, 1500, 0.014, 0.11)
      reiben('lowpass', 500, 260, 0.045, 0.12, 0.002, 0.012)
    } else {
      reiben('bandpass', 2900 * p, 2300, 0.011, 0.055)
      ton(330 * p, 350, 0.035, 0.035)
    }
    return true
  }
  const tickAlt = sfx.tick
  sfx.tick = () => { if (performance.now() - zuletzt > 320) tickAlt() }

  lesen.onclick = () => cosmodokuBrief(jetzt.def.key || jetzt.key)

  function anordnen() {
    const b = $('#home').clientWidth
    if (!b) return
    const quer = innerWidth > innerHeight * 1.2 && innerHeight < 600
    const cv = $('#hero')
    /* Das Bild reicht ein Stück hinter die Register, damit zwischen ihnen der Ort zu sehen ist */
    const h = quer ? innerHeight : Math.max(150, menue.querySelector('#cosmodokuAkte').getBoundingClientRect().top + 2)
    HOME.col = quer ? Math.round(b * 0.46) : b
    HOME.hh = Math.round(h)
    cv.style.width = HOME.col + 'px'
    cv.style.height = HOME.hh + 'px'
  }
  let gespielt = ''
  spiel.logo = () => {}
  spiel.hero = () => {
    if (!jetzt) return
    const run = ++heroRun
    gespielt = jetzt.bild
    cosmodokuArtPlay($('#hero'), gespielt, () => run === heroRun && $('#home').classList.contains('on') && !sheetOpen, { fx: gespielt === 'titel' ? 0.72 : 0.3, fy: 0.6, cam: true, })
  }
  /* Unter einem Blatt steht das Bild still, danach geht die Kamerafahrt weiter */
  new MutationObserver(() => { if (!sheetOpen && $('#home').classList.contains('on')) refreshHome() }).observe($('#sheet'), { attributes: true, attributeFilter: ['class'], })

  Shell.look = {
    layout: anordnen,
    druck,
    klang,
    sheet(el) {
      /* Wer aus einem Register kommt, trägt dessen Farbe am oberen Rand */
      el.style.setProperty('--cosmodokuRand', farbe && performance.now() - gerufen < 700 ? farbe : 'var(--rost)')
      el.classList.toggle('cosmodokuOrt', !!el.querySelector('#cosmodokuScene'))
    },
  }
  if (document.fonts) document.fonts.ready.then(() => { if ($('#home').classList.contains('on')) { anordnen(); heroStart() } })
})()
