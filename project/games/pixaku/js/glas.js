/* ---------- Buntglas: Lichtkarten und flache Glassteine ----------
   Das Brett ist ein Leuchttisch: Jeder gesetzte Block färbt das Licht auf dem Boden um sich herum und den Raum hinter dem Brett.
   glasLight rechnet diese Lichtkarten aus, beide Ansichten benutzen sie. glasTile zeichnet einen Stein für 2D, Startseite und Schriftzug. */
const GLAS_PAD = 2, GLAS_HALO = 24, GLAS_REACH = .9

/* Weichzeichnen in zwei Richtungen mit fünf Stützstellen, RGBA als Gleitkommazahlen */
function glasBlur(a, w, h, rounds) {
  const b = new Float32Array(a.length), k0 = .38, k1 = .24, k2 = .07
  for (let n = 0; n < rounds; n++) {
    for (const [src, dst, step, len, other, jump] of [[a, b, 4, w, h, w * 4], [b, a, w * 4, h, w, 4]]) {
      for (let o = 0; o < other; o++) {
        for (let i = 0; i < len; i++) {
          const p = o * jump + i * step,
            l1 = i > 0 ? p - step : p, l2 = i > 1 ? l1 - step : l1,
            r1 = i < len - 1 ? p + step : p, r2 = i < len - 2 ? r1 + step : r1
          for (let c = 0; c < 4; c++) dst[p + c] = src[p + c] * k0 + (src[l1 + c] + src[r1 + c]) * k1 + (src[l2 + c] + src[r2 + c]) * k2
        }
      }
    }
  }
  return a
}

/* Merkt sich, welche Felder sich geändert haben. light und board holen sich ihren Anteil getrennt ab. */
const glasJoin = (a, b) => a ? [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])] : b
function glasTouch(g, r) {
  const b = [r.x, r.y, r.x + r.w, r.y + r.h]
  g.ver++
  g.dirtyLight = glasJoin(g.dirtyLight, b)
  g.dirtyBoard = glasJoin(g.dirtyBoard, b)
}

/* Drei Karten zum Spielstand g: sharp (Farbe je Feld), glow (weich, für den Boden), halo (grob und weit, für den Raum).
   Farben sind mit der Deckung malgenommen. Nach einem Zug wird nur die Umgebung der geänderten Felder neu gerechnet. */
function glasLight(g) {
  let L = g.light
  if (L && L.ver === g.ver) return L
  const P = GLAS_PAD, { W, H: GH } = g, w = W + P * 2, h = GH + P * 2, H = GLAS_HALO, span = 1 + GLAS_REACH * 2, cell = H * H / (span * span * W * GH)
  if (!L) L = { w, h, sharp: new Uint8Array(w * h * 4), src: new Float32Array(w * h * 4), glow: new Uint8Array(w * h * 4), wide: new Float32Array(H * H * 4), rgb: {}, full: true }
  const [x0, y0, x1, y1] = L.full || !g.dirtyLight ? [0, 0, W, GH] : g.dirtyLight, { sharp, src, wide } = L,
    rgbOf = c => L.rgb[c] || (L.rgb[c] = hex2rgb(c))
  for (let y = y0; y < y1; y++) {
    const qy = Math.floor((y / GH + GLAS_REACH) / span * H) * H
    for (let x = x0; x < x1; x++) {
      const i = y * W + x, p = ((y + P) * w + x + P) * 4, r = g.rects.get(g.cellR[i]), on = r && r.valid,
        /* Farbige Zahlen glimmen schon, bevor ihr Block liegt */
        a = on ? 1 : g.diff.color && g.clueAt[i] >= 0 ? .45 : 0,
        c = on ? rgbOf(r.col) : a ? rgbOf(g.puz.colors[g.puz.cells[i]]) : null, q = (qy + Math.floor((x / W + GLAS_REACH) / span * H)) * 4
      for (let k = 0; k < 4; k++) {
        const v = a ? (k < 3 ? c[k] : 255) * a : 0
        wide[q + k] += (v - src[p + k]) * cell
        src[p + k] = v
        sharp[p + k] = on ? v : 0
      }
    }
  }
  /* Der Schein reicht vier Felder weit. Gerechnet wird ein Ausschnitt mit weiteren vier Feldern Vorlauf. */
  const lim = (v, hi) => Math.max(0, Math.min(hi, v)),
    a = [lim(x0 + P - 8, w), lim(y0 + P - 8, h), lim(x1 + P + 8, w), lim(y1 + P + 8, h)], b = [lim(x0 + P - 4, w), lim(y0 + P - 4, h), lim(x1 + P + 4, w), lim(y1 + P + 4, h)],
    aw = a[2] - a[0], ah = a[3] - a[1], cut = new Float32Array(aw * ah * 4)
  for (let y = 0; y < ah; y++) cut.set(src.subarray(((y + a[1]) * w + a[0]) * 4, ((y + a[1]) * w + a[2]) * 4), y * aw * 4)
  glasBlur(cut, aw, ah, 2)
  for (let y = b[1]; y < b[3]; y++) {
    const from = ((y - a[1]) * aw + b[0] - a[0]) * 4, to = (y * w + b[0]) * 4, n = (b[2] - b[0]) * 4
    for (let k = 0; k < n; k++) L.glow[to + k] = Math.min(255, cut[from + k])
  }
  g.dirtyLight = null
  return g.light = {
    ver: g.ver, w, h, sharp, src, wide, rgb: L.rgb, glow: L.glow, was: L.full ? null : L, box: L.full ? [0, 0, w, h] : b,
    halo: Uint8Array.from(glasBlur(Float32Array.from(wide), H, H, 5), v => Math.max(0, Math.min(255, v))),
  }
}

/* Eine Karte als kleine Leinwand für die 2D-Ansicht. box begrenzt die Auffrischung einer vorhandenen Leinwand. */
function glasMap(data, w, h, gain, old, box) {
  const cv = old || document.createElement('canvas'), [x0, y0, x1, y1] = old ? box : [0, 0, w, h]
  if (!old) {
    cv.width = w
    cv.height = h
  }
  const c = cv.getContext('2d'), d = c.createImageData(x1 - x0, y1 - y0)
  let o = 0
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++, o += 4) {
      const i = (y * w + x) * 4, a = data[i + 3]
      if (!a) continue
      for (let k = 0; k < 3; k++) d.data[o + k] = Math.min(255, data[i + k] * 255 / a)
      d.data[o + 3] = Math.min(255, a * gain)
    }
  }
  c.putImageData(d, x0, y0)
  return cv
}

/* Licht und Schatten eines Steins, einmal für ein Feld gerechnet und in neun Teilen auf jede Größe gezogen.
   Weiß heißt heller, Schwarz heißt dunkler, die Farbe kommt vom Block darunter. */
const GLAS_CELL = 96, GLAS_CUT = 40
let glasSkin = null
function glasRelief() {
  if (glasSkin) return glasSkin
  const n = GLAS_CELL, cv = document.createElement('canvas')
  cv.width = cv.height = n
  const c = cv.getContext('2d'), d = c.createImageData(n, n), rad = .15, bev = .1, half = .5
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const x = (i + .5) / n - .5, y = (j + .5) / n - .5,
        qx = Math.abs(x) - half + rad, qy = Math.abs(y) - half + rad,
        ox = Math.max(qx, 0), oy = Math.max(qy, 0), len = Math.hypot(ox, oy),
        depth = rad - len - Math.min(Math.max(qx, qy), 0)
      let nx = 0, ny = 0
      if (len > 0) {
        nx = ox / len * Math.sign(x)
        ny = oy / len * Math.sign(y)
      } else if (qx > qy) nx = Math.sign(x)
      else ny = Math.sign(y)
      const facing = -(nx * .55 + ny * .83), slope = Math.max(0, 1 - depth / bev), inner = Math.exp(-Math.max(0, depth - bev) * 11)
      /* Fase: oben links Glanz, unten rechts Schatten. Dahinter sammelt sich das Licht genau umgekehrt. */
      let v = facing > 0 ? facing * Math.pow(slope, .7) * .62 : facing * slope * .5
      if (slope === 0) v += -facing * inner * (facing > 0 ? .2 : .3)
      const line = Math.exp(-Math.pow((depth - bev) / .014, 2)) * Math.max(0, facing) * .4
      v += line
      const k = (j * n + i) * 4, edge = Math.min(1, Math.max(0, depth * n))
      d.data[k] = d.data[k + 1] = d.data[k + 2] = v > 0 ? 255 : 0
      d.data[k + 3] = Math.min(1, Math.abs(v)) * edge * 255
    }
  }
  c.putImageData(d, 0, 0)
  return glasSkin = cv
}

const glasFills = {}
/* Farbverlauf eines Steins auf der Einheitsfläche: oben links tief, unten rechts vom Licht durchschienen */
function glasFill(c, col) {
  if (glasFills[col]) return glasFills[col]
  const [r, g, b] = hex2rgb(col), g0 = c.createLinearGradient(.08, 0, .92, 1),
    mix = (f, w) => rgb2hex(...[r, g, b].map(v => Math.max(0, Math.min(255, v * f + w))))
  const dark = Math.max(0, 1 - 3.2 * Math.max(r, g, b) / 255) * 20
  g0.addColorStop(0, mix(.8, dark))
  g0.addColorStop(.55, mix(1, 2 + dark))
  g0.addColorStop(1, mix(1.12, 16 + dark))
  return glasFills[col] = g0
}

function glasPath(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2)
  c.beginPath()
  if (r < .5) {
    c.rect(x, y, w, h)
    return
  }
  c.moveTo(x + r, y)
  c.arcTo(x + w, y, x + w, y + h, r)
  c.arcTo(x + w, y + h, x, y + h, r)
  c.arcTo(x, y + h, x, y, r)
  c.arcTo(x, y, x + w, y, r)
  c.closePath()
}

/* Ein flacher Glasstein. s ist die Feldgröße, k blendet die Steinform aus (1 Stein, 0 reines Pixel), cols und rows sind die Felder darin. */
function glasTile(c, x, y, w, h, col, s, k, cols, rows) {
  if (k < .02) {
    c.fillStyle = col
    c.fillRect(x, y, w, h)
    return
  }
  const gap = Math.min(2, s * .035) * k
  x += gap
  y += gap
  w -= gap * 2
  h -= gap * 2
  glasPath(c, x, y, w, h, s * .15 * k)
  c.save()
  c.translate(x, y)
  c.scale(w, h)
  c.fillStyle = glasFill(c, col)
  c.fill()
  c.restore()
  /* Feine Ätzlinien zählen die Felder im Stein */
  if (s >= 16 && (cols > 1 || rows > 1)) {
    const t = Math.max(.75, s * .022), m = s * .17
    c.globalAlpha *= k
    for (const [n, side] of [[cols, 1], [rows, 0]]) {
      for (let i = 1; i < n; i++) {
        const p = i * s - gap
        c.fillStyle = 'rgba(0,0,0,.13)'
        side ? c.fillRect(x + p - t, y + m, t, h - m * 2) : c.fillRect(x + m, y + p - t, w - m * 2, t)
        c.fillStyle = 'rgba(255,255,255,.15)'
        side ? c.fillRect(x + p, y + m, t, h - m * 2) : c.fillRect(x + m, y + p, w - m * 2, t)
      }
    }
    c.globalAlpha /= k
  }
  const im = glasRelief(), n = GLAS_CELL, q = GLAS_CUT, e = Math.min(s * q / n, w / 2, h / 2),
    X = [[0, q, x, e], [q, n - q * 2, x + e, w - e * 2], [n - q, q, x + w - e, e]],
    Y = [[0, q, y, e], [q, n - q * 2, y + e, h - e * 2], [n - q, q, y + h - e, e]]
  c.globalAlpha *= k
  for (const [sx, sw, dx, dw] of X) if (dw > .01) for (const [sy, sh, dy, dh] of Y) if (dh > .01) c.drawImage(im, sx, sy, sw, sh, dx, dy, dw, dh)
  c.globalAlpha /= k
}

/* ---------- 2D-Brett ----------
   Das ruhende Brett liegt als fertiges Bild bereit. Beim Schieben und Aufziehen wird es nur noch verschoben,
   neu gezeichnet wird es, wenn sich ein Block, der Zoom oder der Ausschnitt ändert. */
const glasLayer = { cv: null, key: '' }

/* Leere Mulde eines Feldes, n Bildpunkte breit */
function glasWell(n) {
  if (glasLayer.wellOf === n) return glasLayer.well
  const so = document.createElement('canvas')
  so.width = so.height = n
  const o = so.getContext('2d'), u = n * .075, z = n - u * 2, r = n * .14
  /* Mulde: innen dunkler, Schatten oben links, Lichtkante unten rechts */
  glasPath(o, u, u, z, z, r)
  o.fillStyle = 'rgba(2,6,11,.5)'
  o.fill()
  o.save()
  o.clip()
  const g = o.createLinearGradient(u, u, u + z, u + z)
  g.addColorStop(0, 'rgba(0,0,0,.42)')
  g.addColorStop(.4, 'rgba(0,0,0,0)')
  g.addColorStop(1, 'rgba(190,220,255,.07)')
  o.fillStyle = g
  o.fillRect(0, 0, n, n)
  o.restore()
  const e = o.createLinearGradient(u, u, u + z, u + z)
  e.addColorStop(0, 'rgba(0,0,0,.5)')
  e.addColorStop(.5, 'rgba(160,190,220,.05)')
  e.addColorStop(1, 'rgba(190,215,240,.3)')
  o.strokeStyle = e
  o.lineWidth = Math.max(1, n * .022)
  o.stroke()
  glasLayer.wellOf = n
  return glasLayer.well = so
}

function glasFloor(c, s, x0, y0, x1, y1, k) {
  const L = glasLight(G), P = GLAS_PAD, w = (x1 - x0) * s, h = (y1 - y0) * s
  c.fillStyle = '#0a1119'
  c.fillRect(0, 0, w, h)
  if (L !== glasLayer.light) {
    const part = L.was && L.was === glasLayer.light
    glasLayer.glow = glasMap(L.glow, L.w, L.h, .62, part && glasLayer.glow, L.box)
    glasLayer.sharp = glasMap(L.sharp, L.w, L.h, .55, part && glasLayer.sharp, L.box)
    glasLayer.light = L
  }
  c.imageSmoothingEnabled = true
  c.imageSmoothingQuality = 'medium'
  /* nur den sichtbaren Teil der Karten aufziehen */
  const spread = (im, dx, dy) => {
    const a = Math.max(0, x0 + P - 2), b = Math.max(0, y0 + P - 2), m = Math.min(L.w, x1 + P + 2) - a, n = Math.min(L.h, y1 + P + 2) - b
    c.drawImage(im, a, b, m, n, (a - P - x0 + dx) * s, (b - P - y0 + dy) * s, m * s, n * s)
  }
  spread(glasLayer.glow, 0, 0)
  if (s < 7 || k <= 0) return
  const so = glasWell(Math.max(2, Math.round(s * dpr)))
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const q = G.rects.get(G.cellR[y * G.W + x])
    if (!q || !q.valid) c.drawImage(so, (x - x0) * s, (y - y0) * s, s, s)
  }
  /* Farbiger Schein, den die Steine nach unten rechts auf den Boden werfen */
  c.globalCompositeOperation = 'screen'
  spread(glasLayer.sharp, .3, .34)
  c.globalCompositeOperation = 'source-over'
}

function glasNumber(c, n, px, py, s, ink, on) {
  c.font = `700 ${Math.min(34, s * (n > 9 ? .46 : .56) * (on ? .9 : 1))}px PixNum,Figtree,system-ui,sans-serif`
  c.fillStyle = ink === '#ffffff' ? 'rgba(0,0,0,.35)' : 'rgba(255,255,255,.4)'
  c.fillText(n, px + s / 2, py + s / 2 + 1 + Math.max(.8, s * .03))
  c.fillStyle = ink
  c.fillText(n, px + s / 2, py + s / 2 + 1)
}

/* Zeichnet Steine, Zahlen und offene Rechtecke des Ausschnitts. skip(r) lässt Blöcke aus, die sich gerade bewegen. */
function glasBoard(c, s, x0, y0, x1, y1, k, skip) {
  const { W, puz } = G, colr = G.diff.color
  if (s < 9) {
    c.imageSmoothingEnabled = false
    c.drawImage(G.paint, -x0 * s, -y0 * s, W * s, G.H * s)
  }
  for (const r of G.rects.values()) {
    if (r.x >= x1 || r.y >= y1 || r.x + r.w <= x0 || r.y + r.h <= y0) continue
    const x = (r.x - x0) * s, y = (r.y - y0) * s, w = r.w * s, h = r.h * s
    if (r.valid) {
      if (s >= 9 && !skip(r)) glasTile(c, x, y, w, h, r.col, s, 1, r.w, r.h)
    } else {
      glasPath(c, x + 2, y + 2, w - 4, h - 4, s * .15)
      c.fillStyle = r.wrong ? 'rgba(255,70,120,.3)' : 'rgba(205,228,255,.13)'
      c.fill()
      if (s >= 6) {
        c.setLineDash([s * .16, s * .12])
        c.lineCap = 'round'
        c.strokeStyle = r.wrong ? '#ff6b98' : 'rgba(225,240,255,.75)'
        c.lineWidth = Math.max(1.2, s * .05)
        c.stroke()
        c.setLineDash([])
      }
    }
  }
  if (s < 5) return
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  for (const sr of puz.rects) {
    const n = sr.w * sr.h
    if (n === 1 || sr.cx < x0 || sr.cy < y0 || sr.cx >= x1 || sr.cy >= y1) continue
    const i = sr.cy * W + sr.cx, r = G.rects.get(G.cellR[i]), on = r && r.valid
    if (on && skip(r)) continue
    const col = puz.colors[puz.cells[i]], px = (sr.cx - x0) * s, py = (sr.cy - y0) * s
    if (on) {
      if (s < 14) continue
      c.globalAlpha = .72
      glasNumber(c, n, px, py, s, inkOn(r.col), true)
      c.globalAlpha = 1
      continue
    }
    const m = s * .11
    if (s < 14) {
      c.fillStyle = colr ? col : 'rgba(220,235,250,.75)'
      c.fillRect(px + s * .28, py + s * .28, s * .44, s * .44)
      continue
    }
    glasTile(c, px + m, py + m, s - m * 2, s - m * 2, colr ? col : '#33465a', s * .9, 1, 1, 1)
    glasNumber(c, n, px, py, s, colr ? inkOn(col) : '#ffffff')
  }
}

/* Rahmen und Widerschein im Raum. Schein und Schlagschatten sind weich, darum reicht ein kleines vorbereitetes Bild. */
function glasFrame(c, ox, oy, bw, bh, wt) {
  const L = glasLight(G), e = GLAS_REACH, f = 9
  if (glasLayer.haloOf !== L) {
    glasLayer.haloOf = L
    const n = 128, back = glasLayer.halo || document.createElement('canvas'), z = n / (1 + e * 2)
    back.width = back.height = n
    const b = back.getContext('2d')
    b.imageSmoothingEnabled = true
    b.drawImage(glasMap(L.halo, GLAS_HALO, GLAS_HALO, .85), 0, 0, n, n)
    for (let i = 0; i < 7; i++) {
      b.fillStyle = 'rgba(2,5,9,.16)'
      glasPath(b, z * e - i * .7, z * e - i * .7 + 1.5, z + i * 1.4, z + i * 1.4, i + 1)
      b.fill()
    }
    glasLayer.halo = back
  }
  c.imageSmoothingEnabled = true
  c.globalAlpha = .75 + .25 * wt
  c.drawImage(glasLayer.halo, ox - bw * e, oy - bh * e, bw * (1 + e * 2), bh * (1 + e * 2))
  c.globalAlpha = 1
  glasPath(c, ox - f, oy - f, bw + f * 2, bh + f * 2, 7)
  const g = c.createLinearGradient(ox, oy - f, ox + bw * .4, oy + bh + f)
  g.addColorStop(0, '#46566a')
  g.addColorStop(.18, '#232e3b')
  g.addColorStop(1, '#121922')
  c.fillStyle = g
  c.fill()
  c.lineWidth = 1
  c.strokeStyle = 'rgba(210,230,250,.35)'
  c.stroke()
  c.strokeStyle = 'rgba(0,0,0,.75)'
  c.lineWidth = 2
  c.strokeRect(ox - 1, oy - 1, bw + 2, bh + 2)
}

/* Das Brett in 2D zu einem Zeitpunkt */
function glasDraw(c, now) {
  const { W, H } = G, s = V.s, ox = V.ox, oy = V.oy, bw = W * s, bh = H * s, wt = G.winT, L = glasLayer,
    fresh = r => now - r.t0 < 300, busy = now < G.animUntil + 60
  c.setTransform(dpr, 0, 0, dpr, 0, 0)
  c.clearRect(0, 0, cw, ch)
  if (ox > 0 || oy > 0 || ox + bw < cw || oy + bh < ch) glasFrame(c, ox, oy, bw, bh, wt)
  /* Sichtbarer Ausschnitt in Feldern, mit Vorrat zum Schieben */
  const see = p => [Math.max(0, Math.floor(-ox / s - p)), Math.max(0, Math.floor(-oy / s - p)), Math.min(W, Math.ceil((cw - ox) / s + p)), Math.min(H, Math.ceil((ch - oy) / s + p))],
    now4 = see(0), key = [G.won, L.font, L.wake].join(), ver = G.ver + (busy ? '*' : '')
  const zoom = L.s ? s / L.s : 0, inside = L.box && now4[0] >= L.box[0] && now4[1] >= L.box[1] && now4[2] <= L.box[2] && now4[3] <= L.box[3],
    pinching = pinch || tween, same = L.g === G && L.key === key && L.dpr === dpr
  if (!same || !inside || (pinching ? zoom < .6 || zoom > 1.7 : zoom !== 1)) {
    const box = see(Math.min(6, 90 / s)), w = (box[2] - box[0]) * s, h = (box[3] - box[1]) * s
    if (!L.cv) {
      L.cv = document.createElement('canvas')
      L.c = L.cv.getContext('2d', { alpha: false })
    }
    const pw = Math.max(1, Math.ceil(w * dpr)), ph = Math.max(1, Math.ceil(h * dpr))
    if (L.cv.width !== pw || L.cv.height !== ph) {
      L.cv.width = pw
      L.cv.height = ph
    }
    L.c.setTransform(dpr, 0, 0, dpr, 0, 0)
    glasFloor(L.c, s, ...box, 1)
    if (!G.won) glasBoard(L.c, s, ...box, 1, r => busy && fresh(r))
    Object.assign(L, { g: G, key, s, box, dpr, w, h, ver, hot: busy ? G.dirtyBoard : null })
    G.dirtyBoard = null
  } else if (L.ver !== ver && !pinching) {
    /* Nur die Umgebung der geänderten Felder auffrischen, auf ganze Bildpunkte begrenzt */
    const hot = G.dirtyBoard ? glasJoin(L.hot, G.dirtyBoard) : L.hot
    if (hot) {
      const b = L.box, e = 4.6, px = v => Math.round(v * s * dpr) / dpr, x0 = px(Math.max(0, hot[0] - e - b[0])), y0 = px(Math.max(0, hot[1] - e - b[1])),
        x1 = px(Math.min(b[2], hot[2] + e) - b[0]), y1 = px(Math.min(b[3], hot[3] + e) - b[1]), sub = [Math.max(b[0], Math.floor(hot[0] - e) - 1), Math.max(b[1], Math.floor(hot[1] - e) - 1), Math.min(b[2], Math.ceil(hot[2] + e) + 1), Math.min(b[3], Math.ceil(hot[3] + e) + 1)]
      if (x1 > x0 && y1 > y0 && sub[2] > sub[0] && sub[3] > sub[1]) {
        L.c.save()
        L.c.beginPath()
        L.c.rect(x0, y0, x1 - x0, y1 - y0)
        L.c.clip()
        L.c.translate((sub[0] - b[0]) * s, (sub[1] - b[1]) * s)
        glasFloor(L.c, s, ...sub, 1)
        if (!G.won) glasBoard(L.c, s, ...sub, 1, r => busy && fresh(r))
        L.c.restore()
      }
    }
    L.hot = busy ? hot : null
    L.ver = ver
    G.dirtyBoard = null
  }
  const z = s / L.s
  if (z === 1) {
    /* auf ganze Bildpunkte einrasten, sonst werden die Zahlen beim Schieben unscharf */
    const sx = Math.round((ox + L.box[0] * s) * dpr) / dpr, sy = Math.round((oy + L.box[1] * s) * dpr) / dpr
    c.drawImage(L.cv, 0, 0, L.cv.width, L.cv.height, sx, sy, L.cv.width / dpr, L.cv.height / dpr)
  } else c.drawImage(L.cv, ox + L.box[0] * s, oy + L.box[1] * s, L.w * z, L.h * z)
  if (G.won) {
    glasWin(c, now, now4)
    return
  }
  if (busy) for (const r of G.rects.values()) if (r.valid && fresh(r) && s >= 9) glasDrop(c, r, now)
  if (drag) glasDrag(c, now)
}

/* Ein neuer Block federt auf und blitzt */
function glasDrop(c, r, now) {
  const s = V.s, t = Math.max(0, Math.min(1, (now - r.t0) / 300)), w = r.w * s, h = r.h * s,
    e = 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2), sc = .72 + .28 * e, i = r.k >= 0 ? G.puz.rects[r.k] : null
  c.save()
  c.translate(V.ox + (r.x + r.w / 2) * s, V.oy + (r.y + r.h / 2) * s)
  c.scale(sc, sc)
  c.globalAlpha = Math.min(1, t * 4)
  c.shadowColor = r.col
  c.shadowBlur = s * 1.1 * (1 - t) * dpr
  glasTile(c, -w / 2, -h / 2, w, h, r.col, s, 1, r.w, r.h)
  c.shadowColor = 'transparent'
  glasPath(c, -w / 2, -h / 2, w, h, s * .15)
  c.fillStyle = `rgba(255,255,255,${.75 * (1 - t) * (1 - t)})`
  c.fill()
  if (i && r.w * r.h > 1 && s >= 14) {
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.globalAlpha = .72
    glasNumber(c, r.w * r.h, (i.cx - r.x) * s - w / 2, (i.cy - r.y) * s - h / 2, s, inkOn(r.col), true)
  }
  c.restore()
}

/* Aufziehen: die Auswahl gleitet dem Finger nach und leuchtet in ihrer Farbe, sobald sie passt */
const glasSel = { at: null, t: 0 }
function glasEase(d, now) {
  const q = glasSel, dt = Math.min(50, now - q.t)
  q.t = now
  if (!q.at || q.drag !== drag) {
    q.at = [d.x, d.y, d.w, d.h]
    q.drag = drag
  }
  const f = reduce ? 1 : 1 - Math.exp(-dt / 38), to = [d.x, d.y, d.w, d.h]
  let far = 0
  for (let i = 0; i < 4; i++) {
    q.at[i] += (to[i] - q.at[i]) * f
    far = Math.max(far, Math.abs(to[i] - q.at[i]))
  }
  if (far < .004) q.at = to
  q.moving = far >= .004
  return q.at
}
function glasDrag(c, now) {
  const d = dragRect(), e = evalRect(d.x, d.y, d.w, d.h), bl = blockedAt(d.x, d.y, d.w, d.h), s = V.s, [ax, ay, aw, ah] = glasEase(d, now),
    x = V.ox + ax * s, y = V.oy + ay * s, w = aw * s, h = ah * s, col = bl ? '#ff5d8f' : e.valid ? e.col : '#dcebfa'
  c.save()
  c.shadowColor = col
  c.shadowBlur = s * .7 * dpr
  glasPath(c, x + 1, y + 1, w - 2, h - 2, s * .15)
  c.globalAlpha = e.valid && !bl ? .62 : .2
  c.fillStyle = col
  c.fill()
  c.shadowBlur = s * .3 * dpr
  c.globalAlpha = 1
  c.strokeStyle = bl ? '#ff8fb0' : '#ffffff'
  c.lineWidth = Math.max(2, s * .07)
  c.stroke()
  c.restore()
}

/* Sieg: Die Steine springen als Welle auf und verschmelzen zum reinen Bild */
function glasWin(c, now, see) {
  const s = V.s, ox = V.ox, oy = V.oy, hops = []
  if (s < 9 || G.winT >= 1) {
    c.imageSmoothingEnabled = false
    c.drawImage(G.paint, ox, oy, G.W * s, G.H * s)
  } else {
    for (const r of G.rects.values()) {
      if (!r.valid || r.x >= see[2] || r.y >= see[3] || r.x + r.w <= see[0] || r.y + r.h <= see[1]) continue
      const [hop, k] = wv(r, now)
      if (hop > 0) hops.push([r, hop])
      else glasTile(c, ox + r.x * s, oy + r.y * s, r.w * s, r.h * s, r.col, s, k, r.w, r.h)
    }
    for (const [r, hop] of hops) {
      const w = r.w * s, h = r.h * s, z = 1 + .16 * hop
      c.save()
      c.translate(ox + r.x * s + w / 2, oy + r.y * s + h / 2 - hop * s * .36)
      c.scale(z, z)
      c.fillStyle = `rgba(0,0,0,${.35 * hop})`
      glasPath(c, -w / 2 + s * .06, -h / 2 + s * .32 * hop, w, h, s * .2)
      c.fill()
      glasTile(c, -w / 2, -h / 2, w, h, r.col, s, 1, r.w, r.h)
      glasPath(c, -w / 2, -h / 2, w, h, s * .15)
      c.fillStyle = `rgba(255,255,255,${.17 * hop})`
      c.fill()
      c.restore()
    }
  }
  /* Ein Lichtstreif wandert über das fertige Bild */
  const u = (G.winT - .35) / .65
  if (u > 0 && u < 1 && !reduce) {
    const bw = G.W * s, bh = G.H * s, p = -.3 + 1.6 * u, g = c.createLinearGradient(ox, oy, ox + bw, oy + bh)
    for (const [d, a] of [[-.16, 0], [-.03, .34], [.03, .34], [.16, 0]]) g.addColorStop(Math.max(0, Math.min(1, p + d)), `rgba(255,255,255,${a})`)
    c.save()
    c.beginPath()
    c.rect(ox, oy, bw, bh)
    c.clip()
    c.fillStyle = g
    c.fillRect(ox, oy, bw, bh)
    c.restore()
  }
}
