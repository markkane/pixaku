#!/usr/bin/env python3
"""Baut die Testseite mit allen vier Einzelspielen zum Ausprobieren im Browser: dist/probe/.
Jedes Spiel liegt als eigener Bau in einem Unterordner, nur ohne die Handy-Brücke nativ.js und Capacitor."""
import base64,json,os,re,shutil,subprocess,sys
from PIL import Image
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));os.chdir(ROOT);Z='dist/probe'
SPIELE={'pixaku':'Rätsel aus Buntglas','quest':'Kugel-Abenteuer','ninja':'Hindernisparcours','cosmodoku':'Logikkrimis im Weltraum'}
shutil.rmtree(Z,ignore_errors=True);os.makedirs(Z);karten='';namen={}
for g,zeile in SPIELE.items():
    subprocess.run([sys.executable,'tools/build_app.py',g,'store'],check=True);shutil.copytree(f'dist/app-{g}',f'{Z}/{g}')
    for f in('nativ.js','vendor/capacitor.js'):os.remove(f'{Z}/{g}/{f}')
    p=f'{Z}/{g}/index.html';h=open(p,encoding='utf-8').read();alt='<script src="vendor/capacitor.js"></script>\n<script src="nativ.js"></script>';assert alt in h
    # Bilder sichern übernimmt die umgebende Seite
    h=h.replace(alt,'<script>if(parent!==window)window.claude={use:name=>parent.claude?.use?.(name)??Promise.resolve(null)}</script>');open(p,'w',encoding='utf-8').write(h)
    # Schriften einbetten und three.js nur einmal ablegen, damit wenige Dateien entstehen
    einbetten=lambda t,o:re.sub(r'url\(((?:\w+/)?fonts/[^)]+)\)',lambda m:'url(data:font/woff2;base64,'+base64.b64encode(open(f'{o}/{m.group(1)}','rb').read()).decode()+')',t)
    h=einbetten(h,f'{Z}/{g}').replace('vendor/three.min.js','../three.min.js');shutil.copy(f'{Z}/{g}/vendor/three.min.js',Z+'/three.min.js');shutil.rmtree(f'{Z}/{g}');os.makedirs(f'{Z}/{g}');open(p,'w',encoding='utf-8').write(h)
    n=namen[g]=json.load(open(f'games/{g}/app/app.json',encoding='utf-8'))['name']
    Image.open(f'games/{g}/app/grafik-1024x500.png').convert('RGB').save(f'{Z}/{g}.jpg',quality=88)
    karten+=f'<a href="#{g}"><img src="{g}.jpg" width="1024" height="500" alt=""><span><b>{n}</b><i>{zeile}</i></span></a>\n'
s=open('app/probe.html',encoding='utf-8').read().replace('%%SPIELE%%',karten.strip()).replace('%%NAMEN%%',json.dumps(namen,ensure_ascii=False))
s=einbetten(s.replace('url(pixaku/fonts','url(fonts'),'dist/app-pixaku')
open(Z+'/index.html','w',encoding='utf-8').write(s);print(Z)
