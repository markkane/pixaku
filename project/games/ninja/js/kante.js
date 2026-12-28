/* ================= Ninja Gewinner 2033: Rettung an der Kante =================
   Haltung, Anzeige und Eingabe. Die Regeln stehen in core.js (NINJA_KA, ninjaKanteTick).
   Mit jeder richtigen Bewegung kommt der Ninja ein Stück höher: zweite Hand, Unterarm und Brust, ein Bein, Knie, stehen. */

/* Gelenke je Stufe, gemessen von der Vorderkante der Plattform */
const NINJA_KA_POSE = [
  { hl: [0.1, 0.03], hr: [-0.78, -0.62], sh: [-0.3, -0.44], head: [-0.38, -0.23], hip: [-0.42, -1.04], fl: [-0.2, -1.9], fr: [-0.66, -1.84] },
  { hl: [0.16, 0.03], hr: [0.02, 0.03], sh: [-0.27, -0.38], head: [-0.27, -0.15], hip: [-0.36, -0.99], fl: [-0.14, -1.84], fr: [-0.52, -1.88] },
  { hl: [0.44, 0.05], hr: [0.12, 0.04], sh: [-0.08, 0.16], head: [0.02, 0.38], hip: [-0.3, -0.42], fl: [-0.12, -1.24], fr: [-0.5, -1.3] },
  { hl: [0.56, 0.05], hr: [0.26, 0.04], sh: [0.08, 0.34], head: [0.24, 0.52], hip: [-0.2, -0.16], fl: [0.36, 0.07], fr: [-0.42, -1.02] },
  { hl: [0.62, 0.3], hr: [0.2, 0.36], sh: [0.3, 0.86], head: [0.4, 1.08], hip: [0.14, 0.36], fl: [0.52, 0.02], fr: [-0.02, 0.05] },
  { hl: [0.62, 0.96], hr: [0.12, 0.94], sh: [0.36, 1.42], head: [0.38, 1.64], hip: [0.32, 0.84], fl: [0.46, 0], fr: [0.22, 0] },
]
function ninjaKantePose(S) {
  const p = S.kaP, v = S.kaE ? 4 + Math.min(1, (S.t - S.kaE) / NINJA_KA.AUF) : Math.min(4, S.kaV), i = Math.min(4, Math.floor(v)), f = v - i, q = f * f * (3 - 2 * f), A = NINJA_KA_POSE[i], B = NINJA_KA_POSE[i + 1], J = {}
  /* nach einem Fehler sackt er ab und verliert kurz eine Hand */
  const ab = S.kaS ? Math.exp(-(S.t - S.kaS) * 5) : 0, z = Math.sin(S.t * 9), zappel = Math.max(0, 1 - v / 3.4), tief = 0.16 * ab * Math.min(1, 4 - v)
  for (const k in A) J[k] = [p.x0 + A[k][0] + (B[k][0] - A[k][0]) * q, p.y + A[k][1] + (B[k][1] - A[k][1]) * q]
  for (const k of ['sh', 'head', 'hip', 'fl', 'fr']) if (!(k === 'fl' && v > 2.6)) J[k][1] -= tief
  J.fl[0] += v > 2.6 ? 0 : 0.2 * z * zappel; J.fl[1] += v > 2.6 ? 0 : 0.12 * Math.max(0, z) * zappel; J.fr[0] -= 0.22 * z * zappel; J.fr[1] += 0.12 * Math.max(0, -z) * zappel
  J.hip[0] += 0.05 * z * zappel; J.sh[1] += 0.015 * Math.sin(S.t * 23) * zappel
  if (v < 1) { J.hr[0] += 0.14 * Math.sin(S.t * 12) * (1 - v); J.hr[1] += 0.2 * Math.cos(S.t * 12) * (1 - v) }
  if (v >= 1 && v < 4) { J.hr[0] -= 0.4 * ab; J.hr[1] -= 0.35 * ab }
  return J
}

/* Laufband über dem Ninja: Der Pfeil kommt von rechts, bleibt in der Mitte stehen, wächst, und ein Ring zeigt die Zeit */
const NINJA_KA_WINKEL = { r: 0, u: -Math.PI / 2, l: Math.PI, d: Math.PI / 2 }
let ninjaKaTreffer = { t: -9, d: 'r', ok: true }
function ninjaKanteHud(c, u, W, H, S) {
  const K = NINJA_KA, cx = W / 2, cy = Math.max(u * 3.6, H * 0.3), r = Math.min(u * 1.05, W * 0.12), breit = Math.min(W * 0.46, u * 6), q = S.t - S.kaT, win = ninjaKanteWin(S)
  const pfeil = (x, y, d, gr, fuell, rand) => {
    c.save(); c.translate(x, y); c.scale(gr, gr); c.fillStyle = '#0a1020'; c.beginPath(); c.arc(0, 0, r * 1.08, 0, 7); c.fill(); c.fillStyle = fuell; c.beginPath(); c.arc(0, 0, r * 0.96, 0, 7); c.fill()
    c.rotate(NINJA_KA_WINKEL[d]); c.fillStyle = rand; c.beginPath(); c.moveTo(r * 0.68, 0); c.lineTo(r * 0.04, -r * 0.6); c.lineTo(r * 0.04, -r * 0.22); c.lineTo(-r * 0.62, -r * 0.22); c.lineTo(-r * 0.62, r * 0.22); c.lineTo(r * 0.04, r * 0.22); c.lineTo(r * 0.04, r * 0.6); c.closePath(); c.fill(); c.restore()
  }
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'
  c.fillStyle = 'rgba(6,12,24,.78)'; c.beginPath(); if (c.roundRect) c.roundRect(cx - breit, cy - r * 1.45, breit * 2, r * 2.9, r * 0.6); else c.rect(cx - breit, cy - r * 1.45, breit * 2, r * 2.9); c.fill()
  c.fillStyle = '#ffffff'; c.font = `800 ${Math.round(u * 0.58)}px Figtree, sans-serif`; c.lineWidth = u * 0.14; c.strokeStyle = 'rgba(6,12,24,.9)'; c.lineJoin = 'round'
  const text = S.kaE ? 'Geschafft!' : S.kaM ? 'Letzte Chance!' : ninjaDesk ? 'Festkrallen! Pfeiltasten!' : 'Festkrallen! Wischen!'; c.strokeText(text, cx, cy - r * 2.05); c.fillStyle = S.kaE ? '#7dffb0' : S.kaM ? '#ff9a7a' : '#ffd76a'; c.fillText(text, cx, cy - r * 2.05)
  /* Fortschritt: vier Punkte */
  for (let i = 0; i < K.N; i++) { c.fillStyle = '#0a1020'; c.beginPath(); c.arc(cx + (i - (K.N - 1) / 2) * u * 0.62, cy + r * 1.95, u * 0.24, 0, 7); c.fill(); c.fillStyle = i < S.kaI ? '#7dffb0' : 'rgba(255,255,255,.28)'; c.beginPath(); c.arc(cx + (i - (K.N - 1) / 2) * u * 0.62, cy + r * 1.95, u * 0.17, 0, 7); c.fill() }
  /* Zielring in der Mitte */
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = u * 0.07; c.beginPath(); c.arc(cx, cy, r * 1.16, 0, 7); c.stroke()
  /* der letzte Pfeil verschwindet grün nach oben oder rot nach unten */
  const n = (S.t - ninjaKaTreffer.t) / 0.3; if (n >= 0 && n < 1) { c.globalAlpha = 1 - n; pfeil(cx - breit * 0.55 * n, cy, ninjaKaTreffer.d, 1.1 + 0.3 * n, ninjaKaTreffer.ok ? '#7dffb0' : '#ff5a4e', '#0a1020'); c.globalAlpha = 1 }
  if (!S.kaE && q >= 0) {
    c.save(); c.beginPath(); c.rect(cx - breit, 0, breit * 2, H); c.clip()
    const e = Math.min(1, q / K.IN), s = 1 - Math.pow(1 - e, 3), da = Math.max(0, q - K.IN), g = da > 0 ? 1 + 0.3 * Math.min(1, da / 0.14) : 0.85 + 0.15 * s, rest = Math.max(0, 1 - da / win)
    pfeil(cx + breit * 1.1 * (1 - s), cy, S.kaD, g, rest < 0.35 ? '#ff9a4a' : '#ffc857', '#0a1020')
    if (da > 0) { c.strokeStyle = rest < 0.35 ? '#ff5a4e' : '#ffffff'; c.lineWidth = u * 0.13; c.lineCap = 'round'; c.beginPath(); c.arc(cx, cy, r * 1.52, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * rest); c.stroke() }
    c.restore()
  }
  c.restore()
}

/* Töne, Vibration und Worte dazu */
function ninjaKanteEvent(S, e) {
  if (e === 'kante') { ninjaKaTreffer.t = -9; $('#ninjaHint').textContent = ''; tone(180, 0.18, 'sawtooth', 0.06); tone(120, 0.25, 'sine', 0.07, 0.05); buzz(45) }
  else if (e === 'kaok') { ninjaKaTreffer = { t: S.t, d: S.kaL, ok: true }; tone(480 + S.kaI * 130, 0.09, 'triangle', 0.07); buzz(12) }
  else if (e === 'kamiss' || e === 'kafail') { ninjaKaTreffer = { t: S.t, d: S.kaL, ok: false }; sfx.bad(); buzz(35); if (e === 'kafail') ninjaWord(S, 'Abgerutscht!', '#ff7a6a') }
  else if (e === 'kanteok') { ninjaStat(st => { st.kante = (st.kante || 0) + 1 }); tone(523, 0.1, 'triangle', 0.07); tone(784, 0.1, 'triangle', 0.07, 0.08); tone(1047, 0.25, 'triangle', 0.07, 0.16); buzz(20); ninjaWord(S, 'Hochgerettet!', '#7dffb0') }
  else return false
  return true
}

/* Wischen: ein Strich je Berührung. Liegt der Finger beim Festkrallen schon auf, zählt der Weg ab dort. */
{
  const el = $('#ninja'), F = { x: 0, y: 0, an: false, k: null }, los = () => { F.an = false }
  const aktiv = () => !!ninjaS && !ninjaAuto && ninjaS.mode === 'kante' && !ninjaS.kaE
  el.addEventListener('pointerdown', e => { F.x = e.clientX; F.y = e.clientY; F.an = true; F.k = ninjaS && ninjaS.mode === 'kante' ? ninjaS.kaN0 : null })
  el.addEventListener('pointermove', e => {
    if (!F.an) return
    if (!aktiv()) { F.x = e.clientX; F.y = e.clientY; return }
    if (F.k === 'fertig') return
    const dx = e.clientX - F.x, dy = e.clientY - F.y
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 32) return
    F.k = 'fertig'; ninjaIn.wi = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : dy > 0 ? 'd' : 'u'
  })
  el.addEventListener('pointerup', los); el.addEventListener('pointercancel', los)
  addEventListener('keydown', e => { const m = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', a: 'l', d: 'r', w: 'u', s: 'd' }[e.key]; if (m && !e.repeat && !sheetOpen && aktiv()) ninjaIn.wi = m })
}
