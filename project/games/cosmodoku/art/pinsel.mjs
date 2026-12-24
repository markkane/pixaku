/* Zeichenwerkzeug für die Illustrationen: Pinselstriche mit wechselnder Breite, gestreute Körnung, Kugeln in echter Projektion,
   Berge mit Lichtflanken, Wolken, Leuchten. Alles liefert SVG-Text aus weichen Kurven, ohne Filter und ohne Fremdbibliothek,
   damit das Buch die Bilder in jeder Größe scharf druckt. */

/* ---------- Zahlen, Zufall, Rauschen ---------- */
export const F = n => String(Math.round(n * 10) / 10)
export const rnd = seed => {
  let a = seed >>> 0
  return () => {
    a = a + 0x6D2B79F5 | 0
    let t = Math.imul(a ^ a >>> 15, 1 | a)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}
export const lerp = (a, b, t) => a + (b - a) * t
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const weich = (a, b, v) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const gitter = (x, y, s) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 2147483647) | 0
  h = Math.imul(h ^ h >>> 13, 1274126177)
  return ((h ^ h >>> 16) >>> 0) / 4294967296
}
/* Wertrauschen 0..1 */
export const noise = (x, y = 0, s = 1) => {
  const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v)
  return lerp(lerp(gitter(xi, yi, s), gitter(xi + 1, yi, s), a), lerp(gitter(xi, yi + 1, s), gitter(xi + 1, yi + 1, s), a), b)
}
export const fbm = (x, y = 0, s = 1, o = 4) => {
  let v = 0, a = .5, n = 0
  for (let i = 0; i < o; i++) {
    v += a * noise(x, y, s + i * 17)
    n += a
    x *= 2.03
    y *= 2.03
    a *= .5
  }
  return v / n
}

/* ---------- Farbe ---------- */
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
export const mix = (a, b, t) => {
  const p = rgb(a), q = rgb(b)
  return '#' + p.map((v, i) => Math.round(lerp(v, q[i], clamp(t))).toString(16).padStart(2, '0')).join('')
}
/* Farbe auf einer Rampe aus mehreren Farben, t 0..1 */
export const rampe = (cs, t) => {
  const k = clamp(t) * (cs.length - 1), i = Math.min(cs.length - 2, Math.floor(k))
  return mix(cs[i], cs[i + 1], k - i)
}

/* ---------- Ebenen und Definitionen ---------- */
let defs = [], vor = 'a', zahl = 0
export const neueEbene = name => {
  defs = []
  vor = name
  zahl = 0
}
export const holeDefs = () => defs.length ? '<defs>' + defs.join('') + '</defs>' : ''
const id = () => vor + (zahl++).toString(36)
const stopps = st => st.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a == null ? '' : ` stop-opacity="${a}"`}/>`).join('')
/* Linearer Verlauf von (x0,y0) nach (x1,y1), Stopps [Lage, Farbe, Deckkraft] */
export const verlauf = (x0, y0, x1, y1, ...st) => {
  const i = id()
  defs.push(`<linearGradient id="${i}" gradientUnits="userSpaceOnUse" x1="${F(x0)}" y1="${F(y0)}" x2="${F(x1)}" y2="${F(y1)}">${stopps(st)}</linearGradient>`)
  return `url(#${i})`
}
export const kreisverlauf = (x, y, r, ...st) => {
  const i = id()
  defs.push(`<radialGradient id="${i}" gradientUnits="userSpaceOnUse" cx="${F(x)}" cy="${F(y)}" r="${F(r)}">${stopps(st)}</radialGradient>`)
  return `url(#${i})`
}

/* ---------- Grundformen ---------- */
const attr = o => Object.entries(o || {}).map(([k, v]) => ` ${k}="${typeof v === 'number' ? Math.round(v * 1000) / 1000 : v}"`).join('')
export const P = (d, fill, o) => `<path d="${d}" fill="${fill}"${attr(o)}/>`
export const S = (d, stroke, w, o) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${F(w)}" stroke-linecap="round" stroke-linejoin="round"${attr(o)}/>`
export const K = (x, y, r, fill, o) => `<circle cx="${F(x)}" cy="${F(y)}" r="${F(r)}" fill="${fill}"${attr(o)}/>`
export const E = (x, y, rx, ry, fill, o) => `<ellipse cx="${F(x)}" cy="${F(y)}" rx="${F(rx)}" ry="${F(ry)}" fill="${fill}"${attr(o)}/>`
export const R = (x, y, w, h, fill, r = 0, o) => `<rect x="${F(x)}" y="${F(y)}" width="${F(w)}" height="${F(h)}"${r ? ` rx="${F(r)}"` : ''} fill="${fill}"${attr(o)}/>`
export const G = (t, ...k) => `<g transform="${t}">${k.flat(9).join('')}</g>`
export const Gr = (o, ...k) => `<g${attr(o)}>${k.flat(9).join('')}</g>`
export const beschnitten = (d, ...k) => {
  const i = id()
  defs.push(`<clipPath id="${i}"><path d="${d}"/></clipPath>`)
  return `<g clip-path="url(#${i})">${k.flat(9).join('')}</g>`
}
export const kreisPfad = (x, y, r, ry = r) => `M${F(x - r)} ${F(y)}a${F(r)} ${F(ry)} 0 1 0 ${F(2 * r)} 0a${F(r)} ${F(ry)} 0 1 0 ${F(-2 * r)} 0Z`
export const eckig = (pts, zu = true) => 'M' + pts.map(p => F(p[0]) + ' ' + F(p[1])).join('L') + (zu ? 'Z' : '')
/* Weiche Kurve durch alle Punkte */
export const kurve = (pts, zu = false, k = 1) => {
  const n = pts.length, at = i => zu ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]
  let d = `M${F(pts[0][0])} ${F(pts[0][1])}`
  for (let i = 0; i < (zu ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2), s = k / 6
    d += `C${F(b[0] + (c[0] - a[0]) * s)} ${F(b[1] + (c[1] - a[1]) * s)} ${F(c[0] - (e[0] - b[0]) * s)} ${F(c[1] - (e[1] - b[1]) * s)} ${F(c[0])} ${F(c[1])}`
  }
  return d + (zu ? 'Z' : '')
}
/* Pfad auf ganze Einheiten runden, für Formen, bei denen Zehntel nicht zu sehen sind */
export const grob = d => d.replace(/-?\d+\.\d/g, v => String(Math.round(+v)))
/* Punkte auf der weichen Kurve, m je Abschnitt */
export const abtasten = (pts, m = 6) => {
  const out = []
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], e = pts[Math.min(pts.length - 1, i + 2)]
    for (let j = 0; j < m; j++) {
      const t = j / m, t2 = t * t, t3 = t2 * t
      out.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * t3)))
    }
  }
  out.push(pts[pts.length - 1])
  return out
}
/* Pinselstrich: Breite läuft über die Liste w, Enden laufen spitz aus. Liefert den Umriss als Pfad. */
export const strich = (pts, w, o = {}) => {
  const s = o.roh ? pts : abtasten(pts, o.m || 4), n = s.length, L = [], Q = [], W = Array.isArray(w) ? w : [0, w, w * .8, 0]
  for (let i = 0; i < n; i++) {
    const a = s[Math.max(0, i - 1)], b = s[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1
    const k = i / (n - 1) * (W.length - 1), q = Math.min(W.length - 2, Math.floor(k)), h = lerp(W[q], W[q + 1], k - q) / 2
    L.push([s[i][0] - dy / d * h, s[i][1] + dx / d * h])
    Q.push([s[i][0] + dy / d * h, s[i][1] - dx / d * h])
  }
  return kurve(L) + 'L' + kurve(Q.reverse()).slice(1) + 'Z'
}

/* ---------- Licht und Körnung ---------- */
/* Weiches Leuchten, zum Rand hin schnell schwächer */
export const schein = (x, y, r, c, a = .6, ry) => {
  const g = kreisverlauf(x, y, r, [0, c, a], [.18, c, a * .62], [.42, c, a * .24], [.7, c, a * .07], [1, c, 0])
  return ry ? `<g transform="translate(${F(x)} ${F(y)}) scale(1 ${Math.round(ry / r * 1000) / 1000}) translate(${F(-x)} ${F(-y)})">${K(x, y, r, g)}</g>` : K(x, y, r, g)
}
/* Gestreute Punkte: dichte(x,y) 0..1 bestimmt, wo sie liegen. Drei Größen je Farbe, als sehr kurze Pfade. */
export const koernung = (seed, n, [x, y, w, h], dichte, c, [r0, r1] = [.6, 1.6], a = 1) => {
  const r = rnd(seed), B = [[], [], []]
  /* Ab einer gewissen Menge sieht man einzelne Punkte nicht mehr: ein Viertel weniger, dafür etwas größer */
  if (n > 1500) {
    n = Math.round(n * .72)
    r0 *= 1.1
    r1 *= 1.06
  }
  for (let i = 0; i < n; i++) {
    const px = x + r() * w, py = y + r() * h, q = r(), s = r()
    if (q < dichte(px, py)) B[s < .72 ? 0 : s < .95 ? 1 : 2].push([px, py])
  }
  return B.map((L, k) => {
    if (!L.length) return ''
    L.sort((p, q) => Math.floor(p[1] / 24) - Math.floor(q[1] / 24) || p[0] - q[0])
    let d = '', lx = 0, ly = 0
    for (const [px, py] of L) {
      const dx = Math.round((px - lx) * 10) / 10, dy = Math.round((py - ly) * 10) / 10
      d += `m${dx}${dy < 0 ? '' : ' '}${dy}h0`
      lx += dx
      ly += dy
    }
    return `<path d="${d.replace('m', 'M')}" fill="none" stroke="${c}" stroke-linecap="round" stroke-width="${F(2 * lerp(r0, r1, k / 2))}"${a < 1 ? ` opacity="${a}"` : ''}/>`
  }).join('')
}
/* Lichtkante: Form in Lichtfarbe, darüber dieselbe Form versetzt in Grundfarbe */
export const kante = (d, grund, licht, dx, dy, ...innen) => P(d, licht) + beschnitten(d, `<path d="${d}" transform="translate(${dx} ${dy})" fill="${grund}"/>`, ...innen)

/* ---------- Himmel ---------- */
/* Funkelstern mit eingezogenen Zacken */
export const funkel = (x, y, r, c, a = 1, dreh = 0) => {
  const q = .1, p = []
  for (let i = 0; i < 4; i++) p.push(`${i ? 'Q' + F(0) + ' 0 ' : 'M'}${F(Math.cos(i * Math.PI / 2) * r * (i % 2 ? 1 : .72))} ${F(Math.sin(i * Math.PI / 2) * r * (i % 2 ? 1 : .72))}`)
  return `<g transform="translate(${F(x)} ${F(y)})${dreh ? ` rotate(${dreh})` : ''}"${a < 1 ? ` opacity="${F(a * 10) / 10}"` : ''}><path d="${p.join('')}Q0 0 ${F(r * .72)} 0Z" fill="${c}"/><circle r="${F(r * q + .5)}" fill="#fff"/></g>`
}
/* Greller Stern: Lichthof, viele feine Strahlen, vier lange */
export const sonnenstern = (x, y, r, c = '#fff6dc') => schein(x, y, r * 1.15, c, .7) + Array.from({ length: 20 }, (_, i) => {
  const a = i * Math.PI / 10 + .08, l = r * (i % 5 === 0 ? 1.5 : i % 2 ? .42 : .7)
  return P(strich([[x, y], [x + Math.cos(a) * l * .5, y + Math.sin(a) * l * .5], [x + Math.cos(a) * l, y + Math.sin(a) * l]], [r * .07, r * .03, 0], { m: 2 }), c, { opacity: i % 5 ? .4 : .8 })
}).join('') + schein(x, y, r * .5, '#ffffff', .95) + K(x, y, r * .13, '#ffffff')
/* Sternenhimmel: feiner Staub in Schwaden, mittlere Sterne, wenige Funkelsterne. teil 0/1 trennt zwei Ebenen, die gegenläufig funkeln. */
export const sterne = (seed, [x, y, w, h], o = {}) => {
  const r = rnd(seed), d = o.dichte || (() => 1), cs = o.farben || ['#fff6de', '#ffe9b8', '#cfe3ff', '#ffc9a3'], out = []
  if (o.staub) out.push(koernung(seed + 5, o.staub, [x, y, w, h], (a, b) => d(a, b) * weich(.42, .78, fbm(a / 190, b / 130, seed)) ** 1.4, o.staubfarbe || '#dfe8ff', [.35, .95], o.staubdeckung || .8))
  const L = cs.map(() => [])
  for (let i = 0; i < (o.n || 90); i++) {
    const px = x + r() * w, py = y + r() * h, s = r(), c = Math.floor(r() * cs.length)
    if (r() > d(px, py)) continue
    if (s > .965) out.push(schein(px, py, 26, cs[c], .32) + funkel(px, py, 12 + r() * 13, cs[c]))
    else if (s > .9) out.push(funkel(px, py, 5 + r() * 5, cs[c], .95))
    else L[c].push([px, py, s])
  }
  L.forEach((q, c) => [1.1, 1.8, 2.7].forEach((g, k) => {
    const t = q.filter(p => k === 0 ? p[2] < .5 : k === 1 ? p[2] >= .5 && p[2] < .78 : p[2] >= .78)
    if (t.length) out.push(`<path d="${t.map(p => `M${F(p[0])} ${F(p[1])}h0`).join('')}" stroke="${cs[c]}" stroke-width="${F(g * 2)}" stroke-linecap="round" opacity="${[.75, .85, .95][k]}"/>`)
  }))
  return out.join('')
}
/* Schwung aus vielen Pinselstrichen entlang einer Leitlinie: wie ein nasser breiter Pinsel mit ausgefransten Enden.
   breite: Liste der Gesamtbreite, farben: Rampe quer zur Bahn */
export const schwung = (seed, bahn, breite, farben, o = {}) => {
  const r = rnd(seed), s = abtasten(bahn, 10), n = s.length, m = o.n || 26, out = [], a0 = o.a == null ? .9 : o.a
  const bei = t => {
    const k = clamp(t) * (breite.length - 1), i = Math.min(breite.length - 2, Math.floor(k))
    return lerp(breite[i], breite[i + 1], k - i)
  }
  const nx = s.map((_, i) => {
    const a = s[Math.max(0, i - 1)], b = s[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]
  })
  for (let j = 0; j < m; j++) {
    const v = o.mitte ? (r() + r()) / 2 : r(), von = r() * (o.start == null ? .55 : o.start), bis = Math.min(1, von + .28 + r() * (o.lang || .6)), pts = [], st = 9
    for (let k = 0; k <= st; k++) {
      const t = lerp(von, bis, k / st), i = Math.min(n - 1, Math.round(t * (n - 1))), q = (v - .5) * bei(t) + (noise(t * 5, j * .7, seed) - .5) * bei(t) * .16
      pts.push([s[i][0] + nx[i][0] * q, s[i][1] + nx[i][1] * q])
    }
    const w = lerp(.02, .15, r() ** 1.8) * bei((von + bis) / 2) * (o.dick || 1)
    out.push(P(strich(pts, [0, w * .55, w, w * .8, 0], { m: 2 }), rampe(farben, clamp(v + (r() - .5) * (o.streu == null ? .22 : o.streu))), a0 < 1 || o.hauch ? { opacity: Math.round(lerp(o.hauch || a0, a0, r()) * 100) / 100 } : null))
  }
  return out.join('')
}

/* ---------- Kugeln ---------- */
/* Orthographische Projektion: Breite und Länge in Grad, Achse um kipp zum Betrachter und um roll in der Bildebene geneigt */
export const kugel = (cx, cy, r, { kipp = 0, roll = 0, dreh = 0 } = {}) => {
  const k = kipp * Math.PI / 180, q = roll * Math.PI / 180
  return (la, lo) => {
    const a = la * Math.PI / 180, b = (lo + dreh) * Math.PI / 180, X = Math.cos(a) * Math.sin(b), Y = Math.sin(a), Z = Math.cos(a) * Math.cos(b)
    const y = Y * Math.cos(k) - Z * Math.sin(k), z = Y * Math.sin(k) + Z * Math.cos(k)
    return [cx + r * (X * Math.cos(q) + y * Math.sin(q)), cy - r * (y * Math.cos(q) - X * Math.sin(q)), z]
  }
}
/* Gasplanet: verwirbelte Bänder auf der Kugel. baender: [Breite oben, unten, Farbe]. licht: Richtung im Bild [x,y] */
export const gasplanet = (seed, cx, cy, r, o) => {
  const p = kugel(cx, cy, r, o), rr = rnd(seed), rand = kreisPfad(cx, cy, r), out = [K(cx, cy, r, o.grund)], stufe = o.stufe || 7.5, wirr = o.wirr == null ? 1 : o.wirr
  const lat = (la, lo) => la + wirr * ((fbm(lo / 26 + la * .13, la / 9, seed) - .5) * 9 + (noise(lo / 7, la / 4, seed + 3) - .5) * 2.6)
  for (const [a, b, c, al] of o.baender) {
    const X = [], Y = []
    for (let lo = -96; lo <= 96; lo += stufe) {
      X.push(p(lat(a, lo), lo - (o.dreh || 0)))
      Y.push(p(lat(b, lo), lo - (o.dreh || 0)))
    }
    out.push(P(kurve(X) + 'L' + kurve(Y.reverse()).slice(1) + 'Z', c, al ? { opacity: al } : null))
  }
  /* Feine Strömungsstriche */
  for (let i = 0; i < (o.striche || 60); i++) {
    const la = lerp(-74, 74, rr()), lo = lerp(-85, 60, rr()), l = 14 + rr() * 58, q = [], w = r * (.004 + rr() ** 2 * .022)
    for (let k = 0; k <= 6; k++) q.push(p(lat(la, lo + l * k / 6), lo + l * k / 6 - (o.dreh || 0)))
    out.push(P(strich(q, [0, w, w * .7, 0], { m: 2 }), o.strichfarben[Math.floor(rr() * o.strichfarben.length)], { opacity: F(.4 + rr() * .5) }))
  }
  for (const w of o.wirbel || []) out.push(wirbel(p, w, o.dreh || 0))
  const [lx, ly] = o.licht || [-.6, -.5], n = Math.hypot(lx, ly), ux = lx / n, uy = ly / n, sch = o.schatten || '#1a0f2e'
  const zx = cx + ux * r * (o.weit || .62), zy = cy + uy * r * (o.weit || .62), sr = r * 1.72
  out.push(K(cx, cy, r, kreisverlauf(zx, zy, sr, [0, sch, 0], [.5, sch, 0], [.7, sch, .42], [.86, sch, .84], [1, sch, .96])))
  out.push(koernung(seed + 9, Math.round((o.korn == null ? 1 : o.korn) * Math.min(9500, r * r / 7)), [cx - r, cy - r, 2 * r, 2 * r], (x, y) => {
    const d = Math.hypot(x - zx, y - zy) / sr
    return weich(.42, .72, d) * (1 - weich(.8, .98, d) * .6)
  }, sch, [.4 + r * .0008, .7 + r * .002], .85))
  if (o.glanz) out.push(koernung(seed + 10, Math.round(r * r / 26), [cx - r, cy - r, 2 * r, 2 * r], (x, y) => .8 * (1 - weich(.05, .42, Math.hypot(x - zx, y - zy) / sr)), o.glanz, [.35 + r * .0006, .6 + r * .0016], .7))
  /* Lichtsaum an der hellen Seite, schwacher Widerschein an der dunklen */
  const saum = (f, c, a, w) => S(kurve(Array.from({ length: 13 }, (_, i) => {
    const t = Math.atan2(uy * f, ux * f) + (i - 6) / 6 * 1.15
    return [cx + Math.cos(t) * (r - w / 2), cy + Math.sin(t) * (r - w / 2)]
  })), c, w, { opacity: a })
  out.push(saum(1, o.saum || '#fff3d6', .8, Math.max(1.2, r * .012)))
  if (o.wider) out.push(saum(-1, o.wider, .55, Math.max(1, r * .014)))
  return beschnitten(rand, ...out)
}
/* Wirbelsturm auf der Kugel: [Breite, Länge, Halbachse in Grad (Länge), (Breite), Farben von außen nach innen] */
const wirbel = (p, [la, lo, a, b, cs], dreh) => {
  const out = []
  cs.forEach((c, i) => {
    const k = 1 - i / cs.length, q = []
    for (let j = 0; j < 16; j++) {
      const t = j / 16 * Math.PI * 2, u = k * (1 + .07 * Math.sin(3 * t + i * 1.7))
      q.push(p(la + Math.sin(t) * b * u, lo + Math.cos(t) * a * u - dreh))
    }
    out.push(P(kurve(q, true), c))
  })
  for (let j = 0; j < 4; j++) {
    const q = [], t0 = j * 1.6
    for (let i = 0; i <= 10; i++) {
      const u = 1.25 - i * .09, t = t0 + i * .42
      q.push(p(la + Math.sin(t) * b * u, lo + Math.cos(t) * a * u - dreh))
    }
    out.push(P(strich(q, [0, 3.2, 2, 0], { m: 2 }), cs[(j + 1) % cs.length], { opacity: .8 }))
  }
  return out.join('')
}

/* Planet mit Ringen, räumlich gerechnet, eine Kamera und eine Sonne für alles.
   auf: Grad, um die man von oben auf die Ringebene blickt (negativ: von unten), neig: Drehung im Bild, licht: Richtung zur Sonne [rechts, oben, zum Betrachter].
   ringe: [[innen, aussen, Farbe, Deckkraft], ...] in Planetenhalbmessern. Der Rest geht an gasplanet, dessen Bänder dadurch parallel zu den Ringen liegen. */
export const ringplanet = (seed, cx, cy, r, o) => {
  const B = o.auf * Math.PI / 180, N = o.neig * Math.PI / 180, l = Math.hypot(...o.licht), L = o.licht.map(v => v / l), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
  const u = [Math.sin(N), Math.cos(N), 0], e1 = [Math.cos(N), -Math.sin(N), 0], e2 = [-Math.sin(B) * u[0], -Math.sin(B) * u[1], Math.cos(B)]
  const Q = (q, w) => e1.map((v, i) => q * (Math.cos(w) * v + Math.sin(w) * e2[i])), bild = p => [(cx + p[0] * r) * 10, (cy - p[1] * r) * 10], pi = Math.PI
  const band = (a, b, v, w) => {
    const n = Math.max(3, Math.round((w - v) / .21)), T = Array.from({ length: n + 1 }, (_, i) => lerp(v, w, i / n))
    return kurve(T.map(t => bild(Q(b, t)))) + 'L' + kurve(T.reverse().map(t => bild(Q(a, t)))).slice(1) + 'Z'
  }
  /* Planetenschatten auf den Ringen: Halbe Breite des Schattens auf jedem Ring */
  const w0 = Math.atan2(-dot(L, e2), -dot(L, e1)), breite = q => {
    let d = 0
    for (; d < pi; d += .008) {
      const p = Q(q, w0 + d), t = dot(p, L)
      if (t > 0 || q * q - t * t > 1) break
    }
    return d
  }
  const haelfte = von => o.ringe.map(([a, b, c, al]) => {
    const d = breite((a + b) / 2), bb = b + 1 / r, teile = [P(band(a, bb, von - .02, von + pi + .02), c, { opacity: al })]
    for (const k of [-2, 0, 2]) {
      const v = Math.max(von, w0 - d + k * pi), w = Math.min(von + pi, w0 + d + k * pi)
      if (w - v > .01) teile.push(P(band(a, bb, v, w), mix(c, o.schatten || '#120a28', .86), { opacity: al }))
    }
    return teile.join('')
  }).join('')
  /* Ringschatten auf der Kugel: jeder Ringpunkt wandert mit dem Sonnenstrahl auf die Oberfläche */
  const wurf = (q, w) => {
    const p = Q(q, w), t = dot(p, L), D = t * t - q * q + 1
    if (t <= 0) return null
    /* Strahlen, die den Planeten verfehlen, enden an der Schattengrenze, Punkte auf der Rückseite am Rand */
    let g = p.map((v, i) => v - (t - Math.sqrt(Math.max(0, D))) * L[i]), h = Math.hypot(...g)
    g = g.map(v => v / h)
    h = Math.hypot(g[0], g[1])
    return bild(g[2] < 0 ? [g[0] / h * 1.03, g[1] / h * 1.03] : g)
  }
  const w1 = Math.atan2(dot(L, e2), dot(L, e1)), schatten = []
  for (const [a, b, , al] of o.ringe) {
    const X = [], Y = []
    for (let i = -40; i <= 40; i++) {
      const A = wurf(a, w1 + i * .04), C = wurf(b, w1 + i * .04)
      if (A && C) { X.push(A); Y.push(C) }
    }
    if (X.length > 2) schatten.push(P(eckig(X, false) + 'L' + eckig(Y.reverse(), false).slice(1) + 'Z', o.ringschatten || '#3a1a3e', { opacity: F(al > .8 ? .58 : .28) }))
  }
  /* Zehnfach gezeichnet und verkleinert, damit die schmalen Bänder beim Runden der Pfade nicht aufreißen */
  const fein = d => G('scale(.1)', d)
  return fein(haelfte(pi)) + gasplanet(seed, cx, cy, r, { ...o, kipp: o.auf, roll: o.neig, licht: [L[0], -L[1]], weit: Math.hypot(L[0], L[1]) }) + beschnitten(kreisPfad(cx, cy, r), fein(schatten.join(''))) + fein(haelfte(0))
}
/* Ringe nach Art des Saturn: dunkler C-Ring, heller B-Ring, Cassini-Teilung, A-Ring mit Enckelücke. n: Anzahl der Bänder */
export const saturnringe = (n, farben) => {
  const out = [], s = 1.04 / n
  for (let i = 0; i < n; i++) {
    const a = 1.24 + i * s, b = a + s, m = noise(i * 74 / n * .9, 0, 5)
    for (const [v, w, h, al] of [[1.24, 1.5, .2 + m * .24, .6], [1.5, 1.95, .6 + m * .4, 1], [2.03, 2.21, .46 + m * .32, 1], [2.222, 2.28, .5 + m * .3, 1]]) {
      const x = Math.max(a, v), y = Math.min(b, w)
      if (y - x > .003) out.push([x, y, rampe(farben, h), al])
    }
  }
  return out
}

/* ---------- Gelände ---------- */
/* Bergkette: gipfel [[x,y],...] von links nach rechts, dazwischen zerklüftet. Licht kommt von links (seite -1) oder rechts (1).
   Farben: grund, licht, tief (Kerben). unten: Unterkante */
export const berge = (seed, gipfel, unten, o) => {
  const r = rnd(seed), rau = o.rau == null ? .16 : o.rau, L = [], sp = [], se = o.seite || -1
  const teile = (a, b, t) => {
    if (t === 0 || Math.abs(b[0] - a[0]) < (o.fein || 9)) return
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = [lerp(a[0], b[0], .38 + r() * .24), (a[1] + b[1]) / 2 + (r() - .5) * l * rau * 2]
    teile(a, m, t - 1)
    L.push(m)
    teile(m, b, t - 1)
  }
  gipfel.forEach((g, i) => {
    if (i) teile(gipfel[i - 1], g, o.tiefe || 4)
    L.push(g)
  })
  const d = eckig([[L[0][0], unten], ...L, [L[L.length - 1][0], unten]]), fl = [], kb = []
  /* Lichtflanken: vom Gipfel ein zackiger Grat nach unten, die Seite zum Licht wird hell */
  for (let i = 1; i < L.length - 1; i++) {
    if (!(L[i][1] <= L[i - 1][1] && L[i][1] < L[i + 1][1])) continue
    let j = i
    while (j + se >= 0 && j + se < L.length && L[j + se][1] >= L[j][1] - 1.5) j += se
    const h = L[j][1] - L[i][1]
    if (h < (o.min || 10)) continue
    const tief = Math.min(unten - L[i][1], h * (1.15 + r() * .9)), grat = [], m = Math.max(3, Math.round(tief / (o.zack || 16)))
    for (let k = 1; k <= m; k++) grat.push([L[i][0] - se * (k / m * tief * (.12 + r() * .1)) + (k % 2 ? -1 : 1) * tief * .05 * (1 + r()), L[i][1] + k / m * tief])
    const zur = [], e = grat[grat.length - 1], z = L[j], mm = Math.max(2, Math.round(Math.abs(e[0] - z[0]) / (o.zack || 16)))
    for (let k = 1; k < mm; k++) zur.push([lerp(e[0], z[0], (k + (r() - .5) * .8) / mm), lerp(e[1], z[1], k / mm) - tief * (k % 2 ? .06 + r() ** 1.5 * .42 : r() * .1 - .05)])
    const kontur = se < 0 ? L.slice(j, i + 1) : L.slice(i, j + 1).reverse()
    fl.push(P(eckig([...kontur, ...grat, ...zur]), o.licht))
    /* Kerben im Licht */
    for (let q = 0; q < Math.floor(h / 26); q++) {
      const t = .2 + r() * .7, a = [lerp(L[i][0], z[0], t), lerp(L[i][1], z[1], t) + 4], l = h * (.18 + r() * .4)
      kb.push(P(strich([a, [a[0] + se * l * .12, a[1] + l * .5], [a[0] + se * l * .05, a[1] + l]], [0, 1.6 + h * .025, 0], { m: 2 }), o.tief, { opacity: .7 }))
    }
  }
  const korn = o.korn ? koernung(seed + 4, o.korn, [L[0][0], Math.min(...L.map(p => p[1])), L[L.length - 1][0] - L[0][0], unten - Math.min(...L.map(p => p[1]))], (x, y) => .5 * fbm(x / 60, y / 40, seed), o.tief, [.5, 1.3], .7) : ''
  return P(d, o.grund) + beschnitten(d, ...fl, ...kb, korn, o.dunst ? R(L[0][0], unten - o.dunst[1], L[L.length - 1][0] - L[0][0], o.dunst[1], verlauf(0, unten - o.dunst[1], 0, unten, [0, o.dunst[0], 0], [1, o.dunst[0], o.dunst[2] || .8])) : '')
}
/* Hügel oder Dünenlinie: weiche Oberkante aus Stützpunkten, unten gerade geschlossen */
export const huegel = (pts, unten) => kurve(pts) + `L${F(pts[pts.length - 1][0])} ${F(unten)}L${F(pts[0][0])} ${F(unten)}Z`
/* Vordergrundfels wie mit Tusche gesetzt: dunkle, zerklüftete Masse aus Gipfelpunkten, Lichtkante an den Flanken zum Licht,
   darunter mitlaufende Konturstriche, die kürzer und schwächer werden. o: grund, tief, licht, linie, seite (-1 Licht von links) */
export const fels = (seed, gipfel, unten, o) => {
  const r = rnd(seed), se = o.seite || -1, L = [gipfel[0]]
  for (let i = 1; i < gipfel.length; i++) {
    const a = gipfel[i - 1], b = gipfel[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(l / 34))
    for (let k = 1; k < m; k++) {
      const t = k / m + (r() - .5) * .2 / m, st = (k % 2 ? 1 : -1) * l / m * .2 * (.5 + r())
      L.push([lerp(a[0], b[0], t) + st * .6, lerp(a[1], b[1], t) + st * .5])
    }
    L.push(b)
  }
  const d = eckig([[L[0][0], unten], ...L, [L[L.length - 1][0], unten]]), oben = Math.min(...L.map(p => p[1])), x0 = L[0][0], x1 = L[L.length - 1][0], out = []
  out.push(R(x0, oben, x1 - x0, unten - oben, verlauf(0, oben, 0, unten, [0, o.grund], [1, o.tief])))
  /* Läufe von Kanten, die zum Licht zeigen */
  const lauf = []
  let akt = []
  for (let i = 1; i < L.length; i++) {
    const dx = L[i][0] - L[i - 1][0], dy = L[i][1] - L[i - 1][1], hell = se < 0 ? dy < dx * .12 : dy > -dx * .12
    if (hell) akt.push(...(akt.length ? [L[i]] : [L[i - 1], L[i]]))
    else if (akt.length) {
      lauf.push(akt)
      akt = []
    }
  }
  if (akt.length) lauf.push(akt)
  for (const q of lauf) {
    const l = Math.hypot(q[q.length - 1][0] - q[0][0], q[q.length - 1][1] - q[0][1])
    /* Lichtfläche unter der Kante, innen zackig */
    const tief = Math.min(60, l * .34), in_ = q.slice().reverse().map((p, i) => [p[0] - se * tief * (.25 + r() * .3), p[1] + tief * (.35 + (i % 2 ? .75 : .1) * r() + .15)])
    out.push(P(eckig([...q, ...in_]), o.linie, { opacity: .5 }))
    const n = o.konturen == null ? 5 : o.konturen
    for (let k = 1; k <= n; k++) {
      const v = k * (tief * .34 + 5), s0 = Math.floor(r() * q.length * .3), s1 = q.length - Math.floor(r() * q.length * .3), w = q.slice(s0, Math.max(s0 + 2, s1)).map(p => [p[0] - se * v * .55 + (r() - .5) * 4, p[1] + v * 1.15 + (r() - .5) * 5])
      if (w.length > 1) out.push(P(strich(w, [0, 3.4 - k * .36, 2.2 - k * .22, 0], { m: 2 }), o.linie, { opacity: F(.95 - k * .14) }))
    }
  }
  out.push(koernung(seed + 3, Math.round((x1 - x0) * 2.4), [x0, oben, x1 - x0, unten - oben], (x, y) => .75 * (1 - weich(oben, oben + (unten - oben) * .7, y)), o.linie, [.4, 1.1], .6))
  return P(d, o.grund) + beschnitten(d, ...out) + lauf.map(q => P(strich(q, [.4, 3.6, 3, .4], { m: 1, roh: true }), o.licht)).join('')
}

/* ---------- Wolken ---------- */
/* Quellwolke: jeder Ballen ist einzeln gerundet (Licht, Körper, Schatten, Widerschein), die hinteren zuerst, die vorderen decken sie ab.
   ballen [[x,y,r],...], toene dunkel nach hell (mindestens drei). licht: Richtung zum Licht. */
export const wolke = (seed, ballen, toene, o = {}) => {
  const r = rnd(seed), [lx, ly] = o.licht || [-.5, -.8], kl = [], n = toene.length, t = k => toene[Math.min(n - 1, Math.max(0, Math.round(k * (n - 1))))]
  /* Drei Verläufe, damit nicht jeder Ballen gleich aussieht. Harte Stufen mit schmalem Übergang wirken gemalt statt gerendert. */
  const vs = [0, 1, 2].map(k => {
    const i = id(), v = k * .05
    defs.push(`<radialGradient id="${i}" cx="${F((.5 + lx * .34) * 100)}%" cy="${F((.5 + ly * .34) * 100)}%" r="${88 - k * 7}%">${stopps([[0, t(1)], [.26 - v, t(1)], [.3 - v, t(.76)], [.48 - v, t(.72)], [.53 - v, t(.5)], [.68 - v, t(.46)], [.74 - v, t(.24)], [.88, t(.2)], [.93, t(0)], [1, t(0)]])}</radialGradient>`)
    return `url(#${i})`
  })
  for (const [x, y, q] of ballen) {
    kl.push([x, y, q])
    for (let i = 0; i < (o.kinder == null ? 5 : o.kinder); i++) {
      const w = Math.atan2(ly, lx) + (r() - .5) * 3.1, s = q * (.22 + r() * .34)
      kl.push([x + Math.cos(w) * q * .86, y + Math.sin(w) * q * .82, s])
    }
  }
  kl.sort((a, b) => a[1] + a[2] * .55 - b[1] - b[2] * .55)
  /* Verdeckte Ballen weglassen: Sie kosten nur Dateigröße */
  const sicht = kl.filter(([x, y, q], i) => q > 3 && Array.from({ length: 17 }, (_, k) => k ? [x + Math.cos(k * .3927) * q * (k > 8 ? 1.05 : 1), y + Math.sin(k * .3927) * q * (k > 8 ? 1.05 : 1)] : [x, y]).some(([a, b]) => !kl.some(([u, v, w], j) => j > i && (a - u) ** 2 + (b - v) ** 2 < (w * .9) ** 2)))
  /* Leicht unrunde Umrisse mit Beulen an der Lichtseite, dazu ein Tuschestrich in manchen Falten */
  return sicht.map(([x, y, q]) => {
    const m = q > 34 ? 9 : 6, w0 = r() * 6, pts = Array.from({ length: m }, (_, i) => {
      const w = w0 + i / m * Math.PI * 2, g = q * (1 + (r() - .5) * .2)
      return [x + Math.cos(w) * g * 1.06, y + Math.sin(w) * g * .96]
    })
    let f = P(grob(kurve(pts, true)), vs[Math.floor(r() * 3)])
    if (q > 20 && r() < .55) {
      const w = Math.atan2(-ly, -lx) + (r() - .5) * 1.4, g = q * (.5 + r() * .25), b = [0, 1, 2, 3].map(i => w - .6 + i * .4)
      f += P(strich(b.map((v, i) => [x + Math.cos(v) * g * (1 - i * .05), y + Math.sin(v) * g * (1 - i * .05)]), [0, q * .05, q * .03, 0], { m: 1 }), t(r() < .5 ? .2 : .78), { opacity: .6 })
    }
    return f
  }).join('')
}

/* ---------- Brocken, Eis, Erde ---------- */
/* Gesteins- oder Eisbrocken: kantiger Umriss, Facetten zum Licht, Krater, gestreuter Schatten. c: licht, grund, dunkel, tief, saum */
export const brocken = (seed, cx, cy, r, c, o = {}) => {
  const q = rnd(seed), [lx, ly] = o.licht || [-.7, -.7], m = o.ecken || (r > 60 ? 22 : 11), st = o.streck || [1, .82], T = Array.from({ length: m }, (_, i) => {
    const w = i / m * Math.PI * 2, g = r * (.78 + .34 * noise(Math.cos(w) * 1.6 + 4, Math.sin(w) * 1.6 + 4, seed) + (q() - .5) * (o.rau || .09))
    return [cx + Math.cos(w) * g * st[0], cy + Math.sin(w) * g * st[1]]
  })
  const d = r > 60 ? kurve(T, true, .55) : eckig(T), out = [], zx = cx + lx * r * (r > 60 ? .78 : .5), zy = cy + ly * r * (r > 60 ? .78 : .5)
  out.push(R(cx - r * 1.4, cy - r * 1.4, r * 2.8, r * 2.8, kreisverlauf(zx, zy, r * 1.75, [0, c.licht], [.34, c.licht], [.4, c.grund], [.62, c.grund], [.68, c.dunkel], [.86, c.dunkel], [.92, c.tief], [1, c.tief])))
  if (r > 60) {
    /* Große Brocken: weiche Mulden und Rücken als Pinselflecken, dazu Schrammen quer zum Licht */
    for (let i = 0; i < 8 + r / 16; i++) {
      const w = q() * 6.28, g = Math.sqrt(q()) * r * .95, x = cx + Math.cos(w) * g * st[0], y = cy + Math.sin(w) * g * st[1], hell = ((x - cx) * lx + (y - cy) * ly) / r, a = r * (.05 + q() * .1), dr = Math.atan2(ly, lx) + Math.PI / 2 + (q() - .5) * .9
      const p = [-1, -.5, 0, .5, 1].map(t => [x + Math.cos(dr) * a * t * 1.7 + lx * a * .3 * (1 - t * t), y + Math.sin(dr) * a * t * 1.7 + ly * a * .3 * (1 - t * t)]), br = a * (.12 + q() * .34)
      out.push(P(strich(p.map(([u, v]) => [u - lx * br * .7, v - ly * br * .7]), [0, br, br * 1.1, br * .7, 0], { m: 2 }), hell > .1 ? c.grund : c.tief, { opacity: .42 }), P(strich(p, [0, br * .7, br * .8, br * .5, 0], { m: 2 }), hell > -.2 ? c.saum : c.grund, { opacity: F(clamp(.3 + hell * .4, .08, .5)) }))
    }
  } else for (let i = 0; i < (o.facetten == null ? Math.round(6 + r / 9) : o.facetten); i++) {
    /* Kleine Brocken: Splitterflächen */
    const w = q() * 6.28, g = Math.sqrt(q()) * r * .86, x = cx + Math.cos(w) * g * st[0], y = cy + Math.sin(w) * g * st[1], l = clamp(.5 - ((x - cx) * lx + (y - cy) * ly) / r * -.62), a = r * (.08 + q() * .2), b = q() * 3
    out.push(P(eckig([0, 1, 2, 3].map(k => [x + Math.cos(b + k * 1.6 + q() * .5) * a, y + Math.sin(b + k * 1.6 + q() * .5) * a * .6])), l > .6 ? (q() < .6 ? c.licht : c.grund) : l > .35 ? (q() < .5 ? c.grund : c.dunkel) : c.tief, { opacity: F(.35 + q() * .4) }))
  }
  for (const [kx, ky, kr] of o.krater || []) {
    /* Zum Rand hin sieht man die runden Krater immer schräger, die kurze Achse zeigt zur Mitte */
    const w = Math.atan2(ky / st[1], kx / st[0]), f = Math.sqrt(1 - Math.min(.9, Math.hypot(kx / st[0], ky / st[1])) ** 2), X = cx + kx * r, Y = cy + ky * r
    out.push(G(`translate(${F(X)} ${F(Y)}) rotate(${F(w * 57.296)})`, krater(0, 0, kr * r * f * .95, kr * r * .95, c, [lx * Math.cos(w) + ly * Math.sin(w), ly * Math.cos(w) - lx * Math.sin(w)])))
  }
  if (r > 14) out.push(koernung(seed + 2, Math.round(Math.min(4200, r * r / 5)), [cx - r * 1.2, cy - r * 1.2, r * 2.4, r * 2.4], (x, y) => .8 * weich(.5, 1.3, Math.hypot(x - zx, y - zy) / r), c.tief, [.4, .9 + r * .002], .85))
  /* Lichtsaum */
  const s = T.filter(([x, y]) => ((x - cx) * lx + (y - cy) * ly) / r > .22), k = Math.max(1, r * .02)
  s.sort((a, b) => (a[0] - cx) * -ly + (a[1] - cy) * lx - ((b[0] - cx) * -ly + (b[1] - cy) * lx))
  return P(d, c.grund) + beschnitten(d, ...out) + (s.length > 2 ? P(strich(s, [0, k * 2, k * 1.6, 0], { m: r > 60 ? 4 : 1, roh: r <= 60 }), c.saum) : '')
}
/* Krater: Wall im Licht, Schatten am lichtnahen Rand, Grund */
export const krater = (x, y, rx, ry, c, [lx, ly] = [-.7, -.7]) => {
  const d = kreisPfad(x, y, rx, ry)
  return P(kreisPfad(x - lx * rx * .1, y - ly * ry * .12, rx * 1.1, ry * 1.14), c.saum, { opacity: .85 }) + P(d, c.dunkel) + beschnitten(d, E(x - lx * rx * .36, y - ly * ry * .36, rx, ry, c.grund), E(x - lx * rx * .62, y - ly * ry * .62, rx * .9, ry * .9, c.licht), rx > 9 ? koernung(Math.round(x * 7 + y), Math.round(rx * ry / 3), [x - rx, y - ry, 2 * rx, 2 * ry], (a, b) => clamp(.5 + ((a - x) / rx * lx + (b - y) / ry * ly) * .7), c.tief, [.4, 1], .9) : '')
}
/* Eisnadel: durchscheinender Kristall aus drei Flächen */
export const eisnadel = (seed, x, y, b, h, neig, c, seite = 1) => {
  const r = rnd(seed), s = [x + neig, y - h], l = [x - b / 2, y], q = [x + b / 2, y], m = [x + b * (.06 + r() * .14) * seite, y], k1 = [lerp(l[0], s[0], .72) - b * .07, lerp(l[1], s[1], .72)], k2 = [lerp(q[0], s[0], .6) + b * .08, lerp(q[1], s[1], .6)], km = [lerp(m[0], s[0], .7), lerp(m[1], s[1], .66)], hell = seite > 0 ? [q, k2] : [l, k1], dun = seite > 0 ? [l, k1] : [q, k2]
  return P(eckig([hell[0], hell[1], s, km, m]), verlauf(0, y - h, 0, y, [0, c.licht], [.45, c.hell], [1, c.grund])) + P(eckig([dun[0], dun[1], s, km, m]), verlauf(0, y - h, 0, y, [0, c.grund], [.6, c.dunkel], [1, c.tief])) +
    P(eckig([s, km, [km[0] - seite * b * .1, km[1] + h * .1], [lerp(s[0], dun[1][0], .5), lerp(s[1], dun[1][1], .5)]]), c.hell, { opacity: .55 }) + P(strich([m, km, s], [0, b * .03 + 1, b * .04 + 1, 0], { m: 2 }), c.saum) + P(strich([hell[0], hell[1], s], [0, b * .025 + .8, 0], { m: 1, roh: true }), '#ffffff', { opacity: .9 })
}
/* Küsten der Erde in grober Zeichnung, [Länge, Breite] */
const LAND = [
  [-17, 15, -16, 24, -9, 32, -5, 36, 10, 37, 11, 33, 20, 31, 31, 31, 35, 27, 39, 18, 43, 11, 51, 12, 48, 4, 41, -3, 40, -15, 35, -22, 32, -29, 25, -34, 18, -34, 14, -24, 12, -14, 13, -6, 9, 1, 6, 5, -4, 5, -9, 5, -14, 10],
  [-9, 38, -9, 43, -2, 44, -4, 48, 2, 51, 8, 54, 9, 57, 12, 55, 20, 55, 24, 59, 29, 60, 23, 61, 22, 65, 25, 66, 18, 62, 17, 57, 12, 56, 9, 58, 5, 60, 12, 66, 20, 70, 30, 70, 42, 67, 60, 69, 80, 73, 105, 77, 140, 73, 170, 69, 178, 65, 162, 59, 156, 51, 150, 59, 136, 54, 140, 48, 130, 42, 128, 35, 121, 38, 122, 31, 114, 22, 108, 20, 109, 12, 103, 9, 104, 1, 98, 9, 95, 16, 90, 22, 80, 15, 77, 8, 73, 18, 67, 25, 57, 26, 52, 28, 48, 30, 56, 24, 59, 22, 52, 16, 43, 13, 39, 21, 34, 29, 36, 36, 28, 37, 27, 41, 23, 38, 20, 41, 14, 45, 18, 40, 16, 38, 11, 43, 5, 43, 0, 39, -5, 36],
  [-81, 8, -77, 9, -72, 12, -62, 10, -51, 4, -44, -2, -35, -6, -39, -15, -41, -22, -48, -26, -54, -34, -62, -39, -66, -46, -69, -53, -74, -50, -73, -38, -71, -28, -70, -18, -76, -14, -81, -5],
  [-168, 66, -155, 71, -125, 70, -95, 69, -82, 67, -80, 62, -93, 59, -82, 53, -78, 58, -65, 59, -56, 52, -66, 48, -70, 43, -76, 36, -81, 31, -81, 25, -84, 30, -94, 29, -97, 24, -95, 18, -88, 21, -87, 15, -80, 9, -86, 11, -95, 15, -106, 22, -113, 30, -120, 34, -124, 42, -128, 51, -140, 59, -158, 57],
  [-46, 60, -40, 65, -24, 70, -20, 80, -40, 83, -60, 81, -70, 77, -55, 70, -52, 64], [-6, 50, 1, 51, 0, 54, -3, 58, -6, 57, -4, 53], [44, -25, 50, -15, 47, -14, 43, -21],
  [114, -22, 122, -17, 131, -12, 136, -13, 141, -11, 146, -19, 153, -27, 149, -38, 139, -36, 131, -32, 117, -35],
]
/* Erdkugel mit Küsten, Wolkenschwüngen, Lufthülle. dreh wählt die Seite, licht wie bei gasplanet */
export const erde = (seed, cx, cy, r, o = {}) => {
  const p = kugel(cx, cy, r, { kipp: o.kipp == null ? 18 : o.kipp, roll: o.roll == null ? 14 : o.roll, dreh: o.dreh == null ? -12 : o.dreh }), q = rnd(seed), out = [], c = Object.assign({ meer: ['#2f9fc4', '#1a5f9e', '#123a74'], land: '#4f9a58', trocken: '#e0a85e', kueste: '#a9e6d4', nacht: '#0a0f2c' }, o.farben)
  const [lx, ly] = o.licht || [-.7, -.4], n = Math.hypot(lx, ly), zx = cx + lx / n * r * .6, zy = cy + ly / n * r * .6
  out.push(K(cx, cy, r, kreisverlauf(zx, zy, r * 1.6, [0, c.meer[0]], [.45, c.meer[1]], [1, c.meer[2]])))
  const formen = LAND.map(L => {
    const v = []
    for (let i = 0; i < L.length; i += 2) {
      const a = [L[i], L[i + 1]], b = [L[(i + 2) % L.length], L[(i + 3) % L.length]], m = Math.max(1, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / 9))
      for (let k = 0; k < m; k++) {
        const P0 = p(lerp(a[1], b[1], k / m) + (k ? (q() - .5) * 2 : 0), lerp(a[0], b[0], k / m) + (k ? (q() - .5) * 2 : 0))
        /* Hinter dem Rand auf den Umriss schieben */
        if (P0[2] < 0) {
          const e = Math.hypot(P0[0] - cx, P0[1] - cy) || 1
          v.push([cx + (P0[0] - cx) / e * r * 1.02, cy + (P0[1] - cy) / e * r * 1.02, 0])
        } else v.push(P0)
      }
    }
    return v.some(e => e[2] > .02) ? eckig(v) : ''
  }).filter(Boolean)
  const land = formen.join('')
  out.push(`<path d="${land}" fill="${c.land}" stroke="${c.kueste}" stroke-width="${F(Math.max(.8, r * .018))}" stroke-linejoin="round" stroke-opacity=".6"/>`)
  out.push(beschnitten(land, ...[[22, 12, 34, 9], [24, 45, 14, 10], [-24, 20, 12, 8], [40, 85, 26, 7], [-25, 133, 17, 8], [34, -108, 9, 7]].map(([la, lo, a, b]) => {
    const z = p(la, lo)
    if (z[2] < .05) return ''
    return P(kurve(Array.from({ length: 12 }, (_, i) => p(la + Math.sin(i / 12 * 6.283) * b * (1 + q() * .3), lo + Math.cos(i / 12 * 6.283) * a * (1 + q() * .3))), true), c.trocken)
  }), koernung(seed + 1, Math.round(r * r / 12), [cx - r, cy - r, 2 * r, 2 * r], (x, y) => .6 * fbm(x / r * 6, y / r * 6, seed), '#1f5a4a', [.4, .5 + r * .004], .7)))
  /* Wolken: geschwungene Züge entlang der Breiten, mit Schatten */
  for (let i = 0; i < (o.wolken || 46); i++) {
    const la = [-52, -38, 6, 42, 58][Math.floor(q() * 5)] + (q() - .5) * 20, lo = -(o.dreh == null ? -12 : o.dreh) + lerp(-80, 70, q()), l = 12 + q() * 44, pts = []
    for (let k = 0; k <= 5; k++) pts.push(p(la + Math.sin(k * .9 + i) * 3.4 + k * (la > 0 ? .9 : -.9), lo + l * k / 5))
    if (pts.some(e => e[2] < .04)) continue
    const w = r * (.012 + q() ** 2 * .06), d = strich(pts, [0, w, w * .7, 0], { m: 2 })
    out.push(`<path d="${d}" fill="${c.meer[2]}" opacity=".35" transform="translate(${F(r * .012)} ${F(r * .02)})"/>`, P(d, '#ffffff', { opacity: F(.7 + q() * .3) }))
  }
  out.push(P(kurve(Array.from({ length: 14 }, (_, i) => p(-72 + (q() - .5) * 7, i / 14 * 360)), true), '#f4fbff'), P(kurve(Array.from({ length: 14 }, (_, i) => p(76 + (q() - .5) * 6, i / 14 * 360)), true), '#f4fbff'))
  out.push(K(cx, cy, r, kreisverlauf(zx, zy, r * 1.72, [0, c.nacht, 0], [.52, c.nacht, 0], [.68, c.nacht, .5], [.82, c.nacht, .9], [1, c.nacht, .97])))
  out.push(koernung(seed + 7, Math.round(r * r / 5), [cx - r, cy - r, 2 * r, 2 * r], (x, y) => weich(.72, 1.18, Math.hypot(x - zx, y - zy) / r) * (1 - weich(1.35, 1.6, Math.hypot(x - zx, y - zy) / r)), c.nacht, [.4, .6 + r * .004], .8))
  const rand = kreisPfad(cx, cy, r), t0 = Math.atan2(ly, lx)
  return schein(cx + lx * r * .08, cy + ly * r * .08, r * 1.5, '#7cc8ff', .55) + beschnitten(rand, ...out, S(kurve(Array.from({ length: 15 }, (_, i) => [cx + Math.cos(t0 + (i - 7) / 7 * 1.5) * r * .985, cy + Math.sin(t0 + (i - 7) / 7 * 1.5) * r * .985])), '#bfeaff', r * .05, { opacity: .8 }))
}
