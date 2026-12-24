/* ================= Ninja Gewinner 2033, neue Grafik: Kulissen =================
   Fernsehstudio und Holzschnitt-Arena. Beide bestehen aus Ebenen, die sich je nach Entfernung verschieden schnell verschieben.
   jubel (0 bis 1) lässt das Publikum springen, siegel ist der Text auf den Leinwänden nach dem Buzzer. */
const ninjaKulisse = (() => {
  const Z = ninjaNB, { TAU, mix, zufall, misch, kachel, glow, pille } = Z, weich = v => v * v * (3 - 2 * v)
  /* Wiederholt eine Kachel über die ganze Breite */
  function band(G, k, versatz, y) {
    let x = -(((versatz % k.w) + k.w) % k.w)
    for (; x < G.W; x += k.w) G.c.drawImage(k.cv, x, y, k.w, k.h)
  }
  const je = (G, abstand, par, f) => {
    const st = abstand * G.u, off = G.cam * G.u * par
    for (let i = Math.floor(off / st) - 1; i <= (off + G.W) / st + 1; i++) f(i, (i + 0.5) * st - off)
  }

  /* ---------- Publikum ---------- */
  /* Eine Reihe Zuschauer auf Sitzen, arme: wie viele die Arme oben haben */
  function reihe(u, r, arme, gross, sitz) {
    const M = Z.M, h = u * 1.75 * gross
    return kachel(`reihe${M.id}${r}${arme}${sitz}`, u * 18, h, (c, w) => {
      const z = zufall(31 + r * 17 + arme * 5), n = Math.round(26 / gross), sz = u * 0.15 * gross, y = h * 0.44, grund = M.crowd[Math.min(2, r)]
      const bunt = ['#ff5a4e', '#ffc857', '#58e6ff', '#7dffb0', '#ff8ad6', '#f4f7fb'], haut = ['#ffe0c2', '#e8b48a', '#b97d55', '#7a4a2c']
      for (let i = 0; i < n; i++) {
        const x = ((i + 0.5 + (z() - 0.5) * 0.3) / n) * w, yy = y + (z() - 0.5) * u * 0.1, kleid = misch(grund, bunt[Math.floor(z() * 6)], 0.2 + z() * 0.18), kopf = misch(grund, haut[Math.floor(z() * 4)], 0.42)
        const hoch = z() < arme, schild = z() < 0.05, haar = misch(grund, z() < 0.5 ? '#0a0a14' : '#6a4020', 0.6)
        if (sitz) { c.fillStyle = misch(grund, M.ink, 0.45); Z.rund(c, x - sz * 1.75, yy + sz * 0.9, sz * 3.5, sz * 6, sz * 0.8); c.fill() }
        c.fillStyle = kleid
        c.beginPath(); c.ellipse(x, yy + sz * 3, sz * 1.55, sz * 1.95, 0, 0, TAU); c.fill()
        c.fillRect(x - sz * 1.5, yy + sz * 3, sz * 3, h)
        if (hoch) {
          c.strokeStyle = kleid; c.lineWidth = sz * 0.72; c.lineCap = 'round'
          c.beginPath(); c.moveTo(x - sz * 1.1, yy + sz * 2); c.lineTo(x - sz * (1.7 + z() * 0.4), yy - sz * 0.6); c.moveTo(x + sz * 1.1, yy + sz * 2); c.lineTo(x + sz * (1.6 + z() * 0.5), yy - sz * 0.8); c.stroke()
          c.fillStyle = kopf; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * sz * 1.85, yy - sz * 1.1, sz * 0.42, 0, TAU); c.fill() }
        }
        c.fillStyle = kopf; c.beginPath(); c.arc(x, yy, sz, 0, TAU); c.fill()
        c.fillStyle = haar; c.beginPath(); c.arc(x, yy - sz * 0.1, sz * 1.04, Math.PI * 1.02, Math.PI * 1.98); c.fill()
        /* Licht von oben auf Kopf und Schultern */
        c.strokeStyle = M.rim; c.globalAlpha = 0.4; c.lineWidth = Math.max(1, sz * 0.16); c.beginPath(); c.arc(x, yy, sz * 1.02, Math.PI * 1.15, Math.PI * 1.75); c.stroke(); c.globalAlpha = 1
        if (schild) { c.fillStyle = misch(grund, bunt[Math.floor(z() * 6)], 0.5); Z.rund(c, x - sz * 1.9, yy - sz * 4.3, sz * 3.8, sz * 2.3, sz * 0.3); c.fill(); c.fillStyle = M.ink; c.globalAlpha = 0.6; for (let q = 0; q < 3; q++) c.fillRect(x - sz * 1.3, yy - sz * (3.9 - q * 0.55), sz * (2.6 - q * 0.5), sz * 0.24); c.globalAlpha = 1 }
      }
    }, Z.fern())
  }
  function tribuene(G, par, y0, reihen, gross, jubel, sitz) {
    const { u, cam, t, c } = G
    if (jubel < 0.02) {
      const ganz = kachel(`strib${Z.M.id}${reihen}${gross}${sitz}`, u * 18, u * (reihen * 0.62 * gross + 2.4 * gross), (q, w) => {
        const G2 = { ...G, c: q, W: w, cam: 0, t: 0 }; for (let r = 0; r < reihen; r++) { const k = reihe(u, Math.min(2, r), 0.18, gross * (0.82 + r * 0.16), sitz), v = (r * u * 5.3) % k.w; for (let x = -v; x < w; x += k.w) q.drawImage(k.cv, x, r * u * 0.62 * gross, k.w, k.h) } return G2
      }, Z.fern())
      band(G, ganz, cam * u * par, y0); return
    }
    for (let r = 0; r < reihen; r++) {
      const g = gross * (0.82 + r * 0.16), k = reihe(u, Math.min(2, r), jubel > 0.3 ? 0.75 : 0.18, g, sitz)
      const hop = Math.abs(Math.sin(t * (6.2 + r * 0.7) + r * 1.4)) * u * 0.22 * jubel
      const y = y0 + r * u * 0.62 * gross - hop
      band(G, k, cam * u * par + r * u * 5.3, y)
      if (sitz) { c.fillStyle = Z.M.ink; c.globalAlpha = 0.28; c.fillRect(0, y0 + r * u * 0.62 * gross + k.h * 0.86, G.W, u * 0.06); c.globalAlpha = 1 }
    }
  }
  function handylichter(G, par, y, h, n, jubel) {
    const { c, u, t, W, cam } = G, b = u * 24
    c.fillStyle = Z.M.spark
    for (let i = 0; i < n; i++) {
      const tw = Math.max(0, Math.sin(t * (0.7 + (i % 5) * 0.23 + jubel * 7) + i * 1.9)); if (tw < 0.15) continue
      const x = (((i * 397.3 - cam * u * par) % b) + b) % b
      for (let xx = x; xx < W; xx += b) { glow(c, xx, y + h * ((i * 0.37) % 1), u * (0.13 + 0.16 * jubel), '255,250,225', tw) }
    }
    c.globalAlpha = 1
  }

  /* ---------- Fernsehstudio ---------- */
  /* Gitterträger zwischen zwei Punkten auf einer Kachel */
  function gitter(c, x0, y0, x1, y1, b, col, w) {
    const L = Math.hypot(x1 - x0, y1 - y0), ex = (x1 - x0) / L, ey = (y1 - y0) / L, nx = -ey * b / 2, ny = ex * b / 2, n = Math.max(1, Math.round(L / b))
    c.strokeStyle = col; c.lineWidth = w * 0.7; c.beginPath()
    for (let i = 0; i < n; i++) {
      const a = (i / n) * L, d = ((i + 1) / n) * L, s = i % 2 ? 1 : -1
      c.moveTo(x0 + ex * a + nx * s, y0 + ey * a + ny * s); c.lineTo(x0 + ex * d - nx * s, y0 + ey * d - ny * s)
    }
    c.stroke(); c.lineWidth = w; c.beginPath()
    for (const s of [-1, 1]) { c.moveTo(x0 + nx * s, y0 + ny * s); c.lineTo(x1 + nx * s, y1 + ny * s) }
    c.stroke()
  }
  function stern(c, x, y, r, a, col, col2) {
    c.save(); c.translate(x, y); c.rotate(a)
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2)
      c.fillStyle = col; c.beginPath(); c.moveTo(0, -r); c.lineTo(r * 0.27, -r * 0.27); c.lineTo(0, 0); c.fill()
      c.fillStyle = col2; c.beginPath(); c.moveTo(0, -r); c.lineTo(-r * 0.27, -r * 0.27); c.lineTo(0, 0); c.fill()
    }
    c.fillStyle = Z.M.ink; c.beginPath(); c.arc(0, 0, r * 0.13, 0, TAU); c.fill(); c.restore()
  }
  /* Rückwand mit Lichtleisten und Rahmen der Leinwände */
  const wand = u => kachel('swand' + Z.M.id, u * 26, u * 13, (c, w, h) => {
    const M = Z.M, z = zufall(9)
    for (let i = 0; i < 26; i++) {
      const x = i * u, g = c.createLinearGradient(0, 0, 0, h), hell = 0.25 + 0.5 * z()
      g.addColorStop(0, M.wall[0]); g.addColorStop(1, misch(M.wall[1], M.wall[2], hell)); c.fillStyle = g; c.fillRect(x, 0, u + 1, h)
      c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x, 0, u * 0.05, h)
      if (i % 4 === 3) { const l = c.createLinearGradient(0, 0, 0, h); l.addColorStop(0, `rgba(${M.beam},0)`); l.addColorStop(0.6, `rgba(${M.beam},.75)`); l.addColorStop(1, `rgba(${M.beam},.95)`); c.fillStyle = l; c.fillRect(x + u * 0.42, 0, u * 0.1, h); c.globalAlpha = 0.2; c.fillRect(x + u * 0.2, 0, u * 0.55, h); c.globalAlpha = 1 }
    }
    const top = c.createLinearGradient(0, 0, 0, u * 4); top.addColorStop(0, M.wall[0]); top.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = top; c.fillRect(0, 0, w, u * 4)
  }, Z.fern())
  /* Inhalt einer Leinwand als fertiges Bild. art: 0 Schriftzug, 1 Stern, 2 Balken, 3 und 4 Jubelruf */
  const FOLGE = [0, 1, 2]
  const inhalt = (u, art, b, h, siegel) => kachel('slein' + Z.M.id + art + siegel + document.fonts.check('800 12px Figtree'), b, h, c => {
    const M = Z.M, L = M.led, jub = art > 2, g = c.createLinearGradient(0, 0, b, h)
    if (jub) { g.addColorStop(0, art === 3 ? '#ffb52e' : '#ff3d7a'); g.addColorStop(0.5, '#ff5a3c'); g.addColorStop(1, art === 3 ? '#c81f5a' : '#ffb52e') } else { g.addColorStop(0, art === 1 ? M.wall[1] : misch(M.wall[2], L[0], 0.12)); g.addColorStop(1, art === 1 ? M.wall[2] : M.wall[1]) }
    c.fillStyle = g; c.fillRect(0, 0, b, h); c.globalAlpha = jub ? 0.35 : 0.26; c.fillStyle = jub ? '#fff3b0' : L[art % 2]
    for (let q = -3; q < 7; q++) { const xx = (q + (art === 4 ? 0.5 : 0)) * b / 5; c.beginPath(); c.moveTo(xx, h); c.lineTo(xx + b * 0.09, h); c.lineTo(xx + b * 0.09 + h * 0.6, 0); c.lineTo(xx + h * 0.6, 0); c.fill() } c.globalAlpha = 1
    const text = (s2, yy, px, col) => { c.font = `800 italic ${px}px Figtree,'Pixelify Sans',sans-serif`; const br = c.measureText(s2).width, k = Math.min(1, b * 0.9 / br); c.save(); c.translate(b / 2, yy); c.scale(k, 1); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = px * 0.16; c.strokeStyle = M.ink; c.strokeText(s2, 0, 0); c.fillStyle = col; c.fillText(s2, 0, 0); c.restore() }
    if (jub) text(siegel, h / 2, h * (art === 3 ? 0.42 : 0.48), art === 3 ? '#ffffff' : '#fff0a0')
    else if (art === 0) { text('NINJA', h * 0.33, h * 0.36, '#ffffff'); text('GEWINNER 2033', h * 0.7, h * 0.21, L[2]) }
    else if (art === 2) { for (let q = 0; q < 15; q++) for (let w = 0; w < 7; w++) { const an = w < 2 + Math.abs(Math.sin(q * 1.3)) * 5; c.fillStyle = an ? L[w > 4 ? 1 : w > 2 ? 2 : 0] : 'rgba(255,255,255,.07)'; c.fillRect(b * (0.05 + q * 0.06), h * (0.86 - w * 0.115), b * 0.045, h * 0.08) } }
    c.fillStyle = 'rgba(0,0,0,.16)'; for (let q = 0; q < h; q += 4) c.fillRect(0, q, b, 1.4)
  }, Z.fern())
  function leinwand(G, i, x, y, b, h, siegel) {
    const { c, u, t } = G, M = Z.M, x0 = x - b / 2, y0 = y - h / 2
    glow(c, x, y, b * 0.85, M.mist, siegel ? 0.9 : 0.5); c.fillStyle = M.ink; c.fillRect(x0 - u * 0.12, y0 - u * 0.12, b + u * 0.24, h + u * 0.24)
    if (siegel) { c.drawImage(inhalt(u, Math.floor(t * 5) % 2 ? 3 : 4, b, h, siegel).cv, x0, y0, b, h); return }
    /* alle sechs Sekunden schiebt sich das nächste Bild herein */
    const z = t / 6 + i * 1.37, n = Math.floor(z), f = z - n, q = f > 0.88 ? weich((f - 0.88) / 0.12) : 0, a = inhalt(u, FOLGE[n % 3], b, h, ''), e = q ? inhalt(u, FOLGE[(n + 1) % 3], b, h, '') : null, W2 = a.cv.width, H2 = a.cv.height
    if (!q) c.drawImage(a.cv, x0, y0, b, h)
    else { const p = Math.round(W2 * q); if (p < W2) c.drawImage(a.cv, p, 0, W2 - p, H2, x0, y0, b * (W2 - p) / W2, h); if (p > 0) c.drawImage(e.cv, 0, 0, p, H2, x0 + b * (W2 - p) / W2, y0, b * p / W2, h) }
    const st = FOLGE[n % 3] === 1 ? -q * b : FOLGE[(n + 1) % 3] === 1 && q ? (1 - q) * b : null
    if (st !== null && Math.abs(st) < b * 0.3) { const k = kachel('sstern' + Z.M.id, h * 0.92, h * 0.92, (d, w) => stern(d, w / 2, w / 2, w / 2, 0, '#f4f7fb', '#9fb0d0'), Z.fern()); c.save(); c.translate(x + st, y); c.rotate(t * 0.9); c.drawImage(k.cv, -k.w / 2, -k.h / 2, k.w, k.h); c.restore() }
    /* Lichtreflex wandert über das Glas */
    const l = (t * 0.32 + i * 0.4) % 1.6; if (l < 1) glow(c, x0 + b * l, y, h * 0.5 * Math.sin(l * Math.PI), '255,255,255', 0.35)
  }
  /* Gerüstturm mit Lautsprechern, Scheinwerfern und Fahne */
  const geruest = u => kachel('sturm' + Z.M.id, u * 4, u * 14, (c, w, h) => {
    const M = Z.M, m = w / 2, col = misch(M.body[0], '#ffffff', 0.12), dk = misch(M.body[1], M.ink, 0.3)
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(m - u * 0.45, 0, u * 0.9, h)
    gitter(c, m, h, m, 0, u * 0.9, dk, u * 0.1); gitter(c, m - u * 0.04, h, m - u * 0.04, 0, u * 0.9, col, u * 0.055)
    for (const yy of [5.2, 9.4]) { c.fillStyle = dk; c.fillRect(m - u * 1.5, yy * u, u * 3, u * 0.16); c.fillStyle = col; c.fillRect(m - u * 1.5, yy * u, u * 3, u * 0.05); for (const s of [-1, 1]) Z.linie(c, m + s * u * 1.4, yy * u + u * 0.1, m + s * u * 0.45, yy * u + u * 1.0, col, u * 0.05) }
    for (const s of [-1, 1]) for (let q = 0; q < 3; q++) { const x = m + s * u * 1.02 - u * 0.32, y = u * (5.45 + q * 0.62); c.fillStyle = M.ink; Z.rund(c, x, y, u * 0.64, u * 0.56, u * 0.06); c.fill(); c.fillStyle = dk; c.beginPath(); c.arc(x + u * 0.32, y + u * 0.28, u * 0.2, 0, TAU); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x + u * 0.32, y + u * 0.28, u * 0.07, 0, TAU); c.fill() }
    const f = c.createLinearGradient(0, u * 9.6, 0, u * 12.6); f.addColorStop(0, M.lack); f.addColorStop(1, M.lackD); c.fillStyle = f
    c.beginPath(); c.moveTo(m - u * 1.35, u * 9.56); c.lineTo(m - u * 0.55, u * 9.56); c.lineTo(m - u * 0.55, u * 12.4); c.lineTo(m - u * 0.95, u * 12); c.lineTo(m - u * 1.35, u * 12.4); c.fill(); stern(c, m - u * 0.95, u * 10.6, u * 0.33, 0.4, '#ffffff', '#ffd9a0')
  }, Z.fern())
  /* Laufband mit Leuchtschrift an den Brüstungen */
  const laufband = (u, h, siegel) => kachel('slauf' + Z.M.id + siegel + document.fonts.check('800 12px Figtree'), u * 15, h, (c, w) => {
    const M = Z.M; c.fillStyle = M.ink; c.fillRect(0, 0, w, h); c.fillStyle = siegel ? '#ff5a3c' : misch(M.wall[2], M.led[0], 0.25); c.fillRect(0, h * 0.12, w, h * 0.76)
    c.font = `800 italic ${h * 0.62}px Figtree,'Pixelify Sans',sans-serif`; c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillStyle = '#ffffff'
    c.fillText(siegel || 'NINJA GEWINNER', w * 0.27, h * 0.53); c.fillStyle = M.led[2]; c.fillText(siegel ? 'BUZZER!' : 'SAISON 2033', w * 0.76, h * 0.53)
    for (const q of [0.02, 0.52]) stern(c, w * q + h * 0.5, h * 0.5, h * 0.34, 0.3, '#ffffff', M.led[2])
  }, Z.fern())
  /* Kamerakran und Kameramann vor der Tribüne */
  const kamera = (u, i) => kachel('skam' + Z.M.id + i, u * 6, u * 5, (c, w, h) => {
    const M = Z.M, col = misch(M.ink, M.body[0], 0.35), li = misch(col, M.rim, 0.45), L = (x0, y0, x1, y1, b, f = col) => { c.lineCap = 'round'; Z.linie(c, x0 * u, y0 * u, x1 * u, y1 * u, f, b * u) }
    const kiste = (x, y, a) => { c.save(); c.translate(x * u, y * u); c.rotate(a); c.fillStyle = col; Z.rund(c, -u * 0.5, -u * 0.24, u * 0.85, u * 0.48, u * 0.08); c.fill(); c.fillRect(u * 0.3, -u * 0.13, u * 0.35, u * 0.26); c.fillStyle = li; c.fillRect(-u * 0.45, -u * 0.24, u * 0.75, u * 0.05); c.fillStyle = '#ff4030'; c.beginPath(); c.arc(-u * 0.36, -u * 0.08, u * 0.06, 0, TAU); c.fill(); c.restore() }
    if (i) { L(1, 4.9, 1.6, 3.4, 0.09); L(2.2, 4.9, 1.6, 3.4, 0.09); L(1.6, 4.9, 1.6, 3.2, 0.11); L(0.5, 4.1, 4.9, 1, 0.13); L(0.5, 4.05, 4.9, 0.95, 0.03, li); c.fillStyle = col; c.fillRect(u * 0.2, u * 3.9, u * 0.7, u * 0.6); kiste(5, 1.3, 0.5) }
    else { L(2.2, 4.9, 2.7, 3, 0.08); L(3.2, 4.9, 2.7, 3, 0.08); kiste(2.8, 2.7, 0.08); L(1.7, 4.9, 1.75, 3.6, 0.3); c.fillStyle = col; c.beginPath(); c.ellipse(u * 1.75, u * 3.15, u * 0.33, u * 0.6, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(u * 1.85, u * 2.35, u * 0.22, 0, TAU); c.fill(); L(1.85, 2.95, 2.45, 2.85, 0.14); c.strokeStyle = li; c.lineWidth = u * 0.05; c.beginPath(); c.arc(u * 1.85, u * 2.35, u * 0.24, Math.PI, TAU); c.stroke() }
  }, Z.fern())
  function studio(G, jubel, siegel) {
    const { c, W, H, u, cam, camY, t } = G, M = Z.M, b0 = G.b0, hoch = camY * u
    const unten = Math.min(H, G.wy + u * 0.1)
    c.fillStyle = M.wall[0]; c.fillRect(0, 0, W, Math.max(0, Math.min(H, b0 - u * 9)))
    /* Rückwand */
    const yw = b0 + hoch * 0.14 + u * 0.4, k = wand(u); band(G, k, cam * u * 0.08, yw - k.h)
    c.fillStyle = M.wall[1]; if (yw < b0 - u * 2) c.fillRect(0, yw - 1, W, Math.max(0, unten - yw + 1))
    /* Traversen unter dem Hallendach */
    const d = kachel('sdach' + M.id, u * 8, u * 1.6, (q, w) => { gitter(q, 0, u * 0.5, w, u * 0.5, u * 0.5, misch(M.wall[1], M.rim, 0.28), u * 0.045); for (let i = 0; i < 4; i++) { q.fillStyle = M.ink; Z.rund(q, u * (0.75 + i * 2), u * 0.75, u * 0.5, u * 0.42, u * 0.08); q.fill(); q.fillStyle = M.led[i % 3]; q.beginPath(); q.ellipse(u * (1 + i * 2), u * 1.18, u * 0.2, u * 0.08, 0, 0, TAU); q.fill() } }, Z.fern())
    for (let i = 0; i < 5; i++) { const y = yw - u * (12.4 + i * 4.6); if (y > -d.h && y < H) { c.globalAlpha = 0.85 - i * 0.12; band(G, d, cam * u * (0.1 + i * 0.012) + i * u * 3, y); c.globalAlpha = 1 } }
    /* Leinwände */
    const lb = Math.min(u * 6.4, W * 0.72), lh = lb * 0.44
    const waende = () => je(G, 10.5, 0.11, (i, x0) => { const x = x0 + u * 3.4; if (x > -lb && x < W + lb) leinwand(G, ((i % 2) + 2) % 2, x, yw - u * 9.3, lb, lh, siegel) })
    if (!siegel) waende()
    /* Oberrang */
    const yo = b0 + hoch * 0.2 - u * 5.4
    tribuene(G, 0.17, yo, 3, 0.62, jubel, false); handylichter(G, 0.17, yo + u * 0.1, u * 1.2, 16, jubel)
    const lbh = u * 0.62, lbk = laufband(u, lbh, siegel), ylb = yo + u * 1.55
    c.fillStyle = misch(M.wall[1], M.ink, 0.5); c.fillRect(0, ylb, W, u * 2.1)
    band(G, lbk, cam * u * 0.17 + t * u * (siegel ? 2.2 : 0.55), ylb)
    /* Gerüsttürme und bewegliche Scheinwerfer */
    const tm = geruest(u), yt = b0 + hoch * 0.33 - u * 0.2
    je(G, 9, 0.3, (i, x) => {
      c.drawImage(tm.cv, x - tm.w / 2, yt - tm.h, tm.w, tm.h)
      for (const s of [-1, 1]) {
        const hx = x + s * u * 1.3, hy = yt - tm.h + u * 5, ziel = jubel > 0.05 ? Math.sin(t * 3.4 + i + s) * 0.55 : Math.sin(t * 0.45 + i * 1.7 + s) * 0.5, w = -s * 0.25 + ziel
        const f = jubel > 0.05 ? ['255,215,110', '255,120,90', '130,255,190'][(((i + s + Math.floor(t * 4)) % 3) + 3) % 3] : M.beam
        c.fillStyle = M.ink; c.beginPath(); c.arc(hx, hy, u * 0.27, 0, TAU); c.fill()
        Z.kegel(c, hx, hy, u * 9, u * 4.2, w, f, 0.42 + jubel * 0.35); glow(c, hx, hy, u * 0.9, f, 0.9)
      }
    })
    if (siegel) waende()
    /* Unterrang mit Sitzreihen */
    const yu = b0 + hoch * 0.5 - u * 2.65
    c.fillStyle = misch(M.crowd[2], M.ink, 0.35); c.fillRect(0, yu + u * 0.7, W, Math.max(0, unten - yu - u * 0.7))
    tribuene(G, 0.45, yu, 4, 0.92, jubel, true)
    /* Dämpfer, damit sich Ninja und Geräte vom Publikum abheben */
    { const g = c.createLinearGradient(0, yo - u * 2, 0, yo + u); g.addColorStop(0, 'rgba(4,6,20,0)'); g.addColorStop(1, 'rgba(4,6,20,1)'); c.fillStyle = g; c.globalAlpha = 0.26 - 0.15 * jubel; c.fillRect(0, yo - u * 2, W, Math.max(0, unten - yo + u * 2)); c.globalAlpha = 1 }
    handylichter(G, 0.45, yu + u * 0.2, u * 1.8, 18, jubel)
    const yb = yu + u * 3.05
    band(G, lbk, cam * u * 0.45 - t * u * (siegel ? 2 : 0.4), yb); c.fillStyle = misch(M.body[1], M.ink, 0.4); c.fillRect(0, yb + lbh, W, Math.max(0, unten - yb - lbh))
    /* Nebel über dem Boden, davor die Kameras */
    const m = c.createLinearGradient(0, yu, 0, yb + u); m.addColorStop(0, `rgba(${M.mist},0)`); m.addColorStop(1, `rgba(${M.mist},.2)`); c.fillStyle = m; c.fillRect(0, yu, W, Math.max(0, yb + u - yu))
    je(G, 19, 0.68, (i, x) => { const kk = kamera(u, ((i % 2) + 2) % 2); c.drawImage(kk.cv, x - kk.w / 2, b0 + hoch * 0.7 + u * 0.8 - kk.h, kk.w, kk.h) })
  }

  /* ---------- Holzschnitt-Arena ---------- */
  function torbogen(c, x, y, s) {
    const M = Z.M, w = s * 2.6, h = s * 4.6, col = misch(M.lackD, M.hill[1], 0.35), li = misch(M.lack, M.hill[0], 0.4)
    for (const d of [-1, 1]) {
      c.fillStyle = col; c.beginPath(); c.moveTo(x + d * w * 0.4 - s * 0.17, y - h); c.lineTo(x + d * w * 0.4 + s * 0.17, y - h); c.lineTo(x + d * w * 0.46 + s * 0.23, y); c.lineTo(x + d * w * 0.46 - s * 0.23, y); c.fill()
      c.fillStyle = li; c.beginPath(); c.moveTo(x + d * w * 0.4 + s * 0.06, y - h); c.lineTo(x + d * w * 0.4 + s * 0.17, y - h); c.lineTo(x + d * w * 0.46 + s * 0.23, y); c.lineTo(x + d * w * 0.46 + s * 0.09, y); c.fill()
    }
    c.fillStyle = col; c.fillRect(x - w * 0.52, y - h * 0.8, w * 1.04, s * 0.24)
    const top = (yy, ww, th, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(x - ww, yy - s * 0.3); c.quadraticCurveTo(x, yy + s * 0.1, x + ww, yy - s * 0.3); c.lineTo(x + ww * 0.96, yy + th - s * 0.2); c.quadraticCurveTo(x, yy + th + s * 0.14, x - ww * 0.96, yy + th - s * 0.2); c.fill() }
    top(y - h, w * 0.68, s * 0.34, col); top(y - h * 1.06, w * 0.74, s * 0.24, M.crowd[2]); top(y - h * 1.065, w * 0.74, s * 0.05, li)
  }
  function arena(G, jubel) {
    const { c, W, H, u, cam, camY, t } = G, M = Z.M, b0 = G.b0, hoch = camY * u, hor = b0 + u * 0.7
    const g = c.createLinearGradient(0, Math.min(0, hor - H), 0, hor); for (const [k, col] of M.sky) g.addColorStop(k, col); c.fillStyle = g; c.fillRect(0, 0, W, H)
    const R = Math.min(W, H) * M.sunPos[2] + u, sx = W * M.sunPos[0] - (cam * u * 0.012) % W, sy = H * M.sunPos[1] + hoch * 0.12
    glow(c, sx, sy, R * 3.4, M.halo, 0.6 + jubel * 0.4)
    const sg = c.createLinearGradient(0, sy - R, 0, sy + R); sg.addColorStop(0, M.sun[0]); sg.addColorStop(1, M.sun[1]); c.fillStyle = sg; c.beginPath(); c.arc(sx, sy, R, 0, TAU); c.fill()
    c.globalAlpha = 0.5; c.fillStyle = (M.sky[2] || M.sky[1])[1]
    for (let i = 0; i < 5; i++) { const w = R * (2.7 - i * 0.2); pille(c, sx - w / 2 + Math.sin(i * 2.1 + t * 0.05) * R * 0.5, sy + R * (0.12 + i * 0.24), w, R * 0.07 + i * R * 0.012); c.fill() }
    c.globalAlpha = 1
    M.hill.forEach((col, i) => {
      const par = 0.04 + i * 0.05, hh = u * (3.7 - i * 0.85), off = cam * u * par, y0 = hor + hoch * (0.12 + i * 0.1)
      c.fillStyle = col; c.beginPath(); c.moveTo(0, H)
      for (let x = 0; x <= W + 24; x += 12) { const q = (x + off) / u; c.lineTo(x, y0 - hh * (0.45 + 0.28 * Math.sin(q * (0.21 + i * 0.05) + i * 2.4) + 0.16 * Math.sin(q * 0.53 + i) + 0.05 * Math.sin(q * 1.7))) }
      c.lineTo(W, H); c.fill()
      const m = c.createLinearGradient(0, y0 - hh * 0.75, 0, y0); m.addColorStop(0, `rgba(${M.mist},0)`); m.addColorStop(1, `rgba(${M.mist},.2)`); c.fillStyle = m; c.fillRect(0, y0 - hh * 0.75, W, hh * 0.75)
    })
    /* beim Finale wird der Himmel dunkel, damit Feuerwerk und Flammen leuchten */
    const dunkel = ninjaKnall.jubel(G); if (dunkel > 0.01) { c.globalAlpha = 0.62 * dunkel; c.fillStyle = M.ink; c.fillRect(0, 0, W, H); c.globalAlpha = 1 }
    const tb = kachel('atorb' + M.id, u * 5, u * 6, (q, w, h) => torbogen(q, w / 2, h - 2, u * 1.05), Z.fern()); je(G, 15, 0.3, (i, x) => { if (x > -tb.w && x < W + tb.w) c.drawImage(tb.cv, x - tb.w / 2, hor + u * 0.4 + hoch * 0.36 - tb.h + 2, tb.w, tb.h) })
    const y = hor - u * 2.7 + hoch * 0.45; const unten = Math.min(H, G.wy + u * 0.1); c.fillStyle = M.crowd[2]; c.fillRect(0, y + u * 1.2, W, Math.max(0, unten - y - u * 1.2))
    tribuene(G, 0.45, y, 3, 0.95, jubel, false); handylichter(G, 0.45, y + u * 0.2, u * 1.5, 24, jubel)
    c.fillStyle = M.crowd[2]; c.fillRect(0, y + u * 2.5, W, Math.max(0, unten - y - u * 2.5))
    const m = c.createLinearGradient(0, y, 0, hor + hoch * 0.45); m.addColorStop(0, `rgba(${M.mist},0)`); m.addColorStop(1, `rgba(${M.mist},.13)`); c.fillStyle = m; c.fillRect(0, y, W, Math.max(0, hor + hoch * 0.45 - y))
  }

  /* ---------- Träger über dem Parcours ---------- */
  function laterne(c, x, y, u, t) {
    const M = Z.M; c.save(); c.translate(x, y); c.rotate(Math.sin(t * 0.9) * 0.05)
    Z.linie(c, 0, 0, 0, u * 0.25, M.ink, u * 0.04); glow(c, 0, u * 0.62, u * 1.9, '255,190,110', 0.75)
    const g = c.createLinearGradient(-u * 0.3, 0, u * 0.3, 0); g.addColorStop(0, '#ff9b5a'); g.addColorStop(0.45, '#fff0c4'); g.addColorStop(1, '#e8602f'); c.fillStyle = g; c.beginPath(); c.ellipse(0, u * 0.62, u * 0.29, u * 0.36, 0, 0, TAU); c.fill()
    c.strokeStyle = 'rgba(150,40,20,.35)'; c.lineWidth = u * 0.018
    for (let i = -2; i <= 2; i++) { const yy = u * (0.62 + i * 0.12), w = u * 0.29 * Math.sqrt(1 - (i * 0.12 / 0.36) ** 2); c.beginPath(); c.moveTo(-w, yy); c.quadraticCurveTo(0, yy + u * 0.03, w, yy); c.stroke() }
    c.fillStyle = M.ink; c.fillRect(-u * 0.13, u * 0.24, u * 0.26, u * 0.07); c.fillRect(-u * 0.13, u * 0.94, u * 0.26, u * 0.06); c.fillStyle = M.lack; c.fillRect(-u * 0.02, u, u * 0.04, u * 0.22); c.restore()
  }
  function traeger(G, jubel) {
    const { c, W, u, cam, t, X, Y } = G, M = Z.M, y = Y(6.6); if (y < -u * 2 || y > G.H + u * 2) return
    const k0 = Math.floor(cam / 7) - 1, k1 = (cam + W / u) / 7 + 1
    for (let k = k0; k < k1; k++) Z.kegel(c, X(k * 7 + 3.5), y, u * 7.6, u * 5, jubel > 0.05 ? Math.sin(t * 3 + k) * 0.4 : 0, M.beam, 0.5)
    if (Z.kulisse !== 'arena') {
      const tr = kachel('straeger' + M.id, u * 7, u * 0.9, (q, w, h) => { gitter(q, 0, h * 0.42, w, h * 0.42, u * 0.5, M.ink, u * 0.12); gitter(q, 0, h * 0.4, w, h * 0.4, u * 0.5, misch(M.plank, '#ffffff', 0.3), u * 0.055) })
      band(G, tr, cam * u, y - tr.h * 0.72)
      for (let k = k0; k < k1; k++) { const x = X(k * 7 + 3.5); Z.kasten(c, u, x - u * 0.24, y + u * 0.02, u * 0.48, u * 0.3, M.body[0], 0.07); c.fillStyle = '#fff6dc'; c.beginPath(); c.ellipse(x, y + u * 0.33, u * 0.2, u * 0.07, 0, 0, TAU); c.fill(); glow(c, x, y + u * 0.34, u * 1.1, M.beam, 0.9) }
      return
    }
    const h = u * 0.42
    c.fillStyle = M.ink; c.fillRect(0, y - h, W, h); c.fillStyle = M.body[0]; c.fillRect(0, y - h, W, h * 0.55); c.globalAlpha = 0.55; c.fillStyle = M.rim; c.fillRect(0, y - h, W, Math.max(1, u * 0.03)); c.globalAlpha = 1; c.fillStyle = M.lackD; c.fillRect(0, y - u * 0.07, W, u * 0.07)
    for (let k = Math.floor(cam / 3.5) - 1; k < (cam + W / u) / 3.5 + 1; k++) { const x = X(k * 3.5); c.fillStyle = Z.GOLD_D; c.fillRect(x - u * 0.09, y - h, u * 0.18, h); c.fillStyle = Z.GOLD; c.fillRect(x - u * 0.09, y - h, u * 0.05, h) }
    for (let k = k0; k < k1; k++) laterne(c, X(k * 7 + 3.5), y, u, t + k)
  }

  /* ---------- Wasser ---------- */
  function wasser(G) {
    if (Z.kulisse === 'halle') return
    const { c, W, H, u, t, wy, X, S } = G, M = Z.M, g = c.createLinearGradient(0, wy, 0, Math.max(H, wy + 10)); g.addColorStop(0, M.sea[0]); g.addColorStop(1, M.sea[1]); c.fillStyle = g; c.fillRect(0, wy, W, Math.min(u * 1.3, Math.max(0, H - wy)))
    const sx = Z.kulisse === 'arena' ? W * M.sunPos[0] : null, col = M.sun ? M.sun[0] : M.foam
    if (sx !== null) { c.fillStyle = col; for (let i = 0; i < 9; i++) { const w = u * (2.6 - i * 0.17) * (0.7 + 0.3 * Math.sin(t * 1.4 + i * 2)); c.globalAlpha = 0.34 * (1 - i / 9); pille(c, sx - w / 2 + Math.sin(t + i * 1.7) * u * 0.2, wy + u * (0.12 + i * 0.2), w, u * 0.05); c.fill() } }
    else for (let k = Math.floor(G.cam / 7) - 1; k < (G.cam + W / u) / 7 + 1; k++) { c.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) { const w = u * (1.7 - i * 0.2) * (0.7 + 0.3 * Math.sin(t * 1.7 + i * 2 + k)); c.globalAlpha = 0.28 * (1 - i / 5); pille(c, X(k * 7 + 3.5) - w / 2 + Math.sin(t * 1.3 + i * 1.7) * u * 0.16, wy + u * (0.14 + i * 0.22), w, u * 0.05); c.fill() } }
    c.globalAlpha = 1
    for (const p of S.C.plat) {
      const a = X(p.x0), b = X(p.x1); if (b < 0 || a > W || p.beam || p.y > 5) continue
      const rg = c.createLinearGradient(0, wy, 0, wy + u * 2.2); rg.addColorStop(0, 'rgba(0,0,0,.42)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = rg; c.fillRect(p.step ? (a + b) / 2 - u * 0.2 : a, wy, p.step ? u * 0.4 : b - a, u * 2.2)
    }
  }
  function wellen(G, i0, i1) {
    if (Z.kulisse === 'halle') { ninjaHalle.wuerfel(G, i0, i1); return }
    const { c, W, H, u, cam, t, wy } = G, M = Z.M
    for (let i = i0; i < i1; i++) {
      const L = u * (1.5 + i * 0.35), A = u * (0.09 + i * 0.03), y = wy + u * (0.02 + i * 0.62) + Math.sin(t * 1.3 + i) * u * 0.02, off = cam * u * (1 + i * 0.16) + t * u * (0.25 + i * 0.12) * (i % 2 ? 1 : -1), n = Math.max(1, Math.ceil(u * 9 / L))
      if (y - u > H) return
      const k = kachel('welle' + M.id + i, L * n, u * 0.9, (q, w, h) => {
        const linie = () => { q.beginPath(); for (let x = -2; x <= w + 2; x += 2) { const v = Math.abs(Math.sin(x / L * Math.PI)), yy = u * 0.32 - A * (1 - v) * 1.7 + A * 0.7; x < 0 ? q.moveTo(x, yy) : q.lineTo(x, yy) } }
        q.fillStyle = M.wave[i]; linie(); q.lineTo(w + 2, h); q.lineTo(-2, h); q.fill(); q.strokeStyle = M.foam; q.globalAlpha = 0.6 - i * 0.16; q.lineWidth = u * (0.035 - i * 0.006); linie(); q.stroke()
      })
      band(G, k, off, y - u * 0.32)
      const yu = y + u * 0.57, bis = i < 2 ? Math.min(H, y + u * 1.1) : H
      if (yu < bis) { if (i === 2) { const g = c.createLinearGradient(0, yu, 0, yu + u * 6); g.addColorStop(0, M.wave[2]); g.addColorStop(1, M.sea[1]); c.fillStyle = g } else c.fillStyle = M.wave[i]; c.fillRect(0, yu, W, bis - yu) }
    }
    /* Licht, das im tiefen Wasser tanzt */
    if (i1 < 3 || Z.spar) return
    for (let i = 0; i < 12; i++) { const b = W + u * 6, w = u * (1.4 + (i % 4) * 0.7), y = wy + u * (1.9 + i * 0.42), x = (((i * 211 - cam * u * (1.3 + i * 0.03)) % b) + b) % b - u * 3; if (y > H) break; c.globalAlpha = (0.16 - i * 0.011) * (0.6 + 0.4 * Math.sin(t * 1.6 + i * 1.7)); c.fillStyle = M.foam; pille(c, x + Math.sin(t * 0.8 + i) * u * 0.4, y, w, u * 0.055); c.fill() }
    c.globalAlpha = 1
  }
  return { hinten: (G, jubel, siegel) => (Z.kulisse === 'halle' ? ninjaHalle.hinten(G, jubel) : Z.kulisse === 'studio' ? studio(G, jubel, siegel) : arena(G, jubel)), traeger, wasser, wellen, stern, gitter }
})()
