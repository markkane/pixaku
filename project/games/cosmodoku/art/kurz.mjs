/* Macht Pfade kurz: relative Koordinaten, glatte Fortsetzung (s) statt voller Bézierkurve, große Formen auf ganze Einheiten.
   Pfade mit anderen Befehlen als M L C Q H V Z in Großbuchstaben bleiben, wie sie sind; gestreute Punkte werden nur gerundet. */
const zahl = v => {
  const s = String(Math.round(v * 10) / 10)
  return s.replace(/^(-?)0\./, '$1.')
}
/* Zahlen so eng wie möglich aneinanderhängen */
const reihe = z => z.map(zahl).reduce((a, b) => a + (a && b[0] !== '-' && !(b[0] === '.' && /\.\d*$/.test(a)) ? ' ' : '') + b, '')
const punkte = d => {
  let x = 0, y = 0, lx = 0, ly = 0, aus = ''
  for (const m of d.matchAll(/([Mm])(-?[\d.]+)[ ,]?(-?[\d.]+)h0/g)) {
    x = m[1] === 'M' ? +m[2] : x + +m[2]
    y = m[1] === 'M' ? +m[3] : y + +m[3]
    const gx = Math.round(x), gy = Math.round(y)
    aus += (aus ? 'm' : 'M') + reihe([gx - lx, gy - ly]) + 'h0'
    lx = gx
    ly = gy
  }
  return aus
}
export const kurz = d => {
  if (/^(?:[Mm]-?[\d.]+[ ,]?-?[\d.]+h0)+$/.test(d) && d.length > 400) return punkte(d)
  if (/[^MLCQHVZ\d.\s,-]/.test(d)) return d
  const B = [...d.matchAll(/([MLCQHVZ])([^MLCQHVZ]*)/g)].map(m => [m[1], (m[2].match(/-?(?:\d+\.?\d*|\.\d+)/g) || []).map(Number)])
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9
  for (const [b, z] of B) if ('MLCQ'.includes(b)) for (let i = 0; i < z.length; i += 2) {
    x0 = Math.min(x0, z[i]); x1 = Math.max(x1, z[i]); y0 = Math.min(y0, z[i + 1]); y1 = Math.max(y1, z[i + 1])
  }
  const gross = Math.max(x1 - x0, y1 - y0), q = gross > 110 && d.length > 150 ? 1 : gross > 45 && d.length > 150 ? 2 : 10, r = v => Math.round(v * q) / q
  let x = 0, y = 0, sx = 0, sy = 0, cx = null, cy = null, aus = '', zuletzt = ''
  const schreibe = (b, z) => {
    const t = reihe(z)
    aus += b === zuletzt && b !== 'm' ? (t[0] === '-' ? '' : ' ') + t : b + t
    zuletzt = b
  }
  for (const [b, z] of B) {
    if (b === 'Z') {
      aus += 'z'
      zuletzt = 'z'
      x = sx
      y = sy
      cx = null
      continue
    }
    if (b === 'H') { const n = r(z[0]); schreibe('h', [n - x]); x = n; cx = null; continue }
    if (b === 'V') { const n = r(z[0]); schreibe('v', [n - y]); y = n; cx = null; continue }
    const k = b === 'C' ? 6 : b === 'Q' ? 4 : 2
    for (let i = 0; i < z.length; i += k) {
      const p = z.slice(i, i + k).map(r), nx = p[k - 2], ny = p[k - 1]
      if (b === 'M' && !i) {
        if (!aus) aus = 'M' + reihe([nx, ny])
        else aus += 'm' + reihe([nx - x, ny - y])
        zuletzt = 'm'
        sx = nx
        sy = ny
        cx = null
      } else if (b === 'C') {
        const tol = 1.6 / q
        if (cx != null && Math.abs(2 * x - cx - p[0]) <= tol && Math.abs(2 * y - cy - p[1]) <= tol) schreibe('s', [p[2] - x, p[3] - y, nx - x, ny - y])
        else schreibe('c', [p[0] - x, p[1] - y, p[2] - x, p[3] - y, nx - x, ny - y])
        cx = p[2]
        cy = p[3]
      } else if (b === 'Q') {
        schreibe('q', [p[0] - x, p[1] - y, nx - x, ny - y])
        cx = null
      } else {
        if (nx !== x || ny !== y) schreibe('l', [nx - x, ny - y])
        cx = null
      }
      x = nx
      y = ny
    }
  }
  return aus
}
/* Ganzer Ebeneninhalt */
export const kurzSvg = s => s.replace(/ d="([^"]*)"/g, (_, d) => ` d="${kurz(d)}"`)
