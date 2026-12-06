/* ================= Cosmodoku: Startseite, Schriftzug, Vorschau, Spielregeln und Anmeldung beim Rahmen ================= */
/* Menü auffrischen: Weiterspielen, Sterne der Kampagne, Stand des Dienstplans, Zahl der Sternbilder */
function cosmodokuHome(){const cur=cosmodokuSave.get('cur',null),sv=cur&&cur.key?cosmodokuSave.get('sv.'+cur.key,null):null,run=!!(sv&&!sv.won&&Object.keys(sv.place).length&&!/^funk-/.test(cur.key)&&(cur.key!=='sim'||cur.def)),camp=cosmodokuCampGet(),S=cosmodokuStats(),{n}=cosmodokuTodayState();
  $('#cosmodokuCont').hidden=!run;$('#cosmodokuCamp').classList.toggle('go',!run);
  if(run){const def=cosmodokuDefOf(cur.key);$('#cosmodokuContInfo').textContent=def?`${cosmodokuHeadline(def)}, ${Object.keys(sv.place).length} von ${def.crew.length} gesetzt`:''}
  const st=cosmodokuCampStars(camp);$('#cosmodokuCampTag').hidden=!st;$('#cosmodokuCampTag').textContent='★ '+st;
  $('#cosmodokuTodayTag').textContent=n===3?'Fertig':n+'/3';$('#cosmodokuTodayTag').classList.toggle('done',n===3);
  $('#cosmodokuSkyTag').hidden=!S.skies.length;$('#cosmodokuSkyTag').textContent=S.skies.length}
$('#cosmodokuCont').onclick=()=>{const cur=cosmodokuSave.get('cur',null);if(cur&&cur.key)cosmodokuOpen(cur.key,cur.key==='sim'?cur.def:null)};
/* Beim ersten Besuch der Kampagne beginnt die Reise mit der Geschichte des Mars */
$('#cosmodokuCamp').onclick=()=>{if(cosmodokuNeedTut()){cosmodokuTutStart();return}show('cosmodokuMap');const camp=cosmodokuCampGet();if(!Object.keys(camp.lv).length&&!cosmodokuSave.get('seenCamp',0)){cosmodokuSave.set('seenCamp',1);setTimeout(()=>cosmodokuPlaceSheet(0),350)}};
$('#cosmodokuToday').onclick=()=>cosmodokuNeedTut()?cosmodokuTutStart():cosmodokuTodaySheet();$('#cosmodokuSim').onclick=cosmodokuSimSheet;$('#cosmodokuSky').onclick=cosmodokuSkySheet;

function cosmodokuHelp(){openSheet(`<div class="sh-head"><h2>So geht Cosmodoku</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div>
  <p>Auf einer Basis im All ist etwas passiert. Die Sensoren wissen, wo die Crew in diesem Moment stand, aber nicht, wer wo war. Finde mit den Hinweisen heraus, wer allein beim gesuchten Objekt war.</p>
  <ul class="rules"><li><i>1</i><span>In jeder Zeile und in jeder Spalte stand genau eine Person.</span></li>
  <li><i>2</i><span>Draußen stand niemand. Objekte mit ✕ sperren ihr Feld, auf Objekten mit ✓ darf man stehen. Welche das sind, zeigt im Spiel der Knopf „Legende“.</span></li>
  <li><i>3</i><span>„Neben“ heißt waagrecht oder senkrecht angrenzend, „schräg neben“ diagonal. „Nördlich“ heißt weiter oben, „westlich“ weiter links.</span></li>
  <li><i>4</i><span>Wähle unten eine Person. Einmal tippen setzt oder entfernt ein ✕, doppelt tippen setzt die Person oder nimmt sie wieder weg.</span></li>
  <li><i>5</i><span>Unter dem Brett blätterst du mit ‹ › durch die Hinweise. Ein Tipp auf den Hinweis zeigt alle auf einmal.</span></li>
  <li><i>6</i><span>Stehen alle richtig, beantwortest du die Frage des Falls.</span></li><li><i>★</i><span>Am Ende fragt der Fall, wer allein in einem Raum war, zum Beispiel allein im Labor mit dem Probenschrank. Direkt neben dem Objekt muss die Person dafür nicht stehen. Drei Sterne gibt es ohne Tipp und ohne Fehlverdacht innerhalb der Zielzeit.</span></li></ul>
  <h3>Spielarten</h3><p><b>Kampagne:</b> Die Reise der Ares führt von Ort zu Ort, jeder mit eigener Regel und eigenen Geschichten. <b>Heute:</b> drei Aufgaben, die um Mitternacht wechseln, und ein Sternbild pro Woche. <b>Simulation:</b> neue Fälle von 6×6 bis 10×10.</p>
  <p>Jedes Rätsel hat genau eine Lösung und lässt sich ohne Raten herleiten. Das prüft der Bordcomputer vor jedem Fall.</p>
  <div class="btns"><button class="primary" id="cosmodokuHelpTut">Einführung spielen</button></div>`).querySelector('#cosmodokuHelpTut').onclick=()=>{closeSheet();cosmodokuTutStart()}}
/* Schriftzug: Name in Pixelbuchstaben mit kleinem Mars davor */
function cosmodokuLogo(anim,run){const cv=$('#logo'),W=HOME.col,H=Math.round(W*5/28),d=Math.min(3,devicePixelRatio||1);cv.style.width=W+'px';cv.style.height=H+'px';cv.width=W*d;cv.height=H*d;
  const c=cv.getContext('2d'),t0=performance.now(),fs=Math.round(H*.62),r=H*.3;
  (function f(now){if(run!==logoRun)return;const k=anim&&!reduce?Math.min(1,(now-t0)/700):1,e=1-Math.pow(1-k,3);c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H);
    c.font=`700 ${fs}px 'Pixelify Sans',sans-serif`;c.textBaseline='middle';const tw=c.measureText('COSMODOKU').width,x0=(W-tw-r*2.6)/2+r*2.6,cx=x0-r*1.5,cy=H/2;
    const gr=c.createRadialGradient(cx-r*.35,cy-r*.4,r*.1,cx,cy,r);gr.addColorStop(0,'#ffc8a0');gr.addColorStop(.6,'#e07a4f');gr.addColorStop(1,'#9c4026');
    c.globalAlpha=e;c.fillStyle=gr;c.beginPath();c.arc(cx,cy+(1-e)*8,r,0,7);c.fill();c.fillStyle='rgba(150,60,30,.6)';c.beginPath();c.arc(cx-r*.3,cy-r*.2,r*.22,0,7);c.arc(cx+r*.35,cy+r*.35,r*.16,0,7);c.fill();
    c.fillStyle='#2a0f3a';c.fillText('COSMODOKU',x0+2,cy+3);const tg=c.createLinearGradient(x0,0,x0+tw,0);tg.addColorStop(0,'#ffdc80');tg.addColorStop(1,'#ff8a5c');c.fillStyle=tg;c.fillText('COSMODOKU',x0,cy);c.globalAlpha=1;
    if(k<1)requestAnimationFrame(f)})(t0)}
/* Vorschau: der Grundriss von Fall 1, die Crew taucht nacheinander auf, darüber funkeln Sterne. Die Prüfung von Fall 1 wird nur einmal gerechnet. */
let cosmodokuHeroC=null;
function cosmodokuHero(){const run=++heroRun,cv=$('#hero'),c=cv.getContext('2d'),w=HOME.col,h=HOME.hh,d=Math.min(3,devicePixelRatio||1);cv.width=w*d;cv.height=h*d;
  const F=COSMODOKU_FALL1,P=cosmodokuPrep(F),C=cosmodokuHeroC||(cosmodokuHeroC=cosmodokuCheck(F)),N=6,s=Math.floor(Math.min(w,h)*.8/N),x0=(w-N*s)/2,y0=(h-N*s)/2,stars=[...Array(40)].map(()=>[Math.random()*w,Math.random()*h,Math.random()*6]),t0=performance.now();
  (function f(now){if(run!==heroRun||!$('#home').classList.contains('on'))return;const t=(now-t0)/1000;c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
    for(const[x,y,p]of stars){c.fillStyle=`rgba(255,255,255,${.2+.5*Math.abs(Math.sin(t*.8+p))})`;c.fillRect(x,y,1.6,1.6)}
    for(let i=0;i<N*N;i++){const y=Math.floor(i/N),x=i%N,m=F.map[y][x];c.fillStyle=m==='#'?'#c8673f':COSMODOKU_MODS[F.mods[m]].col;c.fillRect(x0+x*s,y0+y*s,s,s);
      if(P.objAt[i]&&COSMODOKU_OBJS[P.objAt[i]].block){c.fillStyle='rgba(16,34,44,.25)';c.fillRect(x0+x*s+s*.3,y0+y*s+s*.3,s*.4,s*.4)}}
    c.strokeStyle='#10222c';c.lineWidth=2;for(let i=0;i<N*N;i++){const y=Math.floor(i/N),x=i%N,m=F.map[y][x];c.beginPath();
      if(x<N-1&&F.map[y][x+1]!==m){c.moveTo(x0+(x+1)*s,y0+y*s);c.lineTo(x0+(x+1)*s,y0+(y+1)*s)}if(y<N-1&&F.map[y+1][x]!==m){c.moveTo(x0+x*s,y0+(y+1)*s);c.lineTo(x0+(x+1)*s,y0+(y+1)*s)}c.stroke()}
    c.strokeRect(x0,y0,N*s,N*s);const cyc=reduce?99:t%9;
    C.order.forEach((id,k)=>{const age=cyc-.6-k*.7;if(age<0||cyc>8)return;const v=C.solution[id],cx=x0+(v%N+.5)*s,cy=y0+(Math.floor(v/N)+.5)*s,sc=Math.min(1,age*4);
      c.fillStyle=cosmodokuCrewBy[id].col;c.beginPath();c.arc(cx,cy,s*.38*sc,0,7);c.fill();c.fillStyle='#fff';c.font=`700 ${Math.round(s*.36*sc)}px Figtree,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(id[0],cx,cy+1)});
    if(!reduce)requestAnimationFrame(f)})(t0)}
/* Alte Stände des Tagesdienstes aufräumen, damit der Speicher nicht wächst. Die Schlüssel stehen in 'svDays'. */
function cosmodokuTidy(){const keep=cosmodokuDayNo(today())-14,list=cosmodokuSave.get('svDays',[]),rest=list.filter(k=>{const d=k.slice(-10);if(cosmodokuDayNo(d)>=keep)return true;cosmodokuSave.del('sv.'+k);return false});if(rest.length!==list.length)cosmodokuSave.set('svDays',rest)}

Shell.register({id:'cosmodoku',name:'Cosmodoku',tagline:'Logikrätsel zwischen den Sternen',logo:cosmodokuLogo,hero:cosmodokuHero,help:cosmodokuHelp,records(){show('cosmodokuRec')},onHome:cosmodokuHome,scrollScreens:['cosmodokuMap','cosmodokuRec'],
  init(){cosmodokuTidy()},
  /* Bildschirm gewechselt: Brett an die Größe anpassen, Karte und Logbuch zeichnen */
  onShow(id){if(id==='cosmodoku'&&cosmodokuG)requestAnimationFrame(()=>{cosmodokuLayout();cosmodokuAll();/* Nachmessen, sobald Crew-Leiste und Hinweis ihre Höhe haben */requestAnimationFrame(()=>{if(cosmodokuG){cosmodokuLayout();cosmodokuDraw()}})});if(id==='cosmodokuMap')requestAnimationFrame(cosmodokuMapRender);if(id==='cosmodokuRec')cosmodokuRecRender()},
  onResize(){if(cosmodokuG&&$('#cosmodoku').classList.contains('on')){cosmodokuLayout();cosmodokuDraw()}if($('#cosmodokuMap').classList.contains('on'))cosmodokuMapRender()},
  onWake(){if($('#cosmodokuMap').classList.contains('on'))cosmodokuMapRender()},
  onHide(){cosmodokuStore()},
  /* Zurück-Taste des Geräts: aus dem Spiel zur Karte oder Startseite, aus Karte und Logbuch zur Startseite */
  onBack(){if($('#cosmodoku').classList.contains('on')){if(cosmodokuG&&cosmodokuG.def.mode==='funk'&&!cosmodokuG.st.won&&Object.keys(cosmodokuG.st.place).length)navPush();cosmodokuLeave();return true}
    if($('#cosmodokuMap').classList.contains('on')||$('#cosmodokuRec').classList.contains('on')){show('home');return true}return false}});
