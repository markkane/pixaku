/* Karte der Reise, hochkant. Die Lage der Himmelskörper muss zu COSMODOKU_MAPPOS in js/camp.js passen:
   Mars 76/86, Mond 46/64, Erde 30/72, Gürtel 70/56, Europa 37/33, Saturn 50/8 Prozent. */
import * as Z from '../pinsel.mjs'
const { P, S, K, E, R, G, F, strich, kurve, koernung, schein, verlauf, sterne, schwung, gasplanet, brocken, erde, krater, beschnitten, weich, fbm, noise, rnd, lerp, rampe, kreisPfad, kreisverlauf } = Z
export const groesse = [600, 1050]
const W = 600, H = 1050, SX = 86, SY = 1012

export default ({ ebene }) => {
  ebene('static', 100, '',
    R(0, 0, W, H, verlauf(0, H, W * .5, 0, [0, '#3a1a4a'], [.3, '#1f1650'], [.65, '#120f38'], [1, '#0a0922'])),
    schein(SX, SY, 640, '#a8405a', .5), schein(SX, SY, 380, '#ff8a4a', .6),
    schwung(11, [[-60, 470], [120, 330], [330, 400], [520, 300], [680, 180]], [90, 150, 170, 150, 100], ['#17123e', '#3b2170', '#8a3f94', '#3a3a9c', '#17123e'], { n: 48, a: .5, hauch: .1, mitte: true }),
    schwung(12, [[-60, 800], [110, 700], [300, 800], [470, 690], [680, 640]], [80, 150, 170, 150, 110], ['#1f1650', '#4a2a7a', '#1f5a9c', '#5a3a94', '#1a1444'], { n: 46, a: .5, hauch: .1, mitte: true }),
    schwung(13, [[-60, 90], [140, 170], [330, 60], [680, 90]], [60, 110, 110, 70], ['#17123e', '#2f2a74', '#6a3a80', '#17123e'], { n: 30, a: .5, hauch: .1, mitte: true }),
    koernung(14, 6500, [0, 0, W, H], (x, y) => weich(.45, .8, fbm(x / 90, y / 90, 7)) * .8, '#e6e0ff', [.35, .9], .8),
    /* Umlaufbahnen als trockene Pinselbögen */
    ...[300, 420, 568, 1000].map((q, i) => {
      const pts = Array.from({ length: 26 }, (_, k) => {
        const a = (-96 + k * 4.3) * Math.PI / 180
        return [SX + Math.cos(a) * q, SY + Math.sin(a) * q]
      })
      return P(strich(pts, [.5, 2.200, .8, 2, .5], { m: 1 }), '#ffe2b8', { opacity: .3 })
    }))
  ebene('tw1', 100, '', sterne(21, [0, 0, W, H], { n: 110, staub: 1500 }))
  ebene('tw2', 100, '', sterne(22, [0, 0, W, H], { n: 110 }))
  /* Sonne: brodelnde Scheibe mit Protuberanzen */
  const r = rnd(4), pro = []
  for (let i = 0; i < 44; i++) {
    const a = -Math.PI * .62 + i / 44 * Math.PI * .92, l = 14 + r() * 54, b = a + (r() - .5) * .5, q = 118
    pro.push(P(strich([[SX + Math.cos(a) * q, SY + Math.sin(a) * q], [SX + Math.cos((a + b) / 2) * (q + l * .7), SY + Math.sin((a + b) / 2) * (q + l * .7)], [SX + Math.cos(b) * (q + l), SY + Math.sin(b) * (q + l)]], [16, 9 + r() * 7, 0], { m: 2 }), ['#ff6a3a', '#ff9a45', '#ffc860'][i % 3], { opacity: .8 }))
  }
  ebene('pulse', 100, '0', schein(SX, SY, 330, '#ffb04a', .7), ...pro)
  const wirb = []
  for (let i = 0; i < 80; i++) {
    const a = r() * 6.283, q = Math.sqrt(r()) * 122, l = .2 + r() * .5, b = 2 + r() * 8
    wirb.push(P(strich([0, 1, 2, 3].map(k => [SX + Math.cos(a + k * l / 3) * (q + noise(k, i, 3) * 14), SY + Math.sin(a + k * l / 3) * (q + noise(k, i, 3) * 14)]), [0, b, b * .7, 0], { m: 2 }), ['#fff3b8', '#ffd15a', '#ff9a3a', '#f0662f'][Math.floor(r() * 4)], { opacity: .7 }))
  }
  ebene('static', 100, '', K(SX, SY, 128, kreisverlauf(SX - 24, SY + 20, 150, [0, '#fff6c4'], [.45, '#ffd667'], [.8, '#ff9a3f'], [1, '#f2622f'])), beschnitten(kreisPfad(SX, SY, 128), ...wirb))

  /* Asteroidengürtel: gemaltes Band mit Brocken */
  const bg = [], ST = [{ saum: '#ffe9bf', licht: '#e8b27c', grund: '#b87651', dunkel: '#6b3c45', tief: '#2a1833' }, { saum: '#f3f0ea', licht: '#c3bdc4', grund: '#8b859c', dunkel: '#4d4968', tief: '#1f1c3a' }]
  const auf = (a, q) => [SX + Math.cos(a) * q, SY + Math.sin(a) * q]
  for (let i = 0; i < 150; i++) {
    const a = -1.75 + r() * 1.55, [x, y] = auf(a, 548 + (r() + r() - 1) * 46), q = 1.4 + r() ** 3 * 9
    if (x > -20 && x < 620) bg.push(q < 3 ? K(x, y, q, i % 2 ? '#e8b27c' : '#c3bdc4') : brocken(100 + i, x, y, q, ST[i % 2], { licht: [-.5, .8], ecken: 8, facetten: 3 }))
  }
  ebene('static', 100, '', schwung(31, Array.from({ length: 9 }, (_, i) => auf(-1.78 + i * .2, 548)), [30, 60, 70, 70, 60, 50], ['#4a2c58', '#a0604f', '#e0a064', '#7a4a5a', '#3a2a5a'], { n: 46, a: .5, hauch: .12, mitte: true }))
  ebene('drift', 100, '7', ...bg, brocken(7, 420, 588, 21, ST[0], { licht: [-.5, .8], ecken: 12, krater: [[.2, -.2, .25], [-.3, .2, .16]] }))

  /* Planeten, Licht kommt immer von der Sonne links unten */
  ebene('static', 100, '',
    schein(456, 903, 78, '#ff8a5a', .4),
    gasplanet(41, 456, 903, 41, { grund: '#d9683f', licht: [-.93, .3], weit: .6, wirr: 2.6, schatten: '#1c0a30', roll: 18, striche: 34, strichfarben: ['#ffb47a', '#8f3636', '#f28a52'], baender: [[90, 74, '#fff2e4'], [52, 34, '#f0935a'], [26, 6, '#a8433a'], [2, -14, '#e8824c'], [-28, -46, '#94383a'], [-78, -90, '#fff2e4']], saum: '#ffe2b8', wider: '#8a5ad0' }),
    erde(5, 180, 756, 47, { licht: [-.36, .93], dreh: -14, kipp: 14, roll: 14, wolken: 26 }),
    schein(276, 672, 40, '#cfe0ff', .3), K(276, 672, 19, '#3a3563'), beschnitten(kreisPfad(276, 672, 19), K(271, 677, 19, '#a79cab'), K(268, 680, 16, '#e9ddd0'), krater(270, 676, 4, 3.400, { saum: '#fff6e2', licht: '#e9ddd0', grund: '#a99fae', dunkel: '#6d6590', tief: '#241f47' }, [-.5, .8]), krater(279, 684, 2.600, 2.200, { saum: '#fff6e2', licht: '#e9ddd0', grund: '#a99fae', dunkel: '#6d6590', tief: '#241f47' }, [-.5, .8]), koernung(6, 260, [257, 653, 38, 38], (x, y) => weich(262, 292, x - (y - 672) * .6), '#3a3563', [.4, .9], .9)),
    schein(360, 303, 168, '#f0a468', .34),
    gasplanet(5, 360, 303, 93, { grund: '#f3dcb8', roll: 12, kipp: 6, licht: [-.42, .9], weit: .62, schatten: '#140a30', wirr: 1.3, saum: '#fff6e0', wider: '#7a5ac0', glanz: '#fff6e0', striche: 70, strichfarben: ['#fff2d8', '#8f3f38', '#e8a06a', '#c96b48'], baender: [[90, 60, '#a9705c'], [54, 44, '#f6e4c4'], [40, 32, '#c98a66'], [24, 7, '#b3543c'], [18, 11, '#d47a4c'], [3, -5, '#fff2d8'], [-8, -21, '#a34a3a'], [-28, -36, '#e6b384'], [-42, -54, '#c07a5a'], [-62, -90, '#95625a']], wirbel: [[-22, -6, 17, 8, ['#f6dcb4', '#d9774f', '#b83a30', '#e8794c']]] }),
    schein(222, 346, 40, '#bfeaff', .5), K(222, 346, 17, '#2f4f94'), beschnitten(kreisPfad(222, 346, 17), K(218, 351, 17, '#a9d9f0'), K(216, 354, 14, '#f4fdff'), S('M205 350Q218 342 238 348M210 338Q222 350 226 364M206 358Q220 352 236 358', '#b8705a', 1.100)))
  /* Saturn mit Ringen */
  const CX = 300, CY = 84, CR = 40, NE = -13 * Math.PI / 180
  const ring = (q, w) => {
    const a = w * Math.PI / 180, x = Math.cos(a) * q * CR, y = Math.sin(a) * q * CR * .27
    return [CX + x * Math.cos(NE) - y * Math.sin(NE), CY + x * Math.sin(NE) + y * Math.cos(NE)]
  }
  const bahn = (v, b) => Array.from({ length: 15 }, (_, i) => {
    const q = 1.34 + i * .076
    return i === 9 ? '' : `<path d="${kurve(Array.from({ length: 13 }, (_, k) => ring(q, lerp(v, b, k / 12))))}" fill="none" stroke="${rampe(['#7d5560', '#d99a70', '#ffdca4', '#fff4d8'], i < 3 ? .2 + i * .1 : .5 + noise(i * .9, 0, 5) * .5)}" stroke-width="3.400" opacity=".96"/>`
  }).join('')
  ebene('static', 100, '', schein(CX, CY, 130, '#ffc070', .4), bahn(179, 361), P(kurve([ring(1.25, 250), ring(2.4, 262)]) + 'L' + kurve([ring(2.4, 292), ring(1.25, 306)]).slice(1) + 'Z', '#0d0924', { opacity: .7 }),
    gasplanet(8, CX, CY, CR, { grund: '#f6cf90', roll: 13, kipp: 15, licht: [-.25, .97], weit: .62, schatten: '#160a30', wirr: 1, saum: '#fff6dc', wider: '#a05a9a', striche: 26, strichfarben: ['#fff4d4', '#c97a4c', '#e08a5a'], baender: [[90, 62, '#a86a5e'], [54, 38, '#f7dca4'], [32, 16, '#d98a58'], [6, -12, '#fff0c6'], [-22, -40, '#e8a566'], [-54, -90, '#c97a50']] }), bahn(-1, 181))
}
