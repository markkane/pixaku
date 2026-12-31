/* Prüft die laufende Android-Testversion von innen über die Entwicklerschnittstelle der Webansicht. Aufruf durch app/emulator.sh. */
import { execFileSync, } from 'node:child_process'

const id = process.argv[2]
const adb = (...args) => execFileSync('adb', args, { encoding: 'utf8', }).trim()
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
let failed = 0
const check = (name, ok, info = '') => {
  console.log(`  ${ok ? 'ok    ' : 'FEHLER'} ${name} ${info}`)
  if (!ok) failed++
}
const launch = () => adb('shell', 'monkey', '-p', id, '-c', 'android.intent.category.LAUNCHER', '1')

const connect = async () => {
  for (let i = 0; i < 40; i++) {
    try {
      const pid = adb('shell', 'pidof', id)
      adb('forward', 'tcp:9222', 'localabstract:webview_devtools_remote_' + pid)
      const pages = await (await fetch('http://127.0.0.1:9222/json')).json()
      const socket = new WebSocket(pages.find(page => page.type === 'page').webSocketDebuggerUrl)
      await new Promise((resolve, reject) => {
        socket.onopen = resolve
        socket.onerror = reject
      })
      let next = 0
      return expression => new Promise((resolve, reject) => {
        const call = ++next
        const timer = setTimeout(() => reject(new Error('Keine Antwort: ' + expression)), 20000)
        socket.addEventListener('message', ({ data, }) => {
          const message = JSON.parse(data)
          if (message.id !== call) return
          clearTimeout(timer)
          resolve(message.result?.result?.value ?? message.result?.exceptionDetails?.exception?.description)
        })
        socket.send(JSON.stringify({
          id: call,
          method: 'Runtime.evaluate',
          params: { expression, awaitPromise: true, returnByValue: true, },
        }))
      })
    } catch (error) {
      await sleep(2000)
    }
  }
  throw new Error('Keine Verbindung zur App')
}
const ready = async () => {
  const run = await connect()
  for (let i = 0; i < 30; i++) {
    if (await run("document.readyState==='complete'&&typeof Shell==='object'&&Shell.games.length>0") === true) break
    await sleep(1000)
  }
  await sleep(4000)
  return run
}

adb('shell', 'am', 'force-stop', id)
launch()
let run = await ready()
console.log('  Webansicht', await run("navigator.userAgent.match(/Chrome\\/[\\d.]+/)[0]+', Fläche '+innerWidth+' x '+innerHeight+', Ränder '+getComputedStyle($('#sa')).paddingTop+' / '+getComputedStyle($('#sa')).paddingBottom"))
check('Ein Spiel ist angemeldet', await run('Shell.games.length') === 1, await run('Shell.game.id'))
check('Keine Programmfehler beim Start', await run('PX_FEHLER.length') === 0, await run('PX_FEHLER.join()'))
console.log('  Bilder pro Sekunde auf der Startseite', await run('new Promise(r=>{let n=0;const t=performance.now(),f=()=>{n++;performance.now()-t>4000?r(Math.round(n/4)):requestAnimationFrame(f)};f()})'))
check('WebGL und three.js', await run('Shell3D.load().then(()=>!Shell3D.failed&&!!window.THREE)') === true)

/* Zurück-Taste: Blatt schließen, vom Bildschirm zur Startseite, App in den Hintergrund */
await run('openSettings()')
await sleep(800)
adb('shell', 'input', 'keyevent', 'BACK')
/* Der simulierte Grafikchip ist langsam, deshalb bis zu zehn Sekunden warten und die Dauer nennen */
const pressed = Date.now()
while (await run('sheetOpen') !== false && Date.now() - pressed < 10000) await sleep(200)
check('Zurück schließt die Einstellungen', await run('sheetOpen') === false, `nach ${Date.now() - pressed} ms`)
check('Und bleibt auf der Startseite', await run("$('#home').classList.contains('on')") === true)

/* Zweitkopie der Spielstände */
await run("store.set('pruefwert',42)")
check('Zweitkopie wird geschrieben', await run("PX_SICHERN().then(()=>'gut',e=>String(e))") === 'gut')
adb('shell', 'input', 'keyevent', 'HOME')
await sleep(2000)
launch()
await sleep(2500)
run = await connect()
await run('localStorage.clear()')
adb('shell', 'am', 'force-stop', id)
await sleep(1500)
launch()
run = await ready()
check('Geleerter Speicher kommt aus der Zweitkopie zurück', await run("store.get('pruefwert',0)") === 42)
check('Keine Programmfehler nach dem Neustart', await run('PX_FEHLER.length') === 0, await run('PX_FEHLER.join()'))
process.exit(failed ? 1 : 0)
