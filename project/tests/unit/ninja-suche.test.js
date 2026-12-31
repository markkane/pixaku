/* Ninja Gewinner 2033: Suche in der Hindernisliste */
const test = require('node:test'), assert = require('node:assert')
const N = require('../../games/ninja/core.js')
const ks = Object.keys(N.NINJA_WORTE), finde = q => N.ninjaSuche(q, ks).map(h => h.k)

test('ninja: Suche: Teilbegriff findet Namen und Stichworte, Namen zuerst', () => {
  const r = finde('spr')
  for (const k of ['steps', 'qsteps', 'monkey', 'chaos', 'tramp', 'domino']) assert.ok(r.includes(k), k)
  assert.ok(!r.includes('beam') && !r.includes('ledges'))
  assert.ok(r.indexOf('steps') < r.indexOf('chaos'))
  assert.strictEqual(N.ninjaSuche('spr', ks).find(h => h.k === 'chaos').wort, 'springen')
})
test('ninja: Suche: Umlaute, Groß und klein, mehrere Begriffe, nichts gefunden', () => {
  for (const q of ['Säbel', 'sabel', 'SAEBEL']) assert.deepStrictEqual(finde(q), ['saber'])
  assert.deepStrictEqual(finde('hangel lab'), ['hlab', 'maze'])
  assert.deepStrictEqual(finde('xyz'), [])
  assert.deepStrictEqual(finde('  '), [])
})
test('ninja: Suche: jedes Hindernis hat Stichworte und ist über seinen Namen zu finden', () => {
  const spiel = require('node:fs').readFileSync(require('node:path').join(__dirname, '../../games/ninja/js/game.js'), 'utf8')
  const inListe = [...spiel.slice(spiel.indexOf('const NINJA_CATS='), spiel.indexOf('function ninjaTrainSheet')).matchAll(/ks:\[([^\]]*)\]/g)].flatMap(m => m[1].replace(/'/g, '').split(','))
  assert.deepStrictEqual(inListe.slice().sort(), ks.slice().sort())
  for (const k of ks) assert.strictEqual(finde(N.NINJA_KINDS[k])[0], k)
})
