/* ================= Ninja Gewinner 2033, neue Grafik: Hindernisse =================
   Farben haben feste Bedeutung: Rot trägt (darauf steht man), Gold wird gegriffen, Grün heißt jetzt tippen.
   Alle Maße kommen aus core.js, hier wird nichts gerechnet, was das Spiel beeinflusst. */
const ninjaGeraete = (() => {
  const Z = ninjaNB, { TAU, misch, glow, kasten, kugel, eck, linie, stange, rohr, seil, kette, halter, pfosten, gold, goldring, jetzt, verlauf } = Z
  const ROT = () => Z.M.lack
  const BLAU = '#3f7df0', ORANGE = '#ff8a3c'

  /* ---------- Plattformen ---------- */
  function lippe(c, x0, x1, y, u) {
    const M = Z.M, h = u * 0.2, o = u * 0.08
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x0, y + h, x1 - x0, u * 0.11)
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, M.lackH); g.addColorStop(0.25, M.lack); g.addColorStop(1, M.lackD)
    c.fillStyle = g; Z.rund(c, x0 - o, y, x1 - x0 + 2 * o, h, u * 0.05); c.fill()
    c.globalAlpha *= 0.85; c.fillStyle = '#ffe3cf'; c.fillRect(x0 - o + 2, y, x1 - x0 + 2 * o - 4, Math.max(1.5, u * 0.03)); c.globalAlpha /= 0.85
  }
  function block(G, p) {
    const { c, u, X, Y, S, wy, H, W } = G, M = Z.M, C = S.C, studio = Z.kulisse === 'studio'
    const ext = p.top && C.wall ? 80 : 0
    const x0 = X(p.x0), x1 = X(p.x1), y = Y(p.y), g = c.createLinearGradient(0, y, 0, Math.max(wy + u, y + 1)); g.addColorStop(0, M.body[0]); g.addColorStop(1, M.body[1])
    c.fillStyle = g; c.fillRect(x0, y, x1 - x0 + ext, H + u * 9)
    const von = Math.max(p.x0, G.cam - 1), bis = Math.min(p.x1 + ext / u, G.cam + W / u + 1), ga = c.globalAlpha
    if (studio) {
      /* Bühnenelemente mit Platten, Kreuzstreben und Lichtleiste */
      for (let s = Math.ceil(von / 1.5) * 1.5; s < bis; s += 1.5) { c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(X(s), y, u * 0.04, H); c.fillStyle = M.plank; c.globalAlpha = ga * 0.6; c.fillRect(X(s) + u * 0.04, y, u * 0.03, H); c.globalAlpha = ga }
      c.save(); c.beginPath(); c.rect(x0, y + u * 0.55, x1 - x0 + ext, u * 3); c.clip(); c.strokeStyle = M.ink; c.globalAlpha = ga * 0.35; c.lineWidth = u * 0.07
      for (let s = Math.floor(von / 1.5) * 1.5; s < bis; s += 1.5) { c.beginPath(); c.moveTo(X(s), y + u * 0.6); c.lineTo(X(s + 1.5), y + u * 2.1); c.moveTo(X(s + 1.5), y + u * 0.6); c.lineTo(X(s), y + u * 2.1); c.stroke() }
      c.restore()
      c.fillStyle = M.led[0]; c.globalAlpha = ga * 0.28; c.fillRect(x0, y + u * 0.36, x1 - x0 + ext, u * 0.2); c.globalAlpha = ga; c.fillRect(x0, y + u * 0.42, x1 - x0 + ext, u * 0.07)
      c.fillStyle = '#ffffff'; c.globalAlpha = ga * 0.7; c.fillRect(x0, y + u * 0.44, x1 - x0 + ext, u * 0.025); c.globalAlpha = ga
    } else {
      for (let s = Math.ceil(von / 0.75) * 0.75; s < bis; s += 0.75) { c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(X(s), y, u * 0.03, H); c.fillStyle = M.plank; c.globalAlpha = ga * 0.5; c.fillRect(X(s) + u * 0.03, y, u * 0.025, H); c.globalAlpha = ga }
      c.fillStyle = M.ink; c.globalAlpha = ga * 0.45; c.fillRect(x0, y + u * 0.62, x1 - x0 + ext, u * 0.12); c.globalAlpha = ga
      c.fillStyle = Z.GOLD; for (let s = Math.ceil(von / 1.5) * 1.5 + 0.38; s < Math.min(bis, p.x1); s += 1.5) { c.beginPath(); c.arc(X(s), y + u * 0.68, u * 0.045, 0, TAU); c.fill() }
    }
    const nb = (a, b) => C.plat.some(q => q !== p && !q.step && !q.beam && !q.qs && !q.ball && Math.abs(q[a] - p[b]) < 0.02 && q.y === p.y), links = !nb('x1', 'x0'), rechts = !nb('x0', 'x1')
    if (links) { c.fillStyle = M.rim; c.globalAlpha = ga * 0.4; c.fillRect(x0, y, u * 0.05, H); c.globalAlpha = ga }
    if (rechts && !ext) { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x1 - u * 0.2, y, u * 0.2, H) }
    lippe(c, links ? x0 : x0 + u * 0.08, (rechts ? x1 : x1 - u * 0.08) + ext, y, u)
  }
  function plattform(G, p) {
    const { c, u, X, Y, S, t, wy } = G, M = Z.M, x0 = X(p.x0), x1 = X(p.x1), y = Y(p.y), cx = (x0 + x1) / 2, tief = wy + u * 0.6
    if (p.pole) { const px = X(p.x1 + 0.2), py = Y(p.y + 1.7); halter(c, u, x1 - u * 0.05, y, x1 - u * 0.05, py, 0.07); halter(c, u, x1 - u * 0.05, py, px, py, 0.07); stange(c, px, py, px, tief, u * 0.13) }
    if (p.ramp) { eck(c, u, [[x0, y], [x0 - u * 1.1, tief], [x0 + 2, tief]], verlauf(c, x0 - u, 0, x0, 0, BLAU)); gold(c, u, x0, y, x0 - u * 1.1, wy, 0.07) }
    if (p.qs) { if (p.qs < 0) schraeg(G, p); return }
    if (p.roll) {
      for (const s of [p.x0 + 0.4, p.x1 - 0.4]) pfosten(c, X(s), u * 0.22, y, tief)
      const r = u * 0.3, cy = y + r; c.fillStyle = M.ink; Z.rund(c, x0 - 2, cy - r - 2, x1 - x0 + 4, 2 * r + 4, r); c.fill()
      const g = c.createLinearGradient(0, cy - r, 0, cy + r); g.addColorStop(0, '#b9dcff'); g.addColorStop(0.3, BLAU); g.addColorStop(1, '#173a86'); c.fillStyle = g; Z.rund(c, x0, cy - r, x1 - x0, 2 * r, r * 0.6); c.save(); c.fill(); c.clip()
      const off = (t * 2.2 * u) % (u * 0.8), w = c.createLinearGradient(0, cy - r, 0, cy + r); w.addColorStop(0, 'rgba(255,255,255,.95)'); w.addColorStop(1, 'rgba(190,210,255,.35)'); c.fillStyle = w
      for (let s = x0 - u + off; s < x1 + u; s += u * 0.8) { c.beginPath(); c.moveTo(s, cy - r); c.quadraticCurveTo(s + u * 0.08, cy, s - u * 0.3, cy + r); c.lineTo(s - u * 0.05, cy + r); c.quadraticCurveTo(s + u * 0.33, cy, s + u * 0.25, cy - r); c.fill() }
      c.restore(); return
    }
    if (p.plank) {
      const a = S.plankP === p && S.onBeam ? S.lean * 0.12 : Math.sin(t * 1.7 + p.plank) * 0.02, w = x1 - x0 - u * 0.08
      for (const e of [x0 + u * 0.2, x1 - u * 0.2]) kette(c, u, e, Y(NINJA.TRUSS), e, y + (e - cx) * Math.sin(a) + u * 0.04)
      c.save(); c.translate(cx, y); c.rotate(a); kasten(c, u, -w / 2, 0, w, u * 0.2, Z.HOLZ); c.strokeStyle = 'rgba(70,30,10,.4)'; c.lineWidth = u * 0.018; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-w / 2 + u * (0.15 + i * 0.6), u * 0.11); c.bezierCurveTo(-w / 2 + u * (0.3 + i * 0.6), u * 0.05, -w / 2 + u * (0.5 + i * 0.6), u * 0.17, -w / 2 + u * (0.68 + i * 0.6), u * 0.1); c.stroke() }
      c.fillStyle = ROT(); for (const s of [-1, 1]) c.fillRect(s * (w / 2 - u * 0.12) - u * 0.05, 0, u * 0.1, u * 0.2); c.restore(); return
    }
    if (p.domino) {
      const ya = ninjaSurf(S, p, p.x0), yb = ninjaSurf(S, p, p.x1); if (ya === null) return
      const ta = Y(ya), tb = Y(yb), sh = ninjaTip(S, p) * u * 0.6
      eck(c, u, [[x0 + sh, ta], [x1 + sh, tb], [x1, tief], [x0, tief]], verlauf(c, x0, 0, x1, 0, '#e4e9f4', 0.6, 0.45))
      c.fillStyle = M.ink; for (const [q, d] of [[0.28, 0.75], [0.72, 0.75], [0.5, 1.15]]) { c.beginPath(); c.arc(x0 + (x1 - x0) * q + sh * 0.5, (ta + tb) / 2 + u * d, u * 0.1, 0, TAU); c.fill() }
      eck(c, u, [[x0 + sh - 2, ta], [x1 + sh + 2, tb], [x1 + sh + 2, tb + u * 0.17], [x0 + sh - 2, ta + u * 0.17]], verlauf(c, 0, ta, 0, ta + u * 0.2, ROT())); return
    }
    if (p.beam) {
      for (let s = p.x0 + 0.6; s < p.x1; s += 4) { pfosten(c, X(s), u * 0.2, y + u * 0.1, tief); c.fillStyle = Z.GOLD; c.fillRect(X(s) - u * 0.14, y + u * 0.3, u * 0.28, u * 0.07) }
      const h = u * 0.28; c.fillStyle = M.ink; Z.rund(c, x0 - 2, y - 2, x1 - x0 + 4, h + 4, h / 2); c.fill()
      const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ffdf9a'); g.addColorStop(0.3, '#d98a3f'); g.addColorStop(1, '#6a3420'); c.fillStyle = g; Z.rund(c, x0, y, x1 - x0, h, h / 2); c.save(); c.fill(); c.clip()
      c.strokeStyle = 'rgba(90,35,15,.4)'; c.lineWidth = u * 0.018; for (let s = p.x0; s < p.x1; s += 1.7) { c.beginPath(); c.moveTo(X(s), y + h * 0.5); c.bezierCurveTo(X(s + 0.5), y + h * 0.35, X(s + 0.9), y + h * 0.75, X(s + 1.5), y + h * 0.5); c.stroke() }
      c.fillStyle = ROT(); for (let s = p.x0 + 0.25; s < p.x1; s += 3) c.fillRect(X(s), y, u * 0.3, h); c.restore(); return
    }
    if (p.step) {
      pfosten(c, cx, u * 0.26, y + u * 0.2, tief); c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(cx, y + u * 0.6, u * 0.36, u * 0.08, 0, 0, TAU); c.fill()
      const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, M.lackD); g.addColorStop(0.3, M.lackH); g.addColorStop(0.55, M.lack); g.addColorStop(1, misch(M.lackD, M.ink, 0.4)); c.fillStyle = g
      c.beginPath(); c.moveTo(x0, y + u * 0.05); c.quadraticCurveTo(x0 + u * 0.05, y + u * 0.55, cx - u * 0.22, y + u * 0.58); c.lineTo(cx + u * 0.22, y + u * 0.58); c.quadraticCurveTo(x1 - u * 0.05, y + u * 0.55, x1, y + u * 0.05); c.fill()
      const r = c.createLinearGradient(x0, 0, x1, 0); r.addColorStop(0, '#cfd6e6'); r.addColorStop(0.3, '#ffffff'); r.addColorStop(0.6, '#e6ebf5'); r.addColorStop(1, '#8f9ab2'); c.fillStyle = r; Z.rund(c, x0 - u * 0.05, y, x1 - x0 + u * 0.1, u * 0.11, u * 0.05); c.fill(); return
    }
    if (p.ball) {
      const r = u * 0.8, cy = y + r, a = S.ballP === p ? p.dir * S.D.ball * (0.5 * S.bb + 0.65 * S.bb * S.bb) / 0.8 : t * 0.4 * p.dir
      pfosten(c, cx, u * 0.24, cy, tief); kugel(c, u, cx, cy, r, ROT()); c.save(); c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.clip(); c.strokeStyle = 'rgba(255,240,225,.85)'; c.lineWidth = u * 0.1; for (let j = 0; j < 3; j++) { const q = a + j * TAU / 3; c.beginPath(); c.arc(cx + Math.cos(q) * r * 0.95, cy + Math.sin(q) * r * 0.95, r * 0.85, 0, TAU); c.stroke() } c.restore()
      const g = c.createRadialGradient(cx - r * 0.3, cy - r * 0.4, r * 0.1, cx, cy, r); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(0.4, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(20,0,20,.55)'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill(); return
    }
    if (p.board) {
      const u2 = ninjaTip(S, p), py = p.y + p.k * (p.pv - p.x0), k = p.k * (1 - 2 * u2), ya = Y(py + k * (p.x0 - p.pv)) + u * 0.11, yb = Y(py + k * (p.x1 - p.pv)) + u * 0.11
      eck(c, u, [[X(p.pv), Y(py) + u * 0.1], [X(p.pv) - u * 0.42, tief], [X(p.pv) + u * 0.42, tief]], verlauf(c, X(p.pv) - u * 0.3, 0, X(p.pv) + u * 0.4, 0, M.plank))
      stange(c, x0 + u * 0.1, ya, x1 - u * 0.1, yb, u * 0.22, BLAU); linie(c, x0 + u * 0.1, ya, x1 - u * 0.1, yb, '#fff3e6', u * 0.035); return
    }
    if (p.tramp) {
      const dip = S.mode === 'tramp' && S.x >= p.x0 && S.x <= p.x1 ? Math.sin(Math.min(1, S.tc / NINJA.TRAMP_T) * Math.PI) * u * 0.35 : 0
      for (const e of [x0 + u * 0.08, x1 - u * 0.08]) stange(c, e, y + u * 0.1, e, tief, u * 0.1)
      c.strokeStyle = '#c3cede'; c.lineWidth = u * 0.03; c.beginPath(); for (let i = 1; i < 8; i++) { const q = i / 8, xx = x0 + (x1 - x0) * q; c.moveTo(xx, y + dip * 4 * q * (1 - q)); c.lineTo(xx + (q < 0.5 ? -1 : 1) * u * 0.06, y + u * 0.22) } c.stroke()
      stange(c, x0, y + u * 0.2, x1, y + u * 0.2, u * 0.1, M.plank)
      for (const [col, w] of [[M.ink, 0.17], [BLAU, 0.12], ['#bfe0ff', 0.035]]) { c.lineCap = 'round'; c.strokeStyle = col; c.lineWidth = u * w; c.beginPath(); c.moveTo(x0 + u * 0.06, y + u * 0.04); c.quadraticCurveTo(cx, y + u * 0.04 + dip * 2, x1 - u * 0.06, y + u * 0.04); c.stroke(); c.lineCap = 'butt' } return
    }
    if (p.deck) {
      pfosten(c, x1 - u * 0.35, u * 0.24, y, tief); linie(c, x0 + u * 0.3, y + u * 0.4, x1 - u * 0.35, y + u * 1.3, M.ink, u * 0.16); linie(c, x0 + u * 0.3, y + u * 0.4, x1 - u * 0.35, y + u * 1.3, M.plank, u * 0.09)
      c.fillStyle = M.body[1]; c.fillRect(x0, y + u * 0.1, x1 - x0, u * 0.34); if (Z.kulisse === 'studio') { c.fillStyle = M.led[0]; c.fillRect(x0, y + u * 0.36, x1 - x0, u * 0.05) } lippe(c, x0, x1, y, u); return
    }
    block(G, p)
  }
  /* Schrägsprung-Wände, die vorderen werden erst nach der Figur gezeichnet */
  function schraeg(G, p) {
    const { c, u, X, Y, wy } = G, d = p.qs, x0 = X(p.x0), x1 = X(p.x1), top = Y(p.y + 1.75), bot = Y(p.y - 0.05), sh = d * u * 0.45, cx = (x0 + x1) / 2
    pfosten(c, cx, u * 0.24, bot, wy + u * 0.6); eck(c, u, [[x0, bot], [x1, bot], [x1 + sh, top], [x0 + sh, top]], verlauf(c, x0, 0, x1 + Math.abs(sh), 0, BLAU, d > 0 ? 0.4 : 0.15, d > 0 ? 0.3 : 0.6))
    c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = u * 0.03; c.beginPath(); for (let q = 1; q < 5; q++) { const yy = bot + (top - bot) * q / 5; c.moveTo(x0 + sh * q / 5, yy); c.lineTo(x1 + sh * q / 5, yy) } c.stroke()
    gold(c, u, x0 + sh, top, x1 + sh, top, 0.13); kasten(c, u, x0 - u * 0.05, bot - u * 0.02, x1 - x0 + u * 0.1, u * 0.14, ROT())
  }

  /* ---------- Himmelsleiter ---------- */
  function leiter(G, b, k) {
    const { c, u, X, Y, S, wy } = G, M = Z.M, st = NINJA.LAD_STEP, top = b.y + b.n * st, on = S.mode === 'ladder' && S.bar === k, done = S.x > b.x + 0.2 || (S.mode === 'climb' && S.cly1 === top)
    const sn = performance.now() / 1000 - ninjaSnap, feder = on && sn < 0.3 ? -0.07 * Math.sin(sn * 30) * (1 - sn / 0.3) : 0, yb = (on ? b.y + S.rk * st + S.lby : done ? top : b.y) + feder
    const holm = (x, lift, back) => {
      const w = u * 0.24, px = X(x), y1 = Y(top + 0.6 + lift), g = c.createLinearGradient(px - w / 2, 0, px + w / 2, 0)
      if (back) { g.addColorStop(0, misch(M.lackD, M.ink, 0.25)); g.addColorStop(1, misch(M.lackD, M.ink, 0.6)) } else { g.addColorStop(0, M.lackH); g.addColorStop(0.28, M.lack); g.addColorStop(1, M.lackD) }
      c.fillStyle = M.ink; c.fillRect(px - w / 2 - 1.5, y1 - 1.5, w + 3, wy - y1 + u * 0.6); c.fillStyle = g; c.fillRect(px - w / 2, y1, w, wy - y1 + u * 0.6)
      c.fillStyle = M.ink; c.beginPath(); c.moveTo(px - w * 0.95, y1); c.quadraticCurveTo(px, y1 - u * 0.26, px + w * 0.95, y1); c.fill(); c.fillStyle = Z.GOLD; c.fillRect(px - w * 0.6, y1, w * 1.2, u * 0.07)
      c.lineCap = c.lineJoin = 'round'
      for (let j = 0; j <= b.n; j++) {
        const y = b.y + j * st + lift, weg = () => { c.beginPath(); c.moveTo(px - w * 0.3, Y(y - 0.13)); c.lineTo(px - u * 0.38, Y(y + 0.1)); c.lineTo(px - u * 0.4, Y(y + 0.25)); c.stroke() }
        c.strokeStyle = M.ink; c.lineWidth = u * 0.15; weg(); c.strokeStyle = back ? Z.GOLD_D : j === b.n ? '#fff6dc' : Z.GOLD; c.lineWidth = u * 0.095; weg(); if (!back) { c.strokeStyle = Z.GOLD_H; c.lineWidth = u * 0.028; weg() }
      }
      c.lineCap = 'butt'; c.lineJoin = 'miter'
    }
    holm(b.x + 0.36, 0.2, true); const [hv, hh] = on ? ninjaHakenEnden(S) : [0, 0], ax = X(b.x - 0.9), ay = Y(yb - 0.2 - hv), bx = X(b.x + 0.14), by = Y(yb + 0.2 - hh)
    stange(c, ax, ay, bx, by, u * 0.17); c.fillStyle = ROT(); for (const [x, y] of [[ax, ay], [bx, by]]) { c.beginPath(); c.ellipse(x, y, u * 0.06, u * 0.12, -0.4, 0, TAU); c.fill() }
    holm(b.x - 0.64, -0.2, false)
    if (on && S.lhk && !S.lhp) for (const [x, y, q] of [[ax, ay, hv], [bx, by, hh]]) if (q) { c.strokeStyle = `rgba(255,140,60,${0.6 + 0.35 * Math.sin(S.t * 14)})`; c.lineWidth = u * 0.07; c.beginPath(); c.arc(x, y, u * 0.32, 0, TAU); c.stroke() }
    if (on && sn < 0.25) { const a = 1 - sn / 0.25; for (const [x, y] of [[ax, ay], [bx, by]]) { glow(c, x, y, u * 0.9, '255,230,150', a); c.globalAlpha = a; c.strokeStyle = '#fff6c8'; c.lineWidth = u * 0.035; for (let q = 0; q < 6; q++) { const w = q * Math.PI / 3; c.beginPath(); c.moveTo(x + Math.cos(w) * u * 0.13, y + Math.sin(w) * u * 0.13); c.lineTo(x + Math.cos(w) * u * (0.4 - 0.18 * a), y + Math.sin(w) * u * (0.4 - 0.18 * a)); c.stroke() } c.globalAlpha = 1 } }
  }
  /* Fingerleisten und Rohr-Labyrinth: Tafel hinter der Figur */
  function tafel(G, b, k) {
    const { c, u, X, Y, S, t, wy } = G, wackel = !b.path && S.mode === 'ledge' && S.bar === k && S.st < 0.3 ? Math.sin(t * 60) * u * 0.03 : 0
    const ys = b.path ? b.path.map(q => q[1]) : [b.y], x0 = X(b.x0 - 0.25) + wackel, x1 = X(b.x1 + 0.25) + wackel, y0 = Y(Math.max(...ys) + 0.45), y1 = Y(Math.min(...ys) - 1.5), n = Math.max(1, Math.round((x1 - x0) / u / 3.4))
    for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + 0.5) / n; pfosten(c, x, u * 0.24, y1 - 2, wy + u * 0.6); halter(c, u, x, Y(NINJA.TRUSS), x, y0) }
    kasten(c, u, x0, y0, x1 - x0, y1 - y0, BLAU, 0.2); c.save(); Z.rund(c, x0, y0, x1 - x0, y1 - y0, u * 0.2); c.clip(); c.fillStyle = 'rgba(255,255,255,.07)'; for (let x = x0 - (y1 - y0); x < x1; x += u * 1.4) { c.beginPath(); c.moveTo(x, y1); c.lineTo(x + u * 0.5, y1); c.lineTo(x + u * 0.5 + (y1 - y0) * 0.6, y0); c.lineTo(x + (y1 - y0) * 0.6, y0); c.fill() } c.restore()
    c.fillStyle = Z.M.ink; for (const [x, y] of [[x0 + u * 0.2, y0 + u * 0.2], [x1 - u * 0.2, y0 + u * 0.2], [x0 + u * 0.2, y1 - u * 0.2], [x1 - u * 0.2, y1 - u * 0.2]]) { c.beginPath(); c.arc(x, y, u * 0.055, 0, TAU); c.fill() }
    if (b.path) rohr(c, b.path.map(q => [X(q[0]), Y(q[1])]), u * 0.14, Z.GOLD)
    else { c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(X(b.x0) + wackel, Y(b.y) + u * 0.07, X(b.x1) - X(b.x0), u * 0.12); c.fillStyle = Z.M.ink; c.fillRect(X(b.x0) + wackel - 1.5, Y(b.y) - u * 0.07, X(b.x1) - X(b.x0) + 3, u * 0.17); c.fillStyle = verlauf(c, 0, Y(b.y) - u * 0.06, 0, Y(b.y) + u * 0.1, Z.GOLD, 0.6); c.fillRect(X(b.x0) + wackel, Y(b.y) - u * 0.055, X(b.x1) - X(b.x0), u * 0.14) }
  }

  /* ---------- Wand und Mega-Wand ---------- */
  function wand(G) {
    const { c, u, X, Y, S, t } = G, M = Z.M, w = S.C.wall, wt = S.wallType, R = w.r * u, cx = X(w.x - w.r), cy = Y(w.r), xw = X(w.x)
    const male = (h, mega) => {
      const form = () => { c.beginPath(); c.moveTo(cx, Y(0)); c.arc(cx, cy, R, Math.PI / 2, 0, true); c.lineTo(xw, Y(h)); c.lineTo(xw + 3, Y(h)); c.lineTo(xw + 3, Y(0) + 1); c.closePath() }, ga = c.globalAlpha
      const g = c.createLinearGradient(cx, 0, xw, 0), a = mega ? misch(M.body[1], M.lackD, 0.4) : M.body[1], b = mega ? misch(M.plank, M.lackD, 0.5) : M.plank; g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; form(); c.fill()
      c.strokeStyle = M.ink; c.lineWidth = u * 0.2; c.beginPath(); c.arc(cx, cy, R, Math.PI / 2, 0, true); c.lineTo(xw, Y(h)); c.stroke(); c.strokeStyle = mega ? '#ff3a5c' : M.lack; c.lineWidth = u * 0.13; c.stroke(); c.strokeStyle = '#ffd9c4'; c.lineWidth = u * 0.03; c.stroke()
      if (Z.kulisse === 'studio') for (let q = 0; q < 7; q++) { const y = Y(w.r + (h - w.r) * (q + 0.5) / 7), an = 0.35 + 0.65 * Math.max(0, Math.sin(t * 4 - q * 0.8)); c.globalAlpha = ga * an; c.fillStyle = M.led[mega ? 1 : 0]; c.beginPath(); c.moveTo(xw - u * 0.42, y + u * 0.12); c.lineTo(xw - u * 0.27, y - u * 0.08); c.lineTo(xw - u * 0.12, y + u * 0.12); c.lineTo(xw - u * 0.12, y + u * 0.2); c.lineTo(xw - u * 0.27, y); c.lineTo(xw - u * 0.42, y + u * 0.2); c.fill(); c.globalAlpha = ga }
      gold(c, u, xw - u * 0.05, Y(h) + u * 0.03, xw + u * 0.35, Y(h) + u * 0.03, 0.12)
    }
    if (w.mega && wt !== 'wall') { c.globalAlpha = wt === 'mega' ? 1 : 0.5; male(w.mega, true); c.globalAlpha = 1 }
    if (wt !== 'mega') male(w.h, false)
    if (S.zone === 'wall' && S.mode === 'run' && S.kickT < 0 && wt === 'mega') { const xr = w.x - w.r, g = c.createLinearGradient(X(xr - 1.6), 0, X(xr + 0.4), 0); g.addColorStop(0, 'rgba(141,255,196,0)'); g.addColorStop(0.5, 'rgba(141,255,196,.95)'); g.addColorStop(1, 'rgba(141,255,196,0)'); c.fillStyle = g; c.fillRect(X(xr - 1.6), Y(0) - u * 0.08, u * 2, u * 0.26) }
  }

  /* ---------- Griffe und hängende Geräte ---------- */
  const seilgriff = (G, grip, hx, hy, gx, gy) => {
    const { c, u, X, Y } = G
    if (grip === 'rope') { seil(c, X(hx), Y(hy), X(gx - 0.18), Y(gy), u * 0.075); seil(c, X(hx), Y(hy), X(gx + 0.18), Y(gy), u * 0.075) }
    else goldring(c, u, X((hx + gx) / 2), Y((hy + gy) / 2), Math.max(0.13, Math.hypot(hx - gx, hy - gy) / 2) * u, 0.075)
  }
  const GERAET = {
    ledge() {}, ladder() {},
    bar(G, b, k) {
      const { c, u, X, Y } = G, x = X(b.x), y = Y(b.y), T = Y(b.y > HOCH ? b.y + 1.05 : 6.55)
      if (b.frame) { c.strokeStyle = Z.M.ink; c.lineWidth = u * 0.17; c.strokeRect(x - u * 0.75, y - u * 0.35, u * 1.5, u * 2.3); c.strokeStyle = ROT(); c.lineWidth = u * 0.1; c.strokeRect(x - u * 0.75, y - u * 0.35, u * 1.5, u * 2.3); c.strokeStyle = Z.M.lackH; c.lineWidth = u * 0.025; c.strokeRect(x - u * 0.77, y - u * 0.37, u * 1.5, u * 2.3) }
      halter(c, u, x + u * 0.28, T, x + u * 0.17, y - u * 0.08, 0.035); halter(c, u, x - u * 0.42, T, x - u * 0.13, y + u * 0.05, 0.035)
      gold(c, u, x - u * 0.24, y + u * 0.1, x + u * 0.27, y - u * 0.12, 0.15); c.fillStyle = ROT(); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * u * 0.255, y - s * u * 0.11, u * 0.05, u * 0.1, -0.4, 0, TAU); c.fill() }
    },
    rope(G, b, k) {
      const { c, u, X, Y, S, t } = G, a = S.bar === k && S.mode === 'hang' ? S.th : Math.sin(t * 1.3 + k) * 0.03, l = b.L - NINJA.ARM, x = X(b.x), y = Y(b.y), ex = X(b.x + l * Math.sin(a)), ey = Y(b.y - l * Math.cos(a))
      kasten(c, u, x - u * 0.2, y - u * 0.08, u * 0.4, u * 0.2, Z.M.plank); seil(c, x, y + u * 0.1, ex, ey, u * (b.ring ? 0.055 : 0.1))
      if (b.ring) goldring(c, u, ex, ey + u * 0.14, u * 0.21); else kugel(c, u, ex, ey, u * 0.13, Z.GOLD)
      return [ex, ey]
    },
    slide(G, b, k) {
      const { c, u, X, Y, S, T } = G, on = S.bar === k && S.mode === 'slide', L = Math.hypot(b.x1 - b.x0, b.y1 - b.y0), lx = b.x1 - b.x0
      const pt = b.curve ? s => ninjaRail(b, lx * s) : s => [b.x0 + lx * s, b.y0 + (b.y1 - b.y0) * s]
      for (let j = 0; j <= 4; j++) { const [x, y] = pt(j / 4); halter(c, u, X(x), Math.min(T, Y(y)), X(x), Y(y)) }
      rohr(c, Array.from({ length: b.curve ? 41 : 2 }, (_, i) => { const [x, y] = pt(b.curve ? i / 40 : i); return [X(x), Y(y)] }), u * 0.15)
      const [ex, ey] = pt(1); kasten(c, u, X(ex) - u * 0.1, Y(ey) - u * 0.25, u * 0.2, u * 0.5, ROT())
      const q = on ? (b.curve ? S.su / lx : S.su / L) : S.lastBar === k || S.x > b.x1 ? 1 : 0, [hx, hy] = pt(q); kasten(c, u, X(hx) - u * 0.16, Y(hy) - u * 0.1, u * 0.32, u * 0.2, Z.M.plank)
      if (on && !Z.spar) { const f = G.t * 30 % 1; for (let i = 0; i < 4; i++) glow(c, X(hx) - u * (0.2 + 0.16 * i), Y(hy) - u * (0.05 + 0.1 * ((i + f) % 1)), u * 0.16, '255,210,120', 0.9 - i * 0.2) }
      halter(c, u, X(hx), Y(hy), X(hx), Y(hy - 0.35)); gold(c, u, X(hx - 0.22), Y(hy - 0.35), X(hx + 0.22), Y(hy - 0.35)); return [X(hx), Y(hy - 0.35)]
    },
    crope(G, b) {
      const { c, u, X, Y, T } = G, x = X(b.x), y0 = b.top ? Y(b.top) : T; if (b.top) kasten(c, u, x - u * 0.6, y0 - u * 0.14, u * 1.2, u * 0.26, Z.M.plank)
      seil(c, x, Math.max(y0, -u), x, Y(b.y0), u * 0.12); for (let h = b.y0 + 1.35; h < (b.top || NINJA.TRUSS) - 0.3; h += 1.35) kasten(c, u, x - u * 0.09, Y(h) - u * 0.05, u * 0.18, u * 0.1, ROT(), 0.04); kugel(c, u, x, Y(b.y0), u * 0.12, Z.HOLZ)
    },
    drum(G, b, k, on) {
      const { c, u, X, Y, S, T } = G, x = X(b.x), y = Y(b.y), R = b.R * u, a = on && S.mode === 'drum' ? S.dp : S.lastBar === k || S.x > b.x + 1 ? Math.PI : 0; halter(c, u, x, T, x, y, 0.09); kugel(c, u, x, y, R, BLAU)
      c.save(); c.translate(x, y); c.rotate(-a); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = u * 0.05; for (let j = 0; j < 4; j++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(R * 0.25, 0); c.lineTo(R * 0.8, 0); c.stroke() } c.beginPath(); c.arc(0, 0, R * 0.62, 0, TAU); c.stroke(); c.restore()
      for (let j = 0; j < 8; j++) { const q = Math.PI + a + j * Math.PI / 4; kugel(c, u, x + Math.cos(q) * R * 1.12, y - Math.sin(q) * R * 1.12, u * 0.085, Z.GOLD) } kugel(c, u, x, y, u * 0.12, Z.STAHL); return [X(b.x - b.R), y]
    },
    wheel(G, b, k, on) {
      const { c, u, X, Y, S, T } = G, x = X(b.x), y = Y(b.y), R = b.R * u, a = on && S.mode === 'hang' ? S.th : 0; halter(c, u, x, T, x, y, 0.09)
      for (let j = 0; j < 6; j++) { const q = a + j * Math.PI / 3; linie(c, x, y, x + Math.sin(q) * R, y + Math.cos(q) * R, Z.M.ink, u * 0.08); linie(c, x, y, x + Math.sin(q) * R, y + Math.cos(q) * R, '#ffc79a', u * 0.04) }
      reif(c, u, x, y, R, ORANGE); for (let j = 0; j < 6; j++) { const q = a + j * Math.PI / 3; kugel(c, u, x + Math.sin(q) * R * 1.08, y + Math.cos(q) * R * 1.08, u * 0.085, Z.GOLD) } kugel(c, u, x, y, u * 0.14, Z.STAHL)
    },
    monkey(G, b, k, on) {
      const { c, u, X, Y, S, T } = G, x0 = X(ninjaRungX(S, b, 0)), x1 = X(ninjaRungX(S, b, b.n - 1)), y = Y(b.y), f = b.sw ? (...q) => kette(c, u, ...q) : (...q) => halter(c, u, ...q)
      f(X(b.x), T, x0 - u * 0.15, y); f(X(b.x + (b.n - 1) * NINJA.RUNG), T, x1 + u * 0.15, y); stange(c, x0 - u * 0.25, y - u * 0.13, x1 + u * 0.15, y - u * 0.13, u * 0.08)
      for (let r = 0; r < b.n; r++) { const x = X(ninjaRungX(S, b, r)); gold(c, u, x - u * 0.09, y - u * 0.09, x + u * 0.08, y + u * 0.07, 0.11) } stange(c, x0 - u * 0.12, y + u * 0.1, x1 + u * 0.28, y + u * 0.1, u * 0.06)
    },
    bag(G, b, k, on) {
      const { c, u, X, Y, S, t, T } = G, a = on && S.mode === 'hang' ? S.th : Math.sin(t * 1.1 + k) * 0.02, l = b.L - NINJA.ARM, ex = b.x + l * Math.sin(a), ey = b.y - l * Math.cos(a), sx = Math.sin(a), sy = Math.cos(a); kette(c, u, X(b.x), T, X(ex - sx * 0.95), Y(ey + sy * 0.95)); for (const s of [-1, 1]) linie(c, X(ex - sx * 0.95), Y(ey + sy * 0.95), X(ex - sx * 0.72 + s * 0.25 * sy), Y(ey + sy * 0.72 + s * 0.25 * sx), '#c3cede', u * 0.04)
      c.save(); c.translate(X(ex), Y(ey)); c.rotate(-a); kasten(c, u, -u * 0.32, -u * 0.75, u * 0.64, u * 1.45, ROT(), 0.22, true); c.fillStyle = Z.M.ink; c.fillRect(-u * 0.32, -u * 0.42, u * 0.64, u * 0.05); c.fillRect(-u * 0.32, u * 0.38, u * 0.64, u * 0.05); ninjaKulisse.stern(c, 0, -u * 0.02, u * 0.24, 0.3, '#ffffff', '#ffd9c4'); c.restore(); return [X(ex), Y(ey)]
    },
    trap(G, b, k, on) {
      const { c, u, X, Y, S, T } = G, a = on && S.mode === 'trap' ? S.th : 0, sx = b.x + b.L * Math.sin(a), sy = b.y - b.L * Math.cos(a), dx = Math.cos(a) * 0.5, dy = Math.sin(a) * 0.5
      for (const s of [-1, 1]) seil(c, X(b.x + s * 0.12), T, X(sx + s * dx), Y(sy + s * dy), u * 0.055); stange(c, X(sx - dx * 1.15), Y(sy - dy * 1.15) + u * 0.06, X(sx + dx * 1.15), Y(sy + dy * 1.15) + u * 0.06, u * 0.15, ROT())
    },
    net(G, b) {
      const { c, u, X, Y, T } = G, x0 = X(b.x0), x1 = X(b.x1), y = Y(b.y), sag = u * 0.25, n = Math.round((b.x1 - b.x0) / 0.35), P = (q, r) => [x0 + (x1 - x0) * q, y - u * 0.45 + r * u * 0.225 + Math.sin(q * Math.PI) * sag]; halter(c, u, x0, T, x0, y); halter(c, u, x1, T, x1, y); stange(c, x0, y - u * 0.5, x1, y - u * 0.5, u * 0.08)
      for (const [col, w] of [[Z.M.ink, 0.085], ['#f0dcae', 0.045]]) { c.strokeStyle = col; c.lineWidth = u * w; c.beginPath(); for (let r = 0; r < 3; r++) for (let i = 0; i <= n; i++) { const [x, yy] = P(i / n, r); i ? c.lineTo(x, yy) : c.moveTo(x, yy) } for (let i = 0; i <= n; i++) { const [x, a] = P(i / n, 0), [, e] = P(i / n, 2); c.moveTo(x, a); c.lineTo(x + u * 0.1, e) } c.stroke() }
      c.strokeStyle = Z.GOLD; c.lineWidth = u * 0.06; c.beginPath(); for (let i = 0; i <= n; i++) { const [x, yy] = P(i / n, 2); i ? c.lineTo(x, yy) : c.moveTo(x, yy) } c.stroke()
    },
    log(G, b, k, on) {
      const { c, u, X, Y, S, T } = G, a = on && S.mode === 'log' ? S.th : ninjaLogTh(S, b), cx = b.x + b.L * Math.sin(a), y = Y(b.y - b.L * Math.cos(a)), h = b.half; for (const s of [-0.7, 0.7]) kette(c, u, X(b.x + s * h), T, X(cx + s * h), y); stamm(c, u, X(cx - h), X(cx + h), y, u * 0.36)
    },
    pole(G, b) { const { c, u, X, Y, T } = G, x = X(b.x); halter(c, u, x, T, x, Y(b.y1 + 0.2)); stange(c, x, Y(b.y1 + 0.2), x, Y(b.y0), u * 0.13, Z.GOLD); kasten(c, u, x - u * 0.11, Y(b.y0) - u * 0.05, u * 0.22, u * 0.11, ROT()) },
    sling(G, b, k, on) {
      const { c, u, X, Y, S, T } = G, sg = on && S.mode === 'sling' ? S.sg : 0, hx = X(b.x - 1.6 * sg), hy = Y(b.y - 0.35), f = misch('#4fd8ff', '#ff6a3c', sg); for (const o of [-0.25, 0.25]) { linie(c, X(b.x + o), T, hx + o * u * 0.8, hy, Z.M.ink, u * (0.13 - 0.04 * sg)); linie(c, X(b.x + o), T, hx + o * u * 0.8, hy, f, u * (0.08 - 0.03 * sg)) } gold(c, u, hx - u * 0.27, hy, hx + u * 0.27, hy, 0.13); return [hx, hy]
    },
    tpole(G, b) {
      const { c, u, X, Y, S, wy } = G, L = NINJA.TP_L, [tx, ty] = ninjaTpPt(S, b, L), x = X(b.x), y = Y(0); kasten(c, u, x - u * 0.28, Y(0.1), u * 0.56, Math.max(u * 0.4, wy - Y(0.1) + u * 0.5), Z.M.plank); stange(c, x, y, X(tx), Y(ty), u * 0.17, Z.GOLD)
      for (let i = 1; i < 10; i += 2) { const a = i / 10, e = a + 0.055; linie(c, x + (X(tx) - x) * a, y + (Y(ty) - y) * a, x + (X(tx) - x) * e, y + (Y(ty) - y) * e, ROT(), u * 0.17) }
    },
    lgrip(G, b, k, on) {
      const { c, u, X, Y, S, T } = G, p = b.path, an = on && S.mode === 'lgrip', e = p[p.length - 1]; for (const q of [p[0], e]) halter(c, u, X(q[0]), T, X(q[0]), Y(q[1] + 0.5)); rohr(c, p.map(q => [X(q[0]), Y(q[1] + 0.5)]), u * 0.17)
      const lx = X(an ? b.x0 + S.ls : p[0][0]), ly = Y(an ? ninjaLgY(b, S.ls) + S.ldy : p[0][1]); kasten(c, u, lx - u * 0.18, ly - u * 0.62, u * 0.36, u * 0.2, ROT()); kasten(c, u, lx - u * 0.2, ly - u * 0.45, u * 0.4, u * 2.1, Z.HOLZ, 0.1, true)
      c.strokeStyle = 'rgba(70,30,10,.45)'; c.lineWidth = u * 0.02; c.beginPath(); for (const o of [-0.08, 0.06]) { c.moveTo(lx + o * u, ly - u * 0.35); c.lineTo(lx + o * u, ly + u * 1.55) } c.stroke(); return [X(p[0][0]), Y(p[0][1])]
    },
    flybar(G, b, k, on) {
      const { c, u, X, Y, S, T } = G; for (const [sx, sy] of b.sup) { for (const o of [-0.22, 0.22]) kette(c, u, X(sx + o), Math.min(T, Y(sy + 1.2)), X(sx + o * 0.6), Y(sy + 0.05)); rohr(c, [[X(sx - 0.28), Y(sy + 0.22)], [X(sx - 0.2), Y(sy - 0.08)], [X(sx + 0.2), Y(sy - 0.08)], [X(sx + 0.28), Y(sy + 0.22)]], u * 0.09, ROT()) }
      const [fx, fy] = ninjaFlyPos(S, b), fl = on && S.mode === 'fly', a = fl && S.ff ? Math.sin(S.t * 20) * 0.15 : 0; gold(c, u, X(fx - 0.36), Y(fy - 0.11 + a * 0.3), X(fx + 0.36), Y(fy + 0.11 - a * 0.3), 0.13)
      if (fl && !S.ff && Math.abs(S.th) > 0.85) { c.strokeStyle = `rgba(255,90,78,${Math.min(1, (Math.abs(S.th) - 0.85) * 4)})`; c.lineWidth = u * 0.06; c.beginPath(); c.arc(X(fx), Y(fy), u * 0.45, 0, TAU); c.stroke() } return [X(fx), Y(fy)]
    },
    stamp(G, b, k, on) {
      const { c, u, X, Y, S, T } = G, off = ninjaStampOff(S, b), x = X(b.x), top = Y(b.y + off + 1.15), bot = Y(b.y + off + 0.2), hy = Y(b.y + off); for (const o of [-0.25, 0.25]) kette(c, u, x + o * u, T, x + o * u, top); kasten(c, u, x - u * 0.38, top, u * 0.76, bot - top, ORANGE, 0.08, true); c.fillStyle = Z.M.ink; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * u * 0.27, top + u * 0.12, u * 0.04, 0, TAU); c.fill() } ninjaKulisse.stern(c, x, (top + bot) / 2, u * 0.26, 0, '#fff6e6', '#ffd0a0')
      rohr(c, [[x - u * 0.2, bot], [x - u * 0.2, hy], [x + u * 0.2, hy], [x + u * 0.2, bot]], u * 0.1, Z.GOLD); if (on && S.mode === 'hang' && !S.sjolt) { const q = Math.min(1, (S.t - S.sdT) / NINJA.STAMP_T); c.strokeStyle = `rgba(255,255,255,${0.3 + 0.5 * q})`; c.lineWidth = u * 0.05; c.beginPath(); c.arc(x, hy, u * (0.9 - 0.6 * q), 0, TAU); c.stroke() } return [x, hy]
    },
    /* Korkenzieher: Mutter an Ketten, darin eine Gewindespindel, unten der Quergriff. Beim Absacken wächst das Gewinde heraus. */
    kork(G, b, k, on) {
      const { c, u, X, Y, S, T } = G, x = X(b.x), hy = Y(b.y + ninjaKoOff(S, b)), mt = Y(b.y + 1.3), mb = Y(b.y + 0.8), a = ninjaKoTurn(S, b), dreht = on && S.mode === 'kork', h = (hy - mb) / u
      for (const o of [-0.28, 0.28]) kette(c, u, x + o * u, T, x + o * u, mt)
      c.lineCap = 'round'; stange(c, x, mb - u * 0.1, x, hy, u * 0.09)
      for (const vorn of [false, true]) {
        const w = ninjaKoWendel(a, h, vorn), zug = () => { c.beginPath(); for (const [x0, y0, x1, y1] of w) { c.moveTo(x + x0 * u, hy - y0 * u); c.lineTo(x + x1 * u, hy - y1 * u) } c.stroke() }
        c.strokeStyle = Z.M.ink; c.lineWidth = u * (vorn ? 0.16 : 0.12); zug(); c.strokeStyle = vorn ? '#dfe7f5' : '#7d88a6'; c.lineWidth = u * (vorn ? 0.095 : 0.065); zug()
      }
      c.lineCap = 'butt'
      kasten(c, u, x - u * 0.44, mt, u * 0.88, mb - mt, ROT(), 0.1, true)
      c.fillStyle = Z.GOLD; for (const o of [-1, 0, 1]) { c.beginPath(); c.arc(x + o * u * 0.26, (mt + mb) / 2, u * 0.06, 0, TAU); c.fill() }
      const w = u * (0.16 + 0.2 * Math.abs(Math.cos(a))); gold(c, u, x - w, hy, x + w, hy, 0.13); if (!dreht) goldring(c, u, x, hy, u * 0.09, 0.03)
      if (dreht) {
        /* Drehwind um den Ninja, beim freien Fall ein Ring, der sich bis zum Stopp zusammenzieht */
        if (S.rwe < 0) { const k2 = Z.clamp((S.t - S.sdT) * 1.5, 0, 1); c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const y = hy + u * (0.55 + 0.55 * i), r = u * (0.55 + 0.22 * i); c.strokeStyle = `rgba(190,235,255,${0.42 * k2})`; c.lineWidth = u * 0.045; c.beginPath(); c.ellipse(x, y, r, r * 0.26, 0, -a + i, -a + i + 1.7); c.stroke() } c.lineCap = 'butt' }
        else { const q = Z.clamp((S.t - S.rwe) / NINJA_KO.T2, 0, 1), jetzt = Math.abs(S.t - S.rwe - NINJA_KO.T2) <= S.D.jolt * NINJA_KO.J; c.strokeStyle = jetzt ? Z.JETZT : `rgba(255,255,255,${0.4 + 0.5 * q})`; c.lineWidth = u * 0.07; c.beginPath(); c.arc(x, hy, u * (1.1 - 0.7 * q), 0, TAU); c.stroke() }
      }
      return [x, hy]
    },
    drip(G, b, k, on) {
      const { c, u, X, Y, S, T } = G
      b.plates.forEach(pl => {
        const ys = pl.path.map(q => q[1]), y0 = Y(Math.max(...ys) + 0.5), y1 = Y(Math.min(...ys) - 0.45), x0 = X(pl.x0), x1 = X(pl.x1); halter(c, u, (x0 + x1) / 2, T, (x0 + x1) / 2, y0, 0.07)
        const pts = [[x0, y0], [x1, y0], [x1, y1 - u * 0.1]]; for (let q = 6; q >= 0; q--) pts.push([x0 + (x1 - x0) * q / 6, y1 + (q % 2 ? u * 0.25 : 0)]); eck(c, u, pts, verlauf(c, 0, y0, 0, y1 + u * 0.2, '#8c96b0', 0.45, 0.45)); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x0, y0, x1 - x0, u * 0.045)
        c.lineJoin = c.lineCap = 'round'; for (const [col, w, o] of [['rgba(255,255,255,.35)', 0.16, 0.02], ['#0c1026', 0.14, 0]]) { c.strokeStyle = col; c.lineWidth = u * w; c.beginPath(); pl.path.forEach((q, i) => (i ? c.lineTo(X(q[0]), Y(q[1]) + o * u) : c.moveTo(X(q[0]), Y(q[1]) + o * u))); c.stroke() } c.lineJoin = 'miter'; c.lineCap = 'butt'
        for (const q of [pl.path[0], pl.path[pl.path.length - 1]]) { c.fillStyle = '#0c1026'; c.beginPath(); c.arc(X(q[0]), Y(q[1]), u * 0.11, 0, TAU); c.fill(); goldring(c, u, X(q[0]), Y(q[1]), u * 0.12, 0.03) }
      })
      for (const [hx, hy] of on && S.mode === 'drip' ? ninjaDripHands(S, b) : [ninjaDripPt(b, 0, 0), ninjaDripPt(b, 0, 0.55)]) { gold(c, u, X(hx), Y(hy), X(hx), Y(hy) + u * 0.26, 0.09); gold(c, u, X(hx) - u * 0.16, Y(hy) + u * 0.27, X(hx) + u * 0.16, Y(hy) + u * 0.27, 0.09) } return [X(b.plates[0].path[0][0]), Y(b.plates[0].path[0][1])]
    },
    glasses(G, b, k, on) {
      const { c, u, X, Y, S, T } = G, gl = on && S.mode === 'glass', [P, E] = gl ? ninjaGlass(S, b) : [b.hooks[1], b.hooks[0]], ri = q => [X(q[0] + 0.12), Y(q[1] - 0.05)]
      for (const [hx, hy] of b.hooks) { const x = X(hx), y = Y(hy + 0.05), haken = () => { c.beginPath(); c.moveTo(x, Y(hy + 0.35)); c.lineTo(x, y); c.arc(x + u * 0.12, y, u * 0.12, Math.PI, 0, true); c.lineTo(x + u * 0.24, y - u * 0.1); c.stroke() }; halter(c, u, x, Math.min(T, Y(hy + 0.5)), x, Y(hy + 0.35)); c.lineCap = 'round'; c.strokeStyle = Z.M.ink; c.lineWidth = u * 0.12; haken(); c.strokeStyle = '#dfe7f4'; c.lineWidth = u * 0.07; haken(); c.lineCap = 'butt' }
      const a = ri(P), e = ri(E); stange(c, a[0], a[1] + u * 0.17, e[0], e[1] + u * 0.17, u * 0.12, ROT()); goldring(c, u, a[0], a[1], u * 0.17, 0.07); goldring(c, u, e[0], e[1], u * 0.17, 0.07)
      if (gl && S.gphi > 1.6) { const n = b.hooks[S.gp + 1]; if (n) { const x = X(n[0] + 0.12), y = Y(n[1] + 0.05); if (Math.abs(S.gphi - Math.PI) <= S.D.gtol) jetzt(G, x, y); else { c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = u * 0.04; c.beginPath(); c.arc(x, y, u * 0.3, 0, TAU); c.stroke() } } }
    },
    kamin(G, b, k, on) {
      const { c, u, X, Y, S, wy } = G, xl = X(b.x - 0.55), xr = X(b.x + 0.55), yt = Y(b.H), yb = wy + u * 0.6, w = u * 0.34, g = c.createLinearGradient(xl, 0, xr, 0); g.addColorStop(0, Z.M.ink); g.addColorStop(0.5, Z.M.body[1]); g.addColorStop(1, Z.M.ink); c.fillStyle = g; c.fillRect(xl, yt, xr - xl, yb - yt)
      for (const [x, s] of [[xl - w, 1], [xr, -1]]) { c.fillStyle = Z.M.ink; c.fillRect(x - 2, yt, w + 4, yb - yt); const q = s > 0 ? verlauf(c, x + w, 0, x, 0, Z.M.plank) : verlauf(c, x, 0, x + w, 0, Z.M.plank); c.fillStyle = q; c.fillRect(x, yt, w, yb - yt) }
      c.textAlign = 'right'; c.font = `700 ${Math.round(u * 0.3)}px Figtree,sans-serif`; for (let yy = 1; yy < b.H; yy++) { const y = Y(yy); if (y < -u || y > G.H + u) continue; c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(xl - w, y, w, u * 0.035); c.fillRect(xr, y, w, u * 0.035); if (yy % 2 === 0) { c.lineWidth = u * 0.1; c.strokeStyle = Z.M.ink; c.strokeText(yy + ' m', xl - w - u * 0.12, y + u * 0.1); c.fillStyle = Z.GOLD; c.fillText(yy + ' m', xl - w - u * 0.12, y + u * 0.1) } }
      lippe(c, xl - w, xl, yt, u); lippe(c, xr, xr + w, yt, u); b.blocks.forEach((by, j) => { if (on ? j < S.kb : S.x > b.x + 0.5 || S.y > by) return; const sh = on && j === S.kb ? S.kp * 0.12 : 0; kasten(c, u, xl + u * 0.05, Y(by + 0.25 + sh), xr - xl - u * 0.1, u * 0.3, Z.HOLZ) })
    },
    bwall(G, b, k, on) {
      const { c, u, X, Y, S, T } = G, sag = ninjaBwSag(S, b), r = ninjaBwRot(S, b), a = -Math.PI / 2 + r * Math.PI / 2, dx = Math.cos(a), dy = Math.sin(a), py = b.hy - sag, P = (s, o) => [X(b.x + dx * s - dy * o), Y(py + dy * s + dx * o)]
      kette(c, u, X(b.x + 0.16), T, X(b.x + 0.16), Y(py + 0.05)); kette(c, u, X(b.x + 0.16 + (b.H - 0.1) * dx * r), T, ...P(b.H - 0.1, 0.16)); const q0 = P(0, 0), q1 = P(0, 0.32); eck(c, u, [q0, P(b.H, 0), P(b.H, 0.32), q1], verlauf(c, q0[0], q0[1], q1[0] + 0.1, q1[1], Z.HOLZ, 0.3, 0.55))
      c.strokeStyle = 'rgba(50,20,5,.45)'; c.lineWidth = u * 0.03; for (let s = 0.5; s < b.H; s += 0.5) linie(c, ...P(s, 0), ...P(s, 0.32), 'rgba(50,20,5,.45)', u * 0.03); for (const s of [0.12, b.H - 0.12]) linie(c, ...P(s, 0), ...P(s, 0.32), Z.STAHL, u * 0.09)
      const cur = on && S.mode === 'bclimb' ? S.bwk : -1; b.grips.forEach((gy, j) => { const [x, y] = P(b.hy - gy, -0.07); if (j === cur + 1 && cur >= 0) glow(c, x, y, u * 0.45, '255,225,140', 0.9); kugel(c, u, x, y, u * 0.085, Z.GOLD) }); kugel(c, u, ...P(0.18, -0.12), u * 0.09, Z.STAHL)
    },
    bblock(G, b) {
      const { c, u, X, Y, T } = G, xl = X(b.xl), xr = X(b.xr), yr = Y(b.yr), yb = Y(b.yb), i = u * 0.35; for (const x of [xl + u * 0.2, xr - u * 0.2]) kette(c, u, x, T, x, yr - u * 0.18); eck(c, u, [[xl, yr], [xr, yr], [xr - i, yb], [xl + i, yb]], verlauf(c, xl, 0, xr, 0, '#9a8468', 0.3, 0.5))
      c.strokeStyle = 'rgba(40,25,15,.4)'; c.lineWidth = u * 0.03; c.beginPath(); for (let q = 1; q < 4; q++) { const y = yr + (yb - yr) * q / 4, e = i * q / 4; c.moveTo(xl + e, y); c.lineTo(xr - e, y); const m = xl + (xr - xl) * (q % 2 ? 0.33 : 0.6); c.moveTo(m, y); c.lineTo(m, y + (yb - yr) / 4) } c.stroke()
      kasten(c, u, xl - u * 0.15, yr - u * 0.18, xr - xl + u * 0.3, u * 0.18, ROT()); gold(c, u, xl + u * 0.03, yr + u * 0.05, xr - u * 0.03, yr + u * 0.05, 0.08); goldring(c, u, (xl + xr) / 2, (yr + yb) / 2, u * 0.16, 0.05); return [xl, yr]
    },
    saber(G, b, k, on) {
      const { c, u, X, Y, S, T } = G, [gx, gy, gz] = ninjaSabPt(S, b), hx = X(b.x), hy = Y(b.hy), tx = X(gx), ex = tx - hx, vorn = gz <= 0, el = vorn ? '#f6ecd0' : '#b5a988'; stange(c, hx, T, hx, hy, u * 0.13)
      c.save(); c.setLineDash([u * 0.08, u * 0.1]); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = u * 0.03; c.beginPath(); c.ellipse(hx, hy, b.R * u, u * 0.16, 0, 0, TAU); c.stroke(); c.restore(); const grip = () => { halter(c, u, tx, hy, tx, Y(gy), 0.06); gold(c, u, tx - u * 0.18, Y(gy), tx + u * 0.18, Y(gy), 0.13) }; if (!vorn) grip()
      c.beginPath(); c.moveTo(hx, hy - u * 0.18); c.quadraticCurveTo(hx + ex * 0.55, hy - u * 0.17, tx, hy + u * 0.1); c.quadraticCurveTo(hx + ex * 0.5, hy + u * 0.24, hx, hy + u * 0.18); c.closePath(); c.strokeStyle = Z.M.ink; c.lineWidth = u * 0.08; c.lineJoin = 'round'; c.stroke(); c.fillStyle = verlauf(c, 0, hy - u * 0.18, 0, hy + u * 0.24, el, 0.7, 0.45); c.fill(); c.lineJoin = 'miter'
      kugel(c, u, hx, hy, u * 0.15, ROT()); if (vorn) grip(); return [tx, Y(gy)]
    },
    hlab(G, b, k, on) {
      const { c, u, X, Y, S, T } = G
      b.segs.forEach(([x0, y0, x1, y1], j) => { const an = on && S.hj === j; halter(c, u, X((x0 + x1) / 2), T, X((x0 + x1) / 2), Y((y0 + y1) / 2), 0.06); if (an) glow(c, X((x0 + x1) / 2), Y((y0 + y1) / 2), u * 1.1, '255,220,130', 0.35); gold(c, u, X(x0), Y(y0), X(x1), Y(y1), 0.14); for (const [a, e] of [[0, 0.1], [0.9, 1]]) linie(c, X(x0 + (x1 - x0) * a), Y(y0 + (y1 - y0) * a), X(x0 + (x1 - x0) * e), Y(y0 + (y1 - y0) * e), ROT(), u * 0.15) })
      if (on && S.mode === 'hlab' && S.hs >= 0.995 && S.hj < b.segs.length - 1) { const s = b.segs[S.hj + 1], [hx, hy] = ninjaHlHand(b, S), ok = Math.hypot(s[0] - hx, s[1] - hy) <= ninjaHlReach(S); c.save(); c.setLineDash([u * 0.1, u * 0.1]); c.strokeStyle = ok ? Z.JETZT : 'rgba(255,255,255,.6)'; c.lineWidth = u * 0.06; c.beginPath(); c.arc(X(s[0] + (s[2] - s[0]) * 0.1), Y(s[1] + (s[3] - s[1]) * 0.1), u * 0.38, 0, TAU); c.stroke(); c.restore() }
    },
    hook(G, b, k, on) {
      const { c, u, X, Y, S, T } = G, M = Z.M, hx = X(b.x), hy = Y(b.y), here = S.mode === 'hook' && on, haken = (x, y, r, a0, a1, gg) => { c.lineCap = 'round'; for (const [col, w] of [[M.ink, 0.13], ['#dfe7f4', 0.075]]) { c.strokeStyle = col; c.lineWidth = u * w; c.beginPath(); c.arc(x, y, r, a0, a1, gg); c.stroke() } c.lineCap = 'butt' }
      if (b.cow) {
        const f = here ? S.cowA : (S.cowd || '').includes(',' + k + ',') ? 1 : 0, sx = Math.cos(Math.PI * f) || 0.02, cy = hy - u * 0.55; halter(c, u, hx, T, hx, cy - u * 0.3, 0.08); c.save(); c.translate(hx, cy); c.scale(Math.abs(sx) < 0.05 ? 0.05 * Math.sign(sx) : sx, 1); kuh(c, u, G.t + k); c.restore()
        halter(c, u, hx, cy + u * 0.3, hx, hy, 0.06); haken(hx + u * 0.1 * sx, hy, u * 0.1, Math.PI * (sx > 0 ? 0.5 : -0.5), Math.PI * (sx > 0 ? 1.5 : 0.5), sx < 0)
      } else { halter(c, u, hx, T, hx, hy - u * 0.12, 0.06); haken(hx, hy, u * 0.1, -Math.PI * 0.5, Math.PI * 0.9) }
      const grip = here ? S.carry : ninjaHookGrip(S, k) ? b.pre : null; if (grip) { const [gx, gy] = here ? ninjaHands(S) : [b.x, b.y - b.Lg]; seilgriff(G, grip, b.x, b.y, gx, gy) } return [hx, Y(b.y - b.Lg)]
    },
    pizza(G, b) {
      const { c, u, X, Y, S, wy } = G, f = ninjaPzA(S, b), L = NINJA.PZ_L * u, x = X(b.x), y = Y(b.y), w = Math.PI / 8, top = -Math.PI / 2, pw = NINJA.PZ_L * 1.35 * u, R = 2 * L; pfosten(c, x, u * 0.26, y, wy + u * 0.6); kasten(c, u, x - pw, y - pw, 2 * pw, 2 * pw, Z.M.body[0], 0.12); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = u * 0.05; c.beginPath(); c.arc(x, y, L * 1.12, 0, TAU); c.stroke()
      c.save(); c.translate(x, y); c.rotate(Math.PI * f); c.translate(0, L); const stueck = r => { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, top - w, top + w); c.closePath() }
      c.save(); c.translate(u * 0.06, u * 0.08); c.fillStyle = 'rgba(0,0,0,.35)'; stueck(R); c.fill(); c.restore(); c.lineJoin = 'round'; c.strokeStyle = Z.M.ink; c.lineWidth = u * 0.08; stueck(R); c.stroke(); const g = c.createLinearGradient(0, -R, 0, 0); g.addColorStop(0, '#ffb63a'); g.addColorStop(0.5, '#ffd56a'); g.addColorStop(1, '#ffe9a0'); c.fillStyle = g; stueck(R); c.fill()
      c.fillStyle = 'rgba(255,255,255,.35)'; for (const [r, q, s] of [[0.5, -0.12, 0.1], [0.72, 0.05, 0.12], [0.3, 0.08, 0.07]]) { c.beginPath(); c.ellipse(Math.sin(q) * R * r, -Math.cos(q) * R * r, u * s, u * s * 0.6, 0.5, 0, TAU); c.fill() }
      for (const [r, q] of [[0.4, 0.02], [0.6, -0.2], [0.64, 0.2], [0.8, 0]]) { const px = Math.sin(q) * R * r, py = -Math.cos(q) * R * r; c.fillStyle = '#8f1f18'; c.beginPath(); c.arc(px, py + u * 0.02, u * 0.125, 0, TAU); c.fill(); c.fillStyle = '#e0452f'; c.beginPath(); c.arc(px, py, u * 0.115, 0, TAU); c.fill(); c.fillStyle = '#ff8a66'; c.beginPath(); c.arc(px - u * 0.035, py - u * 0.035, u * 0.035, 0, TAU); c.fill() }
      c.lineCap = 'round'; for (const [col, bw, o] of [[Z.M.ink, 0.25, 0], ['#a85a20', 0.19, 0], ['#dc9040', 0.12, 0.02], ['#ffcf86', 0.035, 0.05]]) { c.strokeStyle = col; c.lineWidth = u * bw; c.beginPath(); c.arc(0, 0, R - u * 0.05 + o * u, top - w, top + w); c.stroke() } c.lineCap = 'butt'; c.lineJoin = 'miter'; c.restore(); kugel(c, u, x, y, u * 0.11, Z.STAHL)
    },
    rlog: wirbel, whirl: wirbel,
  }
  function reif(c, u, x, y, r, col) { for (const [f, w, o] of [[Z.M.ink, 0.19, 0], [misch(col, Z.M.ink, 0.35), 0.13, 0], [col, 0.09, -0.01], [misch(col, '#ffffff', 0.65), 0.03, -0.025]]) { c.strokeStyle = f; c.lineWidth = u * w; c.beginPath(); c.arc(x + o * u, y + o * u, r, 0, TAU); c.stroke() } }
  function stamm(c, u, x0, x1, y, d) {
    c.fillStyle = Z.M.ink; Z.rund(c, x0 - u * 0.04, y - u * 0.04, x1 - x0 + u * 0.08, d + u * 0.08, d / 2); c.fill(); c.fillStyle = verlauf(c, 0, y, 0, y + d, Z.HOLZ, 0.45, 0.55); Z.rund(c, x0, y, x1 - x0, d, d / 2); c.fill()
    c.strokeStyle = 'rgba(70,30,10,.4)'; c.lineWidth = u * 0.02; c.beginPath(); for (const q of [0.4, 0.65]) { c.moveTo(x0 + d * 0.6, y + d * q); c.bezierCurveTo(x0 + (x1 - x0) * 0.35, y + d * (q - 0.12), x0 + (x1 - x0) * 0.6, y + d * (q + 0.12), x1 - d * 0.6, y + d * q) } c.stroke()
    c.fillStyle = '#e5b27a'; c.beginPath(); c.ellipse(x0 + d * 0.28, y + d / 2, d * 0.24, d * 0.42, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(110,55,20,.7)'; for (const q of [0.3, 0.65]) { c.beginPath(); c.ellipse(x0 + d * 0.28, y + d / 2, d * 0.24 * q, d * 0.42 * q, 0, 0, TAU); c.stroke() }
  }
  function kuh(c, u, t) {
    const M = Z.M, wed = Math.sin(t * 2.3) * 0.3, teil = (x, y, a, b, w = 0) => { c.beginPath(); c.ellipse(x * u, y * u, a * u, b * u, w, 0, TAU) }, mit = (f, ...q) => { teil(...q); c.strokeStyle = M.ink; c.lineWidth = u * 0.08; c.stroke(); c.fillStyle = f; c.fill() }
    c.strokeStyle = M.ink; c.lineWidth = u * 0.07; c.lineCap = 'round'; c.beginPath(); c.moveTo(u * 0.58, -u * 0.1); c.quadraticCurveTo(u * 0.85, -u * 0.05, u * (0.78 + wed * 0.2), u * 0.22); c.stroke(); for (const x of [-0.35, -0.15, 0.2, 0.42]) { linie(c, x * u, u * 0.15, x * u, u * 0.42, M.ink, u * 0.16); linie(c, x * u, u * 0.15, x * u, u * 0.38, '#e8e2d6', u * 0.09) } c.lineCap = 'butt'
    const g = c.createRadialGradient(-u * 0.1, -u * 0.2, 0, 0, 0, u * 0.65); g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, '#f0ebe0'); g.addColorStop(1, '#b9aea6'); mit(g, 0, 0, 0.62, 0.3); c.save(); teil(0, 0, 0.62, 0.3); c.clip(); c.fillStyle = '#3a3038'; for (const [x, y, a, b] of [[-0.25, -0.12, 0.15, 0.11], [0.12, 0.08, 0.13, 0.12], [0.36, -0.14, 0.12, 0.1]]) { teil(x, y, a, b, 0.4); c.fill() } c.restore()
    for (const s of [-1, 1]) { linie(c, (-0.72 + s * 0.09) * u, -0.27 * u, (-0.72 + s * 0.16) * u, -0.43 * u, M.ink, u * 0.1); linie(c, (-0.72 + s * 0.09) * u, -0.27 * u, (-0.72 + s * 0.16) * u, -0.42 * u, Z.GOLD, u * 0.055) } mit('#f4efe6', -0.72, -0.12, 0.2, 0.17); mit('#f2a5a5', -0.84, -0.05, 0.11, 0.085); c.fillStyle = M.ink; for (const x of [-0.88, -0.8]) { teil(x, -0.05, 0.015, 0.02); c.fill() } teil(-0.74, -0.18, 0.025, 0.035); c.fill()
  }
  function wirbel(G, b, k) {
    const { c, u, X, Y, S, wy } = G, M = Z.M, p = b.path, R = b.R, e = p[p.length - 1], pt = p.map(q => [X(q[0]), Y(q[1]) - u * 0.02]); for (let x = p[0][0]; x <= e[0] + 0.01; x += Math.max(2.2, (e[0] - p[0][0]) / 4)) pfosten(c, X(x), u * 0.18, Y(ninjaSpinC(b, x - b.x0)[1]), wy + u * 0.6)
    rohr(c, pt, u * 0.17); kasten(c, u, X(e[0] + R * 0.55), Y(e[1] + 0.55), u * 0.26, u * 0.9, ROT()); const g = ninjaSpinNow(S, b, k), r = R * u; c.save(); c.translate(X(g.x), Y(g.y)); c.rotate(g.a)
    if (b.kind === 'rlog') { kugel(c, u, 0, 0, r, Z.HOLZ); c.fillStyle = '#e5b27a'; c.beginPath(); c.arc(0, 0, r * 0.88, 0, TAU); c.fill(); c.strokeStyle = 'rgba(110,55,20,.6)'; c.lineWidth = u * 0.025; for (const q of [0.22, 0.42, 0.6, 0.76]) { c.beginPath(); c.arc(r * 0.04, -r * 0.03, r * q, 0, TAU); c.stroke() } gold(c, u, 0, -r * 0.25, 0, -r * 0.92, 0.09) }
    else { for (let j = 0; j < 4; j++) { const q = j * Math.PI / 2 + Math.PI / 4; linie(c, 0, 0, Math.sin(q) * r, -Math.cos(q) * r, M.ink, u * 0.1); linie(c, 0, 0, Math.sin(q) * r, -Math.cos(q) * r, '#ffc79a', u * 0.05) } reif(c, u, 0, 0, r, ORANGE); for (const q of [-0.55, 0.55, Math.PI - 0.5, Math.PI + 0.5]) kugel(c, u, Math.sin(q) * r * 0.9, -Math.cos(q) * r * 0.9, u * 0.09, Z.GOLD) }
    kugel(c, u, 0, 0, u * 0.12, Z.STAHL); c.restore(); const [gx, gy] = ninjaSpinGrip(b); return [X(gx), Y(gy)]
  }
  /* ---------- Unbewegtes nur einmal malen ---------- */
  const HOCH = 6.05, nummern = new WeakMap()
  let naechste = 1
  const nummer = o => { let n = nummern.get(o); if (!n) nummern.set(o, (n = naechste++)); return n }
  /* Malt einen Ausschnitt der Welt (Meter) in eine Kachel und kopiert ihn danach nur noch */
  function fest(G, o, x0, x1, y0, y1, malen) {
    const { c, u } = G, w = (x1 - x0) * u, h = (y1 - y0) * u
    /* Z.direkt schaltet das Vorzeichnen ab, damit der Spieltest beide Wege vergleichen kann */
    if (Z.direkt || h * Z.d > 2600 || w * Z.d > 2600) { malen(G); return }
    const k = Z.kachel('fest' + nummer(o) + Z.M.id, w, h, q => malen({ ...G, c: q, X: x => (x - x0) * u, Y: y => (y1 - y) * u, cam: x0 - 1, W: w + 2 * u, H: h, wy: (y1 + 0.9) * u, T: (y1 - NINJA.TRUSS) * u, near: -1 })), r = v => Math.round(v * Z.d) / Z.d
    c.drawImage(k.cv, r(G.X(x0)), r(G.Y(y1)), k.w, k.h)
  }
  const TIEF = -1.95
  function plattformFest(G, p) {
    if ((p.top && G.S.C.wall) || p.roll || p.plank || p.domino || p.ball || p.board || p.tramp || p.qs > 0) { plattform(G, p); return }
    fest(G, p, p.x0 - (p.ramp || p.qs ? 1.5 : 0.3), p.x1 + (p.pole || p.qs ? 0.9 : 0.3), TIEF, p.y + (p.qs || p.pole ? 2.1 : 0.2), g => plattform(g, p))
  }
  /* Oberkante des Ausschnitts. Hinter der Himmelsleiter hängen Geräte höher als der Träger, eine feste Höhe würde sie abschneiden. */
  const oben = y => Math.max(6.7, y + 2.4)
  const AUSMASS = {
    bar: b => [b.x - 1.1, b.x + 1.1, b.y - 2.2, oben(b.y)],
    crope: b => [b.x - 0.8, b.x + 0.8, b.y0 - 0.3, (b.top || 6.5) + 0.3],
    pole: b => [b.x - 0.4, b.x + 0.4, b.y0 - 0.3, oben(b.y1)],
    monkey: b => (b.sw ? null : [b.x - 0.7, b.x + (b.n - 1) * NINJA.RUNG + 0.7, b.y - 0.4, oben(b.y)]),
    net: b => [b.x0 - 0.3, b.x1 + 0.4, b.y - 0.5, oben(b.y)],
    bblock: b => [b.xl - 0.5, b.xr + 0.5, b.yb - 0.2, oben(b.yt || b.yb + 3)],
    hlab: b => [b.segs[0][0] - 0.4, b.segs[b.segs.length - 1][2] + 0.4, Math.min(...b.segs.map(q => Math.min(q[1], q[3]))) - 0.3, oben(Math.max(...b.segs.map(q => Math.max(q[1], q[3]))))],
  }
  function tafelFest(G, b, k) {
    if (!b.path && G.S.mode === 'ledge' && G.S.bar === k && G.S.st < 0.3) { tafel(G, b, k); return }
    fest(G, b, b.x0 - 0.5, b.x1 + 0.5, TIEF, oben(b.path ? Math.max(...b.path.map(q => q[1])) : b.y), g => tafel(g, b, k))
  }
  /* Stangen und Haken hinter der Himmelsleiter hängen über dem großen Träger. Sie bekommen einen eigenen, an Seilen von der Decke. */
  function hochtraeger(G, b) {
    const bar = b.kind === 'bar', y = bar ? b.y : b.kind === 'glasses' ? b.hooks[0][1] : 0; if (y <= HOCH) return G
    const { c, u, X, Y } = G, x0 = X(bar ? b.x - 1.28 : b.hooks[0][0] - 0.7), x1 = X(bar ? b.x + 1.28 : b.hooks[b.hooks.length - 1][0] + 0.9), yy = Y(y + 1.05)
    for (const x of [x0 + u * 0.35, x1 - u * 0.35]) if (yy > 0) { linie(c, x, 0, x, yy, Z.M.ink, u * 0.1); linie(c, x, 0, x, yy, Z.STAHL, u * 0.045) }
    kasten(c, u, x0, yy - u * 0.24, x1 - x0, u * 0.24, ROT(), 0.05)
    return { ...G, T: yy }
  }
  /* Zeichnet ein Gerät und den grünen Ring, wenn es gerade gegriffen werden kann */
  function geraet(G, b, k) {
    const f = GERAET[b.kind]; if (!f) return
    G = hochtraeger(G, b)
    const a = G.S.bar !== k && AUSMASS[b.kind] && AUSMASS[b.kind](b); let p
    if (a) fest(G, b, ...a, g => f(g, b, k, false)); else p = f(G, b, k, G.S.bar === k)
    if (G.near !== k) return
    if (p) jetzt(G, p[0], p[1]); else { const [x, y] = ninjaGrabPt(b, G.S.x, G.S.y + NINJA.REACH, G.S); jetzt(G, G.X(x), G.Y(y)) }
  }
  return { plattform: plattformFest, schraeg, leiter, tafel: tafelFest, wand, geraet, seilgriff, lippe, arten: Object.keys(GERAET) }
})()
