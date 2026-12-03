/* ================= Cosmodoku: Tagesdienst, Sternbild der Woche, Sternkarte und Simulation =================
   Der Dienstplan hat drei Aufgaben, die um Mitternacht wechseln: Fall des Tages, Funkspruch und Sonderregel.
   Jeder gelöste Fall des Tages lässt einen Stern im Sternbild der Woche leuchten. Verpasste Tage lassen sich bis Sonntag nachholen. */
const cosmodokuWd=['Mo','Di','Mi','Do','Fr','Sa','So'];
/* Zeichnet ein Sternbild: leuchtende Sterne mit Namen, Linien zwischen zwei leuchtenden Sternen, dunkle Sterne als Punkte */
function cosmodokuSkyDraw(cv,sky,lit,names){const d=Math.min(2,devicePixelRatio||1),W=cv.clientWidth||300,H=Math.round(W*.8);cv.style.height=H+'px';cv.width=W*d;cv.height=H*d;
  const c=cv.getContext('2d'),X=x=>x/100*W,Y=y=>y/80*H,rng=mulberry32(hashStr(sky.id));c.setTransform(d,0,0,d,0,0);c.fillStyle='#0b1030';c.fillRect(0,0,W,H);
  for(let i=0;i<60;i++){c.fillStyle=`rgba(200,210,255,${.15+rng()*.35})`;c.fillRect(rng()*W,rng()*H,1.2,1.2)}
  c.lineWidth=1.6;for(const[a,b]of sky.lines){const on=lit[a]&&lit[b];c.strokeStyle=on?'rgba(255,214,120,.85)':'rgba(150,165,220,.18)';c.setLineDash(on?[]:[3,4]);c.beginPath();c.moveTo(X(sky.stars[a][0]),Y(sky.stars[a][1]));c.lineTo(X(sky.stars[b][0]),Y(sky.stars[b][1]));c.stroke()}
  c.setLineDash([]);sky.stars.forEach(([x,y,n],k)=>{const on=lit[k];if(on){const gr=c.createRadialGradient(X(x),Y(y),0,X(x),Y(y),12);gr.addColorStop(0,'rgba(255,230,160,.9)');gr.addColorStop(1,'rgba(255,230,160,0)');c.fillStyle=gr;c.fillRect(X(x)-12,Y(y)-12,24,24)}
    c.fillStyle=on?'#fff6d8':'rgba(170,180,220,.45)';c.beginPath();c.arc(X(x),Y(y),on?3.2:2,0,7);c.fill();
    if(names&&on){c.font='600 10.5px Figtree,sans-serif';c.fillStyle='rgba(255,240,200,.85)';c.textAlign=x>70?'right':'left';c.fillText(n,X(x)+(x>70?-7:7),Y(y)-6)}})}
/* Stand des heutigen Dienstplans */
function cosmodokuTodayState(){const t=today(),e=cosmodokuDayGet()[t]||{};return{t,e,n:(e.day?1:0)+(e.funk?1:0)+(e.rule?1:0)}}
function cosmodokuTodaySheet(){const{t,e,n}=cosmodokuTodayState(),D=cosmodokuDayGet(),sp=cosmodokuSpecialOf(t),[N,d]=COSMODOKU_DAYPLAN[cosmodokuWeekday(t)],ws=cosmodokuWeekStart(t),sky=cosmodokuSkyOf(ws),
    lit=cosmodokuWeekLit(D,ws),ti=cosmodokuWeekday(t),sk=cosmodokuStreak(cosmodokuStats().days,t),row=(id,done,title,sub,right)=>`<button class="cosmodokuTask" id="${id}"><i class="${done?'cosmodokuGot':''}">✓</i><span><b>${title}</b><small>${sub}</small></span><em>${right}</em></button>`;
  const s=openSheet(`<div class="sh-head"><h2>Dienstplan</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div>
   <p>${n===3?'Alle drei Aufgaben für heute sind erledigt. Um Mitternacht gibt es neue.':`${n} von 3 Aufgaben erledigt. Um Mitternacht gibt es neue.`}${sk.cur?` Deine Serie: ${sk.cur} ${sk.cur===1?'Tag':'Tage'}.`:''}</p>
   <div id="cosmodokuTasks">${row('cosmodokuTDay',e.day,'Fall des Tages',`${N}×${N} ${cosmodokuDiffName[d]}, heute für alle gleich`,e.day?fmt(e.day.t):'Start')}
   ${row('cosmodokuTFunk',e.funk,'Funkspruch','6×6 auf Zeit, die Uhr läuft sichtbar',e.funk?fmt(e.funk):'Start')}
   ${row('cosmodokuTRule',e.rule,'Sonderregel: '+sp.name,sp.desc,e.rule?'gelöst':'Start')}</div>
   <h3>Sternbild der Woche<output>${lit.filter(Boolean).length} von 7 Sternen</output></h3>
   <canvas id="cosmodokuSkyCv"></canvas><div id="cosmodokuWeek">${cosmodokuWd.map((w,k)=>`<button data-k="${k}" class="${lit[k]?'cosmodokuGot':k===ti?'cosmodokuNow':''}"${k>ti?' disabled':''}>${w}</button>`).join('')}</div>
   <p>Jeder gelöste Fall des Tages lässt einen Stern im ${sky.name} leuchten. Verpasste Tage holst du bis Sonntag nach.</p>`);
  cosmodokuSkyDraw(s.querySelector('#cosmodokuSkyCv'),sky,lit,true);
  const go=key=>{closeSheet();cosmodokuOpen(key)};s.querySelector('#cosmodokuTDay').onclick=()=>go('day-'+t);s.querySelector('#cosmodokuTFunk').onclick=()=>go('funk-'+t);s.querySelector('#cosmodokuTRule').onclick=()=>go('rule-'+t);
  s.querySelector('#cosmodokuWeek').onclick=ev=>{const b=ev.target.closest('[data-k]');if(b&&!b.disabled)go('day-'+cosmodokuDateOf(cosmodokuDayNo(ws)+(+b.dataset.k)))}}
/* Ergebnis im Tagesdienst */
function cosmodokuDayWin(s,res,ep){const g=cosmodokuG,def=g.def,D=cosmodokuDayGet(),e=D[def.date]||{},ws=cosmodokuWeekStart(def.date),lit=cosmodokuWeekLit(D,ws),sky=cosmodokuSkyOf(ws),sk=cosmodokuStreak(cosmodokuStats().days,today());
  const head=def.mode==='funk'?'Funkspruch entschlüsselt':def.mode==='rule'?'Sonderregel geschafft':'Fall des Tages gelöst';
  s.innerHTML=`<div class="sh-head"><h2>${head}</h2></div>${def.mode==='funk'?`<div id="cosmodokuBig">${fmt(g.st.time)}</div><p style="text-align:center">Deine beste Zeit heute: ${fmt(e.funk||g.st.time)}. Deine beste überhaupt: ${fmt(cosmodokuStats().funkBest||g.st.time)}.</p>`:`<p class="story">${ep}</p>
   <div class="stats"><div><b>${fmt(g.st.time)}</b><span>Zeit</span></div><div><b>${g.st.tips}</b><span>Tipps</span></div><div><b>${g.st.wrong}</b><span>Fehlverdacht</span></div></div>`}
   ${def.mode==='day'?`<canvas id="cosmodokuSkyCv"></canvas><p style="text-align:center">${res.sky?`Das Sternbild ${sky.name} ist vollständig und steht jetzt in deiner Sternkarte.`:`${lit.filter(Boolean).length} von 7 Sternen im ${sky.name} leuchten.`}${sk.cur>1?` Serie: ${sk.cur} Tage.`:''}</p>`:''}
   <div class="btns"><button class="ghost" id="cosmodokuHome">Startseite</button><button class="primary" id="cosmodokuPlan">${def.mode==='funk'?'Noch einmal':'Zum Dienstplan'}</button></div>`;
  if(def.mode==='day')cosmodokuSkyDraw(s.querySelector('#cosmodokuSkyCv'),sky,lit,true);
  s.querySelector('#cosmodokuHome').onclick=()=>{closeSheet();cosmodokuG=null;show('home')};
  s.querySelector('#cosmodokuPlan').onclick=()=>{closeSheet();const k=g.key;cosmodokuG=null;show('home');if(def.mode==='funk')cosmodokuOpen(k);else cosmodokuTodaySheet()}}
/* Sternkarte: das Sternbild dieser Woche und alle vollendeten */
function cosmodokuSkySheet(){const S=cosmodokuStats(),t=today(),ws=cosmodokuWeekStart(t),cur=cosmodokuSkyOf(ws),lit=cosmodokuWeekLit(cosmodokuDayGet(),ws),seen=new Set(S.skies.map(x=>x.id));
  const s=openSheet(`<div class="sh-head"><h2>Sternkarte</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div>
   <p>${S.skies.length?`Du hast ${S.skies.length} ${S.skies.length===1?'Sternbild':'Sternbilder'} vollendet.`:'Noch ist kein Sternbild vollständig.'} Diese Woche leuchten ${lit.filter(Boolean).length} von 7 Sternen im ${cur.name}.</p>
   <div id="cosmodokuSkies">${COSMODOKU_SKY.map(k=>`<div class="glass${seen.has(k.id)?' cosmodokuGot':''}"><canvas data-s="${k.id}"></canvas><b>${k.name}</b><small>${seen.has(k.id)?k.fact:k.id===cur.id?'Dieses Sternbild leuchtet diese Woche auf. Löse jeden Tag den Fall des Tages.':'Noch nicht entdeckt. Es kommt in einer der nächsten Wochen.'}</small></div>`).join('')}</div>`);
  s.querySelectorAll('[data-s]').forEach(cv=>{const k=COSMODOKU_SKY.find(x=>x.id===cv.dataset.s);cosmodokuSkyDraw(cv,k,seen.has(k.id)?k.stars.map(()=>true):k.id===cur.id?lit:k.stars.map(()=>false),seen.has(k.id))})}
/* Simulation: Größe und Stufe wählen, der Bordcomputer erzeugt ein geprüftes Rätsel */
function cosmodokuSimSheet(){const pick=Object.assign({N:8,d:'mittel'},cosmodokuSave.get('sim',{})),best=cosmodokuStats().best;
  const s=openSheet(`<div class="sh-head"><h2>Simulation</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div>
  <p>Der Bordcomputer erzeugt einen neuen Fall in einer zufälligen Basis. Jeder ist geprüft: genau eine Lösung, ohne Raten lösbar.</p>
  <h3>Größe</h3><div class="seg" id="cosmodokuSegN">${[6,7,8,9,10].map(n=>`<button data-n="${n}">${n}×${n}</button>`).join('')}</div>
  <h3>Schwierigkeit<output id="cosmodokuBestOut"></output></h3><div class="seg" id="cosmodokuSegD">${COSMODOKU_DIFFS.map(d=>`<button data-d="${d}">${cosmodokuDiffName[d]}</button>`).join('')}</div>
  <button class="primary" id="cosmodokuGen">Simulation starten</button>`);
  const sync=()=>{for(const b of s.querySelectorAll('#cosmodokuSegN button'))b.classList.toggle('sel',+b.dataset.n===pick.N);for(const b of s.querySelectorAll('#cosmodokuSegD button'))b.classList.toggle('sel',b.dataset.d===pick.d);
    const t=best[pick.N+'-'+pick.d];s.querySelector('#cosmodokuBestOut').textContent=t?'Bestzeit '+fmt(t):''};sync();
  s.querySelector('#cosmodokuSegN').onclick=e=>{const b=e.target.closest('[data-n]');if(b){pick.N=+b.dataset.n;sync()}};
  s.querySelector('#cosmodokuSegD').onclick=e=>{const b=e.target.closest('[data-d]');if(b){pick.d=b.dataset.d;sync()}};
  s.querySelector('#cosmodokuGen').onclick=()=>{cosmodokuSave.set('sim',pick);cosmodokuSave.del('sv.sim');closeSheet();loader(true,'Bordcomputer rechnet');
    setTimeout(()=>{const def=cosmodokuGenerate(pick.N,pick.d,(Math.random()*2**32)>>>0);loader(false);if(!def){toast('Das hat nicht geklappt. Bitte noch einmal versuchen.');return}
      cosmodokuOpen('sim',Object.assign(def,{key:'sim',mode:'sim'}))},30)}}
