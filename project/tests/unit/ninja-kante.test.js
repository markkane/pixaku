/* Ninja Gewinner 2033: knappe Landungen und Rettung an der Kante */
const test = require('node:test'), assert = require('node:assert')
const N = require('../../games/ninja/core.js')
const K = N.NINJA_KA, idle = { down: false, tap: false, ix: 0 }
/* Kurz vor der Plattform hinter den Hangelstangen, tief Meter unter der Oberkante */
function anflug(tief, kk = true, diff = 1) {
  const C = N.ninjaOwn(['bars', 'beam'], 'goal'), z = C.zones[1], p = C.plat.find(q => q.x0 <= z.cp && q.x1 >= z.cp), S = N.ninjaNew(1, { course: C, diff })
  Object.assign(S, { freeze: 0, kk, mode: 'air', x: p.x0 - 0.6, y: p.y - tief + 0.25, vx: 5, vy: -3 })
  S.snaps = []
  return { C, S, p }
}
function lauf(S, wi, halt, max = 120 * 8) {
  const ev = []
  for (let i = 0; i < max && !halt(S); i++) { N.ninjaTick(S, Object.assign({}, idle, { wi: wi(S) })); ev.push(...S.ev); S.ev.length = 0 }
  return ev
}
const mitte = S => S.mode === 'kante' && !S.kaE && S.t - S.kaT > K.IN + 0.1
const richtig = S => mitte(S) ? S.kaD : ''
const falsch = S => mitte(S) ? { l: 'r', r: 'l', u: 'd', d: 'u' }[S.kaD] : ''

test('ninja: Kante: wer knapp zu tief ankommt, fällt nicht mehr durch die Plattform', () => {
  let alt = 0
  for (let tief = 0.02; tief < 3; tief += 0.04) {
    const { S, p } = anflug(tief)
    lauf(S, () => '', S => S.mode !== 'air' || S.falls > 0)
    assert.ok(S.mode === 'kante' || S.mode === 'run', tief + ' ' + S.mode)
    if (S.falls) assert.ok(S.x < p.x0, 'zurück ins alte Hindernis bei ' + tief)
    const B = anflug(tief, false)
    lauf(B.S, () => '', S => S.mode !== 'air' || S.falls > 0)
    if (B.S.falls && B.S.x > B.p.x0) alt++
  }
  assert.ok(alt > 0, 'ohne die Regel tritt der alte Fehler auf')
})
test('ninja: Kante: vier richtige Bewegungen retten ohne Sturz, jede hebt ihn höher', () => {
  for (const diff of [0, 1, 2]) {
    const { S, p } = anflug(0.8, true, diff), hoch = []
    lauf(S, () => '', S => S.mode !== 'air')
    assert.strictEqual(S.mode, 'kante')
    let n = -1
    const ev = lauf(S, S => { if (S.kaI !== n && mitte(S)) { n = S.kaI; hoch.push(S.kaV) } return richtig(S) }, S => S.mode === 'run')
    assert.strictEqual(S.falls, 0)
    assert.strictEqual(ev.filter(e => e === 'kaok').length, K.N)
    assert.ok(ev.includes('kanteok'))
    assert.ok(hoch.every((v, i) => !i || v > hoch[i - 1] + 0.5), hoch.join())
    assert.ok(S.x > p.x0 && S.y === p.y && N.ninjaGround(S.C, S.x, S.y, S) === p)
  }
})
test('ninja: Kante: ein Fehler ist frei, der zweite lässt abrutschen und führt ins alte Hindernis', () => {
  let { S, p } = anflug(0.8), n = 0
  lauf(S, () => '', S => S.mode !== 'air')
  let ev = lauf(S, S => mitte(S) && n++ === 0 ? falsch(S) : richtig(S), S => S.mode === 'run')
  assert.ok(ev.includes('kamiss') && ev.includes('kanteok') && !S.falls)
  for (const wi of [falsch, () => '']) {
    ({ S, p } = anflug(0.8))
    lauf(S, () => '', S => S.mode !== 'air')
    ev = lauf(S, wi, S => S.falls > 0)
    assert.ok(ev.includes('kafail') && ev.includes('fall'))
    assert.strictEqual(S.falls, 1)
    assert.ok(S.x < p.x0)
    assert.strictEqual(S.kaZ, false)
  }
})
test('ninja: Kante: Wisch beim Hereinfliegen zählt noch nicht, Folge nie zweimal gleich, keine Zeitlupe davor', () => {
  const { S } = anflug(0.8)
  assert.ok(N.ninjaKanteBald(S))
  S.y = -0.5
  assert.ok(!N.ninjaDanger(S))
  lauf(S, () => '', S => S.mode !== 'air')
  const t = S.t
  lauf(S, S => S.kaD === 'l' ? 'r' : 'l', S => S.t > t + K.START + K.IN * 0.3)
  assert.strictEqual(S.kaM, 0)
  let vor = '', gleich = 0, i = -1
  lauf(S, S => { if (S.kaI !== i && !S.kaE) { if (S.kaD === vor) gleich++; vor = S.kaD; i = S.kaI } return richtig(S) }, S => S.mode === 'run')
  assert.strictEqual(gleich, 0)
  assert.ok(N.ninjaKanteWin(anflug(1, true, 0).S) > N.ninjaKanteWin(anflug(1, true, 2).S))
})
test('ninja: Kante: Testläufer und Kopien laufen ohne sie', () => {
  const { S } = anflug(0.8)
  assert.strictEqual(N.ninjaClone(S).kk, false)
  assert.ok(!N.ninjaNew(1).kk)
})
