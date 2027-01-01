/* Prüft die laufende Android-Testversion von innen über die Entwicklerschnittstelle der Webansicht. Aufruf durch app/emulator.sh. */
import { execFileSync, } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync, } from 'node:fs'

const id = process.argv[2]
const adb = (...args) => execFileSync('adb', args, { encoding: 'utf8', timeout: 60000, }).trim()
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
        const receive = ({ data, }) => {
          const message = JSON.parse(data)
          if (message.id !== call) return
          clearTimeout(timer)
          socket.removeEventListener('message', receive)
          resolve(message.result?.result?.value ?? message.result?.exceptionDetails?.exception?.description)
        }
        socket.addEventListener('message', receive)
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
const focus = () => adb('shell', 'dumpsys', 'window').match(/mCurrentFocus=.*/)?.[0]
let events = 0
for (let round = 1; round <= 5; round++) {
  await run('window.PX_ZURUECK=0;openSettings()')
  await sleep(800)
  const before = focus()
  const pressed = Date.now()
  adb('shell', 'input', 'keyevent', 'BACK')
  /* Der simulierte Grafikchip ist langsam, deshalb bis zu zehn Sekunden warten */
  while (await run('sheetOpen') !== false && Date.now() - pressed < 10000) await sleep(100)
  const closed = await run('sheetOpen') === false
  events = await run('PX_ZURUECK')
  check(`Zurück schließt die Einstellungen, Runde ${round}`, closed, `nach ${Date.now() - pressed} ms`)
  if (!closed) console.log('   ', { before, after: focus(), events, tiefe: await run('navDepth'), sichtbar: await run('document.visibilityState'), })
}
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
/* Bild und Protokoll sichern, bevor die schweren Szenen kommen */
const out = process.argv[3]
writeFileSync(`${out}/start.png`, execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 3e7, timeout: 60000, }))
writeFileSync(`${out}/logcat.txt`, execFileSync('adb', ['logcat', '-d'], { maxBuffer: 2e8, timeout: 60000, }))

/* Szenen mit "handy": true in szenen.json auch hier durchspielen: So laufen die Grafikprogramme in der echten Webansicht des Handys.
   Nicht für alle Spiele, der Emulator rechnet die Grafik selbst und stürzt unter Dauerlast manchmal ganz ab.
   Deshalb kommen sie zuletzt. Ist danach das ganze simulierte Handy weg, ist das nur ein Hinweis. Antwortet das Handy noch, die App aber nicht, ist es ein Fehler. */
const scenes = `games/${process.env.SPIEL}/app/szenen.json`
if (existsSync(scenes)) {
  try {
    for (const { name, js, warten = 3000, } of JSON.parse(readFileSync(scenes, 'utf8')).szenen.filter(scene => scene.handy)) {
      adb('shell', 'am', 'force-stop', id)
      launch()
      run = await ready()
      await run(`${js};0`)
      await sleep(warten + 4000)
      const rate = await run('new Promise(r=>{let n=0;const t=performance.now(),f=()=>{n++;performance.now()-t>3000?r(Math.round(n/3)):requestAnimationFrame(f)};f()})')
      check(`Szene ${name} läuft ohne Fehler`, await run('PX_FEHLER.length') === 0, `${rate} Bilder pro Sekunde ${await run('PX_FEHLER.join()')}`)
      writeFileSync(`${out}/${name}.png`, execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 3e7, timeout: 60000, }))
    }
  } catch (error) {
    await sleep(15000)
    let alive = false
    try {
      alive = adb('shell', 'echo', 'da') === 'da'
    } catch { /* das simulierte Handy ist ganz weg */ }
    if (alive) check('Szenen laufen durch', false, error.message.slice(0, 200))
    else console.log('  HINWEIS Das simulierte Handy ist ausgefallen, die Szenen sind nicht geprüft')
  }
}
process.exit(failed ? 1 : 0)
