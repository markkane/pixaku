/* ================= Ninja Gewinner 2033, neue Grafik: Showeffekte im Lauf =================
   Leuchtspur hinter dem Ninja, Lichtblitz beim Zugreifen, Funkenfontänen nach einem geschafften Hindernis, Laser und Lauflicht im Studio.
   Alles besteht aus vorgezeichneten Leuchtpunkten und einfachen Linien, damit es kaum Rechenzeit kostet. */
const ninjaShow = (() => {
  const Z = ninjaNB, { TAU, mix, clamp, zufall, glow } = Z
  const HITZE = [['#bfe6ff', '150,215,255'], ['#ffe08a', '255,205,90'], ['#ff9a4a', '255,130,50'], ['#ff6bd6', '255,95,210']]
  /* hier greift niemand zu: Luft, Lauf und alles, worauf er steht */
  const OHNE = ['air', 'run', 'tramp', 'trap', 'log', 'qs', 'rlog', 'whirl', 'wall', 'climb', 'chim']
  let lauf = null, spur = [], blitze = [], sieg = null, stoss = -9, kraft = 0
  /* wie heiß gelaufen: jeder Flow im Hindernis zählt, die Farbe wechselt nach und nach */
  const hitze = S => Math.min(3, Math.floor(((S.zf || 0) + 1) / 2))
  const funken = (() => { const z = zufall(77), a = []; for (let i = 0; i < 34; i++) a.push([z() - 0.5, 0.7 + z() * 0.5, z(), z()]); return a })()
  function ruck(t, k) { stoss = t; kraft = k }
  const punch = t => 1 + (t >= stoss && t - stoss < 0.45 ? kraft * Math.exp(-(t - stoss) * 10) : 0)
  const siegt = t => (sieg ? t - sieg.t0 : 9)
  /* kurzer Jubel im Publikum nach jedem Hindernis */
  const jubel = t => { const q = siegt(t); return q < 1.5 ? 0.6 * clamp(q * 8, 0, 1) * clamp((1.5 - q) * 2, 0, 1) : 0 }
  function merken(G) {
    const { S, t } = G
    if (!lauf || lauf.S !== S || Math.abs(S.x - lauf.x) > 2.5 || t < lauf.t) { spur = []; blitze = []; if (!lauf || lauf.S !== S) { sieg = null; lauf = { S, zi: S.zi, mode: S.mode, zf: S.zf || 0 } } }
    const zu = !OHNE.includes(S.mode) && !S.fin && (lauf.mode === 'air' || (S.zf || 0) > lauf.zf)
    if (zu) { spur = []; const h = hitze(S), gut = (S.zf || 0) > lauf.zf; blitze.push({ neu: true, t0: t, h: gut ? Math.max(1, h) : h, gut, a: S.x }); if (blitze.length > 4) blitze.shift(); ruck(t, gut ? 0.035 : 0.018) }
    if (S.zi > lauf.zi && lauf.zi >= 0 && !S.fin) { lauf.offen = true; lauf.h = hitze({ zf: lauf.zf }) }
    if (lauf.offen && S.mode !== 'air') { lauf.offen = false; const p = S.mode === 'run' ? ninjaGround(S.C, S.x, S.y, S) : null; sieg = { x0: Math.max(p ? p.x0 + 0.25 : -1e9, S.x - 1), x1: Math.min(p ? p.x1 - 0.25 : 1e9, S.x + 2.8), t0: t, x: S.x, y: S.mode === 'run' ? S.y : S.y - 0.4, h: lauf.h || 0, boden: S.mode === 'run' }; ruck(t, 0.03) }
    lauf = { S, zi: Math.max(lauf.zi, S.zi), mode: S.mode, zf: S.zf || 0, x: S.x, y: S.y, t, offen: lauf.offen, h: lauf.h }
    spur.push([S.x, S.y + 1.12, t]); while (spur.length && t - spur[0][2] > 0.3) spur.shift()
  }
  /* Band hinter dem Körper. Es erscheint nur, wenn er sich schnell durch die Luft bewegt. */
  function band(G) {
    const { c, u, X, Y, S, t } = G, n = spur.length; if (n < 4 || S.fin) return
    const a = spur[0], b = spur[n - 1], v = Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.max(0.05, b[2] - a[2]), h = hitze(S), k = clamp((v - 3.4) / 3.5, 0, 1) * (S.mode === 'run' ? 0.35 : 1) * (0.7 + 0.1 * h); if (k < 0.04) return
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineJoin = 'round'
    for (const [br, f, al] of [[0.4, HITZE[h][0], 0.2], [0.23, HITZE[h][0], 0.3], [0.07, '#ffffff', 0.5]]) {
      const l = [], r = []
      for (let i = 0; i < n; i++) { const p = spur[i], q = spur[Math.min(n - 1, i + 1)], o = spur[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], d = Math.hypot(dx, dy) || 1, w = br * Math.pow(1 - (t - p[2]) / 0.3, 1.4) * u; l.push([X(p[0]) + dy / d * w, Y(p[1]) + dx / d * w]); r.push([X(p[0]) - dy / d * w, Y(p[1]) - dx / d * w]) }
      c.globalAlpha = al * k; c.fillStyle = f; c.beginPath(); l.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); r.reverse().forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.fill()
    }
    c.restore()
    /* ab dem dritten Flow lösen sich Funken aus der Spur */
    if (h > 1 && !Z.spar) for (let i = 0; i < 6; i++) { const p = spur[Math.floor(((i * 0.37 + t * 1.7) % 1) * n)]; glow(c, X(p[0]) + Math.sin(i * 9 + t * 11) * u * 0.3, Y(p[1]) + Math.cos(i * 7 + t * 13) * u * 0.35, u * 0.16, HITZE[h][1], k) }
  }
  function zugriff(G) {
    const { c, u, X, Y, t } = G; blitze = blitze.filter(b => t - b.t0 < 0.42)
    for (const b of blitze) {
      if (ninjaJ && (b.neu || (b === blitze[blitze.length - 1] && G.S.mode !== 'air' && G.S.mode !== 'run'))) { b.neu = false; b.x = (ninjaJ.hl[0] + ninjaJ.hr[0]) / 2; b.y = (ninjaJ.hl[1] + ninjaJ.hr[1]) / 2 }
      if (b.neu) continue
      const q = (t - b.t0) / 0.42, [f, rgb] = HITZE[b.h], x = X(b.x), y = Y(b.y), gr = b.gut ? 1.25 : 0.8, e = 1 - Math.pow(1 - q, 3)
      glow(c, x, y, u * 1.5 * gr, rgb, (1 - q) * 0.9); c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = f; c.lineCap = 'round'; c.globalAlpha = 1 - q
      c.globalAlpha = (1 - q) * 0.45; c.lineWidth = u * 0.05 * (1 - q) + 0.5; c.beginPath(); c.arc(x, y, u * gr * (0.15 + 0.5 * e), 0, TAU); c.stroke(); c.globalAlpha = 1 - q
      c.lineWidth = u * 0.07 * (1 - q) + 0.5; c.beginPath(); for (let i = 0; i < (b.gut ? 9 : 6); i++) { const a = b.a + i * 2.39996 + 0.3 * Math.sin(i * 5), r1 = u * gr * (0.4 + (0.55 + 0.5 * ((i * 0.618) % 1)) * e), r0 = mix(u * gr * 0.3, r1, 0.15 + 0.8 * q); c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); c.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1) } c.stroke(); c.restore()
    }
  }
  /* zwei Funkenfontänen links und rechts, in der Trainingshalle fliegt stattdessen buntes Papier */
  function fontaene(G) {
    if (!sieg) return; const { c, u, X, Y, t } = G, q = t - sieg.t0; if (q > 1.7) return
    const halle = Z.kulisse === 'halle', n = Z.spar ? 14 : 34, [f, rgb] = halle ? ['#ffffff', '255,240,200'] : HITZE[Math.max(1, sieg.h)]
    if (!sieg.boden) return
    c.save(); if (!halle) c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'
    for (const s of [-1, 1]) {
      const x0 = s < 0 ? sieg.x0 : sieg.x1, y0 = sieg.y, an = clamp(q * 9, 0, 1) * clamp((1.1 - q) * 4, 0, 1)
      if (!halle && an > 0) { glow(c, X(x0), Y(y0 + 0.3), u * 1.1, rgb, an * 0.9); glow(c, X(x0), Y(y0 + 1.4), u * 2.2, rgb, an * 0.35) }
      for (const hell of halle ? [0] : [0, 1]) {
        c.strokeStyle = hell ? '#ffffff' : f; c.lineWidth = u * (hell ? 0.025 : 0.06); c.globalAlpha = hell ? 0.9 : 0.7; if (!halle) c.beginPath()
        for (let i = 0; i < n; i++) {
          const [dx, v, o, r] = funken[i], tt = q - (halle ? o * 0.12 : 0); if (tt < 0) continue
          if (halle) { const w = tt, k = 1 - Math.exp(-w * 3.4); if (w > 1.6) continue; const px = X(x0 + dx * 2.6 * k + 0.12 * Math.sin(w * 7 + i)), py = Y(y0 + v * 3.3 * k - 1.15 * w * w); c.globalAlpha = clamp((1.6 - w) * 2.5, 0, 1); c.fillStyle = ninjaHalle.WUERFEL[i % 5]; const b = u * (0.07 + 0.05 * r); c.fillRect(px - b, py - b * Math.abs(Math.sin(w * 9 + i)), b * 2, b * 2 * Math.abs(Math.sin(w * 9 + i)) + 1); continue }
          /* jeder Funke startet alle 0,3 s neu, bis zu drei sind zugleich unterwegs */
          for (let k = Math.floor(tt / 0.3 - o * 0.9), m = 0; m < 3 && k >= 0; k--, m++) {
            const start = (k + o * 0.9) * 0.3, w = tt - start; if (start > 0.9 || w < 0) continue
            const vx = (dx + 0.12 * Math.sin(k * 5 + i)) * 2.1, vy = v * 8.2, py = vy * w - 8 * w * w, e = Math.max(0, w - 0.045); if (py < -0.1) continue
            c.moveTo(X(x0 + vx * e), Y(y0 + vy * e - 8 * e * e)); c.lineTo(X(x0 + vx * w), Y(y0 + py))
          }
        }
        if (!halle) c.stroke()
      }
    }
    c.restore()
  }
  /* Lauflicht an der Vorderkante der Podeste im Studio */
  function lauflicht(G, p) {
    if (Z.kulisse !== 'studio' || p.beam || p.ball || p.ramp || p.qs || p.board || p.roll) return
    const { c, u, W, X, Y, t } = G, x0 = Math.max(-u, X(p.x0)), x1 = Math.min(W + u, X(p.x1)), y = Y(p.y) + u * 0.05, q = siegt(t), hell = q < 1.2 ? 1 : 0
    for (let k = Math.floor((G.cam - 1) / 2.4); k < (G.cam + W / u) / 2.4 + 1; k++) { const x = X((k + ((t * (hell ? 2.2 : 0.55)) % 1)) * 2.4); if (x < x0 + u * 0.2 || x > x1 - u * 0.2) continue; glow(c, x, y, u * 0.62, hell ? '255,225,140' : '120,225,255', 0.85); c.fillStyle = '#ffffff'; c.globalAlpha = 0.8; c.fillRect(x - u * 0.14, y - u * 0.02, u * 0.28, u * 0.04); c.globalAlpha = 1 }
  }
  /* Laserfächer im Studio: ruhig während des Laufs, bei jedem geschafften Hindernis schnell und hell */
  function laser(G, jub) {
    if (Z.kulisse !== 'studio' || Z.spar) return
    const { c, u, W, H, cam, t } = G, farben = ['120,255,200', '255,90,200', '90,200,255'], k = 0.16 + 0.5 * jub, tempo = jub > 0.05 ? 2.6 : 0.5
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'
    for (let i = Math.floor((cam * 0.4) / 8) - 1; i < (cam * 0.4 + W / u) / 8 + 1; i++) {
      const x = (i * 8 + 4 - cam * 0.4) * u, y = H * 0.17, f = farben[((i % 3) + 3) % 3]
      for (const [w, a] of jub > 0.05 ? [[0.1, 0.3], [0.03, 1]] : [[0.045, 1]]) { c.strokeStyle = `rgb(${f})`; c.lineWidth = u * w; c.globalAlpha = k * a; c.beginPath(); for (let j = -1.5; j <= 1.5; j++) { const b = j * (0.24 + 0.08 * Math.sin(t * 0.9 + i)) + Math.sin(t * tempo + i * 1.9) * 0.5; c.moveTo(x, y); c.lineTo(x + Math.sin(b) * u * 15, y + Math.cos(b) * u * 15) } c.stroke() }
      glow(c, x, y, u * 0.6, f, 0.5 + jub)
    }
    c.restore()
  }
  return { merken, band, zugriff, fontaene, lauflicht, laser, punch, jubel }
})()
