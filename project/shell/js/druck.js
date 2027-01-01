/* ---------- Druckgefühl: gemeinsamer Ablauf für alle Knöpfe ----------
   Finger drauf:   Klasse „druck“ am Knopf, Klang „ab“. Bleibt, solange der Finger liegt.
   Finger weg:     „druck“ geht, „los“ kommt für DRUCK_LOS Millisekunden, Klang „auf“. Erst danach läuft die Aktion des Knopfs.
   Weggezogen oder gescrollt: „druck“ geht ohne Klang und ohne Aktion.
   Ein sehr kurzer Tipp wird mindestens DRUCK_MIN Millisekunden gedrückt gezeigt, sonst sieht man ihn nicht.
   Am Knopf stehen dabei --dx und --dy, der Berührpunkt von 0 bis 1, für Licht oder Neigung.
   Schalter, Auswahlreihen und Werkzeuge im Spiel (DRUCK_SOFORT oder data-sofort) bekommen dasselbe Gefühl, handeln aber ohne Verzögerung.
   Ein Look kann mitreden: Shell.look.druck(el,phase,x,y), phase ist 'ab', 'auf' oder 'weg'. So antwortet auch die Fläche um den Knopf.
   Liefert Shell.look.klang(el,phase) true, spielt der Look seinen eigenen Klang. */
const DRUCK_LOS = 120
const DRUCK_MIN = 80
const DRUCK_WAHL = 'button,a[href],[role=button],summary'
const DRUCK_SOFORT = '.tb,.opt,[role=switch],.seg button,[data-sofort],summary,a[href],.garr,[aria-pressed],[aria-expanded],.ghost[data-d],[data-v]'

const Druck = (() => {
  let halt = null
  let offen = null
  let echt = false
  let erledigt = 0

  const melde = (el, phase, x, y) => {
    const look = Shell.look
    if (look && look.druck) look.druck(el, phase, x, y)
    if (phase === 'weg' || (look && look.klang && look.klang(el, phase))) return
    if (phase === 'ab') {
      tone(170, 0.07, 'sine', 0.07)
      tone(1250, 0.018, 'triangle', 0.018)
    } else tone(300, 0.05, 'sine', 0.035)
  }

  const lass = (el, phase) => {
    el.classList.remove('druck')
    if (phase === 'auf') {
      el.classList.add('los')
      setTimeout(() => el.classList.remove('los'), DRUCK_LOS * 2)
    }
    melde(el, phase)
  }

  /* Wartende Aktion ausführen. Steht der Knopf inzwischen nicht mehr da, verfällt sie. */
  const fertig = () => {
    if (!offen) return
    const { el, ziel, x, y, uhr, } = offen
    clearTimeout(uhr)
    offen = null
    if (!el.isConnected || el.disabled) return
    echt = true
    try {
      /* Das angetippte Kind bleibt das Ziel, manche Knöpfe unterscheiden Bild und Schrift */
      const auf = ziel.isConnected && el.contains(ziel) ? ziel : el
      auf.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, view: window, detail: 1, clientX: x, clientY: y, }))
    } finally {
      echt = false
    }
  }

  const ab = e => {
    erledigt = 0
    fertig()
    if (halt) weg()
    if (e.button || !e.isPrimary || !e.target.closest) return
    const el = e.target.closest(DRUCK_WAHL)
    if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return
    const r = el.getBoundingClientRect()
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / (r.width || 1)))
    const y = Math.min(1, Math.max(0, (e.clientY - r.top) / (r.height || 1)))
    halt = { el, r, id: e.pointerId, zeit: performance.now(), }
    el.style.setProperty('--dx', x.toFixed(3))
    el.style.setProperty('--dy', y.toFixed(3))
    el.classList.remove('los')
    el.classList.add('druck')
    melde(el, 'ab', x, y)
  }

  const weg = () => {
    if (!halt) return
    const { el, } = halt
    halt = null
    lass(el, 'weg')
  }

  addEventListener('pointerdown', ab, true)
  addEventListener('pointermove', e => {
    if (!halt || e.pointerId !== halt.id) return
    const { r, } = halt
    if (e.clientX < r.left - 14 || e.clientX > r.right + 14 || e.clientY < r.top - 14 || e.clientY > r.bottom + 14) weg()
  }, true)
  addEventListener('pointercancel', weg, true)
  addEventListener('blur', weg)
  addEventListener('pointerup', e => {
    if (!halt || e.pointerId !== halt.id) return
    const { el, zeit, } = halt
    halt = null
    const rest = Math.max(0, DRUCK_MIN - (performance.now() - zeit))
    const sofort = el.matches(DRUCK_SOFORT)
    if (!rest) lass(el, 'auf')
    else setTimeout(() => lass(el, 'auf'), rest)
    /* Die Aktion hängt am Loslassen und nicht am Klick des Browsers: Nach langem Halten schickt ein Handy keinen Klick mehr.
       Kommt der echte Klick noch, wird er verschluckt, auch wenn inzwischen etwas anderes unter dem Finger liegt. So läuft jede Aktion genau einmal. */
    erledigt = performance.now() + 700
    offen = { el, ziel: e.target, x: e.clientX, y: e.clientY, uhr: setTimeout(fertig, sofort ? 0 : rest + DRUCK_LOS), }
  }, true)
  addEventListener('click', e => {
    if (echt || !e.isTrusted || !e.detail || performance.now() > erledigt) return
    erledigt = 0
    e.preventDefault()
    e.stopImmediatePropagation()
  }, true)
  /* Langes Halten darf kein Menü des Browsers öffnen */
  addEventListener('contextmenu', e => {
    if (halt || e.target.closest?.(DRUCK_WAHL)) e.preventDefault()
  }, true)

  return {
    get gehalten() { return halt && halt.el },
    fertig,
  }
})()
