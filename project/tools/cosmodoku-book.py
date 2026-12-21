"""Cosmodoku: die Kampagne als druckbares PDF (A4) erzeugen.
Aufruf (nach npm run build oder npm run release):  python3 tools/cosmodoku-book.py [ziel.pdf] [--split=paare|links] [--beschnitt=2]
Lädt die gebaute App, setzt games/cosmodoku/book/book.js ein und druckt das Buch mit Chromium.
--split erzeugt die Druckfassung mit getrennten Schwarz-Weiß- und Farbseiten: Jeder Auftrag hat eine Textseite in Grau
(Logbuch, Aussagen, Regeln, Bericht) und eine Farbseite (Plan, Figuren, Felder, Notizraster). „links“ legt die Textseite
immer nach links. „paare“ wechselt von Auftrag zu Auftrag, sodass die Farbseiten paarweise auf denselben Blättern liegen;
das spart auch bei Druckereien, die nach Blättern rechnen. Welche Seiten Farbe brauchen, zählt tools/cosmodoku-farbseiten.py.
--beschnitt=2 legt rundum 2 mm Beschnitt an (Seite 214 × 301 mm) für randlosen Druck: Jede Seite liegt mittig, ihr Hintergrund
läuft bis in den Beschnitt weiter. Die Druckerei schneidet danach auf A4 zurück, der Inhalt hält überall mindestens 11 mm Abstand."""
import asyncio, base64, os, re, shutil, subprocess, sys, tempfile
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
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
SPLIT = next((a.split('=', 1)[1] for a in sys.argv[1:] if a.startswith('--split=')), '')
BLEED = float(next((a.split('=', 1)[1] for a in sys.argv[1:] if a.startswith('--beschnitt=')), '0'))
OUT = ARGS[0] if ARGS else os.path.join(ROOT, 'dist', 'cosmodoku-buch' + ('-split' if SPLIT else '') + ('-beschnitt' if BLEED else '') + '.pdf')

# Beschnitt: Jede Buchseite kommt in einen größeren Rahmen, der Hintergrundfarbe und -muster der Seite übernimmt
BLEED_JS = '''mm => {
  for (const p of document.querySelectorAll('.cosmodokuBook .bkPage')) {
    const cs = getComputedStyle(p), w = document.createElement('div')
    w.className = 'bkBleed'
    w.style.cssText = `width:${210 + 2 * mm}mm;height:${297 + 2 * mm}mm;padding:${mm}mm;box-sizing:border-box;overflow:hidden;page-break-after:always;` +
      `background-color:${cs.backgroundColor};background-image:${cs.backgroundImage};background-size:${cs.backgroundSize};background-position:${mm}mm ${mm}mm`
    p.parentNode.insertBefore(w, p)
    w.appendChild(p)
    p.style.pageBreakAfter = 'auto'
  }
  const st = document.createElement('style')
  st.textContent = `@page{size:${210 + 2 * mm}mm ${297 + 2 * mm}mm;margin:0}`
  document.head.appendChild(st)
}'''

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
        n = await pg.evaluate('o => cosmodokuBookRender(o)', {'split': SPLIT} if SPLIT else {})
        await pg.evaluate('document.fonts.ready')
        await pg.evaluate('cosmodokuBookFit()')
        await pg.wait_for_timeout(800)
        if BLEED:
            await pg.evaluate(BLEED_JS, BLEED)
            await pg.wait_for_timeout(300)
        await pg.pdf(path=OUT, prefer_css_page_size=True, print_background=True)
        bw = await pg.evaluate("[...document.querySelectorAll('.bkPage')].map((p,i)=>p.dataset.farbe==='sw'?i:-1).filter(i=>i>=0)") if SPLIT else []
        await b.close()
        if errs:
            # Fehler im Buch selbst bricht schon evaluate ab; hier landen nur Meldungen der App im Hintergrund
            print('Hinweis, Meldungen der App:', errs)
        print(f'{n} Seiten -> {OUT}')
        if bw:
            gray(OUT, bw)
        if BLEED:
            boxes(OUT, BLEED)

def boxes(path, mm):
    """Setzt die Seitengröße exakt auf A4 plus Beschnitt (Chromium rundet auf ganze Pixel) und trägt Beschnitt- und Endformat
    als BleedBox und TrimBox ein, damit die Prüfung der Druckerei das Endformat A4 erkennt."""
    try:
        from pypdf import PdfReader, PdfWriter
        from pypdf.generic import RectangleObject
    except ImportError:
        print('Hinweis: pypdf fehlt, Seitengröße bleibt gerundet'); return
    pt = lambda x: x / 25.4 * 72
    W, H, b = pt(210 + 2 * mm), pt(297 + 2 * mm), pt(mm)
    r = PdfReader(path); w = PdfWriter(clone_from=r)
    for pg in w.pages:
        top = float(pg.mediabox.top)
        full = RectangleObject([0, top - H, W, top])
        pg.mediabox = full; pg.cropbox = full; pg.bleedbox = full
        pg.trimbox = RectangleObject([b, top - H + b, W - b, top - b])
    tmp = path + '.tmp'
    with open(tmp, 'wb') as f:
        w.write(f)
    os.replace(tmp, path)
    print(f'Seitengröße {210 + 2 * mm:g} × {297 + 2 * mm:g} mm, Endformat A4 als TrimBox')

def gray(path, bw):
    """Legt die Schwarz-Weiß-Seiten zusätzlich im Farbraum DeviceGray ab. Chromium schreibt auch Grau als RGB mit drei gleichen Werten;
    manche Druckereien prüfen aber nur den Farbraum. Braucht Ghostscript (gs) und pypdf, sonst bleibt die Datei, wie sie ist."""
    try:
        from pypdf import PdfReader, PdfWriter
    except ImportError:
        print('Hinweis: pypdf fehlt (pip install pypdf), Graustufen-Farbraum übersprungen'); return
    if not shutil.which('gs'):
        print('Hinweis: Ghostscript fehlt, Graustufen-Farbraum übersprungen'); return
    with tempfile.TemporaryDirectory() as d:
        g = os.path.join(d, 'grau.pdf')
        subprocess.run(['gs', '-q', '-dNOPAUSE', '-dBATCH', '-dSAFER', '-sDEVICE=pdfwrite', '-sColorConversionStrategy=Gray',
                        '-dProcessColorModel=/DeviceGray', '-dCompatibilityLevel=1.6', '-o', g, path], check=True)
        a, b, w = PdfReader(path), PdfReader(g), PdfWriter()
        keep = set(bw)
        for i in range(len(a.pages)):
            w.add_page(b.pages[i] if i in keep else a.pages[i])
        out = path + '.tmp'
        with open(out, 'wb') as f:
            w.write(f)
        os.replace(out, path)
    print(f'{len(bw)} Schwarz-Weiß-Seiten im Farbraum DeviceGray')

asyncio.run(main())
