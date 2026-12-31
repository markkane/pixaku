#!/usr/bin/env python3
"""Zeichnet Symbol und Titelgrafik von Cosmodoku aus den Illustrationen des Spiels. Braucht Playwright und vorher python3 tools/build_app.py cosmodoku.
Ergebnis in games/cosmodoku/app/: symbol-512.png, symbol-1024.png (ohne Durchsicht, für iOS), vordergrund-432.png (durchsichtig, Motiv in der Mitte), grafik-1024x500.png."""
import asyncio, io, os
from PIL import Image
from playwright.async_api import async_playwright

HIER = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.join(HIER, '../../../dist/app-cosmodoku')
SATURN = 7
MARKEN = lambda b, h, r, l, s: ''.join(f'<path d="M{x} {y + dy * l}V{y}H{x + dx * l}" fill="none" stroke="#f0764a" stroke-width="{s}"/>' for x, y, dx, dy in ((r, r, 1, 1), (b - r, r, -1, 1), (r, h - r, 1, -1), (b - r, h - r, -1, -1)))


async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch()
        pg = await br.new_page()

        async def netz(r):
            f = os.path.join(WEB, r.request.url[18:] or 'index.html')
            await (r.fulfill(path=f) if os.path.exists(f) else r.fulfill(status=404))
        await pg.route('**/*', netz)
        await pg.goto('https://localhost/')
        await pg.evaluate("document.fonts.load('700 40px Oxanium')")

        async def bild(b, h, html, durch=False):
            await pg.set_viewport_size({'width': b, 'height': h})
            await pg.evaluate('h => { document.documentElement.style.background = document.body.style.background = "none"; document.body.innerHTML = h }', f'<div style="position:fixed;inset:0;overflow:hidden">{html}</div>')
            await pg.evaluate('Promise.all([...document.images].map(i => i.decode()))')
            await pg.wait_for_timeout(200)
            return Image.open(io.BytesIO(await pg.screenshot(omit_background=durch)))
        # Für das Symbol nur Himmel und Galaxie, der Saturn kommt groß in die Mitte
        szene = await pg.evaluate('([vb, n]) => { const A = COSMODOKU_ART.titel, alle = A.layers; A.layers = alle.slice(0, n); const u = cosmodokuArtUrl("titel", vb); A.layers = alle; return u }', ['150 30 760 760', SATURN])
        breit = await pg.evaluate('vb => cosmodokuArtUrl("titel", vb)', '10 104 1180 576')
        ebene, box = await pg.evaluate('n => { const l = COSMODOKU_ART.titel.layers[n]; return ["data:image/svg+xml;charset=utf-8," + encodeURIComponent(l[2]), l[1]] }', SATURN)
        svg = lambda b, h, i: f'<svg style="position:absolute;inset:0" width="{b}" height="{h}">{i}</svg>'
        s = await bild(1024, 1024, f'<img src="{szene}" style="width:1024px;height:1024px"><img src="{ebene}" style="position:absolute;left:-26px;top:-26px;width:1076px">' + svg(1024, 1024, MARKEN(1024, 1024, 92, 170, 28)))
        s.convert('RGB').save(os.path.join(HIER, 'symbol-1024.png'), optimize=True)
        s.resize((512, 512), Image.LANCZOS).convert('RGB').save(os.path.join(HIER, 'symbol-512.png'), optimize=True)
        g = 348
        v = await bild(432, 432, f'<img src="{ebene}" style="position:absolute;left:{216 - g / 2}px;top:{216 - g / 2}px;width:{g}px">', True)
        v.save(os.path.join(HIER, 'vordergrund-432.png'), optimize=True)
        t = await bild(1024, 500, f'<img src="{breit}" style="width:1024px;height:500px;object-fit:cover"><div style="position:absolute;left:0;top:0;width:560px;height:500px;background:linear-gradient(90deg,rgba(8,12,38,.86),rgba(8,12,38,.62) 60%,rgba(8,12,38,0))"></div>'
                       '<div style="position:absolute;left:64px;top:176px;color:#fff;font:700 88px/1 Oxanium;letter-spacing:-.015em">Cosmodoku</div><div style="position:absolute;left:68px;top:280px;color:#f0c060;font:500 27px/1.2 Oxanium">Logikrätsel zwischen den Sternen</div>' + svg(1024, 500, MARKEN(1024, 500, 28, 44, 5)))
        t.convert('RGB').save(os.path.join(HIER, 'grafik-1024x500.png'), optimize=True)
        await br.close()
asyncio.run(main())
