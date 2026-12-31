/* Nur in der Testversion: sammelt Programmfehler und meldet nach dem Start eine Zeile ins Protokoll, die app/emulator.sh und app/simulator.sh auswerten. */
window.PX_FEHLER = []
addEventListener('error', event => PX_FEHLER.push(event.message || 'Datei fehlt: ' + (event.target.src || event.target.href)), true)
addEventListener('unhandledrejection', event => PX_FEHLER.push('Promise: ' + event.reason))
addEventListener('load', () => setTimeout(() => {
  const inset = getComputedStyle(document.getElementById('sa'))
  const button = [...document.querySelectorAll('.gmenu button'),].filter(b => b.offsetParent)
  console.log('PX_BEREIT ' + JSON.stringify({
    spiele: Shell.games.map(game => game.id),
    knoepfe: button.length,
    webgl: !Shell3D.failed,
    breite: innerWidth,
    hoehe: innerHeight,
    oben: inset.paddingTop,
    unten: inset.paddingBottom,
    fehler: PX_FEHLER,
  }))
}, 3000))
