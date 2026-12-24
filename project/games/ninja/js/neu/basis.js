/* ================= Ninja Gewinner 2033, neue Grafik: Grundlagen =================
   Die neue Grafik zeichnet dieselben Läufe wie die klassische, nur anders. Regeln, Physik und Gelenkpunkte bleiben gleich.
   Welche Grafik gilt, steht in den Einstellungen (ninjaStil): klassisch oder neu. Die Kulisse wählt das Spiel nach der Spielart (ninjaKulisseFuer): studio, halle oder arena.
   Aufteilung: basis.js Farben und Zeichenhilfen, kulisse.js Hintergrund, halle.js Trainingshalle, geraete.js Hindernisse, figur.js Ninja, knall.js Buzzer-Finale, bild.js setzt alles zusammen.
   G ist überall das Bild: Zeichenfläche c, Maßstab u (Bildpunkte je Meter), X und Y rechnen Meter in Bildpunkte um, S ist der Lauf, t die Zeit. */
const NINJA_STILE = [['klassisch', 'Klassisch'], ['neu', 'Neu']]
const ninjaStil = () => (ninjaSave.get('stil', 'klassisch') === 'klassisch' ? 'klassisch' : 'neu')
/* Die Kulisse folgt der Spielart: Training in der Halle, Turnier und Parcours des Tages im Fernsehstudio, alles andere in der Holzschnitt-Arena */
const NINJA_KULISSE = { train: 'halle', prac: 'halle', own: 'halle', tour: 'studio', day: 'studio' }
const ninjaKulisseFuer = kind => NINJA_KULISSE[kind] || 'arena'
const ninjaNB = (() => {
  const TAU = Math.PI * 2
  const mix = (a, b, k) => a + (b - a) * k
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
  const zufall = seed => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647 }
  const mixe = new Map()
  /* Mischt zwei Farben im Format #rrggbb */
  function misch(a, b, k) {
    const id = a + b + k
    let v = mixe.get(id)
    if (v) return v
    const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b)
    v = '#' + A.map((q, i) => Math.round(mix(q, B[i], k)).toString(16).padStart(2, '0')).join('')
    if (mixe.size > 900) mixe.clear()
    mixe.set(id, v)
    return v
  }

  /* Je Kulisse drei Lichtstimmungen: Anfang, Mitte und Ende eines Turniers */
  const LICHT = {
    studio: [
      {
        id: 's0', wall: ['#050817', '#101a48', '#2a3c9c'], led: ['#43e8ff', '#ff4d86', '#ffcf5a'], crowd: ['#4a5cab', '#33417f', '#1f2856'],
        sea: ['#1a86c4', '#062650'], wave: ['#1c93cd', '#1270aa', '#0b4c82'], foam: '#c5f5ff', ink: '#060a1a', body: ['#36437f', '#161d40'], plank: '#4959a4',
        rim: '#9adcff', shade: '#a9b7dc', mist: '90,150,255', beam: '165,210,255', spark: '#ffe9b0', lack: '#f2542d', lackD: '#a3261f', lackH: '#ff9a62',
      },
      {
        id: 's1', wall: ['#0b0518', '#2c1158', '#7a2aa0'], led: ['#ff5ad0', '#5affc8', '#ffd45a'], crowd: ['#7a4aa8', '#553079', '#331c50'],
        sea: ['#5b3bb8', '#170d3c'], wave: ['#6846c8', '#4b2f9c', '#311e70'], foam: '#f0c8ff', ink: '#0d0618', body: ['#4c3478', '#1f1438'], plank: '#64479b',
        rim: '#ffb0ea', shade: '#c0afd8', mist: '210,100,255', beam: '240,180,255', spark: '#ffe0f4', lack: '#f2542d', lackD: '#a3261f', lackH: '#ff9a62',
      },
      {
        id: 's2', wall: ['#12050a', '#4a0f1c', '#a83420'], led: ['#ffcf5a', '#ff5a3c', '#fff0c8'], crowd: ['#a04a38', '#702c2a', '#421a1e'],
        sea: ['#a4462c', '#2a0d14'], wave: ['#b5522f', '#7f3022', '#50191b'], foam: '#ffd9a0', ink: '#140508', body: ['#613038', '#281118'], plank: '#80434a',
        rim: '#ffd28a', shade: '#d6b8a8', mist: '255,130,60', beam: '255,215,150', spark: '#fff0c0', lack: '#e8352c', lackD: '#8f1a1d', lackH: '#ff8a62',
      },
    ],
    arena: [
      {
        id: 'a0', sky: [[0, '#1f1545'], [0.38, '#5b2563'], [0.66, '#b43c55'], [0.86, '#ee7a4a'], [1, '#ffb061']],
        sun: ['#ffcf8a', '#ff8d5c'], sunPos: [0.72, 0.47, 0.2], halo: '255,150,90', hill: ['#a63a5b', '#6f2a59', '#431d4c'], crowd: ['#7a2f5e', '#50214c', '#25123a'],
        sea: ['#6b2a5c', '#2b1746'], wave: ['#5a2558', '#43204f', '#2e1842'], foam: '#ffb48a', ink: '#1a0d2a', body: ['#4a2553', '#25133a'], plank: '#5e3063',
        rim: '#ffb27a', shade: '#cdb7d6', mist: '255,140,100', beam: '255,196,130', spark: '#ffdf9e', lack: '#e23a2e', lackD: '#a11f24', lackH: '#ff7a5e',
      },
      {
        id: 'a1', sky: [[0, '#050d26'], [0.45, '#0f2f5c'], [0.8, '#1e6f86'], [1, '#6cc0b0']],
        sun: ['#f3f7ea', '#bfe0e0'], sunPos: [0.76, 0.25, 0.1], halo: '150,220,230', hill: ['#1d5a77', '#143f60', '#0d2a48'], crowd: ['#1c5673', '#123853', '#071a33'],
        sea: ['#1b5570', '#071b34'], wave: ['#15506c', '#0f3a57', '#0a2743'], foam: '#a5e6dc', ink: '#04101f', body: ['#1d4663', '#0b2039'], plank: '#275675',
        rim: '#a9f0ea', shade: '#a9c3d4', mist: '120,210,210', beam: '200,235,240', spark: '#ffd99a', lack: '#e23a2e', lackD: '#a11f24', lackH: '#ff7a5e',
      },
      {
        id: 'a2', sky: [[0, '#0d0409'], [0.42, '#3f0a18'], [0.75, '#a81e24'], [1, '#ff6a33']],
        sun: ['#ff5a36', '#c81f26'], sunPos: [0.6, 0.38, 0.27], halo: '255,70,40', hill: ['#7d1520', '#4d0d1b', '#2b0813'], crowd: ['#6a1420', '#410c16', '#19050d'],
        sea: ['#6a1420', '#1a050d'], wave: ['#5a111d', '#3f0c18', '#270812'], foam: '#ff9464', ink: '#140309', body: ['#4d1420', '#210810'], plank: '#652030',
        rim: '#ff9a63', shade: '#d8b3ae', mist: '255,90,60', beam: '255,150,100', spark: '#ffc46b', lack: '#e23a2e', lackD: '#a11f24', lackH: '#ff7a5e',
      },
    ],
  }
  LICHT.halle = [{
    id: 'h0', crowd: ['#6b6f6a', '#565b5a', '#41484c'], sea: ['#2f5fa6', '#161e2a'], wave: ['#3f78c4', '#2f5fa6', '#1d3a66'], foam: '#e9a94c', ink: '#141a21', body: ['#b98a58', '#6e4a2c'], plank: '#d3a26a',
    rim: '#ffe6b0', shade: '#b3b4bb', mist: '255,226,170', beam: '255,236,190', spark: '#fff0c8', lack: '#e2513a', lackD: '#97291f', lackH: '#ff9470',
  }]
  const Z = {
    TAU, mix, clamp, zufall, misch, LICHT, M: LICHT.studio[0], kulisse: 'studio', d: 1,
    /* Tempostufe 0 bis 3, siehe tempo() in bild.js. Ab Stufe 2 ist spar gesetzt, dann entfallen Lichtkegel und Schwebeteilchen. */
    stufe: 0, spar: false,
    /* Hintergründe werden gröber gemalt: das spart Speicher und wirkt wie Tiefenunschärfe */
    fern: () => Math.min(Z.d, 1.25),
    GOLD: '#f7c25a', GOLD_D: '#a8701f', GOLD_H: '#ffedb8', PAPIER: '#fff8ee', JETZT: '#8dffc4', STAHL: '#9aa6bc', HOLZ: '#b8743c',
  }

  /* ---------- vorbereitete Kacheln: einmal gemalt, danach nur noch kopiert ---------- */
  const kacheln = new Map()
  /* bild zählt die Bilder. Kacheln, die länger nicht gebraucht wurden, werden freigegeben, sobald der Speicher voll ist. */
  Z.bild = 0
  let flaeche = 0
  const GRENZE = 16e6
  function aufraeumen() {
    for (const [key, k] of kacheln) if (Z.bild - k.zuletzt > 240) { flaeche -= k.cv.width * k.cv.height; k.cv.width = k.cv.height = 0; kacheln.delete(key) }
  }
  /* Handys dürfen Zeichenflächen verwerfen, während die App im Hintergrund liegt. Danach wird alles frisch gemalt. */
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { kacheln.clear(); flaeche = 0 } })
  Z.kachel = (id, w, h, malen, d = Z.d) => {
    const key = id + '|' + Math.round(w) + '|' + Math.round(h) + '|' + d
    let k = kacheln.get(key)
    if (k) { k.zuletzt = Z.bild; return k }
    const cv = document.createElement('canvas')
    cv.width = Math.max(1, Math.ceil(w * d))
    cv.height = Math.max(1, Math.ceil(h * d))
    const c = cv.getContext('2d')
    c.scale(d, d)
    malen(c, w, h)
    k = { cv, w, h, zuletzt: Z.bild }
    kacheln.set(key, k)
    flaeche += cv.width * cv.height
    if (flaeche > GRENZE || kacheln.size > 400) aufraeumen()
    return k
  }
  const schein = rgb => Z.kachel('schein' + rgb, 128, 128, c => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, `rgba(${rgb},.85)`)
    g.addColorStop(0.25, `rgba(${rgb},.36)`)
    g.addColorStop(0.6, `rgba(${rgb},.09)`)
    g.addColorStop(1, `rgba(${rgb},0)`)
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  }, 1).cv
  Z.schein = schein
  Z.glow = (c, x, y, r, rgb, a) => {
    if (a <= 0) return
    const ga = c.globalAlpha, op = c.globalCompositeOperation
    c.globalAlpha = ga * Math.min(1, a)
    c.globalCompositeOperation = 'lighter'
    c.drawImage(schein(rgb), x - r, y - r, r * 2, r * 2)
    c.globalAlpha = ga
    c.globalCompositeOperation = op
  }
  /* Lichtkegel, Spitze bei x, y, Winkel 0 zeigt nach unten */
  Z.kegel = (c, x, y, len, breit, winkel, rgb, a) => {
    const k = Z.kachel('kegel' + rgb, 128, 256, (d, w, h) => {
      const im = d.createImageData(w, h), [r, g, b] = rgb.split(',').map(Number)
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const q = j / h, half = 0.07 + 0.43 * q, e = Math.abs(i / w - 0.5) / half, o = (j * w + i) * 4
        im.data[o] = r; im.data[o + 1] = g; im.data[o + 2] = b
        im.data[o + 3] = e < 1 ? 255 * (1 - e * e) * Math.pow(1 - q, 1.5) * 0.55 : 0
      }
      d.putImageData(im, 0, 0)
    }, 1)
    c.save()
    c.translate(x, y)
    c.rotate(winkel)
    c.globalAlpha *= a
    c.globalCompositeOperation = 'lighter'
    c.drawImage(k.cv, -breit / 2, 0, breit, len)
    c.restore()
  }

  /* ---------- Formen ---------- */
  Z.rund = (c, x, y, w, h, r) => {
    c.beginPath()
    if (c.roundRect) c.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2)))
    else c.rect(x, y, w, h)
  }
  Z.pille = (c, x, y, w, h) => Z.rund(c, x, y, w, h, h / 2)
  /* Farbverlauf hell, Grundton, dunkel */
  Z.verlauf = (c, x0, y0, x1, y1, col, hell = 0.4, dunkel = 0.5) => {
    const g = c.createLinearGradient(x0, y0, x1, y1)
    g.addColorStop(0, misch(col, '#ffffff', hell))
    g.addColorStop(0.32, col)
    g.addColorStop(1, misch(col, Z.M.ink, dunkel))
    return g
  }
  /* Kasten mit Kontur, Lichtkante und Schattenseite */
  Z.kasten = (c, u, x, y, w, h, col, r = 0.06, quer) => {
    const o = u * 0.035
    c.fillStyle = Z.M.ink
    Z.rund(c, x - o, y - o, w + 2 * o, h + 2 * o, r * u + o)
    c.fill()
    c.fillStyle = quer ? Z.verlauf(c, x, 0, x + w, 0, col, 0.25) : Z.verlauf(c, 0, y, 0, y + h, col)
    Z.rund(c, x, y, w, h, r * u)
    c.fill()
    c.globalAlpha *= 0.45
    c.fillStyle = '#ffffff'
    c.fillRect(x + r * u, y + u * 0.015, w - 2 * r * u, Math.max(1, u * 0.028))
    c.globalAlpha /= 0.45
  }
  const kugelMalen = (c, u, x, y, r, col) => {
    c.fillStyle = Z.M.ink
    c.beginPath()
    c.arc(x, y, r + u * 0.035, 0, TAU)
    c.fill()
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r * 1.05)
    g.addColorStop(0, misch(col, '#ffffff', 0.75))
    g.addColorStop(0.35, col)
    g.addColorStop(1, misch(col, Z.M.ink, 0.55))
    c.fillStyle = g
    c.beginPath()
    c.arc(x, y, r, 0, TAU)
    c.fill()
  }
  /* Vieleck mit Kontur, Punkte in Bildpunkten */
  Z.eck = (c, u, pts, fill) => {
    c.beginPath()
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
    c.closePath()
    c.lineJoin = 'round'
    c.strokeStyle = Z.M.ink
    c.lineWidth = u * 0.075
    c.stroke()
    c.fillStyle = fill
    c.fill()
    c.lineJoin = 'miter'
  }
  Z.linie = (c, x0, y0, x1, y1, col, w) => {
    c.strokeStyle = col
    c.lineWidth = w
    c.beginPath()
    c.moveTo(x0, y0)
    c.lineTo(x1, y1)
    c.stroke()
  }
  /* runde Stange aus mehreren Lagen: Kontur, Grundton, Licht, Glanz */
  Z.stange = (c, x0, y0, x1, y1, w, col = Z.STAHL) => {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L, s = ny > 0.01 || (Math.abs(ny) <= 0.01 && nx > 0) ? 1 : -1
    c.lineCap = 'round'
    for (const [f, k, o] of [[Z.M.ink, 1.4, 0], [misch(col, Z.M.ink, 0.35), 1, 0], [col, 0.72, -0.1], [misch(col, '#ffffff', 0.65), 0.26, -0.2]]) {
      const ox = nx * s * o * w, oy = ny * s * o * w
      Z.linie(c, x0 + ox, y0 + oy, x1 + ox, y1 + oy, f, w * k)
    }
    c.lineCap = 'butt'
  }
  /* dasselbe für einen Linienzug, pts in Bildpunkten */
  Z.rohr = (c, pts, w, col = Z.STAHL) => {
    c.lineCap = c.lineJoin = 'round'
    for (const [f, k, o] of [[Z.M.ink, 1.4, 0], [misch(col, Z.M.ink, 0.35), 1, 0], [col, 0.72, -0.1], [misch(col, '#ffffff', 0.65), 0.26, -0.2]]) {
      c.strokeStyle = f
      c.lineWidth = w * k
      c.beginPath()
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y + o * w) : c.moveTo(x, y + o * w)))
      c.stroke()
    }
    c.lineCap = 'butt'
    c.lineJoin = 'miter'
  }
  Z.seil = (c, x0, y0, x1, y1, w) => {
    c.lineCap = 'round'
    Z.linie(c, x0, y0, x1, y1, Z.M.ink, w * 1.55)
    c.strokeStyle = '#c98f52'
    c.lineWidth = w
    c.stroke()
    c.lineCap = 'butt'
    c.strokeStyle = '#f6d59b'
    c.lineWidth = w * 0.45
    c.setLineDash([w * 1.1, w * 1.1])
    c.stroke()
    c.setLineDash([])
  }
  Z.kette = (c, u, x0, y0, x1, y1) => {
    Z.linie(c, x0, y0, x1, y1, Z.M.ink, u * 0.075)
    c.setLineDash([u * 0.09, u * 0.05])
    c.strokeStyle = '#c3cede'
    c.lineWidth = u * 0.042
    c.stroke()
    c.setLineDash([])
  }
  /* dünner Stab, an dem Geräte unter der Decke hängen */
  Z.halter = (c, u, x0, y0, x1, y1, w = 0.05) => {
    Z.linie(c, x0, y0, x1, y1, Z.M.ink, u * (w + 0.045))
    c.strokeStyle = '#8592ac'
    c.lineWidth = u * w
    c.stroke()
  }
  Z.pfosten = (c, x, w, y0, y1) => {
    const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0)
    g.addColorStop(0, Z.M.body[0])
    g.addColorStop(0.3, Z.M.plank)
    g.addColorStop(1, Z.M.ink)
    c.fillStyle = g
    c.fillRect(x - w / 2, y0, w, Math.max(0, y1 - y0))
  }
  /* goldener Quergriff, das Zeichen für: hier greifen */
  Z.gold = (c, u, x0, y0, x1, y1, w = 0.12) => Z.stange(c, x0, y0, x1, y1, u * w, Z.GOLD)
  const goldringMalen = (c, u, x, y, r, w = 0.088) => {
    c.strokeStyle = Z.M.ink
    c.lineWidth = u * (w + 0.045)
    c.beginPath()
    c.arc(x, y, r, 0, TAU)
    c.stroke()
    const g = c.createLinearGradient(x - r, y - r, x + r, y + r)
    g.addColorStop(0, Z.GOLD_H)
    g.addColorStop(0.45, Z.GOLD)
    g.addColorStop(1, Z.GOLD_D)
    c.strokeStyle = g
    c.lineWidth = u * w
    c.stroke()
    c.globalAlpha *= 0.8
    c.strokeStyle = '#ffffff'
    c.lineWidth = u * 0.02
    c.beginPath()
    c.arc(x, y, r * 1.05, -2.6, -1.7)
    c.stroke()
    c.globalAlpha /= 0.8
  }
  /* Kugeln und Ringe kommen sehr oft vor, deshalb als fertige Kacheln */
  Z.kugel = (c, u, x, y, r, col) => {
    const q = Math.round(r * 2) / 2, g = q + u * 0.06 + 1, k = Z.kachel('kugel' + col + q + Z.M.id, g * 2, g * 2, d => kugelMalen(d, u, g, g, q, col))
    c.drawImage(k.cv, x - g, y - g, k.w, k.h)
  }
  Z.goldring = (c, u, x, y, r, w = 0.088) => {
    const q = Math.round(r * 2) / 2, g = q + u * (w + 0.06) + 1, k = Z.kachel('gring' + q + w + Z.M.id, g * 2, g * 2, d => goldringMalen(d, u, g, g, q, w))
    c.drawImage(k.cv, x - g, y - g, k.w, k.h)
  }
  /* grüner Ring: genau jetzt tippen */
  Z.jetzt = (G, x, y) => {
    const { c, u, t } = G, p = (t * 2.4) % 1, ga = c.globalAlpha
    Z.glow(c, x, y, u * 1.1, '120,255,190', 0.55)
    c.strokeStyle = Z.JETZT
    c.lineWidth = u * 0.06
    c.beginPath()
    c.arc(x, y, u * 0.4, 0, TAU)
    c.stroke()
    c.globalAlpha = ga * (1 - p)
    c.lineWidth = u * 0.035
    c.beginPath()
    c.arc(x, y, u * (0.4 + p * 0.35), 0, TAU)
    c.stroke()
    c.globalAlpha = ga
  }
  return Z
})()
