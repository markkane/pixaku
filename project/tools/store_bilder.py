#!/usr/bin/env python3
"""Macht die Bildschirmfotos für beide Stores: python3 tools/store_bilder.py <kennung>, vorher tools/build_app.py <kennung> store.
Die Szenen stehen in games/<kennung>/app/szenen.json: name, js (wird nach dem Start ausgeführt), warten in Millisekunden. "speicher" legt vorher Spielstände an.
Ergebnis in dist/store/<kennung>/: android (1080 x 1920), iphone (1320 x 2868), ipad (2064 x 2752)."""
import asyncio,json,os,shutil,sys
from PIL import Image
from playwright.async_api import async_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));G=sys.argv[1];W=f'{ROOT}/dist/app-{G}';OUT=f'{ROOT}/dist/store/{G}'
S=json.load(open(f'{ROOT}/games/{G}/app/szenen.json',encoding='utf-8'));F={'android':(432,768,2.5),'iphone':(440,956,3),'ipad':(1032,1376,2)}
async def main():
    shutil.rmtree(OUT,ignore_errors=True)
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        async def netz(r):
            f=os.path.join(W,r.request.url[18:].split('?')[0] or 'index.html');await (r.fulfill(path=f) if os.path.exists(f) else r.fulfill(status=404))
        for art,(w,h,d) in F.items():
            os.makedirs(f'{OUT}/{art}')
            for i,s in enumerate(S['szenen'],1):
                c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=d,has_touch=True,is_mobile=True);pg=await c.new_page();pg.on('pageerror',lambda e:print('FEHLER',G,s['name'],e))
                await c.route('**/*',netz)
                await pg.add_init_script('if(!localStorage.length)for(const[k,v]of Object.entries('+json.dumps({f'{G}.{k}':v for k,v in S.get('speicher',{}).items()})+'))localStorage.setItem(k,JSON.stringify(v))')
                await pg.goto('https://localhost/');await pg.wait_for_timeout(3000)
                if s.get('js'):await pg.evaluate(s['js'])
                await pg.wait_for_timeout(s.get('warten',2000));z=f"{OUT}/{art}/{i}-{s['name']}.png";await pg.screenshot(path=z);Image.open(z).convert('RGB').save(z);await c.close()
        await b.close()
asyncio.run(main());print(OUT)
