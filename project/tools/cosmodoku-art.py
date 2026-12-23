#!/usr/bin/env python3
"""Baut die Vektorillustrationen von Cosmodoku (games/cosmodoku/art/szenen) und schreibt sie als Ebenen nach games/cosmodoku/js/art.js.
Aufruf: python3 tools/cosmodoku-art.py
Braucht Node und Chromium über Playwright. Chromium misst, welchen Ausschnitt jede Ebene füllt, damit kleine Ebenen wenig Speicher brauchen."""
import os,io,json,subprocess
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'))
SRC=os.path.join(ROOT,'games/cosmodoku/art/bauen.mjs');OUT=os.path.join(ROOT,'games/cosmodoku/js/art.js')
# Rand über den Bildrand hinaus: ruhende Ebenen brauchen keinen, bewegte ein wenig, Ebenen vor der Bildebene mehr, der Strudel dreht sich ganz
rand=lambda art,tiefe:900 if art=='strudel' else 140 if tiefe>100 else 0 if art=='static' else 60
roh=json.loads(subprocess.run(['node',SRC],check=True,capture_output=True,text=True).stdout);data={}
kopf=lambda x,y,b,h:f'<svg xmlns="http://www.w3.org/2000/svg" width="{b}" height="{h}" viewBox="{x} {y} {b} {h}">'
with sync_playwright() as p:
    br=p.chromium.launch();pg=br.new_page()
    for name,s in roh.items():
        w,h=s['w'],s['h'];d=data[name]={'w':w,'h':h,'layers':[]}
        for art,tiefe,wert,svg in s['layers']:
            if not svg:d['layers'].append([art,[0,0,w,h],'',tiefe,wert]);continue
            m=rand(art,tiefe);pg.set_viewport_size({'width':w+2*m,'height':h+2*m})
            pg.set_content('<body style="margin:0;background:transparent">'+kopf(-m,-m,w+2*m,h+2*m).replace('<svg ','<svg style="display:block" ',1)+svg+'</svg>')
            bb=Image.open(io.BytesIO(pg.screenshot(omit_background=True))).convert('RGBA').getchannel('A').getbbox()
            assert bb,f'{name}: leere Ebene {art}'
            x0,y0=max(-m,bb[0]-m-2),max(-m,bb[1]-m-2);x1,y1=min(w+m,bb[2]-m+2),min(h+m,bb[3]-m+2)
            d['layers'].append([art,[x0,y0,x1-x0,y1-y0],kopf(x0,y0,x1-x0,y1-y0)+svg+'</svg>',tiefe,wert])
    br.close()
assert set(data)=={'titel','mars','mond','orbit','guertel','europa','saturn','rueckreise','karte','ares'},data.keys()
js='/* Erzeugt von tools/cosmodoku-art.py aus art/szenen. Nicht von Hand ändern. */\nconst COSMODOKU_ART='+json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')+'\n'
open(OUT,'w',encoding='utf-8').write(js);print(OUT,len(js)//1024,'kB',{k:len(v['layers']) for k,v in data.items()})
