/* ---------- Pixaku, Look der App: das Glasfenster als Zeichenfläche (WebGL) ----------
   look.js bindet diese Datei ein und gibt die Scheiben vor. Gezeichnet wird von hinten nach vorn:
     1. Landschaft hinter dem Fenster: eine Szene aus himmel/, klein und selten gerechnet, dadurch weich und fast umsonst
     2. Lichtkarte: wie viel farbiges Licht jede Scheibe an ihre Umgebung abgibt, ein winziges Bild
     3. Bleiruten: runde Profile und Lötpunkte. Ihre Form liegt fertig in einem Bild, das Licht darauf wandert
     4. Scheiben: Dicke, Fase, Schlieren, Brechung der Landschaft, Druckstelle unter dem Finger
     5. Lichtbahnen und Staub vor dem Fenster
   Eine Scheibe: { x, y, w, h, farbe: [r, g, b] von 0 bis 1, art: 0 Glas, 0.2 Glas mit einem Buchstaben, 1 Leuchtscheibe, saat, p Druck, puls, auf (0 bis 1), fx, fy (Finger in Bildpunkten) } */
function pixakuFensterGL(cv) {
  const MAX = 20
  const gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power', })
  if (!gl) return null
  /* Android ohne Grafikchip gibt es nur im Simulator. Der stürzt unter dieser Last ganz ab, dort zeigt look.js die einfache Fassung. */
  const wer = gl.getExtension('WEBGL_debug_renderer_info')
  if (/Android/.test(navigator.userAgent) && wer && /SwiftShader|Android Emulator|llvmpipe/i.test(gl.getParameter(wer.UNMASKED_RENDERER_WEBGL))) {
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return null
  }

  const ALLES = 'attribute vec2 a; varying vec2 vP; uniform vec2 uRes; void main() { vP = vec2(a.x * .5 + .5, .5 - a.y * .5) * uRes; gl_Position = vec4(a, 0., 1.); }'
  const KOPF = `precision highp float;
    varying vec2 vP; uniform vec2 uRes, uNeig; uniform float uT, uD; uniform vec3 uSonne;
    uniform vec4 uWelle[2]; uniform vec3 uWellenfarbe[2];
    /* Ring aus Licht, der nach einem Druck durch das ganze Fenster läuft */
    vec3 welle(vec2 p) {
      vec3 c = vec3(0.);
      for (int i = 0; i < 2; i++) { float d = (distance(p, uWelle[i].xy) - uWelle[i].z) / 46.; c += uWellenfarbe[i] * uWelle[i].w * exp(-d * d); }
      return c;
    }`
  const PROGRAMME = {
    karte: [ALLES, `${KOPF}
      uniform vec4 uR[${MAX}]; uniform vec3 uC[${MAX}];
      void main() {
        vec3 c = vec3(0.);
        for (int i = 0; i < ${MAX}; i++) {
          vec2 e = abs(vP - uR[i].xy - uR[i].zw * .5) - uR[i].zw * .5;
          float d = length(max(e, 0.));
          c += uC[i] * (exp(-d * .075) + .22 * exp(-d * .016));
        }
        gl_FragColor = vec4(c * .32, 1.);
      }`],
    /* Form der Ruten: Neigung in Rot und Grün, Höhe in Blau, Fuge in Alpha. Nur nach einer neuen Aufteilung. */
    form: [ALLES, `${KOPF}
      uniform vec4 uR[${MAX}]; uniform float uSteg;
      void main() {
        float d = 1e4; vec2 g = vec2(0.); float k = 1e4; vec2 kv = vec2(0.);
        for (int i = 0; i < ${MAX}; i++) {
          if (uR[i].z < 1.) continue;
          vec2 m = uR[i].zw * .5, c = vP - uR[i].xy - m, e = abs(c) - m;
          float s = length(max(e, 0.)) + min(max(e.x, e.y), 0.);
          if (s < d) { d = s; g = (e.x > 0. && e.y > 0. ? normalize(e) : e.x > e.y ? vec2(1., 0.) : vec2(0., 1.)) * sign(c); }
          vec2 o = abs(c) - m - uSteg;
          o *= sign(c);
          float l = length(o);
          if (l < k) { k = l; kv = o; }
        }
        float t = clamp(d / uSteg, 0., 1.);
        vec2 n = -g * sqrt(max(0., 1. - t * t)) * .95;
        float h = sqrt(max(0., 1. - (1. - t) * (1. - t)));
        /* flacher Rahmen außen */
        if (d > uSteg * 1.15) { n = vec2(0.); h = .8; }
        float R = uSteg * 1.75, q = k / R;
        if (q < 1. && d > -.5) { n = mix(n, kv / R * .95, smoothstep(1., .8, q)); h = mix(h, 1.2 + .2 * sqrt(1. - q * q), smoothstep(1., .85, q)); }
        gl_FragColor = vec4(n * .5 + .5, h * .6, smoothstep(-.4, .6, d));
      }`],
    blei: [ALLES, `${KOPF}
      uniform sampler2D uForm, uKarte, uGlas;
      void main() {
        vec2 u = vec2(vP.x, uRes.y - vP.y) / uRes;
        vec4 f = texture2D(uForm, u);
        vec3 w = texture2D(uGlas, vP / 90.).rgb;
        vec2 n = f.rg * 2. - 1. + (w.rg - .5) * .16;
        float h = f.b / .6, flanke = length(n);
        vec3 N = normalize(vec3(n, .62)), L = normalize(vec3((uSonne.xy - vP) / 260., .9)), O = normalize(vec3(-.35, -.8, .75));
        float dif = max(0., dot(N, L)), sp = pow(max(0., dot(N, normalize(L + vec3(0., 0., 1.)))), 34.), so = pow(max(0., dot(N, normalize(O + vec3(0., 0., 1.)))), 22.);
        /* Das Licht der Nachbarscheibe fällt auf die ihr zugewandte Flanke */
        vec3 seite = texture2D(uKarte, u + vec2(-n.x, n.y) * 9. / uRes).rgb * 3.1;
        float tief = smoothstep(0., .55, h);
        vec3 c = mix(vec3(.012, .016, .020), vec3(.085, .100, .112), tief) * (.55 + .9 * dif * dif + (w.b - .5) * .25);
        c += seite * flanke * (.20 + .26 * tief);
        c += (vec3(.62, .68, .70) + seite * .35) * (sp * .50 + so * .26) * tief;
        c += welle(vP) * (.05 + .5 * sp + .42 * flanke);
        /* Fuge unter einer eingedrückten Scheibe: Hier quillt das Licht heraus */
        vec3 k = texture2D(uKarte, u).rgb * 3.1;
        c = mix(k * 1.35 + k * k * .5, c, f.a);
        gl_FragColor = vec4(c, 1.);
      }`],
    scheibe: [`attribute vec2 a; varying vec2 vP; uniform vec2 uRes; uniform vec4 uR;
      void main() { vP = uR.xy - 1. + (a * .5 + .5) * (uR.zw + 2.); gl_Position = vec4(vP.x / uRes.x * 2. - 1., 1. - vP.y / uRes.y * 2., 0., 1.); }`, `${KOPF}
      uniform sampler2D uGlas, uSzene, uKarte; uniform vec4 uR, uC, uP; uniform vec2 uF;
      void main() {
        float p = uP.x, saat = uP.w, art = uC.a;
        vec2 q = vP - uR.xy, hb = uR.zw * .5, c = q - hb, e = abs(c) - hb + 3.;
        float d = 3. - length(max(e, 0.)) - min(max(e.x, e.y), 0.);
        float deck = clamp(d * uD + .5, 0., 1.) * clamp(uP.z * 2.5, 0., 1.);
        if (deck <= 0.) discard;
        /* Fase ringsum, auf Gehrung geschnitten */
        float B = art > .5 ? 9. : 6.5, f = 1. - smoothstep(B - .9, B + .4, d);
        vec2 r = hb - abs(c), g = (r.x < r.y ? vec2(1., 0.) : vec2(0., 1.)) * sign(c);
        /* Handgezogenes Glas: breite Wellen und feine Schlieren, jede Scheibe anders gedreht */
        float cs = cos(saat * 2.1), sn = sin(saat * 2.1);
        vec2 gp = mat2(cs, sn, -sn, cs) * (vP + saat * 173.);
        vec3 w1 = texture2D(uGlas, gp / 420.).rgb, w2 = texture2D(uGlas, gp * vec2(.30, 1.) / 150.).rgb;
        vec2 n = ((w1.rg - .5) * 1.3 + (w2.rg - .5) * .8) * (1. - f) + g * f * (1. - 1.5 * p);
        vec2 kipp = vec2(sin(saat * 7.3), cos(saat * 5.1));

        /* Landschaft, im Glas gebrochen */
        vec2 su = (vP + n * 34. + kipp * 14. + uNeig * 26.) / uRes;
        vec3 sz = texture2D(uSzene, vec2(su.x, 1. - su.y)).rgb;
        float sl = dot(sz, vec3(.35, .5, .15));
        /* Das wandernde Licht steht hinter dem Fenster */
        vec2 sv = (vP + n * 60. + kipp * 26. - uSonne.xy) / uSonne.z;
        float licht = exp(-dot(sv, sv));
        vec3 C = uC.rgb, col;
        float gross = step(.5, art);
        float druck = exp(-dot(vP - uF, vP - uF) / (2. * mix(1700., 5200., gross)));

        if (art < .5) {
          float l = .34 + sl * .42 + licht * .46 + (w1.b - .5) * .34 + (w2.b - .5) * .16;
          col = C * l + C * mix(vec3(.4), sz * 1.25, .8) * .30;
          col += (C * .6 + .08) * smoothstep(.62, .95, w2.b) * licht * .35;
          /* Unten rechts dünner und heller, unter der Schrift oben links satt und dunkel */
          col *= mix(.74, 1.22, smoothstep(.1, 1.05, dot(q / uR.zw, vec2(.42, .66))));
          /* Weiße Schrift braucht Dunkel: Hinter ihr bleibt das Glas unter einer festen Helligkeit, darunter darf es strahlen.
             art 0.2 sind die Buchstaben des Namens, groß genug für hellere Scheiben. */
          float hoechst = art > .1 ? .50 : mix(.345, .80, smoothstep(74., 128., q.y)), hell0 = dot(col, vec3(.30, .59, .11)) + .001;
          col *= mix(min(1., hoechst / hell0), 1., .6 * p);
          /* Im Druck sammelt sich das Licht, der Rest der Scheibe glüht auf */
          col *= 1. + .45 * p;
          col += (C * 1.7 + .34) * druck * p * .9;
        } else {
          float rand = length(c / hb);
          vec3 milch = mix(vec3(1.06, 1.03, .95), vec3(1.0, .83, .50), smoothstep(.35, 1.32, rand));
          vec3 ms = texture2D(uSzene, vec2(vP.x + n.x * 12., uRes.y - vP.y + n.y * 12.) / uRes).rgb;
          col = milch * (.93 + .13 * licht + (w1.b - .5) * .07 + (w2.b - .5) * .06) * mix(vec3(1.), .62 + ms * .62, .30);
          /* Leuchtscheibe: gibt beim Druck Farbe und Schatten statt noch mehr Weiß */
          col = mix(col, col * vec3(.90, .66, .34), p * .62);
          col += vec3(1., .93, .72) * druck * p * .75;
        }

        /* Licht auf der Fase: zur Sonne hell, abgewandt dunkel. Eingedrückt kehrt es sich um. */
        float zu = dot(g, normalize(uSonne.xy - vP + .01)) * (1. - 1.9 * p), oben = dot(g, vec2(-.45, -.89)) * (1. - 1.8 * p);
        vec3 hell = mix(C * 1.25 + .28, vec3(1.), gross);
        col = mix(col, col * (1. + .30 * zu) + hell * max(0., .6 * zu + .5 * oben) * mix(.55, .4, gross), f);
        col *= 1. - f * max(0., -.55 * zu - .5 * oben) * mix(.62, .34, gross);
        col += hell * (1. - smoothstep(0., 1.1, abs(d - B))) * (.16 + .30 * max(0., zu + oben * .5)) * mix(1., .8, gross);
        col += hell * (1. - smoothstep(0., 1.3, abs(d - 1.2))) * .18;

        /* Spiegelung auf der Oberfläche: schräge Bahn, die mit Neigung und Finger wandert */
        float z = dot(q, vec2(.72, .69)) - 30. - uNeig.x * 130. - uNeig.y * 90. - kipp.x * 34. - n.x * 16.;
        col += (1. - f) * (exp(-z * z / 900.) * .08 + exp(-(z - 62.) * (z - 62.) / 90.) * .07) * mix(1., 1.3, gross) * (1. - .6 * p);

        /* Schatten der Rute auf dem Glas. Er wird tief, wenn die Scheibe nachgibt. */
        float mass = clamp(min(hb.x, hb.y) / 44., .4, 1.);
        float sch = exp(-q.y / (3.5 + 15. * p * mass)) * (.34 + .50 * p) + exp(-q.x / (3. + 9. * p * mass)) * (.22 + .42 * p) + exp(-d / (2. + 6. * p)) * (.20 + .25 * p);
        col *= 1. - min(.9, sch * mix(1., .8, gross));

        col += welle(vP + n * 20.) * (C * .9 + .22) * mix(1., .25, gross);
        col += (C * 1.2 + .22) * uP.y * mix(1.25, .42, gross) * (.6 + .6 * licht + .5 * f);
        /* Aufbau: erst dunkel, dann ein kurzes Aufleuchten */
        col *= mix(.25, 1., uP.z) + .9 * uP.z * (1. - uP.z) * 1.6;
        /* nur was wirklich hell ist, läuft weich gegen Weiß */
        float knie = mix(.74, .90, gross);
        vec3 ueber = max(col - knie, 0.);
        col = min(col, knie) + ueber / (1. + ueber * 2.8);
        gl_FragColor = vec4(col * deck, deck);
      }`],
    /* Lichtbahnen: Die Lichtkarte wird von der Sonne weg verwischt. Winzig gerechnet, dann einmal darübergelegt. */
    bahn: [ALLES, `${KOPF}
      uniform sampler2D uKarte;
      void main() {
        vec2 r = (uSonne.xy - vP) * .055; vec3 c = vec3(0.); float g = 1.;
        for (int i = 0; i < 12; i++) { vec2 p = vP + r * float(i); c += texture2D(uKarte, vec2(p.x, uRes.y - p.y) / uRes).rgb * g; g *= .87; }
        vec2 d = vP - uSonne.xy;
        float w = atan(d.y, d.x), s = .55 + .45 * sin(w * 23. + uT * .11) * sin(w * 9. - uT * .07);
        gl_FragColor = vec4(c * .12 * s * exp(-length(d) / uRes.y * 1.6), 1.);
      }`],
    schein: [ALLES, `${KOPF}
      uniform sampler2D uKarte;
      void main() { gl_FragColor = vec4(texture2D(uKarte, vec2(vP.x, uRes.y - vP.y) / uRes).rgb * uD, 1.); }`],
    staub: [`attribute vec2 a; uniform vec2 uRes; uniform float uT, uD; uniform vec3 uSonne; varying float vA;
      float h(float n) { return fract(sin(n * 91.7) * 4375.5); }
      void main() {
        float i = a.x, tief = h(i + 3.);
        vec2 p = vec2(h(i), h(i + 7.)) + uT * vec2(.006 * (h(i + 1.) - .3), -.004 - .007 * tief) + .012 * vec2(sin(uT * .5 + i), cos(uT * .37 + i * 2.));
        p = fract(p) * uRes;
        float n = distance(p, uSonne.xy) / uRes.y;
        vA = (.12 + .8 * exp(-n * n * 9.)) * (.45 + .55 * sin(uT * (.5 + h(i + 9.)) + i)) * smoothstep(0., 60., p.y);
        gl_PointSize = (1.6 + 3.6 * tief * tief) * uD;
        gl_Position = vec4(p.x / uRes.x * 2. - 1., 1. - p.y / uRes.y * 2., 0., 1.);
      }`, 'precision mediump float; varying float vA; void main() { float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(1., .93, .78) * max(0., vA) * .55 * (1. - smoothstep(.1, 1., d)), 1.); }'],
  }

  const uebersetze = (vs, fs) => {
    const p = gl.createProgram()
    for (const [art, text] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(art)
      gl.shaderSource(s, text)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error('Fenster: ' + gl.getShaderInfoLog(s))
      gl.attachShader(p, s)
    }
    gl.bindAttribLocation(p, 0, 'a')
    gl.linkProgram(p)
    const orte = {}
    return { p, u: n => n in orte ? orte[n] : orte[n] = gl.getUniformLocation(p, n), }
  }
  const P = {}
  for (const k in PROGRAMME) P[k] = uebersetze(...PROGRAMME[k])

  const puffer = daten => {
    const b = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, b)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(daten), gl.STATIC_DRAW)
    return b
  }
  const STAUB = 34
  const voll = puffer([-1, -1, 3, -1, -1, 3])
  const eck = puffer([-1, -1, 1, -1, -1, 1, 1, 1])
  const korn = puffer([...Array(STAUB)].flatMap((_, i) => [i + 1, 0]))
  const nimm = b => {
    gl.bindBuffer(gl.ARRAY_BUFFER, b)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  }
  gl.enableVertexAttribArray(0)

  const bild = (w, h, daten = null, wieder = false) => {
    const t = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, daten)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wieder ? gl.REPEAT : gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wieder ? gl.REPEAT : gl.CLAMP_TO_EDGE)
    return t
  }
  const ziel = (w, h) => {
    const t = bild(w, h)
    const f = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, f)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0)
    return { t, f, w, h, }
  }
  const frei = z => {
    if (!z) return
    gl.deleteTexture(z.t)
    gl.deleteFramebuffer(z.f)
  }

  /* Glasoberfläche: Steigung eines kachelbaren Rauschens in Rot und Grün, Höhe in Blau */
  const glas = (() => {
    const n = 128
    const F = pixakuRauschfeld(n, mulberry32(12), 3, 5)
    const d = new Uint8Array(n * n * 4)
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const i = y * n + x
        d[i * 4] = Math.max(0, Math.min(255, 128 + (F[y * n + (x + 1) % n] - F[y * n + (x + n - 1) % n]) * 900))
        d[i * 4 + 1] = Math.max(0, Math.min(255, 128 + (F[(y + 1) % n * n + x] - F[(y + n - 1) % n * n + x]) * 900))
        d[i * 4 + 2] = F[i] * 255
        d[i * 4 + 3] = 255
      }
    }
    return bild(n, n, d, true)
  })()

  let W = 1
  let H = 1
  let D = 1
  let form = null
  let karte = null
  let bahn = null
  let szene = null
  let formNeu = true
  let steg = 4
  /* Bis die Szene steht, scheint ihr Farbverlauf durch das Glas */
  let hinten = bild(1, 2, new Uint8Array([60, 90, 110, 255, 150, 190, 200, 255]))

  const an = (k, z) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, z ? z.f : null)
    gl.viewport(0, 0, z ? z.w : cv.width, z ? z.h : cv.height)
    gl.useProgram(P[k].p)
    gl.uniform2f(P[k].u('uRes'), W, H)
    return P[k].u
  }
  const textur = (u, name, platz, t) => {
    gl.activeTexture(gl.TEXTURE0 + platz)
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.uniform1i(u(name), platz)
  }

  /* ---------- Landschaft ---------- */
  function szeneBauen(id) {
    const s = PIXAKU_HIMMEL.find(x => x.id === id)
    if (!s || (szene && szene.id === id)) return
    const farbe = s.farbe.map(hex2rgb)
    gl.deleteTexture(hinten)
    hinten = bild(1, 2, new Uint8Array([...farbe[1], 255, ...farbe[0], 255]))
    szene = { id, fertig: false, bilder: [], saat: Math.random() * 100, zuletzt: -1e9, }
    const S = szene
    let i = -1
    const schritt = () => {
      if (S !== szene || gl.isContextLost()) return
      try {
        if (i < 0) S.prog = uebersetze('attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }', PixakuHimmel.glsl.kopf + s.glsl + PixakuHimmel.glsl.fuss)
        else {
          const e = s.ebenen[i]
          const b = document.createElement('canvas')
          b.width = e.w
          b.height = e.h
          e.mal(b.getContext('2d'), e.w, e.h, mulberry32(hashStr(s.id + i)))
          const t = gl.createTexture()
          gl.activeTexture(gl.TEXTURE0)
          gl.bindTexture(gl.TEXTURE_2D, t)
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b)
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
          gl.generateMipmap(gl.TEXTURE_2D)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
          S.bilder.push(t)
        }
      } catch (e) {
        console.error('Fenster', e)
        return
      }
      if (++i < (s.ebenen || []).length) setTimeout(schritt, 60)
      else S.fertig = true
    }
    schritt()
  }
  function szeneMalen(zeit, jetzt) {
    const S = szene
    if (!S || !S.fertig || jetzt - S.zuletzt < 125) return
    S.zuletzt = jetzt
    const z = S.ziel = S.ziel || ziel(Math.max(8, Math.round(W * .34)), Math.max(8, Math.round(H * .34)))
    gl.bindFramebuffer(gl.FRAMEBUFFER, z.f)
    gl.viewport(0, 0, z.w, z.h)
    gl.useProgram(S.prog.p)
    S.bilder.forEach((t, i) => textur(S.prog.u, 'uE' + i, i, t))
    gl.uniform1f(S.prog.u('uT'), zeit + 40)
    gl.uniform1f(S.prog.u('uAsp'), z.w / z.h)
    gl.uniform1f(S.prog.u('uSaat'), S.saat)
    gl.uniform1f(S.prog.u('uHell'), 1)
    gl.uniform2f(S.prog.u('uRes'), z.w, z.h)
    gl.uniform2f(S.prog.u('uPan'), 0, 0)
    gl.disable(gl.BLEND)
    nimm(voll)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  /* ---------- Ein Bild ---------- */
  function male(liste, o) {
    if (gl.isContextLost() || W < 2) return
    szeneMalen(o.zeit, o.jetzt)
    gl.disable(gl.BLEND)
    nimm(voll)
    if (formNeu) {
      formNeu = false
      frei(form)
      form = ziel(cv.width, cv.height)
      const u = an('form', form)
      const r = new Float32Array(MAX * 4)
      liste.forEach((s, i) => r.set([s.x, s.y, s.w, s.h], i * 4))
      gl.uniform4fv(u('uR'), r)
      gl.uniform1f(u('uSteg'), steg)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    karte = karte || ziel(72, Math.max(8, Math.round(72 * H / W)))
    bahn = bahn || ziel(karte.w, karte.h)
    const gemeinsam = u => {
      gl.uniform1f(u('uT'), o.zeit)
      gl.uniform1f(u('uD'), D)
      gl.uniform3f(u('uSonne'), o.sonne[0], o.sonne[1], o.sonne[2])
      gl.uniform2f(u('uNeig'), o.neig[0], o.neig[1])
      gl.uniform4fv(u('uWelle'), o.wellen)
      gl.uniform3fv(u('uWellenfarbe'), o.wellenfarben)
    }

    let u = an('karte', karte)
    gemeinsam(u)
    const r = new Float32Array(MAX * 4).fill(-9e3)
    const c = new Float32Array(MAX * 3)
    liste.forEach((s, i) => {
      const k = (s.art === 1 ? .62 : .62 + .5 * Math.exp(-((s.x + s.w / 2 - o.sonne[0]) ** 2 + (s.y + s.h / 2 - o.sonne[1]) ** 2) / o.sonne[2] ** 2)) * s.auf * (1 + 1.5 * Math.max(0, s.p)) + s.puls * .9
      r.set([s.x, s.y, s.w, s.h], i * 4)
      c.set([s.farbe[0] * k, s.farbe[1] * k, s.farbe[2] * k], i * 3)
    })
    gl.uniform4fv(u('uR'), r)
    gl.uniform3fv(u('uC'), c)
    gl.drawArrays(gl.TRIANGLES, 0, 3)

    u = an('bahn', bahn)
    gemeinsam(u)
    textur(u, 'uKarte', 0, karte.t)
    gl.drawArrays(gl.TRIANGLES, 0, 3)

    u = an('blei')
    gemeinsam(u)
    textur(u, 'uForm', 0, form.t)
    textur(u, 'uKarte', 1, karte.t)
    textur(u, 'uGlas', 2, glas)
    gl.drawArrays(gl.TRIANGLES, 0, 3)

    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    nimm(eck)
    u = an('scheibe')
    gemeinsam(u)
    textur(u, 'uGlas', 0, glas)
    textur(u, 'uSzene', 1, szene && szene.ziel ? szene.ziel.t : hinten)
    textur(u, 'uKarte', 2, karte.t)
    for (const s of liste) {
      if (s.auf <= 0) continue
      const e = s.ein
      gl.uniform4f(u('uR'), s.x + e, s.y + e, s.w - 2 * e, s.h - 2 * e)
      gl.uniform4f(u('uC'), s.farbe[0], s.farbe[1], s.farbe[2], s.art)
      gl.uniform4f(u('uP'), Math.max(0, Math.min(1, s.p)), s.puls, s.auf, s.saat)
      gl.uniform2f(u('uF'), s.fx, s.fy)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }

    gl.blendFunc(gl.ONE, gl.ONE)
    nimm(voll)
    u = an('schein')
    textur(u, 'uKarte', 0, bahn.t)
    gl.uniform1f(u('uD'), .5)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    nimm(korn)
    u = an('staub')
    gl.uniform1f(u('uT'), o.zeit)
    gl.uniform1f(u('uD'), D)
    gl.uniform3f(u('uSonne'), o.sonne[0], o.sonne[1], o.sonne[2])
    gl.drawArrays(gl.POINTS, 0, STAUB)
  }

  return {
    male, szene: szeneBauen,
    /* Wartet, bis die Grafik wirklich fertig gerechnet hat. Nur zum Messen, sonst bremst es. */
    abwarten() { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)) },
    get szeneFertig() { return !!(szene && szene.ziel) },
    groesse(w, h, d, s) {
      const nw = Math.max(2, Math.round(w * d))
      const nh = Math.max(2, Math.round(h * d))
      if (cv.width !== nw || cv.height !== nh) {
        cv.width = nw
        cv.height = nh
      }
      if (w !== W || h !== H) {
        frei(karte)
        frei(bahn)
        karte = bahn = null
        if (szene && szene.ziel) {
          frei(szene.ziel)
          szene.ziel = null
          szene.zuletzt = -1e9
        }
      }
      W = w
      H = h
      D = d
      steg = s
      formNeu = true
    },
  }
}
