/* Hintergrund „Polarlicht“: Vorhänge aus Licht über verschneiten Bergen, davor Nadelwald an einem stillen See.
   Alles Licht kommt vom Himmel. Der See spiegelt genau das, was über dem Ufer zu sehen ist. */

/* Zwei verschneite Bergketten. Jede Kette hat Grate, die von den Gipfeln herablaufen:
   Der Abstand zum nächsten Grat bestimmt, ob eine Fläche zum Licht (links oben) oder davon weg zeigt. */
function pixakuPolarBerge(c, w, h, zufall) {
  const n = 256, F = pixakuRauschfeld(n, zufall, 4, 7, .85), G = pixakuRauschfeld(n, zufall, 3, 6), b = c.createImageData(w, h), D = b.data
  const les = (A, x, y) => {
    x = (x % n + n) % n
    y = (y % n + n) % n
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, i1 = (i + 1) % n, j1 = (j + 1) % n
    return (A[j * n + i] * (1 - u) + A[j * n + i1] * u) * (1 - v) + (A[j1 * n + i] * (1 - u) + A[j1 * n + i1] * u) * v
  }
  const ketten = [
    { dunst: .18, rau: .13, g: [[.07, .50, .10, .15], [.215, .44, .12, .08], [.345, .90, .15, .19], [.405, .66, .06, .10], [.52, .40, .12, .10], [.655, .74, .17, .13], [.71, .58, .06, .12], [.90, .62, .15, .12]] },
    { dunst: .55, rau: .10, g: [[.02, .66, .10, .13], [.16, .80, .13, .10], [.27, .60, .08, .10], [.44, .74, .12, .14], [.56, .86, .11, .12], [.70, .64, .12, .09], [.84, .82, .12, .13], [.93, .60, .08, .08]] },
  ]
  /* Der höchste Berg an der Stelle a gewinnt: [Höhe, Abstand zu seinem Gipfel, Gipfelhöhe] */
  const aus = [0, 0, 0]
  const berg = (k, a) => {
    aus[0] = .12
    aus[1] = 0
    aus[2] = .3
    for (const [m, ho, li, re] of k.g) {
      let d = a - m
      if (d > .5) d -= 1
      if (d < -.5) d += 1
      const f = Math.abs(d) / (d < 0 ? li : re)
      if (f >= 1) continue
      const q = .12 + (ho - .12) * (.72 * Math.pow(1 - f, 1.25) + .28 * (1 - f * f))
      if (q > aus[0]) {
        aus[0] = q
        aus[1] = d
        aus[2] = ho
      }
    }
  }
  /* vorn zuerst, was verdeckt ist, wird gar nicht erst berechnet */
  for (const k of ketten) for (let x = 0; x < w; x++) {
    const u = x / w * n
    berg(k, x / w)
    const kamm = aus[0] + (les(F, u * 3, 30) - .45) * k.rau + (les(F, u * 8, 77) - .5) * k.rau * .45
    for (let y = Math.max(0, Math.floor((1 - kamm) * h) - 1); y < h; y++) {
      const hy = 1 - (y + .5) / h, t = kamm - hy, deck = Math.min(1, Math.max(0, t * h + .5)) * (1 - D[(y * w + x) * 4 + 3] / 255)
      if (!deck) continue
      const v = y / w * n
      /* Talkanten laufen schräg und zerklüftet statt senkrecht */
      berg(k, x / w + ((les(G, u * 2 + 40, v * 3) - .5) * .22 + (les(F, u * 5, v * 5) - .45) * .05) * Math.min(1, t * 3.5))
      const mitte = aus[1], hoehe = aus[2], unter = Math.max(0, hoehe - hy)
      /* Hauptgrat schlängelt sich vom Gipfel herab, Nebengrate fächern auf */
      const schl = (les(G, 20 + hoehe * 300, v * 3) - .5) * .16 * Math.min(1, unter * 4), ab = mitte - schl - unter * .05
      const fa = ab / (.035 + unter * .22), rip = les(F, fa * 26 + hoehe * 500, v * 1.3 + les(G, u * 2, v * 2) * 7), rip2 = les(F, fa * 26 + 2.2 + hoehe * 500, v * 1.3 + les(G, u * 2 + .6, v * 2) * 7)
      const fein = les(F, u * 4 + v * 2, v * 4) - les(F, u * 4 + v * 2 + 1.6, v * 4 + 1)
      const seite = Math.max(-1, Math.min(1, -ab * 60)), l = Math.min(1, Math.max(0, .46 + seite * .30 + (rip2 - rip) * 2.6 + fein * .9))
      const fels = Math.min(1, Math.max(0, ((rip - .50) * 1.5 + (les(G, u * 3, v * 5) - .5) * 1.3 + fein * 1.4 - .10 - t * .25) * 5)) * .9
      const du = Math.min(1, k.dunst + Math.max(0, (.30 - hy) * 2.2)), i4 = (y * w + x) * 4
      const s0 = [.070, .165, .315], s1 = [.58, .80, .86], r0 = [.022, .045, .090], r1 = [.10, .155, .20], nebel = [.13, .32, .42]
      for (let i = 0; i < 3; i++) {
        const sn = s0[i] + (s1[i] - s0[i]) * l * l * (1.6 - .6 * l), fe = r0[i] + (r1[i] - r0[i]) * l, f = (sn * (1 - fels) + fe * fels) * (1 - du) + nebel[i] * du
        D[i4 + i] = D[i4 + i] * (1 - deck) + 255 * f * deck
      }
      D[i4 + 3] += deck * 255
    }
  }
  c.putImageData(b, 0, 0)
}
/* Eine Fichte aus vielen hängenden Ästen, unten zuerst, darauf Schnee. x, y Fuß, g Höhe in Bildpunkten, hell Farbstufe */
function pixakuPolarBaum(c, x, y, g, zufall, hell) {
  const breit = g * (.15 + zufall() * .05), reihen = Math.max(7, Math.round(Math.sqrt(g) * 1.9)), neig = (zufall() - .5) * .04 * g
  const ton = (r, gr, b, a = 1) => `rgba(${Math.round(r * hell)},${Math.round(gr * hell)},${Math.round(b * hell)},${a})`
  c.lineCap = 'round'
  c.fillStyle = ton(10, 20, 30)
  c.beginPath()
  c.moveTo(x - g * .014, y)
  c.lineTo(x + neig, y - g)
  c.lineTo(x + g * .014, y)
  c.fill()
  for (let i = reihen; i >= 0; i--) {
    const f = i / reihen, yy = y - g * (.985 - f * .86), mx = x + neig * (1 - f), b = breit * (.05 + Math.pow(f, .9)) * (.82 + zufall() * .3), zahl = g > 90 ? 9 : 4
    for (let j = 0; j < zahl; j++) {
      /* erst die Äste außen, dann die zum Betrachter hin */
      const s = ((j + zufall()) / zahl * 2 - 1), a = (j % 2 ? 1 : -1) * Math.abs(s), l = b * (.45 + .6 * Math.abs(a)) * Math.sign(a), fall = Math.abs(l) * (.30 + .25 * zufall()) + g * .012, d = Math.max(.9, g / reihen * .30)
      const ex = mx + l, ey = yy + fall, kx = mx + l * .55, ky = yy + fall * .22
      c.strokeStyle = ton(7 + 5 * zufall(), 21 + 9 * zufall(), 30 + 10 * zufall())
      c.lineWidth = d
      c.beginPath()
      c.moveTo(mx, yy)
      c.quadraticCurveTo(kx, ky, ex, ey)
      c.stroke()
      if (g > 90) {
        /* herabhängende Zweige */
        c.lineWidth = d * .45
        for (let q = 0; q < 6; q++) {
          const m = .25 + .75 * (q + zufall()) / 6, px = mx + (ex - mx) * m, py = yy + (ey - yy) * m * m
          c.beginPath()
          c.moveTo(px, py)
          c.lineTo(px + Math.sign(l) * d * .7 * zufall(), py + d * (1 + 1.6 * zufall()))
          c.stroke()
        }
      }
      if (zufall() < .78) {
        c.strokeStyle = ton(74 + 30 * zufall(), 128 + 30 * zufall(), 142 + 26 * zufall(), .5 + .4 * zufall())
        c.lineWidth = d * (.35 + .4 * zufall())
        const v = .25 + zufall() * .3
        c.beginPath()
        c.moveTo(mx + (kx - mx) * v * 2, yy + (ky - yy) * v * 2 - d * .45)
        c.quadraticCurveTo(mx + l * .72, yy + fall * .42 - d * .5, ex, ey - d * .30)
        c.stroke()
      }
    }
  }
}

pixakuHimmel({
  id: 'polar', name: 'Polarlicht', stimmung: 'polar', farbe: ['#123a5c', '#1f7a72'], motive: ['polar', 'gipfel', 'pinguin', 'winterdorf'],
  ebenen: [
    { w: 1024, h: 256, mal: pixakuPolarBerge },
    /* Waldsaum am Ufer */
    { w: 1024, h: 256, mal(c, w, h, zufall) {
      for (let r = 0; r < 3; r++) {
        const hell = [1.5, 1.1, .75][r], n = [120, 100, 80][r], orte = []
        for (let i = 0; i < n; i++) orte.push((i + zufall()) / n * w)
        for (const x of orte) {
          const u = x / w * 6.283, g = (34 + 34 * Math.pow(.5 + .5 * Math.sin(u * 2 + r * 1.3) * Math.cos(u * 3 + 1), 1.4) + 40 * Math.pow(zufall(), 3)) * (1.1 - r * .08)
          for (const v of [0, -w, w]) if (x + v > -40 && x + v < w + 40) pixakuPolarBaum(c, x + v, h - 12 + r * 4, g, mulberry32(Math.round(x * 97) + r), hell)
        }
      }
      c.fillStyle = 'rgb(112,178,190)'
      c.beginPath()
      c.moveTo(0, h)
      for (let x = 0; x <= w; x += 8) c.lineTo(x, h - 6 - 4 * Math.sin(x / w * 6.283 * 3) * Math.sin(x / w * 6.283 * 2 + 1) - 2 * Math.sin(x / w * 6.283 * 7 + 1))
      c.lineTo(w, h)
      c.fill()
    } },
    /* Vordergrund: verschneite Böschung mit großen Fichten an beiden Rändern, Mitte frei. Wiederholt sich ohne Naht. */
    { w: 1024, h: 512, mal(c, w, h, zufall) {
      const ufer = x => h - 74 - 44 * Math.pow(Math.abs(x / w - .5) * 2, 2) - 7 * Math.sin(x / w * 18.85) - 4 * Math.sin(x / w * 43.98)
      const reihe = [[.03, 300, 1.5], [.215, 190, 1.5], [.80, 210, 1.5], [.955, 330, 1.5], [.11, 380, 1], [.90, 400, 1], [.285, 130, 1], [.735, 140, 1]]
      for (const [x, g, hell] of reihe) for (const v of [-w, 0, w]) if (Math.abs(x * w + v - w / 2) < w * .65) pixakuPolarBaum(c, x * w + v, ufer(x * w) + 14, g, mulberry32(Math.round(x * 1000)), hell)
      const v = c.createLinearGradient(0, h - 130, 0, h)
      v.addColorStop(0, '#9fd0d6')
      v.addColorStop(.35, '#4f8fa4')
      v.addColorStop(1, '#1b3f5c')
      c.fillStyle = v
      c.beginPath()
      c.moveTo(0, h)
      for (let x = 0; x <= w; x += 4) c.lineTo(x, ufer(x))
      c.lineTo(w, h)
      c.fill()
      for (let i = 0; i < 46; i++) {
        /* Mitte glatt lassen, sie wird im Querformat gedehnt */
        const l = 30 + zufall() * 60, x = zufall() < .5 ? l + zufall() * (w * .46 - l * 2) : w * .54 + l + zufall() * (w * .46 - l * 2), y = ufer(x) + 10 + zufall() * 70
        c.fillStyle = zufall() < .5 ? 'rgba(190,232,232,.10)' : 'rgba(16,48,76,.14)'
        c.beginPath()
        c.ellipse(x, y, l, 3 + zufall() * 6, (zufall() - .5) * .2, 0, 6.3)
        c.fill()
      }
    } },
    { w: 512, h: 512, mal(c, w, h, zufall) { pixakuFeldbild(c, w, [pixakuRauschfeld(w, zufall, 6, 6), pixakuRauschfeld(w, zufall, 4, 7, .7), pixakuRauschfeld(w, zufall, 2, 5)]) } },
  ],
  glsl: `
    vec3 korn(vec2 q) { return texture2D(uE3, vec2(q.x, abs(fract(q.y * .5) * 2. - 1.))).rgb; }
    /* Drei Lichtvorhänge. Die Strahlen laufen nach oben auf einen Punkt zu, wo der Vorhang schräg zum Blick steht, ist er dichter. */
    vec3 licht(vec2 p, float t, float saat) {
      vec3 c = vec3(0.);
      for (int i = 0; i < 3; i++) {
        float fi = float(i), x = (p.x + .05 - fi * .12) / (1. + .55 * (p.y - .1)) + saat * 1.7 + fi * .37;
        float w = t * (.011 + fi * .003);
        /* langsame Wellen, dazu Falten aus dem Rauschen */
        float n1 = korn(vec2(x * .21 + w * .12, fi * .31 + w * .10)).b, n2 = korn(vec2(x * .55 - w * .16, .6 + fi * .23 + w * .13)).b;
        float fuss = (i == 0 ? -.01 : i == 1 ? .235 : .12) + (n1 - .5) * (i == 2 ? .80 : .50) + (n2 - .5) * .22 + .03 * sin(x * 5. + w * 2.3);
        float h = p.y - fuss, dicht = .75 + 1.3 * smoothstep(.25, .8, korn(vec2(x * .42 + w * .2, .15 + fi * .4)).b);
        /* weicher Schein um den Vorhang; unter dem Saum gibt es keine Strahlen zu rechnen */
        c += vec3(.05, .34, .28) * exp(-h * h * 26.) * dicht * .15;
        if (h < -.02) continue;
        vec2 st = vec2(x * 1.5 + n2 * .35 + w * .10, .4 * fi + w * .22 + h * .05);
        float s1 = korn(st).r, s2 = korn(st * vec2(3.4, 1.) + .3).r, strahl = .25 + 1.25 * s1 * s1 + .75 * s2 * s2 * s1;
        float lang = .085 + .20 * s1 * dicht * .7;
        float i0 = smoothstep(-.004 - .014 * s1, .016 + .05 * s2 * s2 + (i == 2 ? .09 : 0.), h) * (exp(-max(h, 0.) / lang) + .22 * exp(-max(h, 0.) / (lang * 2.6))) * strahl * dicht;
        vec3 f = mix(vec3(.13, .95, .55), vec3(.08, .62, .78), smoothstep(.03, .17, h));
        f = mix(f, vec3(.46, .25, .86), smoothstep(.11, .30, h));
        f = mix(f, vec3(.80, .30, .62), smoothstep(.24, .42, h) * .6);
        f = mix(vec3(.80, .46, .62), f, smoothstep(-.012, .022, h));
        c += f * i0 * (i == 0 ? .50 : i == 1 ? .46 : .17);
      }
      return c;
    }
    vec3 szene(vec2 p, vec2 s, float t) {
      float saat = fract(uSaat * .137);
      float ufer = mix(-.236, -.272, smoothstep(.55, .8, uAsp)) + uPan.y * .09;
      /* unter dem Ufer wird gespiegelt gerechnet, mit ruhigen, zum Betrachter hin gröberen Wellen */
      float see = step(p.y, ufer), tief = max(ufer - p.y, 0.);
      vec2 q = p;
      float welle = 0.;
      if (see > .5) {
        float pe = 1. / (tief + .035);
        vec2 wq = vec2((p.x - uPan.x * .1) * pe * .09, pe * .17);
        welle = korn(wq + vec2(t * .006, t * .010)).r + korn(wq * vec2(1.7, 2.3) - vec2(t * .008, -t * .007)).r - 1.;
        q.y = ufer + tief * 1.45 + welle * tief * .42;
        q.x += welle * tief * .10;
      }

      vec2 hq = q - uPan * .025;
      float hoch = hq.y - ufer;
      vec3 c = mix(vec3(.085, .300, .350), vec3(.045, .135, .270), smoothstep(.0, .42, hoch));
      c = mix(c, vec3(.040, .075, .190), smoothstep(.35, .85, hoch));
      for (int i = 0; i < 2; i++) {
        float n = i == 0 ? 42. : 18.;
        vec2 z = (hq + 6. + saat) * n, j = floor(z), r = hash2(j + n);
        float a = hash(j + n * 1.7), k = length((fract(z) - .25 - .5 * r) / n) / (i == 0 ? .0011 : .0016);
        c += vec3(.86, .94, 1.) * step(a, .38) * (1. - a * 2.2) * exp(-k * k * 1.6) * smoothstep(.15, .5, hoch) * (1. - see) * (.8 + .2 * sin(t * (.5 + r.x) + r.y * 40.));
      }
      vec3 au = licht(q - uPan * .05, t, saat);
      c = c * (1. - .3 * min(au.g, 1.)) + au;

      /* Berge, vom Polarlicht gefärbt */
      vec2 u = vec2((q.x - uPan.x * .075) / 1.15 + .135, (q.y - ufer + .013) / .25);
      vec4 e = texture2D(uE0, vec2(u.x, clamp(u.y, .004, .99))) * step(u.y, .99);
      float farbe = korn(vec2(q.x * .2 + t * .0013 + saat, .3)).b;
      c = c * (1. - e.a) + e.rgb * mix(vec3(.72, .95, 1.05), vec3(.70, 1.25, 1.02), farbe);
      /* Nebelband vor dem Bergfuß */
      float nb = korn(vec2(q.x * .55 - uPan.x * .05 + t * .0022, q.y * 1.6)).r;
      c = mix(c, vec3(.24, .56, .60), exp(-pow((q.y - ufer - .05) * 17., 2.)) * (.18 + .80 * smoothstep(.3, .75, nb)) * .75);
      /* Waldsaum */
      u = vec2((q.x - uPan.x * .09) / .95 + .1, (q.y - ufer) / .20);
      e = texture2D(uE1, vec2(u.x, clamp(u.y, .004, .99))) * step(u.y, .99);
      c = c * (1. - e.a) + e.rgb;

      if (see > .5) {
        /* Wasser: dunkler als das Urbild, Glanzlichter auf den Wellen, Eissaum am Ufer */
        c = c * vec3(.80, .88, .92) / (1. + c * .62) + vec3(.010, .045, .065) + vec3(.02, .11, .10) * exp(-pow((tief - .12) * 11., 2.)) * (.6 + welle);
        c += vec3(.10, .34, .32) * smoothstep(.18, .5, welle) * smoothstep(.0, .05, tief) * .5;
        c = mix(c, vec3(.44, .68, .74), smoothstep(.006, .001, tief) * .75);
      }

      /* Vordergrund, mit den Bildrändern verankert, darum in jedem Format ein Rahmen */
      float br = max(uAsp, .62) + .12, x = (p.x - uPan.x * .2) / br + .5;
      vec2 v = vec2(x, (p.y - uPan.y * .2 + .56) / mix(.40, .46, smoothstep(.5, 1., uAsp)));
      if (uAsp > 1.) { float k = (p.x - uPan.x * .2), m = uAsp * .5 + .04; v.x = k < 0. ? min((k + m) / .9, .5) : max(1. - (m - k) / .9, .5); }
      e = texture2D(uE2, vec2(v.x, clamp(v.y, .004, .99))) * step(v.y, .99);
      c = c * (1. - e.a) + e.rgb;
      return c / (1. + c * .16);
    }`,
})
