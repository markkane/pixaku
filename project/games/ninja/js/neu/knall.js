/* ================= Ninja Gewinner 2033, neue Grafik: Buzzer-Finale =================
   Der Schlag auf den Buzzer: Lichtblitz, Druckwelle, Kamerastoß, dann Gasflammen hinter dem Podest, Feuerwerk, Konfetti und tobendes Publikum.
   Alles rechnet sich aus der Zeit seit dem Schlag, dadurch bleibt es auf jedem Gerät gleich lang. */
const ninjaKnall = (() => {
  const Z = ninjaNB, { TAU, mix, clamp, zufall, misch, glow, kasten } = Z
  const BUNT = [['#ffd34d', '255,211,77'], ['#ff4a5e', '255,74,94'], ['#58e6ff', '88,230,255'], ['#7dffb0', '125,255,176'], ['#ff7ae0', '255,122,224'], ['#ffffff', '255,255,255'], ['#ff9a3c', '255,154,60']]
  let K = null
  /* Rauschen für Flammen und Donner. AC ist der Tonausgang des Rahmens, tone() hat ihn schon geöffnet. */
  function rauschen(dauer, f0, f1, laut, wann = 0) {
    if (typeof AC === 'undefined' || !AC || !S.sound) return
    try {
      const n = Math.floor(AC.sampleRate * dauer), buf = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0), q = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(), t0 = AC.currentTime + wann
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1
      f.type = 'lowpass'; f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + dauer)
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(laut, t0 + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dauer)
      q.buffer = buf; q.connect(f); f.connect(g); g.connect(AC.destination); q.start(t0)
    } catch (e) { /* ohne Ton geht es auch */ }
  }
  /* Drei Salven Gasflammen: von innen nach außen, dann alle zugleich, dann gegenläufig */
  const SALVEN = [[1.9, 0.05, 0.6, 4.4], [3.3, 0.2, 0.65, 5], [4.8, 0.35, 0.75, 5.8], [1.9, 1.15, 0.8, 5.4], [3.3, 1.15, 0.8, 6.2], [4.8, 1.15, 0.9, 7], [4.8, 2.25, 0.5, 5], [3.3, 2.42, 0.5, 5.4], [1.9, 2.59, 1, 7.2]]
  function start(S2, t, klein) {
    const z = zufall(1 + Math.floor(Math.random() * 99999)), x = S2.C.goal.x, y = ninjaGoalY(S2)
    K = { S: S2, t0: t, klein, x, y, burst: [], konf: [], funk: [] }
    if (klein) {
      tone(98, 0.3, 'sawtooth', 0.13); tone(49, 0.35, 'square', 0.08); tone(1047, 0.12, 'triangle', 0.05, 0.05); tone(1568, 0.25, 'triangle', 0.05, 0.12); rauschen(0.5, 2600, 200, 0.12, 0.05); buzz([40, 20, 40]); ninjaShake = 0.28
    } else {
      tone(98, 1.1, 'sawtooth', 0.17); tone(101, 1.1, 'square', 0.12); tone(196, 1.1, 'square', 0.05); tone(49, 1.2, 'square', 0.1); rauschen(0.35, 5000, 300, 0.3)
      for (const [w, d] of [[0.05, 1.1], [1.15, 1.1], [2.25, 0.5], [2.6, 1.2]]) rauschen(d, 1900, 160, 0.26, w)
      for (const [f, w] of [[523, 0.5], [659, 0.65], [784, 0.8], [1047, 0.95], [784, 1.2], [1047, 1.35], [1319, 1.5]]) tone(f, w > 1.4 ? 0.7 : 0.22, 'triangle', 0.09, w)
      buzz([90, 30, 60, 30, 180]); ninjaShake = 0.7
      for (let i = 0; i < 16; i++) { const w = 0.45 + i * 0.21 + z() * 0.1; K.burst.push({ w, x: (z() - 0.5) * 11, y: 4.4 + z() * 4.6, r: 1.5 + z() * 1.3, f: Math.floor(z() * BUNT.length), art: z(), a: z() * TAU }); tone(50 + z() * 30, 0.4, 'sine', 0.13, w); rauschen(0.45, 1500, 120, 0.09, w) }
      for (let i = 0; i < 130; i++) K.konf.push({ x: z(), s: 0.05 + z() * 0.06, v: 1.3 + z() * 1.5, w: 0.2 + z() * 1.8, p: z() * TAU, f: Math.floor(z() * BUNT.length), z: 0.7 + z() * 0.7 })
    }
    for (let i = 0; i < (klein ? 26 : 70); i++) { const a = Math.PI / 2 + (z() - 0.5) * 2.7, v = (klein ? 3 : 5) + z() * (klein ? 4 : 8); K.funk.push({ vx: Math.cos(a) * v, vy: Math.sin(a) * v, T: 0.45 + z() * 0.8, f: z() < 0.6 ? 0 : 5, w: z() * 0.06 }) }
  }
  const zeit = G => (K && K.S === G.S ? G.t - K.t0 : -1)
  const jubel = G => { const q = zeit(G); return q < 0 ? 0 : K.klein ? 0.5 * clamp(1.6 - q, 0, 1) : clamp(q * 5, 0, 1) }
  /* Kamera: Stoß heran beim Schlag, danach langsam zurück */
  function kamera(G) {
    const S2 = G.S, q = zeit(G)
    if (q < 0) { if (!S2.fin || !S2.fin.m) return 1; const v = clamp((G.t - S2.fin.t0) / Math.max(0.1, S2.fin.m.hit), 0, 1); return 1 + 0.1 * v * v }
    return 1 + (K.klein ? 0.05 : 0.1) * Math.exp(-q * 1.1) + (K.klein ? 0.06 : 0.17) * Math.exp(-q * 9)
  }
  function flamme(c, u, x, y, h, t, a, seed) {
    if (a <= 0) return
    const n = Z.spar ? 14 : 26
    glow(c, x, y - h * u * 0.35, h * u * 0.75, '255,110,30', 0.4 * a)
    for (let i = 0; i < n; i++) {
      const q = ((i + 0.5) / n + t * 2.1 + seed) % 1, sw = Math.sin(t * 17 + i * 2.4 + seed * 9) * 0.22 * q, r = u * (0.2 + 0.5 * Math.sin(Math.PI * Math.min(1, q * 0.8 + 0.12))) * (0.6 + 0.4 * a) * (0.75 + 0.5 * ((i * 0.7548) % 1)), yy = y - Math.pow(q, 0.85) * h * u * a
      glow(c, x + sw * u, yy, r * 1.35, q < 0.16 ? '255,236,170' : q < 0.5 ? '255,140,40' : '255,62,20', (q < 0.16 ? 0.55 : 0.9) * (1 - q * 0.75) * a)
    }
  }
  function bild(c, u, x, y, b, q) {
    const [col, rgb] = BUNT[b.f], T = b.art > 0.75 ? 2 : 1.35; if (q < 0 || q > T) return
    const ring = b.art < 0.25, trauer = b.art > 0.75, n = Z.spar ? 26 : ring ? 40 : 54, k = trauer ? 1.7 : 2.6, a = Math.pow(1 - q / T, 0.8)
    if (q < 0.3) glow(c, x, y, b.r * u * 1.9, rgb, (1 - q / 0.3) * 0.9)
    const ort = (i, s) => { const w = b.a + i * 2.39996, v = b.r * (ring ? 1 : 0.3 + 0.7 * Math.sqrt((i * 0.7548 + b.art) % 1)), e = (1 - Math.exp(-k * s)); return [x + Math.cos(w) * v * e * u * 1.25, y - (Math.sin(w) * v * e * 1.25 - (trauer ? 0.75 : 0.45) * s * s) * u] }
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'
    for (const [w, f, z] of [[0.1, col, 0.45], [0.045, '#ffffff', 0.9]]) {
      c.strokeStyle = f; c.lineWidth = u * w; c.globalAlpha = a * z; c.beginPath()
      for (let i = 0; i < n; i++) { if (w < 0.05 && q > T * 0.45 && Math.sin(q * 50 + i * 3) < 0) continue; const p = ort(i, q), e = ort(i, Math.max(0, q - (trauer ? 0.3 : 0.11))); c.moveTo(e[0], e[1]); c.lineTo(p[0], p[1] + 0.1) }
      c.stroke()
    }
    c.restore()
  }
  /* hinter dem Parcours: Feuerwerk über dem Publikum, Gasflammen hinter dem Podest */
  function hinten(G) {
    const q = zeit(G); if (q < 0) return
    const { c, u, X, Y, W, H } = G, x = X(K.x), y = Y(K.y)
    if (K.klein) { const a = clamp(q * 12, 0, 1) * clamp((0.55 - q) * 6, 0, 1); for (const s of [-1, 1]) flamme(c, u, x + s * u * 1.9, y + u * 0.2, 3, G.t, a, s * 0.3 + 0.4); return }
    for (const b of K.burst) {
      const bx = x + b.x * u * Math.min(1, W / u / 11), by = Math.max(H * 0.1, y - b.y * u), p = q - b.w
      if (p > -0.45 && p < 0) { const k = 1 + p / 0.45, yy = mix(y + u, by, 1 - (1 - k) * (1 - k)); c.globalAlpha = 0.85; Z.linie(c, bx, yy, bx + u * 0.05, yy + u * 0.9 * (1 - k) + 2, '#ffe9b8', u * 0.05); c.globalAlpha = 1; glow(c, bx, yy, u * 0.4, '255,220,150', 0.9) }
      bild(c, u, bx, by, b, p)
    }
    SALVEN.forEach(([dx, w, T, h], i) => { const p = q - w; if (p < 0 || p > T) return; const a = clamp(p * 11, 0, 1) * clamp((T - p) * 4.5, 0, 1); for (const s of [-1, 1]) flamme(c, u, x + s * dx * u, y + u * 0.35, h, G.t, a, i * 0.17 + (s > 0 ? 0.08 : 0)) })
  }
  /* wie hell die Flammen gerade die Szene beleuchten */
  const feuer = q => { let a = 0; for (const [, w, T] of SALVEN) { const p = q - w; if (p > 0 && p < T) a = Math.max(a, clamp(p * 11, 0, 1) * clamp((T - p) * 4.5, 0, 1)) } return a }

  /* ---------- der Buzzer selbst ---------- */
  function buzzer(G) {
    const { c, u, X, Y, S: S2, t } = G, g = S2.C.goal, M = Z.M, x = X(g.x), y = Y(ninjaGoalY(S2)), q = zeit(G), an = q >= 0, feder = an ? Math.exp(-q * 7) * Math.cos(q * 26) : 0, nah = clamp(1 - Math.abs(S2.x - g.x) / 7, 0, 1), puls = 0.5 + 0.5 * Math.sin(t * (3 + nah * 6))
    /* Lichtbogen hinter dem Buzzer */
    const R = u * 1.75, by = y - u * 0.95, f = an ? ['255,215,110', '130,255,190'][Math.floor(q * 7) % 2] : '255,90,70'; c.lineCap = 'round'
    for (const s of [-1, 1]) Z.pfosten(c, x + s * R, u * 0.2, by, y)
    c.strokeStyle = M.ink; c.lineWidth = u * 0.32; c.beginPath(); c.arc(x, by, R, Math.PI, TAU); c.stroke(); c.strokeStyle = M.plank; c.lineWidth = u * 0.22; c.stroke(); c.lineCap = 'butt'
    for (let i = 0; i <= 14; i++) { const w = Math.PI + Math.PI * i / 14, hell = an ? (i + Math.floor(q * 16)) % 2 : (i + Math.floor(t * 5)) % 5 === 0 ? 1 : 0.25, px = x + Math.cos(w) * R, py = by + Math.sin(w) * R; c.fillStyle = hell > 0.5 ? '#fff6d8' : misch(M.plank, '#ffd27a', 0.45); c.beginPath(); c.arc(px, py, u * 0.06, 0, TAU); c.fill(); if (hell > 0.5) glow(c, px, py, u * 0.36, f, 0.9) }
    /* Sockel mit Goldkante */
    kasten(c, u, x - u * 0.52, y - u * 0.16, u * 1.04, u * 0.16, Z.GOLD, 0.04); kasten(c, u, x - u * 0.3, y - u * 0.82, u * 0.6, u * 0.68, M.plank, 0.08, true); c.fillStyle = `rgba(${f},${0.45 + 0.55 * (an ? 1 : puls)})`; Z.rund(c, x - u * 0.2, y - u * 0.62, u * 0.4, u * 0.08, u * 0.04); c.fill(); Z.rund(c, x - u * 0.2, y - u * 0.42, u * 0.4, u * 0.08, u * 0.04); c.fill()
    /* Kappe: federt nach dem Schlag */
    const druck = an ? 0.17 + 0.1 * feder : 0, ky = y - u * (0.98 - druck), br = 1 + druck * 0.7 + (an ? 0 : 0.025 * puls * nah), kh = 1 - druck * 1.6
    glow(c, x, ky - u * 0.1, u * (an ? 2.8 + feder : 1.3 + 0.5 * puls * (0.4 + nah)), an ? '130,255,190' : '255,70,50', an ? 0.9 : 0.75); kasten(c, u, x - u * 0.5, y - u * 0.98, u, u * 0.17, '#d6deee', 0.07)
    c.fillStyle = M.ink; c.beginPath(); c.ellipse(x, ky, u * 0.41 * br, u * 0.4 * kh, 0, Math.PI, TAU); c.fill(); const kg = c.createRadialGradient(x - u * 0.12, ky - u * 0.26 * kh, 0, x, ky, u * 0.42); kg.addColorStop(0, '#ffffff'); kg.addColorStop(0.2, an ? '#b5ffda' : '#ffb0a0'); kg.addColorStop(0.5, an ? '#2fd98a' : '#ff3d2e'); kg.addColorStop(1, an ? '#0d7a4a' : '#8f0f18'); c.fillStyle = kg; c.beginPath(); c.ellipse(x, ky, u * 0.37 * br, u * 0.355 * kh, 0, Math.PI, TAU); c.fill()
  }

  /* ---------- vor allem: Druckwelle, Funken, Konfetti, Blitz ---------- */
  function vorn(G) {
    const q = zeit(G); if (q < 0) return
    const { c, u, X, Y, W, H, t } = G, x = X(K.x), y = Y(K.y + 0.95), gr = K.klein ? 0.5 : 1
    if (!K.klein) { const f = feuer(q); if (f > 0) glow(c, x, y, Math.max(W, u * 10) * 0.75, '255,140,60', 0.4 * f) }
    for (const [w, r, d] of [[0, 9, 0.3], [0.1, 6.5, 0.14]]) { const p = (q - w) / 0.6; if (p <= 0 || p >= 1) continue; const e = 1 - Math.pow(1 - p, 3); c.globalAlpha = (1 - p) * 0.9; c.strokeStyle = w ? '#ffd98a' : '#ffffff'; c.lineWidth = u * d * (1 - p) + 1; c.beginPath(); c.arc(x, y, r * gr * u * e, 0, TAU); c.stroke() }
    c.globalAlpha = 1
    /* Strahlen im Augenblick des Schlags */
    if (q < 0.22) { c.save(); c.translate(x, y); c.globalAlpha = 1 - q / 0.22; c.fillStyle = '#fff6d0'; for (let i = 0; i < 14; i++) { c.rotate(TAU / 14); const l = u * gr * (2 + (i % 3)) * (0.5 + q * 4); c.beginPath(); c.moveTo(u * 0.5, -u * 0.07); c.lineTo(l, 0); c.lineTo(u * 0.5, u * 0.07); c.fill() } c.restore() }
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'
    for (const p of K.funk) { const s = q - p.w; if (s < 0 || s > p.T) continue; const o = v => { const e = (1 - Math.exp(-2.2 * v)) / 2.2; return [x + p.vx * e * u, y - (p.vy * e - 3.4 * v * v) * u] }, a = o(s), b = o(Math.max(0, s - 0.05)); c.globalAlpha = 1 - s / p.T; Z.linie(c, b[0], b[1], a[0], a[1] + 0.1, BUNT[p.f][0], u * 0.07) }
    c.restore()
    /* Funkenfontänen links und rechts auf dem Podest */
    if (!K.klein && q < 3.6) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = '#ffe08a'; c.lineCap = 'round'; const st = clamp(q * 3, 0, 1) * clamp((3.6 - q) * 2, 0, 1); for (const s of [-1, 1]) { for (let i = 0; i < (Z.spar ? 16 : 34); i++) { const p = (q * 1.35 + i * 0.618) % 1, v = (((i * 7919) % 100) / 100 - 0.5) * 2.4, h = 5.4 + ((i * 37) % 10) / 3, o = k => [x + s * u * 2.35 + v * k * u * 0.9, Y(K.y) - (h * k - h * 1.02 * k * k) * u * 1.5], a = o(p), b = o(Math.max(0, p - 0.05)); c.globalAlpha = (1 - p) * st; c.lineWidth = u * 0.075; c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(a[0], a[1]); c.stroke() } glow(c, x + s * u * 2.35, Y(K.y), u * 0.9, '255,225,140', st) } c.restore() }
    for (const k of K.konf) { const s = q - k.w; if (s < 0) continue; const yy = -20 + s * k.v * u * 2.1 * k.z; if (yy > H + 20) continue; const xx = k.x * W + Math.sin(s * 2.3 + k.p) * u * 0.7, dr = Math.cos(s * 7 + k.p); c.save(); c.translate(xx, yy); c.rotate(s * 2 + k.p); c.fillStyle = dr > 0 ? BUNT[k.f][0] : misch(BUNT[k.f][0], '#200020', 0.35); c.fillRect(-u * k.s * k.z, -u * k.s * 0.6 * Math.abs(dr) * k.z - 0.5, u * k.s * 2 * k.z, u * k.s * 1.2 * Math.abs(dr) * k.z + 1); c.restore() }
    /* ohne Leinwand steht der Jubelruf groß über dem Ziel */
    if (!K.klein && Z.kulisse !== 'studio' && q > 0.2) { const s = ninjaKind === 'tour' && ninjaTour.stage >= 5 ? 'NINJA GEWINNER!' : 'GESCHAFFT!', e = q < 0.5 ? 1 + 0.7 * Math.pow(1 - (q - 0.2) / 0.3, 2) : 1 + 0.04 * Math.sin(q * 11), px = Math.min(u * 1.5, W / s.length * 1.35) * e; c.save(); c.globalAlpha = clamp((q - 0.2) * 6, 0, 1); c.font = `800 italic ${px}px Figtree,sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = px * 0.22; c.strokeStyle = Z.M.ink; const ty = Math.max(H * 0.27, y - u * 3.6); c.strokeText(s, W / 2, ty); c.fillStyle = Math.sin(q * 9) > 0 ? '#ffffff' : '#ffe08a'; c.fillText(s, W / 2, ty); c.restore() }
    if (q < 0.3) { c.globalAlpha = (K.klein ? 0.25 : 0.75) * Math.pow(1 - q / 0.3, 2); c.fillStyle = '#fffaeb'; c.fillRect(0, 0, W, H); c.globalAlpha = 1 }
  }
  return { start, jubel, kamera, hinten, vorn, buzzer, zeit, stopp() { K = null }, get aktiv() { return K } }
})()
