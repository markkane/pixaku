/* Asteroidengürtel: Das Bergbauschiff Pallas hängt an Stahlseilen über einem Brocken, in dessen Mine gerade gesprengt wird.
   Die Sonne ist hier nur noch ein greller Punkt, ihr Licht kommt von rechts oben. Die Leere dazwischen ist in Wahrheit viel größer, das Bild rafft sie. */
import * as Z from '../pinsel.mjs'
import * as D from '../dinge.mjs'
const { P, S, K, E, R, G, F, strich, kurve, koernung, schein, verlauf, kreisverlauf, sterne, schwung, eckig, beschnitten, weich, fbm, rnd, lerp, clamp, brocken, sonnenstern, kreisPfad, wolke } = Z
const W = 1200, H = 800, LI = [.72, -.6]
const C = { hell: '#ffeccb', mittel: '#d9bfa0', dunkel: '#86685f', kern: '#362a44', saum: '#fffaf0', wider: '#2f8f98' }
const ST = [
  { saum: '#ffe9bf', licht: '#e8b27c', grund: '#b87651', dunkel: '#6b3c45', tief: '#2a1833' },
  { saum: '#f3f0ea', licht: '#c3bdc4', grund: '#8b859c', dunkel: '#4d4968', tief: '#1f1c3a' },
  { saum: '#ffdca4', licht: '#d08c5c', grund: '#94553f', dunkel: '#54303c', tief: '#231430' },
]

export default ({ ebene }) => {
  const SX = 962, SY = 132
  ebene('static', 6, '',
    R(0, 0, W, H, verlauf(W, 0, 0, H, [0, '#1c3f58'], [.3, '#12263f'], [.7, '#0c1029'], [1, '#120c24'])),
    schein(SX, SY, 620, '#3f8fa0', .6),
    /* Staubbahn des Gürtels, vom Gegenlicht vergoldet */
    schwung(11, [[-90, 330], [260, 300], [560, 372], [880, 470], [1290, 480]], [90, 190, 230, 210, 150], ['#1b1a3a', '#4a2c48', '#8f4e45', '#d08a52', '#6b3b48', '#1f2747'], { n: 56, a: .5, hauch: .1, mitte: true }),
    schwung(12, [[-90, 322], [260, 292], [560, 362], [880, 456], [1290, 466]], [14, 40, 62, 56, 30], ['#e9a864', '#ffd99a', '#c9784f'], { n: 20, a: .5, hauch: .12, mitte: true }),
    koernung(13, 9000, [0, 130, W, 520], (x, y) => {
      const m = 300 + 170 * weich(200, 1000, x), q = (y - m) / 92
      return Math.exp(-q * q) * weich(.35, .72, fbm(x / 70, y / 36, 6))
    }, '#ffdca4', [.35, 1.1], .85))
  ebene('tw1', 6, '', sterne(21, [0, -20, W, 820], { n: 120, staub: 1500, dichte: (x, y) => .3 + .7 * weich(60, 300, Math.hypot(x - SX, y - SY)) }))
  ebene('tw2', 6, '', sterne(22, [0, -20, W, 820], { n: 120 }))
  ebene('glow', 8, `${SX}_${SY}`, schein(SX, SY, 230, '#ffe0a4', .6), sonnenstern(SX, SY, 105))

  /* Ferne Brocken im Dunst der Bahn */
  const r = rnd(4), fern = [], mittel = []
  for (let i = 0; i < 46; i++) {
    const x = r() * 1240 - 20, y = 300 + 170 * weich(200, 1000, x) + (r() - .5) * 190, q = 3 + r() ** 2 * 13
    fern.push(brocken(100 + i, x, y, q, ST[i % 3], { licht: LI, facetten: 3, ecken: 8 }))
  }
  for (const [x, y, q, s] of [[620, 640, 34, 0], [700, 116, 20, 1], [1130, 600, 46, 1], [520, 92, 13, 2], [1050, 380, 17, 0], [420, 180, 19, 0], [870, 700, 26, 2], [90, 120, 27, 1]]) mittel.push(brocken(200 + x, x, y, q, ST[s], { licht: LI, krater: q > 25 ? [[.2, -.1, .22], [-.3, .2, .14]] : [], ecken: 12 }))
  ebene('drift', 18, '12', ...fern)
  ebene('bob', 40, '3', ...mittel)

  /* Der große Brocken mit der Mine */
  const g = brocken(7, 196, 690, 372, ST[0], { licht: LI, streck: [1.02, .8], ecken: 26, rau: .05, facetten: 46, krater: [[-.42, -.36, .13], [.6, -.02, .085], [.44, .3, .15], [-.1, .16, .09], [.74, .2, .05], [-.62, .02, .1], [.2, .06, .05], [.62, -.24, .04]] })
  const MX = 244, MY = 452
  ebene('static', 62, '', g,
    /* Grube: Terrassen, Glut in der Tiefe, Gerüste */
    E(MX, MY + 4, 156, 45, '#ffe2ae'), E(MX, MY + 8, 150, 41, '#4a2838'), E(MX - 5, MY + 14, 132, 34, '#8a4a3c'), E(MX - 5, MY + 18, 124, 30, '#3c2034'), E(MX - 6, MY + 23, 104, 23, '#a2523a'), E(MX - 6, MY + 27, 96, 19, '#2c162c'),
    schein(MX - 6, MY + 30, 170, '#ff8a35', .9, 54), E(MX - 6, MY + 30, 66, 12, '#ff9a45'), E(MX - 6, MY + 31, 48, 8, '#ffe08a'), E(MX - 6, MY + 32, 26, 4, '#fffbe6'),
    ...[-118, -72, 78, 116].map((q, i) => D.mast(MX + q, MY + (i % 3 ? 2 : 12), 54 + i % 2 * 14, 13, '#2a1833', '#ffc98a') + schein(MX + q, MY - 54 - i % 2 * 14 + (i % 3 ? 2 : 12), 22, '#ffe08a', .9) + K(MX + q, MY - 54 - i % 2 * 14 + (i % 3 ? 2 : 12), 2.6, '#fffbe6')),
    /* kleine Station am Grubenrand */
    G('rotate(27 408 502)', P('M378 497l-4 12h12ZM430 497l-2 12h12Z', C.kern), D.modul(31, 372, 474, 70, 25, { huelle: C, fenster: 3, spanten: 3, fg: .15 }), D.kuppel(32, 392, 475, 14, 13, { gruen: [], licht: '#ffd06b' })))
  /* Sprengung: Druckstrahlen, Staub, glühende Trümmer */
  const bal = [], q = rnd(12)
  for (let i = 0; i < 18; i++) {
    const a = -Math.PI / 2 + (q() - .5) * 2, l = 26 + q() * 104
    bal.push([MX - 6 + Math.cos(a) * l * 1.05, MY + 14 + Math.sin(a) * l, 24 - l * .1 + q() * 8])
  }
  ebene('puff', 62, `${MX - 6}_${MY + 26}`, ...Array.from({ length: 27 }, (_, i) => {
    const a = -Math.PI / 2 + (i - 13) * .095, l = 120 + q() * 190
    return P(strich([[MX - 6, MY + 26], [MX - 6 + Math.cos(a) * l * .5, MY + 26 + Math.sin(a) * l * .5], [MX - 6 + Math.cos(a) * l, MY + 26 + Math.sin(a) * l]], [3, 9 + q() * 9, 0], { m: 2 }), ['#ff9a45', '#ffd77a', '#e0623a'][i % 3], { opacity: .6 })
  }), wolke(13, bal, ['#5a2f3f', '#94503f', '#cc7d4a', '#f2b56a', '#ffe9ae'], { licht: [.1, .9], kinder: 3 }),
    ...Array.from({ length: 40 }, () => {
      const a = -Math.PI / 2 + (q() - .5) * 1.9, l = 90 + q() * 190, x = MX - 6 + Math.cos(a) * l, y = MY + 12 + Math.sin(a) * l, s = 1.6 + q() * 4.4
      return P(eckig([0, 1, 2, 3].map(k => [x + Math.cos(k * 1.6 + l) * s * (.7 + q() * .6), y + Math.sin(k * 1.6 + l) * s])), q() < .4 ? '#ffd77a' : q() < .6 ? '#e8b27c' : '#6b3c45')
    }))

  /* Die Pallas: Schleppgerüst, Container, Bohrarm, Fördertrichter */
  const s = [], cont = ['#e85a35', '#f0b84a', '#2f8f98', '#c23f45', '#f08a45', '#356a9c']
  s.push(...[[-200, 30, -326, 156], [-150, 36, -302, 206], [-100, 38, -284, 270]].map(([a, b, c, d]) => S(`M${a} ${b}Q${(a + c) / 2 + 18} ${(b + d) / 2 + 20} ${c} ${d}`, '#0c1029', 3.4) + S(`M${a} ${b}Q${(a + c) / 2 + 18} ${(b + d) / 2 + 18} ${c} ${d}`, '#ffdca4', 1.1) + K(c, d, 5, '#2a1833') + K(c + 1, d - 1, 2.6, '#ffdca4')))
  s.push(R(-40, -9, 350, 18, C.kern, 3), R(-40, -9, 350, 5, C.saum, 2), ...Array.from({ length: 15 }, (_, i) => S(`M${-34 + i * 23} 9l11 -15l11 15`, C.mittel, 1.6)))
  for (let i = 0; i < 6; i++) for (const y of [-1, 1]) {
    const x = 8 + i * 33, c = cont[(i * 2 + (y > 0 ? 3 : 0)) % 6], t = y < 0 ? -41 : 11
    s.push(R(x, t, 29, 30, c, 2), R(x, t, 29, 9, Z.mix(c, '#ffffff', .4), 2), R(x + 21, t, 8, 30, Z.mix(c, '#1a1030', .1)), R(x, t + 21, 29, 9, Z.mix(c, '#1a1030', .55), 2), ...[7, 14].map(a => R(x + a, t + 3, 1.8, 24, Z.mix(c, '#1a1030', .4))), R(x + 1, t, 27, 1.8, '#fff3d6'))
  }
  /* Triebwerke rechts */
  s.push(...[-26, 0, 26].map(y => P(`M306 ${y - 9}h20l22 -8v34l-22 -8h-20Z`, C.dunkel) + P(`M306 ${y - 9}h20l22 -8v10h-42Z`, C.hell) + P(`M306 ${y + 5}h42v12l-22 -8h-20Z`, C.kern) + R(346, y - 17, 4, 34, '#241a38', 2) + R(349, y - 11, 3, 22, '#4fc4d4', 1.5)))
  /* Radiatoren oben */
  s.push(...[0, 1, 2, 3].map(i => P(eckig([[222 + i * 20, -9], [237 + i * 20, -9], [237 + i * 20, -92], [222 + i * 20, -92]]), '#f2d9b4') + P(eckig([[222 + i * 20, -9], [229 + i * 20, -9], [229 + i * 20, -92], [222 + i * 20, -92]]), '#a77a6e') + S(`M${222 + i * 20} -46h15`, C.kern, 1.4)))
  /* Rumpf und Brücke */
  s.push(D.modul(41, -214, -40, 206, 82, { huelle: C, fenster: 5, streifen: '#f0a53a', spanten: 5, fg: .1, rund: 17 }))
  s.push(beschnitten('M-120 -40l12 -34h66l12 34Z', R(-130, -80, 110, 44, C.mittel), P('M-70 -80h50v44h-40Z', C.hell), R(-130, -52, 110, 14, C.dunkel, 0, { opacity: .6 })), P('M-104 -66h56l5 15h-66Z', '#1c2747'), P('M-101 -64h22l-8 11h-19Z', '#ffd77a'), P('M-74 -64h23l4 11h-34Z', '#ffc05a'), S('M-108 -74h66', C.saum, 2.4), D.schuesselAn(-136, -49, 13, -120, C), S('M-136 -50v12M-62 -74v-34M-52 -74v-20', C.mittel, 2.2), ...[0, 1, 2, 3, 4, 5].map(i => P(`M${-206 + i * 12} 30l8 -10h6l-8 10Z`, i % 2 ? '#241a38' : '#f0a53a')))
  /* Bohrarm mit Gelenken */
  const arm = [[-206, 6], [-272, -34], [-322, 40], [-336, 104]]
  s.push(S(eckig(arm.slice(0, 3), false), C.kern, 15), S(eckig(arm.slice(0, 3), false), C.mittel, 10), S(eckig(arm.slice(0, 3).map(([x, y]) => [x + 2, y - 2]), false), C.saum, 2.6), S('M-322 40L-334 84', C.kern, 13), S('M-322 40L-334 84', '#f0a53a', 8.500), ...arm.slice(0, 3).map(([x, y]) => K(x, y, 11, C.kern) + K(x, y, 7.500, '#f0a53a') + K(x + 1.500, y - 1.500, 3, C.saum)),
    P('M-352 78l34 8l-26 48Z', C.mittel), P('M-338 81l20 5l-26 48Z', C.saum), ...[0, 1, 2].map(i => S(`M${-349 + i * 2.6} ${90 + i * 12}l${26 - i * 8} 5`, C.kern, 2.4)))
  ebene('bob', 86, '1', G('translate(762 300) rotate(-7)', schein(-110, 20, 190, '#ff9a45', .2), ...s))
  ebene('blink', 86, '1_b1', schein(687, 200, 22, '#ff5a4a', .9), K(687, 200, 3, '#fff0ea'))
  ebene('blink', 86, '4_b1', schein(1108, 226, 24, '#ffd06b', .9), K(1108, 226, 3.2, '#fffbe6'))
  /* Schlepper und Leute am Seil */
  ebene('glut', 100, '200_605_574', schein(618, 576, 46, '#8fe0ee', .7, 22))
  ebene('flamme', 100, '200_605_574', G('translate(560 566) rotate(10)', D.strahl(46, 0, -50, 9, ['#3f9fc0', '#8fe0ee', '#ffffff'])))
  ebene('fly', 100, '200', G('translate(560 566) rotate(10)', P('M-32 -13q0 -5 6 -5h44q12 2 26 14q-4 16 -20 18h-50q-6 0 -6 -5Z', C.mittel), P('M-32 -13q0 -5 6 -5h44q10 2 18 8h-68Z', C.hell), P('M-32 6h74q-6 8 -18 8h-50q-6 0 -6 -5Z', C.kern), R(-32, -2, 74, 4, '#e85a35'), P('M-26 -14h14v11h-16v-8Z', '#1c2747'), P('M-25 -13h8l-6 9h-4Z', '#ffd77a'), S('M-34 4l-22 -3', C.mittel, 4), brocken(77, -72, 2, 20, ST[1], { licht: LI, ecken: 9 })))
  ebene('leine', 62, 's_446_512', S(kurve([[446, 512], [460, 472], [486, 440], [508, 446]]), '#ffe9bf', 1.5), D.astronaut(508, 482, 58, '#e85a35', { huelle: C, licht: 1, pose: 'schwebt', flip: 1, dreh: 12 }))
  ebene('staub', 104, '0_180_1200_460_#ffd9a0_14')
  /* Vordergrund: unscharf wirkende dunkle Brocken mit hartem Saum */
  const V = { saum: '#ffb66b', licht: '#5a2f42', grund: '#33192f', dunkel: '#1a0c20', tief: '#0b0514' }
  ebene('drift', 130, '34', brocken(91, 1090, 800, 158, V, { licht: LI, streck: [1.2, .8], krater: [[-.2, -.3, .13], [.3, -.1, .1]] }), brocken(92, 806, 814, 50, V, { licht: LI }), brocken(93, -30, 330, 70, V, { licht: LI }), brocken(94, 1230, 330, 52, V, { licht: LI }), brocken(95, 930, 756, 17, V, { licht: LI }), brocken(96, 700, 742, 11, V, { licht: LI }))
}
