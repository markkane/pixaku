#!/usr/bin/env python3
"""Baut aus Rahmen und Spielen eine einzige HTML-Datei: dist/index.html.
Der Rahmen (shell/index.html.tpl) enthält Platzhalter, in die jedes Spiel seinen Code bekommt.
Mit --nur <kennung> entsteht dist/nur-<kennung>.html, die allein dieses Spiel enthält (Grundlage der App, siehe tools/build_app.py).
Mit --app kommt der eigene Look der App dazu, falls es ihn gibt: games/<kennung>/app/start.html ersetzt die gemeinsame Startseite, look.css und look.js werden ans Ende gehängt."""
import os,sys
NUR=sys.argv[sys.argv.index('--nur')+1] if '--nur' in sys.argv else None
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));os.chdir(ROOT)
rd=lambda p:open(p,encoding='utf-8').read()
REQ="if(typeof module!=='undefined'&&typeof mulberry32==='undefined'){const C=require('../../shell/lib/rng.js');global.mulberry32=C.mulberry32;global.hashStr=C.hashStr}"
quest=rd('games/quest/levelplan.js').split("if(typeof module!=='undefined')module.exports")[0]+rd('games/quest/labcore.js').split("if(typeof module!=='undefined')module.exports")[0].replace(REQ,"")
quest+=rd('games/quest/klangcore.js').split("if(typeof module!=='undefined')module.exports")[0].replace(REQ,"")
for f in('klang.js','lab.js','boss.js','boss2.js','cine.js','garderobe.js'):quest+=rd('games/quest/'+f)
import re
t=rd('shell/index.html.tpl')
def nur(s):
    """Lässt für die App eines einzelnen Spiels die Zeilen und Menüs der anderen Spiele weg"""
    if not NUR:return s
    s=re.sub(r' *<div class="gmenu" data-game="(?!%s")[^"]*">\n.*?</div>\n'%NUR,'',s,flags=re.S)
    return re.sub(r'%%%%INCLUDE games/(?!%s/)[^%%]+%%%%\n'%NUR,'',s)
APP=f'games/{NUR}/app/' if NUR and '--app' in sys.argv else None
if APP:
    for datei,vor,nach in(('start.html','%%INCLUDE shell/html/home.html%%\n',''),('look.css','</style>\n</head>','</style>\n</head>'),('look.js','%%INCLUDE shell/js/boot.js%%\n','%%INCLUDE shell/js/boot.js%%\n')):
        if os.path.exists(APP+datei):
            assert vor in t,vor;t=t.replace(vor,f'%%INCLUDE {APP}{datei}%%\n'+nach,1)
t=nur(t)
while '%%INCLUDE' in t:t=nur(re.sub(r'%%INCLUDE ([^%]+)%%\n',lambda m:rd(m.group(1)),t))
assert '%%INCLUDE' not in t
lib=lambda p:rd(p).split("if(typeof module!=='undefined')module.exports")[0]
mit=lambda g,s:s if NUR in(None,g) else ''
core=rd('games/pixaku/core.js');head,rest=core.split('\n',1)
t=t.replace('/*__CORE__*/',head+'\n'+lib('shell/lib/rng.js')+lib('shell/lib/color.js')+rest).replace('/*__R3__*/',mit('pixaku',rd('games/pixaku/r3.js'))).replace('__PIXNUM__',rd('shell/pixnum.b64')).replace('/*__GSAP__*/',mit('quest',rd('node_modules/gsap/dist/gsap.min.js'))).replace('/*__LAB__*/',mit('quest',quest))
# Texte: games/<kennung>/i18n/<sprache>.json aller Spiele werden je Sprache zu einem JSON-Block in der Seite zusammengeführt
import glob,json
langs={}
for f in sorted(glob.glob('games/*/i18n/*.json')):
    if os.path.basename(os.path.dirname(os.path.dirname(f))).startswith('_') or NUR not in(None,f.split(os.sep)[1]):continue
    langs.setdefault(os.path.splitext(os.path.basename(f))[0],{}).update(json.load(open(f,encoding='utf-8')))
t=t.replace('/*__I18N__*/',''.join('<script type="application/json" data-i18n="%s">%s</script>'%(l,json.dumps(d,ensure_ascii=False).replace('</','<\\/')) for l,d in sorted(langs.items())))
os.makedirs('dist',exist_ok=True);ziel=f'dist/nur-{NUR}.html' if NUR else 'dist/index.html';open(ziel,'w',encoding='utf-8').write(t);print(ziel,len(t)//1024,'kB')
