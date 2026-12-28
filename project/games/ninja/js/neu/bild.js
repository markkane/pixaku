/* ================= Ninja Gewinner 2033, neue Grafik: ein ganzes Bild =================
   ninjaNeuBild ersetzt ninjaDraw, solange in den Einstellungen nicht „Klassisch“ gewählt ist. Dazu gehören Staub, Schatten, Anzeigen und die Zeile in den Einstellungen. */
const ninjaNeuBild = (() => {
  const Z = ninjaNB, { TAU, mix, clamp, misch, glow, pille } = Z
  let staub = [], vorher = null, letzte = 0, mess = [], davor = 0, schluss = false
  function stimmung(full) {
    const k = full ? ninjaKulisseFuer(ninjaKind) : 'studio', i = ninjaS && ninjaKind === 'tour' && !ninjaAuto ? (ninjaTour.stage >= 5 ? 2 : ninjaTour.stage >= 3 ? 1 : 0) : 0
    Z.kulisse = k; Z.M = Z.LICHT[k][i] || Z.LICHT[k][0]
  }
  /* Misst den Abstand zwischen zwei Bildern. Schafft das Gerät keine 45 Bilder pro Sekunde, sinkt erst die Auflösung, ab Stufe 2 entfallen Lichtkegel.
     Bringt eine Stufe nichts (etwa weil das Handy im Stromsparmodus auf 30 Bilder begrenzt), geht es eine Stufe zurück und bleibt dabei. */
  function tempo(d) {
    if (schluss || document.hidden || d <= 0 || d > 0.2) return
    mess.push(d); if (mess.length < 50) return
    const m = mess.sort((a, b) => a - b)[25]; mess = []
    if (davor && m > davor * 0.92 && Z.stufe) { Z.stufe--; schluss = true } else if (m > 0.0222 && Z.stufe < 3) { davor = m; Z.stufe++ } else davor = 0
    Z.spar = Z.stufe >= 2
  }
  function effekte(G, dt) {
    const { c, u, X, Y, S, t } = G, M = Z.M, R = Math.random, neu = (k, x, y, vx, vy, T, s) => { if (staub.length < 160) staub.push({ k, x, y, vx, vy, t: 0, T, s }) }
    if (vorher && vorher.S === S) {
      if (vorher.mode === 'air' && S.mode === 'run') { const w = clamp(-vorher.vy / 8, 0.3, 1.2); for (let i = 0; i < 14 * w; i++) neu('staub', S.x + (R() - 0.5) * 0.3, S.y + 0.04, (R() - 0.5) * 4 * w, R() * 0.9, 0.35 + R() * 0.3, 0.05 + R() * 0.08); neu('ring', S.x, S.y + 0.03, 0, 0, 0.3, 0.7 * w) }
      if (S.falls > vorher.falls) { for (let i = 0; i < 60; i++) neu('tropf', vorher.x + (R() - 0.5) * 0.7, -0.9, (R() - 0.5) * 3.4, 2 + R() * R() * 8, 1.1, 0.03 + R() * 0.06); neu('ring', vorher.x, -0.9, 0, 0, 0.5, 1.6); neu('ring', vorher.x, -0.9, 0, 0, 0.9, 2.6); ninjaHalle.plumps(t, vorher.x) }
      if (S.mode === 'run' && !S.onBeam && S.vx > 3 && R() < dt * 11) neu('staub', S.x - 0.25, S.y + 0.03, -0.6, 0.3, 0.35, 0.05)
      if (vorher.mode === 'air' && S.mode !== 'air' && S.mode !== 'run' && ninjaJ) for (let i = 0; i < 6; i++) neu('funke', ninjaJ.hl[0], ninjaJ.hl[1], (R() - 0.5) * 3, R() * 2.4, 0.3 + R() * 0.2, 0.03)
    }
    vorher = { S, mode: S.mode, falls: S.falls, x: S.x, vy: S.vy || 0 }
    for (const p of staub) {
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 'tropf' || p.k === 'funke') p.vy -= 11 * dt; else p.vx *= Math.pow(0.03, dt)
      const q = p.t / p.T, a = 1 - q; if (a <= 0) continue
      if (p.k === 'ring') { c.globalAlpha = a * 0.6; c.strokeStyle = '#ffffff'; c.lineWidth = u * 0.05 * a + 0.5; c.beginPath(); c.ellipse(X(p.x), Y(p.y), u * p.s * (0.3 + q), u * p.s * 0.16 * (0.3 + q), 0, 0, TAU); c.stroke(); continue }
      if (p.k === 'tropf' && Z.kulisse === 'halle') { const s = u * p.s * 3.4; c.globalAlpha = Math.min(1, a * 2); c.save(); c.translate(X(p.x), Y(p.y)); c.rotate(p.t * 7 + p.s * 90); c.fillStyle = M.ink; c.fillRect(-s / 2 - 1, -s / 2 - 1, s + 2, s + 2); c.fillStyle = ninjaHalle.WUERFEL[Math.floor(p.s * 997) % 5]; c.fillRect(-s / 2, -s / 2, s, s); c.restore(); continue }
      c.globalAlpha = a * (p.k === 'staub' ? 0.5 : 0.95); c.fillStyle = p.k === 'staub' ? Z.PAPIER : p.k === 'funke' ? Z.GOLD_H : M.foam; c.beginPath(); c.arc(X(p.x), Y(p.y), u * p.s * (p.k === 'staub' ? 1.6 - a * 0.7 : 1), 0, TAU); c.fill()
    }
    c.globalAlpha = 1; staub = staub.filter(p => p.t < p.T)
    if (Z.spar) return
    c.fillStyle = M.spark; for (let i = 0; i < 18; i++) { const z = 0.5 + (i % 5) * 0.18, b = G.W + 40, x = (((i * 173.7 - G.cam * u * z * 0.6 + t * u * 0.12) % b) + b) % b - 20, y = G.H - ((i * 91.3 + t * u * (0.16 + 0.05 * (i % 4))) % (G.H * 0.95)); c.globalAlpha = 0.14 + 0.36 * Math.max(0, Math.sin(t * 1.1 + i * 2.3)); c.beginPath(); c.arc(x, y, u * 0.026 * z, 0, TAU); c.fill() } c.globalAlpha = 1
  }
  function schatten(G) {
    const { c, u, X, Y, S } = G; let y = -9; for (const p of S.C.plat) if (S.x > p.x0 && S.x < p.x1 && p.y <= S.y + 0.15 && p.y > y && !p.qs && !p.domino) y = p.y
    if (y < -5) return
    const h = Math.max(0, S.y - y), k = clamp(1 - h / 3.5, 0, 1); if (!k) return
    c.fillStyle = `rgba(10,4,20,${0.45 * k})`; c.beginPath(); c.ellipse(X(S.x) + u * 0.06, Y(y) + u * 0.06, u * (0.52 - 0.12 * h), u * 0.065, 0, 0, TAU); c.fill()
  }
  /* ---------- Anzeigen: gleiche Bedeutung wie klassisch ---------- */
  function balken(G, x, y, w, h, v, f0, f1) {
    const { c } = G; c.fillStyle = Z.M.ink; pille(c, x - 3, y - 3, w + 6, h + 6); c.fill(); c.fillStyle = 'rgba(255,255,255,.16)'; pille(c, x, y, w, h); c.fill(); if (v <= 0.01) return
    const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, f0); g.addColorStop(1, f1); c.fillStyle = g; pille(c, x, y, Math.max(h, w * clamp(v, 0, 1)), h); c.fill(); c.fillStyle = 'rgba(255,255,255,.45)'; pille(c, x + h * 0.3, y + h * 0.16, Math.max(0, w * clamp(v, 0, 1) - h * 0.6), h * 0.2); c.fill()
  }
  function saeule(G, x, y, w, h, v, von, bis) {
    const { c } = G; c.fillStyle = Z.M.ink; pille(c, x - 3, y - h - 3, w + 6, h + 6); c.beginPath(); c.roundRect ? c.roundRect(x - 3, y - h - 3, w + 6, h + 6, w / 2 + 3) : c.rect(x - 3, y - h - 3, w + 6, h + 6); c.fill(); c.fillStyle = 'rgba(255,255,255,.16)'; Z.rund(c, x, y - h, w, h, w / 2); c.fill()
    if (von !== undefined) { c.fillStyle = 'rgba(141,255,196,.75)'; c.fillRect(x, y - h * bis, w, h * (bis - von)) }
    const vv = h * clamp(v, 0, 1), g = c.createLinearGradient(0, y, 0, y - h); g.addColorStop(0, '#ff8a3c'); g.addColorStop(1, Z.GOLD_H); c.fillStyle = g; Z.rund(c, x + w * 0.18, y - vv, w * 0.64, vv, w * 0.3); c.fill()
  }
  function punkt(G, x, y, an, f) { const { c, u } = G; if (an) glow(c, x, y, u * 0.6, '120,255,190', 0.8); c.fillStyle = Z.M.ink; c.beginPath(); c.arc(x, y, u * 0.2, 0, TAU); c.fill(); c.fillStyle = f || (an ? Z.JETZT : 'rgba(255,255,255,.35)'); c.beginPath(); c.arc(x, y, u * 0.14, 0, TAU); c.fill() }
  const KRAFT = ['ledge', 'net', 'crope', 'chim', 'drip', 'glass', 'pizza', 'hlab', 'hook', 'sab', 'bclimb', 'bflip', 'blk', 'ladder']
  function anzeigen(G) {
    const { c, u, X, Y, S, t } = G, hx = X(S.x), m = S.mode, N = NINJA
    if (m === 'kante') ninjaKanteHud(c, u, G.W, G.H, S)
    if (m === 'rlog' || m === 'whirl' || m === 'kork') ninjaSpinGauge(c, u, X, Y, S)
    if ((m === 'run' && S.onBeam) || m === 'log') {
      const r = u * 0.95, cy = Y(S.y + 2.1), bog = (a, b, col, w) => { c.strokeStyle = col; c.lineWidth = u * w; c.lineCap = 'round'; c.beginPath(); c.arc(hx, cy, r, a, b); c.stroke(); c.lineCap = 'butt' }; bog(Math.PI * 1.22, Math.PI * 1.78, Z.M.ink, 0.2); bog(Math.PI * 1.22, Math.PI * 1.78, '#ff7a5e', 0.1); bog(Math.PI * 1.38, Math.PI * 1.62, Z.JETZT, 0.1)
      const a = Math.PI * 1.5 + S.lean * 0.86, px = hx + Math.cos(a) * r, py = cy + Math.sin(a) * r; c.fillStyle = Z.M.ink; c.beginPath(); c.arc(px, py, u * 0.17, 0, TAU); c.fill(); c.fillStyle = Math.abs(S.lean) > 0.55 ? '#ff9a7a' : '#ffffff'; c.beginPath(); c.arc(px, py, u * 0.12, 0, TAU); c.fill()
    }
    if (m === 'net') { const b = S.C.bars[S.bar]; punkt(G, X(b.x0 + S.nf), Y(b.y + 0.55), false, S.nf - S.ns >= N.NET_MAX - 0.05 ? Z.GOLD : null) }
    if (m === 'monkey') { const b = S.C.bars[S.bar]; punkt(G, X(ninjaRungX(S, b, S.rk)), Y(b.y + 0.6), S.rk < b.n - 1 && S.om > 0 && S.th > -S.D.mk && S.t - S.mkT >= 0.35) }
    if (m === 'chim') punkt(G, hx + u * 1.1, Y(S.y + 2.1), !S.cbr && S.cstep && S.t - S.crel <= S.D.chim, S.cbr ? null : S.cstep && S.t - S.crel <= S.D.chim ? Z.JETZT : '#ff6a5a')
    const w = u * 1.7, h = u * 0.19, y = Y(S.y + 2.35) - u * 0.85
    if (m === 'sling') balken(G, hx - w / 2, y, w, h, S.sg, '#4fd8ff', '#ff6a3c')
    if (KRAFT.includes(m)) {
      if (S.st < 0.3) glow(c, hx, y, u * 1.4, '255,70,50', 0.4 + 0.3 * Math.sin(t * 12)); balken(G, hx - w / 2, y, w, h, S.st, S.st < 0.3 ? '#e2342b' : '#ffb03c', S.st < 0.3 ? '#ff7a5e' : S.st < 0.6 ? '#ffd76a' : Z.JETZT)
      if (m === 'ledge') { const yy = y + u * 0.36, v = S.lsv / N.LEDGE_V; c.fillStyle = Z.M.ink; pille(c, hx - w / 2 - 3, yy - 3, w + 6, h + 6); c.fill(); c.fillStyle = 'rgba(255,255,255,.16)'; pille(c, hx - w / 2, yy, w, h); c.fill(); c.fillStyle = 'rgba(141,255,196,.75)'; c.fillRect(hx - w / 2 + w * 0.33, yy, w * 0.4, h); c.fillStyle = '#ffffff'; pille(c, hx - w / 2 + w * Math.min(1, v) - u * 0.05, yy - 2, u * 0.1, h + 4); c.fill() }
    }
    if (m === 'run' && S.zone === 'wall' && S.wallType && S.y < 0.05) { const k = clamp((S.vx - N.RUN) / (N.SPRINT - N.RUN), 0, 1); balken(G, hx - w / 2, Y(S.y + 2.75) - u * 0.3, w, h, k, '#ff7a3c', k > 0.7 ? Z.JETZT : '#ffd76a') }
    if (m === 'ladder' && !S.lf) { saeule(G, hx + u * 0.65, Y(S.y + 1.6), u * 0.28, u * 1.4, S.lc, 0.64, 0.78); if ((S.lupl || ninjaIn.lvl) && ninjaPtr.down + ninjaKey.hold) wort(c, '×' + (1 + Math.max(S.lupl || 0, ninjaIn.lvl || 0)), hx + u * 1.35, Y(S.y + 2.4), u * 0.5, Z.GOLD) }
    if (m === 'pizza' && !S.pf && !S.pzt) saeule(G, hx + u * 0.65, Y(S.y + 1.6), u * 0.28, u * 1.4, S.pc)
    const q = ninjaTapOk(S); if (q) Z.jetzt(G, X(q[0]), Y(q[1]))
  }
  function wort(c, s, x, y, px, col) { c.font = `800 italic ${Math.round(px)}px Figtree,'Pixelify Sans',sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = px * 0.26; c.strokeStyle = Z.M.ink; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y) }
  function form(G) {
    const { c, W, H, S, t } = G, f = clamp(S.fm / S.fmx, 0, 1), f0 = f < 0.2 ? '#e2342b' : '#ff9a3c', f1 = f < 0.2 ? '#ff7a5e' : f < 0.5 ? '#ffd76a' : Z.JETZT, w = Math.min(150, W * 0.32)
    balken(G, 16, 106, w, 9, f, f0, f1); c.fillStyle = '#ffffff'; c.fillRect(16 + w * NINJA_FORM.LOW - 1, 104, 2, 13); wort(c, 'Form ' + Math.round(f * 100) + ' %', 52, 98, 13, '#ffffff'); if (!S.rest) return
    const b = Math.min(260, W * 0.7), x = (W - b) / 2, y = Math.max(170, H * 0.24); c.fillStyle = 'rgba(6,8,24,.82)'; Z.rund(c, x - 16, y - 42, b + 32, 98, 16); c.fill(); wort(c, 'Verschnaufen', W / 2, y - 14, 20, '#ffffff'); balken(G, x, y, b, 13, f, f0, f1)
    c.font = '600 13px Figtree,sans-serif'; c.fillStyle = Math.sin(t * 5) > -0.3 ? Z.GOLD : 'rgba(247,194,90,.6)'; c.fillText((S.fm >= S.fmx - 0.05 ? 'Volle Form! ' : '+' + ninjaT(S.restT) + ' s · ') + (ninjaDesk ? 'Leertaste zum Weiterlaufen' : 'Tippen zum Weiterlaufen'), W / 2, y + 38)
  }

  /* Anfang und Ende eines Geräts. Was hier keine Zahl liefert, wird nie gezeichnet, deshalb prüft der Spieltest alle Arten. */
  function spanne(b) { const a = b.x0 !== undefined ? b.x0 : b.x, e = b.kind === 'flybar' ? b.sup[b.sup.length - 1][0] : b.kind === 'glasses' ? b.hooks[b.hooks.length - 1][0] : b.kind === 'drip' ? b.plates[b.plates.length - 1].x1 : b.kind === 'hlab' ? b.segs[b.segs.length - 1][2] : b.x1 || (b.path ? b.path[b.path.length - 1][0] : b.x + 2), s = b.kind === 'flybar' ? b.sup[0][0] : b.kind === 'glasses' ? b.hooks[0][0] : b.kind === 'drip' ? b.plates[0].x0 : a; return [s, e] }
  /* ---------- das Bild ---------- */
  function zeichnen(c, W, H, S, cam, t, fx, full, camY) {
    const C = S.C, dt = clamp(t - letzte, 0, 0.05), d = c.getTransform().a || 1; camY = camY || 0
    if (full) tempo(t - letzte)
    letzte = t; Z.bild++
    if (Z.d !== d) Z.d = d
    stimmung(full)
    const u = Math.max(22, Math.min(46, W / 11.5)), b0 = H * (full ? 0.66 : 0.74), base = b0 + camY * u, X = x => (x - cam) * u, Y = y => base - y * u
    const G = { c, u, W, H, S, cam, camY, t, X, Y, b0, wy: Y(-0.9), T: Y(NINJA.TRUSS), near: S.mode === 'air' ? ninjaBarInReach(S) : -1 }, vis = (a, b) => X(b) > -80 && X(a) < W + 80, mitAlpha = (o, f) => { const a = ninjaVz(S, o); if (!a) return; c.globalAlpha = a; f(); c.globalAlpha = 1 }
    if (full) ninjaShow.merken(G)
    const jubel = full ? Math.max(ninjaKnall.jubel(G), ninjaShow.jubel(t)) : S.done ? 1 : 0, siegel = full && ninjaKnall.zeit(G) >= 0 && !ninjaKnall.aktiv.klein ? (ninjaKind === 'tour' && ninjaTour.stage >= 5 ? 'NINJA GEWINNER!' : 'GESCHAFFT!') : ''
    Z.greif = null; if (G.near >= 0) { const b = C.bars[G.near]; Z.greif = ninjaGrabPt(b, S.x, S.y + NINJA.REACH, S) }
    /* Kulisse, Feuerwerk und Träger kommen auf eine eigene, gröbere Zeichenfläche hinter dem Parcours. Das spart den größten Teil der Bildpunkte. */
    const zoom = full && C.goal ? ninjaKnall.kamera(G) * ninjaShow.punch(t) : 1, nah = q => { if (zoom > 1.001) { const vorn = !S.fin && Math.abs(S.x - C.goal.x) > 3, px = X(vorn ? S.x : C.goal.x), py = Y(vorn ? S.y + 1 : ninjaGoalY(S) + 1); q.translate(px, py); q.scale(zoom, zoom); q.translate(-px, -py) } }
    const bg = full && c.canvas.id === 'ninjaCv' ? $('#ninjaBg') : null, halb = bg && Z.stufe >= 2 && Z.bild % 2 && bg.width > 1
    if (!halb) {
      let q = c, g = G
      if (bg) { const e = Math.min(d, Z.stufe ? 1 : 1.25), w = Math.round(W * e), h = Math.round(H * e); if (bg.width !== w || bg.height !== h) { bg.width = w; bg.height = h } q = bg.getContext('2d', { alpha: false }); q.setTransform(e, 0, 0, e, 0, 0); g = { ...G, c: q } }
      q.save(); q.globalAlpha = 1; nah(q)
      ninjaKulisse.hinten(g, jubel, siegel); if (full) { ninjaShow.laser(g, jubel); ninjaKnall.hinten(g) } ninjaKulisse.traeger(g, jubel)
      if (g.wy < H) { ninjaKulisse.wasser(g); ninjaKulisse.wellen(g, 0, 1) }
      q.restore()
    }
    if (bg) c.clearRect(0, 0, W, H)
    c.save(); c.globalAlpha = 1; nah(c)
    C.bars.forEach((b, k) => { if (b.kind === 'ledge' && vis(b.x0 - 1, b.x1 + 1)) mitAlpha(b, () => ninjaGeraete.tafel(G, b, k)); if (b.kind === 'ladder' && vis(b.x - 2, b.x + 2)) mitAlpha(b, () => ninjaGeraete.leiter(G, b, k)) })
    for (const p of C.plat) if (vis(p.x0 - 1, p.x1 + (p.top ? 80 : 1))) mitAlpha(p, () => { ninjaGeraete.plattform(G, p); if (full) ninjaShow.lauflicht(G, p) })
    if (C.wall && vis(C.wall.x - C.wall.r - 3, C.wall.x + 5)) ninjaGeraete.wand(G)
    if (C.goal && vis(C.goal.x - 3, C.goal.x + 3)) ninjaKnall.buzzer(G)
    C.bars.forEach((b, k) => { const [s, e] = spanne(b); if (vis(s - 5, e + 5)) mitAlpha(b, () => ninjaGeraete.geraet(G, b, k)) })
    const look = ninjaLook(); if (full) { ninjaGhostDraw(c, u, X, Y, S, t); ninjaShow.fontaene(G); ninjaShow.band(G) } schatten(G); ninjaCosmetic(c, u, X, Y, S, t, look)
    const k = 1 - 0.1 * (S.dz || 0); if (k !== 1) { c.save(); c.translate(X(S.x), Y(S.y)); c.scale(k, k); c.translate(-X(S.x), -Y(S.y)) } ninjaMan(c, u, X, Y, S, t, look); if (k !== 1) c.restore()
    if (S.carry && S.mode === 'air') { const [hx, hy] = ninjaHands(S), [px, py] = ninjaCarryPt(S); ninjaGeraete.seilgriff(G, S.carry, px, py, hx, hy) }
    for (const p of C.plat) if (p.qs > 0 && vis(p.x0 - 1, p.x1 + 1)) ninjaGeraete.schraeg(G, p)
    if (full) { ninjaGhostRec(S); effekte(G, dt); ninjaShow.zugriff(G) } if (G.wy < H) ninjaKulisse.wellen(G, 1, 3)
    if (!S.fin) anzeigen(G); if (full) ninjaKnall.vorn(G)
    for (const p of fx) if (p.text) { const q = p.t / p.T, z = q < 0.14 ? 0.5 + q * 4.6 : 1.14 - Math.min(0.14, (q - 0.14) * 1.5); c.globalAlpha = clamp((1 - q) * 2.4, 0, 1); wort(c, p.text, clamp(X(p.x), u * 2, W - u * 2), Y(p.y), u * 0.68 * z, p.col) } c.globalAlpha = 1
    c.restore()
    if (full && S.fm !== undefined) form(G)
  }
  zeichnen.spanne = spanne
  return zeichnen
})()
/* Zeile in den Einstellungen. Solange „Klassisch“ gewählt ist, ändert sich für niemanden etwas. */
const ninjaStilZeile = () => `<div class="opt col"><span><b>Grafik in Ninja Gewinner</b><small>Neu zum Ausprobieren: Fernsehstudio für Turnier und Tagesparcours, Kletterhalle fürs Training, japanischer Sonnenuntergang für Zufallsparcours.</small></span><div class="seg" style="grid-template-columns:1fr 1fr" id="ninjaStilSeg">${NINJA_STILE.map(([v, n]) => `<button data-v="${v}">${n}</button>`).join('')}</div></div>`
function ninjaStilSetzen() { $('#ninja').classList.toggle('ninjaNeu', ninjaStil() !== 'klassisch') }
function ninjaStilBind(s) {
  const box = s.querySelector('#ninjaStilSeg'); if (!box) return
  const sync = () => box.querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.v === ninjaStil())); sync()
  box.onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; ninjaSave.set('stil', b.dataset.v); sfx.tick(); sync(); ninjaStilSetzen(); refreshHome() }
}
ninjaStilSetzen()
