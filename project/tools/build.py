#!/usr/bin/env python3
"""Baut aus Rahmen und Spielen eine einzige HTML-Datei: dist/index.html.
Der Rahmen (shell/index.html.tpl) enthält Platzhalter, in die jedes Spiel seinen Code bekommt."""
import os
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));os.chdir(ROOT)
rd=lambda p:open(p,encoding='utf-8').read()
REQ="if(typeof module!=='undefined'&&typeof mulberry32==='undefined'){const C=require('../../shell/lib/rng.js');global.mulberry32=C.mulberry32;global.hashStr=C.hashStr}"
quest=rd('games/quest/labcore.js').split("if(typeof module!=='undefined')module.exports")[0].replace(REQ,"")
quest+=rd('games/quest/klangcore.js').split("if(typeof module!=='undefined')module.exports")[0].replace(REQ,"")
for f in('klang.js','lab.js','boss.js','boss2.js','cine.js','garderobe.js'):quest+=rd('games/quest/'+f)
import re
t=rd('shell/index.html.tpl')
while '%%INCLUDE' in t:t=re.sub(r'%%INCLUDE ([^%]+)%%\n',lambda m:rd(m.group(1)),t)
assert '%%INCLUDE' not in t
lib=lambda p:rd(p).split("if(typeof module!=='undefined')module.exports")[0]
core=rd('games/pixaku/core.js');head,rest=core.split('\n',1)
t=t.replace('/*__CORE__*/',head+'\n'+lib('shell/lib/rng.js')+lib('shell/lib/color.js')+rest).replace('/*__R3__*/',rd('games/pixaku/r3.js')).replace('__PIXNUM__',rd('shell/pixnum.b64')).replace('/*__GSAP__*/',rd('node_modules/gsap/dist/gsap.min.js')).replace('/*__LAB__*/',quest)
# Texte: games/<kennung>/i18n/<sprache>.json aller Spiele werden je Sprache zu einem JSON-Block in der Seite zusammengeführt
import glob,json
langs={}
for f in sorted(glob.glob('games/*/i18n/*.json')):
    if os.path.basename(os.path.dirname(os.path.dirname(f))).startswith('_'):continue
    langs.setdefault(os.path.splitext(os.path.basename(f))[0],{}).update(json.load(open(f,encoding='utf-8')))
t=t.replace('/*__I18N__*/',''.join('<script type="application/json" data-i18n="%s">%s</script>'%(l,json.dumps(d,ensure_ascii=False).replace('</','<\\/')) for l,d in sorted(langs.items())))
os.makedirs('dist',exist_ok=True);open('dist/index.html','w',encoding='utf-8').write(t);print('dist/index.html',len(t)//1024,'kB')
