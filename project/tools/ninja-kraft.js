#!/usr/bin/env node
/* Kraftprobe für Ninja Gewinner 2033: Wie weit trägt welche Kletterweise?
   Lässt verschiedene Taktiken an Seil und Himmelsleiter klettern, mit menschlichem Zeitfehler, und misst Erfolg, Zeit und Restkraft.
   Damit lässt sich prüfen, ob Hämmern scheitert und Einteilen belohnt wird.

   Aufruf:
     node tools/ninja-kraft.js            Stufe Normal ohne Fähigkeiten
     DIFF=2 KRAFT=10 node tools/ninja-kraft.js
     SET=CR_B=.2,LAD_REST=.1 node tools/ninja-kraft.js   Konstanten ausprobieren */
const path = require('path')
const N = require(process.env.CORE || path.join(__dirname, '../games/ninja/core.js'))
const { SKILLS } = require('./ninja-probe.js')

for (const kv of (process.env.SET || '').split(',').filter(Boolean)) {
  const [k, v] = kv.split('=')
  N.NINJA[k] = v.includes('/') ? v.split('/').map(Number) : +v
}
const DIFF = +(process.env.DIFF || 1)
const KRAFT = +(process.env.KRAFT || 0)
const RUNS = +(process.env.RUNS || 200)
const H = N.NINJA.H

function rng(seed) {
  let s = seed >>> 0 || 1
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}
const gauss = r => {
  let u = 0
  for (let i = 0; i < 6; i++) u += r()
  return (u - 3) * Math.SQRT2
}

/* An einen Griff hängen: Parcours mit nur einem Hindernis */
function hang(o, kind) {
  const C = N.ninjaBuild([o, { k: 'goal' }].slice(0, ['tower', 'rtower', 'ropeend'].includes(o.k) ? 1 : 2))
  const S = N.ninjaNew(1, { course: C, diff: DIFF })
  N.ninjaSkApply(S, { kraft: KRAFT })
  S.freeze = 0
  S.x = C.bars.find(b => b.kind === kind).x
  S.y = 1
  N.ninjaGrab(S, C.bars.findIndex(b => b.kind === kind))
  return S
}

/* Seil: Taktik liefert zum Stand den gewünschten Abstand zum letzten Zug */
function rope(o, tactic, sd, seed) {
  const r = rng(seed)
  const S = hang(o, 'crope')
  const b = S.C.bars[S.bar]
  const t0 = S.t
  let n = 0
  let next = tactic(S, n) + gauss(r) * sd
  while (S.mode === 'crope' && S.t - t0 < 90) {
    const tap = S.t - S.lzt >= Math.max(0.09, next) || S.ch >= b.y1 - 0.05
    N.ninjaTick(S, { down: false, tap, ix: 0 })
    if (tap) next = tactic(S, ++n) + gauss(r) * sd
  }
  return { ok: S.mode === 'climb', t: S.t - t0, st: S.st, h: S.ch }
}

/* Himmelsleiter: Taktik liefert die nächste Wurfweite (1 bis 4) oder 0 für Pause */
function ladder(n, tactic, sd, seed, k) {
  const r = rng(seed)
  const S = hang({ k: k || 'ladder', n, y0: 3 }, 'ladder')
  const t0 = S.t
  let lvl = 0
  let hold = 0
  let tapAt = null
  let aim = 0
  let throws = 0
  let miss = 0
  let pause = 0
  let hook = 0
  while (S.mode === 'ladder' && S.t - t0 < 120) {
    const inp = { down: false, tap: false, ix: 0 }
    if (S.lhk) {
      /* verhakt: nach kurzer Schrecksekunde halten und loslassen */
      tapAt = null
      hook += H
      inp.down = hook > 0.15 && S.lc < 0.45 && !S.lhp
    } else if (!S.lf) {
      hook = 0
      if (tapAt !== null) {
        tapAt = null
        if (S.rk < aim) miss++
      }
      if (pause > 0) pause -= H
      else if (!lvl) {
        lvl = Math.min(4, n - S.rk, tactic(S, throws))
        if (lvl) hold = lvl > 1 ? 0.42 : 0.36
        else pause = 0.25
      } else if (S.t >= (S.lrec || 0)) {
        if (hold > 0) {
          inp.down = true
          inp.lvl = lvl - 1
          hold -= H
        } else {
          /* loslassen und den Moment planen, in dem die Stange die Zielstufe erreicht */
          aim = S.rk + lvl
          N.ninjaTick(S, inp)
          throws++
          const T = N.ninjaClone(S)
          let best = 9
          let at = 0
          for (let i = 0; i < 200 && T.lf; i++) {
            const d = Math.abs(T.lby - lvl * N.NINJA.LAD_STEP)
            if (d < best - 0.004) {
              best = d
              at = T.t
            }
            N.ninjaTick(T, { down: false, tap: false, ix: 0 })
          }
          tapAt = at + gauss(r) * sd
          lvl = 0
          continue
        }
      }
    } else if (tapAt !== null && S.t >= tapAt && tapAt > 0) {
      inp.tap = true
      tapAt = -1
    }
    N.ninjaTick(S, inp)
  }
  return { ok: S.mode === 'climb', t: S.t - t0, st: S.st, h: S.rk, miss }
}

function table(name, tactics, run) {
  console.log('\n' + name)
  for (const [label, tac] of Object.entries(tactics)) {
    const cells = Object.values(SKILLS).map((s, q) => {
      let ok = 0
      let t = 0
      let st = 0
      let h = 0
      for (let i = 1; i <= RUNS; i++) {
        const o = run(tac, s.sd, i * 97 + q)
        if (o.ok) {
          ok++
          t += o.t
          st += o.st
        } else h += o.h
      }
      const bad = RUNS - ok
      return `${s.name} ${Math.round((100 * ok) / RUNS)} %` + (ok ? ` ${(t / ok).toFixed(1)} s Rest ${Math.round((100 * st) / ok)}` : ` Abbruch bei ${(h / bad).toFixed(1)}`)
    })
    console.log('  ' + label.padEnd(26) + cells.map(c => c.padEnd(32)).join(''))
  }
}

const steady = g => () => g
const burst = (n, g, p) => (S, i) => (i % n === 0 && i ? p : g)
const ROPE = { 'hämmern (8/s)': steady(0.125), 'schnell (6/s)': steady(0.17), 'zügig (4/s)': steady(0.25), 'Rhythmus 0,3 s': steady(0.3), 'Rhythmus 0,35 s': steady(0.35), 'ruhig 0,5 s': steady(0.5), '4 schnell, 1,5 s Pause': burst(4, 0.17, 1.5) }
const seq = a => (S, i) => a[i % a.length]
/* mit Haushalten: Wurf nur, wenn danach noch Kraft übrig bleibt, sonst Pause */
const wise = a => (S, i) => {
  const u = a[i % a.length]
  return S.st - N.NINJA.LAD_COST[u - 1] * S.D.str > 0.12 ? u : 0
}
const LAD = { 'nur 1er': seq([1]), 'nur 2er': seq([2]), 'nur 3er': seq([3]), 'nur 4er': seq([4]), '2-1 im Wechsel': seq([2, 1]), '4-3-1-1-2-1-1': seq([4, 3, 1, 1, 2, 1, 1]), '1er mit Pausen': wise([1]), '2er mit Pausen': wise([2]), '4er mit Pausen': wise([4]), '2-1 mit Pausen': wise([2, 1]), '4-3-1-1-2 mit Pausen': wise([4, 3, 1, 1, 2]) }

if (require.main === module) {
  console.log('Stufe', N.NINJA.DIFF[DIFF].name, 'Kraft', KRAFT, process.env.SET || '')
  const only = process.argv[2] || ''
  if (only !== 'leiter') {
    table('Kurzes Seil am Boxsack (3,7 m)', ROPE, (tac, sd, seed) => rope({ k: 'bag', rd: 2.4 }, tac, sd, seed))
    table('Seil am Rundenende (10 m)', ROPE, (tac, sd, seed) => rope({ k: 'ropeend', H: 10 }, tac, sd, seed))
    table('Himmelsseil (20 m)', ROPE, (tac, sd, seed) => rope({ k: 'rtower', H: 20 }, tac, sd, seed))
  }
  if (only !== 'seil') {
    table('Himmelsleiter 6 Stufen', LAD, (tac, sd, seed) => ladder(6, tac, sd, seed))
    table('Himmelsleiter 10 Stufen', LAD, (tac, sd, seed) => ladder(10, tac, sd, seed))
    table('Drachenturm 20 Stufen', LAD, (tac, sd, seed) => ladder(20, tac, sd, seed, 'tower'))
  }
}
module.exports = { rope, ladder }
