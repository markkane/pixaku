/* Titelbild: Die Ares taucht aus dem Strudel der Milchstraße auf und fliegt dem Saturn entgegen. */
import * as Z from '../pinsel.mjs'
import * as D from '../dinge.mjs'
const { P, S, K, E, R, G, F, strich, kurve, koernung, schein, verlauf, sterne, gasplanet, ringplanet, saturnringe, brocken, beschnitten, weich, fbm, noise, rnd, lerp, clamp, rampe, kreisPfad, eckig } = Z
const W = 1200, H = 800, MX = 470, MY = 330, DR = -16 * Math.PI / 180
const spirale = (t, w, fl = .5) => {
  const x = Math.cos(w) * t, y = Math.sin(w) * t * fl
  return [MX + x * Math.cos(DR) - y * Math.sin(DR), MY + x * Math.sin(DR) + y * Math.cos(DR)]
}
/* Ein Arm des Strudels: viele Pinselstriche auf logarithmischen Spiralen, innen hell und warm, außen kühl und dunkel */
const arme = (seed, n, r0, r1, dick, farben, a0, a1) => {
  const r = rnd(seed), L = []
  for (let i = 0; i < n; i++) {
    const t = r() ** .8, q = lerp(r0, r1, t), arm = Math.floor(r() * 3) * 2.094, w0 = arm + Math.log(q / 40) * 1.55 + (r() + r() - 1) * 1.1, l = .5 + r() * 1.25
    const pts = Array.from({ length: 9 }, (_, k) => spirale(q * Math.exp(k / 8 * l * .52), w0 + k / 8 * l)), b = dick * (.25 + q / r1) * (.2 + r() ** 2.2 * 1.5)
    L.push([q, P(strich(pts, [0, b * .5, b, b * .85, 0], { m: 2 }), rampe(farben, clamp(t + (r() - .5) * .26)), { opacity: F(lerp(a0, a1, r())) })])
  }
  return L.sort((a, b) => b[0] - a[0]).map(e => e[1]).join('')
}

export default ({ ebene }) => {
  ebene('static', 10, '', R(0, 0, W, H, verlauf(0, 0, W, H, [0, '#0c0a26'], [.5, '#17103c'], [1, '#0a0a24'])), schein(MX, MY, 760, '#3a2a94', .6, 420))
  ebene('strudel', 14, `${MX}_${MY}_-16_0.5_0.6`,
    arme(11, 120, 150, 640, 62, ['#5a4ab8', '#3f3796', '#2a2470', '#1d1850', '#120e36'], .5, .85),
    arme(12, 130, 70, 480, 36, ['#58c8ea', '#2f86cc', '#2f4fae', '#5a3a9c', '#33226e'], .45, .9),
    koernung(13, 9000, [-60, -60, 1320, 920], (x, y) => Math.exp(-((Math.hypot(x - MX, (y - MY) * 1.9) / 330) ** 2)) * weich(.3, .75, fbm(x / 60, y / 40, 6)), '#dff4ff', [.35, 1], .9))
  ebene('tw1', 12, '', sterne(21, [0, -20, W, 820], { n: 150, staub: 2200 }))
  ebene('tw2', 12, '', sterne(22, [0, -20, W, 820], { n: 150 }))
  ebene('strudel', 18, `${MX}_${MY}_-16_0.5_1.1`,
    arme(14, 90, 30, 380, 26, ['#fff0cf', '#ffc79a', '#f58a9c', '#b45ab8', '#5a4ab8'], .45, .9),
    arme(15, 70, 14, 230, 13, ['#ffffff', '#fff3d2', '#ffd9a4', '#8fe0f0', '#58c8ea'], .55, .95))
  ebene('glow', 18, `${MX}_${MY}`, schein(MX, MY, 230, '#ffd9b0', .75, 120), schein(MX, MY, 90, '#ffffff', 1, 48), E(MX, MY, 24, 11, '#ffffff', { transform: `rotate(-16 ${MX} ${MY})` }))

  /* Kleine Welten */
  ebene('drift', 26, '10',
    gasplanet(31, 150, 176, 46, { grund: '#e8705a', licht: [.7, .4], weit: .55, wirr: 2, schatten: '#170a30', roll: -20, striche: 26, strichfarben: ['#ffb07a', '#a8323f', '#ffd9a0'], baender: [[60, 30, '#ff9a62'], [22, 4, '#b8404a'], [-10, -26, '#ffb87a'], [-44, -70, '#a8323f']], saum: '#ffe0b0', wider: '#6a5ad0' }),
    gasplanet(32, 262, 668, 30, { grund: '#4fb8c4', licht: [.4, -.8], weit: .55, wirr: 2.4, schatten: '#0b1238', roll: 24, striche: 18, strichfarben: ['#c4f4e8', '#2a7fa0'], baender: [[50, 26, '#9fe8dc'], [10, -10, '#2f8fb0'], [-30, -48, '#8fdcd8']], saum: '#eafff8', wider: '#a05ad0' }),
    brocken(33, 700, 92, 17, { saum: '#ffe9cf', licht: '#d9b8b0', grund: '#94809c', dunkel: '#4a3a70', tief: '#1c1440' }, { licht: [-.7, .6] }))

  /* Saturn */
  const CX = 952, CY = 226, CR = 122
  ebene('bob', 80, '1', schein(CX, CY, 290, '#ffb870', .35), ringplanet(8, CX, CY, CR, {
    /* Licht kommt vom Kern der Galaxie links */
    auf: 15.7, neig: -19, licht: [-.7, .02, .71], ringe: saturnringe(40, ['#3a2850', '#7d5560', '#c48a68', '#ecc08a', '#ffe6b8', '#fff6e0']),
    grund: '#f6cf90', schatten: '#160a30', wirr: .9, saum: '#fff6dc', wider: '#a05a9a', glanz: '#fff6dc', striche: 60, strichfarben: ['#fff4d4', '#c97a4c', '#f0c486', '#e08a5a'], baender: [[90, 66, '#a86a5e'], [60, 46, '#f7dca4'], [40, 28, '#d98a58'], [20, 6, '#fff0c6'], [2, -12, '#e8a566'], [-22, -36, '#f6d79c'], [-42, -58, '#c97a50'], [-66, -90, '#94545a']],
  }))

  /* Die Ares */
  /* Rumpf, Glut und Strahl sind getrennt: Nur das Triebwerk flackert, und sein Licht trifft nur, was nach hinten zeigt */
  const LAGE = 'translate(770 560) rotate(-24)', DUESE = '-24_592_639'
  ebene('glut', 104, DUESE, G(LAGE, schein(-300, 0, 270, '#ff9a4c', .8, 110)))
  ebene('fly', 104, '-24', G(LAGE,
    /* Fahrtstreifen */
    ...Array.from({ length: 22 }, (_, i) => {
      const r = rnd(200 + i), y = (r() - .5) * 300, x = -230 - r() * 420, l = 90 + r() * 260
      return P(strich([[x, y], [x - l * .5, y + 2], [x - l, y]], [0, 1.4 + r() * 3.400, 0], { m: 1 }), ['#ffe9b8', '#8fd4ff', '#ffb07a', '#d9b0ff'][i % 4], { opacity: F(.35 + r() * .5) })
    }),
    D.ares({ hell: '#fff3da', mittel: '#e6cdb4', dunkel: '#98809c', kern: '#3d2f60', saum: '#ffffff', wider: '#6fb8e8' })))
  ebene('glut', 104, DUESE, G(LAGE, D.aresGlut()))
  ebene('flamme', 104, DUESE, G(LAGE, D.aresStrahl(330, 62)))
  ebene('staub', 112, '0_0_1200_800_#fff0d0_40')
  const V = { saum: '#ffb98a', licht: '#7a4a86', grund: '#412a68', dunkel: '#1f1444', tief: '#0b0722' }
  ebene('drift', 130, '30', brocken(91, 70, 816, 150, V, { licht: [.6, -.75], streck: [1.3, .72], krater: [[.2, -.3, .12], [-.2, -.1, .08]] }), brocken(92, 330, 794, 34, V, { licht: [.4, -.8] }), brocken(93, 1150, 806, 104, V, { licht: [-.7, -.6], streck: [1.25, .75], krater: [[-.3, -.3, .13]] }), brocken(94, 1010, 772, 20, V, { licht: [-.6, -.6] }), brocken(95, 1172, 62, 34, V, { licht: [-.8, .3] }))
}
