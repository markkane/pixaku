/* ================= Ninja Gewinner 2033: Hindernis auswählen =================
   Gemeinsame Liste für das Training und den eigenen Parcours: Suchfeld, Favoriten mit Stern, zuletzt geübte Hindernisse und die Gruppen zum Aufklappen.
   Gespeichert wird unter fav (Favoriten), last (zuletzt geübt) und offen (aufgeklappte Gruppen). */
let ninjaWahlQ = '', ninjaWahlY = 0
const ninjaFav = () => ninjaSave.get('fav', []).filter(k => NINJA_KINDS[k])
function ninjaZuletzt(k) { ninjaSave.set('last', [k, ...ninjaSave.get('last', []).filter(x => x !== k)].slice(0, 6)) }
const ninjaStern = an => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1L3.2 9.6l6.1-.8z" fill="${an ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`

/* o: cur gewähltes Hindernis, mehr(k) Zusatz hinter dem Namen, los(k) Auswahl, zurueck behält Suche und Stelle */
function ninjaWahl(s, cats, o) {
  const alle = cats.flatMap(g => g.ks), farbe = k => (cats.find(g => g.ks.includes(k)) || {}).col, abc = ks => ks.slice().sort((a, b) => NINJA_KINDS[a].localeCompare(NINJA_KINDS[b], 'de'))
  let offen = ninjaSave.get('offen', [])
  const eigen = o.cur && cats.find(g => g.ks.includes(o.cur))
  if (eigen && !offen.includes(eigen.id)) offen = offen.concat(eigen.id)
  if (!o.zurueck) { ninjaWahlQ = ''; ninjaWahlY = 0 }
  const w = s.querySelector('#ninjaWahl')
  w.innerHTML = `<div id="ninjaSuch"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>
    <input id="ninjaSuchQ" type="text" inputmode="search" enterkeyhint="search" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Hindernis suchen" aria-label="Hindernis suchen"><button id="ninjaSuchX" aria-label="Suche leeren">${I.x}</button></div>
    <div id="ninjaHits"></div><div id="ninjaPracTop"></div><div id="ninjaPrac"></div>`
  const feld = w.querySelector('#ninjaSuchQ')
  const zeile = (k, zusatz) => { const f = ninjaFav().includes(k); return `<div class="ninjaPK${k === o.cur ? ' on' : ''}" style="--c:${farbe(k)}"><button data-k="${k}"><span>${NINJA_KINDS[k]}${o.mehr ? o.mehr(k) : ''}${zusatz ? `<i>${zusatz}</i>` : ''}</span></button><button class="ninjaStern${f ? ' an' : ''}" data-fav="${k}" aria-pressed="${f}" aria-label="${NINJA_KINDS[k]} ${f ? 'aus den Favoriten nehmen' : 'als Favorit merken'}">${ninjaStern(f)}</button></div>` }
  const kasten = (titel, ks) => ks.length ? `<h3>${titel}</h3><div class="ninjaPGrid">${ks.map(k => zeile(k)).join('')}</div>` : ''
  const malen = () => {
    const q = feld.value.trim(), fav = abc(ninjaFav().filter(k => alle.includes(k))), last = ninjaSave.get('last', []).filter(k => alle.includes(k) && !fav.includes(k)).slice(0, 4)
    ninjaWahlQ = feld.value
    w.querySelector('#ninjaSuchX').hidden = !feld.value
    const hits = q ? ninjaSuche(q, alle) : []
    w.querySelector('#ninjaHits').innerHTML = !q ? '' : hits.length ? `<div class="ninjaPGrid">${hits.map(h => zeile(h.k, h.wort)).join('')}</div>` : '<p>Kein Hindernis gefunden. Versuch es mit einem kürzeren Wortteil, zum Beispiel „spr“ oder „seil“.</p>'
    w.querySelector('#ninjaPracTop').innerHTML = q ? '' : (fav.length ? kasten('Favoriten', fav) : '<p>Mit dem Stern merkst du dir ein Hindernis als Favorit. Es steht dann immer hier oben.</p>') + kasten('Zuletzt geübt', last)
    w.querySelector('#ninjaPrac').innerHTML = q ? '' : cats.map(g => { const auf = offen.includes(g.id); return `<div class="ninjaPG" style="--c:${g.col}"><button class="ninjaPH" data-g="${g.id}" aria-expanded="${auf}"><span>${g.name}</span><small>${g.ks.length}</small><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>${auf ? `<div class="ninjaPGrid">${abc(g.ks).map(k => zeile(k)).join('')}</div>` : ''}</div>` }).join('')
  }
  feld.value = ninjaWahlQ
  malen()
  s.scrollTop = ninjaWahlY
  feld.oninput = malen
  feld.onkeydown = e => {
    if (e.key === 'Enter') { const b = w.querySelector('#ninjaHits [data-k]'); e.preventDefault(); if (b) b.click(); else feld.blur() }
    if (e.key === 'Escape' && feld.value) { e.stopPropagation(); feld.value = ''; malen() }
  }
  w.onclick = e => {
    const b = e.target.closest('button')
    if (!b) return
    if (b.id === 'ninjaSuchX') { feld.value = ''; malen(); feld.focus(); return }
    if (b.dataset.fav) {
      /* die Liste oben wächst oder schrumpft: die angetippte Zeile bleibt unter dem Finger */
      const k = b.dataset.fav, f = ninjaFav(), ort = b.closest('#ninjaHits,#ninjaPracTop,#ninjaPrac').id, y = b.getBoundingClientRect().top
      ninjaSave.set('fav', f.includes(k) ? f.filter(x => x !== k) : f.concat(k)); sfx.tick(); malen()
      const neu = w.querySelector(`#${ort} [data-fav="${k}"]`)
      if (neu) s.scrollTop += neu.getBoundingClientRect().top - y
      return
    }
    if (b.dataset.g) { const g = b.dataset.g; offen = offen.includes(g) ? offen.filter(x => x !== g) : offen.concat(g); ninjaSave.set('offen', offen); sfx.tick(); malen(); return }
    if (b.dataset.k) { ninjaWahlY = s.scrollTop; o.los(b.dataset.k) }
  }
}
