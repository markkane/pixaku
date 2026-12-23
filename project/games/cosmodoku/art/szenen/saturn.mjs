/* Saturn: Das Ringobservatorium knapp außerhalb der äußeren Ringkante, die Ringe ziehen als riesige Bahn durchs Bild.
   Der Planet wirft seinen Schatten auf die Ringe, die Ringe ihren auf den Planeten. Vorn treiben Eisbrocken. */
import * as Z from '../pinsel.mjs'
import * as D from '../dinge.mjs'
const { P, S, K, E, R, G, Gr, F, strich, kurve, koernung, schein, verlauf, sterne, schwung, gasplanet, brocken, eckig, beschnitten, weich, fbm, noise, rnd, lerp, clamp, rampe, kreisPfad, sonnenstern } = Z
const W = 1200, H = 800, CX = 640, CY = 236, CR = 246, NEIG = -11, FL = .2
const C = { hell: '#fff1d6', mittel: '#e2cdb8', dunkel: '#93819c', kern: '#3a3060', saum: '#ffffff', wider: '#f0a45a' }

/* Punkt auf einem Ring vom Halbmesser q (in Planetenhalbmessern), Winkel in Grad, 90 = vorn */
const ring = (q, w) => {
  const a = w * Math.PI / 180, x = Math.cos(a) * q * CR, y = Math.sin(a) * q * CR * FL, n = NEIG * Math.PI / 180
  return [CX + x * Math.cos(n) - y * Math.sin(n), CY + x * Math.sin(n) + y * Math.cos(n)]
}
/* Helligkeit und Farbe der Ringe nach Abstand: dunkler C-Ring, heller B-Ring, Cassini-Teilung, A-Ring mit Enckelücke */
const RINGE = []
for (let i = 0; i < 74; i++) {
  const q = 1.26 + i * .0145, n = noise(i * .9, 0, 5)
  if (q > 1.94 && q < 2.02 || q > 2.2 && q < 2.215) continue
  const h = q < 1.5 ? .25 + n * .22 : q < 1.95 ? .62 + n * .38 : .48 + n * .3
  RINGE.push([q, rampe(['#3a2850', '#7d5560', '#c48a68', '#ecc08a', '#ffe6b8', '#fff6e0'], h), q < 1.5 ? .55 : .96])
}
const bahn = (von, bis) => RINGE.map(([q, c, a]) => {
  const pts = Array.from({ length: 25 }, (_, k) => ring(q, lerp(von, bis, k / 24)))
  return `<path d="${kurve(pts)}" fill="none" stroke="${c}" stroke-width="4.4" opacity="${a}"/>`
}).join('')

export default ({ ebene }) => {
  ebene('static', 6, '',
    R(0, 0, W, H, verlauf(0, 0, W, H, [0, '#0a0822'], [.45, '#1c1244'], [.8, '#34194f'], [1, '#1a0f34'])),
    schwung(11, [[-90, 700], [200, 520], [480, 480], [820, 560], [1290, 420]], [170, 260, 260, 240, 160], ['#160f3a', '#3b1d5e', '#7a3370', '#b8506e', '#4a2a78', '#17113c'], { n: 60, a: .5, hauch: .1, mitte: true }),
    schwung(12, [[-90, 130], [210, 210], [470, 120], [820, 20], [1290, 90]], [90, 170, 180, 150, 90], ['#17123e', '#2b2468', '#4d3a94', '#1f3a7c'], { n: 40, a: .55, hauch: .12, mitte: true }),
    koernung(13, 7000, [0, 380, W, 340], (x, y) => Math.exp(-(((y - 540 + 40 * Math.sin(x / 200)) / 90) ** 2)) * weich(.36, .74, fbm(x / 80, y / 60, 6)), '#ffd9e0', [.35, .95], .8))
  ebene('tw1', 6, '', sterne(21, [0, -20, W, 820], { n: 150, staub: 1900 }))
  ebene('tw2', 6, '', sterne(22, [0, -20, W, 820], { n: 150 }))
  /* Zwei Monde: Titan im Dunst, Enceladus als Eisball */
  ebene('drift', 9, '8', schein(182, 150, 74, '#f0a04a', .35), P(kreisPfad(182, 150, 30), '#d98a3c'), beschnitten(kreisPfad(182, 150, 30), K(172, 140, 26, '#f7bd6a'), K(166, 134, 14, '#ffdf9c'), koernung(3, 700, [152, 120, 60, 60], (x, y) => weich(170, 212, (x + y) / 2 + 10), '#5a2348', [.4, 1], .9)), S('M155 136A33 33 0 0 1 190 118', '#ffeabf', 1.6),
    P(kreisPfad(1076, 486, 13), '#3a3468'), beschnitten(kreisPfad(1076, 486, 13), K(1071, 481, 12, '#e4f0fa'), K(1068, 478, 6, '#ffffff')))

  /* Hinterer Ringbogen mit Planetenschatten, Planet, Ringschatten, vorderer Ringbogen */
  ebene('static', 18, '', schein(CX - 60, CY - 30, CR * 1.9, '#ffb870', .34), bahn(179, 361),
    P(kurve([ring(1.2, 283), ring(1.7, 293), ring(2.4, 300)]) + 'L' + kurve([ring(2.4, 336), ring(1.7, 338), ring(1.2, 346)]).slice(1) + 'Z', '#0d0924', { opacity: .86 }),
    koernung(17, 1500, [760, 120, 420, 110], (x, y) => .4, '#0d0924', [.4, 1.2], .5),
    gasplanet(8, CX, CY, CR, {
      grund: '#f6d79c', roll: 11, kipp: 13, licht: [-.86, -.46], weit: .64, schatten: '#150a2c', wirr: .55, saum: '#fff6dc', wider: '#a05a8a', glanz: '#fff6dc',
      baender: [[90, 70, '#a87a68'], [70, 58, '#d9a874'], [58, 50, '#f7e0ac'], [50, 42, '#e0a868'], [34, 26, '#fff0c6'], [26, 12, '#eab876'], [18, 14, '#d08a56'], [6, -6, '#fff4d4'], [-6, -16, '#e4a662'], [-24, -34, '#f2cb8c'], [-34, -46, '#cf8c5c'], [-46, -58, '#e6b47c'], [-58, -90, '#a8705c']],
      striche: 110, strichfarben: ['#fff4d4', '#c98452', '#f0c486', '#d99c62', '#a8654c'],
      wirbel: [[38, 20, 6, 3, ['#fff4d4', '#f0c486']], [-39, -20, 5, 2.500, ['#fff4d4', '#e4a662']]],
    }),
    beschnitten(kreisPfad(CX, CY, CR), ...[[1.36, .3], [1.5, .5], [1.62, .5], [1.75, .45]].map(([q, a]) => S(kurve(Array.from({ length: 15 }, (_, k) => {
      const [x, y] = ring(q * .74, 180 + k * 180 / 14)
      return [x, y - 14 - (q - 1.36) * 40]
    })), '#4a2348', 7, { opacity: a }))),
    bahn(-1, 181))
  ebene('ringglanz', 18, `${CX}_${CY}_${CR}_${FL}_${NEIG}`)

  /* Eis der äußeren Kante, zum Betrachter hin größer */
  const eis = { saum: '#ffffff', licht: '#fff0d8', grund: '#b9a4c4', dunkel: '#5d4a86', tief: '#231a4c' }, r = rnd(6), feld = [], nah = []
  const kante = x => 598 - (x - 600) * .19 + Math.sin(x / 210) * 14
  for (let i = 0; i < 90; i++) {
    const x = r() * 1240 - 20, t = r() ** 1.6, y = kante(x) - 70 + t * 150
    feld.push([x, y, 2 + t * 13 * (.4 + r())])
  }
  feld.sort((a, b) => a[2] - b[2])
  ebene('drift', 60, '22',
    schwung(41, [[-90, 690], [240, 640], [600, 584], [960, 520], [1290, 452]], [130, 120, 96, 70, 46], ['#5a3a70', '#c08a78', '#ffe0b0', '#e0a878', '#7a4a78'], { n: 44, a: .5, hauch: .12, mitte: true }),
    koernung(42, 9500, [-20, 430, W + 40, 330], (x, y) => Math.exp(-(((y - kante(x)) / (30 + (1200 - x) * .035)) ** 2)) * (.35 + .65 * fbm(x / 60, y / 20, 7)), '#fff2d8', [.45, 1.6], .95),
    ...feld.map(([x, y, q], i) => q < 3.500 ? P(eckig([[x - q, y], [x - q * .2, y - q], [x + q, y - q * .2], [x + q * .3, y + q * .8]]), i % 3 ? '#fff0d8' : '#b9a4c4') : brocken(300 + i, x, y, q, eis, { licht: [-.8, -.5], ecken: 8, facetten: 5, rau: .3 })))

  /* Ringobservatorium */
  const st = [], pan = (x, s) => {
    const o = [R(Math.min(x, x + s * 92), -3, 92, 6, C.mittel), R(Math.min(x, x + s * 92), -3, 92, 2, C.saum)]
    for (let i = 0; i < 3; i++) {
      const a = x + s * (24 + i * 34), b = a + s * 29
      for (const y of [-1, 1]) {
        const d = eckig([[a, y * 7], [b, y * 7], [b + s * 5, y * 70], [a + s * 5, y * 70]])
        o.push(P(d, '#1c2f6e') + beschnitten(d, P(eckig([[a - 30, -80], [a + 14, -80], [a + 40, 80], [a - 10, 80]]), '#4a7fc0', { opacity: .8 }), P(eckig([[a + s * 12, y * 7], [a + s * 20, y * 7], [a + s * 25, y * 70], [a + s * 17, y * 70]]), '#ffcf8a', { opacity: .85 })) + [18, 32, 46, 59].map(h => S(`M${F(a + s * h * .075)} ${y * h}L${F(b + s * h * .075)} ${y * h}`, '#0d1440', 1.3)).join('') + S(d, '#ffe2b0', 1.2))
      }
    }
    return o.join('')
  }
  st.push(pan(-104, -1), pan(104, 1), R(-106, -9, 12, 18, C.kern, 2), R(94, -9, 12, 18, C.kern, 2))
  st.push(D.modul(51, -98, -26, 196, 56, { huelle: C, fenster: 6, streifen: '#ff7a45', spanten: 5 }), D.modul(52, -58, 28, 116, 34, { huelle: C, fenster: 4, streifen: '#8f6fd0', spanten: 3 }), P('M-26 62h52l-9 15h-34Z', C.kern), P('M-26 62h20l-3 15h-8Z', C.hell))
  /* Sternwarte: geöffnete Kuppel mit Fernrohr zum Ring */
  const kup = 'M-56 -26C-56 -106 56 -106 56 -26Z'
  st.push(G('rotate(-38) translate(4 -66)', R(-9, -58, 18, 68, C.kern, 3), R(-12, -62, 24, 12, C.mittel, 3), R(-12, -62, 9, 12, C.saum, 3), E(0, -62, 12, 3.500, '#8fdcf2')), P(kup, C.mittel), beschnitten(kup, P('M-60 -20V-100H-8C-34 -80 -36 -50 -34 -20Z', C.hell), P('M24 -100C46 -70 40 -40 34 -20H60V-100Z', C.dunkel), koernung(53, 1200, [0, -90, 60, 70], (x, y) => weich(4, 54, x), C.kern, [.45, 1.1], .85), P('M-26 -20C-34 -56 -46 -72 -58 -84L-34 -100C-18 -82 -8 -58 -4 -20Z', '#1a1440'), P('M-24 -20C-30 -46 -36 -58 -42 -66L-34 -70C-24 -56 -16 -40 -12 -20Z', '#ffc65a', { opacity: .75 }), S('M-60 -36H60', C.dunkel, 1.5)), S('M-55 -34C-52 -72 -28 -86 0 -86', C.saum, 3), R(-62, -30, 124, 7, C.dunkel, 2), R(-62, -30, 60, 3, C.saum, 1))
  st.push(D.schuessel(74, -40, 17, -40, { ...C, akzent: '#ff7a45' }), S('M70 -34v12', C.kern, 3), S('M-78 -26v-34M-70 -26v-22', C.mittel, 2), K(-78, -61, 2.400, '#ffe9b8'))
  /* bunte Willkommensschilder von Deneb */
  st.push(...[-70, -42, -14, 14, 42, 70].map((x, i) => R(x - 5, 11, 10, 6, ['#ff6f91', '#ffd15a', '#5ad1b4', '#ff9a4c', '#8fb4ff', '#a4de6c'][i], 1) + S(`M${x - 3} 13.500h6`, '#ffffff', .9)))
  ebene('bob', 88, '1', G('translate(306 392) rotate(-5)', schein(0, 10, 210, '#ffc070', .28), Gr({ transform: 'scale(1.16)' }, ...st)))
  ebene('blink', 88, '1', schein(76, 414, 24, '#ff5a4a', .9), K(76, 414, 3.500, '#fff0ea'))
  ebene('blink', 88, '4', schein(534, 372, 24, '#5affb0', .9), K(534, 372, 3.500, '#f0fff6'))
  /* Die Ares kommt an */
  ebene('fly', 74, '-16', G('translate(930 612) rotate(-16) scale(.3)', schein(-230, 0, 170, '#ffb35a', .8, 60), D.strahl(-196, 0, 170, 58), D.ares(C)))
  ebene('bob', 100, '4', S('M392 470Q432 512 470 498', '#fff0d0', 1.3), D.astronaut(486, 530, 60, '#5ad1b4', { huelle: C, pose: 'schwebt', dreh: -10 }))
  ebene('staub', 104, '0_440_1200_280_#fff0d8_-12')
  const V = { saum: '#ffd9a8', licht: '#8a6fae', grund: '#4c3a7c', dunkel: '#241a4c', tief: '#0d0826' }
  ebene('drift', 130, '40', brocken(91, 150, 806, 150, V, { licht: [.3, -.9], streck: [1.35, .7], krater: [[.1, -.3, .1], [-.4, -.1, .08]] }), brocken(92, 420, 800, 44, V, { licht: [.3, -.9] }), brocken(93, 1130, 790, 118, V, { licht: [-.5, -.8], streck: [1.2, .8], krater: [[-.2, -.3, .12]] }), brocken(94, 900, 772, 30, V, { licht: [-.5, -.8] }), brocken(95, 640, 748, 17, V, { licht: [-.2, -.9] }), brocken(96, 1010, 706, 13, V, { licht: [-.5, -.8] }), brocken(97, 20, 660, 26, V, { licht: [.5, -.8] }))
}
