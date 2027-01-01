/* Pixaku: Komposition. Töne, Stimmführung, Thema und Serie, alles ohne Browser. */
const test = require('node:test'), assert = require('node:assert/strict')
const K = require('../../games/pixaku/klangcore.js')
const IDS = Object.keys(K.PIXAKU_STIMMUNG), SAATEN = ['a', 'b', 'c']
const klasse = (m, n) => (((n - m.ton) % 12) + 12) % 12
const jeder = fn => {
  for (const id of IDS) for (const ort of ['menue', 'spiel']) for (const saat of SAATEN) for (let nr = 0; nr < 12; nr++) fn(K.pixakuAbschnitt(id, saat, nr, ort), id, ort, nr, saat)
}

test('Alle acht Stimmungen sind vollständig', () => {
  assert.deepEqual(IDS.sort(), ['abend', 'glas', 'himmel', 'meer', 'nebel', 'polar', 'reise', 'sterne'])
  for (const id of IDS) {
    const m = K.pixakuStimmung(id)
    for (const f of m.folgen) assert.equal(f.length, 4, id)
    for (const w of K.PIXAKU_THEMA_WERTE[m.schlaege]) assert.ok(w.reduce((a, b) => a + b, 0) <= 2 * m.schlaege + 1e-9, id)
  }
  assert.equal(K.pixakuStimmung('gibt es nicht').id, 'glas')
})

test('Das Thema: drei Strophen zu 5, 7 und 5 Tönen, singbar, endet auf dem Grundton', () => {
  assert.deepEqual(K.PIXAKU_THEMA.map(p => p.length), [5, 7, 5, 5, 7, 5, 5, 7, 5])
  assert.deepEqual(K.PIXAKU_THEMA_STUFEN.map(p => p.length), K.PIXAKU_THEMA.map(p => p.length))
  const T = K.PIXAKU_THEMA_FLACH
  assert.equal(T.length, 51)
  for (const id of IDS) {
    const m = K.pixakuStimmung(id), n = T.map(t => K.pixakuTon(m, t.i))
    assert.equal(klasse(m, n[50]), 0, id)
    for (let i = 1; i < n.length; i++) {
      assert.ok(Math.abs(n[i] - n[i - 1]) <= 9, id + ': Sprung bei Ton ' + i)
      assert.notEqual(n[i], n[i - 1])
    }
    assert.ok(Math.max(...n) - Math.min(...n) <= 24, id)
  }
  /* Der höchste Ton kommt genau einmal, im letzten Drittel */
  const hoch = T.map((t, i) => [t.i, i]).filter(x => x[0] === 10)
  assert.equal(hoch.length, 1)
  assert.ok(hoch[0][1] > 34)
})

test('Ab dem zweiten Durchgang wird umspielt, Motivkopf und Phrasenende bleiben', () => {
  let anders = 0
  for (const d of [1, 2, 3]) for (let p = 0; p < 51; p++) {
    const a = K.pixakuThemaTon(p), b = K.pixakuThemaTon(p, d)
    if (a.k < 3 || a.letzter) assert.equal(a.i, b.i)
    if (a.i !== b.i || b.zier !== null) anders++
  }
  assert.ok(anders > 30)
})

test('Alle Töne der Musik liegen in der Leiter, Fremdtöne zum Thema sind gekennzeichnet und kurz', () => jeder((A, id, ort, nr) => {
  const m = A.m, L = K.PIXAKU_LEITER[m.leiter], F = K.pixakuFuenf(m)
  for (const e of A.E) {
    assert.ok(L.includes(klasse(m, e.n)), id + ' ' + nr + ' ' + e.r)
    assert.ok(e.t >= 0 && e.t < A.laenge && e.l > 0 && e.v > 0 && e.v < 1)
    if (['lied', 'zweit', 'glocke'].includes(e.r)) assert.equal(e.farbe, !F.includes(klasse(m, e.n)), id + ' ' + e.r)
    if (e.farbe) assert.ok(e.l < .5)
  }
  for (let i = 1; i < A.E.length; i++) assert.ok(A.E[i].t >= A.E[i - 1].t)
}))

test('Kein Thementon reibt sich mit einer Fläche, einem Bass oder gezupften Ton', () => jeder((A, id) => {
  const F = K.pixakuFuenf(A.m)
  for (const e of A.E) if (!e.farbe) assert.ok(!F.includes((klasse(A.m, e.n) + 1) % 12), id + ' ' + e.r)
  for (const a of A.akkorde) {
    assert.ok(a.length >= 3, id)
    for (const x of a) for (const y of a) assert.notEqual((x - y + 12) % 12, 1, id + ': Halbton im Akkord')
  }
}))

test('Mittöne liegen unter dem Thementon, mit Abstand und ohne Reibung', () => {
  for (const id of IDS) {
    const m = K.pixakuStimmung(id)
    for (let i = 0; i <= 10; i++) for (let s = 0; s < 7; s++) {
      const n = K.pixakuTon(m, i), a = K.pixakuMitklang(m, n, K.pixakuAkkord(m, s), 4)
      assert.ok(a.length >= 2, id)
      a.forEach((x, k) => {
        assert.ok(n - x >= 3 && ![1, 11].includes((n - x) % 12))
        if (k) assert.ok(a[k - 1] - x >= 3)
      })
    }
  }
})

test('Stimmführung: Melodien ohne grobe Sprünge, Flächen bewegen sich wenig', () => jeder((A, id, ort, nr) => {
  for (const r of ['lied', 'zweit']) {
    const n = A.E.filter(e => e.r === r)
    for (let i = 1; i < n.length; i++) assert.ok(Math.abs(n[i].n - n[i - 1].n) <= 12, id + ' ' + A.art + ' ' + nr + ': ' + n[i - 1].n + ' nach ' + n[i].n)
  }
  for (const a of A.akkorde) for (const n of K.pixakuFlaeche(a)) assert.ok(n >= 54 && n < 66)
}))

test('Gleicher Startwert ergibt dieselbe Musik, ein anderer eine andere', () => {
  for (const id of IDS) {
    assert.deepEqual(K.pixakuAbschnitt(id, 'x', 3), K.pixakuAbschnitt(id, 'x', 3))
    assert.notDeepEqual(K.pixakuAbschnitt(id, 'x', 3).E, K.pixakuAbschnitt(id, 'y', 3).E)
    assert.notDeepEqual(K.pixakuAbschnitt(id, 'x', 3).E, K.pixakuAbschnitt(id, 'x', 9).E)
  }
})

test('Das Thema wird im Menü zitiert, im Spiel nie', () => {
  for (const id of IDS) for (const s of SAATEN) {
    const arten = o => [...Array(18)].map((_, i) => K.pixakuArt(o, s, i))
    assert.equal(arten('menue')[1], 'zitat')
    assert.equal(arten('menue').filter(a => a === 'zitat').length, 3)
    assert.ok(!arten('spiel').includes('zitat'))
  }
  const A = K.pixakuAbschnitt('glas', 'a', 1), lied = A.E.filter(e => e.r === 'lied').map(e => e.n)
  assert.deepEqual(lied, K.PIXAKU_THEMA.slice(0, 3).flat().map(i => K.pixakuTon(A.m, i)))
})

test('Serie: jeder richtige Stein spielt den nächsten Ton', () => {
  const s = K.pixakuSerie()
  for (let i = 0; i < 110; i++) {
    const r = s.richtig(i)
    assert.equal(r.durchgang, Math.floor(i / 51))
    assert.equal(r.phrase, K.PIXAKU_THEMA_FLACH[i % 51].phrase)
    if (i < 51) assert.equal(r.i, K.PIXAKU_THEMA_FLACH[i].i)
    if (i >= 2) assert.ok(Math.abs(r.takt - 1) < 1e-9)
  }
  assert.equal(s.stand.kraft, 1)
  s.ende()
  assert.equal(s.richtig(200).i, K.PIXAKU_THEMA_FLACH[0].i)
})

test('Serie: eine Denkpause führt an den Phrasenanfang, langsames Spiel kommt trotzdem voran', () => {
  const s = K.pixakuSerie()
  for (let i = 0; i < 9; i++) s.richtig(i * .8)
  const k = s.stand.kraft
  assert.equal(s.richtig(30).i, K.PIXAKU_THEMA_FLACH[5].i)
  assert.equal(s.stand.pos, 6)
  assert.ok(s.stand.kraft < k)
  const l = K.pixakuSerie(), gehoert = []
  for (let i = 0; i < 51; i++) gehoert.push(l.richtig(i * 20).i)
  assert.deepEqual(gehoert, K.PIXAKU_THEMA_FLACH.map(t => t.i))
  /* Pause direkt nach dem letzten Ton: letzte Phrase noch einmal, im selben Durchgang */
  const e = K.pixakuSerie()
  for (let i = 0; i < 51; i++) e.richtig(i)
  assert.equal(e.richtig(99).durchgang, 0)
})

test('Serie: unruhiges Spiel gilt nicht als Rhythmus, Stocken springt nur an den Phrasenanfang', () => {
  const s = K.pixakuSerie()
  let t = 0
  for (const d of [0, .5, 1.4, .6, 2.1, .7]) assert.equal(s.richtig(t += d).takt, 0)
  s.stocken()
  assert.equal(s.stand.pos, 5)
  assert.equal(s.laeuft(t), false)
})

test('Die Schlusszeile des Sieges wächst mit dem Bild und endet auf dem Grundton', () => {
  let l = 0
  for (const n of [36, 64, 144, 576, 4096, 40000]) {
    const z = K.pixakuSieg(n)
    assert.ok(z.length >= l)
    l = z.length
    assert.equal(z[l - 1] % 5, 0)
  }
})
