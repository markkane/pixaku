/* ---------- Schnittstelle zwischen Rahmen und Spielen ----------
   Jedes Spiel meldet sich mit Shell.register({...}) an. Der Rahmen kennt keine Spielnamen.
   Pflichtfelder:
     id        eindeutige Kennung in Kleinbuchstaben, zum Beispiel 'quest'
     name      Anzeigename in der Spielauswahl
     tagline   Zeile unter dem Schriftzug
     logo(anim,run)  zeichnet den Schriftzug in die Fläche #logo. run ist die laufende Nummer aus logoRun, damit alte Animationen enden.
     hero()    startet die Vorschau in der Fläche #hero. Sie endet selbst, sobald heroRun weiterzählt.
   Wahlweise:
     init()            einmal beim Start, nachdem alle Spiele angemeldet sind
     onHome()          vor jedem Anzeigen der Startseite: eigene Knöpfe und Zähler auffrischen
     onShow(id)        nach jedem Wechsel des Bildschirms, id ist die Kennung des neuen Bildschirms
     onResize()        nach einer Größenänderung des Fensters
     onBack()          Zurück-Taste des Geräts: liefert true, wenn das Spiel sie selbst behandelt hat
     scrollScreens     Liste eigener Bildschirme mit scrollbarem Inhalt
     onWake()          nach einer längeren Pause der App: gezeichnete Flächen erneuern
     onHide()          die Seite wird verlassen oder geschlossen: Stand sichern
     onSkin()          der Look wurde gewechselt: eigene Flächen neu zeichnen
     help()            öffnet die Spielregeln. Fehlt das Feld, verschwindet der Knopf mit dem Fragezeichen.
     records()         öffnet Erfolge und Rekorde. Fehlt das Feld, verschwindet der Pokal-Knopf.
     settingsRows()    liefert HTML für eigene Zeilen in den Einstellungen
     settingsButtons() liefert HTML für eigene Knöpfe am Fuß der Einstellungen
     settingsBind(el)  verdrahtet Zeilen und Knöpfe im geöffneten Blatt
   Die Einstellungen zeigen Ton, Look, Update und Version des Rahmens und dazu nur die Zeilen des gewählten Spiels.
   Das Menü eines Spiels liegt in games/<id>/html/menu.html und wird auf der Startseite in <div class="gmenu" data-game="<id>"> eingesetzt.
   Der Rahmen zeigt immer nur das Menü des gewählten Spiels.
   Eigener Look einer App (games/<id>/app/look.js, nur in den einzelnen Apps): Shell.look={...}, alle Felder wahlweise.
     layout()          ersetzt die Aufteilung der Startseite aus home.js. Der Look ordnet dann selbst an und setzt HOME.col und HOME.hh.
     druck(el,phase,x,y)  Finger auf einem Knopf ('ab'), losgelassen ('auf') oder weggezogen ('weg'), siehe druck.js
     klang(el,phase)   eigener Klang dazu, liefert dann true
     sheet(el,locked)  nach jedem Öffnen eines Blattes, bevor das Spiel es verdrahtet: Klassen setzen, Schmuck ergänzen
   Ohne Look bleibt das Feld leer und der Rahmen verhält sich wie immer. */
const Shell={games:[],cur:0,look:null,
  register(g){for(const k of['id','name','tagline','logo','hero'])if(!g[k])throw new Error('Spiel ohne Feld '+k);if(this.games.some(x=>x.id===g.id))throw new Error('Spiel doppelt angemeldet: '+g.id);this.games.push(g);return g},
  get game(){return this.games[this.cur]},
  /* Eigener Speicherbereich eines Spiels: Shell.store('kennung').get('rekord',0). Pixaku und Pias Quest nutzen aus Rücksicht auf alte Spielstände noch den gemeinsamen Bereich. */
  store(id){return{get:(k,d)=>store.get(id+'.'+k,d),set:(k,v)=>store.set(id+'.'+k,v),del:k=>store.del(id+'.'+k)}},
  is(id){return this.game&&this.game.id===id},
  each(hook,...a){for(const g of this.games)if(typeof g[hook]==='function')g[hook](...a)},
  /* Wählt ein Spiel nach Nummer oder Kennung. user: der Wechsel kommt von einer Eingabe und wird gespeichert und animiert. */
  select(which,user){let i=typeof which==='string'?this.games.findIndex(g=>g.id===which):which|0;const n=this.games.length;i=((i%n)+n)%n;this.cur=i;const g=this.game;if(user)store.set('game',i);
    for(const m of document.querySelectorAll('.gmenu'))m.classList.toggle('on',m.dataset.game===g.id);$('.hm').dataset.game=g.id;$('.tagline').textContent=g.tagline;$('#gLbl').textContent=g.name;
    $('#gDots').innerHTML=this.games.map((_,k)=>`<i${k===i?' class="on"':''}></i>`).join('');for(const b of[$('#gPrev'),$('#gNext')])b.hidden=n<2;$('#gDots').hidden=n<2;
$('#bAch').hidden=!g.records;$('#bHelp').hidden=!g.help;$('#home h1').textContent=g.name;
    if(g.onHome)g.onHome();if(user){const h=$('#hero');h.classList.remove('sw');void h.offsetWidth;h.classList.add('sw');sfx.tick();layoutHome();drawLogo(false);heroStart()}},
  /* Einmal beim Start: Spielauswahl verdrahten, gespeichertes Spiel wählen */
  init(){const z=$('.z2'),ar=d=>`<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;let p=null;z.addEventListener('pointerdown',e=>{p={x:e.clientX,y:e.clientY}});
    z.addEventListener('pointerup',e=>{if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p=null;if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.3)this.select(this.cur+(dx<0?1:-1),true)});
    $('#gPrev').innerHTML=ar('M15 5l-7 7 7 7');$('#gNext').innerHTML=ar('M9 5l7 7-7 7');$('#gPrev').onclick=e=>{e.stopPropagation();this.select(this.cur-1,true)};$('#gNext').onclick=e=>{e.stopPropagation();this.select(this.cur+1,true)};
    this.each('init');this.select(Math.min(this.games.length-1,+store.get('game',0)||0))}};
