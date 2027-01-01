#!/usr/bin/env python3
"""Bilder einer Hintergrundszene: python3 tests/visual/himmel.py <id> <ordner> [zeiten wie 20,25,60] [pan wie 0,0;0.4,0.1] [breite x höhe]
Baut nichts, vorher: python3 tools/build_app.py pixaku. Zeigt auch Übersetzungsfehler der GLSL-Programme. Mit 'spiel' statt Zeiten: im laufenden Spiel in 3D und 2D."""
import asyncio,os,sys
from playwright.async_api import async_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'));W=ROOT+'/dist/app-pixaku';ID,OUT=sys.argv[1:3];Z=(sys.argv[3] if len(sys.argv)>3 else '20,40,75');P=(sys.argv[4] if len(sys.argv)>4 else '0,0');B,H=map(int,(sys.argv[5] if len(sys.argv)>5 else '412x870').split('x'))
SPIEL="(async()=>{const id='w3-2',d=lvDef(id),p=await build(lvImage(id),DIFFS.find(x=>x.id===d.diff).max,mulberry32(hashStr('pz'+id)));A=null;newGame(p,{mode:'camp',name:d.name,diff:d.diff,id:'camp-'+id,lv:id,motif:d.motif});await new Promise(r=>setTimeout(r,1300));const r=G.puz.rects;for(let i=0;i<Math.floor(r.length*.55);i++)commit(r[i].x,r[i].y,r[i].w,r[i].h)})()"
async def main():
    os.makedirs(OUT,exist_ok=True)
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);c=await b.new_context(viewport={'width':B,'height':H},device_scale_factor=2,has_touch=True,is_mobile=True);pg=await c.new_page()
        pg.on('pageerror',lambda e:print('FEHLER',e));pg.on('console',lambda m:print('KONSOLE',m.text[:600]) if m.type=='error' else None)
        async def netz(r):
            f=os.path.join(W,r.request.url[18:].split('?')[0] or 'index.html');await (r.fulfill(path=f) if os.path.exists(f) else r.fulfill(status=404))
        await c.route('**/*',netz);await pg.goto('https://localhost/');await pg.evaluate("store.set('tut',1);store.set('seen',1);store.set('himmel','%s')"%ID);await pg.wait_for_timeout(800)
        if Z=='spiel':
            for d in('true','false'):
                await pg.evaluate(f"setView({d},true)");await pg.evaluate(SPIEL);await pg.wait_for_function('PixakuHimmel.bereit',timeout=60000);await pg.wait_for_timeout(2500);await pg.screenshot(path=f"{OUT}/{ID}-{'3d' if d=='true' else '2d'}.png")
        else:
            await pg.evaluate("show('game');document.querySelectorAll('#game>*:not(#pxHimmel):not(#pxHimmelFarbe)').forEach(e=>e.style.visibility='hidden')");await pg.wait_for_function('PixakuHimmel.bereit',timeout=60000);await pg.wait_for_timeout(2500)
            for t in Z.split(','):
                for i,q in enumerate(P.split(';')):
                    print(ID,t,q,await pg.evaluate(f"PixakuHimmel.probe({t},{q})"));await pg.screenshot(path=f'{OUT}/{ID}-{t}-{i}.png')
        await b.close()
asyncio.run(main())
