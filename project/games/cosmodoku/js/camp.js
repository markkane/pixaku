/* ================= Cosmodoku: Kampagne „Die Reise der Ares“ =================
   Karte des Sonnensystems als Pixel-Art auf einer kleinen Zeichenfläche, darüber Knöpfe für die Orte.
   Ein Ort öffnet ein Blatt mit seinen Aufträgen, ein Auftrag eine Einsatzbesprechung. Fortschritt in Shell.store('cosmodoku') unter 'camp': {lv:{<Auftrag>:{s,t}}} */
const cosmodokuCampGet=()=>Object.assign({lv:{}},cosmodokuSave.get('camp',{}));
/* Lage der Orte auf der Karte in Prozent der Breite und Höhe, von unten nach oben: Himmelskörper x, y und darunter das Schild x, y */
const COSMODOKU_MAPPOS={mars:[28,82,28,91],mond:[78,67,74,75],orbit:[36,53,38,63],guertel:[66,40,64,47],europa:[22,27,24,34],saturn:[36,8,36,16]};
const cosmodokuPlaceDone=(pi,camp)=>{const p=COSMODOKU_PLACES[pi];return p.missions.length>0&&p.missions.every(m=>camp.lv[m.id])};
/* Der Ort, an dem die Ares gerade steht: der letzte offene Ort */
function cosmodokuCampCur(camp){let cur=0;COSMODOKU_PLACES.forEach((_,i)=>{if(cosmodokuPlaceOpen(COSMODOKU_PLACES,i,camp))cur=i});return cur}

/* ---------- Pixel-Karte ---------- */
function cosmodokuMapPaint(cv,W,H,camp){const c=cv.getContext('2d'),img=c.createImageData(W,H),D=img.data,rng=mulberry32(2033),hx=s=>[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)];
  const put=(x,y,col,a)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*4,[r,g,b]=typeof col==='string'?hx(col):col,k=a==null?1:a;D[i]=D[i]*(1-k)+r*k;D[i+1]=D[i+1]*(1-k)+g*k;D[i+2]=D[i+2]*(1-k)+b*k;D[i+3]=255};
  /* Hintergrund: tiefes Blau mit zwei Nebelschleiern, die Sonne glüht unten rechts */
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=y/H,n1=Math.exp(-((x-20)**2/900+(y-H*.35)**2/(H*H*.02))),n2=Math.exp(-((x-80)**2/700+(y-H*.65)**2/(H*H*.015))),
      sun=Math.max(0,1-Math.hypot(x-W*1.02,y-H*1.03)/(W*.55));
    const r=10+14*t+60*n1+20*n2+255*sun*sun,g=12+10*t+20*n1+44*n2+170*sun*sun,b=36+24*(1-t)+70*n1+60*n2+60*sun*sun,q=((x+y)&1)?3:0;put(x,y,[Math.min(255,r+q),Math.min(255,g+q),Math.min(255,b+q)])}
  for(let i=0;i<W*H/38;i++){const x=rng()*W,y=rng()*H,b=rng();put(x,y,b>.9?'#ffe9b8':b>.6?'#c9d4ff':'#7f88b8',b>.6?1:.7)}
  const P=id=>[COSMODOKU_MAPPOS[id][0]/100*W,COSMODOKU_MAPPOS[id][1]/100*H];
  /* Route: gepunktet, golden bis zum aktuellen Ort */
  const cur=cosmodokuCampCur(camp);for(let i=0;i<COSMODOKU_PLACES.length-1;i++){const[x0,y0]=P(COSMODOKU_PLACES[i].id),[x1,y1]=P(COSMODOKU_PLACES[i+1].id),n=Math.round(Math.hypot(x1-x0,y1-y0)/3.2),gold=i<cur;
    for(let k=1;k<n;k++){const u=k/n,bx=x0+(x1-x0)*u+Math.sin(u*Math.PI)*6*(i%2?1:-1),by=y0+(y1-y0)*u;put(bx,by,gold?'#ffc857':'#8f9ccc',gold?1:.75)}}
  /* Himmelskörper: Scheibe mit Licht von links oben, gerastert in zwei Stufen */
  const ball=(cx,cy,r,lite,mid,dark,deco)=>{for(let y=Math.floor(cy-r-1);y<=cy+r+1;y++)for(let x=Math.floor(cx-r-1);x<=cx+r+1;x++){const dx=(x+.5-cx)/r,dy=(y+.5-cy)/r,d=dx*dx+dy*dy;if(d>1)continue;
      const l=-dx*.6-dy*.6+Math.sqrt(1-d)*.6,col=deco&&deco(dx,dy)||(l>.55?lite:l>.05?mid:dark);put(x,y,(l>.05&&l<.12&&((x+y)&1))?lite:col)}};
  {const[x,y]=P('mars');ball(x,y,8,'#f3a37a','#d0643b','#8a3420',(dx,dy)=>((dx+.3)**2+(dy+.2)**2<.05||(dx-.35)**2+(dy-.3)**2<.03)?'#9c4026':dy<-.85?'#f7efe8':null)}
  {const[x,y]=P('orbit');ball(x+4,y+3,9,'#8fd0ff','#3b82c8','#1d3f78',(dx,dy)=>{const n=Math.sin(dx*7+1)*Math.cos(dy*6)+Math.sin(dx*3-dy*5);return n>.9?'#5fbf6a':n>.7?'#3f9a52':(Math.sin(dx*11+dy*3)>.93?'#ffffff':null)});
    for(let a=0;a<64;a++){const t=a/64*Math.PI*2;put(x+4+Math.cos(t)*14,y+3+Math.sin(t)*4.5,'#d8e6ff',Math.sin(t)>0?1:.35)}put(x-9,y+1,'#ffffff');put(x-10,y+1,'#9fb4d8');put(x-8,y+1,'#9fb4d8')}
  {const[x,y]=P('mond');ball(x,y,6,'#e9e9ee','#aeb0bb','#6c6f7c',(dx,dy)=>((dx-.2)**2+(dy+.1)**2<.06||(dx+.4)**2+(dy-.35)**2<.03)?'#8d8f99':null)}
  {const[x,y]=P('guertel');for(let i=0;i<150;i++){const u=rng(),bx=u*W,by=y+Math.sin(u*9)*3+(rng()-.5)*7;put(bx,by,rng()>.5?'#a08a72':'#6f604f')}ball(x,y,3.5,'#c9b49a','#8f7a62','#5b4c3d')}
  {const[x,y]=P('europa');ball(x+52,y-3,15,'#f4d9b0','#d6a678','#8f5f3c',(dx,dy)=>{const b=Math.sin(dy*9+dx*.6);return(dx+.25)**2/.03+(dy-.3)**2/.012<1?'#c8603a':b>.6?'#e9c49a':b<-.7?'#b98460':null});ball(x,y,3.5,'#f5f1e6','#cbbfa8','#8e826b',(dx,dy)=>Math.abs(dx*1.6+dy)<.12?'#a7714c':null)}
  {const[x,y]=P('saturn');for(let a=0;a<120;a++){const t=a/120*Math.PI*2,rx=18,ry=4.5;if(Math.sin(t)<0)for(const k of[0,1.6])put(x+Math.cos(t)*(rx-k),y+Math.sin(t)*(ry-k*.3),'#d8c79a',.9)}
    ball(x,y,8,'#f6e2a8','#d9b56a','#8e6c32',(dx,dy)=>Math.sin(dy*8)>.75?'#c79a52':null);for(let a=0;a<120;a++){const t=a/120*Math.PI*2,rx=18,ry=4.5;if(Math.sin(t)>=0)for(const k of[0,1.6])put(x+Math.cos(t)*(rx-k),y+Math.sin(t)*(ry-k*.3),'#efe0b5')}}
  /* Die Ares: ein kleines Raumschiff neben dem aktuellen Ort */
  {const[x,y]=P(COSMODOKU_PLACES[cur].id),S=['..w..','.www.','.wbw.','wwwww','r.r.r'],cols={w:'#f1f4ff',b:'#5cc8ff',r:'#ff8a5c'};S.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch!=='.')put(x+12+i,y-12+j,cols[ch])}))}
  c.putImageData(img,0,0)}
function cosmodokuMapRender(){const camp=cosmodokuCampGet(),box=$('#cosmodokuSpace'),w=box.clientWidth;if(w<50)return;const h=Math.round(Math.max(560,Math.min(w*1.75,1100))),cv=$('#cosmodokuSpaceCv'),W=100,H=Math.round(W*h/w);
  box.style.height=h+'px';cv.width=W;cv.height=H;cosmodokuMapPaint(cv,W,H,camp);const cur=cosmodokuCampCur(camp);
  $('#cosmodokuMapStars').textContent='★ '+cosmodokuCampStars(camp)+' / '+COSMODOKU_PLACES.reduce((a,p)=>a+p.missions.length*3,0);
  $('#cosmodokuNodes').innerHTML=COSMODOKU_PLACES.map((p,i)=>{const open=cosmodokuPlaceOpen(COSMODOKU_PLACES,i,camp),soon=!p.missions.length,done=cosmodokuPlaceDone(i,camp),
      st=p.missions.reduce((a,m)=>a+((camp.lv[m.id]||{}).s||0),0),cls=!open?'cosmodokuLock':soon?'cosmodokuSoon':done?'cosmodokuDoneP':i===cur?'cosmodokuCurP':'',[,,x,y]=COSMODOKU_MAPPOS[p.id];
    return`<button class="cosmodokuNode ${cls}" data-p="${i}" style="left:${x}%;top:${y}%"><i>${open?i+1:I.lock}</i><span><b>${I18n.esc(p.name)}</b><small>${!open?cosmodokuTH('ui.verschlossen'):soon?cosmodokuTH('ui.bald'):`★ ${st}/${p.missions.length*3}`}</small></span></button>`}).join('')}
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
     <div id="cosmodokuCrawl" style="animation-delay:${(1.3+lines.length*1.5+5).toFixed(1)}s"><p class="cosmodokuCrawlT" style="animation-delay:.3s">${I18n.esc(p.name)} · ${I18n.esc(p.base)}</p>${lines.map((l,i)=>`<p style="animation-delay:${(1.3+i*1.5).toFixed(1)}s">${I18n.esc(l)}</p>`).join('')}</div></div>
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
   <div class="stats"><div><b>${cosmodokuSize(def)}</b><span>${cosmodokuTH('ui.personen',{n:def.crew.length})}</span></div><div><b>${fmt(par)}</b><span>${cosmodokuTH('ui.zielzeit_kurz')}</span></div><div><b class="stars">${r?starStr(r.s):starStr(0)}</b><span>${cosmodokuTH(r?'ui.bestwertung':'ui.noch_offen')}</span></div></div>
   ${def.est?`<p>${cosmodokuTH(r&&r.c?'ui.schaetzung_geschafft':'ui.schaetzung',{von:fmt(def.est[0]),bis:fmt(def.est[1])})}</p>`:''}
   <p>${cosmodokuBasicRule(def)}</p><p>${cosmodokuTH('ui.ortsregel',{regel:p.rule,text:p.ruleText})}</p><p>${cosmodokuTH('ui.sterne_regel',{zeit:fmt(par),zeit2:fmt(par*2)})}</p><div class="btns" id="cosmodokuBriefBtns"><button class="ghost" id="cosmodokuBriefBack">${cosmodokuTH('ui.zum_ort')}</button><button class="primary" id="cosmodokuBriefGo">${cosmodokuTH(going?'ui.weiter_ermitteln':'ui.ermittlung_starten')}</button></div>`);
  s.querySelector('#cosmodokuBriefBack').onclick=()=>cosmodokuPlaceSheet(COSMODOKU_PLACES.indexOf(p));s.querySelector('#cosmodokuBriefGo').onclick=()=>{closeSheet();cosmodokuOpen(id)}}
/* Ergebnis eines Auftrags: Sterne, Epilog, Abschluss des Orts und der nächste Schritt */
/* Grundregel in einem Satz, passend zu Decks und voller Besatzung */
function cosmodokuBasicRule(def){return cosmodokuTH(def.cap===2?'ui.grundregel_voll':def.decks?'ui.grundregel_decks':'ui.grundregel_basis')}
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
