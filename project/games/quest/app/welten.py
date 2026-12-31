#!/usr/bin/env python3
"""Baut die Bilder für den Look von Pias Quest: je Welt eine schwebende Insel und dazu Pia mit allen Mustern und Kopfbedeckungen.
Gezeichnet wird mit den Klötzen, Figuren und Farben aus dem Spiel (labProp, labHat, LTH), nur Aufbau, Kamera und Licht stehen hier.
Vorher python3 tools/build_app.py quest. Ergebnis: games/quest/app/welten.js, wird von look.js eingebunden. Aufruf mit Ordner als Angabe legt zusätzlich PNG-Bilder zum Ansehen ab."""
import asyncio, base64, io, json, os, sys
from PIL import Image
from playwright.async_api import async_playwright

HIER = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.join(HIER, '../../../dist/app-quest')
BREIT, HOCH, SKALA = 700, 720, 2
JS = r"""
() => {
  const T = THREE, G = LAB.geo
  const PFAD = [[4, 6, 0], [4, 5, 0], [3, 5, 0], [2, 5, 0], [1, 5, 0], [1, 4, .5], [1, 3, 1], [2, 3, 1], [3, 3, 1], [4, 3, 1], [5, 3, 1], [5, 2, 1.5], [5, 1, 2], [4, 1, 2], [3, 1, 2]]
  const TOR = [2, 1, 2]
  const hoehe = (x, z) => { const p = PFAD.concat([TOR]).find(q => q[0] === x && q[1] === z); if (p) return p[2]; if (z <= 1) return 2; if (z === 2 || z === 3) return x === 0 && z === 3 ? .5 : 1; if (z === 4 && x === 0) return .5; return 0 }
  const ecke = (x, z) => (x === 0 && z === 0) || (x === 6 && z === 0) || (x === 0 && z === 6)
  const X = x => x - 3, Z = z => z - 3
  const cam = new T.PerspectiveCamera(21.4, %B% / %H%, 1, 100)
  const blick = new T.Vector3(0, .5, 0)
  cam.position.set(16, 17.2, 16).add(blick); cam.lookAt(blick); cam.updateMatrixWorld()
  const r = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
  r.setSize(%B%, %H%); r.setPixelRatio(%S%); r.setClearColor(0, 0); r.outputEncoding = T.sRGBEncoding; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap
  const stein = (S, geo, farbe, sx, sy, sz, x, y, z, ry, o) => { const m = new T.Mesh(G[geo], labMat(farbe, o)); m.scale.set(sx, sy, sz); m.position.set(x, y, z); if (ry) m.rotation.y = ry; m.castShadow = m.receiveShadow = true; S.add(m); return m }
  const ton = (f, d) => '#' + new T.Color(f).offsetHSL(0, 0, d).getHexString()
  const OBEN = ['#3c8a5a', '#e6bf45', '#9ccc68', '#c2b3a2', '#c9b183', '#8fbf62', '#8c8ca4', '#eefaff', '#a39488', '#7a6a60', '#5f8f56', '#a05a44', '#7460b8']
  const ERDE = ['#4a3a34', '#a8743a', '#8a5f3c', '#6f6480', '#6a4c3a', '#7a6a58', '#4d4a62', '#86bfe6', '#6c5a52', '#4a3c38', '#4a4432', '#5a342c', '#3f2f74']
  /* Hohe Dinge hinten, je Welt passend */
  function gross(S, w, x, z, y, rng, nr) {
    const th = LTH[w], dark = th.amb < .25, B = (...a) => stein(S, ...a), a = rng
    if (th.ws === 'tree') { const g = ton(w ? '#4f8a4a' : '#2f7a56', (a() - .5) * .06); B('cyl', '#5a3d28', .2, .5, .2, x, y + .25, z); B('cone', g, 1.05, .9, 1.05, x, y + .85, z, a() * 3); B('cone', ton(g, .05), .8, .8, .8, x, y + 1.35, z, a() * 3); B('cone', ton(g, .1), .5, .6, .5, x, y + 1.85, z, a() * 3) }
    else if (th.ws === 'wheat') for (let k = 0; k < 9; k++) { const q = [x + (k % 3 - 1) * .3, z + ((k / 3 | 0) - 1) * .3]; B('box', '#c9962a', .07, .6 + a() * .2, .07, q[0], y + .32, q[1]); B('cone', k % 2 ? '#ffd95a' : '#f2c23c', .22, .5, .22, q[0], y + .85 + a() * .12, q[1], a() * 3) }
    else if (th.ws === 'house') { const f = ['#f0d2a8', '#e8b48c', '#d8c8e8', '#f2dcb8'][a() * 4 | 0], d = ['#d0503e', '#3f7fc0', '#7a56b0', '#c8743a'][a() * 4 | 0]; B('box', f, .86, 1.15, .86, x, y + .57, z); B('pyr', d, .8, .7, .8, x, y + 1.5, z); for (const [i, j] of [[.44, 0], [0, .44]]) for (const v of [.42, .85]) B('box', '#ffe39a', i ? .04 : .22, .24, i ? .22 : .04, x + i, y + v, z + j, 0, { emissive: '#ffb347', emissiveIntensity: .8 }) }
    else if (th.ws === 'ice') { for (let k = 0; k < 4; k++) { const m = B('oct', k % 2 ? '#d8f2ff' : '#9fd8f8', .42, 1 + a() * .9, .42, x + (a() - .5) * .5, y + .4, z + (a() - .5) * .5, a() * 3, { emissive: '#4aa8e8', emissiveIntensity: .18 }); m.rotation.z = (a() - .5) * .4 } }
    else if (th.ws === 'rock') { B('dod', ton(th.wall, .02), 1.05, 1.1, 1, x, y + .4, z, a() * 3); B('dod', ton(th.wall, .07), .7, .8, .66, x + .05, y + 1, z - .04, a() * 3); if (w === 8) B('dod', '#ffffff', .5, .34, .46, x + .06, y + 1.36, z - .04, a() * 3) }
    else if (th.zinnen) { const f = ton(th.wall, w === 12 ? .08 : .04); B('box', f, .96, 1, .96, x, y + .5, z); B('box', ton(f, .03), .9, .6, .9, x, y + 1.3, z); for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B('box', ton(f, .06), .32, .3, .32, x + i * .31, y + 1.74, z + j * .31); B('box', '#ffe39a', .04, .32, .16, x + .48, y + .9, z, 0, { emissive: '#ffb347', emissiveIntensity: 1 }); B('box', '#ffe39a', .16, .32, .04, x, y + .9, z + .48, 0, { emissive: '#ffb347', emissiveIntensity: 1 }) }
    else if (w === 2) {
      if (nr % 2) { B('box', '#c8503c', .94, 1, .9, x, y + .5, z); B('pyr', '#7a4a34', .84, .7, .84, x, y + 1.34, z); B('box', '#fff3dc', .04, .6, .44, x + .47, y + .32, z); B('box', '#fff3dc', .44, .6, .04, x, y + .32, z + .45); B('box', '#a83c2c', .05, .48, .32, x + .475, y + .3, z); B('box', '#a83c2c', .32, .48, .05, x, y + .3, z + .455) }
      else { B('cyl', '#6b4a32', .2, .7, .2, x, y + .35, z); B('dod', '#4fa04a', 1, .95, 1, x, y + 1.05, z, a() * 3); B('dod', '#66b858', .66, .6, .66, x - .1, y + 1.42, z + .1, a() * 3) }
    }
    else { B('box', '#a67a48', .8, .7, .8, x, y + .35, z, .1); B('box', '#b98c56', .6, .52, .6, x - .04, y + .96, z + .02, .5); B('box', '#8a6236', .84, .07, .84, x, y + .7, z, .1); if (w === 11) { B('cyl', '#55402e', .07, 1.6, .07, x, y + 1.7, z); B('box', '#d0303a', .5, .4, .04, x + .26, y + 2.2, z) } }
  }
  const insel = w => {
    LAB.anim = []; LAB.mats.clear()
    const th = LTH[w], rng = mulberry32(900 + w * 31), S = new T.Scene(), dark = th.amb < .25
    S.add(new T.HemisphereLight(lc(dark ? '#a9b4ff' : '#ffffff'), lc(dark ? '#5a4a8a' : '#b8a8d8'), dark ? .42 : .5))
    /* Licht von oben links, wie bei allen Klötzen und Knöpfen der App */
    const sonne = new T.DirectionalLight(lc(dark ? '#d4d8ff' : '#fff2d8'), dark ? .62 : .82); sonne.position.set(-5.5, 13, 7); sonne.castShadow = true; const q = sonne.shadow.camera; q.left = q.bottom = -7; q.right = q.top = 7; q.near = 1; q.far = 30; sonne.shadow.mapSize.set(4096, 4096); sonne.shadow.bias = -.0006; sonne.shadow.normalBias = .03; sonne.shadow.radius = 3; S.add(sonne)
    const pfad = new Map(PFAD.map((p, i) => [p[0] + ',' + p[1], i]))
    for (let z = 0; z < 7; z++) for (let x = 0; x < 7; x++) {
      if (ecke(x, z)) continue
      const h = hoehe(x, z), i = pfad.get(x + ',' + z), rand = Math.max(Math.abs(x - 3), Math.abs(z - 3)), tief = 1.1 + (3 - rand) * .55 + rng() * .5
      const f = ton(OBEN[w], ((x + z) % 2 ? .012 : -.012) + (rng() - .5) * .015)
      stein(S, 'box', f, 1, .42, 1, X(x), h - .21, Z(z))
      for (let y = h - .42; y > -tief;) { const s = Math.min(.8, y + tief); stein(S, 'box', ton(ERDE[w], (rng() - .5) * .05 - (h - y) * .012), .99, Math.max(.3, s), .99, X(x), y - Math.max(.3, s) / 2, Z(z)); y -= s + .001; if (s < .05) break }
      if (i !== undefined) { stein(S, 'tile', th.floor[i % 2], .94, .1, .94, X(x), h + .05, Z(z)).userData.weg = 1; continue }
      if (x === TOR[0] && z === TOR[1]) {
        const wf = th.ws === 'tree' ? '#7a5638' : ton(th.wall, .08), y = h
        stein(S, 'tile', th.floor[1], .94, .1, .94, X(x), h + .05, Z(z))
        /* Tor am Ende der Welt, geöffnet zum Weg */
        for (const k of [-1, 1]) stein(S, 'box', wf, .3, 1.5, .3, X(x), y + .75, Z(z) + k * .42)
        stein(S, 'box', wf, .4, .34, 1.3, X(x), y + 1.62, Z(z)); stein(S, 'box', '#5a3a26', .1, 1.4, .6, X(x) - .06, y + .7, Z(z))
        const gold = { emissive: '#ffb020', emissiveIntensity: .35 }; stein(S, 'box', '#ffd84d', .06, .14, .44, X(x) + .22, y + 1.6, Z(z), 0, gold); for (const k of [-1, 0, 1]) stein(S, 'cone', '#ffd84d', .12, .22, .12, X(x) + .22, y + 1.76, Z(z) + k * .15, 0, gold)
        continue
      }
      const hinten = x + z, y = h
      /* Hohes steht nur ganz hinten, sonst verdeckt es den Weg */
      if (z === 0 || (x === 0 && z < 5 && z !== 3)) gross(S, w, X(x), Z(z), y, rng, x)
      else if (rng() < .72) deko(S, w, x, z, y, rng)
    }
    for (const a of LAB.anim) if (a.k === 'halo') a.o.scale.setScalar(a.s * .9)
    return S
  }
  function deko(S, w, x, z, y, rng) {
    const th = LTH[w], liste = { 5: ['busch', 'wache', 'heu', 'busch', 'banner'], 6: ['ruestung', 'fackel', 'kerze', 'banner'], 12: ['kristall', 'kerze', 'kristall'], 2: ['heu', 'huhn', 'kuerbis', 'huhn', 'busch', 'sack'], 1: ['heu', 'kuerbis', 'busch', 'scheuche'], 4: ['kiste', 'fass', 'boot', 'netz', 'laterne', 'moewe'], 3: ['stand', 'pflanze', 'katze', 'laterne', 'fass'] }[w] || th.props.concat(th.lamp || [])
    const hoch = ['banner', 'laterne', 'fackel', 'wache', 'scheuche', 'tanne', 'augen', 'kerze', 'ruestung', 'stand', 'saeule', 'feuer', 'balken'], flach = liste.filter(p => !hoch.includes(p)), wahl = z === 6 && x < 5 && flach.length ? flach : liste
    const g = labProp(wahl[rng() * wahl.length | 0], rng, th); g.position.set(X(x), y, Z(z)); g.rotation.y = .5 + (rng() - .5) * .6; g.scale.setScalar(x + z > 9 ? .85 : 1); S.add(g)
  }
  const zeige = S => { r.render(S, cam); return r.domElement.toDataURL('image/png').split(',')[1] }
  const punkt = (x, y, z) => { const v = new T.Vector3(x, y, z).project(cam); return [Math.round((v.x * .5 + .5) * 10000) / 100, Math.round((.5 - v.y * .5) * 10000) / 100] }
  window.__insel = w => zeige(insel(w))
  /* Maske: weiß, wo ein Wegfeld zu sehen ist. Damit färbt look.js geschaffte Felder, ohne Davorstehendes zu übermalen. */
  window.__maske = w => { const S = insel(w), aus = new T.MeshBasicMaterial({ color: 0 }), an = new T.MeshBasicMaterial({ color: 0xffffff }); S.traverse(o => { if (o.isSprite) o.visible = false; else if (o.isMesh) o.material = o.userData.weg ? an : aus }); r.setClearColor(0, 1); const b = zeige(S); r.setClearColor(0, 0); return b }
  window.__wolke = n => { const S = new T.Scene(), z = mulberry32(70 + n); LAB.mats.clear(); S.add(new T.HemisphereLight(0xffffff, lc('#c8d4f4'), .75)); const s = new T.DirectionalLight(0xffffff, .5); s.position.set(-4, 8, 6); S.add(s); for (let i = 0; i < 9; i++) { const q = (i - 4) / 4, g = 1.9 - Math.abs(q) * 1.1 + z() * .3; stein(S, 'dod', '#ffffff', g * 1.25, g * .8, g, q * 3, g * .22 + z() * .1, (z() - .5) * .8, z() * 3) } const c2 = new T.PerspectiveCamera(20, 2, 1, 60); c2.position.set(0, 3.5, 22); c2.lookAt(0, .6, 0); r.setSize(400, 200); r.render(S, c2); const b = r.domElement.toDataURL('image/png').split(',')[1]; r.setSize(700, 720); return b }
  window.__felder = () => PFAD.map(([x, z, h]) => ({ m: punkt(X(x), h + .1, Z(z)), e: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => punkt(X(x) + a * .43, h + .1, Z(z) + b * .43)), }))
  /* Pia einzeln, von vorn mit leichtem Blick von oben */
  const pc = new T.PerspectiveCamera(18, 1, .1, 50); pc.position.set(0, 1.35, 4.6); pc.lookAt(0, .17, 0)
  const licht = S => { S.add(new T.HemisphereLight(0xffffff, lc('#c8a8e0'), .55)); const s = new T.DirectionalLight(lc('#fff6e6'), .75); s.position.set(-2, 4, 3); S.add(s) }
  window.__pia = (art, id, farbe) => {
    LAB.mats.clear(); r.setSize(200, 200); const S = new T.Scene(); licht(S)
    if (art === 'ball') { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const c = cv.getContext('2d'); c.scale(4, 4); labBallPaint(c, id, farbe); const tx = new T.CanvasTexture(cv); tx.encoding = T.sRGBEncoding; const m = new T.Mesh(new T.SphereGeometry(.5, 64, 48), new T.MeshStandardMaterial({ map: tx, roughness: .3, metalness: .05, emissive: lc('#ffffff'), emissiveMap: tx, emissiveIntensity: .16 })); m.rotation.set(.1, -1.2, .16); S.add(m) }
    else if (art === 'hut') { const h = labHat(id, false); h.position.set(0, .485, -.02); h.scale.setScalar(1.05); h.rotation.x = .1; S.add(h)
      /* unsichtbare Kugel verdeckt, was hinter ihr liegt */ const m = new T.Mesh(new T.SphereGeometry(.49, 48, 32), new T.MeshBasicMaterial({ colorWrite: false })); m.renderOrder = -1; S.add(m) }
    else { const m = new T.Sprite(new T.SpriteMaterial({ map: labFaceTex(id), transparent: true })); m.position.set(0, .06, .5); m.scale.set(.8, .8, 1); S.add(m) }
    r.render(S, pc); const b = r.domElement.toDataURL('image/png').split(',')[1]; r.setSize(%B%, %H%); return b
  }
}
""".replace('%B%', str(BREIT)).replace('%H%', str(HOCH)).replace('%S%', str(SKALA))


def webp(im, q):
    f = io.BytesIO()
    im.save(f, 'WEBP', quality=q, method=6, alpha_quality=80)
    return base64.b64encode(f.getvalue()).decode()


async def main():
    zeigen = sys.argv[1] if len(sys.argv) > 1 else None
    nur = [int(x) for x in sys.argv[2].split(',')] if len(sys.argv) > 2 else None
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
        bild = lambda s: Image.open(io.BytesIO(base64.b64decode(s))).convert('RGBA')
        inseln = []
        masken = []
        for w in nur or range(13):
            im = bild(await pg.evaluate(f'__insel({w})'))
            if zeigen:
                im.save(f'{zeigen}/insel{w}.png')
            inseln.append(webp(im.resize((BREIT, HOCH), Image.LANCZOS), 80))
            masken.append(webp(bild(await pg.evaluate(f'__maske({w})')).convert('L').resize((BREIT // 2, HOCH // 2), Image.LANCZOS), 40))
        if nur:
            await b.close()
            return
        farben = await pg.evaluate('[...new Set(LTH.map(t=>t.ball))]')
        muster = await pg.evaluate("LGARB.filter(g=>g.slot==='muster'&&g.id!=='klassik').map(g=>g.id)")
        huete = await pg.evaluate("LGARB.filter(g=>g.slot==='kopf').map(g=>g.id)")
        teile = [('ball', 'klassik', f) for f in farben] + [('ball', m, '#fff') for m in muster] + [('hut', h, '') for h in huete] + [('gesicht', g, '') for g in ('laecheln', 'froh', 'grinsen')]
        Z = 200
        blatt = Image.new('RGBA', (Z * 7, Z * ((len(teile) + 6) // 7)))
        namen = {}
        for i, (art, n, f) in enumerate(teile):
            im = bild(await pg.evaluate('([a,b,c])=>__pia(a,b,c)', [art, n, f])).resize((Z, Z), Image.LANCZOS)
            blatt.paste(im, (i % 7 * Z, i // 7 * Z))
            namen[f if n == 'klassik' else n] = i
        if zeigen:
            blatt.save(f'{zeigen}/pia.png')
        d = {'breit': BREIT, 'hoch': HOCH, 'felder': await pg.evaluate('__felder()'), 'teile': namen, 'pia': webp(blatt, 86), 'wolken': [webp(bild(await pg.evaluate(f'__wolke({n})')).resize((400, 200), Image.LANCZOS), 70) for n in range(2)], 'inseln': inseln, 'masken': masken}
        js = '/* Erzeugt von games/quest/app/welten.py: Bilder der dreizehn Inseln und von Pia. Nicht von Hand ändern. */\nconst questAppWelten = ' + json.dumps(d, separators=(',', ':')) + '\n'
        open(os.path.join(HIER, 'welten.js'), 'w', encoding='utf-8').write(js)
        print('welten.js', len(js) // 1024, 'kB')
        await b.close()
if __name__ == '__main__':
    asyncio.run(main())
