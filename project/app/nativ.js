/* Brücke zwischen dem Rahmen und dem Handy. Läuft nur in der App aus tools/build_app.py und wird vor dem Rahmen geladen.
   Kennt kein Spiel, spricht nur mit dem Rahmen (sheetOpen, navDepth, Shell) und mit Capacitor. */
(() => {
  const cap = window.capacitorExports
  if (!cap) return
  const App = cap.registerPlugin('App')
  const Share = cap.registerPlugin('Share')
  const Filesystem = cap.registerPlugin('Filesystem')
  const Haptics = cap.registerPlugin('Haptics')

  const base64 = blob => new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1])
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })

  /* Bilder sichern: Die Android-Ansicht kennt weder Herunterladen noch navigator.share, deshalb über das Teilen-Menü des Handys */
  const save = async ({ filename, data, }) => {
    const file = await Filesystem.writeFile({
      path: filename,
      data: await base64(data),
      directory: 'CACHE',
    })
    try {
      await Share.share({ files: [file.uri], })
    } catch (error) {
      throw Object.assign(new Error('declined'), { code: 'declined', })
    }
    return { status: 'saved', }
  }
  window.claude = { use: async name => name === 'downloads' ? { save, } : null, }

  if (!cap.Capacitor.isNativePlatform()) return

  /* iPhones kennen navigator.vibrate nicht: Muster und Dauer in die drei Stärken der Haptik übersetzen */
  if (!navigator.vibrate) {
    navigator.vibrate = pattern => {
      const longest = Math.max(...[].concat(pattern))
      if (longest <= 0) return true
      const style = longest < 15 ? 'LIGHT' : longest < 45 ? 'MEDIUM' : 'HEAVY'
      Haptics.impact({ style, }).catch(() => {})
      return true
    }
  }

  /* Zweitkopie der Spielstände als Datei der App. Wird der Speicher der Webansicht geleert, zum Beispiel von iOS bei Platzmangel, kommt sie beim Start zurück. */
  const COPY = { path: 'spielstand.json', directory: 'LIBRARY', encoding: 'utf8', }
  let written = ''
  const backup = async () => {
    const entries = JSON.stringify({ ...localStorage, })
    if (entries === '{}' || entries === written) return
    await Filesystem.writeFile({ ...COPY, data: entries, })
    written = entries
  }
  const restore = async () => {
    if (localStorage.length) return
    let entries
    try {
      entries = JSON.parse((await Filesystem.readFile(COPY)).data)
    } catch (error) {
      return
    }
    /* In der Zwischenzeit kann das Spiel schon etwas Neues gespeichert haben, etwa die Begrüßung. Der alte Stand geht vor. */
    for (const [key, value,] of Object.entries(entries)) localStorage.setItem(key, value)
    location.reload()
  }
  window.PX_SICHERN = backup
  restore()

  /* Zurück-Taste und Wischgeste: erst Blätter schließen, dann im Rahmen zurück, auf der Startseite die App in den Hintergrund legen */
  App.addListener('backButton', () => {
    window.PX_ZURUECK = (window.PX_ZURUECK || 0) + 1
    if (navDepth > 0) history.back()
    else if (sheetOpen) {
      if (!sheetLocked) closeSheet()
    } else App.minimizeApp()
  })
  /* Android kann eine App im Hintergrund jederzeit beenden: Stand vorher sichern */
  App.addListener('pause', () => {
    Shell.each('onHide')
    backup().catch(() => {})
  })
})()
