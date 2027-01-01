/* Hintergrund „Sternennebel“: beleuchtete Gaswolken um einen jungen Sternhaufen, davor dunkle Staubsäulen.
   Licht kommt allein aus dem Haufen oben rechts, die Staubkanten leuchten auf der ihm zugewandten Seite. */

/* Kachelbares Rauschen als Feld n x n mit Werten von 0 bis 1. grat > 0 mischt scharfe Grate bei. Auch für die anderen Weltraumszenen. */
function pixakuRauschfeld(n, zufall, start = 4, stufen = 6, grat = 0) {
  const feld = new Float32Array(n * n)
  let a = 1, lo = 9, hi = -9
  for (let o = 0, g = start; o < stufen && g <= n / 2; o++, g *= 2, a *= .52) {
    const v = new Float32Array(g * g * 2), xi = new Int32Array(n), xj = new Int32Array(n), f = new Float32Array(n), w = new Float32Array(n)
    for (let i = 0; i < g * g; i++) {
      const r = zufall() * 6.2832
      v[i * 2] = Math.cos(r)
      v[i * 2 + 1] = Math.sin(r)
    }
    for (let i = 0; i < n; i++) {
      const q = i * g / n, k = Math.floor(q), e = q - k
      xi[i] = k
      xj[i] = (k + 1) % g
      f[i] = e
      w[i] = e * e * e * (e * (e * 6 - 15) + 10)
    }
    for (let y = 0; y < n; y++) {
      const r0 = xi[y] * g, r1 = xj[y] * g, fy = f[y], wy = w[y]
      for (let x = 0; x < n; x++) {
        const a0 = (r0 + xi[x]) * 2, b0 = (r0 + xj[x]) * 2, a1 = (r1 + xi[x]) * 2, b1 = (r1 + xj[x]) * 2, fx = f[x], wx = w[x]
        const u = v[a0] * fx + v[a0 + 1] * fy, s = v[b0] * (fx - 1) + v[b0 + 1] * fy, q = v[a1] * fx + v[a1 + 1] * (fy - 1), z = v[b1] * (fx - 1) + v[b1 + 1] * (fy - 1)
        const p = u + (s - u) * wx, d = p + (q + (z - q) * wx - p) * wy
        feld[y * n + x] += a * (d * (1 - grat) + grat * (.32 - Math.abs(d) * 1.5))
      }
    }
  }
  for (const v of feld) {
    if (v < lo) lo = v
    if (v > hi) hi = v
  }
  for (let i = 0; i < feld.length; i++) feld[i] = (feld[i] - lo) / (hi - lo)
  return feld
}
/* Bis zu drei Felder als Rot, Grün und Blau in ein Ebenenbild schreiben */
function pixakuFeldbild(c, n, felder) {
  const b = c.createImageData(n, n)
  for (let i = 0; i < n * n; i++) {
    for (let k = 0; k < 3; k++) b.data[i * 4 + k] = felder[k % felder.length][i] * 255
    b.data[i * 4 + 3] = 255
  }
  c.putImageData(b, 0, 0)
}

pixakuHimmel({
  id: 'nebel', name: 'Sternennebel', stimmung: 'sterne', farbe: ['#123a55', '#4a1f4e'], motive: ['rakete', 'stern', 'ufo', 'mandala', 'diamant', 'drache', 'galaxie', 'raumstation'],
  ebenen: [
    { w: 512, h: 512, mal(c, w, h, zufall) { pixakuFeldbild(c, w, [pixakuRauschfeld(w, zufall, 3, 7), pixakuRauschfeld(w, zufall, 4, 7, .8), pixakuRauschfeld(w, zufall, 2, 5)]) } },
  ],
  glsl: `
    /* senkrecht gespiegelt statt gekachelt, dadurch ohne Naht in jedem Maßstab */
    vec3 gas(vec2 q) { return texture2D(uE0, vec2(q.x, abs(fract(q.y * .5 + .25) * 2. - 1.))).rgb; }
    /* Sterne einer Tiefe: höchstens einer je Zelle, mit Abstand zum Zellenrand */
    vec3 sterne(vec2 q, float n, float dichte, float gr, float t) {
      vec2 z = q * n, i = floor(z), r = hash2(i + n);
      float a = hash(i + n * 1.7 + 3.);
      if (a > dichte) return vec3(0.);
      vec2 d = (fract(z) - .25 - .5 * r) / n;
      float m = a / dichte, l = pow(1. - m, 3.) * .95 + .12, k = length(d) / gr;
      l *= .84 + .16 * sin(t * (.5 + r.x) + r.y * 40.);
      vec3 f = mix(vec3(1., .78, .6), vec3(.68, .83, 1.), smoothstep(.15, .7, r.x));
      return f * l * (exp(-k * k * 1.6) + .05 * l / (1. + k * k * .35) * smoothstep(.24, .1, length(d) * n));
    }
    /* Dichte des Staubs: drei Säulen wachsen von unten ins Licht, ihre Ränder zerfasert das Rauschen */
    float dichte(vec2 q, vec2 sv, vec2 sw) {
      float x = q.x + .03 * sin(q.y * 9. + 1.) + sw.x * .8, y = q.y + sw.y * .6;
      float hoch = -.44 + .235 * exp(-pow(abs(x + .115) * 17., 3.)) + .13 * exp(-pow(abs(x - .05) * 24., 3.)) + .19 * exp(-pow(abs(x - .19) * 17., 3.)) + .17 * smoothstep(.27, .6, abs(x)) * (.5 + .5 * sin(x * 13.));
      vec3 g = gas(q * 1.25 + sw + sv), f = gas(q * vec2(3.1, 2.6) + sw * 3. + sv);
      float n = g.r * .8 + f.r * .42 + f.g * .16 - .22;
      return n * 1.15 + clamp((hoch - y) * (y > hoch ? 7. : 3.6), -1.3, .5) - .28;
    }
    vec3 szene(vec2 p, vec2 s, float t) {
      float saat = fract(uSaat * .137), z = t * .0011;
      vec2 kern = vec2(.10 * min(1., uAsp * 1.6) + .30 * max(0., uAsp - 1.), .285) + uPan * .05;
      vec2 q = p - uPan * .05, d = p - kern;
      float r = length(d * vec2(1., 1.15));

      /* ferne Gasschwaden, zweimal in sich verdreht */
      vec3 a = gas(q * .42 + vec2(saat + z, .03));
      vec2 w = (a.rb - .5) * .34;
      vec3 b = gas(q * .5 + w + vec2(saat * 2. - z * .7, 0.));
      vec3 e = gas(q * .9 * vec2(1., .5) - w * .5 + vec2(.3 + z, 0.));
      float dunst = smoothstep(.22, .85, b.r), faser = b.g * .65 + e.g * .35;

      vec3 c = mix(vec3(.030, .050, .125), vec3(.085, .045, .155), smoothstep(.35, -.45, p.y + (a.b - .5) * .5));
      vec3 tuerkis = vec3(.05, .45, .56), rosa = vec3(.70, .12, .33), glut = vec3(1., .44, .17);
      float innen = exp(-r * r * 16.), mitte = exp(-pow(r - .24 - (a.r - .5) * .25, 2.) * 22.), unten = exp(-(q.y + .27) * (q.y + .27) * 26. - pow(q.x + .05 - .3 * (a.r - .5), 2.) * 2.5);
      c += tuerkis * (innen * .95 + unten * .95 * smoothstep(.75, .35, a.b) + .10) * (.2 + 1.7 * dunst * faser);
      c += rosa * (mitte * .85 + unten * .8 * smoothstep(.3, .65, a.b)) * dunst * (.12 + 1.35 * faser);
      c += vec3(.02, .075, .125) * unten;
      c += glut * (mitte * .5 + unten * .55) * pow(faser, 3.) * 2.1 * (.3 + dunst);
      c += vec3(.16, .12, .44) * smoothstep(.45, .9, a.b) * (.5 + .5 * dunst);

      /* ferne und mittlere Sterne scheinen durch das dünne Gas */
      float px = .0011;
      c += sterne(q + 7. + saat, 46., .42, px, t) * .55 * (1. - .5 * dunst);
      c += sterne(p - uPan * .09 + 3. + saat, 21., .36, px * 1.35, t);

      /* Sternhaufen: weiches Licht und ein paar helle Sterne */
      c += vec3(.55, .85, 1.) * (.018 / (r * r * 6. + .035)) * .34;
      for (int i = 0; i < 5; i++) {
        float fi = float(i);
        /* vom hellen Hauptstern aus nach außen immer kleiner */
        vec2 o = (.018 + .0125 * fi) * step(.5, fi) * vec2(cos(fi * 2.1 + .4), sin(fi * 2.1 + .4) * .8), v = d - o;
        float k = length(v), g = 1.25 / (1. + fi * .75);
        c += vec3(.85, .94, 1.) * g * (exp(-k * k * 230000. / (g + .25)) + .00006 * g / (k * k + .0001) * smoothstep(.09, 0., k));
      }

      /* Staub davor: Licht aus dem Haufen streift die Kanten */
      vec2 qs = p - uPan * .16, l = -normalize(d + .0001);
      vec2 sv = vec2(saat + .55 + z * 1.6, .02);
      vec2 sw = (gas(qs * .35 + sv).rb - .5) * .22;
      float s0 = dichte(qs, sv, sw), s1 = dichte(qs + l * .008, sv, sw);
      float staub = smoothstep(.28, .46, s0), kante = clamp((s0 - s1) * 5., 0., 1.) * staub * (1. - .88 * smoothstep(.42, .85, s0));
      c *= mix(vec3(1.), vec3(.15, .10, .16), staub * .92);
      c += vec3(1., .58, .30) * kante * (.60 + .9 * exp(-r * 2.2));
      c += vec3(.085, .038, .060) * staub;

      /* nahe Sterne */
      c += sterne(p - uPan * .22 + 11. + saat, 7.5, .30, px * 1.9, t) * 1.1;

      /* ganz selten eine Sternschnuppe */
      float takt = floor(t / 73.), fz = (t - takt * 73.) / 1.3 - 6.;
      if (fz > 0. && fz < 1.) {
        vec2 h = hash2(vec2(mod(takt, 997.), 2.)), ri = normalize(vec2(h.x > .5 ? 1. : -1., -.42 - .3 * h.y)), o = vec2((h.y - .5) * uAsp * .6, .40) + ri * (fz - .35) * .42, v = p - o;
        float la = dot(v, -ri), q2 = dot(v, vec2(-ri.y, ri.x));
        c += vec3(.8, .93, 1.) * step(0., la) * exp(-la * 17.) * exp(-q2 * q2 * 900000.) * sin(fz * 3.1416) * .9;
      }
      return c / (1. + c * .28);
    }`,
})
