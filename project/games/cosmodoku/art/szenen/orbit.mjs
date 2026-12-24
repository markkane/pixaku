/* Erdorbit: Station Hestia mit ihren zwei Decks über der Tag-Nacht-Grenze. Rechts bricht die Sonne über den Erdrand,
   links liegt die Nachtseite mit Städten und Polarlicht. Ein Shuttle bringt die Neuen. */
import * as Z from '../pinsel.mjs'
import * as D from '../dinge.mjs'
const { P, S, K, E, R, G, F, strich, kurve, koernung, schein, verlauf, kreisverlauf, sterne, schwung, eckig, beschnitten, weich, fbm, noise, rnd, lerp, clamp, mix, kreisPfad, kante, funkel } = Z
const W = 1200, H = 800, EX = 470, EY = 1660, ER = 1090
const C = { hell: '#fff3da', mittel: '#e2d2c0', dunkel: '#8f86a8', kern: '#3b3a66', saum: '#ffffff', wider: '#ffb27a' }
const auf = (w, r) => [EX + Math.cos(w * Math.PI / 180) * r, EY + Math.sin(w * Math.PI / 180) * r]
const bogen = (a, b, r, n = 12) => Array.from({ length: n + 1 }, (_, i) => auf(lerp(a, b, i / n), r))
const SW = -62.3, [SX, SY] = auf(SW, ER + 17)

/* Solarfeld als schräge Bahn aus Zellen, Glanz läuft quer darüber */
const feld = (seed, x, y, w, h, sch, hell) => {
  const r = rnd(seed), d = eckig([[x, y], [x + w, y + sch], [x + w, y + h + sch], [x, y + h]]), o = [], n = Math.round(w / 15), m = 4
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const a = x + i * w / n, b = y + j * h / m + sch * i / n, g = clamp(.5 + .5 * Math.sin(i * .55 + j * .4 + hell) * .8 + (r() - .5) * .25)
    o.push(P(eckig([[a + 1, b + 1], [a + w / n - 1, b + 1 + sch / n], [a + w / n - 1, b + h / m - 1 + sch / n], [a + 1, b + h / m - 1]]), Z.rampe(['#132a5e', '#1e4f8f', '#3f86b8', '#f0a55a', '#ffd98a'], g * .95)))
  }
  return P(d, '#0b1636') + beschnitten(d, ...o, P(eckig([[x + w * .15, y - 9], [x + w * .32, y - 9], [x + w * .12, y + h + 9 + sch], [x - w * .05, y + h + 9 + sch]]), '#ffffff', { opacity: .16 })) + S(`M${F(x)} ${F(y)}L${F(x + w)} ${F(y + sch)}`, '#fff0c8', 2) + S(`M${F(x)} ${F(y + h)}L${F(x + w)} ${F(y + h + sch)}`, '#ff9a5c', 1.8) + S(`M${F(x)} ${F(y + h / 2)}L${F(x + w)} ${F(y + h / 2 + sch)}`, '#e2d2c0', 2.4)
}

/* Die ganze Station liegt mit einer Neigung im Bild, alle Bauteile bleiben dabei rechtwinklig zueinander */
const LAGE = 'translate(0 -10) rotate(-5 518 296)'

export default ({ ebene }) => {
  ebene('static', 6, '',
    R(0, 0, W, H, verlauf(0, 0, 0, 700, [0, '#080a20'], [.55, '#101a44'], [1, '#1b3a72'])),
    schein(SX, SY, 760, '#2f6fb8', .55),
    schwung(11, [[-80, 90], [260, 170], [620, 90], [960, 180], [1280, 80]], [110, 190, 220, 170, 110], ['#0d1236', '#25246a', '#4b3a94', '#1f4f94', '#0f2150'], { n: 46, a: .6, hauch: .12, mitte: true }),
    schwung(12, [[-80, 100], [260, 176], [620, 98], [960, 186], [1280, 84]], [14, 46, 62, 44, 14], ['#6d5cc0', '#d98ab8', '#7fb0ee'], { n: 18, a: .5, hauch: .1, mitte: true }),
    koernung(13, 5200, [0, 0, W, 330], (x, y) => Math.exp(-(((y - 130 - 40 * Math.sin(x / 190)) / 80) ** 2)) * weich(.35, .75, fbm(x / 80, y / 60, 6)), '#dfe8ff', [.35, .85], .85))
  ebene('tw1', 6, '', sterne(21, [0, -20, W, 560], { n: 110, staub: 1400 }))
  ebene('tw2', 6, '', sterne(22, [0, -20, W, 560], { n: 110 }))
  ebene('static', 12, '', K(1064, 116, 58, '#ffffff', { opacity: 0 }), schein(1064, 116, 90, '#cfe0ff', .35), P(kreisPfad(1064, 116, 34), '#39406e'), beschnitten(kreisPfad(1064, 116, 34), K(1078, 132, 40, '#cfc6cc'), K(1086, 142, 34, '#fff3dc'), ...[[1070, 128, 7], [1086, 112, 5], [1080, 142, 6], [1060, 142, 4]].map(([x, y, r]) => K(x, y, r, '#a99fb4') + K(x + 1.500, y + 1.500, r * .8, '#d8ced0')), koernung(3, 420, [1030, 82, 68, 68], (x, y) => weich(1086, 1048, x + (116 - y) * .5), '#39406e', [.4, 1], .9)))

  /* Erde */
  const rand = kreisPfad(EX, EY, ER), staedte = []
  const r = rnd(5)
  for (let i = 0; i < 60; i++) {
    const w = lerp(-122, -84, r()), q = ER - 14 - r() ** 1.3 * 230, n = 6 + r() * 26, sp = 8 + r() * 30, [x, y] = auf(w, q)
    if (fbm(x / 150, y / 60, 8) < .47) continue
    staedte.push([x, y, n, sp])
  }
  ebene('static', 35, '',
    /* Lufthülle in Schichten, zur Sonne hin warm */
    ...[[46, '#2f66c8', .16], [30, '#3f8fe0', .3], [18, '#6fc3f2', .5], [9, '#bfeaff', .8]].map(([g, c, a]) => K(EX, EY, ER + g, c, { opacity: a })),
    K(EX, EY, ER, kreisverlauf(SX - 20, SY + 160, 900, [0, '#3fa3c8'], [.25, '#1f6fa8'], [.5, '#14407c'], [.75, '#0c1f52'], [1, '#070f30'])),
    beschnitten(rand,
      /* Land */
      ...[[-104, 60, 13, 46, '#17325a'], [-93, 120, 9, 60, '#1c4a5e'], [-78, 70, 9, 40, '#4c8a5e'], [-70, 150, 9, 60, '#7da35c'], [-116, 130, 8, 50, '#132a50'], [-86, 30, 5, 18, '#255a66']].map(([w, t, b, h, c], i) => P(kurve(Array.from({ length: 16 }, (_, k) => {
        const a = k / 16 * 6.283, q = .7 + .6 * noise(Math.cos(a) * 1.8 + 3, Math.sin(a) * 1.8 + 3, 40 + i)
        return auf(w + Math.cos(a) * b * q, ER - t - Math.sin(a) * h * q)
      }), true), c) + P(kurve(Array.from({ length: 12 }, (_, k) => {
        const a = k / 12 * 6.283, q = .4 + .4 * noise(Math.cos(a) * 2 + 3, Math.sin(a) * 2 + 3, 60 + i)
        return auf(w + b * .16 + Math.cos(a) * b * q, ER - t + h * .12 - Math.sin(a) * h * q)
      }), true), i === 2 || i === 3 ? '#dba862' : mix(c, '#2c5f70', .4), { opacity: .75 })),
      /* Stadtlichter mit Verbindungen */
      ...staedte.map(([x, y, n, sp], i) => koernung(80 + i, Math.round(n * 4), [x - sp, y - sp * .3, sp * 2, sp * .6], (a, b) => Math.exp(-(((a - x) / sp * 2) ** 2 + ((b - y) / sp * 6) ** 2)), i % 3 ? '#ffc65a' : '#fff0c0', [.5, 1.5]) + schein(x, y, sp * .9, '#ff9a3c', .3, sp * .3)),
      ...staedte.slice(0, 16).map(([x, y], i) => i && Math.hypot(x - staedte[i - 1][0], (y - staedte[i - 1][1]) * 2) < 110 ? S(`M${F(x)} ${F(y)}Q${F((x + staedte[i - 1][0]) / 2)} ${F((y + staedte[i - 1][1]) / 2 - 7)} ${F(staedte[i - 1][0])} ${F(staedte[i - 1][1])}`, '#ffb04a', .8, { opacity: .4 }) : ''),
      koernung(31, 5200, [0, 560, W, 260], (x, y) => .55 * weich(.4, .75, fbm(x / 60, y / 26, 7)), '#04091f', [.5, 1.3], .6)))
  /* Wolken: Züge und ein Wirbelsturm, zur Sonne hin rosig */
  const wolken = [], q = rnd(9)
  for (let i = 0; i < 74; i++) {
    const w = lerp(-118, -54, q()), t = 16 + q() ** 1.4 * 240, l = 3 + q() * 9, hell = clamp((w + 100) / 34), pts = Array.from({ length: 6 }, (_, k) => auf(w + l * k / 5, ER - t - Math.sin(k * 1.1 + i) * 5 - k * 1.500)), b = (4 + q() * 15) * (.4 + t / 260)
    wolken.push(P(strich(pts.map(([x, y]) => [x - 3, y + b * .5]), [0, b, b * .7, 0], { m: 2 }), '#071238', { opacity: .35 }), P(strich(pts, [0, b, b * .7, 0], { m: 2 }), Z.rampe(['#2c4a84', '#7fa0cf', '#f1d9d4', '#fff4e4'], hell), { opacity: F(.55 + q() * .4) }))
  }
  const [ox, oy] = auf(-76, ER - 128)
  for (let j = 0; j < 9; j++) {
    const pts = Array.from({ length: 12 }, (_, k) => {
      const a = j * .7 + k * .36, g = 13 + k * 7.8
      const u = Math.cos(a) * g * 1.5, v = Math.sin(a) * g * .6
      return [ox + u * .970 - v * .242, oy + u * .242 + v * .970]
    })
    wolken.push(P(strich(pts, [2, 7, 12, 8, 0], { m: 2 }), ['#fff4e8', '#e9d5da', '#a9bfe2'][j % 3], { opacity: .92 }))
  }
  ebene('drift', 35, '9', beschnitten(rand, ...wolken, E(ox, oy, 13, 6, '#173a72', { transform: `rotate(14 ${F(ox)} ${F(oy)})` })))
  /* Polarlicht am Nachtrand */
  const licht = []
  for (let i = 0; i < 96; i++) {
    const w = -119 + i * .36 + Math.sin(i * .5) * .4, aus = 1 - weich(48, 95, i), h = (34 + 46 * noise(i / 6, 0, 3) + 16 * noise(i / 1.7, 1, 4)) * (.15 + .85 * aus), a = auf(w, ER + 5), b = auf(w + .35, ER + h)
    licht.push(P(strich([a, [(a[0] + b[0]) / 2 + 1, (a[1] + b[1]) / 2], b], [8, 17, 5], { m: 2 }), verlauf(a[0], a[1], b[0], b[1], [0, '#8dffc8', .6 * (.2 + .8 * aus)], [.45, '#35d6a4', .34 * aus], [1, '#8a5cf0', 0])))
  }
  ebene('pulse', 34, '2', ...licht, P(strich(bogen(-124, -84, ER + 5, 14), [0, 4, 3, 0], { m: 2 }), '#c8ffe2', { opacity: .8 }))
  /* Sonnenaufgang */
  ebene('glow', 36, `${F(SX)}_${F(SY)}`,
    P(strich(bogen(-86, -40, ER + 4, 16), [0, 4, 13, 5, 0], { m: 2 }), '#ffb868'), P(strich(bogen(-76, -48, ER + 5, 12), [0, 3, 8, 3, 0], { m: 2 }), '#fff3cc'),
    schein(SX, SY, 420, '#ff9a4c', .55, 250), schein(SX, SY, 210, '#ffe0a0', .85), schein(SX, SY, 70, '#ffffff', 1),
    ...Array.from({ length: 12 }, (_, i) => {
      const a = i * 30 * Math.PI / 180 + .2, l = i % 3 ? 90 : 210
      return P(strich([[SX, SY], [SX + Math.cos(a) * l * .5, SY + Math.sin(a) * l * .5], [SX + Math.cos(a) * l, SY + Math.sin(a) * l]], [5, 3, 0], { m: 2 }), '#fff6dc', { opacity: .4 })
    }), K(SX, SY, 17, '#ffffff'))

  /* Station Hestia */
  const st = []
  st.push(R(196, 292, 640, 9, C.dunkel, 2), R(196, 298, 640, 3, C.saum, 1), ...Array.from({ length: 32 }, (_, i) => S(`M${196 + i * 20} 301l10 -9l10 9`, C.kern, 1.3)))
  st.push(feld(1, 40, 182, 172, 96, 0, 0), feld(2, 40, 312, 172, 96, 0, 1.3), feld(3, 822, 182, 172, 96, 0, 2.2), feld(4, 822, 312, 172, 96, 0, 3.4))
  st.push(R(206, 232, 9, 130, C.kern, 2), R(206, 232, 3, 130, C.saum), R(816, 232, 9, 130, C.kern, 2), R(816, 232, 3, 130, C.saum))
  /* Radiatoren */
  for (const [x, s] of [[318, -1], [676, -1], [318, 1], [676, 1]]) st.push(R(x, s < 0 ? 192 : 306, 46, 94, s < 0 ? '#c9b4bc' : '#fff0dc'), R(x, s < 0 ? 192 : 306, 20, 94, s < 0 ? '#93608a' : '#d8a58c'), ...[34, 58, 82].map(h => S(`M${x} ${296 + s * h}h46`, C.dunkel, 1.2)))
  /* Schacht und zwei Decks */
  st.push(R(498, 214, 40, 160, C.dunkel, 6), R(523, 214, 15, 160, C.hell, 5), R(498, 214, 10, 160, C.kern, 4), ...[250, 282, 314, 346].map(y => D.fenster(516, y, 5)))
  st.push(D.modul(61, 372, 176, 292, 62, { huelle: C, vonUnten: true, fenster: 7, streifen: '#ff6b3d', spanten: 6 }), D.modul(62, 392, 344, 260, 62, { huelle: C, vonUnten: true, fenster: 6, streifen: '#2fb0a8', spanten: 5 }))
  /* Aussichtskuppel, Kopplung, Antennen */
  st.push(P('M486 176c0 -40 64 -40 64 0Z', '#143462'), beschnitten('M486 176c0 -40 64 -40 64 0Z', schein(518, 176, 34, '#ffd98a', .95), P(strich([[490, 172], [496, 156], [514, 148]], [0, 7, 0]), '#dff6ff'), P(D.mensch ? 'M512 176q0 -11 6 -12q6 1 6 12Z' : '', '#1a1b3c'), K(518, 160, 4, '#1a1b3c'), S('M502 176Q506 154 518 146M534 176Q530 154 518 146', '#0b1636', 1.6)), P('M482 176h72v6h-72Z', C.hell))
  st.push(R(660, 190, 36, 34, C.kern, 4), R(660, 212, 36, 12, C.mittel, 4), R(694, 184, 12, 46, C.mittel, 3), R(694, 214, 12, 16, C.saum, 3), R(694, 184, 12, 14, C.kern, 3), D.schuesselAn(404, 164, 19, -120, { ...C, akzent: '#ff6b3d' }), S('M404 162V178M600 176V130M612 176V146', C.mittel, 2.2), K(600, 129, 2.500, '#ffe9b8'), D.schuesselAn(456, 414, 15, 100, C), S('M456 406V414', C.mittel, 2.2))
  st.push(R(652, 358, 22, 34, C.kern, 4), P('M674 354l22 -10v62l-22 -10Z', C.dunkel), P('M674 384l22 -1v23l-22 -10Z', C.hell), ...[430, 470, 560, 600].map(x => R(x, 170, 17, 7, C.dunkel, 2)))
  /* Name am Rumpf als kleine Striche */
  ebene('bob', 80, '100', G(LAGE, ...st))
  ebene('blink', 80, '1_b100', G(LAGE, schein(40, 182, 26, '#ff5a4a', .9), K(40, 182, 3.6, '#fff0ea')))
  ebene('blink', 80, '4_b100', G(LAGE, schein(994, 182, 26, '#5affb0', .9), K(994, 182, 3.6, '#f0fff6')))
  ebene('leine', 80, '100_377_206', P(strich([[377, 206], [338, 166], [286, 170], [239, 104]], [2, 2, 2, 2]), '#fff0d0'), R(372, 197, 9, 18, C.kern, 3), K(376, 206, 3, '#ff6b3d'), D.astronaut(214, 146, 76, '#2fb0a8', { huelle: C, licht: 1, pose: 'schwebt', flip: 1, dreh: -18 }))

  /* Shuttle */
  const sh = G('scale(1.18)',
    P(eckig([[-30, 8], [34, 10], [-52, 44], [-66, 40]]), C.mittel), P(eckig([[6, 9], [34, 10], [-52, 44], [-58, 42]]), C.hell),
    P('M-78 -12Q0 -26 58 -10Q82 -2 92 6Q70 16 20 17H-78Z', C.mittel), beschnitten('M-78 -12Q0 -26 58 -10Q82 -2 92 6Q70 16 20 17H-78Z', P('M-80 -30H100V-8Q20 -16 -80 -8Z', C.dunkel), P('M-80 -30H100V-14Q20 -22 -80 -14Z', C.kern), P('M-80 6Q20 9 100 1V30H-80Z', C.hell), P('M-80 14Q20 16 100 8V30H-80Z', '#ffc58a'), R(-46, -30, 7, 60, '#ff6b3d'), R(-36, -30, 3, 60, '#ff6b3d'), koernung(4, 700, [-78, -4, 170, 16], () => .5, C.dunkel, [.4, .9], .8)),
    P('M44 -9Q64 -6 72 1Q56 2 42 -1Z', '#1c2a55'), P('M48 -7Q60 -5 66 -1Q56 0 46 -2Z', '#ffd77a'), ...[4, 16, 28].map(x => D.fenster(x, -4, 3)),
    P(eckig([[-74, -12], [-48, -14], [-82, -46], [-94, -44]]), '#ff6b3d'), P(eckig([[-60, -13], [-48, -14], [-82, -46], [-87, -45]]), '#b83a40'), R(-88, -9, 12, 22, C.kern, 3))
  const SL = 'translate(884 512) rotate(-14)', SD = '-14_785_539'
  ebene('glut', 104, SD, G(SL, schein(-122, 2, 84, '#8fd4ff', .8, 30)))
  ebene('flamme', 104, SD, G(SL, D.strahl(-102, 2, 64, 15, ['#3f7fe0', '#8fd4ff', '#ffffff'])))
  ebene('fly', 104, '-14', G(SL, sh))
  ebene('funken', 100, '0_0_1200_420_#cfe6ff_16')
}
