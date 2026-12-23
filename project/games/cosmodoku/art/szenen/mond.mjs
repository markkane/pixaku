/* Mond: Kraterstation Selene am Nordpol, die Erde steht dort aufrecht knapp über dem Horizont. Die Sonne steht knapp über dem Horizont links außerhalb des Bildes, deshalb lange Schatten.
   Es gibt keine Luft, also keinen Dunst und schwarzen Himmel. Rechts öffnet sich der Krater, in dessen Tiefe nie Licht fällt: Dort wird Eis geholt. */
import * as Z from '../pinsel.mjs'
import * as D from '../dinge.mjs'
const { P, S, K, E, R, G, F, strich, kurve, huegel, koernung, schein, verlauf, kreisverlauf, berge, fels, sterne, schwung, krater, erde, eckig, beschnitten, weich, fbm, rnd, lerp, eisnadel } = Z
const W = 1200, H = 800
const C = { hell: '#fff4dc', mittel: '#d9cbc4', dunkel: '#847a9c', kern: '#39335c', saum: '#ffffff', wider: '#6a78b8' }
const M = { saum: '#fff6e2', licht: '#e9ddd0', grund: '#a99fae', dunkel: '#5d5680', tief: '#241f47' }

export default ({ ebene }) => {
  ebene('static', 8, '',
    R(0, 0, W, H, verlauf(0, 0, W * .5, 620, [0, '#070718'], [.5, '#100d2c'], [1, '#1b1640'])),
    /* Milchstraße als breiter, trockener Pinselschwung */
    schwung(11, [[-80, 470], [180, 300], [470, 210], [760, 120], [1080, -60]], [130, 220, 240, 200, 160], ['#171243', '#2a1f66', '#4a3590', '#31479c', '#1a2a6b', '#171243'], { n: 54, a: .62, hauch: .16, mitte: true }),
    schwung(12, [[-80, 452], [180, 290], [470, 204], [760, 112], [1080, -70]], [20, 60, 84, 60, 20], ['#7f62c4', '#c98fc9', '#ffd9c0', '#8fa8ee'], { n: 26, a: .6, hauch: .15, mitte: true, dick: .8 }),
    koernung(13, 9000, [0, 0, W, 520], (x, y) => {
      const m = 420 - x * .42, q = Math.abs(y - m) / 120
      return Math.exp(-q * q) * weich(.3, .75, fbm(x / 70, y / 60, 6))
    }, '#e9e2ff', [.35, .9], .85),
    koernung(14, 2600, [0, 0, W, 520], (x, y) => Math.exp(-(((y - 420 + x * .42) / 46) ** 2)) * weich(.55, .8, fbm(x / 60, y / 40, 16)), '#0b0922', [.8, 2.2], .6))
  ebene('tw1', 8, '', sterne(21, [0, -20, W, 520], { n: 130, staub: 1500 }))
  ebene('tw2', 8, '', sterne(22, [0, -20, W, 520], { n: 130 }))
  ebene('static', 20, '', erde(5, 905, 196, 116, { licht: [-.9, -.12], dreh: -14, kipp: 14, roll: 16 }))

  /* Ferne Kraterwände: hart beleuchtet, tiefe Schatten */
  ebene('static', 55, '',
    berge(31, [[-30, 470], [50, 430], [140, 398], [230, 440], [330, 420], [430, 456], [560, 440], [650, 404], [740, 384], [830, 418], [930, 396], [1040, 372], [1130, 408], [1230, 390]], 560, { grund: '#3a345f', licht: '#cfc2c6', tief: '#1c183c', rau: .1, min: 8, zack: 13, fein: 12 }))
  /* Krater rechts */
  const RO = [930, 668, 402, 168], BO = [930, 706, 318, 118]
  ebene('static', 100, '',
    P(huegel([[-20, 500], [120, 486], [300, 492], [470, 486], [700, 470], [950, 470], [1220, 486]], 830), verlauf(0, 470, 0, 800, [0, '#d8cbc6'], [.3, '#a79cab'], [1, '#4b446e'])),
    beschnitten('M-20 460H1220V830H-20Z',
      /* Kraterschlund: Rand und Boden sind Kreise in der Ebene, also Ellipsen passend zum Horizont bei 486.
         Links liegt die Wand im Schatten, rechts scheint die tiefe Sonne auf den oberen Teil der Wand. */
      E(...RO, '#fff0d8'), E(RO[0] + 4, RO[1] + 9, RO[2] - 7, RO[3] - 5, verlauf(530, 0, 1330, 0, [0, '#0c0a22'], [.4, '#1a1540'], [.72, '#4a4076'], [1, '#8d80a0'])),
      ...Array.from({ length: 34 }, (_, i) => {
        const r = rnd(70 + i), w = lerp(188, 352, (i + r() * .7) / 34) * Math.PI / 180, a = [RO[0] + Math.cos(w) * RO[2], RO[1] + 10 + Math.sin(w) * RO[3]], b = [BO[0] + Math.cos(w) * BO[2], BO[1] + Math.sin(w) * BO[3]], k0 = r() * .15, k1 = .5 + r() * .5, m = k => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]
        return P(strich([m(k0), m(lerp(k0, k1, .3)), m(lerp(k0, k1, .7)), m(k1)], [0, 2 + r() * 5, 2 + r() * 3, 0], { m: 2 }), r() < .55 ? '#c9b9b8' : '#2a2352', { opacity: F(.12 + .62 * weich(20, 34, i) + .16 * i / 34) })
      }),
      E(...BO, verlauf(0, BO[1] - BO[3], 0, 800, [0, '#0c0a22'], [1, '#05050f'])),
      koernung(41, 4200, [560, 500, 680, 220], (x, y) => weich(1200, 700, x) * weich(720, 560, y), '#0b0922', [.5, 1.4], .8),
      koernung(42, 9000, [-20, 480, 700, 340], (x, y) => (.12 + .7 * weich(560, 800, y)) * weich(.3, .7, fbm(x / 80, y / 30, 8)), '#3a3360', [.45, 1.2], .75)),
    /* Kraterchen und Bodenwellen auf der Hochfläche */
    ...[[70, 540, 40], [180, 600, 58], [40, 668, 74], [262, 700, 50], [330, 530, 20], [150, 520, 18], [420, 505, 14], [250, 566, 16]].map(([x, y, r]) => krater(x, y, r, r * Math.max(.07, (y - 486) / 433), M, [-1, -.25])),
    ...[[-20, 622, 300], [60, 758, 340], [120, 574, 160]].map(([x, y, l], i) => P(strich([[x, y], [x + l * .4, y - 9], [x + l, y + 3]], [0, 9, 0]), i === 1 ? '#766c8e' : '#efe3d4', { opacity: .7 })))
  /* Eislicht in der Tiefe, Seilbahn hinunter */
  ebene('pulse', 100, '1', schein(890, 690, 210, '#48c8ff', .6, 90), schein(890, 688, 70, '#d6f6ff', .9, 26))
  ebene('static', 100, '',
    ...[[822, 716, 16, 40, -7], [846, 722, 22, 66, -5], [914, 720, 20, 52, 5], [944, 722, 24, 74, 10], [968, 720, 16, 44, 9], [796, 722, 12, 26, -6], [992, 722, 12, 28, 8], [928, 728, 14, 30, 2], [860, 730, 14, 28, -2]].map((q, i) => eisnadel(60 + i, ...q, { saum: '#ffffff', licht: '#eafcff', hell: '#9fe4ff', grund: '#4ba8dc', dunkel: '#20548f', tief: '#0d1f4a' }, q[0] < 890 ? 1 : -1)),
    S('M604 560C690 610 780 660 862 676', '#0a0820', 3.4), S('M604 558C690 608 780 658 862 674', '#d8c9c0', 1.2),
    P('M592 572l14 -46 14 46Z', C.kern), R(592, 522, 28, 7, C.mittel, 2), R(592, 522, 28, 2.5, C.saum, 1),
    P('M845 672h34l-4 20h-26Z', C.kern), P('M848 674h14l-1 16h-10Z', '#7fdcff'))
  ebene('bob', 100, '2', G('translate(724 616)', S('M10 -18V-2', '#d8c9c0', 1.5), R(0, -4, 22, 17, C.mittel, 4), R(0, -4, 10, 17, C.hell, 4), R(0, 7, 22, 6, C.kern, 2), R(4, 0, 14, 5, '#ffc65a', 1), schein(11, 3, 24, '#ffc65a', .5)))

  /* Station Selene: halb in den Wall gebaut, lange Schatten nach rechts */
  const by = 566
  ebene('static', 100, '',
    P('M196 572C300 566 420 568 520 566C580 565 600 568 596 574C480 590 330 600 210 592Z', '#1b1740', { opacity: .86 }),
    P(huegel([[92, 582], [150, 540], [230, 512], [320, 504], [410, 516], [470, 548], [520, 578]], 586), '#8b8199'),
    beschnitten(huegel([[92, 582], [150, 540], [230, 512], [320, 504], [410, 516], [470, 548], [520, 578]], 586),
      P('M80 590C140 540 220 508 320 502C270 530 236 560 226 592Z', '#f3e7d8'), P('M390 500C460 520 500 560 530 590H420C420 556 410 528 390 500Z', '#453d6b'),
      koernung(51, 2400, [220, 500, 300, 90], (x, y) => weich(230, 480, x) * .8, '#2a2450', [.45, 1.2], .85),
      ...[[170, 552, 260, 522], [130, 574, 220, 548], [300, 530, 400, 526]].map(([a, b, c, d]) => P(strich([[a, b], [(a + c) / 2, (b + d) / 2 - 3], [c, d]], [0, 4, 0]), '#a39789', { opacity: .7 }))),
    D.kuppel(52, 318, 510, 74, 74, { fuss: 4, glas: ['#12305c', '#235a8c', '#86c6ee', '#f2fbff'], licht: '#ffdf94', saum: '#ffffff' }),
    P('M242 509Q318 519 394 509L398 516Q318 527 238 516Z', C.mittel), P('M242 509Q280 514 312 514L310 521Q270 520 238 516Z', C.saum),
    D.modul(53, 196, by - 32, 210, 46, { huelle: C, fenster: 6, streifen: '#ff7a45', spanten: 5 }),
    D.modul(54, 402, by - 24, 96, 38, { huelle: C, rund: 9, spanten: 2, fenster: 1, fvon: 26 }), R(462, by - 14, 22, 27, C.kern, 4), R(464.500, by - 11.500, 17, 23, '#ffc65a', 3), R(464.500, by - 11.500, 17, 9, '#fff2bd', 3), schein(474, by + 15, 60, '#ffc65a', .7, 11),
    /* Funkmast auf dem Wall */
    D.mast(140, 552, 170, 24, '#2a2450', '#fff4dc'), D.schuessel(128, 418, 34, -42, { ...C, akzent: '#ff7a45' }), D.schuessel(152, 462, 17, -170, C),
    P(strich([[146, 552], [300, 560], [420, 556]], [2, 6, 0]), '#2a2450', { opacity: .6 }),
    /* Tanks */
    ...[[508, 0], [534, 1]].map(([x, i]) => P(`M${x} 572v-30a11 11 0 0 1 22 0v30Z`, C.dunkel) + P(`M${x} 572v-30a11 11 0 0 1 9 -11v41Z`, C.hell) + R(x, 548, 22, 4, i ? '#38b3c9' : '#ff7a45') + P(`M${x + 16} 572v-39a11 11 0 0 1 6 9v30Z`, C.kern)))
  ebene('blink', 100, '1', schein(140, 380, 30, '#ff5a4a', .9), K(140, 380, 4, '#fff0ea'))
  ebene('blink', 100, '2.6', schein(606, 520, 20, '#ff5a4a', .9), K(606, 520, 3, '#fff0ea'))
  /* Leute mit langen Schatten, Spuren im Staub */
  const sch = (x, y, l) => P(strich([[x, y], [x + l * .5, y + 5], [x + l, y + 12]], [6, 9, 0]), '#1b1740', { opacity: .75 })
  ebene('static', 100, '',
    ...Array.from({ length: 22 }, (_, i) => E(478 - i * 13 + (i % 2) * 3, 592 + i * 4.6 + (i % 2) * 4, 3.6, 1.5, '#4b446e', { opacity: .8 })),
    sch(236, 690, 170), sch(300, 672, 150), D.astronaut(236, 691, 78, '#ff7a45', { huelle: C, pose: 'zeigt' }), D.astronaut(300, 673, 72, '#38b3c9', { huelle: C, pose: 'steht' }))
  ebene('hop', 100, '5', D.astronaut(392, 632, 58, '#f3c64a', { huelle: C, pose: 'traegt', last: P('M14 -58l16 -5l13 6l-3 13l-15 4l-12 -7Z', '#7fdcff') + P('M14 -58l16 -5l-3 9l-13 5Z', '#eafcff') }))

  ebene('static', 128, '',
    fels(71, [[-170, 600], [-60, 640], [-10, 622], [50, 690], [96, 684], [150, 742], [240, 770], [340, 812]], 960, { grund: '#17133a', tief: '#07061a', licht: '#fff0d8', linie: '#6b5f92' }),
    fels(72, [[640, 836], [760, 794], [830, 784], [900, 742], [960, 748], [1030, 690], [1080, 700], [1150, 640], [1210, 660], [1370, 590]], 960, { grund: '#17133a', tief: '#07061a', licht: '#f7e3cf', linie: '#574c80' }))
}
