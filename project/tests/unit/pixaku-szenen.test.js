/* Pixaku: weitere Szenen aus szenen.js */
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path')
const { P, SRC } = require('./helpers.js')
const { PIXAKU_SZENEN: L } = require('../../games/pixaku/szenen.js')
const { PIXAKU_PACKS } = require('../../games/pixaku/packs.js')
const rd = f => fs.readFileSync(path.join(SRC, 'games', 'pixaku', f), 'utf8')
const mal = (s, S, k) => s.gen(S, P.mulberry32(k))
/* Anteil der Felder ohne gleichfarbigen Nachbarn */
function einzeln({ W, H, cells }) {
  let n = 0
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, c = cells[i]
    if (!((x && cells[i - 1] === c) || (x < W - 1 && cells[i + 1] === c) || (y && cells[i - W] === c) || (y < H - 1 && cells[i + W] === c))) n++
  }
  return n / (W * H)
}

test('Szenen: mindestens 14, Kennungen eindeutig auch gegenüber alten Szenen, Motiven und Paketen', () => {
  assert.ok(L.length >= 14)
  const alt = [...rd('js/base.js').split('...PIXAKU_SZENEN')[0].matchAll(/\{id:'([\w-]+)',name:'([^']+)',gen:/g)]
  assert.equal(alt.length, 18)
  const ids = new Set([...alt.map(m => m[1]), ...P.SPRITES.map(s => s.id), ...PIXAKU_PACKS.flatMap(p => p.items.map(i => i.id))]), namen = new Set(alt.map(m => m[2]))
  for (const s of L) {
    assert.match(s.id, /^[a-z]+$/)
    assert.ok(!ids.has(s.id), 'doppelt: ' + s.id)
    assert.ok(s.name && !namen.has(s.name), 'Name doppelt: ' + s.name)
    ids.add(s.id)
    namen.add(s.name)
  }
})

test('Szenen: jede Größe ergibt ein gültiges Bild, gleicher Zufall das gleiche, anderer ein anderes', () => {
  const echt = Math.random
  Math.random = () => { throw new Error('Math.random benutzt') }
  try {
    for (const s of L) for (const S of [6, 8, 10, 12, 16, 20, 24, 32, 48, 64, 96, 100, 150, 200]) {
      const a = mal(s, S, 7), b = mal(s, S, 7), wo = s.id + ' ' + S
      assert.ok(a.W === S && a.H === S && a.cells.length === S * S, wo)
      assert.deepEqual(a, b, wo)
      assert.ok(a.cells.every(c => c < a.colors.length), wo)
      assert.ok(a.colors.every(h => /^#[0-9a-f]{6}$/.test(h)), wo)
      if (S >= 12) assert.notDeepEqual(mal(s, S, 8).cells, a.cells, wo)
    }
  } finally { Math.random = echt }
})

test('Szenen: 6 bis 16 Farben ab Größe 24, wenige einzelne Felder, Hell und Dunkel klar getrennt', () => {
  for (const s of L) for (const S of [24, 48, 96]) for (let k = 1; k <= 6; k++) {
    const im = P.compact(mal(s, S, k * 31)), wo = `${s.id} ${S} Zufall ${k * 31}`, h = im.colors.map(lumOf)
    assert.ok(im.colors.length >= 6 && im.colors.length <= 16, wo + ': ' + im.colors.length + ' Farben')
    assert.ok(einzeln(im) < .045, wo + ': einzelne Felder ' + einzeln(im))
    assert.ok(Math.max(...h) - Math.min(...h) > 120, wo + ': Kontrast')
    for (const r of P.RAMPS) assert.ok(P.applyPalette(im, r.ramp).colors.length >= Math.min(3, (r.ramp || im.colors).length), wo + ' ' + r.id)
  }
})

test('Szenen: aus jeder entsteht ein Rätsel, das das Bild lückenlos bedeckt und ohne Raten lösbar ist', async () => {
  for (const s of L) for (const S of [8, 12, 24, 48]) {
    const z = await P.buildPuzzle(P.compact(mal(s, S, 5)), 12, P.mulberry32(3)), seen = new Uint8Array(S * S)
    for (const r of z.rects) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
      const i = y * S + x
      assert.equal(seen[i]++, 0)
      assert.equal(z.cells[i], z.cells[r.y * S + r.x])
    }
    assert.ok(seen.every(v => v === 1), s.id)
    assert.equal(P.solve(S, S, z.rects).length, 0, s.id + ' ' + S)
  }
})

test('Szenen: das Tagesrätsel mit Sonderregel zieht weiter nur aus den 16 alten Szenen', () => {
  const zeile = rd('js/setup.js').match(/L=(SCENES\.filter\([^;]*?\)),sc=L\[/)[1]
  const liste = new Function('SCENES', 'PIXAKU_SZENEN', 'return ' + zeile)
  const alt = [...rd('js/base.js').split('...PIXAKU_SZENEN')[0].matchAll(/\{id:'([\w-]+)',name:'[^']+',gen:/g)].map(m => ({ id: m[1] }))
  assert.deepEqual(liste([...alt, ...L], L).map(s => s.id), alt.slice(2).map(s => s.id))
  assert.equal(alt.length, 18)
})

test('Hintergründe: jedes zugeordnete Motiv gibt es, und keines steht bei zwei Szenen', () => {
  const ordner = path.join(__dirname, '../../games/pixaku/himmel'), { SPRITES } = require('../../games/pixaku/core.js')
  const basis = fs.readFileSync(path.join(__dirname, '../../games/pixaku/js/base.js'), 'utf8'), kennt = new Set([...L.map(s => s.id), ...SPRITES.map(s => s.id), ...[...basis.matchAll(/id:\s*'(\w+)'/g)].map(m => m[1])])
  const alle = fs.readdirSync(ordner).flatMap(f => [...fs.readFileSync(path.join(ordner, f), 'utf8').matchAll(/motive: \[([^\]]*)\]/g)].flatMap(m => [...m[1].matchAll(/'(\w+)'/g)].map(x => x[1])))
  assert.deepEqual(alle.filter(x => !kennt.has(x)), [])
  assert.deepEqual(alle.filter((x, i) => alle.indexOf(x) !== i), [])
  assert.deepEqual(L.map(s => s.id).filter(x => !alle.includes(x)), [])
})
