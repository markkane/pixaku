"""Prüft das Druckgefühl aller Knöpfe: python3 tests/e2e/druck.py [datei.html ...]. Ohne Angabe: dist/index.html und alle gebauten Apps."""
import asyncio, glob, os, sys
from playwright.async_api import async_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
fehler = 0


def check(name, ok, extra=''):
  global fehler
  fehler += not ok
  print('  ok    ' if ok else '  FEHLER', name, '' if ok else extra, flush=True)


async def main():
  dateien = sys.argv[1:] or [f'{ROOT}/dist/index.html', *sorted(glob.glob(f'{ROOT}/dist/app-*/index.html'))]
  async with async_playwright() as p:
    b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for f in dateien:
      print(os.path.relpath(f, ROOT))
      c = await b.new_context(viewport={'width': 412, 'height': 870}, has_touch=True, is_mobile=True)
      pg = await c.new_page()
      errs = []
      pg.on('pageerror', lambda e: errs.append(str(e)))
      await pg.goto('file://' + os.path.abspath(f))
      await pg.wait_for_timeout(1500)
      await pg.evaluate("for (const k of ['tut', 'seen', 'ltut']) store.set(k, 1); if (sheetOpen) closeSheet()")
      await pg.wait_for_timeout(300)
      cdp = await c.new_cdp_session(pg)

      async def finger(art, x=0, y=0):
        await cdp.send('Input.dispatchTouchEvent', {'type': art, 'touchPoints': [] if art in ('touchEnd', 'touchCancel') else [{'x': x, 'y': y}]})

      # Alle sichtbaren Knöpfe der Startseite müssen sich beim Auflegen sichtbar verändern
      ks = await pg.evaluate("[...document.querySelectorAll('#home button')].filter(b => b.offsetWidth && !b.disabled && getComputedStyle(b).visibility !== 'hidden').map(b => { const r = b.getBoundingClientRect(); return [b.id, r.left + r.width * .5, r.top + r.height * .5] })")
      starr = []
      for i, x, y in ks:
        vorn = await pg.evaluate("([x, y]) => document.elementFromPoint(x, y)?.closest('button')?.id", [x, y])
        if vorn != i:
          continue
        r = await pg.evaluate("i => { const b = document.getElementById(i).getBoundingClientRect(); return { x: b.left - 6, y: b.top - 6, width: b.width + 12, height: b.height + 12 } }", i)
        r = {'x': max(0, r['x']), 'y': max(0, r['y']), 'width': min(r['width'], 412 - max(0, r['x'])), 'height': min(r['height'], 870 - max(0, r['y']))}
        await finger('touchStart', x, y)
        await pg.wait_for_timeout(40)
        an = await pg.evaluate("i => document.getElementById(i).classList.contains('druck')", i)
        await finger('touchMove', x + 1, y + 1)
        await finger('touchCancel')
        await pg.wait_for_timeout(60)
        aus = await pg.evaluate("i => !document.getElementById(i).classList.contains('druck')", i)
        if not (an and aus):
          starr.append((i, an, aus))
      check(f'{len(ks)} Knöpfe der Startseite reagieren auf den Finger', len(ks) > 3 and not starr, starr)
      check('Abgebrochene Berührungen lösen nichts aus', await pg.evaluate("!sheetOpen && $('#home').classList.contains('on')"))

      # Halten, loslassen, danach erst die Aktion. Das angetippte Kind des Knopfs bleibt das Ziel.
      await pg.evaluate("$('#bSet').addEventListener('click', e => window.ZIEL = e.target.nodeName.toLowerCase())")
      x, y = await pg.evaluate("(() => { const r = $('#bSet').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] })()")
      await pg.evaluate("window.T = []; for (const a of ['pointerup']) addEventListener(a, e => T.push(e.timeStamp), true); { const o = openSheet; window.openSheetT = new MutationObserver(() => T.push(performance.now())); openSheetT.observe($('#sheet'), { attributes: true, attributeFilter: ['class'] }) }")
      await finger('touchStart', x, y)
      await pg.wait_for_timeout(1100)
      check('Beim Halten passiert noch nichts', await pg.evaluate("!sheetOpen && $('#bSet').classList.contains('druck')"))
      await finger('touchEnd')
      await pg.wait_for_timeout(450)
      t = await pg.evaluate("[sheetOpen, T[1] - T[0]]")
      check('Die Aktion folgt kurz nach dem Loslassen', t[0] and 100 <= t[1] < 400, t)
      check('Der Klick trifft das angetippte Kind', await pg.evaluate('ZIEL') != 'button', await pg.evaluate('ZIEL'))
      await pg.evaluate("openSheetT.disconnect(); closeSheet()")
      await pg.wait_for_timeout(350)

      # Wegziehen bricht ab, zweimal schnell tippen öffnet nur einmal
      await finger('touchStart', x, y)
      await finger('touchMove', x - 90, y + 200)
      check('Wegziehen lässt los', await pg.evaluate("!$('#bSet').classList.contains('druck')"))
      await finger('touchEnd')
      await pg.wait_for_timeout(300)
      check('Wegziehen löst nichts aus', await pg.evaluate("!sheetOpen"))
      # Schalter handeln genau einmal, kurz getippt wie lang gehalten
      await pg.evaluate("openSettings()")
      await pg.wait_for_timeout(500)
      for ms in (30, 1100):
        q = await pg.evaluate("(() => { const r = $('#oSound').getBoundingClientRect(); window.VOR = S.sound; window.ZAHL = 0; $('#oSound').addEventListener('click', () => ZAHL++); return [r.left + 60, r.top + r.height / 2] })()")
        await finger('touchStart', *q)
        await pg.wait_for_timeout(ms)
        await finger('touchEnd')
        await pg.wait_for_timeout(350)
        n = await pg.evaluate("[S.sound !== VOR, ZAHL]")
        check(f'Schalter nach {ms} ms: genau einmal umgelegt', n[0], n)
      await pg.evaluate("closeSheet()")
      await pg.wait_for_timeout(300)
      # Kurzer Tipp: eine Aktion, nicht zwei
      await pg.evaluate("window.TIPPZAHL = 0; $('#bSet').addEventListener('click', () => TIPPZAHL++)")
      await finger('touchStart', x, y)
      await finger('touchEnd')
      await pg.wait_for_timeout(600)
      check('Kurzer Tipp löst genau eine Aktion aus', await pg.evaluate('TIPPZAHL') == 1, await pg.evaluate('TIPPZAHL'))
      check('Keine Programmfehler', not errs, errs[:3])
      await c.close()
    await b.close()
  print('Fehler:', fehler)
  sys.exit(1 if fehler else 0)


asyncio.run(main())
