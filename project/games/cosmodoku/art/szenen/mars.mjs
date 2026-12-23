/* Mars: Abenddämmerung über dem alten Flussbett. Auf dem Mars leuchtet der Himmel um die untergehende Sonne blau.
   Rechts steht die Staubwand, die Basis duckt sich ans Ufer, auf dem Hügel blinkt die Relaisstation. Draußen ist niemand. */
import * as Z from '../pinsel.mjs'
import * as D from '../dinge.mjs'
const { P, S, K, E, R, G, Gr, F, strich, kurve, huegel, koernung, schein, verlauf, berge, fels, wolke, sterne, schwung, rnd, lerp, weich, mix, eckig, beschnitten, fbm } = Z
const W = 1200, H = 800, SX = 318, SY = 352

/* Tafelberg: Plateau, Steilwand mit Rinnen, Schuttfächer */
const tafel = (seed, x0, x1, y, h, unten, c) => {
  const r = rnd(seed), T = [], n = Math.max(6, Math.round((x1 - x0) / 26))
  for (let i = 0; i <= n; i++) T.push([lerp(x0, x1, i / n), y + (r() - .5) * h * .12 + (i === 0 || i === n ? h * .08 : 0)])
  const fuss = h * .55, d = eckig([[x0 - h * 1.1, unten], [x0 - h * .3, y + fuss], ...T, [x1 + h * .28, y + fuss], [x1 + h * 1.15, unten]]), o = [], b = x1 - x0
  o.push(P(eckig([[x0 - h * .4, y + fuss], [x0, y - 4], [x0 + b * .2, y - 4], [x0 + b * .13, y + fuss], [x0 - h * .1, unten], [x0 - h * 1.2, unten]]), c.licht))
  for (let i = 0; i < n * 2.4; i++) {
    const a = lerp(x0, x1, r()), l = h * (.2 + r() * .4), hell = r() < clamp01(.75 - (a - x0) / b)
    o.push(P(eckig([[a, y - 3], [a + 3 + r() * 9, y - 3], [a + 2 + r() * 6, y + l], [a - 1, y + l * .8]]), hell ? c.licht : c.tief, { opacity: F(.45 + r() * .5) }))
  }
  for (const k of [.2, .36]) o.push(P(strich(T.map(([a, q]) => [a, q + h * k + (r() - .5) * 3]), [2, h * .04, h * .03, 2], { m: 1 }), c.tief, { opacity: .5 }))
  for (let i = 0; i < n * 1.6; i++) {
    const a = lerp(x0 - h * .2, x1 + h * .2, r()), v = (a - (x0 + x1) / 2) / b
    o.push(P(strich([[a, y + fuss], [a + v * h * .5, y + fuss + (unten - y - fuss) * .5], [a + v * h * 1.4, unten]], [0, 2 + r() * 5, 0], { m: 2 }), r() < .5 ? c.licht : c.tief, { opacity: .5 }))
  }
  o.push(koernung(seed, Math.round(b * h / 34), [x0 - h, y, b + 2 * h, unten - y], (a, q) => weich(x0 + b * .2, x1, a) * .7, c.tief, [.5, 1.4], .8))
  return P(d, c.grund) + beschnitten(d, ...o, R(x0 - 2 * h, y, b + 4 * h, unten - y, verlauf(0, y + h * .3, 0, unten, [0, c.dunst, 0], [1, c.dunst, .75]))) + S(kurve(T), c.saum, 1.8, { opacity: .9 })
}
const clamp01 = v => Math.max(0, Math.min(1, v))

/* Schlagschatten: Die Sonne steht tief hinter der Szene, Schatten laufen von ihrem Fußpunkt weg auf den Betrachter zu */
const schatten = (a, b, y, k = 1.35, op = .5) => {
  const p = (x, f) => [SX + (x - SX) * f, 466 + (y - 466) * f]
  return P(eckig([p(a, 1), p(b, 1), p(lerp(a, b, .88), k), p(lerp(a, b, .12), k)]), '#3c1530', { opacity: op })
}

export default ({ ebene }) => {
  /* Himmel */
  const dicht = (x, y) => (1 - weich(120, 330, y)) * (1 - weich(520, 1000, x) * .8)
  ebene('static', 8, '',
    R(0, 0, W, H, verlauf(0, 0, 0, 470, [0, '#0d1f3a'], [.22, '#17405b'], [.45, '#3d7f8c'], [.66, '#a9c6ab'], [.82, '#f3d5a0'], [1, '#f7a668'])),
    schein(SX, SY, 560, '#8fd4f2', .75), schein(SX, SY, 300, '#d9f4ff', .85),
    /* Dunstschleier: breite, trockene Pinselbahnen */
    schwung(11, [[-60, 238], [260, 208], [600, 236], [1260, 170]], [40, 110, 90, 60], ['#245c70', '#4c8f98', '#7fb7ae', '#2d6a7b'], { n: 26, a: .5, hauch: .15 }),
    schwung(12, [[-60, 330], [300, 302], [700, 330], [1260, 300]], [30, 70, 70, 50], ['#e9dfb4', '#bfe3e2', '#f8c98d', '#f4a86a'], { n: 30, a: .65, hauch: .2 }),
    koernung(13, 2600, [0, 0, W, 330], (x, y) => .55 * (1 - y / 330), '#0b1830', [.5, 1.5], .55),
  )
  ebene('tw1', 8, '', sterne(21, [0, -20, W, 340], { n: 90, dichte: dicht, staub: 1300 }))
  ebene('tw2', 8, '', sterne(22, [0, -20, W, 340], { n: 90, dichte: dicht }))
  ebene('glow', 10, `${SX}_${SY}`, schein(SX, SY, 150, '#f2fcff', .9), K(SX, SY, 25, '#ffffff'),
    /* Phobos als kleine Sichel */
    P('M842 118a17 14 0 1 0 14 24a20 17 0 0 1 -14 -24Z', '#f3e3c0'))

  /* Tafelberge, nach vorn dunkler */
  ebene('static', 24, '',
    /* Die Sonne steht rechts von diesem Berg, also gespiegelt zeichnen */
    G('translate(276 0) scale(-1 1)', tafel(31, 40, 236, 356, 74, 470, { grund: '#b5685d', licht: '#f0a878', tief: '#8d4a55', dunst: '#f3b98a', saum: '#ffe3b4' })),
    tafel(32, 420, 640, 338, 92, 480, { grund: '#a65a58', licht: '#ee9d70', tief: '#7f414f', dunst: '#f0ab7c', saum: '#ffdca8' }),
    tafel(33, 712, 800, 368, 60, 476, { grund: '#a9605a', licht: '#ea9a6e', tief: '#83444f', dunst: '#eaa277', saum: '#ffdca8' }),
  )
  /* Staubwand: drei Reihen Ballen, Licht von der Sonne links */
  const wand = (seed, x0, x1, y, q, toene, steig) => {
    const r = rnd(seed), B = []
    for (let x = x0; x < x1; x += q * .8) {
      const t = (x - x0) / (x1 - x0), h = y - steig * weich(0, .7, t) + (r() - .5) * q * .9, g = q * (.5 + .7 * weich(0, .35, t))
      B.push([x, h, g * (.75 + r() * .6)])
      for (let k = h + g; k < 540; k += g * 1.05) B.push([x + (r() - .5) * g, k, g * (.7 + r() * .5)])
    }
    return wolke(seed, B, toene, { licht: [-.8, -.5], kinder: 3 })
  }
  ebene('drift', 34, '10', wand(41, 730, 1440, 350, 60, ['#6b3350', '#a14f55', '#d07a58', '#f0ab72', '#fbd59b'], 270))
  ebene('drift', 42, '20', wand(42, 770, 1440, 420, 46, ['#5a2745', '#8b3b4c', '#bf5a45', '#e58a52', '#f7b975'], 200),
    koernung(43, 5200, [760, 100, 560, 400], (x, y) => weich(860, 1240, x) * weich(160, 420, y) * .6, '#4a1f3a', [.5, 1.3], .55),
    koernung(44, 1800, [700, 40, 560, 380], (x, y) => .7 * weich(.55, .8, fbm(x / 70, y / 60, 4)) * (1 - weich(900, 1200, x)), '#ffe9c0', [.5, 1.2], .7))
  ebene('drift', 50, '34', wand(45, 860, 1460, 462, 36, ['#43203b', '#6f2d42', '#a04440', '#cf6a43', '#ee9a5c'], 110),
    R(560, 330, 700, 190, verlauf(0, 330, 0, 500, [0, '#e08a55', 0], [1, '#e58a55', .9])),
    schwung(46, [[1300, 400], [1050, 432], [820, 452], [560, 456]], [70, 56, 30, 6], ['#d9774a', '#f0a565', '#b9543f', '#f8cf92'], { n: 26, a: .55, hauch: .15, start: .3 }))

  /* Ebene mit Flussbett */
  const c = { ...D.HUELLE }
  const boden = huegel([[-20, 470], [180, 458], [420, 470], [700, 462], [960, 474], [1220, 466]], 820)
  /* Mäander als Leitlinie, die Terrassen sind Pinselstriche abnehmender Breite darauf */
  const lauf = [[540, 472], [660, 475], [762, 488], [770, 514], [680, 538], [596, 566], [640, 606], [790, 632], [906, 680], [980, 760], [1010, 860]], bett = (v, dy = 0) => strich(lauf.map(([x, y]) => [x, y + dy]), [2, 7, 15, 24, 36, 56, 84, 118, 168, 240, 300].map(b => b * v), { m: 5 })
  ebene('static', 100, '',
    P(boden, verlauf(0, 460, 0, 800, [0, '#e58a55'], [.18, '#cf6440'], [.5, '#a23f38'], [1, '#5f2439'])),
    beschnitten(boden,
      schein(SX, 470, 420, '#ffd59a', .7, 60),
      /* Dünen */
      ...[[60, 505, 330, '#f2a766'], [640, 494, 300, '#efa062'], [900, 520, 360, '#d9774b'], [-40, 560, 420, '#c8593e'], [820, 590, 420, '#b84a3b'], [-60, 640, 380, '#a83f39']].map(([x, y, l, q], i) => P(strich([[x, y], [x + l * .35, y - 11], [x + l * .7, y + 5], [x + l, y - 2]], [0, 12 + i * 2, 8, 0]), q, { opacity: .7 })),
      /* Trockenes Flussbett: Uferkante im Licht, Steilufer im Schatten, Terrassen, Grund mit alten Fließlinien */
      P(bett(1.12, -2), '#ffbf7c'), P(bett(1.08, 1), '#5d2238'), P(bett(.94, 9), '#a5423c'), P(bett(.92, 7), '#7e2f3b'), P(bett(.7, 12), '#c4603f'), P(bett(.68, 14), '#93383c'), P(bett(.44, 18), verlauf(0, 480, 0, 820, [0, '#b9563e'], [.5, '#742b3a'], [1, '#451a35'])),
      ...[-.3, -.12, .06, .22].map((v, i) => P(strich(lauf.slice(1 + i % 2).map(([x, y], k) => [x + v * (20 + k * 22), y + 16 + v * k * 3]), [0, 2, 3, 6, 4, 0], { m: 4 }), ['#dc7a4d', '#4d1c36', '#c25f45', '#dc7a4d'][i], { opacity: .7 })),
      koernung(51, 11000, [0, 470, W, 330], (x, y) => (.15 + .75 * weich(560, 800, y)) * weich(.3, .75, fbm(x / 120, y / 40, 9)), '#3c1631', [.5, 1.25], .6),
      koernung(52, 2600, [0, 466, W, 220], (x, y) => .7 * (1 - weich(470, 660, y)) * weich(.45, .7, fbm(x / 80, y / 18, 3)), '#ffd49a', [.5, 1.2], .8)),
    /* Hügel mit Relaisstation */
    ...(() => {
      const h = huegel([[812, 504], [886, 484], [950, 446], [1010, 428], [1070, 440], [1140, 474], [1250, 492]], 512)
      return [P(h, '#8a3a3f'), beschnitten(h, P('M780 520C880 500 930 440 1012 424C1000 452 960 470 950 512Z', '#d9734a'), P(strich([[870, 490], [950, 452], [1010, 430]], [0, 6, 0]), '#ffbf7c'), P(strich([[960, 508], [1000, 470], [1016, 436]], [0, 9, 0]), '#b1503f'), P(strich([[1050, 500], [1050, 470], [1030, 440]], [0, 7, 0]), '#a3463f'), koernung(53, 1200, [960, 428, 260, 90], (x, y) => .8 * weich(980, 1100, x), '#4a1c38', [.5, 1.2], .8), R(780, 452, 480, 62, verlauf(0, 456, 0, 511, [0, '#d56c43', 0], [.9, '#d56c43', 1])))]
    })(),
    D.mast(1004, 430, 66, 17, '#4a2038', '#f7b47a'), D.schuessel(996, 402, 12, -150, c), R(1014, 414, 34, 17, c.mittel, 4), R(1014, 414, 34, 6, c.hell, 3), R(1014, 426, 34, 5, c.kern, 2), D.fenster(1026, 421, 3), D.fenster(1038, 421, 3))

  /* Die Basis */
  const bx = 176, by = 560
  ebene('static', 100, '',
    P(kurve([[168, 572], [150, 600], [176, 626], [290, 638], [410, 628], [452, 602], [430, 572]]) + 'Z', '#3c1530', { opacity: .5 }), schatten(404, 722, by + 11, 1.32), schatten(634, 646, by + 11, 1.9, .4),
    schein(300, by + 6, 240, '#ffd06b', .5, 34),
    D.modul(61, 466, by - 82, 150, 44, { huelle: c, fenster: 4, spanten: 4, streifen: '#2f8f8c' }),
    R(520, by - 40, 14, 12, c.kern), R(560, by - 40, 14, 12, c.kern),
    D.kuppel(62, 296, by + 4, 128, 118, { fuss: 10 }),
    /* Sockel: Kreis, leicht von oben gesehen */
    P('M160 564Q296 586 432 564L434 573Q296 599 158 573Z', c.dunkel), P('M160 564Q296 586 432 564V568Q296 590 160 568Z', c.hell), P('M159 570Q296 594 433 570L434 573Q296 599 158 573Z', c.kern),
    D.modul(63, 402, by - 50, 262, 64, { huelle: c, fenster: 6, streifen: '#f2572f', spanten: 5 }),
    /* Schleuse */
    D.modul(64, 652, by - 38, 72, 50, { huelle: c, rund: 9, spanten: 2 }), R(676, by - 24, 26, 34, c.kern, 5), R(679, by - 21, 20, 29, '#ffc65a', 4), R(679, by - 21, 20, 11, '#fff2bd', 4), schein(689, by + 12, 54, '#ffc65a', .7, 13),
    ...[430, 520, 620].map(x => P(`M${x} ${by + 8}l-7 12h22l-6 -12Z`, c.kern)),
    /* Tanks und Mast */
    ...[438, 464].map((x, i) => P(`M${x} ${by - 48}v-34a12 12 0 0 1 24 0v34Z`, c.mittel) + P(`M${x} ${by - 48}v-34a12 12 0 0 1 10 -12v46Z`, c.hell) + P(`M${x + 17} ${by - 48}v-44a12 12 0 0 1 7 10v34Z`, c.dunkel) + R(x, by - 76, 24, 4, i ? '#2f8f8c' : '#f2572f')),
    D.mast(640, by - 48, 128, 20, '#532338', '#ffc890'), D.schuessel(618, by - 96, 21, -128, { ...c, akzent: '#f2572f' }),
    S(`M664 ${by - 40}q30 -50 86 -30`, '#532338', 2, { opacity: .7 }),
    /* angewehter Sand */
    P(strich([[140, by + 16], [290, by + 7], [470, by + 18], [640, by + 12], [790, by + 24]], [0, 13, 17, 12, 0]), '#d9714a'), P(strich([[170, by + 12], [260, by + 5], [360, by + 11]], [0, 5, 0]), '#ffc58a'), P(strich([[560, by + 13], [640, by + 6], [720, by + 14]], [0, 5, 0]), '#ffb779'))
  /* Rover und Solarfeld */
  const pan = (x, y, s) => G(`translate(${x} ${y}) scale(${s})`, S('M0 0V24M34 0V24', '#4a2038', 3), P('M-18 4L-4 -16H60L48 4Z', '#173f5f'), P('M-18 4L-4 -16H18L6 4Z', '#4f9bb0'), S('M-11 -6H54M6 4L18 -16M27 4L38 -16', '#bfe8dd', 1.2, { opacity: .7 }), P('M-18 4H48L47 7H-19Z', '#ffcf94'), P(strich([[4, 2], [26, -4], [46, 3]], [0, 8, 0], { m: 2 }), '#e08a55'))
  ebene('static', 100, '', ...[[196, 634, .82], [268, 646, .92], [118, 650, .95]].flatMap(q => [schatten(q[0] - 16 * q[2], q[0] + 48 * q[2], q[1] + 24 * q[2], 1.16, .4), pan(...q)]),
    G('translate(770 556)', P(eckig([[-14, 32], [74, 32], [150, 58], [70, 58]]), '#35122c', { opacity: .5 }), P('M-14 24V6q0 -5 5 -6l14 -3L16 -20q2 -5 8 -5h26q6 0 9 6l7 17q9 2 9 9v17Z', c.mittel), P('M-14 12V6q0 -5 5 -6l14 -3L16 -20q2 -5 8 -5h18L36 0L30 12Z', c.hell), P('M-14 17H75V24H-14Z', c.kern), P('M20 -18q1 -3 5 -3h11V-3H11Z', '#2b3a5c'), P('M22 -17q1 -2 3 -2h6L22 -5H14Z', '#8fc0c4'), P('M41 -21h8q4 0 6 4l6 14H41Z', '#1c2740'), R(-14, 9, 89, 3.5, '#f2572f'),
      ...[0, 30, 60].map(x => K(x, 25, 10.5, '#2a1428') + K(x, 25, 4.5, c.dunkel) + S(`M${x - 8} 19A10 10 0 0 1 ${x + 2} 15`, '#ffb779', 1.6)), P(strich([[-20, 32], [20, 27], [80, 33]], [0, 7, 0], { m: 2 }), '#d06a48')))
  ebene('blink', 100, '1', schein(1004, 362, 26, '#ff5a3a', .9), K(1004, 362, 3.6, '#fff0dc'))
  ebene('blink', 100, '3.4', schein(640, by - 178, 30, '#ff5a3a', .9), K(640, by - 178, 4, '#fff0dc'))
  ebene('staub', 105, '0_330_1200_330_#ffcf9a_70')
  /* Dunkler Vordergrund mit Lichtkanten */
  ebene('static', 128, '',
    P(huegel([[-160, 700], [40, 706], [250, 760], [460, 790], [720, 802], [960, 772], [1360, 724]], 960), '#2a0f29'),
    P(strich([[-140, 698], [40, 704], [250, 758], [440, 789]], [0, 5, 4, 0]), '#d9643f'), P(strich([[800, 797], [960, 770], [1180, 742], [1360, 722]], [0, 4, 4, 0]), '#8f3340'),
    fels(71, [[-170, 560], [-90, 596], [-30, 566], [34, 622], [66, 610], [120, 690], [190, 716], [236, 762], [330, 800]], 960, { grund: '#2a0f2d', tief: '#12061a', licht: '#ff9a5c', linie: '#a83c40', seite: 1 }),
    fels(72, [[880, 806], [960, 768], [1010, 762], [1062, 700], [1100, 706], [1150, 634], [1190, 650], [1240, 590], [1370, 560]], 960, { grund: '#2a0f2d', tief: '#12061a', licht: '#ff9a5c', linie: '#a83c40' }),
    koernung(77, 2600, [-150, 700, 1500, 240], (x, y) => .5 * fbm(x / 50, y / 30, 5), '#e0774a', [.4, 1.1], .3))
}
