/* ================= Ninja Gewinner 2033: eigener Trainingsparcours =================
   Eine Zeitleiste mit Plätzen: Antippen wählt ein Hindernis, × entfernt den Platz, + hängt einen neuen an.
   Am Ende steht das Ziel, der Buzzer oder ein Finale. Antippen eines gewählten Hindernisses öffnet seine Einstellungen: Anzahl, XL, Variante,
   Übergang mit Plattform oder nur über eine Stange, Reihenfolge. Dazu gibt es ein Zeitlimit für den ganzen Parcours.
   Gespeichert wird nur die Auswahl, gebaut wird der Parcours in core.js (ninjaOwn). */
const NINJA_OWN_ENDS=[['goal','Buzzer','Gleich danach zum Buzzer'],['wall','Die Wand','Mit Wahl der Mega-Wand'],['kamin','Der Kamin','Zehn Meter im Spreizschritt'],
  ['ropeend','Das Seil','Zehn Meter am Seil'],['tower','Der Drachenturm','Zwanzig Stufen Himmelsleiter'],['rtower','Das Himmelsseil','Zwanzig Meter Seil'],['combo','Drachenturm komplett','Seil und Himmelsleiter']];
const ninjaOwnOk=k=>!!k&&!!NINJA_KINDS[k]&&!NINJA_OWN_END.includes(k)
/* s: Plätze (null, Kennung oder {k,n,x,v,l}), e: Ziel, t: Zeitlimit in Sekunden, 0 heißt keins */
function ninjaOwnGet() {
  const o = ninjaSave.get('own', null), s = o && Array.isArray(o.s) ? o.s.slice(0, NINJA_OWN_MAX).map(ninjaOwnPack) : [null, null, null, null, null]
  return { s, e: o && NINJA_OWN_END.includes(o.e) ? o.e : 'goal', t: ninjaOwnTime(o && o.t) }
}
function ninjaOwnSet(o) { ninjaSave.set('own', { s: o.s.map(ninjaOwnPack), e: o.e, t: ninjaOwnTime(o.t) }) }
/* Der zuletzt gebaute Parcours bleibt gemerkt, weil lange Parcours mit vielen Übergängen einen Moment zum Bauen brauchen */
let ninjaOwnMemo = null
function ninjaOwnCourse() {
  const o = ninjaOwnGet(), key = JSON.stringify([o.s, o.e])
  if (!ninjaOwnMemo || ninjaOwnMemo.key !== key) ninjaOwnMemo = { key, C: ninjaOwn(o.s, o.e) }
  return ninjaOwnMemo.C
}
const ninjaOwnCat = k => NINJA_CATS.find(g => g.ks.includes(k))
const ninjaOwnEnd = e => NINJA_OWN_ENDS.find(q => q[0] === e) || NINJA_OWN_ENDS[0]
/* der nächste gewählte Platz davor, leere zählen nicht */
const ninjaOwnPrev = (o, i) => { for (let j = i - 1; j >= 0; j--) if (o.s[j]) return ninjaOwnItem(o.s[j]); return null }
const ninjaOwnLinked = (o, i) => { const q = ninjaOwnItem(o.s[i]), pv = ninjaOwnPrev(o, i); return !!(q && q.l && pv && ninjaOwnLinkOk(pv, q)) }
/* Kurzbeschreibung der Einstellungen eines Platzes für die Zeitleiste */
function ninjaOwnInfo(q) {
  const R = NINJA_REP[q.k], V = NINJA_OWN_VAR[q.k], a = []
  if (q.n) a.push(q.n + ' ' + (q.n === 1 ? R[0] : R[1]))
  if (q.x) a.push('XL')
  if (q.v) a.push(V.find(v => v[0] === q.v)[1])
  return a.join(', ')
}
/* Die Zeitleiste, Platz für Platz in Leserichtung. focus: Platz, der sichtbar sein soll (nach dem Wählen oder Anhängen) */
function ninjaOwnSheet(focus) {
  const o = ninjaOwnGet(), n = o.s.filter(Boolean).length, can = n > 0 || o.e !== 'goal', end = ninjaOwnEnd(o.e)
  const slot = (p, i) => {
    const q = ninjaOwnItem(p), g = q && ninjaOwnCat(q.k), l = q && ninjaOwnLinked(o, i), info = q ? ninjaOwnInfo(q) : ''
    return `<div class="ninjaOS${q ? '' : ' ninjaOSe'}${l ? ' ninjaOSl' : ''}" style="--c:${g ? g.col : 'rgba(255,255,255,.35)'}"><button class="ninjaOSb" data-i="${i}"><i>${i + 1}${l ? ' · Stange' : ''}</i><b>${q ? NINJA_KINDS[q.k] : 'Hindernis wählen'}</b>${info ? `<small>${info}</small>` : ''}</button><button class="ninjaOSx" data-del="${i}" aria-label="Platz ${i + 1} entfernen">×</button></div>`
  }
  const s = openSheet(`<div class="sh-head"><h2>Eigener Parcours</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div>
  <p>Tippe auf einen leeren Platz und wähle ein Hindernis. Tippst du es noch einmal an, kannst du es einstellen: wie viele hintereinander kommen, ob davor eine Plattform oder nur eine Stange ist und an welcher Stelle es steht. Mit × entfernst du einen Platz, mit + kommt einer dazu.</p>
  <div id="ninjaOwnLine">${o.s.map(slot).join('')}${o.s.length < NINJA_OWN_MAX ? '<button id="ninjaOwnAdd" aria-label="Platz hinzufügen">+</button>' : ''}<div class="ninjaOS end"><button class="ninjaOSb" data-end="1"><i>Ziel</i><b>${end[1]}</b></button></div></div>
  <button class="ghost" id="ninjaOwnTime"><span>Zeitlimit</span><b>${o.t ? o.t + ' Sekunden' : 'Aus'}</b></button>
  <p id="ninjaOwnSum">${n ? n + (n === 1 ? ' Hindernis' : ' Hindernisse') + ', dann ' + (o.e === 'goal' ? 'der Buzzer.' : end[1] + '.') : o.e === 'goal' ? 'Noch kein Hindernis gewählt.' : 'Nur das Finale: ' + end[1] + '.'}${o.s.length - n > 0 && n ? ' Leere Plätze werden übersprungen.' : ''}</p>
  <div class="btns"><button class="ghost" id="ninjaOwnBack">Zurück</button><button class="primary" id="ninjaOwnGo"${can ? '' : ' disabled'}>Spielen</button></div>`)
  const line = s.querySelector('#ninjaOwnLine')
  if (focus !== undefined) { const el = focus === 'time' ? s.querySelector('#ninjaOwnTime') : line.querySelector(focus === 'end' ? '[data-end]' : `[data-i="${focus}"]`); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }) }
  line.onclick = e => {
    const d = e.target.closest('[data-del]'), b = e.target.closest('[data-i]'), en = e.target.closest('[data-end]')
    if (d) { const i = +d.dataset.del; o.s.splice(i, 1); ninjaOwnSet(o); sfx.tick(); ninjaOwnSheet(Math.min(i, o.s.length - 1)); return }
    if (b) { const i = +b.dataset.i; if (o.s[i]) ninjaOwnEdit(i); else ninjaOwnPick(i); return }
    if (en) ninjaOwnEndPick()
  }
  const add = s.querySelector('#ninjaOwnAdd'); if (add) add.onclick = () => { o.s.push(null); ninjaOwnSet(o); sfx.tick(); ninjaOwnPick(o.s.length - 1) }
  s.querySelector('#ninjaOwnTime').onclick = ninjaOwnTimeSheet
  s.querySelector('#ninjaOwnBack').onclick = () => { closeSheet(); setTimeout(ninjaTrainSheet, 60) }
  s.querySelector('#ninjaOwnGo').onclick = () => { if (!can) return; closeSheet(); if (n > 5) toast('Dein Parcours wird aufgebaut …', 900); setTimeout(() => ninjaStart('own'), 60) }
}
/* Einstellungen eines Platzes. Es erscheint nur, was es bei diesem Hindernis gibt. */
function ninjaOwnEdit(i) {
  const o = ninjaOwnGet(), q = ninjaOwnItem(o.s[i]); if (!q) { ninjaOwnPick(i); return }
  const R = NINJA_REP[q.k], V = NINJA_OWN_VAR[q.k], pv = ninjaOwnPrev(o, i), ok = !!pv && ninjaOwnLinkOk(pv, q), l = ok && q.l
  const wahl = (f, titel, werte, text) => `<div class="ninjaOwnOpt"><h3>${titel}</h3><div class="ninjaOwnBtns" data-f="${f}">${werte.map(([v, name, on, aus]) => `<button class="ghost${on ? ' on' : ''}" aria-pressed="${!!on}" data-v="${v}"${aus ? ' disabled' : ''}>${name}</button>`).join('')}</div>${text ? `<small>${text}</small>` : ''}</div>`
  const grund = !pv ? 'Das erste Hindernis beginnt immer auf einer Plattform.' : ok ? 'Mit Stange hängst du dich ohne Pause vom einen ins andere, wie in Stage 3. Fällst du dort, geht es an der letzten Plattform davor weiter.'
    : `Zwischen ${NINJA_KINDS[pv.k]} und ${NINJA_KINDS[q.k]} geht es nur mit Plattform, weil man ${ninjaLinkIn(q.k) ? 'das erste nicht hängend verlässt' : 'das zweite nicht hängend beginnen kann'}.`
  const s = openSheet(`<div class="sh-head"><h2>Platz ${i + 1}: ${NINJA_KINDS[q.k]}</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div>
  <div id="ninjaOwnSet">${R ? `<div class="ninjaOwnOpt"><h3>Wie viele ${R[1]}?</h3><div class="ninjaOwnCnt" id="ninjaOwnCnt"><button class="ghost" data-d="-1" aria-label="weniger"${q.n ? '' : ' disabled'}>−</button><b>${q.n ? q.n + ' ' + (q.n === 1 ? R[0] : R[1]) : 'wie im Wettkampf'}</b><button class="ghost" data-d="1" aria-label="mehr"${q.n >= R[3] ? ' disabled' : ''}>+</button></div><small>Im Wettkampf sind es meist ${R[4]}, hier gehen bis zu ${R[3]}.</small></div>` : ''}
  ${NINJA_OWN_XL.includes(q.k) ? wahl('x', 'Fassung', [['', 'Normal', !q.x], ['1', 'XL', q.x]], 'XL ist die schwerere Fassung aus den späten Turnierrunden.') : ''}
  ${V ? wahl('v', q.k === 'burg' ? 'Start' : q.k === 'ladx' ? 'Danach kommt' : 'Verlauf', [['', 'Zufall', !q.v], ...V.map(([v, name]) => [v, name, q.v === v])], q.k === 'burg' && l ? 'Direkt nach einer Stange beginnt der Burgsturm immer an der Schwingstange.' : '') : ''}
  ${wahl('l', 'Davor', [['', 'Plattform', !l], ['1', 'Nur eine Stange', l, !ok]], grund)}
  ${wahl('m', 'Reihenfolge', [['-1', '← Nach vorn', false, i === 0], ['1', 'Nach hinten →', false, i === o.s.length - 1]])}</div>
  <div class="btns"><button class="ghost" id="ninjaOwnSwap">Austauschen</button><button class="ghost" id="ninjaOwnClear">Platz leeren</button><button class="primary" id="ninjaOwnBack">Fertig</button></div>`)
  const setzen = (j = i) => { o.s[i] = q; if (j !== i) [o.s[i], o.s[j]] = [o.s[j], o.s[i]]; ninjaOwnSet(o); sfx.tick(); const y = s.scrollTop; ninjaOwnEdit(j); s.scrollTop = y }
  const cnt = s.querySelector('#ninjaOwnCnt')
  if (cnt) cnt.onclick = e => { const b = e.target.closest('[data-d]'); if (!b) return; q.n = +b.dataset.d > 0 ? (q.n ? Math.min(R[3], q.n + 1) : R[2]) : (q.n > R[2] ? q.n - 1 : 0); setzen() }
  s.querySelectorAll('.ninjaOwnBtns').forEach(g => { g.onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; const f = g.dataset.f, v = b.dataset.v; if (f === 'm') { setzen(i + +v); return } q[f] = f === 'v' ? v : !!v; setzen() } })
  s.querySelector('#ninjaOwnSwap').onclick = () => ninjaOwnPick(i)
  s.querySelector('#ninjaOwnClear').onclick = () => { o.s[i] = null; ninjaOwnSet(o); sfx.tick(); ninjaOwnSheet(i) }
  s.querySelector('#ninjaOwnBack').onclick = () => ninjaOwnSheet(i)
}
/* Zeitlimit: aus oder sekundengenau. Die Vorschläge richten sich danach, wie lange der Testläufer für genau diesen Parcours braucht. */
const NINJA_OWN_TEMPO = [['Locker', 2.5], ['Mittel', 1.8], ['Knapp', 1.4]]
function ninjaOwnTimeSheet() {
  const o = ninjaOwnGet(), leer = !o.s.some(Boolean) && o.e === 'goal'
  const s = openSheet(`<div class="sh-head"><h2>Zeitlimit</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div>
  <p>Mit Zeitlimit läuft die Uhr rückwärts. Bei null ist der Lauf vorbei. Stürze sind erlaubt, kosten aber Zeit.</p>
  <div id="ninjaOwnSet"><div class="ninjaOwnOpt"><div class="ninjaOwnBtns" id="ninjaOwnTOn"><button class="ghost" data-v="">Aus</button><button class="ghost" data-v="1">An</button></div></div>
  <div id="ninjaOwnTBox"><div class="ninjaOwnCnt" id="ninjaOwnTCnt"><button class="ghost" data-d="-10" aria-label="10 Sekunden weniger">−10</button><button class="ghost" data-d="-1" aria-label="1 Sekunde weniger">−1</button><b></b><button class="ghost" data-d="1" aria-label="1 Sekunde mehr">+1</button><button class="ghost" data-d="10" aria-label="10 Sekunden mehr">+10</button></div>
  <div class="ninjaOwnOpt"><h3>Vorschläge für diesen Parcours</h3><div class="ninjaOwnBtns" id="ninjaOwnTTip"></div><small></small></div></div></div>
  <div class="btns"><button class="primary" id="ninjaOwnBack">Fertig</button></div>`)
  const zeige = () => {
    s.querySelectorAll('#ninjaOwnTOn button').forEach(b => { const on = !!b.dataset.v === !!o.t; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on) })
    s.querySelector('#ninjaOwnTBox').hidden = !o.t; s.querySelector('#ninjaOwnTCnt b').textContent = o.t + ' s'
    s.querySelectorAll('#ninjaOwnTCnt [data-d]').forEach(b => { b.disabled = b.dataset.d < 0 ? o.t <= 5 : o.t >= NINJA_OWN_TMAX })
    s.querySelectorAll('#ninjaOwnTTip button').forEach(b => b.classList.toggle('on', +b.dataset.t === o.t))
  }
  const setze = t => { o.t = t; ninjaOwnSet(o); sfx.tick(); zeige() }
  let tipps = null
  const rechnen = () => {
    if (tipps) return
    const box = s.querySelector('#ninjaOwnTTip'), text = box.nextElementSibling
    if (leer) { text.textContent = 'Wähle erst ein Hindernis, dann gibt es hier Vorschläge.'; return }
    text.textContent = 'Der Testläufer läuft gerade …'
    setTimeout(() => {
      if (!box.isConnected) return
      const ref = ninjaRef(ninjaOwnCourse()), f = NINJA.DIFF[ninjaDiff()].lim; tipps = NINJA_OWN_TEMPO.map(([name, m]) => [name, ninjaOwnTime(Math.ceil(ref * m * f / 5) * 5)])
      box.innerHTML = tipps.map(([name, t]) => `<button class="ghost" data-t="${t}">${name}<br>${t} s</button>`).join(''); text.textContent = 'Passend zur Stufe ' + NINJA.DIFF[ninjaDiff()].name + '. Änderst du den Parcours, bleibt dein Zeitlimit stehen.'; zeige()
    }, 60)
  }
  s.querySelector('#ninjaOwnTOn').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; setze(b.dataset.v ? o.t || ninjaSave.get('ownT', 60) : 0); if (o.t) rechnen() }
  s.querySelector('#ninjaOwnTCnt').onclick = e => { const b = e.target.closest('[data-d]'); if (b) { setze(Math.max(5, Math.min(NINJA_OWN_TMAX, o.t + +b.dataset.d))); ninjaSave.set('ownT', o.t) } }
  s.querySelector('#ninjaOwnTTip').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { setze(+b.dataset.t); ninjaSave.set('ownT', o.t) } }
  s.querySelector('#ninjaOwnBack').onclick = () => ninjaOwnSheet('time')
  zeige(); if (o.t) rechnen()
}
/* Zeit abgelaufen: der Lauf endet, kein Leben und keine Münzen im Spiel */
function ninjaOwnTimeUp(S) {
  if (ninjaOver) return
  ninjaOver = true; S.done = true; $('#ninjaHint').textContent = ''
  setTimeout(() => {
    if (ninjaS !== S) return
    const n = S.C.zones.length, sh = openSheet(`<div class="sh-head"><h2>Zeit abgelaufen</h2></div><p style="text-align:center">Du bist bis zu Station ${S.zi + 1} von ${n} gekommen: ${S.C.zones[Math.max(0, S.zi)].name}. Das Limit war ${S.limit} Sekunden.</p>
    <div class="btns"><button class="ghost" id="ninjaHome">Startseite</button><button class="ghost" id="ninjaNext">Parcours ändern</button><button class="primary" id="ninjaAgain">Nochmal</button></div>`, true)
    sh.querySelector('#ninjaAgain').onclick = () => { closeSheet(); ninjaStart('own', false, true) }
    sh.querySelector('#ninjaHome').onclick = ninjaToHome
    sh.querySelector('#ninjaNext').onclick = () => { ninjaToHome(); ninjaOwnSheet() }
  }, 700)
}
/* Hindernis für Platz i wählen, mit denselben Gruppen wie im Training. Finale gibt es nur am Ende. */
function ninjaOwnPick(i){const o=ninjaOwnGet(),cur=(ninjaOwnItem(o.s[i])||{}).k,f0=ninjaSave.get('pracF','all'),cats=NINJA_CATS.map(g=>Object.assign({},g,{ks:g.ks.filter(ninjaOwnOk)})).filter(g=>g.ks.length);
  const s=openSheet(`<div class="sh-head"><h2>Platz ${i+1}</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div><p>${cur?'Jetzt: <b>'+NINJA_KINDS[cur]+'</b>. Wähle ein anderes Hindernis zum Austauschen.':'Wähle ein Hindernis für diesen Platz.'}</p>
  <div id="ninjaPracF"><button data-f="all">Alle</button>${cats.map(g=>`<button data-f="${g.id}" style="--c:${g.col}">${g.name}</button>`).join('')}</div>
  <div id="ninjaPrac">${cats.map(g=>`<div class="ninjaPG" data-c="${g.id}" style="--c:${g.col}"><h3>${g.name}</h3><div class="ninjaPGrid">${g.ks.slice().sort((a,b)=>NINJA_KINDS[a].localeCompare(NINJA_KINDS[b],'de')).map(k=>`<button class="ghost${k===cur?' on':''}" data-k="${k}">${NINJA_KINDS[k]}</button>`).join('')}</div></div>`).join('')}</div>
  <div class="btns"><button class="ghost" id="ninjaOwnBack">Zurück</button></div>`);
  const filt=f=>{s.querySelectorAll('#ninjaPracF [data-f]').forEach(b=>b.classList.toggle('on',b.dataset.f===f));s.querySelectorAll('#ninjaPrac .ninjaPG').forEach(g=>g.hidden=f!=='all'&&g.dataset.c!==f);ninjaSave.set('pracF',f)};
  filt(cats.some(g=>g.id===f0)?f0:'all');s.querySelector('#ninjaPracF').onclick=e=>{const b=e.target.closest('[data-f]');if(b)filt(b.dataset.f)};
  s.querySelector('#ninjaPrac').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;if(b.dataset.k!==cur)o.s[i]={k:b.dataset.k,l:!!(ninjaOwnItem(o.s[i])||{}).l};ninjaOwnSet(o);sfx.tick();ninjaOwnSheet(i)};
  s.querySelector('#ninjaOwnBack').onclick=()=>cur?ninjaOwnEdit(i):ninjaOwnSheet(i)}
/* Ziel wählen: Buzzer oder ein Finale */
function ninjaOwnEndPick(){const o=ninjaOwnGet();
  const s=openSheet(`<div class="sh-head"><h2>Ziel</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div><p>Womit soll dein Parcours enden?</p>
  <div id="ninjaOwnEnds">${NINJA_OWN_ENDS.map(([k,n,d])=>`<button class="ghost${k===o.e?' on':''}" data-e="${k}"><b>${n}</b><small>${d}</small></button>`).join('')}</div>
  <div class="btns"><button class="ghost" id="ninjaOwnBack">Zurück</button></div>`);
  s.querySelector('#ninjaOwnEnds').onclick=e=>{const b=e.target.closest('[data-e]');if(!b)return;o.e=b.dataset.e;ninjaOwnSet(o);sfx.tick();ninjaOwnSheet('end')};
  s.querySelector('#ninjaOwnBack').onclick=()=>ninjaOwnSheet('end')}
