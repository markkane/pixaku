#!/usr/bin/env python3
"""Zeichnet Symbol und Titelgrafik von Pias Quest mit den Klötzen und Figuren aus dem Spiel. Braucht Playwright und vorher python3 tools/build_app.py quest.
Ergebnis in games/quest/app/: symbol-512.png, symbol-1024.png (ohne Durchsicht, für iOS), vordergrund-432.png (durchsichtig, Motiv in der Mitte), grafik-1024x500.png."""
import asyncio, base64, io, os
from PIL import Image
from playwright.async_api import async_playwright
from welten import HIER, JS, WEB

SZENE = r"""
() => {
  const T = THREE, G = LAB.geo, r = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
  r.outputEncoding = T.sRGBEncoding; r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.setPixelRatio(2)
  window.__figur = (g, block, fov, ty) => {
    LAB.mats.clear(); r.setSize(g, g)
    const S = new T.Scene(), c = new T.PerspectiveCamera(fov, 1, 1, 50); c.position.set(0, 3.1, 9); c.lookAt(0, ty, 0)
    S.add(new T.HemisphereLight(0xffffff, lc('#c8a8e0'), .52)); const s = new T.DirectionalLight(lc('#fff2dc'), .8); s.position.set(-4, 9, 6); s.castShadow = true; const q = s.shadow.camera; q.left = q.bottom = -3; q.right = q.top = 3; s.shadow.mapSize.set(2048, 2048); s.shadow.radius = 4; s.shadow.normalBias = .02; S.add(s)
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const x = cv.getContext('2d'); x.scale(8, 8); labBallPaint(x, 'klassik', '#ff4f8b'); const tx = new T.CanvasTexture(cv); tx.encoding = T.sRGBEncoding
    const b = new T.Mesh(new T.SphereGeometry(.92, 96, 64), new T.MeshStandardMaterial({ map: tx, roughness: .28, metalness: .05, emissive: lc('#ffffff'), emissiveMap: tx, emissiveIntensity: .14 })); b.rotation.set(.12, -1.2, .16); b.castShadow = true; S.add(b)
    const h = labHat('krone', false); h.position.set(0, .87, -.03); h.scale.setScalar(1.95); h.rotation.x = .12; S.add(h)
    const f = document.createElement('canvas'); f.width = f.height = 512; const fx = f.getContext('2d'); fx.scale(4, 4); fx.drawImage(labFaceTex('laecheln').image, 0, 0); const gt = new T.CanvasTexture(f); gt.encoding = T.sRGBEncoding; const m = new T.Sprite(new T.SpriteMaterial({ map: gt, transparent: true, depthTest: false })); m.position.set(0, .16, .95); m.scale.set(1.5, 1.5, 1); S.add(m)
    if (block) { const k = new T.Mesh(G.box, labMat('#ffd23f')); k.scale.set(2.7, 2.7, 2.7); k.position.y = -.92 - 1.35; k.rotation.y = Math.PI / 4; k.receiveShadow = true; S.add(k) }
    r.render(S, c); return r.domElement.toDataURL('image/png').split(',')[1]
  }
}
"""


def himmel(b, h, oben, unten):
    im = Image.new('RGB', (1, h))
    for y in range(h):
        k = y / (h - 1)
        im.putpixel((0, y), tuple(round(a + (z - a) * k) for a, z in zip(oben, unten)))
    return im.resize((b, h))


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page()

        async def netz(r):
            f = os.path.join(WEB, r.request.url[18:] or 'index.html')
            await (r.fulfill(path=f) if os.path.exists(f) else r.fulfill(status=404))
        await pg.route('**/*', netz)
        await pg.goto('https://localhost/')
        await pg.evaluate('Shell3D.load().then(lab3Init)')
        await pg.evaluate(JS)
        await pg.evaluate(SZENE)
        bild = lambda s: Image.open(io.BytesIO(base64.b64decode(s))).convert('RGBA')
        aus = lambda n: os.path.join(HIER, n + '.png')
        voll = himmel(1024, 1024, (62, 166, 240), (214, 240, 255)).convert('RGBA')
        voll.alpha_composite(bild(await pg.evaluate('__figur(1024,true,19,.1)')).resize((1024, 1024), Image.LANCZOS))
        voll.convert('RGB').save(aus('symbol-1024'), optimize=True)
        voll.resize((512, 512), Image.LANCZOS).convert('RGB').save(aus('symbol-512'), optimize=True)
        bild(await pg.evaluate('__figur(432,false,26.5,.17)')).resize((432, 432), Image.LANCZOS).save(aus('vordergrund-432'), optimize=True)
        g = himmel(1024, 500, (62, 166, 240), (255, 232, 170)).convert('RGBA')
        for w, gr, x, y in ((3, 260, 822, 268), (7, 190, 470, 6), (1, 580, 452, -40)):
            i = bild(await pg.evaluate(f'__insel({w})'))
            g.alpha_composite(i.resize((gr, round(gr * i.height / i.width)), Image.LANCZOS), (x, y))
        pia = bild(await pg.evaluate('__figur(432,false,26.5,.17)')).resize((150, 150), Image.LANCZOS)
        g.alpha_composite(pia, (556, 196))
        puffer = io.BytesIO()
        g.save(puffer, 'PNG')
        await pg.set_viewport_size({'width': 1024, 'height': 500})
        await pg.evaluate("""async s => { await document.fonts.load("800 40px Grandstander"); document.body.innerHTML = `<div style="position:fixed;inset:0;z-index:999;background:url(data:image/png;base64,${s})"><div style="position:absolute;left:48px;top:128px;font:800 138px/.9 Grandstander;letter-spacing:-.035em;-webkit-text-stroke:15px #2a1746;paint-order:stroke fill;text-shadow:0 5px 0 #2a1746,0 10px 0 #2a1746,0 15px 0 #2a1746"><div style="color:#ff6fa6">Pias</div><div style="color:#ffd23f">Quest</div></div></div>`; await new Promise(r => setTimeout(r, 300)) }""", base64.b64encode(puffer.getvalue()).decode())
        await pg.screenshot(path=aus('grafik-1024x500'))
        Image.open(aus('grafik-1024x500')).convert('RGB').save(aus('grafik-1024x500'), optimize=True)
        await b.close()
asyncio.run(main())
