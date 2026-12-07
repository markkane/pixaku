/* ================= Cosmodoku: Tagesdienst, Sternbild der Woche, Sternkarte und Simulation =================
   Der Dienstplan hat drei Aufgaben, die um Mitternacht wechseln: Fall des Tages, Funkspruch und Sonderregel.
   Jeder gelöste Fall des Tages lässt einen Stern im Sternbild der Woche leuchten. Verpasste Tage lassen sich bis Sonntag nachholen. */
const cosmodokuWd=['mo','di','mi','do','fr','sa','so'].map(d=>cosmodokuT('wochentag.'+d));
const cosmodokuTn=(k,n,v)=>I18n.tn('cosmodoku.'+k,n,v);
/* Sternbild mit Vorwort in der Form, die der Satz braucht: im Großen Wagen, vom Löwen */
const cosmodokuSkyForm=(sky,f)=>cosmodokuT(`sternbild.${sky.id}.${f}`);
/* Zeichnet ein Sternbild: leuchtende Sterne mit Namen, Linien zwischen zwei leuchtenden Sternen, dunkle Sterne als Punkte */
function cosmodokuSkyDraw(cv,sky,lit,names){const d=Math.min(2,devicePixelRatio||1),W=cv.clientWidth||300,H=Math.round(W*.8);cv.style.height=H+'px';cv.width=W*d;cv.height=H*d;
  const c=cv.getContext('2d'),X=x=>x/100*W,Y=y=>y/80*H,rng=mulberry32(hashStr(sky.id));c.setTransform(d,0,0,d,0,0);c.fillStyle='#0b1030';c.fillRect(0,0,W,H);
  for(let i=0;i<60;i++){c.fillStyle=`rgba(200,210,255,${.15+rng()*.35})`;c.fillRect(rng()*W,rng()*H,1.2,1.2)}
  c.lineWidth=1.6;for(const[a,b]of sky.lines){const on=lit[a]&&lit[b];c.strokeStyle=on?'rgba(255,214,120,.85)':'rgba(150,165,220,.18)';c.setLineDash(on?[]:[3,4]);c.beginPath();c.moveTo(X(sky.stars[a][0]),Y(sky.stars[a][1]));c.lineTo(X(sky.stars[b][0]),Y(sky.stars[b][1]));c.stroke()}
  c.setLineDash([]);sky.stars.forEach(([x,y,n],k)=>{const on=lit[k];if(on){const gr=c.createRadialGradient(X(x),Y(y),0,X(x),Y(y),12);gr.addColorStop(0,'rgba(255,230,160,.9)');gr.addColorStop(1,'rgba(255,230,160,0)');c.fillStyle=gr;c.fillRect(X(x)-12,Y(y)-12,24,24)}
    c.fillStyle=on?'#fff6d8':'rgba(170,180,220,.45)';c.beginPath();c.arc(X(x),Y(y),on?3.2:2,0,7);c.fill();
    if(names&&on){c.font='600 10.5px Figtree,sans-serif';c.fillStyle='rgba(255,240,200,.85)';cosmodokuLabel(c,X(x),Y(y),n,sky.stars[k][3]||(x>70?'l':'r'))}});
  if(sky.obj&&lit.every(Boolean)){const[x,y,n]=sky.obj,gr=c.createRadialGradient(X(x),Y(y),0,X(x),Y(y),9);gr.addColorStop(0,'rgba(170,200,255,.55)');gr.addColorStop(1,'rgba(170,200,255,0)');c.fillStyle=gr;c.fillRect(X(x)-9,Y(y)-9,18,18);
    if(names){c.font='italic 600 9.5px Figtree,sans-serif';c.fillStyle='rgba(190,210,255,.8)';cosmodokuLabel(c,X(x),Y(y),n,sky.obj[3]||'R')}}}
/* Beschriftung neben einem Punkt: l und r schräg oben, L und R auf gleicher Höhe, T darüber, B darunter */
function cosmodokuLabel(c,x,y,n,d){const o={l:[-7,-6,'right'],r:[7,-6,'left'],L:[-8,4,'right'],R:[8,4,'left'],T:[0,-9,'center'],B:[0,16,'center']}[d]||[7,-6,'left'];c.textAlign=o[2];c.fillText(n,x+o[0],y+o[1])}
/* Monate als Text, etwa Dezember bis März */
function cosmodokuMonths(ms){if(ms.length===12)return cosmodokuT('ui.ganzes_jahr');const a=cosmodokuT('monat.'+ms[0]),b=cosmodokuT('monat.'+ms[ms.length-1]);return ms.length===1?a:cosmodokuT(ms.length===2?'ui.monate_zwei':'ui.monate_bis',{a,b})}
/* Stand des heutigen Dienstplans */
function cosmodokuTodayState(){const t=today(),e=cosmodokuDayGet()[t]||{};return{t,e,n:(e.day?1:0)+(e.funk?1:0)+(e.rule?1:0)}}
function cosmodokuTodaySheet(){const{t,e,n}=cosmodokuTodayState(),D=cosmodokuDayGet(),sp=cosmodokuSpecialOf(t),[N,d]=COSMODOKU_DAYPLAN[cosmodokuWeekday(t)],ws=cosmodokuWeekStart(t),sky=cosmodokuSkyOf(ws),
    lit=cosmodokuWeekLit(D,ws),ti=cosmodokuWeekday(t),sk=cosmodokuStreak(cosmodokuStats().days,t),row=(id,done,title,sub,right)=>`<button class="cosmodokuTask" id="${id}"><i class="${done?'cosmodokuGot':''}">✓</i><span><b>${I18n.esc(title)}</b><small>${I18n.esc(sub)}</small></span><em>${I18n.esc(right)}</em></button>`;
  const s=openSheet(`<div class="sh-head"><h2>${cosmodokuTH('ui.dienstplan')}</h2><button class="ib" data-x aria-label="${cosmodokuTH('ui.schliessen')}">${I.x}</button></div>
   <p>${n===3?cosmodokuTH('ui.alles_erledigt'):cosmodokuTH('ui.erledigt_teil',{n})}${sk.cur?' '+I18n.esc(cosmodokuTn('ui.serie',sk.cur)):''}</p>
   <div id="cosmodokuTasks">${row('cosmodokuTDay',e.day,cosmodokuT('tag.titel'),cosmodokuT('ui.tag_unter',{n:N,stufe:cosmodokuDiffName[d]}),e.day?fmt(e.day.t):cosmodokuT('ui.start'))}
   ${row('cosmodokuTFunk',e.funk,cosmodokuT('funk.titel'),cosmodokuT('ui.funk_unter'),e.funk?fmt(e.funk):cosmodokuT('ui.start'))}
   ${row('cosmodokuTRule',e.rule,cosmodokuT('sonderregel.titel',{name:sp.name}),sp.desc,cosmodokuT(e.rule?'ui.geloest':'ui.start'))}</div>
   <h3>${cosmodokuTH('ui.sternbild_woche')}<output>${cosmodokuTH('ui.sterne_von',{n:lit.filter(Boolean).length})}</output></h3>
   <canvas id="cosmodokuSkyCv"></canvas><div id="cosmodokuWeek">${cosmodokuWd.map((w,k)=>`<button data-k="${k}" class="${lit[k]?'cosmodokuGot':k===ti?'cosmodokuNow':''}"${k>ti?' disabled':''}>${w}</button>`).join('')}</div>
   <p>${cosmodokuTH('ui.woche_text',{im:cosmodokuSkyForm(sky,'im')})}</p>
   <p id="cosmodokuSee">${cosmodokuTH('ui.heute_abend',{text:sky.see})}</p>`);
  cosmodokuSkyDraw(s.querySelector('#cosmodokuSkyCv'),sky,lit,true);
  const go=key=>{closeSheet();cosmodokuOpen(key)};s.querySelector('#cosmodokuTDay').onclick=()=>go('day-'+t);s.querySelector('#cosmodokuTFunk').onclick=()=>go('funk-'+t);s.querySelector('#cosmodokuTRule').onclick=()=>go('rule-'+t);
  s.querySelector('#cosmodokuWeek').onclick=ev=>{const b=ev.target.closest('[data-k]');if(b&&!b.disabled)go('day-'+cosmodokuDateOf(cosmodokuDayNo(ws)+(+b.dataset.k)))}}
/* Ergebnis im Tagesdienst */
function cosmodokuDayWin(s,res,ep){const g=cosmodokuG,def=g.def,D=cosmodokuDayGet(),e=D[def.date]||{},ws=cosmodokuWeekStart(def.date),lit=cosmodokuWeekLit(D,ws),sky=cosmodokuSkyOf(ws),sk=cosmodokuStreak(cosmodokuStats().days,today());
  const head=cosmodokuTH(def.mode==='funk'?'ui.funk_geloest':def.mode==='rule'?'ui.regel_geschafft':'ui.tag_geloest');
  s.innerHTML=`<div class="sh-head"><h2>${head}</h2></div>${def.mode==='funk'?`<div id="cosmodokuBig">${fmt(g.st.time)}</div><p style="text-align:center">${cosmodokuTH('ui.funk_zeiten',{heute:fmt(e.funk||g.st.time),immer:fmt(cosmodokuStats().funkBest||g.st.time)})}</p>`:`<p class="story">${I18n.esc(ep)}</p>
   <div class="stats"><div><b>${fmt(g.st.time)}</b><span>${cosmodokuTH('ui.zeit')}</span></div><div><b>${g.st.tips}</b><span>${cosmodokuTH('ui.tipps')}</span></div><div><b>${g.st.wrong}</b><span>${cosmodokuTH('ui.fehlverdacht')}</span></div></div>`}
   ${def.mode==='day'?`<canvas id="cosmodokuSkyCv"></canvas><p style="text-align:center">${res.sky?cosmodokuTH('ui.sternbild_fertig',{name:sky.name}):cosmodokuTH('ui.stern_leuchtet',{stern:sky.stars[cosmodokuWeekday(def.date)][2],n:lit.filter(Boolean).length,im:cosmodokuSkyForm(sky,'im')})}${sk.cur>1?' '+I18n.esc(cosmodokuTn('ui.serie_kurz',sk.cur)):''}</p>`:''}
   ${res.sky?`<p id="cosmodokuSkyGift">${cosmodokuTH('ui.sage_wartet',{vom:cosmodokuSkyForm(sky,'vom')})}</p>`:''}
   <div class="btns"><button class="ghost" id="cosmodokuHome">${cosmodokuTH('ui.startseite')}</button><button class="primary" id="cosmodokuPlan">${cosmodokuTH(def.mode==='funk'?'ui.noch_einmal':res.sky?'ui.sage_lesen':'ui.zum_dienstplan')}</button></div>`;
  cosmodokuShareBtn(s,{mode:def.mode,date:def.date,N:def.N,decks:def.decks,diff:def.diff,time:g.st.time,tips:g.st.tips,stars:res.stars,lit:def.mode==='day'?lit:null,skyName:sky.name,streak:sk.cur});
  if(def.mode==='day')cosmodokuSkyDraw(s.querySelector('#cosmodokuSkyCv'),sky,lit,true);if(res.sky)celebrate(['#ffc857','#fff3c8','#c9d4ff'],4,700);
  s.querySelector('#cosmodokuHome').onclick=()=>{closeSheet();cosmodokuG=null;show('home')};
  s.querySelector('#cosmodokuPlan').onclick=()=>{closeSheet();const k=g.key;cosmodokuG=null;show('home');if(def.mode==='funk')cosmodokuOpen(k);else if(res.sky)cosmodokuSkyInfo(sky.id);else cosmodokuTodaySheet()}}
/* Sternkarte: das Sternbild dieser Woche und alle vollendeten. Ein Tipp auf eine Karte öffnet das Sternbild mit Sage und Wissen. */
function cosmodokuSkyNow(){const S=cosmodokuStats(),ws=cosmodokuWeekStart(today());return{S,cur:cosmodokuSkyOf(ws),lit:cosmodokuWeekLit(cosmodokuDayGet(),ws),seen:new Set(S.skies.map(x=>x.id))}}
function cosmodokuSkySheet(){const{S,cur,lit,seen}=cosmodokuSkyNow(),kinds=seen.size;
  const s=openSheet(`<div class="sh-head"><h2>${cosmodokuTH('ui.sternkarte')}</h2><button class="ib" data-x aria-label="${cosmodokuTH('ui.schliessen')}">${I.x}</button></div>
   <p>${kinds?cosmodokuTH('ui.entdeckt_n',{n:kinds,gesamt:COSMODOKU_SKY.length}):cosmodokuTH('ui.noch_keins')} ${cosmodokuTH('ui.sternkarte_text',{n:lit.filter(Boolean).length,im:cosmodokuSkyForm(cur,'im')})}</p>
   <div id="cosmodokuSkies">${COSMODOKU_SKY.map(k=>`<button class="glass${seen.has(k.id)?' cosmodokuGot':''}${k.id===cur.id?' cosmodokuNow':''}" data-s="${k.id}"><canvas></canvas><b>${I18n.esc(k.name)}</b><small>${k.id===cur.id?cosmodokuTH('ui.sternbild_dieser_woche'):seen.has(k.id)?cosmodokuTH('ui.entdeckt'):cosmodokuTH('ui.abends',{monate:cosmodokuMonths(k.months)})}</small></button>`).join('')}</div>`);
  s.querySelectorAll('[data-s]').forEach(b=>{const k=COSMODOKU_SKY.find(x=>x.id===b.dataset.s);cosmodokuSkyDraw(b.querySelector('canvas'),k,seen.has(k.id)?k.stars.map(()=>true):k.id===cur.id?lit:k.stars.map(()=>false),false);b.onclick=()=>cosmodokuSkyInfo(k.id)})}
function cosmodokuSkyInfo(id){const{cur,lit,seen}=cosmodokuSkyNow(),k=COSMODOKU_SKY.find(x=>x.id===id),got=seen.has(id),on=got?k.stars.map(()=>true):id===cur.id?lit:k.stars.map(()=>false);
  const s=openSheet(`<div class="sh-head"><button class="ib" id="cosmodokuSkyBack" aria-label="${cosmodokuTH('ui.zurueck')}">${I.back}</button><h2>${I18n.esc(k.name)}</h2><button class="ib" data-x aria-label="${cosmodokuTH('ui.schliessen')}">${I.x}</button></div>
   <canvas id="cosmodokuSkyCv"></canvas>
   <p id="cosmodokuSee">${cosmodokuTH('ui.abends_sehen',{monate:cosmodokuMonths(k.months),text:k.see})}</p>
   ${got?`<h3>${cosmodokuTH('ui.die_sage')}</h3><p>${I18n.esc(k.myth)}</p><h3>${cosmodokuTH('ui.gut_zu_wissen')}</h3><p>${I18n.esc(k.fact)}</p><p id="cosmodokuNames">${k.stars.map(x=>x[2]).join(' · ')}${k.obj?' · '+k.obj[2]:''}</p>`
     :`<p>${cosmodokuTH(id===cur.id?'ui.sky_jetzt':'ui.sky_spaeter')}</p>`}`);
  cosmodokuSkyDraw(s.querySelector('#cosmodokuSkyCv'),k,on,true);s.querySelector('#cosmodokuSkyBack').onclick=cosmodokuSkySheet}
/* Simulation: Größe und Stufe wählen, der Bordcomputer erzeugt ein geprüftes Rätsel */
function cosmodokuSimSheet(){const pick=Object.assign({N:8,d:'mittel',l:0},cosmodokuSave.get('sim',{})),best=cosmodokuStats().best;
  const s=openSheet(`<div class="sh-head"><h2>${cosmodokuTH('ui.simulation')}</h2><button class="ib" data-x aria-label="${cosmodokuTH('ui.schliessen')}">${I.x}</button></div>
  <p>${cosmodokuTH('ui.sim_text')}</p>
  <h3>${cosmodokuTH('ui.groesse_titel')}</h3><div class="seg" id="cosmodokuSegN">${[6,7,8,9,10].map(n=>`<button data-n="${n}">${n}×${n}</button>`).join('')}</div>
  <h3>${cosmodokuTH('ui.schwierigkeit')}<output id="cosmodokuBestOut"></output></h3><div class="seg" id="cosmodokuSegD">${COSMODOKU_DIFFS.map(d=>`<button data-d="${d}">${cosmodokuDiffName[d]}</button>`).join('')}</div>
  <h3>${cosmodokuTH('ui.luegner_titel')}</h3><div class="seg" id="cosmodokuSegL"><button data-l="0">${cosmodokuTH('ui.luegner_ohne')}</button><button data-l="1">${cosmodokuTH('ui.luegner_mit')}</button></div>
  <button class="primary" id="cosmodokuGen">${cosmodokuTH('ui.sim_starten')}</button>`);
  const sync=()=>{for(const b of s.querySelectorAll('#cosmodokuSegN button'))b.classList.toggle('sel',+b.dataset.n===pick.N);for(const b of s.querySelectorAll('#cosmodokuSegD button'))b.classList.toggle('sel',b.dataset.d===pick.d);for(const b of s.querySelectorAll('#cosmodokuSegL button'))b.classList.toggle('sel',+b.dataset.l===pick.l);
    const t=best[pick.N+'-'+pick.d];s.querySelector('#cosmodokuBestOut').textContent=t?cosmodokuT('ui.bestzeit_kurz',{zeit:fmt(t)}):''};sync();
  s.querySelector('#cosmodokuSegN').onclick=e=>{const b=e.target.closest('[data-n]');if(b){pick.N=+b.dataset.n;sync()}};
  s.querySelector('#cosmodokuSegD').onclick=e=>{const b=e.target.closest('[data-d]');if(b){pick.d=b.dataset.d;sync()}};
  s.querySelector('#cosmodokuSegL').onclick=e=>{const b=e.target.closest('[data-l]');if(b){pick.l=+b.dataset.l;sync()}};
  s.querySelector('#cosmodokuGen').onclick=()=>{cosmodokuSave.set('sim',pick);cosmodokuSave.del('sv.sim');closeSheet();loader(true,cosmodokuT('ui.rechnet'));
    setTimeout(()=>{const def=cosmodokuGenerate(pick.N,pick.d,(Math.random()*2**32)>>>0,pick.l?{liar:1}:undefined);loader(false);if(!def){toast(cosmodokuT('ui.sim_fehler'));return}
      cosmodokuOpen('sim',Object.assign(def,{key:'sim',mode:'sim'}))},30)}}
