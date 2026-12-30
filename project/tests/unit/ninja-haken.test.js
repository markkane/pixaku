/* Ninja Gewinner 2033: Verhaken an der Himmelsleiter und Drachenturm mit Seil und Leiter */
const test = require('node:test'), assert = require('node:assert')
const N = require('../../games/ninja/core.js')
const { mulberry32 } = require('../../shell/lib/rng.js')
const K = N.NINJA, STEP = K.LAD_STEP

function leiter(n = 6, diff = 1) {
  const C = N.ninjaBuild([{ k: 'tower', n, y0: 3 }]), S = N.ninjaNew(1, { course: C, diff })
  S.freeze = 0
  N.ninjaGrab(S, C.bars.findIndex(b => b.kind === 'ladder'))
  return S
}
/* wirft und rastet ein, sobald die Stange beim Steigen so weit unter der Zielstufe ist */
function wurf(S, darunter) {
  const ev = []
  for (let i = 0; i < 40; i++) N.ninjaTick(S, { down: true })
  for (let i = 0; i < 200; i++) {
    const tap = S.lf && S.lvv > 0 && STEP - S.lby <= darunter
    N.ninjaTick(S, { down: tap, tap })
    ev.push(...S.ev); S.ev.length = 0
    if (tap) break
  }
  return ev
}

test('ninja: Himmelsleiter: genau getroffen sitzen beide Seiten, am Rand des Fensters hakt nur eine ein', () => {
  for (const diff of [0, 1, 2]) {
    const A = leiter(6, diff)
    assert.ok(wurf(A, A.D.lad * K.LAD_KLAR[0] * 0.9).includes('catch'))
    assert.ok(!A.lhk && A.rk === 1)
    const B = leiter(6, diff), ev = wurf(B, B.D.lad * 0.9)
    assert.ok(ev.includes('haken') && !ev.includes('catch'))
    assert.ok(B.lhk && B.rk === 1 && B.mode === 'ladder')
    assert.ok(Math.max(...N.ninjaHakenEnden(B)) === STEP && Math.min(...N.ninjaHakenEnden(B)) === 0)
  }
})
test('ninja: Himmelsleiter: verhakt kommt man erst nach Halten und Loslassen weiter, das kostet Zeit und Kraft', () => {
  const S = leiter()
  wurf(S, S.D.lad * 0.9)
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
  wurf(S, S.D.lad * 0.9)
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
