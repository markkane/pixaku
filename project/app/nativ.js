/* Brücke zwischen dem Rahmen und dem Handy. Läuft nur in der App aus tools/build_app.py und wird vor dem Rahmen geladen.
   Kennt kein Spiel, spricht nur mit dem Rahmen (sheetOpen, navDepth, Shell) und mit Capacitor. */
(() => {
  const cap = window.capacitorExports
  if (!cap) return
  const App = cap.registerPlugin('App')
  const Share = cap.registerPlugin('Share')
  const Filesystem = cap.registerPlugin('Filesystem')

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

  /* Zurück-Taste und Wischgeste: erst Blätter schließen, dann im Rahmen zurück, auf der Startseite die App in den Hintergrund legen */
  App.addListener('backButton', () => {
    if (navDepth > 0) history.back()
    else if (sheetOpen) {
      if (!sheetLocked) closeSheet()
    } else App.minimizeApp()
  })
  /* Android kann eine App im Hintergrund jederzeit beenden: Stand vorher sichern */
  App.addListener('pause', () => Shell.each('onHide'))
})()
