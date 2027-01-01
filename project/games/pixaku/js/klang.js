/* ================= Pixaku: Klang =================
   Alles entsteht live, es gibt keine Tondateien. Die Komposition steht in klangcore.js.
   pixakuWerk baut Mischpult und Instrumente für einen Audiokontext (auch für einen OfflineAudioContext zum Nachmessen),
   PixakuKlang entscheidet, was wann klingt. */
const PIXAKU_KLANG_VOR = { an: true, mus: 45, fx: 80, spiel: true }
const pixakuKlangWahl = () => Object.assign({}, PIXAKU_KLANG_VOR, store.get('klang', {}))
const pixakuHz = n => 440 * Math.pow(2, (n - 69) / 12)

function pixakuWerk(ac) {
  const knoten = v => {
    const g = ac.createGain()
    g.gain.value = v
    return g
  }
  const filter = (typ, f, q = .5) => {
    const b = ac.createBiquadFilter()
    b.type = typ
    b.frequency.value = f
    b.Q.value = q
    return b
  }
  const kette = (...k) => {
    for (let i = 1; i < k.length; i++) k[i - 1].connect(k[i])
    return k[0]
  }

  /* ---------- Mischpult ---------- */
  const haupt = knoten(1), begrenzer = ac.createDynamicsCompressor(), ausgang = knoten(.84)
  begrenzer.threshold.value = -9
  begrenzer.knee.value = 6
  begrenzer.ratio.value = 14
  begrenzer.attack.value = .003
  begrenzer.release.value = .22
  kette(haupt, begrenzer, ausgang, ac.destination)
  const fx = knoten(1), mus = knoten(1), musRaum = knoten(.5), hall = knoten(1)
  mus.connect(haupt)
  fx.connect(haupt)

  /* Nachhall: wenige frühe Rückwürfe, dann dichter Ausklang, der nach hinten dunkler wird */
  const n = Math.floor(ac.sampleRate * 2.7), ir = ac.createBuffer(2, n, ac.sampleRate), z = mulberry32(51)
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c)
    let y = 0
    for (let i = 0; i < n; i++) {
      const s = i / ac.sampleRate, k = .5 * Math.exp(-s * 1.7) + .05
      y += ((z() * 2 - 1) - y) * k
      d[i] = y * Math.min(1, s / .03) * Math.exp(-s * 2.5) * Math.min(1, (n - i) / (ac.sampleRate * .2))
    }
    for (const [s, v] of [[.011, .5], [.019, -.4], [.029, .32], [.041, -.25]]) d[Math.floor((s + c * .0035) * ac.sampleRate)] += v * .5
  }
  const raum = ac.createConvolver()
  raum.buffer = ir
  const raumHoch = filter('highpass', 190)
  kette(hall, raumHoch, raum, knoten(.62), haupt)
  const fxRaum = knoten(.34)
  fx.connect(fxRaum)
  fxRaum.connect(hall)
  mus.connect(musRaum)
  musRaum.connect(hall)

  /* Bühne: Blende, Filter und Breite für ein Musikstück. Beim Wechsel blendet die alte Bühne aus und räumt sich samt ihren Stimmen ab.
     Flächen laufen gemeinsam durch ein weiches Filter und zwei langsam wandernde Verzögerungen: das gibt Breite, ohne Stimmen zu kosten. */
  let sammeln = null
  function buehne() {
    const ort = knoten(0), pad = knoten(1), padFilter = filter('lowpass', 1400, .3), lfo = [], weg = [ort, pad, padFilter], quellen = new Set()
    const schwingung = (f, tiefe, ziel) => {
      const o = ac.createOscillator(), t = knoten(tiefe)
      o.frequency.value = f
      kette(o, t)
      t.connect(ziel)
      o.start()
      lfo.push(o)
      weg.push(o, t)
    }
    ort.connect(mus)
    pad.connect(padFilter)
    schwingung(.043, 260, padFilter.frequency)
    for (const [seite, zeit, tempo] of [[-.75, .017, .11], [.75, .023, .083]]) {
      const v = ac.createDelay(.06), p = ac.createStereoPanner()
      v.delayTime.value = zeit
      p.pan.value = seite
      schwingung(tempo, .0028, v.delayTime)
      kette(padFilter, v, p, ort)
      weg.push(v, p)
    }
    const B = { ort, pad, padFilter, quellen, ger: null,
      ende(t, weich) {
        ort.gain.cancelScheduledValues(t)
        ort.gain.setTargetAtTime(0, t, weich)
        const schluss = t + weich * 8
        for (const q of quellen) q.stop(schluss)
        if (B.ger) B.ger.q.stop(schluss)
        lfo.forEach(o => o.stop(schluss + .1))
        lfo[0].onended = () => weg.forEach(x => x.disconnect())
      },
    }
    return B
  }

  const welle = teile => {
    const r = new Float32Array(teile.length + 1), i = new Float32Array(teile.length + 1)
    teile.forEach((v, k) => i[k + 1] = v)
    return ac.createPeriodicWave(r, i, { disableNormalization: true })
  }
  const WELLEN = {
    glas: welle([1, .28, .3, .06, .09]),
    weit: welle([1, .42, .14, .1, .04]),
    warm: welle([1, .42, .2, .1, .06, .03]),
    chor: welle([.9, .5, .34, .08, .1, .07]),
    bass: welle([1, .36, .13, .04]),
  }

  /* Rauschen mit überblendeter Naht */
  const rauschen = (() => {
    const len = Math.floor(ac.sampleRate * 5), b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0), q = mulberry32(7), naht = Math.floor(ac.sampleRate * .3)
    for (let i = 0; i < len; i++) d[i] = q() * 2 - 1
    for (let i = 0; i < naht; i++) {
      const u = i / naht
      d[i] = d[i] * Math.sqrt(u) + d[len - naht + i] * Math.sqrt(1 - u)
    }
    b.ende = (len - naht) / ac.sampleRate
    return b
  })()

  /* ---------- Bausteine ---------- */
  let leben = 0, hoechst = 0
  const stelle = (ziel, x) => {
    if (!x) return ziel
    const p = ac.createStereoPanner()
    p.pan.value = Math.max(-1, Math.min(1, x))
    p.connect(ziel)
    return p
  }
  function stimme(q, teile, t, ende, ...ab) {
    leben++
    hoechst = Math.max(hoechst, leben)
    const menge = sammeln
    if (menge) menge.add(q)
    q.start(t, ...ab)
    q.stop(ende)
    q.onended = () => {
      leben--
      if (menge) menge.delete(q)
      q.disconnect()
      teile.forEach(x => x.disconnect())
    }
  }
  /* Ton mit weichem Einsatz und natürlichem Ausklang auf ein Tausendstel, danach echte Null: nichts knackt */
  function ton(f, t, d, v, ziel, o = {}) {
    if (f > 9000 || v < .0004) return
    const q = ac.createOscillator(), g = ac.createGain(), a = o.a || .004, teile = [g]
    if (o.welle) q.setPeriodicWave(WELLEN[o.welle])
    else q.type = o.typ || 'sine'
    q.frequency.setValueAtTime(f, t)
    if (o.nach) q.frequency.exponentialRampToValueAtTime(o.nach, t + (o.weg || d * .6))
    if (o.cent) q.detune.value = o.cent
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(v, t + a)
    if (o.halt) g.gain.setValueAtTime(v, t + a + o.halt)
    g.gain.exponentialRampToValueAtTime(v * .001, t + a + (o.halt || 0) + d)
    g.gain.linearRampToValueAtTime(0, t + a + (o.halt || 0) + d + .01)
    let x = q
    if (o.tief) {
      const b = filter('lowpass', o.tief, .4)
      b.frequency.setValueAtTime(o.tief, t)
      if (o.tief2) b.frequency.exponentialRampToValueAtTime(o.tief2, t + (o.weg || d * .5))
      q.connect(b)
      teile.push(b)
      x = b
    }
    x.connect(g)
    g.connect(ziel)
    stimme(q, teile, t, t + a + (o.halt || 0) + d + .03)
  }
  function hauch(f, t, d, v, ziel, o = {}) {
    const q = ac.createBufferSource(), b = filter(o.typ || 'bandpass', f, o.q || .9), g = ac.createGain(), a = o.a || .004
    q.buffer = rauschen
    q.loop = true
    q.loopEnd = rauschen.ende
    if (o.nach) {
      b.frequency.setValueAtTime(f, t)
      b.frequency.exponentialRampToValueAtTime(o.nach, t + d)
    }
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(v, t + a)
    g.gain.exponentialRampToValueAtTime(v * .001, t + a + d)
    g.gain.linearRampToValueAtTime(0, t + a + d + .01)
    kette(q, b, g, ziel)
    stimme(q, [b, g], t, t + a + d + .03, (t * 1.37) % 4)
  }

  /* ---------- Instrumente: (Tonhöhe MIDI, Zeit, Länge s, Stärke, Ziel, Seite) ---------- */
  const INSTR = {
    /* Glas: Grundton und die schiefen Obertöne eines angeschlagenen Kelchs, die schnell verklingen */
    glocke(n, t, l, v, ziel, x) {
      const f = pixakuHz(n), o = stelle(ziel, x), hoch = Math.min(1, 700 / f)
      ton(f, t, 2.3 * Math.pow(hoch, .35), v * .5, o, { a: .007 })
      ton(f * 2.756, t, .5, v * .12 * hoch, o)
      if (f < 900) ton(f * 2, t, .9, v * .06, o, { a: .01 })
    },
    vibra(n, t, l, v, ziel, x) {
      const f = pixakuHz(n), o = stelle(ziel, x)
      ton(f, t, 1.3 + l * .35, v * .52, o, { a: .012 })
      ton(f * 2, t, .7, v * .07, o, { a: .012 })
      ton(f * 4, t, .22, v * .035 * Math.min(1, 500 / f), o)
    },
    zither(n, t, l, v, ziel, x) {
      const f = pixakuHz(n)
      ton(f, t, 1.5 * Math.pow(Math.min(1, 400 / f), .3) + .2, v * .62, stelle(ziel, x), { a: .005, typ: 'triangle', tief: Math.min(4200, f * 5), tief2: f * 1.3, weg: .5 })
    },
    hauch(n, t, l, v, ziel, x) {
      const f = pixakuHz(n), o = stelle(ziel, x), h = Math.max(.1, l * .55)
      ton(f, t, .5 + l * .4, v * .4, o, { a: .09, halt: h })
      ton(f * 2, t, .4 + l * .3, v * .05, o, { a: .12, halt: h * .7 })
    },
    bass(n, t, l, v, ziel) { ton(pixakuHz(n), t, 1 + l * .5, v * .5, ziel, { a: .05, halt: l * .35, welle: 'bass' }) },
  }
  function flaeche(pad, welleId, n, t, l, v) {
    const a = Math.min(2.4, l * .4), q = ac.createOscillator(), g = ac.createGain(), aus = Math.min(3.2, l * .6)
    q.setPeriodicWave(WELLEN[welleId])
    q.frequency.value = pixakuHz(n)
    q.detune.value = (n * 7) % 9 - 4
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(v * .7, t + a * .5)
    g.gain.linearRampToValueAtTime(v, t + a)
    g.gain.setValueAtTime(v, t + Math.max(a, l))
    g.gain.linearRampToValueAtTime(v * .3, t + Math.max(a, l) + aus * .5)
    g.gain.linearRampToValueAtTime(0, t + Math.max(a, l) + aus)
    kette(q, g, pad)
    stimme(q, [g], t, t + Math.max(a, l) + aus + .02)
  }

  /* ---------- Kulisse: gefiltertes Rauschen, das atmet. Bei den Wellen und im Zug folgt es dem Ablauf ---------- */
  const KULISSE = {
    all: { f: 170, typ: 'lowpass', v: .05, tiefe: .35 },
    brise: { f: 480, typ: 'bandpass', v: .02, tiefe: .7 },
    wind: { f: 400, typ: 'bandpass', v: .028, tiefe: .85 },
    hoch: { f: 620, typ: 'bandpass', v: .016, tiefe: .7 },
    wellen: { f: 420, typ: 'lowpass', v: .012, tiefe: .3 },
    dunst: { f: 290, typ: 'bandpass', v: .024, tiefe: .6 },
    gleis: { f: 210, typ: 'lowpass', v: .034, tiefe: .25 },
  }
  function kulisse(B, id, t) {
    const K = KULISSE[id]
    if (!K) return
    const q = ac.createBufferSource(), b = filter(K.typ, K.f, .6), g = knoten(0)
    q.buffer = rauschen
    q.loop = true
    q.loopEnd = rauschen.ende
    kette(q, b, g, B.ort)
    q.start(t)
    q.onended = () => [q, b, g].forEach(x => x.disconnect())
    g.gain.setValueAtTime(0, t)
    g.gain.setTargetAtTime(K.v, t, 2)
    B.ger = { id, q, b, g, K }
  }
  /* Einmal je Takt: neue Zielwerte, alles sehr langsam */
  function kulisseTakt(bu, t, takt, schlag, B, zufall) {
    if (!bu.ger) return
    const { id, K, g, b } = bu.ger
    if (id === 'gleis') {
      /* Zwei weiche Schienenstöße je Takt, mehr Puls als Geräusch */
      sammeln = bu.quellen
      for (const s of [0, .32]) for (const h of [0, B / 2]) hauch(150, t + h * schlag + s * schlag, .16, s ? .05 : .075, bu.ort, { typ: 'lowpass', a: .03 })
      sammeln = null
    }
    if (id === 'wellen') {
      if (takt % 3) return
      /* Eine Welle rollt an, bricht weich und zieht sich zurück */
      const k = .7 + zufall() * .6, an = 2.6 + zufall()
      g.gain.setTargetAtTime(.05 * k, t, an / 3)
      g.gain.setTargetAtTime(K.v, t + an, 2)
      b.frequency.setTargetAtTime(1150 * k, t + .6, an / 3)
      b.frequency.setTargetAtTime(330, t + an + .3, 1.6)
      return
    }
    if (takt % 2) return
    g.gain.setTargetAtTime(K.v * (1 - K.tiefe * zufall()), t, 2.5)
    b.frequency.setTargetAtTime(K.f * (.75 + zufall() * .6), t, 3)
  }

  /* Ein Ereignis der Musik spielen */
  const SEITE = { zupf: .45, glocke: -.5, lied: .08, zweit: -.15 }
  const PEGEL = { glas: .032, weit: .032, warm: .026, chor: .024 }
  function note(B, m, e, t, schlag, zufall) {
    const l = e.l * schlag
    sammeln = B.quellen
    if (e.r === 'pad') flaeche(B.pad, m.flaeche, e.n, t, l, e.v * PEGEL[m.flaeche])
    else if (e.r === 'bass') INSTR.bass(e.n, t, l, e.v * .12, B.ort)
    else {
      const leise = e.r === 'zupf' || e.r === 'glocke', name = e.r === 'glocke' ? 'glocke' : m[e.r]
      INSTR[name](e.n, t, l, e.v * (leise ? .19 : .33) * (name === 'hauch' ? .8 : 1), B.ort, SEITE[e.r] * (leise ? zufall() * 2 - 1 : 1))
    }
    sammeln = null
  }

  /* ---------- Steine ----------
     Der Ton des Themas, gefärbt nach der Größe: kleine Steine klingen hell und kurz, große bekommen Körper und Tiefe. */
  let fxZiel = fx
  const steine = []
  /* Jeder Stein hat eine eigene Blende. Nach zwei bis drei neuen Steinen klingt der älteste zügig aus: das bleibt auch bei schnellem Spiel klar und spart Stimmen. */
  function mitBlende(t, fn) {
    const g = knoten(1), quellen = new Set()
    g.connect(fx)
    fxZiel = g
    sammeln = quellen
    try {
      fn()
    } finally {
      fxZiel = fx
      sammeln = null
    }
    steine.push({ g, quellen, t })
    while (steine.length > 3 || (steine.length > 2 && t - steine[0].t < .9)) {
      const alt = steine.shift()
      alt.g.gain.setTargetAtTime(0, t, .08)
      for (const q of alt.quellen) q.stop(t + .7)
    }
  }
  function stein(n, t, groesse, v, x = 0, o = {}) {
    const g = Math.max(0, Math.min(1, Math.log2(Math.max(1, groesse)) / 5)), f = pixakuHz(n), z = stelle(fxZiel, x), hoch = Math.pow(Math.min(1, 800 / f), .6)
    /* Zwei kaum verstimmte Grundtöne schweben langsam wie ein angeriebenes Glas */
    ton(f, t, 1.5 + g * 1.3, v * .34, z, { a: .003 })
    ton(f, t, 1.2 + g, v * .16, z, { a: .006, cent: 4 })
    ton(f * 2.756, t, .42 + g * .1, v * (.13 - g * .05) * hoch, z, { a: .002 })
    if (f * 5.404 < 7000) ton(f * 5.404, t, .13, v * (.05 - g * .025) * hoch, z, { a: .002 })
    /* Körper: das Glas setzt auf */
    ton(f / 2, t, .3 + g * .9, v * (.07 + g * .2), z, { a: .005 })
    if (g > .45) ton(Math.max(60, f / 4), t, .22 + g * .25, v * g * .22, z, { a: .006, nach: Math.max(50, f / 4 * .8) })
    if (!o.ohne) hauch(1500 - g * 800, t, .03 + g * .03, v * .06, z, { q: .7, a: .001 })
  }
  const kelch = (n, t, v, x = 0, d = 1.6) => {
    const f = pixakuHz(n), z = stelle(fxZiel, x)
    ton(f, t, d, v * .4, z, { a: .006 })
    if (v > .18) ton(f * 2.756, t, .3, v * .05 * Math.min(1, 700 / f), z)
  }

  const EFFEKT = {
    /* s: Schritt der Serie, m: Stimmung, klassen: laufende Harmonie als Tonklassen, zwei: Startzeit */
    richtig(t, o) { mitBlende(t, () => EFFEKT.schritt(t, o)) },
    schritt(t, { s, m, klassen, groesse, x }) {
      const n = pixakuTon(m, s.i), mit = pixakuMitklang(m, n, klassen, 4), k = s.kraft
      stein(n, t, groesse, .5 + k * .1 - Math.max(0, s.i - 6) * .025, x)
      /* Erst ein Ton, dann eine zweite Stimme, dann Akkord und Glanz darüber */
      const voll = Math.min(4, (s.anzahl > 4 ? 1 : 0) + (k > .25 ? 1 : 0) + (k > .5 ? 1 : 0) + (s.takt ? 1 : 0) + (s.letzter && s.anzahl > 3 ? 1 : 0))
      mit.slice(0, voll).forEach((a, i) => kelch(a, t + .012 + i * .014, .25 - i * .035, (i % 2 ? .5 : -.5) * .8, 1.4))
      if (k > .38 || s.durchgang) kelch(n + 12 > 91 ? n : n + 12, t + .03, .085, -x, .9)
      if ((s.letzter && s.anzahl > 4) || (k > .6 && s.k === 0)) INSTR.bass(pixakuBass(klassen[0]), t, 1, .2, fxZiel)
      /* Im Rhythmus: Echo auf halbem und ganzem Schlag des Spielers */
      if (s.takt) {
        const h = s.takt > .55 ? s.takt / 2 : s.takt
        kelch(s.zier !== null ? pixakuTon(m, s.zier) : n, t + h, .15, -.55, .8)
        if (k > .2) kelch(mit[0] ? mit[0] + 12 : n, t + h * 1.5, .085, .55, .8)
      } else if (s.zier !== null) kelch(pixakuTon(m, s.zier), t + Math.min(.26, .16 + k * .05), .13, .3, .8)
      /* Der letzte Ton des Themas öffnet sich */
      if (s.letzter && s.phrase === PIXAKU_THEMA.length - 1) [0, 2, 3, 5, 7].forEach((i, j) => kelch(pixakuTon(m, i + 5), t + .1 + j * .09, .15, j * .3 - .6, 1.8))
    },
    /* Zwei gedämpfte Holztöne abwärts: „fast“ */
    falsch(t, { m }) {
      ton(pixakuHz(pixakuTon(m, 1) - 12), t, .26, .2, fx, { a: .006, typ: 'triangle', tief: 900 })
      ton(pixakuHz(pixakuTon(m, 0) - 12), t + .11, .42, .22, fx, { a: .008, typ: 'triangle', tief: 700 })
      hauch(420, t, .05, .05, fx, { a: .003 })
    },
    /* Liegt, ist aber noch offen: gedämpftes Glas, das nicht ausschwingt */
    offen(t, { m, groesse }) {
      const f = pixakuHz(pixakuTon(m, groesse > 6 ? -2 : 1))
      ton(f, t, .2, .2, fx, { a: .004 })
      ton(f * 2.756, t, .05, .035, fx)
      hauch(900, t, .035, .05, fx, { a: .002 })
    },
    weg(t, { m }) {
      const f = pixakuHz(pixakuTon(m, 3))
      ton(f, t, .17, .15, fx, { a: .005, nach: f * .67, weg: .12 })
      ton(f * 2, t + .05, .28, .035, fx, { a: .01 })
      hauch(700, t, .12, .05, fx, { a: .025, nach: 1900, q: .8 })
    },
    stups(t, { m }) {
      const f = pixakuHz(pixakuTon(m, 0) - 12)
      ton(f, t, .11, .2, fx, { a: .003, nach: f * .9 })
      ton(f * 2.756, t, .05, .05, fx)
      hauch(600, t, .03, .07, fx, { a: .002 })
    },
    /* Kleiner Knopfton der Oberfläche */
    knopf(t, { m }) {
      ton(pixakuHz(pixakuTon(m, 5)), t, .09, .085, fx, { a: .003 })
      hauch(1300, t, .018, .028, fx, { a: .001 })
    },
    /* Druckgefühl der App: Der Finger setzt auf einer Scheibe auf. Satter, gedämpfter Körper mit kurzem Glasanschlag.
       i: Stufe der Leiter, groesse 0 (kleiner Knopf) bis 1 (große Scheibe), v: Stärke */
    druckAb(t, { m, i = 2, groesse = .4, v = 1 }) {
      const f = pixakuHz(pixakuTon(m, i)), tief = f / (groesse > .6 ? 4 : 2)
      ton(tief, t, .11 + groesse * .12, v * (.24 + groesse * .12), fx, { a: .002, nach: tief * .82, weg: .08 })
      ton(f, t, .07 + groesse * .05, v * (.10 + groesse * .07), fx, { a: .002 })
      ton(f * 2.756, t, .03, v * .05 * Math.min(1, 800 / f), fx, { a: .001 })
      hauch(1900 - groesse * 900, t, .022 + groesse * .02, v * .11, fx, { q: .8, a: .001 })
    },
    /* Losgelassen: Das Glas ist frei und klingt hell nach. Große Scheiben öffnen sich zum Zweiklang. */
    druckAuf(t, { m, i = 2, groesse = .4, v = 1 }) {
      const n = pixakuTon(m, i), hoch = n + 12 > 88 ? n : n + 12
      kelch(hoch, t, v * (.17 + groesse * .05), 0, .7 + groesse * .8)
      ton(pixakuHz(hoch) * 2.756, t, .09, v * .022 * Math.min(1, 900 / pixakuHz(hoch)), fx)
      if (groesse > .3) pixakuMitklang(m, hoch, pixakuAkkord(m, 0), groesse > .6 ? 3 : 1).forEach((a, k) => kelch(a, t + .035 + k * .03, v * .075, k % 2 ? .5 : -.5, 1 + groesse))
      hauch(2600, t, .03, v * .03, fx, { q: .7, a: .002 })
    },
    tipp(t, { m, groesse }) {
      hauch(900, t, .5, .03, fx, { a: .2, nach: 2600, q: 1.2 });
      [3, 5, 7].forEach((i, k) => kelch(pixakuTon(m, i), t + k * .075, .2, k * .4 - .4, 1.2))
      ton(pixakuHz(pixakuTon(m, 0)), t, .5, .09 + Math.min(.06, groesse * .005), fx, { a: .01 })
    },
    /* Aufziehen: je Feld mehr ein Hauch höher, kaum lauter als der Finger auf dem Glas */
    ziehen(t, { m, felder, passt }) {
      const i = Math.min(9, Math.round(Math.log2(felder) * 2)), f = pixakuHz(pixakuTon(m, i))
      ton(f, t, .07, passt ? .042 : .026, fx, { a: .004 })
      if (passt) ton(f * 2, t, .1, .012, fx, { a: .006 })
    },
    /* Die Lichtwelle läuft von einer Ecke zur anderen, die Schlusszeile begleitet sie und endet auf dem Grundton */
    sieg(t, { m, felder, dauer }) {
      const Z = pixakuSieg(felder), ab = .16, D = Math.max(.6, dauer - .35), schritt = (D - ab) / (Z.length - 1 || 1), stufen = [3, 4], N = Z.length
      Z.forEach((i, k) => {
        const u = k / (N - 1), tt = t + ab + schritt * k, n = pixakuTon(m, i), ende = k === N - 1, klassen = pixakuAkkord(m, ende ? 0 : stufen[u < .5 ? 0 : 1])
        if (ende) stein(n, tt, 20, .5, .6)
        else kelch(n, tt, .42, u * 1.2 - .6, 1.3)
        pixakuMitklang(m, n, klassen, ende ? 4 : N > 5 ? 2 : 1).forEach((a, j) => kelch(a, tt + j * .016, ende ? .24 : .14, j % 2 ? .6 : -.6, ende ? 2.6 : 1))
        if (ende) {
          INSTR.bass(pixakuBass(klassen[0]), tt, 2, .2, fx);
          [5, 7, 8, 10].forEach((g, j) => kelch(pixakuTon(m, g), tt + .12 + j * .1, .1, j * .4 - .6, 2))
        }
      })
      /* Glitzern unter der Welle, je größer das Bild, desto länger */
      const G = Math.min(16, Math.round(D * 7))
      for (let k = 0; k < G; k++) kelch(pixakuTon(m, 5 + [0, 2, 1, 3, 4, 2][k % 6]), t + D * k / G, .045 + .03 * k / G, k / G * 1.6 - .8, .6)
      hauch(500, t, D * .8, .028, fx, { a: D * .5, nach: 2400, q: .8 })
    },
    erfolg(t, { m }) {
      [2, 3, 5].forEach((i, k) => stein(pixakuTon(m, i), t + k * .13, 4, .36, k * .3 - .3, { ohne: true }))
      pixakuMitklang(m, pixakuTon(m, 5), pixakuAkkord(m, 0), 3).forEach((a, j) => kelch(a, t + .27 + j * .02, .2, j % 2 ? .5 : -.5, 2.2));
      [7, 8, 10].forEach((i, j) => kelch(pixakuTon(m, i), t + .46 + j * .09, .11, j * .4 - .4, 1.8))
    },
    /* Zeit dazu: kleine Perlen, die nach oben rollen */
    bonus(t, { m }) { [3, 4, 5, 7, 8].forEach((i, k) => kelch(pixakuTon(m, i), t + k * .065, .15, k * .25 - .5, .7)) },
    /* Funken des Feuerwerks, in der Tonart des Spiels */
    funke(t, { m, zufall }) {
      const i = 5 + (zufall() * 4 | 0), x = zufall() * 1.4 - .7
      kelch(pixakuTon(m, i), t, .09, x, 1)
      kelch(pixakuTon(m, i + 2), t + .06, .06, x, 1.1)
    },
    piep(t, { f, d, v }) {
      ton(f, t, Math.max(.12, d * 1.8), v * 1.9, fx, { a: .005 })
      ton(f * 2.756, t, d * .5, v * .22 * Math.min(1, 700 / f), fx)
    },
  }

  return {
    ac, haupt, fx, mus, musRaum, buehne, EFFEKT, note, kulisse, kulisseTakt,
    get leben() { return leben },
    get hoechst() { return hoechst },
  }
}

const PixakuKlang = (() => {
  const serie = pixakuSerie(), LEISE = { menue: 1, spiel: .62 }
  let W = null, wach = false, wunsch = null, lauf = null, uhr = 0, ziehZuletzt = 0, ziehWert = '', stand = {}, seit = 0, brett = null
  const saat = ((Math.random() * 2 ** 32) >>> 0).toString(36)
  const hier = () => Shell.game && Shell.game.id === 'pixaku'
  const kurve = (v, k) => Math.pow(v / 100, 1.6) * k

  function mischen(weich = .05) {
    if (!W) return
    const v = pixakuKlangWahl(), t = AC.currentTime
    W.haupt.gain.setTargetAtTime(S.sound ? 1 : 0, t, .03)
    W.fx.gain.setTargetAtTime(kurve(v.fx, 1.18), t, weich)
    W.mus.gain.setTargetAtTime(kurve(v.mus, 2.2), t, weich)
  }
  /* Ohne Berührung gibt der Browser keinen Ton frei, vorher wird auch nichts gebaut */
  function bereit() {
    if (!S.sound || !wach || document.hidden) return false
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)()
      if (!W) {
        W = pixakuWerk(AC)
        const v = pixakuKlangWahl()
        W.fx.gain.value = kurve(v.fx, 1.18)
        W.mus.gain.value = kurve(v.mus, 2.2)
        W.haupt.gain.value = 1
      }
      if (AC.state !== 'running') AC.resume().catch(() => {})
      return true
    } catch (e) {
      return false
    }
  }

  /* ---------- Wo sind wir, und welche Stimmung gehört dazu? ---------- */
  const MENUE = ['home', 'camp', 'gallery', 'ach']
  function ortJetzt() {
    const s = document.querySelector('.screen.on'), id = s && s.id
    if (!hier()) return null
    if (MENUE.includes(id)) return 'menue'
    return id === 'game' ? 'spiel' : null
  }
  function stimmungJetzt() {
    if (ortJetzt() !== 'spiel') return 'glas'
    const h = typeof PixakuHimmel === 'undefined' ? null : PIXAKU_HIMMEL.find(x => x.id === PixakuHimmel.aktuell)
    return h && PIXAKU_STIMMUNG[h.stimmung] ? h.stimmung : 'glas'
  }
  const nachziehen = () => musik(ortJetzt(), stimmungJetzt())

  /* ---------- Musik ---------- */
  function anhalten(weich = 1.1) {
    if (!lauf) return
    lauf.B.ende(AC.currentTime, weich)
    lauf = null
  }
  function musik(ort, stimmung) {
    if (ort && !PIXAKU_STIMMUNG[stimmung]) stimmung = 'glas'
    wunsch = ort ? { ort, stimmung } : null
    const v = pixakuKlangWahl(), soll = ort && v.an && (ort !== 'spiel' || v.spiel) && v.mus > 0 && S.sound
    if (!soll) {
      if (W) anhalten()
      return
    }
    if (!bereit() || (lauf && lauf.ort === ort && lauf.stimmung === stimmung)) return
    const t = AC.currentTime, kam = !!lauf, m = pixakuStimmung(stimmung)
    if (lauf) anhalten(.7)
    /* Jeder Besuch beginnt mit einem neuen Bogen */
    const k = ort + '/' + stimmung, nr = stand[k] === undefined ? 0 : Math.ceil((stand[k] + 1) / PIXAKU_BOGEN) * PIXAKU_BOGEN
    lauf = { ort, stimmung, m, nr, B: W.buehne(), ab: t + (kam ? 1.6 : .3), i: 0, takt: 0, teil: pixakuAbschnitt(stimmung, saat, nr, ort), harmonie: [], zufall: mulberry32(hashStr(saat + k + nr)) }
    stand[k] = nr
    lauf.B.ort.gain.setTargetAtTime(LEISE[ort], t + (kam ? 1.2 : 0), 1.1)
    W.musRaum.gain.setTargetAtTime(m.hall, t, 1.2)
    W.kulisse(lauf.B, m.kulisse, t)
    planen()
  }
  /* Gut eine Sekunde voraus: genug für Ruckler, kurz genug, damit die Musik dem Spieler Platz macht */
  function planen() {
    if (!lauf || AC.state !== 'running') return
    const jetzt = AC.currentTime, L = lauf
    const fluss = serie.laeuft(jetzt)
    if (L.fluss !== fluss) {
      L.fluss = fluss
      L.B.padFilter.frequency.setTargetAtTime(fluss ? 1900 : 1400, jetzt, 1.5)
    }
    for (let schutz = 0; schutz < 400; schutz++) {
      const T = L.teil, s = T.schlag, taktAb = L.ab + L.takt * T.m.schlaege * s, e = T.E[L.i], eAb = e ? L.ab + e.t * s : Infinity
      if (L.takt < 8 && taktAb <= eAb) {
        if (taktAb > jetzt + 1.2) break
        L.harmonie.push({ t: taktAb, klassen: T.akkorde[L.takt] })
        if (L.harmonie.length > 6) L.harmonie.shift()
        if (taktAb > jetzt - .2) W.kulisseTakt(L.B, Math.max(jetzt, taktAb), L.takt, s, T.m.schlaege, L.zufall)
        L.takt++
        continue
      }
      if (!e) {
        /* Nächster Abschnitt. Nach langem Stillstand nicht nachholen, sondern von hier weiter. */
        L.ab = Math.max(L.ab + T.laenge * s, jetzt - .5)
        L.nr++
        stand[L.ort + '/' + L.stimmung] = L.nr
        L.teil = pixakuAbschnitt(L.stimmung, saat, L.nr, L.ort)
        L.i = L.takt = 0
        continue
      }
      if (eAb > jetzt + 1.2) break
      L.i++
      if (eAb < jetzt - .15 && e.r !== 'pad') continue
      /* Spielt jemand das Thema, gehört ihm die Melodie. Auch sonst wird bei vielen Stimmen nichts obendrauf gelegt. */
      if (fluss && (e.farbe || e.r === 'lied' || e.r === 'zweit' || e.r === 'glocke')) continue
      if (e.r !== 'pad' && e.r !== 'bass' && W.leben > 34) continue
      const t = Math.max(jetzt + .005, eAb + (e.r === 'pad' ? 0 : L.zufall() * .02)), spaet = eAb < jetzt ? jetzt - eAb : 0
      if (e.r === 'pad' && spaet > e.l * s - 1) continue
      W.note(L.B, T.m, spaet ? Object.assign({}, e, { l: e.l - spaet / s }) : e, t, s, L.zufall)
    }
  }
  function harmonie(s, m, t) {
    if (lauf) {
      const h = lauf.harmonie.filter(x => x.t <= t + .05).pop()
      if (h) return h.klassen
    }
    return pixakuAkkord(m, s.stufe)
  }

  /* Alle 150 ms nachsehen: Musik planen und merken, wenn Spiel, Bildschirm oder Hintergrund gewechselt haben */
  function schlagen() {
    if (document.hidden) return
    if (++seit % 3 === 0) nachziehen()
    planen()
  }
  function wecken() {
    if (!hier() && !W) return
    wach = true
    if (!uhr) uhr = setInterval(schlagen, 150)
    if (!hier()) return
    if (bereit()) nachziehen()
  }
  for (const e of ['pointerup', 'touchend', 'keydown', 'click']) addEventListener(e, wecken, { passive: true, capture: true })
  const schlafen = () => {
    if (!W || !hier()) return
    W.haupt.gain.cancelScheduledValues(AC.currentTime)
    W.haupt.gain.value = 0
    AC.suspend().catch(() => {})
  }
  const aufwachen = () => {
    if (!W || !hier() || document.hidden) return
    AC.resume().then(() => {
      const t = AC.currentTime
      W.haupt.gain.cancelScheduledValues(t)
      W.haupt.gain.setValueAtTime(0, t)
      W.haupt.gain.setTargetAtTime(S.sound ? 1 : 0, t + .15, .5)
    }).catch(() => {})
  }
  document.addEventListener('visibilitychange', () => document.hidden ? schlafen() : aufwachen())
  addEventListener('pagehide', schlafen)
  addEventListener('pageshow', e => e.persisted && aufwachen())

  /* Zeitpunkt des letzten Druckklangs. Kurz danach schweigt der kleine Knopfton, sonst klingt jeder Druck doppelt. */
  let druckZeit = -1e9
  function effekt(name, o = {}) {
    if (!hier() || !bereit()) return false
    if (name === 'knopf' && performance.now() - druckZeit < 320) return false
    /* Direkt nach dem Wecken steht die Uhr noch: ein Hauch Vorlauf verhindert abgeschnittene Einsätze */
    const t = AC.currentTime + .004 + (o.spaeter || 0), m = lauf ? lauf.m : pixakuStimmung(stimmungJetzt())
    try {
      W.EFFEKT[name](t, Object.assign({ m, zufall: Math.random }, o))
    } catch (e) {
      console.error('Klang', name, e)
    }
    return true
  }

  /* Die Pieptöne des Rahmens (Knöpfe, Countdown, Feuerwerk) klingen in Pixaku auch nach Glas. In allen anderen Spielen bleiben sie, wie sie sind. */
  const altTone = tone, alt = Object.assign({}, sfx)
  tone = (f, d = .14, type = 'triangle', v = .07, when = 0) => hier() ? effekt('piep', { f, d, v: type === 'square' ? v * .8 : v, spaeter: when }) : altTone(f, d, type, v, when)
  const eigen = {
    ok() {
      mischen()
      effekt('knopf')
    },
    bad: () => effekt('falsch'),
    tick: () => effekt('knopf'),
    pop: () => effekt('weg'),
    spark: () => effekt('funke'),
    win: () => effekt('erfolg'),
  }
  for (const k in eigen) sfx[k] = (...a) => hier() ? eigen[k](...a) : alt[k](...a)

  return {
    /* Ein Block liegt richtig. flaeche: Felder, x: Lage auf dem Brett von -1 links bis 1 rechts */
    richtig({ flaeche, x = 0 }) {
      /* Neues Brett, neue Serie. Nur in der Arcade läuft das Thema über die Bretter weiter. */
      if (brett !== G) {
        if (!A) serie.ende()
        brett = G
      }
      const s = serie.richtig(performance.now() / 1000)
      if (!hier() || !bereit()) return
      const m = lauf ? lauf.m : pixakuStimmung(stimmungJetzt())
      effekt('richtig', { s, groesse: flaeche, x: x * .5, klassen: harmonie(s, m, AC.currentTime) })
    },
    falsch() {
      serie.ende()
      effekt('falsch')
    },
    offen(flaeche = 2) {
      serie.stocken()
      effekt('offen', { groesse: flaeche })
    },
    weg() {
      serie.ende()
      effekt('weg')
    },
    /* Der Finger stößt an einen fertigen Block */
    stups: () => effekt('stups'),
    tipp: (flaeche = 4) => effekt('tipp', { groesse: flaeche }),
    /* Während des Ziehens bei jeder neuen Größe */
    ziehen(felder, passt) {
      const jetzt = performance.now(), w = felder + '/' + !!passt
      if (w === ziehWert) return
      ziehWert = w
      if (felder < 2 || jetzt - ziehZuletzt < 55) return
      ziehZuletzt = jetzt
      effekt('ziehen', { felder, passt })
    },
    /* dauer: Sekunden, so lange läuft die Lichtwelle über das Bild */
    sieg({ felder = 64, dauer = 1.6 } = {}) { effekt('sieg', { felder, dauer }) },
    erfolg: () => effekt('erfolg'),
    bonus: () => effekt('bonus', { spaeter: .5 }),
    knopf: () => effekt('knopf'),
    /* phase: 'ab' oder 'auf', o: { i, groesse, v } wie oben bei druckAb. Das Loslassen gilt als Berührung und weckt den Ton. */
    druck(phase, o) {
      if (phase === 'auf') wecken()
      if (effekt(phase === 'ab' ? 'druckAb' : 'druckAuf', o)) druckZeit = performance.now()
    },
    /* ort: 'menue', 'spiel' oder null (still). stimmung wie in js/himmel.js, im Menü 'glas' */
    musik, nachziehen,
    zeilen() {
      const v = pixakuKlangWahl()
      return `<label class="opt col pxKl"><span><b>Klänge</b><small>Jeder richtige Block spielt den nächsten Ton des Pixaku-Themas. Zügig und ohne Fehler gespielt, wächst es.</small></span><input type="range" id="pxFx" min="0" max="100" step="5" value="${v.fx}" aria-label="Lautstärke der Klänge"></label>
      <button class="opt" id="pxMusik" role="switch"><span><b>Musik</b><small>Entsteht bei jedem Besuch neu und passt sich dem Hintergrund an.</small></span><i class="tg"></i></button>
      <label class="opt col pxKl" id="pxMusZeile"><span><b>Musik, Lautstärke</b></span><input type="range" id="pxMus" min="0" max="100" step="5" value="${v.mus}" aria-label="Lautstärke der Musik"></label>
      <button class="opt" id="pxMusSpiel" role="switch"><span><b>Musik beim Rätseln</b><small>Leiser als im Menü. Ausgeschaltet begleiten dich nur die Klänge.</small></span><i class="tg"></i></button>`
    },
    binden(s) {
      const $s = id => s.querySelector('#' + id), setzen = p => {
        store.set('klang', Object.assign(pixakuKlangWahl(), p))
        mischen()
        nachziehen()
        zeigen()
      }
      const zeigen = () => {
        const v = pixakuKlangWahl()
        for (const [id, an] of [['pxMusik', v.an], ['pxMusSpiel', v.spiel]]) {
          $s(id).classList.toggle('on', an)
          $s(id).setAttribute('aria-checked', an)
        }
        $s('pxMusZeile').style.opacity = v.an ? '' : .5
        $s('pxMus').disabled = $s('pxMusSpiel').disabled = !v.an
      }
      if (!$s('pxMusik')) return
      $s('pxMusik').onclick = () => {
        setzen({ an: !pixakuKlangWahl().an })
        effekt('knopf')
      }
      $s('pxMusSpiel').onclick = () => {
        setzen({ spiel: !pixakuKlangWahl().spiel })
        effekt('knopf')
      }
      $s('pxMus').oninput = e => setzen({ mus: +e.target.value })
      $s('pxFx').oninput = e => setzen({ fx: +e.target.value })
      $s('pxFx').onchange = () => effekt('erfolg')
      const ton = $s('oSound')
      if (ton) ton.addEventListener('click', () => setTimeout(() => {
        mischen()
        nachziehen()
      }, 0))
      zeigen()
    },
    /* Nur für Prüfungen */
    get zustand() { return { werk: W, wach, wunsch, serie: serie.stand, lauf: lauf && { ort: lauf.ort, stimmung: lauf.stimmung, nr: lauf.nr, art: lauf.teil.art }, leben: W ? W.leben : 0, hoechst: W ? W.hoechst : 0 } },
  }
})()
