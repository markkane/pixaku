/* ---------- 3D-Ansicht (three.js, wird erst beim Einschalten geladen) ----------
   Leuchttisch mit gegossenen Glassteinen. Alles Bewegte (Fallen, Hüpfen, Funken, Lichtwellen) rechnet die Grafikkarte aus Startzeiten,
   der Prozessor füllt Puffer nur, wenn sich das Brett ändert oder der Ausschnitt weit verschoben wurde. */
const R3 = {
  on: store.get('view', '3d') === '3d', ready: false, failed: Shell3D.failed, p: null,
  tilt: 19 * Math.PI / 180, hT: .44, hGiven: .3, hChip: .13, fall: .13,
  rgb: {}, busyUntil: 0, last: 0, slow: 0, level: 0, t0: 0, intro: -1e9,
}
const use3D = () => R3.on && R3.ready && !R3.failed && !R3.lost

function load3D() {
  if (R3.p) return R3.p
  R3.p = Shell3D.load().then(init3D).catch(e => {
    R3.p = null
    throw e
  })
  return R3.p
}

/* Gemeinsame Bausteine der Schattierer */
const R3_LIGHT = `
  /* Lichtraum über dem Tisch: ein breites Fenster und eine schmale Leuchte, beide weich */
  float room(vec3 r) {
    float a = r.x * .62 + r.y * .78;
    float win = smoothstep(.03, .15, a) * (1. - smoothstep(.15, .30, a));
    float bar = smoothstep(.40, .44, a) * (1. - smoothstep(.47, .52, a));
    return win + bar * .7;
  }`

/* Kachelbare Wellen für die Glasoberfläche: Neigung in zwei Richtungen */
function r3Wave() {
  const T = THREE, n = 64, d = new Uint8Array(n * n * 4), tau = Math.PI * 2 / n
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const i = (y * n + x) * 4
      d[i] = 127.5 + 127 * Math.sin(x * tau * 2 + 1.3 * Math.sin(y * tau * 2))
      d[i + 1] = 127.5 + 127 * Math.sin(y * tau * 2 + 1.2 * Math.sin(x * tau + 2))
      d[i + 3] = 255
    }
  }
  const t = new T.DataTexture(d, n, n, T.RGBAFormat)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.magFilter = t.minFilter = T.LinearFilter
  t.needsUpdate = true
  return t
}

/* Glasstein mit runden Ecken und Fase. corner: Teilstücke je Ecke, bev: Stufen der Fase */
function r3Brick(corner, bev) {
  const T = THREE, dir = [], sgn = [], ring = [], idx = [], per = 4 * (corner + 1),
    rings = [[1, 0, 0]]
  for (let i = 0; i <= bev; i++) rings.push([Math.cos(i / bev * Math.PI / 2), Math.sin(i / bev * Math.PI / 2), 1])
  const quad = [[1, 1], [-1, 1], [-1, -1], [1, -1]]
  for (const [c, s, top] of rings) {
    for (let q = 0; q < 4; q++) {
      for (let j = 0; j <= corner; j++) {
        const a = (q + j / corner) * Math.PI / 2
        dir.push(Math.cos(a), Math.sin(a))
        sgn.push(quad[q][0], quad[q][1])
        ring.push(c, s, top)
      }
    }
  }
  for (let k = 0; k < rings.length - 1; k++) {
    for (let i = 0; i < per; i++) {
      const a = k * per + i, b = k * per + (i + 1) % per, c = a + per, d = b + per
      idx.push(a, b, d, a, d, c)
    }
  }
  const cap = (rings.length - 1) * per
  for (let i = 1; i < per - 1; i++) idx.push(cap, cap + i, cap + i + 1)
  const g = new T.InstancedBufferGeometry()
  g.setIndex(idx)
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(dir.length / 2 * 3), 3))
  g.setAttribute('aDir', new T.BufferAttribute(new Float32Array(dir), 2))
  g.setAttribute('aSgn', new T.BufferAttribute(new Float32Array(sgn), 2))
  g.setAttribute('aRing', new T.BufferAttribute(new Float32Array(ring), 3))
  return g
}

const R3_BRICK_V = `
  attribute vec2 aDir; attribute vec2 aSgn; attribute vec3 aRing;
  attribute vec4 aBox; attribute vec3 aCol; attribute vec4 aFx; attribute vec3 aNum;
  uniform float uT; uniform float uWin; uniform float uHop; uniform float uFlat; uniform float uDet; uniform float uIntro; uniform vec2 uWH; uniform vec4 uRip;
  varying vec3 vN; varying vec3 vW; varying vec2 vL; varying vec2 vHalf; varying float vZ; varying vec3 vCol; varying vec4 vK; varying vec3 vNum;
  void main() {
    float kind = aFx.x, k = uFlat, hop = 0., fl = 0., grow = 1., lift = 0., squash = 1.;
    if (uWin >= 0.) {
      float t = (uWin - aFx.z) / uHop;
      hop = t > 0. && t < 1. ? sin(3.14159 * t) : 0.;
      k *= clamp(1. - (t - 1.) / .85, 0., 1.);
    }
    float h = kind < .5 ? .44 : kind < 1.5 ? .30 : kind < 2.5 ? .13 : kind < 4.5 ? .11 : kind < 5.5 ? .44 : .5;
    float age = uT - aFx.y;
    if (kind < .5 && age < 1.) {
      float f = clamp(age / .13, 0., 1.), b = max(age - .13, 0.);
      lift = 1.25 * (1. - f * f);
      grow = .82 + .18 * f;
      squash = 1. - .34 * exp(-b * 13.) * cos(b * 34.) * step(.13, age);
      fl = step(.13, age) * exp(-b * 5.5);
    }
    if (kind > 4.5 && kind < 5.5) { float d = clamp(age / .2, 0., 1.); grow = 1. - d * d; lift = d * .5; fl = .5 * d; }
    /* Auftritt: die Steine wachsen schräg über das Brett aus dem Boden */
    float it = clamp((uIntro - ((aBox.x - aBox.y) / (uWH.x + uWH.y) * .42 + aFx.w * .1)) / .34, 0., 1.);
    if (it < 1.) { float q = it - 1.; float o = 1. + 2.7 * q * q * q + 1.7 * q * q; grow *= max(o, 0.); h *= max(o, 0.); }
    h *= squash * mix(.2, 1., k);
    lift += hop * 1.15;
    if (uRip.w > 0. && kind < 2.5) { float dd = distance(aBox.xy, uRip.xy) - uRip.z * 11.; fl += uRip.w * .22 * exp(-dd * dd * .55); }
    vec2 half2 = aBox.zw * .5 - (kind < 2.5 || kind > 4.5 ? .028 : .05) * k * uDet;
    float r = min(.15 * uDet * k, min(half2.x, half2.y)), b = r * .56;
    vec2 xy = aSgn * (half2 - r) + aDir * (r - b + b * aRing.x);
    vL = xy; vHalf = half2;
    xy *= grow * (1. + .14 * hop);
    float z = aRing.z < .5 ? 0. : h - b + b * aRing.y;
    vZ = aRing.z < .5 ? 0. : 1.;
    vN = vec3(aDir * aRing.x, aRing.y);
    if (b < .001) vN = aRing.z > .5 && aRing.y > .5 ? vec3(0., 0., 1.) : vec3(aDir, 0.);
    vCol = aCol; vK = vec4(kind, fl + hop * .5, k, aFx.w); vNum = aNum;
    vec3 p = vec3(aBox.x + xy.x, aBox.y + xy.y, z + lift);
    vW = p;
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
  }`

const R3_BRICK_F = `
  uniform sampler2D uNum; uniform sampler2D uWave; uniform float uPx; uniform float uDet; uniform float uGlow; uniform float uFine;
  varying vec3 vN; varying vec3 vW; varying vec2 vL; varying vec2 vHalf; varying float vZ; varying vec3 vCol; varying vec4 vK; varying vec3 vNum;
  ${R3_LIGHT}
  void main() {
    vec3 n = normalize(vN), V = normalize(cameraPosition - vW);
    float kind = vK.x, k = vK.z, big = kind < 1.5 || kind > 4.5 ? 1. : 0., up = smoothstep(.55, .98, n.z), hl = 0.;
    /* Abstand zum Rand nach innen */
    vec2 q = abs(vL) - vHalf + .15;
    float d = max(.15 - length(max(q, 0.)) - min(max(q.x, q.y), 0.), 0.);

    /* Glaskörper: Das Licht kommt von oben links, sammelt sich unten rechts und lässt den Stein dort leuchten */
    float across = clamp(dot(vL / max(vHalf, vec2(.5)), vec2(.42, -.58)) * .5 + .5, 0., 1.);
    vec3 c = mix(vCol * (.60 + .14 * vCol), vCol * 1.01 + .012, smoothstep(0., .85, across) * .75 + .25);
    /* sehr dunkles Glas bekommt einen kühlen Schimmer, damit es sich vom Boden abhebt */
    c += vec3(.070, .080, .100) * max(1. - 3.2 * max(vCol.r, max(vCol.g, vCol.b)), 0.) * k + vec3(.035, .040, .048) * (1. - up) * k;

    if (up > .99 && d > .06) {
      /* Fläche: Lichtsaum innen am Rand, bei weitem der häufigste Fall und darum schlank gehalten */
      float rim = max(1. - d * 2.6, 0.);
      rim *= rim * rim;
      c += (vCol * .26 + .04) * rim * (1. - .6 * max(vCol.r, max(vCol.g, vCol.b))) * smoothstep(.45, 1., across) * k;
      c *= 1. - (.26 * rim * smoothstep(.55, .0, across) + .24 * max(1. - (d - .05) * 14., 0.) * big) * k;
      c *= 1. + .05 * (vK.w - .5) * k * big;
      if (big > .5 && k > .02) {
        /* Ätzlinien zählen die Felder im Stein */
        vec2 lf = fract(vL + vHalf + .528) - .5;
        float lw = max(.018, uPx * .8), inn = smoothstep(.1, .24, d) * k * uDet;
        vec2 cut = 1. - smoothstep(vec2(lw * .4), vec2(lw * 1.5), abs(lf + lw * .7)), lip = 1. - smoothstep(vec2(lw * .4), vec2(lw * 1.5), abs(lf - lw * .7));
        c *= 1. - .17 * max(cut.x, lip.y) * inn;
        c += .10 * max(lip.x, cut.y) * inn;
        /* Spiegelung des Raums auf leicht gewelltem Glas */
        if (uFine > .5) n = normalize(n + vec3((texture2D(uWave, vW.xy * .19 + vK.w * 3.1).xy - .5) * .055 * k, 0.));
        c += (vec3(.75, .88, 1.) * .45 + vCol * .55) * room(reflect(-V, n)) * .125 * mix(.3, 1., k);
      }
    } else {
      /* Seiten: unten glüht das Licht des Tisches durch */
      float side = 1. - smoothstep(.05, .5, n.z), low = 1. - vZ, bevel = (1. - up) * (1. - side), nl = dot(n, vec3(-.459, .549, .699));
      vec3 wall = vCol * (.22 + .34 * vZ + .20 * max(dot(n, vec3(.444, -.889, .111)), 0.) + .5 * low * low);
      c = mix(c, wall, side);
      /* Fase: Glanz zum Licht hin, durchscheinende Farbe auf der abgewandten Seite */
      c = mix(c, vCol * (.55 + .75 * max(nl, 0.)), bevel * .55);
      hl = pow(max(dot(n, normalize(vec3(-.459, .549, .699) + V)), 0.), 40.) * mix(1., .16, up);
      c += (hl * .85 + bevel * .36 * smoothstep(.45, 1., nl)) * k * mix(1., .55, side);
      c += vCol * bevel * smoothstep(.62, .1, nl) * .22;
      float fr = 1. - max(dot(n, V), 0.);
      fr *= fr;
      c += (vec3(.75, .88, 1.) * .45 + vCol * .55) * room(reflect(-V, n)) * (fr * fr * .9 + .12) * k * big;
    }

    if (kind > 2.5 && kind < 4.5) {
      vec3 tint = kind < 3.5 ? vec3(.74, .85, 1.) : vec3(1., .30, .50);
      c = mix(vec3(.10, .14, .19), tint, .16 + .75 * smoothstep(.10, .03, d)) + hl * .3;
    }

    /* Zahl, ins Glas eingelassen */
    if (vNum.z > .5 && max(abs(vL.x - vNum.x), abs(vL.y - vNum.y)) < .5) {
      float s = kind < 1.5 ? .86 : .98;
      float num = floor(vNum.z + .5), row = floor((num + .5) / 8.);
      vec2 u = (vL - vNum.xy) / s, at = vec2(num - row * 8., row);
      float in1 = step(max(abs(u.x), abs(u.y)), .5) * step(.5, n.z);
      vec2 uv = vec2(at.x + .5 + u.x, 8. - (at.y + .5 - u.y)) / 8.;
      float g = texture2D(uNum, uv).a * in1, gs = texture2D(uNum, uv + vec2(-.0035, .0055)).a * in1;
      float dark = step(.56, dot(vCol, vec3(.299, .587, .114)));
      vec3 ink = mix(vec3(1.), vec3(.025, .06, .09), dark);
      float a = (kind < 1.5 ? .80 : 1.) * smoothstep(0., .5, k);
      c = mix(c, mix(vec3(0.), vec3(1.), dark), max(gs - g, 0.) * .35 * a);
      c = mix(c, ink, g * a);
    }

    c = mix(vCol * (.96 + .04 * up), c, .25 + .75 * k);
    c += (vCol * .7 + .45) * vK.y * .75;
    c *= 1. + uGlow * .1;
    gl_FragColor = vec4(c, 1.);
  }`

const R3_FLOOR_V = `varying vec2 vP; void main() { vec4 w = modelMatrix * vec4(position, 1.); vP = vec2(w.x, -w.y); gl_Position = projectionMatrix * viewMatrix * w; }`
const R3_FLOOR_F = `
  uniform sampler2D uSharp; uniform sampler2D uSoft; uniform sampler2D uHalo;
  uniform vec2 uWH; uniform vec2 uMap; uniform vec2 uRes; uniform float uPx; uniform float uDet; uniform float uGlow; uniform float uLip;
  uniform vec4 uRip; uniform vec3 uRipC; uniform vec4 uSel; uniform vec4 uSelC;
  varying vec2 vP;
  float box(vec2 p, vec2 h, float r) { vec2 q = abs(p) - h + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
  void main() {
    vec2 p = vP, scr = gl_FragCoord.xy / uRes;
    vec2 far = abs(p - uWH * .5) - uWH * .5;
    float o = max(far.x, far.y);
    vec3 c; float deck = 1.;
    if (o < 0.) {
      vec2 m = (p + ${GLAS_PAD}.) / uMap, one = 1. / uMap;
      vec3 soft = texture2D(uSoft, m).rgb, hue = texture2D(uSharp, m - vec2(.34, .40) * one).rgb;
      c = vec3(.052, .075, .102);
      float well = 0., lift = 0.;
      if (uDet > .02) {
        /* Mulde je Feld */
        vec2 f = fract(p) - .5;
        float sd = box(f, vec2(.42), .13), aa = max(uPx, .012), e = max(1. - abs(sd) / max(.05, uPx * 1.6), 0.);
        float lit = dot(f, vec2(.6, .8)) / max(length(f), .01);
        well = 1. - smoothstep(-aa, aa, sd);
        lift = e * e * max(lit, 0.);
        c = mix(c, vec3(.022, .034, .050) - .012 * smoothstep(-.30, .02, sd) * max(-lit, 0.), well * uDet);
        c += (lift * vec3(.13, .165, .20) - e * max(-lit, 0.) * .03) * uDet;
      }
      c *= 1. - .55 * texture2D(uSharp, m - vec2(.10, .13) * one).a;
      c += soft * (.24 + .16 * well + lift * .9 * uDet) + hue * .34;
      if (uSelC.w > 0.) { float sb = max(box(p - uSel.xy, uSel.zw, .1), 0.); c += uSelC.rgb * .42 / (1. + sb * sb * 9.); }
      /* Schatten der Rahmenkante */
      c *= 1. - .5 * max(1. - min(p.x, p.y) * 1.6, 0.);
    } else {
      float ro = box(p - uWH * .5, uWH * .5 + uLip, uLip * .8);
      c = vec3(0.);
      if (ro < uPx) {
        /* Rahmen aus dunklem Metall, innen vom Glas gestreift */
        vec3 spill = texture2D(uSoft, (clamp(p, vec2(.2), uWH - .2) + ${GLAS_PAD}.) / uMap).rgb;
        float u = o / uLip, tl = dot(normalize(p - uWH * .5 + 1e-4), vec2(-.5, -.8));
        c = vec3(.115, .145, .185) * (1.15 - .5 * p.y / uWH.y) + vec3(.05, .06, .07) * tl;
        c += vec3(.42, .50, .58) * smoothstep(.30, .0, abs(u - .86)) * (.32 + .3 * tl);
        c *= .45 + .55 * smoothstep(.0, .16, u);
        c += spill * (.5 * smoothstep(.75, 0., u));
      }
      if (ro > -uPx) {
        /* Dahinter liegt die Hintergrundszene: Das Bild wirft farbiges Licht darauf, der Rahmen einen weichen Schatten. Farbe ist schon mit der Deckung malgenommen. */
        vec2 h = clamp((p / uWH + ${GLAS_REACH}) / ${1 + GLAS_REACH * 2}, 0., 1.), e = min(h, 1. - h);
        vec3 licht = texture2D(uHalo, h).rgb * smoothstep(0., .22, min(e.x, e.y)) * (.5 + .6 * uGlow);
        float sh = max(box(p - vec2(.6, 1.6) * uLip - uWH * .5, uWH * .5 + uLip, uLip), 0.) / uLip, dicht = .72 / (1. + sh * sh * .12), rand = smoothstep(-uPx, uPx, ro);
        c = mix(c, licht * (1. - dicht), rand);
        deck = mix(1., dicht, rand);
      }
    }
    if (uRip.w > 0. && o < uLip) { float dd = distance(p, vec2(uRip.x, -uRip.y)) - uRip.z * 11.; float c0 = dd + uRip.z * 11.; c += uRipC * uRip.w * (exp(-dd * dd * 1.4) * .5 + exp(-c0 * c0 * .12) * .35); }
    /* feines Korn gegen Farbstufen */
    c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 170. * deck;
    gl_FragColor = vec4(c, deck);
  }`

function init3D() {
  const T = THREE
  let r
  try {
    r = new T.WebGLRenderer({ canvas: $('#gl'), alpha: true, antialias: true, powerPreference: 'high-performance' })
  } catch (e) {
    R3.failed = true
    throw e
  }
  r.setClearColor(0x000000, 0)
  R3.r = r
  R3.scene = new T.Scene()
  R3.cam = new T.PerspectiveCamera(26, 1, .1, 4000)
  const u = v => ({ value: v }), share = {
    uT: u(0), uWin: u(-1), uHop: u(.44), uFlat: u(1), uDet: u(1), uIntro: u(99), uWH: u(new T.Vector2(1, 1)), uPx: u(.03), uGlow: u(0),
    uRip: u(new T.Vector4(0, 0, 0, 0)), uRipC: u(new T.Vector3()), uFine: u(1),
  }
  R3.u = share

  /* Zahlen 1 bis 63 */
  const ac = document.createElement('canvas')
  ac.width = ac.height = 1024
  const ax = ac.getContext('2d')
  R3.numAtlas = () => {
    ax.clearRect(0, 0, 1024, 1024)
    ax.fillStyle = '#fff'
    ax.textAlign = 'center'
    ax.textBaseline = 'middle'
    for (let n = 1; n < 64; n++) {
      ax.font = `700 ${n > 9 ? 70 : 84}px PixNum,Figtree,system-ui,sans-serif`
      ax.fillText(n, n % 8 * 128 + 64, Math.floor(n / 8) * 128 + 67)
    }
    if (R3.atlas) R3.atlas.needsUpdate = true
  }
  R3.numAtlas()
  R3.atlas = new T.CanvasTexture(ac)
  R3.atlas.anisotropy = 4

  /* Boden, Rahmen und Raum in einer Fläche */
  const map = () => {
    const t = new T.DataTexture(new Uint8Array(4), 1, 1, T.RGBAFormat)
    t.magFilter = t.minFilter = T.LinearFilter
    t.needsUpdate = true
    return t
  }
  R3.tex = { sharp: map(), glow: map(), halo: map() }
  R3.floorMat = new T.ShaderMaterial({
    uniforms: Object.assign({
      uSharp: u(R3.tex.sharp), uSoft: u(R3.tex.glow), uHalo: u(R3.tex.halo), uMap: u(new T.Vector2(1, 1)), uRes: u(new T.Vector2(1, 1)),
      uLip: u(.3), uSel: u(new T.Vector4()), uSelC: u(new T.Vector4()),
    }, share),
    vertexShader: R3_FLOOR_V, fragmentShader: R3_FLOOR_F,
  })
  R3.floor = new T.Mesh(new T.PlaneGeometry(1, 1), R3.floorMat)
  R3.floor.frustumCulled = false
  R3.floor.renderOrder = 2

  /* Steine: feine Form aus der Nähe, einfache Form für große Bretter in der Übersicht */
  R3.brickMat = new T.ShaderMaterial({ uniforms: Object.assign({ uNum: u(R3.atlas), uWave: u(r3Wave()) }, share), vertexShader: R3_BRICK_V, fragmentShader: R3_BRICK_F })
  R3.fine = r3Brick(3, 2)
  R3.plain = r3Brick(1, 1)
  R3.bricks = new T.Mesh(R3.fine, R3.brickMat)
  R3.bricks.frustumCulled = false
  R3.bricks.renderOrder = 1

  /* Auswahl beim Aufziehen */
  R3.selGeo = r3Brick(3, 2)
  R3.selMat = new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: Object.assign({ uTint: u(new T.Vector4()) }, share), vertexShader: R3_BRICK_V,
    fragmentShader: `uniform vec4 uTint; varying vec3 vN; varying vec3 vW; varying vec2 vL; varying vec2 vHalf; varying float vZ;
      ${R3_LIGHT}
      void main() {
        vec3 n = normalize(vN), V = normalize(cameraPosition - vW);
        vec2 q = abs(vL) - vHalf + .15;
        float d = max(.15 - length(max(q, 0.)) - min(max(q.x, q.y), 0.), 0.), top = step(.6, n.z), rim = 1. - smoothstep(.045, .10, d);
        vec2 lf = abs(fract(vL + vHalf + .522) - .5);
        float line = (1. - smoothstep(.012, .035, min(lf.x, lf.y))) * smoothstep(.1, .2, d);
        float a = mix(.18 + .5 * vZ, uTint.w + line * .3 + room(reflect(-V, n)) * .14, top);
        vec3 c = mix(uTint.rgb * (.8 + .3 * top), vec3(1.), max(rim * .85, line * .5));
        gl_FragColor = vec4(c, max(a, rim * .95 * step(.2, n.z)));
      }`,
  })
  R3.sel = new T.Mesh(R3.selGeo, R3.selMat)
  R3.sel.frustumCulled = false
  R3.sel.renderOrder = 3
  R3.alloc(R3.selGeo, 1)
  R3.selGeo.instanceCount = 1

  /* Splitter: kleine Pixel, deren Flugbahn die Grafikkarte aus Ort, Schwung und Startzeit berechnet */
  const PN = R3.PN = 640, pg = R3.pg = new T.BufferGeometry()
  for (const [n, z] of [['position', 3], ['aVel', 3], ['aTint', 3], ['aLife', 4]]) {
    const a = new T.BufferAttribute(new Float32Array(PN * z), z)
    a.setUsage(T.DynamicDrawUsage)
    pg.setAttribute(n, a)
  }
  pg.attributes.aLife.array.fill(-1e6)
  R3.next = 0
  R3.partMat = new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: Object.assign({ uScale: u(30) }, share),
    vertexShader: `attribute vec3 aVel; attribute vec3 aTint; attribute vec4 aLife; uniform float uT; uniform float uScale; varying vec3 vC; varying vec3 vA;
      void main() {
        float t = uT - aLife.x, f = t / aLife.y;
        if (t < 0. || f >= 1.) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 0.; return; }
        vec3 p = position + aVel * t - vec3(0., 0., aLife.w * .5 * t * t);
        /* einmal vom Boden abprallen */
        if (p.z < .08) p.z = .08 + abs(p.z - .08) * .35;
        vC = aTint; vA = vec3(1. - f * f * f, aVel.x * 3. + t * (4. + aVel.y * 3.), 0.);
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
        gl_PointSize = aLife.z * uScale * (1. - .55 * f) * 1.42;
      }`,
    fragmentShader: `varying vec3 vC; varying vec3 vA;
      void main() {
        vec2 q = gl_PointCoord - .5; float s = sin(vA.y), k = cos(vA.y); q = mat2(k, -s, s, k) * q;
        float m = max(abs(q.x), abs(q.y));
        if (m > .35) discard;
        gl_FragColor = vec4(vC * (.8 + .5 * step(q.x + q.y, -.04)) + .25 * step(m, .2), vA.x);
      }`,
  })
  R3.points = new T.Points(pg, R3.partMat)
  R3.points.frustumCulled = false
  R3.points.renderOrder = 4
  R3.scene.add(R3.floor, R3.bricks, R3.sel, R3.points)
  R3.cap = 0
  R3.key = ''
  R3.t0 = performance.now()
  R3.ready = true
}

R3.alloc = (geo, n) => {
  delete geo._maxInstanceCount
  for (const [name, z] of [['aBox', 4], ['aCol', 3], ['aFx', 4], ['aNum', 3]]) {
    const a = new THREE.InstancedBufferAttribute(new Float32Array(n * z), z)
    a.setUsage(THREE.DynamicDrawUsage)
    geo.setAttribute(name, a)
  }
}
R3.col = h => R3.rgb[h] || (R3.rgb[h] = hex2rgb(h).map(v => v / 255))
R3.sec = ms => Math.max(-1e3, (ms - R3.t0) / 1000)

/* Beim Sieg lehnt sich die Kamera kurz zurück und schaut dann gerade auf das Bild */
R3.lean = () => {
  const w = G && G.won ? G.winT : 0
  return R3.tilt * (1 - w * w * (3 - 2 * w)) + (reduce ? 0 : Math.sin(Math.PI * Math.min(1, w * 1.15)) * .2 * (w < .87 ? 1 : 0))
}
R3.syncCam = () => {
  const s = V.s, c = R3.cam, tx = (cw / 2 - V.ox) / s, ty = (ch / 2 - V.oy) / s, d = ch / s / (2 * Math.tan(c.fov * Math.PI / 360)), t = R3.lean()
  c.aspect = cw / ch
  c.near = d * .05
  c.far = d * 5 + 60
  c.position.set(tx, -ty - d * Math.sin(t), d * Math.cos(t))
  c.up.set(0, 1, 0)
  c.lookAt(tx, -ty, 0)
  c.updateProjectionMatrix()
  c.updateMatrixWorld(true)
}
/* Feld unter einem Bildschirmpunkt: von oben nach unten durch die Höhen der Steine */
R3.cell = (px, py) => {
  R3.syncCam()
  const c = R3.cam, v = new THREE.Vector3(px / cw * 2 - 1, 1 - py / ch * 2, .5).unproject(c).sub(c.position)
  let o = null
  for (const L of [R3.hT, R3.hGiven, .11, 0]) {
    const t = (L - c.position.z) / v.z, fx = c.position.x + v.x * t, fy = -(c.position.y + v.y * t)
    o = { x: Math.floor(fx), y: Math.floor(fy), fx, fy }
    if (!L || o.x < 0 || o.y < 0 || o.x >= G.W || o.y >= G.H) continue
    const r = G.rects.get(G.cellR[o.y * G.W + o.x]), h = r ? (r.valid ? (r.lock && r.w * r.h === 1 ? R3.hGiven : R3.hT) : .11) : 0
    if (h >= L - 1e-6) return o
  }
  return o
}

/* ---------- Effekte: nur Startwerte schreiben ---------- */
R3.keep = ms => {
  R3.busyUntil = Math.max(R3.busyUntil, performance.now() + ms)
}
R3.spark = (x, y, z, vx, vy, vz, delay, life, size, c, grav) => {
  const i = R3.next, A = R3.pg.attributes
  R3.next = (i + 1) % R3.PN
  A.position.array.set([x, y, z], i * 3)
  A.aVel.array.set([vx, vy, vz], i * 3)
  A.aTint.array.set(c, i * 3)
  A.aLife.array.set([R3.sec(performance.now()) + delay, life, size, grav], i * 4)
  R3.newSparks = true
}
R3.burst = r => {
  if (!use3D() || reduce) return
  const c = R3.col(r.col), hot = c.map(v => v * .75 + .25), n = Math.min(34, 10 + r.w * r.h * 2), cx = r.x + r.w / 2, cy = -(r.y + r.h / 2)
  /* Splitter fliegen beim Aufschlag aus der Unterkante */
  for (let i = 0; i < n; i++) {
    const u = Math.random() * 2 * (r.w + r.h), px = u < r.w ? r.x + u : u < r.w + r.h ? r.x + r.w : u < 2 * r.w + r.h ? r.x + u - r.w - r.h : r.x,
      py = -(u < r.w ? r.y : u < r.w + r.h ? r.y + u - r.w : u < 2 * r.w + r.h ? r.y + r.h : r.y + u - 2 * r.w - r.h), a = Math.atan2(py - cy, px - cx) + (Math.random() - .5), sp = 1 + Math.random() * 2.6
    R3.spark(px, py, .2, Math.cos(a) * sp, Math.sin(a) * sp, 1.6 + Math.random() * 3, R3.fall, .45 + Math.random() * .5, .12 + Math.random() * .17, hot, 11)
  }
  R3.ripple = { t0: performance.now() + R3.fall * 1000, x: cx, y: cy, c: hot, i: Math.min(1.5, .75 + r.w * r.h * .06) }
  R3.keep(1200)
}
R3.puff = r => {
  if (!use3D() || reduce) return
  R3.ghost = { r, t0: performance.now() }
  const c = R3.col(r.col).map(v => v * .7 + .2)
  for (let i = 0; i < 12; i++) R3.spark(r.x + Math.random() * r.w, -(r.y + Math.random() * r.h), .3, (Math.random() - .5) * 2, (Math.random() - .5) * 2, 1 + Math.random() * 1.8, 0, .3 + Math.random() * .3, .08 + Math.random() * .1, c, 8)
  R3.keep(650)
}
R3.winFx = () => {
  if (!use3D() || reduce) return
  const rs = [...G.rects.values()].filter(r => r.valid).sort(() => Math.random() - .5).slice(0, 200)
  for (const r of rs) {
    const c = R3.col(r.col).map(v => v * .75 + .25), late = ((r.x + r.w / 2 + r.y + r.h / 2) / (G.W + G.H) * G.wSpan + G.wHop * .5) / 1000
    for (let i = 0; i < 3; i++) R3.spark(r.x + Math.random() * r.w, -(r.y + Math.random() * r.h), .6, (Math.random() - .5) * 3, (Math.random() - .5) * 3, 2.5 + Math.random() * 4, late, .8 + Math.random() * .7, .12 + Math.random() * .16, c, 9)
  }
  R3.keep(3200)
}

/* ---------- Puffer füllen: nur bei Änderungen ---------- */
R3.build = now => {
  const { W, H, puz } = G, s = V.s, pad = 4 + 160 / s, box = [-V.ox / s - pad, -V.oy / s - pad, (cw - V.ox) / s + pad, (ch - V.oy) / s + pad],
    geo = s < 15 ? R3.plain : R3.fine, need = G.rects.size + puz.rects.length + 2
  if (need > R3.cap) {
    R3.cap = Math.ceil(need * 1.25)
    R3.alloc(R3.fine, R3.cap)
    R3.alloc(R3.plain, R3.cap)
  }
  R3.bricks.geometry = geo
  const A = geo.attributes, B = A.aBox.array, C = A.aCol.array, F = A.aFx.array, N = A.aNum.array, colr = G.diff.color, SLATE = [.17, .235, .31]
  let i = 0
  const put = (x, y, w, h, c, kind, t0, wave, seed, nx, ny, n) => {
    B[i * 4] = x + w / 2
    B[i * 4 + 1] = -(y + h / 2)
    B[i * 4 + 2] = w
    B[i * 4 + 3] = h
    C[i * 3] = c[0]
    C[i * 3 + 1] = c[1]
    C[i * 3 + 2] = c[2]
    F[i * 4] = kind
    F[i * 4 + 1] = t0
    F[i * 4 + 2] = wave
    F[i * 4 + 3] = seed
    N[i * 3] = nx
    N[i * 3 + 1] = ny
    N[i * 3 + 2] = n
    i++
  }
  const out = (x, y, w, h) => x > box[2] || y > box[3] || x + w < box[0] || y + h < box[1]
  for (const r of G.rects.values()) {
    if (out(r.x, r.y, r.w, r.h)) continue
    const f = Math.sin(r.id * 12.9898) * 43758.5453, seed = f - Math.floor(f)
    if (!r.valid) {
      put(r.x, r.y, r.w, r.h, [1, 1, 1], r.wrong ? 4 : 3, -1e3, 0, seed, 0, 0, 0)
      continue
    }
    const q = puz.rects[r.k], n = r.w * r.h, wave = G.won ? ((r.x + r.w / 2 + r.y + r.h / 2) / (W + H) * G.wSpan + seed * G.wJit) / 1000 : 0
    put(r.x, r.y, r.w, r.h, R3.col(r.col), r.lock && n === 1 ? 1 : 0, R3.sec(r.t0), wave, seed, q.cx + .5 - r.x - r.w / 2, r.y + r.h / 2 - q.cy - .5, n > 1 && s >= 9 ? Math.min(63, n) : 0)
  }
  if (!G.won) {
    for (const q of puz.rects) {
      const n = q.w * q.h, ci = q.cy * W + q.cx
      if (n === 1 || out(q.cx, q.cy, 1, 1)) continue
      const r = G.rects.get(G.cellR[ci])
      if (r && r.valid) continue
      const m = .09
      put(q.cx + m, q.cy + m, 1 - m * 2, 1 - m * 2, colr ? R3.col(puz.colors[puz.cells[ci]]) : SLATE, 2, -1e3, 0, (ci * 7 % 13) / 13, 0, 0, s >= 9 ? Math.min(63, n) : 0)
    }
  }
  const gh = R3.ghost
  if (gh && now - gh.t0 < 220) put(gh.r.x, gh.r.y, gh.r.w, gh.r.h, R3.col(gh.r.col), 5, R3.sec(gh.t0), 0, .5, 0, 0, 0)
  geo.instanceCount = i
  A.aBox.needsUpdate = A.aCol.needsUpdate = A.aFx.needsUpdate = A.aNum.needsUpdate = true
  R3.box = box
  R3.zoom = s
  R3.builds = (R3.builds || 0) + 1
}
R3.setMap = (t, data, w, h) => {
  t.image = { data, width: w, height: h }
  t.needsUpdate = true
}

/* Wird das Gerät bei Bewegung zu langsam, sinkt die Auflösung stufenweise */
R3.pace = now => {
  const gap = now - R3.last
  R3.last = now
  if (R3.fixed || gap > 120) return
  R3.slow = R3.slow * .9 + (gap > 24 ? 1 : 0) * .1
  if (R3.slow > .62 && R3.level < 3) {
    R3.level++
    R3.slow = 0
  }
}

R3.render = now => {
  const { W, H } = G, s = V.s, U = R3.u, M = R3.floorMat.uniforms
  R3.pace(now)
  const pr = Math.min([2, 1.6, 1.3, 1][R3.level], dpr)
  if (R3.w !== cw || R3.h !== ch || R3.pr !== pr) {
    R3.r.setPixelRatio(pr)
    R3.r.setSize(cw, ch, false)
    R3.w = cw
    R3.h = ch
    R3.pr = pr
    M.uRes.value.set(cw * pr, ch * pr)
  }
  if (R3.game !== G) {
    R3.game = G
    R3.intro = now
    R3.t0 = now
    R3.pg.attributes.aLife.array.fill(-1e6)
    R3.newSparks = true
    R3.ripple = R3.ghost = null
    if (!reduce) R3.keep(950)
    M.uWH.value.set(W, H)
  }
  R3.syncCam()

  const gone = R3.ghost && now - R3.ghost.t0 >= 220
  if (gone) R3.ghost = null
  const key = [G.ver, G.won ? G.winAt : '', R3.ghost ? R3.ghost.t0 : '', s < 15, s >= 9].join(), b = R3.box,
    left = b && (-V.ox / s < b[0] || -V.oy / s < b[1] || (cw - V.ox) / s > b[2] || (ch - V.oy) / s > b[3])
  if (key !== R3.key || R3.built !== G || left) {
    R3.build(now)
    R3.key = key
    R3.built = G
  }
  const L = glasLight(G)
  if (R3.light !== L) {
    R3.light = L
    R3.setMap(R3.tex.sharp, L.sharp, L.w, L.h)
    R3.setMap(R3.tex.glow, L.glow, L.w, L.h)
    R3.setMap(R3.tex.halo, L.halo, GLAS_HALO, GLAS_HALO)
    M.uMap.value.set(L.w, L.h)
  }

  U.uT.value = (now - R3.t0) / 1000
  U.uIntro.value = reduce ? 99 : (now - R3.intro) / 1000
  U.uWin.value = G.won && !reduce ? (now - G.winAt) / 1000 : -1
  U.uHop.value = (G.wHop || 440) / 1000
  U.uFlat.value = G.won && reduce ? 1 - G.winT : 1
  U.uDet.value = Math.max(0, Math.min(1, (s - 4) / 9))
  U.uPx.value = 1 / s
  U.uGlow.value = G.winT
  U.uFine.value = R3.level > 1 ? 0 : 1
  M.uLip.value = 9 / s
  R3.partMat.uniforms.uScale.value = s * pr
  const span = 3 * Math.max(cw, ch) / s + W + H
  R3.floor.scale.set(span * 2, span * 2, 1)
  R3.floor.position.set(W / 2, -H / 2, 0)

  const rp = R3.ripple, rt = rp ? (now - rp.t0) / 1000 : 9
  if (rp && rt > 0 && rt < 1) {
    U.uRip.value.set(rp.x, rp.y, rt, rp.i * Math.exp(-rt * 4.2))
    U.uRipC.value.set(...rp.c)
  } else U.uRip.value.set(0, 0, 0, 0)

  R3.sel.visible = !!drag
  if (drag) {
    const d = dragRect(), e = evalRect(d.x, d.y, d.w, d.h), bl = blockedAt(d.x, d.y, d.w, d.h), at = glasEase(d, now), c = bl ? [1, .32, .52] : e.valid ? R3.col(e.col) : [.78, .88, 1], A = R3.selGeo.attributes
    A.aBox.array.set([at[0] + at[2] / 2, -(at[1] + at[3] / 2), at[2], at[3]])
    A.aFx.array.set([6, -1e3, 0, 0])
    A.aBox.needsUpdate = A.aFx.needsUpdate = true
    R3.selMat.uniforms.uTint.value.set(...c, e.valid && !bl ? .62 : .24)
    M.uSel.value.set(at[0] + at[2] / 2, at[1] + at[3] / 2, at[2] / 2, at[3] / 2)
    M.uSelC.value.set(...c, 1)
  } else M.uSelC.value.w = 0

  if (R3.newSparks) {
    for (const n of ['position', 'aVel', 'aTint', 'aLife']) R3.pg.attributes[n].needsUpdate = true
    R3.newSparks = false
  }
  R3.points.visible = now < R3.busyUntil
  R3.r.render(R3.scene, R3.cam)
}
R3.busy = now => now < R3.busyUntil

function setView(on, user) {
  const done = () => {
    $('#gl').hidden = !use3D()
    boardSize()
    if (G) requestDraw()
  }
  if (user) store.set('view', on ? '3d' : '2d')
  R3.on = on
  done()
  if (!on || R3.failed) return Promise.resolve()
  return load3D().then(done).catch(() => {
    R3.failed = true
    done()
    if (!R3.told) {
      R3.told = 1
      toast('Die 3D-Ansicht läuft auf diesem Gerät nicht. Das Brett bleibt in 2D.', 3400)
    }
  })
}
