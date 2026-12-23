/* Heimkehr: Abend über der Missionskontrolle. Die Kapsel sinkt an drei Fallschirmen, im Garten warten die Leute, und Pia winkt.
   Der Apfelbaum, die Beete und die offene Tür kommen im letzten Fall vor. */
import * as Z from '../pinsel.mjs'
import * as D from '../dinge.mjs'
const { P, S, K, E, R, G, F, strich, kurve, huegel, koernung, schein, verlauf, sterne, schwung, eckig, beschnitten, weich, fbm, noise, rnd, lerp, clamp, wolke, mix, funkel } = Z
const W = 1200, H = 800, SX = 236, SY = 452
const C = { hell: '#fff0d4', mittel: '#e8c6a4', dunkel: '#a9708a', kern: '#4a2d5e', saum: '#fffaf0', wider: '#f08a5a' }

/* Baum: Stamm, Äste, Laubballen in Pinselblättern */
const baum = (seed, x, y, h, toene, o = {}) => {
  const r = rnd(seed), out = [], s = h * .055
  out.push(P(strich([[x, y], [x - h * .02, y - h * .26], [x + h * .03, y - h * .52]], [s * 2.4, s * 1.5, s], { m: 3 }), o.stamm || '#3a1f3a'), P(strich([[x, y - h * .2], [x + h * .12, y - h * .4], [x + h * .24, y - h * .52]], [s * 1.2, s * .8, s * .3]), o.stamm || '#3a1f3a'), P(strich([[x, y - h * .26], [x - h * .13, y - h * .42], [x - h * .23, y - h * .54]], [s * 1.2, s * .8, s * .3]), o.stamm || '#3a1f3a'), P(strich([[x - s * .6, y], [x - h * .035, y - h * .26], [x, y - h * .46]], [0, s * .5, 0]), '#d9775a'))
  const mit = Array.from({ length: o.ballen || 9 }, (_, i) => [x + (r() - .5) * h * .62, y - h * (.5 + r() * .42), h * (.13 + r() * .08)])
  toene.forEach((c, k) => {
    for (const [a, b, q] of mit) for (let i = 0; i < 30; i++) {
      const w = r() * 6.283, g = Math.sqrt(r()) * q * (1.12 - k * .13), px = a + Math.cos(w) * g - k * q * .16, py = b + Math.sin(w) * g * .86 - k * q * .13, l = q * (.2 + r() * .22), dr = w + (r() - .5) * 1.6
      out.push(P(strich([[px, py], [px + Math.cos(dr) * l * .5, py + Math.sin(dr) * l * .42], [px + Math.cos(dr) * l, py + Math.sin(dr) * l * .9]], [0, l * .52, 0], { m: 1 }), c))
    }
  })
  for (let i = 0; i < (o.aepfel || 0); i++) {
    const [a, b, q] = mit[i % mit.length], px = a + (r() - .5) * q * 1.7, py = b + (r() - .2) * q
    out.push(K(px, py, h * .017, '#c92f3c'), K(px - h * .005, py - h * .005, h * .007, '#ffb0a0'))
  }
  return Z.grob(out.join(''))
}

/* Schlagschatten: Die Sonne steht tief hinter dem Garten, Schatten laufen von ihrem Fußpunkt am Horizont weg auf den Betrachter zu */
const HY = 500, wurf = (x, y, k) => [SX + (x - SX) * k, HY + (y - HY) * k]
const schatten = (a, b, y, k, op = .45) => P(eckig([[a, y], [b, y], wurf(lerp(a, b, .9), y, k), wurf(lerp(a, b, .1), y, k)]), '#0b2440', { opacity: op })

export default ({ ebene }) => {
  ebene('static', 6, '',
    R(0, 0, W, H, verlauf(0, 0, 0, 500, [0, '#141a4a'], [.24, '#34307a'], [.45, '#8a3f86'], [.64, '#e0607a'], [.82, '#ff9a62'], [1, '#ffd27e'])),
    schein(SX, SY, 620, '#ffc46a', .8, 380), schein(SX, SY, 260, '#fff0b8', .9),
    schwung(11, [[-90, 210], [240, 130], [620, 190], [980, 90], [1290, 130]], [80, 170, 170, 160, 100], ['#2b2a72', '#5a3a94', '#a04a92', '#3a3a8c', '#1c2260'], { n: 46, a: .55, hauch: .14, mitte: true }),
    koernung(13, 2600, [0, 0, W, 260], (x, y) => .5 * (1 - y / 260), '#0c1038', [.4, 1.2], .5))
  const dicht = (x, y) => Math.hypot(x - 940, y - 94) < 70 ? 0 : 1 - weich(90, 300, y)
  ebene('tw1', 6, '', sterne(21, [0, -20, W, 320], { n: 90, staub: 1300, dichte: dicht }))
  ebene('tw2', 6, '', sterne(22, [0, -20, W, 320], { n: 90, dichte: dicht }))
  /* Mond, daneben ein heller Punkt: Saturn, wo Mira und Theia geblieben sind */
  ebene('static', 10, '', schein(936, 96, 92, '#ffe6d0', .4), P('M948 60A38 38 0 1 0 968 124A46 46 0 0 1 948 60Z', '#fff0d8'), koernung(5, 260, [896, 58, 50, 74], () => .5, '#c98aa4', [.4, 1.1], .7), schein(1066, 160, 26, '#ffe2a0', .7), E(1066, 160, 7.500, 1.900, '#ffe2a0', { transform: 'rotate(-18 1066 160)' }), K(1066, 160, 3, '#fff6dc'))
  ebene('meteor', 10, '')
  /* Wolken: lange Pinselzüge, von unten angestrahlt */
  ebene('drift', 16, '16',
    schwung(31, [[640, 262], [820, 236], [1010, 262], [1320, 214]], [26, 84, 100, 70], ['#5a2f7a', '#a04a8a', '#e87088', '#ffb07a'], { n: 44, a: .85, hauch: .4, start: .5 }),
    schwung(32, [[-120, 318], [120, 296], [360, 322], [620, 300]], [40, 66, 60, 10], ['#8a3f86', '#e0607a', '#ff9a62', '#ffe09a'], { n: 40, a: .85, hauch: .4 }))
  ebene('drift', 24, '28',
    schwung(33, [[520, 372], [760, 350], [1000, 376], [1320, 340]], [16, 60, 74, 60], ['#b04a80', '#f07a74', '#ffb870', '#ffe4a0'], { n: 40, a: .85, hauch: .35 }),
    schwung(34, [[-120, 398], [60, 384], [240, 396], [460, 380]], [30, 40, 34, 6], ['#f07a74', '#ffb870', '#fff0b8'], { n: 24, a: .8, hauch: .35 }))
  ebene('glow', 12, `${SX}_${SY}`, K(SX, SY, 46, '#fff8dc'), schein(SX, SY, 130, '#ffffff', .7))

  /* Kapsel an drei Fallschirmen */
  const schirm = (x, y, w, s) => {
    const o = [], d = `M${-s} 0C${F(-s * 1.05)} ${F(-s * 1.12)} ${F(s * 1.05)} ${F(-s * 1.12)} ${s} 0Q${F(s * .8)} ${F(-s * .16)} ${F(s * .6)} 0Q${F(s * .4)} ${F(-s * .16)} ${F(s * .2)} 0Q0 ${F(-s * .16)} ${F(-s * .2)} 0Q${F(-s * .4)} ${F(-s * .16)} ${F(-s * .6)} 0Q${F(-s * .8)} ${F(-s * .16)} ${-s} 0Z`, b = [-1, -.6, -.2, .2, .6, 1], cs = ['#ffb07a', '#fff4dc', '#ff8a5a', '#f0d2c0', '#c23f5a']
    for (let i = 0; i < 5; i++) o.push(P(`M${F(b[i] * s)} 4C${F(b[i] * s * 1.05)} ${F(-s * .8)} ${F(b[i] * s * .4)} ${F(-s)} 0 ${F(-s)}C${F(b[i + 1] * s * .4)} ${F(-s)} ${F(b[i + 1] * s * 1.05)} ${F(-s * .8)} ${F(b[i + 1] * s)} 4Z`, cs[i]))
    return G(`translate(${x} ${y}) rotate(${w})`, P(d, '#ff8a5a'), beschnitten(d, ...o, koernung(x, 500, [0, -s, s, s], (a, b) => a / s, '#5a1f4a', [.4, 1], .8), P(`M${-s} 0Q${F(-s * .8)} ${F(-s * .3)} ${F(-s * .3)} ${F(-s * .06)}Q0 ${F(-s * .26)} ${F(s * .3)} ${F(-s * .06)}Q${F(s * .8)} ${F(-s * .3)} ${s} 0Z`, '#5a1f4a', { opacity: .4 })), S(`M${F(-s * .97)} ${F(-s * .14)}C${F(-s * .9)} ${F(-s * .72)} ${F(-s * .5)} ${F(-s * .84)} 0 ${F(-s * .84)}`, '#fff6dc', 2))
  }
  const leinen = [[-62, -112, -16], [0, -134, 0], [62, -112, 16]].flatMap(([x, y, w]) => [-1, -.6, -.2, .2, .6, 1].map(t => {
    const a = w * Math.PI / 180
    return S(`M${F(x + Math.cos(a) * 34 * t)} ${F(y + Math.sin(a) * 34 * t)}L${F(t * 3)} -26`, '#ffe2c4', .7, { opacity: .8 })
  }))
  ebene('sink', 34, '800_130', G('translate(800 300)', ...leinen, schirm(-62, -112, -16, 34), schirm(62, -112, 16, 34), schirm(0, -134, 0, 36),
    P('M-13 -26h26l15 38q-28 12 -56 0Z', C.mittel), beschnitten('M-13 -26h26l15 38q-28 12 -56 0Z', P('M-32 20V-30H-4L-10 20Z', C.hell), P('M10 -30H32V20H16Z', C.dunkel), R(-30, 0, 60, 5, '#ff6b3d'), koernung(6, 260, [0, -26, 30, 44], (x, y) => x / 26, C.kern, [.4, .9], .8)), P('M-28 12q28 12 56 0l-3 7q-25 9 -50 0Z', '#5a2f3a'), P('M-26 17q14 6 26 5', '#ff9a5a', { opacity: 0 }), D.fenster(-3, -11, 5.500), R(8, 7, 9, 3, C.kern, 1), S('M-13 -26L-28 12', C.saum, 1.6)))
  ebene('fly', 20, '200', P(strich([[560, 214], [700, 176], [860, 148]], [0, 3, 0]), '#ffe2c4', { opacity: .6 }), P('M548 218l16 -7l3 4l-14 5Z', '#2a1f4a'))

  /* Hügelketten, dazwischen ein See */
  ebene('static', 45, '',
    P(huegel([[-20, 470], [110, 440], [250, 462], [420, 428], [610, 458], [800, 420], [980, 452], [1220, 416]], 560), verlauf(0, 420, 0, 540, [0, '#9a4a86'], [1, '#f08a7a'])),
    P(huegel([[-20, 494], [160, 474], [380, 490], [600, 470], [840, 488], [1040, 466], [1220, 484]], 580), verlauf(0, 470, 0, 570, [0, '#6a3576'], [1, '#c0607a'])),
    ...Array.from({ length: 60 }, (_, i) => {
      const x = i * 21 - 20 + (i * 37 % 13), y = 486 + Math.sin(i * .5) * 6, h = 9 + (i * 53 % 17)
      return P(strich([[x, y + 4], [x + .5, y - h * .4], [x, y - h]], [h * .55, h * .4, 0], { m: 1 }), '#532a66')
    }),
    R(-20, 500, 560, 30, verlauf(0, 500, 0, 530, [0, '#ffd98a'], [1, '#e8708a'])), ...Array.from({ length: 24 }, (_, i) => P(strich([[SX - 170 + (i * 67 % 330), 503 + i * 1.1], [SX - 130 + (i * 67 % 330), 502.500 + i * 1.1], [SX - 90 + (i * 67 % 330), 503 + i * 1.1]], [0, 1.8, 0], { m: 1 }), i % 3 ? '#fff6cc' : '#a04a8a', { opacity: .8 })))

  /* Garten */
  const wiese = huegel([[-20, 528], [200, 518], [480, 512], [760, 508], [1000, 512], [1220, 504]], 830), q = rnd(9)
  ebene('static', 100, '',
    P(wiese, verlauf(0, 506, 0, 800, [0, '#c9a452'], [.12, '#5f9a52'], [.4, '#2a6a55'], [1, '#12304a'])),
    beschnitten(wiese, schein(190, 520, 460, '#ffe08a', .7, 70),
      ...[[-40, 570, 420, '#e0c25a'], [330, 556, 300, '#9ac25a'], [700, 574, 420, '#3f8a5c'], [-60, 640, 480, '#4a9a5a'], [540, 660, 500, '#1f5a54'], [100, 716, 520, '#2a6f58']].map(([x, y, l, c], i) => P(strich([[x, y], [x + l * .4, y - 12], [x + l, y + 5]], [0, 18 + i * 3, 0]), c, { opacity: .6 })),
      /* Weg zur Tür */
      P('M628 566C612 606 566 650 520 700C486 742 470 790 462 830H640C640 770 654 720 670 668C680 630 684 596 684 566Z', verlauf(0, 566, 0, 820, [0, '#ffd9a0'], [.4, '#c98a86'], [1, '#6a4a78'])), P(strich([[628, 568], [588, 632], [520, 702], [462, 826]], [1, 4, 5, 5]), '#fff0cc'),
      ...Array.from({ length: 9 }, (_, i) => P(strich([[lerp(618, 480, i / 8), 590 + i * 26], [lerp(648, 560, i / 8), 594 + i * 26], [lerp(676, 642, i / 8), 590 + i * 26]], [0, 1 + i * .3, 0]), '#7a4a74', { opacity: .55 })),
      koernung(41, 5200, [0, 510, W, 300], (x, y) => (.1 + .6 * weich(560, 800, y)) * weich(.35, .7, fbm(x / 80, y / 30, 5)), '#0b2440', [.45, 1.2], .6)),
    /* Grasbüschel */
    Z.grob(Array.from({ length: 330 }, () => {
      const x = q() * 1220 - 10, y = 520 + q() ** 1.2 * 270
      if (x > 440 && x < 690 && y > 560) return ''
      const h = 4 + (y - 510) * .05 + q() * 5, n = (q() - .5) * h
      return P(strich([[x, y], [x + n * .4, y - h * .6], [x + n, y - h]], [h * .2, h * .16, 0], { m: 1 }), x < 520 && q() < .6 ? '#d9c25a' : q() < .5 ? '#4fa05e' : '#1a4a50')
    }).join('')))

  /* Missionskontrolle: flacher Bau mit weitem Dach, Glasfront, Balkon */
  const h = [], by = 562
  h.push(schatten(438, 994, by + 6, 1.42, .4), R(452, 452, 520, by - 452, '#3a2458'))
  for (let i = 0; i < 9; i++) {
    const x = 462 + i * 56, d = eckig([[x, 464], [x + 50, 464], [x + 50, by - 4], [x, by - 4]])
    if (i === 3) continue
    h.push(P(d, verlauf(0, 464, 0, by, [0, '#ffb65a'], [.5, '#ffe09a'], [1, '#ffc46a'])), beschnitten(d,
      P(eckig([[x - 4, 464], [x + 20, 464], [x + 2, by], [x - 20, by]]), '#fff8dc', { opacity: .55 }), i % 2 ? R(x + 6, 520, 34, 5, '#7a3a4a') + R(x + 11, 505, 11, 14, '#4a7fb0', 1) + R(x + 24, 503, 13, 16, '#5a9a94', 1) + R(x + 9, 525, 3, 40, '#7a3a4a') + R(x + 34, 525, 3, 40, '#7a3a4a') : R(x + 4, 476, 40, 24, '#2a3a6a', 1) + S(kurve(Array.from({ length: 6 }, (_, k) => [x + 7 + k * 7, 488 + Math.sin(k * 1.7 + i) * 6])), '#7fe0c8', 1.4),
      i % 3 !== 1 ? D.mensch(x + 24 + i % 2 * 5, by + 4, 52, { jacke: ['#5a2450', '#451c44'], haut: ['#5a2450', '#451c44'], haar: '#451c44', hose: ['#451c44', '#451c44'], pose: i % 2 ? 'steht' : 'winkt', flip: i > 4, saum: '#ffd98a' }) : ''))
  }
  /* Tür steht offen, Licht fällt auf den Weg */
  /* Die Türhöhe passt zu den Leuten, darüber ein Oberlicht. Das offene Blatt kommt auf uns zu, wird also oben und unten größer */
  h.push(R(628, 468, 56, by - 468, '#2a1a44'), R(634, 472, 44, 16, '#ffd98a'), R(634, 494, 44, by - 494, '#fff0b4'), R(634, 494, 14, by - 494, '#fffbe4'), P(eckig([[678, 494], [704, 492], [704, by + 9], [678, by]]), '#2f8f94'), P(eckig([[678, 494], [688, 493], [688, by + 3.5], [678, by]]), '#7fd1c4'), K(699, 536, 2.200, '#ffe09a'))
  /* Walmdach: Wir stehen tiefer als das Dach und sehen nur die Schräge, die zu uns zeigt. First und Traufe laufen parallel */
  h.push(P(eckig([[422, 448], [478, 412], [954, 412], [1010, 448]]), verlauf(422, 0, 1010, 0, [0, C.saum], [.3, C.hell], [.6, C.mittel], [1, C.dunkel])), ...[424, 436].map(y => S(`M${F(422 + (448 - y) * 1.555)} ${y}H${F(1010 - (448 - y) * 1.555)}`, C.dunkel, 1, { opacity: .45 })), R(478, 410, 476, 3, C.saum, 1), R(420, 446, 592, 7, C.mittel, 1), R(420, 446, 592, 2, C.saum), R(430, 453, 572, 4, C.kern))
  h.push(R(966, 452, 14, by - 452, C.dunkel), R(444, 454, 12, by - 454, C.hell), R(452, 454, 5, by - 454, C.dunkel), R(436, by - 6, 560, 12, C.mittel, 2), R(436, by - 6, 560, 3, C.saum, 1), R(436, by + 3, 560, 4, C.kern))
  /* Dachgarten, Antennen, große Schüssel */
  h.push(S('M830 411v-46M854 411v-30M842 411v-20', C.kern, 2.600), K(830, 364, 3, '#ffd06b'), P('M884 411q2 -20 26 -20t26 20Z', C.kern), P('M886 411q2 -17 22 -18q-10 6 -11 18Z', C.hell))
  h.push(schatten(346, 412, by + 6, 1.8, .35), P(eckig([[344, by + 6], [372, 470], [386, 470], [414, by + 6], [402, by + 6], [380, 494], [356, by + 6]]), C.kern), P(eckig([[344, by + 6], [372, 470], [376, 470], [352, by + 6]]), C.hell), S('M358 532h42M366 506h26', C.kern, 3), D.schuessel(376, 448, 62, -46, { ...C, akzent: '#ff6b3d' }))
  h.push(schein(656, by + 20, 130, '#ffe08a', .6, 22))
  ebene('static', 100, '', ...h)
  ebene('blink', 100, '1', schein(830, 364, 24, '#ffd06b', .9), K(830, 364, 3, '#fffbe6'))

  /* Apfelbaum, Bank, Beete */
  ebene('wiege', 100, '1066_640_1', E(1128, 654, 150, 13, '#0b2440', { opacity: .5, transform: 'rotate(9 1128 654)' }), schatten(1050, 1082, 643, 1.1, .5), baum(61, 1066, 644, 272, ['#173a4a', '#1f5a50', '#3f8a52', '#9ab84e', '#ffd06b'], { aepfel: 15, ballen: 11 }))
  const beet = (x, y, w, s) => {
    const r = rnd(s), o = [schatten(x, x + w, y + 15, 1.13, .4)]
    for (let i = 0; i < w / 7; i++) {
      const a = x + 5 + r() * (w - 10), hh = 14 + r() * 24
      for (const v of [-.7, 0, .6]) o.push(P(strich([[a, y], [a + v * hh * .3, y - hh * .6], [a + v * hh * .7, y - hh]], [1, 4.500, 0], { m: 1 }), ['#1f6a50', '#4fae5c', '#b8d85a'][Math.floor(r() * 3)]))
      if (r() < .5) o.push(K(a, y - hh * .7, 2.600, ['#ff6b4d', '#ffd15a', '#ff8fb0'][Math.floor(r() * 3)]))
    }
    return Z.grob(o.join('')) + P(eckig([[x - 3, y - 2], [x + w + 3, y - 2], [x + w, y + 16], [x, y + 16]]), '#8a4a4a') + R(x - 3, y - 2, w + 6, 4, '#ffc48a') + R(x, y + 9, w, 7, '#5a2a44')
  }
  ebene('static', 100, '', beet(84, 612, 92, 1), beet(196, 604, 84, 2), beet(126, 662, 104, 3), beet(250, 650, 92, 4),
    /* Leute: Quast mit Klemmbrett, zwei aus der Kontrolle, Pia winkt */
    ...[[742, 640], [788, 634], [400, 616], [690, 652]].map(([x, y]) => schatten(x - 11, x + 11, y - 2, x < 500 ? 1.5 : 1.2, .5)),
    D.mensch(742, 640, 106, { jacke: ['#4a5a94', '#2a3260'], hose: ['#3a3050', '#241c3c'], haar: '#d9c4b8', pose: 'steht', saum: '#ffd98a' }), D.mensch(790, 634, 100, { jacke: ['#ff8a4c', '#b8433f'], haut: ['#a8674c', '#7a4038'], haar: '#241428', lang: true, pose: 'zeigt', saum: '#ffe2a0' }), G('translate(742 640) scale(1.15)', P(eckig([[6, -62], [24, -66], [26, -44], [9, -42]]), '#fff0d4'), S('M10 -58l11 -2M11 -53l11 -2', '#7a5a74', 1.2)),
    D.mensch(400, 616, 88, { jacke: ['#5ab0a4', '#2a6a74'], haut: ['#ffd0a8', '#d9907a'], haar: '#8a3f2a', pose: 'steht', saum: '#ffe2a0' }))
  ebene('hop', 100, '7', D.mensch(684, 654, 74, { jacke: ['#ffd15a', '#e0893c'], hose: ['#3f6ab0', '#2a3f7a'], haut: ['#f6c49c', '#cf8a68'], haar: '#5a2a24', lang: true, pose: 'winkt', saum: '#fff0c0' }))
  /* Gartenbank */
  ebene('static', 100, '', schatten(850, 950, 671, 1.12), S('M856 670v-40M944 670v-40M860 652h80', '#2a1a3a', 4), ...[626, 634, 648].map((y, i) => R(848, y, 104, 5, i < 2 ? '#d98a5a' : '#ffb87a', 1)), R(848, 626, 104, 1.600, '#ffe2b0'))
  ebene('gluehen', 104, '40_540_1120_230_#ffe98a_22')
  /* Vordergrund: Gras und Blüten als dunkle Silhouetten mit Abendsaum */
  const g = [], r = rnd(77)
  g.push(P(huegel([[-170, 742], [60, 746], [260, 778], [460, 800], [700, 806], [940, 784], [1160, 748], [1370, 738]], 960), '#0b1c3a'))
  for (let i = 0; i < 230; i++) {
    const x = -160 + r() * 1520, m = Math.abs(x - 590) / 600, y = 812 - 62 * weich(.15, 1, m), hh = (20 + r() * 74) * (.35 + m), n = (r() - .4) * hh * .7
    g.push(P(strich([[x, y + 10], [x + n * .3, y - hh * .5], [x + n, y - hh]], [3.600, 3.200, 0], { m: 1 }), r() < .7 ? '#0b1c3a' : r() < .5 ? '#173a4e' : '#2a5a52'))
    if (r() < .2 && m > .3) {
      const c = ['#ff8f8a', '#ffd15a', '#d98ae0', '#fff0d4'][Math.floor(r() * 4)], a = x + n, b = y - hh
      for (let k = 0; k < 6; k++) g.push(P(strich([[a, b], [a + Math.cos(k * 1.05) * 4, b + Math.sin(k * 1.05) * 3], [a + Math.cos(k * 1.05) * 8, b + Math.sin(k * 1.05) * 6]], [1, 4.500, 0], { m: 1 }), c))
      g.push(K(a, b, 2.200, '#5a2a24'))
    }
  }
  ebene('wiege', 128, '600_860_.6', Z.grob(g.join('')))
}
