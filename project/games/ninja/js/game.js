/* ================= Ninja Gewinner 2033: Bildschirm, Eingabe, Zeichnen, Anmeldung beim Rahmen =================
   Die Regeln stehen in core.js. Hier wird nur gezeichnet, Eingabe gelesen und Ton gemacht. */
const ninjaSave=Shell.store('ninja');
const ninjaDesk=matchMedia('(hover:hover) and (pointer:fine)').matches;
const NINJA_TXT=ninjaDesk?{start:'',steps:'Leertaste oder Klick kurz vor der Kante zum Springen.',beam:'Pfeiltasten links und rechts halten die Balance. Mit der Maus: halten und ziehen.',bars:'Leertaste drücken zum Greifen und halten. Pfeiltasten holen Schwung, loslassen lässt los.',wall:'Leertaste halten zum Sprinten. Oben an der Wand nochmal drücken zum Greifen.',top:'Leertaste: Hau auf den Buzzer!'}:{start:'',steps:'Tippe kurz vor der Kante zum Springen.',beam:'Halten und nach links oder rechts ziehen, um die Balance zu halten.',bars:'Tippen zum Greifen und halten. Ziehen holt Schwung, loslassen lässt los.',wall:'Halten zum Sprinten. Oben an der Wand tippen zum Greifen.',top:'Hau auf den Buzzer!'};
let ninjaS=null,ninjaIn={down:false,tap:false,ix:0,sx:0},ninjaAuto=false,ninjaRaf=0,ninjaLast=0,ninjaCam=0,ninjaFx=[],ninjaAcc=0,ninjaEnd=0;
function ninjaStart(auto){ninjaAuto=!!auto;ninjaS=ninjaNew((Math.random()*2**32)>>>0);ninjaIn={down:false,tap:false,ix:0};ninjaKey={hold:false,l:false,r:false};ninjaPtr={down:false,ix:0,sx:0};ninjaCam=ninjaS.x-3.4;ninjaFx=[];ninjaAcc=0;ninjaEnd=0;show('ninja');ninjaHud();$('#ninjaHint').textContent=auto?'Vorführung: So läuft ein Profi.':'Los geht es!';
  cancelAnimationFrame(ninjaRaf);ninjaLast=performance.now();ninjaRaf=requestAnimationFrame(ninjaLoop)}
function ninjaStop(){cancelAnimationFrame(ninjaRaf);ninjaRaf=0;ninjaS=null}
function ninjaHud(){const S=ninjaS;if(!S)return;$('#ninjaTime').textContent=S.t.toFixed(1).replace('.',',');$('#ninjaSub').textContent='Stürze '+S.falls+(S.perfect?' · Flow '+S.perfect:'');$('#ninjaZone').textContent=ninjaZone(S.C,S.x).name}
function ninjaPuff(x,y,col,n,sp){for(let i=0;i<n;i++)ninjaFx.push({x,y,vx:(Math.random()-.5)*sp,vy:Math.random()*sp*.8,t:0,T:.5+Math.random()*.6,col,r:.08+Math.random()*.14})}
function ninjaEvents(S){for(const e of S.ev){
    if(e==='jump'){tone(520,.08,'triangle',.05);ninjaPuff(S.x,S.y,'#cfd8e0',5,2)}
    else if(e==='land'){tone(180,.06,'sine',.05);ninjaPuff(S.x,S.y,'#cfd8e0',6,2.4)}
    else if(e==='grab'){tone(700,.06,'square',.04);buzz(6)}
    else if(e==='flow'){tone(880,.1,'triangle',.06);tone(1320,.14,'triangle',.05,.07)}
    else if(e==='release')tone(420,.05,'sine',.04)
    else if(e==='fall'){sfx.bad();buzz(20);ninjaPuff(S.x,-1,'#7fd3ff',16,5);if(!ninjaAuto)toast(S.why==='beam'?'Balance verloren. Nochmal ab dem Balken.':'Platsch! Nochmal ab dem letzten Hindernis.',1500)}
    else if(e==='slip'){sfx.bad();if(!ninjaAuto)toast('Zu wenig Tempo oder zu spät gegriffen. Nochmal Anlauf nehmen.',1700)}
    else if(e==='top'){tone(660,.1,'triangle',.06);$('#ninjaHint').textContent=NINJA_TXT.top}
    else if(e==='zone'&&!ninjaAuto)$('#ninjaHint').textContent=NINJA_TXT[S.zone]||''
    else if(e==='buzz')ninjaFinish(S)}
  S.ev.length=0}
function ninjaFinish(S){ninjaEnd=performance.now();tone(140,.5,'sawtooth',.08);tone(523,.2,'triangle',.07,.1);tone(659,.2,'triangle',.07,.25);tone(784,.4,'triangle',.07,.4);buzz(40);
  for(const dx of[-1.6,1.6])for(let i=0;i<26;i++)ninjaFx.push({x:S.C.buzzer+dx,y:S.C.wall.h,vx:(Math.random()-.5)*1.2,vy:1.5+Math.random()*3,t:0,T:1.4+Math.random()*1.2,col:'#e8eef2',r:.25+Math.random()*.35,smoke:true});
  celebrate(['#ffc857','#ff5a4e','#58e6ff','#7dffb0','#ffffff'],5,200);$('#ninjaHint').textContent='';if(ninjaAuto)return;
  const m=ninjaMedal(S.t,S.falls),old=ninjaSave.get('best',0),best=old?Math.min(old,S.t):S.t;ninjaSave.set('best',best);ninjaSave.set('medal',Math.max(ninjaSave.get('medal',0),m));
  setTimeout(()=>{if(!ninjaS||ninjaS!==S)return;const sh=openSheet(`<div class="sh-head"><h2>Geschafft!</h2></div><p style="text-align:center;font:700 34px var(--display);color:var(--amber)">${S.t.toFixed(1).replace('.',',')} s</p>
    <p style="text-align:center">${['Parcours bezwungen.','Bronze! Schneller geht immer.','Silber! Stark gelaufen.','Gold! Fehlerfrei und pfeilschnell.'][m]} ${S.falls?S.falls+(S.falls===1?' Sturz':' Stürze'):'Kein Sturz'}${S.perfect?', '+S.perfect+' Stangen im Flow':''}.${!old||S.t<old?' Neue Bestzeit!':' Bestzeit: '+best.toFixed(1).replace('.',',')+' s.'}</p>
    <div class="btns"><button class="ghost" id="ninjaHome">Startseite</button><button class="primary" id="ninjaAgain">Nochmal</button></div>`,true);
    sh.querySelector('#ninjaAgain').onclick=()=>{closeSheet();ninjaStart(false)};sh.querySelector('#ninjaHome').onclick=()=>{closeSheet();ninjaStop();show('home')}},1700)}
function ninjaLoop(now){if(!ninjaS||!$('#ninja').classList.contains('on')){ninjaRaf=0;return}const S=ninjaS,dt=Math.min(.05,(now-ninjaLast)/1000);ninjaLast=now;
  if(ninjaAuto){ninjaAcc+=dt;while(ninjaAcc>=NINJA.H){ninjaAcc-=NINJA.H;ninjaTick(S,ninjaBot(S))}}else{ninjaRead();ninjaStep(S,ninjaIn,dt);ninjaIn.tap=false}
  ninjaEvents(S);for(const p of ninjaFx){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(!p.smoke)p.vy-=6*dt;else p.vx*=.98}ninjaFx=ninjaFx.filter(p=>p.t<p.T);
  ninjaHud();const cv=$('#ninjaCv'),d=Math.min(2,devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}
  const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);ninjaCam+=(S.x-3.4-ninjaCam)*Math.min(1,dt*6);ninjaDraw(c,W,H,S,ninjaCam,now/1000,ninjaFx,true);
  if(ninjaAuto&&S.done&&now-ninjaEnd>3200){ninjaStop();show('home');return}ninjaRaf=requestAnimationFrame(ninjaLoop)}
/* Zeichnet Halle, Parcours und Figur. Wird auch für die Vorschau auf der Startseite benutzt. */
function ninjaDraw(c,W,H,S,cam,t,fx,full){const C=S.C,u=Math.max(22,Math.min(46,W/11.5)),base=H*(full?.66:.74),X=x=>(x-cam)*u,Y=y=>base-y*u;
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0b1020');g.addColorStop(.6,'#1a1f3a');g.addColorStop(1,'#0a0e1a');c.fillStyle=g;c.fillRect(0,0,W,H);
  /* Scheinwerfer und Traverse */
  for(let k=Math.floor(cam/7)-1;k<cam/7+W/u/7+1;k++){const x=X(k*7+3.5),gr=c.createLinearGradient(x,Y(6.4),x,Y(-1));gr.addColorStop(0,'rgba(255,220,150,.22)');gr.addColorStop(1,'rgba(255,220,150,0)');c.fillStyle=gr;c.beginPath();c.moveTo(x-u*.2,Y(6.4));c.lineTo(x+u*.2,Y(6.4));c.lineTo(x+u*2.2,Y(-1));c.lineTo(x-u*2.2,Y(-1));c.fill();c.fillStyle='#ffe9b0';c.fillRect(x-u*.22,Y(6.55),u*.44,u*.16)}
  c.strokeStyle='#39406a';c.lineWidth=u*.07;c.beginPath();c.moveTo(0,Y(6.6));c.lineTo(W,Y(6.6));c.moveTo(0,Y(7));c.lineTo(W,Y(7));for(let k=Math.floor(cam)-1;k<cam+W/u+1;k++){c.moveTo(X(k),Y(6.6));c.lineTo(X(k+.5),Y(7));c.lineTo(X(k+1),Y(6.6))}c.stroke();
  /* Publikum */
  c.fillStyle='rgba(255,255,255,.07)';for(let k=Math.floor(cam*.5)-2;k<cam*.5+W/u+2;k++)for(let r=0;r<3;r++){c.beginPath();c.arc((k+((r%2)*.5)-cam*.5)*u,Y(1.2+r*.55)-u*2.6,u*.16,0,7);c.fill()}
  /* Wasser */
  const wy=Y(-.9);c.fillStyle='#0c3a5c';c.fillRect(0,wy,W,H-wy);c.strokeStyle='rgba(140,220,255,.6)';c.lineWidth=2;c.beginPath();for(let x=0;x<=W;x+=8){const y=wy+Math.sin(x*.05+t*2)*2.5;x?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
  /* Plattformen */
  for(const p of C.plat){const x0=X(p.x0),x1=X(p.x1),y=Y(p.y);if(x1<-50||x0>W+50)continue;
    if(p.beam){c.fillStyle='#39406a';for(const s of[p.x0+.6,(p.x0+p.x1)/2,p.x1-.6])c.fillRect(X(s)-u*.08,y,u*.16,wy-y+6);c.fillStyle='#ffc857';c.fillRect(x0,y,x1-x0,u*.16);c.fillStyle='#b8781a';c.fillRect(x0,y+u*.16,x1-x0,u*.06)}
    else if(p.step){c.fillStyle='#39406a';c.fillRect((x0+x1)/2-u*.1,y,u*.2,wy-y+6);c.fillStyle='#e0403a';c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.lineTo(x1-u*.25,y+u*.45);c.lineTo(x0+u*.25,y+u*.45);c.fill();c.fillStyle='#fff6e6';c.fillRect(x0,y,x1-x0,u*.1)}
    else if(p.top){c.fillStyle='#232a4a';c.fillRect(x0,y,x1-x0+60,H);c.fillStyle='#ff7a2a';c.fillRect(x0,y,x1-x0+60,u*.14)}
    else{c.fillStyle='#232a4a';c.fillRect(x0,y,x1-x0,H);c.fillStyle='#ff7a2a';c.fillRect(x0,y,x1-x0,u*.14);c.fillStyle='rgba(255,255,255,.05)';for(let s=Math.ceil(p.x0);s<p.x1;s++)c.fillRect(X(s),y+u*.14,2,u*.6)}}
  /* Die Wand: gebogene Rampe */
  {const w=C.wall,x1=X(w.x),r=w.h*u;c.fillStyle='#2c3560';c.beginPath();c.moveTo(x1-r*.9,Y(0));c.quadraticCurveTo(x1,Y(0),x1,Y(w.h));c.lineTo(x1,Y(0));c.fill();c.strokeStyle='#ff7a2a';c.lineWidth=u*.1;c.beginPath();c.moveTo(x1-r*.9,Y(0));c.quadraticCurveTo(x1,Y(0),x1,Y(w.h));c.stroke();
    /* Buzzer */
    const bx=X(C.buzzer),by=Y(w.h);c.fillStyle='#8a94a4';c.fillRect(bx-u*.12,by-u*.9,u*.24,u*.9);c.fillStyle=S.done?'#ffd0c8':'#ff2a2a';c.beginPath();c.arc(bx,by-u*(S.done?.92:1),u*.32,Math.PI,0);c.fill();c.fillStyle='#5a0a0a';c.fillRect(bx-u*.36,by-u*(S.done?.92:1),u*.72,u*.1)}
  /* Stangen */
  C.bars.forEach((b,k)=>{const x=X(b.x),y=Y(b.y);c.strokeStyle='#39406a';c.lineWidth=u*.05;c.beginPath();c.moveTo(x-u*.3,Y(6.6));c.lineTo(x,y);c.lineTo(x+u*.3,Y(6.6));c.stroke();const near=S.mode==='air'&&ninjaBarInReach(S)===k;
    if(near){c.strokeStyle='rgba(125,255,176,.9)';c.lineWidth=3;c.beginPath();c.arc(x,y,u*.42,0,7);c.stroke()}c.fillStyle=S.bar===k?'#7dffb0':'#ffc857';c.beginPath();c.arc(x,y,u*.14,0,7);c.fill()});
  /* Effekte */
  for(const p of fx){const a=1-p.t/p.T;c.globalAlpha=Math.max(0,a)*(p.smoke?.55:.9);c.fillStyle=p.col;c.beginPath();c.arc(X(p.x),Y(p.y),u*p.r*(p.smoke?1+p.t*1.6:1),0,7);c.fill()}c.globalAlpha=1;
  ninjaMan(c,u,X,Y,S,t)}
/* Strichfigur mit Stirnband. Gelenke je nach Zustand. */
function ninjaMan(c,u,X,Y,S,t){const N=NINJA,C=S.C;let fx=S.x,fy=S.y,hip,sh,head,hl,hr,fl,fr,tilt=0;const P=(x,y)=>[x,y],ang=(o,a,l)=>[o[0]+Math.sin(a)*l,o[1]-Math.cos(a)*l];
  if(S.freeze>0&&S.falls&&S.mode==='run'&&Math.floor(t*10)%2)return;
  if(S.mode==='hang'){const b=C.bars[S.bar],a=S.th,lag=Math.max(-.6,Math.min(.6,-S.om*.09));hl=hr=P(b.x,b.y);sh=ang(hl,a,.5);hip=ang(sh,a+lag*.4,.62);fl=ang(hip,a+lag,.86);fr=ang(hip,a+lag*1.5+.12,.84);head=[sh[0]+Math.sin(a)*-.02,sh[1]+.2]}
  else if(S.mode==='wall'){const w=C.wall,k=Math.min(1,S.wallH/w.h),x=w.x-(1-k)*(1-k)*w.h*.55-.25;fx=x;fy=S.wallH;tilt=-.55*(.3+k);hip=[fx+Math.sin(tilt)*.95,fy+Math.cos(tilt)*.95];sh=[hip[0]+Math.sin(tilt)*.55,hip[1]+Math.cos(tilt)*.55];head=[sh[0]+Math.sin(tilt)*.24,sh[1]+Math.cos(tilt)*.24];const ph=t*16;fl=[fx+Math.sin(ph)*.25,fy+Math.max(0,Math.cos(ph))*.2];fr=[fx-Math.sin(ph)*.25,fy+Math.max(0,-Math.cos(ph))*.2];hl=[sh[0]+.35,sh[1]+.5];hr=[sh[0]+.2,sh[1]+.62]}
  else{tilt=S.mode==='run'?(ninjaGround(C,S.x,S.y)&&ninjaGround(C,S.x,S.y).beam?S.lean*.45:.16*(S.vx/N.RUN)):0;const p=ninjaGround(C,S.x,S.y),beam=S.mode==='run'&&p&&p.beam,top=S.mode==='run'&&p&&p.top;
    hip=[fx+Math.sin(tilt)*.95,fy+Math.cos(tilt)*.95];sh=[hip[0]+Math.sin(tilt)*.55,hip[1]+Math.cos(tilt)*.55];head=[sh[0]+Math.sin(tilt)*.24,sh[1]+Math.cos(tilt)*.24];
    if(S.mode==='air'){const up=S.zone==='bars';fl=[hip[0]+.3,hip[1]-.62];fr=[hip[0]-.22,hip[1]-.7];hl=up?[sh[0]+.08,sh[1]+.42]:[sh[0]+.42,sh[1]+.12];hr=up?[sh[0]-.06,sh[1]+.42]:[sh[0]-.34,sh[1]+.2]}
    else if(beam){const ph=S.x*5;fl=[fx+Math.sin(ph)*.16,fy];fr=[fx-Math.sin(ph)*.16,fy];const a=S.lean*.9;hl=[sh[0]+Math.cos(a)*.62,sh[1]+Math.sin(a)*.62-.05];hr=[sh[0]-Math.cos(a)*.62,sh[1]-Math.sin(a)*.62-.05]}
    else if(top&&(S.done||S.x>=C.buzzer-.55)){fl=[fx-.18,fy];fr=[fx+.18,fy];hl=S.done?[sh[0]+.3,sh[1]+.55]:[sh[0]+.5,sh[1]-.2+Math.sin(t*8)*.06];hr=S.done?[sh[0]-.3,sh[1]+.55]:[sh[0]-.2,sh[1]-.4]}
    else{const ph=S.x*2.7,sw=Math.min(1.25,S.vx/N.RUN);fl=[fx+Math.sin(ph)*.42*sw,fy+Math.max(0,Math.cos(ph))*.3];fr=[fx-Math.sin(ph)*.42*sw,fy+Math.max(0,-Math.cos(ph))*.3];hl=[sh[0]-Math.sin(ph)*.4*sw,sh[1]-.38];hr=[sh[0]+Math.sin(ph)*.4*sw,sh[1]-.38]}}
  const L=(a,b)=>{c.beginPath();c.moveTo(X(a[0]),Y(a[1]));c.lineTo(X(b[0]),Y(b[1]));c.stroke()},knee=(h,f,s)=>{const m=[(h[0]+f[0])/2+s*.16,(h[1]+f[1])/2+.06];c.beginPath();c.moveTo(X(h[0]),Y(h[1]));c.lineTo(X(m[0]),Y(m[1]));c.lineTo(X(f[0]),Y(f[1]));c.stroke()};
  c.lineCap='round';c.lineJoin='round';c.strokeStyle='#f4f7fb';c.lineWidth=u*.12;L(hip,sh);knee(hip,fl,1);knee(hip,fr,1);knee(sh,hl,-.4);knee(sh,hr,-.4);
  c.fillStyle='#f4f7fb';c.beginPath();c.arc(X(head[0]),Y(head[1]),u*.2,0,7);c.fill();
  /* Stirnband */
  c.strokeStyle='#ff2a4a';c.lineWidth=u*.08;c.beginPath();c.arc(X(head[0]),Y(head[1]),u*.2,-2.6,-.5);c.stroke();const wv=Math.sin(t*9)*.07,sp=Math.min(.5,Math.abs(S.vx)*.05+.12);c.beginPath();c.moveTo(X(head[0]-.17),Y(head[1]+.1));c.quadraticCurveTo(X(head[0]-.3-sp*.5),Y(head[1]+.16+wv),X(head[0]-.42-sp),Y(head[1]+.02-wv));c.stroke();
  /* Balance-Anzeige */
  if(S.mode==='run'){const p=ninjaGround(C,S.x,S.y);if(p&&p.beam){const cx=X(head[0]),cy=Y(head[1]+.75),r=u*.7;c.lineWidth=u*.09;c.strokeStyle='rgba(255,90,78,.8)';c.beginPath();c.arc(cx,cy,r,Math.PI*1.2,Math.PI*1.8);c.stroke();c.strokeStyle='rgba(125,255,176,.9)';c.beginPath();c.arc(cx,cy,r,Math.PI*1.38,Math.PI*1.62);c.stroke();const a=Math.PI*1.5+S.lean*.94;c.fillStyle='#fff';c.beginPath();c.arc(cx+Math.cos(a)*r,cy+Math.sin(a)*r,u*.11,0,7);c.fill()}}}
/* Eingabe: ein Finger. Aufsetzen ist ein Tipp, Halten und Ziehen steuert Balance und Schwung. */
let ninjaKey={hold:false,l:false,r:false},ninjaPtr={down:false,ix:0,sx:0};
function ninjaRead(){const S=ninjaS,k=ninjaKey,arrow=k.l||k.r;ninjaIn.down=ninjaPtr.down||k.hold||(arrow&&S&&S.mode!=='hang');ninjaIn.ix=ninjaPtr.down&&ninjaPtr.ix?ninjaPtr.ix:(k.r?1:0)-(k.l?1:0)}
{const el=$('#ninja');el.addEventListener('pointerdown',e=>{if(!ninjaS||ninjaAuto||e.target.closest('.bar')||(e.pointerType==='mouse'&&e.button!==0))return;e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch(x){}ninjaPtr.down=true;ninjaPtr.ix=0;ninjaPtr.sx=e.clientX;ninjaIn.tap=true});
  el.addEventListener('pointermove',e=>{if(ninjaPtr.down)ninjaPtr.ix=Math.max(-1,Math.min(1,(e.clientX-ninjaPtr.sx)/55))});const up=()=>{ninjaPtr.down=false;ninjaPtr.ix=0};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('contextmenu',e=>e.preventDefault());
  const key=(e,on)=>{if(!ninjaS||ninjaAuto||sheetOpen||!el.classList.contains('on'))return;const c=e.key;let hit=true;
    if(c===' '||c==='Enter'||c==='ArrowUp'||c==='w'||c==='W'){if(on&&!e.repeat)ninjaIn.tap=true;ninjaKey.hold=on}
    else if(c==='ArrowLeft'||c==='a'||c==='A')ninjaKey.l=on;else if(c==='ArrowRight'||c==='d'||c==='D')ninjaKey.r=on;
    else if(c==='Escape'&&on){ninjaStop();show('home')}else hit=false;if(hit)e.preventDefault()};
  addEventListener('keydown',e=>key(e,true));addEventListener('keyup',e=>key(e,false));addEventListener('blur',()=>{ninjaKey={hold:false,l:false,r:false};up()})}
function ninjaHelp(){openSheet(`<div class="sh-head"><h2>So geht Ninja Gewinner 2033</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div>
 <ul class="rules"><li><i>1</i><span><b>Inselsprung:</b> Die Figur läuft von allein. Tippe kurz vor der Kante, dann landet der Sprung auf der nächsten Insel.</span></li>
 <li><i>2</i><span><b>Wackelbalken:</b> Finger halten und nach links oder rechts ziehen. Halte den weißen Punkt im grünen Bereich.</span></li>
 <li><i>3</i><span><b>Hangelstangen:</b> Im Flug tippen, wenn die Stange grün aufleuchtet, und halten. Ziehen holt Schwung, loslassen lässt los, wieder tippen greift die nächste Stange. Wer im Schwung bleibt, schafft alle Stangen im Flow.</span></li>
 <li><i>4</i><span><b>Die Wand:</b> Halten zum Sprinten. Oben an der Wand tippen zum Greifen. Dann auf den Buzzer hauen.</span></li>
 <li><i>⌨</i><span><b>Am Computer:</b> Klicken und Halten mit der Maus wirkt wie der Finger. Auf der Tastatur ist die Leertaste das Tippen und Halten, die Pfeiltasten links und rechts sind das Ziehen.</span></li>
 <li><i>5</i><span>Wer ins Wasser fällt, startet am letzten Hindernis neu. Die Uhr läuft weiter. Gold gibt es unter 20 Sekunden ohne Sturz.</span></li></ul>`)}
/* Schriftzug: schräge Blockschrift mit Tempo-Streifen */
function ninjaLogo(anim,run){const cv=$('#logo'),W=HOME.col,H=Math.round(W*5/28),d=Math.min(3,devicePixelRatio||1);cv.style.width=W+'px';cv.style.height=H+'px';cv.width=W*d;cv.height=H*d;const c=cv.getContext('2d'),t0=performance.now();
  (function f(now){if(run!==logoRun)return;const k=anim&&!reduce?Math.min(1,(now-t0)/520):1,e=1-Math.pow(1-k,3);c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H);c.save();c.translate(W/2-(1-e)*W*.5,H/2);c.transform(1,0,-.2,1,0,0);
    c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';const f1=Math.round(H*.5),f2=Math.round(H*.36);
    c.fillStyle='rgba(255,122,42,.85)';for(let i=0;i<3;i++)c.fillRect(-W*.5+i*6,-H*.34+i*H*.2,W*(.2-i*.04)*e,H*.06);
    c.font=`700 ${f1}px 'Pixelify Sans',sans-serif`;c.lineWidth=H*.13;c.strokeStyle='#170a2a';c.strokeText('NINJA GEWINNER',0,-H*.16);const g=c.createLinearGradient(0,-H*.4,0,H*.1);g.addColorStop(0,'#fff6c8');g.addColorStop(.55,'#ffc21a');g.addColorStop(1,'#ff5a1a');c.fillStyle=g;c.fillText('NINJA GEWINNER',0,-H*.16);
    c.font=`700 ${f2}px 'PixNum','Pixelify Sans',sans-serif`;c.lineWidth=H*.1;c.strokeText('2033',W*.3,H*.3);c.fillStyle='#ff2a4a';c.fillText('2033',W*.3,H*.3);c.restore();if(k<1)requestAnimationFrame(f)})(t0)}
/* Vorschau auf der Startseite: Der Bot läuft den Parcours in Dauerschleife */
function ninjaHero(){const run=++heroRun,cv=$('#hero'),c=cv.getContext('2d'),w=HOME.col,h=HOME.hh,d=Math.min(3,devicePixelRatio||1);cv.width=w*d;cv.height=h*d;let S=ninjaNew(7),cam=S.x-3,last=performance.now(),acc=0,hold=0;
  (function f(now){if(run!==heroRun||!$('#home').classList.contains('on'))return;const dt=Math.min(.05,(now-last)/1000);last=now;acc+=dt;while(acc>=NINJA.H){acc-=NINJA.H;ninjaTick(S,ninjaBot(S))}S.ev.length=0;if(S.done&&(hold+=dt)>1.6){S=ninjaNew(7);hold=0;cam=S.x-3}
    cam+=(S.x-3-cam)*Math.min(1,dt*6);c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);c.save();c.beginPath();const r=SKIN==='rund'?18:0;c.rect(0,0,w,h);c.clip();ninjaDraw(c,w,h,S,cam,now/1000,[],false);c.restore();if(!reduce)requestAnimationFrame(f)})(last)}
$('#ninjaPlay').onclick=()=>ninjaStart(false);$('#ninjaDemo').onclick=()=>ninjaStart(true);$('#ninjaRules').onclick=ninjaHelp;$('#ninjaBack').innerHTML=I.back;$('#ninjaBack').onclick=()=>{ninjaStop();show('home')};
Shell.register({id:'ninja',name:'Ninja Gewinner 2033',tagline:'Trainiere für den Parcours',logo:ninjaLogo,hero:ninjaHero,help:ninjaHelp,
  onHome(){const b=ninjaSave.get('best',0),m=ninjaSave.get('medal',0);$('#ninjaBest').textContent=b?'Bestzeit '+b.toFixed(1).replace('.',',')+' s'+(m?' · '+['','Bronze','Silber','Gold'][m]:''):'Noch keine Bestzeit'},
  onShow(id){if(id!=='ninja')ninjaStop()},
  onBack(){if(!$('#ninja').classList.contains('on'))return false;ninjaStop();show('home');return true},
  onResize(){},onWake(){if(ninjaS)ninjaLast=performance.now()}});
