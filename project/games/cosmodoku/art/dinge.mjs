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

/* Parabolantenne an einem Mast oder Fuß: Der Rücken der Schüssel sitzt über ein Gelenk am Punkt mx,my, die offene Seite schaut in Richtung w */
export const schuesselAn = (mx, my, r, w, c) => {
  const a = w * Math.PI / 180, X = Math.cos(a), Y = Math.sin(a), d = r * .56 + r * .22
  return S(`M${F(mx)} ${F(my)}L${F(mx + X * r * .4)} ${F(my + Y * r * .4)}`, c.kern, r * .2) + K(mx, my, r * .17, c.kern) + K(mx - r * .03, my - r * .04, r * .08, c.mittel) + schuessel(mx + X * d, my + Y * d, r, w, c)
}

/* Raumfahrer, Höhe 100, Füße bei 0,0, Dreiviertelansicht nach rechts. Das Skelett je Haltung: naher Arm, ferner Arm, nahes Bein, fernes Bein,
   jeweils Gelenk für Gelenk. Kopf mit Helm ist knapp ein Sechstel der Höhe, Ellenbogen auf Taillenhöhe, Knie auf halber Beinlänge.
   o.licht: Seite der Sonne im Bild (-1 links, 1 rechts), o.last: Gegenstand vor dem Körper, hinter der nahen Hand. */
const HALTUNG = {
  steht: { n: [[-9.5, -77], [-13.5, -63], [-10.5, -49]], f: [[8.5, -77], [13, -64], [11.5, -50]], a: [[-3.6, -49], [-5, -27], [-6.5, -5]], b: [[3.6, -49], [6.5, -28], [7, -5]] },
  geht: { n: [[-9, -77], [-16, -65], [-12, -52]], f: [[8.5, -77], [14, -64], [24, -57]], a: [[-2.5, -49], [6, -29], [6.5, -5]], b: [[2.5, -49], [1, -28], [-12, -11]] },
  zeigt: { n: [[-9.5, -77], [-17.5, -65], [-8, -55]], f: [[8.5, -77.5], [20.5, -80], [33, -86]], a: [[-3.6, -49], [-5.5, -27], [-7.5, -5]], b: [[3.6, -49], [7, -28], [8.5, -5]] },
  winkt: { n: [[-9.5, -77], [-13.5, -63], [-10.5, -49]], f: [[8.5, -77.5], [20, -80], [23, -94]], a: [[-3.6, -49], [-5, -27], [-6.5, -5]], b: [[3.6, -49], [6.5, -28], [7, -5]] },
  traegt: { n: [[-9, -77], [-7, -62], [8, -56]], f: [[8.5, -77], [15, -64], [25, -58]], a: [[-3.6, -49], [-5, -27], [-7.5, -5]], b: [[3.6, -49], [7.5, -28], [6.5, -5]] },
  schwebt: { n: [[-9.5, -77], [-20, -70], [-27, -58]], f: [[8.5, -77.5], [20, -73], [31, -80]], a: [[-3.6, -49], [2, -29], [-10, -13]], b: [[3.6, -49], [14, -36], [9, -16]] },
}
export const astronaut = (x, y, h, farbe, o = {}) => {
  const c = o.huelle || HUELLE, q = h / 100, f = o.flip ? -1 : 1, li = (o.licht || -1) * f, H = HALTUNG[o.pose || 'steht'], aus = [], tief = mix(farbe, '#1a1236', .42), hell = mix(farbe, '#ffffff', .4)
  /* Glied: runder Schlauch mit Lichtseite, Schattenseite und Faltenbalg am Gelenk. fern: liegt im Schatten des Körpers */
  const glied = (p, w, fern) => {
    const d = strich(p, w, { m: 5 }), [t0, t1, t2] = fern ? [mix(c.mittel, c.dunkel, .55), c.dunkel, c.mittel] : [c.mittel, mix(c.dunkel, c.mittel, .25), c.hell], sh = k => p.map(([a, b]) => [a + k, b - Math.abs(k) * .25])
    const [g, v, z] = [p[1], p[0], p[2]], ax = z[0] - v[0], ay = z[1] - v[1], l = Math.hypot(ax, ay), nx = -ay / l, ny = ax / l, b = w[Math.floor(w.length / 2)] * .52
    return P(d, t0) + beschnitten(d, P(strich(sh(li * w[1] * .34), w.map(v => v * .5)), t2), P(strich(sh(-li * w[1] * .4), w.map(v => v * .55)), t1),
      ...[-2.1, 0, 2.1].map(k => S(`M${F(g[0] - nx * b + ax / l * k)} ${F(g[1] - ny * b + ay / l * k)}Q${F(g[0] + ax / l * (k + 1.3))} ${F(g[1] + ay / l * (k + 1.3))} ${F(g[0] + nx * b + ax / l * k)} ${F(g[1] + ny * b + ay / l * k)}`, c.kern, .7, { opacity: .55 })))
  }
  const ring = (p, k, b, w, t) => {
    const [i, j] = k < .5 ? [p[0], p[1]] : [p[1], p[2]], u = k < .5 ? k * 2 : k * 2 - 1, X = lerp(i[0], j[0], u), Y = lerp(i[1], j[1], u), a = Math.atan2(j[1] - i[1], j[0] - i[0]) * 57.296
    return G(`translate(${F(X)} ${F(Y)}) rotate(${F(a)})`, R(-w / 2, -b / 2, w, b, t, 1))
  }
  const stiefel = (p, fern) => {
    const [k, a] = [p[1], p[2]], w = Math.max(-50, Math.min(50, (Math.atan2(a[1] - k[1], a[0] - k[0]) * 57.296 - 90) * .8)), t = fern ? c.dunkel : c.mittel
    return G(`translate(${F(a[0])} ${F(a[1])}) rotate(${F(w)})`, P('M-4.400 -4.500H4.200Q4.800 -.5 8.500 .4Q11.500 1.200 11.200 3.600H-4.800Q-5.400 0 -4.400 -4.500Z', t), fern ? '' : P('M-4.200 -4.500H.5Q.5 0 4 1.500Q-1 2.600 -4.900 2.500Q-5.200 -1 -4.200 -4.500Z', c.hell), P('M-5.200 3.200H11.300Q11.800 5 10.800 5.200H-4.800Q-5.600 5 -5.200 3.200Z', c.kern), R(-4.900, -5.600, 9.600, 2.300, fern ? tief : farbe, .8))
  }
  const hand = (p, fern, finger) => {
    const [e, k] = [p[1], p[2]], w = Math.atan2(k[1] - e[1], k[0] - e[0]) * 57.296, t = fern ? mix(c.kern, c.dunkel, .5) : c.kern
    return G(`translate(${F(k[0])} ${F(k[1])}) rotate(${F(w)})`, finger ? P('M1 -1.200L9 -1.500Q10.400 -.7 9 .3L1 1.600Z', t) : '', P('M-1 -2.900Q4 -3.600 5.600 -1.200Q6.200 1.600 4 2.800Q1 3.500 -1 2.900Z', t), P('M.8 -2.400Q2.400 -5.200 4.200 -4.200Q4.400 -2.600 2.800 -1.600Z', t), fern ? '' : P('M0 -2.300Q3.400 -2.900 4.700 -1.100Q2.500 -1.500 0 -1Z', mix(c.dunkel, c.mittel, .3)), R(-2.300, -3.600, 2.600, 7.200, fern ? tief : farbe, .8))
  }
  const arm = [8.4, 8, 7.2, 6.6, 6], bein = [10.4, 10, 8.6, 8.2, 7.4]
  /* ferne Seite */
  aus.push(glied(H.f, arm, true), hand(H.f, true, o.pose === 'zeigt'), glied(H.b, bein, true), stiefel(H.b, true))
  /* Lebenserhaltung auf dem Rücken */
  aus.push(P('M-19.500 -80Q-19.500 -84 -15.500 -84H-5V-50H-14.500Q-19 -50 -19.500 -55Z', c.kern), P('M-18.600 -79.500Q-18.600 -83.100 -15.200 -83.100H-9V-51H-14.200Q-18.200 -51 -18.600 -55Z', li < 0 ? c.mittel : c.dunkel), P('M-18.600 -74H-9V-60H-18.600Z', farbe), li < 0 ? P('M-18.600 -74H-16.200V-60H-18.600Z', hell) : '', S('M-17.500 -56.500h6M-17.500 -54.200h6', c.kern, .8))
  /* Becken und Rumpf: breite Schultern, schmale Taille */
  const rumpf = 'M-11.800 -77.500Q-9 -82.500 0 -82.500Q9 -82.500 11.200 -77.500Q12 -69 8.800 -58.500Q8.200 -54 8.800 -47.500Q4.500 -44.500 0 -44.700Q-5 -44.500 -9 -47.500Q-8.200 -54 -9 -58.500Q-12.400 -69 -11.800 -77.500Z'
  aus.push(P(rumpf, c.mittel), beschnitten(rumpf, P(li < 0 ? 'M-14 -84H-1Q-5 -72 -4.500 -60Q-4 -50 -5 -42H-14Z' : 'M14 -84H4Q7 -72 5 -60Q4 -50 5 -42H14Z', c.hell), P(li < 0 ? 'M14 -84H8Q9 -72 4.500 -60Q3.500 -50 4 -42H14Z' : 'M-14 -84H-7Q-9 -72 -5 -60Q-4 -50 -5 -42H-14Z', c.dunkel), R(-14, -57.500, 28, 3, c.kern), R(-14, -57.500, 28, 1, farbe), S('M-10 -80Q-5 -72 -5.500 -58M10 -80Q7.500 -72 7 -58', c.kern, .8, { opacity: .5 })))
  /* Brustgerät mit Schlauch */
  aus.push(S('M-9 -78Q-6 -66 1 -66.500', farbe, 1.500), P('M-1 -72.500H8.200Q9 -72.500 8.900 -71.600L8 -63.200Q7.900 -62.500 7.100 -62.500H0Q-.9 -62.500 -1 -63.400Z', c.kern), P('M.2 -71.300H7.400L7.200 -68.800H.2Z', '#7fe8d2'), K(1.700, -65.600, .9, '#ffd15a'), K(4.300, -65.600, .9, '#ff6a4d'), R(5.700, -66.300, 1.500, 1.500, c.hell, .3), P('M-.4 -46.800Q3 -45 8.800 -47.500L8.700 -49.500Q3 -47.300 -.4 -48.800Z', c.kern, { opacity: .35 }))
  /* nahes Bein mit Tasche und Streifen */
  aus.push(glied(H.a, bein), stiefel(H.a), ring(H.a, .22, 10.2, 1.8, farbe), ring(H.a, .74, 8.6, 1.200, c.kern))
  /* Helm: Schale, großes umlaufendes Visier mit gespiegeltem Horizont, Lampe */
  const vis = 'M-3.200 -96.200Q3 -99.600 7.400 -96Q10.600 -92.800 9.800 -88Q8.800 -83.700 3.600 -83.400Q-1.600 -83.400 -3.600 -86.400Q-5.400 -91.500 -3.200 -96.200Z', v = o.visier || '#f0a23a'
  aus.push(P('M-7.500 -83.600Q0 -79.600 8.200 -83.200L7.600 -80Q0 -77 -7 -80.200Z', c.kern), P('M-7.300 -82.600Q-3 -80.400 1 -80.400L.8 -79Q-3.500 -79 -6.900 -80.600Z', farbe), K(1, -90.500, 9.900, c.mittel), beschnitten(kreisPfad(1, -90.500, 9.900), K(li < 0 ? -3 : 5, -94, 9, c.hell), P('M-3 -102Q3.500 -101 7 -97.500L5.500 -96.500Q1 -99.500 -4.500 -99.600Z', farbe)),
    P(vis, mix(v, '#2a1030', .72)), beschnitten(vis, P('M-6 -100H12V-90.500Q4 -88 -6 -90Z', v), P('M-6 -100H12V-94.500Q3 -91.800 -6 -94Z', mix(v, '#fff6d8', .5)), P('M-6 -89.600Q3 -87.600 12 -90.200V-88.800Q3 -86.200 -6 -88.200Z', mix(v, '#ff5a3a', .5)), P(li < 0 ? 'M-2.200 -95.500Q.5 -98 3 -97.600Q.2 -94.500 -.2 -89.500Q-3.400 -91 -2.200 -95.500Z' : 'M8.800 -94.500Q7.400 -97 5 -97.500Q7.600 -93.500 7 -88.500Q10 -90.500 8.800 -94.500Z', '#ffffff', { opacity: .85 })),
    S(vis, c.kern, .9), P('M-8.600 -94.500H-4.800Q-4 -94.500 -4 -93.700V-89.300Q-4 -88.500 -4.800 -88.500H-8.600Q-9.400 -88.500 -9.400 -89.300V-93.700Q-9.400 -94.500 -8.600 -94.500Z', c.kern), R(-8.300, -93.400, 3.200, 3.800, farbe, .6), K(li < 0 ? -6.700 : -6.700, -96.600, 1.500, '#fff6d0'))
  if (o.last) aus.push(o.last)
  /* naher Arm mit Schulterkappe */
  const sch = H.n[0]
  aus.push(glied(H.n, arm), ring(H.n, .3, 8.200, 1.600, farbe), hand(H.n), K(sch[0] + .2, sch[1] + 1, 4.900, li < 0 ? c.hell : c.mittel), P(`M${F(sch[0] - 4.500)} ${F(sch[1] + 2.400)}A4.900 4.900 0 0 1 ${F(sch[0] + 3.600)} ${F(sch[1] - 2.500)}L${F(sch[0] + 2)} ${F(sch[1] - .7)}A3 3 0 0 0 ${F(sch[0] - 2.300)} ${F(sch[1] + 2)}Z`, farbe))
  return G(`translate(${F(x)} ${F(y)}) scale(${Math.round(q * f * 1000) / 1000} ${Math.round(q * 1000) / 1000})${o.dreh ? ` rotate(${o.dreh})` : ''}`, ...aus)
}

/* Lastenfahrzeug für den Mars: runde Glaskanzel vorn, Ladefläche hinten, vier mannshohe Räder an Schwingen. Bodenmitte bei 0,0, Bug nach rechts,
   etwa 190 lang. Die Kamera steht etwas höher und leicht vor dem Wagen, deshalb sieht man die Räder der fernen Seite versetzt dahinter. */
export const lastwagen = (c = HUELLE, o = {}) => {
  const ak = c.akzent || '#f2572f', aus = []
  const rad = (x, y, q, fern) => {
    const g = fern ? '#1d0d1f' : '#2c1529', o1 = []
    for (let i = 0; i < 20; i++) o1.push(G(`translate(${x} ${y}) rotate(${i * 18})`, R(q - 2.600, -2.300, 4.600, 4.600, fern ? '#160918' : '#231021', 1)))
    o1.push(K(x, y, q, g))
    if (fern) return o1.join('') + K(x, y, q * .56, '#3a2030')
    o1.push(K(x, y, q * .8, '#3d2036'), S(kurve(Array.from({ length: 9 }, (_, i) => [x + Math.cos(3.3 + i * .19) * q * .9, y + Math.sin(3.3 + i * .19) * q * .9])), '#ffb779', 2), K(x, y, q * .6, c.kern), K(x, y, q * .53, c.dunkel), P(kreisPfad(x - q * .06, y - q * .07, q * .46), c.mittel))
    /* Speichen aus gebogenem Blech wie bei echten Rovern */
    for (let i = 0; i < 6; i++) o1.push(G(`translate(${x} ${y}) rotate(${i * 60 + 12})`, P(`M${F(q * .16)} -2.200Q${F(q * .34)} -4.500 ${F(q * .5)} -1.500L${F(q * .5)} 2.500Q${F(q * .32)} 0 ${F(q * .16)} 1.800Z`, c.kern)))
    return o1.join('') + K(x, y, q * .19, ak) + K(x - 1, y - 1, q * .09, mix(ak, '#ffffff', .6))
  }
  /* ferne Räder, Rahmen, Schwingen */
  aus.push(rad(-42, -29, 20, true), rad(66, -29, 20, true), P('M-92 -46H58L52 -34H-88Z', c.kern), R(-92, -46, 148, 3, c.dunkel))
  /* Ladung: Druckfass, Kisten, Plane, Gurte */
  const fass = 'M-84 -52V-74Q-84 -80 -78 -80H-46Q-40 -80 -40 -74V-52Z'
  aus.push(P(fass, c.mittel), beschnitten(fass, R(-90, -82, 60, 10, c.hell), R(-90, -62, 60, 14, c.dunkel), R(-73, -82, 4, 34, ak), R(-54, -82, 4, 34, ak)))
  aus.push(R(-36, -70, 20, 18, '#2f8f8c', 1.5), R(-36, -70, 20, 5, '#7fd1c4', 1.5), R(-22, -70, 6, 18, '#1f5f68', 1), R(-34, -84, 16, 14, '#e9a63c', 1.5), R(-34, -84, 16, 4, '#ffdf94', 1.5), S('M-30 -84v32', c.kern, 1.200))
  aus.push(P('M-96 -54H-10V-44H-96Z', c.mittel), R(-96, -54, 86, 3, c.saum), R(-96, -47, 86, 3, c.dunkel), ...[-90, -72, -54, -36, -18].map(x => S(`M${x} -54v-7`, c.kern, 1.800)), S('M-96 -61H-12', c.kern, 1.600), R(-98, -52, 4, 6, '#ff5a3a', 1))
  /* Kabine */
  const kab = 'M-12 -42V-78Q-12 -88 -2 -88H26Q34 -88 34 -80V-42Z'
  aus.push(P(kab, c.mittel), beschnitten(kab, P('M-14 -90H22Q4 -84 2 -66V-40H-14Z', c.hell), R(-14, -56, 50, 16, c.dunkel), R(-14, -60, 50, 4.500, ak), koernung(5, 260, [4, -84, 30, 40], (x, y) => clamp((x - 2) / 34) * .7, c.dunkel, [.4, .9], .8)), P('M-5 -79H7Q9 -79 9 -77V-65H-5Z', '#2b3a5c'), P('M-4 -78H3L-4 -68Z', '#8fc0c4'), S('M13 -84V-44M-7 -62H11', c.kern, .9, { opacity: .5 }))
  /* Dachlast, Lichtbalken, Antenne */
  aus.push(R(-6, -92, 30, 4, c.kern, 1.500), ...[-3, 5, 13].map(x => R(x, -96, 6, 5, '#ffe9a8', 1.500)), S('M-9 -88V-116', c.kern, 1.300), K(-9, -117, 1.900, ak))
  /* Glaskanzel: Kugel in einer Fassung, innen Sitz, Steuerhorn und warmes Licht */
  const kx = 48, ky = -64, kr = 27, ku = kreisPfad(kx, ky, kr)
  aus.push(P(ku, '#173f5f'), beschnitten(ku, R(20, -92, 60, 60, verlauf(20, -92, 76, -40, [0, '#5aa9b8'], [.45, '#26667f'], [1, '#12304c'])), schein(50, -54, 24, '#ffd27a', .8), P('M32 -40V-60Q32 -66 37 -66Q41 -66 41 -61L43 -50H54V-40Z', '#1c1a38'), S('M62 -42L58 -56M54 -57l8 -1', '#1c1a38', 2.400), P(strich([[27, -58], [31, -76], [46, -87]], [0, 6, 0]), '#e4fff4', { opacity: .9 }), P(strich([[34, -58], [38, -70], [47, -78]], [0, 2.600, 0]), '#e4fff4', { opacity: .7 }), P(strich([[72, -50], [74, -64], [68, -76]], [0, 2.400, 0]), '#ffb779', { opacity: .7 })), S(`M${kx} ${ky - kr}Q${kx + 13} ${ky - 6} ${kx + 9} ${ky + 24}`, c.kern, 1.600), S(ku, c.mittel, 2.200), S(kurve(Array.from({ length: 9 }, (_, i) => [kx + Math.cos(3.5 + i * .16) * kr, ky + Math.sin(3.5 + i * .16) * kr])), c.saum, 2.400))
  aus.push(P('M20 -54Q48 -43 76 -56Q77 -44 68 -38H20Z', c.mittel), P('M20 -54Q48 -43 76 -56L75.500 -51Q48 -38 20 -49Z', c.hell), P('M20 -42H72L68 -36H20Z', c.dunkel), R(66, -50, 7, 6, c.kern, 2), R(67.500, -49, 6, 4, '#fff2bd', 1.500))
  /* Trittleiter und nahe Räder an Schwingen */
  aus.push(S('M2 -42V-20M10 -42V-20M2 -34H10M2 -26H10', c.kern, 1.500), ...[-58, 50].map(x => P(eckig([[x - 24, -44], [x + 18, -44], [x + 5, -20], [x - 5, -20]]), c.kern) + P(eckig([[x - 20, -43], [x - 8, -43], [x + 1, -22], [x - 4, -22]]), c.dunkel)), rad(-58, -22, 22), rad(50, -22, 22))
  return aus.join('')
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
/* Abgasstrahl der Ares als eigenes Bild, Wurzel an der Düse */
export const aresStrahl = (l, b) => strahl(-195, 0, l, b, undefined, SICHT)
/* Widerschein des Triebwerks. Licht fällt nur auf Flächen, die nach hinten zeigen: Düsenrand, Rückwände, hintere Kanten der Radiatoren,
   Rückseiten der Tanks und des Wohnrings. Bug und Außenhaut bleiben dunkel. */
export const aresGlut = () => {
  const k = SICHT, c = '#ff9a45', aus = [E(-196, 0, 40 * k, 40, 'none', { stroke: '#ffd08a', 'stroke-width': 3 }), P('M-156 -16H-176Q-168 -17 -156 -16Z', c)]
  for (const y of [-1, 1]) for (let i = 0; i < 4; i++) aus.push(R(-140 + i * 21, y < 0 ? -74 : 12, 3, 62, '#ffc27a', 0, { opacity: F(.95 - i * .2) }))
  for (const y of [-23, 23]) aus.push(P(strich(Array.from({ length: 7 }, (_, i) => [-74 + Math.cos(2.2 + i * .31) * 18.500, y + Math.sin(2.2 + i * .31) * 18.500]), [0, 4.500, 0]), '#ffb868'))
  const halb = (R0, r0, nah) => `M-24 ${-R0}A${F(k * R0)} ${R0} 0 0 ${nah} -24 ${R0}V${r0}A${F(k * r0)} ${r0} 0 0 ${1 - nah} -24 ${-r0}Z`
  aus.push(P(halb(92, 79, 0), c, { opacity: .55 }), P(halb(92, 79, 1), c, { opacity: .42 }))
  return aus.join('')
}
/* Abgasstrahl nach links ab x,y */
export const strahl = (x, y, l, b, cs = ['#c9342f', '#ff7a35', '#ffd66b', '#fffbe0'], sicht = 0) => cs.map((c, i) => {
  const k = 1 - i * .2, q = l * (1 - i * .23)
  return P(kurve([[x, y - b * k / 2], [x - q * .3, y - b * k * .62], [x - q * .66, y - b * k * .3], [x - q, y + b * .04], [x - q * .7, y + b * k * .34], [x - q * .33, y + b * k * .6], [x, y + b * k / 2]], false) + 'Z', c, i || sicht ? null : { opacity: .85 }) + (sicht ? E(x, y, b * k / 2 * sicht, b * k / 2, c) : '')
}).join('')
