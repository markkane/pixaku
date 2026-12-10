/* ================= Cosmodoku: Auswertung, Logbuch und Erfolge =================
   Jeder gelöste Fall läuft durch cosmodokuRecord. Gespeichert wird in Shell.store('cosmodoku'):
   'stats' Zähler und Bestwerte, 'camp' Sterne der Kampagne, 'day' erledigte Tagesaufgaben je Datum, 'ach' Erfolge mit Datum. */
function cosmodokuStats(){return Object.assign({solved:0,clean:0,big:0,sims:0,funkBest:0,specials:[],allToday:0,days:[],skies:[],best:{}},cosmodokuSave.get('stats',null)||{})}
const cosmodokuDayGet=()=>cosmodokuSave.get('day',{});
/* Wertet einen gelösten Fall aus und liefert, was das Ergebnisblatt zeigen soll */
function cosmodokuRecord(g){const S=cosmodokuStats(),st=g.st,def=g.def,res={stars:cosmodokuStars(st.time,st.tips,st.wrong,g.par)},t0=today();
  S.solved++;if(!st.tips&&!st.wrong)S.clean++;if(def.N===10)S.big=1;
  if(def.mode==='sim'){S.sims++;const k=def.N+'-'+def.diff;if(!st.tips&&(!S.best[k]||st.time<S.best[k])){S.best[k]=st.time;res.best=true}}
  if(def.mode==='camp'){const camp=cosmodokuCampGet(),pi=COSMODOKU_PLACES.findIndex(p=>p.id===def.place),old=camp.lv[g.key],wasDone=cosmodokuPlaceDone(pi,camp),nextOpen=pi+1<COSMODOKU_PLACES.length&&cosmodokuPlaceOpen(COSMODOKU_PLACES,pi+1,camp);
    res.comet=!!(def.est&&!st.tips&&!st.wrong&&st.time<=def.est[0]);
    if(!old||res.stars>old.s||(res.stars===old.s&&st.time<old.t))camp.lv[g.key]={s:res.stars,t:st.time,c:!!(res.comet||(old&&old.c))};else if(res.comet&&!old.c)old.c=true;cosmodokuSave.set('camp',camp);
    res.first=!old;res.placeDone=!wasDone&&cosmodokuPlaceDone(pi,camp);res.opened=!nextOpen&&pi+1<COSMODOKU_PLACES.length&&cosmodokuPlaceOpen(COSMODOKU_PLACES,pi+1,camp)}
  if(def.date){const D=cosmodokuDayGet(),e=D[def.date]||{};
    if(def.mode==='day'){e.day=e.day&&e.day.t<=st.time?e.day:{t:st.time,s:res.stars};if(def.date===t0&&!S.days.includes(t0))S.days.push(t0);
      const ws=cosmodokuWeekStart(def.date),lit=cosmodokuWeekLit(D,ws,def.date);if(lit.every(Boolean)&&!S.skies.some(x=>x.w===ws)){S.skies.push({w:ws,id:cosmodokuSkyOf(ws).id});res.sky=true}}
    if(def.mode==='funk'){res.funkOld=e.funk||0;e.funk=e.funk?Math.min(e.funk,st.time):st.time;S.funkBest=S.funkBest?Math.min(S.funkBest,st.time):st.time}
    if(def.mode==='rule'){e.rule=1;const sp=(def.rules||[])[0];if(sp&&!S.specials.includes(sp))S.specials.push(sp)}
    D[def.date]=e;if(def.date===t0&&e.day&&e.funk&&e.rule)S.allToday=1;
    const keep=cosmodokuDayNo(t0)-21;for(const k of Object.keys(D))if(cosmodokuDayNo(k)<keep)delete D[k];cosmodokuSave.set('day',D)}
  cosmodokuSave.set('stats',S);res.ach=cosmodokuAchCheck(true);return res}
/* Welche Tage einer Woche einen Stern tragen. extra zählt einen gerade gelösten Tag mit. */
function cosmodokuWeekLit(D,ws,extra){return[...Array(7)].map((_,k)=>{const d=cosmodokuDateOf(cosmodokuDayNo(ws)+k);return d===extra||!!(D[d]&&D[d].day)})}
/* Zusammenfassung für die Erfolge */
function cosmodokuAchState(){const S=cosmodokuStats(),camp=cosmodokuCampGet(),sk=cosmodokuStreak(S.days,today());
  return{solved:S.solved,clean:S.clean,big:S.big,days:S.days,streakBest:sk.best,streak:sk.cur,funkBest:S.funkBest,specials:S.specials,allToday:S.allToday,campStars:cosmodokuCampStars(camp),comets:Object.values(camp.lv||{}).filter(v=>v.c).length,
    places:COSMODOKU_PLACES.filter((_,i)=>cosmodokuPlaceDone(i,camp)).map(p=>p.id),perfectPlace:COSMODOKU_PLACES.some(p=>p.missions.length&&p.missions.every(m=>(camp.lv[m.id]||{}).s===3))?1:0,skies:S.skies.length,skyKinds:new Set(S.skies.map(x=>x.id)).size}}
/* Neue Erfolge eintragen. Still: nur die Namen zurückgeben, das Ergebnisblatt zeigt sie an. */
function cosmodokuAchCheck(quiet){const got=cosmodokuSave.get('ach',{}),fresh=cosmodokuAchNew(cosmodokuAchState(),got);if(!fresh.length)return[];
  for(const id of fresh)got[id]=today();cosmodokuSave.set('ach',got);if(quiet){tone(784,.18,'triangle',.06);tone(1047,.3,'triangle',.06,.12);return fresh.map(id=>COSMODOKU_ACH_ALL.find(x=>x[0]===id))}
  fresh.forEach((id,i)=>setTimeout(()=>{const a=COSMODOKU_ACH_ALL.find(x=>x[0]===id);toast(cosmodokuT('ui.erfolg_frei',{name:a[1]}),2600);tone(784,.18,'triangle',.06);tone(1047,.3,'triangle',.06,.12)},i*2800))}
/* Logbuch: Zahlen, Bestzeiten, Missionsabzeichen und Erfolge */
function cosmodokuRecRender(){const s=cosmodokuAchState(),S=cosmodokuStats(),got=cosmodokuSave.get('ach',{}),camp=cosmodokuCampGet();
  $('#cosmodokuRecCount').textContent=`${Object.keys(got).filter(k=>COSMODOKU_ACH_ALL.some(a=>a[0]===k)).length} / ${COSMODOKU_ACH_ALL.length}`;
  $('#cosmodokuRecStats').innerHTML=[[s.solved,'stat_geloest'],[s.clean,'stat_sauber'],[`${s.streak} / ${s.streakBest}`,'stat_serie'],[s.funkBest?fmt(s.funkBest):'–','stat_funk'],
    ['★ '+s.campStars,'stat_kampagne'],[s.skies,'stat_sternbilder']].map(([v,l])=>`<div><b>${v}</b><span>${cosmodokuTH('ui.'+l)}</span></div>`).join('');
  const best=Object.entries(S.best).sort((a,b)=>parseInt(a[0])-parseInt(b[0])||COSMODOKU_DIFFS.indexOf(a[0].split('-')[1])-COSMODOKU_DIFFS.indexOf(b[0].split('-')[1]));
  const badges=COSMODOKU_PLACES.map((p,i)=>{const art=typeof cosmodokuBadgeSvg==='function'&&cosmodokuBadgeSvg(p.id);
    return`<span class="${cosmodokuPlaceDone(i,camp)?'cosmodokuGot':''}"><i${art?' class="cosmodokuBadgeArt"':''}>${art||i+1}</i>${I18n.esc(p.name)}</span>`}).join('');
  $('#cosmodokuRecBest').innerHTML=`<h3>${cosmodokuTH('ui.missionsabzeichen')}</h3><div id="cosmodokuBadges">${badges}</div>`+(best.length?`<h3>${cosmodokuTH('ui.bestzeiten_sim')}</h3><div id="cosmodokuBestT">${best.map(([k,t])=>{const[n,d]=k.split('-');return`<span><b>${fmt(t)}</b>${cosmodokuTH('ui.groesse_stufe',{n,stufe:cosmodokuDiffName[d]})}</span>`}).join('')}</div>`:'');
  $('#cosmodokuRecList').innerHTML=COSMODOKU_ACH.map(([grp,list])=>`<h3>${cosmodokuTH('erfolg.gruppe.'+grp)}</h3>`+list.map(([id,name,desc,fn])=>{const[a,b]=fn(s),ok=!!got[id];
    return`<div class="glass cosmodokuAch${ok?' cosmodokuGot':''}"><i>${I.trophy}</i><div><b>${I18n.esc(name)}</b><span>${ok?cosmodokuTH('ui.erreicht_am',{text:desc,datum:got[id].split('-').reverse().join('.')}):b>1?cosmodokuTH('ui.fortschritt',{text:desc,a:Math.min(a,b),b}):I18n.esc(desc)}</span>${ok||b<=1?'':`<u><s style="width:${Math.min(100,a/b*100)}%"></s></u>`}</div></div>`}).join('')).join('')}
$('#cosmodokuRecBack').innerHTML=I.back;$('#cosmodokuRecBack').onclick=()=>show('home');
