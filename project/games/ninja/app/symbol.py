#!/usr/bin/env python3
"""Zeichnet Symbol und Titelgrafik von Ninja Gewinner mit der Figur aus dem Spiel. Braucht Playwright und vorher python3 tools/build_app.py ninja.
Ergebnis in games/ninja/app/: symbol-512.png, symbol-1024.png (ohne Durchsicht, für iOS), vordergrund-432.png (durchsichtig, Motiv in der Mitte), grafik-1024x500.png."""
import asyncio, base64, os
from playwright.async_api import async_playwright

HIER = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.join(HIER, '../../../dist/app-ninja')
MALEN = """async ([B, H, art]) => {
  await document.fonts.load("800 40px 'Saira Extra Condensed'")
  const cv = document.createElement('canvas'); cv.width = B; cv.height = H
  const c = cv.getContext('2d'), L = Object.assign({}, NINJA_LOOK0), TAU = Math.PI * 2
  ninjaNB.M = ninjaNB.LICHT.studio[0]
  const strahl = (x0, y0, x1, y1, b, f) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, f + ',.85)'); g.addColorStop(1, f + ',.1)'); c.fillStyle = g; const l = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / l, ny = (x1 - x0) / l; c.beginPath(); c.moveTo(x0 + nx * b * .12, y0 + ny * b * .12); c.lineTo(x1 + nx * b, y1 + ny * b); c.lineTo(x1 - nx * b, y1 - ny * b); c.lineTo(x0 - nx * b * .12, y0 - ny * b * .12); c.fill() }
  /* Büste in Kampfhaltung: u Bildpunkte je Meter, der Kopf sitzt bei x, y */
  const figur = (x, y, u, J) => { const F = { mode: 'pick', x: 0, y: 0, vx: 1, freeze: 0, C: { plat: [], bars: [], zones: [], }, }; for (let i = 0; i < 90; i++) { c.save(); c.beginPath(); c.rect(0, 0, 0, 0); c.clip(); ninjaFigur.zeichnen(c, u, v => x + (v - J.head[0]) * u, v => y - (v - J.head[1]) * u, J, i * .03, 5, L, F); c.restore() } ninjaFigur.zeichnen(c, u, v => x + (v - J.head[0]) * u, v => y - (v - J.head[1]) * u, J, 2.7, 5, L, F) }
  const wacht = { hip: [0, .88], sh: [.05, 1.43], head: [.12, 1.665], fl: [.3, 0], fr: [-.27, 0], hl: [.5, 1.36], hr: [.36, 1.12], }
  const nacht = () => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a1048'); g.addColorStop(.6, '#5a2ba0'); g.addColorStop(1, '#8a3ab0'); c.fillStyle = g; c.fillRect(0, 0, B, H) }
  /* Nur der Kopf mit wehendem Stirnband: u Bildpunkte je Meter, beide Enden des Bandes sind eigens gezeichnet, damit sie kurz bleiben */
  const kopf = (x, y, u) => {
    const ende = (pts, f, licht) => { c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(x + a * u, y + b * u) : c.moveTo(x + a * u, y + b * u))); c.closePath(); c.lineJoin = 'round'; c.lineWidth = u * .068; c.strokeStyle = '#060a1a'; c.stroke(); c.fillStyle = f; c.fill(); if (licht) { c.beginPath(); c.moveTo(x + pts[0][0] * u, y + (pts[0][1] + .028) * u); c.lineTo(x + pts[1][0] * u, y + (pts[1][1] + .028) * u); c.lineWidth = u * .02; c.strokeStyle = '#ff9a9a'; c.stroke() } }
    ende([[-.17, -.05], [-.5, .1], [-.43, .17], [-.47, .27], [-.17, .06]], '#a8152c')
    ende([[-.15, -.13], [-.4, -.24], [-.62, -.19], [-.53, -.1], [-.58, .0], [-.36, -.06], [-.15, .02]], '#ff2a4a', true)
    const oval = d => { c.beginPath(); c.ellipse(x, y, u * (.205 + d), u * (.217 + d), 0, 0, TAU) }
    c.fillStyle = '#060a1a'; oval(.034); c.fill()
    c.save(); oval(0); c.clip()
    c.fillStyle = '#b8e4fb'; c.fillRect(x - u, y - u, 2 * u, 2 * u)
    c.fillStyle = '#fff8ee'; c.beginPath(); c.ellipse(x + u * .022, y + u * .02, u * .205, u * .217, 0, 0, TAU); c.fill()
    const g = c.createLinearGradient(x - u * .2, 0, x + u * .2, 0); g.addColorStop(0, '#ff2a4a'); g.addColorStop(.6, '#ff2a4a'); g.addColorStop(1, '#ff6a72'); c.fillStyle = g
    c.beginPath(); c.moveTo(x - u * .22, y - u * .13); c.quadraticCurveTo(x, y - u * .1, x + u * .22, y - u * .135); c.lineTo(x + u * .22, y - u * .035); c.quadraticCurveTo(x, y, x - u * .22, y - u * .03); c.fill(); c.restore()
    c.fillStyle = '#060a1a'; for (const a of [.065, .155]) { c.beginPath(); c.ellipse(x + a * u, y + u * .055, u * .02, u * .036, 0, 0, TAU); c.fill() }
    c.beginPath(); c.ellipse(x - u * .19, y - u * .07, u * .074, u * .084, .2, 0, TAU); c.fill(); c.fillStyle = '#ff2a4a'; c.beginPath(); c.ellipse(x - u * .19, y - u * .07, u * .05, u * .06, .2, 0, TAU); c.fill()
  }
  if (art === 'symbol') { const k = B / 512; nacht(); strahl(420 * k, -40 * k, 250 * k, 600 * k, 230 * k, 'rgba(255,214,120'); kopf(312 * k, 268 * k, 590 * k) }
  else if (art === 'vorn') { const k = B / 432; kopf(268 * k, 216 * k, 300 * k)
  } else {
    nacht(); strahl(760, -30, 690, 470, 190, 'rgba(255,214,120'); strahl(1010, -20, 420, 420, 90, 'rgba(255,80,140')
    c.fillStyle = '#7a52cc'; c.beginPath(); c.moveTo(0, 400); c.lineTo(930, 400); c.lineTo(985, 436); c.lineTo(0, 436); c.fill()
    c.fillStyle = '#ffc23d'; c.beginPath(); c.moveTo(0, 436); c.lineTo(985, 436); c.lineTo(962, 500); c.lineTo(0, 500); c.fill()
    c.fillStyle = 'rgba(20,8,60,.55)'; c.beginPath(); c.ellipse(674, 422, 130, 10, 0, 0, TAU); c.fill()
    figur(728, 420 - 1.665 * 205, 205, { ...wacht, hl: [.43, 1.2], hr: [.31, 1.06], })
    c.save(); c.transform(1, 0, -.19, 1, 0, 0); c.font = "800 190px 'Saira Extra Condensed'"; c.fillStyle = '#fff'; c.fillText('NINJA', 82, 208); c.font = "800 136px 'Saira Extra Condensed'"; c.fillStyle = '#ffc23d'; c.fillText('GEWINNER', 108, 326); c.restore()
  }
  return cv.toDataURL('image/png').split(',')[1]
}"""


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page()

        async def netz(r):
            f = os.path.join(WEB, r.request.url[18:] or 'index.html')
            await (r.fulfill(path=f) if os.path.exists(f) else r.fulfill(status=404))
        await pg.route('**/*', netz)
        await pg.goto('https://localhost/')
        await pg.wait_for_timeout(600)
        for name, w, h, art in (('symbol-512', 512, 512, 'symbol'), ('symbol-1024', 1024, 1024, 'symbol'), ('vordergrund-432', 432, 432, 'vorn'), ('grafik-1024x500', 1024, 500, 'grafik')):
            ziel = os.path.join(HIER, name + '.png')
            open(ziel, 'wb').write(base64.b64decode(await pg.evaluate(MALEN, [w, h, art])))
            if art != 'vorn':
                from PIL import Image
                Image.open(ziel).convert('RGB').save(ziel, optimize=True)
        await b.close()
asyncio.run(main())
