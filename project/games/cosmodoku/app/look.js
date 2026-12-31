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
  akte.append(seite, knoepfe)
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
  neu.onclick = () => (jetzt.art === 'neu' ? cosmodokuTutStart() : cosmodokuOpen(jetzt.key))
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
    sheet(el) {
      el.classList.toggle('cosmodokuOrt', !!el.querySelector('#cosmodokuScene'))
    },
  }
  if (document.fonts) document.fonts.ready.then(() => { if ($('#home').classList.contains('on')) { anordnen(); heroStart() } })
})()
