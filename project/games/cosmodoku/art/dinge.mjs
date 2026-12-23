/* Gebautes und Leute: Module, Kuppeln, Schiffe, Figuren. Licht und Farben kommen von der Szene. */
import { F, P, S, K, E, R, G, Gr, lerp, mix, rnd, strich, kurve, eckig, beschnitten, kreisPfad, koernung, schein, verlauf, kreisverlauf, clamp } from './pinsel.mjs'

/* Hüllenfarben: hell, mittel, dunkel, kern (Kernschatten), saum (Lichtkante), wider (Widerschein von unten) */
export const HUELLE = { hell: '#fff1d2', mittel: '#e9cfa6', dunkel: '#a87a6a', kern: '#5d3f52', saum: '#fffaf0', wider: '#d9805a' }

/* Liegendes Modul (Röhre) mit gerundeten Enden, Spanten, Fenstern. o: huelle, fenster (Anzahl), streifen (Farbe), nieten */
export const modul = (seed, x, y, w, h, o = {}) => {
  const c = o.huelle || HUELLE, r = rnd(seed), q = o.rund == null ? h * .42 : o.rund, d = `M${F(x + q)} ${F(y)}H${F(x + w - q)}C${F(x + w + q * .1)} ${F(y)} ${F(x + w + q * .1)} ${F(y + h)} ${F(x + w - q)} ${F(y + h)}H${F(x + q)}C${F(x - q * .1)} ${F(y + h)} ${F(x - q * .1)} ${F(y)} ${F(x + q)} ${F(y)}Z`
  const in_ = [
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
  const r = rnd(seed), d = `M${F(x - rx)} ${F(y)}C${F(x - rx)} ${F(y - ry * 1.33)} ${F(x + rx)} ${F(y - ry * 1.33)} ${F(x + rx)} ${F(y)}Z`, g = o.glas || ['#0f4a52', '#1d7a78', '#7fd1b4', '#e9ffe0'], li = []
  li.push(R(x - rx, y - ry * 1.05, rx * 2, ry * 1.1, verlauf(x - rx, 0, x + rx, 0, [0, g[1]], [.55, g[0]], [1, mix(g[0], '#05131d', .5)])))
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
  return P(d, g[0]) + beschnitten(d, ...li, ...rib) + S(`M${F(x - rx)} ${F(y)}C${F(x - rx)} ${F(y - ry * 1.33)} ${F(x + rx * .2)} ${F(y - ry * 1.12)} ${F(x + rx * .45)} ${F(y - ry * .86)}`, o.saum || '#fff3cf', rx * .018)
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

/* Die Ares: Bug nach rechts, Länge etwa 420 Einheiten, Mitte 0,0. Schlanker Bug, rotierender Wohnring, Tanks, Radiatoren, Triebwerk. */
export const ares = (c = HUELLE, o = {}) => {
  const li = o.fensterlicht || ['#fff4c4', '#ffc65a', '#f08a3c'], out = []
  const ringH = (vorn) => {
    /* Wohnring: schräg gesehenes Rad um die Längsachse */
    const a = -28, b = 27, h = 92, d = vorn ? `M${a} ${-h}A${b} ${h} 0 0 0 ${a} ${h}L${a + 34} ${h}A${b} ${h} 0 0 1 ${a + 34} ${-h}Z` : `M${a} ${-h}A${b} ${h} 0 0 1 ${a} ${h}L${a + 34} ${h}A${b} ${h} 0 0 0 ${a + 34} ${-h}Z`
    if (!vorn) return P(d, c.kern) + beschnitten(d, R(a - 40, -h, 130, h * .5, c.dunkel))
    const w = []
    for (let i = -5; i <= 5; i++) {
      const t = i / 5.6, yy = t * h, xx = a - b * Math.sqrt(1 - t * t)
      w.push(R(xx + 9, yy - 4.2, 15 , 8.4 * Math.sqrt(1 - t * t * .7), i === -2 || i === 4 ? '#33304e' : li[1], 2.500), i === -2 || i === 4 ? '' : R(xx + 9, yy - 4.2, 15, 3, li[0], 1.500))
    }
    return P(d, c.mittel) + beschnitten(d, R(a - 40, -h, 130, h * .62, c.hell), R(a - 40, -h, 130, 9, c.saum), R(a - 40, h * .38, 130, h * .7, c.dunkel), R(a - 40, h * .72, 130, h, c.kern),
      koernung(31, 1100, [a - 32, -h * .4, 70, h * 1.3], (x, y) => clamp((y + h * .4) / (h * .9)), c.dunkel, [.5, 1.2], .9), S(`M${a} ${-h}A${b} ${h} 0 0 0 ${a} ${h}`, c.saum, 3)) + w.join('') + S(`M${a + 34} ${-h}A${b} ${h} 0 0 0 ${a + 34} ${h}`, c.kern, 1.6, { opacity: .6 })
  }
  /* Triebwerk */
  out.push(P('M-150 -20L-196 -40Q-206 0 -196 40L-150 20Z', c.dunkel), P('M-150 -20L-196 -40Q-201 -26 -202 -12L-150 -6Z', c.mittel), P('M-150 20L-196 40Q-199 30 -200 22L-150 10Z', c.kern), E(-196, 0, 9, 40, '#2a1c30'), E(-196, 0, 6, 31, '#ffb35a'), E(-196, 0, 3.500, 20, '#fff2c4'))
  /* Radiatoren */
  for (const y of [-1, 1]) for (let i = 0; i < 4; i++) {
    const x0 = -140 + i * 21, t = y < 0 ? [c.akzent || '#ff7a45', '#c23f36'] : ['#c23f36', '#7a2436']
    out.push(P(eckig([[x0, y * 12], [x0 + 15, y * 12], [x0 + 5, y * 74], [x0 - 10, y * 74]]), t[0]), P(eckig([[x0 + 9, y * 12], [x0 + 15, y * 12], [x0 + 5, y * 74], [x0 - 1, y * 74]]), t[1]), S(`M${x0 - 5} ${y * 45}L${x0 + 10} ${y * 45}`, '#ffd9a0', 1, { opacity: .5 }))
  }
  out.push(modul(5, -156, -16, 120, 32, { huelle: c, rund: 5, spanten: 6 }))
  /* Kugeltanks */
  for (const [x, y] of [[-66, -24], [-66, 24], [36, -22], [36, 22]]) {
    const d = kreisPfad(x, y, 21)
    out.push(P(d, c.mittel) + beschnitten(d, K(x - 6, y - 8, 17, c.hell), K(x + 12, y + 16, 21, c.dunkel, { opacity: .8 }), R(x - 21, y - 2, 42, 5, c.akzent || '#ff7a45'), koernung(7 + x, 260, [x - 21, y - 21, 42, 42], (a, b) => clamp((a - x + b - y + 12) / 40), c.kern, [.5, 1.1], .8)))
  }
  out.push(ringH(false), P(eckig([[-22, -86], [-14, -86], [-10, 86], [-18, 86]]), c.dunkel), modul(6, -46, -20, 116, 40, { huelle: c, rund: 6, spanten: 5 }), P(eckig([[-54, -2], [6, -4], [6, 4], [-54, 6]]), c.dunkel))
  /* Bug */
  const bug = 'M62 -30Q124 -34 168 -15Q196 -4 204 0Q196 6 168 16Q124 35 62 30Q54 0 62 -30Z'
  out.push(P(bug, c.mittel) + beschnitten(bug, P('M50 -40H210V-6Q130 -18 50 -10Z', c.hell), P('M50 40H210V2Q130 18 50 13Z', c.dunkel), P('M50 40H210V9Q140 26 50 24Z', c.kern), P('M168 -30H210V30H168Q176 0 168 -30Z', c.akzent || '#ff5a36'), P('M168 6H210V30H172Q175 16 168 6Z', '#a82c34'), R(78, -40, 4, 80, c.kern, 0, { opacity: .5 }),
    koernung(8, 1500, [56, -8, 150, 44], (x, y) => clamp((y + 8) / 30), c.dunkel, [.5, 1.2], .9), S('M64 -28Q124 -32 168 -13', c.saum, 3)))
  out.push(P('M128 -20Q152 -17 160 -9Q148 -4 128 -5Q124 -12 128 -20Z', '#2b3a5c'), P('M130 -18Q148 -16 154 -11Q142 -9 130 -11Z', '#ffd77a'))
  for (let i = 0; i < 3; i++) out.push(fenster(92 + i * 13, -4, 4, li))
  out.push(ringH(true), S('M100 -30L108 -58M108 -58l10 -4', c.mittel, 1.8), K(118, -62, 2.6, '#ff5a36'))
  return out.join('')
}
/* Abgasstrahl nach links ab x,y */
export const strahl = (x, y, l, b, cs = ['#c9342f', '#ff7a35', '#ffd66b', '#fffbe0']) => cs.map((c, i) => {
  const k = 1 - i * .2, q = l * (1 - i * .23)
  return P(kurve([[x, y - b * k / 2], [x - q * .3, y - b * k * .62], [x - q * .66, y - b * k * .3], [x - q, y + b * .04], [x - q * .7, y + b * k * .34], [x - q * .33, y + b * k * .6], [x, y + b * k / 2]], false) + 'Z', c, i ? null : { opacity: .85 })
}).join('')
