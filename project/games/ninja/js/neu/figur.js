/* ================= Ninja Gewinner 2033, neue Grafik: der Ninja =================
   Bleibt ein Strichmännchen, aber mit Pinselstrichen, Tuschekontur, Licht und Schatten. Die Gelenke J kommen aus dem Spiel.
   haltung() verfeinert sie nur fürs Auge: echter Laufschritt, Absprung und Landung, weiche Übergänge. Griffe bleiben, wo sie sind. */
const ninjaFigur = (() => {
  const Z = ninjaNB, { TAU, mix, clamp, misch } = Z
  const TEILE = ['hip', 'sh', 'head', 'hl', 'hr', 'fl', 'fr'], HAENDE = ['hl', 'hr'], weich = v => v * v * (3 - 2 * v)

  /* ---------- Haltung ---------- */
  /* Bein im Laufschritt, q von 0 bis 1 ist ein Doppelschritt. Während der Fuß steht, bleibt er genau am Boden stehen. */
  const STAND = 0.38, SCHRITT = TAU / 2.7
  function bein(q, k) {
    q -= Math.floor(q)
    const w = SCHRITT * STAND / 2
    if (q < STAND) { const a = q / STAND; return [mix(w, -w, a), a > 0.75 ? (a - 0.75) * 0.3 : 0] }
    const a = (q - STAND) / (1 - STAND)
    return [mix(-w, w * 1.12, weich(a)), k * (0.46 * Math.sin(Math.PI * Math.pow(a, 0.72)) + 0.06 * (1 - a))]
  }
  function laufen(J, S, t) {
    const lean = 0.17 * Math.min(1.3, S.vx / NINJA.RUN), k = clamp(S.vx / 2.6, 0.25, 1), q = S.x / SCHRITT, fx = S.x, fy = J.hip[1] - Math.cos(0.16 * S.vx / NINJA.RUN) * 0.95
    const hub = Math.cos(TAU * 2 * (q - 0.44)) * 0.05 * k, dreh = Math.sin(TAU * q) * 0.035, hip = [fx + 0.02, fy + 0.9 + hub], sh = [hip[0] + Math.sin(lean) * 0.56 + dreh, hip[1] + Math.cos(lean) * 0.56], head = [sh[0] + Math.sin(lean * 0.6) * 0.24 + 0.02, sh[1] + 0.235]
    const a = bein(q, k), b = bein(q + 0.5, k), arm = s => { const o = -0.12 + 0.95 * k * Math.sin(TAU * q + s) + lean, e = o + 1.35 + 0.25 * Math.sin(TAU * q + s); return [sh[0] + Math.sin(o) * 0.3 + Math.sin(e) * 0.29, sh[1] - Math.cos(o) * 0.3 - Math.cos(e) * 0.29] }
    return { hip, sh, head, fl: [fx + a[0], fy + a[1]], fr: [fx + b[0], fy + b[1]], hl: arm(-Math.PI / 2 + 0.2), hr: arm(Math.PI / 2 + 0.2) }
  }
  function fliegen(J, S, greif) {
    const k = clamp((S.vy + 3.5) / 7, 0, 1), N = { ...J, fl: [J.hip[0] + mix(0.3, 0.46, k), J.hip[1] - mix(0.88, 0.46, k)], fr: [J.hip[0] + mix(-0.02, -0.5, k), J.hip[1] - mix(0.8, 0.64, k)] }
    if (S.carry) return N
    const hoch = J.hl[1] > J.sh[1] + 0.3
    if (!hoch) { N.hl = [J.sh[0] + mix(0.5, 0.36, k), J.sh[1] + mix(0.1, 0.4, k)]; N.hr = [J.sh[0] - mix(0.46, 0.3, k), J.sh[1] + mix(0.22, -0.3, k)] }
    else { N.hl = [J.sh[0] + 0.36, J.sh[1] + 0.34]; N.hr = [J.sh[0] + 0.2, J.sh[1] + 0.52] }
    /* kurz vor dem Griff streckt er sich danach */
    if (greif) { const dx = greif[0] - J.sh[0], dy = greif[1] - J.sh[1], l = Math.hypot(dx, dy) || 1, w = Math.min(l, 0.62) / l; N.hl = [J.sh[0] + dx * w + 0.05, J.sh[1] + dy * w]; N.hr = [J.sh[0] + dx * w - 0.06, J.sh[1] + dy * w + 0.03] }
    return N
  }
  /* ---------- Hangeln und Klettern: die Hände greifen abwechselnd ---------- */
  /* Eine Hand im Greifzyklus: hält von +a bis -a fest, während der Körper vorbeizieht, dann greift sie über. Liefert Versatz und wie weit sie gelöst ist. */
  function hand(q, zyklus, halt) {
    q -= Math.floor(q)
    const a = zyklus * halt / 2
    if (q < halt) return [mix(a, -a, q / halt), 0]
    const w = (q - halt) / (1 - halt)
    return [mix(-a, a, weich(w)), Math.sin(Math.PI * w)]
  }
  function greifen(J, S, t, dt) {
    const m = S.mode, b = S.bar >= 0 && S.C.bars ? S.C.bars[S.bar] : null
    if (!b) return J
    if (V.gm !== m + S.bar) { V.gm = m + S.bar; V.gs = null; V.gv = 0 }
    /* geglättete Strecke, damit Züge per Tipp nicht springen, und wie schnell es gerade vorangeht */
    const folge = (s, rate) => { if (V.gs === null) { V.gs = V.g0 = s } const alt = V.gs; V.gs += (s - V.gs) * (1 - Math.exp(-dt * rate)); V.gv += ((dt > 0 ? Math.min(1, Math.abs(V.gs - alt) / dt / 0.5) : 0) - V.gv) * (1 - Math.exp(-dt * 14)); return V.gs }
    if (m === 'ledge' || m === 'hlab') {
      let s, len, pt
      if (m === 'ledge') { s = S.ls; len = ninjaLedgeLen(b); pt = b.path ? v => ninjaPathPt(b, v) : v => [b.x0 + v, b.y] }
      else { const [x0, y0, x1, y1] = b.segs[S.hj]; len = Math.hypot(x1 - x0, y1 - y0); s = S.hs * len; pt = v => [x0 + (x1 - x0) * v / len, y0 + (y1 - y0) * v / len] }
      if (V.gj !== S.hj) { V.gj = S.hj; V.gs = null }
      /* er hängt etwas tiefer als in der klassischen Haltung, damit die Arme fast gestreckt sind */
      const J0 = J; J = {}; for (const e of TEILE) J[e] = [J0[e][0], J0[e][1] - (HAENDE.includes(e) ? 0 : 0.11)]
      folge(s, 60); const Z2 = 1.12, q = s / Z2, A = hand(q, Z2, 0.6), B = hand(q + 0.5, Z2, 0.6), k = V.gv, sw = Math.sin(TAU * q) * k, N = { ...J }, setz = (o, d) => { const p = pt(clamp(s + o[0], 0, len)); return [p[0] + d, p[1] - 0.17 * o[1] * k] }
      N.hl = setz(A, 0.03); N.hr = setz(B, -0.03)
      /* Schultern rollen, Hüfte und Beine pendeln gegen */
      const c0 = pt(s)[0], v = (p, dx, dy = 0) => [p[0] + dx, p[1] + dy]
      N.sh = v(J.sh, 0.05 * sw, 0.03 * Math.cos(2 * TAU * q) * k); N.head = v(J.head, 0.06 * sw, 0.03 * Math.cos(2 * TAU * q) * k); N.hip = v(J.hip, -0.09 * sw)
      const zieh = -0.12 * k; N.fl = v(J.fl, zieh - 0.3 * sw, 0.1 * k * Math.max(0, sw)); N.fr = v(J.fr, zieh + 0.24 * sw, 0.1 * k * Math.max(0, -sw)); if (Math.abs(c0 - J.hl[0]) > 1.5) return J
      return N
    }
    if (m === 'net') {
      const q = S.ns / 0.6, f = S.nf / 0.6; folge(S.ns + S.nf, 60); const A = hand(q, 0.6, 0.6), B = hand(q + 0.5, 0.6, 0.6), C = hand(f, 0.6, 0.6), D = hand(f + 0.5, 0.6, 0.6), k = V.gv, hx = b.x0 + S.ns, fx = b.x0 + S.nf
      return { ...J, hl: [hx + 0.03 + A[0], b.y - 0.18 * A[1] * k], hr: [hx + 0.03 + B[0], b.y - 0.18 * B[1] * k], fl: [fx - 0.05 + C[0] * 0.8, b.y - 0.03 - 0.2 * C[1] * k], fr: [fx - 0.05 + D[0] * 0.8, b.y - 0.03 - 0.2 * D[1] * k] }
    }
    if (m === 'crope' || m === 'tpole') {
      /* je Zug greift eine Hand über die andere, die untere zieht den Körper hoch. Die Füße klemmen und rücken nach. */
      const zug = m === 'crope' ? NINJA.CROPE_STEP : 0.38, ziel = m === 'crope' ? S.ch : S.tph, s = folge(ziel, 13), q = (s - V.g0) / (2 * zug), d = s - ziel, a = m === 'crope' ? 0 : S.pa, e = [Math.sin(a), Math.cos(a)], n = [e[1], -e[0]]
      const an = (h, o) => (m === 'crope' ? [b.x + o, h] : [b.x + h * e[0] + o * n[0], h * e[1] + o * n[1]]), N = {}; for (const k of TEILE) N[k] = [J[k][0] + e[0] * d, J[k][1] + e[1] * d]
      const A = hand(q, 2 * zug, 0.5), B = hand(q + 0.5, 2 * zug, 0.5), f = 2 * q - Math.floor(2 * q), nach = f < 0.6 ? mix(0, -0.6 * zug, f / 0.6) : mix(-0.6 * zug, 0, weich((f - 0.6) / 0.4)), arbeit = Math.sin(Math.PI * f)
      N.hl = an(s - 0.08 + A[0], 0.2 * A[1]); N.hr = an(s - 0.08 + B[0], 0.16 * B[1]); N.sh = [N.sh[0] - 0.03 * arbeit * n[0], N.sh[1] + 0.04 * arbeit]; N.fl = an(s - 1.62 + nach, 0.05); N.fr = an(s - 1.74 + nach, -0.03); N.hip = [N.hip[0] - 0.1 * arbeit * n[0], N.hip[1] + 0.05 * arbeit]
      return N
    }
    if (m === 'bclimb') {
      const k = S.bwk || 0, q = weich(clamp((S.t - (S.bwT || -9)) / 0.18, 0, 1)), y = j => b.grips[clamp(j, 0, b.grips.length - 1)], x = b.x - 0.05, vorn = [x - 0.16 * Math.sin(Math.PI * q), k ? mix(y(k - 2), y(k), q) : y(0)], halt = [x, k ? y(k - 1) : y(0) - 0.1], g = k % 2
      const tritt = j => [b.x - 0.1, J.hl[1] - 1.42 + (j === g ? 0.22 : 0) * q + (j === g ? 0 : 0.22) * (1 - q)]
      return { ...J, hl: g ? halt : vorn, hr: g ? vorn : halt, fl: tritt(1), fr: tritt(0) }
    }
    return geste(J, S, t, dt, b)
  }
  /* ---------- Schwingen, Stemmen, Balancieren ---------- */
  const an = (o, a, l) => [o[0] + Math.sin(a) * l, o[1] - Math.cos(a) * l]
  /* Beine beim Schwingen: vorwärts schlagen sie nach vorn und strecken sich, rückwärts werden sie angezogen und schwingen nach hinten aus */
  function pendel(N, a, v, holen = 0) {
    const vor = Math.max(0, v), rueck = Math.max(0, -v)
    N.hip = an(N.sh, a + 0.16 * v - 0.05, 0.61 - 0.05 * holen)
    N.fl = an(N.hip, a + 0.14 + 0.62 * vor - 0.3 * rueck + holen, 0.93 - 0.1 * vor - 0.22 * rueck - 0.42 * holen)
    N.fr = an(N.hip, a - 0.04 + 0.4 * vor - 0.62 * rueck + holen * 0.8, 0.95 - 0.04 * vor - 0.33 * rueck - 0.36 * holen)
    return N
  }
  function geste(J, S, t, dt, b) {
    const m = S.mode, N = { ...J }, art = b.kind
    if (V.gn !== m + S.bar + (S.rk || 0)) { V.gn = m + S.bar + (S.rk || 0); V.g0t = t; if (V.gm2 !== m) { V.gm2 = m; V.om = 0 } }
    const folgt = (z, rate = 9) => (V.om += (clamp(z, -1, 1) - V.om) * (1 - Math.exp(-dt * rate))), seit = t - V.g0t
    if (m === 'hang' || m === 'pole' || m === 'fly' || m === 'hook' || m === 'monkey') {
      const a = S.th || 0, v = folgt((S.om || 0) / 2.6), h = [(J.hl[0] + (m === 'monkey' ? J.hl[0] : J.hr[0])) / 2, (J.hl[1] + (m === 'monkey' ? J.hl[1] : J.hr[1])) / 2], fang = Math.max(0, 1 - seit / 0.35)
      /* beim Fangen gehen die Arme lang und die Beine schwingen nach */
      if (m !== 'pole') { N.sh = an(h, a, 0.52 + 0.06 * fang); N.head = [N.sh[0] - 0.03 + 0.05 * v, N.sh[1] + 0.205] }
      pendel(N, a, m === 'fly' && S.ff ? 0.9 : v, m === 'fly' && S.ff ? 0.25 : 0)
      if (m === 'hang') {
        if (art === 'rope') { if (b.ring) { N.hl = [h[0] + 0.05, h[1] - 0.06]; N.hr = [h[0] - 0.05, h[1] - 0.06] } else { N.hl = an(h, a, 0.06); N.hr = an(h, a, -0.16); N.fl = an(N.hip, a + 0.2 + 0.3 * v, 0.7); N.fr = an(N.hip, a - 0.1 + 0.3 * v, 0.78) } }
        else if (art === 'bag') { /* der Boxsack wird umklammert */ N.hl = [h[0] + 0.24, h[1] + 0.1]; N.hr = [h[0] - 0.28, h[1] + 0.02]; N.sh = an(h, a, 0.26); N.sh[0] -= 0.3; N.head = [N.sh[0] - 0.02, N.sh[1] + 0.23]; N.hip = an(N.sh, a - 0.05, 0.6); N.fl = [N.hip[0] + 0.52, N.hip[1] - 0.12 - 0.06 * v]; N.fr = [N.hip[0] + 0.44, N.hip[1] - 0.46 + 0.06 * v] }
        else { const br = art === 'wheel' ? 0.13 : art === 'stamp' ? 0.15 : art === 'kork' ? 0.24 : 0.11, sr = art === 'stamp' || art === 'kork' ? 0 : 0.45; N.hl = [h[0] + br, h[1] + br * sr]; N.hr = [h[0] - br, h[1] - br * sr] }
      }
      if (m === 'fly') { N.hl = [J.hl[0] + 0.1, J.hl[1]]; N.hr = [J.hr[0] - 0.1, J.hr[1]] }
      if (m === 'monkey') { /* eine Hand hält, die andere holt im Schwung aus und greift zur nächsten Sprosse */
        const q = weich(clamp((a + 0.35) / 0.9, 0, 1)), letzte = S.rk >= b.n - 1, w = letzte ? [h[0] - 0.1, h[1]] : [mix(h[0] - 0.42, h[0] + NINJA.RUNG * 0.93, q), h[1] - 0.52 * (1 - q) - 0.1 * Math.sin(Math.PI * q)]
        if (S.rk % 2) { N.hr = h; N.hl = w } else { N.hl = h; N.hr = w }
      }
      return N
    }
    if (m === 'ladder') { /* Himmelsleiter: Stange breit gefasst, Knie anziehen, dann den Körper hochreißen */
      const by = J.hl[1], x = b.x - 0.38, k = clamp(S.lf ? S.lvv / 4 : 0, 0, 1), l = S.lf ? 0 : S.lc || 0, ab = S.lf && S.lvv < 0 ? 1 : 0
      const [hv, hh] = ninjaHakenEnden(S), sch = (hv - hh) * 0.26, zieh = S.lhk && S.lhp ? Math.sin(Math.PI * S.lhp) : 0
      N.hl = [x + 0.27, by + 0.1 + sch]; N.hr = [x - 0.27, by - 0.1 - sch]; N.sh = [x, by - 0.52 + 0.2 * k - 0.05 * l]; N.head = [x + 0.02, N.sh[1] + 0.22]; N.hip = [x - 0.06 * l, N.sh[1] - 0.62 + 0.1 * l]
      if (S.lhk) { const s = Math.sign(hv - hh), z = S.lhp ? 0 : Math.sin(S.t * 7); N.sh[0] += 0.07 * s + 0.02 * z; N.sh[1] += 0.12 * zieh; N.head[0] += 0.06 * s; N.head[1] += 0.12 * zieh; N.hip[0] -= 0.1 * s - 0.07 * z; N.hip[1] += 0.18 * zieh }
      N.fl = [N.hip[0] + 0.12 + 0.3 * l + 0.05 * ab, N.hip[1] - 0.94 + 0.5 * l + 0.06 * k]; N.fr = [N.hip[0] - 0.06 + 0.3 * l - 0.12 * k, N.hip[1] - 0.93 + 0.44 * l + 0.14 * k]
      return N
    }
    if (m === 'slide') { const h = J.hl, z = Math.sin(t * 5.2) * 0.5 + 0.4; N.hl = [h[0] + 0.13, h[1]]; N.hr = [h[0] - 0.13, h[1]]; const a = Math.atan2(J.sh[0] - h[0], h[1] - J.sh[1]); return pendel(N, a, folgt(z), 0.22) }
    if (m === 'drum') { const h = J.hl, v = folgt((S.dw || 0) / 3 + 0.4 * Math.sin(t * 4)); N.hl = [h[0] + 0.1, h[1]]; N.hr = [h[0] - 0.1, h[1]]; N.sh = an(h, -0.12 * v, 0.52); N.head = [N.sh[0] - 0.02, N.sh[1] + 0.205]; return pendel(N, -0.18 * v, v) }
    if (m === 'sab') { const v = folgt(-(S.vx || 0) / 3), h = [(J.hl[0] + J.hr[0]) / 2, J.hl[1]]; N.hl = [h[0] + 0.12, h[1]]; N.hr = [h[0] - 0.12, h[1]]; N.sh = an(h, 0.18 * v, 0.53); N.head = [N.sh[0] - 0.02, N.sh[1] + 0.205]; return pendel(N, 0.42 * v, v * 0.7) }
    if (m === 'bflip') { const z = Math.exp(-seit * 1.6) * Math.sin(seit * 8), h = [(J.hl[0] + J.hr[0]) / 2, J.hl[1]]; N.sh = an(h, 0.1 * z, 0.53); N.head = [N.sh[0] - 0.02, N.sh[1] + 0.205]; return pendel(N, 0.2 * z, 0.8 * z) }
    if (m === 'blk' || m === 'drip') { /* Hände wandern: der Körper schaukelt mit, die Beine strampeln gegen */
      const h = [(J.hl[0] + J.hr[0]) / 2, (J.hl[1] + J.hr[1]) / 2], g = V.gh || h, vh = dt > 0 ? Math.hypot(h[0] - g[0], h[1] - g[1]) / dt : 0; V.gh = h; V.gw = (V.gw || 0) + Math.min(0.08, vh * dt); V.gv += (Math.min(1, vh / 0.5) - V.gv) * (1 - Math.exp(-dt * 10))
      const q = V.gw * 6.5, k = V.gv, z = Math.sin(q) * k
      if (m === 'blk') { const A = Math.max(0, Math.sin(q)) * k, B = Math.max(0, -Math.sin(q)) * k; N.hl = [h[0] + 0.13 + 0.06 * z, h[1] + 0.1 * A]; N.hr = [h[0] - 0.13 - 0.06 * z, h[1] + 0.1 * B] }
      N.hip = [J.hip[0] - 0.09 * z, J.hip[1]]; N.fl = [J.fl[0] + 0.1 + 0.26 * z, J.fl[1] + 0.12 * Math.max(0, z)]; N.fr = [J.fr[0] - 0.05 - 0.26 * z, J.fr[1] + 0.12 * Math.max(0, -z)]
      return N
    }
    if (m === 'glass') { const v = folgt(Math.sin(S.gphi || 0)); N.hip = [J.hip[0] - 0.1 * v, J.hip[1]]; N.fl = [J.fl[0] + 0.12 + 0.36 * v, J.fl[1] + 0.12 * Math.abs(v)]; N.fr = [J.fr[0] - 0.08 + 0.22 * v, J.fr[1] + 0.08 * Math.max(0, -v)]; return N }
    if (m === 'sling') { const h = J.hl, k = S.sg || 0; N.hl = [h[0] + 0.15, h[1]]; N.hr = [h[0] - 0.15, h[1]]; N.fl = [J.fl[0] + 0.12 * Math.sin(t * 9) * k + 0.05, J.fl[1] + 0.12 * k]; N.fr = [J.fr[0] - 0.1 * Math.sin(t * 9) * k, J.fr[1]]; return N }
    if (m === 'trap') { /* in die Knie und wieder hoch, wie beim Schaukeln im Stehen */ const v = folgt((S.om || 0) / 2.4), k = 0.24 * (0.5 - 0.5 * v), a = S.th || 0, ux = -Math.sin(a), uy = Math.cos(a), px = Math.cos(a), py = Math.sin(a); for (const e of ['hip', 'sh', 'head']) N[e] = [J[e][0] - ux * k + px * 0.1 * v * (e === 'hip' ? 1.6 : -0.6), J[e][1] - uy * k + py * 0.1 * v * (e === 'hip' ? 1.6 : -0.6)]; return N }
    if (m === 'chim') { /* beim Hochstemmen drückt der Körper durch */ const z = Math.sin(t * 7) * 0.02; N.sh = [J.sh[0], J.sh[1] + z]; N.head = [J.head[0], J.head[1] + z]; return N }
    if (m === 'lgrip') { const z = Math.sin(t * 13) * 0.035; N.fl = [J.fl[0], J.fl[1] + z]; N.fr = [J.fr[0], J.fr[1] - z]; N.head = [J.head[0] + z * 0.6, J.head[1]]; return N }
    if (m === 'pizza') { const v = folgt((S.pvv || 0) / 4); N.fl = [J.fl[0] + 0.08, J.fl[1] - 0.05 * v]; N.fr = [J.fr[0] - 0.14, J.fr[1] - 0.02 * v]; return N }
    return J
  }
  /* Schritte auf schmalem oder wackligem Untergrund, Arme rudern je nach Schieflage */
  function balance(J, S, t, p) {
    const N = { ...J }, rolle = p && p.roll, ball = p && p.ball, log = S.mode === 'log', geht = Math.abs(S.vx || 0) > 0.25 && !log, L = 1.15, fx = S.x, fy = S.y, l = S.lean || 0
    const q = log ? 0 : rolle ? (S.x + t * 2.3) / 0.9 : ball ? t * 1.7 : S.x / L, schritt = z => { z -= Math.floor(z); const w = rolle || ball ? 0.17 : 0.27; if (z < 0.55) return [mix(w, -w, z / 0.55), 0]; const a = (z - 0.55) / 0.45; return [mix(-w, w, weich(a)), (rolle || ball ? 0.13 : 0.19) * Math.sin(Math.PI * a)] }
    if (log) { N.fl = [J.fl[0] - 0.06, J.fl[1]]; N.fr = [J.fr[0] + 0.06, J.fr[1]] } else if (geht || rolle || ball) { const A = schritt(q), B = schritt(q + 0.5); N.fl = [fx + A[0], fy + A[1]]; N.fr = [fx + B[0], fy + B[1]] }
    /* leicht in die Knie, Hüfte steuert gegen */
    const tief = 0.07 + 0.09 * Math.abs(l) + (log ? 0.05 : 0), geg = -0.1 * l; N.hip = [J.hip[0] + geg, J.hip[1] - tief]; N.sh = [J.sh[0], J.sh[1] - tief]; N.head = [J.head[0] - 0.04 * l, J.head[1] - tief]
    const w = clamp((Math.abs(l) - 0.25) / 0.5, 0, 1), k = t * 13, a = -l * 0.95 + Math.sin(t * 2.6) * 0.07
    N.hl = [N.sh[0] + Math.cos(a) * 0.58 + 0.16 * w * Math.cos(k), N.sh[1] - Math.sin(a) * 0.58 + 0.06 + 0.24 * w * Math.sin(k)]; N.hr = [N.sh[0] - Math.cos(a) * 0.58 + 0.16 * w * Math.cos(k + 2.4), N.sh[1] + Math.sin(a) * 0.58 + 0.06 + 0.24 * w * Math.sin(k + 2.4)]
    return N
  }
  /* über die Kante: erst hochziehen, dann ein Bein aufsetzen und aufstehen */
  function hochziehen(J, S) {
    const k = S.cl || 0, N = { ...J }, kante = [S.clx1 - 0.2, S.cly1], q = weich(clamp((k - 0.3) / 0.35, 0, 1)), z = weich(clamp((k - 0.68) / 0.32, 0, 1))
    N.fl = [mix(J.hip[0] + 0.12, kante[0] + 0.18, q), mix(J.hip[1] - 0.86, kante[1] + 0.02, q)]; N.fr = [mix(J.hip[0] - 0.22, S.clx1 - 0.08, z), mix(J.hip[1] - 0.84 + 0.2 * Math.sin(k * 9), S.cly1, z)]
    if (k < 0.78) { N.hl = [kante[0] - 0.02, kante[1] + 0.03]; N.hr = [kante[0] - 0.24, kante[1] + 0.02] } else { N.hl = [J.sh[0] + 0.32, J.sh[1] - 0.26]; N.hr = [J.sh[0] - 0.3, J.sh[1] - 0.3] }
    return N
  }
  /* die gewölbte Wand hinauf: der freie Fuß löst sich von der Fläche */
  function wandlauf(J, S) {
    const w = S.C.wall, q = S.ws / 1.25, f = z => { z -= Math.floor(z); const s = z < 0.5 ? mix(0.3, -0.3, z / 0.5) : mix(-0.3, 0.34, weich((z - 0.5) / 0.5)), [x, y, a] = ninjaWallPt(w, S.ws + s), h = z < 0.5 ? 0 : 0.26 * Math.sin(Math.PI * (z - 0.5) * 2); return [x - 0.05 - Math.sin(a) * h, y + Math.cos(a) * h] }
    return { ...J, fl: f(q), fr: f(q + 0.5) }
  }
  let V = { S: null }
  function haltung(J, S, t, greif) {
    let N = J
    const lauf = S.mode === 'run' && !S.fin && !S.onBeam && !S.rest && !(S.freeze > 0) && S.vx > 0.4 && Math.abs(J.fl[0] - J.fr[0]) < 1.2, p = lauf && S.C ? ninjaGround(S.C, S.x, S.y, S) : null
    const p2 = S.C && S.mode === 'run' ? ninjaGround(S.C, S.x, S.y, S) : null
    if (lauf && !(p && (p.ball || p.beam)) && !(p && p.top && S.C.goal && (S.done || S.x >= S.C.goal.x - 0.55))) N = laufen(J, S, t)
    else if (S.mode === 'air' && !S.fin) N = fliegen(J, S, greif)
    else if (!S.fin && (S.mode === 'log' || (S.mode === 'run' && !S.rest && p2 && (p2.ball || p2.beam)))) N = balance(J, S, t, p2)
    else if (!S.fin && S.mode === 'climb') N = hochziehen(J, S)
    else if (!S.fin && S.mode === 'wall') N = wandlauf(J, S)
    if (V.S !== S || t < V.t || t - V.t > 0.25) V = { S, t, art: '', off: null, land: -9, wucht: 0 }
    const dt = t - V.t
    if (N === J && !S.fin) N = greifen(J, S, t, dt)
    const art = (S.fin ? 'fin' : S.mode) + S.bar + (S.hj || 0) + (S.mode === 'monkey' ? S.rk : '') + (S.rest ? 'r' : ''), aus = {}
    if (V.J && V.art && art !== V.art && Math.hypot(V.J.hip[0] - N.hip[0], V.J.hip[1] - N.hip[1]) < 0.9) { V.off = {}; for (const k of TEILE) V.off[k] = [V.J[k][0] + (V.vx || 0) * dt - N[k][0], V.J[k][1] + (V.vy || 0) * dt - N[k][1]]; V.o0 = t }
    if (V.art.startsWith('air') && S.mode === 'run') { V.land = t; V.wucht = clamp(-(V.fall || 0) / 9, 0.25, 1) }
    const fest = S.mode !== 'run' && S.mode !== 'air', a = V.off ? Math.exp(-(t - V.o0) * 15) : 0, ah = fest ? Math.exp(-(t - V.o0) * 34) : a, q = (t - V.land) / 0.26, tief = q < 1 && S.mode === 'run' ? 0.2 * V.wucht * Math.sin(Math.PI * Math.pow(q, 0.6)) : 0
    for (const k of TEILE) {
      const f = HAENDE.includes(k) ? (k === 'hr' && ['hlab', 'hang', 'hook', 'fly'].includes(S.mode) ? Math.exp(-(t - V.o0) * 17) : ah) : a
      aus[k] = [N[k][0] + (V.off && f > 0.01 ? V.off[k][0] * f : 0), N[k][1] + (V.off && f > 0.01 ? V.off[k][1] * f : 0)]
      if (tief && k !== 'fl' && k !== 'fr') aus[k][1] -= tief * (k === 'hip' ? 1 : 1.15)
    }
    V.J = aus; V.art = art; V.t = t; V.vx = S.vx || 0; V.vy = S.mode === 'air' ? S.vy : 0; if (S.mode === 'air') V.fall = S.vy
    return aus
  }

  /* ---------- Pinselstriche ---------- */
  function strich(p0, p1, p2, w0, w1, w2) {
    const cx = 2 * p1[0] - (p0[0] + p2[0]) / 2, cy = 2 * p1[1] - (p0[1] + p2[1]) / 2, L = [], R = [], n = 12
    for (let i = 0; i <= n; i++) {
      const q = i / n, a = (1 - q) * (1 - q), b = 2 * q * (1 - q), d = q * q, v = q < 0.5
      const kx = v ? mix(p0[0], p1[0], q * 2) : mix(p1[0], p2[0], q * 2 - 1), ky = v ? mix(p0[1], p1[1], q * 2) : mix(p1[1], p2[1], q * 2 - 1)
      L.push([mix(a * p0[0] + b * cx + d * p2[0], kx, 0.45), mix(a * p0[1] + b * cy + d * p2[1], ky, 0.45), v ? mix(w0, w1, q * 2) : mix(w1, w2, q * 2 - 1)])
    }
    for (let i = 0; i <= n; i++) { const A = L[Math.max(0, i - 1)], B = L[Math.min(n, i + 1)], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; R.push([-(B[1] - A[1]) / l, (B[0] - A[0]) / l]) }
    return { L, R }
  }
  /* d macht den Strich dicker, von und bis malen nur einen Abschnitt (0 bis 12) */
  function mal(c, s, d, ox = 0, oy = 0, von = 0, bis = 12) {
    const { L, R } = s
    c.beginPath()
    for (let i = von; i <= bis; i++) { const w = Math.max(0.2, L[i][2] / 2 + d); c.lineTo(L[i][0] + R[i][0] * w + ox, L[i][1] + R[i][1] * w + oy) }
    for (let i = bis; i >= von; i--) { const w = Math.max(0.2, L[i][2] / 2 + d); c.lineTo(L[i][0] - R[i][0] * w + ox, L[i][1] - R[i][1] * w + oy) }
    c.closePath(); c.fill(); c.beginPath()
    for (const i of [von, bis]) { if (i === bis && bis < 12) continue; c.moveTo(L[i][0] + ox, L[i][1] + oy); c.arc(L[i][0] + ox, L[i][1] + oy, Math.max(0.2, L[i][2] / 2 + d), 0, TAU) }
    c.fill()
  }
  /* Knie oder Ellenbogen, vorn ist die Blickrichtung */
  function gelenk(a, b, l, vorn, m) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 0.01, h = Math.min(m, Math.sqrt(Math.max(0.0009, l * l - d * d / 4)))
    let nx = -dy / d, ny = dx / d
    if (nx * vorn[0] + ny * vorn[1] < 0) { nx = -nx; ny = -ny }
    return [(a[0] + b[0]) / 2 + nx * h, (a[1] + b[1]) / 2 + ny * h]
  }

  /* ---------- Stirnband als Stoff ---------- */
  const baender = new Map()
  function stoff(id, ax, ay, t, wind) {
    let B = baender.get(id)
    if (!B || Math.hypot(B.p[0][0] - ax, B.p[0][1] - ay) > 1.6 || t < B.t || t - B.t > 1) { B = { t, p: Array.from({ length: 8 }, (_, i) => [ax - i * 0.12, ay - i * 0.03, ax - i * 0.12, ay - i * 0.03]) }; if (baender.size > 40) baender.clear(); baender.set(id, B) }
    let dt = Math.min(0.05, t - B.t); B.t = t
    while (dt > 0.0005) {
      const h = Math.min(dt, 0.0085); dt -= h
      B.p.forEach((q, i) => {
        if (!i) return
        const vx = (q[0] - q[2]) * 0.94, vy = (q[1] - q[3]) * 0.94; q[2] = q[0]; q[3] = q[1]
        q[0] += vx + (-wind * 2.2 - 5) * h * h * 3 + Math.sin(t * 11 + i * 0.9 + id.length) * h * h * 2.4; q[1] += vy - 3.2 * h * h + Math.cos(t * 9 + i * 1.3) * h * h * 7
      })
      B.p[0][0] = ax; B.p[0][1] = ay
      for (let r = 0; r < 3; r++) for (let i = 1; i < B.p.length; i++) {
        const a = B.p[i - 1], b = B.p[i], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 0.001, e = (d - 0.125) / d, g = i > 1 ? 0.5 : 0
        a[0] += dx * e * g; a[1] += dy * e * g; b[0] -= dx * e * (1 - g); b[1] -= dy * e * (1 - g)
      }
    }
    return B.p
  }

  /* ---------- Kleidung aus dem Shop: mit der klassischen Zeichnung vormalen, dann Kontur und Licht dazu ---------- */
  let blatt = null, umriss = null
  function aufkleber(c, u, X, Y, mitte, gross, winkel, kontur, malen) {
    const d = c.getTransform().a || 1, n = Math.ceil(gross * u * d)
    if (!blatt) { blatt = document.createElement('canvas'); umriss = document.createElement('canvas') }
    if (blatt.width < n) { blatt.width = blatt.height = umriss.width = umriss.height = n }
    const b = blatt.getContext('2d'), k = umriss.getContext('2d'), N = blatt.width, h = gross / 2, mx = X(mitte[0]), my = Y(mitte[1])
    b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-over'; b.globalAlpha = 1; b.clearRect(0, 0, N, N); b.save()
    b.setTransform(d, 0, 0, d, n / 2, n / 2); b.rotate(winkel); malen(b, x => (x - mitte[0]) * u, y => -(y - mitte[1]) * u); b.restore()
    b.setTransform(1, 0, 0, 1, 0, 0)
    /* Schatten unten rechts, nur auf dem Gemalten */
    b.globalCompositeOperation = 'source-atop'; const g = b.createLinearGradient(n * 0.35, n * 0.3, n * 0.62, n * 0.7); g.addColorStop(0, 'rgba(255,255,255,.16)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(20,5,40,.3)'); b.fillStyle = g; b.fillRect(0, 0, n, n); b.globalCompositeOperation = 'source-over'
    const x = mx - h * u, y = my - h * u, s = gross * u
    if (kontur) {
      k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, N, N); k.drawImage(blatt, 0, 0, n, n, 0, 0, n, n); k.globalCompositeOperation = 'source-in'; k.fillStyle = Z.M.ink; k.fillRect(0, 0, n, n)
      const o = u * 0.034; for (let i = 0; i < 8; i++) c.drawImage(umriss, 0, 0, n, n, x + Math.cos(i * TAU / 8) * o, y + Math.sin(i * TAU / 8) * o, s, s)
    }
    c.drawImage(blatt, 0, 0, n, n, x, y, s, s)
  }

  function zeichnen(c, u, X, Y, J0, t, speed, L, F) {
    const M = Z.M, P = p => [X(p[0]), Y(p[1])], geist = L.skin === '#cfe6ff' || (L.head === 'none' && L.hair === 'glatze' && L.top === 'none' && !F)
    const J = F && F.C && F.mode !== 'pick' ? haltung(J0, F, t, Z.greif) : J0, { hip, sh, head, hl, hr, fl, fr } = J
    const tor = [sh[0] - hip[0], sh[1] - hip[1]], tl = Math.hypot(tor[0], tor[1]) || 1, up = [tor[0] / tl, tor[1] / tl], vor = [up[1], -up[0]], rueck = [-vor[0], -vor[1]]
    const kl = gelenk(hip, fl, 0.5, vor, 0.27), kr = gelenk(hip, fr, 0.5, vor, 0.27), beuge = h => (h[1] > sh[1] + 0.15 && (h[0] - sh[0]) * vor[0] + (h[1] - sh[1]) * vor[1] > (h === hr ? 0.06 : -0.04) ? vor : rueck), el = gelenk(sh, hl, 0.33, beuge(hl), 0.17), er = gelenk(sh, hr, 0.33, beuge(hr), 0.17)
    const S = (a, b, d, w0, w1, w2) => strich(P(a), P(b), P(d), w0 * u, w1 * u, w2 * u)
    const fuss = (k, f) => { const dx = f[0] - k[0], dy = f[1] - k[1], l = Math.hypot(dx, dy) || 1; let tx = -dy / l, ty = dx / l; if (tx * vor[0] + ty * vor[1] < 0) { tx = -tx; ty = -ty } return S([f[0] - tx * 0.03, f[1] - ty * 0.03 + 0.02], [f[0] + tx * 0.07, f[1] + ty * 0.05 + 0.02], [f[0] + tx * 0.17, f[1] + ty * 0.1 + 0.015], 0.085, 0.08, 0.045) }
    const beinH = S(hip, kr, fr, 0.165, 0.128, 0.082), fussH = fuss(kr, fr), armH = S(sh, er, hr, 0.115, 0.095, 0.066), beinV = S(hip, kl, fl, 0.178, 0.137, 0.087), fussV = fuss(kl, fl), armV = S(sh, el, hl, 0.125, 0.1, 0.07)
    const brust = [(hip[0] + sh[0]) / 2 + vor[0] * 0.03, (hip[1] + sh[1]) / 2 + vor[1] * 0.03], rumpf = S([hip[0], hip[1] - 0.01], brust, sh, 0.168, 0.178, 0.205), hals = S(sh, [(sh[0] + head[0]) / 2, (sh[1] + head[1]) / 2], head, 0.12, 0.09, 0.1)
    const [hx, hy] = P(head), r = u * 0.205, o = u * 0.034, rx = -u * 0.018, ry = -u * 0.012
    if (geist) {
      c.fillStyle = L.skin; c.globalAlpha *= 0.55
      for (const s of [beinH, fussH, armH, beinV, fussV, armV, rumpf]) mal(c, s, 0)
      c.beginPath(); c.arc(hx, hy, r, 0, TAU); c.fill(); return
    }
    /* Farben: Haut, Kleidung, jeweils mit Schattenton für die hinteren Glieder */
    const gold = L.skin === '#ffd34d', haut = L.skin === '#f4f7fb' ? Z.PAPIER : L.skin, rand = misch(haut, M.rim, 0.75), dunkel = f => misch(f, M.ink, 0.3)
    const anzug = L.top === 'anzug', voll = ['anzug', 'xmaspulli', 'gi', 'nikolaus'].includes(L.top), oben = L.top === 'none' ? null : L.top === 'gi' ? '#f4f7fb' : L.top === 'nikolaus' ? '#e0202e' : L.topC, ohneArm = L.top === 'tank'
    const hose = anzug ? L.topC : L.pants === 'none' ? null : L.pantsC, hb = anzug || L.pants === 'lang' ? 11 : 5, ab = voll ? 10 : 4, schuh = ['sneaker', 'stiefel'].includes(L.shoes)
    const dh = u * 0.022, db = u * 0.028, stoffAuf = (s, col, d, von, bis) => { c.fillStyle = misch(col, '#ffffff', 0.4); mal(c, s, d, 0, 0, von, bis); c.fillStyle = col; mal(c, s, d - u * 0.013, -rx, -ry, von, bis) }
    let hautF = haut
    if (gold) { const yt = hy - r, yb = Math.max(P(fl)[1], P(fr)[1]), m = Math.sin(t * 1.3 + hip[0] * 0.8) * 0.07, g = c.createLinearGradient(hx - u * 0.4, yt, hx + u * 0.4, yb); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.17 + m, '#ffd34d'); g.addColorStop(0.33 + m, '#a8740c'); g.addColorStop(0.47 + m, '#ffeb94'); g.addColorStop(0.62 + m, '#c08a0a'); g.addColorStop(0.8 + m, '#fff3b8'); g.addColorStop(1, '#8f6206'); hautF = g }
    const sp = (teil, mitte, gross, winkel = 0, kontur = !['stern', 'halo'].includes(L.head) || teil !== 'k') => aufkleber(c, u, X, Y, mitte, gross, winkel, kontur, (b, x, y) => ninjaBody(b, u, x, y, J, t, speed, L, F, teil)), mitteK = [(hip[0] + sh[0]) / 2, (hip[1] + sh[1]) / 2]
    if (['cape', 'schwert', 'zuckerstange', 'sack'].includes(L.extra)) sp('h', mitteK, 4.4)

    /* Kontur in Tusche unter allem */
    c.fillStyle = M.ink
    for (const s of [armH, fussH, fussV, hals]) mal(c, s, o); for (const s of [beinH, beinV]) mal(c, s, o + (hose ? dh : 0)); mal(c, rumpf, o + (oben ? db : 0)); if (oben && !ohneArm) mal(c, armH, o + dh, 0, 0, 0, ab)
    c.beginPath(); c.ellipse(hx, hy, r + o, r * 1.06 + o, 0, 0, TAU); c.fill()

    /* Kopfwinkel nur bei Überschlägen, sonst bleibt der Kopf aufrecht */
    const hw = Math.atan2(head[0] - sh[0], head[1] - sh[1]), kw = hw - clamp(hw, -0.5, 0.5), dreh = (a, b) => [head[0] + a * Math.cos(kw) + b * Math.sin(kw), head[1] - a * Math.sin(kw) + b * Math.cos(kw)]
    if (L.head === 'band') {
      const rot = L.headC, rotD = misch(rot, M.ink, 0.38), [ax, ay] = dreh(-0.17, 0.08)
      for (const [n, w, col, dy] of [['b', 0.1, rotD, -0.05], ['a', 0.125, rot, 0]]) {
        const q = stoff((F ? 'lauf' : 'bild') + Math.round(u) + n, ax, ay + dy, t, n === 'b' ? speed * 0.7 : speed), A = [], B = []
        q.forEach((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = i / (q.length - 1), ww = w * (0.45 + 0.75 * Math.sin(Math.min(1, k * 1.25) * Math.PI * 0.6)) / 2; A.push([p[0] - (b[1] - a[1]) / l * ww, p[1] + (b[0] - a[0]) / l * ww]); B.push([p[0] + (b[1] - a[1]) / l * ww, p[1] - (b[0] - a[0]) / l * ww]) })
        const e = q[q.length - 1], f = q[q.length - 2], kerb = [mix(e[0], f[0], 0.55), mix(e[1], f[1], 0.55)], weg = () => { c.beginPath(); for (const p of [...A, kerb, ...B]) c.lineTo(X(p[0]), Y(p[1])); c.closePath() }
        B.reverse(); c.fillStyle = col; c.strokeStyle = M.ink; c.lineWidth = o * 1.4; c.lineJoin = 'round'; weg(); c.stroke(); c.fill()
        if (n === 'a') { c.strokeStyle = misch(col, '#ffffff', 0.45); c.lineWidth = u * 0.018; c.beginPath(); A.slice(0, 7).forEach(p => c.lineTo(X(p[0]), Y(p[1]) + u * 0.02)); c.stroke() }
      }
    }
    /* hintere Glieder im Schatten */
    c.fillStyle = gold ? hautF : misch(haut, M.shade, 0.8); mal(c, armH, 0); mal(c, beinH, 0); mal(c, fussH, 0)
    if (hose) { c.fillStyle = dunkel(hose); mal(c, beinH, dh, 0, 0, 0, hb) } if (oben && !ohneArm) { c.fillStyle = dunkel(oben); mal(c, armH, dh, 0, 0, 0, ab) }
    const schuhe = (s, f) => { const st = L.shoes === 'stiefel', b = s === fussH ? beinH : beinV; c.fillStyle = M.ink; mal(c, s, o + u * 0.022); if (st) mal(c, b, o + u * 0.02, 0, 0, 9, 12); c.fillStyle = f; mal(c, s, u * 0.022); if (st) mal(c, b, u * 0.02, 0, 0, 9, 12); c.fillStyle = '#ffffff'; const q = s.L; c.lineWidth = u * 0.03; c.lineCap = 'round'; c.strokeStyle = '#f4f7fb'; c.beginPath(); q.forEach((p, i) => { const n = s.R[i], w = (p[2] / 2 + u * 0.008) * (n[1] < 0 ? -1 : 1); i ? c.lineTo(p[0] + n[0] * w, p[1] + n[1] * w) : c.moveTo(p[0] + n[0] * w, p[1] + n[1] * w) }); c.stroke(); c.lineCap = 'butt' }
    if (schuh) schuhe(fussH, dunkel(L.shoesC))
    /* Körper mit Lichtkante */
    const licht = s => { if (gold) { c.fillStyle = hautF; mal(c, s, 0); return } c.fillStyle = rand; mal(c, s, 0); c.fillStyle = haut; mal(c, s, -u * 0.012, -rx, -ry) }
    licht(rumpf); licht(hals); licht(beinV); licht(fussV)
    if (hose) { stoffAuf(beinV, hose, dh, 0, hb); stoffAuf(rumpf, hose, dh, 0, 2) }
    if (oben) { stoffAuf(rumpf, oben, db, 0, 12); if (['nikolaus', 'gi', 'xmaspulli', 'hawaii'].includes(L.top)) sp('t', mitteK, 1.8, 0, false) }
    if (schuh) schuhe(fussV, L.shoesC); else if (L.shoes !== 'none') sp('s', [(fl[0] + fr[0]) / 2, (fl[1] + fr[1]) / 2], Math.max(2.2, Math.abs(fl[0] - fr[0]) + 1.6, Math.abs(fl[1] - fr[1]) + 1.8), 0, L.shoes !== 'leucht')

    /* Kopf */
    if (['afro', 'dutt'].includes(L.hair)) sp('o', head, 1.6, kw)
    c.fillStyle = M.ink; c.beginPath(); c.arc(hx, hy, r + o * 0.6, 0, TAU); c.fill()
    c.fillStyle = gold ? hautF : rand; c.beginPath(); c.ellipse(hx, hy, r, r * 1.05, 0, 0, TAU); c.fill(); if (!gold) { c.fillStyle = haut; c.beginPath(); c.ellipse(hx - rx, hy - ry, r * 0.94, r * 0.99, 0, 0, TAU); c.fill() }
    c.save(); c.translate(hx, hy); c.rotate(kw)
    if (L.head === 'band') {
      c.save(); c.beginPath(); c.ellipse(0, 0, r + 0.5, r * 1.05 + 0.5, 0, 0, TAU); c.clip(); const g = c.createLinearGradient(-r, 0, r, 0); g.addColorStop(0, misch(L.headC, M.ink, 0.35)); g.addColorStop(0.45, L.headC); g.addColorStop(1, misch(L.headC, '#ffffff', 0.35)); c.fillStyle = g
      c.beginPath(); c.moveTo(-r * 1.2, -r * 0.62); c.quadraticCurveTo(0, -r * 0.46, r * 1.2, -r * 0.66); c.lineTo(r * 1.2, -r * 0.2); c.quadraticCurveTo(0, r * 0.02, -r * 1.2, -r * 0.16); c.fill(); c.restore()
    }
    /* Augen: blinzeln, schauen in Flugrichtung, beim Jubeln zugekniffen */
    const jubel = F && F.fin && F.fin.hit, bl = (t * 0.31 + 0.2) % 1 > 0.965 ? 0.15 : 1, blick = F && F.mode === 'air' ? clamp((F.vy || 0) / 9, -1, 1) * r * 0.09 : 0
    c.fillStyle = c.strokeStyle = M.ink
    for (const e of [0.3, 0.72]) { c.beginPath(); if (jubel) { c.lineWidth = r * 0.12; c.lineCap = 'round'; c.arc(r * e, r * 0.3, r * 0.13, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.lineCap = 'butt' } else { c.ellipse(r * e, r * 0.24 - blick, r * 0.09, r * 0.18 * bl, 0, 0, TAU); c.fill() } }
    if (jubel) { c.beginPath(); c.arc(r * 0.52, r * 0.5, r * 0.2, 0, Math.PI); c.fill() }
    c.restore()
    if (!['glatze', 'afro'].includes(L.hair) || !['band', 'none'].includes(L.head)) sp('k', head, 2.6, kw)
    if (L.head === 'maske') { c.fillStyle = M.ink; for (const e of [0.3, 0.68]) { c.beginPath(); c.arc(hx + r * e, hy - r * 0.08, r * 0.1, 0, TAU); c.fill() } }
    if (L.head === 'band') { const [ax, ay] = dreh(-0.17, 0.08); c.fillStyle = M.ink; c.beginPath(); c.arc(X(ax), Y(ay), u * 0.075, 0, TAU); c.fill(); c.fillStyle = L.headC; c.beginPath(); c.ellipse(X(ax), Y(ay), u * 0.048, u * 0.06, 0.3, 0, TAU); c.fill() }

    /* vorderer Arm */
    c.fillStyle = M.ink; mal(c, armV, o * 0.75); if (oben && !ohneArm) mal(c, armV, o * 0.75 + dh, 0, 0, 0, ab); licht(armV); if (oben && !ohneArm) { stoffAuf(armV, oben, dh, 0, ab); if (L.top === 'nikolaus') { c.fillStyle = '#f4f7fb'; mal(c, armV, dh * 1.7, 0, 0, 9, 10) } }
    if (L.extra === 'schal') sp('v', mitteK, 4.4); else if (['schnee', 'glitzer', 'lichter'].includes(L.extra) || gold) ninjaBody(c, u, X, Y, J, t, speed, L, F, 'v')
  }
  return { zeichnen }
})()
