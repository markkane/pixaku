/* ================= Pixaku: Komposition ohne Browser =================
   Stimmungen, Harmonien, das Pixaku-Thema und die Serie im Fluss. Gespielt wird in js/klang.js.

   Das Thema ist gebaut wie drei Haikus: jede Strophe hat Phrasen zu 5, 7 und 5 Tönen, zusammen 51.
   Es benutzt nur die fünf Töne der pentatonischen Leiter. So klingen auch die Nachklänge zweier Töne immer gut zusammen,
   egal wie schnell jemand spielt. Alle Flächen der Musik lassen die Töne weg, die direkt einen Halbton unter einem Thementon liegen,
   deshalb passt jeder Thementon in jedem Augenblick zu jeder laufenden Harmonie. */
if (typeof module !== 'undefined' && typeof mulberry32 === 'undefined') {
  const C = require('../../shell/lib/rng.js')
  global.mulberry32 = C.mulberry32
  global.hashStr = C.hashStr
}
const PIXAKU_LEITER = {
  dur: [0, 2, 4, 5, 7, 9, 11],
  lyd: [0, 2, 4, 6, 7, 9, 11],
  mixo: [0, 2, 4, 5, 7, 9, 10],
  dor: [0, 2, 3, 5, 7, 9, 10],
  moll: [0, 2, 3, 5, 7, 8, 10],
}
const PIXAKU_FUENF = { hell: [0, 2, 4, 7, 9], dunkel: [0, 3, 5, 7, 10] }

/* ton Grundton des Themas (MIDI), leiter Tonleiter, bpm Tempo, schlaege je Takt, folgen Harmonien als Stufen (je zwei Takte),
   lied und zweit Instrumente der Melodie, zupf Begleitung, flaeche Klangfarbe der Fläche, dicht Dichte der Begleitung, rede wie oft eine Melodie erklingt,
   figur Reihenfolge der gebrochenen Akkorde, hall Anteil am Nachhall, kulisse leises Geräusch darunter */
const PIXAKU_STIMMUNG = {
  glas: { ton: 67, leiter: 'dur', bpm: 60, schlaege: 4, folgen: [[0, 5, 3, 4], [0, 3, 5, 3], [3, 0, 1, 4], [5, 3, 0, 4]], lied: 'glocke', zweit: 'vibra', zupf: 'zither', flaeche: 'glas', dicht: .5, rede: .8, figur: [0, 2, 1, 3], hall: .5, kulisse: null },
  sterne: { ton: 64, leiter: 'lyd', bpm: 46, schlaege: 4, folgen: [[0, 5, 0, 1], [0, 2, 5, 1], [5, 1, 0, 0], [0, 1, 5, 2]], lied: 'glocke', zweit: 'hauch', zupf: 'glocke', flaeche: 'weit', dicht: .24, rede: .55, figur: [3, 1, 2, 0], hall: .8, kulisse: 'all' },
  abend: { ton: 65, leiter: 'mixo', bpm: 62, schlaege: 4, folgen: [[0, 6, 3, 0], [0, 3, 1, 4], [5, 3, 0, 6], [3, 0, 6, 0]], lied: 'vibra', zweit: 'zither', zupf: 'zither', flaeche: 'warm', dicht: .42, rede: .8, figur: [0, 1, 2, 3], hall: .45, kulisse: 'brise' },
  polar: { ton: 66, leiter: 'dor', bpm: 50, schlaege: 4, folgen: [[0, 3, 0, 6], [0, 2, 3, 6], [3, 0, 6, 0], [2, 6, 3, 0]], lied: 'glocke', zweit: 'hauch', zupf: 'glocke', flaeche: 'chor', dicht: .34, rede: .6, figur: [0, 3, 2, 1], hall: .75, kulisse: 'wind' },
  himmel: { ton: 62, leiter: 'dur', bpm: 72, schlaege: 3, folgen: [[0, 3, 0, 4], [0, 5, 3, 4], [3, 5, 0, 4], [1, 4, 0, 3]], lied: 'vibra', zweit: 'glocke', zupf: 'zither', flaeche: 'glas', dicht: .6, rede: .75, figur: [0, 1, 2, 3], hall: .5, kulisse: 'hoch' },
  meer: { ton: 68, leiter: 'dur', bpm: 54, schlaege: 3, folgen: [[0, 3, 5, 3], [0, 1, 3, 0], [5, 3, 0, 4], [3, 0, 3, 0]], lied: 'hauch', zweit: 'vibra', zupf: 'zither', flaeche: 'warm', dicht: .62, rede: .6, figur: [0, 2, 3, 2], hall: .55, kulisse: 'wellen' },
  nebel: { ton: 67, leiter: 'moll', bpm: 48, schlaege: 4, folgen: [[0, 5, 3, 0], [0, 6, 5, 6], [3, 0, 5, 0], [5, 6, 0, 0]], lied: 'zither', zweit: 'hauch', zupf: 'zither', flaeche: 'weit', dicht: .26, rede: .6, figur: [0, 3, 1, 2], hall: .65, kulisse: 'dunst' },
  reise: { ton: 69, leiter: 'mixo', bpm: 80, schlaege: 4, folgen: [[0, 0, 6, 3], [0, 4, 3, 3], [5, 3, 0, 0], [3, 6, 0, 0]], lied: 'vibra', zweit: 'zither', zupf: 'zither', flaeche: 'warm', dicht: .74, rede: .7, figur: [0, 2, 1, 2], hall: .38, kulisse: 'gleis' },
}
for (const id in PIXAKU_STIMMUNG) PIXAKU_STIMMUNG[id].id = id
const pixakuStimmung = id => PIXAKU_STIMMUNG[id] || PIXAKU_STIMMUNG.glas

/* ---------- Töne ---------- */
const pixakuFuenf = m => PIXAKU_FUENF[PIXAKU_LEITER[m.leiter][2] === 4 ? 'hell' : 'dunkel']
/* i zählt die fünftönige Leiter hinauf: 0 Grundton, 5 eine Oktave höher */
function pixakuTon(m, i) {
  const f = pixakuFuenf(m), k = ((i % 5) + 5) % 5
  return m.ton + f[k] + 12 * Math.floor(i / 5)
}
/* Liegt der Ton einen Halbton unter einem Thementon, reibt er sich mit ihm */
function pixakuReibt(m, ton) {
  const k = (((ton - m.ton) % 12) + 12) % 12
  return pixakuFuenf(m).includes((k + 1) % 12)
}
/* Akkord auf einer Stufe als Tonklassen 0 bis 11, Grundton zuerst. Terzen werden geschichtet, was sich reibt, fällt weg. */
function pixakuAkkord(m, stufe) {
  const s = PIXAKU_LEITER[m.leiter], out = []
  /* Reibt sich schon der Grundton (etwa die große Sexte im Dorischen), steht der Dreiklang eine Terzverwandte weiter */
  while (pixakuReibt(m, m.ton + s[stufe])) stufe = (stufe + 4) % 7
  for (const d of [0, 2, 4, 8, 6]) {
    const k = (m.ton + s[(stufe + d) % 7]) % 12
    if (d && pixakuReibt(m, k)) continue
    if (out.some(x => [1, 11].includes((x - k + 12) % 12))) continue
    out.push(k)
    if (out.length === 4) break
  }
  return out
}
/* Eine Tonklasse in die Oktave ab lo legen */
const pixakuLege = (k, lo) => lo + ((((k - lo) % 12) + 12) % 12)
/* Fläche: alle Stimmen in derselben Oktave, dadurch bewegen sie sich beim Wechsel von selbst nur wenig */
const pixakuFlaeche = ks => ks.map(k => pixakuLege(k, 54)).sort((a, b) => a - b)
const pixakuBass = k => pixakuLege(k, 36)

/* ---------- Das Pixaku-Thema ---------- */
const PIXAKU_THEMA = [
  /* Motiv: dreimal hinauf (Pi-xa-ku), dann zurück */
  [2, 3, 5, 4, 3], [2, 3, 5, 7, 6, 5, 4], [3, 4, 2, 1, 0],
  /* Antwort: dasselbe aus dem Schatten, steigt weiter und bleibt offen stehen */
  [3, 5, 7, 6, 4], [3, 5, 6, 8, 7, 6, 5], [6, 5, 4, 3, 6],
  /* Steigerung bis zum höchsten Ton, dann heim */
  [5, 7, 8, 9, 8], [7, 8, 10, 9, 8, 7, 6], [5, 6, 4, 3, 5],
]
/* Harmonie des Themas, wenn keine Musik läuft: eine Stufe je Ton */
const PIXAKU_THEMA_STUFEN = [
  [0, 0, 0, 3, 0], [0, 0, 5, 5, 5, 3, 3], [4, 4, 4, 4, 0],
  [5, 5, 5, 3, 5], [5, 5, 3, 3, 0, 4, 3], [1, 3, 3, 4, 4],
  [0, 0, 0, 3, 3], [5, 5, 5, 3, 3, 0, 4], [3, 4, 3, 4, 0],
]
/* Notenwerte in Schlägen, wenn das Thema in der Musik erklingt */
const PIXAKU_THEMA_WERTE = {
  4: [[1, 1, 2, 1, 3], [1, 1, 1.5, .5, 1, 1, 2], [1, 1, 1, 1, 4]],
  3: [[1, 1, 1.5, .5, 2], [.5, .5, 1, 1, 1, 1, 1], [.75, .75, .75, .75, 3]],
}
const PIXAKU_THEMA_FLACH = PIXAKU_THEMA.flatMap((p, phrase) => p.map((i, k) => ({ i, phrase, k, letzter: k === p.length - 1, stufe: PIXAKU_THEMA_STUFEN[phrase][k] })))
const PIXAKU_PHRASEN = PIXAKU_THEMA.map((_, n) => PIXAKU_THEMA.slice(0, n).reduce((a, p) => a + p.length, 0))
/* Ton pos des Themas. Ab dem zweiten Durchgang werden innere Töne umspielt, Motivkopf und Phrasenende bleiben erkennbar. */
function pixakuThemaTon(pos, durchgang = 0) {
  const t = Object.assign({}, PIXAKU_THEMA_FLACH[pos]), nach = PIXAKU_THEMA_FLACH[pos + 1]
  t.zier = null
  if (!durchgang) return t
  const z = mulberry32(hashStr(durchgang + '/' + pos))
  if (t.k > 2 && !t.letzter && z() < .4) t.i = Math.max(0, Math.min(10, t.i + (z() < .5 ? 1 : -1)))
  /* Vorschlag hin zum nächsten Ton, erklingt auf halbem Weg */
  if (nach && !t.letzter && z() < .55) t.zier = nach.i > t.i ? t.i + 1 : Math.max(0, t.i - 1)
  return t
}
/* Mittöne unter einem Thementon aus der klingenden Harmonie, höchstens n, mit Luft dazwischen */
function pixakuMitklang(m, ton, klassen, n) {
  const out = []
  for (let x = ton - 3; x >= ton - 19 && out.length < n; x--) {
    if (!klassen.includes(x % 12) || (ton - x) % 12 === 0 || (ton - x) % 12 === 1 || (ton - x) % 12 === 11) continue
    if (out.length && out[out.length - 1] - x < 3) continue
    out.push(x)
  }
  return out
}

/* ---------- Serie im Fluss ----------
   Jeder richtige Stein spielt den nächsten Ton. Fehler und Zurücknehmen beenden die Serie.
   Nach einer Denkpause fällt sie auf den Anfang der laufenden Phrase zurück. Wer immer langsam spielt, hört das Thema trotzdem weiter, nur schlichter. */
const PIXAKU_PAUSE = 7
function pixakuSerie() {
  const s = { pos: 0, durchgang: 0, anzahl: 0, kraft: 0, seit: 0, letzter: null, abstand: 0, gleich: 0 }
  return {
    get stand() { return Object.assign({}, s) },
    /* jetzt in Sekunden. Liefert den Ton samt kraft (0 bis 1, wie voll er klingt) und takt (Abstand im Rhythmus des Spielers oder 0) */
    richtig(jetzt) {
      const d = s.letzter === null ? 0 : jetzt - s.letzter
      if (s.letzter !== null && d > PIXAKU_PAUSE) {
        s.kraft *= .35
        s.gleich = 0
        s.abstand = 0
        if (s.seit >= 3) {
          const vor = (s.pos + PIXAKU_THEMA_FLACH.length - 1) % PIXAKU_THEMA_FLACH.length
          if (s.pos === 0) s.durchgang--
          s.pos = PIXAKU_PHRASEN[PIXAKU_THEMA_FLACH[vor].phrase]
        }
        s.seit = 0
      } else if (d) {
        s.gleich = s.abstand && d > .25 && d < 3.2 && Math.abs(d / s.abstand - 1) < .24 ? s.gleich + 1 : 0
        s.abstand = s.gleich ? s.abstand * .5 + d * .5 : d
      }
      const ton = pixakuThemaTon(s.pos, s.durchgang), takt = s.gleich ? s.abstand : 0
      s.kraft = Math.min(1, s.kraft + (takt ? .055 : .035))
      s.anzahl++
      s.seit++
      s.letzter = jetzt
      s.pos++
      if (s.pos === PIXAKU_THEMA_FLACH.length) {
        s.pos = 0
        s.durchgang++
      }
      return Object.assign(ton, { kraft: s.kraft, takt, anzahl: s.anzahl, durchgang: s.pos ? s.durchgang : s.durchgang - 1 })
    },
    /* Ein Rechteck, das noch nicht passt: zurück an den Phrasenanfang, aber nicht ganz von vorn */
    stocken() {
      if (s.pos) s.pos = PIXAKU_PHRASEN[PIXAKU_THEMA_FLACH[s.pos - 1].phrase]
      s.kraft *= .5
      s.gleich = 0
      s.abstand = 0
      s.seit = 0
    },
    ende() { Object.assign(s, { pos: 0, durchgang: 0, anzahl: 0, kraft: 0, seit: 0, letzter: null, abstand: 0, gleich: 0 }) },
    /* Spielt gerade jemand das Thema? Dann überlässt die Musik ihm die Melodie. */
    laeuft(jetzt) { return s.letzter !== null && s.seit >= 2 && jetzt - s.letzter < PIXAKU_PAUSE },
  }
}

/* ---------- Musik ----------
   Ein Bogen hat sechs Abschnitte zu acht Takten und dauert drei bis vier Minuten. Das Zitat des Themas kommt nur im Menü vor, im Spiel gehört es dem Spieler. */
const PIXAKU_BOGEN = 6
const PIXAKU_FORM = {
  menue: [['auftakt', 'zitat', 'weite', 'lied', 'hoehe', 'ausklang'], ['auftakt', 'lied', 'hoehe', 'weite', 'zitat', 'ausklang'], ['auftakt', 'lied', 'weite', 'zitat', 'hoehe', 'ausklang']],
  spiel: [['auftakt', 'weite', 'lied', 'weite', 'hoehe', 'ausklang'], ['auftakt', 'lied', 'weite', 'hoehe', 'weite', 'ausklang']],
}
function pixakuArt(ort, saat, nr) {
  const F = PIXAKU_FORM[ort] || PIXAKU_FORM.spiel, b = Math.floor(nr / PIXAKU_BOGEN)
  /* Der erste Bogen im Menü stellt das Thema früh vor */
  const f = b === 0 && ort === 'menue' ? F[0] : F[hashStr(saat + '/form/' + b) % F.length]
  return f[nr % PIXAKU_BOGEN]
}
/* Rhythmen einer Melodiephrase über zwei Takte: [Beginn, Länge] in Anteilen der Phrase */
const PIXAKU_RHYTHMUS = [
  [[0, 2], [2, 1], [3, 3]], [[0, 1], [1, 1], [2, 2], [4, 3]], [[1, 1], [2, 3], [5, 2]], [[0, 3], [3, 1], [4, 1], [5, 2]], [[2, 2], [4, 3]], [[0, 1.5], [1.5, .5], [2, 2], [4, 1], [5, 2]],
]
/* Ein Abschnitt: Liste von { t Beginn in Schlägen, r Rolle, n Ton, l Länge in Schlägen, v Stärke, farbe }, nach Zeit geordnet.
   Rollen: pad, bass, zupf, glocke, lied, zweit. farbe: Ton außerhalb der fünf Thementöne, schweigt, solange jemand das Thema spielt. */
function pixakuAbschnitt(id, saat, nr, ort = 'menue') {
  const m = pixakuStimmung(id), B = m.schlaege, art = pixakuArt(ort, saat, nr), z = mulberry32(hashStr([saat, m.id, ort, nr].join('/'))), E = [], spiel = ort !== 'menue'
  const dazu = (t, r, n, l, v, farbe) => t < 8 * B && E.push({ t, r, n, l, v: v * (.9 + z() * .2), farbe: !!farbe })
  /* Harmonien je Takt. Nie zweimal dieselbe Folge hintereinander, der Bogen endet auf der ersten Stufe. */
  const wahl = k => hashStr([saat, m.id, 'folge', Math.floor(k / m.folgen.length)].join('/')) + k
  const folge = m.folgen[wahl(nr) % m.folgen.length]
  let plan = folge.flatMap(s => [s, s]), strophe = 0
  if (art === 'zitat') {
    strophe = Math.floor(nr / PIXAKU_BOGEN) % 3
    plan = [[0, 0, 5, 3, 4, 0, 0, 0], [5, 5, 3, 3, 4, 4, 4, 4], [0, 3, 5, 3, 4, 0, 0, 0]][strophe]
  } else if (art === 'ausklang') plan = [folge[0], folge[0], 3, 3, 0, 0, 0, 0]
  else if (z() < .35) plan[7] = plan[7] === 4 || m.leiter !== 'dur' ? plan[7] : 4
  const akk = plan.map(s => pixakuAkkord(m, s)), takte = art === 'ausklang' ? 6 : 8

  /* Fläche und Bass. In manchen Abschnitten atmet die Fläche: sie klingt an und gibt dann den Raum für die Melodie frei. */
  const atmet = art === 'zitat' || art === 'ausklang' || (art !== 'weite' && z() < .5) ? .55 : 1
  for (let b = 0; b < takte;) {
    let e = b + 1
    while (e < takte && plan[e] === plan[b]) e++
    const L = (e - b) * B, leise = art === 'weite' ? .8 : art === 'hoehe' ? 1 : .9
    for (const n of pixakuFlaeche(akk[b])) dazu(b * B, 'pad', n, Math.max(B * .9, L * atmet), leise * .5)
    if (!(art === 'weite' && b < 4) && !(art === 'auftakt' && b < 2)) {
      dazu(b * B, 'bass', pixakuBass(akk[b][0]), Math.min(L, B * 1.6), .6)
      if (L > B && z() < .5) dazu(b * B + B + (z() < .5 ? B - 1 : 0), 'bass', pixakuBass(akk[b][z() < .6 && akk[b][2] !== undefined ? 2 : 0]), B * .9, .36)
    }
    b = e
  }

  /* Gezupfte, gebrochene Akkorde: eine Figur je Abschnitt, in der immer wieder Töne fehlen */
  const dicht = m.dicht * ({ auftakt: .5, weite: .12, ausklang: .35, zitat: .55, lied: .85, hoehe: 1.15 }[art]) * (spiel ? .75 : 1), lage = m.ton - (z() < .5 ? 12 : 7), dreh = z() * 4 | 0
  if (dicht > .08) for (let b = art === 'auftakt' ? 2 : 0; b < takte; b++) {
    const ruhe = b % 4 === 3 ? .5 : 1
    for (let i = 0; i < B * 2; i++) {
      if (z() > dicht * ruhe * (i % 2 ? .75 : 1.15)) continue
      const ks = akk[b], k = ks[m.figur[(i + dreh) % 4] % ks.length], n = pixakuLege(k, lage) + (i % 8 > 4 ? 12 : 0)
      dazu(b * B + i / 2, 'zupf', n, 1.5, i % 2 ? .3 : .42)
    }
  }

  /* Glasglocken: seltene einzelne Lichter in der Höhe */
  const lichter = { auftakt: 2, weite: 4, ausklang: 2, zitat: 1, lied: 1, hoehe: 2 }[art]
  for (let k = 0; k < lichter; k++) {
    const b = Math.min(takte - 1, (k + z()) * takte / lichter | 0), ks = akk[b].filter(x => pixakuFuenf(m).includes((x - m.ton + 120) % 12)), t = b * B + (z() * B | 0) + .5
    dazu(t, 'glocke', pixakuLege(ks[z() * ks.length | 0], m.ton + 9), 3, .3)
    if (z() < .45) dazu(t + .5, 'glocke', pixakuLege(ks[z() * ks.length | 0], m.ton + 12), 3, .2)
  }

  /* Im Auftakt klingt der Kopf des Themas an, als wäre er gerade eingefallen */
  if (art === 'auftakt' && !spiel) [2, 3, 5].forEach((i, k) => dazu(4 * B + k, 'lied', pixakuTon(m, i), k === 2 ? 3 : 1.2, .46))

  if (art === 'zitat') {
    const tief = strophe === 2 ? -5 : 0
    let p = 0
    for (let f = 0; f < 3; f++) {
      let t = f * 2 * B
      PIXAKU_THEMA[strophe * 3 + f].forEach((i, k) => {
        const l = PIXAKU_THEMA_WERTE[B][f][k]
        dazu(t, strophe === 1 ? 'zweit' : 'lied', pixakuTon(m, i + tief), l + .3, k === 2 ? .74 : .64)
        t += l
        p++
      })
    }
    /* Nachhall des letzten Dreiklangs */
    if (z() < .7) dazu(7 * B, 'glocke', pixakuTon(m, strophe === 1 ? 6 : 5), 3, .26)
  }

  if ((art === 'lied' || art === 'hoehe') && z() < (spiel ? .7 : 1)) {
    const stimme = art === 'hoehe' ? 'zweit' : 'lied', hin = z() < .5 ? 1 : -1, motiv = PIXAKU_RHYTHMUS[z() * PIXAKU_RHYTHMUS.length | 0], gegen = PIXAKU_RHYTHMUS[z() * PIXAKU_RHYTHMUS.length | 0]
    const zug = [0, 1, 2, 3, 4].map(() => (z() < .7 ? 1 : 2) * (z() < .68 ? hin : -hin)), muster = spiel ? [0, null, 1, null] : z() < .5 ? [0, 1, 0, 2] : [0, null, 0, 2]
    let i = art === 'hoehe' ? 5 : 3
    const passt = (i, b) => akk[b].includes(pixakuTon(m, i) % 12)
    muster.forEach((p, f) => {
      if (p === null || (p === 1 && z() > m.rede)) return
      const R = p ? gegen : motiv
      R.forEach(([a, l], k) => {
        const t = f * 2 * B + a * B / 4, b = Math.min(7, t / B | 0), vor = i
        i += k || f ? (p ? -zug[k] : zug[k]) : 0
        if (i < 0) i = 1
        if (i > 8) i = 7
        /* Lange und schwere Töne liegen auf der Harmonie */
        if (l >= 2 || a % 4 === 0) for (const d of [0, 1, -1, 2, -2]) if (i + d >= 0 && i + d <= 8 && Math.abs(i + d - vor) <= 3 && passt(i + d, b)) {
          i += d
          break
        }
        const n = pixakuTon(m, i), n0 = pixakuTon(m, vor)
        /* Durchgangston aus der vollen Leiter, zum Beispiel die hohe Quarte im Lydischen */
        if (k && a >= 1 && Math.abs(n - n0) >= 3 && Math.abs(n - n0) <= 5 && z() < .4) {
          const zw = []
          for (let x = Math.min(n, n0) + 1; x < Math.max(n, n0); x++) if (PIXAKU_LEITER[m.leiter].includes((x - m.ton + 120) % 12) && !pixakuFuenf(m).includes((x - m.ton + 120) % 12)) zw.push(x)
          if (zw.length) dazu(t - B / 8, stimme, zw[z() * zw.length | 0], .45, .36, true)
        }
        dazu(t, stimme, n, l * B / 4 + .4, a % 4 === 0 ? .6 : .5)
      })
    })
  }
  E.sort((a, b) => a.t - b.t || a.n - b.n)
  return { art, m, schlag: 60 / m.bpm, laenge: 8 * B, akkorde: akk, plan, E }
}

/* ---------- Sieg: eine Schlusszeile, deren Länge zur Größe des Bildes passt ---------- */
function pixakuSieg(felder) {
  const g = Math.sqrt(felder)
  if (g <= 7) return [2, 3, 5]
  if (g <= 10) return [3, 5, 6, 3, 5]
  if (g <= 24) return [2, 3, 5, 7, 6, 3, 5]
  return [2, 3, 5, 7, 8, 7, 6, 4, 3, 5]
}
if (typeof module !== 'undefined') module.exports = { PIXAKU_LEITER, PIXAKU_FUENF, PIXAKU_STIMMUNG, PIXAKU_THEMA, PIXAKU_THEMA_FLACH, PIXAKU_THEMA_STUFEN, PIXAKU_THEMA_WERTE, PIXAKU_PHRASEN, PIXAKU_PAUSE, PIXAKU_BOGEN, pixakuStimmung, pixakuFuenf, pixakuTon, pixakuReibt, pixakuAkkord, pixakuFlaeche, pixakuBass, pixakuThemaTon, pixakuMitklang, pixakuSerie, pixakuArt, pixakuAbschnitt, pixakuSieg }
