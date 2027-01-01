#!/usr/bin/env python3
"""Baut die Webseite für die App eines einzelnen Spiels: dist/app-<kennung>/.
Aufruf: python3 tools/build_app.py <kennung> [test|store]
Alles liegt lokal, es gibt keinen Service Worker. Angaben zur App stehen in games/<kennung>/app/app.json, das Blatt mit Datenschutz und Lizenzen in info.html.
Der eigene Look der App liegt daneben in start.html, look.css und look.js (alle wahlweise).
Aus dem Ergebnis macht app/android.sh eine Android-App und app/ios.sh eine App für iPhone und iPad."""
import datetime,glob,html,json,os,re,shutil,subprocess,sys
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));os.chdir(ROOT)
G=sys.argv[1];ART=sys.argv[2] if len(sys.argv)>2 else 'test'
A=json.load(open(f'games/{G}/app/app.json',encoding='utf-8'));out=f'dist/app-{G}'
subprocess.run([sys.executable,'tools/build.py','--nur',G,'--app'],check=True)
shutil.rmtree(out,ignore_errors=True)
for d in('fonts','vendor'):os.makedirs(f'{out}/{d}')
h=open(f'dist/nur-{G}.html',encoding='utf-8').read()
def rep(a,b):
    global h
    assert a in h,a[:80];h=h.replace(a,b,1)
# Schriften und three.js lokal
m=re.search(r'<link rel="preconnect"[^>]*>\n<link href="https://fonts\.googleapis\.com/css2\?([^"]+)"[^>]*>',h);assert m
css=''
for fam,ws in re.findall(r'family=([^:&]+):wght@([\d;]+)',m.group(1)):
    name=fam.replace('+',' ');pk=name.lower().replace(' ','-')
    for w in ws.split(';'):
        f=f'{pk}-latin-{w}-normal.woff2';shutil.copy(f'node_modules/@fontsource/{pk}/files/{f}',f'{out}/fonts/{f}')
        css+=f"@font-face{{font-family:'{name}';font-weight:{w};font-display:block;src:url(fonts/{f}) format('woff2')}}\n"
# Eigene Schriften des Looks, Paketname wie bei @fontsource: "schriften":[{"paket":"oxanium","familie":"Oxanium","staerken":[500,700]}]
for x in A.get('schriften',[]):
    for w in x['staerken']:
        f=f"{x['paket']}-latin-{w}-normal.woff2";shutil.copy(f"node_modules/@fontsource/{x['paket']}/files/{f}",f'{out}/fonts/{f}')
        css+=f"@font-face{{font-family:'{x['familie']}';font-weight:{w};font-display:block;src:url(fonts/{f}) format('woff2')}}\n"
rep(m.group(0),f'<style>\n{css}</style>')
shutil.copy('node_modules/three/build/three.min.js',f'{out}/vendor/three.min.js')
rep('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','vendor/three.min.js')
shutil.copy('app/node_modules/@capacitor/core/dist/capacitor.js',f'{out}/vendor/capacitor.js')
shutil.copy('app/nativ.js',f'{out}/nativ.js')
rep('user-scalable=no">','user-scalable=no,viewport-fit=cover">')
rep('<title>Pixaku</title>',f'<title>{A["name"]}</title>')
# Marke, Lizenztexte und Version vor dem Rahmen setzen
liz=''
for t,p in(('three.js','node_modules/three/LICENSE'),('Capacitor','app/node_modules/@capacitor/core/LICENSE'),('Figtree','node_modules/@fontsource/figtree/LICENSE'),('Pixelify Sans','node_modules/@fontsource/pixelify-sans/LICENSE'),*((x['familie'],f"node_modules/@fontsource/{x['paket']}/LICENSE") for x in A.get('schriften',[]))):
    liz+=f'<details><summary>{t}</summary><pre style="white-space:pre-wrap;font-size:11px">{html.escape(open(p,encoding="utf-8").read())}</pre></details>'
info=open(f'games/{G}/app/info.html',encoding='utf-8').read().replace('%%LIZENZEN%%',liz)
brand={'store':G+'.','info':info}
ver=f"{A['version']}{' (Test)' if ART=='test' else ''} · {datetime.date.today():%d.%m.%Y}"
js=lambda x:json.dumps(x,ensure_ascii=False).replace('</','<\\/')
rep('</head>',f'<script>window.SHELL_BRAND={js(brand)};window.PX_VER={js(ver)}</script>\n<script src="vendor/capacitor.js"></script>\n<script src="nativ.js"></script>\n</head>')
if ART=='test':
    shutil.copy('app/testmeldung.js',f'{out}/testmeldung.js');rep('<script src="vendor/capacitor.js">','<script src="testmeldung.js"></script>\n<script src="vendor/capacitor.js">')
# Bis der Look steht, bleibt die Seite in der Startfarbe, sonst blitzt beim Laden die gemeinsame Startseite der Sammlung auf. Auf die Schriften wird höchstens 0,8 Sekunden gewartet.
rep('</head>',f"<style>html{{background:{A['farbe']}}}html:not(.bereit) body{{visibility:hidden;background:{A['farbe']}}}</style>\n</head>")
ende='<script>{const zeigen=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.classList.add("bereit")));Promise.race([document.fonts?document.fonts.ready:0,new Promise(r=>setTimeout(r,800))]).then(zeigen,zeigen)}</script>'
i=h.rindex('</body>');h=h[:i]+ende+'\n'+h[i:]
rest=[u for u in re.findall(r'(?:src|href)="(https?://[^"]+)"',h)]
assert not rest,rest
open(f'{out}/index.html','w',encoding='utf-8').write(h)
print(out,sum(os.path.getsize(f) for f in glob.glob(out+'/**',recursive=True) if os.path.isfile(f))//1024,'kB')
