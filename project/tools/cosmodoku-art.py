#!/usr/bin/env python3
"""Baut die Vektorillustrationen von Cosmodoku mit vex und schreibt sie als Ebenen nach games/cosmodoku/js/art.js.
Aufruf: python3 tools/cosmodoku-art.py <Ordner von vex>
Bewegte Ebenen bekommen einen Rand von M Einheiten, damit beim Verschieben keine Kante sichtbar wird."""
import os,sys,re,json,shutil,subprocess,tempfile,glob
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));VEX=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else '/tmp/vex')
SRC=os.path.join(ROOT,'games/cosmodoku/art/illustrationen.vex');OUT=os.path.join(ROOT,'games/cosmodoku/js/art.js');M=60
tmp=tempfile.mkdtemp();art=os.path.join(tmp,'art.vx.js');shutil.copy(SRC,art)
subprocess.run(['node',os.path.join(VEX,'bin/vex.js'),'build',art,'--out',os.path.join(tmp,'out'),'--no-grid','--no-preview'],check=True,stdout=subprocess.DEVNULL)
data={}
for f in sorted(glob.glob(os.path.join(tmp,'out/scenes/*-*-*.svg')),key=lambda p:(os.path.basename(p).split('-')[0],int(os.path.basename(p).split('-')[1]))):
    name,nr,tag=os.path.basename(f)[:-4].split('-');svg=open(f,encoding='utf-8').read().strip()
    w,h=(int(x) for x in re.search(r'viewBox="0 0 (\d+) (\d+)"',svg).groups())
    m=0 if tag=='static' else M
    if m:svg=svg.replace('width="%d" height="%d" viewBox="0 0 %d %d"'%(w,h,w,h),'width="%d" height="%d" viewBox="%d %d %d %d"'%(w+2*m,h+2*m,-m,-m,w+2*m,h+2*m),1)
    # Zahlen kürzen: zwei Nachkommastellen reichen bei 1200 Einheiten Breite
    svg=re.sub(r'(\d+\.\d{2})\d+',r'\1',svg)
    d=data.setdefault(name,{'w':w,'h':h,'layers':[]});d['layers'].append([tag,m,svg])
assert set(data)>={'titel','mars','mond'},data.keys()
js='/* Erzeugt von tools/cosmodoku-art.py aus art/illustrationen.vex. Nicht von Hand ändern. */\nconst COSMODOKU_ART='+json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')+'\n'
open(OUT,'w',encoding='utf-8').write(js);print(OUT,len(js)//1024,'kB',{k:len(v['layers']) for k,v in data.items()})
shutil.rmtree(tmp)
