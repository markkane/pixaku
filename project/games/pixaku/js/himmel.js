/* ================= Pixaku: Hintergründe hinter dem Brett =================
   Jede Szene steht in games/pixaku/himmel/<id>.js und meldet sich mit pixakuHimmel({...}) an. Sie läuft auf einer eigenen Zeichenfläche (#pxHimmel)
   hinter dem Brett, in halber Auflösung und mit höchstens 30 Bildern pro Sekunde.

   Felder einer Szene:
     id, name     Kennung und Name für die Auswahl
     stimmung     'sterne', 'abend', 'polar', 'himmel', 'meer', 'nebel' oder 'reise'. Danach richtet sich auch die Musik.
     farbe        [oben, unten], Verlauf als Vorschau und Ersatz ohne WebGL
     motive       Kennungen von Motiven, zu denen die Szene bei „Passend zum Bild“ gehört
     glsl         Funktion vec3 szene(vec2 p, vec2 s, float t): Farbe eines Bildpunkts von 0 bis 1
                    p  Ort in Bildhöhen, Mitte 0, oben +0.5, rechts +0.5 * uAsp
                    s  Ort von 0 bis 1, unten links 0
                    t  Zeit in Sekunden, läuft immer weiter
     ebenen       wahlweise bis zu sechs gezeichnete Bilder { w, h, mal(c, w, h, zufall) }, in glsl als sampler2D uE0 bis uE5.
                  w und h sind Zweierpotenzen, die Bilder wiederholen sich waagerecht. Deckung ist mit der Farbe malgenommen.
   Bausteine in glsl: uAsp, uSaat (Zufall je Besuch), uPan (Verschiebung des Bretts in Bildhöhen, rechts und oben positiv.
     Mitziehende Ebenen rechnen p - uPan * Tiefe, Fernes mit kleiner Tiefe),
     hash(vec2), hash2(vec2), rausch(vec2), wolke(vec2) (fünf Stufen), wolke3(vec2) (drei Stufen). */
const PIXAKU_HIMMEL = []
const pixakuHimmel = szene => PIXAKU_HIMMEL.push(szene)

const PixakuHimmel = (() => {
  const KOPF = `precision highp float;
    uniform float uT, uAsp, uSaat, uHell; uniform vec2 uRes, uPan;
    uniform sampler2D uE0, uE1, uE2, uE3, uE4, uE5;
    float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    vec2 hash2(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
    float rausch(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
    float wolke(vec2 p) { float a = .5, v = 0.; for (int i = 0; i < 5; i++) { v += a * rausch(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= .5; } return v; }
    float wolke3(vec2 p) { float a = .5, v = 0.; for (int i = 0; i < 3; i++) { v += a * rausch(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= .5; } return v; }
  `
  const FUSS = `
    void main() {
      vec2 s = gl_FragCoord.xy / uRes, p = (s - .5) * vec2(uAsp, 1.);
      vec3 c = max(szene(p, s, uT), 0.) * uHell;
      /* leichter Rand nach außen und feines Korn gegen Farbstufen */
      c *= 1. - .28 * dot(s - .5, s - .5);
      c += (hash(gl_FragCoord.xy + fract(uT) * 61.) - .5) / 110.;
      gl_FragColor = vec4(c, 1.);
    }`
  const TAKT = 1000 / 30
  let cv = null, gl = null, aus = false, lauf = null, wunsch = null, raf = 0, letzte = 0, start = 0, zeit = 0, stufe = 0, mess = [], pan = [0, 0]

  function programm(szene) {
    const teil = (art, text) => {
      const s = gl.createShader(art)
      gl.shaderSource(s, text)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(szene.id + ': ' + gl.getShaderInfoLog(s))
      return s
    }
    const p = gl.createProgram()
    gl.attachShader(p, teil(gl.VERTEX_SHADER, 'attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }'))
    gl.attachShader(p, teil(gl.FRAGMENT_SHADER, KOPF + szene.glsl + FUSS))
    gl.bindAttribLocation(p, 0, 'a')
    gl.linkProgram(p)
    const u = {}
    for (const n of ['uT', 'uAsp', 'uSaat', 'uHell', 'uRes', 'uPan', 'uE0', 'uE1', 'uE2', 'uE3', 'uE4', 'uE5']) u[n] = gl.getUniformLocation(p, n)
    return { szene, p, u, bilder: [], saat: Math.random() * 100 }
  }
  /* Ein gezeichnetes Bild je Durchgang, damit beim Einblenden nichts stockt */
  function ebene(l, i) {
    const { szene, bilder } = l, e = szene.ebenen[i], b = document.createElement('canvas')
    b.width = e.w
    b.height = e.h
    e.mal(b.getContext('2d'), e.w, e.h, mulberry32(hashStr(szene.id + i)))
    const t = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0 + i)
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    bilder.push(t)
    b.width = b.height = 0
  }
  function weg(l) {
    if (!l || !gl) return
    gl.deleteProgram(l.p)
    l.bilder.forEach(t => gl.deleteTexture(t))
  }
  function bereit() {
    if (gl || aus) return !!gl
    cv = $('#pxHimmel')
    gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' })
    if (!gl) {
      aus = true
      return false
    }
    const b = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, b)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    cv.addEventListener('webglcontextlost', e => {
      e.preventDefault()
      lauf = null
      cv.classList.remove('an')
    })
    cv.addEventListener('webglcontextrestored', () => {
      gl = null
      const s = wunsch
      wunsch = null
      zeige(s)
    })
    return true
  }
  const hinter = () => $('#pxHimmelFarbe')

  function bild(now) {
    const w = cv.clientWidth, h = cv.clientHeight, e = [.6, .45, .32][stufe] * Math.min(2, devicePixelRatio || 1), W = Math.max(2, Math.round(w * e)), H = Math.max(2, Math.round(h * e))
    if (!w) return
    if (cv.width !== W || cv.height !== H) {
      cv.width = W
      cv.height = H
      gl.viewport(0, 0, W, H)
    }
    const { p, u, bilder, saat } = lauf
    gl.useProgram(p)
    bilder.forEach((t, i) => {
      gl.activeTexture(gl.TEXTURE0 + i)
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.uniform1i(u['uE' + i], i)
    })
    gl.uniform1f(u.uT, zeit)
    gl.uniform1f(u.uAsp, W / H)
    gl.uniform1f(u.uSaat, saat)
    gl.uniform1f(u.uHell, 1)
    gl.uniform2f(u.uRes, W, H)
    gl.uniform2f(u.uPan, pan[0], pan[1])
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  function schleife(now) {
    raf = 0
    if (!lauf || !$('#game').classList.contains('on') || document.hidden) return
    raf = requestAnimationFrame(schleife)
    const d = now - letzte
    if (d < TAKT - 2) return
    /* Braucht ein Bild dauerhaft zu lange, sinkt die Auflösung in zwei Stufen */
    if (d < 400 && start && now - start > 1500) {
      mess.push(d)
      if (mess.length >= 45) {
        if (mess.sort((a, b) => a - b)[22] > 46 && stufe < 2) stufe++
        mess = []
      }
    }
    letzte = now
    zeit += Math.min(.1, d / 1000)
    /* Das Brett zieht den Hintergrund leicht mit */
    if (G && ch) {
      const zx = (V.ox + G.W * V.s / 2 - cw / 2) / ch, zy = -(V.oy + G.H * V.s / 2 - ch / 2) / ch
      pan[0] += (zx - pan[0]) * Math.min(1, d / 160)
      pan[1] += (zy - pan[1]) * Math.min(1, d / 160)
    }
    bild(now)
  }
  const weiter = () => {
    if (lauf && !raf && !reduce) {
      letzte = performance.now()
      raf = requestAnimationFrame(schleife)
    }
  }
  /* Szene einblenden. Die Grundfarbe steht sofort, das Bild blendet darüber ein. */
  function zeige(id) {
    const s = PIXAKU_HIMMEL.find(x => x.id === id) || null
    if (wunsch === id) {
      weiter()
      return
    }
    wunsch = id
    hinter().style.background = s ? `linear-gradient(${s.farbe[0]},${s.farbe[1]})` : ''
    $('#pxHimmel').classList.remove('an')
    setTimeout(() => {
      if (wunsch !== id) return
      weg(lauf)
      lauf = null
      if (!s || !bereit()) return
      let neu, i = 0
      const schritt = () => {
        if (wunsch !== id || gl.isContextLost()) {
          weg(neu)
          return
        }
        try {
          if (!neu) neu = programm(s)
          else if (i < (s.ebenen || []).length) ebene(neu, i++)
          else {
            lauf = neu
            start = performance.now()
            mess = []
            zeit = 20 + Math.random() * 60
            bild(start)
            cv.classList.add('an')
            weiter()
            return
          }
        } catch (e) {
          console.error('Hintergrund', e)
          return
        }
        setTimeout(schritt, 30)
      }
      schritt()
    }, $('#pxHimmel').classList.contains('an') ? 500 : 30)
  }
  document.addEventListener('visibilitychange', weiter)

  return {
    zeige, weiter,
    /* Gerüst für andere Zeichenflächen, die eine Szene malen wollen (Startseite der App) */
    glsl: { kopf: KOPF, fuss: FUSS, },
    get aktuell() { return wunsch },
    get stufe() { return stufe },
    get bereit() { return !!lauf },
    /* Nur für Prüfungen: eine Szene zu einem festen Zeitpunkt und einer festen Verschiebung malen */
    probe(t, x = 0, y = 0) {
      cancelAnimationFrame(raf)
      raf = 0
      zeit = t
      pan = [x, y]
      if (lauf) { lauf.saat = 7; bild(0) }
      return !!lauf
    },
  }
})()

/* Welcher Hintergrund gehört zum laufenden Bild? */
const pixakuHimmelWahl = () => store.get('himmel', 'passend')
function pixakuHimmelFuer(meta) {
  const w = pixakuHimmelWahl(), ids = PIXAKU_HIMMEL.map(h => h.id)
  if (w === 'ohne' || !ids.length) return null
  if (ids.includes(w)) return w
  if (w === 'passend' && meta) {
    const h = PIXAKU_HIMMEL.find(x => (x.motive || []).includes(meta.motif))
    if (h) return h.id
  }
  return ids[hashStr(String((meta && (meta.id || meta.sid || meta.name)) || '') + today()) % ids.length]
}

/* Zeile in den Einstellungen: kleine Vorschauen zum Antippen. Im Spiel wechselt das Bild sofort. */
const PIXAKU_HIMMEL_WAHL = [['passend', 'Passend zum Bild'], ['wechsel', 'Jeden Tag anders'], ['ohne', 'Ohne']]
const pixakuHimmelZeile = () => `<div class="opt col"><span><b>Hintergrund</b><small id="pxHimmelTxt"></small></span><div id="pxHimmelWahl">${[...PIXAKU_HIMMEL_WAHL, ...PIXAKU_HIMMEL.map(h => [h.id, h.name])].map(([id, name]) => {
  const h = PIXAKU_HIMMEL.find(x => x.id === id), f = h ? h.farbe : id === 'ohne' ? ['#141b24', '#0a0f16'] : null
  return `<button data-h="${id}"><i style="background:${f ? `${h && PIXAKU_HIMMEL_BILD[h.id] ? `url(${PIXAKU_HIMMEL_BILD[h.id]}) center/cover,` : ''}linear-gradient(${f[0]},${f[1]})` : `linear-gradient(115deg,${PIXAKU_HIMMEL.slice(0, 5).map((x, i) => `${x.farbe[0]} ${i * 20}% ${i * 20 + 20}%`).join(',')})`}"></i>${name}</button>`
}).join('')}</div></div>`
function pixakuHimmelBinden(s) {
  const box = s.querySelector('#pxHimmelWahl'), sync = () => {
    const w = pixakuHimmelWahl()
    box.querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.h === w))
    s.querySelector('#pxHimmelTxt').textContent = w === 'passend' ? 'Zu vielen Motiven gehört eine eigene Szene, sonst wechselt sie.' : w === 'wechsel' ? 'Jedes Bild bekommt eine andere Szene, am nächsten Tag wieder eine neue.' : w === 'ohne' ? 'Dunkler Raum, am sparsamsten für den Akku.' : 'Diese Szene bleibt hinter jedem Bild.'
  }
  box.onclick = e => {
    const b = e.target.closest('[data-h]')
    if (!b) return
    store.set('himmel', b.dataset.h)
    sync()
    if ($('#game').classList.contains('on')) PixakuHimmel.zeige(pixakuHimmelFuer(G && G.meta))
  }
  sync()
}
