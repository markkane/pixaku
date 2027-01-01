#!/usr/bin/env python3
"""Spieltest im echten Browser. Prüft, dass alle Spiele starten und die Kernabläufe ohne Fehler laufen.
Aufruf: python3 tests/e2e/smoke.py [schnell|alles] [pfad/zur/index.html]
  schnell: Start, Pixaku, Level, Tor, Schild, alle Bosse starten, zwei Filme (etwa 3 Minuten)
  alles:   zusätzlich alle 13 Bosskämpfe per Bot und alle 16 Filme (etwa 15 Minuten)"""
import asyncio,sys,os,json
from playwright.async_api import async_playwright
sys.path.insert(0,os.path.dirname(__file__));import bots
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))
MODE=sys.argv[1] if len(sys.argv)>1 else 'schnell'
PAGE=os.path.abspath(sys.argv[2]) if len(sys.argv)>2 else os.path.join(ROOT,'dist','index.html')
FONTS=os.path.join(ROOT,'dist','pwa','fonts');THREE=os.path.join(ROOT,'node_modules','three','build','three.min.js')
FILMS=['intro','schlund','felder','kraehen','hof','stadt','hafen','balduin','gero','eis','berge','mine','sumpf','schlacht','turm','finale']
results=[];errs=[]
def check(name,ok,info=''):
    results.append((name,bool(ok),info));print(('  ok   ' if ok else '  FEHLER ')+name+(' · '+str(info) if info!='' and not ok else ''),flush=True)
async def main():
    async with async_playwright() as p:
        # Der simulierte Grafikchip (SwiftShader) stürzt in langen Läufen gelegentlich selbst ab. Ohne die letzten beiden Schalter sperrt Chromium 3D danach für den Rest des Laufs
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--disable-gpu-process-crash-limit'])
        ctx=await b.new_context(viewport={'width':300,'height':600},device_scale_factor=1,has_touch=True,is_mobile=True);pg=await ctx.new_page()
        pg.on('pageerror',lambda e: errs.append(str(e)+' '+(e.stack or '')[:500]));pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
        css=os.path.join(ROOT,'shell','fontcss.css')
        await pg.route('**/fonts.googleapis.com/**',lambda r: r.fulfill(body=open(css).read() if os.path.exists(css) else '',content_type='text/css'))
        await pg.route('**/localfont/**',lambda r: r.fulfill(path=os.path.join(FONTS,r.request.url.split('/')[-1]),content_type='font/woff2'))
        await pg.route('**/three.min.js',lambda r: r.fulfill(path=THREE,content_type='text/javascript'))
        ev=pg.evaluate;wait=pg.wait_for_timeout
        async def fresh(game):
            await pg.goto('file://'+PAGE);await ev("localStorage.clear();const s=(k,v)=>localStorage.setItem('pixaku.'+k,typeof v==='string'?v:JSON.stringify(v));s('seen','1');s('tut','1');s('ltut','1');s('game','%d');s('lab',{max:200,st:{},seen3:[0,1,2,3,4,5,6,7,8,9,10,11,12]});s('lcs',%s);s('lbs',[])"%(game,json.dumps(FILMS)));await pg.reload();await wait(1500)
        def noerr(name):
            ok=not errs;check(name+': keine Programmfehler',ok,errs[:2]);errs.clear()
        # ---------- Rahmen ----------
        print('Rahmen');await fresh(0)
        check('Startseite von Pixaku ist sichtbar',await ev("$('#home').classList.contains('on')&&Shell.is('pixaku')"))
        check('Pixaku und Pias Quest sind beim Rahmen angemeldet',(await ev("Shell.games.map(g=>g.id).join()")).startswith('pixaku,quest'))
        check('Nur das Menü des gewählten Spiels ist sichtbar',await ev("[...document.querySelectorAll('.gmenu.on')].map(m=>m.dataset.game).join()==='pixaku'&&$('#blGo').offsetParent===null&&$('#bCamp').offsetParent!==null"))
        for gid in await ev("Shell.games.map(g=>g.id)"):
            await ev("Shell.select('%s',true)"%gid);await wait(500)
            r=await ev("(()=>{const g=Shell.game,on=[...document.querySelectorAll('.gmenu.on')].map(m=>m.dataset.game).join(),vis=[...document.querySelectorAll('.gmenu.on button')].filter(b=>b.offsetParent!==null).length;return [g.id,on,vis>0,$('#gLbl').textContent===g.name,$('.tagline').textContent===g.tagline,$('#logo').width>50,$('#bHelp').hidden===!g.help,$('#bAch').hidden===!g.records]})()")
            check('Spiel %s: Auswahl zeigt Name, Unterzeile, Schriftzug und nur das eigene Menü'%gid,r==[gid,gid,True,True,True,True,True,True],r)
            if await ev("!!Shell.game.help"):
                await pg.click('#bHelp');await wait(400);check('Spiel %s: Spielregeln öffnen sich'%gid,await ev("sheetOpen"));await ev("closeSheet()");await wait(400)
            await ev("openSettings()");await wait(400);check('Spiel %s: Einstellungen öffnen sich mit Ton und Look'%gid,await ev("sheetOpen&&!!$('#oSound')&&!!$('#oSkin')"));await ev("closeSheet()");await wait(400)
        geo=[]
        for gid in await ev("Shell.games.map(g=>g.id)"):
            await ev("Shell.select('%s',true)"%gid);await wait(500)
            geo.append(await ev("(()=>{const r=s=>{const b=$(s).getBoundingClientRect();return Math.round(b.top)+'/'+Math.round(b.height)};const f=[...$('#strip').querySelectorAll('line.fold')].map(l=>Math.round(+l.getAttribute('y1'))).join(',');const g=[...document.querySelectorAll('.gmenu.on .gbtn')].find(e=>e.offsetParent);return [r('#logo'),r('#hero'),r('.z3'),f,Math.round(g.getBoundingClientRect().top)].join(' ')})()"))
        import re as _re;_n=[[int(x) for x in _re.findall(r'-?\d+',g)] for g in geo];check('Alle Spiele: Schriftzug, Vorschau, Knicklinien, Menü und erster Knopf stehen gleich',all(len(v)==len(_n[0]) and max(abs(x-y) for x,y in zip(v,_n[0]))<=1 for v in _n),geo)
        check('Alle Spiele: höchstens vier Knopfreihen im Menü',await ev("[...document.querySelectorAll('.gmenu')].every(m=>[...m.children].filter(e=>e.matches('.gbtn,.duo,.quad')).length<=4)"))
        await ev("Shell.select('pixaku',true)");await wait(400)
        check('Logo ist gezeichnet',await ev("$('#logo').width>50"))
        check('Ziffernschrift ist geladen',await ev("document.fonts.check('700 20px PixNum')"))
        await ev("Shell.select('quest',true)");await wait(600);check('Wechsel zu Pias Quest',await ev("Shell.is('quest')&&$('#gLbl').textContent==='Pias Quest'"))
        await ev("Shell.select('pixaku',true)");await wait(400);await pg.reload();await wait(1200);check('Spielauswahl bleibt nach Neuladen erhalten',await ev("Shell.is('pixaku')"))
        import io as _io
        from PIL import Image as _Im, ImageDraw as _Dr
        _b=_io.BytesIO();_im=_Im.new('RGB',(120,90),(30,120,200));_Dr.Draw(_im).ellipse((30,15,90,75),fill=(250,210,60));_im.save(_b,'PNG')
        await pg.click('#bUpload');await wait(400);check('Pixaku: Sammlungen zeigen Pakete mit Urheberangabe',await ev("sheetOpen&&document.querySelectorAll('#sheet [data-p]').length>=3"))
        await pg.click('#sheet [data-p="tyrian"]');await wait(300);check('Pixaku: Paket nennt Urheber und Lizenz',await ev("$('#sheet').textContent.includes('Daniel Cook')&&$('#sheet').textContent.includes('CC BY 3.0')"))
        await pg.click('#pkTog');await wait(300);await pg.click('#pkBack');await wait(300);await pg.click('#collNew');await wait(300)
        await pg.set_input_files('#file',files=[{'name':'sonne.png','mimeType':'image/png','buffer':_b.getvalue()},{'name':'zwei.png','mimeType':'image/png','buffer':_b.getvalue()}]);await wait(900)
        check('Pixaku: Hochgeladenes Bild öffnet den Editor mit Vorschau',await ev("!!$('#edCv')&&$('#edPv').width>=4"))
        await pg.click('#edPals [data-p="ega"]');await wait(200);await pg.click('#edOk');await wait(600);await pg.click('#edSkip');await wait(600)
        check('Pixaku: Eigene Sammlung speichert das Bild, das zweite wurde übersprungen',await ev("store.get('coll',[]).length===1&&store.get('coll')[0].items.length===1&&document.querySelectorAll('#myGrid .myIt').length===1"))
        await pg.click('#myGrid .myIt');await wait(400);check('Pixaku: Eigenes Bild lässt sich als Motiv spielen',await ev("cfg.motif.startsWith('my-')&&isFixed()&&$('#pvName').textContent==='sonne'"))
        await ev("openPicker()");await wait(300);check('Pixaku: Motivauswahl zeigt Paket und eigene Sammlung',await ev("$('#pgX').textContent.includes('Tyrian')&&$('#pgX').textContent.includes('Sammlung 1')"))
        await ev("closeSheet();store.del('coll');store.del('packs');cfg.motif='katze';store.set('cfg',cfg)");await wait(300);noerr('Pixaku-Sammlungen')
        async def _aimdrag(aim):
            await ev("store.set('aim',%s);show('home')"%('true' if aim else 'false'));await wait(200)
            await ev("cfg.motif='katze';cfg.diff='normal';store.set('cfg',cfg);openSetup()");await wait(300);await pg.click('#go');await wait(1200);await ev("setView(false,true)");await wait(400)
            r=await ev("(()=>{const r=G.puz.rects.find(r=>r.w>=2&&r.x+r.w<G.W-1&&r.y+r.h<=G.H)||G.puz.rects.find(r=>r.w*r.h>=2&&r.x+r.w<G.W-1);const b=bcv.getBoundingClientRect();return [r.x,r.y,r.w,r.h,V.s,V.ox,V.oy,b.left,b.top,b.width/cw,b.height/ch]})()")
            x,y,w,h,S,ox,oy,L,T,kx,ky=r
            await pg.mouse.move(L+(ox+(x+.5)*S)*kx,T+(oy+(y+.5)*S)*ky);await pg.mouse.down();await pg.mouse.move(L+(ox+(x+w+.15)*S)*kx,T+(oy+(y+h-.5)*S)*ky,steps=6);await pg.mouse.up();await wait(300)
            return await ev("(()=>{const q=G.rects.get(G.cellR[%d*G.W+%d]);return !!q&&q.x===%d&&q.y===%d&&q.w===%d&&q.h===%d&&q.valid})()"%(y,x,x,y,w,h))
        check('Pixaku: Zielhilfe rastet einen knapp über die Kante gezogenen Block auf das richtige Rechteck ein',await _aimdrag(True))
        check('Pixaku: Ohne Zielhilfe bleibt der verrutschte Block, wie er gezogen wurde',not await _aimdrag(False))
        check('Pixaku: Licht des Bretts stimmt nach Zügen mit einem vollen Neuaufbau überein',await ev("(()=>{const rs=G.puz.rects.filter(r=>r.w*r.h>1);for(let i=0;i<30;i++){const r=rs[i*7%rs.length],q=G.rects.get(G.cellR[r.cy*G.W+r.cx]);if(q)removeRect(q.id);else addRect(r.x,r.y,r.w,r.h,0,true);glasLight(G)}const a=G.light;G.light=null;const b=glasLight(G);return ['sharp','glow','halo'].every(k=>a[k].length===b[k].length&&a[k].every((v,i)=>Math.abs(v-b[k][i])<=1))})()"))
        await ev("store.del('aim');G=null;show('home')");await wait(300);noerr('Pixaku-Zielhilfe')
        await ev("openSettings()");await wait(400);check('Einstellungen öffnen sich',await ev("sheetOpen"));await ev("closeSheet()");await wait(500);noerr('Rahmen')
        # ---------- Ninja Gewinner 2033 ----------
        print('Ninja');await ev("Shell.select('ninja',true)");await wait(500);await pg.click('#ninjaPlay');await wait(1200)
        check('Ninja: Countdown läuft, die Uhr steht',await ev("!$('#cdn').hidden&&ninjaWait&&ninjaS.t===0"))
        # Die Rettung an der Kante käme je nach Tagesparcours zuvor, sie wird weiter unten eigens geprüft
        await ev("ninjaS.kk=false")
        for _ in range(100):
            await wait(100)
            if await ev("ninjaRes.on"):break
        check('Ninja: Kurz vor dem Sturz kommt die Rettung in Zeitlupe',await ev("ninjaRes.on&&!$('#ninjaSave').hidden&&ninjaS.falls===0"))
        for k in await ev("ninjaRes.seq"):
            await pg.keyboard.press({'l':'ArrowLeft','r':'ArrowRight','u':'ArrowUp','d':'ArrowDown'}[k]);await wait(100)
        await wait(300);check('Ninja: Richtig gewischt rettet ohne Sturz, nur einmal pro Parcours',await ev("!ninjaRes.on&&ninjaRes.used&&ninjaS.falls===0"))
        check('Ninja: Nach der Rettung wartet das Spiel mit Hinweis',await ev("!!ninjaS.resume&&!$('#ninjaGo').hidden&&$('#ninjaGo').textContent.length>10"))
        x0=await ev("ninjaS.x");await wait(600);check('Ninja: Ohne Eingabe bleibt die Figur an der Rettungsstelle',await ev("ninjaS.x===%r&&!!ninjaS.resume"%x0))
        await pg.keyboard.down(' ');await wait(300);await pg.keyboard.up(' ');await wait(100);check('Ninja: Leertaste geht weiter, der Hinweis verschwindet',await ev("!ninjaS.resume&&$('#ninjaGo').hidden"))
        await wait(4500);check('Ninja: Ohne Rettung fällt die Figur und startet neu',await ev("$('#ninja').classList.contains('on')&&ninjaS.falls>=1"))
        await pg.click('#ninjaBack');await wait(400);check('Ninja: Zurück führt zur Startseite',await ev("$('#home').classList.contains('on')&&ninjaS===null"))
        await pg.click('#ninjaTrain');await wait(400);check('Ninja: Training beginnt mit eigenem Parcours, Suche und zugeklappten Gruppen',await ev("$('#ninjaOwnBtn').getBoundingClientRect().bottom<innerHeight&&document.querySelectorAll('#ninjaPrac .ninjaPH').length===4&&!document.querySelector('#ninjaPrac [data-k]')"))
        await pg.fill('#ninjaSuchQ','spr');await wait(150);check('Ninja: Suche spr zeigt Inselsprung und Chaosbälle, nicht den Wackelbalken',await ev("['steps','chaos'].every(k=>!!document.querySelector('#ninjaHits [data-k=\"'+k+'\"]'))&&!document.querySelector('#ninjaHits [data-k=\"beam\"]')"))
        await pg.click('#ninjaHits [data-fav="chaos"]');await pg.click('#ninjaSuchX');await wait(400);check('Ninja: Stern merkt den Favoriten, er steht oben',await ev("!!document.querySelector('#ninjaPracTop [data-k=\"chaos\"]')&&ninjaFav().join()==='chaos'"))
        await pg.click('#ninjaPracTop [data-fav="chaos"]');await pg.click('#ninjaPrac [data-g="swing"]');await wait(100);check('Ninja: Favorit wieder entfernt, Gruppe klappt auf',await ev("!ninjaFav().length&&!!document.querySelector('#ninjaPrac [data-k=\"bars\"]')"))
        await ev("ninjaSave.set('offen',NINJA_CATS.map(g=>g.id));closeSheet()");await wait(300)
        await pg.click('#ninjaTrain');await wait(400);await pg.click('#ninjaCourse');await wait(1500);check('Ninja: Trainingsparcours startet',await ev("ninjaS.C.id==='train'"));await pg.click('#ninjaBack');await wait(300)
        await pg.click('#ninjaTrain');await wait(400);await pg.click('#ninjaPrac [data-k="ladder"]');await wait(300);await pg.click('#ninjaRepGo');await wait(1200);check('Ninja: Hindernistraining Himmelsleiter startet',await ev("ninjaS.C.zones[0].type==='ladder'&&!!ninjaS.C.goal"));await pg.click('#ninjaBack');await wait(300)
        await ev("(()=>{const ts=ninjaTourSave();ts.won=ts.season;ts.wins=1;ninjaSave.set('tour',ts)})()");await pg.click('#ninjaTourBtn');await wait(1200)
        check('Ninja: nach dem Sieg gibt es Rekordjagd und neues Turnier',await ev("!!document.querySelector('#ninjaTourGo')&&!!document.querySelector('#ninjaTourMore')"))
        h=await ev("document.querySelector('#ninjaTourHelp').hidden&&document.querySelector('#ninjaTourMore').getBoundingClientRect().bottom<=innerHeight");await pg.click('#ninjaTourHelpBtn');await wait(400);check('Ninja: Turnierblatt zeigt den Startknopf ohne Scrollen, Regeln klappen auf',h and await ev("!document.querySelector('#ninjaTourHelp').hidden"));await pg.click('#ninjaTourHelpBtn')
        await pg.click('#ninjaTourMore');await wait(1500);check('Ninja: Zusatzturnier startet mit eigenen Parcours',await ev("ninjaKind==='tour'&&ninjaTour.season===ninjaTourSave().week+1001&&ninjaTour.stage===0"))
        await pg.click('#ninjaBack');await wait(400);await ev("ninjaSave.set('tour',{season:0,best:-1,wins:0})")
        await pg.click('#ninjaTourBtn');await wait(400);await pg.click('#ninjaTourGo');await wait(3600);check('Ninja: Turnier startet mit drei Leben, die Vorrunde ohne Zeitlimit',await ev("ninjaKind==='tour'&&!ninjaS.limit&&ninjaTour.lives===3"))
        check('Ninja: Turnier hat Form, Verschnaufen vor dem nächsten Hindernis, Weiterlaufen per Tippen',await ev("(()=>{const S=ninjaS;if(S.fm===undefined)return false;const T=ninjaClone(S);T.freeze=0;T.botRest=0.95;for(let i=0;i<120*60&&!T.rest&&!T.done;i++){ninjaTick(T,ninjaBot(T));T.ev.length=0}if(!T.rest)return false;for(let i=0;i<30;i++)ninjaTick(T,{down:false,tap:false,ix:0});const x=T.x;ninjaTick(T,{tap:true,down:false,ix:0});ninjaTick(T,{down:false,tap:false,ix:0});return !T.rest&&T.x>x})()"))
        await ev("ninjaRes.used=true")
        for _ in range(40):
            await wait(200)
            if await ev("ninjaTour.lives<3"):break
        check('Ninja: Sturz im Turnier kostet ein Leben, es geht weiter',await ev("ninjaTour.lives===2&&!ninjaOver&&!sheetOpen"))
        await ev("ninjaTour.lives=1;ninjaS.limit=ninjaS.t+.3")
        for _ in range(10):
            await wait(300)
            if await ev("sheetOpen"):break
        check('Ninja: Ohne Leben zeigt das Turnier Ausgeschieden',await ev("sheetOpen&&$('#sheet').textContent.includes('Ausgeschieden')"));await ev("closeSheet()");await pg.click('#ninjaBack');await wait(300)
        await ev("ninjaSave.set('xp',{xp:100,all:100,sk:{}});refreshHome()");await wait(300);await pg.click('#ninjaLookBtn');await wait(400);await pg.click('#ninjaEdSk');await wait(400);await pg.click('#ninjaSk [data-sk="kraft"]');await wait(400)
        check('Ninja: Fähigkeit verbessern kostet Erfahrung und wirkt im Spiel',await ev("ninjaXp().sk.kraft===1&&ninjaXp().xp===70&&$('#sheet').textContent.includes('Stufe 1 von 10')"));await ev("closeSheet()");await wait(300)
        h=await ev("(()=>{try{ninjaShop()}catch(e){return[String(e)]}const n=[...document.querySelectorAll('#sheet canvas')].map(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0));closeSheet();return[n.length,NINJA_SHOP.length,n.every(Boolean)]})()");await wait(400)
        check('Ninja: Der Shop zeigt jedes Kleidungsstück an der Figur',len(h)==3 and h[0]>=h[1] and h[2],h)
        await pg.click('#ninjaTrain');await wait(400);await pg.click('#ninjaPrac [data-k="wall"]');await wait(3600)
        for _ in range(40):
            await wait(100)
            if await ev("ninjaS.mode==='pick'"):break
        check('Ninja: Vor der Wand erscheint die Wahl Mega-Wand oder Wand',await ev("ninjaS.mode==='pick'&&!$('#ninjaPick').hidden&&$('#ninjaPick').textContent.includes('Mega-Wand')"))
        await pg.keyboard.press('ArrowUp');await wait(300);check('Ninja: Pfeil hoch wählt die Mega-Wand mit einem Versuch',await ev("ninjaS.wallType==='mega'&&ninjaS.wtLeft===1&&$('#ninjaPick').hidden"));await pg.click('#ninjaBack');await wait(300)
        await pg.click('#ninjaTrain');await wait(400);await pg.click('#ninjaPrac [data-k="split"]');await wait(3600)
        await ev("ninjaRes.used=true;ninjaRespawn(ninjaS,ninjaS.C.zones.find(q=>q.type==='split'));ninjaS.freeze=0")
        for _ in range(40):
            await wait(100)
            if await ev("ninjaS.mode==='pick'"):break
        await pg.keyboard.press('ArrowDown');await wait(300);check('Ninja: Split Decision, Pfeil runter wählt den unteren Weg',await ev("ninjaS.alt==='b'&&ninjaS.mode==='run'"));await pg.click('#ninjaBack');await wait(300)
        check('Ninja: Training bietet alle neuen Hindernisse',await ev("['drums','wheels','monkey','bag','trapeze','curve'].every(k=>NINJA_ALL.includes(k))"))
        await pg.click('#ninjaTrain');await wait(400);check('Ninja: Trainingsliste zeigt Hängetrommeln und Trapez',await ev("!!document.querySelector('#ninjaPrac [data-k=\"drums\"]')&&!!document.querySelector('#ninjaPrac [data-k=\"trapeze\"]')"))
        await pg.click('#ninjaPrac [data-k="trapeze"]');await wait(1200);check('Ninja: Training Trapez startet',await ev("ninjaS.C.zones[0].type==='trapeze'"));await pg.click('#ninjaBack');await wait(300)
        await pg.click('#ninjaTrain');await wait(400);check('Ninja: Trainingsliste zeigt Kamin, Mikado und Pendel-Stamm',await ev("['kamin','ropeend','mikado','log','maze','window','domino','planks','sling','flybar','stamp','drip','glasses','rtower','combo'].every(k=>!!document.querySelector('#ninjaPrac [data-k=\"'+k+'\"]'))"))
        await pg.click('#ninjaPrac [data-k="kamin"]');await wait(1200);check('Ninja: Training Kamin startet mit Buzzer in zehn Metern',await ev("ninjaS.C.zones[0].type==='kamin'&&ninjaS.C.goal.y===10"));await pg.click('#ninjaBack');await wait(300)
        await pg.click('#ninjaTrain');await wait(400);check('Ninja: Trainingsliste zeigt Rollstamm und Wirbelrad',await ev("['rlog','whirl'].every(k=>!!document.querySelector('#ninjaPrac [data-k=\"'+k+'\"]'))"))
        await pg.click('#ninjaPrac [data-k="whirl"]');await wait(1200);check('Ninja: Training Wirbelrad startet',await ev("ninjaS.C.zones[0].type==='whirl'&&ninjaS.C.bars.some(b=>b.kind==='whirl')"))
        await ev("ninjaSpinKey('ArrowLeft')");await wait(300);await ev("ninjaSpinKey('ArrowRight')");check('Ninja: abwechselnd Pfeil links und rechts ergibt ein Kreistempo',await ev("(()=>{const r=ninjaSpinRate();return r>6&&r<13})()"));await pg.click('#ninjaBack');await wait(300)
        await pg.click('#ninjaTrain');await wait(400);await pg.click('#ninjaPrac [data-k="kork"]');await wait(300);await pg.click('#ninjaRepGo');await wait(1200);check('Ninja: Training Korkenzieher startet, Kreisen wird dort erkannt',await ev("ninjaS.C.bars.filter(b=>b.kind==='kork').length===2&&(()=>{const m=ninjaS.mode;ninjaS.mode='kork';const r=ninjaSpinMode();ninjaS.mode=m;return r})()"));await ev("ninjaStop();show('home')");await wait(300)
        await pg.click('#ninjaTrain');await wait(400);await pg.click('#ninjaPrac [data-k="mikado"]');await wait(300);await pg.click('#ninjaRepGo');await wait(1200);check('Ninja: Training Hangel-Mikado startet',await ev("ninjaS.C.bars.filter(b=>b.kind==='pole').length===4"));await pg.click('#ninjaBack');await wait(300)
        await pg.click('#ninjaTrain');await wait(400);await pg.click('#ninjaPrac [data-k="pizza"]');await wait(300)
        check('Ninja: Training Pizza-Party fragt nach der Anzahl, voreingestellt wie im Wettkampf',await ev("!!document.querySelector('#ninjaRep')&&document.querySelector('#ninjaRep b').textContent==='wie im Wettkampf'"))
        await pg.click('#ninjaRepGo');await wait(1200)
        check('Ninja: Training Pizza-Party startet mit Seil, Stange und zwei Pizzastücken',await ev("ninjaS.C.bars.map(b=>b.kind).join()==='rope,bar,pizza,bar,pizza'"));await pg.click('#ninjaBack');await wait(300)
        await pg.click('#ninjaTrain');await wait(400);await pg.click('#ninjaPrac [data-k="rodeo"]');await wait(300)
        for _ in range(4):await pg.click('#ninjaRep [data-d="1"]');await wait(60)
        check('Ninja: Zähler zeigt 4 Kühe',await ev("document.querySelector('#ninjaRep b').textContent==='4 Kühe'"))
        await pg.click('#ninjaRepGo');await wait(1200)
        check('Ninja: Training Rodeo mit 4 Kühen',await ev("ninjaS.C.bars.filter(b=>b.cow).length===4"));await pg.click('#ninjaBack');await wait(300)
        await pg.click('#ninjaTrain');await wait(400)
        check('Ninja: gewählte Anzahl steht am Knopf',await ev("document.querySelector('#ninjaPrac [data-k=\"rodeo\"] small').textContent==='×4'"))
        await pg.click('#ninjaPrac [data-k="rodeo"]');await wait(300)
        for _ in range(4):await pg.click('#ninjaRep [data-d="-1"]');await wait(60)
        check('Ninja: ganz zurückgestellt heißt wieder wie im Wettkampf',await ev("document.querySelector('#ninjaRep b').textContent==='wie im Wettkampf'"))
        await pg.click('#ninjaRepGo');await wait(600);await pg.click('#ninjaBack');await wait(300)
        await pg.click('#ninjaTrain');await wait(400);await pg.click('#ninjaPrac [data-k="burg"]');await wait(300);await pg.click('#ninjaRepGo');await wait(1200)
        check('Ninja: Training Burgsturm startet mit zwei Zugbrücken',await ev("ninjaS.C.bars.filter(b=>b.kind==='bwall').length===2&&ninjaS.C.zones.some(z=>z.type==='burg')"));await pg.click('#ninjaBack');await wait(300)
        await pg.click('#ninjaTrain');await wait(400);await pg.click('#ninjaPrac [data-k="bars"]');await wait(300);await pg.click('#ninjaRepGo');await wait(3600)
        await ev("(()=>{const S=ninjaS;for(let i=0;i<120*20&&!(S.mode==='hang'&&S.snaps&&S.snaps.some(o=>o.mode==='hang'));i++){ninjaTick(S,ninjaBot(S));S.ev.length=0}S.snaps=S.snaps.filter(o=>o.mode==='hang');ninjaRes.used=false;for(let i=0;i<600&&!ninjaDanger(S);i++){ninjaTick(S,{down:false,tap:false,ix:0});S.ev.length=0}})()")
        for _ in range(30):
            await wait(100)
            if await ev("ninjaRes.on"):break
        for k in await ev("ninjaRes.seq"):
            await pg.keyboard.press({'l':'ArrowLeft','r':'ArrowRight','u':'ArrowUp','d':'ArrowDown'}[k]);await wait(100)
        await wait(400);check('Ninja: Rettung an der Hangelstange: Figur hängt wieder und der Hinweis verlangt Festhalten',await ev("ninjaS.mode==='hang'&&ninjaS.resume==='hold'&&$('#ninjaGo').textContent.includes('Festhalten')"))
        await pg.keyboard.press(' ');await wait(400);check('Ninja: kurzes Tippen reicht nicht, die Figur hängt weiter',await ev("ninjaS.mode==='hang'&&ninjaS.resume==='hold'&&ninjaS.falls===0"))
        await pg.keyboard.down(' ');await wait(500);check('Ninja: Festhalten geht weiter, die Figur bleibt an der Stange',await ev("ninjaS.mode==='hang'&&!ninjaS.resume&&ninjaS.falls===0&&$('#ninjaGo').hidden"));await pg.keyboard.up(' ');await pg.click('#ninjaBack');await wait(300)
        await ev("ninjaSave.set('own',null)");await pg.click('#ninjaTrain');await wait(400);await pg.click('#ninjaOwnBtn');await wait(400)
        check('Ninja: Eigener Parcours zeigt fünf leere Plätze, Plus und Ziel, Spielen ist gesperrt',await ev("document.querySelectorAll('#ninjaOwnLine .ninjaOS.ninjaOSe').length===5&&!!$('#ninjaOwnAdd')&&!!document.querySelector('#ninjaOwnLine [data-end]')&&$('#ninjaOwnGo').disabled"))
        await pg.click('#ninjaOwnLine [data-i="0"]');await wait(300);await pg.click('#ninjaPrac [data-k="beam"]');await wait(300)
        await pg.click('#ninjaOwnLine [data-i="2"]');await wait(300);await pg.click('#ninjaPrac [data-k="rings"]');await wait(300)
        await pg.click('#ninjaOwnAdd');await wait(300);await pg.click('#ninjaPrac [data-k="domino"]');await wait(300)
        check('Ninja: Plätze wählen und mit Plus anhängen',await ev("JSON.stringify(ninjaOwnGet().s)===JSON.stringify(['beam',null,'rings',null,null,'domino'])&&!$('#ninjaOwnGo').disabled"))
        await pg.click('#ninjaOwnLine [data-i="2"]');await wait(300);await pg.click('#ninjaOwnSwap');await wait(300);await pg.click('#ninjaPrac [data-k="bars"]');await wait(300);await pg.click('#ninjaOwnLine [data-del="3"]');await wait(300)
        check('Ninja: Platz austauschen und entfernen',await ev("JSON.stringify(ninjaOwnGet().s)===JSON.stringify(['beam',null,'bars',null,'domino'])"))
        await pg.click('#ninjaOwnLine [data-end]');await wait(300);await pg.click('#ninjaOwnEnds [data-e="kamin"]');await wait(300);await pg.click('#ninjaOwnGo');await wait(1500)
        check('Ninja: Eigener Parcours startet in gewählter Reihenfolge mit Kamin am Ende',await ev("ninjaKind==='own'&&ninjaS.C.zones.map(z=>z.type).join()==='beam,bars,domino,kamin'"));await pg.click('#ninjaBack');await wait(300)
        await ev("ninjaSave.set('own',{s:['rings','rodeo'],e:'goal'});ninjaOwnSheet()");await wait(300);await pg.click('#ninjaOwnLine [data-i="1"]');await wait(300)
        for _ in range(5): await pg.click('#ninjaOwnCnt [data-d="1"]');await wait(80)
        await pg.click('#ninjaOwnSet [data-f="l"] [data-v="1"]');await wait(200);await pg.click('#ninjaOwnBack');await wait(300)
        check('Ninja: Fünf Kühe und Stange statt Plattform einstellen',await ev("JSON.stringify(ninjaOwnGet().s[1])==='{\"k\":\"rodeo\",\"n\":5,\"l\":true}'&&document.querySelector('.ninjaOSl small').textContent==='5 Kühe'"))
        await pg.click('#ninjaOwnTime');await wait(300);await pg.click('#ninjaOwnTOn [data-v="1"]');await wait(2500);n=await ev("document.querySelectorAll('#ninjaOwnTTip button').length");t0=await ev("ninjaOwnGet().t");await pg.click('#ninjaOwnTCnt [data-d="10"]');await pg.click('#ninjaOwnTCnt [data-d="-1"]');await wait(200)
        check('Ninja: Zeitlimit einstellen, mit Vorschlägen',n==3 and await ev("ninjaOwnGet().t")==t0+9);await pg.click('#ninjaOwnBack');await wait(300);await pg.click('#ninjaOwnGo');await wait(1500)
        check('Ninja: Eigener Parcours läuft mit Zeitlimit, Übergang und fünf Kühen',await ev("ninjaS.limit===ninjaOwnGet().t&&ninjaS.C.zones[1].link&&ninjaS.C.bars.filter(b=>b.cow).length===5"))
        await wait(3500);await ev("ninjaS.t=ninjaS.limit+1");await wait(1500);check('Ninja: Abgelaufene Zeit beendet den eigenen Lauf mit Auswahl',await ev("!!$('#ninjaAgain')&&!!$('#ninjaNext')&&document.querySelector('.sh-head h2').textContent==='Zeit abgelaufen'"));await pg.click('#ninjaHome');await wait(300)
        await ev("ninjaSave.set('ghost',{})")
        await ev("ninjaStart('train',false)");await wait(3800);await ev("ninjaS.t=1.05;ninjaS.x+=.01");await wait(400)
        check('Ninja: Geisterläufer zeichnet den Lauf auf',await ev("!!ninjaRec&&ninjaRec.f.length>=2"))
        await ev("ninjaS.t=20;ninjaGhostSave(ninjaS)");check('Ninja: Geisterläufer wird gespeichert',await ev("ninjaSave.get('ghost',{}).train.f.length>=2"))
        await ev("ninjaStart('train',false,true)");await wait(300);check('Ninja: Geisterläufer läuft beim nächsten Training mit',await ev("!!ninjaGhost&&ninjaGhost.t===20"));await pg.click('#ninjaBack');await wait(300)
        await pg.click('#ninjaLookBtn');await wait(400);await pg.click('#ninjaEd [data-p="head"] [data-v="krone"]');await wait(200);check('Ninja: Editor speichert die Figur',await ev("ninjaLook().head==='krone'"));await pg.click('#ninjaEdOk');await wait(300)
        await pg.click('#ninjaRnd');await wait(600);check('Ninja: Zufall erzeugt einen eigenen Parcours',await ev("ninjaS.C.id.startsWith('s')&&ninjaS.C.zones.length>=5"));await pg.click('#ninjaBack');await wait(300)
        # Grafik: jedes Hindernis in allen drei Kulissen zeichnen, dazu das Buzzer-Finale
        r=await ev("""(()=>{const cv=document.createElement('canvas');cv.width=390;cv.height=720;const c=cv.getContext('2d'),bad=[],st=c.stroke;let n=0;
          const alt=ninjaKind;for(const stil of['day','rnd','prac']){ninjaKind=stil;for(const k of Object.keys(NINJA_KINDS)){let C;try{C=ninjaPractice(k,5,0)}catch(e){continue}if(!C)continue;const S=ninjaNew(5,{course:C});S.freeze=0;
            try{for(let i=0;i<4800&&!S.done;i++){ninjaTick(S,ninjaBot(S));S.ev.length=0;if(i%30===0){c.setTransform(1,0,0,1,0,0);ninjaNeuBild(c,390,720,S,S.x-3.4,900+i/120,[],true,Math.max(0,S.y-2.4));n++}}}catch(e){bad.push(stil+' '+k+': '+e.message)}}
            const S=ninjaNew(5,{course:ninjaPractice('bars',5,0)});S.x=S.C.goal.x-.3;S.done=true;S.fin={m:NINJA_MOVES[1],t0:0,x:S.x,hit:true};try{ninjaKnall.start(S,1,false);for(let t=1;t<6;t+=.25)ninjaNeuBild(c,390,720,S,S.x-3.4,t,[],true,0)}catch(e){bad.push(stil+' Finale: '+e.message)}ninjaKnall.stopp()}
          ninjaKind=alt;return{n,bad,arten:[...new Set(Object.keys(NINJA_KINDS).flatMap(k=>{try{return ninjaPractice(k,5,0).bars.map(b=>b.kind)}catch(e){return[]}}))].filter(k=>!ninjaGeraete.arten.includes(k))}})()""")
        check('Ninja: Grafik zeichnet alle Hindernisse und das Finale fehlerfrei',r['n']>500 and not r['bad'] and not r['arten']);print('   ',r['n'],r['bad'][:3],r['arten']) if r['bad'] or r['arten'] else None
        check('Ninja: Grafik kennt Anfang und Ende jedes Geräts',await ev("Object.keys(NINJA_KINDS).flatMap(k=>{try{return ninjaPractice(k,5,0).bars}catch(e){return[]}}).filter(b=>!ninjaNeuBild.spanne(b).every(Number.isFinite)).map(b=>b.kind).join()")=='')
        await ev("ninjaPracK='bars';ninjaPracN=2;ninjaStart('prac')");await wait(3200)
        await ev("(()=>{const S=ninjaS,z=S.C.zones[1],p=S.C.plat.find(q=>q.x0<=z.cp&&q.x1>=z.cp);S.freeze=0;Object.assign(S,{falls:0,mode:'air',x:p.x0-1.3,y:.5,vx:4,vy:-2,bar:-1})})()");alt=-1
        for _ in range(900):
          k=await ev("[ninjaS.mode,ninjaS.kaC||0,ninjaS.kaD,ninjaS.t-(ninjaS.kaT||99),ninjaS.kaE||0,ninjaS.falls,ninjaS.kaI||0]")
          if k[5] or (k[6]>=4 and k[0]!='kante'):break
          if k[0]=='kante' and not k[4] and k[1]!=alt and k[3]>.36:alt=k[1];await pg.keyboard.press({'l':'ArrowLeft','r':'ArrowRight','u':'ArrowUp','d':'ArrowDown'}[k[2]])
          await wait(10)
        check('Ninja: Rettung an der Kante gelingt mit den Pfeiltasten ohne Sturz',k[5]==0 and k[6]>=4,str(k));await ev("ninjaStop();show('home')")
        r=await ev(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ninja_vergleich.js'),encoding='utf-8').read());check('Ninja: Vorgezeichnete Geräte sind vollständig zu sehen',r['n']>500 and not r['bad'],str(r['bad']))
        check('Ninja: Kulisse folgt der Spielart',await ev("ninjaKulisseFuer('prac')==='halle'&&ninjaKulisseFuer('tour')==='studio'&&ninjaKulisseFuer('day')==='studio'&&ninjaKulisseFuer('rnd')==='arena'"))
        await ev("ninjaStart('day',true)")
        for _ in range(90):
            await wait(1000)
            if await ev("!ninjaS||ninjaS.done"):break
        check('Ninja: Vorführung erreicht den Buzzer ohne Sturz',await ev("!!ninjaS&&ninjaS.done&&ninjaS.falls===0"))
        check('Ninja: Bonus pro Parcours nur einmal, gespeichert über die Sitzung',await ev("(()=>{const r={kind:'day',medal:2,flows:4};let c=ninjaClaim('dTest');const a=ninjaSum(ninjaEarn(r,c));ninjaClaimSet('dTest',c);c=ninjaClaim('dTest');const b=ninjaSum(ninjaEarn(r,c));return a>0&&b===0})()"))
        check('Ninja: Shop hat mindestens zehn Weihnachtssachen',await ev("NINJA_SHOP.filter(i=>i.hot).length>=10"))
        await wait(1500);check('Ninja: Schlussbewegung trifft den Buzzer, Rauch und Feuerwerk laufen',await ev("!!ninjaS&&ninjaS.fin&&ninjaS.fin.hit&&!!ninjaKnall.aktiv&&!ninjaKnall.aktiv.klein"))
        await wait(4500);check('Ninja: Vorführung kehrt zur Startseite zurück',await ev("$('#home').classList.contains('on')"));noerr('Ninja')
        # ---------- Cosmodoku ----------
        print('Cosmodoku');await ev("Shell.select('cosmodoku',true)");await wait(500)
        check('Cosmodoku: Menü mit Kampagne, Heute, Simulation und Sternkarte, Pokal sichtbar',await ev("['#cosmodokuCamp','#cosmodokuToday','#cosmodokuSim','#cosmodokuSky'].every(s=>$(s).offsetParent!==null)&&$('#cosmodokuCont').hidden&&!$('#bAch').hidden"))
        await pg.click('#cosmodokuCamp');await wait(900)
        check('Cosmodoku: Erster Besuch beginnt mit der Einführung',await ev("$('#cosmodoku').classList.contains('on')&&cosmodokuG.key==='tut'&&!$('#cosmodokuCoach').hidden&&cosmodokuG.tut===0&&document.querySelectorAll('#cosmodokuBoard .cosmodokuHi').length===1"))
        await pg.click('#cosmodokuBoard [data-i="1"]');await wait(80);await pg.click('#cosmodokuBoard [data-i="1"]');await wait(500)
        check('Cosmodoku: Einführung Schritt 2 nach Doppeltippen',await ev("cosmodokuG.st.place.Vega===1&&cosmodokuG.tut===1"))
        await ev("cosmodokuTap(2)");await wait(200);await ev("cosmodokuG.st.sel='Orion';cosmodokuPlace(7)");await wait(200)
        check('Cosmodoku: Einführung erreicht Schritt 4',await ev("cosmodokuG.tut===3&&$('#cosmodokuCoachTxt').textContent.includes('Jetzt du')"))
        await ev("cosmodokuG.st.sel='Lyra';cosmodokuPlace(8)");await wait(200);await ev("cosmodokuG.st.sel='Atlas';cosmodokuPlace(14)");await wait(2200)
        await pg.click('#cosmodokuAccuse [data-id="Atlas"]');await wait(200);await pg.click('#cosmodokuAccuseGo');await wait(900)
        check('Cosmodoku: Einführung endet mit Werkzeugen und Weg zur Kampagne',await ev("sheetOpen&&!!$('#cosmodokuTutGo')&&cosmodokuSave.get('tut',0)===1"))
        await pg.click('#cosmodokuTutGo');await wait(900)
        check('Cosmodoku: Kampagnenkarte mit sieben Orten (mit der Rückreise), beim ersten Besuch erzählt der Mars seine Geschichte',await ev("$('#cosmodokuMap').classList.contains('on')&&document.querySelectorAll('#cosmodokuNodes .cosmodokuNode').length===7&&sheetOpen&&$('#sheet').textContent.includes('Ares-Basis')"))
        check('Cosmodoku: Nur der erste Auftrag ist offen, der Mond ist verschlossen',await ev("!$('#cosmodokuMissions [data-m=\"mars-1\"]').disabled&&$('#cosmodokuMissions [data-m=\"mars-2\"]').disabled&&$('#cosmodokuNodes [data-p=\"1\"]').classList.contains('cosmodokuLock')"))
        await pg.click('#cosmodokuMissions [data-m="mars-1"]');await wait(400);check('Cosmodoku: Einsatzbesprechung mit Geschichte und Zielzeit',await ev("sheetOpen&&!!$('#cosmodokuBriefGo')&&$('#sheet').textContent.includes('Zielzeit')"))
        await pg.click('#cosmodokuBriefGo');await wait(900);check('Cosmodoku: Auftrag 1 startet als Fall 1',await ev("$('#cosmodoku').classList.contains('on')&&cosmodokuG.key==='mars-1'&&cosmodokuG.C.unique"))
        await pg.click('#cosmodokuBoard [data-i="7"]');await wait(450);check('Cosmodoku: Einmal tippen setzt ein Kreuz',await ev("cosmodokuG.st.marks[7]===true&&!!$('#cosmodokuBoard [data-i=\"7\"] .cosmodokuX')"))
        await pg.click('#cosmodokuBoard [data-i="8"]');await wait(60);await pg.click('#cosmodokuBoard [data-i="8"]');await wait(450)
        check('Cosmodoku: Doppelt tippen setzt die gewählte Person, ohne Kreuz',await ev("cosmodokuG.st.place.Vega===8&&!cosmodokuG.st.marks[8]"))
        await ev("cosmodokuG.st.sel='Orion'");await pg.click('#cosmodokuBoard [data-i="1"]');await wait(60);await pg.click('#cosmodokuBoard [data-i="1"]');await wait(450)
        check('Cosmodoku: Auf sperrenden Objekten kann niemand stehen',await ev("cosmodokuG.st.place.Orion===undefined"))
        await pg.click('#cosmodokuNext');await wait(200);check('Cosmodoku: Hinweisleiste blättert weiter',await ev("cosmodokuG.st.cur===1&&$('#cosmodokuClue').textContent.includes('2/'+cosmodokuG.P.clues.length)"))
        check('Cosmodoku: Crew mit Porträts in der Leiste',await ev("document.querySelectorAll('#cosmodokuTray .cosmodokuFace').length===cosmodokuG.P.crew.length"))
        await pg.click('#cosmodokuLeg');await wait(400);check('Cosmodoku: Legende öffnet sich im Spiel',await ev("sheetOpen&&!!document.querySelector('#sheet #cosmodokuLegend')"));await ev("closeSheet()");await wait(300)
        await pg.click('#cosmodokuPause');await wait(1300);t0=await ev("cosmodokuG.st.time");await wait(1600);check('Cosmodoku: Pause hält die Uhr an und verdeckt den Plan',await ev("cosmodokuG.st.time===%d&&getComputedStyle($('#cosmodokuPauseLayer')).display!=='none'"%t0))
        await pg.click('#cosmodokuPauseLayer');await wait(300);check('Cosmodoku: weiter nach der Pause',await ev("!cosmodokuG.paused"))
        await pg.click('#cosmodokuClue');await wait(500);check('Cosmodoku: Tipp auf die Leiste zeigt alle Hinweise',await ev("sheetOpen&&$('#sheet #cosmodokuList').children.length===cosmodokuG.P.clues.length"))
        await ev("closeSheet()");await wait(400)
        await ev("for(const id of cosmodokuG.P.crew)cosmodokuG.st.place[id]=cosmodokuG.C.solution[id];cosmodokuDraw();cosmodokuWinCheck()");await wait(1800)
        check('Cosmodoku: Richtige Aufstellung führt zur Frage des Falls',await ev("sheetOpen&&!!$('#sheet #cosmodokuAccuse')"))
        await pg.click('#cosmodokuAccuse [data-id="Vega"]');await wait(200);await pg.click('#cosmodokuAccuseGo');await wait(300);check('Cosmodoku: Falscher Verdacht zählt und lässt weiterraten',await ev("cosmodokuG.st.wrong===1&&!cosmodokuG.st.won"))
        await pg.click('#cosmodokuAccuse [data-id="Atlas"]');await wait(200);await pg.click('#cosmodokuAccuseGo');await wait(900)
        check('Cosmodoku: Atlas zu beschuldigen löst den Auftrag mit Sternen',await ev("cosmodokuG.st.won&&!!$('#sheet .stars')&&(cosmodokuSave.get('camp',{}).lv||{})['mars-1'].s>=1"))
        check('Cosmodoku: Ergebnis lässt sich teilen',await ev("!!$('#cosmodokuShareB')&&cosmodokuShareText({mode:'camp',place:'Mars',mi:1,title:'X',time:200,stars:3}).includes('Mars 1')"))
        await pg.click('#cosmodokuToMap');await wait(800);check('Cosmodoku: Zurück auf der Karte ist der zweite Auftrag offen',await ev("$('#cosmodokuMap').classList.contains('on')&&cosmodokuMissionOpen(COSMODOKU_PLACES,0,1,cosmodokuCampGet())"))
        await ev("cosmodokuSave.set('camp',(()=>{const c={lv:{}};for(const p of COSMODOKU_PLACES.slice(0,5))for(const m of p.missions)c.lv[m.id]={s:2,t:99};return c})());cosmodokuOpen('orbit-1')");await wait(900)
        check('Cosmodoku: Erdorbit mit zwei Decks und zehn Personen, beide Decks passen aufs Brett',await ev("cosmodokuG.P.dk===2&&cosmodokuG.P.crew.length===10&&$('#cosmodokuBoard').getBoundingClientRect().bottom<=$('#cosmodokuTicker').getBoundingClientRect().top+2"))
        await ev("cosmodokuLeave();cosmodokuOpen('guertel-1')");await wait(800);await ev("for(const id of cosmodokuG.P.crew)cosmodokuG.st.place[id]=cosmodokuG.C.solution[id];cosmodokuDraw();cosmodokuWinCheck()");await wait(1800)
        for x in await ev("cosmodokuG.C.culprits"):await pg.click('#cosmodokuAccuse [data-id="%s"]'%x);await wait(200)
        await pg.click('#cosmodokuAccuseGo');await wait(200)
        await wait(700);check('Cosmodoku: Komplizen im Gürtel werden zu zweit beschuldigt',await ev("cosmodokuG.st.won&&cosmodokuG.C.culprits.length===2"))
        await ev("closeSheet();cosmodokuG=null;cosmodokuOpen('saturn-1')");await wait(900);check('Cosmodoku: Saturn mit voller Besatzung, 16 Personen',await ev("cosmodokuG.P.cap===2&&cosmodokuG.P.crew.length===16&&cosmodokuG.C.unique"))
        await ev("closeSheet();cosmodokuG=null;cosmodokuOpen('saturn-2')");await wait(900);await ev("for(const id of cosmodokuG.P.crew)cosmodokuG.st.place[id]=cosmodokuG.C.solution[id];cosmodokuDraw();cosmodokuWinCheck()");await wait(1800)
        check('Cosmodoku: Frage nach dem leeren Raum bietet Räume zur Wahl',await ev("sheetOpen&&cosmodokuG.C.answer.k==='room'&&document.querySelectorAll('#cosmodokuAccuse [data-id]').length===cosmodokuRooms(cosmodokuG.P).length"))
        await pg.click('#cosmodokuAccuse [data-id="%s"]'%(await ev("cosmodokuRooms(cosmodokuG.P).find(m=>m!==cosmodokuG.C.answer.v)")));await wait(200);await pg.click('#cosmodokuAccuseGo');await wait(300)
        check('Cosmodoku: Falscher Raum nennt, wer dort war',await ev("cosmodokuG.st.wrong===1&&$('#cosmodokuVerdict').textContent.length>10&&!cosmodokuG.st.won"))
        await pg.click('#cosmodokuAccuse [data-id="%s"]'%(await ev("cosmodokuG.C.answer.v")));await wait(200);await pg.click('#cosmodokuAccuseGo');await wait(900)
        check('Cosmodoku: Der leere Raum löst den Auftrag',await ev("cosmodokuG.st.won&&$('#sheet').textContent.includes('Kantine')"))
        await ev("closeSheet();cosmodokuG=null;cosmodokuOpen('orbit-4')");await wait(900);await ev("for(const id of cosmodokuG.P.crew)cosmodokuG.st.place[id]=cosmodokuG.C.solution[id];cosmodokuDraw();cosmodokuWinCheck()");await wait(1800)
        check('Cosmodoku: Zählfrage bietet Zahlen zur Wahl',await ev("sheetOpen&&cosmodokuG.C.answer.k==='number'&&!!$('#cosmodokuAccuse.cosmodokuNums [data-id=\"0\"]')"))
        await pg.click('#cosmodokuAccuse [data-id="%s"]'%(await ev("String(cosmodokuG.C.answer.v)")));await wait(200);await pg.click('#cosmodokuAccuseGo');await wait(900)
        check('Cosmodoku: Die richtige Zahl löst den Auftrag',await ev("cosmodokuG.st.won"))
        await ev("closeSheet();cosmodokuG=null;cosmodokuOpen('mond-4')");await wait(900);await ev("for(const id of cosmodokuG.P.crew)cosmodokuG.st.place[id]=cosmodokuG.C.solution[id];cosmodokuDraw();cosmodokuWinCheck()");await wait(1800)
        check('Cosmodoku: Objektfrage fragt nach der Koje',await ev("sheetOpen&&$('#sheet').textContent.includes('Koje')&&cosmodokuG.C.answer.v[0]==='Juno'"))
        await pg.click('#cosmodokuAccuse [data-id="Juno"]');await wait(200);await pg.click('#cosmodokuAccuseGo');await wait(900);check('Cosmodoku: Juno in der Koje löst den Auftrag',await ev("cosmodokuG.st.won"))
        await ev("closeSheet()");await wait(300)
        await ev("cosmodokuLeave();cosmodokuSave.set('camp',{lv:{'mars-1':{s:2,t:99}}})");await wait(400)
        await ev("cosmodokuOpen('mars-2')");await wait(800);await pg.click('#cosmodokuBoard [data-i="14"]');await wait(60);await pg.click('#cosmodokuBoard [data-i="14"]');await wait(400);await pg.click('#cosmodokuBack');await wait(500)
        check('Cosmodoku: Zurück aus einem Auftrag führt zur Karte',await ev("$('#cosmodokuMap').classList.contains('on')&&cosmodokuG===null"))
        await pg.click('#cosmodokuMapBack');await wait(600);check('Cosmodoku: Startseite bietet Weiterspielen an',await ev("!$('#cosmodokuCont').hidden&&$('#cosmodokuContInfo').textContent.includes('Mars 2')"))
        await pg.click('#cosmodokuCont');await wait(800);check('Cosmodoku: Weiterspielen setzt den Stand fort',await ev("cosmodokuG.key==='mars-2'&&Object.keys(cosmodokuG.st.place).length===1"));await pg.click('#cosmodokuBack');await wait(400);await ev("show('home')");await wait(400)
        await pg.click('#cosmodokuToday');await wait(600);check('Cosmodoku: Dienstplan mit drei Aufgaben und Sternbild der Woche',await ev("sheetOpen&&document.querySelectorAll('#cosmodokuTasks .cosmodokuTask').length===3&&!!$('#cosmodokuSkyCv')&&document.querySelectorAll('#cosmodokuWeek button').length===7"))
        await pg.click('#cosmodokuTFunk');await wait(900);check('Cosmodoku: Funkspruch startet als 6×6',await ev("cosmodokuG.def.mode==='funk'&&cosmodokuG.P.N===6"))
        await pg.click('#cosmodokuBoard [data-i="14"]');await wait(60);await pg.click('#cosmodokuBoard [data-i="14"]');await wait(300);await pg.click('#cosmodokuBoard [data-i="15"]');await wait(60);await pg.click('#cosmodokuBoard [data-i="15"]');await wait(300)
        await ev("for(const id of cosmodokuG.P.crew)cosmodokuG.st.place[id]=cosmodokuG.C.solution[id];cosmodokuDraw()");await pg.click('#cosmodokuBack');await wait(400)
        check('Cosmodoku: Funkspruch fragt vor dem Verlassen nach',await ev("sheetOpen&&!!$('#cosmodokuQuit')"));await pg.click('#cosmodokuQuit');await wait(400)
        await ev("cosmodokuOpen('rule-'+today())");await wait(900)
        check('Cosmodoku: Sonderregel des Tages greift',await ev("(()=>{const r=cosmodokuSpecialOf(today()).id,g=cosmodokuG;if(r==='stille')return $('#cosmodokuCheckB').disabled;if(r==='nebel')return cosmodokuVisible()<g.P.clues.length&&$('#cosmodokuClue').textContent.length>0;if(r==='ohnex'){cosmodokuTap(g.P.free[0]);return !g.st.marks[g.P.free[0]]}return g.rules.has('knapp')})()"))
        await ev("cosmodokuLeave()");await wait(400);await ev("cosmodokuOpen('day-'+today())");await wait(900)
        await ev("for(const id of cosmodokuG.P.crew)cosmodokuG.st.place[id]=cosmodokuG.C.solution[id];cosmodokuDraw();cosmodokuWinCheck()");await wait(1800)
        await pg.click('#cosmodokuAccuse [data-id="%s"]'%(await ev("cosmodokuG.C.culprit")));await wait(200);await pg.click('#cosmodokuAccuseGo');await wait(900)
        check('Cosmodoku: Fall des Tages gelöst, ein Stern leuchtet, die Serie beginnt',await ev("$('#sheet').textContent.includes('Fall des Tages gelöst')&&!!(cosmodokuSave.get('day',{})[today()]||{}).day&&cosmodokuStats().days.includes(today())"))
        await pg.click('#cosmodokuHome');await wait(600);check('Cosmodoku: Startseite zeigt 1/3 im Dienstplan',await ev("$('#cosmodokuTodayTag').textContent==='1/3'"))
        await pg.click('#cosmodokuSky');await wait(500);check('Cosmodoku: Sternkarte zeigt zwölf Sternbilder',await ev("sheetOpen&&document.querySelectorAll('#cosmodokuSkies canvas').length===12"))
        await pg.click('#cosmodokuSkies [data-s="orion"]');await wait(500);check('Cosmodoku: Sternbild öffnet mit Fundhilfe und Rückweg',await ev("sheetOpen&&!!document.querySelector('#cosmodokuSee')&&!!document.querySelector('#cosmodokuSkyBack')"))
        await pg.click('#cosmodokuSkyBack');await wait(500);check('Cosmodoku: zurück zur Sternkarte',await ev("document.querySelectorAll('#cosmodokuSkies canvas').length===12"));await ev("closeSheet()");await wait(400)
        await pg.click('#bAch');await wait(600);check('Cosmodoku: Logbuch mit Zahlen und erreichten Erfolgen',await ev("$('#cosmodokuRec').classList.contains('on')&&document.querySelectorAll('#cosmodokuRecList .cosmodokuAch').length===COSMODOKU_ACH_ALL.length&&document.querySelectorAll('#cosmodokuRecList .cosmodokuGot').length>=2"))
        await pg.click('#cosmodokuRecBack');await wait(400);await pg.click('#cosmodokuSim');await wait(500);await pg.click('#cosmodokuSegN [data-n="10"]');await pg.click('#cosmodokuGen');await wait(2000)
        check('Cosmodoku: Simulation 10×10 entsteht mit zehn Personen',await ev("cosmodokuG.def.mode==='sim'&&cosmodokuG.P.N===10&&cosmodokuG.P.crew.length===10&&cosmodokuG.C.unique"))
        await pg.click('#cosmodokuTip');await wait(300);check('Cosmodoku: erster Tipp nennt den Raum, oder gleich das Feld, wenn ein Hinweis den Raum schon verrät',await ev("cosmodokuG.st.tips===1&&((cosmodokuG.room!=null&&document.querySelectorAll('#cosmodokuBoard .cosmodokuHi').length>0)||cosmodokuG.glow>=0)"))
        await pg.click('#cosmodokuTip');await wait(300);check('Cosmodoku: zweiter Tipp zeigt das Feld ohne weiteren Abzug',await ev("cosmodokuG.st.tips===1&&cosmodokuG.glow>=0&&cosmodokuG.room==null"))
        await pg.click('#cosmodokuBack');await wait(400);check('Cosmodoku: Zurück aus der Simulation führt zur Startseite',await ev("$('#home').classList.contains('on')"));noerr('Cosmodoku')
        await ev("Shell.select('pixaku',true)");await wait(400)
        # ---------- Pixaku ----------
        # Frisch laden, falls der Grafikchip in den langen Abschnitten davor abgestürzt ist
        await fresh(0);await wait(900)
        print('Pixaku');await pg.click('#bArcade');await wait(700)
        check('Arcade startet mit Countdown und stehender Uhr',await ev("A&&A.hold===true&&A.time===75&&!$('#cdn').hidden"));await wait(3600)
        check('Nach dem Countdown läuft die Uhr',await ev("A&&A.hold===false&&A.time<75&&$('#cdn').hidden"))
        check('Arcade-Rätsel ist aufgebaut',await ev("G&&G.puz&&G.puz.rects.length>2"))
        solved=await ev("(async()=>{const lv=A.level,wait=ms=>new Promise(r=>setTimeout(r,ms));for(const r of G.puz.rects)commit(r.x,r.y,r.w,r.h);await wait(3000);return [A?A.level:null,lv,A?A.time:0]})()")
        check('Gelöstes Bild bringt die nächste Runde',solved[0] is not None and solved[0]>solved[1],solved)
        await ev("showBonus(14)");await wait(300);check('Bonustafel erscheint',await ev("!$('#bonus').hidden&&$('#bonus b').textContent.includes('14')"))
        await ev("endArcade(true)");await wait(1700)
        if await ev("!!document.querySelector('#aHome')"): await pg.click('#aHome')
        await wait(700);await pg.click('#bDaily');await wait(900)
        if await ev("sheetOpen"): await ev("document.querySelector('#tB').click()")
        await wait(2500);check('Tagesbild startet',await ev("$('#game').classList.contains('on')&&!!G&&!A"))
        h=await ev('''(async()=>{const r=[],warte=ms=>new Promise(f=>setTimeout(f,ms));for(const h of PIXAKU_HIMMEL){store.set('himmel',h.id);PixakuHimmel.zeige(pixakuHimmelFuer(G.meta));for(let i=0;i<150&&!(PixakuHimmel.aktuell===h.id&&PixakuHimmel.bereit&&$('#pxHimmel').classList.contains('an'));i++)await warte(100);r.push(PixakuHimmel.bereit&&$('#pxHimmel').classList.contains('an'))}
          store.set('himmel','ohne');PixakuHimmel.zeige(pixakuHimmelFuer(G.meta));await warte(700);r.push(!PixakuHimmel.bereit&&!$('#pxHimmel').classList.contains('an'));store.set('himmel','passend');return r})()''')
        check('Jeder Hintergrund lässt sich zeigen und ausschalten',len(h)>8 and all(h),h)
        # zwei freie Nachbarfelder suchen, damit der Test nicht vom Rätsel des Tages abhängt
        box=await ev("""(()=>{const r=bcv.getBoundingClientRect(),k=cw/(r.width||cw),free=c=>c.x>=0&&c.y>=0&&c.x<G.W&&c.y<G.H&&!blockedAt(c.x,c.y,1,1)&&!(G.rects.get(G.cellR[c.y*G.W+c.x])||{}).lock;
          for(let py=ch*.2;py<ch*.8;py+=3)for(let px=cw*.1;px<cw*.8;px+=3){const a=cellAt(px,py);if(!free(a))continue;for(let qx=px+3;qx<cw*.95;qx+=3){const b=cellAt(qx,py);if(b.y!==a.y||b.x>a.x+1)break;if(b.x===a.x+1&&free(b))return[r.left+px/k,r.top+py/k,r.left+qx/k,r.top+py/k]}}return null})()""")
        await pg.mouse.move(box[0],box[1]);await pg.mouse.down();await pg.mouse.move(box[2],box[3],steps=4);await pg.mouse.up();await wait(400)
        await pg.click('#gBack');await wait(900);check('Angefangenes Bild wird gespeichert',await ev("saves().length===1&&!$('#bCont').hidden"))
        bb=await ev("(()=>{const r=$('#contCv').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()");await pg.mouse.click(bb[0],bb[1]);await wait(1200)
        check('Tipp auf das Vorschaubild setzt direkt fort',await ev("$('#game').classList.contains('on')&&!sheetOpen"));noerr('Pixaku')
        await ev("history.back()");await wait(700);check('Zurück-Taste im laufenden Bild fragt nach',await ev("sheetOpen&&$('#sheet').textContent.includes('Spiel verlassen')"));await ev("closeSheet()");await wait(400)
        # ---------- Pias Quest ----------
        print('Pias Quest');await fresh(1)
        check('Startseite von Pias Quest mit eigenem Schriftzug',await ev("Shell.is('quest')&&$('#logo').width>50"))
        HINT="""(async()=>{const wait=ms=>new Promise(r=>setTimeout(r,ms)),t0=performance.now();while(!LB.won&&performance.now()-t0<90000){if(LB.roll||LB.dead||LB.queue.length){await wait(25);continue}const L=LB.L,fk=LB.fz.findIndex(v=>v);if(fk>=0){if(labNear(L,fk,LB.pos)){for(let d=0;d<4;d++){const s=labSlide(L,LB.pos,d,LB.mask);if(s.cells.length&&!s.dead&&!labNear(L,fk,s.end)){labMove(d);break}}}await wait(80);continue}const p=labNextPath(L,LB.pos,LB.painted,LB.mask);if(!p||!p.length){await wait(60);continue}labMove(p[0]);await wait(40)}return [LB.won,LB.moves,LB.left]})()"""
        async def start(n):
            await ev("closeSheet()");await wait(600);await ev("labStart(%d)"%n);await wait(3500)
        await start(3);r=await ev(HINT);await wait(3000);check('Level 3 lässt sich bis zum Sieg spielen',r[0],r);check('Sterne werden gespeichert',await ev("(labData().st[3]||0)>=1"))
        await start(4);await ev("labMove(0);labMove(2)");await wait(900);await ev("history.back()");await wait(700);check('Zurück-Taste im Level fragt nach',await ev("sheetOpen&&$('#sheet').textContent.includes('Level verlassen')"));await ev("closeSheet()");await wait(400)
        await start(61);r=await ev("""(async()=>{const wait=ms=>new Promise(r=>setTimeout(r,ms)),L=LB.L,idle=async()=>{let g=0;while((LB.roll||LB.queue.length||LB.dead)&&g++<400)await wait(20)};
          const bfs=goal=>{const seen=new Map([[LB.pos,[]]]),q=[LB.pos];while(q.length){const p=q.shift();for(let d=0;d<4;d++){const s=labSlide(L,p,d,LB.mask);if(!s.cells.length||s.dead)continue;const np=seen.get(p).concat(d);if(goal(s))return np;if(!seen.has(s.end)){seen.set(s.end,np);q.push(s.end)}}}return null};
          let p=bfs(s=>s.cells.includes(L.locks[0].k));for(const d of p){labMove(d);await wait(40);await idle()}const a=[LB.got,LB.dopen[0],$('#lInv').children.length,LB.doorK[0]];
          p=bfs(s=>s.cells.includes(L.locks[0].d));for(const d of p){labMove(d);await wait(40);await idle()}await wait(300);return [a,[LB.dopen[0],$('#lInv').children.length,LB.doorK[0]]]})()""")
        check('Schlüssel liegt im Inventar, das Tor bleibt zu',r[0]==[1,False,1,0],r[0]);check('Tor öffnet sich bei Ankunft, der Schlüssel ist verbraucht',r[1]==[True,0,1],r[1])
        n=await ev("(()=>{for(let n=31;n<120;n++){if(n%15===0)continue;const L=labGen(n);if(L.shields&&L.shields.length)return n}return 0})()");await start(n)
        r=await ev("""(async()=>{const wait=ms=>new Promise(r=>setTimeout(r,ms)),L=LB.L,sc=LB.shields[0].c,idle=async()=>{let g=0;while((LB.roll||LB.queue.length||LB.dead)&&g++<400)await wait(20)};
          const bfs=goal=>{const seen=new Map([[LB.pos+'/'+LB.mask,[]]]),q=[[LB.pos,LB.mask]];while(q.length){const[p,m]=q.shift();for(let d=0;d<4;d++){const s=labSlide(L,p,d,m);if(!s.cells.length)continue;const np=seen.get(p+'/'+m).concat(d);if(goal(s))return np;if(s.dead)continue;const nm=m|(s.keys||0),k=s.end+'/'+nm;if(!seen.has(k)){seen.set(k,np);q.push([s.end,nm])}}}return null};
          let p=bfs(s=>!s.dead&&s.cells.includes(sc));for(const d of p){labMove(d);await wait(40);await idle()}const a=LB.shield,lit=LB.total-LB.left;p=bfs(s=>s.dead);for(const d of p){labMove(d);await wait(40);await idle()}await wait(1300);await idle();
          const b=[LB.shield,LB.lost,LB.pos===L.start,LB.total-LB.left>=lit];p=bfs(s=>s.dead);for(const d of p){labMove(d);await wait(40);await idle()}await wait(1600);await idle();return [a,b,[LB.lost,LB.total-LB.left,labRate().s]]})()""")
        check('Schutzschild wird eingesammelt',r[0]==True,r);check('Sturz mit Schild: zurück zum Start, Licht bleibt',r[1]==[False,False,True,True],r[1]);check('Sturz ohne Schild: Level von vorn und ein Stern weniger',r[2][0]==True and r[2][1]==1 and r[2][2]==1,r[2]);noerr('Pias Quest')
        # ---------- Bosse ----------
        print('Bosse')
        for nm,lv in bots.LEVEL.items():
            await ev("closeSheet()");await wait(700);await ev("store.set('lbs',[]);labPlay(%d)"%lv);await wait(800)
            intro=await ev("!!document.querySelector('#lbGo')")
            if intro: await pg.click('#lbGo')
            await wait(4200);st=await ev("[!!LB.boss,LB.boss&&LB.boss.hp,LB.boss&&LB.boss.type,!!LAB.bo]")
            check('%s: Vorstellung, Arena und drei Leben'%nm,intro and st==[True,3,nm,True],st)
            if MODE=='alles':
                await ev(bots.COMMON)
                try: r=await asyncio.wait_for(ev(bots.BOTS[nm]),190)
                except Exception as e: r=['Zeit abgelaufen',str(e)[:80]]
                await wait(3200);check('%s: Bot besiegt den Boss'%nm,await ev("(labData().st[%d]||0)>=1"%lv),r)
            noerr(nm)
        # ---------- Filme ----------
        print('Filme');await ev("closeSheet();show('home')");await wait(600)
        for f in (FILMS if MODE=='alles' else ['intro','hafen']):
            await ev("window.__d=0;cinePlay('%s',()=>{window.__d=1})"%f);ok=False
            for _ in range(260):
                await wait(100)
                if await ev("window.__d===1"): ok=True;break
            check('Film %s läuft bis zum Ende'%f,ok)
        noerr('Filme');await b.close()
    bad=[r for r in results if not r[1]];print('\n%d Prüfungen, %d fehlgeschlagen'%(len(results),len(bad)))
    for r in bad: print('  FEHLER',r[0],r[2])
    sys.exit(1 if bad else 0)
asyncio.run(main())
