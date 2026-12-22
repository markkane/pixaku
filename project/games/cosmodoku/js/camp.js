/* ================= Cosmodoku: Kampagne „Die Reise der Ares“ =================
   Karte des Sonnensystems als bewegte Vektorillustration, darüber die Route, die Ares und Knöpfe für die Orte.
   Ein Ort öffnet ein Blatt mit seinen Aufträgen, ein Auftrag eine Einsatzbesprechung. Fortschritt in Shell.store('cosmodoku') unter 'camp': {lv:{<Auftrag>:{s,t}}} */
const cosmodokuCampGet=()=>Object.assign({lv:{}},cosmodokuSave.get('camp',{}));
/* Lage der Orte auf der Karte in Prozent der Breite und Höhe: Himmelskörper x, y und das Schild x, y.
   Muss zur Karte in art/illustrationen.vex passen (Szene „karte“, 600 × 1050). */
const COSMODOKU_MAPPOS={mars:[76,86,72,92.5],mond:[46,64,52,69],orbit:[30,72,26,79],guertel:[70,56,72,52],europa:[37,33,28,38.5],saturn:[50,8,50,15.5],rueckreise:[30,72,20,63]};
const cosmodokuPlaceDone=(pi,camp)=>{const p=COSMODOKU_PLACES[pi];return p.missions.length>0&&p.missions.every(m=>camp.lv[m.id])};
/* Der Ort, an dem die Ares gerade steht: der letzte offene Ort */
function cosmodokuCampCur(camp){let cur=0;COSMODOKU_PLACES.forEach((_,i)=>{if(cosmodokuPlaceOpen(COSMODOKU_PLACES,i,camp))cur=i});return cur}

/* ---------- Karte ---------- */
/* Route und Ares über der Karte: golden bis zum aktuellen Ort, danach blass. Die Ares schwebt am aktuellen Ort und schaut zum nächsten. */
function cosmodokuMapOver(cur,ares){const A=COSMODOKU_ART.karte,P=id=>[COSMODOKU_MAPPOS[id][0]/100*A.w,COSMODOKU_MAPPOS[id][1]/100*A.h];
  return(c,X,Y,S,t)=>{c.lineCap='round';
    for(let i=0;i<COSMODOKU_PLACES.length-1;i++){const[x0,y0]=P(COSMODOKU_PLACES[i].id),[x1,y1]=P(COSMODOKU_PLACES[i+1].id),k=(i%2?1:-1)*.18,
        mx=(x0+x1)/2-(y1-y0)*k,my=(y0+y1)/2+(x1-x0)*k,gold=i<cur;
      c.setLineDash([2*S,9*S]);c.lineDashOffset=gold?-t*14*S:0;c.lineWidth=(gold?5:3.5)*S;c.strokeStyle=gold?'#fdd96b':'rgba(243,233,207,.45)';
      c.beginPath();c.moveTo(X(x0),Y(y0));c.quadraticCurveTo(X(mx),Y(my),X(x1),Y(y1));c.stroke()}
    c.setLineDash([]);if(!ares)return;
    const[x,y]=P(COSMODOKU_PLACES[cur].id),nx=COSMODOKU_PLACES[cur+1],[tx,ty]=nx?P(nx.id):[x,y-100],w=Math.atan2(ty-y,tx-x),bob=Math.sin(t*1.4)*3;
    c.save();c.translate(X(x+Math.cos(w)*44),Y(y+Math.sin(w)*44+bob));c.rotate(w);c.drawImage(ares,-40*S,-14.5*S,80*S,29*S);c.restore()}}
let cosmodokuMapRun=0;
function cosmodokuMapRender(){const camp=cosmodokuCampGet(),box=$('#cosmodokuSpace'),w=box.clientWidth;if(w<50)return;const A=COSMODOKU_ART.karte,cv=$('#cosmodokuSpaceCv'),cur=cosmodokuCampCur(camp),run=++cosmodokuMapRun;
  box.style.height=Math.round(w*A.h/A.w)+'px';
  cosmodokuArtLoad('ares').then(L=>cosmodokuArtPlay(cv,'karte',()=>run===cosmodokuMapRun&&$('#cosmodokuMap').classList.contains('on'),{over:cosmodokuMapOver(cur,L[0]&&L[0].im)}));
  $('#cosmodokuMapStars').textContent='★ '+cosmodokuCampStars(camp)+' / '+COSMODOKU_PLACES.reduce((a,p)=>a+p.missions.length*3,0);
  $('#cosmodokuNodes').innerHTML=COSMODOKU_PLACES.map((p,i)=>{const open=cosmodokuPlaceOpen(COSMODOKU_PLACES,i,camp),soon=!p.missions.length,done=cosmodokuPlaceDone(i,camp),
      st=p.missions.reduce((a,m)=>a+((camp.lv[m.id]||{}).s||0),0),cls=!open?'cosmodokuLock':soon?'cosmodokuSoon':done?'cosmodokuDoneP':i===cur?'cosmodokuCurP':'',[,,x,y]=COSMODOKU_MAPPOS[p.id];
    return`<button class="cosmodokuNode ${cls}" data-p="${i}" style="left:${x}%;top:${y}%">${(()=>{const art=open&&typeof cosmodokuBadgeSvg==='function'&&cosmodokuBadgeSvg(p.id);return art?`<i class="cosmodokuBadgeArt">${art}</i>`:`<i>${open?i+1:I.lock}</i>`})()}<span><b>${I18n.esc(p.name)}</b><small>${!open?cosmodokuTH('ui.verschlossen'):soon?cosmodokuTH('ui.bald'):`★ ${st}/${p.missions.length*3}`}</small></span></button>`}).join('')}
$('#cosmodokuNodes').onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;const i=+b.dataset.p,camp=cosmodokuCampGet();
  if(!cosmodokuPlaceOpen(COSMODOKU_PLACES,i,camp)){sfx.bad();toast(cosmodokuT('ui.ort_verschlossen',{ort:COSMODOKU_PLACES[i-1].name}),2600);return}sfx.tick();cosmodokuPlaceSheet(i)};
$('#cosmodokuMapBack').innerHTML=I.back;$('#cosmodokuMapBack').onclick=()=>show('home');

/* ---------- Ort und Aufträge ---------- */
function cosmodokuPlaceSheet(pi){const p=COSMODOKU_PLACES[pi],camp=cosmodokuCampGet(),done=cosmodokuPlaceDone(pi,camp),st=p.missions.reduce((a,m)=>a+((camp.lv[m.id]||{}).s||0),0);
  const tiles=p.missions.map((m,mi)=>{const r=camp.lv[m.id],open=cosmodokuMissionOpen(COSMODOKU_PLACES,pi,mi,camp),next=open&&!r;
    return`<button class="lvb${open?'':' lock'}${next?' cur':''}" data-m="${m.id}"${open?'':' disabled'}><b>${mi+1}</b><span class="st">${r?starStr(r.s):open?'':I.lock}</span><small>${open?I18n.esc(m.title):cosmodokuTH('ui.verschlossen')}</small></button>`}).join('');
  /* Kinoreifes Ortsblatt: großes Bild mit Kamerafahrt, darüber läuft ein kurzer Vorspann. Die ganze Geschichte steht im Logbuch darunter. */
  const nx=p.missions.findIndex((m,mi)=>cosmodokuMissionOpen(COSMODOKU_PLACES,pi,mi,camp)&&!camp.lv[m.id]),lines=p.crawl;
  const s=openSheet(`<div id="cosmodokuStage"><canvas id="cosmodokuScene"></canvas>
     <div id="cosmodokuStageTop"><span>${cosmodokuTH('ui.ort_kopf',{nr:pi+1,ort:p.name})}</span><button class="ib" data-x aria-label="${cosmodokuTH('ui.schliessen')}">${I.x}</button></div>
     <div id="cosmodokuCrawl" style="animation-delay:${(1.3+lines.length*1.5+5).toFixed(1)}s"><p class="cosmodokuCrawlT" style="animation-delay:.3s">${I18n.esc(p.name)} · ${I18n.esc(p.base)}</p>${lines.map((l,i)=>`<p style="animation-delay:${(1.3+i*1.5).toFixed(1)}s">${I18n.esc(l)}</p>`).join('')}</div><b id="cosmodokuCrawlTip" style="animation-delay:${(2.9+lines.length*1.5+5).toFixed(1)}s">${cosmodokuTH('ui.text_zeigen')}</b></div>
   ${nx>=0?`<button class="primary" id="cosmodokuGo"><b>${cosmodokuTH('ui.losspielen')}</b><small>${cosmodokuTH('ui.losspielen_auftrag',{nr:nx+1,titel:p.missions[nx].title})}</small></button>`:''}
   <div id="cosmodokuRuleBox"><b>${I18n.esc(p.base)} · ${I18n.esc(p.rule)}</b><span>${I18n.esc(p.ruleText)}</span></div>
   ${p.missions.length?`<h3>${cosmodokuTH('ui.auftraege')}<output>★ ${st} / ${p.missions.length*3}</output></h3><div id="cosmodokuMissions">${tiles}</div>`:
     `<p>${cosmodokuTH('ui.ort_bald_text')}</p>`}
   <details id="cosmodokuLog"><summary>${cosmodokuTH('ui.logbuch_lesen')}</summary><p class="story">${I18n.esc(done&&p.outro?p.outro:p.intro)}</p></details>`);
  const stage=s.querySelector('#cosmodokuStage');/* Tippen zeigt den Vorspann ganz oder blendet ihn aus, damit man das Bild sieht */
  stage.onclick=e=>{if(e.target.closest('[data-x]')||stage.querySelector('#cosmodokuScene').dataset.moved)return;const on=+getComputedStyle(stage.querySelector('#cosmodokuCrawl')).opacity>.5;stage.classList.toggle('cosmodokuAll',!on);stage.classList.toggle('cosmodokuHide',on)};
  cosmodokuSceneArt(s.querySelector('#cosmodokuScene'),p.id);const go=s.querySelector('#cosmodokuGo');if(go)go.onclick=()=>cosmodokuBrief(p.missions[nx].id);
  const box=s.querySelector('#cosmodokuMissions');if(box)box.onclick=e=>{const b=e.target.closest('[data-m]');if(b&&!b.disabled)cosmodokuBrief(b.dataset.m)}}
/* Einsatzbesprechung vor einem Auftrag */
function cosmodokuBrief(id){const def=cosmodokuDefOf(id),camp=cosmodokuCampGet(),r=camp.lv[id],sv=cosmodokuSave.get('sv.'+id,null),going=sv&&!sv.won&&Object.keys(sv.place).length>0,par=cosmodokuPar(def),p=COSMODOKU_PLACES.find(x=>x.id===def.place);
  const s=openSheet(`<div class="sh-head"><h2>${I18n.esc(def.title)}</h2><button class="ib" data-x aria-label="${cosmodokuTH('ui.schliessen')}">${I.x}</button></div>
   <p class="story">${I18n.esc(def.story)}</p><div id="cosmodokuBriefCrew">${def.crew.map(id=>`<span title="${cosmodokuNameH(id)}">${cosmodokuFace(id)}<small>${cosmodokuNameH(id)}</small></span>`).join('')}</div><div id="cosmodokuGoalBox">${I18n.esc(cosmodokuGoalText(def,'rule'))}</div>
   ${cosmodokuSpecials(def).length?`<div id="cosmodokuBriefTags">${cosmodokuSpecials(def).map(x=>`<i>${I18n.esc(cosmodokuT('sonder.'+x))}</i>`).join('')}</div>`:''}<div class="stats"><div><b>${cosmodokuSize(def)}</b><span>${cosmodokuTH('ui.personen',{n:def.crew.length})}</span></div><div><b>${fmt(par)}</b><span>${cosmodokuTH('ui.zielzeit_kurz')}</span></div><div><b id="cosmodokuBriefLv">${[1,2,3,4,5].map(i=>i<=cosmodokuLevel(def)?'●':'○').join('')}</b><span>${cosmodokuTH('ui.stufe_von',{n:cosmodokuLevel(def)})}</span></div><div><b class="stars">${r?starStr(r.s):starStr(0)}</b><span>${cosmodokuTH(r?'ui.bestwertung':'ui.noch_offen')}</span></div></div>
   ${new Set(p.missions.map(m=>m.def.theme)).size>1?`<h3>${I18n.esc(p.rule)}</h3>${cosmodokuRulesHtml(def)}`:`<p>${cosmodokuBasicRule(def)}</p><p>${cosmodokuTH('ui.ortsregel',{regel:p.rule,text:p.ruleText})}</p>`}<details id="cosmodokuBriefMore"><summary>${cosmodokuTH('ui.wertung_zeit')}</summary><p>${cosmodokuTH('ui.sterne_regel',{zeit:fmt(par),zeit2:fmt(par*2)})}</p>${def.est?`<p>${cosmodokuTH(r&&r.c?'ui.schaetzung_geschafft':'ui.schaetzung',{von:fmt(def.est[0]),bis:fmt(def.est[1])})}</p>`:''}</details><div class="btns" id="cosmodokuBriefBtns"><button class="ghost" id="cosmodokuBriefBack">${cosmodokuTH('ui.zum_ort')}</button><button class="primary" id="cosmodokuBriefGo">${cosmodokuTH(going?'ui.weiter_ermitteln':'ui.ermittlung_starten')}</button></div>`);
  s.querySelector('#cosmodokuBriefBack').onclick=()=>cosmodokuPlaceSheet(COSMODOKU_PLACES.indexOf(p));s.querySelector('#cosmodokuBriefGo').onclick=()=>{closeSheet();cosmodokuOpen(id)}}
/* Ergebnis eines Auftrags: Sterne, Epilog, Abschluss des Orts und der nächste Schritt */
/* Grundregel in einem Satz, passend zu Decks und voller Besatzung */
function cosmodokuBasicRule(def){return cosmodokuTH('ui.grundregel_'+cosmodokuRuleKey(def))}
function cosmodokuCampWin(s,res,ep){const g=cosmodokuG,def=g.def,pi=COSMODOKU_PLACES.findIndex(x=>x.id===def.place),p=COSMODOKU_PLACES[pi],camp=cosmodokuCampGet(),
    nextM=p.missions[def.mi+1],nextP=COSMODOKU_PLACES[pi+1],nextId=nextM?nextM.id:(res.opened&&nextP&&nextP.missions.length?nextP.missions[0].id:null);
  s.innerHTML=`<div class="sh-head"><h2>${I18n.esc(def.title)}</h2></div><div class="stars">${starStr(res.stars)}</div><p class="story">${I18n.esc(ep)}</p>
   <div class="stats"><div><b>${fmt(g.st.time)}</b><span>${cosmodokuTH('ui.zeit_ziel',{ziel:fmt(g.par)})}</span></div><div><b>${g.st.tips}</b><span>${cosmodokuTH('ui.tipps')}</span></div><div><b>${g.st.wrong}</b><span>${cosmodokuTH('ui.fehlverdacht')}</span></div></div>
   ${res.comet?`<p id="cosmodokuComet">${cosmodokuTH('ui.kometenzeit')}</p>`:''}
   ${res.stars<3?`<p style="text-align:center">${cosmodokuTH('ui.sterne_hinweis',{zeit:fmt(g.par),zeit2:fmt(g.par*2)})}</p>`:''}
   ${res.placeDone?`<p class="story">${I18n.esc(p.outro)}</p><div id="cosmodokuBadge"><i>${pi+1}</i><span><b>${cosmodokuTH('ui.abzeichen',{ort:p.name})}</b><small>${cosmodokuTH('ui.abzeichen_text')}</small></span></div>`:''}
   ${res.opened&&nextP?`<p style="text-align:center;color:var(--amber)">${cosmodokuTH('ui.neuer_ort',{ort:nextP.name})}</p>`:''}
   ${res.placeDone&&!nextP?`<p id="cosmodokuAfter">${cosmodokuTH('ui.reise_ende')}</p>`:''}
   <div class="btns"><button class="ghost" id="cosmodokuToMap">${cosmodokuTH('ui.zur_karte')}</button>${nextId&&!camp.lv[nextId]?`<button class="primary" id="cosmodokuNextM">${cosmodokuTH('ui.naechster_auftrag')}</button>`:''}</div>`;
  s.querySelector('#cosmodokuToMap').onclick=()=>{closeSheet();cosmodokuG=null;show('cosmodokuMap')};const nx=s.querySelector('#cosmodokuNextM');if(nx)nx.onclick=()=>{closeSheet();cosmodokuG=null;show('cosmodokuMap');cosmodokuBrief(nextId)}}
