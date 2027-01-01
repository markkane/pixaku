#!/usr/bin/env python3
"""Prüft die Webseite der App ohne Netz: python3 tests/e2e/app.py <kennung> [ordner für bilder]"""
import asyncio,json,os,sys
from playwright.async_api import async_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'));G=sys.argv[1];BILD=sys.argv[2] if len(sys.argv)>2 else None;W=os.path.join(ROOT,'dist','app-'+G)
bad=[];errs=[]
def check(n,ok,i=''):
    print(('  ok   ' if ok else '  FEHLER ')+n,'' if ok else i)
    if not ok:bad.append(n)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);c=await b.new_context(viewport={'width':412,'height':870},device_scale_factor=2,has_touch=True,is_mobile=True);pg=await c.new_page()
        fremd=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
        async def netz(r):
            u=r.request.url
            if u.startswith('https://localhost/'):
                f=os.path.join(W,u[18:].split('?')[0] or 'index.html');await (r.fulfill(path=f) if os.path.exists(f) else r.fulfill(status=404))
            else:fremd.append(u);await r.abort()
        await c.route('**/*',netz);await c.add_init_script('window.PX_BLITZ=[];(function f(){const h=document.getElementById("home");if(h&&getComputedStyle(h).visibility!=="hidden"&&(!document.documentElement.id||!document.documentElement.classList.contains("bereit")))PX_BLITZ.push(Math.round(performance.now()));if(performance.now()<4000)requestAnimationFrame(f)})()');await pg.goto('https://localhost/');await pg.wait_for_timeout(1500)
        ev=pg.evaluate
        async def bild(n):
            if BILD:await pg.screenshot(path=os.path.join(BILD,n+'.png'))
        check('Nur ein Spiel ist angemeldet',await ev('Shell.games.map(g=>g.id).join()')==G,await ev('Shell.games.map(g=>g.id).join()'))
        check('Beim Laden blitzt keine fremde Startseite auf',await ev("PX_BLITZ.length===0&&document.documentElement.classList.contains('bereit')"),await ev('PX_BLITZ.slice(0,5).join()'))
        check('Die Spielauswahl ist versteckt',await ev("$('#gPrev').hidden&&$('#gNext').hidden&&$('#gDots').hidden"))
        check('Menüknöpfe sind sichtbar',await ev("[...document.querySelectorAll('.gmenu.on button')].filter(b=>b.offsetParent).length>1"));await bild('start')
        await ev('openSettings()');await pg.wait_for_timeout(300);check('Knopf für Datenschutz und Lizenzen',await ev("!!$('#oInfo')"));await ev("$('#oInfo').click()");await pg.wait_for_timeout(400)
        soll=4+len(json.load(open(os.path.join(ROOT,'games',G,'app','app.json'),encoding='utf-8')).get('schriften',[]));check('Alle Lizenztexte sind enthalten',await ev("document.querySelectorAll('#sheet details').length")==soll);await bild('info');await ev('closeSheet()')
        await ev('Shell3D.load()');check('three.js kommt aus der App',await ev('!!window.THREE'))
        check('Kein Zugriff auf das Netz',not fremd,fremd[:3]);check('Keine Programmfehler',not errs,errs[:3]);await b.close()
asyncio.run(main());sys.exit(1 if bad else 0)
