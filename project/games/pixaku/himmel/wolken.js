/* Hintergrund „Über den Wolken“: ein Flug am späten Nachmittag. Die Wolken sind aus Kugeln geballt und werden beim Malen nur als Licht und Schatten abgelegt,
   Farbe, Dunst und ausfransende Ränder kommen im Shader dazu. */

/* Wolken ballen: Kugeln auf Kugeln, je Bildpunkt zählt die vorderste. Ergebnis je Bildpunkt: R Sonnenlicht, G Saum im Gegenlicht, B Himmelslicht von oben, A Deckung.
   wurzeln: [[x, y, radius, Stufen], ...] in Bildpunkten, y nach unten. Waagerecht schließt sich das Bild. */
function pixakuBallen(c, w, h, z, wurzeln) {
  const n = w * h, tief = new Float32Array(n).fill(-1e9), sonne = new Float32Array(n), himmel = new Float32Array(n), deckung = new Float32Array(n)
  const lx = .62, ly = -.66, lz = .42
  const kugel = (x, y, zc, r, X, Y, R) => {
    const x0 = Math.floor(x - r), x1 = Math.ceil(x + r), y0 = Math.max(0, Math.floor(y - r)), y1 = Math.min(h - 1, Math.ceil(y + r)), r2 = r * r, weich = Math.min(1, 2.6 / r)
    for (let j = y0; j <= y1; j++) {
      const dy = j - y
      for (let i = x0; i <= x1; i++) {
        const dx = i - x, d = dx * dx + dy * dy, k = j * w + (i < 0 ? i + w : i >= w ? i - w : i)
        if (d >= r2 || (zc + r <= tief[k] && deckung[k] === 1)) continue
        const s = Math.sqrt(r2 - d), a = Math.min(1, s / r / weich)
        if (a > deckung[k]) deckung[k] = a
        if (zc + s <= tief[k]) continue
        tief[k] = zc + s
        /* Kleine Kugel gibt die Körnung, die Wurzelkugel die große Form */
        const nx = dx / r, ny = dy / r, nz = s / r, gx = (i - X) / R, gy = (j - Y) / R, gz = Math.sqrt(Math.max(.05, 1 - Math.min(1, gx * gx + gy * gy)))
        sonne[k] = .46 * (nx * lx + ny * ly + nz * lz) + .54 * (gx * lx + gy * ly + gz * lz)
        himmel[k] = .5 - .2 * ny - .3 * gy
      }
    }
  }
  const wachse = (x, y, zc, r, t, X, Y, R) => {
    kugel(x, y, zc, r, X, Y, R)
    if (!t || r < 1.8) return
    for (let i = 0, m = t > 1 ? 8 : 6; i < m; i++) {
      const a = -Math.PI * (z() * 1.24 - .12), e = (z() - .25) * 1.2, q = r * (.3 + .3 * z()), f = r * .84
      wachse(x + Math.cos(a) * Math.cos(e) * f, y + Math.sin(a) * Math.cos(e) * f * .94, zc + Math.sin(e) * f, q, t - 1, X, Y, R)
    }
  }
  wurzeln.forEach(([x, y, r, t = 3]) => wachse(x, y, z() * r * .5, r, t, x, y, r))
  /* Rauschtafel, 256 mal 256 und kachelbar: franst die Kugeln aus und gibt ihnen eine Oberfläche */
  const neu = !pixakuBallen.tafel, tafel = pixakuBallen.tafel = pixakuBallen.tafel || new Float32Array(65536)
  for (let o = 0, a = .5, m = 8; neu && o < 5; o++, a *= .56, m *= 2) {
    const g = new Float32Array(m * m).map(z), q = m / 256
    for (let j = 0; j < 256; j++) {
      const y = j * q, y0 = y | 0, v = (y - y0) * (y - y0) * (3 - 2 * (y - y0)), A = y0 * m, B = (y0 + 1) % m * m
      for (let i = 0; i < 256; i++) {
        const x = i * q, x0 = x | 0, x1 = (x0 + 1) % m, u = (x - x0) * (x - x0) * (3 - 2 * (x - x0))
        tafel[j * 256 + i] += a * ((g[A + x0] * (1 - u) + g[A + x1] * u) * (1 - v) + (g[B + x0] * (1 - u) + g[B + x1] * u) * v - .5)
      }
    }
  }
  const T = (x, y) => tafel[(y & 255) * 256 + (x & 255)], b = c.createImageData(w, h), d = b.data
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const wx = Math.round(i + 26 * T(i, j)), wy = Math.round(j + 26 * T(i + 90, j + 130))
      let s = 0, m = 0, g = 0
      for (let v = -2; v < 3; v += 2) {
        const y = Math.min(h - 1, Math.max(0, wy + v)) * w
        for (let u = -2; u < 3; u += 2) {
          const k = y + (wx + u + w) % w, q = deckung[k]
          s += sonne[k] * q
          g += himmel[k] * q
          m += q
        }
      }
      if (m < .01) continue
      /* Saum: wo zur Sonne hin bald kein Nebel mehr kommt */
      let dicht = 0
      for (let q = 1; q < 9; q++) dicht += deckung[Math.max(0, Math.round(wy + ly * q * 2.2)) * w + (Math.round(wx + lx * q * 2.2) + w) % w]
      const k = (j * w + i) * 4, buckel = T(i, j) - T(i + 4, j - 4)
      d[k] = 255 * Math.min(1, Math.max(0, .5 + .5 * s / m + buckel * .9))
      d[k + 1] = 255 * (1 - dicht / 8)
      d[k + 2] = 255 * Math.min(1, Math.max(0, g / m + T(i, j) * .5))
      d[k + 3] = 255 * m / 9
    }
  }
  c.putImageData(b, 0, 0)
}

pixakuHimmel({
  id: 'wolken', name: 'Über den Wolken', stimmung: 'himmel', farbe: ['#3b74bd', '#b9c0da'], motive: ['ballons', 'bogen', 'pixling', 'herz', 'ente', 'schloss'],
  ebenen: [
    /* Wolkentürme */
    { w: 1024, h: 256, mal(c, w, h, z) {
      const r = []
      for (const [x, hoch, breit] of [[70, 1, 1], [215, .5, 1.3], [380, .78, 1], [530, .36, 1.5], [695, .92, 1.15], [865, .58, 1.2]]) {
        for (let i = 0; i < 20; i++) {
          const q = i / 19, u = (z() + z() - 1) * (1 - q * .7) * 72 * breit, rad = (29 - 11 * q) * (.7 + .6 * z())
          r.push([x + u + q * 10, h - 20 - q * hoch * (h - 82), rad])
        }
      }
      for (let i = 0; i < 26; i++) r.push([i / 26 * w, h - 10 + z() * 8, 23 + 12 * z(), 2])
      pixakuBallen(c, w, h, z, r)
    } },
    /* Wolkenmeer, flache Ballen */
    { w: 1024, h: 128, mal(c, w, h, z) {
      const r = []
      for (let i = 0; i < 44; i++) r.push([(i + z() * .8) / 44 * w, h - 40 - z() * z() * 36, 15 + 19 * z()])
      for (let i = 0; i < 40; i++) r.push([i / 40 * w, h - 14, 30, 1])
      pixakuBallen(c, w, h, z, r)
    } },
  ],
  glsl: `
  vec3 dunst; vec2 f;
  /* Eine Lage Wolken über c legen. e liefert x Sonne, y Saum, z Himmelslicht, w Deckung. */
  vec3 lage(vec3 c, sampler2D e, vec2 u, vec2 stark, float fern, float tief, float nah) {
    vec4 q = texture2D(e, u + f * stark, .5);
    q.xyz /= max(q.w, .004);
    float deck = smoothstep(.18, .78, q.w + f.x * .5);
    float l = smoothstep(.48, .95, q.x + f.y * .22);
    vec3 w = mix(mix(vec3(.25, .37, .63), vec3(.53, .63, .85), q.z), mix(vec3(.99, .935, .87), vec3(.88, .86, .87), nah), l);
    w = mix(w, vec3(.90, .68, .68), .34 * (1. - abs(l * 2. - 1.)));
    w += vec3(1., .80, .55) * q.y * q.y * .30;
    return mix(c, mix(w, dunst, fern), deck * (1. - tief));
  }
  vec3 szene(vec2 p, vec2 s, float t) {
    vec2 sonne = vec2(min(uAsp * .36, .62), .43), q;
    float y = p.y, d = length(p - sonne), u = uSaat * .013;
    /* Himmel */
    vec3 c = mix(vec3(.95, .83, .74), vec3(.46, .70, .90), smoothstep(.05, .30, y));
    c = mix(c, vec3(.13, .38, .72), smoothstep(.20, .58, y));
    c += vec3(.95, .66, .36) * .42 * exp(-d * 5.5) * (1.2 - c) + vec3(1., .9, .7) * .4 * exp(-d * d * 420.);
    /* Schleierwolken, weit oben */
    vec2 k = vec2(p.x * 1.5 + y * .9 + t * .0012 - uPan.x * .02, y * 7. - p.x * 1.1 + uSaat);
    float zi = wolke(k + .8 * wolke3(k * .7));
    c = mix(c, vec3(1., .95, .90), .55 * smoothstep(.44, .80, zi) * smoothstep(.12, .3, y));
    dunst = mix(vec3(.80, .80, .88), vec3(1., .86, .70), exp(-d * 2.4));
    /* Gemeinsames Rauschen franst alle Ränder aus und quillt langsam */
    f = vec2(wolke3(p * 30. + vec2(t * .05, -t * .03)), wolke3(p * 30. + vec2(31.7 - t * .04, 5.))) - .44;
    /* ferne und nahe Türme */
    q = vec2(p.x + t * .0016 - uPan.x * .03, y - .085 - uPan.y * .02);
    c = lage(c, uE0, vec2(q.x * .92 + .31 + u, q.y * 3.9), vec2(.008, .03), .55, smoothstep(.09, .0, q.y), 0.);
    q = vec2(p.x + t * .0036 - uPan.x * .06, y - .02 - uPan.y * .04);
    c = lage(c, uE0, vec2(q.x * .52 + u, q.y * 2.4), vec2(.010, .04), .14, smoothstep(.17, .02, q.y), 0.);
    /* Dunstmeer: weiche Decke in Perspektive, von der Sonne gestreift */
    float z = 1. / (.19 - y);
    if (y < .10) {
      vec2 b = vec2(p.x * z + (t * .016 - uPan.x * .12) * 1.6, z * 2.1 - uPan.y * .2) * 1.3 + uSaat;
      float a = wolke3(b), h = a - wolke3(b + vec2(.22, .30));
      vec3 meer = mix(vec3(.70, .76, .90), vec3(.33, .48, .76), smoothstep(.10, -.50, y)) + vec3(.9, .72, .55) * clamp(h * .9, -.12, .3) + .10 * (a - .45);
      c = mix(c, mix(meer, dunst, .5 * smoothstep(-.02, .10, y)), smoothstep(.10, .03, y));
    }
    /* Ballen tauchen in Reihen daraus auf, nach vorn größer und schneller, jede an anderer Stelle hoch oder versunken */
    for (int i = 0; i < 5; i++) {
      float g = float(i), m = 1. / (.36 + g * .34);
      q = vec2(p.x + t * (.006 + .0046 * g) - uPan.x * (.08 + .04 * g), y - (.045 - .092 * g - .012 * g * g) - uPan.y * (.05 + .03 * g));
      float hub = rausch(vec2(q.x * 2.3 * m + g * 17. + uSaat, g)) - .42;
      vec2 o = vec2(q.x * .58 * m + g * .37 + u, q.y * 3.3 * m + .36 - .55 * hub);
      c = lage(c, uE1, o, vec2(.008, .05) * (.5 + .5 * m), .34 - .085 * g, max(smoothstep(.03, -.085, q.y * m + .03 * f.x), smoothstep(.36, .03, o.y + .1 * f.y)), g * .25);
    }
    return c;
  }`,
})
