#!/usr/bin/env python3
"""Baut die neue Spielesammlung: eine Startseite mit vier Kacheln, dahinter jedes Spiel als vollwertige eigene App.
Aufruf: python3 tools/build_sammlung.py [probe|web]
  probe  dist/probe/, das Artefakt zum Ausprobieren in Claude: wenige Dateien, Schriften eingebettet, jedes Spiel mit eigenen Spielständen
  web    dist/sammlung/, die Web-App für GitHub Pages: läuft ohne Netz und benutzt dieselben Spielstände wie die bisherige Sammlung
In den Spielen führt nur ein Knopf im Hauptmenü zurück zur Startseite (BRAND.sammlung, siehe shell/js/app.js)."""
import base64, hashlib, json, os, re, shutil, subprocess, sys
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
os.chdir(ROOT)
ART = sys.argv[1] if len(sys.argv) > 1 else 'probe'
assert ART in ('probe', 'web')
WEB = ART == 'web'
Z = 'dist/sammlung' if WEB else 'dist/probe'
SPIELE = {'pixaku': 'Rätsel aus Buntglas', 'quest': 'Kugel-Abenteuer', 'ninja': 'Hindernisparcours', 'cosmodoku': 'Logikkrimis im Weltraum'}
# Farbe der sichtbaren Kante unter jeder Kachel
KANTE = {'pixaku': '#3f8f7c', 'quest': '#c8881c', 'ninja': '#c98a16', 'cosmodoku': '#e2683c'}
TITEL = 'Pixaku Spielesammlung' if WEB else 'Vier Spiele zum Testen'
NATIV = '<script src="vendor/capacitor.js"></script>\n<script src="nativ.js"></script>'
# Läuft im Spiel vor dem Rahmen: Weg zurück, Meldung sobald das Spiel zu sehen ist, Bilder sichern
BRUECKE = '''<script>
{
  const innen = parent !== window
  SHELL_BRAND.sammlung = () => innen ? parent.postMessage('zur-sammlung', '*') : location.assign('../index.html')
  if (innen) new MutationObserver((liste, beobachter) => {
    if (!document.documentElement.classList.contains('bereit')) return
    beobachter.disconnect()
    parent.postMessage('spiel-bereit', '*')
  }).observe(document.documentElement, { attributes: true, })
%s
}
</script>'''
SICHERN_PROBE = "  if (innen) window.claude = { use: name => parent.claude?.use?.(name) ?? Promise.resolve(null), }"
SICHERN_WEB = '''  const save = async ({ filename, data, }) => {
    const file = new File([data], filename, { type: 'image/png', })
    if (navigator.canShare?.({ files: [file], })) {
      try {
        await navigator.share({ files: [file], })
      } catch (error) {
        throw Object.assign(new Error('declined'), { code: 'declined', })
      }
      return { status: 'saved', }
    }
    const link = document.createElement('a')
    link.href = URL.createObjectURL(file)
    link.download = filename
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(link.href), 4000)
    return { status: 'saved', }
  }
  window.claude = { use: async name => name === 'downloads' ? { save, } : null, }'''

shutil.rmtree(Z, ignore_errors=True)
os.makedirs(Z)
karten, namen = '', {}


def einbetten(text, ordner):
  return re.sub(r'url\(((?:\w+/)?fonts/[^)]+)\)', lambda m: 'url(data:font/woff2;base64,' + base64.b64encode(open(f'{ordner}/{m[1]}', 'rb').read()).decode() + ')', text)


for g, zeile in SPIELE.items():
  subprocess.run([sys.executable, 'tools/build_app.py', g, 'store'], check=True)
  app = json.load(open(f'games/{g}/app/app.json', encoding='utf-8'))
  namen[g] = app['name']
  h = open(f'dist/app-{g}/index.html', encoding='utf-8').read()
  assert NATIV in h
  h = h.replace(NATIV, BRUECKE % (SICHERN_WEB if WEB else SICHERN_PROBE))
  h = h.replace('vendor/three.min.js', '../three.min.js')
  if WEB:
    # Gleicher Speicherbereich wie die bisherige Sammlung, damit niemand seine Spielstände verliert
    alt = f'window.SHELL_BRAND={{"store": "{g}."'
    assert alt in h
    h = h.replace(alt, 'window.SHELL_BRAND={"store": "pixaku."')
    os.makedirs(f'{Z}/fonts', exist_ok=True)
    for f in os.listdir(f'dist/app-{g}/fonts'):
      shutil.copy(f'dist/app-{g}/fonts/{f}', f'{Z}/fonts/{f}')
    h = h.replace('url(fonts/', 'url(../fonts/')
  else:
    h = einbetten(h, f'dist/app-{g}')
  os.makedirs(f'{Z}/{g}')
  open(f'{Z}/{g}/index.html', 'w', encoding='utf-8').write(h)
  Image.open(f'games/{g}/app/grafik-1024x500.png').convert('RGB').save(f'{Z}/{g}.jpg', quality=88)
  karten += f'<a href="#{g}" aria-label="{app["name"]}, {zeile}" style="--farbe:{app["farbe"]};--kante:{KANTE[g]}"><span><img src="{g}.jpg" width="1024" height="500" alt=""></span></a>\n'
shutil.copy('dist/app-pixaku/vendor/three.min.js', f'{Z}/three.min.js')

s = open('app/sammlung.html', encoding='utf-8').read()
s = s.replace('%%TITEL%%', TITEL).replace('%%SPIELE%%', karten.strip()).replace('%%NAMEN%%', json.dumps(namen, ensure_ascii=False))
s = s.replace('url(pixaku/fonts', 'url(fonts')
kopf = ende = ''
if WEB:
  for d in ('icons',):
    shutil.copytree(f'dist/pwa/{d}', f'{Z}/{d}')
  manifest = json.load(open('dist/pwa/manifest.webmanifest', encoding='utf-8'))
  manifest |= {'name': TITEL, 'short_name': 'Spiele', 'description': 'Vier Spiele in einer App: Pixaku, Pias Quest, Ninja Gewinner und Cosmodoku.', 'background_color': '#0b0d18', 'theme_color': '#0b0d18'}
  json.dump(manifest, open(f'{Z}/manifest.webmanifest', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
  kopf = '''<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#0b0d18">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">'''
  # Neue Fassung: einmal neu laden, sobald sie bereitliegt und gerade kein Spiel offen ist
  ende = '''<script>
if ('serviceWorker' in navigator) {
  const known = !!navigator.serviceWorker.controller
  let fresh = false
  const reload = () => fresh && !document.body.classList.contains('drin') && location.reload()
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    fresh = known
    reload()
  })
  addEventListener('hashchange', () => setTimeout(reload, 600))
  navigator.serviceWorker.register('sw.js').then(reg => document.addEventListener('visibilitychange', () => document.hidden || reg.update().catch(() => {})))
}
</script>'''
else:
  s = einbetten(s, 'dist/app-pixaku')
s = s.replace('%%KOPF%%\n', kopf + '\n' if kopf else '').replace('%%ENDE%%\n', ende + '\n' if ende else '')
open(f'{Z}/index.html', 'w', encoding='utf-8').write(s)

if WEB:
  dateien = sorted(os.path.relpath(os.path.join(o, f), Z) for o, _, fs in os.walk(Z) for f in fs)
  pruef = hashlib.md5(b''.join(open(f'{Z}/{f}', 'rb').read() for f in dateien)).hexdigest()[:8]
  open(f'{Z}/sw.js', 'w', encoding='utf-8').write(f'''const CACHE = 'sammlung-{pruef}'
const FILES = {json.dumps(['./', *dateien])}
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting())))
/* Nur eigene alte Fassungen löschen, die bisherige Sammlung liegt auf derselben Adresse */
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('sammlung-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim())))
self.addEventListener('fetch', event => {{
  if (event.request.method !== 'GET') return
  event.respondWith(caches.open(CACHE).then(cache => cache.match(event.request, {{ ignoreSearch: true, }})).then(hit => hit || fetch(event.request)))
}})
''')
print(Z, sum(os.path.getsize(os.path.join(o, f)) for o, _, fs in os.walk(Z) for f in fs) // 1024, 'kB')
