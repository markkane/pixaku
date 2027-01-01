/* Hintergrund „Mond am Ringplaneten“: Abend auf einem felsigen Mond. Die Sonne steht links knapp über dem Horizont, im Hochformat außerhalb des Bildes.
   Sie beleuchtet den Planeten, seine Ringe und die linken Flanken der Felsen. Ring und Planet werfen ihre Schatten aufeinander. */

/* Felskette: Kammlinie aus dem Rauschfeld, Flächen von links beleuchtet. art: { hoch, rau, zacken, licht, schatten, dunst } mit Farben als [r, g, b] */
function pixakuFelsen(c, w, h, zufall, art) {
  const n = 256, F = pixakuRauschfeld(n, zufall, 4, 6, .75), G = pixakuRauschfeld(n, zufall, 2, 7), b = c.createImageData(w, h), D = b.data
  const les = (A, x, y) => {
    x = (x % n + n) % n
    y = (y % n + n) % n
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, i1 = (i + 1) % n, j1 = (j + 1) % n
    return (A[j * n + i] * (1 - u) + A[j * n + i1] * u) * (1 - v) + (A[j1 * n + i] * (1 - u) + A[j1 * n + i1] * u) * v
  }
  const kamm = new Float32Array(w)
  for (let x = 0; x < w; x++) {
    const u = x / w * n
    let k = .18 + art.hoch * Math.pow(les(G, u, 40), 1.6) + art.rau * (les(F, u * 2, 90) - .4) + art.rau * .35 * (les(F, u * 5, 20) - .5)
    for (const [m, br, ho, kante] of art.zacken || []) {
      const d = Math.min(Math.abs(x / w - m), 1 - Math.abs(x / w - m)) / br + (les(F, u * 3, 150) - .5) * .25
      k += ho * (1 - 1 / (1 + Math.exp(-(d - 1) * kante)))
    }
    kamm[x] = Math.min(.97, k)
  }
  for (let x = 0; x < w; x++) {
    const kx = kamm[x], neig = (kamm[(x + 3) % w] - kamm[(x - 3 + w) % w]) * h / 6
    for (let y = 0; y < h; y++) {
      const hy = 1 - (y + .5) / h, t = kx - hy, deck = Math.min(1, Math.max(0, t * h + .5))
      if (!deck) continue
      /* Gelände als Feld: Richtung des Gefälles entscheidet über Licht und Schatten */
      const vx = (les(G, x / w * n * 2, y * .5) - .5) * 26, vy = (les(G, x / w * n * 3 + 90, y * .7 + 60) - .5) * 30, u = x / w * n * 2 + vx, v = y * n / w * 2.1 + vy, e = 1.3
      const q = (les(F, u + e, v + e * .6) - les(F, u - e, v - e * .6)) * 4.6 + (les(F, u * 2.3 + e, v * 2.3 + e) - les(F, u * 2.3 - e, v * 2.3 - e)) * 2.2 + (les(F, u * 6 + e, v * 5 + e) - les(F, u * 6 - e, v * 5 - e)) * 1.3 + neig * .55 * Math.exp(-t * 9) + .05 * Math.sin(hy * 80 + vx * .5)
      const l = Math.min(1, Math.max(0, .30 + q * .55)) * Math.exp(-t * art.tief), sch = .8 + .4 * les(G, u * .7, v * 2), k = (y * w + x) * 4, du = Math.min(1, Math.max(0, (t - .05) * art.nebel))
      for (let i = 0; i < 3; i++) {
        const f = art.schatten[i] * sch * (1 - l) + art.licht[i] * l
        D[k + i] = 255 * (f * (1 - du) + art.dunst[i] * du)
      }
      D[k + 3] = deck * 255
    }
  }
  c.putImageData(b, 0, 0)
}

pixakuHimmel({
  id: 'ringmond', name: 'Mond am Ringplaneten', stimmung: 'abend', farbe: ['#3a2a5c', '#c8705a'], motive: ['synth', 'wueste', 'vulkan', 'kaktus', 'canyon', 'garten', 'laternen', 'lavendel'],
  ebenen: [
    { w: 1024, h: 256, mal(c, w, h, zufall) { pixakuFelsen(c, w, h, zufall, { hoch: .42, rau: .22, zacken: [[.22, .035, .22, 5], [.63, .05, .30, 4], [.70, .02, .2, 6]], licht: [.98, .62, .46], schatten: [.50, .30, .42], dunst: [.86, .48, .42], tief: 1.2, nebel: 1.1 }) } },
    { w: 1024, h: 256, mal(c, w, h, zufall) { pixakuFelsen(c, w, h, zufall, { hoch: .46, rau: .30, zacken: [[.12, .03, .34, 7], [.40, .045, .28, 5], [.47, .014, .22, 9], [.83, .05, .36, 5]], licht: [.90, .46, .34], schatten: [.27, .145, .27], dunst: [.80, .42, .38], tief: 1.8, nebel: 1.5 }) } },
    { w: 1024, h: 256, mal(c, w, h, zufall) { pixakuFelsen(c, w, h, zufall, { hoch: .40, rau: .34, zacken: [[.05, .05, .30, 5], [.33, .03, .36, 7], [.36, .012, .2, 10], [.72, .06, .30, 5]], licht: [.66, .29, .25], schatten: [.115, .062, .145], dunst: [.34, .16, .22], tief: 2.2, nebel: .9 }) } },
    { w: 512, h: 512, mal(c, w, h, zufall) { pixakuFeldbild(c, w, [pixakuRauschfeld(w, zufall, 3, 7), pixakuRauschfeld(w, zufall, 4, 7, .7), pixakuRauschfeld(w, zufall, 2, 6)]) } },
  ],
  glsl: `
    vec3 korn(vec2 q) { return texture2D(uE3, vec2(q.x, abs(fract(q.y * .5) * 2. - 1.))).rgb; }
    /* Dichte der Ringe über dem Abstand vom Mittelpunkt in Planetenhalbmessern */
    float ring(float r) {
      float a = smoothstep(1.28, 1.36, r) * smoothstep(2.28, 2.24, r);
      if (a <= 0.) return 0.;
      float f = texture2D(uE3, vec2(r * .9, .31)).r * .6 + texture2D(uE3, vec2(r * 3.1, .67)).g * .4;
      a *= mix(.42, .96, smoothstep(1.50, 1.58, r)) * (.45 + .85 * f);
      a *= 1. - .93 * smoothstep(1.925, 1.935, r) * smoothstep(2.01, 2.00, r);
      return clamp(a, 0., 1.) * (1. - .8 * smoothstep(2.165, 2.17, r) * smoothstep(2.19, 2.185, r));
    }
    vec3 himmel(vec2 p) {
      float h = p.y + .17, sx = p.x + .62;
      vec3 c = mix(vec3(.90, .47, .34), vec3(.46, .26, .42), smoothstep(.0, .26, h));
      c = mix(c, vec3(.145, .125, .30), smoothstep(.16, .62, h));
      float g = exp(-(sx * sx * 1.6 + h * h * 10.));
      return c + vec3(.62, .30, .10) * g * .9 + vec3(.20, .07, .04) * exp(-h * h * 40.);
    }
    vec3 szene(vec2 p, vec2 s, float t) {
      float saat = fract(uSaat * .137), breit = smoothstep(1., 1.7, uAsp);
      vec3 L = normalize(vec3(-.95, -.13, -.20));
      vec2 q = p - uPan * .02;
      vec3 c = himmel(q);

      /* Sterne nur dort, wo der Himmel schon dunkel ist */
      for (int i = 0; i < 2; i++) {
        float n = i == 0 ? 40. : 17.;
        vec2 z = (q + 4. + saat) * n, j = floor(z), r = hash2(j + n);
        float a = hash(j + n * 1.7), k = length((fract(z) - .25 - .5 * r) / n) / (i == 0 ? .0011 : .0016);
        c += vec3(1., .92, .88) * step(a, .34) * (1. - a * 2.4) * exp(-k * k * 1.6) * smoothstep(.16, .5, q.y) * (.8 + .2 * sin(t * (.5 + r.x) + r.y * 40.)) * .9;
      }

      /* Ringplanet */
      vec2 o = mix(vec2(.085, .165), vec2(.52, .10), breit) + uPan * .045;
      float R = mix(.205, .30, breit);
      vec3 N = normalize(vec3(.30, .90, -.27));
      vec2 d = (p - o) / R;
      float r2 = dot(d, d), kugel = smoothstep(1.006, .994, sqrt(r2));
      vec3 luft = himmel(q);
      vec3 pc = vec3(0.);
      if (r2 < 1.02) {
        vec3 n = vec3(d, sqrt(max(0., 1. - r2)));
        float b = dot(n, N), ndl = dot(n, L);
        /* Wolkenbänder entlang der Breitenkreise */
        float la = dot(n, normalize(vec3(N.y, -N.x, 0.)));
        vec2 st = vec2(la * .22 + t * .0006, b * .5);
        float wz = (korn(st * vec2(1.6, 2.2) + .2).r - .5) * .09;
        float f = texture2D(uE3, vec2(.37, .5 + (b + wz) * .36)).r, f2 = korn(vec2(st.x * 2., (b + wz) * 1.7 + .3)).g;
        vec3 band = mix(vec3(.74, .47, .36), vec3(.98, .84, .66), smoothstep(.25, .72, f));
        band = mix(band, vec3(.58, .36, .38), smoothstep(.45, .85, f2) * .5) * (.88 + .24 * korn(st * vec2(5., 12.)).r);
        /* Schatten der Ringe: vom Punkt zur Sonne bis in die Ringebene gehen */
        float lauf = -dot(n, N) / dot(L, N), sch = lauf > 0. ? ring(length(n + L * lauf)) : 0.;
        float hell = smoothstep(-.10, .62, ndl);
        pc = band * mix(vec3(1., .52, .30), vec3(1., .93, .82), smoothstep(0., .5, ndl)) * hell * 1.0 * (1. - .80 * sch);
        /* Nachtseite: schwaches Ringlicht, davor die Abendluft */
        pc += band * vec3(.07, .06, .10) * (.6 + .6 * smoothstep(0., .5, abs(b)));
        pc += vec3(.9, .5, .36) * pow(1. - n.z, 3.) * hell * .35;
        /* Die Luft des Mondes liegt davor, darum ist auch die Nachtseite kaum dunkler als der Himmel */
        pc = pc * mix(.86, .62, smoothstep(.34, -.10, p.y)) + luft * mix(.50, .80, smoothstep(.34, -.02, p.y));
      }
      /* Ringe: schräg geschnittene Ebene, mit Schatten des Planeten */
      float z = -(d.x * N.x + d.y * N.y) / N.z;
      vec3 Q = vec3(d, z);
      float rr = length(Q), a = ring(rr);
      float quer = length(Q - L * dot(Q, L)), psch = dot(Q, L) < 0. ? smoothstep(.97, 1.03, quer) : 1.;
      float ton = texture2D(uE3, vec2(rr * .55, .83)).b;
      vec3 rc = mix(vec3(.80, .60, .50), vec3(1., .90, .76), ton) * (.16 + .98 * psch);
      rc = mix(rc, luft, .20 + .25 * smoothstep(.30, -.16, p.y));
      float vorn = step(0., z);
      a *= .94;
      c = mix(c, rc, a * (1. - vorn));
      c = mix(c, pc, kugel);
      c = mix(c, rc, a * vorn);

      /* kleiner Nachbarmond mit gleicher Lichtseite */
      vec2 md = (p - mix(vec2(-.115, .378), vec2(-.50, .34), breit) - uPan * .055) / .0135;
      float mr = dot(md, md);
      if (mr < 1.3) c = mix(c, mix(himmel(q) * .8, vec3(1., .86, .74), smoothstep(-.05, .5, dot(vec3(md, sqrt(max(0., 1. - mr))), L))), smoothstep(1.08, .92, mr) * .92);

      /* hohe Schleierwolken, von unten angestrahlt */
      vec2 wq = vec2(q.x * .45 + t * .0011 + saat, q.y * 2.1);
      float w = korn(wq + (korn(wq * .7).rb - .5) * .14).r;
      c = mix(c, vec3(.98, .56, .44), smoothstep(.52, .84, w) * .42 * smoothstep(-.12, .10, q.y) * smoothstep(.46, .22, q.y));

      /* Sonne, nur im Querformat im Bild */
      float sd = length(p - vec2(-.62, -.115) - uPan * .02);
      c = mix(c, vec3(1., .90, .66), smoothstep(.030, .026, sd));
      c += vec3(.8, .42, .18) * exp(-sd * 9.) * .5;

      /* Felsen in drei Tiefen, dazwischen treibt Staub im Gegenlicht */
      vec3 staub = mix(vec3(.84, .44, .36), vec3(1., .62, .38), smoothstep(.4, -.6, p.x));
      for (int i = 0; i < 3; i++) {
        float fi = float(i), tf = .05 + fi * .065;
        float fuss = -.335 - fi * .078, hoch = .27 + fi * .02;
        vec2 u = vec2((p.x - uPan.x * tf) / (1.15 + fi * .2) + .13 + fi * .31, (p.y - uPan.y * tf * .6 - fuss) / hoch);
        vec4 e = vec4(0.);
        if (u.y < 1.) {
          vec2 v = vec2(u.x, max(u.y, .004));
          if (i == 0) e = texture2D(uE0, v);
          else if (i == 1) e = texture2D(uE1, v);
          else e = texture2D(uE2, v);
        }
        if (i == 2) e.rgb = mix(vec3(.17, .085, .125), e.rgb, smoothstep(.0, .16, u.y));
        e *= smoothstep(1., .985, u.y);
        c = c * (1. - e.a) + e.rgb;
        float nb = korn(vec2(p.x * .5 - uPan.x * tf * .5 + t * (.0016 + fi * .0011) + fi * .37, p.y * 1.3 + fi * .21)).r;
        float lage = exp(-pow((p.y - uPan.y * tf * .6 - fuss - .045 + fi * .02) * 15., 2.));
        c = mix(c, staub * (1. - fi * .33), lage * (.25 + .9 * smoothstep(.3, .75, nb)) * (.78 - fi * .18));
      }
      return c;
    }`,
})
