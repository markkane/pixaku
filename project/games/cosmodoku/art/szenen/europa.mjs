/* Europa: Eisbohrstation Thera unter einem riesigen Jupiter. Keine Luft, minus hundertneunzig Grad. Rostrote Risse ziehen durch das Eis,
   aus einer Spalte leuchtet das Meer. Beim Bohren steigt Eisnebel auf, in der Ferne steht eine Wasserfontäne. */
import * as Z from '../pinsel.mjs'
import * as D from '../dinge.mjs'
const { P, S, K, E, R, G, F, strich, kurve, huegel, koernung, schein, verlauf, kreisverlauf, sterne, schwung, berge, gasplanet, eisnadel, eckig, beschnitten, weich, fbm, rnd, lerp, clamp, wolke, kreisPfad, funkel } = Z
const W = 1200, H = 800
const C = { hell: '#fff3e0', mittel: '#d5d2de', dunkel: '#7d86ad', kern: '#2a3163', saum: '#ffffff', wider: '#49b4d8' }
const EIS = { saum: '#ffffff', licht: '#f4fdff', hell: '#bfeaf8', grund: '#69b7de', dunkel: '#3569a8', tief: '#1a2f6b' }

export default ({ ebene }) => {
  ebene('static', 6, '',
    R(0, 0, W, H, verlauf(0, 0, 200, 560, [0, '#070818'], [.55, '#0e1638'], [1, '#1a2f63'])),
    schwung(11, [[-80, 60], [220, 190], [520, 150], [900, -60]], [130, 200, 180, 120], ['#0d1236', '#1f2a6b', '#3f3f94', '#1d4f86', '#0d1a44'], { n: 40, a: .6, hauch: .14, mitte: true }),
    koernung(12, 5200, [0, 0, 760, 420], (x, y) => Math.exp(-(((y - 165 + 60 * Math.cos(x / 230)) / 80) ** 2)) * weich(.35, .72, fbm(x / 70, y / 50, 5)), '#dfe8ff', [.35, .9], .85))
  ebene('tw1', 6, '', sterne(21, [0, -20, W, 500], { n: 120, staub: 1300 }))
  ebene('tw2', 6, '', sterne(22, [0, -20, W, 500], { n: 120 }))
  /* Jupiter mit Rotem Fleck, davor Io mit ihrem Schatten */
  const JX = 838, JY = 236, JR = 292
  ebene('static', 16, '', schein(JX - 40, JY - 20, JR * 1.6, '#f0a468', .34),
    gasplanet(5, JX, JY, JR, {
      grund: '#f3dcb8', roll: 12, kipp: 6, licht: [-.86, -.42], weit: .66, schatten: '#120c2c', wirr: 1.15, saum: '#fff6e0', wider: '#5a4a9c', glanz: '#fff6e0',
      baender: [[90, 62, '#a9705c'], [62, 52, '#d9a27c'], [52, 44, '#f6e4c4'], [44, 37, '#c98a66'], [30, 22, '#e8bd90'], [21, 7, '#b3543c'], [17, 11, '#d47a4c'], [3, -4, '#fff2d8'], [-7, -20, '#a34a3a'], [-10, -15, '#cf6e47'], [-26, -33, '#e6b384'], [-38, -46, '#c07a5a'], [-50, -58, '#e0b08a'], [-62, -90, '#95625a']],
      striche: 150, strichfarben: ['#fff2d8', '#8f3f38', '#e8a06a', '#c96b48', '#f6d3a4', '#7a3b46'],
      wirbel: [[-21, 4, 17, 8.500, ['#f6dcb4', '#d9774f', '#c24a34', '#e8794c', '#a8342f']], [33, 40, 5, 2.600, ['#fff2d8', '#f0cfa0']], [-34, -34, 5, 2.600, ['#fff2d8', '#e8b98a']], [-34, -20, 4, 2.200, ['#fff2d8', '#e8b98a']], [40, -28, 4, 2, ['#8f3f38', '#b3543c']]],
    }))
  ebene('drift', 20, '16', E(690, 250, 15, 14, '#160d26', { opacity: .82 }), schein(610, 214, 30, '#ffe08a', .35), P(kreisPfad(610, 214, 17), '#f2c95a'), beschnitten(kreisPfad(610, 214, 17), ...[[602, 206, 8, '#fff0a8'], [614, 222, 6, '#d98a3c'], [606, 220, 3, '#b8532f'], [618, 208, 4, '#e0a040'], [604, 212, 2, '#8f3f28']].map(([x, y, r, c]) => K(x, y, r, c)), K(624, 224, 17, '#6b3040', { opacity: .72 }), koernung(3, 260, [593, 197, 36, 36], (x, y) => clamp((x + y - 818) / 26), '#3a1838', [.4, .9], .9)))
  /* Zweiter Mond */
  ebene('static', 10, '', P(kreisPfad(262, 116, 13), '#2a3163'), beschnitten(kreisPfad(262, 116, 13), K(257, 112, 12, '#d9cfc6'), K(254, 109, 7, '#fff6e6')))

  /* Fontäne am Horizont */
  const font = []
  const r = rnd(8)
  for (let i = 0; i < 46; i++) {
    /* Wurfparabeln: ohne Luft fällt jedes Eiskorn auf seiner eigenen Bahn zurück */
    const a = (i - 22.500) / 23, v = .75 + r() * .3, h = 248 * (1 - a * a * .5) * v, b = a * 190 * v, bis = 1.15 + r() * .5
    font.push(P(strich(Array.from({ length: 8 }, (_, k) => {
      const t = k / 7 * bis
      return [182 + b * t / 1.6, 478 - h * (2 * t - t * t)]
    }), [2, 5 + r() * 7, 9 + r() * 8, 5, 0], { m: 2 }), ['#ffffff', '#cdeffc', '#8fd0f0'][i % 3], { opacity: F(.1 + r() * .2) }))
  }
  ebene('puff2', 40, '182_478', schein(182, 440, 130, '#9fdcff', .4), ...font, koernung(9, 2600, [40, 220, 290, 260], (x, y) => .8 * Math.exp(-(((x - 182) / (24 + (478 - y) * .42)) ** 2)) * (1 - weich(300, 240, y)), '#ffffff', [.4, 1.2], .85))

  /* Eisrücken */
  ebene('static', 48, '',
    berge(31, [[-30, 470], [40, 430], [110, 452], [190, 474], [290, 418], [380, 452], [470, 408], [560, 446], [660, 404], [760, 440], [850, 400], [950, 436], [1050, 392], [1130, 430], [1230, 410]], 540, { grund: '#2f4f94', licht: '#a9d9f0', tief: '#16245a', rau: .13, min: 8, zack: 12, fein: 12, dunst: ['#5f9fd4', 70, .55] }))
  const boden = huegel([[-20, 492], [170, 480], [420, 494], [700, 480], [960, 492], [1220, 478]], 830)
  /* Leuchtende Spalte und rostrote Risse */
  const riss = (seed, pts, w, licht) => {
    const q = rnd(seed), T = Z.abtasten(Z.abtasten(pts, 3).map(([x, y]) => [x + (q() - .5) * 26, y + (q() - .5) * 9]), 3)
    return licht ? P(strich(T.map(([x, y]) => [x, y - 2]), w.map(v => v * 1.5 + 3), { roh: true }), '#ffffff') + P(strich(T, w.map(v => v * 1.35), { roh: true }), '#0e2a66') + P(strich(T.map(([x, y]) => [x + 1, y + 3]), w.map(v => v * .8), { roh: true }), '#1fb6d8') + P(strich(T.map(([x, y]) => [x + 1, y + 4]), w.map(v => v * .34), { roh: true }), '#c9fff4')
      : P(strich(T, w, { roh: true }), '#8f4a48', { opacity: .85 }) + P(strich(T.map(([x, y]) => [x, y - 1]), w.map(v => v * .35), { roh: true }), '#e8a07a', { opacity: .8 }) + P(strich(T.map(([x, y]) => [x, y + 3]), w.map(v => v * .5), { roh: true }), '#ffffff', { opacity: .7 })
  }
  ebene('static', 100, '',
    P(boden, verlauf(0, 480, 0, 800, [0, '#e8f6fa'], [.16, '#b9def0'], [.5, '#6fa6d6'], [1, '#2c4a94'])),
    beschnitten(boden,
      schein(720, 490, 560, '#ffd9b0', .6, 60),
      /* Platten mit hellen Kanten */
      ...[[40, 520, 260, 26], [330, 528, 240, 22], [760, 520, 300, 26], [980, 552, 260, 34], [80, 600, 300, 44], [560, 640, 330, 50], [900, 640, 330, 56], [240, 700, 380, 60]].map(([x, y, w, h], i) => {
        const q = rnd(i + 3), j = v => (q() - .5) * v, o = [[x + j(w * .1), y + h * (.45 + j(.3))], [x + w * (.16 + j(.12)), y + h * (.08 + j(.14))], [x + w * (.4 + j(.14)), y + h * j(.16)], [x + w * (.68 + j(.14)), y + h * (.05 + j(.16))], [x + w * (.96 + j(.1)), y + h * (.36 + j(.24))]], d = eckig([...o, [x + w * (.9 + j(.12)), y + h * (.72 + j(.2))], [x + w * (.6 + j(.16)), y + h * (1 + j(.14))], [x + w * (.3 + j(.12)), y + h * (.86 + j(.14))], [x + w * (.1 + j(.1)), y + h * (.94 + j(.2))]])
        return `<path d="${d}" transform="translate(0 ${F(h * .16)})" fill="#2f5aa0" opacity=".55"/>` + P(d, ['#d6eef8', '#c3e4f4', '#a9d3ec', '#8fc0e4'][Math.min(3, Math.floor((y - 510) / 50))]) + beschnitten(d, P(eckig([[x, y - 5], [x + w * .5, y - 5], [x + w * (.2 + q() * .2), y + h * 1.1], [x, y + h]]), '#f7fdff', { opacity: .7 }), koernung(i + 30, 500, [x, y, w, h], (a, b) => weich(x + w * .3, x + w, a), '#3f74b8', [.5, 1.3], .7)) + P(strich(o, [0, 2.6, 2.6, 2, 0], { m: 1, roh: true }), '#ffffff')
      }),
      riss(1, [[-30, 560], [180, 548], [400, 572], [640, 560], [900, 590], [1240, 566]], [2, 7, 5, 8, 6, 2]), riss(2, [[300, 840], [420, 680], [560, 590], [700, 520], [800, 484]], [14, 9, 6, 4, 1]), riss(3, [[-30, 660], [160, 640], [330, 668], [470, 640]], [3, 6, 5, 0]), riss(4, [[1240, 690], [1060, 652], [900, 676], [760, 650]], [5, 8, 5, 0]),
      schein(840, 716, 330, '#38d0ee', .7, 90),
      riss(5, [[560, 850], [660, 762], [800, 726], [900, 690], [1010, 668], [1120, 610], [1240, 588]], [60, 40, 24, 20, 13, 8, 5], true),
      koernung(41, 9000, [0, 490, W, 320], (x, y) => (.1 + .7 * weich(560, 800, y)) * weich(.32, .72, fbm(x / 90, y / 30, 8)), '#1f3f8a', [.45, 1.2], .6),
      koernung(42, 3200, [0, 480, W, 240], (x, y) => .7 * weich(.5, .75, fbm(x / 60, y / 16, 3)) * (1 - weich(560, 720, y)), '#ffffff', [.5, 1.3], .9)))

  /* Bohrturm */
  const by = 566, t = [], TX = 398
  t.push(P(strich([[330, 578], [520, 590], [760, 582]], [0, 26, 0]), '#1a2f6b', { opacity: .55 }))
  t.push(D.mast(TX, by, 330, 92, '#1f2857', '#fff3e0'), S(`M${TX - 13} ${by}V${by - 262}M${TX + 13} ${by}V${by - 262}`, '#1f2857', 3), R(TX - 5, by - 300, 10, 300, C.mittel), R(TX - 5, by - 300, 4, 300, C.saum), ...Array.from({ length: 15 }, (_, i) => P(`M${TX - 6} ${by - 20 - i * 18}l12 -7v5l-12 7Z`, '#ff7a45')))
  for (const [y, b] of [[-64, 42], [-140, 34], [-214, 26]]) t.push(R(TX - b, by + y, 2 * b, 8, C.kern, 2), R(TX - b, by + y, 2 * b, 3, C.saum, 1), S(`M${TX - b} ${by + y - 10}H${TX + b}`, '#fff3e0', 1.3), ...[-b, -b / 2, 0, b / 2, b].map(x => S(`M${TX + x} ${by + y}v-10`, '#fff3e0', 1)), schein(TX - b + 3, by + y - 12, 26, '#ffd06b', .9), K(TX - b + 3, by + y - 12, 2.600, '#fffbe6'))
  t.push(R(TX - 19, by - 300, 38, 24, '#ff6b3d', 4), R(TX - 19, by - 300, 15, 24, '#ffab7a', 4), R(TX - 19, by - 282, 38, 6, '#8f2f3c', 2), S(`M${TX} ${by - 300}v-40`, '#fff3e0', 2))
  t.push(P(`M${TX - 66} ${by + 8}l8 -26h116l8 26Z`, C.kern), P(`M${TX - 58} ${by - 18}h116l2 7h-120Z`, C.hell), ...[-44, -26, 26, 44].map(x => R(TX + x - 5, by - 10, 10, 12, '#ffc65a', 2)))
  /* Station: Kuppeldach unter Schnee, Module, Leuchtfenster */
  t.push(P(strich([[470, by + 12], [640, by + 22], [820, by + 12]], [0, 18, 0]), '#1a2f6b', { opacity: .5 }),
    D.modul(51, 470, by - 44, 128, 50, { huelle: C, fenster: 4, streifen: '#ff7a45', spanten: 4 }), D.modul(52, 700, by - 38, 104, 42, { huelle: C, fenster: 3, streifen: '#2fb0c4', spanten: 3 }),
    P(huegel([[566, by + 6], [580, by - 44], [622, by - 76], [664, by - 84], [706, by - 74], [742, by - 42], [754, by + 6]], by + 8), C.mittel), beschnitten(huegel([[566, by + 6], [580, by - 44], [622, by - 76], [664, by - 84], [706, by - 74], [742, by - 42], [754, by + 6]], by + 8),
      P(`M560 ${by + 10}V${by - 90}H650C612 ${by - 60} 606 ${by - 20} 612 ${by + 10}Z`, C.hell), P(`M716 ${by - 90}C740 ${by - 40} 730 ${by} 720 ${by + 10}H770V${by - 90}Z`, C.dunkel), koernung(53, 1500, [650, by - 90, 110, 100], (x, y) => weich(660, 750, x), C.kern, [.45, 1.1], .8), S(`M660 ${by - 86}V${by + 8}M610 ${by - 76}C598 ${by - 40} 598 ${by - 10} 600 ${by + 8}M708 ${by - 78}C722 ${by - 40} 722 ${by - 10} 720 ${by + 8}`, C.dunkel, 1.6), R(560, by - 30, 200, 6, '#ff7a45')),
    P(kurve([[600, by - 62], [622, by - 82], [662, by - 92], [706, by - 80], [722, by - 58], [704, by - 64], [690, by - 56], [670, by - 70], [646, by - 60], [628, by - 68], [612, by - 58]], true), '#ffffff'), P(strich([[612, by - 60], [646, by - 62], [690, by - 60], [718, by - 60]], [0, 4, 3, 0]), '#8fc0e4'),
    ...[628, 652, 676, 700].map(x => D.fenster(x, by - 10, 7)), P(kurve([[466, by - 40], [490, by - 52], [540, by - 50], [584, by - 48], [570, by - 38], [540, by - 42], [510, by - 36]], true), '#ffffff'), P(kurve([[736, by - 34], [760, by - 46], [796, by - 40], [806, by - 28], [780, by - 34], [760, by - 28]], true), '#ffffff'),
    S(`M770 ${by - 60}l-2 24`, C.kern, 3.500), D.schuesselAn(770, by - 60, 20, -50, { ...C, akzent: '#ff7a45' }), schein(660, by + 10, 170, '#ffc65a', .5, 17))
  ebene('static', 100, '', ...t)
  /* Eisnebel am Bohrloch */
  const neb = []
  for (let i = 0; i < 15; i++) neb.push([TX - 96 + i * 13 + r() * 10, by + 6 - r() * 26 - (i > 3 && i < 11 ? 14 : 0), 11 + r() * 15])
  ebene('puff2', 100, `${TX}_${by + 14}`, Z.Gr({ opacity: .93 }, wolke(61, neb, ['#5f8fc8', '#8fc0e4', '#c3e6f6', '#eefaff', '#ffffff'], { licht: [-.5, -.8], kinder: 4 })), koernung(62, 1200, [TX - 130, by - 120, 270, 130], (x, y) => .6 * Math.exp(-(((x - TX) / 90) ** 2)) * weich(by - 120, by, y), '#ffffff', [.5, 1.4], .9))
  ebene('blink', 100, '1', schein(TX, by - 342, 32, '#ff5a4a', .95), K(TX, by - 342, 4.2, '#fff0ea'))
  /* Raupe und Leute */
  ebene('roll', 100, '1', G('translate(170 588) scale(1.4)', E(34, 31, 66, 7, '#1a2f6b', { opacity: .6 }), schein(-30, 14, 90, '#fff0b8', .55, 26), P('M-6 6l-96 16l4 14l92 -10Z', '#fff3c8', { opacity: .35 }), P('M-10 18V2q0 -6 6 -7l12 -2l8 -19q2 -5 8 -5h44q6 0 7 6v43Z', '#ff6b3d'), P('M-10 8V2q0 -6 6 -7l12 -2l8 -19q2 -5 8 -5h20L36 8Z', '#ffa06b'), P('M52 -31h16q6 0 7 6v43H52Z', '#b8363c'), P('M18 -23q1 -3 5 -3h12v19H12Z', '#14285a'), P('M20 -22q1 -2 4 -2h4l-7 15h-6Z', '#8fdcf2'), R(41, -26, 12, 13, '#ffd77a', 2), R(-10, 8, 85, 4, '#fff3e0'), P('M-14 18h92q8 0 8 8t-8 8h-92q-8 0 -8 -8t8 -8Z', '#161c44'), ...[0, 1, 2, 3, 4, 5].map(i => K(-10 + i * 17, 26, 5.500, C.dunkel) + K(-11 + i * 17, 25, 2.200, C.saum)), P('M22 -31q14 -6 30 -2l4 3H20Z', '#ffffff')))
  ebene('hop', 100, '4', D.astronaut(884, 623, 74, '#ff7a45', { huelle: C, pose: 'zeigt', flip: 1, visier: '#ffb35a' }))
  ebene('static', 100, '', P(strich([[926, 640], [990, 648], [1050, 650]], [4, 8, 0]), '#1a2f6b', { opacity: .5 }), D.astronaut(930, 641, 79, '#2fb0c4', { huelle: C, pose: 'traegt', visier: '#ffb35a', last: P('M12 -62h20v12h-20Z', '#ffc65a') + P('M12 -62h20v4h-20Z', '#fff2bd') }))
  ebene('schnee', 104, '0_120_1200_640_#ffffff_60')
  /* Vordergrund aus Eisnadeln */
  const V = { saum: '#eafcff', licht: '#9fdcf4', hell: '#5fb0dc', grund: '#2f69b0', dunkel: '#1a3478', tief: '#0b1240' }
  ebene('static', 130, '', P(huegel([[-160, 730], [60, 742], [260, 784], [460, 806], [760, 812], [1000, 786], [1180, 744], [1360, 716]], 960), verlauf(0, 720, 0, 860, [0, '#2f5aa0'], [1, '#0b1240'])),
    ...[[-60, 850, 130, 330, -30], [300, 850, 60, 96, 24], [70, 850, 110, 270, 14], [232, 850, 76, 150, 26], [150, 850, 96, 196, 36], [0, 850, 100, 180, -14]].map((q, i) => eisnadel(70 + i, ...q, V, -1)),
    ...[[1290, 850, 130, 370, 40], [900, 850, 56, 90, -20], [1010, 850, 80, 140, -26], [1080, 850, 96, 214, -30], [1170, 850, 116, 300, -8], [1236, 850, 90, 200, 22]].map((q, i) => eisnadel(80 + i, ...q, V, -1)),
    schein(1000, 800, 260, '#38d0ee', .3, 90))
}
