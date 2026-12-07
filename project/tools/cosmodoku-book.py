"""Cosmodoku: die Kampagne als druckbares PDF (A4) erzeugen.
Aufruf (nach npm run build oder npm run release):  python3 tools/cosmodoku-book.py [ziel.pdf]
Lädt die gebaute App, setzt games/cosmodoku/book/book.js ein und druckt das Buch mit Chromium."""
import asyncio, base64, os, re, sys
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = os.path.join(ROOT, 'games', 'cosmodoku', 'book', 'fonts')
NAMES = {'oxanium': 'Oxanium', 'ibm-plex-mono': 'IBM Plex Mono', 'figtree': 'Figtree'}

def font_css():
    # Schriften des Buchs (SIL Open Font License, siehe fonts/LICENSE-*) als eingebettete @font-face-Regeln
    css = ''
    for f in sorted(os.listdir(FONTS)):
        m = re.match(r'(.+)-latin-(\d+)-(normal|italic)\.woff2$', f)
        if not m:
            continue
        data = base64.b64encode(open(os.path.join(FONTS, f), 'rb').read()).decode()
        css += "@font-face{font-family:'%s';font-weight:%s;font-style:%s;src:url(data:font/woff2;base64,%s) format('woff2')}\n" % (NAMES[m.group(1)], m.group(2), m.group(3), data)
    return css
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'dist', 'cosmodoku-buch.pdf')

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await (await b.new_context(viewport={'width': 900, 'height': 1200})).new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e) + ' ' + (e.stack or '')[:600]))
        await pg.goto('file://' + os.path.join(ROOT, 'dist', 'index.html'))
        await pg.wait_for_timeout(1200)
        await pg.add_script_tag(path=os.path.join(ROOT, 'games', 'cosmodoku', 'book', 'book.js'))
        await pg.add_style_tag(content=font_css())
        n = await pg.evaluate('cosmodokuBookRender()')
        await pg.evaluate('document.fonts.ready')
        await pg.wait_for_timeout(800)
        await pg.pdf(path=OUT, prefer_css_page_size=True, print_background=True)
        await b.close()
        if errs:
            # Fehler im Buch selbst bricht schon evaluate ab; hier landen nur Meldungen der App im Hintergrund
            print('Hinweis, Meldungen der App:', errs)
        print(f'{n} Seiten -> {OUT}')

asyncio.run(main())
