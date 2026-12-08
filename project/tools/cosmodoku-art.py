#!/usr/bin/env python3
"""Baut die Vektorillustrationen von Cosmodoku mit vex und schreibt sie als Ebenen nach games/cosmodoku/js/art.js.
Aufruf: python3 tools/cosmodoku-art.py <Ordner von vex>
Bewegte Ebenen bekommen einen Rand von M Einheiten, damit beim Verschieben keine Kante sichtbar wird."""
import os,sys,re,json,shutil,subprocess,tempfile,glob
from PIL import Image
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));VEX=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else '/tmp/vex')
SRC=os.path.join(ROOT,'games/cosmodoku/art/illustrationen.vex');OUT=os.path.join(ROOT,'games/cosmodoku/js/art.js');M=60
tmp=tempfile.mkdtemp();art=os.path.join(tmp,'art.vx.js');shutil.copy(SRC,art)
subprocess.run(['node',os.path.join(VEX,'bin/vex.js'),'build',art,'--out',os.path.join(tmp,'out'),'--no-grid','--no-preview','--scales','1'],check=True,stdout=subprocess.DEVNULL)
data={}
for f in sorted(glob.glob(os.path.join(tmp,'out/scenes/*-*-*.svg')),key=lambda p:(os.path.basename(p).split('-')[0],int(os.path.basename(p).split('-')[1]))):
    name,nr,rest=os.path.basename(f)[:-4].split('-',2);svg=open(f,encoding='utf-8').read().strip()
    # rest: Art@Tiefe@Wert, Tiefe in Prozent (100 = bewegt sich mit der Kamera)
    kind,dep,arg=(rest.split('@')+['100',''])[:3];dep=int(dep or 100)
    w,h=(int(x) for x in re.search(r'viewBox="0 0 (\d+) (\d+)"',svg).groups())
    # Ausschnitt: nur der Bereich mit Inhalt (aus dem PNG von vex), damit kleine Ebenen wenig Speicher brauchen.
    # Bewegte Ebenen und Ebenen vor der Bildebene bekommen Rand über den Bildrand hinaus, wo ihr Inhalt ihn berührt.
    m=140 if dep>100 else 0 if kind=='static' else M
    bb=Image.open(f[:-4]+'.png').getchannel('A').getbbox() if kind!='meteor' else None
    if not bb:bb=(0,0,w,h)
    sx=w/Image.open(f[:-4]+'.png').width;x0,y0,x1,y1=[int(v*sx) for v in bb]
    x0=x0-8 if x0>0 else -m;y0=y0-8 if y0>0 else -m;x1=x1+8 if x1<w else w+m;y1=y1+8 if y1<h else h+m
    if kind=='static' and dep<=100:x0,y0,x1,y1=max(0,x0),max(0,y0),min(w,x1),min(h,y1)
    svg=svg.replace('width="%d" height="%d" viewBox="0 0 %d %d"'%(w,h,w,h),'width="%d" height="%d" viewBox="%d %d %d %d"'%(x1-x0,y1-y0,x0,y0,x1-x0,y1-y0),1)
    # Zahlen kürzen: eine Nachkommastelle reicht bei 1200 Einheiten Breite
    svg=re.sub(r'(\d+\.\d)\d+',r'\1',svg)
    if kind=='meteor':svg=''
    d=data.setdefault(name,{'w':w,'h':h,'layers':[]});d['layers'].append([kind,[x0,y0,x1-x0,y1-y0],svg,dep,arg])
assert set(data)>={'titel','mars','mond'},data.keys()
js='/* Erzeugt von tools/cosmodoku-art.py aus art/illustrationen.vex. Nicht von Hand ändern. */\nconst COSMODOKU_ART='+json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')+'\n'
open(OUT,'w',encoding='utf-8').write(js);print(OUT,len(js)//1024,'kB',{k:len(v['layers']) for k,v in data.items()})
shutil.rmtree(tmp)
