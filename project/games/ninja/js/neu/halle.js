/* ================= Ninja Gewinner 2033, neue Grafik: Trainingshalle =================
   Kletterhalle am Nachmittag: hinter den Fenstern Bäume, an der Wand Kletterwände, davor Übungsgeräte und ein paar Leute beim Training.
   Unter dem Parcours liegt statt Wasser eine Grube voller Schaumstoffwürfel. */
const ninjaHalle = (() => {
  const Z = ninjaNB, { TAU, zufall, misch, kachel, glow } = Z
  const GRIFFE = ['#e2574a', '#f0b64a', '#4f9be0', '#63b87a', '#b57fd0', '#f2ede0'], WUERFEL = ['#3f78c4', '#2f5fa6', '#e2784a', '#4a8ed6', '#e9a94c']
  const reihe = (G, k, par, y) => { const v = G.cam * G.u * par; let x = -(((v % k.w) + k.w) % k.w); for (; x < G.W; x += k.w) G.c.drawImage(k.cv, x, y, k.w, k.h) }
  const je = (G, abstand, par, f) => { const st = abstand * G.u, off = G.cam * G.u * par; for (let i = Math.floor(off / st) - 1; i <= (off + G.W) / st + 1; i++) f(i, (i + 0.5) * st - off) }
  const mod = (i, n) => ((i % n) + n) % n

  /* ---------- draußen ---------- */
  const baeume = (u, nah) => kachel('hbaum' + nah, u * 20, u * 6, (c, w, h) => {
    const z = zufall(nah ? 41 : 17), n = nah ? 6 : 10
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5 + (z() - 0.5) * 0.5) / n * w, hoch = u * (nah ? 3.1 + z() * 1.5 : 2.2 + z() * 1.1), r = u * (nah ? 1.05 : 0.8) * (0.85 + z() * 0.4), gr = nah ? misch('#4f7f52', '#7c9a4c', z()) : misch('#86a88a', '#a9ba86', z())
      for (const o of [0, -w, w]) {
        c.fillStyle = nah ? '#5a4a3a' : '#8c8a78'; c.fillRect(x + o - u * 0.09, h - hoch, u * 0.18, hoch)
        for (let j = 0; j < 7; j++) { const a = j * 2.4, q = Math.sqrt(j / 7) * r, bx = x + o + Math.cos(a) * q, by = h - hoch + Math.sin(a) * q * 0.85; c.fillStyle = misch(gr, j % 3 ? '#2f4a3a' : '#f2e6a0', j % 3 ? 0.1 * (j % 2) : 0.22); c.beginPath(); c.arc(bx, by, r * 0.62, 0, TAU); c.fill() }
      }
    }
    c.fillStyle = nah ? '#6f8f55' : '#9db18a'; c.fillRect(0, h - u * 0.5, w, u * 0.5)
  }, Z.fern())

  /* ---------- Hallenwand mit ausgeschnittenen Fenstern ---------- */
  const FENSTER = [1.1, 5.9], FW = 3.9, FY = 7.6, FH = 4.5
  const wand = u => kachel('hwand', u * 12, u * 18, (c, w, h) => {
    const z = zufall(8), g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#39424c'); g.addColorStop(0.4, '#5b666c'); g.addColorStop(1, '#6f7772'); c.fillStyle = g; c.fillRect(0, 0, w, h)
    /* Ziegel, nur angedeutet */
    for (let i = 0; i < 170; i++) { const r = Math.floor(z() * 44), x = (Math.floor(z() * 20) + (r % 2) * 0.5) * u * 0.6; c.fillStyle = z() < 0.5 ? 'rgba(255,240,215,.055)' : 'rgba(10,16,24,.09)'; c.fillRect(x, r * u * 0.4 + 1, u * 0.56, u * 0.36) }
    /* Holzverkleidung unten mit farbigem Streifen */
    const hy = h - u * 4.4; c.fillStyle = '#a07a52'; c.fillRect(0, hy, w, u * 4.4); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? 'rgba(255,225,180,.09)' : 'rgba(50,25,10,.08)'; c.fillRect(i * u * 1.5, hy, u * 1.5, u * 4.4); c.fillStyle = 'rgba(40,22,10,.35)'; c.fillRect(i * u * 1.5, hy, u * 0.03, u * 4.4) }
    c.fillStyle = '#c8553d'; c.fillRect(0, hy, w, u * 0.3); c.fillStyle = '#e8b25a'; c.fillRect(0, hy + u * 0.3, w, u * 0.1)
    /* Schriftzug */
    c.save(); c.translate(u * 5.45, hy + u * 1.15); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 italic ${u * 0.85}px Figtree,sans-serif`; c.fillStyle = 'rgba(60,30,14,.5)'; c.fillText('NINJA HALLE', 0, 0); c.restore()
    /* Pfeiler und Dachträger */
    for (const x of [0, 10.6]) { c.fillStyle = '#3a444e'; c.fillRect(x * u, 0, u * 0.7, h); c.fillStyle = '#566270'; c.fillRect(x * u, 0, u * 0.16, h); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect((x + 0.58) * u, 0, u * 0.12, h) }
    c.fillStyle = '#2c343d'; c.fillRect(0, u * 4.6, w, u * 0.5); c.fillStyle = '#4a5663'; c.fillRect(0, u * 4.6, w, u * 0.12); ninjaKulisse.gitter(c, 0, u * 3.6, w, u * 3.6, u * 0.8, '#414c58', u * 0.07)
    const l = c.createLinearGradient(0, 0, 0, u * 4); l.addColorStop(0, '#20272f'); l.addColorStop(1, 'rgba(32,39,47,0)'); c.fillStyle = l; c.fillRect(0, 0, w, u * 4)
    for (const x of FENSTER) {
      c.fillStyle = '#2c343d'; c.fillRect((x - 0.14) * u, (FY - 0.14) * u, (FW + 0.28) * u, (FH + 0.28) * u); c.clearRect(x * u, FY * u, FW * u, FH * u)
      const gl = c.createLinearGradient(x * u, FY * u, (x + FW) * u, (FY + FH) * u); gl.addColorStop(0, 'rgba(255,255,255,.2)'); gl.addColorStop(0.45, 'rgba(255,255,255,.02)'); gl.addColorStop(0.5, 'rgba(255,255,255,.15)'); gl.addColorStop(0.6, 'rgba(40,60,70,.12)'); gl.addColorStop(1, 'rgba(40,60,70,.22)'); c.fillStyle = gl; c.fillRect(x * u, FY * u, FW * u, FH * u)
      c.fillStyle = '#343e48'; for (const q of [1, 2]) c.fillRect((x + FW * q / 3 - 0.05) * u, FY * u, u * 0.1, FH * u); for (const q of [1, 2]) c.fillRect(x * u, (FY + FH * q / 3 - 0.05) * u, FW * u, u * 0.1)
      c.fillStyle = '#d9c39a'; c.fillRect((x - 0.25) * u, (FY + FH + 0.1) * u, (FW + 0.5) * u, u * 0.16)
    }
  }, Z.fern())
  /* Kletterwand mit Überhang und bunten Griffen */
  const kletterwand = (u, i) => kachel('hklet' + i, u * 6, u * 9, (c, w, h) => {
    const z = zufall(51 + i * 7), P = i ? [[0.6, 9], [0.6, 2.4], [2.2, 0.8], [5.2, 0.8], [5.2, 9]] : [[0.4, 9], [0.9, 4.6], [0.3, 1.2], [4.4, 0.6], [5.5, 4], [5, 9]], col = i ? '#5f8f8a' : '#b08d62', weg = () => { c.beginPath(); P.forEach(([x, y], j) => (j ? c.lineTo(x * u, y * u) : c.moveTo(x * u, y * u))); c.closePath() }
    c.save(); c.translate(u * 0.22, u * 0.1); c.fillStyle = 'rgba(15,20,28,.35)'; weg(); c.fill(); c.restore(); const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, misch(col, '#ffffff', 0.18)); g.addColorStop(1, misch(col, '#1c2630', 0.35)); c.fillStyle = g; weg(); c.fill(); c.save(); c.clip()
    c.strokeStyle = 'rgba(20,20,30,.22)'; c.lineWidth = u * 0.03; for (let q = 1; q < 6; q++) { c.beginPath(); c.moveTo(0, q * 1.7 * u); c.lineTo(w, (q * 1.7 - 0.7) * u); c.moveTo(q * 1.2 * u, 0); c.lineTo((q * 1.2 + 0.4) * u, h); c.stroke() }
    c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.moveTo(0, h * 0.35); c.lineTo(w, h * 0.15); c.lineTo(w, h * 0.4); c.fill()
    for (let q = 0; q < 46; q++) { const x = (0.8 + z() * 4.2) * u, y = (1.2 + z() * 7.4) * u, f = misch(GRIFFE[Math.floor(z() * 6)], '#5a6060', 0.25), r = u * (0.07 + z() * 0.09); c.fillStyle = 'rgba(10,15,20,.3)'; c.beginPath(); c.ellipse(x + u * 0.03, y + u * 0.05, r * 1.3, r, z() * 3, 0, TAU); c.fill(); c.fillStyle = f; c.beginPath(); c.ellipse(x, y, r * 1.25, r * 0.9, z() * 3, 0, TAU); c.fill() } c.restore()
  }, Z.fern())
  /* Übungsgeräte im Hintergrund, absichtlich blass */
  const TON = '#6b6f6a', b = (f, k = 0.38) => misch(f, TON, k)
  const geraete = (u, i) => kachel('hger' + i, u * 7, u * 5.5, (c, w, h) => {
    const L = (x0, y0, x1, y1, f, d) => { c.lineCap = 'round'; Z.linie(c, x0 * u, h - y0 * u, x1 * u, h - y1 * u, '#30383f', (d + 0.06) * u); Z.linie(c, x0 * u, h - y0 * u, x1 * u, h - y1 * u, f, d * u); c.lineCap = 'butt' }
    const B = (x, y, bw, bh, f) => { c.fillStyle = '#30383f'; Z.rund(c, x * u - 1, h - (y + bh) * u - 1, bw * u + 2, bh * u + 2, u * 0.08); c.fill(); const g = c.createLinearGradient(0, h - (y + bh) * u, 0, h - y * u); g.addColorStop(0, misch(f, '#ffffff', 0.16)); g.addColorStop(1, misch(f, '#20262c', 0.25)); c.fillStyle = g; Z.rund(c, x * u, h - (y + bh) * u, bw * u, bh * u, u * 0.07); c.fill() }
    const st = b('#8f9aa8'), holz = b('#c28a55'), rot = b('#d9523f'), blau = b('#3f78c4'), gelb = b('#e8b25a')
    if (i === 0) { /* Ringgestell, darunter Matte */ B(0.7, 0, 5.6, 0.32, blau); L(1, 0.3, 1, 4.9, st, 0.14); L(6, 0.3, 6, 4.9, st, 0.14); L(1, 4.9, 6, 4.9, st, 0.14); for (const x of [2, 5]) { L(x, 4.8, x, 3.1, gelb, 0.03); c.strokeStyle = gelb; c.lineWidth = u * 0.07; c.beginPath(); c.arc(x * u, h - 2.95 * u, u * 0.17, 0, TAU); c.stroke() } }
    if (i === 1) { /* kleine Wand */ c.beginPath(); c.moveTo(0.4 * u, h); c.quadraticCurveTo(3.6 * u, h, 4 * u, h - 3.6 * u); c.lineTo(6.4 * u, h - 3.6 * u); c.lineTo(6.4 * u, h); c.closePath(); c.fillStyle = '#30383f'; c.lineWidth = 3; c.strokeStyle = '#30383f'; c.stroke(); const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0.2, holz); g.addColorStop(1, misch(holz, '#20262c', 0.35)); c.fillStyle = g; c.fill(); L(4, 3.6, 6.4, 3.6, rot, 0.12) }
    if (i === 2) { /* Sprungkasten, Bank, Mattenstapel */ for (let q = 0; q < 4; q++) B(0.6 + q * 0.08, q * 0.42, 1.9 - q * 0.16, 0.4, q === 3 ? rot : holz); for (let q = 0; q < 4; q++) B(3.1 + (q % 2) * 0.1, q * 0.3, 2.9, 0.28, q % 2 ? blau : gelb) }
    if (i === 3) { /* Netz zum Klettern */ L(1, 0, 2.1, 4.7, holz, 0.16); L(6, 0, 4.9, 4.7, holz, 0.16); L(2.1, 4.7, 4.9, 4.7, holz, 0.16); c.strokeStyle = b('#d8c49a'); c.lineWidth = u * 0.045; c.beginPath(); for (let q = 0; q <= 8; q++) { c.moveTo((1.15 + 4.7 * q / 8) * u, h - 0.5 * u); c.lineTo((2.15 + 2.7 * q / 8) * u, h - 4.6 * u) } for (let q = 0; q < 7; q++) { const y = 0.6 + q * 0.64, e = y / 4.7 * 1.05; c.moveTo((1.05 + e) * u, h - y * u); c.quadraticCurveTo(3.5 * u, h - (y - 0.12) * u, (5.95 - e) * u, h - y * u) } c.stroke() }
    if (i === 4) { /* schräge Tritte */ for (let q = 0; q < 4; q++) { const x = 0.7 + q * 1.5, s = q % 2 ? -1 : 1; c.beginPath(); c.moveTo((x + (s > 0 ? 0 : 1.1)) * u, h); c.lineTo((x + (s > 0 ? 1.1 : 0)) * u, h - 1.3 * u); c.lineTo((x + (s > 0 ? 1.1 : 0)) * u, h); c.closePath(); c.strokeStyle = '#30383f'; c.lineWidth = 3; c.stroke(); c.fillStyle = q % 2 ? gelb : rot; c.fill() } }
  }, Z.fern())

  /* ---------- Leute beim Training ---------- */
  function mensch(c, u, x, y, t, art, i, jubel) {
    const z = zufall(101 + mod(i, 97) * 7919); z(); z(); z(); const hemd = b(['#e2574a', '#4f9be0', '#63b87a', '#f0b64a', '#b57fd0', '#e8e4da'][Math.floor(z() * 6)], 0.22), hose = b(['#2d3644', '#4a4f5c', '#38465c'][Math.floor(z() * 3)], 0.12), haut = b(['#f0c8a4', '#d9a27a', '#a9714c', '#6e452c'][Math.floor(z() * 4)], 0.15), haar = ['#2b2220', '#5a3a22', '#8a6a3a', '#1c1f2a'][Math.floor(z() * 4)], s = u * (0.92 + z() * 0.12) * (i % 5 === 3 ? 0.76 : 1)
    const G = (p, f, d) => { for (const [col, w] of [['#2a3138', d + 0.05], [f, d]]) { c.strokeStyle = col; c.lineWidth = w * s; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([a, e], j) => (j ? c.lineTo(x + a * s, y - e * s) : c.moveTo(x + a * s, y - e * s))); c.stroke() } }
    let hf = [0, 0.92], sch = [0, 1.45], arme = [[[0.2, 1.4], [0.3, 1.12], [0.24, 0.85]], [[-0.2, 1.4], [-0.3, 1.12], [-0.24, 0.85]]], beine = [[[0.1, 0.9], [0.13, 0.47], [0.13, 0.03]], [[-0.1, 0.9], [-0.13, 0.47], [-0.13, 0.03]]], w = Math.sin(t * 1.6 + i)
    if (jubel > 0.1) { const p = Math.abs(Math.sin(t * 6 + i * 1.7)) * 0.18 * jubel; y -= p * s; arme = [[[0.2, 1.4], [0.36, 1.68], [0.42, 1.98 + p]], [[-0.2, 1.4], [-0.36, 1.68], [-0.42, 1.98 + p]]] }
    else if (art === 'trainer') arme = [[[0.2, 1.4], [0.33, 1.16], [0.02, 1.16]], [[-0.2, 1.4], [-0.33, 1.14], [0.04, 1.1]]]
    else if (art === 'dehnt') { const q = 0.5 + 0.5 * Math.sin(t * 0.9 + i); hf = [-0.05, 0.9]; sch = [0.12 + 0.25 * q, 1.4 - 0.16 * q]; arme = [[[sch[0], sch[1] - 0.04], [sch[0] + 0.1, sch[1] + 0.3], [sch[0] + 0.32, sch[1] + 0.48]], [[sch[0] - 0.1, sch[1] - 0.05], [-0.25, 1.1], [-0.1, 0.9]]]; beine = [[[0.05, 0.9], [0.24, 0.46], [0.34, 0.03]], [[-0.12, 0.9], [-0.26, 0.46], [-0.36, 0.03]]] }
    else if (art === 'winkt') arme[0] = [[0.2, 1.4], [0.4, 1.58], [0.46 + 0.1 * Math.sin(t * 7), 1.9]]
    else if (art === 'haengt') { const a = 0.34 * Math.sin(t * 2.1 + i), k = (r, o = 0) => [Math.sin(a) * r + o * Math.cos(a), 2.95 - Math.cos(a) * r + o * Math.sin(a)]; hf = k(1.45); sch = k(0.95); arme = [[k(0.92, 0.16), k(0.5, 0.2), [0.02, 2.95]], [k(0.92, -0.16), k(0.5, -0.2), [-0.02, 2.95]]]; beine = [[k(1.45, 0.08), k(1.85, 0.16 + a * 0.4), k(2.2, 0.05 + a * 0.2)], [k(1.45, -0.08), k(1.88, 0.04 + a * 0.4), k(2.28, -0.12 + a * 0.2)]] }
    else if (art === 'klettert') { const p = (t * 0.5 + i * 0.3) % 1, q = Math.sin(p * TAU) * 0.16; arme = [[[0.18, 1.4], [0.36, 1.62], [0.24, 1.92 + q]], [[-0.18, 1.4], [-0.38, 1.55], [-0.28, 1.85 - q]]]; beine = [[[0.1, 0.9], [0.4, 0.66 + q * 0.6], [0.24, 0.3 + q * 0.6]], [[-0.1, 0.9], [-0.38, 0.56 - q * 0.6], [-0.22, 0.18 - q * 0.6]]] }
    else { arme[0][2][0] += w * 0.03; sch[1] += w * 0.012 }
    G(beine[1], misch(hose, '#20262c', 0.25), 0.17); G(arme[1], misch(haut, '#20262c', 0.25), 0.11); G(beine[0], hose, 0.18); G([hf, sch], hemd, 0.34)
    const n = Math.hypot(sch[0] - hf[0], sch[1] - hf[1]) || 1, kx = x + (sch[0] + (sch[0] - hf[0]) / n * 0.36) * s, ky = y - (sch[1] + (sch[1] - hf[1]) / n * 0.36) * s
    c.fillStyle = '#2a3138'; c.beginPath(); c.arc(kx, ky, s * 0.205, 0, TAU); c.fill(); c.fillStyle = haut; c.beginPath(); c.arc(kx, ky, s * 0.18, 0, TAU); c.fill(); c.fillStyle = haar; c.beginPath(); c.arc(kx, ky - s * 0.03, s * 0.19, Math.PI * 0.95, Math.PI * 2.05); c.fill(); if (i % 3 === 1) { c.beginPath(); c.arc(kx - s * 0.17, ky - s * 0.1, s * 0.09, 0, TAU); c.fill() }
    G(arme[0], haut, 0.115); if (art === 'trainer' && !(jubel > 0.1)) { c.fillStyle = '#e8e2d0'; c.save(); c.translate(x + 0.08 * s, y - 1.2 * s); c.rotate(-0.15); c.fillRect(-0.14 * s, -0.18 * s, 0.26 * s, 0.34 * s); c.restore() } c.lineCap = 'butt'; c.lineJoin = 'miter'
  }

  /* Leute werden nur 15 Mal pro Sekunde neu gemalt und dazwischen kopiert */
  const leute = new Map()
  function person(c, u, x, y, t, art, i, jubel) {
    if (jubel > 0.1) { mensch(c, u, x, y, t, art, i, jubel); return }
    const id = art + i, d = Z.fern(), w = u * 3.2, h = u * 3.4, takt = Math.floor(t * 15 + i * 0.37); let k = leute.get(id)
    if (!k || k.u !== u || k.d !== d) { if (leute.size > 24) leute.clear(); k = { cv: document.createElement('canvas'), u, d, takt: -1 }; k.cv.width = Math.ceil(w * d); k.cv.height = Math.ceil(h * d); leute.set(id, k) }
    if (k.takt !== takt) { k.takt = takt; const q = k.cv.getContext('2d'); q.setTransform(d, 0, 0, d, 0, 0); q.clearRect(0, 0, w, h); mensch(q, u, w / 2, h - u * 0.2, t, art, i, 0) }
    c.drawImage(k.cv, x - w / 2, y - h + u * 0.2, w, h)
  }
  function hinten(G, jubel) {
    const { c, W, H, u, cam, camY, t } = G, b0 = G.b0, hoch = camY * u
    /* Himmel und Bäume, sichtbar nur durch die Fenster */
    const w = wand(u), yw = b0 + hoch * 0.16 + u * 0.8, fu = yw - w.h + (FY + FH) * u, g = c.createLinearGradient(0, fu - FH * u, 0, fu); g.addColorStop(0, '#8fbcc8'); g.addColorStop(1, '#e8dcae'); const unten = Math.min(H, G.wy + u * 0.1); c.fillStyle = '#20272f'; if (yw - w.h > 0) c.fillRect(0, 0, W, yw - w.h + 1); c.fillStyle = g; c.fillRect(0, fu - FH * u, W, FH * u)
    c.save(); c.beginPath(); c.rect(0, fu - FH * u, W, FH * u); c.clip(); const wind = Math.sin(t * 0.7) * 0.05; for (const nah of [0, 1]) { const k = baeume(u, nah); reihe({ ...G, cam: cam + wind * (nah ? 2 : 1) * 8 }, k, nah ? 0.05 : 0.025, fu - k.h + u * (nah ? 0.5 : 0.2)) } c.restore()
    reihe(G, w, 0.14, yw - w.h); c.fillStyle = '#6a5238'; c.fillRect(0, yw - 1, W, Math.max(0, Math.min(unten, b0 + hoch * 0.5 + u * 0.3) - yw + 1))
    /* Sonnenlicht fällt schräg durch die Fenster */
    if (!Z.spar) je(G, 6, 0.14, (i, x) => Z.kegel(c, x + u * 0.2, fu - FH * u * 0.8, u * 9, u * 5.2, -0.5, '255,232,170', 0.42 * (1 - ninjaKnall.jubel(G))))
    /* Kletterwände, an jeder zweiten hängt jemand im Seil */
    const yk = b0 + hoch * 0.3 + u * 0.2
    je(G, 13, 0.24, (i, x) => { const k = kletterwand(u, mod(i, 2)); x += u * 2; if (x < -k.w || x > W + k.w) return; c.drawImage(k.cv, x - k.w / 2, yk - k.h, k.w, k.h); if (mod(i, 2)) { const y = yk - u * (3 + 0.8 * Math.sin(t * 0.25 + i)); Z.linie(c, x, yk - k.h + u, x, y - u * 1.1, '#e8d9b0', u * 0.035); person(c, u * 0.8, x, y, t, 'klettert', i + 40, 0) } })
    /* Boden der Halle */
    const yb = b0 + hoch * 0.5 + u * 0.35, bg = c.createLinearGradient(0, yb - u * 0.6, 0, yb + u); bg.addColorStop(0, '#77736a'); bg.addColorStop(1, '#4c4f52'); c.fillStyle = bg; c.fillRect(0, yb - u * 0.6, W, Math.max(0, unten - yb + u * 0.6)); c.fillStyle = 'rgba(255,240,205,.25)'; c.fillRect(0, yb - u * 0.6, W, u * 0.05)
    /* Geräte und Leute */
    je(G, 11, 0.4, (i, x) => { const art = mod(i * 2 + 1, 5), k = geraete(u, art); if (x < -k.w || x > W + k.w) return; c.fillStyle = 'rgba(15,18,22,.28)'; c.beginPath(); c.ellipse(x, yb - u * 0.18, u * 3.2, u * 0.16, 0, 0, TAU); c.fill(); c.drawImage(k.cv, x - k.w / 2, yb - u * 0.2 - k.h, k.w, k.h); if (art === 0) person(c, u, x - u * 1.5, yb - u * 0.2, t, 'haengt', i + 70, 0) })
    je(G, 6.3, 0.52, (i, x) => { const q = mod(i, 7); if (q === 4 || q === 6) return; x += u * (q % 3 - 1); if (x < -u * 2 || x > W + u * 2) return; c.fillStyle = 'rgba(15,18,22,.32)'; c.beginPath(); c.ellipse(x, yb + u * 0.1, u * 0.5, u * 0.09, 0, 0, TAU); c.fill(); person(c, u, x, yb + u * 0.1, t, ['trainer', 'dehnt', 'steht', 'winkt', '', 'dehnt'][q], i, jubel) })
    /* Dunst, damit sich der Parcours abhebt. Beim Buzzer geht das Licht herunter. */
    c.fillStyle = '#28343e'; c.globalAlpha = 0.2 + 0.42 * ninjaKnall.jubel(G); c.fillRect(0, 0, W, unten); c.globalAlpha = 1
  }

  /* ---------- Schaumstoffgrube ---------- */
  const grube = (u, r) => kachel('hgrube' + r, u * 12, u * (r === 2 ? 11 : 1.5), (c, w, h) => {
    const z = zufall(7 + r * 5), sz = u * 0.6, zeilen = r === 2 ? 20 : 2, dunkel = [0.55, 0.42, 0.3][r]
    for (let j = 0; j < zeilen; j++) { const n = 20; for (let i = 0; i < n; i++) {
      const x = (i + (j % 2) * 0.5 + z() * 0.3) / n * w, y = u * 0.42 + j * u * 0.5 + (z() - 0.5) * u * 0.16, a = (z() - 0.5) * 1.5, f = misch(WUERFEL[Math.floor(z() * 5)], '#101824', Math.min(0.86, dunkel + j * 0.045))
      for (const o of [0, -w, w]) { if (x + o < -u || x + o > w + u) continue; c.save(); c.translate(x + o, y); c.rotate(a); c.fillStyle = 'rgba(8,12,20,.4)'; Z.rund(c, -sz / 2 + 1, -sz / 2 + u * 0.06, sz, sz, u * 0.07); c.fill(); c.fillStyle = f; Z.rund(c, -sz / 2, -sz / 2, sz, sz, u * 0.07); c.fill(); c.fillStyle = misch(f, '#ffffff', 0.2); Z.rund(c, -sz / 2, -sz / 2, sz, sz * 0.24, u * 0.07); c.fill(); c.restore() }
    } }
  })
  const welle = { t: -9, x: 0 }
  function wuerfel(G, i0, i1) {
    const { u, wy, t, H, W, c } = G
    for (let i = i0; i < i1; i++) { const k = grube(u, i), y = wy - u * 0.36 + i * u * 0.44, q = t - welle.t, hop = q > 0 && q < 0.7 ? Math.sin(q / 0.7 * Math.PI * 3) * (1 - q / 0.7) * u * 0.13 * (1 + i * 0.3) : 0; if (y > H) return; reihe(G, k, 1 + i * 0.035, y + hop); if (i === 2 && y + k.h < H) { c.fillStyle = '#161e2a'; c.fillRect(0, y + k.h - u * 0.6, W, H) } }
  }
  return { hinten, wuerfel, WUERFEL, plumps: (t, x) => { welle.t = t; welle.x = x } }
})()
