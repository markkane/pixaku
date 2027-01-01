"""Prüft die neue Spielesammlung über einen kleinen Webserver: python3 tests/e2e/sammlung.py [dist/sammlung|dist/probe] [bilder-ordner]"""
import asyncio, functools, http.server, os, sys, threading
from playwright.async_api import async_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ORT = os.path.join(ROOT, sys.argv[1] if len(sys.argv) > 1 else 'dist/sammlung')
BILDER = sys.argv[2] if len(sys.argv) > 2 else None
WEB = os.path.exists(ORT + '/sw.js')
SPIELE = ['pixaku', 'quest', 'ninja', 'cosmodoku']
fehler = 0


def check(name, ok, extra=''):
  global fehler
  fehler += not ok
  print('  ok    ' if ok else '  FEHLER', name, '' if ok else extra, flush=True)


class Still(http.server.SimpleHTTPRequestHandler):
  def log_message(self, *a):
    pass


async def main():
  srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Still, directory=ORT))
  threading.Thread(target=srv.serve_forever, daemon=True).start()
  url = f'http://127.0.0.1:{srv.server_port}/'
  async with async_playwright() as p:
    b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    c = await b.new_context(viewport={'width': 412, 'height': 870}, has_touch=True, is_mobile=True)
    pg = await c.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))

    async def bild(name):
      if BILDER:
        os.makedirs(BILDER, exist_ok=True)
        await pg.screenshot(path=f'{BILDER}/{name}.png')

    await pg.goto(url)
    if WEB:
      await pg.evaluate("localStorage.setItem('pixaku.ninja.coins', '77')")
    await pg.wait_for_timeout(600)
    await bild('start')
    check('Vier Kacheln', await pg.locator('nav a').count() == 4)
    cdp = await c.new_cdp_session(pg)
    for g in SPIELE:
      k = pg.locator(f'nav a[href="#{g}"]')
      await k.scroll_into_view_if_needed()
      r = await k.bounding_box()
      await cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': r['x'] + 120, 'y': r['y'] + 60}]})
      await pg.wait_for_timeout(1000 if g == 'quest' else 260)
      check(f'{g}: Kachel gibt unter dem Finger nach, öffnet aber noch nicht', await pg.evaluate(f"document.querySelector('nav a[href=\"#{g}\"]').classList.contains('druck') && !location.hash.slice(1).includes('{g}')"))
      await bild(f'{g}-1-gedrueckt')
      await cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
      await pg.wait_for_timeout(300)
      await bild(f'{g}-2-waechst')
      await pg.wait_for_function("document.getElementById('spiel').classList.contains('bereit')", timeout=30000)
      await pg.wait_for_timeout(900)
      await bild(f'{g}-3-menue')
      f = next(x for x in pg.frames if f'/{g}/' in x.url)
      check(f'{g}: Knopf zur Sammlung im Hauptmenü', await f.evaluate("(() => { const r = $('#bAlle').getBoundingClientRect(); return r.width >= 30 && r.left >= 0 && r.right <= innerWidth && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2).closest('#bAlle') !== null })()"))
      check(f'{g}: und nirgends sonst', await f.evaluate("document.querySelectorAll('.screen:not(#home) #bAlle').length") == 0)
      if WEB and g == 'ninja':
        check('ninja: sieht die Spielstände der bisherigen Sammlung', await f.evaluate("Shell.store('ninja').get('coins', 0)") == 77)
      # Abwechselnd über den Knopf und über die Zurück-Taste
      if SPIELE.index(g) % 2:
        await pg.evaluate('history.back()')
      else:
        q = await f.evaluate("(() => { const r = $('#bAlle').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] })()")
        await pg.touchscreen.tap(*q)
      await pg.wait_for_timeout(330)
      await bild(f'{g}-4-zurueck')
      await pg.wait_for_timeout(900)
      check(f'{g}: zurück auf der Startseite, Spiel beendet', await pg.evaluate("!document.querySelector('iframe') && !document.body.classList.contains('drin') && !document.getElementById('spiel').className"))
    if WEB:
      await pg.evaluate('navigator.serviceWorker.ready')
      await pg.wait_for_timeout(1500)
      srv.shutdown()
      srv.server_close()
      await pg.reload()
      await pg.goto(url + '#ninja')
      await pg.wait_for_function("document.getElementById('spiel').classList.contains('bereit')", timeout=30000)
      f = next(x for x in pg.frames if '/ninja/' in x.url)
      check('Ohne Netz startet ein Spiel', await f.evaluate("Shell.game.id") == 'ninja')
    check('Keine Programmfehler', not errs, errs[:3])
    await b.close()
  print('Fehler:', fehler)
  sys.exit(1 if fehler else 0)


asyncio.run(main())
