#!/usr/bin/env python3
"""Bildvergleich für Umbauten am Stil. Nimmt von jedem Bildschirm in jedem Look ein Standbild ohne Animationen und Zeichenflächen auf.
  python3 tests/visual/shots.py merken      legt den Vergleichsstand an
  python3 tests/visual/shots.py pruefen     vergleicht den aktuellen Bau damit, Abweichungen landen als Bild in /tmp/px-visual"""
import asyncio,sys,os
from playwright.async_api import async_playwright
from PIL import Image,ImageChops
ROOT=os.environ.get('PX_ROOT') or os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'));REF='/tmp/px-visual/ref';NEW='/tmp/px-visual/neu'
MODE=sys.argv[1] if len(sys.argv)>1 else 'pruefen';OUT=REF if MODE=='merken' else NEW;os.makedirs(OUT,exist_ok=True)
FREEZE="const st=document.createElement('style');st.textContent='*,*::before,*::after{animation:none!important;transition:none!important}canvas,#bg,#strip{visibility:hidden!important}';document.head.appendChild(st)"
STEPS=[('start-pixaku',"Shell.select('pixaku')"),('einstellungen',"openSettings()"),('hilfe-pixaku',"closeSheet();$('#bHelp').click()"),('freies-bild',"closeSheet();$('#bPlay').click()"),('kampagne',"closeSheet();show('camp')"),('erfolge',"show('ach')"),('galerie',"show('gallery')"),
  ('spiel',"show('home');startArcadeForTest()"),('countdown-bonus',"showBonus(14)"),('start-quest',"A=null;G=null;$('#cdn').hidden=true;$('#bonus').hidden=true;closeSheet();show('home');Shell.select('quest')"),('hilfe-quest',"labHelp()"),('karte',"closeSheet();show('lcamp')"),('welt',"labWorld(3)"),('level',"closeSheet();labStart(61)"),('boss',"closeSheet();store.set('lbs',[]);labPlay(45)")]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);ctx=await b.new_context(viewport={'width':390,'height':780},device_scale_factor=1,has_touch=True,is_mobile=True);pg=await ctx.new_page()
        await pg.route('**/fonts.googleapis.com/**',lambda r: r.fulfill(body=open(os.path.join(ROOT,'shell','fontcss.css')).read(),content_type='text/css'))
        await pg.route('**/localfont/**',lambda r: r.fulfill(path=os.path.join(ROOT,'dist','pwa','fonts',r.request.url.split('/')[-1]),content_type='font/woff2'))
        await pg.route('**/three.min.js',lambda r: r.fulfill(path=os.path.join(ROOT,'node_modules','three','build','three.min.js'),content_type='text/javascript'))
        bad=[]
        for skin in('k3','rund','arc'):
            await pg.goto('file://'+os.path.join(ROOT,'dist','index.html'))
            await pg.evaluate("localStorage.clear();const s=(k,v)=>localStorage.setItem('pixaku.'+k,typeof v==='string'?v:JSON.stringify(v));s('seen','1');s('tut','1');s('ltut','1');s('skin',JSON.stringify('%s'));s('lab',{max:200,st:{3:3,4:2},seen3:[0,1,2,3,4,5,6,7,8,9,10,11,12]});s('lcs',['intro','schlund','felder','kraehen','hof','stadt','hafen','balduin','gero','eis','berge','mine','sumpf','schlacht','turm','finale'])"%skin)
            await pg.reload();await pg.wait_for_timeout(1200)
            await pg.evaluate(FREEZE+";Math.random=()=>.42;window.startArcadeForTest=()=>{$('#bArcade').click()};0")
            for name,js in STEPS:
                await pg.evaluate("(async()=>{navDepth=0;"+js+";return 0})()");await pg.wait_for_timeout(4200 if name in('spiel','level','boss') else 700)
                await pg.evaluate("const t=$('#toast');if(t)t.classList.remove('on');for(const e of document.querySelectorAll('#gNum,#lNum,#gTime,#lTime,#lMoves,.tm'))e.style.visibility='hidden'")
                f='%s-%s.png'%(skin,name);await pg.screenshot(path=os.path.join(OUT,f))
                if MODE!='merken':
                    a=Image.open(os.path.join(REF,f)).convert('RGB');c=Image.open(os.path.join(NEW,f)).convert('RGB');d=ImageChops.difference(a,c);bb=d.getbbox()
                    if bb:
                        n=sum(1 for px in d.convert('L').tobytes() if px>24)
                        if n>40: bad.append((f,bb,n));w=Image.new('RGB',(780,780));w.paste(a,(0,0));w.paste(c,(390,0));w.save('/tmp/px-visual/diff-'+f)
        await b.close()
        if MODE=='merken': print('Vergleichsstand gemerkt:',len(os.listdir(REF)),'Bilder')
        else:
            print(len(STEPS)*3,'Bilder verglichen,',len(bad),'weichen ab')
            for x in bad: print('  ABWEICHUNG',x)
            sys.exit(1 if bad else 0)
asyncio.run(main())
