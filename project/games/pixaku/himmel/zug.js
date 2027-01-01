/* Hintergrund „Zugfahrt“: Blick aus dem Zug über ein Alpental. Alles liegt auf einer gemeinsamen Ebene mit dem Horizont ZH, die Geschwindigkeit
   folgt allein aus der Tiefe. Gelände und Bäume malt die Datei selbst; die beiden Malhilfen benutzt auch „Herbstnebel“. */

/* Gelände von der Seite, mit Schlagschatten und aufgesetztem Wald. Waagerecht kachelbar.
   o: tiefe      Zahl der Streifen von vorn nach hinten
      grund      Höhe der Vorderkante über dem unteren Bildrand, neigung  Anstieg je Streifen, weite  Tiefe eines Streifens, in Bildpunkten
      hoehe(x, t, rau)        Höhe in Bildpunkten, t von 0 (vorn) bis 1, rau(x, y, kacheln) ist kachelbares Rauschen für x und y ab 0
      farbe(aus, hoch, steil, licht, t, r)   schreibt r, g, b von 0 bis 255 nach aus, licht von 0 bis 1
      baum(x, t, hoch, steil, z)        null oder [höhe, breite, [r, g, b], spitz]
      baeume     Zahl der Versuche, licht  Richtung zur Sonne [x, y, z] */
function pixakuGelaende(c, w, h, z, o) {
  const n = o.tiefe, H = new Float32Array(w * n), tab = new Float32Array(4096).map(z), [lx, ly, lz] = o.licht
  const rau = (x, y, per) => {
    const X = x | 0, Y = y | 0, fx = x - X, fy = y - Y, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy)
    const a = X % per, b = a + 1 === per ? 0 : a + 1, q = Y * 173 + per * 31
    return (tab[(a + q) & 4095] * (1 - u) + tab[(b + q) & 4095] * u) * (1 - v) + (tab[(a + q + 173) & 4095] * (1 - u) + tab[(b + q + 173) & 4095] * u) * v
  }
  for (let j = 0; j < n; j++) for (let i = 0; i < w; i++) H[j * w + i] = o.hoehe(i / w, j / n, rau)
  /* Schlagschatten: Sonnenhöhe je Streifen quer zum Blick mitführen */
  const S = new Uint8Array(w * n), fall = 1.25 * ly / Math.abs(lx), dir = lx < 0 ? 1 : -1
  for (let j = 0; j < n; j++) {
    let s = -1e9
    for (let k = 0; k < w * 1.5; k++) {
      const i = (((dir > 0 ? k : -k) % w) + w) % w, q = H[j * w + i]
      s -= fall
      if (q >= s) s = q
      S[j * w + i] = Math.min(255, Math.max(0, (s - q) * 20))
    }
  }
  const b = c.createImageData(w, h), d = b.data, Z = new Int16Array(w * h).fill(n + 1), oben = new Int16Array(w * n), kamm = new Int16Array(w)
  const setze = (x, y, r, g, bl, t) => {
    const k = (y * w + x) * 4
    d[k] = r
    d[k + 1] = g
    d[k + 2] = bl
    d[k + 3] = 255
    Z[y * w + x] = t
  }
  for (let i = 0; i < w; i++) {
    let top = h, f = [0, 0, 0], hv = H[i], lv = .5, sv = .2
    for (let j = 0; j < n; j++) {
      const q = H[j * w + i], y = Math.max(0, Math.round(h - o.grund - j * o.neigung - q))
      oben[j * w + i] = y
      if (y >= top) continue
      const l = (i + w - 2) % w, r = (i + 2) % w, v = Math.max(0, j - 1), hi = Math.min(n - 1, j + 1)
      const nx = (H[j * w + l] - H[j * w + r]) / 4 * .7, nz = (H[hi * w + i] - H[v * w + i]) / (hi - v) / o.weite, ln = Math.sqrt(nx * nx + 1 + nz * nz)
      const li = Math.max(0, (nx * lx + ly + nz * lz) / ln) * (1 - S[j * w + i] / 340), st = 1 - 1 / ln, m = Math.max(1, top - y)
      /* Zwischen zwei Streifen gleiten Höhe und Licht, sonst gäbe es senkrechte Strähnen */
      for (let p = top - 1; p >= y; p--) {
        const u = (top - p) / m
        const koernung = rau(i / w * 128, p * .125 + 50, 128) * .86 + tab[(i * 7 + p * 31) & 4095] * .14
        o.farbe(f, hv + (q - hv) * u, sv + (st - sv) * u, lv + (li - lv) * u, j / n, koernung)
        setze(i, p, f[0], f[1], f[2], j)
      }
      top = y
      hv = q
      lv = li
      sv = st
    }
    kamm[i] = top
  }
  /* Kammlinie glätten */
  for (let i = 0; i < w; i++) {
    for (let y = kamm[i]; y < h - 1; y++) {
      let m = 0
      for (let u = -1; u < 2; u++) m += Math.min(3, Math.max(0, y + 2 - kamm[(i + u + w) % w]))
      if (m > 8) break
      d[(y * w + i) * 4 + 3] = 255 * m / 9
    }
  }
  /* Wald: von hinten nach vorn, verdeckt von allem, was näher liegt */
  const wald = []
  for (let k = 0; k < (o.baeume || 0); k++) {
    const x = Math.floor(z() * w), j = Math.floor(z() * n), q = H[j * w + x], r = (x + 2) % w, e = Math.abs(H[j * w + r] - q) / 2
    const a = o.baum(x / w, j / n, q, e, z, rau)
    if (a) wald.push([x, j, a, S[j * w + x]])
  }
  wald.sort((p, q) => q[1] - p[1])
  for (const [x, j, [hoch, breit, f, spitz], sch] of wald) {
    const y = oben[j * w + x] + 1, hell = 1 - sch / 255 * .45
    for (let v = 0; v < hoch; v++) {
      const yy = y - v, t = v / hoch
      if (yy < 0 || yy >= h) continue
      const half = spitz ? breit * (1 - t) * (.72 + .5 * (((v * 7 + x) % 5) / 5)) + .4 : breit * Math.sqrt(Math.max(0, 1 - (t * 1.7 - .75) * (t * 1.7 - .75)))
      for (let u = -Math.ceil(half); u <= Math.ceil(half); u++) {
        if (Math.abs(u) > half) continue
        const xx = (x + u + w) % w
        if (Z[yy * w + xx] < j) continue
        const s = half > .5 ? u / half : 0, li = (.66 + .5 * (lx < 0 ? -s : s) + .45 * t - .22 + (((x * 13 + v * 31 + u * 17) & 7) - 3.5) * .035) * hell
        setze(xx, yy, f[0] * li, f[1] * li, f[2] * li + 6, j)
      }
    }
  }
  c.putImageData(b, 0, 0)
}

/* Baumpinsel: setzt Blätter und Nadelbüschel als kleine Scheiben mit Tiefe in ein eigenes Bild, damit Kronen Körper, Lücken und Schatten haben.
   Licht kommt von links oben vorn. fertig() legt alles auf die Zeichenfläche. */
function pixakuPinsel(c, w, h, z) {
  const tief = new Float32Array(w * h).fill(-1e9), b = c.createImageData(w, h), d = b.data
  const LX = -.62, LY = -.56, LZ = .55
  /* Scheibe bei x, y, Tiefe t, halbe Achsen a und q, Winkel; hell von 0 bis 1 wählt die Farbe aus der Rampe */
  const tupfe = (x, y, t, a, q, winkel, hell, rampe) => {
    const u = Math.min(rampe.length - 1.001, Math.max(0, hell * (rampe.length - 1))), i = u | 0, f = u - i, A = rampe[i], B = rampe[i + 1]
    const R = A[0] + (B[0] - A[0]) * f, G = A[1] + (B[1] - A[1]) * f, V = A[2] + (B[2] - A[2]) * f, co = Math.cos(winkel), si = Math.sin(winkel)
    const ex = Math.sqrt(a * a * co * co + q * q * si * si), ey = Math.sqrt(a * a * si * si + q * q * co * co)
    const x0 = Math.max(0, Math.ceil(x - ex)), x1 = Math.min(w - 1, Math.floor(x + ex)), y0 = Math.max(0, Math.ceil(y - ey)), y1 = Math.min(h - 1, Math.floor(y + ey)), ca = co / a, sa = si / a, cq = co / q, sq = si / q
    for (let j = y0; j <= y1; j++) {
      for (let k = x0; k <= x1; k++) {
        const p = j * w + k
        if (t <= tief[p]) continue
        const dx = k - x, dy = j - y, m = dx * ca + dy * sa, n = dy * cq - dx * sq, e = m * m + n * n
        if (e > 1) continue
        tief[p] = t
        d[p * 4] = R
        d[p * 4 + 1] = G
        d[p * 4 + 2] = V
        d[p * 4 + 3] = e > .55 ? 205 : 255
      }
    }
  }
  const stab = (x, y, x2, y2, t, r, r2, rampe) => {
    const n = Math.ceil(Math.hypot(x2 - x, y2 - y) / Math.max(.6, r2 * .7))
    for (let i = 0; i <= n; i++) {
      const u = i / n, R = r + (r2 - r) * u, X = x + (x2 - x) * u, Y = y + (y2 - y) * u
      for (let s = -1; s < 1.01; s += .5) tupfe(X + s * R * .8, Y, t - Math.abs(s) * .2, R * .5 + .4, R * .5 + .7, 0, .50 - s * .38 + .25 * (z() - .5), rampe)
    }
  }
  const rinde = [[38, 31, 30], [74, 60, 52], [128, 108, 92], [170, 150, 130]], birke = [[92, 90, 94], [150, 148, 148], [222, 217, 208], [250, 246, 238]]
  return {
    laub(x, y, hoch, rampe, o = {}) {
      const br = hoch * (o.breit || .34), fuss = hoch * (o.fuss || .24), kh = (hoch - fuss) / 2, ky = y - fuss - kh, blatt = o.blatt || Math.max(1, hoch * .0108), ri = o.birke ? birke : rinde, tt = o.tiefe || 0
      const dick = hoch * (o.birke ? .017 : .026), schief = (z() - .5) * .7
      stab(x, y, x + hoch * .012, y - fuss * 1.3, tt - br * .1, dick, dick * .7, ri)
      for (let i = 0, n = o.ballen || 20; i < n; i++) {
        /* Ballen gleichmäßig über die Krone, unten schmaler */
        const g = i * 2.4, v = 1 - 2 * (i + .5) / n, rr = Math.sqrt(1 - v * v) * (.45 + .62 * z()), nx = Math.cos(g) * rr * (1 + schief * v), nz = Math.sin(g) * rr, ny = -v * (.58 + .34 * z())
        const bx = x + nx * br * .74, by = ky + ny * kh, bz = nz * br * .74, r = br * (.20 + .26 * z() * z() + .06 * z())
        if (i % 2) stab(x + hoch * .012, y - fuss * 1.25, bx, by, tt - br * .15 + bz * .4, dick * .5, Math.max(.4, dick * .16), ri)
        for (let k = 0, m = Math.round((o.dicht || 1) * 2.3 * r * r / blatt / blatt); k < m; k++) {
          const p = z() * 6.283, q = 2 * z() - 1, e = Math.sqrt(1 - q * q), R = r * (.68 + .42 * Math.sqrt(z())), ux = Math.cos(p) * e, uy = q, uz = Math.sin(p) * e
          if (uz < -.1) continue
          const sonne = .66 * (ux * LX + uy * LY + uz * LZ) + .36 * (nx * LX + ny * LY + nz * LZ), hell = .40 + .46 * sonne - .13 * uy + .24 * (z() - .5) - (R < r * .88 ? .26 : 0)
          tupfe(bx + ux * R, by + uy * R * .86, tt + bz + uz * R, blatt * (.8 + .7 * z()), blatt * (.45 + .35 * z()), z() * 3.14, hell, rampe)
        }
      }
    },
    fichte(x, y, hoch, rampe, o = {}) {
      const br = hoch * (o.breit || .19), n = Math.round(13 + hoch / 15), tt = o.tiefe || 0, bs = Math.max(1.1, hoch * .0115), licht = o.licht || 1
      stab(x, y, x, y - hoch * .9, tt, hoch * .012, .5, rinde)
      for (let i = 0; i <= n; i++) {
        const q = (i + .5) / (n + 1), yy = y - hoch * .045 - hoch * .955 * (1 - q), l = br * Math.pow(q, .78) * (.82 + .36 * z()), m = Math.round(7 + 9 * q)
        for (let k = 0; k < m; k++) {
          const a = k / m * 6.283 + i * 1.9 + z() * .5, ca = Math.cos(a), sa = Math.sin(a), L = l * (.72 + .5 * z()), sink = L * (.20 + .30 * q)
          if (sa < -.3) continue
          const st = Math.max(2, Math.ceil(L / bs / .9))
          for (let j = 1; j <= st; j++) {
            /* Zweig hebt sich erst leicht, hängt dann durch; an ihm Büschel nach beiden Seiten */
            const u = j / st, X = x + ca * L * u, Y = yy + sink * (u * u * 1.15 - .24 * u), T = tt + sa * L * u
            for (let g = 0; g < 2; g++) {
              const ab = (z() - .5) * L * .30 * (1.1 - u * .7), hell = .34 + .34 * (ca * LX * 1.1 + sa * LZ * .7) + .30 * u + .22 * (z() - .5) - .12 * q + (g ? .05 : -.16)
              tupfe(X + ab * -sa + (z() - .5) * bs, Y + (g ? 0 : bs * 1.1) + Math.abs(ab) * .25, T + ab * ca * .5 - (g ? 0 : .6), bs * (1.1 + .9 * z()), bs * .46, Math.atan2(.55 + .5 * u, ca * 1.1 + .01) + (z() - .5) * .7, hell * licht, rampe)
            }
          }
        }
      }
    },
    /* Grasbüschel am Fuß, damit nichts wie ausgeschnitten auf der Wiese steht */
    gras(x, y, breit, rampe) {
      for (let i = 0; i < breit * 1.3; i++) {
        const u = z() + z() - 1
        tupfe(x + u * breit, y - z() * 3, 400, 1.5 + 2.6 * z(), .7, -1.57 + (z() - .5) * .9, .25 + .6 * z(), rampe)
      }
    },
    fertig() {
      const t = document.createElement('canvas')
      t.width = w
      t.height = h
      t.getContext('2d').putImageData(b, 0, 0)
      c.drawImage(t, 0, 0)
    },
  }
}
const PIXAKU_TANNE = [[14, 34, 36], [25, 54, 48], [46, 84, 62], [88, 124, 76], [142, 166, 98]]
const PIXAKU_LAUB = [[24, 42, 34], [42, 68, 38], [78, 106, 46], [126, 150, 62], [186, 196, 98]]

/* Gehöft, Kapelle und Scheune in Übereckansicht. Das linke Giebelfeld liegt im Licht. */
function pixakuHaus(c, x, y, b, z, o) {
  const g = b * .44, l = b * .56, h = b * o.hoch, f = b * o.first, v = b * .06, poly = (farbe, ...p) => {
    c.fillStyle = farbe
    c.beginPath()
    p.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](x + q[0], y + q[1]))
    c.closePath()
    c.fill()
  }
  const X = -b / 2, s = b * .03
  poly('rgba(20,34,30,.30)', [X - b * .02, b * .01], [X + b * 1.16, -s], [X + b * 1.22, b * .03], [X + b * .4, b * .06])
  poly(o.wand, [X, 0], [X, -h], [X + g / 2, -h - f], [X + g, -h], [X + g, s])
  poly(o.seite, [X + g, s], [X + g, -h], [X + b, -h - s], [X + b, -s])
  if (o.holz) {
    poly(o.holz, [X, -h * .52], [X, -h], [X + g / 2, -h - f], [X + g, -h], [X + g, -h * .5])
    poly(o.holzSeite, [X + g, -h * .5], [X + g, -h], [X + b, -h - s], [X + b, -h * .54])
    c.strokeStyle = 'rgba(40,22,12,.30)'
    c.lineWidth = 1
    c.beginPath()
    for (let i = 1; i < 12; i++) {
      const q = X + g * i / 12
      c.moveTo(x + q, y - h * .51)
      c.lineTo(x + q, y - h - f * (1 - Math.abs(i / 6 - 1)))
    }
    c.stroke()
  }
  /* Fenster mit Läden */
  const fenster = (a, e, w, hh, hell) => {
    poly(o.laden || '#54683f', [a - w * .95, e], [a + w * .95, e], [a + w * .95, e - hh], [a - w * .95, e - hh])
    poly('#f3eadb', [a - w * .55, e], [a + w * .55, e], [a + w * .55, e - hh], [a - w * .55, e - hh])
    poly(hell, [a - w * .42, e - hh * .1], [a + w * .42, e - hh * .1], [a + w * .42, e - hh * .9], [a - w * .42, e - hh * .9])
  }
  for (const [u, e, k] of o.fenster) k ? fenster(X + g + l * u, -h * e - s * u, b * .034, h * .2, '#4c5a63') : fenster(X + g * u, -h * e, b * .036, h * .21, '#6b7c84')
  if (o.tuer) poly('#5b3b26', [X + g * .44, s * .44], [X + g * .60, s * .6], [X + g * .60, -h * .33], [X + g * .44, -h * .33])
  if (o.balkon) {
    poly('#4f321f', [X - b * .02, -h * .50], [X + g + b * .01, -h * .48], [X + g + b * .01, -h * .62], [X - b * .02, -h * .64])
    for (let i = 0; i < 26; i++) poly(['#d8473f', '#e9788a', '#f4f0e6', '#5f8a46'][i % 4], ...[[0, 0], [b * .018, 0], [b * .018, -b * .018], [0, -b * .016]].map(q => [q[0] + X + g * z(), q[1] - h * .62]))
  }
  /* Dach mit Überstand, Lichtkante am Ortgang */
  poly(o.dachHell, [X - v, -h + v * .9], [X + g / 2 - v * .2, -h - f - v * .35], [X + g / 2 + v * .2, -h - f - v * .2], [X + v * .1, -h + v * .5])
  poly(o.dach, [X + g / 2 - v * .5, -h - f - v * .5], [X + b - g * .28 + v, -h - f - v * .6 - s], [X + b + v * 1.2, -h + v * .8 - s], [X + g + v * .8, -h + v * 1.1])
  c.strokeStyle = 'rgba(255,240,220,.20)'
  c.lineWidth = 1
  c.beginPath()
  for (let i = 1; i < 7; i++) {
    const q = i / 7
    c.moveTo(x + X + g / 2 + (g / 2 + v) * q, y - h - f - v * .5 + (f + v * 1.5) * q)
    c.lineTo(x + X + b - g * .28 + v + g * .28 * q, y - h - f - v * .6 - s + (f + v * 1.4) * q)
  }
  c.stroke()
  if (o.kamin) poly('#a08c7c', [X + b * .62, -h - f * .8], [X + b * .62, -h - f * 1.5], [X + b * .68, -h - f * 1.5], [X + b * .68, -h - f * .8])
}

pixakuHimmel({
  id: 'zug', name: 'Zugfahrt', stimmung: 'reise', farbe: ['#7fb0dc', '#4f8038'], motive: ['gipfel', 'haus', 'baum', 'skyline'],
  ebenen: [
    /* Hochgebirge */
    { w: 1024, h: 256, mal(c, w, h, z) {
      pixakuGelaende(c, w, h, z, {
        tiefe: 84, grund: 4, neigung: .5, weite: 4.8, licht: [-.62, .56, .55],
        hoehe(x, t, rau) {
          let a = 1, f = 5, s = 0, v = 1
          for (let i = 0; i < 6; i++) {
            const r = 1 - Math.abs(rau(x * f + .31 * i, t * f * .62 + i * 9.7, f) * 2 - 1)
            s += a * v * r * r
            v = Math.min(1, r * r * 1.7)
            a *= .5
            f *= 2
          }
          return s * Math.sin(Math.min(1, t * 1.25) * Math.PI * .62) * (.58 + .62 * rau(x * 4, 3.3, 4)) * 112
        },
        farbe(aus, q, steil, l, t, r) {
          const schnee = Math.min(1, Math.max(0, (q - 62 - r * 46) / 16 - Math.max(0, steil - .40) * 7)), a = .26 + 1.02 * l
          const wiese = Math.min(1, Math.max(0, (66 + r * 30 - q) / 30)), k = .84 + .32 * r, w = 1 - wiese, e = 1 - schnee
          aus[0] = ((128 * w + 62 * wiese) * k * e + 248 * schnee) * a * 1.05
          aus[1] = ((122 * w + 88 * wiese) * k * e + 246 * schnee) * a
          aus[2] = ((120 * w + 62 * wiese) * k * e + 242 * schnee) * (a * .84 + .15)
        },
      })
    } },
    /* bewaldete Vorberge mit zwei Felsstufen für die Wasserfälle und einer Schlucht für den Viadukt */
    { w: 2048, h: 128, mal(c, w, h, z) {
      const nah = (x, m, b) => Math.exp(-(x - m) * (x - m) / b / b), stufe = (a, b, v) => { const q = Math.min(1, Math.max(0, (v - a) / (b - a))); return q * q * (3 - 2 * q) }
      const gruen = [[46, 78, 58], [38, 68, 54], [58, 88, 54], [72, 98, 56]]
      pixakuGelaende(c, w, h, z, {
        tiefe: 46, grund: 3, neigung: .47, weite: 7, licht: [-.62, .56, .55], baeume: 6200,
        hoehe(x, t, rau) {
          let q = (rau(x * 9, t * 2.2, 9) * 62 + rau(x * 23, t * 4 + 7, 23) * 26) * stufe(.0, .8, t) + rau(x * 96, t * 15, 96) * 5
          const schlucht = nah(x, .46, .030)
          q *= 1 - .88 * schlucht
          for (const [m, b, hoch] of [[.2, .034, 58], [.735, .026, 46]]) {
            const d = Math.abs(x - m) > .12 ? 0 : Math.min(1, 1.5 * nah(x + .016 * (rau(x * 64, t * 5, 64) - .5), m, b))
            if (d > .01) q = q * (1 - d) + d * (stufe(.40, .47, t + .05 * rau(x * 100, 2, 100)) * hoch * (.86 + .28 * rau(x * 50, 9, 50)) + 3 + t * 14 + rau(x * 200, t * 3, 200) * 5)
          }
          return q
        },
        farbe(aus, q, steil, l, t, r) {
          const fels = Math.min(1, Math.max(0, (steil - .5) * 6)), a = .34 + .86 * l, k = .78 + .44 * r
          aus[0] = (104 * (1 - fels) + 122 * fels * r * 1.7) * k * a * 1.04
          aus[1] = (132 * (1 - fels) + 118 * fels * r * 1.7) * k * a
          aus[2] = (70 * (1 - fels) + 114 * fels * r * 1.7) * k * (a * .86 + .12)
        },
        baum(x, t, q, steil, z, rau) {
          if (steil > 1.3 || Math.abs(x - .2) < .006 || Math.abs(x - .735) < .005 || rau(x * 30, t * 7, 30) < .42) return null
          const f = gruen[Math.floor(z() * 4)], g = 1.15 - .5 * t
          return z() < .8 ? [(9 + 6 * z()) * g, (2.3 + z()) * g, f, true] : [(6 + 3 * z()) * g, (3 + z()) * g, [f[0] + 34, f[1] + 26, f[2] - 6], false]
        },
      })
      /* Viadukt: Pfeiler und Bögen aus hellem Stein, links vom Licht gestreift */
      const x0 = 868, x1 = 1018, y = 72, n = 7, sp = (x1 - x0) / n
      c.fillStyle = '#b9ab98'
      c.beginPath()
      c.rect(x0 - 8, y, x1 - x0 + 16, 46)
      for (let i = 0; i < n; i++) {
        const a = x0 + i * sp + 2.6, b = x0 + (i + 1) * sp - 2.6, m = (a + b) / 2
        c.moveTo(a, y + 46)
        c.lineTo(a, y + 6 + (b - a) / 2)
        c.arc(m, y + 6 + (b - a) / 2, (b - a) / 2, Math.PI, 0)
        c.lineTo(b, y + 46)
        c.closePath()
      }
      c.fill('evenodd')
      c.fillStyle = 'rgba(70,66,84,.5)'
      for (let i = 1; i <= n; i++) c.fillRect(x0 + i * sp + .6, y + 12, 2.1, 34)
      c.fillStyle = '#d8ccb8'
      c.fillRect(x0 - 10, y - 2, x1 - x0 + 20, 3)
      c.fillStyle = 'rgba(70,66,84,.45)'
      c.fillRect(x0 - 10, y + 1, x1 - x0 + 20, 1.4)
      const p = pixakuPinsel(c, w, h, z)
      for (let i = 0; i < 64; i++) p.fichte(x0 - 14 + z() * (x1 - x0 + 28), y + 44 + z() * 12, 13 + 11 * z(), PIXAKU_TANNE, { tiefe: i, breit: .22, licht: .62 })
      p.fertig()
    } },
    /* Acht Motive am Talgrund, je 256 Punkte breit */
    { w: 2048, h: 256, mal(c, w, h, z) {
      const B = 250, p = pixakuPinsel(c, w, h, z), T = PIXAKU_TANNE, L = PIXAKU_LAUB, M = [[44, 50, 32], [84, 88, 40], [136, 132, 54], [186, 174, 76], [226, 212, 122]], G = [[40, 66, 38], [74, 102, 48], [122, 146, 66], [164, 176, 92]]
      const schatten = (x, b) => {
        for (let i = 0; i < 4; i++) {
          c.fillStyle = 'rgba(18,40,34,.11)'
          c.beginPath()
          c.ellipse(x + b * .35, B, b * (1.2 - i * .2), b * (.15 - i * .025), 0, 0, 7)
          c.fill()
        }
        p.gras(x + b * .1, B + 2, b * .8, G)
      }
      const fichte = (x, hh) => { schatten(x, hh * .2); p.fichte(x, B, hh, T, { tiefe: hh * .1 }) }
      const laub = (x, hh, f = L, o) => { schatten(x, hh * .3); p.laub(x, B, hh, f, o) }
      /* 0 Bauernhof unter der Linde */
      pixakuHaus(c, 104, B - 2, 146, z, { hoch: .33, first: .17, wand: '#efe4d2', seite: '#aeb0b4', holz: '#93663f', holzSeite: '#56402f', dach: '#77504a', dachHell: '#bd937a', fenster: [[.26, .16], [.78, .16], [.3, .72], [.7, .72], [.25, .16, 1], [.55, .16, 1], [.82, .16, 1], [.3, .68, 1], [.7, .68, 1]], tuer: true, balkon: true, kamin: true })
      p.gras(104, B + 2, 84, G)
      laub(210, 172, L, { tiefe: -60 })
      laub(18, 58, L, { fuss: .12, tiefe: 20 })
      /* 1 Fichtengruppe */
      for (const [x, q] of [[318, 150], [428, 132], [352, 196], [398, 222], [456, 92], [298, 88]]) fichte(x, q)
      /* 2 Kapelle */
      pixakuHaus(c, 640, B - 2, 100, z, { hoch: .42, first: .3, wand: '#f2e9da', seite: '#b3b4bd', dach: '#665a5c', dachHell: '#ad9a90', laden: '#d8d0c4', fenster: [[.5, .9], [.28, .4, 1], [.6, .4, 1]], tuer: true })
      c.fillStyle = '#f2e9da'
      c.fillRect(584, B - 122, 15, 122)
      c.fillStyle = '#a9aab4'
      c.fillRect(599, B - 122, 11, 121)
      c.fillStyle = '#4a4c54'
      c.fillRect(588, B - 110, 6, 10)
      c.fillStyle = '#6f4a40'
      c.beginPath()
      c.moveTo(580, B - 121)
      c.quadraticCurveTo(595, B - 140, 597, B - 178)
      c.quadraticCurveTo(600, B - 140, 614, B - 122)
      c.fill()
      c.fillStyle = 'rgba(255,214,180,.28)'
      c.beginPath()
      c.moveTo(580, B - 121)
      c.quadraticCurveTo(595, B - 140, 597, B - 178)
      c.lineTo(597, B - 121)
      c.fill()
      p.gras(640, B + 2, 62, G)
      fichte(727, 168)
      laub(548, 78)
      /* 3 Obstwiese */
      laub(812, 104, M)
      laub(886, 124, L)
      laub(966, 98, M)
      /* 4 alte Linde */
      laub(1150, 228, L, { breit: .42, ballen: 30, fuss: .17 })
      /* 5 Heustadel */
      pixakuHaus(c, 1386, B - 2, 96, z, { hoch: .3, first: .2, wand: '#9a7350', seite: '#564236', holz: '#9a7350', holzSeite: '#564236', dach: '#6f6462', dachHell: '#b5a392', fenster: [] })
      p.gras(1386, B + 2, 60, G)
      fichte(1484, 178)
      fichte(1514, 120)
      laub(1314, 66, L, { fuss: .12, breit: .46 })
      /* 6 Birken und Fichte */
      for (const [x, q] of [[1590, 158], [1640, 190], [1674, 142]]) laub(x, q, M, { breit: .2, fuss: .2, birke: true, ballen: 16 })
      fichte(1740, 150)
      /* 7 Gehölz */
      laub(1848, 74, L, { fuss: .1, breit: .5 })
      laub(1910, 104, L)
      fichte(1968, 130)
      laub(2004, 54, M, { fuss: .1, breit: .5 })
      p.fertig()
      /* etwas Korn, damit Wände und Dächer nicht glatt wirken */
      c.globalCompositeOperation = 'source-atop'
      for (let i = 0; i < 900; i++) {
        c.fillStyle = i % 2 ? 'rgba(255,240,220,.10)' : 'rgba(20,24,40,.10)'
        const q = [[30, 150], [586, 108], [1338, 100]][i % 3]
        c.fillRect(q[0] + z() * q[1], B - z() * 84, 2 + z() * 7, 1 + z() * 1.6)
      }
    } },
    /* Böschung: Gras, Halme, Blumen */
    { w: 1024, h: 128, mal(c, w, h, z) {
      const v = c.createLinearGradient(0, 30, 0, h)
      v.addColorStop(0, '#5f8440')
      v.addColorStop(1, '#2c4a30')
      c.fillStyle = v
      c.fillRect(0, 62, w, h)
      for (const [farbe, n, hoch, unten] of [['#2c4b2f', 900, 46, 8], ['#456b38', 1300, 46, 20], ['#6a8c45', 1100, 40, 36], ['#98a85c', 420, 48, 42]]) {
        c.strokeStyle = farbe
        c.lineWidth = 1.25
        c.beginPath()
        for (let i = 0; i < n; i++) {
          const x = z() * w, l = hoch * (.4 + .9 * z()), y = h - unten * z() - 24 + 26 * z(), b = (z() - .42) * l * .6
          for (const q of x < 40 ? [x, x + w] : x > w - 40 ? [x, x - w] : [x]) {
            c.moveTo(q, y)
            c.quadraticCurveTo(q + b * .2, y - l * .7, q + b, y - l)
          }
        }
        c.stroke()
      }
      /* Blüten in lockeren Trupps */
      for (let i = 0; i < 150; i++) {
        const q = Math.floor(z() * 7), x = (q * 149 + 40 + (z() + z() - 1) * 66 + w) % w, y = 46 + z() * 44, g = 1 + z() * .9
        c.fillStyle = [['#f3efe4', '#e8d8b0'], ['#e8c95a', '#d9b040'], ['#f3efe4', '#d8cfe0'], ['#a88fc8', '#c8b4dc'], ['#e8c95a', '#f3efe4'], ['#f3efe4', '#e8d8b0'], ['#c07a98', '#dca8ba']][q][i % 2]
        c.beginPath()
        c.ellipse(x, y, g * 1.3, g, 0, 0, 7)
        c.fill()
      }
    } },
    /* Vier nahe Bäume, je 512 Punkte breit */
    { w: 2048, h: 512, mal(c, w, h, z) {
      const p = pixakuPinsel(c, w, h, z)
      p.fichte(256, 511, 500, PIXAKU_TANNE, { breit: .2 })
      p.laub(768, 511, 480, [[44, 52, 34], [80, 88, 40], [130, 130, 52], [182, 172, 74], [226, 214, 124]], { breit: .24, fuss: .26, birke: true, ballen: 30, blatt: 3.6 })
      p.fichte(1206, 511, 340, PIXAKU_TANNE, { breit: .22 })
      p.fichte(1336, 511, 450, PIXAKU_TANNE, { breit: .19, tiefe: 30 })
      p.laub(1792, 511, 440, PIXAKU_LAUB, { breit: .42, fuss: .2, ballen: 34, blatt: 3.4 })
      p.fertig()
    } },
  ],
  glsl: `
  const float ZH = .225, UFER = .195, TEMPO = .076;
  float weg;
  vec3 himmel(float y, float x) {
    vec3 c = mix(vec3(.84, .90, .93), vec3(.50, .73, .91), smoothstep(.16, .36, y));
    c = mix(c, vec3(.20, .47, .78), smoothstep(.30, .70, y));
    return c + vec3(.30, .22, .10) * exp(-length(vec2(x + .35 * uAsp, y - .5)) * 3.);
  }
  vec4 ueber(vec4 o, vec3 dunst, float fern) { return vec4(mix(o.rgb, dunst * o.a, fern), o.a); }
  /* Alles hinter dem Talgrund. Für Spiegelungen wird y vorher am Ufer umgeklappt. */
  vec3 ferne(vec2 p, float y, float t, float tief) {
    vec3 c = himmel(y, p.x), dunst = vec3(.72, .82, .90);
    /* Wolken: Licht von links oben */
    vec2 k = vec2(p.x * 2.6 + weg * .05 + uSaat, y * 6.2);
    float w = wolke(k), wl = wolke3(k + vec2(-.22, .26)), v = smoothstep(.50, .74, w + .10 * sin(y * 24.)) * smoothstep(.17, .30, y);
    c = mix(c, mix(vec3(.70, .78, .88), vec3(1., .985, .95), smoothstep(-.10, .16, w - wl)), v * .9);
    /* hintere Kette gespiegelt und verblauend, dann die vordere */
    vec4 e = texture2D(uE0, vec2(-(p.x + weg * .004) * .60 + .2 + uSaat * .013, (y - .177) / .19)) * step(y, .365);
    e = ueber(e, mix(dunst, vec3(.56, .70, .86), .5), .62);
    c = mix(c, e.rgb / max(e.a, .01), smoothstep(.3, .8, e.a));
    float hub = .74 + .36 * rausch(vec2(p.x * 1.4 + weg * .012 + 9., 2.));
    k = vec2(p.x * .76 + weg * .0082 + uSaat * .017, (y - .183) / (.235 * hub));
    e = ueber(texture2D(uE0, k) * step(k.y, .99), dunst, .24 + .34 * smoothstep(.285, .185, y));
    c = c * (1. - e.a) + e.rgb;
    /* Vorberge */
    vec2 q = vec2(p.x * .51 + weg * .0165 + uSaat * .01, (y - UFER + .004) / .123);
    float berg = q.x * 2048.;
    e = texture2D(uE1, q);
    vec3 b = e.rgb;
    /* Wasserfälle: fallen nach unten, zerstäuben am Fuß */
    for (int i = 0; i < 2; i++) {
      vec3 o = i == 0 ? vec3(.2, .30, .72) : vec3(.735, .27, .64);
      float dx = (fract(q.x - o.x + .5) - .5) * 2048.;
      if (abs(dx) > 60.) continue;
      float h = (q.y - o.y) / (o.z - o.y), br = (i == 0 ? 4.4 : 3.) + 3.4 * (1. - h) + .8 * sin(h * 9.);
      float fl = rausch(vec2(dx * .9 + 20., h * 6. + t * 1.5)) * .6 + rausch(vec2(dx * 2.1, h * 13. + t * 2.3)) * .4;
      float m = smoothstep(br, br * .45, abs(dx)) * step(0., h) * smoothstep(1.03, .97, h);
      b = mix(b, mix(vec3(.66, .77, .86), vec3(.98, 1., 1.), fl), m * (.75 + .3 * fl));
      b = mix(b, vec3(.90, .95, .97), .6 * exp(-pow(dx / 20., 2.) - pow(h * 3.6 + .1, 2.)) * (.6 + .6 * rausch(vec2(dx * .2, h * 4. - t * .3))));
    }
    b = mix(b, dunst * e.a, .20 + .22 * smoothstep(.265, .19, y));
    return c * (1. - e.a) + b * 1.0;
  }
  /* Wasser im Tal: unter 0 See, darüber Land. w liegt in der Ebene des Talgrunds. */
  float land(vec2 w) { return rausch(vec2(w.x * .17 + uSaat, w.y * .22 + 4.)) - .50 + .10 * (rausch(w * 1.3) - .5); }
  /* Eine Reihe Motive auf der Höhe yb. Die Reihenfolge springt um drei Felder, damit nie zweimal dasselbe nebeneinander steht. */
  vec4 reihe(vec2 p, float yb, float n, float luecke) {
    float z = 1. / (ZH - yb), x = p.x * z + weg + n * 3.7, i = floor(x / .60);
    vec2 h = hash2(vec2(mod(i, 997.), n * 7.3 + floor(uSaat))), g = hash2(vec2(mod(i, 991.), n + 40.));
    float m = (i + .5) * .60, gr = .36 + .10 * g.x, f = (x - m) / gr, v = (p.y - yb - (g.y - .5) * .07 / z) * z / gr;
    f = (f + (h.y - .5) * .26) * (g.x < .5 ? 1. : -1.);
    float da = step(h.x, luecke) * step(abs(f), .49) * step(0., v) * step(v, .97) * step(.034, land(vec2(m - n * 3.7, z)));
    float k = mod(i * 3. + n * 2. + floor(uSaat), 8.);
    /* Kapellen bleiben selten */
    if (k == 2. && g.y > .4) k = 4.;
    return texture2D(uE2, vec2((k + .5 + f) / 8., v + .012)) * da * smoothstep(.0, .030, v + .012 * sin(f * 90.));
  }
  vec3 szene(vec2 p, vec2 s, float t) {
    weg = t * TEMPO;
    p.y -= uPan.y * .05;
    float y = p.y;
    vec3 c, dunst = vec3(.72, .82, .90);
    float z = 1. / max(ZH - y, .02);
    vec2 w = vec2((p.x + uPan.x * .1) * z + weg, z);
    float l = land(w);
    vec2 fp = vec2(p.x + uPan.x * .03, y);
    float see = step(y, UFER) * smoothstep(.012, -.012, l), yy = y;
    vec2 wl = vec2(0.);
    if (y < UFER) {
      /* ruhiges Wasser: kleine Wellen verzerren das Spiegelbild, nach vorn stärker */
      wl = vec2(rausch(vec2(w.x * 11., z * 60. + t * .5)), rausch(vec2(w.x * 5. + 9., z * 27. - t * .35))) - .5;
      yy = 2. * UFER - y + wl.x * .018 + wl.y * .03 * smoothstep(.15, -.4, y);
      fp.x += wl.y * .006;
    }
    c = ferne(fp, yy, t, 0.);
    if (y < UFER) {
      float nah = smoothstep(.1, -.5, y), sch = rausch(vec2(w.x * .55 - t * .02, w.y * .8)), schatten = smoothstep(.34, .66, sch);
      vec3 wasser = mix(c * vec3(.82, .92, .95), vec3(.05, .29, .33), .24 + .34 * nah) + .10 * smoothstep(.10, .55, wl.x + wl.y) * vec3(.9, 1., 1.);
      wasser *= .86 + .14 * schatten;
      /* Talwiesen: weiche Flecken, Grasnarbe, darüber ziehende Wolkenschatten */
      float a = rausch(w * vec2(.9, 1.5)), b = wolke3(w * vec2(7., 9.)), fein = (rausch(mat2(41., 30., -36., 44.) * w) * .6 + rausch(mat2(70., -52., 60., 78.) * w) * .55) * smoothstep(7., 1.6, z);
      vec3 wiese = mix(vec3(.27, .45, .24), vec3(.45, .575, .30), smoothstep(.2, .8, a * .7 + b * .35));
      wiese = mix(wiese, vec3(.62, .62, .38), .42 * smoothstep(.56, .78, rausch(w * vec2(.7, 1.1) + 21.)));
      wiese *= .82 + .38 * b + .22 * fein;
      wiese *= mix(vec3(.66, .74, .84), vec3(1.08, 1.05, .98), schatten);
      wiese = mix(wiese, dunst, .58 * smoothstep(2.4, 20., z));
      /* Ufer: schmaler Kies, darunter dunkler Saum im Wasser */
      wiese = mix(vec3(.62, .60, .52) * (.8 + .5 * fein), wiese, smoothstep(.004, .020, l + .012 * b));
      wiese *= 1. - .22 * exp(-pow((l - .022) * 110., 2.));
      wasser = mix(wasser, vec3(.34, .50, .42), .45 * smoothstep(-.035, .0, l));
      c = mix(wiese, mix(wasser, dunst, .5 * smoothstep(5., 24., z)), see);
    }
    /* Motive am Talgrund in drei Tiefen */
    vec2 q = p + vec2(uPan.x * .06, 0.);
    vec4 e = ueber(reihe(q, .140, 1., .85), dunst, .40);
    c = c * (1. - e.a) + e.rgb;
    e = ueber(reihe(q + vec2(uPan.x * .01, 0.), .070, 4., .7), dunst, .27);
    c = c * (1. - e.a) + e.rgb;
    e = ueber(reihe(q + vec2(uPan.x * .03, 0.), -.065, 2., .6), dunst, .13);
    c = c * (1. - e.a) + e.rgb;
    e = ueber(reihe(q + vec2(uPan.x * .07, 0.), -.325, 3., .66), dunst, .04);
    c = c * (1. - e.a) + e.rgb;
    /* Böschung und nahe Bäume */
    float nx = p.x + uPan.x * .2, hub = .05 * rausch(vec2(nx * 1.3 + weg * .9, 5.)), zn = .70;
    float i = floor((nx + weg * zn) / .62);
    vec2 h = hash2(vec2(mod(i, 983.), 71. + floor(uSaat)));
    float f = (nx + weg * zn - (i + .5) * .62) / .43 + (h.y - .5) * .36, v = (y + .435 - hub) / (.43 * (.85 + .3 * h.y));
    f += .010 * v * v * sin(t * .8 + i);
    float da = step(h.x, .44) * step(abs(f), .495) * step(0., v) * step(v, .99);
    e = texture2D(uE4, vec2((floor(h.x * 4. / .44) + .5 + (h.y < .5 ? f : -f)) / 4., v), .7) * da;
    c = c * (1. - e.a) + e.rgb;
    v = (y + .475 - hub * .9) / .135;
    e = texture2D(uE3, vec2((nx + weg * .68) * 1.02 + .012 * v * v * sin(t * 1.1 + nx * 9.), v), .8) * step(v, .99);
    c = c * (1. - e.a) + e.rgb;
    v = (y + .590 - hub * .9) / .15;
    e = texture2D(uE3, vec2((nx * .86 + weg * .66) + .43 + .012 * v * v * sin(t + nx * 8.), v), 1.2) * step(v, .99);
    return c * (1. - e.a) + e.rgb * .82;
  }`,
})
