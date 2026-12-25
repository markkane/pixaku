#!/usr/bin/env node
/* Probespieler für Ninja Gewinner 2033: der Testläufer mit menschlichen Ungenauigkeiten.
   Der Testläufer spielt fehlerfrei. Der Probespieler schaut ihm voraus, wann er das nächste Mal tippt, wischt,
   den Finger auflegt oder loslässt, und führt diese Handlung mit einem zufälligen Zeitfehler aus (zu früh oder zu spät).
   Ziehen zum Balancieren kommt verzögert und mit falscher Stärke an, Wischstärken sind ungenau.

   Aufruf:
     node tools/ninja-probe.js                 alle Hindernisse, alle Könner, Stufe Normal
     node tools/ninja-probe.js pizza,bars 40   nur diese Hindernisse, 40 Läufe je Kombination
     DIFF=2 node tools/ninja-probe.js          auf Profi
   Ausgabe: Erfolgsquote ohne Sturz je Hindernis und Könnerstufe, dazu eine Schwierigkeitszahl. */
const path = require('path')
const N = require(process.env.CORE || path.join(__dirname, '../games/ninja/core.js'))

/* Könnerstufen: Zeitfehler je Handlung (Standardabweichung in Sekunden), Reaktionszeit beim Balancieren,
   Fehler in der Zugstärke und in der Wischstärke (relativ), Zittern beim Ziehen (wechselt alle 0,1 s) */
const SKILLS = {
  einsteiger: { name: 'Einsteiger', sd: 0.075, lag: 0.18, gain: 0.25, kick: 0.3, wob: 0.55 },
  geuebt: { name: 'Geübt', sd: 0.045, lag: 0.13, gain: 0.15, kick: 0.18, wob: 0.35 },
  profi: { name: 'Profi', sd: 0.025, lag: 0.09, gain: 0.08, kick: 0.1, wob: 0.18 },
}
const DISC = ['tap', 'up', 'dn']

function rng(seed) {
  let s = seed >>> 0 || 1
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}
const gauss = r => {
  let u = 0
  for (let i = 0; i < 6; i++) u += r()
  return (u - 3) * Math.SQRT2
}
/* Eine Handlung: Tippen, Wischen, Finger auflegen oder loslassen. In der Luft zählt ein liegender Finger nicht als Loslassen,
   denn wer früher greift als der Testläufer, hält einfach schon. */
const isEvent = (I, down, S) => DISC.some(k => I[k]) || !!I.pzk || (!!I.down !== down && !(S.mode === 'air' && down && !I.down))

/* Gelingt die Handlung I, wenn sie im Zustand X ausgeführt wird? Danach spielt der Testläufer weiter. */
function works(X, I, horizon) {
  const T = N.ninjaClone(X)
  T.bot = X.bot ? Object.assign({}, X.bot) : null
  const f0 = T.falls, z0 = T.zi
  N.ninjaTick(T, I)
  for (let i = 0; i < horizon && !T.done; i++) {
    if (T.falls > f0 || T.ev.includes('slip')) return false
    T.ev.length = 0
    N.ninjaTick(T, N.ninjaBot(T))
    if (T.zi > z0 + 1) break
  }
  return !(T.falls > f0 || T.ev.includes('slip'))
}

/* Zeitfenster einer Handlung: alle Takte rund um den Testläufer abtasten (jeden zweiten), das zusammenhängende Stück
   um seinen Zeitpunkt nehmen und auf dessen Mitte zielen, so wie ein Mensch auf die Mitte dessen zielt, was funktioniert. */
function windowOf(states, I, d0, W, horizon) {
  const ok = new Map()
  const at = e => {
    if (!ok.has(e)) ok.set(e, works(states[e], I, horizon))
    return ok.get(e)
  }
  if (!at(d0)) return d0
  let lo = d0, hi = d0
  while (lo - 2 >= Math.max(0, d0 - W) && at(lo - 2)) lo -= 2
  while (hi + 2 <= Math.min(states.length - 1, d0 + W) && at(hi + 2)) hi += 2
  let c = Math.round((lo + hi) / 2)
  if (!at(c)) c = d0
  return c
}

/* Ein Lauf durch einen Parcours. Ergebnis: geschafft ohne Sturz, und in welchem Abschnitt es schiefging */
function probeRun(C, diff, skill, seed, opt) {
  /* opt (nur Turnier): lives = so viele Stürze gehen weiter, sk = Fähigkeiten, form = Form am Start, limit = Zeitlimit */
  const O = Object.assign({ lives: 1, sk: null, form: undefined, limit: 0 }, opt)
  const r = rng(seed)
  const H = N.NINJA.H
  const S = N.ninjaNew(1, { course: C, diff })
  if (O.sk) N.ninjaSkApply(S, O.sk, O.form)
  S.botRest = 0.6
  S.freeze = 0
  S.botPick = { split: r() < 0.5 ? 'a' : 'b', wall: 'wall' }
  const L = 40, W = 30, horizon = 200
  const lagT = Math.round(skill.lag / H)
  const gain = 1 + skill.gain * gauss(r)
  const ixs = [], spins = []
  let wob = 0
  let plan = null
  let down = false
  let quiet = -1
  for (let i = 0; i < 120 * 180 && !S.done; i++) {
    if (!plan && i >= quiet) {
      /* vorausschauen: wann handelt der Testläufer das nächste Mal, und in welchem Fenster ginge es auch? */
      const T = N.ninjaClone(S)
      T.bot = S.bot ? Object.assign({}, S.bot) : null
      const states = []
      let found = -1, FI = null
      for (let d = 0; d <= L + W; d++) {
        const X = N.ninjaClone(T)
        X.bot = T.bot ? Object.assign({}, T.bot) : null
        states.push(X)
        const I = N.ninjaBot(T)
        if (found < 0 && d <= L && isEvent(I, down, T)) { found = d; FI = Object.assign({}, I) }
        /* weiter ohne Handlung: Finger bleibt, wie er ist */
        N.ninjaTick(T, { down, tap: false, up: false, dn: false, ix: I.ix, lvl: I.lvl, spin: I.spin })
        T.ev.length = 0
        if (T.done || T.falls) break
        if (found < 0 && d >= L) break
      }
      if (found >= 0) {
        const aim = windowOf(states, FI, found, W, horizon)
        plan = { at: Math.max(i, i + aim + Math.round((gauss(r) * skill.sd) / H)), I: FI }
        if (FI.pzk) plan.I.pzk = FI.pzk * (1 + skill.kick * gauss(r))
      } else quiet = i + Math.floor(L / 2)
    }
    const B = N.ninjaBot(S)
    ixs.push(B.ix || 0)
    spins.push(B.spin || 0)
    if (i % 12 === 0) wob = skill.wob * gauss(r)
    const inp = {
      down,
      tap: false,
      up: false,
      dn: false,
      ix: Math.max(-1, Math.min(1, (ixs.length > lagT ? ixs[ixs.length - 1 - lagT] : 0) * gain + (down ? wob : 0))),
      lvl: B.lvl,
      /* Kreisen folgt der Anzeige mit Verzögerung und schwankt im Tempo */
      spin: B.spin ? (spins[Math.max(0, spins.length - 1 - lagT)] || 0) * (gain + wob * 0.6) : B.spin,
    }
    if (plan && i >= plan.at) {
      for (const k of DISC) inp[k] = !!plan.I[k]
      if (plan.I.pzk) inp.pzk = plan.I.pzk
      down = inp.down = !!plan.I.down
      /* der Testläufer merkt sich, ob der Finger liegt: nach eigenem Plan auf den echten Stand setzen */
      if (S.bot) S.bot.down = down
      plan = null
    }
    const f0 = S.falls
    N.ninjaTick(S, inp)
    const slip = S.ev.includes('slip')
    S.ev.length = 0
    if (O.limit && S.t > O.limit) return { ok: false, zone: 'Zeit', t: S.t, falls: S.falls, S }
    if (O.lives > 1 && S.falls > f0 && S.falls < O.lives) {
      plan = null
      down = false
      quiet = -1
    } else if (S.falls > f0 || (slip && O.lives < 2)) return { falls: S.falls, S, ok: false, zone: S.zone || (S.C.zones[S.zi] && S.C.zones[S.zi].type), t: S.t }
  }
  return { falls: S.falls, S, ok: S.done && (O.lives > 1 || !S.falls), zone: S.done ? null : 'Zeit', t: S.t }
}

/* Erfolgsquote eines Hindernisses im Training (ein Hindernis, dann der Buzzer) */
function probeKind(k, diff, skill, runs) {
  let ok = 0
  for (let j = 0; j < runs; j++) {
    const C = N.ninjaPractice(k, 1000 + j)
    if (probeRun(C, diff, skill, 7919 * (j + 1)).ok) ok++
  }
  return ok / runs
}

/* Schwierigkeitszahl 1 bis 5 aus den Erfolgsquoten: wie oft scheitert ein geübter Spieler, wie oft ein Profi */
function probeTier(q) {
  const miss = 1 - (q.geuebt * 0.6 + q.profi * 0.4)
  return miss < 0.05 ? 1 : miss < 0.15 ? 2 : miss < 0.3 ? 3 : miss < 0.5 ? 4 : 5
}

/* Ein ganzes Turnier: drei Leben für alle Runden, Form läuft mit. Ergebnis: erreichte Runde, übrige Leben, Zeitreserve je Runde */
function probeTour(season, diff, skill, sk, seed) {
  let lives = 3, form = null
  const spare = [], where = []
  for (let i = 0; i < N.NINJA_TOUR.length; i++) {
    const C = N.ninjaTourCourse(season, i, false), limit = N.ninjaLimit(C, diff)
    let won = false
    while (lives > 0 && !won) {
      const q = probeRun(C, diff, skill, seed * 31 + i * 7 + lives, { lives, sk, form, limit })
      lives -= q.falls
      if (q.ok) {
        won = true
        spare.push(1 - q.t / limit)
        form = Math.min(q.S.fmx, q.S.fm + N.ninjaRoundRegen(q.S.sk))
      } else {
        where.push(q.zone)
        if (q.zone === 'Zeit') lives--
        else if (lives > 0) lives = 0
      }
    }
    if (!won) return { stage: i, lives: 0, spare, where }
  }
  return { stage: N.NINJA_TOUR.length, lives, spare, where }
}

if (require.main === module && process.argv[2] === 'turnier') {
  /* node tools/ninja-probe.js turnier 12 5   zwölf Turniere je Könner, alle Fähigkeiten auf 5 */
  const runs = +(process.argv[3] || 12), lv = +(process.argv[4] || 0), diff = +(process.env.DIFF || 1), sk = {}
  for (const k of N.NINJA_SKILLS) sk[k.id] = lv
  for (const s of (process.env.WER || Object.keys(SKILLS).join()).split(',')) {
    const reach = N.NINJA_TOUR.map(() => 0), sp = N.NINJA_TOUR.map(() => []), w = {}
    let wins = 0
    for (let j = 0; j < runs; j++) {
      const q = probeTour(1 + (j % 6), diff, SKILLS[s], sk, 101 + j)
      for (let i = 0; i < q.stage; i++) reach[i]++
      q.spare.forEach((v, i) => sp[i].push(v))
      q.where.forEach(z => (w[z] = (w[z] || 0) + 1))
      if (q.stage === N.NINJA_TOUR.length) wins++
    }
    console.log(SKILLS[s].name.padEnd(11), 'Fähigkeiten ' + lv, 'geschafft je Runde (%):', reach.map(v => Math.round((100 * v) / runs)).join(' '), '| Zeitreserve (%):', sp.map(a => (a.length ? Math.round((100 * a.reduce((x, y) => x + y, 0)) / a.length) : '-')).join(' '), '| Ende:', JSON.stringify(w))
  }
} else if (require.main === module) {
  const kinds = process.argv[2] ? process.argv[2].split(',') : N.NINJA_ALL.concat(['pizza', 'rlog', 'whirl'])
  const runs = +(process.argv[3] || 24)
  const diff = +(process.env.DIFF || 1)
  const rows = []
  const t0 = Date.now()
  for (const k of kinds) {
    const q = {}
    for (const s of Object.keys(SKILLS)) q[s] = probeKind(k, diff, SKILLS[s], runs)
    const row = { k, name: N.NINJA_KINDS[k], q, tier: probeTier(q) }
    rows.push(row)
    console.log(
      (row.name + ' (' + k + ')').padEnd(34),
      Object.keys(SKILLS).map(s => (SKILLS[s].name + ' ' + Math.round(q[s] * 100) + '%').padEnd(16)).join(''),
      'Stufe ' + row.tier,
    )
  }
  console.log('Dauer', ((Date.now() - t0) / 1000).toFixed(0) + ' s, ' + runs + ' Läufe je Kombination, Schwierigkeit ' + N.NINJA.DIFF[diff].name)
  if (process.env.JSON) console.log(JSON.stringify(Object.fromEntries(rows.map(x => [x.k, x.tier]))))
}

module.exports = { SKILLS, probeRun, probeKind, probeTier, probeTour }
