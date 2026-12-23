/* Gebautes und Leute: Module, Kuppeln, Schiffe, Figuren. Licht und Farben kommen von der Szene. */
import { F, P, S, K, E, R, G, Gr, lerp, mix, rnd, strich, kurve, eckig, beschnitten, kreisPfad, koernung, schein, verlauf, kreisverlauf, clamp } from './pinsel.mjs'

/* Hüllenfarben: hell, mittel, dunkel, kern (Kernschatten), saum (Lichtkante), wider (Widerschein von unten) */
export const HUELLE = { hell: '#fff1d2', mittel: '#e9cfa6', dunkel: '#a87a6a', kern: '#5d3f52', saum: '#fffaf0', wider: '#d9805a' }

/* Liegendes Modul (Röhre) mit gerundeten Enden, Spanten, Fenstern. o: huelle, fenster (Anzahl), streifen (Farbe), nieten */
/* o.vonUnten: Die Sonne steht unter dem Modul */
export const modul = (seed, x, y, w, h, o = {}) => {
  const c = o.huelle || HUELLE, r = rnd(seed), q = o.rund == null ? h * .42 : o.rund, d = `M${F(x + q)} ${F(y)}H${F(x + w - q)}C${F(x + w + q * .1)} ${F(y)} ${F(x + w + q * .1)} ${F(y + h)} ${F(x + w - q)} ${F(y + h)}H${F(x + q)}C${F(x - q * .1)} ${F(y + h)} ${F(x - q * .1)} ${F(y)} ${F(x + q)} ${F(y)}Z`
  let in_ = [
    R(x - 4, y, w + 8, h, c.mittel), R(x - 4, y, w + 8, h * .3, c.hell), R(x - 4, y + h * .07, w + 8, h * .07, c.saum, 0, { opacity: .75 }),
    R(x - 4, y + h * .62, w + 8, h * .4, c.dunkel), R(x - 4, y + h * .8, w + 8, h * .2, c.kern), R(x - 4, y + h * .93, w + 8, h * .08, c.wider, 0, { opacity: .8 }),
    koernung(seed, Math.round(w * h / 9), [x, y + h * .34, w, h * .5], (a, b) => clamp((b - y - h * .34) / (h * .34)) ** 1.6 * .8, c.dunkel, [.4, h * .012 + .45], .9),
    koernung(seed + 1, Math.round(w * h / 14), [x, y + h * .58, w, h * .3], (a, b) => clamp((b - y - h * .58) / (h * .26)) * .8, c.kern, [.4, h * .012 + .45], .9),
  ]
  const sp = o.spanten == null ? Math.round(w / (h * 1.1)) : o.spanten
  for (let i = 1; i < sp; i++) {
    const a = x + w * i / sp + (r() - .5) * h * .1
    in_.push(R(a, y, h * .035, h, c.kern, 0, { opacity: .4 }), R(a + h * .035, y, h * .03, h * .6, c.saum, 0, { opacity: .5 }))
  }
  if (o.vonUnten) in_ = [G(`translate(0 ${F(2 * y + h)}) scale(1 -1)`, ...in_)]
  if (o.streifen) in_.push(R(x - 4, y + h * .66, w + 8, h * .09, o.streifen), R(x - 4, y + h * .66, w + 8, h * .025, mix(o.streifen, '#ffffff', .4)))
  /* Klappen, Kratzer, kleine Beschriftungen */
  for (let i = 0; i < Math.round(w / h * 1.4); i++) {
    const a = x + h * .4 + r() * (w - h * .8), b = y + h * (.1 + r() * .12)
    in_.push(R(a, b, h * (.08 + r() * .16), h * .07, c.dunkel, 1, { opacity: .45 }))
  }
  const f = []
  if (o.fenster) for (let i = 0; i < o.fenster; i++) f.push(fenster(x + (o.fvon || h * .75) + (w - (o.fvon || h * .75) * 2) * (o.fenster === 1 ? .5 : i / (o.fenster - 1)), y + h * .43, h * (o.fg || .13), o.licht, r() < (o.aus || .15)))
  return P(d, c.mittel) + beschnitten(d, ...in_) + f.join('')
}
/* Bullauge: Fassung, warmes Licht, manchmal eine Silhouette */
export const fenster = (x, y, r, l = ['#fff4c4', '#ffc65a', '#f08a3c'], aus) => {
  const d = kreisPfad(x, y, r)
  return K(x, y, r * 1.34, '#3a2838') + S(`M${F(x - r * 1.2)} ${F(y - r * .5)}A${F(r * 1.3)} ${F(r * 1.3)} 0 0 1 ${F(x + r * .3)} ${F(y - r * 1.27)}`, '#fff6e0', r * .16, { opacity: .9 }) +
    (aus ? P(d, '#27304a') + beschnitten(d, P(eckig([[x - r, y + r * .2], [x + r * .2, y - r], [x + r * .7, y - r], [x - r, y + r * .8]]), '#5d6f97', { opacity: .7 }))
      : P(d, l[1]) + beschnitten(d, K(x - r * .25, y - r * .3, r * .85, l[0]), R(x - r, y + r * .38, 2 * r, r, l[2], 0, { opacity: .75 })))
}
/* Glaskuppel mit Pflanzen, Rippen und Spiegelung */
export const kuppel = (seed, x, y, rx, ry, o = {}) => {
  const r = rnd(seed), d = `M${F(x - rx)} ${F(y)}C${F(x - rx)} ${F(y - ry * 1.33)} ${F(x + rx)} ${F(y - ry * 1.33)} ${F(x + rx)} ${F(y)}${o.fuss ? `Q${F(x)} ${F(y + 2 * o.fuss)} ${F(x - rx)} ${F(y)}` : ''}Z`, g = o.glas || ['#0f4a52', '#1d7a78', '#7fd1b4', '#e9ffe0'], li = []
  li.push(R(x - rx, y - ry * 1.05, rx * 2, ry * 1.1 + (o.fuss || 0), verlauf(x - rx, 0, x + rx, 0, [0, g[1]], [.55, g[0]], [1, mix(g[0], '#05131d', .5)])))
  li.push(schein(x - rx * .05, y - ry * .1, rx * .95, o.licht || '#ffe28a', .95, ry * .95))
  /* Pflanzen: hintere Reihe dunkel, vordere hell, Blätter als Pinselstriche */
  const gr = o.gruen || [['#0e4a3c', '#15604a'], ['#1f7d4f', '#2f9a55'], ['#58bd5c', '#a4de6c']]
  gr.forEach((cs, k) => {
    const n = 8 - k
    for (let i = 0; i < n; i++) {
      const bx = x - rx * .84 + (i + .3 + r() * .5) / n * rx * 1.68, hh = ry * lerp(.74, .36, k / 2) * (.65 + r() * .5) * Math.sqrt(Math.max(.1, 1 - ((bx - x) / rx) ** 2)), bl = 5 + Math.floor(r() * 4)
      for (let j = 0; j < bl; j++) {
        const t = (j / (bl - 1) - .5) * 2.1 + (r() - .5) * .3, l = hh * (.65 + r() * .5)
        li.push(P(strich([[bx, y + 2], [bx + Math.sin(t) * l * .35, y - l * .62], [bx + Math.sin(t) * l * .85, y - Math.cos(t) * l * .95]], [1, rx * .055, rx * .05, 0], { m: 2 }), cs[j % 2]))
      }
      if (k === 2 && r() < .6) li.push(K(bx, y - hh * .5, rx * .022, '#ff6a4d'))
    }
  })
  li.push(koernung(seed, Math.round(rx * ry / 7), [x, y - ry, rx, ry], (a, b) => clamp((a - x) / rx) ** 1.3, g[0], [.5, 1.3], .85))
  const rib = []
  for (const k of [-.62, -.22, .22, .62]) rib.push(S(`M${F(x + rx * k * 1.18)} ${F(y)}C${F(x + rx * k * 1.2)} ${F(y - ry * .7)} ${F(x + rx * k * .55)} ${F(y - ry)} ${F(x)} ${F(y - ry)}`, '#0b2c36', rx * .016, { opacity: .85 }), S(`M${F(x + rx * k * 1.18 - 1.2)} ${F(y)}C${F(x + rx * k * 1.2 - 1.2)} ${F(y - ry * .7)} ${F(x + rx * k * .55 - 1)} ${F(y - ry)} ${F(x - 1)} ${F(y - ry)}`, g[3], rx * .007, { opacity: .7 }))
  rib.push(S(`M${F(x - rx * .9)} ${F(y - ry * .5)}C${F(x - rx * .4)} ${F(y - ry * .4)} ${F(x + rx * .4)} ${F(y - ry * .4)} ${F(x + rx * .9)} ${F(y - ry * .5)}`, '#0b2c36', rx * .014, { opacity: .8 }))
  /* Spiegelungen: zwei Pinselschwünge links oben */
  rib.push(P(strich([[x - rx * .84, y - ry * .32], [x - rx * .68, y - ry * .66], [x - rx * .34, y - ry * .9]], [0, rx * .1, rx * .07, 0]), g[3], { opacity: .85 }))
  rib.push(P(strich([[x - rx * .72, y - ry * .22], [x - rx * .6, y - ry * .5], [x - rx * .4, y - ry * .7]], [0, rx * .035, 0]), g[3], { opacity: .7 }))
  return P(d, g[0]) + beschnitten(d, ...li, ...rib) + S(kurve(Array.from({ length: 12 }, (_, i) => {
    const t = i / 11 * .74, m = 1 - t, f = m ** 3 + 3 * m * m * t, h = 3 * m * t
    return [x - rx * f + rx * (1 - f), y - ry * 1.33 * h]
  })), o.saum || '#fff3cf', rx * .018)
}
/* Gittermast */
export const mast = (x, y, h, b, c, l) => {
  const o = [S(`M${F(x - b / 2)} ${F(y)}L${F(x)} ${F(y - h)}L${F(x + b / 2)} ${F(y)}`, c, Math.max(1.4, b * .1))], n = Math.round(h / (b * .8))
  for (let i = 0; i < n; i++) {
    const a = i / n, e = (i + 1) / n, p = t => b / 2 * (1 - t)
    o.push(S(`M${F(x - p(a))} ${F(y - h * a)}L${F(x + p(e))} ${F(y - h * e)}M${F(x + p(a))} ${F(y - h * a)}L${F(x - p(e))} ${F(y - h * e)}`, c, Math.max(.9, b * .05)))
  }
  if (l) o.push(S(`M${F(x - b / 2 - .8)} ${F(y)}L${F(x - .8)} ${F(y - h)}`, l, Math.max(.8, b * .04)))
  return o.join('')
}
/* Parabolantenne, blickt in Richtung w (Grad, 0 = rechts, -90 = oben) */
export const schuessel = (x, y, r, w, c) => G(`translate(${F(x)} ${F(y)}) rotate(${F(w)})`,
  P(`M0 ${F(-r)}C${F(-r * .75)} ${F(-r * .62)} ${F(-r * .75)} ${F(r * .62)} 0 ${F(r)}Z`, c.dunkel), P(`M0 ${F(-r)}C${F(-r * .5)} ${F(-r * .8)} ${F(-r * .72)} ${F(-r * .1)} ${F(-r * .5)} ${F(r * .3)}L0 ${F(r * .1)}Z`, c.mittel, { opacity: .7 }),
  E(0, 0, r * .24, r, c.hell), E(r * .03, r * .06, r * .19, r * .9, c.mittel), E(r * .07, r * .2, r * .13, r * .68, c.dunkel, { opacity: .55 }),
  S(`M0 ${F(-r * .7)}L${F(r * .62)} 0L0 ${F(r * .7)}`, c.kern, r * .05), K(r * .62, 0, r * .09, c.akzent || '#ff6b3d'))

/* Figur im Raumanzug, Höhe 100, Füße bei 0,0, Blick nach rechts. pose: steht, geht, zeigt, traegt, schwebt */
export const astronaut = (x, y, h, farbe, o = {}) => {
  const c = o.huelle || HUELLE, s = h / 100, f = o.flip ? -1 : 1, p = o.pose || 'steht', B = {
    steht: [[[-6, -45], [-8, -22], [-9, -3]], [[5, -45], [7, -22], [8, -3]], [[-13, -70], [-18, -56], [-13, -43]], [[12, -70], [18, -57], [15, -43]]],
    geht: [[[-5, -45], [-13, -25], [-21, -7]], [[5, -45], [13, -26], [10, -3]], [[-12, -70], [-20, -57], [-14, -44]], [[12, -70], [21, -60], [27, -50]]],
    zeigt: [[[-6, -45], [-8, -22], [-9, -3]], [[5, -45], [8, -22], [9, -3]], [[-13, -70], [-19, -57], [-13, -44]], [[11, -70], [25, -78], [38, -88]]],
    traegt: [[[-6, -45], [-10, -23], [-13, -4]], [[5, -45], [9, -23], [6, -3]], [[-11, -69], [-4, -55], [12, -53]], [[12, -69], [18, -57], [24, -53]]],
    schwebt: [[[-5, -45], [-15, -30], [-28, -24]], [[5, -45], [2, -25], [-10, -12]], [[-12, -70], [-26, -74], [-36, -66]], [[11, -70], [26, -68], [38, -76]]],
  }[p]
  const glied = (q, w, a, b) => S(kurve(q), a, w) + S(kurve(q.map(([i, j]) => [i - w * .16, j - w * .08])), b, w * .5)
  const stiefel = ([i, j], a) => P(`M${i - 6} ${j - 4}h11q7 2 7 7.500h-18.500Z`, a)
  return G(`translate(${F(x)} ${F(y)}) scale(${Math.round(s * f * 1000) / 1000} ${Math.round(s * 1000) / 1000})${o.dreh ? ` rotate(${o.dreh})` : ''}`,
    glied(B[2], 10, c.dunkel, c.mittel), stiefel(B[0][2], c.kern), glied(B[0], 12, c.dunkel, c.mittel),
    /* Rucksack */
    P('M-24 -76q0 -6 6 -6h10v36h-10q-6 0 -6 -6Z', c.kern), P('M-23 -76q0 -5 5 -5h4v33h-3q-6 0 -6 -5Z', farbe), S('M-22 -70h7', '#fff', 1.4, { opacity: .7 }),
    /* Rumpf */
    P('M-13 -77Q0 -83 13 -77Q16 -60 11 -43Q0 -38 -11 -43Q-16 -60 -13 -77Z', c.mittel), P('M-13 -77Q-5 -81 1 -80Q-4 -60 -5 -41Q-9 -42 -11 -43Q-16 -60 -13 -77Z', c.hell), P('M7 -78Q12 -78 13 -77Q16 -60 11 -43Q6 -41 2 -41Q10 -58 7 -78Z', c.dunkel),
    R(1, -68, 9, 8, c.kern, 1.5), K(3.6, -65.6, 1.2, '#7fe0c0'), K(7, -65.6, 1.2, '#ff7a4d'), S('M-11 -50Q0 -46 11 -50', farbe, 3.4),
    stiefel(B[1][2], c.kern), glied(B[1], 12.5, c.mittel, c.hell),
    /* Helm */
    K(1, -91, 13.500, c.mittel), P('M-12 -94A13.500 13.500 0 0 1 9 -101.800Q-4 -96 -9 -81.500A13.500 13.500 0 0 1 -12 -94Z', c.hell), E(5.500, -90.500, 9.200, 8.600, c.kern), E(6, -90.500, 8, 7.400, o.visier || '#f0a23a'), P('M-1 -93Q3 -99 9 -97.500Q4 -95 2 -89Q-2 -90 -1 -93Z', '#fff4cf'), P('M13.500 -89Q12 -83.500 5 -83.300Q11 -86 13.500 -89Z', '#8a3d2c', { opacity: .7 }),
    glied(B[3], 10.500, c.mittel, c.hell), K(B[3][2][0], B[3][2][1], 5.2, farbe), K(B[2][2][0], B[2][2][1], 4.8, mix(farbe, '#301a2c', .35)),
    o.last || '')
}
/* Mensch ohne Anzug, Höhe 100, Blick nach rechts */
export const mensch = (x, y, h, o = {}) => {
  const s = h / 100, f = o.flip ? -1 : 1, hs = o.haut || ['#f0b48c', '#c97f62'], ho = o.hose || ['#3b3a5e', '#26243f'], ja = o.jacke || ['#e8553a', '#a8322f'], ha = o.haar || '#3a1f28', p = o.pose || 'steht'
  const arm = { steht: [[9, -74], [13, -60], [10, -46]], winkt: [[9, -75], [22, -88], [20, -106]], zeigt: [[9, -75], [24, -82], [37, -90]], gemeinsam: [[9, -74], [18, -66], [26, -72]] }[p]
  return G(`translate(${F(x)} ${F(y)}) scale(${Math.round(s * f * 1000) / 1000} ${Math.round(s * 1000) / 1000})`,
    S(kurve([[-8, -74], [-13, -60], [-9, -46]]), ja[1], 8), S('M-4 -46L-6 -4', ho[1], 9.500), S('M4 -46L6 -4', ho[0], 9.500), P('M-10.500 0q-1 -5 4 -5h4q4 1 5 5Z', '#1c1526'), P('M2 0q-1 -5 4 -5h4q4 1 5 5Z', '#2a2036'),
    P('M-11 -78Q0 -84 11 -78Q14 -62 10 -44H-10Q-14 -62 -11 -78Z', ja[0]), P('M4 -81Q10 -80 11 -78Q14 -62 10 -44H1Q9 -60 4 -81Z', ja[1]), S('M-9 -76Q-12 -62 -9 -47', o.saum || '#ffd9a0', 1.8),
    R(-3.500, -86, 7, 8, hs[1]), E(.500, -92, 8, 9, hs[0]), P('M3 -84Q9 -87 8.500 -93Q10 -84 3 -83Z', hs[1]),
    o.lang ? P('M-9 -92Q-10 -104 1 -103Q11 -102 8 -93Q4 -99 -2 -98Q-4 -88 -7 -76Q-14 -78 -9 -92Z', ha) : P('M-8.500 -91Q-10 -103 1 -102.500Q11 -102 8.500 -93Q5 -98 -3 -97Q-5 -92 -6 -88Z', ha),
    S(kurve(arm), ja[0], 8), K(arm[2][0], arm[2][1], 4, hs[0]))
}

/* Die Ares: Bug nach rechts, Länge etwa 420 Einheiten, Mitte 0,0. Die Kamera schaut leicht von hinten, alle Kreise um die Längsachse
   sind deshalb Ellipsen mit demselben Verhältnis SICHT. Man sieht ins Triebwerk und auf die Rückseite des Wohnrings, die nahe Hälfte jedes
   Kreises wölbt sich zum Bug hin. o.strahl: [Länge, Breite] des Abgasstrahls, der aus der Düse auf den Betrachter zu kommt. */
const SICHT = .26
export const ares = (c = HUELLE, o = {}) => {
  const li = o.fensterlicht || ['#fff4c4', '#ffc65a', '#f08a3c'], ak = c.akzent || '#ff7a45', out = [], k = SICHT
  /* Bogen eines Kreises um die Achse: nah = Hälfte zum Betrachter, ab = von oben nach unten */
  const bog = (x, R0, nah, ab = true) => `A${F(k * R0)} ${F(R0)} 0 0 ${nah === ab ? 1 : 0} ${F(x)} ${F(ab ? R0 : -R0)}`
  const rohr = (seed, x0, x1, R0, spanten) => {
    const d = `M${x0} ${-R0}H${x1}${bog(x1, R0, true)}H${x0}${bog(x0, R0, false, false)}Z`, w = x1 - x0 + 40, q = rnd(seed), in_ = [
      R(x0 - 20, -R0, w, R0 * .66, c.hell), R(x0 - 20, -R0 * .86, w, R0 * .14, c.saum, 0, { opacity: .75 }), R(x0 - 20, R0 * .26, w, R0, c.dunkel), R(x0 - 20, R0 * .62, w, R0, c.kern), R(x0 - 20, R0 * .86, w, R0, c.wider, 0, { opacity: .8 }),
      koernung(seed, Math.round(w * R0 / 4), [x0 - 10, -R0 * .3, w, R0 * 1.1], (a, b) => clamp((b + R0 * .3) / (R0 * .8)) ** 1.6 * .8, c.dunkel, [.4, .9], .9)]
    for (let i = 1; i < spanten; i++) {
      const a = x0 + (x1 - x0) * i / spanten
      in_.push(S(`M${F(a)} ${-R0}${bog(a, R0, true)}`, c.kern, 1.4, { opacity: .55 }), S(`M${F(a + 1.4)} ${-R0}${bog(a + 1.4, R0, true)}`, c.saum, .8, { opacity: .5 }))
      if (q() < .7) in_.push(R(a + 5 + R0 * k * .7, -R0 * .66, 7, 3, c.dunkel, 1, { opacity: .5 }))
    }
    /* Rückwand */
    return P(d, c.mittel) + beschnitten(d, ...in_) + E(x0, 0, R0 * k, R0, c.dunkel) + beschnitten(kreisPfad(x0, 0, R0 * k, R0), R(x0 - 20, -R0, 40, R0 * .8, c.mittel), R(x0 - 20, R0 * .5, 40, R0, c.kern))
  }
  const tank = (x, y) => {
    const d = kreisPfad(x, y, 21)
    return P(d, c.mittel) + beschnitten(d, K(x - 6, y - 8, 17, c.hell), K(x + 12, y + 16, 21, c.dunkel, { opacity: .8 }), R(x - 21, y - 2, 42, 5, ak), koernung(107 + x + y, 260, [x - 21, y - 21, 42, 42], (a, b) => clamp((a - x + b - y + 12) / 40), c.kern, [.5, 1.1], .8))
  }
  /* Bug: Drehkörper, Farbgrenzen folgen den Kreisen */
  const bug = `M62 -30Q124 -34 168 -15Q196 -4 204 0Q196 6 168 15Q124 34 62 30${bog(62, 30, false, false)}Z`
  out.push(S('M100 -30L108 -58M108 -58l10 -4', c.mittel, 1.8), K(118, -62, 2.6, '#ff5a36'),
    P(bug, c.mittel) + beschnitten(bug, P('M40 -40H210V-6Q130 -18 40 -10Z', c.hell), P('M40 40H210V2Q130 18 40 13Z', c.dunkel), P('M40 40H210V9Q140 26 40 24Z', c.kern), P(`M168 -16${bog(168, 16, true)}H210V-16Z`, '#ff5a36'), P('M168 5H210V30H166Q173 14 172 5Z', '#a82c34'), S(`M78 -31${bog(78, 31, true)}`, c.kern, 3, { opacity: .5 }),
      koernung(8, 1500, [56, -8, 150, 44], (x, y) => clamp((y + 8) / 30), c.dunkel, [.5, 1.2], .9), S('M64 -28Q124 -32 168 -13', c.saum, 3)),
    P('M130 -21Q150 -18 161 -10Q148 -5 134 -6Q133 -14 130 -21Z', '#2b3a5c'), P('M134 -18Q149 -16 155 -11Q144 -9 136 -10Z', '#ffd77a'), ...[0, 1, 2].map(i => fenster(98 + i * 13, -4, 4, li)))
  /* Wohnring: x0 bis x1, außen RA, innen RI */
  const x0 = -24, x1 = 12, RA = 92, RI = 79, halb = nah => `M${x0} ${-RA}${bog(x0, RA, nah)}V${RI}${bog(x0, RI, nah, false)}Z`, lichtauf = (x, w) => [R(x, -RA, w, RA * 1.5, c.hell), R(x, -RA, w, 9, c.saum), R(x, RA * .36, w, RA, c.dunkel), R(x, RA * .72, w, RA, c.kern)]
  /* ferne Hälfte: Innenwand, dann Rückseite */
  const innen = `M${x0} ${-RI}${bog(x0, RI, false)}H${x1}${bog(x1, RI, false, false)}Z`
  out.push(P(innen, c.kern) + beschnitten(innen, R(-60, RI * .3, 90, RI, c.dunkel, 0, { opacity: .7 })), P(halb(false), c.mittel) + beschnitten(halb(false), R(-60, -RA, 60, RA * .9, c.mittel), R(-60, RA * .2, 60, RA, c.dunkel), R(-60, RA * .7, 60, RA, c.kern)))
  /* Speichen nach oben und unten, Rumpf, nahe Speiche */
  const m = (x0 + x1) / 2
  out.push(tank(40, -22), tank(40, 22), R(m - 4, -RI - 3, 8, RI * 2 + 6, c.dunkel), R(m - 4, -RI - 3, 3, RI + 3, c.hell), rohr(6, -58, 72, 20, 6), P(eckig([[m + 20 * k, -3], [m + RI * k, -4], [m + RI * k, 5], [m + 20 * k, 4]]), c.kern), R(m + 20 * k, -3, (RI - 20) * k, 3, c.mittel))
  /* hinterer Rumpf, Radiatoren, Tanks */
  for (const y of [-1, 1]) for (let i = 0; i < 4; i++) {
    const x = -140 + i * 21, t = y < 0 ? [ak, '#c23f36'] : ['#c23f36', '#7a2436']
    out.push(P(eckig([[x, y * 12], [x + 15, y * 12], [x + 15, y * 74], [x, y * 74]]), t[0]), R(x + 9, y < 0 ? -74 : 12, 6, 62, t[1]), S(`M${x} ${y * 45}h15`, '#ffd9a0', 1, { opacity: .5 }))
  }
  out.push(tank(-74, -23), tank(-74, 23), rohr(5, -156, -46, 16, 6))
  /* nahe Hälfte des Rings: Außenwand mit Fenstern, Rückseite */
  const aussen = `M${x0} ${-RA}H${x1}${bog(x1, RA, true)}H${x0}${bog(x0, RA, true, false)}Z`
  out.push(P(aussen, c.mittel) + beschnitten(aussen, ...lichtauf(x0, 80), koernung(31, 1300, [x0, -RA * .4, 70, RA * 1.3], (x, y) => clamp((y + RA * .4) / (RA * .9)), c.dunkel, [.5, 1.2], .9)))
  for (let i = -5; i <= 5; i++) {
    const t = i / 6, w = Math.sqrt(1 - t * t), x = x0 + 11 + k * RA * w, h = 9 * w, y = t * RA, aus = i === -2 || i === 4
    out.push(R(x, y - h / 2, 15, h, aus ? '#33304e' : li[1], 2.5), aus ? '' : R(x, y - h / 2, 15, h * .36, li[0], 1.5))
  }
  out.push(P(halb(true), c.mittel) + beschnitten(halb(true), R(x0, -RA, 40, RA * .9, c.saum), R(x0, -RA * .1, 40, RA, c.mittel), R(x0, RA * .45, 40, RA, c.dunkel)), S(`M${x0} ${-RA}${bog(x0, RA, true)}`, c.kern, 1, { opacity: .5 }), S(`M${x1} ${-RA}${bog(x1, RA, true)}`, c.kern, 1.6, { opacity: .6 }))
  /* Triebwerk: Glocke, Öffnung zum Betrachter, daraus der Strahl */
  const glocke = `M-152 -15Q-172 -20 -196 -40${bog(-196, 40, true)}Q-172 20 -152 15${bog(-152, 15, false, false)}Z`
  out.push(P(glocke, c.dunkel) + beschnitten(glocke, P('M-150 -20L-200 -42V-14L-150 -6Z', c.mittel), P('M-150 8L-200 16V44H-150Z', c.kern)), E(-196, 0, 40 * k, 40, '#2a1c30'), E(-196, 0, 34 * k, 34, '#c9562f'), E(-195, 0, 29 * k, 30, '#ffb35a'))
  if (o.strahl) out.push(strahl(-195, 0, o.strahl[0], o.strahl[1], undefined, k))
  return out.join('')
}
/* Abgasstrahl nach links ab x,y */
export const strahl = (x, y, l, b, cs = ['#c9342f', '#ff7a35', '#ffd66b', '#fffbe0'], sicht = 0) => cs.map((c, i) => {
  const k = 1 - i * .2, q = l * (1 - i * .23)
  return P(kurve([[x, y - b * k / 2], [x - q * .3, y - b * k * .62], [x - q * .66, y - b * k * .3], [x - q, y + b * .04], [x - q * .7, y + b * k * .34], [x - q * .33, y + b * k * .6], [x, y + b * k / 2]], false) + 'Z', c, i || sicht ? null : { opacity: .85 }) + (sicht ? E(x, y, b * k / 2 * sicht, b * k / 2, c) : '')
}).join('')
