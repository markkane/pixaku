/* ---------- Pixaku: weitere Szenen in beliebiger Größe ----------
   Jede Szene malt ein quadratisches Bild mit S Feldern Kantenlänge, allein aus dem übergebenen Zufall und ohne Browser.
   Gerechnet wird in Anteilen von 0 bis 1 (u nach rechts, v nach unten). Der Maler setzt sie aufs Raster und räumt am Ende einzelne Felder weg.
   PIXAKU_SZENEN hängt in js/base.js hinten an SCENES. Tagesrätsel und Kampagne ziehen weiter nur aus den alten Szenen. */
if (typeof module !== 'undefined' && typeof mulberry32 === 'undefined') Object.assign(global, require('../../shell/lib/rng.js'))

const szeneWahl = (rng, liste) => liste[Math.floor(rng() * liste.length)]
const szeneZahl = (rng, a, b) => a + rng() * (b - a)
/* Weiche Linie zwischen -1 und 1 mit ungefähr n Wellen über die Bildbreite */
function szeneWelle(rng, n) {
  const a = rng() * 6.28, b = rng() * 6.28, c = rng() * 6.28
  return u => (Math.sin(u * n * 6.28 + a) + .5 * Math.sin(u * n * 13.1 + b) + .25 * Math.sin(u * n * 27 + c)) / 1.75
}
/* Weiches Rauschen von 0 bis 1 mit n Stützstellen je Bildbreite */
function szeneRauschen(rng, n) {
  const k = n + 2, w = Array.from({ length: k * k }, () => rng()), s = t => t * t * (3 - 2 * t)
  return (u, v) => {
    const x = Math.max(0, Math.min(.9999, u)) * n, y = Math.max(0, Math.min(.9999, v)) * n, i = Math.floor(x), j = Math.floor(y), a = s(x - i), b = s(y - j)
    return (w[j * k + i] * (1 - a) + w[j * k + i + 1] * a) * (1 - b) + (w[j * k + k + i] * (1 - a) + w[j * k + k + i + 1] * a) * b
  }
}

/* Maler: kennt Größe und Farben. Eine Farbe ist ein Name aus der Farbliste oder eine Funktion (a, b), die einen Namen oder nichts liefert. */
function szeneMaler(S, farben) {
  const namen = Object.keys(farben), nr = {}, cells = new Uint8Array(S * S), fest = new Uint8Array(S * S)
  namen.forEach((n, i) => { nr[n] = i })
  const px = 1 / S, rund = Math.round
  let halt = 0
  const setz = (x, y, c, a, b) => {
    if (x < 0 || y < 0 || x >= S || y >= S) return
    if (typeof c === 'function') c = c(a, b)
    if (!c) return
    cells[y * S + x] = nr[c]
    fest[y * S + x] = halt
  }
  const m = {
    S, px,
    /* Alles, was in tun gemalt wird, darf beim Aufräumen nicht verschwinden */
    fest(tun) { halt = 1; tun(); halt = 0 },
    farbe: (u, v) => namen[cells[Math.max(0, Math.min(S - 1, Math.floor(v * S))) * S + Math.max(0, Math.min(S - 1, Math.floor(u * S)))]],
    punkt(u, v, c) { m.fest(() => setz(Math.floor(u * S), Math.floor(v * S), c, u, v)) },
    flaeche(c, v0 = 0, v1 = 1) {
      for (let y = Math.max(0, rund(v0 * S)); y < Math.min(S, rund(v1 * S)); y++) for (let x = 0; x < S; x++) setz(x, y, c, (x + .5) / S, (y + .5) / S)
    },
    baender(v0, v1, liste, welle, hub = 0) {
      m.flaeche((u, v) => liste[Math.max(0, Math.min(liste.length - 1, Math.floor((v - v0 + (welle ? welle(u) * hub : 0)) / (v1 - v0) * liste.length)))], v0, v1)
    },
    /* Boden unter einer Linie */
    huegel(linie, c, v1 = 1) { m.flaeche((u, v) => v >= linie(u) ? (typeof c === 'function' ? c(u, v - linie(u)) : c) : '', 0, v1) },
    /* Rechteck, mindestens ein Feld breit und hoch */
    kasten(u0, v0, u1, v1, c) {
      const x0 = rund(u0 * S), y0 = rund(v0 * S), x1 = Math.max(x0 + 1, rund(u1 * S)), y1 = Math.max(y0 + 1, rund(v1 * S))
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) setz(x, y, c, (x + .5 - x0) / (x1 - x0), (y + .5 - y0) / (y1 - y0))
    },
    /* Ellipse. Eine Farbfunktion bekommt die Lage von -1 bis 1 */
    oval(u, v, ru, rv, c) {
      const a = Math.max(ru * S, .6), b = Math.max(rv * S, .6), cx = u * S, cy = v * S
      for (let y = Math.floor(cy - b); y <= cy + b; y++) for (let x = Math.floor(cx - a); x <= cx + a; x++) {
        const dx = (x + .5 - cx) / a, dy = (y + .5 - cy) / b
        if (dx * dx + dy * dy <= 1) setz(x, y, c, dx, dy)
      }
    },
    kreis(u, v, r, c) { m.oval(u, v, r, r, c) },
    /* Sonne, Mond, Planet: Mitte und Durchmesser rasten ein, damit die Scheibe in jeder Größe rund ist */
    scheibe(u, v, r, c) {
      const d = Math.max(4, rund(r * 2 * S)), k = d % 2 / 2, h = d / 2, cx = Math.max(h, Math.min(S - h, Math.floor(u * S) + k)), cy = Math.max(h, Math.floor(v * S) + k)
      for (let y = Math.floor(cy - h); y < cy + h; y++) for (let x = Math.floor(cx - h); x < cx + h; x++) {
        const dx = (x + .5 - cx) / h, dy = (y + .5 - cy) / h
        if (dx * dx + dy * dy < 1) setz(x, y, c, dx, dy)
      }
    },
    vieleck(p, c) {
      const ys = p.map(q => q[1] * S)
      for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(S - 1, Math.max(...ys)); y++) {
        const v = (y + .5) / S, k = []
        p.forEach((q, i) => { const r = p[(i + 1) % p.length]; if (q[1] <= v !== r[1] <= v) k.push(q[0] + (v - q[1]) / (r[1] - q[1]) * (r[0] - q[0])) })
        k.sort((a, b) => a - b)
        for (let i = 0; i + 1 < k.length; i += 2) for (let x = Math.max(0, Math.ceil(k[i] * S - .5)); x < Math.min(S, k[i + 1] * S - .5); x++) setz(x, y, c, (x + .5) / S, v)
      }
    },
    /* Linie mit Breite. Dünner als anderthalb Felder wird sie genau ein Feld breit und bleibt beim Aufräumen stehen */
    strich(u0, v0, u1, v1, b, c) {
      const x0 = u0 * S, y0 = v0 * S, dx = (u1 - u0) * S, dy = (v1 - v0) * S, r = b * S / 2
      if (r < .75) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))))
        m.fest(() => { for (let i = 0; i <= n; i++) setz(Math.floor(x0 + dx * i / n), Math.floor(y0 + dy * i / n), c, i / n, 0) })
        return
      }
      const l = dx * dx + dy * dy || 1
      for (let y = Math.floor(Math.min(y0, y0 + dy) - r); y <= Math.max(y0, y0 + dy) + r; y++) for (let x = Math.floor(Math.min(x0, x0 + dx) - r); x <= Math.max(x0, x0 + dx) + r; x++) {
        const t = Math.max(0, Math.min(1, ((x + .5 - x0) * dx + (y + .5 - y0) * dy) / l)), q = ((x + .5 - x0) * dy - (y + .5 - y0) * dx) / Math.sqrt(l) / r
        if (Math.hypot(x + .5 - x0 - dx * t, y + .5 - y0 - dy * t) <= r) setz(x, y, c, t, q)
      }
    },
    /* Runder Körper entlang von Punkten [u, v, Halbmesser]. Die zweite Farbe liegt um (lu, lv) Halbmesser versetzt darauf */
    schlauch(p, c, c2, lu = 0, lv = .45, k = .62) {
      const w = (a, b, d, e, t) => .5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t), q = []
      for (let i = 0; i + 1 < p.length; i++) {
        const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)], n = Math.ceil(Math.hypot(d[0] - b[0], d[1] - b[1]) * S * 2) + 1
        for (let j = 0; j <= n; j++) q.push([0, 1, 2].map(o => w(a[o], b[o], d[o], e[o], j / n)))
      }
      for (const [u, v, r] of q) m.kreis(u, v, r, c)
      if (c2) for (const [u, v, r] of q) if (r * k * S > .7) m.kreis(u + lu * r, v + lv * r, r * k, c2)
    },
    /* Alles über der Linie v spiegelt sich darunter. karte nennt die Farbe im Wasser, licht zieht sich in die Länge wie auf nassem Wasser */
    spiegel(v, karte, { hub = 0, licht = [], zug = 0, stauch = 1, bis = 1 } = {}) {
      const y0 = rund(v * S), hoch = Math.max(1, S - y0), lang = rund(zug * S)
      for (let y = y0; y < rund(bis * S); y++) {
        const d = y - y0, t = d / hoch, sx = rund(Math.sin(d / S * 75) * hub * S * (.3 + t))
        for (let x = 0; x < S; x++) {
          const q = Math.max(0, Math.min(S - 1, x + sx)), z = e => namen[cells[Math.max(0, y0 - 1 - rund((d + e) * stauch)) * S + q]]
          let c = z(0)
          for (let e = 1; e <= lang && !licht.includes(c); e++) for (const o of [-e, e]) if (d + o >= 0 && licht.includes(z(o))) { c = z(o); break }
          setz(x, y, karte[c] || c)
        }
      }
    },
    /* Lichtstraße auf dem Wasser unter Sonne oder Mond */
    glitzer(u, v0, v1, b, c, rng) {
      const h = Math.max(1, rund(S * .016)), y0 = rund(v0 * S), y1 = rund(v1 * S)
      for (let y = y0, i = 0; y < y1; y += h * 2, i++) {
        const t = (y - y0) / (y1 - y0), w = b * (1 - t * .45) * szeneZahl(rng, .65, 1) * S, o = (rng() - .5) * b * .5 * S
        if (w >= 1) for (let j = 0; j < h; j++) for (let x = rund(u * S + o - w / 2); x < u * S + o + w / 2; x++) setz(x, y + j, c)
      }
    },
    /* Sterne, ab mittlerer Größe einzelne als kleines Kreuz */
    sterne(rng, n, v1, c, c2, frei) {
      for (let i = 0; i < n; i++) {
        const u = rng(), v = rng() * v1, gross = rng() < .2 && S >= 40, f = c2 && rng() < .4 ? c2 : c
        if (frei && frei(u, v)) continue
        m.punkt(u, v, f)
        if (gross) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) m.punkt(u + a * px, v + b * px, f)
      }
    },
    /* Flache Wolke mit gerader Unterkante, Schatten unten */
    wolke(u, v, b, c, schatten, rng) {
      const h = b * .34, teile = [[-.3, .62, .24], [-.02, 1, .32], [.27, .72, .25]].map(([x, g, r]) => [x + (rng() - .5) * .08, g * szeneZahl(rng, .85, 1.1), r])
      const in1 = (a, e) => teile.some(([x, g, r]) => ((a - x) / r) ** 2 + (e / g) ** 2 <= 1) || (Math.abs(a) < .5 && e < .22)
      m.flaeche((x, y) => { const a = (x - u) / b, e = (v - y) / h; return e > 0 && e < 1.2 && Math.abs(a) < .6 && in1(a, e) ? (schatten && e < .3 && S >= 16 ? schatten : c) : '' }, v - h * 1.2, v + px)
    },
    /* Nadelbaum: Fuß bei (u, v), Höhe h. licht liegt auf der Seite seite */
    tanne(u, v, h, c, licht, seite = -1, schnee) {
      const st = h * S < 7 ? 1 : h * S < 16 ? 2 : 3, b = h * .3
      for (let i = st - 1; i >= 0; i--) {
        const o = v - h + h * .8 * i / st * .9, n = v - h + h * (i + 1) / st, br = b * (.5 + .5 * (i + 1) / st)
        m.vieleck([[u, o], [u + br, n], [u - br, n]], (x, y) => schnee && y < o + (n - o) * .62 && (x - u) * seite > -br * .12 && h * S > 6 ? schnee : licht && (x - u) * seite > px * .6 && h * S > 6 ? licht : c)
      }
    },
    palme(u, v, h, neig, stamm, blatt, blatt2, seite = -1) {
      const tu = u + neig * h, tv = v - h, w = Math.max(px, h * .07), n = Math.ceil(h * S * 2)
      for (let i = 0; i <= n; i++) { const t = i / n, x = u + neig * h * t * t; m.kasten(x - w / 2, v - h * t - px, x - w / 2 + w, v - h * t, stamm) }
      const ws = h * S < 8 ? [-2.7, -1.57, -.44] : [-3.05, -2.45, -1.8, -1.2, -.6, 0]
      for (const a of ws) {
        const L = h * .52, k = Math.ceil(L * S * 2), c = Math.cos(a) * seite > .1 ? blatt2 : blatt
        for (let i = 0; i <= k; i++) { const t = i / k, d = Math.max(px, h * .1 * (1 - t) + px * .3), x = tu + Math.cos(a) * L * t, y = tv + Math.sin(a) * L * .7 * t + L * .75 * t * t; m.kasten(x - px / 2, y - d / 2, x + px / 2, y + d / 2, c) }
      }
    },
    /* Laubkrone aus Ballen, oben auf der Lichtseite hell, unten dunkel */
    krone(u, v, r, hell, mitte, dunkel, seite, rng) {
      const n = r * S < 3 ? 1 : 6, b = [[0, 0, n === 1 ? 1 : .72]]
      for (let i = 1; i < n; i++) { const a = i * 1.257 + rng(); b.push([Math.cos(a) * .55, Math.sin(a) * .42, szeneZahl(rng, .36, .5)]) }
      for (const [x, y, q] of b) m.kreis(u + x * r, v + y * r, q * r, dunkel)
      for (const [x, y, q] of b) m.kreis(u + (x + seite * .1) * r, v + (y - .14) * r, q * r * .86, mitte)
      if (r * S > 3) for (const [x, y, q] of b) if (x * seite - y > -.25) m.kreis(u + (x + seite * .2) * r, v + (y - .26) * r, q * r * .5, hell)
    },
    /* Felder ohne gleichfarbigen Nachbarn nehmen die häufigste Nachbarfarbe an */
    fertig() {
      for (let lauf = 0; lauf < 2; lauf++) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const i = y * S + x, c = cells[i]
        if (fest[i]) continue
        const n = []
        if (x) n.push(cells[i - 1])
        if (x < S - 1) n.push(cells[i + 1])
        if (y) n.push(cells[i - S])
        if (y < S - 1) n.push(cells[i + S])
        if (n.includes(c)) continue
        let best = n[0], bz = 0
        for (const k of n) { const z = n.filter(o => o === k).length; if (z > bz) { bz = z; best = k } }
        cells[i] = best
      }
      return { W: S, H: S, colors: namen.map(n => farben[n]), cells }
    },
  }
  return m
}

/* Großstadt am Fluss im Regen: Leuchtschriften ziehen sich im Wasser in die Länge, vorn steht jemand mit Schirm */
function szeneRegenstadt(S, rng) {
  const m = szeneMaler(S, szeneWahl(rng, [
    { h1: '#281a70', h2: '#6430b4', h3: '#c84cb8', fern: '#4a2a94', haus: '#170e3c', licht: '#ffd75e', neon: '#ff3d8b', neon2: '#27e6e0', w1: '#3a2688', w2: '#100a2e', lichtW: '#c98a4b', neonW: '#b02a78', kai: '#07051a', schirm: '#ff5a36' },
    { h1: '#0a3a5c', h2: '#137a90', h3: '#4cc4b0', fern: '#16587a', haus: '#06202f', licht: '#ffe08a', neon: '#ff8a1f', neon2: '#5dffb0', w1: '#135a78', w2: '#041825', lichtW: '#c9a05a', neonW: '#b8601f', kai: '#020c14', schirm: '#ff3b5c' },
    { h1: '#4a1650', h2: '#a02c60', h3: '#ff6a58', fern: '#761f58', haus: '#1f0b2c', licht: '#ffe9a0', neon: '#35c8ff', neon2: '#ff5fb0', w1: '#641f54', w2: '#16071f', lichtW: '#d09a5c', neonW: '#2a7fb8', kai: '#0c0413', schirm: '#ffd23f' },
  ]))
  const ufer = .62
  m.baender(0, ufer, ['h1', 'h1', 'h2', 'h2', 'h3'], szeneWelle(rng, .8), .03)
  for (let u = -.04; u < 1;) { const b = szeneZahl(rng, .09, .16), h = szeneZahl(rng, .2, .36); m.kasten(u, ufer - h, u + b, ufer, 'fern'); u += b * szeneZahl(rng, .9, 1.4) }
  const turm = Math.floor(rng() * 4), px = m.px, fb = Math.max(px, .02), fh = Math.max(px, .025)
  let u = szeneZahl(rng, -.06, .02), i = 0
  while (u < 1) {
    const b = S < 20 ? szeneZahl(rng, .24, .32) : szeneZahl(rng, .15, .22), h = i === turm ? szeneZahl(rng, .46, .54) : szeneZahl(rng, .18, .36), o = ufer - h
    m.kasten(u, o, u + b, ufer, 'haus')
    if (i === turm) { m.kasten(u + b * .25, o - .04, u + b * .75, o, 'haus'); if (S >= 16) m.strich(u + b / 2, o - .1, u + b / 2, o - .04, 0, 'haus') }
    const art = i % 3, x0 = Math.round(u * S) / S
    if (art === 1) m.kasten(u + b * .38, o + .05, u + b * .38 + Math.max(px, .05), o + h * .72, 'neon')
    else if (art === 2 && S >= 14) m.kasten(u + b * .15, o + .035, u + b * .85, o + .035 + Math.max(px, .035), 'neon2')
    if (art !== 1 || S >= 40) m.fest(() => {
      for (let v = o + (art === 2 ? .1 : .04); v < ufer - .04; v += fh + Math.max(px, .025)) for (let x = x0 + Math.max(px, .02); x < u + b - fb * 1.2; x += fb + Math.max(px, .02)) {
        if (art === 1 && Math.abs(x - u - b * .5) < .07) continue
        if (rng() < (S < 20 ? .7 : .5)) m.kasten(x, v, x + fb, v + fh, 'licht')
      }
    })
    u += b + (rng() < .4 ? .03 : 0)
    i++
  }
  m.spiegel(ufer, { h1: 'w1', h2: 'w1', h3: 'h2', fern: 'w1', haus: 'w2', licht: 'lichtW', neon: 'neonW', neon2: 'neon2' }, { hub: .004, licht: ['licht', 'neon', 'neon2'], zug: .05, stauch: 1.5 })
  m.kasten(0, ufer - Math.max(px, .015), 1, ufer + .001, 'kai')
  /* Uferweg mit Laterne und Figur */
  const su = rng() < .5 ? szeneZahl(rng, .2, .34) : szeneZahl(rng, .66, .8), lu = su < .5 ? su + .42 : su - .42
  m.kasten(0, .91, 1, 1, 'kai')
  if (S >= 20) { m.strich(lu, .52, lu, .92, .016, 'kai'); m.kasten(lu - .035, .5, lu + .035, .525, 'kai'); m.kasten(lu - .022, .525, lu + .022, .56, 'licht') }
  const sb = Math.max(2, Math.round(.12 * S)) / S, sm = Math.round(su * S) / S, sy = Math.round(.78 * S) / S
  m.vieleck([[sm - .02, sy], [sm + .02, sy], [sm + .045, .93], [sm - .045, .93]], 'kai')
  m.flaeche((x, y) => ((x - sm) / sb) ** 2 + ((y - sy) / sb) ** 2 < 1 ? (S >= 40 && Math.abs(Math.abs(x - sm) / sb - .38 * (1 - (sy - y) / sb * .7)) < .5 * px / sb ? 'neonW' : 'schirm') : '', sy - sb, sy)
  if (S >= 20) m.kasten(sm - px, sy, sm + px, sy + .05, 'kai')
  if (S >= 40) for (let k = 0; k < S / 5; k++) { const x = rng(), y = rng() * .8, l = szeneZahl(rng, .05, .09); if (Math.abs(x - su) > .16 || y < .5) m.strich(x, y, x - l * .3, y + l, 0, y < ufer ? 'h3' : 'lichtW') }
  return m.fertig()
}

/* Japanischer Garten: rote Bogenbrücke, Ahorn oder Kirsche, Steinlaterne, alles im Teich gespiegelt */
function szeneGarten(S, rng) {
  const m = szeneMaler(S, szeneWahl(rng, [
    { h1: '#ffb35c', h2: '#ffd57e', h3: '#fff0b8', sonne: '#fff0b8', berg: '#d98a5b', ufer: '#5c8a3a', uferD: '#33602f', rot: '#e02f2f', rotD: '#8f1a2b', laubH: '#ff7a2e', laub: '#d93a26', laubD: '#8a2030', stamm: '#3a2026', wasser: '#4fa3a5', wasserD: '#2b6f7d' },
    { h1: '#5cc6ea', h2: '#9fe0ee', h3: '#dff6ea', sonne: '#dff6ea', berg: '#6fa8c4', ufer: '#79b84a', uferD: '#3c7d41', rot: '#f0412f', rotD: '#9c2036', laubH: '#ffd0e2', laub: '#ff8fbd', laubD: '#cf5590', stamm: '#4a2c35', wasser: '#3aa0c0', wasserD: '#1f6f97' },
    { h1: '#1a1a52', h2: '#3a2f86', h3: '#7a4aa8', sonne: '#fff3c4', berg: '#1c1f5c', ufer: '#2a6150', uferD: '#163b3c', rot: '#ff4a4a', rotD: '#8d1f4a', laubH: '#ff8a5c', laub: '#d8446a', laubD: '#7c2460', stamm: '#120d2b', wasser: '#33388c', wasserD: '#1c1f5c' },
  ]))
  const links = rng() < .5, sp = u => links ? u : 1 - u, wl = .7, bergL = szeneWelle(rng, .7), p = m.px
  const sr = szeneZahl(rng, .1, .15), su = sp(szeneZahl(rng, .6, .78)), sv = szeneZahl(rng, .2, .3)
  m.baender(0, wl, ['h1', 'h2', 'h3'], szeneWelle(rng, .6), .03)
  m.scheibe(su, sv, sr, 'sonne')
  m.huegel(u => .5 - .08 * bergL(u) - .07 * Math.exp(-(((u - sp(.35)) / .2) ** 2)), 'berg', wl)
  m.huegel(u => .615 - .015 * bergL(u * 1.7), 'ufer', wl)
  m.kasten(0, wl - Math.max(p, .025), 1, wl, 'uferD')
  /* Brücke */
  const bm = sp(szeneZahl(rng, .55, .62)), bw = .34, hoch = szeneZahl(rng, .17, .22), bog = (u, v0, h) => v0 - h * (1 - ((u - bm) / bw) ** 2), d = Math.max(p * 1.2, .045), rk = S < 15 ? 0 : 1.6
  m.flaeche((u, v) => { if (Math.abs(u - bm) > bw) return ''; const k = bog(u, wl - .02, hoch); return v >= k && v < k + Math.max(d, d * rk) ? (v < k + d ? 'rot' : 'rotD') : '' }, .3, wl)
  const nP = S < 15 ? 0 : S < 20 ? 3 : S < 40 ? 5 : 7, gh = Math.max(p * 2, .085)
  for (let i = 0; i < nP; i++) { const u = bm - bw * .94 + bw * 1.88 * i / (nP - 1), k = bog(u, wl - .02, hoch); m.kasten(u - .01, k - gh - (i && i < nP - 1 ? 0 : p), u + .01, k, 'rot') }
  if (S >= 16) { const t = Math.max(p * .99, .022); m.flaeche((u, v) => { if (Math.abs(u - bm) > bw * .97) return ''; const k = bog(u, wl - .02, hoch) - gh; return v >= k && v < k + t ? 'rot' : '' }, .2, wl) }
  /* Steinlaterne am Ufer */
  const lu = sp(.1 + rng() * .03)
  /* Baum am Rand */
  const tu = sp(.14)
  m.strich(tu, .68, tu + sp(.06) - sp(0), .34, .05, 'stamm')
  if (S >= 24) m.strich(tu + sp(.04) - sp(0), .44, sp(.34), .26, .025, 'stamm')
  for (const [a, b, r] of [[.33, .25, .13], [.04, .2, .15], [.18, .13, .2]]) m.krone(sp(a + (rng() - .5) * .05), b, r, 'laubH', 'laub', 'laubD', su > tu ? 1 : -1, rng)
  m.spiegel(wl, { h1: 'wasserD', h2: 'wasser', h3: 'wasser', berg: 'wasserD', uferD: 'uferD', ufer: 'uferD', rot: 'rotD', rotD: 'rotD', laubH: 'laubD', laub: 'laubD', stamm: 'uferD', laubD: 'laubD', sonne: 'h3' }, { hub: .012, stauch: 1.25 })
  if (S >= 20) {
    const k = lu > .5 ? lu - .06 : lu + .06
    for (const q of [[k, .9, .1]]) { m.oval(q[0], q[1] + .06, q[2] * 1.7, .07, 'uferD'); m.kasten(q[0] - .022, q[1] - .06, q[0] + .022, q[1] + .03, 'berg'); m.kasten(q[0] - .05, q[1] - .12, q[0] + .05, q[1] - .06, 'berg'); m.kasten(q[0] - .025, q[1] - .115, q[0] + .025, q[1] - .07, 'sonne'); m.vieleck([[q[0], q[1] - .2], [q[0] + .09, q[1] - .11], [q[0] - .09, q[1] - .11]], 'stamm') }
  }
  /* Seerosen und treibende Blätter */
  for (let i = 0; i < 2 + S / 16; i++) { const u = sp(szeneZahl(rng, .35, .95)), v = szeneZahl(rng, .84, .97), r = szeneZahl(rng, .03, .055); m.oval(u, v, r, r * .4, 'ufer'); if (S >= 32 && i % 2) m.kasten(u - .01, v - .025, u + .015, v, 'laubH') }
  return m.fertig()
}

/* Gesunkenes Segelschiff auf dem Meeresgrund, Lichtstrahlen von oben */
function szeneWrack(S, rng) {
  const m = szeneMaler(S, szeneWahl(rng, [
    { w1: '#7fe8e0', w2: '#35bfd0', w3: '#1a8cb8', w4: '#135c94', w5: '#0e3568', sand: '#e8cf8a', sandD: '#b08f5a', holzH: '#b0703c', holz: '#74422a', holzD: '#3a2026', segel: '#d8dcc0', koralle: '#ff5d6c', fisch: '#ffc928', tang: '#2fa35c' },
    { w1: '#b8f0c0', w2: '#58c9a4', w3: '#249488', w4: '#15636e', w5: '#0d3a4c', sand: '#d6c58c', sandD: '#948a58', holzH: '#a5683f', holz: '#683a2e', holzD: '#321d28', segel: '#e6e2c0', koralle: '#ff6fae', fisch: '#ff8a1f', tang: '#6fae3a' },
    { w1: '#8fc6ff', w2: '#4b8df0', w3: '#3a5cd0', w4: '#2f389c', w5: '#201f64', sand: '#c9a7c0', sandD: '#7f6592', holzH: '#a8605c', holz: '#663a55', holzD: '#2c1a3c', segel: '#dcd2ea', koralle: '#ff7a4a', fisch: '#ffe14a', tang: '#27b0a0' },
  ]))
  const links = rng() < .5, sp = u => links ? u : 1 - u, grund = szeneWelle(rng, .8), su = szeneZahl(rng, .3, .7), ba = ['w1', 'w2', 'w3', 'w4', 'w5'], p = m.px
  const st = [0, 1, 2].map(i => [su + (i - 1) * .2, (i - 1) * .3 + (rng() - .5) * .15, szeneZahl(rng, .05, .08)])
  m.flaeche((u, v) => {
    let i = Math.floor(Math.min(.999, v / .86 + .05 * Math.abs(u - su)) * 5)
    if (S >= 16 && i > 0 && v < .72 && st.some(([x, k, b]) => Math.abs(u - x - k * v) < b * (.5 + v))) i--
    return ba[i]
  })
  /* Ferne Felsen */
  m.huegel(u => .74 - .1 * szeneStufe(u, su + .33) - .12 * szeneStufe(u, su - .4), 'w5')
  /* Rumpf: Bug ragt schräg nach oben, Loch in der Seite */
  const w = szeneZahl(rng, -.34, -.2), cu = sp(.5), cv = .7, dr = (x, y) => { const q = links ? x : -x, a = links ? w : -w; return [cu + q * Math.cos(a) - y * Math.sin(a), cv + q * Math.sin(a) + y * Math.cos(a)] }
  const ins = (u, v) => { const a = links ? w : -w, x = u - cu, y = v - cv; return [(x * Math.cos(a) + y * Math.sin(a)) * (links ? 1 : -1), -x * Math.sin(a) + y * Math.cos(a)] }
  const mast = (x, h, n) => { const a = dr(x, -.08), b = dr(x + n, -.08 - h); m.strich(a[0], a[1], b[0], b[1], .026, 'holzD'); return b }
  const a = mast(.06, .42, -.02)
  const s1 = dr(.03, -.44), s2 = dr(.26, -.38), s3 = dr(.22, -.2), s4 = dr(.13, -.25), s5 = dr(.05, -.17)
  m.vieleck([s1, s2, s3, s4, s5], 'segel')
  if (rng() < .7) mast(-.2, szeneZahl(rng, .16, .28), -.05)
  m.vieleck([[-.36, -.2], [-.24, -.2], [-.22, -.09], [.3, -.09], [.46, -.17], [.36, .06], [.27, .16], [-.3, .16], [-.35, .04]].map(q => dr(q[0], q[1])), (u, v) => {
    const [x, y] = ins(u, v)
    if (((x - .02) / .09) ** 2 + ((y - .03) / .055) ** 2 < 1) return 'holzD'
    if (y < -.055) return 'holzH'
    if (S >= 24 && ((y + .3) * 100 | 0) % 8 < 100 / S * 1.1) return 'holzD'
    return y > .07 ? 'holzD' : 'holz'
  })
  if (S >= 24) for (const x of [-.26, -.17, .15, .24]) { const q = dr(x, -.015); m.kasten(q[0] - .014, q[1] - .014, q[0] + .014, q[1] + .014, 'holzD') }
  const sb = u => .85 - .03 * grund(u)
  m.huegel(sb, (u, t) => t > .075 ? 'sandD' : 'sand')
  /* Korallen und Tang */
  for (let i = 0; i < 2 + S / 24; i++) { const u = sp(i % 2 ? szeneZahl(rng, .02, .2) : szeneZahl(rng, .78, .97)), v = sb(u) + .03, h = szeneZahl(rng, .1, .16); for (const o of [-.045, 0, .045]) m.strich(u, v, u + o, v - h * (o ? .8 : 1), .024, 'koralle') }
  for (let i = 0; i < 2 + S / 14; i++) { const u = rng(), h = szeneZahl(rng, .1, .24), q = rng() * 6, v = sb(u) + .05; if (Math.abs(u - .5) < .22) continue; for (let t = 0; t < h; t += p / 2) { const x = u + Math.sin(t * 28 + q) * .014; m.kasten(x - .009, v - t - p, x + .009, v - t, 'tang') } }
  /* Fischschwarm */
  const fu = sp(szeneZahl(rng, .16, .24)), fv = szeneZahl(rng, .2, .3), fr = rng() < .5 ? 1 : -1
  for (const [x, y] of S < 20 ? [[0, 0]] : S < 40 ? [[0, 0], [.03, .13]] : [[0, 0], [-.1, .08], [.07, -.09], [.05, .12]]) szeneFisch(m, fu + x * fr, fv + y, S < 20 ? .09 : .05, fr, 'fisch', 'holzD')
  return m.fertig()
}
const szeneStufe = (u, m0) => Math.exp(-(((u - m0) / .16) ** 4))
/* Kleiner Fisch, r ist die halbe Länge, dir zeigt nach vorn */
function szeneFisch(m, u, v, r, dir, c, auge) {
  m.oval(u, v, r, r * .55, c)
  m.vieleck([[u - dir * r * .7, v], [u - dir * r * 1.6, v - r * .6], [u - dir * r * 1.6, v + r * .6]], c)
  if (r * m.S >= 2.4) m.punkt(u + dir * r * .5, v - r * .12, auge)
}

/* Tiefsee mit leuchtenden Quallen */
function szeneQuallen(S, rng) {
  const m = szeneMaler(S, szeneWahl(rng, [
    { a1: '#1c5fb0', a2: '#14408f', a3: '#10296c', a4: '#0b1748', a5: '#060b2a', hof: '#2f7fd0', p1: '#fff0fb', p2: '#ff9be0', p3: '#f04bb8', p4: '#9c2b9a', c1: '#e4fff8', c2: '#6ff5e6', c3: '#22b8d0', c4: '#1a7ab8' },
    { a1: '#6a2fb0', a2: '#4a2190', a3: '#30166c', a4: '#1c0d48', a5: '#0e062a', hof: '#8a4fd0', p1: '#fff6d8', p2: '#ffcf5c', p3: '#ff8a3a', p4: '#c24a4a', c1: '#e8fbff', c2: '#7fe0ff', c3: '#3a9cf0', c4: '#4a62c8' },
    { a1: '#0f8a8a', a2: '#0c6272', a3: '#0a4258', a4: '#07283c', a5: '#041522', hof: '#24b0a0', p1: '#fbffe0', p2: '#d4f55c', p3: '#7fd03a', p4: '#2f9450', c1: '#ffeef4', c2: '#ffa0b8', c3: '#ff5a86', c4: '#a8326e' },
  ]))
  m.baender(0, 1, ['a1', 'a2', 'a3', 'a4', 'a5'], szeneWelle(rng, .6), .06)
  const boden = szeneWelle(rng, 1.1)
  m.huegel(u => .93 - .05 * boden(u), 'a5')
  const gross = rng() < .5 ? .33 : .67, liste = S < 20 ? [[gross, .36, .27]] : S < 40 ? [[1 - gross, .68, .15], [gross, .31, .22]] : [[1 - gross - .1, .68, .11], [1 - gross + .12, .3, .09], [gross + (gross < .5 ? .08 : -.08), .8, .07], [gross, .34, .2]]
  let art = rng() < .5
  for (let [u, v, r] of liste) {
    u += (rng() - .5) * .08; v += (rng() - .5) * .06
    const [c1, c2, c3, c4] = art ? ['p1', 'p2', 'p3', 'p4'] : ['c1', 'c2', 'c3', 'c4'], ph = rng() * 6, neig = (rng() - .5) * .25, p = m.px
    art = !art
    if (r * S > 4) m.flaeche((x, y) => { const d = Math.hypot(x - u, (y - v + r * .2) * 1.05) / r; return d < 1.34 && y < v + r * .5 ? 'hof' : '' }, v - r * 2, v + r)
    /* Fangarme, außen dünn, innen gekräuselt */
    const n = r * S < 7 ? 3 : 5
    for (let i = 0; i < n; i++) {
      const o = (i / (n - 1) - .5) * (n < 5 ? 1.25 : 1.5), L = r * szeneZahl(rng, 1.5, 2.3), mitte = n > 2 && Math.abs(o) < .5, b = mitte ? Math.max(p, r * .17) : Math.max(p, r * .07)
      for (let t = 0; t < L; t += p / 2) { const x = u + o * r + neig * t + Math.sin(t / r * 3 + ph + i * .9) * r * (mitte ? .14 : .1) * Math.min(1, t / r * 2); m.kasten(x - b / 2, v + t, x - b / 2 + b, v + t + p, mitte && t < L * .7 ? c3 : c4) }
    }
    /* Glocke: Licht von innen und oben */
    m.flaeche((x, y) => {
      const a = (x - u) / r, b = (y - v) / r
      if (Math.abs(a) > 1 || b > .16 + .07 * Math.cos(a * 12) || b < -1) return ''
      const d = b < 0 ? Math.hypot(a, b / .92) : Math.abs(a) * 1.02
      if (d > 1) return ''
      if (b > -.02) return c4
      if (r * S > 3 && Math.hypot((a + .3) / .26, (b + .55) / .2) < 1) return c1
      return Math.hypot(a, (b + .1) / .9) < .62 ? c2 : c3
    }, v - r, v + r * .3)
  }
  for (let i = 0; i < 2 + S / 7; i++) { const x = rng(), y = rng() * .9; if (/^a/.test(m.farbe(x, y))) m.punkt(x, y, i % 2 ? 'c2' : 'p2') }
  return m.fertig()
}

/* Schlucht mit Gesteinsschichten: eine Wand im Licht, eine im Schatten, unten der Fluss */
function szeneCanyon(S, rng) {
  const m = szeneMaler(S, szeneWahl(rng, [
    { h1: '#2f9be0', h2: '#7fd0ee', h3: '#d8f4ee', sonne: '#fff7c8', fern: '#c98aa0', l1: '#ffc078', l2: '#f58a42', l3: '#dd5a30', l4: '#b03a2a', d1: '#8c3340', d2: '#64244a', d3: '#411a40', fluss: '#26b0b0', busch: '#4f9440' },
    { h1: '#5a2a8c', h2: '#d84a7c', h3: '#ffb05a', sonne: '#fff0a8', fern: '#a8407c', l1: '#ffcf8a', l2: '#ff8f5a', l3: '#e85a4a', l4: '#b0354c', d1: '#7c2a5c', d2: '#521f58', d3: '#331546', fluss: '#8c4a9c', busch: '#3c6a5a' },
    { h1: '#ff9a3c', h2: '#ffc45c', h3: '#ffe9a0', sonne: '#fffbe0', fern: '#e0935c', l1: '#ffb0a0', l2: '#f07a6a', l3: '#cf4f55', l4: '#9c3550', d1: '#7a2f5a', d2: '#552458', d3: '#36194a', fluss: '#2f8cb8', busch: '#5a8c3c' },
  ]))
  const sonneLinks = rng() < .5, su = sonneLinks ? szeneZahl(rng, .38, .46) : szeneZahl(rng, .54, .62), sv = szeneZahl(rng, .14, .24), neig = (rng() - .5) * .06, p = m.px
  m.baender(0, .62, ['h1', 'h2', 'h3'], szeneWelle(rng, .7), .02)
  m.scheibe(su, sv, .085, 'sonne')
  /* Ferne Tafelberge */
  const fb = szeneZahl(rng, .36, .42), fm = szeneZahl(rng, .42, .58), fz = rng() < .5 ? 1 : -1
  m.flaeche((u, v) => { const q = Math.abs(u - fm), w = Math.abs(u - fm + fz * .2); return q < .07 + Math.max(0, v - fb - .05) * .7 && v > fb || w < .05 + Math.max(0, v - fb - .1) * .6 && v > fb + .07 || v > .55 ? ((u - fm) * (sonneLinks ? 1 : -1) > .02 && v < .55 && q < .2 ? 'd1' : 'fern') : '' }, .2, .72)
  /* Wände als Treppen: je tiefer, desto weiter zur Mitte */
  const wand = seite => {
    const st = []; let v = seite < 0 ? szeneZahl(rng, .1, .2) : szeneZahl(rng, .06, .24), b = szeneZahl(rng, .1, .16)
    while (v < 1) { const h = szeneZahl(rng, .1, .17); st.push([v, v + h, b]); v += h; b += szeneZahl(rng, .03, .08) }
    return st
  }
  for (const seite of [-1, 1]) {
    /* Die Wand gegenüber der Sonne liegt im Licht */
    const hell = (seite < 0) !== sonneLinks, f = hell ? ['l1', 'l2', 'l3', 'l4'] : ['d1', 'd2', 'd1', 'd3'], st = wand(seite), dick = .055
    m.flaeche((u, v) => {
      const a = seite < 0 ? u : 1 - u, s = st.find(q => v >= q[0] && v < q[1])
      if (!s) return ''
      const rand = s[2] + (v - s[0]) * .22
      if (a > rand) return ''
      if (v - s[0] < Math.max(p * .9, .022) && a > s[2] * .25) return hell ? 'l1' : 'd1'
      if (S >= 28 && a > rand - .035) return hell ? 'l2' : 'd3'
      return f[(Math.floor((v + neig * a * 4 + .5) / dick / (S < 20 ? 2 : 1)) * 7 + (v * 9 | 0)) % 3 + 1]
    })
  }
  /* Fluss schlängelt sich aus der Tiefe nach vorn */
  const ph = rng() * 6, mitte = v => .5 + Math.sin(ph + (1 - v) * 9) * .09 * (v - .55) * 2, breit = v => .03 + (v - .6) * .42
  m.flaeche((u, v) => { const d = Math.abs(u - mitte(v)), b = breit(v); return d > b + .1 ? '' : d > b ? (u > mitte(v)) === sonneLinks ? 'l3' : 'd2' : Math.abs(u - mitte(v) + .3 * b) < b * .28 ? 'h3' : 'fluss' }, .62, 1)
  if (rng() < .45 && S >= 16) { /* Felsbogen */
    const v = szeneZahl(rng, .42, .47), k = Math.max(p * 1.5, .06)
    m.flaeche((u, y) => { const o = v + ((u - .5) / .36) ** 2 * .05, t = y - o; return Math.abs(u - .5) < .36 && t > 0 && t < k + ((u - .5) / .36) ** 2 * .14 ? (t < k * .45 ? 'l2' : 'l4') : '' }, .3, .72)
  }
  for (let i = 0; i < 2 + S / 12; i++) { const s = rng() < .5 ? 1 : -1, v = szeneZahl(rng, .8, .97), u = mitte(v) + s * (breit(v) + .07), r = szeneZahl(rng, .025, .045); m.oval(u, v, r * 1.2, r, 'busch') }
  /* Greifvögel über der Schlucht */
  if (S >= 64) for (let i = 0; i < 2; i++) { const u = su + (sonneLinks ? 1 : -1) * szeneZahl(rng, .12, .2), v = szeneZahl(rng, .12, .3), r = .025; m.strich(u - r, v - r * .5, u, v, 0, 'd3'); m.strich(u, v, u + r, v - r * .5, 0, 'd3') }
  return m.fertig()
}

/* Oase bei Nacht: Mond im Wasser, Palmen, ein Zelt mit warmem Licht */
function szeneOase(S, rng) {
  const m = szeneMaler(S, szeneWahl(rng, [
    { h1: '#0e1550', h2: '#22308c', h3: '#4a55c0', mond: '#fff2b8', d1: '#c9a0d8', d2: '#8a68b4', d3: '#57418c', wasser: '#1c2a78', stamm: '#3a2450', blatt: '#1a5a5c', blattH: '#35a080', zelt: '#e0455c', zeltD: '#8c2454', licht: '#ffb83c' },
    { h1: '#0a2a4c', h2: '#135a7c', h3: '#2c98a0', mond: '#ffe9c0', d1: '#f0b47c', d2: '#b8744f', d3: '#6c4450', wasser: '#0c3c64', stamm: '#3c2434', blatt: '#0f4a44', blattH: '#3c9c5c', zelt: '#f2e2c0', zeltD: '#a88478', licht: '#ffc52e' },
    { h1: '#2a0f4c', h2: '#642080', h3: '#c04a94', mond: '#ffe0a0', d1: '#ff9c7a', d2: '#c0586c', d3: '#702c5c', wasser: '#44187c', stamm: '#2c1030', blatt: '#1c4a5c', blattH: '#3c9488', zelt: '#3cb8c0', zeltD: '#22688c', licht: '#ffd24a' },
  ]))
  const links = rng() < .5, sp = u => links ? u : 1 - u, mu = sp(szeneZahl(rng, .58, .8)), mv = szeneZahl(rng, .15, .24), mr = S < 20 ? .12 : .1, ufer = .72, seite = mu > .5 ? 1 : -1, sichel = rng() < .4 && S >= 20
  m.baender(0, .6, ['h1', 'h1', 'h2', 'h3'], szeneWelle(rng, .6), .03)
  m.sterne(rng, S < 20 ? 3 : 3 + S / 4, S < 20 ? .3 : .42, 'mond', '', (u, v) => Math.hypot(u - mu, v - mv) < mr * 1.5)
  m.scheibe(mu, mv, mr, (x, y) => sichel && Math.hypot(x + .5 * seite, y + .25) < .85 ? '' : 'mond')
  /* Dünen: Kamm mit heller Seite zum Mond */
  for (const [hoch, v, c] of [[.16, .56, 0], [.1, .64, 1]]) {
    const k = [0, 1].map(i => [szeneZahl(rng, i * .5, i * .5 + .45), hoch * szeneZahl(rng, .6, 1)]), lin = u => Math.min(v + .02, ...k.map(([x, h]) => v - h + Math.abs(u - x) ** 1.3 * .55))
    m.huegel(lin, (u, t) => { const q = k.reduce((a, b) => v - a[1] + Math.abs(u - a[0]) ** 1.3 * .55 < v - b[1] + Math.abs(u - b[0]) ** 1.3 * .55 ? a : b); return (u - q[0] + t * .35 * Math.sin(u * 9)) * seite > 0 ? (c ? 'd1' : 'd2') : (c ? 'd2' : 'd3') }, ufer)
  }
  m.flaeche('d2', .66, ufer)
  /* Zelt */
  const zu = sp(szeneZahl(rng, .68, .76)), zb = S < 20 ? .22 : .17, zo = S < 20 ? .38 : .46
  m.vieleck([[zu, zo], [zu + zb, ufer - .03], [zu - zb, ufer - .03]], (u, v) => (u - zu) * seite > -.01 ? 'zelt' : 'zeltD')
  if (S >= 24) m.vieleck([[zu + seite * .1, zo + .13], [zu + seite * .14, ufer - .03], [zu + seite * .1, ufer - .03]], 'zeltD')
  if (S >= 16) m.vieleck([[zu, zo + .07], [zu + .055, ufer - .03], [zu - .055, ufer - .03]], 'licht')
  if (S >= 20) m.strich(zu, zo - .05, zu, zo, 0, 'stamm')
  else m.punkt(zu, ufer - .08, 'licht')
  /* Palmen */
  const pal = S < 20 ? [[.24, .46, .05]] : [[.3, szeneZahl(rng, .34, .4), .2], [.17, szeneZahl(rng, .46, .54), -.08]]
  if (S >= 32 && rng() < .6) pal.unshift([.44, .24, .1])
  for (const [u, h, n] of pal) m.palme(sp(u), ufer - .01, h, n * (links ? 1 : -1), 'stamm', 'blatt', 'blattH', seite)
  m.kasten(0, ufer - Math.max(m.px, .02), 1, ufer, 'd3')
  /* Teich mit Spiegelbild, davor Sand */
  m.spiegel(ufer, { h1: 'wasser', h2: 'wasser', h3: 'h2', d1: 'h2', d2: 'h2', d3: 'wasser', stern: 'wasser', zelt: 'zeltD', blattH: 'blatt', stamm: 'stamm', licht: 'licht' }, { hub: .012, licht: ['licht'], zug: .02, stauch: 2.1 })
  const vor = szeneWelle(rng, .7)
  const rand = u => .9 - .14 * (2 * Math.abs(u - .5)) ** 3 - .015 * vor(u)
  m.huegel(rand, (u, t) => t < Math.max(m.px, .025) ? 'd3' : t < .1 ? 'd1' : 'd2')
  m.glitzer(mu, ufer + .05, Math.max(.8, rand(mu) - .02), .12, 'mond', rng)
  if (S >= 24) for (let i = 0; i < 2 + S / 24; i++) { const u = szeneWahl(rng, [szeneZahl(rng, .02, .18), szeneZahl(rng, .82, .98)]), v = rand(u) + .03; for (const o of [-.03, 0, .03]) m.strich(u, v, u + o, v - .09 + Math.abs(o), .012, o * seite > 0 ? 'blattH' : 'blatt') }
  return m.fertig()
}

/* Windmühle über Blumenfeldern */
function szeneWindmuehle(S, rng) {
  const m = szeneMaler(S, szeneWahl(rng, [
    { h1: '#2f9df0', h2: '#6cc4f7', h3: '#b8e8fa', wolke: '#ffffff', turm: '#fff3dc', turmD: '#c9a48c', dach: '#a03a34', holz: '#50302c', g1: '#58b048', g2: '#2c7a3c', b1: '#ff3b4e', b2: '#ffcf1f', b3: '#ff7ac0', b4: '#8a4be0' },
    { h1: '#7a3c9c', h2: '#f0607c', h3: '#ffb45c', wolke: '#ffe3a8', turm: '#ffd9b0', turmD: '#9c5a74', dach: '#64284c', holz: '#341c3c', g1: '#5c9450', g2: '#2c5c4c', b1: '#ff4a4a', b2: '#ffd23c', b3: '#ff8ac8', b4: '#b04ad0' },
    { h1: '#2cb5b8', h2: '#7fdcca', h3: '#e6f7c4', wolke: '#fffdf0', turm: '#e86a4a', turmD: '#a03c40', dach: '#3c3050', holz: '#2c2038', g1: '#7cb83c', g2: '#3c8040', b1: '#ff7a1f', b2: '#fff04a', b3: '#ffffff', b4: '#e8408c' },
  ]))
  const links = rng() < .5, sp = u => links ? u : 1 - u, tu = sp(szeneZahl(rng, .6, .7)), seite = rng() < .5 ? 1 : -1, hz = .62, w1 = szeneWelle(rng, .6), p = m.px
  m.baender(0, hz, ['h1', 'h2', 'h3'], szeneWelle(rng, .6), .02)
  m.wolke(sp(szeneZahl(rng, .18, .26)), szeneZahl(rng, .2, .3), .34, 'wolke', 'h3', rng)
  if (S >= 24) m.wolke(sp(szeneZahl(rng, .86, .95)), szeneZahl(rng, .42, .5), .28, 'wolke', 'h3', rng)
  if (S >= 24) m.wolke(sp(szeneZahl(rng, .3, .4)), szeneZahl(rng, .46, .52), .22, 'wolke', 'h3', rng)
  m.huegel(u => hz - .04 + .02 * w1(u), 'g2', hz + .1)
  if (S >= 24) for (let i = 0; i < 4; i++) { const u = sp(.04 + i * .1 + rng() * .05); m.krone(u, hz - .05, szeneZahl(rng, .035, .05), 'g1', 'g2', 'g2', seite, rng) }
  /* Turm */
  const o = .3, un = hz + .03
  m.vieleck([[tu - .075, o], [tu + .075, o], [tu + .125, un], [tu - .125, un]], (u, v) => (u - tu) * seite > -.02 ? 'turm' : 'turmD')
  m.flaeche((u, v) => ((u - tu) / (S < 20 ? .08 : .095)) ** 2 + ((v - o) / .1) ** 2 <= 1 && v < o + p ? 'dach' : '', .15, o + p)
  m.kasten(tu - .03, un - .1, tu + .03, un, 'holz')
  if (S >= 24) m.kasten(tu - .02, .42, tu + .025, .47, 'holz')
  if (S >= 32) m.kasten(tu - .13, .52, tu + .13, .535, 'holz')
  /* Flügel */
  const dreh = S < 20 ? .785 : szeneZahl(rng, .25, 1.3), L = .29, nv = .27
  for (let i = 0; i < 4; i++) {
    const a = dreh + i * 1.571, c = Math.cos(a), s = Math.sin(a), q = (l, b) => [tu + c * l - s * b, nv + s * l + c * b]
    if (S >= 20) m.vieleck([q(.07, 0), q(L, 0), q(L, .07), q(.07, .07)], 'wolke')
    const e = q(L, 0)
    m.strich(tu, nv, e[0], e[1], .016, 'holz')
    if (S >= 48) { const g = q(L, .07), h = q(.07, .07); m.strich(h[0], h[1], g[0], g[1], .01, 'holz'); for (const l of [.07, .145, .22, L]) { const x = q(l, 0), y = q(l, .07); m.strich(x[0], x[1], y[0], y[1], .01, 'holz') } }
  }
  m.kreis(tu, nv, .024, 'dach')
  /* Blumenstreifen, nach vorn breiter */
  const farb = ['b1', 'b2', 'b3', 'b4']; for (let i = 3; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [farb[i], farb[j]] = [farb[j], farb[i]] }
  const n = S < 20 ? 3 : 4, vr = [0, 1, 2, 3, 4].map(i => hz + .03 + (1 - hz - .03) * (i / n) ** 1.45), w = szeneWelle(rng, .9), kipp = (rng() - .5) * .08
  for (let i = 0; i < n; i++) {
    const lin = u => vr[i] + w(u + i * .13) * .012 * (i + 1) * (i ? 1 : .3) + (u - .5) * kipp * (i ? 1 : 0), h = vr[i + 1] - vr[i], zack = u => S >= 20 ? Math.abs((u * (26 - i * 6) + i * .3) % 1 - .5) * h * .36 : 0
    m.huegel(u => lin(u) - zack(u), (u, t) => farb[i])
    m.huegel(u => lin(u) + h * .55 + zack(u) * .8, i % 2 ? 'g1' : 'g2')
  }
  /* Einzelne große Tulpen ganz vorn */
  if (S >= 28) for (let i = 0; i < 5; i++) {
    const u = (i + szeneZahl(rng, .25, .75)) / 5, v = szeneZahl(rng, .84, .9), r = .035, c = farb[(i + 1) % 4]
    m.strich(u, v, u, 1, .012, 'g2')
    m.kasten(u - r, v - r, u + r, v + r, c); m.vieleck([[u - r, v - r], [u - r, v - r * 2], [u, v - r]], c); m.vieleck([[u + r, v - r], [u + r, v - r * 2], [u, v - r]], c); m.vieleck([[u - r * .6, v - r], [u, v - r * 2.2], [u + r * .6, v - r]], c)
  }
  return m.fertig()
}

/* Herbstwald: leuchtendes Laub, dunkle Stämme, ein Weg ins Licht */
function szeneHerbstwald(S, rng) {
  const m = szeneMaler(S, szeneWahl(rng, [
    { l1: '#fff4b0', l2: '#ffd65c', g1: '#ffb52e', g2: '#f5842a', r1: '#dc4a26', r2: '#9c2a2c', stamm: '#40202c', stammH: '#8c5240', boden: '#c8642c', bodenD: '#7c3430', weg: '#f2c27c', wegD: '#c48a58' },
    { l1: '#e8f8ff', l2: '#a8dcf0', g1: '#ffc93c', g2: '#f09a24', r1: '#e0562c', r2: '#a8323c', stamm: '#2c2440', stammH: '#7c6478', boden: '#b87030', bodenD: '#6c3c3c', weg: '#e8cfa8', wegD: '#b08c78' },
    { l1: '#ffe0c8', l2: '#ffa88c', g1: '#ff7ca0', g2: '#e04a7c', r1: '#a82c6c', r2: '#641f5c', stamm: '#26123c', stammH: '#7c3c70', boden: '#a03c60', bodenD: '#541f4c', weg: '#ffc09c', wegD: '#d07c84' },
  ]))
  const mu = szeneZahl(rng, .38, .62), hz = .62, n1 = szeneRauschen(rng, 5), n2 = szeneRauschen(rng, 11), p = m.px
  /* Licht kommt aus der Lücke über dem Weg */
  m.flaeche((u, v) => { const d = Math.hypot((u - mu) * 1.5, (v - .5) * .75) + (n1(u, v) - .5) * .16 + (n2(u, v) - .5) * .08; return d < .12 ? 'l1' : d < .22 ? 'l2' : d < .4 ? 'g1' : 'g2' }, 0, hz)
  /* Ferne Baumreihe im Licht */
  if (S >= 20) m.huegel(u => hz - .1 - .07 * n2(u, .2) + .12 * Math.max(0, 1 - Math.abs(u - mu) / .09), 'g1', hz)
  /* Ferne Stämme */
  for (let i = 0; i < (S < 20 ? 3 : 9); i++) { const u = (i + rng()) / (S < 20 ? 3 : 9); if (Math.abs(u - mu) > .1) m.kasten(u - .012, .2, u + .012, hz, Math.abs(u - mu) < .28 ? 'g2' : 'r1') }
  m.huegel(u => hz - .02 + .03 * n1(u, .5), 'boden')
  m.flaeche((u, v) => n1(u, v) + (v - .8) * 1.4 > .55 ? 'bodenD' : '', hz + .03)
  const sch = (rng() - .5) * 1.1, wm = v => mu + sch * (v - hz) ** 1.6, wb = v => .025 + (v - hz) * .55
  m.flaeche((u, v) => { const d = Math.abs(u - wm(v)); return d < wb(v) * (S < 20 ? .8 : 1) ? d > wb(v) * .72 ? 'wegD' : 'weg' : '' }, hz + .005)
  /* Schatten der Stämme fallen vom Licht weg nach vorn */
  const nah = [], plaetze = S < 20 ? [.1, .88] : [.06, .25, .78, .95]
  for (const q of plaetze) { const u = q + (rng() - .5) * .07; nah.push([u, Math.abs(u - .5) > .34 ? szeneZahl(rng, .085, .12) : szeneZahl(rng, .05, .065), Math.abs(u - .5) > .34 ? .92 : .76]) }
  for (const [u, b, v] of nah) m.vieleck([[u - b / 2, v], [u + b / 2, v], [u + (u - mu) * .9 + b * .6, 1.05], [u + (u - mu) * .9 - b * .6, 1.05]], 'bodenD')
  for (const [u, b, v] of nah) {
    const seite = u < mu ? 1 : -1
    m.vieleck([[u - b * .42, -.01], [u + b * .42, -.01], [u + b * .5, v - .06], [u + b * .8, v], [u - b * .8, v], [u - b * .5, v - .06]], (x, y) => (x - u) * seite > b * .2 ? 'stammH' : 'stamm')
    if (S >= 20) m.strich(u, .36, u - seite * .14, .2, .022, 'stamm')
    if (S >= 32) m.strich(u, .3, u + seite * .12, .16, .018, 'stamm')
  }
  /* Blätterdach: unten ausgefranst, zum Licht hin heller */
  const fr = szeneWelle(rng, 1.6)
  m.flaeche((u, v) => {
    const d = Math.abs(u - mu), tief = .2 + .22 * Math.min(1, d * 2.1) + .05 * fr(u) + (n2(u, v) - .5) * .2
    if (v > tief) return ''
    const h = n1(u, v) * .55 + n2(u, v) * .55 - d * .5 + (tief - v) * .25
    return h > .58 ? 'g1' : h > .42 ? 'g2' : h > .24 ? 'r1' : 'r2'
  }, 0, .6)
  for (let i = 0; i < S / 8; i++) { const u = rng(), v = szeneZahl(rng, .3, .98), r = Math.max(p, .018); m.fest(() => m.kasten(u, v, u + r, v + (S < 48 ? p : r), szeneWahl(rng, v > hz ? ['g1', 'r1', 'g1'] : ['r1', 'g2']))) }
  return m.fertig()
}

/* Verschneites Dorf am Abend */
function szeneWinterdorf(S, rng) {
  const m = szeneMaler(S, szeneWahl(rng, [
    { h1: '#14205c', h2: '#2c4494', h3: '#6f86d0', mond: '#fff6d0', berg: '#4c60ac', s1: '#ffffff', s2: '#c4d8f8', s3: '#8ca8e0', wand: '#a8483c', wandD: '#6c2a3c', wand2: '#d08a4c', licht: '#ffcc3c', tanne: '#1f5a54', tanneD: '#123a48', },
    { h1: '#3c1f6c', h2: '#8c3c94', h3: '#f0809c', mond: '#fff0c0', berg: '#7c4c9c', s1: '#fff6f4', s2: '#f4c4dc', s3: '#b48cd0', wand: '#a83c54', wandD: '#642450', wand2: '#4c70b0', licht: '#ffd84c', tanne: '#2c5c70', tanneD: '#1c3858', },
    { h1: '#0a3050', h2: '#12687c', h3: '#4cc0a4', mond: '#f8ffe0', berg: '#1f7c8c', s1: '#f8ffff', s2: '#b4e4ec', s3: '#74b0d0', wand: '#c0503c', wandD: '#782c3c', wand2: '#e8b45c', licht: '#ffd03c', tanne: '#14605c', tanneD: '#0c4048', },
  ]))
  const links = rng() < .5, sp = u => links ? u : 1 - u, mu = sp(szeneZahl(rng, .72, .86)), mv = szeneZahl(rng, .12, .2), seite = mu > .5 ? 1 : -1, p = m.px
  m.baender(0, .58, ['h1', 'h2', 'h3'], szeneWelle(rng, .7), .03)
  m.sterne(rng, 2 + S / 6, .32, 's1', '', (u, v) => Math.hypot(u - mu, v - mv) < .14)
  m.scheibe(mu, mv, S < 20 ? .1 : .075, 'mond')
  /* Berge mit Schneekappen, Licht von der Mondseite */
  for (const [x, h] of [[.18, .2], [.84, .3], [.52, .17]]) { const g = sp(x + (rng() - .5) * .1), o = h + rng() * .06; m.vieleck([[g, o], [g + .36, .64], [g - .36, .64]], (u, v) => v < o + .1 + .03 * Math.sin(u * 70) ? ((u - g) * seite > 0 ? 's2' : 's3') : 'berg') }
  const b1 = szeneWelle(rng, .8)
  m.huegel(u => .57 - .03 * b1(u), 's2')
  if (S >= 20) for (let i = 0; i < 6; i++) { const u = (i + rng()) / 6; m.tanne(u, .6, szeneZahl(rng, .12, .18), 'tanneD', 'tanne', seite) }
  /* Haus: Front zum Betrachter, Schneedach */
  const haus = (u, v, b, h, c, kamin) => {
    m.kasten(u - b / 2, v - h, u + b / 2, v, (x, y) => (seite > 0 ? x < .25 : x > .75) && b * S > 6 ? 'wandD' : c)
    m.vieleck([[u, v - h - b * .5], [u + b * .56, v - h + p * .5], [u - b * .56, v - h + p * .5]], c)
    if (kamin && S >= 20) { m.kasten(u + seite * b * .22, v - h - b * .5, u + seite * b * .22 + b * .13, v - h - b * .2, 'wandD'); m.kasten(u + seite * b * .22, v - h - b * .5 - .012, u + seite * b * .22 + b * .13, v - h - b * .5 + .004, 's1') }
    const d = Math.max(p * 1.5, b * .17)
    for (const s of [-1, 1]) m.vieleck([[u, v - h - b * .62], [u, v - h - b * .62 + d * 1.3], [u + s * b * .6, v - h + d * .45], [u + s * b * .66, v - h - d * .5]], s === seite ? 's1' : 's2')
    const f = Math.max(p, b * .2)
    m.fest(() => {
      if (b * S < 6) { m.kasten(u - p / 2, v - h * .7, u + p / 2, v - h * .7 + p, 'licht'); return }
      for (const s of [-1, 1]) m.kasten(u + s * b * .25 - f / 2, v - h * .75, u + s * b * .25 + f / 2, v - h * .75 + f, 'licht')
      if (b * S > 9) m.kasten(u - b * .08, v - h * .42, u + b * .08, v, 'wandD')
      if (b * S > 12) m.kasten(u - f / 2, v - h - b * .22, u + f / 2, v - h - b * .22 + f * .8, 'licht')
    })
  }
  /* Kirche */
  const ku = sp(szeneZahl(rng, .3, .4))
  if (S >= 16) {
    m.kasten(ku - .045, .34, ku + .045, .68, (x, y) => (seite > 0 ? x < .35 : x > .65) ? 'wandD' : 'wand2')
    m.vieleck([[ku, .14], [ku + .07, .35], [ku - .07, .35]], (u, v) => (u - ku) * seite > 0 ? 's1' : 's3')
    m.fest(() => { m.kasten(ku - .014, .4, ku + .014, .46, 'licht'); if (S >= 32) m.strich(ku, .09, ku, .14, 0, 'mond') })
  }
  const vorn = szeneWelle(rng, .7), sb = u => .7 - .03 * vorn(u)
  m.huegel(sb, 's1')
  const hs = S < 20 ? [[.3, .74, .36, .2, 'wand'], [.78, .8, .3, .16, 'wand2']] : [[.56, .7, .17, .12, 'wand2'], [.84, .74, .24, .15, 'wand'], [.17, .76, .26, .16, rng() < .5 ? 'wand' : 'wand2']]
  for (const [u, v, b, h, c] of hs) haus(sp(u + (rng() - .5) * .05), v, b, h, c, rng() < .8)
  /* Schneewehen vorn, Fensterlicht auf dem Schnee, Tannen */
  const v2 = szeneWelle(rng, .6)
  m.huegel(u => .8 - .025 * v2(u), (u, t) => t < .07 ? 's1' : t < .14 ? 's2' : 's3')
  if (S >= 24) for (const [u, v, b] of hs) if (b > .2) m.oval(sp(u), v + .07, b * .36, .018, 'licht')
  const ta = S < 20 ? [[.55, .9, .3]] : [[.42, .9, szeneZahl(rng, .24, .32)], [.95, .95, szeneZahl(rng, .3, .4)], [.03, .97, szeneZahl(rng, .22, .34)]]
  for (const [u, v, h] of ta) { if (S >= 20) m.oval(sp(u) - seite * h * .15, v, h * .34, .022, 's3'); m.tanne(sp(u), v, h, 'tanneD', 'tanne', seite, 's1') }
  return m.fertig()
}

/* Spiralgalaxie, schräg gesehen */
function szeneGalaxie(S, rng) {
  const m = szeneMaler(S, szeneWahl(rng, [
    { n1: '#070624', n2: '#14104c', n3: '#2c1c84', a1: '#5a2cc0', a2: '#a03ce0', a3: '#f05ac8', a4: '#ff9c8c', k1: '#ffd88c', k2: '#fffbe4', knoten: '#4cd8ff', stern: '#c4d0ff' },
    { n1: '#04101f', n2: '#082c48', n3: '#0c5078', a1: '#1480a8', a2: '#24b4c8', a3: '#6ce8d4', a4: '#c8f8c0', k1: '#ffe88c', k2: '#ffffff', knoten: '#ff5c94', stern: '#a8d8ff' },
    { n1: '#14061c', n2: '#380c3c', n3: '#641450', a1: '#a01e54', a2: '#e03c48', a3: '#ff7c38', a4: '#ffb43c', k1: '#ffe478', k2: '#fffbe0', knoten: '#6c8cff', stern: '#ffd0c8' },
  ]))
  const w = szeneZahl(rng, -.9, .9), ca = Math.cos(w), sa = Math.sin(w), flach = szeneZahl(rng, S < 20 ? .75 : .48, .85), arme = rng() < .75 || S < 20 ? 2 : 3, dreh = rng() < .5 ? 1 : -1, ph = rng() * 6.28, eng = szeneZahl(rng, 2.3, 3.2) * (S < 20 ? .72 : 1)
  const cu = szeneZahl(rng, .45, .55), cv = szeneZahl(rng, .45, .55), ra = szeneRauschen(rng, 9), nb = szeneRauschen(rng, 3), R = .47
  const lage = (u, v) => { const x = u - cu, y = v - cv, a = x * ca + y * sa, b = (-x * sa + y * ca) / flach; return [Math.hypot(a, b) / R, Math.atan2(b, a) * dreh] }
  const arm = (r, t) => .5 + .5 * Math.cos(arme * (t - Math.log(r + .12) * eng / (arme / 2) + ph))
  const hell = (u, v) => {
    const [r, t] = lage(u, v)
    return (arm(r, t) ** 1.3 * 1.12 + .12 + (S >= 24 ? (ra(u, v) - .5) * .32 : 0)) * Math.min(1, (1.08 - r) * 1.7) + Math.max(0, .34 - r) * 1.6 - (r > 1.08 ? 9 : 0)
  }
  /* Helligkeit über neun Stellen je Feld gemittelt, damit die Arme auch klein sauber bleiben */
  m.flaeche((u, v) => {
    const r = lage(u, v)[0], k = S < 20 ? 1.35 : 1
    if (r < .085 * k) return 'k2'
    if (r < .17 * k) return 'k1'
    let h = 0
    for (const a of [-.33, 0, .33]) for (const b of [-.33, 0, .33]) h += Math.max(0, hell(u + a * m.px, v + b * m.px)) / 9
    if (h > .2) return h > .86 ? 'a4' : h > .68 ? 'a3' : h > .48 ? 'a2' : h > .32 ? 'a1' : 'n3'
    return nb(u, v) > .56 ? 'n2' : 'n1'
  })
  /* Sternentstehung sitzt auf den Armen */
  if (S >= 20) for (let i = 0, z = 0; i < 300 && z < 3 + S / 10; i++) { const u = rng(), v = rng(), [r, t] = lage(u, v); if (r > .3 && r < .9 && arm(r, t) > .82) { z++; m.fest(() => m.kreis(u, v, S < 40 ? .01 : szeneZahl(rng, .012, .022), 'knoten')) } }
  m.sterne(rng, S < 20 ? 5 : 4 + S / 3, 1, 'stern', 'k2', (u, v) => lage(u, v)[0] < 1)
  /* Zwerggalaxie als Begleiter */
  if (S >= 24 && rng() < .6) { const s = rng() < .5 ? 1 : -1, x = cu + s * ca * .0 - s * sa * .4, y = cv + s * ca * .4; m.oval(x, y, .05, .03, 'a2'); m.oval(x, y, .025, .016, 'k1') }
  return m.fertig()
}

/* Ausblick von einem Mond: Ringplanet oder blaue Welt groß am Horizont */
function szeneMondblick(S, rng) {
  const welt = rng() < .4
  const m = szeneMaler(S, welt
    ? szeneWahl(rng, [
      { all: '#080824', all2: '#16164c', stern: '#ffffff', p1: '#5cc8ff', p2: '#1f84e0', p3: '#154aa8', p4: '#0e2460', land: '#4cb85c', wolke: '#f0fbff', luft: '#a0ecff', m1: '#f0d8c8', m2: '#b09aa8', m3: '#705f80', m4: '#3c3054', rot: '#ff5a3c' },
      { all: '#0c0620', all2: '#24104c', stern: '#ffffff', p1: '#ffc06c', p2: '#f0803c', p3: '#b0442c', p4: '#5c1c38', land: '#ffe09c', wolke: '#fff4dc', luft: '#ff9c7c', m1: '#c8d0f0', m2: '#8c90c8', m3: '#585890', m4: '#2c2858', rot: '#3ce0c8' },
    ])
    : szeneWahl(rng, [
      { all: '#0a0828', all2: '#20145c', stern: '#ffffff', p1: '#ffe0a0', p2: '#ffb060', p3: '#e0703c', p4: '#8c3448', ring: '#ffe8c4', ring2: '#b88cb0', m1: '#c0c8ff', m2: '#7c80d0', m3: '#4c4898', m4: '#28245c', rot: '#4cf0d0' },
      { all: '#04141c', all2: '#08384c', stern: '#ffffff', p1: '#c0ffe0', p2: '#58dcc0', p3: '#1f9ca8', p4: '#0f5078', ring: '#fff0b0', ring2: '#c89c6c', m1: '#ffc4a0', m2: '#d07c70', m3: '#8c4860', m4: '#4c2448', rot: '#ffe03c' },
      { all: '#180628', all2: '#40105c', stern: '#ffffff', p1: '#ffb8e0', p2: '#f070b8', p3: '#b03ca0', p4: '#601f70', ring: '#a8f0ff', ring2: '#5c8cd0', m1: '#ffe0b0', m2: '#e0a070', m3: '#9c5c5c', m4: '#502c48', rot: '#4cffb0' },
    ]))
  const links = rng() < .5, sp = u => links ? u : 1 - u, seite = links ? -1 : 1, nebel = szeneRauschen(rng, 3), p = m.px
  const pu = sp(szeneZahl(rng, .42, .54)), pv = szeneZahl(rng, .36, .46), R = welt ? szeneZahl(rng, .28, .33) : szeneZahl(rng, .22, .26), w = seite * szeneZahl(rng, .25, .5), ca = Math.cos(w), sa = Math.sin(w)
  m.flaeche((u, v) => nebel(u, v) > .55 ? 'all2' : 'all')
  m.sterne(rng, 4 + S / 3, .7, 'stern', '', (u, v) => Math.hypot(u - pu, v - pv) < R * 1.1 || Math.hypot(u - sp(.89), v - .15) < .13)
  /* Licht kommt von seite, oben: Nachtseite als Sichel gegenüber */
  const nacht = (a, b) => Math.hypot(a - seite * .42, b + .3) > 1.08, kont = szeneRauschen(rng, 4), wo = szeneRauschen(rng, 6), bw = szeneWelle(rng, .8)
  if (welt) {
    m.kreis(pu, pv, R + Math.max(p * .9, .022), (a, b) => nacht(a * 1.03, b * 1.03) ? '' : 'luft')
    m.scheibe(pu, pv, R, (a, b) => {
      const n = nacht(a, b), d = Math.hypot(a - seite * .42, b + .3), u = .5 + a * .45, v = .5 + b * .45
      if (n) return 'p4'
      if (S >= 16 && wo(u * .45, v * 1.5 - .2) > .6) return d > .85 ? 'p1' : 'wolke'
      if (kont(u, v) > .56) return d > .9 ? 'p3' : 'land'
      return d > .82 ? 'p3' : d > .5 ? 'p2' : 'p1'
    })
  } else {
    const f = (u, v) => { const x = u - pu, y = v - pv, a = x * ca + y * sa, b = -x * sa + y * ca; return [Math.hypot(a / (R * 2), b / (R * .5)), b] }
    const ring = vorn => m.flaeche((u, v) => { const [e, b] = f(u, v); if (e > 1 || e < (S < 20 ? .5 : .64) || b > 0 !== vorn) return ''; if (S >= 24 && Math.abs(e - .84) < .5 / S / R * .42) return vorn ? '' : 'all'; /* Planetenschatten auf dem hinteren Ring */ if (!vorn && Math.hypot(u - pu + seite * .07, v - pv + .03) < R * 1.02) return 'p4'; return e > .84 ? 'ring2' : 'ring' })
    ring(false)
    m.scheibe(pu, pv, R, (a, b) => {
      const q = -a * sa + b * ca + .05 * bw(a * .5 + .5), s = Math.floor((q + 1) * (S < 20 ? 2 : 3.5))
      if (nacht(a, b)) return 'p4'
      return ['p2', 'p1', 'p3'][(s * 2 + (s > 3 ? 1 : 0)) % 3]
    })
    /* Ringschatten auf der Kugel */
    if (S >= 32) m.kreis(pu, pv, R, (a, b) => { const q = -a * sa + b * ca; return q < -.02 && q > -.1 && !nacht(a, b) ? 'p4' : '' })
    ring(true)
  }
  /* Kleiner Nachbarmond */
  if (S >= 16) { const u = sp(szeneZahl(rng, .86, .92)), v = szeneZahl(rng, .1, .2), r = szeneZahl(rng, .035, .055); m.kreis(u, v, r, (a, b) => Math.hypot(a - seite * .5, b + .3) > 1.05 ? 'm3' : 'm1') }
  /* Mondboden */
  const z1 = szeneRauschen(rng, 7), z2 = szeneWelle(rng, .7)
  m.huegel(u => .7 - .11 * z1(u, .3) - .05 * Math.abs(u - .5), (u, t) => z1(u, .3) - z1(u - seite * .03, .3) < 0 ? 'm2' : 'm3')
  const bo = u => .78 - .025 * z2(u)
  m.huegel(bo, (u, t) => t < Math.max(p, .022) ? 'm1' : t > .15 ? 'm3' : 'm2')
  /* Krater: Lichtkante fern vom Licht, Schatten nah am Licht */
  for (const [u, v, r] of S < 20 ? [[.3, .92, .15]] : S < 40 ? [[.24, .9, .12], [.75, .87, .08]] : [[.2, .91, .11], [.72, .88, .085], [.48, .96, .06], [.92, .95, .06], [.46, .85, .035]]) {
    const x = u + (rng() - .5) * .08
    m.oval(x, v, r, r * .38, (a, b) => Math.hypot(a, b) > .74 ? (b > .1 || a * seite < -.3 ? 'm1' : 'm2') : a * seite - b * .6 > -.15 ? 'm4' : 'm3')
  }
  /* Forschungskuppel mit Licht */
  if (S >= 40 && rng() < .65) { const u = sp(szeneZahl(rng, .78, .88)), v = .83, r = .09; m.flaeche((x, y) => { const d = Math.hypot(x - u, y - v) / r; return d > 1 || y > v ? '' : (x - u) * seite > r * .25 ? 'm1' : 'm4' }, v - r, v); m.fest(() => { for (const o of [-.045, 0, .045]) m.kasten(u + o - .011, v - .035, u + o + .011, v - .01, 'rot') }); m.strich(u, v - r - .05, u, v - r, 0, 'm1'); m.punkt(u, v - r - .05, 'rot') }
  return m.fertig()
}

/* Raumstation über einem Planeten: Ringrad oder Forschungsstation mit Sonnensegeln */
function szeneRaumstation(S, rng) {
  const m = szeneMaler(S, szeneWahl(rng, [
    { all: '#06081f', all2: '#121a4c', luft: '#7ce8ff', p1: '#2f9cf0', p2: '#1a5cc0', p3: '#103478', land: '#58b86c', wolke: '#f4fbff', h1: '#ffffff', h2: '#b4bcd8', h3: '#646c98', gold: '#ffb52e', zelle: '#4a3cd0', fenster: '#ffe66c' },
    { all: '#100618', all2: '#300f44', luft: '#ffd08c', p1: '#ff8a4c', p2: '#d04c44', p3: '#7c2450', land: '#ffb868', wolke: '#ffe8c8', h1: '#fff8ec', h2: '#c8b4cc', h3: '#705c8c', gold: '#ff4c6c', zelle: '#1f8cb0', fenster: '#8cffe8' },
    { all: '#03141c', all2: '#08323c', luft: '#d0ffb0', p1: '#4cd08c', p2: '#1f9078', p3: '#105460', land: '#b0e05c', wolke: '#f4ffe8', h1: '#ffffff', h2: '#a8c8d0', h3: '#507890', gold: '#ff9c2e', zelle: '#b03c9c', fenster: '#fff06c' },
  ]))
  const nebel = szeneRauschen(rng, 3), seite = rng() < .5 ? 1 : -1, pu = .5 + seite * szeneZahl(rng, .05, .3), R = szeneZahl(rng, .75, .95), pv = szeneZahl(rng, .66, .72) + R, p = m.px
  m.flaeche((u, v) => nebel(u, v) > .55 ? 'all2' : 'all')
  m.sterne(rng, 5 + S / 3, .72, 'h1')
  const kont = szeneRauschen(rng, 6), wo = szeneRauschen(rng, 8)
  m.flaeche((u, v) => {
    const r = Math.hypot(u - pu, v - pv), t = R - r
    if (t < -Math.max(p, .018)) return ''
    if (t < .008) return 'luft'
    const q = (u - pu) * seite
    if (S >= 16 && t > .03 && wo(u * .6, v * 1.8 - .8) > .6) return q < -.3 ? 'p2' : 'wolke'
    if (t > .03 && kont(u, v) > .56) return q < -.3 ? 'p3' : 'land'
    return q < -.3 ? 'p3' : t < .07 ? 'p1' : 'p2'
  }, .5)
  const cu = .5 + (rng() - .5) * .08, cv = szeneZahl(rng, .36, .42), licht = (q) => q * seite
  const rad0 = rng() < .55
  if (rad0 && S >= 40) {
    /* Ringrad, gekippt: hinten zuerst, dann Nabe und Speichen, dann vorn */
    const ru = .36, flach = szeneZahl(rng, .4, .52), d = S < 20 ? .2 : .15, w = (rng() - .5) * .6, ca = Math.cos(w), sa = Math.sin(w), dr = (a, b) => [cu + a * ca - b * sa, cv + a * sa + b * ca]
    const rad = vorn => m.flaeche((u, v) => {
      const x = u - cu, y = v - cv, a = (x * ca + y * sa) / ru, b = (-x * sa + y * ca) / ru, hoehe = .085
      if (b > 0 !== vorn) return ''
      const e = Math.hypot(a, b / flach), e2 = Math.hypot(a, (b - hoehe * 1.6) / flach)
      if (e <= 1 && e >= 1 - d * 1.35) return licht(a) > -.45 ? 'h1' : 'h2'
      if (vorn && e > 1 && e2 <= 1) return S >= 24 && Math.abs(b - Math.sqrt(1 - a * a) * flach - hoehe * .8) < .6 * p / ru && Math.floor((a + 2) * 9) % 2 ? 'fenster' : licht(a) > .1 ? 'h2' : 'h3'
      if (!vorn && e < 1 - d * 1.35 && e > 1 - d * 1.35 - .12 && b < -.05) return 'h3'
      return ''
    })
    rad(false)
    for (const a of [.5, 2.1, 3.7, 5.2]) { const q = dr(Math.cos(a) * ru * .88, Math.sin(a) * ru * .88 * flach); m.strich(cu, cv, q[0], q[1], .028, 'h2') }
    const o = dr(0, -.2), u2 = dr(0, .13)
    m.strich(o[0], o[1], u2[0], u2[1], .085, (t, q) => q * seite < .2 ? 'h3' : 'h1')
    m.strich(o[0], o[1], dr(0, -.27)[0], dr(0, -.27)[1], .02, 'gold')
    m.oval(cu, cv, .075, .05, (a, b) => licht(a) > -.2 ? 'h2' : 'h3')
    if (S >= 20) m.kasten(cu - .035, cv - .01, cu + .035, cv + .012, 'fenster')
    rad(true)
    m.punkt(dr(0, -.28)[0], dr(0, -.28)[1], 'gold')
  } else {
    /* Träger mit vier Sonnensegeln und Modulen */
    const w = 0, ca = Math.cos(w), sa = Math.sin(w), dr = (a, b) => [cu + a * ca - b * sa, cv + a * sa + b * ca]
    const tafel = (a0, b0, a1, b1) => m.vieleck([dr(a0, b0), dr(a1, b0), dr(a1, b1), dr(a0, b1)], (u, v) => {
      const x = u - cu, y = v - cv, a = x * ca + y * sa, b = -x * sa + y * ca
      if (S >= 40 && Math.round((b - b0) * S) % Math.round(S * .075) === Math.round(S * .037)) return 'gold'
      return (a - a0) / (a1 - a0) < .5 ? 'zelle' : 'luft'
    })
    const sb = S < 20 ? .12 : .1
    for (const a of S < 20 ? [-.34, .34] : [-.38, -.25, .25, .38]) tafel(a - sb / 2, -.23, a + sb / 2, .23)
    const l = dr(-.44, 0), r = dr(.44, 0)
    m.strich(l[0], l[1], r[0], r[1], .03, 'h2')
    for (const [a, b0, b1, d] of [[0, -.17, .17, .12], [-.11, -.08, .08, .07], [.11, -.1, .08, .07]]) { const q = dr(a, b0), t = dr(a, b1); m.strich(q[0], q[1], t[0], t[1], d, (k, o) => o * seite < -.25 ? 'h3' : o * seite > .3 ? 'h1' : 'h2') }
    m.fest(() => { for (const b of [-.1, -.02, .06]) { const q = dr(0, b); m.kasten(q[0] - .018, q[1] - .01, q[0] + .018, q[1] + .01, 'fenster') } })
    const q = dr(0, .19), t = dr(0, .25); m.strich(q[0], q[1], t[0], t[1], .04, 'gold')
  }
  /* Zubringer */
  if (S >= 32) { const u = .5 - seite * szeneZahl(rng, .28, .36), v = szeneZahl(rng, .68, .74); m.vieleck([[u + seite * .07, v], [u - seite * .04, v - .028], [u - seite * .04, v + .028]], 'h1'); m.kasten(u - seite * .04 - .012, v - .014, u - seite * .04 + .012, v + .014, 'h3'); m.kasten(u - seite * .07 - .018, v - .008, u - seite * .07 + .018, v + .008, 'gold') }
  return m.fertig()
}

/* Stufentempel im Dschungel mit Wasserfall */
function szeneTempel(S, rng) {
  const m = szeneMaler(S, szeneWahl(rng, [
    { h1: '#ee7458', h2: '#ffa860', h3: '#ffe08c', fern: '#5c9c84', s1: '#fff0c0', s2: '#c0a070', s3: '#7c6858', tor: '#2a1c2c', feuer: '#ff6a1f', g1: '#8ccc3c', g2: '#3c9440', g3: '#1a5c3c', g4: '#0e3430', wasser: '#a8f0f0' },
    { h1: '#3cb0e8', h2: '#8cdcec', h3: '#dcf8dc', fern: '#6cb8b0', s1: '#f4e8c0', s2: '#b8b088', s3: '#6c7468', tor: '#1c2430', feuer: '#ff8c1f', g1: '#a0d83c', g2: '#40a440', g3: '#1a6c44', g4: '#0c3c38', wasser: '#f0ffff' },
    { h1: '#2c1c60', h2: '#6c3090', h3: '#d05c94', fern: '#4c3888', s1: '#d8b0b8', s2: '#94709c', s3: '#543c74', tor: '#140c2c', feuer: '#ffb01f', g1: '#4cc08c', g2: '#1f7c78', g3: '#12485c', g4: '#0a2440', wasser: '#a8d0ff' },
  ]))
  const links = rng() < .5, sp = u => links ? u : 1 - u, tu = sp(szeneZahl(rng, .48, .54)), su = sp(szeneZahl(rng, .84, .9)), sv = szeneZahl(rng, .14, .2), seite = su > tu ? 1 : -1, p = m.px, r1 = szeneRauschen(rng, 8), r2 = szeneRauschen(rng, 6)
  m.baender(0, .6, ['h1', 'h2', 'h3'], szeneWelle(rng, .7), .02)
  m.scheibe(su, sv, .085, 's1')
  const b1 = szeneWelle(rng, .6)
  m.huegel(u => .44 - .07 * b1(u) - .14 * szeneStufe(u, sp(.1)), 'fern')
  /* Wasserfall vom fernen Hang */
  const wu = sp(szeneZahl(rng, .1, .17)), wb = .035
  m.kasten(wu - wb, .36, wu + wb, .76, (x, y) => S >= 32 && (x < .25 || (x > .6 && x < .8)) ? 'fern' : 'wasser')
  m.huegel(u => .56 - .16 * (r1(u, .2) - .3) + (Math.abs(u - wu) < .07 ? .12 : 0), (u, t) => t < .035 ? 'fern' : 'g3')
  /* Pyramide */
  const n = S < 20 ? 3 : S < 64 ? 4 : 5, o = .3, un = .84, sh = (un - o) / n
  for (let i = n - 1; i >= 0; i--) {
    const b = .15 + .25 * (i + 1) / n, v = o + i * sh
    m.kasten(tu - b, v, tu + b, v + sh, (x, y) => (seite > 0 ? x < .2 : x > .8) ? 's3' : y * sh < Math.max(p, .022) ? 's1' : 's2')
  }
  /* Tempelhaus */
  m.kasten(tu - .12, o - .13, tu + .12, o, (x, y) => (seite > 0 ? x < .2 : x > .8) ? 's3' : 's2')
  m.kasten(tu - .15, o - .17, tu + .15, o - .12, 's1')
  if (S >= 24) { m.kasten(tu - .09, o - .22, tu + .09, o - .17, 's2'); m.kasten(tu - .09, o - .22, tu + .09, o - .205, 's1') }
  m.kasten(tu - .05, o - .09, tu + .05, o, 'tor')
  m.fest(() => m.kasten(tu - .02, o - .045, tu + .02, o, 'feuer'))
  /* Treppe */
  const tb = .065, sd = Math.max(p, .018)
  m.flaeche((u, v) => Math.abs(u - tu) < tb ? (S >= 30 && Math.abs(u - tu) > tb - Math.max(p, .016) ? 's3' : Math.floor((v - o) / sd) % 2 ? 's2' : 's1') : '', o, un)
  if (S >= 28) for (const s of [-1, 1]) { const u = tu + s * .12; m.kasten(u - .02, o + sh - .035, u + .02, o + sh, 's3'); m.fest(() => m.kasten(u - .014, o + sh - .07, u + .014, o + sh - .035, 'feuer')) }
  /* Ranken über den Stufen */
  if (S >= 20) m.flaeche((u, v) => Math.abs(u - tu) > tb && Math.abs(u - tu) < .42 && r2(u, v) > .76 && v > .36 && /^s/.test(m.farbe(u, v)) ? (v % .1 < .05 ? 'g2' : 'g3') : '', .3, un)
  /* Gebüsch und Blätter im Vordergrund */
  const vb = u => .84 - .1 * (r1(u, .7) - .4) - .06 * Math.abs(u - tu)
  m.huegel(vb, (u, t) => { const q = r2(u, t * 2); return t < .03 ? 'g1' : q > .55 ? 'g2' : t > .1 ? 'g4' : 'g3' })
  for (const [u, v, h, ng] of S < 20 ? [[.04, .9, .5, .12]] : [[-.02, .92, .44, .12], [1, .95, .56, -.1]]) m.palme(sp(u), v, h * szeneZahl(rng, .9, 1.1), ng * (links ? 1 : -1), 'g4', 'g3', 'g2', seite)
  if (S >= 24) for (let i = 0; i < 4 + S / 24; i++) {
    const u = rng(), v = 1.02, L = szeneZahl(rng, .12, .2)
    for (const a of [-2.5, -1.95, -1.3, -.7]) { const x = u + Math.cos(a) * L, y = v + Math.sin(a) * L; m.strich(u, v, x, y, .03, a * seite > -1.6 * seite ? 'g1' : 'g2') }
  }
  /* Papageien */
  if (S >= 32) for (let i = 0; i < 2; i++) { const u = sp(szeneZahl(rng, .12, .36)), v = szeneZahl(rng, .1, .3), r = .035; m.vieleck([[u - r * 1.3, v - r * .9], [u, v + r * .2], [u + r * 1.3, v - r * .9], [u + r * .3, v + r * .8], [u - r * .3, v + r * .8]], i ? 'feuer' : 'tor') }
  return m.fertig()
}

/* Leuchtender Pilzwald bei Nacht */
function szenePilzwald(S, rng) {
  const m = szeneMaler(S, szeneWahl(rng, [
    { n1: '#2c7c94', n2: '#1a5478', n3: '#123458', n4: '#0a1a38', a1: '#ffd0e8', a2: '#ff5ca8', a3: '#b82c8c', b1: '#d0fff0', b2: '#3ce8d0', b3: '#1a98a8', st: '#f4e8d8', stD: '#9c8cb0', moos: '#2c9c5c', moosD: '#12503c', },
    { n1: '#8c4cb0', n2: '#5c2c90', n3: '#381a68', n4: '#1a0c3c', a1: '#fff0b0', a2: '#ffa82e', a3: '#d85a2c', b1: '#d8f0ff', b2: '#5cb8ff', b3: '#3460d0', st: '#f0dcf0', stD: '#9c78b8', moos: '#3c8c8c', moosD: '#1a4060', },
    { n1: '#4ca06c', n2: '#246c58', n3: '#124048', n4: '#082028', a1: '#ffe4d0', a2: '#ff5a3c', a3: '#b02c3c', b1: '#f4ffc0', b2: '#b8e83c', b3: '#5ca03c', st: '#fff4d8', stD: '#a89c84', moos: '#4c9c3c', moosD: '#1a5034', },
  ]))
  const p = m.px, lu = szeneZahl(rng, .35, .65), bw = szeneWelle(rng, .8)
  m.flaeche((u, v) => { const d = Math.hypot((u - lu) * 1.1, (v - .5) * .95); return d < .22 ? 'n1' : d < .38 ? 'n2' : d < .56 ? 'n3' : 'n4' })
  /* Dunkle Stämme hinten */
  for (let i = 0; i < (S < 20 ? 3 : 6); i++) { const k = S < 20 ? 3 : 6, u = (i + szeneZahl(rng, .1, .9)) / k, b = szeneZahl(rng, .025, .05); if (Math.abs(u - lu) > .08) m.kasten(u - b, 0, u + b, .8, Math.abs(u - lu) < .3 ? 'n3' : 'n4') }
  const bo = u => .82 - .03 * bw(u)
  m.huegel(bo, (u, t) => t < .04 ? 'moos' : 'moosD')
  /* Pilz: Fuß, Hut mit Lichtkante oben, Lamellen unten */
  const pilz = (u, v, h, r, art, neig) => {
    const [c1, c2, c3] = art ? ['a1', 'a2', 'a3'] : ['b1', 'b2', 'b3'], hu = u + neig, hv = v - h, seite = hu < lu ? 1 : -1, b = Math.max(p / 2, r * .15), rh = r * (h > r * 2.2 ? .8 : .66)
    m.vieleck([[hu - b, hv], [hu + b, hv], [u + b * 1.5, v], [u - b * 1.5, v]], (x, y) => { const q = x - (u + neig * (v - y) / h); return q * seite > -b * .3 ? 'st' : 'stD' })
    if (b * S < 1) m.strich(hu, hv, u, v, 0, 'st')
    if (r * S > 5) m.oval(hu, hv, r * .84, r * .17, c3)
    m.flaeche((x, y) => {
      const q = (x - hu) / r, w = (y - hv) / rh
      if (w > .05 || q * q + w * w > 1) return ''
      const d = Math.hypot(q - seite * .3, w + .45)
      return d < .36 && r * S > 2.5 ? c1 : w > -.24 && r * S > 3.5 ? c3 : Math.hypot(q - seite * .22, w + .2) > .98 ? c3 : c2
    }, hv - rh, hv + .03)
    if (r * S > 5) for (const [x, y, k] of [[-.5, -.42, .13], [.02, -.72, .12], [.56, -.4, .12], [-.14, -.34, .1]]) m.oval(hu + x * r, hv + y * rh, k * r, k * rh, c1)
    if (r * S > 9) for (const o of [-.5, -.25, .25, .5]) m.kasten(hu + o * r - .004, hv + r * .02, hu + o * r + .004, hv + r * .12, c2)
  }
  const gl = rng() < .5, sp = u => gl ? u : 1 - u, a0 = rng() < .5
  if (S >= 24) for (let i = 0, k = S < 40 ? 2 : 4; i < k; i++) pilz((i + szeneZahl(rng, .3, .7)) / k, .8, szeneZahl(rng, .1, .18), szeneZahl(rng, .045, .07), rng() < .5, 0)
  if (S >= 20) pilz(sp(.8), .86, szeneZahl(rng, .34, .42), .16, !a0, sp(.02) - sp(0))
  pilz(sp(S < 20 ? .44 : .36), .9, szeneZahl(rng, .44, .52), S < 20 ? .36 : .27, a0, (rng() - .5) * .08)
  if (S >= 16) pilz(sp(.64), .93, szeneZahl(rng, .14, .2), .1, !a0, 0)
  if (S >= 24) pilz(sp(.1), .95, szeneZahl(rng, .15, .22), .085, !a0, 0)
  /* Fenster im Stiel des großen Pilzes */
  if (S >= 80 && rng() < .6) { const u = sp(.36); m.fest(() => { for (const v of [.6, .7]) m.kasten(u - .012, v, u + .012, v + .03, 'n4') }) }
  const gr = szeneRauschen(rng, 9)
  m.huegel(u => .93 - .05 * gr(u, .5), (u, t) => t < .025 ? 'moos' : 'moosD')
  for (let i = 0; i < 2 + S / 5; i++) { const u = rng(), v = szeneZahl(rng, .1, .84); if (/^n/.test(m.farbe(u, v))) m.punkt(u, v, 'b1') }
  return m.fertig()
}

/* Lavendelreihen laufen auf ein Landhaus zu */
function szeneLavendel(S, rng) {
  const m = szeneMaler(S, szeneWahl(rng, [
    { h1: '#ff7c5c', h2: '#ffa860', h3: '#ffd88c', berg: '#b0608c', berg2: '#7c4484', l1: '#d8a0ff', l2: '#9c5ce0', l3: '#6430a8', erde: '#3c1c60', haus: '#ffdca0', hausD: '#b87878', dach: '#d04c34', zyp: '#1f5048', zypH: '#4c8c54' },
    { h1: '#3ca0f0', h2: '#84ccf8', h3: '#d8f0f8', berg: '#84a8d8', berg2: '#5c84b0', l1: '#c8a8ff', l2: '#8c68e8', l3: '#5840b0', erde: '#8c9c48', haus: '#fff0cc', hausD: '#c8a48c', dach: '#e0603c', zyp: '#1f5c44', zypH: '#50a04c' },
    { h1: '#402078', h2: '#9040a0', h3: '#f08088', berg: '#6c3c94', berg2: '#482870', l1: '#ff98d8', l2: '#c850c0', l3: '#7c2c98', erde: '#341458', haus: '#ffd8c4', hausD: '#885c94', dach: '#b83c5c', zyp: '#182c54', zypH: '#2f5c78' },
  ]))
  const links = rng() < .5, sp = u => links ? u : 1 - u, hz = .46, fu = sp(szeneZahl(rng, .3, .46)), su = sp(szeneZahl(rng, .16, .3)), sv = szeneZahl(rng, .2, .32), seite = -1 * (links ? 1 : -1), p = m.px
  m.baender(0, hz, ['h1', 'h2', 'h3'], szeneWelle(rng, .6), .02)
  m.scheibe(su, sv, S < 20 ? .12 : .095, 'haus')
  const b1 = szeneWelle(rng, .6), b2 = szeneWelle(rng, .9)
  m.huegel(u => .36 - .05 * b1(u), 'berg', hz)
  m.huegel(u => .42 - .03 * b2(u), 'berg2', hz)
  /* Reihen: jede Reihe ein Wulst mit heller Sonnenseite, dunkler Schattenseite und Gasse */
  const n = S < 20 ? 3.4 : S < 40 ? 5 : 7, br = 2.1 / n, vers = rng() * .6
  m.flaeche((u, v) => {
    const t = (v - hz) / (1 - hz) + .035, q = (u - fu) / t / br + vers, k = ((q % 1) + 1) % 1, o = links ? k : 1 - k
    if (t < .09) return 'l2'
    return o < .36 ? 'l1' : o < .66 ? 'l2' : o < .84 ? 'l3' : t < .2 ? 'l3' : 'erde'
  }, hz)
  if (S >= 40) { /* Blütenähren brechen die hellen Kanten */
    const ra = szeneRauschen(rng, 22)
    m.flaeche((u, v) => { const c = m.farbe(u, v); return v > .62 && ra(u, v) > .7 ? (c === 'l1' ? 'l2' : c === 'l2' ? 'l1' : '') : '' }, .62)
  }
  /* Haus: Giebel zur Sonne hell, Langseite im Schatten */
  const hu = sp(szeneZahl(rng, .68, .76)), hb = S < 20 ? .15 : .12, hv = .5, hh = .1
  m.kasten(hu - hb, hv - hh, hu + hb, hv, (x) => (links ? x > .42 : x < .58) ? 'hausD' : 'haus')
  const g0 = links ? hu - hb : hu + hb, g1 = links ? hu - hb * .16 : hu + hb * .16, gm = (g0 + g1) / 2, g2 = links ? hu + hb : hu - hb
  m.vieleck([[gm, hv - hh - .07], [g2, hv - hh - .07], [g2 + (links ? .015 : -.015), hv - hh + .004], [g1, hv - hh + .004]], 'dach')
  m.vieleck([[g0, hv - hh + .004], [gm, hv - hh - .07], [g1, hv - hh + .004]], 'haus')
  if (S >= 24) { m.fest(() => { m.kasten(gm - .012, hv - .05, gm + .012, hv, 'erde'); for (const x of [.3, .65]) m.kasten(g1 + (g2 - g1) * x - .012, hv - .07, g1 + (g2 - g1) * x + .012, hv - .04, 'haus') }); m.kasten(g1 + (g2 - g1) * .7 - .014, hv - hh - .11, g1 + (g2 - g1) * .7 + .014, hv - hh - .05, 'hausD') }
  /* Zypressen */
  const zy = (u, v, h) => { m.oval(u, v - h * .5, Math.max(p * .6, h * .15), h * .52, (a, b) => a * seite > .1 && h * S > 6 ? 'zypH' : 'zyp'); m.vieleck([[u, v - h * 1.12], [u + h * .11, v - h * .6], [u - h * .11, v - h * .6]], (x) => (x - u) * seite > .01 && h * S > 6 ? 'zypH' : 'zyp') }
  const zl = S < 20 ? [[.94, .24]] : [[.93, .24], [.86, .17], [.56, .2]]
  for (const [u, h] of zl) zy(sp(u + (rng() - .5) * .02), .5, h * szeneZahl(rng, .9, 1.2))
  if (rng() < .5 && S >= 24) { const u = sp(.05); m.strich(u, .36, u, .5, .02, 'erde'); m.krone(u, .33, .1, 'zypH', 'zypH', 'zyp', links ? 1 : -1, rng) }
  /* Schmetterlinge oder Bienen vorn */
  if (S >= 64) for (let i = 0; i < 3; i++) { const u = szeneZahl(rng, .1, .9), v = szeneZahl(rng, .58, .76), r = .018; m.fest(() => { m.kreis(u - r, v, r, 'h3'); m.kreis(u + r, v - r * .5, r, 'h3') }) }
  return m.fertig()
}

/* Hafen mit bunten Häusern und Segelbooten */
function szeneHafen(S, rng) {
  const m = szeneMaler(S, szeneWahl(rng, [
    { h1: '#3cb4f0', h2: '#a0e0f8', wolke: '#ffffff', r: '#ff5040', g: '#ffc42e', b: '#2c74d8', t: '#1fb09c', dach: '#8c3444', licht: '#fff6c8', rumpf: '#24305c', holz: '#8c5030', w1: '#2090c8', w2: '#146498', w3: '#8ce8f0' },
    { h1: '#f0586c', h2: '#ffb868', wolke: '#ffe8b0', r: '#e03c5c', g: '#ffd24c', b: '#5c4cc0', t: '#f0886c', dach: '#64205c', licht: '#fffbd0', rumpf: '#301844', holz: '#7c3848', w1: '#a03c84', w2: '#5c2878', w3: '#ffc078' },
    { h1: '#141c5c', h2: '#3c3c9c', wolke: '#5c60c0', r: '#e0485c', g: '#e8a83c', b: '#3c8ce0', t: '#24a08c', dach: '#2c1848', licht: '#ffe878', rumpf: '#0c0c2c', holz: '#744058', w1: '#1c2c78', w2: '#101848', w3: '#6ca0f0' },
  ]))
  const wl = .56, p = m.px, w = szeneWelle(rng, .6), seite = rng() < .5 ? 1 : -1
  m.baender(0, wl, ['h1', 'h1', 'h2'], w, .03)
  if (S >= 20) m.wolke(szeneZahl(rng, .15, .85), szeneZahl(rng, .12, .2), .36, 'wolke', '', rng)
  /* Häuserzeile */
  const farb = ['r', 'g', 'b', 't', 'licht']; let u = szeneZahl(rng, -.08, 0), last = '', i = 0
  while (u < 1) {
    const b = Math.max(S < 20 ? 3 * p : 0, szeneZahl(rng, .13, .18)), h = szeneZahl(rng, .15, .26), o = wl - h; let c
    do c = szeneWahl(rng, farb); while (c === last); last = c
    m.kasten(u, o, u + b, wl, c)
    const mi = Math.round((u + b / 2) * S) / S
    if (rng() < .6) m.vieleck([[mi, o - .09], [u + b, o], [u, o]], 'dach'); else { m.kasten(u, o - .04, u + b, o, 'dach') }
    const f = Math.max(p, .024)
    if (S >= 20) m.fest(() => { for (let v = o + .035; v < wl - .05; v += f * 2.4) for (const s of [-1, 1]) m.kasten(u + b / 2 + s * b * .22 - f / 2, v, u + b / 2 + s * b * .22 + f / 2, v + f * 1.1, c === 'licht' ? 'b' : rng() < .75 ? 'licht' : 'rumpf') })
    u += b; i++
  }
  m.kasten(0, wl - Math.max(p, .022), 1, wl, 'dach')
  m.spiegel(wl, { h1: 'w1', h2: 'w1', wolke: 'w1', dach: 'w2', kai: 'w2', rumpf: 'w2', r: 'r', g: 'g', b: 'w2', t: 't', licht: 'w3' }, { hub: .014, stauch: 1.7 })
  /* Wellenstreifen unterbrechen das Spiegelbild */
  m.flaeche((x, v) => { const d = v - wl, q = Math.floor(d / Math.max(p, .024)); return d > .04 && (q % 3 === 0 || d > .24) ? (q % 4 === 1 && d > .26 ? 'w2' : 'w1') : '' }, wl)
  /* Boote */
  const boot = (x, v, g, s1, s2, dir) => {
    const q = (a, b) => [x + a * g * dir, v + b * g]
    m.flaeche((a, b) => { const d = b - v; const o = (a - x) / g * dir; return d >= 0 && d < .3 * g && Math.abs(o + .02) < .46 - d / g * .9 && Math.floor(d / Math.max(p, .02)) % 2 === 0 ? 'w2' : '' }, v, v + .3 * g)
    m.vieleck([q(.03, -1.02), q(.03, -.2), q(-.42, -.2)], s1)
    m.vieleck([q(.09, -.9), q(.09, -.2), q(.42, -.2)], s2)
    if (g * S > 12) m.vieleck([q(.03, -.56), q(.03, -.42), q(-.3, -.42), q(-.22, -.56)], s2)
    m.strich(...q(.055, -1.1), ...q(.055, -.12), .018, 'holz')
    m.vieleck([q(-.48, -.15), q(.56, -.15), q(.4, .04), q(-.38, .04)], 'rumpf')
    m.vieleck([q(-.48, -.15), q(.56, -.15), q(.52, -.1), q(-.47, -.1)], 'holz')
    if (g * S > 8) m.vieleck([q(.06, -1.16), q(.06, -1.05), q(-.12, -1.1)], 'r')
  }
  const wahl = [['licht', 'r'], ['r', 'licht'], ['g', 'licht'], ['licht', 'b']], d1 = rng() < .5 ? 1 : -1
  if (S >= 20) boot(.5 + seite * szeneZahl(rng, .24, .3), .72, .3, ...szeneWahl(rng, wahl), -d1)
  if (S >= 40) boot(.5 + seite * szeneZahl(rng, -.02, .06), .66, .17, ...szeneWahl(rng, wahl), d1)
  boot(S < 20 ? .48 : .5 - seite * szeneZahl(rng, .17, .24), .9, S < 20 ? .66 : .56, ...szeneWahl(rng, wahl), d1)
  for (let k = 0; k < S / 9; k++) { const x = rng(), v = szeneZahl(rng, .78, .99), l = szeneZahl(rng, .05, .1); if (/^w[12]/.test(m.farbe(x, v)) && /^w[12]/.test(m.farbe(x + l, v))) m.kasten(x, v, x + l, v + .012, 'w3') }
  if (S >= 64) for (let k = 0; k < 3; k++) { const x = rng(), v = szeneZahl(rng, .05, .2), r = .025; m.strich(x - r, v - r * .6, x, v, 0, 'rumpf'); m.strich(x, v, x + r, v - r * .6, 0, 'rumpf') }
  return m.fertig()
}

/* Märchenschloss auf dem Hügel */
function szeneSchloss(S, rng) {
  const m = szeneMaler(S, szeneWahl(rng, [
    { h1: '#3c9cf0', h2: '#80ccf8', h3: '#d0f0f8', wolke: '#ffffff', berg: '#88b4dc', s1: '#fff4e0', s2: '#d8b8b0', s3: '#9c7c98', dach: '#e0485c', dachD: '#98284c', tor: '#4c2c44', g1: '#84c83c', g2: '#3c9448', g3: '#1f5c48', },
    { h1: '#4c2890', h2: '#c04c9c', h3: '#ffa078', wolke: '#ffc8a0', berg: '#8c4898', s1: '#ffe0c0', s2: '#d08c94', s3: '#7c4880', dach: '#4c5cd0', dachD: '#2c2c88', tor: '#ffd24c', g1: '#6c9c58', g2: '#386458', g3: '#1f3858', },
    { h1: '#0c1448', h2: '#1f2c80', h3: '#4c50b0', wolke: '#3c48a0', berg: '#2c3480', s1: '#b8c4f0', s2: '#7c84c8', s3: '#484c90', dach: '#9c4cd0', dachD: '#542488', tor: '#ffd03c', g1: '#2c7c80', g2: '#184c64', g3: '#0c2840', },
  ]))
  const links = rng() < .5, sp = u => links ? u : 1 - u, su = sp(szeneZahl(rng, .14, .24)), sv = szeneZahl(rng, .16, .26), seite = su < .5 ? -1 : 1, cu = sp(szeneZahl(rng, .52, .58)), p = m.px
  m.baender(0, .7, ['h1', 'h2', 'h3'], szeneWelle(rng, .6), .03)
  m.scheibe(su, sv, S < 20 ? .11 : .09, 's1')
  if (S >= 20) { m.wolke(sp(szeneZahl(rng, .1, .2)), szeneZahl(rng, .4, .48), .3, 'wolke', '', rng); m.wolke(sp(szeneZahl(rng, .86, .96)), szeneZahl(rng, .2, .34), .26, 'wolke', '', rng) }
  const b1 = szeneWelle(rng, .8)
  m.huegel(u => .58 - .07 * b1(u), 'berg', .9)
  const hell = (x, r) => (seite > 0 ? x > r : x < 1 - r)
  const fh = Math.max(p * 2, .05), fb = Math.max(p, .02)
  const turm = (u, b, o, un, dh, fahne) => {
    m.kasten(u - b / 2, o, u + b / 2, un, x => hell(x, .62) ? 's1' : hell(x, .26) ? 's2' : 's3')
    const k = Math.round((u - b / 2) * S) / S, e = Math.max(k + p, Math.round((u + b / 2) * S) / S), mi = (k + e) / 2, ue = Math.max(p * .6, b * .14)
    m.vieleck([[mi, o - dh], [e + ue, o + p * .4], [k - ue, o + p * .4]], x => (x - mi) * seite > -.001 ? 'dach' : 'dachD')
    if (S >= 20 && b * S >= 3) m.fest(() => m.kasten(mi - fb / 2, o + .05, mi - fb / 2 + fb, o + .05 + fh * .8, 'tor'))
    if (fahne && S >= 32) { m.strich(mi, o - dh - .07, mi, o - dh, 0, 's3'); m.vieleck([[mi + p / 2, o - dh - .08], [mi + p / 2 - seite * .075, o - dh - .055], [mi + p / 2, o - dh - .03]], 'dach') }
  }
  const un = .7, variante = rng(), q = szeneZahl(rng, .95, 1.08)
  /* Hinten: höchster Turm, dann Hauptbau, dann Mauer mit Tor */
  turm(cu + (variante < .5 ? -.05 : .05), .1 * q, .3, un, .2, true)
  turm(cu + (variante < .5 ? .1 : -.1), .075, .36, un, .14, false)
  if (S >= 20) turm(cu + (variante < .5 ? -.17 : .17), .07, .42, un, .13, true)
  m.kasten(cu - .17, .46, cu + .17, un, x => hell(x, .3) ? 's2' : 's3')
  m.vieleck([[cu - .12, .385], [cu + .12, .385], [cu + .19, .47], [cu - .19, .47]], x => (x - cu) * seite > 0 ? 'dach' : 'dachD')
  if (S >= 24) m.fest(() => { for (const o of [-.1, -.035, .035, .1]) m.kasten(cu + o - fb / 2, .5, cu + o + fb / 2, .5 + fh * .7, 'tor') })
  for (const s of [-1, 1]) turm(cu + s * .25, S < 20 ? .12 : .095, .5, .77, .14, s > 0)
  m.kasten(cu - .24, .6, cu + .24, .77, x => hell(x, .2) ? 's1' : 's2')
  const zi = Math.max(p, .028)
  for (let x = cu - .2, k = 0; x < cu + .2; x += zi, k++) if (k % 2 === 0) m.kasten(x, .6 - zi * .8, x + zi, .6, 's1')
  m.vieleck([[cu - .05, .78], [cu - .05, .69], [cu, .645], [cu + .05, .69], [cu + .05, .78]], S >= 20 ? 'dachD' : 'tor')
  if (S >= 20) m.vieleck([[cu - .03, .78], [cu - .03, .7], [cu, .67], [cu + .03, .7], [cu + .03, .78]], 'tor')
  /* Hügel und gewundener Weg */
  const g = szeneWelle(rng, .6), hue = u => .755 + .16 * Math.min(1, ((u - cu) / .5) ** 2) - .008 * g(u)
  m.huegel(hue, (u, t) => { const s = (u - cu) * seite; return t > .17 ? 'g3' : t < .035 || s > .12 ? 'g1' : 'g2' })
  const am = szeneZahl(rng, .1, .2) * (rng() < .5 ? 1 : -1)
  m.flaeche((u, v) => { const t = (v - .77) / .23, x = cu + Math.sin(t * 3.6) * am * (.4 + t); return Math.abs(u - x) < .025 + t * .05 ? 's2' : '' }, .77)
  const bz = S < 20 ? 2 : 7
  for (let i = 0; i < bz; i++) { const s = i % 2 ? 1 : -1, u = cu + s * szeneZahl(rng, .3, .58), v = hue(u) + szeneZahl(rng, .04, .13); if (S >= 24) m.tanne(u, v, szeneZahl(rng, .13, .2), 'g3', 'g2', seite); else m.tanne(u, v, .2, 'g3') }
  return m.fertig()
}

/* Gewitter über dem Land: Wolkenturm, Blitz, letzter heller Streifen am Horizont */
function szeneGewitter(S, rng) {
  const m = szeneMaler(S, szeneWahl(rng, [
    { c1: '#2c2858', c2: '#48427c', c3: '#7468a8', c4: '#b0a0d8', r1: '#584c90', hell: '#ffc85c', hell2: '#ff8c5c', blitz: '#fffbd0', hof: '#d8a8ff', f1: '#d8a83c', f2: '#8c7434', f3: '#3c4034', dunkel: '#1a1430', haus: '#d85c4c' },
    { c1: '#10303c', c2: '#1f505c', c3: '#3c808c', c4: '#84bcb8', r1: '#2c6470', hell: '#e8f48c', hell2: '#8cd0a0', blitz: '#ffffff', hof: '#9cf0ff', f1: '#7cb83c', f2: '#3c803c', f3: '#1a4834', dunkel: '#081c24', haus: '#f0804c' },
    { c1: '#3c1844', c2: '#64285c', c3: '#a04070', c4: '#e88490', r1: '#7c3464', hell: '#ffe06c', hell2: '#ffa04c', blitz: '#fff8e0', hof: '#ffb0d8', f1: '#c87848', f2: '#844848', f3: '#40283c', dunkel: '#200c28', haus: '#f0d0a0' },
  ]))
  const hz = .74, p = m.px, n1 = szeneRauschen(rng, 5), n2 = szeneRauschen(rng, 10), links = rng() < .5, sp = u => links ? u : 1 - u, bu = sp(szeneZahl(rng, .3, .46))
  const sg = links ? 1 : -1, ba = .43, wm = sp(.46)
  m.baender(0, hz, ['r1', 'r1', 'r1', 'hell2', 'hell'], szeneWelle(rng, .6), .02)
  /* Regenschleier unter der Wolke, schräg vom Wind */
  const ru = sp(szeneZahl(rng, .66, .74)), rb = szeneZahl(rng, .12, .17), rs = Math.max(p * 1.01, .026)
  m.flaeche((u, v) => { const q = u - ru + (v - .5) * .3 * sg; return Math.abs(q) < rb && (S < 40 || ((Math.floor(q / rs) % 2) + 2) % 2 === 0) ? 'c2' : '' }, .4, hz)
  /* Wolkenturm aus Ballen: oben auf der Lichtseite hell, flache dunkle Unterseite, am Blitz erhellt */
  const bl = [[0, .2, .2], [-.2, .28, .16], [.2, .26, .17], [-.36, .36, .13], [.38, .35, .14], [.08, .1, .14], [-.1, .13, .12]].map(([x, y, r]) => [wm + x * sg + (rng() - .5) * .06, y + (rng() - .5) * .05, r * szeneZahl(rng, .88, 1.12)])
  const lage = (u, v, dx, dy, k) => bl.some(([x, y, r]) => Math.hypot(u - x - dx * r, v - y - dy * r) < r * k), un = szeneWelle(rng, 1)
  m.flaeche((u, v) => {
    const q = (n2(u, v) - .5) * .05, b = ba + .02 * un(u)
    if (v > b || !(lage(u + q, v + q, 0, 0, 1) || (v > ba - .09 && Math.abs(u - wm) < .52))) return ''
    if (v > b - .07 || n1(u, v) * .1 + v > b - .03) return Math.abs(u - bu) < .09 - (b - v) && v > b - .05 ? 'c4' : 'c1'
    return lage(u + q, v + q, -.28 * sg, -.34, .62) ? 'c4' : lage(u + q, v + q, -.16 * sg, -.2, .84) ? 'c3' : 'c2'
  }, 0, hz)
  /* Feld mit Furchen, Lichtfleck unter dem Blitz */
  const fe = szeneWelle(rng, .6)
  m.huegel(u => hz - .012 * fe(u), (u, t) => { const d = Math.hypot(u - bu, (t - .02) * 2); return d < .2 ? 'f1' : t < .06 ? 'f2' : Math.abs(((u - .5) / (t + .12) * .9 + 20) % 1 - .5) < .22 && t < .2 ? 'f2' : 'f3' })
  /* Blitz */
  const z = [[bu + .03, .39]]; let x = bu + .03
  const n = S < 20 ? 3 : 5
  for (let i = 1; i <= n; i++) { x += (i % 2 ? -1 : 1) * szeneZahl(rng, .05, .11); z.push([i === n ? bu : x, .39 + (hz + .01 - .39) * i / n]) }
  if (S >= 64) for (let i = 0; i < n; i++) m.strich(...z[i], ...z[i + 1], .06, 'hof')
  const ast = (q, s, l) => { const a = [q[0] + s * l * .6, q[1] + l * .5], b = [a[0] + s * l * .15, a[1] + l * .55]; m.strich(...q, ...a, .016, 'blitz'); m.strich(...a, ...b, .012, 'blitz') }
  for (let i = 0; i < n; i++) m.strich(...z[i], ...z[i + 1], S < 40 ? 0 : .03, 'blitz')
  if (S >= 64) { ast(z[1], -1, .13); ast(z[2], 1, .15) }
  /* Einzelner Baum oder Gehöft als Schattenriss */
  const tu = sp(szeneZahl(rng, .1, .17))
  if (rng() < .5) {
    m.strich(tu, .84, tu, .68, .03, 'dunkel')
    m.krone(tu, .62, S < 20 ? .14 : .12, 'f3', 'dunkel', 'dunkel', bu > tu ? 1 : -1, rng)
  } else {
    m.kasten(tu - .09, .72, tu + .09, .82, a => (bu > tu ? a > .5 : a < .5) ? 'haus' : 'dunkel')
    m.vieleck([[tu, .62], [tu + .12, .725], [tu - .12, .725]], a => (a - tu) * (bu > tu ? 1 : -1) > 0 ? 'f3' : 'dunkel')
    if (S >= 20) m.fest(() => m.kasten(tu - .015, .75, tu + .015, .78, 'hell'))
  }
  if (S >= 24) { const v0 = .93; for (let i = 0; i < 6; i++) { const u = (i + .5) / 6; m.kasten(u - .012, v0 - .07, u + .012, 1, 'dunkel') } m.strich(0, v0 - .04, 1, v0 - .04, .014, 'dunkel') }
  return m.fertig()
}

/* Schlafender Drache auf seinem Schatz */
function szeneDrache(S, rng) {
  const m = szeneMaler(S, szeneWahl(rng, [
    { n1: '#140c28', n2: '#2c1c4c', n3: '#4c3474', d1: '#8cf05c', d2: '#2fb04c', d3: '#14704c', bauch: '#f4e89c', fl: '#1f8c5c', g1: '#fff4a0', g2: '#ffc42c', g3: '#d07c1f', rot: '#ff3c5c', blau: '#3cc8ff', horn: '#f8f0e0' },
    { n1: '#0c1428', n2: '#1a2c50', n3: '#2c5078', d1: '#ffa05c', d2: '#e83c34', d3: '#982440', bauch: '#ffdc8c', fl: '#b82c44', g1: '#fff4a0', g2: '#ffc42c', g3: '#c8741f', rot: '#4cf0a0', blau: '#58a8ff', horn: '#fff4e0' },
    { n1: '#1c0c18', n2: '#402030', n3: '#703c40', d1: '#a0d8ff', d2: '#4c80f0', d3: '#3044a8', bauch: '#e0e8ff', fl: '#3c5cc8', g1: '#fff4a0', g2: '#ffc42c', g3: '#d0701f', rot: '#ff4c6c', blau: '#3ce8c0', horn: '#fff0d0' },
  ]))
  const links = rng() < .5, sp = u => links ? u : 1 - u, r1 = szeneRauschen(rng, 6), p = m.px, nl = links ? 1 : -1
  /* Höhle: Licht fällt von oben durch einen Spalt */
  const lu = sp(szeneZahl(rng, .3, .5))
  m.flaeche((u, v) => { const d = Math.abs(u - lu - (v - .2) * .1) / (.16 + v * .34), q = r1(u, v) * .3; return d + q < .85 && v < .8 ? 'n3' : d + q < 1.5 ? 'n2' : 'n1' })
  for (let i = 0; i < (S < 20 ? 4 : 8); i++) { const k = S < 20 ? 4 : 8, u = (i + szeneZahl(rng, .2, .8)) / k, b = szeneZahl(rng, .04, .07), h = szeneZahl(rng, .07, .2) * (1 + Math.abs(u - .5)); m.vieleck([[u - b, -.01], [u + b, -.01], [u, h]], 'n1') }
  /* Goldberg */
  const gb = u => .74 - .07 * Math.sin(u * 3.14) - .02 * r1(u, .5)
  const r2 = szeneRauschen(rng, 12)
  m.huegel(gb, (u, t) => r2(u, t * 2) + t * .6 > .72 ? 'g3' : r2(u, t * 2) < .3 && t < .16 ? 'g1' : 'g2')
  /* Schwanz, Flügel, Leib */
  const P = l => l.map(([a, b, c]) => [sp(a), b, c])
  m.schlauch(P([[.72, .62, .1], [.9, .66, .07], [.95, .78, .05], [.84, .87, .038], [.68, .9, .026], [.56, .88, .014]]), 'd3', 'd2', nl * -.1, -.25, .72)
  const fh = szeneZahl(rng, .1, .17)
  m.vieleck(P(S < 20 ? [[.62, .5], [.7, .2], [1, .12], [.98, .5]] : [[.5, .5], [.58, fh + .03], [.66, fh], [.95, .22], [.9, .36], [.94, .48], [.82, .46], [.76, .58]]), (u, v) => { const a = links ? u : 1 - u; return S >= 24 && (Math.abs((a - .66) * (.48 - fh) - (v - fh) * .22) < .006 || Math.abs((a - .66) * (.36 - fh) - (v - fh) * .24) < .006) ? 'd3' : 'fl' })
  if (S >= 20) m.strich(sp(.5), .52, sp(.6), fh + .01, .034, 'd2'); if (S >= 20) m.strich(sp(.6), fh + .01, sp(.95), .22, .022, 'd2')
  m.oval(sp(.6), .6, .25, .17, (a, b) => b < -.45 && a * nl < .5 ? 'd1' : b > .5 || a * nl > .75 ? 'd3' : 'd2')
  /* Hals und Kopf */
  const wach = rng() < .5 || S < 20, kv = wach ? szeneZahl(rng, .25, .29) : szeneZahl(rng, .56, .6), ku = wach ? .15 : 0
  if (wach) {
    m.schlauch(P([[.52, .62, .13], [.43, .5, .095], [.41, .38, .075], [.38, .27, .07]]), 'd2', 'bauch', nl * -.5, .2, .5)
    m.schlauch(P([[.58, .5, .05], [.5, .43, .035], [.47, .33, .028]]), 'd1')
  } else {
    m.schlauch(P([[.5, .6, .12], [.36, .46, .085], [.27, .42, .07], [.2, .5, .065]]), 'd2', 'bauch', nl * -.35, .5, .5)
    m.schlauch(P([[.46, .5, .05], [.36, .41, .035], [.28, .37, .03]]), 'd1')
  }
  m.vieleck(P([[.3, kv - .1], [.17, kv - .12], [.02, kv + .01], [.02, kv + .08], [.14, kv + .09], [.28, kv + .07]].map(q => [q[0] + ku, q[1]])), (u, v) => v < kv - .035 ? 'd1' : 'd2')
  if (S >= 20) m.strich(sp(.03 + ku), kv + .05, sp(.17 + ku), kv + .045, 0, 'd3')
  m.vieleck(P([[.24, kv - .09], [.3, kv - .1], [.43, kv - .2], [.3, kv - .16]].map(q => [q[0] + ku, q[1]])), 'horn')
  m.fest(() => {
    if (S >= 24) m.kasten(sp(.155 + ku) - .018, kv - .05, sp(.155 + ku) + .018, kv - .05 + Math.max(p, .014), 'n1'); else m.punkt(sp(.17 + ku), kv - .03, 'n1')
  })
  if (S >= 32) m.punkt(sp(.045 + ku), kv + .015, 'n1')
  /* Rückenzacken */
  if (S >= 24) for (const [a, b] of wach ? [[.53, .36], [.58, .46], [.9, .6], [.985, .7]] : [[.34, .385], [.43, .45], [.9, .6], [.985, .7]]) { const u = sp(a); m.vieleck([[u - .025, b + .015], [u + .025, b + .015], [u + nl * .015, b - .05]], 'bauch') }
  /* Tatze und Gold davor */
  m.schlauch(P([[.47, .68, .06], [.4, .76, .045], [.32, .78, .035]]), 'd2', 'd1', 0, -.4, .5)
  const gv = u => .83 - .02 * Math.sin(u * 9) + .05 * Math.abs(u - .5)
  m.huegel(u => gv(u) + (Math.abs(u - sp(.75)) < .2 ? .1 : 0), (u, t) => r2(u, t * 3) + t > .78 ? 'g3' : r2(u, t * 3) < .32 ? 'g1' : 'g2')
  /* Edelsteine, Kelch und Truhe */
  for (let i = 0; i < (S < 20 ? 2 : 4 + S / 16); i++) { const u = (i + szeneZahl(rng, .2, .8)) / (S < 20 ? 2 : 4 + S / 16), v = szeneZahl(rng, .87, .97), r = Math.max(p * .7, szeneZahl(rng, .02, .03)), c = i % 2 ? 'rot' : 'blau'; m.fest(() => m.vieleck([[u, v - r], [u + r, v], [u, v + r], [u - r, v]], c)); if (r * S > 1.8) m.punkt(u - r * .3, v - r * .3, 'horn') }
  if (S >= 28) { const u = sp(szeneZahl(rng, .9, .94)), v = .99; m.kasten(u - .08, v - .11, u + .08, v + .02, 'g3'); m.kasten(u - .08, v - .11, u + .08, v - .085, 'n2'); m.kasten(u - .018, v - .1, u + .018, v - .05, 'g1'); m.flaeche((a, b) => ((a - u) / .085) ** 2 + ((b - v + .11) / .06) ** 2 < 1 && b < v - .11 ? 'g3' : '', v - .2, v - .11) }
  return m.fertig()
}

/* Blick von oben in einen Koi-Teich */
function szeneKoi(S, rng) {
  const m = szeneMaler(S, szeneWahl(rng, [
    { w1: '#3cc8c8', w2: '#1f9cb0', w3: '#147490', tief: '#0c4c70', k1: '#ffffff', k2: '#d8dcec', o1: '#ff6a24', o2: '#d03c24', gelb: '#ffc42c', b1: '#8cd84c', b2: '#48a848', b3: '#1f6c4c', bl1: '#ffc0dc', bl2: '#ff6ca8', },
    { w1: '#5c84e8', w2: '#3c5cc8', w3: '#2c3c98', tief: '#1a2464', k1: '#ffffff', k2: '#d0d0f0', o1: '#ff5040', o2: '#b82c4c', gelb: '#ffcc3c', b1: '#6cd89c', b2: '#2ca088', b3: '#1a5c70', bl1: '#fff0c0', bl2: '#ffb04c', },
    { w1: '#4c9c6c', w2: '#2f7860', w3: '#1f5854', tief: '#123844', k1: '#fff8f0', k2: '#e0d4c8', o1: '#ff8420', o2: '#d8482c', gelb: '#ffe04c', b1: '#c0e048', b2: '#74b03c', b3: '#3c7838', bl1: '#ffd8f0', bl2: '#f070c0', },
  ]))
  const r1 = szeneRauschen(rng, 4), p = m.px, sl = S >= 16
  m.flaeche((u, v) => { const q = r1(u, v); return q > .68 ? 'w1' : q > .36 ? 'w2' : 'w3' })
  /* Ringe auf dem Wasser */
  if (S >= 24) for (let i = 0; i < 2; i++) { const u = rng(), v = rng(), r = szeneZahl(rng, .1, .16); m.flaeche((x, y) => { const d = Math.hypot(x - u, y - v); return Math.abs(d - r) < Math.max(p * .55, .008) || (S >= 40 && Math.abs(d - r * .5) < Math.max(p * .55, .008)) ? 'w1' : '' }) }
  /* Koi entlang einer gebogenen Mittellinie, g ist die Länge */
  const koi = (cu, cv, w, g, bieg, art) => {
    const L = []
    let a = w - bieg / 2, x = 0, y = 0
    for (let i = 0; i <= 20; i++) { L.push([x, y, a]); a += bieg / 20; x -= Math.cos(a) * g / 20; y -= Math.sin(a) * g / 20 }
    const mx = L[10][0], my = L[10][1], br = t => g * (S < 20 ? .2 : .155) * (t < .25 ? .62 + .38 * Math.sin(t / .25 * 1.57) : Math.max(.16, 1 - ((t - .25) / .75) ** 1.4 * .9)), at = (t, q) => { const [X, Y, A] = L[Math.round(Math.max(0, Math.min(1, t)) * 20)]; return [cu + X - mx - Math.sin(A) * q, cv + Y - my + Math.cos(A) * q, A] }
    const [grund, rand, fleck] = [['k1', 'k2', 'o1'], ['o1', 'o2', 'k1'], ['gelb', 'o1', 'k1'], ['k1', 'k2', 'tief']][art]
    const n = Math.ceil(g * S * 1.6)
    const rumpf = (c, dx, dy, k) => { for (let i = 0; i <= n; i++) { const t = i / n, q = at(t * .86, 0); m.kreis(q[0] + dx, q[1] + dy, br(t) * k, c) } }
    const flosse = (c, dx, dy) => {
      const e = at(.84, 0), A = L[17][2], f = (l, o) => [e[0] + dx - Math.cos(A + o) * l, e[1] + dy - Math.sin(A + o) * l]
      m.vieleck([[e[0] + dx, e[1] + dy], f(g * .3, .5), f(g * .17, 0), f(g * .3, -.5)], c)
      if (g * S > 9) for (const s of [-1, 1]) { const b = at(.27, s * br(.27) * .7), B = L[6][2], h = (l, o) => [b[0] + dx - Math.cos(B + s * o) * l, b[1] + dy - Math.sin(B + s * o) * l]; m.vieleck([[b[0] + dx, b[1] + dy], h(g * .24, -1.15), h(g * .2, -.45)], c) }
    }
    /* Schatten auf dem Grund, Licht von links oben */
    if (sl) { const d = Math.max(p, g * .09); flosse('tief', d, d); rumpf('tief', d, d, 1) }
    flosse(rand, 0, 0)
    rumpf(rand, 0, 0, 1)
    if (g * S > 7) { const d = Math.min(p, g * .03); rumpf(grund, -d, -d, .8) } else rumpf(grund, 0, 0, 1)
    const fl = [[.08, .55, 0], [.38, .75, .25], [.66, .7, -.15]]
    for (const [t, k, o] of fl) { if (g * S < 7 && t < .1) continue; const q = at(t + .05 * rng(), o * br(t)); const c = fleck === 'k1' && t < .1 ? rand : fleck, e = at(t + .09, (o + .3 * (rng() - .5)) * br(t)); m.kreis(q[0], q[1], br(t) * k, c); if (t > .1) m.kreis(e[0], e[1], br(t) * k * szeneZahl(rng, .55, .85), c) }
    if (g * S > 11) for (const s of [-1, 1]) { const q = at(.045, s * br(.05) * .72); m.punkt(q[0], q[1], 'tief') }
  }
  const w0 = rng() * 6.28, dreh = rng() < .5 ? 1 : -1, a0 = Math.floor(rng() * 3)
  if (S < 20) koi(.5, .5, szeneWahl(rng, [.8, -.8, 2.3, -2.3]), .86, dreh * .6, a0)
  else {
    const k = S < 40 ? 2 : rng() < .5 ? 2 : 3, g = k === 2 ? .52 : .43, r = k === 2 ? .21 : .26
    for (let i = 0; i < k; i++) { const a = w0 + i * 6.283 / k; koi(.5 + Math.cos(a) * r, .5 + Math.sin(a) * r, a + dreh * 1.57, g * szeneZahl(rng, .92, 1.06), dreh * (k === 2 ? 1.5 : 1.3), (a0 + i) % 4) }
  }
  /* Seerosenblätter am Rand, schwimmen über den Fischen */
  const blatt = (u, v, r, bl) => {
    const a = rng() * 6.28
    if (sl) m.kreis(u + .02, v + .02, r, 'tief')
    m.kreis(u, v, r, (x, y) => { const t = Math.abs(((Math.atan2(y, x) - a + 9.42) % 6.283) - 3.14), d = Math.hypot(x, y); if (r * S > 3 && t < .3 && d > .15) return sl ? 'tief' : ''; return d > .84 && r * S > 5 ? 'b3' : x + y < -.2 ? 'b1' : 'b2' })
    if (bl && r * S > 4) { for (let i = 0; i < 6; i++) { const q = i * 1.047; m.kreis(u + Math.cos(q) * r * .3, v + Math.sin(q) * r * .3, r * .22, 'bl2') } m.kreis(u, v, r * .3, 'bl1'); m.kreis(u, v, r * .12, 'gelb') }
  }
  const ec = [[.1, .12], [.9, .88], [.9, .1], [.1, .9]], st = Math.floor(rng() * 4), nB = S < 20 ? 2 : 3
  for (let i = 0; i < nB; i++) { const [u, v] = ec[(st + i) % 4], r = szeneZahl(rng, .12, .17); blatt(u + (rng() - .5) * .06, v + (rng() - .5) * .06, r, i !== 1); if (S >= 28) blatt(u + (u < .5 ? .2 : -.2), v + (rng() - .5) * .06, r * .5, false); if (S >= 28 && i !== 1) blatt(u + (rng() - .5) * .06, v + (v < .5 ? .21 : -.21), r * .6, false) }
  return m.fertig()
}

/* Dampfzug auf einem Viadukt */
function szeneViadukt(S, rng) {
  const m = szeneMaler(S, szeneWahl(rng, [
    { h1: '#5c3c9c', h2: '#d05c94', h3: '#ff9c6c', h4: '#ffd88c', b1: '#a05c9c', b2: '#6c4084', w1: '#3c6c54', w2: '#24484c', st: '#e8a880', stH: '#ffd8a8', stD: '#7c4464', zug: '#201438', rot: '#e0344c', dampf: '#ffe8d8', },
    { h1: '#2c94e0', h2: '#6cc0f0', h3: '#b0e4f4', h4: '#ecf8e8', b1: '#7cb0c8', b2: '#4c88a0', w1: '#64b04c', w2: '#2c783c', st: '#c8b098', stH: '#f4e4c4', stD: '#806c74', zug: '#24283c', rot: '#d8342c', dampf: '#ffffff', },
    { h1: '#0e7c8c', h2: '#3cb4a4', h3: '#a8e0a0', h4: '#fff4a8', b1: '#4c9c94', b2: '#2c706c', w1: '#e08c2c', w2: '#a8482c', st: '#b898a0', stH: '#f0d0c0', stD: '#64506c', zug: '#1c1c34', rot: '#1f6cc0', dampf: '#fffdf0', },
  ]))
  const dir = rng() < .5 ? 1 : -1, p = m.px, su = .5 + dir * szeneZahl(rng, .32, .39), sv = szeneZahl(rng, .17, .28), gl = S < 20 ? .58 : .54
  m.baender(0, .7, ['h1', 'h2', 'h3', 'h4'], szeneWelle(rng, .6), .03)
  m.scheibe(su, sv, .095, 'h4')
  const w1 = szeneWelle(rng, .7), w2 = szeneWelle(rng, 1)
  m.huegel(u => .5 - .12 * w1(u), 'b1')
  m.huegel(u => .68 - .06 * w2(u), 'b2')
  const seite = su > .5 ? 1 : -1
  /* Talboden mit Fluss, Bäume an den Hängen */
  const tal = u => .9 - .22 * (2 * Math.abs(u - .5)) ** 2.2
  m.huegel(tal, (u, t) => t < .05 ? 'w1' : 'w2')
  const fm = v => .5 + Math.sin(v * 14) * .05
  m.flaeche((u, v) => v > tal(u) + .005 && Math.abs(u - fm(v)) < .05 + (v - .88) * .9 ? ((v * S | 0) % 3 === 0 && S >= 32 ? 'h4' : 'h3') : '', .88)
  /* Viadukt: Pfeiler mit Rundbögen, Lichtseite zur Sonne */
  const n = S < 20 ? 3 : S < 40 ? 4 : szeneWahl(rng, [4, 5]), b = 1 / n, pf = S < 20 ? .09 : .065, vers = szeneWahl(rng, [0, .5]) * b, dick = Math.max(p * 2, .075)
  m.flaeche((u, v) => {
    if (v < gl) return ''
    const q = ((u + vers) % b + b) % b, mi = q - b / 2, r = b / 2 - pf / 2, o = gl + dick + r * 1.05
    const frei = Math.abs(mi) < r && (v > o || (mi / r) ** 2 + ((v - o) / (r * 1.05)) ** 2 < 1)
    if (frei || v > tal(u) + .03) return ''
    if (v < gl + Math.max(p, .022)) return 'stH'
    const k = mi < 0 ? mi + b / 2 : mi - b / 2 /* Lage im Pfeiler */
    if (v > gl + dick * .8 && Math.abs(k) <= pf / 2 && k * seite < -pf * .1) return 'stD'
    return S >= 32 && v < gl + Math.max(p * 2, .04) && v > gl + p * 1.5 ? 'stD' : 'st'
  }, gl)
  for (let i = 0; i < (S < 20 ? 2 : 9); i++) { const s = i % 2 ? 1 : -1, u = .5 + s * szeneZahl(rng, .3, .5); m.tanne(u, tal(u) + szeneZahl(rng, .05, .14), szeneZahl(rng, .1, .17), 'w2', 'w1', seite) }
  /* Zug: Lok vorn, Wagen dahinter */
  const lo = .5 + dir * szeneZahl(rng, .02, .14), k = S < 20 ? 1.5 : 1.15, X = a => lo + dir * a * k, bx = (a0, v0, a1, v1, c) => m.kasten(Math.min(X(a0), X(a1)), gl - v0 * k, Math.max(X(a0), X(a1)), gl - v1 * k, c)
  for (let i = 0, a = -.14; i < 6 && X(a) > -.3 && X(a) < 1.3; i++, a -= .2) {
    bx(a, .095, a - .18, .018, i % 2 ? 'stH' : 'rot')
    bx(a + .004, .11, a - .184, .09, 'zug')
    if (S >= 20) m.fest(() => { for (const o of [.03, .08, .13]) bx(a - o + .012, .075, a - o - .016, .05, i % 2 ? 'zug' : 'h4') })
    bx(a + .03, .035, a, .018, 'zug')
    bx(a - .01, .02, a - .17, 0, 'zug')
  }
  bx(-.11, .13, -.02, .018, 'rot'); bx(-.12, .145, -.01, .122, 'zug')
  if (S >= 20) m.fest(() => bx(-.08, .105, -.045, .07, 'h4'))
  bx(-.02, .09, .12, .018, 'zug'); bx(.13, .085, .115, .02, 'rot')
  bx(.07, .145, .1, .085, 'zug'); if (S >= 24) { bx(.02, .11, .045, .085, 'stH'); bx(-.02, .065, .115, .05, 'rot') }
  bx(-.11, .022, .15, 0, 'zug')
  /* Dampf zieht nach hinten und wird größer */
  const dz = S < 20 ? 3 : 8, dj = Array.from({ length: dz }, () => [rng() - .5, szeneZahl(rng, .8, 1.25)])
  for (const c of S < 20 ? ['dampf'] : ['h4', 'dampf']) for (let i = 0; i < dz; i++) { const t = i / (dz - 1), u = X(.085 - t * .5), v = gl - .19 * k - t ** .7 * .2 + dj[i][0] * .05 * t, r = Math.max((.022 + t * .06) * dj[i][1], S < 20 ? p : 0); m.kreis(u, c === 'dampf' && S >= 20 ? v - r * .22 : v, c === 'dampf' && S >= 20 ? r * .84 : r, c) }
  return m.fertig()
}

/* Himmelslaternen über einem See */
function szeneLaternen(S, rng) {
  const m = szeneMaler(S, szeneWahl(rng, [
    { h1: '#141858', h2: '#2c3090', h3: '#6448b8', h4: '#d068b8', b1: '#3a2c80', b2: '#140f3c', l1: '#fff4b0', l2: '#ffb83c', l3: '#f0702c', l4: '#a83c38', w1: '#4a3a98', w2: '#262464', gl: '#e08c4c', stern: '#a8b4ff' },
    { h1: '#06304a', h2: '#0c5c70', h3: '#1c9a88', h4: '#80dca0', b1: '#0a3c48', b2: '#04181f', l1: '#fff8c0', l2: '#ffcc3c', l3: '#ff8038', l4: '#b0442c', w1: '#14707c', w2: '#0c4454', gl: '#e0a050', stern: '#b0f0e0' },
    { h1: '#240c3c', h2: '#541a5c', h3: '#a02c64', h4: '#f0645c', b1: '#48184c', b2: '#1c0828', l1: '#fff0c8', l2: '#ffd04c', l3: '#ff9040', l4: '#c04c50', w1: '#8c2c6c', w2: '#501a58', gl: '#ffa468', stern: '#ffc0d8' },
  ]))
  const wl = .74, p = m.px, w1 = szeneWelle(rng, .7), w2 = szeneWelle(rng, 1), links = rng() < .5, sp = u => links ? u : 1 - u
  m.baender(0, wl, ['h1', 'h1', 'h2', 'h3', 'h4'], szeneWelle(rng, .5), .03)
  m.sterne(rng, S < 20 ? 2 : 2 + S / 6, .45, 'stern')
  m.huegel(u => .62 - .09 * w1(u), 'b1', wl)
  m.huegel(u => .7 - .05 * w2(u) - .05 * szeneStufe(u, sp(.9)), 'b2', wl)
  /* Laterne: Papierhülle, unten die Flamme, nach oben dunkler */
  const lat = (u, v, r) => {
    const x = Math.round(u * S) / S + (Math.round(r * S * 1.5) % 2 ? p / 2 : 0), h = r * 1.25
    if (r * S < 1.6) { m.fest(() => m.kasten(x - p / 2, v - p, x + p / 2, v + p, 'l2')); return }
    m.flaeche((a, b) => {
      const t = (b - v + h) / (2 * h), br = r * S < 5 ? (t * 2 * h * S < 1 ? r * .6 : r) : r * (t < .22 ? .68 + .32 * Math.sin(t / .22 * 1.57) : 1 - .3 * (t - .22) / .78)
      if (t < 0 || t > 1 || Math.abs(a - x) > br) return ''
      if (t > .9 && r * S > 4) return 'l4'
      const q = t - ((a - x) / r) ** 2 * .22
      return q > .58 ? 'l1' : q > .3 ? 'l2' : q > .06 || r * S < 5 ? 'l3' : 'l4'
    }, v - h - p, v + h + p)
  }
  const gr = S < 20 ? [[.3, .34, .2], [.76, .22, .13]] : [[.3 + rng() * .05, szeneZahl(rng, .32, .38), szeneZahl(rng, .125, .15)], [.72 + rng() * .08, szeneZahl(rng, .15, .24), .085], [.6 + rng() * .08, szeneZahl(rng, .46, .52), .065], [.07 + rng() * .03, szeneZahl(rng, .08, .14), .055], [.48 + rng() * .05, szeneZahl(rng, .1, .16), .045], [.88 + rng() * .06, szeneZahl(rng, .42, .5), .05]]
  const kl = S < 20 ? 2 : 6 + S / 12
  for (let i = 0; i < kl; i++) { const u = rng(), v = szeneZahl(rng, .06, .6), r = szeneZahl(rng, .012, .032); if (gr.every(q => Math.hypot(sp(q[0]) - u, q[1] - v) > q[2] * 1.5 + r)) { lat(u, v, r); gr.push([sp(u), v, r]) } }
  for (const [u, v, r] of gr.slice(0, S < 20 ? 2 : 6)) lat(sp(u), v, r)
  m.spiegel(wl, { h1: 'w2', h2: 'w2', h3: 'w1', h4: 'h3', b1: 'w1', b2: 'w2', stern: 'w2', l1: 'l2', l2: 'gl', l3: 'gl', l4: 'l4' }, { hub: .014, stauch: 2.6, licht: ['l1', 'l2'], zug: .014 })
  if (S >= 20) m.flaeche((u, v) => { const q = Math.floor((v - wl) / Math.max(p, .02)); return q % 3 === 2 ? (v < .86 ? 'w1' : 'w2') : '' }, wl + .02)
  /* Steg mit zwei Zuschauern */
  const su = sp(.84)
  m.kasten(Math.min(su - .14, su + .14), .86, su < .5 ? su + .14 : 1, .89, 'b2'); if (su < .5) m.kasten(0, .86, su, .89, 'b2')
  if (S >= 20) {
    for (const o of [-.1, .02, .12]) m.kasten(su + o - .01, .88, su + o + .01, .97, 'b2')
    for (const [o, h] of [[-.045, .12], [.035, .085]]) { m.kasten(su + o - .02, .86 - h * .62, su + o + .02, .865, 'b2'); m.kreis(su + o, .86 - h * .82, .021, 'b2') }
  } else m.kasten(su - .04, .74, su + .04, .88, 'b2')
  return m.fertig()
}

/* Winziges Boot über einem riesigen Wal: halb über, halb unter Wasser */
function szeneWal(S, rng) {
  const m = szeneMaler(S, szeneWahl(rng, [
    { h1: '#ff8c7c', h2: '#ffc07c', h3: '#ffe8a8', sonne: '#fffbe0', w0: '#8cf0e8', w1: '#2cb4c8', w2: '#1a7cac', w3: '#145088', w4: '#0e2c5c', wal: '#3c5c98', walH: '#7ca4d8', walD: '#1c2c60', bauch: '#e4ecf4', boot: '#d83c3c', },
    { h1: '#2c1c68', h2: '#6c3c9c', h3: '#d0709c', sonne: '#fff0c0', w0: '#a0a8ff', w1: '#4c5cd0', w2: '#343ca0', w3: '#242870', w4: '#141444', wal: '#4c8cb0', walH: '#8cd8d8', walD: '#1f3c74', bauch: '#f0f0d8', boot: '#ff9c2c', },
    { h1: '#4cb8f0', h2: '#98dcf8', h3: '#e0f8f0', sonne: '#fff4a0', w0: '#c8fff0', w1: '#3cd0b0', w2: '#1f9c98', w3: '#14687c', w4: '#0c3c58', wal: '#54548c', walH: '#9c98d0', walD: '#282450', bauch: '#f4ecec', boot: '#f0542c', },
  ]))
  const links = rng() < .5, sp = u => links ? u : 1 - u, ol = szeneWelle(rng, 1.1), wl = u => .29 + .012 * ol(u), p = m.px, nl = links ? 1 : -1, tief = szeneZahl(rng, .58, .64), su = sp(szeneZahl(rng, .7, .86)), P = l => l.map(([a, b, c]) => [sp(a), b, c])
  m.baender(0, .32, ['h1', 'h2', 'h3'])
  m.scheibe(su, .17, .08, 'sonne')
  if (S >= 24) m.wolke(sp(szeneZahl(rng, .12, .2)), szeneZahl(rng, .12, .17), .24, 'h3', '', rng)
  const st = [-.25, .02, .3].map(o => [su + o * .8, szeneZahl(rng, .035, .06), -nl * .35])
  m.huegel(wl, (u, t) => {
    if (t < Math.max(p, .02)) return 'w0'
    let i = Math.min(3, Math.floor(t / .71 * 4.2))
    if (S >= 20 && i > 0 && t < .5 && st.some(([x, b, k]) => Math.abs(u - x - k * t) < b * (1 - t))) i--
    return 'w' + (i + 1)
  })
  /* Wal: Rücken vom Oberlicht hell, Bauch geriffelt */
  const au = szeneZahl(rng, -.06, .06)
  const leib = P([[.1, tief + .01, .07], [.2, tief, .135], [.36, tief, .165], [.52, tief - .005 + au * .3, .13], [.68, tief - .03 + au, .07], [.8, tief - .09 + au, .035], [.88, tief - .14 + au, .024]])
  m.schlauch(leib, 'wal')
  m.schlauch(P([[.14, tief - .08, .02], [.3, tief - .125, .03], [.46, tief - .105 + au * .25, .025], [.62, tief - .065 + au * .8, .014]]), 'walH')
  m.flaeche((u, v) => {
    const a = links ? u : 1 - u, c = m.farbe(u, v)
    if (c !== 'wal' || a > .5) return ''
    const o = tief + .045 + (a > .3 ? (a - .3) * .25 : 0)
    return v < o ? '' : S >= 28 && Math.floor((v - o) / Math.max(p, .018)) % 2 ? 'walH' : 'bauch'
  })
  const fl = (c, d) => m.vieleck(P([[.85, tief - .12 + au], [.86, tief - .27 + au], [.92, tief - .22 + au], [.99, tief - .19 + au], [.93, tief - .13 + au]]), c)
  fl('walD')
  m.vieleck(P([[.3, tief + .08], [.4, tief + .07], [.5, tief + .24], [.4, tief + .19]]), 'walD')
  if (S >= 16) m.vieleck(P([[.5, tief - .11 + au * .3], [.6, tief - .16 + au * .5], [.6, tief - .08 + au * .5]]), 'walD')
  m.punkt(sp(.19), tief + .005, 'walD'); if (S >= 48) { m.kasten(sp(.19) - .012, tief, sp(.19) + .012, tief + .02, 'walD'); m.punkt(sp(.19) - .008, tief, 'bauch') }
  if (S >= 20) m.strich(sp(.06), tief + .035, sp(.2), tief + .05, .014, 'walD')
  /* Boot auf der Oberfläche */
  const bu = sp(szeneZahl(rng, .3, .46)), bv = wl(bu) + .012, g = S < 20 ? 1.2 : 1
  m.vieleck([[bu - .07 * g, bv - .035 * g], [bu + .08 * g, bv - .035 * g], [bu + .05 * g, bv + .012], [bu - .05 * g, bv + .012]], 'boot')
  m.strich(bu, bv - .17 * g, bu, bv - .035 * g, 0, 'walD')
  m.vieleck([[bu + nl * p * .6, bv - .165 * g], [bu + nl * p * .6, bv - .05 * g], [bu + nl * .085 * g, bv - .05 * g]], 'bauch')
  /* Blasen, Fische, Grund */
  for (let i = 0; i < S / 12; i++) { const u = rng(), v = szeneZahl(rng, .42, .9); if (/^w[1-4]/.test(m.farbe(u, v))) m.punkt(u, v, 'w0') }
  if (S >= 24) for (let i = 0; i < 3; i++) szeneFisch(m, sp(.72 + i * .08 + rng() * .03), .78 + (i % 2) * .07, .026, -nl, 'boot', 'walD')
  const gr = szeneRauschen(rng, 6)
  m.huegel(u => .97 - .07 * gr(u, .4) - .07 * szeneStufe(u, sp(.95)), 'walD')
  return m.fertig()
}

const PIXAKU_SZENEN = [
  { id: 'regenstadt', name: 'Regenstadt', gen: szeneRegenstadt },
  { id: 'garten', name: 'Teichgarten', gen: szeneGarten },
  { id: 'wrack', name: 'Schiffswrack', gen: szeneWrack },
  { id: 'quallen', name: 'Leuchtquallen', gen: szeneQuallen },
  { id: 'wal', name: 'Boot und Wal', gen: szeneWal },
  { id: 'koi', name: 'Koi-Teich', gen: szeneKoi },
  { id: 'hafen', name: 'Segelhafen', gen: szeneHafen },
  { id: 'canyon', name: 'Canyon', gen: szeneCanyon },
  { id: 'oase', name: 'Oase', gen: szeneOase },
  { id: 'windmuehle', name: 'Windmühle', gen: szeneWindmuehle },
  { id: 'lavendel', name: 'Lavendelfeld', gen: szeneLavendel },
  { id: 'herbstwald', name: 'Herbstwald', gen: szeneHerbstwald },
  { id: 'winterdorf', name: 'Winterdorf', gen: szeneWinterdorf },
  { id: 'viadukt', name: 'Viadukt', gen: szeneViadukt },
  { id: 'schloss', name: 'Schloss', gen: szeneSchloss },
  { id: 'laternen', name: 'Himmelslaternen', gen: szeneLaternen },
  { id: 'gewitter', name: 'Gewitter', gen: szeneGewitter },
  { id: 'tempel', name: 'Dschungeltempel', gen: szeneTempel },
  { id: 'pilzwald', name: 'Pilzwald', gen: szenePilzwald },
  { id: 'drache', name: 'Drachenhort', gen: szeneDrache },
  { id: 'galaxie', name: 'Galaxie', gen: szeneGalaxie },
  { id: 'mondblick', name: 'Mondblick', gen: szeneMondblick },
  { id: 'raumstation', name: 'Raumstation', gen: szeneRaumstation },
]
if (typeof module !== 'undefined') module.exports = { PIXAKU_SZENEN }
