#!/usr/bin/env python3
"""Legt ein neues Spiel aus der Vorlage games/_template an und trägt es überall ein.
Aufruf: python3 tools/new-game.py <kennung> "<Name>" "<Unterzeile>"
Die Kennung besteht aus 3 bis 12 Kleinbuchstaben oder Ziffern und beginnt mit einem Buchstaben."""
import os,re,sys
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));os.chdir(ROOT)
if len(sys.argv)<3: sys.exit(__doc__)
gid,name=sys.argv[1],sys.argv[2];tag=sys.argv[3] if len(sys.argv)>3 else 'Ein neues Spiel'
if not re.match(r'^[a-z][a-z0-9]{2,11}$',gid): sys.exit('Ungültige Kennung: '+gid)
if gid in('shell','home','game','sheet','store','template') or os.path.exists('games/'+gid): sys.exit('Kennung ist vergeben: '+gid)
rd=lambda p:open(p,encoding='utf-8').read()
def wr(p,s):
    os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'w',encoding='utf-8').write(s)
fill=lambda s:s.replace('__ID__',gid).replace('__NAME__',name).replace('__TAGLINE__',tag)
for d,_,fs in os.walk('games/_template'):
    for f in fs:
        if f=='README.md': continue
        src=os.path.join(d,f);rel=os.path.relpath(src,'games/_template')
        dst='tests/unit/%s-rules.test.js'%gid if rel==os.path.join('tests','rules.test.js') else os.path.join('games',gid,rel)
        wr(dst,fill(rd(src)))
t=rd('shell/index.html.tpl').split('\n')
def after(pred,line):
    k=max(i for i,l in enumerate(t) if pred(l));t.insert(k+1,line)
def before(marker,line):
    k=[i for i,l in enumerate(t) if l.startswith(marker)][0];t.insert(k,line)
inc=lambda p:'%%INCLUDE games/'+gid+'/'+p+'%%'
after(lambda l:l.startswith('%%INCLUDE games/') and '/css/' in l,inc('css/game.css'))
after(lambda l:l.startswith('%%INCLUDE games/') and '/html/screens.html' in l,inc('html/screens.html'))
before('%%INCLUDE shell/js/boot.js%%',inc('core.js'));before('%%INCLUDE shell/js/boot.js%%',inc('js/game.js'))
wr('shell/index.html.tpl','\n'.join(t))
h=rd('shell/html/home.html').split('\n');k=max(i for i,l in enumerate(h) if l.startswith('%%INCLUDE games/') and l.endswith('/html/menu.html%%'))
assert h[k+1].strip()=='</div>';h[k+2:k+2]=['    <div class="gmenu" data-game="%s">'%gid,'%%INCLUDE games/'+gid+'/html/menu.html%%','    </div>'];wr('shell/html/home.html','\n'.join(h))
print("""Spiel '%s' angelegt.
  games/%s/           Regeln, Bildschirm, Menü, Stil
  tests/unit/%s-rules.test.js
Nächste Schritte:
  1. npm test && npm run build && npm run test:browser
  2. Regeln in games/%s/core.js schreiben und in den Tests absichern
  3. Bildschirm und Schriftzug in games/%s/js/game.js bauen"""%(gid,gid,gid,gid,gid))
