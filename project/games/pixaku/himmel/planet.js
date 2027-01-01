/* Hintergrund „Blauer Planet“: Die Kugel liegt groß hinter dem Brett und schaut oben und unten hervor.
   Die Sonne steht links oben vor dem Bild. Sie beleuchtet Planet und Mond, unten rechts ist Nacht. */
pixakuHimmel({
  id: 'planet', name: 'Blauer Planet', stimmung: 'sterne', farbe: ['#2f6fa8', '#0a1430'], motive: ['planet', 'roboter', 'mondblick', 'oase'],
  ebenen: [
    /* Karte der Kugel, 360 x 180 Grad: Rot Höhe des Landes, Grün Wolken, Blau Lichter der Städte */
    { w: 1024, h: 512, mal(c, w, h, zufall) {
      const n = 256, A = pixakuRauschfeld(n, zufall, 4, 6), B = pixakuRauschfeld(n, zufall, 4, 7, .5), W = w / 2, H = h / 2, roh = new Float32Array(W * H * 2)
      /* Rauschen im Raum: drei Flächen des Feldes nach Blickrichtung gemischt, dadurch ohne Naht und ohne verzerrte Pole */
      const f2 = (F, u, v) => {
        u = (u % 1 + 1) % 1 * n
        v = (v % 1 + 1) % 1 * n
        const x = Math.floor(u), y = Math.floor(v), a = u - x, b = v - y, x0 = x % n, x1 = (x + 1) % n, y0 = y % n * n, y1 = (y + 1) % n * n
        return (F[y0 + x0] * (1 - a) + F[y0 + x1] * a) * (1 - b) + (F[y1 + x0] * (1 - a) + F[y1 + x1] * a) * b
      }
      const raum = (F, x, y, z, m) => {
        const a = x * x * x * x, b = y * y * y * y, d = z * z * z * z
        return (f2(F, y * m + .13, z * m + .4) * a + f2(F, x * m + .71, z * m + .2) * b + f2(F, x * m + .37, y * m + .9) * d) / (a + b + d)
      }
      const wirbel = []
      for (let i = 0; i < 9; i++) {
        const l = (i + zufall() * .6) / 9 * 6.283, b = (i % 2 ? 1 : -1) * (.45 + zufall() * .45)
        wirbel.push([Math.cos(b) * Math.cos(l), Math.sin(b), Math.cos(b) * Math.sin(l), (b > 0 ? 1 : -1) * (3.6 + zufall() * 2), .12 + zufall() * .12])
      }
      for (let j = 0; j < H; j++) {
        const b = (.5 - (j + .5) / H) * Math.PI, cb = Math.cos(b), sb = Math.sin(b)
        for (let i = 0; i < W; i++) {
          const l = i / W * 6.28318, x = cb * Math.cos(l), y = sb, z = cb * Math.sin(l)
          roh[(j * W + i) * 2] = raum(A, x, y, z, .31) * .8 + raum(B, x, y, z, .9) * .3
          /* Tiefdruckgebiete drehen die Wolken um ihre Mitte */
          let a = x, d = y, e = z
          for (const q of wirbel) {
            const k = q[0] * a + q[1] * d + q[2] * e, s = Math.acos(Math.min(1, Math.max(-1, k)))
            if (s > .7) continue
            const r = q[3] * Math.exp(-s / q[4]) * (1 - s / .7), cr = Math.cos(r), sr = Math.sin(r), m = k * (1 - cr)
            const a2 = a * cr + (q[1] * e - q[2] * d) * sr + q[0] * m, d2 = d * cr + (q[2] * a - q[0] * e) * sr + q[1] * m
            e = e * cr + (q[0] * d - q[1] * a) * sr + q[2] * m
            a = a2
            d = d2
          }
          const u = raum(A, a, d * 1.5, e, .42), v = raum(B, a + u * .25, d * 1.8, e - u * .2, 1.15)
          roh[(j * W + i) * 2 + 1] = u * .62 + v * .5 + .025 * Math.cos(b * 6) - .055
        }
      }
      const bild = c.createImageData(w, h), D = bild.data
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const y = Math.min(H - 1.001, Math.max(0, j / 2 - .25)), x = i / 2, x0 = Math.floor(x), y0 = Math.floor(y), a = x - x0, b = y - y0, x1 = (x0 + 1) % W, k = (j * w + i) * 4
        const o = q => (roh[(y0 * W + x0) * 2 + q] * (1 - a) + roh[(y0 * W + x1) * 2 + q] * a) * (1 - b) + (roh[((y0 + 1) * W + x0) * 2 + q] * (1 - a) + roh[((y0 + 1) * W + x1) * 2 + q] * a) * b
        D[k] = o(0) * 255
        D[k + 1] = o(1) * 255
        D[k + 2] = 0
        D[k + 3] = 255
      }
      c.putImageData(bild, 0, 0)
      /* Städte: Haufen kleiner Punkte auf Land, dicht an den Küsten */
      c.globalCompositeOperation = 'lighter'
      const hoch = (x, y) => D[(Math.min(h - 1, Math.max(0, Math.round(y))) * w + (Math.round(x) + w) % w) * 4] / 255, orte = []
      for (let i = 0; i < 9000 && orte.length < 800; i++) {
        const x = zufall() * w, y = h * (.16 + .68 * zufall()), q = hoch(x, y)
        if (q > .578 && (q < .625 || zufall() < .3) && q < .76) orte.push([x, y, .16 + Math.pow(zufall(), 4) * 1.5])
      }
      for (const [x, y, g] of orte) {
        for (let i = 0; i < 6 + 46 * g; i++) {
          const r = 2 + g * 11 * zufall() * zufall(), a = zufall() * 6.283, X = x + Math.cos(a) * r * 1.3, Y = y + Math.sin(a) * r
          if (hoch(X, Y) < .58) continue
          c.fillStyle = `rgba(0,0,255,${.12 + .7 * Math.pow(zufall(), 2)})`
          c.fillRect(X, Y, 1, 1)
        }
      }
    } },
    { w: 512, h: 512, mal(c, w, h, zufall) { pixakuFeldbild(c, w, [pixakuRauschfeld(w, zufall, 5, 7), pixakuRauschfeld(w, zufall, 6, 7, .7), pixakuRauschfeld(w, zufall, 2, 6)]) } },
  ],
  glsl: `
    const float PI = 3.14159265;
    /* Ort auf der Karte; die Länge bleibt ohne Sprung, weil nur die Vorderseite zu sehen ist */
    vec2 karte(vec3 n) { return vec2(atan(n.x, n.z) / (2. * PI), asin(clamp(n.y, -1., 1.)) / PI + .5); }
    /* Feines Rauschen, senkrecht gespiegelt statt gekachelt */
    vec3 korn(vec2 q) { return texture2D(uE1, vec2(q.x, abs(fract(q.y * .5) * 2. - 1.))).rgb; }
    vec3 sterne(vec2 q, float n, float dichte, float gr, float t) {
      vec2 z = q * n, i = floor(z), r = hash2(i + n);
      float a = hash(i + n * 1.7 + 3.);
      if (a > dichte) return vec3(0.);
      vec2 d = (fract(z) - .25 - .5 * r) / n;
      float m = a / dichte, l = pow(1. - m, 3.) * .95 + .12, k = length(d) / gr;
      l *= .86 + .14 * sin(t * (.5 + r.x) + r.y * 40.);
      return mix(vec3(1., .8, .62), vec3(.7, .84, 1.), smoothstep(.15, .7, r.x)) * l * (exp(-k * k * 1.6) + .05 * l / (1. + k * k * .35) * smoothstep(.24, .1, length(d) * n));
    }
    vec3 szene(vec2 p, vec2 s, float t) {
      float saat = fract(uSaat * .137), breit = smoothstep(1., 1.7, uAsp);
      vec3 L = normalize(vec3(-.58, .52, .63));
      float R = mix(mix(.335, .405, smoothstep(.5, .7, uAsp)), .78, breit);
      vec2 o = mix(vec2(-.012, -.045), vec2(-.30, -.34), breit) + uPan * .10, d = (p - o) / R;
      float r2 = dot(d, d), r = sqrt(r2);

      /* Weltall: tiefes Blau mit einem matten Sternenband */
      vec2 q = p - uPan * .02;
      vec2 qd = mat2(.72, .69, -.69, .72) * q * .62 + vec2(saat, .5);
      vec3 f = korn(qd + (korn(qd * .6 + .2).rb - .5) * .35);
      float quer = dot(q - vec2(.1, .2), normalize(vec2(.55, .83))), band = exp(-quer * quer * 14.);
      vec3 c = mix(vec3(.040, .100, .205), vec3(.034, .056, .150), smoothstep(-.5, .1, p.y)) + vec3(.13, .15, .30) * band * (.2 + 1.5 * f.b * f.r) + vec3(.24, .09, .20) * band * smoothstep(.5, .9, f.g) * .6;
      c += sterne(q + 5. + saat, 44., .46, .0011, t) * .6 + sterne(p - uPan * .035 + 2. + saat, 19., .36, .0015, t);

      /* Mond, von derselben Sonne beschienen */
      vec2 mo = mix(mix(vec2(.158, .352), vec2(.285, .36), smoothstep(.5, .7, uAsp)), vec2(.80, .24), breit) + vec2(.0, .01) * sin(t * .008 + saat * 6.) + uPan * .05, md = (p - mo) / mix(.027, .045, breit);
      float mr = dot(md, md);
      if (mr < 1.3) {
        vec3 mn = vec3(md, sqrt(max(0., 1. - mr)));
        vec3 mf = korn(md * .11 + .3).rgb, mg = korn(md * .11 + .3 + L.xy * .006).rgb;
        float hell = clamp(dot(mn, L) * 1.5 + (mf.r - mg.r) * 2.2 * step(.02, dot(mn, L)), 0., 1.);
        c = mix(c, vec3(.94, .90, .84) * (.50 + .75 * smoothstep(.35, .62, mf.b)) * hell * 1.15 + vec3(.014, .022, .045), smoothstep(1.06, .96, mr));
      }

      /* Lufthülle außen: hell auf der Tagseite, warm an der Nachtgrenze */
      float tagrand = dot(normalize(vec3(d / max(r, .001), .12)), L);
      float aus = max(r - 1., 0.) * R;
      vec3 luft = mix(vec3(.95, .42, .20), vec3(.28, .62, 1.), smoothstep(-.02, .42, tagrand));
      float lh = smoothstep(-.34, .55, tagrand);
      c += luft * lh * (exp(-aus * 95.) * .85 + exp(-aus * 24.) * .20);

      c += vec3(.10, .34, .36) * (1. - lh) * (exp(-aus * 130.) * .55 + exp(-aus * 22.) * .16);
      if (r < 1.004) {
        vec3 n = vec3(d, sqrt(max(0., 1. - r2)));
        /* Achse seitlich geneigt, beide Pole liegen genau am Rand; die Drehung verschiebt die Karte */
        float ca = .917, sa = .399;
        vec3 m = vec3(n.x * ca + n.y * sa, -n.x * sa + n.y * ca, n.z);
        vec3 Lm = vec3(L.x * ca + L.y * sa, -L.x * sa + L.y * ca, L.z);
        vec2 k = karte(m), dreh = vec2(saat - t * .00085, 0.), dw = vec2(saat * 2.3 - t * .00150, 0.);
        float rand = n.z, st = cos((k.y - .5) * PI), nah = smoothstep(.22, .55, st);
        vec2 schritt = (vec2(Lm.x / max(st, .3), Lm.y)) * .006;

        vec3 k0 = texture2D(uE0, k + dreh).rgb;
        vec3 fein = korn((k + dreh) * vec2(8., 4.)).rgb, fein2 = korn((k + dw) * vec2(6., 3.) + .37).rgb;
        float hoehe = k0.r + (fein.r - .5) * .10 * nah, hoehe2 = texture2D(uE0, k + dreh + schritt * .5).r + (korn((k + dreh + schritt * .22) * vec2(8., 4.)).r - .5) * .10 * nah;
        float land = smoothstep(.573, .581, hoehe), tiefe = smoothstep(.42, .575, hoehe), breite = abs(k.y - .5) * 2.;

        vec3 meer = mix(vec3(.008, .060, .165), vec3(.020, .215, .320), pow(tiefe, 5.));
        vec3 gruen = mix(vec3(.050, .125, .060), vec3(.150, .200, .080), fein.b), sand = mix(vec3(.50, .40, .26), vec3(.34, .25, .16), fein.r);
        vec3 boden = mix(gruen, sand, smoothstep(.22, .62, .36 - abs(breite - .24) * 1.1 + (fein.b - .5) * .5 + (hoehe - .61) * 1.6));
        boden = mix(boden, vec3(.30, .26, .22), smoothstep(.70, .80, hoehe));
        float eis = smoothstep(.70, .80, breite + (fein.r - .5) * .16 + land * .05);
        boden = mix(boden, vec3(.86, .92, .97), max(eis, smoothstep(.88, .98, hoehe + (fein.g - .5) * .3) * .7));
        vec3 g = mix(mix(meer, vec3(.72, .83, .92), eis * .9), boden, land);
        float ndl = dot(n, L), relief = clamp((hoehe - hoehe2) * 9., -.5, .7) * land;

        /* Wolken mit Schatten auf dem Boden */
        float wo = texture2D(uE0, k + dw).g + ((fein2.r - .5) * .20 + (fein2.g - .5) * .20) * nah;
        float ws = texture2D(uE0, k + dw + schritt * .9).g + (korn((k + dw + schritt * .35) * vec2(6., 3.) + .37).r - .5) * .36 * nah;
        float wk = smoothstep(.575, .87, wo), wsch = smoothstep(.59, .85, ws);
        wk = wk * (1.35 - .35 * wk);
        float tag = smoothstep(-.06, .42, ndl), daemm = exp(-pow((ndl - .06) * 7., 2.));
        vec3 sonne = mix(vec3(1., .55, .30), vec3(1., .97, .91), smoothstep(.02, .40, ndl));
        vec3 c1 = g * (1. + relief) * (1. - .55 * wsch * (1. - wk)) * sonne * tag * 1.75;
        /* Sonnenglanz auf dem Wasser */
        float gl = max(dot(reflect(-L, n), vec3(0., 0., 1.)), 0.);
        c1 += vec3(1., .86, .66) * (pow(gl, 22.) * .26 + pow(gl, 120.) * .18) * (1. - land) * (1. - wk) * (.75 + .5 * fein.g);
        vec3 weiss = vec3(.93, .96, 1.) * (.80 + .62 * clamp((wo - ws) * 4. + .4, 0., 1.)) * sonne * tag * 1.15;
        c1 = mix(c1, weiss, wk * .93);

        /* Nachtseite: Mondlicht auf den Wolken, Städte an Land */
        float nacht = smoothstep(.10, -.14, ndl);
        c1 += vec3(.030, .062, .135) * (1. + 1.7 * wk + .6 * land) * (1. - tag);
        float stadt = k0.b * land * (1. - .8 * wk) * (1. - eis);
        float schein = texture2D(uE0, k + dreh, 3.2).b;
        c1 += (vec3(1., .70, .36) * stadt * 3.2 + vec3(1., .45, .16) * schein * 1.6 * (1. - .5 * wk)) * nacht * smoothstep(.05, .35, rand);

        /* Luft vor der Kugel, zum Rand hin dichter */
        float sicht = pow(1. - rand, 2.6);
        vec3 blau = mix(vec3(.85, .36, .17), vec3(.25, .56, .98), smoothstep(-.05, .30, ndl));
        c1 = mix(c1, blau * smoothstep(-.28, .55, ndl) * 1.05, clamp(.10 + sicht * .86, 0., .92) * smoothstep(-.30, .25, ndl));
        c1 += vec3(.9, .34, .14) * daemm * .07;
        c = mix(c1, c, smoothstep(.996, 1.003, r));
      }
      return c / (1. + c * .18);
    }`,
})
