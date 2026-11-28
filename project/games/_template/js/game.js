/* ================= __NAME__: Bildschirm, Eingabe, Anmeldung beim Rahmen =================
   Regeln für diese Datei:
   - Jeder Name auf oberster Ebene beginnt mit der Kennung __ID__, damit sich Spiele nicht in die Quere kommen.
   - Kein Zugriff auf Funktionen anderer Spiele. Erlaubt ist nur, was der Rahmen bietet: $, store, Shell, show, openSheet, closeSheet, toast, tone, sfx, I, celebrate, Shell3D, mulberry32, hashStr.
   - Gespeichert wird über Shell.store('__ID__'), nie direkt in localStorage. */
const __ID__Save=Shell.store('__ID__');
let __ID__State=null;
function __ID__Start(){__ID__State=__ID__New((Math.random()*2**32)>>>0);show('__ID__');__ID__Draw()}
function __ID__Draw(){const s=__ID__State,g=$('#__ID__Grid');if(!s)return;$('#__ID__Score').textContent=s.score;
  g.innerHTML=[...Array(__ID___SIZE*__ID___SIZE)].map((_,i)=>`<button data-i="${i}" class="${i===s.lit&&!s.over?'on':''}" aria-label="Feld ${i+1}"></button>`).join('')}
$('#__ID__Grid').onclick=e=>{const b=e.target.closest('[data-i]'),s=__ID__State;if(!b||!s||s.over)return;
  if(__ID__Tap(s,+b.dataset.i)){sfx.ok(4);__ID__Draw()}else{sfx.bad();const best=Math.max(__ID__Save.get('best',0),s.score);__ID__Save.set('best',best);__ID__Draw();
    const sh=openSheet(`<div class="sh-head"><h2>Vorbei</h2></div><p>Du hast ${s.score} Punkte erreicht. Dein Rekord liegt bei ${best}.</p><div class="btns"><button class="ghost" id="__ID__Home">Startseite</button><button class="primary" id="__ID__Again">Nochmal</button></div>`,true);
    sh.querySelector('#__ID__Again').onclick=()=>{closeSheet();__ID__Start()};sh.querySelector('#__ID__Home').onclick=()=>{closeSheet();__ID__State=null;show('home')}}};
function __ID__Help(){openSheet(`<div class="sh-head"><h2>So geht __NAME__</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div>
 <ul class="rules"><li><i>1</i><span>Tippe das leuchtende Feld an.</span></li><li><i>2</i><span>Jeder Treffer bringt einen Punkt, ein falscher Tipp beendet die Runde.</span></li></ul>`)}
/* Schriftzug auf der Startseite: der Name in großen Pixelbuchstaben. Ersetze das durch ein eigenes Logo. */
function __ID__Logo(anim,run){const cv=$('#logo'),W=HOME.col,H=Math.round(W*5/28),d=Math.min(3,devicePixelRatio||1);cv.style.width=W+'px';cv.style.height=H+'px';cv.width=W*d;cv.height=H*d;
  const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H);c.font=`700 ${Math.round(H*.7)}px 'Pixelify Sans',sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#2a0f3a';c.fillText('__NAME__',W/2+2,H/2+3);c.fillStyle='#ffc857';c.fillText('__NAME__',W/2,H/2)}
/* Vorschau auf der Startseite: ein ruhiges Bild des Spiels. Ersetze das durch eine eigene Animation, die endet, sobald heroRun weiterzählt. */
function __ID__Hero(){const run=++heroRun,cv=$('#hero'),c=cv.getContext('2d'),w=HOME.col,h=HOME.hh,d=Math.min(3,devicePixelRatio||1);cv.width=w*d;cv.height=h*d;c.setTransform(d,0,0,d,0,0);
  const n=__ID___SIZE,s=Math.min(w,h)*.22,x0=w/2-n*s/2,y0=h/2-n*s/2;(function f(now){if(run!==heroRun||!$('#home').classList.contains('on'))return;c.clearRect(0,0,w,h);const lit=Math.floor(now/900)%(n*n);
    for(let i=0;i<n*n;i++){c.fillStyle=i===lit?'#ffc857':'rgba(255,255,255,.12)';c.fillRect(x0+(i%n)*s+4,y0+Math.floor(i/n)*s+4,s-8,s-8)}if(!reduce)requestAnimationFrame(f)})(performance.now())}
$('#__ID__Play').onclick=__ID__Start;$('#__ID__Rules').onclick=__ID__Help;$('#__ID__Back').innerHTML=I.back;$('#__ID__Back').onclick=()=>{__ID__State=null;show('home')};
Shell.register({id:'__ID__',name:'__NAME__',tagline:'__TAGLINE__',logo:__ID__Logo,hero:__ID__Hero,help:__ID__Help,
  /* Startseite wird gezeigt: eigene Knöpfe auffrischen */
  onHome(){$('#__ID__Best').textContent='Rekord '+__ID__Save.get('best',0)},
  /* Bildschirm gewechselt */
  onShow(id){if(id==='__ID__')__ID__Draw()},
  /* Zurück-Taste des Geräts im laufenden Spiel */
  onBack(){if(!$('#__ID__').classList.contains('on'))return false;__ID__State=null;show('home');return true}});
