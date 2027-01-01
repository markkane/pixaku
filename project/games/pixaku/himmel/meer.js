/* Hintergrund „Endloses Meer“: Abendlicht hinter feinem Dunst, die Dünung läuft auf den Betrachter zu. Etwa alle 20 bis 40 Sekunden springt in der Ferne ein Delfin,
   manchmal folgt ein zweiter. Selten zieht ein Segelboot am Horizont entlang. */
pixakuHimmel({
  id: 'meer', name: 'Endloses Meer', stimmung: 'meer', farbe: ['#86b6cc', '#1c6478'], motive: ['wellen', 'riff', 'palme', 'sunset', 'turm', 'fisch', 'wrack', 'quallen', 'wal', 'koi', 'hafen'],
  ebenen: [
    /* links der Delfin, gestreckt und nach rechts schwimmend, rechts das Boot */
    { w: 1024, h: 256, mal(c) {
      const weg = (...p) => {
        c.beginPath()
        c.moveTo(p[0][0], p[0][1])
        for (const q of p.slice(1)) c.bezierCurveTo(...q)
        c.closePath()
      }
      const rumpf = () => weg([470, 136], [456, 130, 440, 128, 428, 124], [420, 104, 398, 94, 368, 88], [320, 78, 250, 80, 200, 96], [150, 110, 105, 122, 66, 128], [60, 130, 60, 136, 68, 138], [110, 144, 160, 158, 220, 166], [290, 176, 370, 172, 418, 152], [440, 146, 458, 144, 470, 140], [474, 139, 474, 137, 470, 136])
      const haut = c.createLinearGradient(0, 76, 0, 176)
      haut.addColorStop(0, '#8fa9b8')
      haut.addColorStop(.10, '#4d6b7e')
      haut.addColorStop(.42, '#39566a')
      haut.addColorStop(.66, '#7f99a5')
      haut.addColorStop(.86, '#dfe3df')
      haut.addColorStop(1, '#b9c4c6')
      c.fillStyle = '#3a5568'
      /* Fluke: liegt waagerecht, daher von der Seite nur als flaches Blatt zu sehen */
      weg([96, 127], [74, 124, 50, 115, 24, 117], [14, 118, 22, 124, 42, 129], [32, 134, 12, 141, 6, 151], [30, 156, 66, 147, 98, 138], [100, 134, 100, 130, 96, 127])
      c.fill()
      c.strokeStyle = 'rgba(160,182,192,.6)'
      c.lineWidth = 2
      c.beginPath()
      c.moveTo(20, 150)
      c.quadraticCurveTo(60, 144, 96, 132)
      c.stroke()
      /* Rückenfinne */
      weg([282, 84], [262, 62, 238, 46, 212, 42], [224, 58, 226, 76, 218, 94], [240, 94, 264, 92, 282, 84])
      c.fill()
      c.fillStyle = haut
      rumpf()
      c.fill()
      c.save()
      rumpf()
      c.clip()
      /* dunkler Streif vom Auge zur Brustflosse, Glanz auf dem nassen Rücken */
      c.filter = 'blur(5px)'
      c.strokeStyle = 'rgba(44,66,82,.7)'
      c.lineWidth = 9
      c.beginPath()
      c.moveTo(440, 132)
      c.quadraticCurveTo(380, 130, 340, 156)
      c.stroke()
      c.strokeStyle = 'rgba(255,240,222,.75)'
      c.lineWidth = 7
      c.beginPath()
      c.moveTo(404, 103)
      c.bezierCurveTo(330, 82, 250, 86, 130, 119)
      c.stroke()
      c.restore()
      /* Brustflosse, Auge, Maul */
      c.fillStyle = '#334d60'
      weg([356, 154], [340, 164, 314, 188, 288, 206], [312, 204, 356, 190, 380, 160], [376, 152, 364, 150, 356, 154])
      c.fill()
      c.fillStyle = '#14202a'
      c.beginPath()
      c.ellipse(408, 126, 4.5, 3.6, 0, 0, 7)
      c.fill()
      c.strokeStyle = 'rgba(30,46,58,.65)'
      c.lineWidth = 2
      c.beginPath()
      c.moveTo(470, 138)
      c.quadraticCurveTo(440, 140, 420, 138)
      c.stroke()
      /* Segelboot */
      c.fillStyle = '#5b6470'
      weg([690, 214], [730, 222, 800, 222, 846, 210], [838, 226, 826, 236, 812, 238], [780, 240, 730, 240, 712, 236], [702, 232, 694, 224, 690, 214])
      c.fill()
      c.fillRect(764, 30, 4, 186)
      const tuch = c.createLinearGradient(690, 0, 840, 0)
      tuch.addColorStop(0, '#fff4e4')
      tuch.addColorStop(1, '#c9ccd2')
      c.fillStyle = tuch
      weg([760, 34], [742, 96, 716, 160, 694, 204], [716, 208, 740, 208, 760, 206], [760, 150, 760, 90, 760, 34])
      c.fill()
      weg([772, 48], [800, 90, 826, 150, 838, 200], [816, 206, 794, 208, 772, 206], [772, 150, 772, 100, 772, 48])
      c.fill()
    } },
    /* ferne Haufenwolken, von rechts beleuchtet abgelegt und im Shader gespiegelt */
    { w: 1024, h: 128, mal(c, w, h, z) {
      const r = []
      for (const [x, hoch, breit] of [[80, .6, 1.3], [250, 1, 1], [420, .35, 1.8], [610, .8, 1.2], [760, .45, 1.1], [920, .7, 1.5]]) {
        for (let i = 0; i < 12; i++) {
          const q = i / 11
          r.push([x + (z() + z() - 1) * (1 - q * .7) * 64 * breit, h - 12 - q * hoch * 76, (17 - 7 * q) * (.7 + .6 * z())])
        }
      }
      pixakuBallen(c, w, h, z, r)
    } },
  ],
  glsl: `
  const float HZ = .262;
  vec3 sonne;
  /* Himmel in Blickrichtung: x seitlich, h Höhe über dem Horizont in Bildhöhen */
  vec3 luft(float x, float h) {
    vec3 c = mix(vec3(.93, .84, .77), vec3(.55, .78, .88), smoothstep(.0, .13, h));
    c = mix(c, vec3(.17, .46, .70), smoothstep(.08, .42, h));
    float d = length(vec2(x, h) - sonne.xy);
    return c + vec3(.95, .62, .36) * (.42 * exp(-d * 5.) + .2 * exp(-d * 1.8)) * (1.15 - c);
  }
  /* Rauschen mit Steigung: x Wert, yz Ableitung */
  vec3 welle(vec2 p) {
    vec2 i = floor(p), f = fract(p), u = f * f * (3. - 2. * f), du = 6. * f * (1. - f);
    float a = hash(i), b = hash(i + vec2(1., 0.)), c = hash(i + vec2(0., 1.)), d = hash(i + vec2(1., 1.)), k = a - b - c + d;
    return vec3(a + (b - a) * u.x + (c - a) * u.y + k * u.x * u.y - .5, du * (vec2(b - a, c - a) + k * u.yx));
  }
  vec3 see(vec2 w, float t, float fern) {
    vec3 v = vec3(0.);
    float a = .62, f = .9;
    mat2 m = mat2(1., 0., 0., 1.);
    for (int i = 0; i < 7; i++) {
      float g = float(i), sicht = a / (1. + f * f * fern * fern * 1.3);
      vec2 q = m * w * f + vec2(g * 13.7, t * (.26 + .14 * g));
      vec3 n = welle(q);
      /* Kämme etwas zuspitzen */
      float s = 1. + n.x * .9;
      v += sicht * vec3(n.x * s, (n.yz * s * m) * f);
      a *= .46;
      f *= 1.93;
      m = mat2(.86, .51, -.51, .86) * m;
    }
    return v;
  }
  /* Ein Delfin auf seiner Wurfbahn. o.x Ort, o.y Wasserlinie, o.z Richtung, o.w Größe, z Zeit seit dem Absprung in Sekunden. Liefert Bildort und Deckung im Ebenenbild. */
  vec3 delfin(vec2 p, vec4 o, float z) {
    float W = 1.02 * o.w, H = .82 * o.w, x = (p.x - o.x) * o.z, y = p.y - o.y, k = 2. * H / (W * W);
    float fx = H - .5 * k * x * x, st = -k * x, v = (y - fx) / (1. + st * st), xf = x + st * v * .9;
    st = -k * xf;
    float dy = y - (H - .5 * k * xf * xf), dx = x - xf, quer = sign(dy) * sqrt(dx * dx + dy * dy);
    float xm = W * (z / .85 - 1.);
    /* Bogenlänge bis zur Körpermitte, der Leib folgt der Bahn */
    vec2 q = vec2(xf, xm), kq = k * q, l = .5 * (q * sqrt(1. + kq * kq) + log(kq + sqrt(1. + kq * kq)) / k);
    vec2 uv = vec2((l.x - l.y) / o.w * .46 + .25, quer / o.w * .46 * 4. + .47);
    /* Schwanzschlag */
    uv.y += .09 * sin(z * 5. + 1.) * smoothstep(.24, .03, uv.x);
    float da = step(.01, uv.x) * step(uv.x, .49) * step(.02, uv.y) * step(uv.y, .98) * step(-.9, z) * step(z, 2.7);
    return vec3(uv, da);
  }
  /* Spritzer und Ring, z Sekunden seit dem Durchstoßen */
  float gischt(vec2 p, vec2 o, float gr, float z, float n) {
    if (z < 0. || z > 4.) return 0.;
    vec2 d = (p - o) / gr;
    float r = length(d * vec2(1., 4.5)), ring = exp(-pow((r - .16 - z * .34) * 7., 2.)) * .5 * (1. - z / 4.) + exp(-r * r * 14.) * .8 * exp(-z * 1.3), sp = 0.;
    for (int i = 0; i < 14; i++) {
      vec2 h = hash2(vec2(float(i), n)), q = vec2((h.x - .5) * (.3 + h.y * .5) * z, (.35 + fract(h.y * 7.) * .85) * z - .95 * z * z);
      float e = length((d - q) * vec2(1., .8));
      sp += smoothstep(.016 + .022 * h.x, .006, e) * step(0., q.y + .02);
    }
    sp += smoothstep(.15, .0, abs(d.x) - .05 * z) * smoothstep(.34 * sin(min(z, 1.) * 3.14), .0, d.y) * step(0., d.y) * .7 * smoothstep(1., .5, z);
    return min(1., ring * .8 + sp * smoothstep(1.4, .6, z));
  }
  vec3 szene(vec2 p, vec2 s, float t) {
    float hz = HZ + uPan.y * .03, h = p.y - hz, x = p.x - uPan.x * .02;
    sonne = vec3(-min(uAsp * .27, .42), .105, 0.);
    vec3 c = luft(p.x, max(h, 0.));
    /* Schleier und lange Wolkenbänke */
    if (h > -.01) {
      vec2 k = vec2(x * 2.2 + t * .0022, h * 11. - x * .6);
      float w = wolke(k + uSaat + .7 * rausch(k * 1.7 + 3.)), v = smoothstep(.42, .78, w);
      vec2 zs = sonne.xy - vec2(p.x, h);
      vec3 rand = mix(vec3(.80, .84, .88), vec3(1., .86, .70), exp(-length(zs) * 3.));
      c = mix(c, rand, v * .62 * smoothstep(.02, .11, h));
    }
    vec4 hw = texture2D(uE1, vec2(-(x + t * .0009) * .78 + uSaat * .01, h * 7.6 + .03) + (rausch(p * 70. + t * .05) - .5) * vec2(.004, .03));
    hw.xyz /= max(hw.w, .01);
    vec3 hf = mix(mix(vec3(.62, .69, .78), vec3(.74, .79, .84), hw.z), vec3(1., .90, .78), smoothstep(.45, .95, hw.x)) + vec3(1., .75, .5) * hw.y * .25;
    c = mix(c, hf, .8 * smoothstep(.2, .85, hw.w) * smoothstep(.0, .075, h));
    float rund = length(vec2(p.x, h) - sonne.xy);
    c += vec3(1., .88, .66) * (1.05 - c) * (.95 * smoothstep(.033, .024, rund) + .55 * exp(-rund * 22.));
    /* Boot am Horizont */
    float bx = mod(t * .0035 + uSaat * .37, uAsp + 1.2) - .5 * uAsp - .3;
    vec2 bo = vec2((x - bx) / .052, (h + .0262) / .044);
    vec4 b = texture2D(uE0, vec2(bo.x * .25 + .75, bo.y));
    b *= step(abs(bo.x), .9) * step(0., bo.y) * step(bo.y, 1.);
    if (h < 0.) {
      float z = 1. / (-h + .004), fern = z * z * .0062;
      vec2 w = vec2(x * z * 1.9 - uPan.x * .35, z * 1.7 - uPan.y * .7);
      /* Wellenhöhe verschiebt den Blickpunkt, dadurch türmt sich die nahe Dünung */
      float hoch = welle(w * .9 + vec2(0., t * .26)).x;
      w.y += hoch * .26 * min(1., 3. / z);
      vec3 v = see(w, t, fern);
      float rau = clamp(fern * .35, 0., 1.);
      vec3 n = normalize(vec3(-v.y * .30, 1., -v.z * .30)), a = normalize(vec3(p.x, h, 1.)), r = reflect(a, n);
      r.y = abs(r.y);
      float fr = .07 + .93 * pow(1. - max(dot(-a, n), 0.), 5.);
      fr = mix(fr, .62, rau * .8);
      vec3 spiegel = luft(r.x / max(r.z, .25), r.y / max(r.z, .25) * .8 + .02);
      vec3 tief = mix(vec3(.03, .30, .39), vec3(.035, .335, .42), smoothstep(-.1, -.7, h));
      tief += vec3(.05, .30, .27) * smoothstep(-.25, .55, v.x) - .05 * smoothstep(.0, -.6, v.x);
      c = mix(tief, spiegel, clamp(fr, 0., .9));
      /* Lichtbahn zur Sonne */
      vec3 L = normalize(vec3(sonne.x, sonne.y, 1.));
      float g = max(dot(r, L), 0.);
      c += vec3(1., .78, .54) * (.95 * pow(g, 420.) + .42 * pow(g, 46.) * (1. - .6 * rau)) * max(vec3(0.), 1.04 - c) * mix(.42, 1., smoothstep(-.62, -.18, h));
      /* wenige Schaumstreifen auf den nahen Kämmen */
      float sch = smoothstep(.40, .66, v.x) * smoothstep(.62, .84, rausch(w * vec2(9., 15.)) * .6 + rausch(w * vec2(24., 37.)) * .4) * smoothstep(9., 2., z);
      c = mix(c, vec3(.86, .93, .93), .34 * sch);
      /* Spiegelung des Boots, von den Wellen verwischt */
      vec2 bs = vec2((x - bx) / .052 + v.y * .05, (-h - .0235) / .034);
      c = mix(c, vec3(.55, .57, .60), .30 * step(0., bs.y) * step(abs(bs.x), .5) * smoothstep(.5, .2, abs(bs.x)) * smoothstep(1., .0, bs.y));
      /* Dunst schluckt den Horizont */
      c = mix(c, luft(p.x, .0), smoothstep(-.050, .0, h) * .92);
    }
    c = mix(c, luft(p.x, .0) * .97, .5 * exp(-h * h * 2200.));
    c = mix(c, b.rgb + c * (1. - b.a), .62);
    /* Delfine: je Abschnitt von 30 Sekunden ein Sprung, um bis zu 10 Sekunden versetzt */
    float nr = floor(t / 30.), zt = t - nr * 30.;
    nr = mod(nr, 977.);
    vec2 z1 = hash2(vec2(nr, 3.1)), z2 = hash2(vec2(nr, 8.7));
    float ri = z2.x < .5 ? -1. : 1., paar = step(.55, z2.y);
    vec4 o = vec4((z1.x - .5) * (uAsp - .16) * .92, hz - .042 - .014 * fract(z2.y * 7.), ri, .062);
    float za = zt - 2. - z1.y * 10.;
    for (int i = 0; i < 2; i++) {
      float da = i == 0 ? 1. : paar;
      vec3 q = delfin(p, o, za), m = delfin(vec2(p.x + .0016 * sin(p.y * 900. + t * 3.), 2. * o.y - p.y), o, za);
      vec4 k = texture2D(uE0, q.xy), km = texture2D(uE0, m.xy);
      float ueber = smoothstep(-.0012, .0012, p.y - o.y);
      k *= q.z * da * ueber;
      c = mix(c, c * .62, km.a * m.z * da * (1. - ueber) * smoothstep(.07, .0, o.y - p.y) * .7);
      c = c * (1. - k.a) + mix(k.rgb, vec3(.86, .82, .80) * k.a, .16);
      float sg = 1.02 * o.w * ri;
      float gi = gischt(p, vec2(o.x - sg, o.y), .05, za + .12, nr) + gischt(p, vec2(o.x + sg, o.y), .062, za - 1.72, nr + 40.);
      c = mix(c, vec3(.97, .96, .94), min(1., gi) * .85 * da);
      o.xy += vec2(-ri * .045 + .01, .007);
      o.w *= .93;
      za -= .62;
    }
    return c;
  }`,
})
