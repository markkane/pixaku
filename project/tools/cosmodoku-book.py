"""Cosmodoku: die Kampagne als druckbares PDF (A4) erzeugen.
Aufruf (nach npm run build oder npm run release):  python3 tools/cosmodoku-book.py [ziel.pdf]
Lädt die gebaute App, setzt games/cosmodoku/book/book.js ein und druckt das Buch mit Chromium."""
import asyncio, os, sys
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'dist', 'cosmodoku-buch.pdf')

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await (await b.new_context(viewport={'width': 900, 'height': 1200})).new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + os.path.join(ROOT, 'dist', 'index.html'))
        await pg.wait_for_timeout(1200)
        await pg.add_script_tag(path=os.path.join(ROOT, 'games', 'cosmodoku', 'book', 'book.js'))
        n = await pg.evaluate('cosmodokuBookRender()')
        await pg.evaluate('document.fonts.ready')
        await pg.wait_for_timeout(800)
        await pg.pdf(path=OUT, prefer_css_page_size=True, print_background=True)
        await b.close()
        if errs:
            print('Fehler:', errs)
            sys.exit(1)
        print(f'{n} Seiten -> {OUT}')

asyncio.run(main())
