/* Hintergrund „Herbstnebel“: Blick von einer Anhöhe über bewaldete Rücken. Die Sonne steht rechts oben hinter dem Nebel. Gelände und Bäume malen die Helfer aus
   zug.js mit Licht von links, deshalb werden alle Ebenen im Shader gespiegelt. */
pixakuHimmel({
  id: 'herbst', name: 'Herbstnebel', stimmung: 'nebel', farbe: ['#cdb89a', '#b0703a'], motive: ['baum', 'haus', 'pilz', 'katze', 'herbstwald', 'windmuehle', 'regenstadt', 'gewitter', 'pilzwald'],
  ebenen: [
    /* Waldrücken, mittlere Entfernung */
    { w: 2048, h: 256, mal(c, w, h, z) {
      const laub = [[168, 84, 36], [206, 146, 54], [194, 110, 38], [134, 120, 56], [140, 58, 38], [216, 170, 78], [182, 128, 58]]
      pixakuGelaende(c, w, h, z, {
        tiefe: 60, grund: 2, neigung: .9, weite: 5, licht: [-.62, .56, .55], baeume: 9000,
        hoehe: (x, t, rau) => (rau(x * 5, t * 1.4, 5) * 92 + rau(x * 13, t * 3 + 7, 13) * 52) * Math.min(1, t * 1.5) + rau(x * 60, t * 12, 60) * 5,
        farbe(aus, q, steil, l, t, r) {
          const a = .30 + .8 * l
          aus[0] = (132 + 40 * r) * a
          aus[1] = (104 + 26 * r) * a
          aus[2] = (58 + 10 * r) * a + 6
        },
        baum(x, t, q, steil, z, rau) {
          const o = rau(x * 22, t * 6, 22)
          if (o < .26) return null
          const g = 1.35 - .6 * t, n = z() < .16 + .5 * (o > .66)
          return n ? [(15 + 9 * z()) * g, (3.4 + 1.2 * z()) * g, [52, 76, 60], true] : [(10 + 6 * z()) * g, (4.4 + 1.8 * z()) * g, laub[Math.floor((z() * .55 + o * .9) * 7) % 7], false]
        },
      })
      /* ein Kirchlein auf der Lichtung */
      pixakuHaus(c, 930, 150, 26, z, { hoch: .44, first: .3, wand: '#f4ead8', seite: '#a9a7ad', dach: '#5f4a44', dachHell: '#a88c7c', fenster: [], tuer: false })
      c.fillStyle = '#f4ead8'
      c.fillRect(912, 115, 6, 35)
      c.fillStyle = '#a9a7ad'
      c.fillRect(916, 115, 3, 35)
      c.fillStyle = '#6a4238'
      c.beginPath()
      c.moveTo(910, 116)
      c.lineTo(915.5, 97)
      c.lineTo(921, 116)
      c.fill()
    } },
    /* Kronen des nahen Waldes */
    { w: 2048, h: 256, mal(c, w, h, z) {
      const p = pixakuPinsel(c, w, h, z), gold = [[66, 42, 28], [128, 78, 32], [190, 126, 42], [226, 172, 70], [246, 212, 128]], rost = [[54, 28, 26], [110, 48, 30], [168, 78, 34], [208, 118, 52], [236, 168, 98]], rot = [[48, 22, 28], [96, 32, 32], [146, 50, 38], [190, 84, 54], [226, 142, 96]], oliv = [[44, 44, 32], [82, 82, 42], [124, 118, 54], [166, 152, 74], [204, 188, 112]], tanne = [[16, 32, 34], [30, 54, 48], [52, 80, 62], [92, 116, 80], [146, 152, 104]]
      const wahl = [gold, rost, tanne, gold, oliv, rot, gold, tanne, rost, gold, oliv, rost, tanne, gold, rot]
      for (let i = 0; i < 27; i++) {
        const x = (i + .5 * z()) / 27 * w, hoch = 250 + 110 * z(), f = wahl[i % 15], oben = 14 + 84 * z() + (f === tanne ? -8 : 10), tiefe = (i * 7 % 5) * 42
        /* über den Rand hinaus gemalte Kronen schließen sich auf der anderen Seite */
        for (const q of x < 150 ? [x, x + w] : x > w - 150 ? [x, x - w] : [x]) {
          if (f === tanne) p.fichte(q, oben + hoch, hoch, f, { breit: .19, tiefe })
          else p.laub(q, oben + hoch, hoch, f, { breit: .36, fuss: .16, ballen: 24, blatt: 2.2, tiefe, dicht: .95 })
        }
      }
      p.fertig()
    } },
    /* Zweig im Vordergrund, hängt oben links herein */
    { w: 512, h: 512, mal(c, w, h, z) {
      const p = pixakuPinsel(c, w, h, z), f = [[70, 36, 22], [136, 74, 26], [198, 122, 34], [232, 170, 62], [250, 214, 126]], r = [[40, 28, 26], [66, 48, 40], [96, 74, 60], [120, 96, 78]]
      const ast = (x, y, a, l, d) => {
        let X = x, Y = y
        const n = Math.ceil(l / 2)
        for (let i = 0; i < n && Y < 462; i++) {
          const u = i / n
          a += (z() - .5) * .10 + .004
          X += Math.cos(a) * 2
          Y += Math.sin(a) * 2
          p.tupfe(X, Y, 10, d * (1 - u * .7) + .8, d * (1 - u * .7) + .8, 0, .2 + .4 * z(), r)
          if (d > 1.5 && i > 10 && z() < .06) ast(X, Y, a + (z() < .5 ? -1 : 1) * (.4 + .5 * z()), l * (.24 + .26 * z()), d * .42)
          if (d < 4 && z() < .17) {
            /* Blatt: hängt an einem kurzen Stiel nach unten */
            const s = 5 + 7 * z(), b = 1.57 + (z() - .5) * 1.5, tx = X + Math.cos(b) * s, ty = Y + Math.sin(b) * s
            const hell = .34 + .5 * z()
            p.tupfe(tx, ty, 20 + z() * 20, s, s * .46, b, hell, f)
            p.tupfe(tx + Math.cos(b + .9) * s * .3, ty + Math.sin(b + .9) * s * .3, 19 + z() * 20, s * .6, s * .34, b + .8, hell - .07, f)
            p.tupfe(tx + Math.cos(b - .9) * s * .3, ty + Math.sin(b - .9) * s * .3, 19 + z() * 20, s * .6, s * .34, b - .8, hell + .05, f)
          }
        }
      }
      ast(-8, 150, -.02, 430, 7)
      ast(-8, 215, .16, 250, 4.6)
      ast(40, -8, .50, 320, 4.6)
      ast(250, -8, .42, 240, 3.8)
      p.fertig()
    } },
  ],
  glsl: `
  vec2 sonne;
  vec3 nebelfarbe(vec2 p) {
    float d = length((p - sonne) * vec2(1., 1.2));
    vec3 c = mix(vec3(.50, .58, .68), vec3(.80, .74, .66), smoothstep(.52, .18, p.y));
    c = mix(c, vec3(.60, .51, .45), smoothstep(.10, -.50, p.y));
    return c + vec3(1., .70, .34) * (.60 * exp(-d * 4.0) + .30 * exp(-d * 1.6)) * (1.18 - c);
  }
  /* Ebene über c legen, im Nebel verblassend, unten versinkt sie im Tal */
  vec3 ruecken(vec3 c, vec4 e, vec3 nebel, float fern, float tal) {
    float a = smoothstep(.1, .9, e.a);
    return mix(c, mix(e.rgb / max(e.a, .02), nebel, max(fern, tal)), a);
  }
  /* Ein fallendes Blatt: taumelt um seine Mittelrippe, von der Sonne durchschienen */
  vec4 blatt(vec2 p, float i, float t) {
    vec2 h = hash2(vec2(i, 3.)), g = hash2(vec2(i, 11.));
    float gr = .0055 + .0055 * h.x, dauer = 26. + 16. * g.x, k = t / dauer + h.y, n = floor(k), f = k - n;
    vec2 o = vec2((hash(vec2(mod(n, 499.), i)) - .5) * (uAsp + .1), .56 - 1.12 * f);
    o.x += .045 * sin(f * 21. + i) - .10 * f + uPan.x * (.1 + .15 * h.x);
    vec2 d = p - o;
    if (dot(d, d) > gr * gr * 3.) return vec4(0.);
    float w = .9 * cos(f * 21. + i) + i, kipp = .30 + .70 * abs(cos(t * (.9 + .5 * g.y) + i * 2.));
    d = mat2(cos(w), -sin(w), sin(w), cos(w)) * d / gr;
    d.y /= kipp;
    float rand = abs(d.y) - .62 * (1. - d.x * d.x) * (1. - .30 * d.x) - .05 * sin(d.x * 16.), a = smoothstep(.10, -.10, rand) * step(abs(d.x), 1.);
    vec3 c = mix(vec3(.64, .28, .10), vec3(.93, .66, .22), g.y) * (.80 + .35 * kipp);
    c *= 1. - .30 * smoothstep(.10, .02, abs(d.y));
    return vec4(c, a);
  }
  vec3 szene(vec2 p, vec2 s, float t) {
    sonne = vec2(min(uAsp * .22, .46), .335);
    float wiege = sin(t * .021) * .05, y = p.y, u = uSaat * .017, d = length(p - sonne);
    vec2 q;
    vec3 c = nebelfarbe(p), hell = c * 1.05 + .015;
    /* Schleier am Himmel und blasse Sonnenscheibe */
    float w = wolke3(vec2(p.x * 1.8 + t * .006 + uSaat, y * 6.));
    c *= 1. - .17 * smoothstep(.34, .70, w) * smoothstep(.15, .40, y);
    c += vec3(1., .88, .62) * (1.03 - c) * (.66 - .30 * smoothstep(.40, .68, w)) * smoothstep(.030, .023, d);
    /* Kraniche ziehen in weiten Abständen als Keil nach Süden */
    float zug = mod(t + 40., 95.) / 46.;
    vec2 v = vec2(p.x - (uAsp * .5 + .12 - zug * (uAsp + .3)), y - .305 - .03 * zug);
    if (abs(v.x) < .11 && abs(v.y) < .06) {
      for (int i = 0; i < 9; i++) {
        float g = float(i) - 3., a = abs(g);
        vec2 k = (v - vec2(a * .0125 + .002 * sin(t * .5 + g), g * .0062 + .0012 * sin(t * .7 + g * 2.))) / .0052;
        float schlag = .55 * sin(t * 4.2 + a * .7), x = abs(k.x), linie = abs(k.y - x * schlag + x * x * .28 * schlag) - .17 * (1.15 - x);
        c = mix(c, vec3(.30, .30, .34), .62 * smoothstep(.16, -.02, linie) * step(x, 1.1));
      }
    }
    /* vier ferne und mittlere Waldrücken, jeder mit eigener Tiefe. Ein Rauschen je Tal lässt die Nebelkante wabern. */
    for (int i = 0; i < 4; i++) {
      float g = float(i), m = 1. / (.38 + .21 * g), fuss = .205 - .066 * g - .028 * g * g, fern = .80 - .20 * g;
      q = vec2(-(p.x + (wiege - uPan.x) * (.02 + .035 * g)) * .50 * m + g * .37 + u, (y - fuss - uPan.y * (.015 + .02 * g)) * m / .245);
      float n = wolke3(vec2(p.x * (3.4 - .4 * g) + t * (.008 + .005 * g) + g * 7.1 + uSaat, (y - fuss) * 13. - t * .006)) - .44;
      c = ruecken(c, texture2D(uE0, q) * step(q.y, .99), hell, fern, .97 * smoothstep(.56, .10, q.y + n * .85));
      c = mix(c, hell * (1. + .16 * n), .62 * smoothstep(.0, .30, n) * smoothstep(.95, .45, q.y) * smoothstep(-.5, .1, q.y));
    }
    /* sanfte Lichtbahnen unter der Sonne */
    vec2 r = p - sonne;
    float wi = r.x / (abs(r.y) + .05), st = rausch(vec2(wi * 3.6 + uSaat, t * .035)) * .6 + rausch(vec2(wi * 9., t * .05 + 4.)) * .4;
    c += vec3(1., .78, .46) * .13 * smoothstep(.40, .80, st) * smoothstep(-.06, -.20, r.y) * smoothstep(.75, .20, d);
    /* naher Wald in drei Reihen */
    for (int i = 0; i < 3; i++) {
      float g = float(i) * .5, m = 1.7 - .84 * g, hub = .05 * (rausch(vec2(p.x * 2.2 + g * 9. + uSaat, g)) - .5);
      q = vec2(-(p.x + (wiege - uPan.x) * (.15 + .07 * g)) * .50 * m + .21 + g * 1.10 + u * .7, (y + .235 + .325 * g - hub - uPan.y * (.065 + .01 * g)) * m / .245);
      q.x += .0011 * sin(t * .7 + p.x * 14. + y * 9.) * q.y;
      float n = wolke3(vec2(p.x * 2.6 + t * (.020 + .008 * g) + g * 5., y * 8. - t * .008 + g * 3.)) - .44;
      float tal = smoothstep(.72 - .22 * g, .05, q.y + n * .9);
      c = mix(c, hell, smoothstep(.62, .34, q.y));
      c = ruecken(c, texture2D(uE1, q) * step(q.y, .99) * smoothstep(.0, .06, q.y), hell, .30 - .28 * g, (1. - .40 * g) * tal);
      c = mix(c, hell * (1. + .2 * n), (.75 - .25 * g) * smoothstep(-.02, .28, n) * smoothstep(1.0, .5, q.y) * smoothstep(-.9, .1, q.y));
    }
    for (int i = 0; i < 6; i++) {
      vec4 b = blatt(p, float(i) + 1., t);
      c = mix(c, b.rgb, b.a);
    }
    /* Zweig im Vordergrund, wiegt sich um seinen Ansatz am linken Rand */
    q = vec2(p.x + .5 * uAsp - uPan.x * .05 + .05, .5 - y + uPan.y * .04 + .04) / .35;
    q.y += .014 * sin(t * .55 + q.x * 1.6) * q.x;
    vec4 e = texture2D(uE2, vec2(q.x, 1. - q.y), .4) * step(q.x, .99) * step(0., q.x) * step(q.y, .99);
    c = mix(c, e.rgb / max(e.a, .02) * mix(vec3(.80, .78, .80), vec3(1.05, .95, .80), smoothstep(.2, 1., q.x)), e.a * .97);
    return c;
  }`,
})
