/* Ninja Gewinner 2033: Verhaken an der Himmelsleiter und Drachenturm mit Seil und Leiter */
const test = require('node:test'), assert = require('node:assert')
const N = require('../../games/ninja/core.js')
const { mulberry32 } = require('../../shell/lib/rng.js')
const K = N.NINJA, STEP = K.LAD_STEP

function leiter(n = 6, diff = 1) {
  const C = N.ninjaBuild([{ k: 'tower', n, y0: 3 }]), S = N.ninjaNew(1, { course: C, diff })
  S.freeze = 0
  N.ninjaGrab(S, C.bars.findIndex(b => b.kind === 'ladder'))
  S.lhn = 0
  return S
}
/* wirft (lvl 0 bis 3) und tippt einmal, sobald wann(S) stimmt */
function wurf(S, wann, lvl = 0) {
  const ev = []
  for (let i = 0; i < 40; i++) N.ninjaTick(S, { down: true, lvl })
  let getippt = false
  for (let i = 0; i < 300; i++) {
    const tap = !getippt && S.lf && wann(S)
    if (tap) getippt = true
    N.ninjaTick(S, { tap })
    ev.push(...S.ev); S.ev.length = 0
    if (getippt && !S.lf) break
  }
  return ev
}
/* Tipp beim Steigen, so viele Sekunden bevor die Stange das Fangfenster erreicht */
const vorher = (t, n = 1) => S => { const d = n * STEP - S.D.lad * K.LAD_WIN[n - 1] - S.lby; return S.lvv > 0 && d <= S.lvv * t }
const imFenster = (n = 1) => S => S.lvv > 0 && n * STEP - S.lby <= S.D.lad * K.LAD_WIN[n - 1] * 0.9
const merk = (S, n = 1) => (S.D.buf + 0.08) * K.LAD_WIN[n - 1]

test('ninja: Himmelsleiter: jeder Treffer im Fenster sitzt mit beiden Seiten, auch bei weiten Würfen', () => {
  for (const diff of [0, 1, 2]) for (const n of [1, 2, 3]) {
    const S = leiter(8, diff)
    assert.ok(wurf(S, imFenster(n), n - 1).includes('catch'), diff + ' ' + n)
    assert.ok(!S.lhk && S.rk === n)
  }
})
test('ninja: Himmelsleiter: etwas zu früh sitzt noch, gerade noch gefangen hakt nur eine Seite ein', () => {
  for (const diff of [0, 1, 2]) {
    const A = leiter(6, diff)
    assert.ok(wurf(A, vorher(merk(A) * 0.3)).includes('catch'))
    const B = leiter(6, diff), ev = wurf(B, vorher(merk(B) * 0.7))
    assert.ok(ev.includes('haken') && !ev.includes('catch'))
    assert.ok(B.lhk && B.rk === 1 && B.mode === 'ladder')
    assert.ok(Math.max(...N.ninjaHakenEnden(B)) === STEP && Math.min(...N.ninjaHakenEnden(B)) === 0)
  }
})
test('ninja: Himmelsleiter: Verhaken trifft höchstens jeden zehnten Wurf, auch wenn man immer zu früh tippt', () => {
  const C = N.ninjaBuild([{ k: 'tower', n: 60, y0: 3 }]), S = N.ninjaNew(1, { course: C })
  S.freeze = 0
  N.ninjaGrab(S, 0)
  const folge = []
  for (let i = 0; i < 50; i++) {
    S.st = 1
    const ev = wurf(S, vorher(merk(S) * 0.7))
    folge.push(ev.includes('haken') ? 1 : 0)
    S.lhk = 0
  }
  assert.ok(folge.slice(0, 3).every(x => !x), 'am Anfang nie')
  assert.strictEqual(folge.reduce((a, b) => a + b, 0), 5, folge.join(''))
})
const frueh = S => vorher(merk(S) * 0.7)
test('ninja: Himmelsleiter: verhakt kommt man erst nach Halten und Loslassen weiter, das kostet Zeit und Kraft', () => {
  const S = leiter()
  wurf(S, frueh(S))
  for (let i = 0; i < 60; i++) N.ninjaTick(S, {})
  assert.ok(S.lhk, 'ohne Eingabe bleibt er hängen')
  for (let i = 0; i < 4; i++) N.ninjaTick(S, { down: true })
  for (let i = 0; i < 60; i++) N.ninjaTick(S, {})
  assert.ok(S.lhk, 'kurzes Antippen reicht nicht')
  const t = S.t, st = S.st
  S.ev.length = 0
  for (let i = 0; i < 30; i++) N.ninjaTick(S, { down: true })
  for (let i = 0; i < 40 && S.lhk; i++) N.ninjaTick(S, {})
  assert.ok(!S.lhk && S.ev.includes('catch') && !S.lf && S.rk === 1)
  assert.ok(S.t - t >= 0.4 && st - S.st >= K.LAD_HC * S.D.str)
})
test('ninja: Himmelsleiter: auch oben zählt erst die zweite Seite', () => {
  const S = leiter(1)
  wurf(S, frueh(S))
  assert.strictEqual(S.mode, 'ladder')
  for (let i = 0; i < 30; i++) N.ninjaTick(S, { down: true })
  for (let i = 0; i < 40 && S.mode === 'ladder'; i++) N.ninjaTick(S, {})
  assert.strictEqual(S.mode, 'climb')
})
test('ninja: Drachenturm mit Seil und Leiter: 25 Sekunden auf Normal, länger als früher und lösbar', () => {
  const C = N.ninjaTourCourse(2, 5, true), p = N.ninjaParts('combo', mulberry32(1))
  assert.deepStrictEqual([0, 1, 2].map(d => N.ninjaLimit(C, d)), [27, 25, 25])
  assert.ok(p.H1 > 12 && p.n > 14)
  for (const d of [0, 1, 2]) assert.ok(N.ninjaSolve(C, d) > 0)
})
