/* Baut Kampagnenfälle neu, wenn sich eine Regel ändert (zuletzt: Grundregel Raum, eine Person pro Raum).
   Behalten werden Crew, Täter, Lügner, Frage, Ort, Ziel und die Mechanik des Falls (Spuren, Nebel, Funkschatten, Lügenstufe und Lügenform).
   Neu sind Aufstellung und Hinweise. Zuerst wird der alte Grundriss versucht. Lässt er keine Aufstellung nach der neuen Regel zu,
   kommt ein neuer Grundriss aus dem Generator, der alle Räume enthält, die die Texte des Falls nennen.
   Aufruf: node tools/cosmodoku-neufall.js mars-2,mond-3 [aus.json] [versuche]
   Ausgabe: je Fall die Kandidaten nach Nähe zur alten Zielzeit, mit Zielzeit, Spanne und Herkunft (karte = alter Grundriss, neu = neuer). */
const fs = require('fs')
const path = require('path')
const root = path.join(__dirname, '..', 'games', 'cosmodoku')
const G = require(path.join(root, 'core.js'))
const { COSMODOKU_PLACES: PL } = require(path.join(root, 'missions.js'))
const de = JSON.parse(fs.readFileSync(path.join(root, 'i18n', 'de.json'), 'utf8'))

const [ids, aus, versuche] = [process.argv[2].split(','), process.argv[3], +(process.argv[4] || 60)]
const cp = x => JSON.parse(JSON.stringify(x))
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const zeit = d => {
  const x = Object.assign({}, d)
  delete x.par
  delete x.est
  return {
    par: Math.max(60, Math.ceil(G.cosmodokuHumanStats(x, 'normal', 5).median / 5) * 5),
    est: [G.cosmodokuHumanStats(x, 'schnell', 5).median, G.cosmodokuHumanStats(x, 'gruendlich', 5).median],
  }
}

/* Räume, die die Texte des Falls beim Namen nennen */
const raeumeImText = id => {
  const txt = ['logbuch', 'bordbericht', 'tat', 'anklage', 'frage'].map(k => de['cosmodoku.fall.' + id + '.' + k] || '').join(' ')
  return Object.keys(G.COSMODOKU_MODS).filter(t => {
    const n = de['cosmodoku.modul.' + t + '.name']
    return n && txt.includes(n)
  })
}

/* Alle Aufstellungen nach der Grundregel Raum auf einem Grundriss (eine Person je Zeile, Spalte und Raum) */
const aufstellungen = (P, grenze) => {
  const N = P.N
  const out = []
  const rec = (r, cols, rooms, acc) => {
    if (out.length >= grenze) return
    if (r === N) {
      out.push(acc.slice())
      return
    }
    for (let c = 0; c < N; c++) {
      const v = r * N + c
      if (cols & (1 << c) || !P.walk[v] || rooms.has(P.modOf[v])) continue
      rooms.add(P.modOf[v])
      acc.push(v)
      rec(r + 1, cols | (1 << c), rooms, acc)
      acc.pop()
      rooms.delete(P.modOf[v])
    }
  }
  rec(0, 0, new Set(), [])
  return out
}

const mische = (rng, a) => {
  a = a.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const ergebnis = aus && fs.existsSync(aus) ? JSON.parse(fs.readFileSync(aus, 'utf8')) : {}
for (const id of ids) {
  const m = PL.flatMap(p => p.missions).find(x => x.id === id)
  const d0 = m.def
  const C0 = G.cosmodokuCheck(Object.assign(cp(d0), { teilen: true }))
  const taeter = C0.culprits
  const luegner = C0.liar || null
  const F0 = d0.liar && d0.lies && d0.lies.length === 1 ? d0.clues[d0.lies[0]] : null
  const pflicht = [...new Set(raeumeImText(id).concat([d0.mods[d0.culpritMod]]))]
  const opt = {
    tracks: d0.tracks ? d0.tracks.length : 0,
    fog: !!d0.fog,
    liar: d0.liar || 0,
    liarId: luegner || undefined,
    ask: d0.ask,
    kinds: F0 && d0.liar < 3 ? [F0.k] : undefined,
    q: d0.q ? cp(d0.q) : undefined,
  }
  const mond = (d0.theme === 'mond')
  const gut = d => {
    if (!d) return false
    const C = G.cosmodokuCheck(d)
    if (!(C.unique && C.logical && C.fogOk !== false && C.liarOk !== false)) return false
    if (!eq(C.culprits, taeter) || (C.liar || null) !== luegner) return false
    if (mond && d.clues.filter(c => c.k === 'shade' || c.k === 'lit').length < 2) return false
    const P = G.cosmodokuPrep(d)
    const typen = new Set(Object.values(d.mods))
    if (pflicht.some(t => !typen.has(t))) return false
    return P.einzeln
  }
  /* Die Raumregel macht Fälle schneller lösbar. Damit die alte Zielzeit erreichbar bleibt, wechseln die Versuche zwischen der Gewichtung des Falls und der nächst schwereren. */
  const schwerer = { leicht: 'mittel', mittel: 'knifflig', knifflig: 'knapp' }
  const gewicht = s => (s % 2 ? schwerer[d0.diff] || 'knifflig' : d0.diff)
  const kand = []
  const basis = cp(d0)
  for (const k of ['clues', 'fog', 'lies', 'liar', 'tracks', 'par', 'est', 'seed', 'teilen', 'ask']) delete basis[k]
  if (basis.q && basis.q.k === 'obj') delete basis.q
  const P0 = G.cosmodokuPrep(basis)
  const T = aufstellungen(P0, 20000)
  /* 1. Alter Grundriss mit neuer Aufstellung */
  for (let s = 1; s <= versuche && T.length; s++) {
    const rng = mulberry32(s * 7919)
    const t = T[Math.floor(rng() * T.length)]
    const imTatraum = t.filter(v => P0.modOf[v] === d0.culpritMod)
    if (!d0.ask && !d0.q && imTatraum.length !== taeter.length) continue
    let leute = mische(rng, d0.crew.filter(x => d0.ask || d0.q || !taeter.includes(x)))
    const ziel = new Array(d0.crew.length)
    if (!d0.ask && !d0.q) {
      taeter.forEach((x, i) => { ziel[d0.crew.indexOf(x)] = imTatraum[i] })
      const rest = t.filter(v => !imTatraum.includes(v))
      leute.forEach((x, i) => { ziel[d0.crew.indexOf(x)] = rest[i] })
    } else {
      leute.forEach((x, i) => { ziel[d0.crew.indexOf(x)] = t[i] })
    }
    const L = { def: cp(basis), target: ziel, hab: P0.free.slice() }
    let d = null
    try {
      d = G.cosmodokuFill(L, d0.diff, s * 7919, opt, rng, G.COSMODOKU_WEIGHTS[gewicht(s)])
    } catch (e) {
      d = null
    }
    if (gut(d)) kand.push({ def: d, herkunft: 'karte', seed: s })
    if (kand.filter(k => k.herkunft === 'karte').length >= 40) break
  }
  /* 2. Neuer Grundriss aus dem Generator */
  if (!kand.length) {
    const garten = Object.values(d0.mods).includes('garten')
    for (let s = 1; s <= versuche * 6 && kand.length < 40; s++) {
      let d = null
      try {
        d = G.cosmodokuGenerate(d0.N, d0.diff, s * 104729 + d0.N, Object.assign({}, opt, {
          goal: d0.goal, theme: d0.theme, crew: d0.crew, funk: !!d0.shade, garden: garten, tries: 6, weights: gewicht(s),
        }))
      } catch (e) {
        d = null
      }
      if (gut(d)) kand.push({ def: d, herkunft: 'neu', seed: s })
    }
  }
  for (const k of kand) {
    for (const f of ['id', 'say']) if (d0[f] !== undefined) k.def[f] = cp(d0[f])
    Object.assign(k, zeit(k.def))
  }
  kand.sort((a, b) => Math.abs(a.par - d0.par) - Math.abs(b.par - d0.par))
  ergebnis[id] = { alt: d0.par, raeume: T.length, pflicht, kandidaten: kand.slice(0, 6) }
  console.log(id, 'alt', d0.par, 'Aufstellungen', T.length, 'Kandidaten', kand.map(k => k.herkunft + ':' + k.par + '/' + k.def.clues.length).join(' '))
  if (aus) fs.writeFileSync(aus, JSON.stringify(ergebnis))
}
