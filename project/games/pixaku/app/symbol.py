#!/usr/bin/env python3
"""Zeichnet das App-Symbol von Pixaku: ein kleines gelöstes Shikaku aus Buntglas in Bleifassung, von hinten durchleuchtet. Braucht Playwright.
Ergebnis in games/pixaku/app/: symbol-512.png, symbol-1024.png (ohne Durchsicht, für iOS), vordergrund-432.png (Android, Motiv im sicheren Kreis), grafik-1024x500.png (Titelbild im Store)."""
import asyncio, base64, io, os, random
from PIL import Image
from playwright.async_api import async_playwright

HIER = os.path.dirname(os.path.abspath(__file__))
SCHRIFT = os.path.join(HIER, '../../../node_modules/@fontsource/jost/files/jost-latin-700-normal.woff2')
SCHRIFT2 = os.path.join(HIER, '../../../node_modules/@fontsource/jost/files/jost-latin-500-normal.woff2')
FARBEN = {'r': ('#ff9a78', '#e4472f', '#9c2418'), 'g': ('#ffe08c', '#f0a529', '#b06a10'), 't': ('#86ecc8', '#1fa57f', '#0f6650'), 'p': ('#ff9dbc', '#d93d6d', '#8d1f44'), 'b': ('#90c8ff', '#2f7ed0', '#164a8c'), 'w': ('#fffdf4', '#ffefc0', '#f4cf86')}
# x, y, Breite, Höhe, Farbe im Raster 4 x 4, die helle Scheibe in der Mitte ist die, mit der es weitergeht
FENSTER = [(0, 0, 2, 1, 'r'), (2, 0, 2, 1, 'b'), (0, 1, 1, 3, 't'), (1, 1, 2, 2, 'w'), (3, 1, 1, 2, 'g'), (1, 3, 3, 1, 'p')]


def scheiben(x0, y0, c, rand=True, name='a'):
    z = random.Random(4)
    b = c * .075
    s = ''
    if rand:
        s += f'<rect x="{x0 - c * .16}" y="{y0 - c * .16}" width="{c * 4.32}" height="{c * 4.32}" rx="{c * .1}" fill="#10181a"/><rect x="{x0 - c * .12}" y="{y0 - c * .12}" width="{c * 4.24}" height="{c * 4.24}" rx="{c * .08}" fill="none" stroke="#8b9896" stroke-width="{c * .03}"/>'
    s += f'<rect x="{x0 - c * .05}" y="{y0 - c * .05}" width="{c * 4.1}" height="{c * 4.1}" fill="#2a3538"/>'
    s += f'<circle cx="{x0 + 2 * c}" cy="{y0 + 2 * c}" r="{c * 2.1}" fill="url(#schein)"/>'
    punkte = set()
    for i, (x, y, w, h, k) in enumerate(FENSTER):
        X, Y, B, H = x0 + x * c + b, y0 + y * c + b, w * c - 2 * b, h * c - 2 * b
        s += f'<clipPath id="{name}{i}"><rect x="{X}" y="{Y}" width="{B}" height="{H}" rx="{c * .035}"/></clipPath><g clip-path="url(#{name}{i})"><rect x="{X}" y="{Y}" width="{B}" height="{H}" fill="url(#{k})"/>'
        for _ in range(int(9 * w * h)):
            a, d, l = X + z.random() * B - c * .4, Y + z.random() * H, c * (.4 + z.random() * 1.1)
            hell = z.random() < .65
            s += f'<path d="M{a} {d}q{l * .3} {-c * .12 * z.random()} {l * .55} 0t{l * .5} {-c * .06}" fill="none" stroke="{"#fff" if hell else "#000"}" stroke-opacity="{.08 + z.random() * .12 if hell else .06}" stroke-width="{c * (.02 + z.random() * .07)}" stroke-linecap="round"/>'
        s += f'<path d="M{X} {Y}h{min(B, c * 1.25)}L{X} {Y + min(H, c * 1.05)}z" fill="#fff" fill-opacity=".2"/><rect x="{X}" y="{Y}" width="{B}" height="{H}" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="{c * .03}"/></g>'
        punkte |= {(x, y), (x + w, y), (x, y + h), (x + w, y + h)}
    for x, y in punkte:
        s += f'<circle cx="{x0 + x * c}" cy="{y0 + y * c}" r="{c * .115}" fill="url(#lot)"/>'
    # Die Zahl der hellen Scheibe: vier Felder
    s += f'<text x="{x0 + 2 * c}" y="{y0 + 2 * c + c * .43}" text-anchor="middle" font-family="P" font-weight="700" font-size="{c * 1.24}" fill="#231f14">4</text>'
    return s


def svg(w, h, innen, grund=True):
    d = ''.join(f'<radialGradient id="{k}" cx=".5" cy=".5" r=".85"><stop offset="0" stop-color="{a}"/><stop offset=".55" stop-color="{b}"/><stop offset="1" stop-color="{c}"/></radialGradient>' for k, (a, b, c) in FARBEN.items())
    d += '<radialGradient id="schein"><stop offset="0" stop-color="#fff3cf" stop-opacity=".9"/><stop offset=".5" stop-color="#d8c490" stop-opacity=".5"/><stop offset="1" stop-color="#d8c490" stop-opacity="0"/></radialGradient><radialGradient id="lot" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#dfe6e3"/><stop offset=".5" stop-color="#84908d"/><stop offset="1" stop-color="#3a4547"/></radialGradient><radialGradient id="bg" cx=".5" cy=".45" r=".8"><stop offset="0" stop-color="#3d4a4a"/><stop offset="1" stop-color="#12191b"/></radialGradient>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs>{d}</defs>' + (f'<rect width="{w}" height="{h}" fill="url(#bg)"/>' if grund else '') + innen + '</svg>'


async def main():
    b64 = lambda f: base64.b64encode(open(f, 'rb').read()).decode()
    text = '<text x="452" y="262" font-family="P" font-weight="700" font-size="150" letter-spacing="-4" fill="#fff6dc">Pixaku</text><text x="460" y="322" font-family="P" font-weight="500" font-size="38" fill="#ffd489">Shikaku trifft Pixel-Art</text>'
    bilder = {'symbol-1024.png': (1024, 1024, svg(1024, 1024, scheiben(104, 104, 204, False))), 'vordergrund-432.png': (432, 432, svg(432, 432, scheiben(120, 120, 48), False)), 'grafik-1024x500.png': (1024, 500, svg(1024, 500, scheiben(72, 88, 81) + text))}
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page()
        for n, (w, h, s) in bilder.items():
            await pg.set_viewport_size({'width': w, 'height': h})
            await pg.set_content(f'<style>@font-face{{font-family:P;font-weight:700;src:url(data:font/woff2;base64,{b64(SCHRIFT)})}}@font-face{{font-family:P;font-weight:500;src:url(data:font/woff2;base64,{b64(SCHRIFT2)})}}body{{margin:0}}svg{{display:block}}</style>{s}')
            await pg.evaluate('Promise.all([document.fonts.load("700 20px P"),document.fonts.load("500 20px P")])')
            im = Image.open(io.BytesIO(await pg.screenshot(omit_background=n.startswith('vorder'))))
            if not n.startswith('vorder'):
                im = im.convert('RGB')
            im.save(os.path.join(HIER, n), optimize=True)
            if n == 'symbol-1024.png':
                im.resize((512, 512), Image.LANCZOS).save(os.path.join(HIER, 'symbol-512.png'), optimize=True)
        await b.close()
asyncio.run(main())
