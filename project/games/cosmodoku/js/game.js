/* ================= Cosmodoku: Spielfeld, Eingabe, Hinweise, Prüfen und Beschuldigen =================
   Regeln für diese Datei:
   - Jeder Name auf oberster Ebene beginnt mit der Kennung cosmodoku. Kein Zugriff auf Funktionen anderer Spiele.
   - Gespeichert wird über Shell.store('cosmodoku'): 'cur' ist das zuletzt gespielte Rätsel, 'sv.<Schlüssel>' der Stand je Rätsel.
   Rätselschlüssel: 'mars-3' (Kampagne), 'day-JJJJ-MM-TT', 'funk-…', 'rule-…' (Tagesdienst), 'sim' (Simulation, das Rätsel selbst liegt in 'cur').
   Bedienung: Einmal tippen setzt oder entfernt ein ✕. Doppelt tippen setzt die gewählte Person oder nimmt sie wieder weg. */
const cosmodokuSave=Shell.store('cosmodoku');
const cosmodokuCrewBy={};COSMODOKU_CREW.forEach(c=>cosmodokuCrewBy[c.id]=c);
const cosmodokuCols='ABCDEFGHIJ',cosmodokuDiffName=Object.fromEntries(COSMODOKU_DIFFS.map(d=>[d,cosmodokuT('stufe.'+d)]));
/* Name einer Person für HTML, als farbige Marke oder als maskierter Text */
const cosmodokuNameH=id=>I18n.esc(cosmodokuName(id));
const cosmodokuSt='stroke="#24304a" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
/* Zeichnungen der Objekte, Blickfeld 24 × 24 */
const cosmodokuArt={
  spind:`<rect x="6" y="3" width="12" height="18" rx="2" fill="#c9c2e8" ${cosmodokuSt}/><path d="M12 3v18M8 6h2M14 6h2" ${cosmodokuSt}/><circle cx="10" cy="12" r=".9" fill="#24304a"/><circle cx="14" cy="12" r=".9" fill="#24304a"/>`,
  konsole:`<rect x="3" y="5" width="18" height="11" rx="2" fill="#a9d1f2" ${cosmodokuSt}/><path d="M6 13l3-3 3 2 4-5" ${cosmodokuSt} fill="none"/><path d="M9 20h6M12 16v4" ${cosmodokuSt}/>`,
  koje:`<path d="M3 17V8M3 13h18v4M21 17v-4" ${cosmodokuSt} fill="none"/><rect x="5" y="10" width="5" height="3" rx="1.2" fill="#fff" ${cosmodokuSt}/><path d="M10 13v-2.5h9a2 2 0 0 1 2 2V13" fill="#b9aef0" ${cosmodokuSt}/>`,
  sitz:`<path d="M7 4h6a1 1 0 0 1 1 1v7H7z" fill="#a9d1f2" ${cosmodokuSt}/><path d="M6 12h11v3H6zM8 15v5M15 15v5" ${cosmodokuSt} fill="none"/>`,
  beet:`<rect x="3" y="14" width="18" height="6" rx="2" fill="#c79a6a" ${cosmodokuSt}/><path d="M8 14v-4M8 10c-2.5 0-3.5-2-3.5-3.5 2 0 3.5 1 3.5 3.5zM8 10c2.5 0 3.5-2 3.5-3.5-2 0-3.5 1-3.5 3.5zM16 14V9M16 9c-2.5 0-3.5-2-3.5-4 2 0 3.5 1 3.5 4zM16 9c2.5 0 3.5-2 3.5-4-2 0-3.5 1-3.5 4z" fill="#7fcf93" ${cosmodokuSt}/>`,
  mikroskop:`<path d="M5 20h14M9 20c0-4 2-6 6-6M13 16h5" ${cosmodokuSt} fill="none"/><rect x="9" y="3" width="4" height="9" rx="1.2" transform="rotate(-20 11 7.5)" fill="#f2c14e" ${cosmodokuSt}/>`,
  fenster:`<circle cx="12" cy="12" r="8.5" fill="#2b2453" ${cosmodokuSt}/><circle cx="14" cy="10" r="3" fill="#e07a4f"/><circle cx="8" cy="14" r=".8" fill="#fff"/><circle cx="10" cy="7" r=".6" fill="#fff"/>`,
  anzug:`<path d="M6.5 21v-5.5a5.5 5.5 0 0 1 11 0V21z" fill="#fff" ${cosmodokuSt}/><circle cx="12" cy="7.5" r="5" fill="#fff" ${cosmodokuSt}/><rect x="8.8" y="5.4" width="6.4" height="4.2" rx="2" fill="#f2c14e" ${cosmodokuSt}/><path d="M10 17h4" ${cosmodokuSt}/>`,
  werkbank:`<rect x="2.5" y="11.5" width="19" height="3" rx="1" fill="#e8a46a" ${cosmodokuSt}/><path d="M4.5 14.5V21M19.5 14.5V21M4.5 18.5h15" ${cosmodokuSt} fill="none"/><path d="M6 10.5l4.5-4.5" ${cosmodokuSt}/><rect x="8.2" y="2.6" width="6" height="2.8" rx=".8" transform="rotate(45 11.2 4)" fill="#9aa7c0" ${cosmodokuSt}/><path d="M14.5 10.5l3.5-3.5" ${cosmodokuSt}/><path d="M17.2 3.6a2.3 2.3 0 1 0 2.9 2.9l-1.4-.2-.3-1.3z" fill="#9aa7c0" ${cosmodokuSt}/>`,
  sauerstoff:`<rect x="7" y="4" width="10" height="16" rx="5" fill="#bfe8f7" ${cosmodokuSt}/><text x="12" y="15" text-anchor="middle" font-family="Figtree,sans-serif" font-size="6.5" font-weight="800" fill="#24304a">O₂</text><path d="M10 4V2.5h4V4" ${cosmodokuSt} fill="none"/>`,
  tisch:`<ellipse cx="12" cy="9" rx="8" ry="3.2" fill="#f2c79a" ${cosmodokuSt}/><path d="M12 12v8M8 20h8" ${cosmodokuSt}/>`,
  kiste:`<rect x="4" y="7" width="16" height="13" rx="1.5" fill="#d9b48a" ${cosmodokuSt}/><path d="M4 11h16M10 7v4M14 7v4" ${cosmodokuSt}/>`,
  funk:`<rect x="4" y="9" width="16" height="11" rx="2" fill="#b7e3e3" ${cosmodokuSt}/><circle cx="9" cy="14.5" r="2.5" fill="#fff" ${cosmodokuSt}/><path d="M14 13h3M14 16h3M15 9l3-6" ${cosmodokuSt}/>`,
  liege:`<path d="M3 15h18M5 15v4M19 15v4" ${cosmodokuSt}/><rect x="4" y="11" width="16" height="4" rx="1.5" fill="#fbd0dc" ${cosmodokuSt}/><path d="M12 4v5M9.5 6.5h5" stroke="#d9534f" stroke-width="2" stroke-linecap="round"/>`,
  teleskop:`<rect x="4" y="6" width="13" height="5" rx="2" transform="rotate(-20 10 8.5)" fill="#c9c2e8" ${cosmodokuSt}/><path d="M11 12l-4 8M11 12l4 8M11 12v8" ${cosmodokuSt}/>`,
  laufband:`<path d="M3.5 19.5l14.5-3" stroke="#24304a" stroke-width="4.6" stroke-linecap="round"/><path d="M3.5 19.5l14.5-3" stroke="#cfe6b5" stroke-width="1.6" stroke-linecap="round"/><path d="M16 16.8L14.6 7.5h4.4" ${cosmodokuSt} fill="none"/><path d="M8 13.5l1.6-3.2 2.2 1.2M9.6 10.3l-.6 3.6-1.8 2M9 13.9l2 1.4" ${cosmodokuSt} fill="none"/><circle cx="10.4" cy="7.8" r="1.4" fill="#24304a"/>`,
  vorrat:`<rect x="4" y="8" width="16" height="12" rx="2" fill="#ffd27a" ${cosmodokuSt}/><path d="M4 12h16" ${cosmodokuSt}/><path d="M9 4h6l1 4H8z" fill="#f29b6b" ${cosmodokuSt}/><circle cx="12" cy="16" r="1.6" fill="#24304a"/>`,
  sender:`<path d="M12 11v9M8 20h8" ${cosmodokuSt}/><circle cx="12" cy="9" r="2.6" fill="#ff9aa8" ${cosmodokuSt}/><path d="M6.5 4.5a8 8 0 0 0 0 9M17.5 4.5a8 8 0 0 1 0 9M8.8 6.5a5 5 0 0 0 0 5M15.2 6.5a5 5 0 0 1 0 5" ${cosmodokuSt} fill="none"/>`,
  probe:`<rect x="5" y="3" width="14" height="18" rx="2" fill="#d7ecff" ${cosmodokuSt}/><path d="M5 12h14" ${cosmodokuSt}/><rect x="8" y="6" width="3" height="4" rx="1" fill="#8fd18f" ${cosmodokuSt}/><rect x="13" y="6" width="3" height="4" rx="1" fill="#e9a3ff" ${cosmodokuSt}/><rect x="8" y="14" width="3" height="4" rx="1" fill="#ffc16e" ${cosmodokuSt}/>`,
  fels:`<path d="M4 18l3-6 4-2 3 3 3-1 3 6z" fill="rgba(60,30,20,.45)" stroke="rgba(40,20,12,.5)" stroke-width="1.2" stroke-linejoin="round"/>`,
  stern:`<path d="M12 6l1.3 4.7L18 12l-4.7 1.3L12 18l-1.3-4.7L6 12l4.7-1.3z" fill="rgba(255,255,255,.55)"/>`,
  bank:`<path d="M3 10h18v3H3z" fill="#d99a62" ${cosmodokuSt}/><path d="M4 7h16" ${cosmodokuSt}/><path d="M5 13v6M19 13v6M5 7v3M19 7v3" ${cosmodokuSt}/>`,
  baum:`<path d="M12 21v-6" ${cosmodokuSt}/><circle cx="12" cy="10" r="7" fill="#7cc36a" ${cosmodokuSt}/><g fill="#e4513b"><circle cx="9" cy="9" r="1.3"/><circle cx="14.5" cy="7.5" r="1.3"/><circle cx="13" cy="12.5" r="1.3"/></g>`,
  spur:`<g fill="rgba(70,44,26,.55)"><ellipse cx="8.5" cy="15" rx="2.4" ry="3.6" transform="rotate(-12 8.5 15)"/><circle cx="8" cy="9.4" r="1.4"/><ellipse cx="15.5" cy="10" rx="2.4" ry="3.6" transform="rotate(10 15.5 10)"/><circle cx="16.3" cy="4.5" r="1.4"/></g>`,
  eis:`<path d="M5 17l5-4-2-5 6 3 5-5M10 13l4 6" stroke="rgba(255,255,255,.6)" stroke-width="1.4" fill="none" stroke-linecap="round"/>`};
/* Texte rund um die Frage des Falls: ein Auftrag kann eigene Fassungen mitbringen (def.say), bei zwei Personen gelten die Fassungen mit 2.
   Fragt der Fall etwas anderes (def.q), kommen die Grundfassungen aus frage.<art>.* mit Objekt, Person oder Raum der Frage. */
const cosmodokuQVals=def=>{const q=def.q,M=m=>COSMODOKU_MODS[def.mods[m]];return q.k==='obj'?{objekt:COSMODOKU_OBJS[q.a].on}:q.k==='zeuge'?Object.assign({person:cosmodokuName(q.a)},cosmodokuOrt(def)):q.k==='zahl'?{modul:M(q.a).in}:{}};
const cosmodokuGoalText=(def,k)=>{if(def.q){const say=def.say||{};return say[k]||cosmodokuT(`frage.${def.q.k}.${COSMODOKU_SAY[k]}`,cosmodokuQVals(def))}
  const g=Object.assign({},cosmodokuGoal(def),def.say||{}),key=def.two?k+'2':k;return g[key]||g[k]};
/* Die Antwort als Satz, für Auflösung und Bordbericht */
function cosmodokuAnswerLine(def,C){const a=C.answer;if(!def.q||!a)return cosmodokuT('buch.loesung',{person:cosmodokuNames(C.culprits),tat:cosmodokuGoalText(def,'did')});
  const M=m=>COSMODOKU_MODS[def.mods[m]],v=Object.assign(cosmodokuQVals(def),{antwort:a.k==='person'?cosmodokuNames(a.v):a.k==='room'?M(a.v).in:a.v});
  return a.k==='number'?I18n.tn('cosmodoku.frage.zahl.loesung',a.v,v):cosmodokuT(`frage.${def.q.k}.loesung`,v)}
/* Größe eines Rätsels in Worten */
const cosmodokuSize=def=>cosmodokuT(def.decks?'ui.groesse_decks':'ui.groesse',{n:def.N});
const cosmodokuSvg=(n,inline)=>(typeof cosmodokuObjSvg==='function'&&cosmodokuObjSvg(n,inline))||`<svg viewBox="0 0 24 24">${cosmodokuArt[n]}</svg>`;
const cosmodokuIc=p=>`<svg viewBox="0 0 24 24">${p}</svg>`;
const cosmodokuNm=id=>`<span class="cosmodokuName" style="color:${cosmodokuCrewBy[id].col}">${cosmodokuNameH(id)}</span>`;
/* Ein oder zwei Namen als Text, etwa für Komplizen */
const cosmodokuNames=ids=>ids.length>1?cosmodokuT('ui.paar',{a:cosmodokuName(ids[0]),b:cosmodokuName(ids[1])}):cosmodokuName(ids[0]);
/* Text für HTML, in dem {person} und {person2} als farbige Namen erscheinen */
const cosmodokuTN=(k,v,nm)=>cosmodokuTH(k,v,p=>p.name&&p.name.startsWith('person')?(nm||cosmodokuNm)(p.value):null);
/* Laufendes Spiel: def ist das Rätsel mit Schlüssel und Modus, P die Nachschlagetabellen, C die Prüfung mit Lösung, st der Stand */
let cosmodokuG=null,cosmodokuLast=null;
const cosmodokuDefs={};

/* ---------- Rätsel finden, starten, speichern ---------- */
/* Liefert das Rätsel zu einem Schlüssel. Tagesrätsel und Kampagne entstehen neu, eine Simulation kommt aus 'cur'. */
function cosmodokuDefOf(key){if(cosmodokuDefs[key])return cosmodokuDefs[key];let def=null;const m=key.match(/^(day|funk|rule)-(\d{4}-\d\d-\d\d)$/);
  if(m)def=(m[1]==='day'?cosmodokuDaily:m[1]==='funk'?cosmodokuFunk:cosmodokuSpecial)(m[2]);
  else if(key==='tut')def=Object.assign({},COSMODOKU_TUT,{key,mode:'tut',theme:'mars'});
  else if(key==='sim'){const c=cosmodokuSave.get('cur',null);def=c&&c.key==='sim'&&c.def?c.def:null}
  else for(const p of COSMODOKU_PLACES){const mi=p.missions.findIndex(x=>x.id===key);if(mi>=0){const ms=p.missions[mi];def=Object.assign({},ms.def,{key,mode:'camp',place:p.id,mi,title:ms.title,story:ms.story,epilog:ms.epilog,theme:ms.def.theme||'mars'})}}
  if(def&&key!=='sim')cosmodokuDefs[key]=def;return def}
function cosmodokuNewState(def){return{place:{},marks:{},done:{},cur:0,sel:def.crew[0],time:0,tips:0,checks:0,wrong:0,won:false}}
/* Startet ein Rätsel. Ein gespeicherter Stand wird fortgesetzt, ein gelöstes Rätsel beginnt von vorn. */
function cosmodokuOpen(key,def){def=def||cosmodokuDefOf(key);if(!def){toast(cosmodokuT('ui.laden_fehler'));return}
  if(key==='sim')cosmodokuDefs.sim=def;let st=def.mode==='funk'?null:cosmodokuSave.get('sv.'+key,null);if(!st||st.won)st=cosmodokuNewState(def);
  const P=cosmodokuPrep(def),C=cosmodokuCheck(def);cosmodokuG={key,def,P,C,st,fb:{},glow:-1,par:st.par||(st.par=cosmodokuPar(def)),rules:new Set(def.rules||[])};if(!P.crew.includes(st.sel))st.sel=P.crew[0];
  $('#cosmodokuCoach').hidden=def.mode!=='tut';$('#cosmodoku').classList.remove('cosmodokuPaused');$('#cosmodokuPause small').textContent=cosmodokuT('ui.pause');cosmodokuSave.set('cur',key==='sim'?{key,def}:{key});cosmodokuStore();
  $('#cosmodokuTitle').textContent=cosmodokuHeadline(def);$('#cosmodokuGoal').textContent=cosmodokuGoalText(def,'ask');$('#cosmodokuTags').innerHTML=cosmodokuSpecials(def).map(x=>`<i>${I18n.esc(cosmodokuT('sonder.'+x))}</i>`).join('');show('cosmodoku');
  setTimeout(cosmodokuScanIn,40);
  if(cosmodokuG.rules.has('ohnex'))setTimeout(()=>toast(cosmodokuT('ui.ohnex_start')),400);
  if(def.liar&&!st.won)setTimeout(()=>toast(cosmodokuT(def.liar===3?'ui.luege_start3':'ui.luege_start'),3600),400);
  if(cosmodokuG.rules.has('stille'))setTimeout(()=>toast(cosmodokuT('ui.stille_start')),400)}
function cosmodokuHeadline(def){if(def.mode==='camp'){const p=COSMODOKU_PLACES.find(x=>x.id===def.place);return cosmodokuT('ui.kopf_kampagne',{ort:p.name,nr:def.mi+1,titel:def.title})}
  if(def.mode==='day')return cosmodokuT('ui.kopf_tag',{tag:def.date.slice(8),monat:def.date.slice(5,7)});if(def.mode==='sim')return cosmodokuT('ui.kopf_sim',{n:def.N,stufe:cosmodokuDiffName[def.diff]});return def.title}
function cosmodokuStore(){const g=cosmodokuG;if(g&&g.def.mode==='tut')setTimeout(cosmodokuTutCheck);if(!g||g.def.mode==='funk')return;cosmodokuSave.set('sv.'+g.key,g.st);
  if(g.def.date){const l=cosmodokuSave.get('svDays',[]);if(!l.includes(g.key)){l.push(g.key);cosmodokuSave.set('svDays',l)}}}
/* Verlassen: zur Karte bei Kampagnenaufträgen, sonst zur Startseite. Der Funkspruch endet beim Verlassen. */
function cosmodokuLeave(){const g=cosmodokuG;if(!g){show('home');return}
  if(g.def.mode==='funk'&&!g.st.won&&Object.keys(g.st.place).length){const s=openSheet(`<div class="sh-head"><h2>${cosmodokuTH('ui.funk_abbrechen')}</h2></div><p>${cosmodokuTH('ui.funk_abbrechen_text')}</p><div class="btns"><button class="ghost" id="cosmodokuQuit">${cosmodokuTH('ui.verlassen')}</button><button class="primary" id="cosmodokuStay">${cosmodokuTH('ui.weiterspielen')}</button></div>`);
    s.querySelector('#cosmodokuStay').onclick=closeSheet;s.querySelector('#cosmodokuQuit').onclick=()=>{closeSheet();cosmodokuG=null;show('home')};return}
  cosmodokuStore();const camp=g.def.mode==='camp';cosmodokuG=null;show(camp?'cosmodokuMap':'home')}

/* ---------- Brett ---------- */
/* Zwei Decks liegen auf hohen Bildschirmen übereinander (vert), auf breiten nebeneinander. Gewählt wird, was die größeren Felder ergibt. */
function cosmodokuLayout(){const g=cosmodokuG;if(!g)return;const N=g.P.N,W=g.P.W,s=$('#cosmodokuStage'),sw=s.clientWidth-30,sh=s.clientHeight-(g.P.dk>1?44:30),
    csH=Math.min(sw/W,sh/N),csV=g.P.dk>1?Math.min(sw/N,(sh-20)/(2*N)):0,vert=csV>csH,cs=Math.max(22,Math.min(78,Math.floor(vert?csV:csH))),cols=vert?N:W;g.vert=vert;
  $('#cosmodoku').classList.toggle('cosmodokuDecks',g.P.dk>1);const r=$('#cosmodoku').style;r.setProperty('--cosmodoku-cs',cs+'px');r.setProperty('--cosmodoku-n',N);r.setProperty('--cosmodoku-w',cols);
  r.setProperty('--cosmodoku-rows',vert?`repeat(${N},${cs}px) 20px repeat(${N},${cs}px)`:`repeat(${N},${cs}px)`);g.cs=cs;
  $('#cosmodokuColH').innerHTML=[...Array(cols)].map((_,c)=>`<span>${g.P.dk>1&&c%N===0?`<b>${COSMODOKU_DECKS[c/N]}</b>`:''}${cosmodokuCols[c%N]}</span>`).join('');
  const rows=[...Array(N)].map((_,r)=>`<span>${r+1}</span>`).join('');$('#cosmodokuRowH').innerHTML=vert?rows+'<span></span>'+rows:rows;
  g.labels={};for(const m of Object.keys(g.P.mods)){let best=null;for(let y=0;y<N;y++)for(let x=0;x<W;x++){if(g.def.map[y][x]!==m)continue;let run=0;while(x+run<W&&g.def.map[y][x+run]===m)run++;if(!best||run>best.run)best={i:y*W+x,run}}if(best)g.labels[best.i]={m,run:best.run}}
  g.under=new Set();for(const[i,L]of Object.entries(g.labels))for(let k=0;k<L.run;k++)g.under.add(+i+k)}
const cosmodokuWho=i=>cosmodokuG.P.crew.find(id=>cosmodokuG.st.place[id]===i);
const cosmodokuCell=i=>{const P=cosmodokuG.P,c=i%P.W;return cosmodokuCols[c%P.N]+(Math.floor(i/P.W)+1)+(P.dk>1?' '+cosmodokuT(`deck.${COSMODOKU_DECK_KEYS[c<P.N?0:1]}.kurz`):'')};
/* Wer verletzt gerade eine Grundregel: zu viele in einer Zeile oder Spalte, zwei im selben Raum, wo die Grundregel Raum gilt, oder bei voller Besatzung zwei, die sich berühren */
function cosmodokuClashes(){const g=cosmodokuG,P=g.P,bad=new Set(),ids=Object.keys(g.st.place),cnt=(key,v)=>ids.filter(id=>key[g.st.place[id]]===key[v]);
  for(const id of ids){const v=g.st.place[id];for(const key of[P.rowKey,P.colKey]){const l=cnt(key,v);if(l.length>P.cap)l.forEach(x=>bad.add(x))}
    if(P.einzeln)for(const jd of ids)if(jd!==id&&P.modOf[g.st.place[jd]]===P.modOf[v]){bad.add(id);bad.add(jd)}
    if(P.noTouch)for(const jd of ids)if(jd!==id&&cosmodokuTouch(P,v,g.st.place[jd])){bad.add(id);bad.add(jd)}}return bad}
function cosmodokuDraw(){const g=cosmodokuG;if(!g)return;const{P,st}=g,N=P.N,W=P.W,bad=cosmodokuClashes(),th=cosmodokuTheme(g.def),tk=COSMODOKU_TILES[g.def.theme]?g.def.theme:'mars',T=COSMODOKU_TILES[tk],edge='2.5px solid '+T.wall,thin='1px dashed rgba(16,34,44,.22)',gap='7px solid #0b1620';let h=g.vert?`<div class="cosmodokuSep" style="grid-row:${N+1};grid-column:1/-1">${COSMODOKU_DECKS[1]}</div>`:'';
  for(let i=0;i<N*W;i++){const y=Math.floor(i/W),x=i%W,m=P.map[y][x],out=m==='#',o=P.objAt[i],id=cosmodokuWho(i),cls=['cosmodokuCell'];let css=g.vert?`grid-row:${P.deckOf[i]*(N+1)+y+1};grid-column:${x%N+1};`:'',in_='';
    if(out){cls.push('cosmodokuOut');css+=`background:${th.out} var(--cosmodoku-out${cosmodokuTileVar(x%N,y)}) 0 0/100% 100%;`}
    else if(P.mods[m]==='garten')css+=`background:${COSMODOKU_MODS.garten.col} var(--cosmodoku-out${cosmodokuTileVar(x%N,y)}) 0 0/100% 100%;`;else css+=`background:${COSMODOKU_MODS[P.mods[m]].col} var(--cosmodoku-floor) 0 0/100% 100%;`;if(P.shadeOf[i])cls.push('cosmodokuShade');
    if(y<N-1){const m2=P.map[y+1][x];css+=`border-bottom:${m2!==m&&!(out&&m2==='#')?edge:thin};`}if(x<W-1&&!(g.vert&&x%N===N-1)){const m2=P.map[y][x+1];css+=`border-right:${x%N===N-1?gap:m2!==m&&!(out&&m2==='#')?edge:thin};`}
    const L=g.labels[i];if(L){const nm=COSMODOKU_MODS[P.mods[L.m]].name,room=L.run*g.cs-6,fs=Math.max(7,Math.min(g.cs*.18,room/(nm.length*.72)));in_+=`<span class="cosmodokuLbl" style="max-width:${room}px;font-size:${fs.toFixed(1)}px">${nm}</span>`}
    if(g.under&&g.under.has(i))cls.push('cosmodokuUnder');
    if(o){in_+=cosmodokuSvg(o);if(!COSMODOKU_OBJS[o].block)cls.push('cosmodokuWalk');else in_+='<b class="cosmodokuNo">✕</b>'}
    /* Spuren: hier stand sicher jemand */
    const tr=P.tracks&&P.tracks.includes(i);if(tr&&!id)in_+=`<span class="cosmodokuTrack">${cosmodokuSvg('spur')}</span>`;
    if(id){cls.push('cosmodokuHas');const f=g.fb[id]||(bad.has(id)?'cosmodokuClash':'');in_+=`<i class="cosmodokuTok ${f}${g.cs>=40?' cosmodokuFaced':''}" style="background:${cosmodokuCrewBy[id].col}">${g.cs>=40?cosmodokuFace(id):cosmodokuNameH(id)[0]}</i>`}
    else if(st.marks[i])in_+='<b class="cosmodokuX">✕</b>';
    if(g.glow===i)cls.push('cosmodokuGlow');
    h+=`<div class="${cls.join(' ')}" style="${css}" data-i="${i}" role="button" tabindex="${i===(g.kbd||0)?0:-1}" aria-label="${cosmodokuCell(i)} ${out?th.outName:COSMODOKU_MODS[P.mods[m]].name}${P.shadeOf[i]?' '+cosmodokuT('ui.funkschatten'):''}${o?' '+COSMODOKU_OBJS[o].name:''}${tr?' '+cosmodokuT('ui.spur'):''}${id?' '+cosmodokuNameH(id):''}">${in_}</div>`}
  const B=$('#cosmodokuBoard'),had=B.contains(document.activeElement);cosmodokuDrift(B,tk);B.innerHTML=h;if(had)B.querySelector(`[data-i="${g.kbd||0}"]`)?.focus({preventScroll:true});if(typeof cosmodokuFocus==='function')cosmodokuFocus();$('#cosmodokuProg').style.width=(Object.keys(st.place).length/P.crew.length*100)+'%'}
/* Außenflächen bewegen sich: Staub, Schnee oder Sterne ziehen langsam vorbei. Die Verzögerung hängt an der Uhr, damit ein neues Zeichnen die Bewegung nicht neu startet. */
const COSMODOKU_DRIFT={mars:[-2,0,2.8],orbit:[-2,0,40],guertel:[0,2,16],europa:[-2,0,6],saturn:[-2,2,22],ares:[-2,0,34]};
function cosmodokuDrift(B,tk){const d=COSMODOKU_DRIFT[tk],r=B.style;r.setProperty('--cosmodoku-floor',`url('${cosmodokuTileUrl(tk,'floor')}')`);for(let v=0;v<3;v++)r.setProperty('--cosmodoku-out'+v,`url('${cosmodokuTileUrl(tk,'out',v)}')`);if(!d||!COSMODOKU_TILES[tk].drift){r.removeProperty('--cosmodoku-drift');return}
  r.setProperty('--cosmodoku-drift',`url('${cosmodokuTileUrl(tk,'drift')}')`);r.setProperty('--cosmodoku-dx',`calc(var(--cosmodoku-cs) * ${d[0]})`);r.setProperty('--cosmodoku-dy',`calc(var(--cosmodoku-cs) * ${d[1]})`);
  r.setProperty('--cosmodoku-dur',d[2]+'s');r.setProperty('--cosmodoku-t',(-(performance.now()/1000)%d[2]).toFixed(2)+'s')}
/* Beim Öffnen baut sich der Plan Feld für Feld auf, ein Sensorstrahl läuft darüber */
function cosmodokuScanIn(){const B=$('#cosmodokuBoard'),g=cosmodokuG;if(reduce||!g||!B.animate)return;const W=g.P.W;
  B.querySelectorAll('[data-i]').forEach(el=>{const i=+el.dataset.i;el.animate([{opacity:0,transform:'scale(.82)'},{opacity:1,transform:'none'}],{duration:280,delay:(i%W+Math.floor(i/W))*24,easing:'cubic-bezier(.2,.8,.3,1.2)',fill:'backwards'})});
  B.classList.remove('cosmodokuScan');void B.offsetWidth;B.classList.add('cosmodokuScan');setTimeout(()=>B.classList.remove('cosmodokuScan'),1500)}
/* Gelöst: der gesuchte Raum leuchtet, die Crew hüpft einmal der Reihe nach */
function cosmodokuWinWave(){const g=cosmodokuG,B=$('#cosmodokuBoard');if(reduce||!g||!B.animate)return;const q=g.def.q,room=new Set(q&&q.k==='leer'?[g.C.answer.v]:q&&q.k==='zahl'?[q.a]:q&&q.k==='zeuge'?[g.P.modOf[g.C.solution[q.a]]]:g.C.culprits.map(id=>g.P.modOf[g.C.solution[id]]));
  B.querySelectorAll('[data-i]').forEach(el=>{const i=+el.dataset.i;if(room.has(g.P.modOf[i]))el.animate([{filter:'none'},{filter:'brightness(1.3) saturate(1.3)'},{filter:'none'}],{duration:700,iterations:2,delay:200})});
  g.P.crew.forEach((id,k)=>{const t=B.querySelector(`[data-i="${g.st.place[id]}"] .cosmodokuTok`);if(t)t.animate([{transform:'none'},{transform:'translateY(-28%) scale(1.12)'},{transform:'none'}],{duration:380,delay:k*60,easing:'ease-out'})})}
function cosmodokuTray(){const g=cosmodokuG,t=$('#cosmodokuTray');t.classList.toggle('cosmodokuWrap',g.P.crew.length>6);t.classList.toggle('cosmodokuTight',g.P.crew.length>12);
  t.innerHTML=g.P.crew.map(id=>`<button data-id="${id}" class="${g.st.sel===id?'cosmodokuSel':''}"><i style="background:${cosmodokuCrewBy[id].col}">${cosmodokuFace(id)}</i>${cosmodokuNameH(id)}${g.st.place[id]!=null?` <small>${cosmodokuCell(g.st.place[id])}</small>`:''}</button>`).join('');
  /* Passt die Crew nicht in eine Reihe, kommt sie ins Raster, damit niemand angeschnitten ist */
  if(!t.classList.contains('cosmodokuWrap')&&t.scrollWidth>t.clientWidth+2)t.classList.add('cosmodokuWrap');
  const s=t.querySelector('.cosmodokuSel');if(s)s.scrollIntoView({block:'nearest',inline:'nearest'});
  $('#cosmodokuHow').innerHTML=cosmodokuTN(g.kb?'ui.bedienung_tastatur':g.rules.has('ohnex')?'ui.bedienung_ohnex':'ui.bedienung',{person:g.st.sel},id=>`<b style="color:${cosmodokuCrewBy[id].col}">${cosmodokuNameH(id)}</b>`)}
/* Lesbare Hinweise: im Nebel die ersten fog plus einer je gesetzter Person */
/* Eisnebel: Die ersten def.fog Hinweise sind lesbar, jeder weitere, sobald die Person seiner Bedingung steht (der Reihe nach). Die App prüft dabei nicht, ob das Feld stimmt, das würde etwas verraten. */
const cosmodokuVisible=()=>{const g=cosmodokuG,n=g.P.clues.length;if(!g.def.fog)return n;const keys=g.fogKeys||(g.fogKeys=cosmodokuFogKeys(g.def));let v=g.def.fog;
  while(v<n&&keys[v-g.def.fog]&&g.st.place[keys[v-g.def.fog]]!=null)v++;
  /* Einmal gelesen bleibt gelesen, auch wenn eine Person wieder vom Plan genommen wird */
  if((g.st.fogOpen||0)>v)v=g.st.fogOpen;else g.st.fogOpen=v;return v};
/* Hinweistext mit Bild des Objekts und Farbe des Moduls, damit man es auf dem Plan sofort wiederfindet */
function cosmodokuText(cl){const P=cosmodokuG.P,t=cosmodokuClueText(P,cl,cosmodokuNm),q=cl.a&&cl.a[1];
  const mark=(name,pre)=>t.includes(name)?t.replace(name,`<b class="cosmodokuRef">${pre}${name}</b>`):t;
  if(!cl.own&&(cl.k==='next'||cl.k==='on'))return mark(COSMODOKU_OBJS[q].name,cosmodokuSvg(q));
  if(!cl.own&&(cl.k==='in'||cl.k==='notin'))return mark(COSMODOKU_MODS[P.mods[q]].name,`<i style="background:${COSMODOKU_MODS[P.mods[q]].col}"></i>`);return t}
/* Felder, um die es im aktuellen Hinweis geht, leuchten auf dem Plan */
function cosmodokuFocus(){const g=cosmodokuG;if(!g)return;const n=g.P.clues.length,i=((g.st.cur%n)+n)%n,cl=g.P.clues[i],P=g.P,on=new Set();
  if(g.tutCell!=null)on.add(g.tutCell);
  else if(g.room!=null){for(let c=0;c<P.N*P.W;c++)if(P.modOf[c]===g.room&&g.st.place[g.st.hint]==null)on.add(c)}
  else if(i<cosmodokuVisible()&&!g.st.done[i]&&!cl.own&&cl.a){const q=cl.a[1];for(let c=0;c<P.N*P.W;c++){const m=P.map[Math.floor(c/P.W)][c%P.W];
    if((cl.k==='next'||cl.k==='on')&&P.objAt[c]===q||(cl.k==='in'||cl.k==='notin')&&m===q)on.add(c)}}
  document.querySelectorAll('#cosmodokuBoard [data-i]').forEach(el=>el.classList.toggle('cosmodokuHi',on.has(+el.dataset.i)))}
const cosmodokuFogText=`<span class="cosmodokuFog">${cosmodokuTH('ui.verschluesselt')}</span>`;
function cosmodokuClues(){const g=cosmodokuG,n=g.P.clues.length,vis=cosmodokuVisible(),i=((g.st.cur%n)+n)%n,line=(cl,k)=>k<vis?cosmodokuText(cl):k===vis&&g.fogKeys&&g.fogKeys[k-g.def.fog]?`<span class="cosmodokuFog">${cosmodokuTN('ui.nebel_bedingung',{person:g.fogKeys[k-g.def.fog]})}</span>`:cosmodokuFogText,
    lies=g.def.liar?cosmodokuLies(g.def):[],lie=k=>lies.includes(k)&&(g.st.won||g.st.lieShown)?' cosmodokuLie':'',
    list=g.P.clues.map((cl,k)=>`<li data-k="${k}" class="${g.st.done[k]?'cosmodokuDone':''}${k===i?' cosmodokuCur':''}${lie(k)}"><span>${line(cl,k)}</span></li>`).join('');
  $('#cosmodokuClue').className='glass'+(g.st.done[i]?' cosmodokuDone':'')+lie(i);$('#cosmodokuClue').innerHTML=`<em>${i+1}/${n}</em><span>${line(g.P.clues[i],i)}</span>`;
  $('#cosmodokuSideList').innerHTML=list;const sl=$('#sheet #cosmodokuList');if(sl)sl.innerHTML=list;
  $('#cosmodokuHintsIc').innerHTML=cosmodokuIc('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2"/><circle cx="4.5" cy="12" r="1.2"/><circle cx="4.5" cy="18" r="1.2"/>')+`<em>${g.def.fog?vis+'/'+n:g.P.clues.filter((_,k)=>!g.st.done[k]).length}</em>`;
  for(const id of['#cosmodokuCheckB','#cosmodokuTip'])$(id).disabled=g.rules.has('stille');cosmodokuFocus()}
function cosmodokuAll(){cosmodokuDraw();cosmodokuTray();cosmodokuClues();$('#cosmodokuTime').textContent=fmt(cosmodokuG.st.time);if(cosmodokuG.def.mode==='tut')cosmodokuTutCheck()}

/* ---------- Eingabe ---------- */
$('#cosmodokuBoard').addEventListener('click',e=>{const el=e.target.closest('[data-i]'),g=cosmodokuG;if(!el||!g||g.st.won)return;const i=+el.dataset.i,now=performance.now(),L=cosmodokuLast;
  if(L&&L.i===i&&now-L.t<450){/* Doppeltippen: Wirkung des ersten Tippens zurücknehmen, dann setzen */cosmodokuLast=null;if(L.mark)g.st.marks[i]=true;else delete g.st.marks[i];g.st.sel=L.sel;cosmodokuPlace(i);return}
  cosmodokuLast={i,t:now,mark:!!g.st.marks[i],sel:g.st.sel};if(e.detail)g.kb=false;g.kbd=i;cosmodokuTap(i)});
/* Tastatur: Pfeile wählen ein Feld, Eingabe setzt die gewählte Person, Leertaste oder X setzt ein Kreuz, Ziffern wählen die Person */
$('#cosmodokuBoard').addEventListener('keydown',e=>{const g=cosmodokuG;if(!g||g.st.won||e.ctrlKey||e.metaKey||e.altKey)return;const P=g.P,i=g.kbd||0,x=i%P.W,y=Math.floor(i/P.W);
  const mv={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];let used=true;
  if(mv){const nx=Math.min(P.W-1,Math.max(0,x+mv[0])),ny=Math.min(P.N-1,Math.max(0,y+mv[1]));g.kbd=ny*P.W+nx;g.kb=true;cosmodokuDraw();$(`#cosmodokuBoard [data-i="${g.kbd}"]`).focus()}
  else if(e.key==='Enter'){g.kb=true;g.fb={};g.glow=-1;cosmodokuPlace(i)}
  else if(e.key===' '||e.key==='x'||e.key==='X'){g.kb=true;cosmodokuTap(i)}
  else if(/^[1-9]$/.test(e.key)&&P.crew[+e.key-1]){g.kb=true;g.st.sel=P.crew[+e.key-1];sfx.tick();cosmodokuStore();cosmodokuTray()}
  else used=false;if(used)e.preventDefault()});
$('#cosmodokuBoard').addEventListener('focusin',e=>{const el=e.target.closest('[data-i]');if(el&&cosmodokuG)cosmodokuG.kbd=+el.dataset.i});
function cosmodokuTap(i){const g=cosmodokuG;g.fb={};g.glow=-1;const id=cosmodokuWho(i);
  if(id){g.st.sel=id;cosmodokuTray();cosmodokuDraw();return}
  if(!g.P.walk[i]||g.rules.has('ohnex'))return;if(g.st.marks[i])delete g.st.marks[i];else g.st.marks[i]=true;sfx.tick();cosmodokuStore();cosmodokuDraw();if(g.st.marks[i])cosmodokuAnim(`#cosmodokuBoard [data-i="${i}"] .cosmodokuX`,[{transform:'scale(1.9) rotate(-12deg)',opacity:0},{transform:'none',opacity:1}],{duration:170,easing:'ease-out'});if(g.def.mode==='tut')cosmodokuTutCheck()}
function cosmodokuPlace(i){const g=cosmodokuG,P=g.P,o=P.objAt[i];
  if(P.modOf[i]==='#'){cosmodokuShake(i);toast(cosmodokuTheme(g.def).outToast);cosmodokuDraw();return}
  if(o&&COSMODOKU_OBJS[o].block){cosmodokuShake(i);toast(cosmodokuT('ui.objekt_sperrt',{objekt:COSMODOKU_OBJS[o].dat}));cosmodokuDraw();return}
  const before=cosmodokuVisible(),here=cosmodokuWho(i),sel=g.st.sel;let put=false;if(here===sel)delete g.st.place[sel];else{if(here)delete g.st.place[here];g.st.place[sel]=i;delete g.st.marks[i];sfx.pop();buzz(6);put=true}
  if(put){if(sel===g.st.hint)g.room=null;const next=g.P.crew.find(id=>g.st.place[id]==null&&id!==sel);if(next)g.st.sel=next}
  cosmodokuStore();cosmodokuDraw();cosmodokuTray();if(put){const col=cosmodokuCrewBy[sel].col,r=Math.round(g.cs*.32);cosmodokuAnim(`#cosmodokuBoard [data-i="${i}"] .cosmodokuTok`,[{transform:'scale(.2)',opacity:0},{transform:'scale(1.16)',opacity:1,offset:.6},{transform:'scale(1)'}],{duration:300,easing:'ease-out'});
    cosmodokuAnim(`#cosmodokuBoard [data-i="${i}"]`,[{boxShadow:`inset 0 0 0 0 ${col}`},{boxShadow:`inset 0 0 0 ${r}px ${col}55`,offset:.35},{boxShadow:`inset 0 0 0 0 ${col}00`}],{duration:520,easing:'ease-out'})}
  const after=cosmodokuVisible();if(after>before){g.st.cur=after-1;toast(cosmodokuT('ui.entschluesselt'))}cosmodokuClues();cosmodokuWinCheck()}
/* Kleine Bewegungen über Web Animations, weil der Stil keine eigenen Keyframes hat */
function cosmodokuAnim(sel,frames,opt){if(reduce)return;requestAnimationFrame(()=>{const el=$(sel);if(el&&el.animate)el.animate(frames,opt)})}
function cosmodokuShake(i){sfx.bad();cosmodokuAnim(`#cosmodokuBoard [data-i="${i}"]`,[{transform:'none'},{transform:'translateX(-3px)'},{transform:'translateX(3px)'},{transform:'none'}],{duration:320})}
$('#cosmodokuTray').onclick=e=>{const b=e.target.closest('[data-id]');if(!b||!cosmodokuG)return;cosmodokuG.st.sel=b.dataset.id;sfx.tick();cosmodokuStore();cosmodokuTray()};
function cosmodokuStep(d){const g=cosmodokuG,n=g.P.clues.length;g.st.cur=((g.st.cur+d)%n+n)%n;cosmodokuStore();cosmodokuClues()}
$('#cosmodokuPrev').onclick=()=>cosmodokuStep(-1);$('#cosmodokuNext').onclick=()=>cosmodokuStep(1);
$('#cosmodokuClue').onclick=()=>cosmodokuHintSheet();
{let x0=null;const c=$('#cosmodokuClue');c.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});
  c.addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>40){e.preventDefault();cosmodokuStep(dx<0?1:-1)}})}
/* Hinweis abhaken, in der Liste der Seitenleiste und im Blatt */
function cosmodokuToggle(e){const li=e.target.closest('[data-k]');if(!li||!cosmodokuG)return;const k=+li.dataset.k,st=cosmodokuG.st;if(k>=cosmodokuVisible())return;st.done[k]=!st.done[k];if(!st.done[k]){delete st.done[k];st.cur=k}else{/* Abgehakt: die Leiste zeigt den nächsten offenen Hinweis */const v=cosmodokuVisible();for(let j=1;j<=v;j++){const q=(k+j)%v;if(!st.done[q]){st.cur=q;break}}}sfx.tick();cosmodokuStore();cosmodokuClues()}
$('#cosmodokuSideList').onclick=cosmodokuToggle;

/* ---------- Prüfen, Tipp, Beschuldigen ---------- */
const cosmodokuRight=id=>cosmodokuG.C.solution&&cosmodokuG.st.place[id]===cosmodokuG.C.solution[id];
function cosmodokuWinCheck(){const g=cosmodokuG,n=Object.keys(g.st.place).length;if(!g.C.solution||n!==g.P.crew.length)return;
  if(g.P.crew.every(cosmodokuRight)){if(!g.rules.has('stille'))g.P.crew.forEach(id=>g.fb[id]='cosmodokuGood');cosmodokuDraw();sfx.win();cosmodokuWinWave();setTimeout(cosmodokuAccuse,900)}
  else if(g.rules.has('stille')){if(!cosmodokuClashes().size)setTimeout(cosmodokuAccuse,450)}
  else if(!cosmodokuClashes().size)toast(cosmodokuT('ui.alle_stehen'))}
$('#cosmodokuCheckB').onclick=()=>{const g=cosmodokuG;if(!g||g.st.won)return;if(g.rules.has('stille')){toast(cosmodokuT('ui.stille_pruefen'));return}const ids=Object.keys(g.st.place);
  if(!ids.length){toast(cosmodokuT('ui.niemand_gesetzt'));return}
  g.fb={};g.st.checks++;let ok=0;for(const id of ids){const r=cosmodokuRight(id);g.fb[id]=r?'cosmodokuGood':'cosmodokuBad';if(r)ok++}cosmodokuStore();cosmodokuDraw();
  const bad=ids.length-ok;if(bad)sfx.bad();else sfx.ok(4);toast(bad?cosmodokuT('ui.pruefen_teil',{ok,falsch:bad}):cosmodokuT('ui.pruefen_alle',{ok,n:g.P.crew.length}));
  if(!bad&&ids.length===g.P.crew.length)setTimeout(cosmodokuAccuse,550)};
$('#cosmodokuTip').onclick=()=>{const g=cosmodokuG;if(!g||g.st.won||!g.C.solution)return;if(g.rules.has('stille')){toast(cosmodokuT('ui.stille_tipp'));return}
  if(g.def.mode==='camp'&&!g.st.tips&&!(g.tipArm>Date.now()-4000)){g.tipArm=Date.now();toast(cosmodokuT('ui.tipp_kostet'),3200);return}g.fb={};g.glow=-1;
  const w=g.P.crew.find(id=>g.st.place[id]!=null&&!cosmodokuRight(id));if(w){g.fb[w]='cosmodokuBad';g.st.tips++;cosmodokuStore();cosmodokuDraw();toast(cosmodokuT('ui.tipp_falsch',{person:cosmodokuName(w)}));return}
  const id=g.C.order.find(x=>g.st.place[x]==null);if(!id){toast(cosmodokuT('ui.tipp_fertig'));return}
  /* Steht der Raum schon in einem lesbaren, wahren Hinweis, verrät der Tipp gleich das Feld */
  if(g.st.hint!==id){g.st.hint=id;g.st.tips++;g.st.sel=id;const m=g.P.modOf[g.C.solution[id]],lies=cosmodokuLies(g.def),said=g.P.clues.some((cl,j)=>j<cosmodokuVisible()&&cl.k==='in'&&cl.a[0]===id&&cl.a[1]===m&&!lies.includes(j));
    if(!said){g.room=m;cosmodokuStore();cosmodokuAll();toast(cosmodokuT('ui.tipp_raum',{person:cosmodokuName(id),modul:COSMODOKU_MODS[g.P.mods[m]].in}),4200);return}}
  g.room=null;g.glow=g.C.solution[id];g.st.sel=id;const k=g.P.clues.findIndex((cl,j)=>j<cosmodokuVisible()&&cl.a.includes(id));if(k>=0)g.st.cur=k;cosmodokuStore();cosmodokuAll();
  cosmodokuAnim(`#cosmodokuBoard [data-i="${g.glow}"]`,[{filter:'brightness(1)'},{filter:'brightness(1.25)'},{filter:'brightness(1)'}],{duration:900,iterations:4});
  toast(cosmodokuT('ui.tipp_feld',{person:cosmodokuName(id),feld:cosmodokuCell(g.C.solution[id])}),3200)};
/* Anklage bzw. Antwort: Personen, Räume oder eine Zahl, je nach Frage des Falls */
function cosmodokuAccuse(){const g=cosmodokuG;if(!g||g.st.won||!$('#cosmodoku').classList.contains('on')||sheetOpen)return;
  const a=g.C.answer||{k:'person',v:g.C.culprits},kind=a.k,need=kind==='person'?Math.max(1,a.v.length):1,pick=new Set(),Mo=m=>COSMODOKU_MODS[g.P.mods[m]],
    right=kind==='person'?a.v:[String(a.v)],label=x=>kind==='person'?cosmodokuName(x):kind==='room'?Mo(x).name:x;
  const opts=kind==='person'?g.P.crew.filter(id=>!(g.def.q&&g.def.q.k==='zeuge'&&g.def.q.a===id)).map(id=>[id,`<i style="background:${cosmodokuCrewBy[id].col}">${cosmodokuFace(id)}</i>${cosmodokuNameH(id)}`])
    :kind==='room'?cosmodokuRooms(g.P).map(m=>[m,`<i style="background:${Mo(m).col}">${cosmodokuSvg(Mo(m).objs[0][0])}</i>${I18n.esc(Mo(m).name)}`])
    :[...Array(Math.min(g.P.crew.length,9)+1).keys()].map(n=>[String(n),`<i class="cosmodokuNumI">${n}</i>`]);
  const title=g.def.q?'ui.antwort_titel':need>1?'ui.anklage_titel_paar':'ui.anklage_titel',choose=kind==='room'?'ui.waehle_raum':kind==='number'?'ui.waehle_zahl':need>1?'ui.waehle_zwei':'ui.waehle_person';
  const s=openSheet(`<div class="sh-head"><h2>${cosmodokuTH(title)}</h2><button class="ib" data-x aria-label="${cosmodokuTH('ui.schliessen')}">${I.x}</button></div><p>${g.rules.has('stille')?cosmodokuTH('ui.anklage_stille')+' ':''}${I18n.esc(cosmodokuGoalText(g.def,'accuse'))}${need>1?' '+cosmodokuTH('ui.anklage_zwei'):''}</p><p><small>${cosmodokuTH('ui.anklage_plan')}</small></p>
   <div id="cosmodokuAccuse"${kind==='person'?'':` class="${kind==='number'?'cosmodokuNums':'cosmodokuRoomsL'}"`}>${opts.map(([id,h])=>`<button data-id="${id}">${h}</button>`).join('')}</div><div class="btns"><button class="primary" id="cosmodokuAccuseGo" disabled>${cosmodokuTH(choose)}</button></div><div id="cosmodokuVerdict"></div>`);
  const verdict=h=>s.querySelector('#cosmodokuVerdict').innerHTML=h,where=id=>Mo(g.P.modOf[g.C.solution[id]]).in,btn=x=>s.querySelector(`#cosmodokuAccuse [data-id="${x}"]`);
  const t0=Date.now();s.querySelector('#cosmodokuAccuse').onclick=e=>{const b=e.target.closest('[data-id]');if(!b||b.disabled||Date.now()-t0<450)return;const id=b.dataset.id;
    if(pick.has(id)){pick.delete(id);b.classList.remove('cosmodokuSel');go();return}if(pick.size>=need){const f=[...pick][0];pick.delete(f);btn(f).classList.remove('cosmodokuSel')}
    pick.add(id);b.classList.add('cosmodokuSel');sfx.tick();go()};
  const go=()=>{const k=s.querySelector('#cosmodokuAccuseGo');k.disabled=pick.size<need;k.textContent=pick.size<need?cosmodokuT(choose):cosmodokuT('ui.bestaetigen',{namen:[...pick].map(label).join(' + ')})};
  /* Bei einer falschen Antwort sagt der Plan, was er weiß: wo die Person war, wer im Raum war, oder nur, dass die Zahl nicht stimmt */
  const why=x=>{if(kind==='number')return cosmodokuTH('ui.zahl_falsch');if(kind==='room'){const id=g.P.crew.find(y=>g.P.modOf[g.C.solution[y]]===x);return cosmodokuTN('ui.war_woanders',{person:id,modul:Mo(x).in})}
    return g.def.q&&g.def.q.k==='obj'?cosmodokuTN('ui.war_es_nicht',{person:x}):cosmodokuTN('ui.war_woanders',{person:x,modul:where(x)})};
  s.querySelector('#cosmodokuAccuseGo').onclick=()=>{if(pick.size<need)return;
    if(!g.P.crew.every(cosmodokuRight)){g.st.wrong++;cosmodokuStore();sfx.bad();verdict(`<p>${cosmodokuTH('ui.aufstellung_falsch')}</p>`);return}
    const wrong=[...pick].filter(x=>!right.includes(x));
    if(wrong.length){g.st.wrong++;cosmodokuStore();sfx.bad();for(const x of pick)btn(x).classList.remove('cosmodokuSel');pick.clear();
      if(cosmodokuPairStrict(g.def)&&!g.def.q){go();verdict(`<p>${cosmodokuTH('ui.paar_falsch')}</p>`);return}
      for(const x of wrong)btn(x).disabled=true;go();
      verdict(`<p>${wrong.map(why).join(' ')} ${cosmodokuTH('ui.nochmal')}</p>`);return}
    g.st.won=true;cosmodokuStore();cosmodokuFinish(s)}}
/* Gelöst: Wertung speichern, Feuerwerk, dann das Ergebnisblatt des Modus */
/* Teilen: über das Teilen-Menü des Handys, sonst in die Zwischenablage */
function cosmodokuShare(text){const url=/^https?:/.test(location.href)?location.origin+location.pathname:'';const t=url?text+'\n'+url:text;
  if(navigator.share){navigator.share({text:t}).catch(()=>{});return}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(()=>toast(cosmodokuT('ui.ergebnis_kopiert')),()=>toast(t,6000));return}toast(t,6000)}
function cosmodokuShareBtn(s,r){const b=s.querySelector('.btns');if(!b)return;b.insertAdjacentHTML('beforebegin',`<button class="ghost" id="cosmodokuShareB">${cosmodokuTH('ui.ergebnis_teilen')}</button>`);
  s.querySelector('#cosmodokuShareB').onclick=()=>cosmodokuShare(cosmodokuShareText(r))}
/* Neue Erfolge stehen im Ergebnisblatt über den Knöpfen */
function cosmodokuAchShow(s,res){if(!res.ach||!res.ach.length)return;const b=s.querySelector('.btns');if(!b)return;
  b.insertAdjacentHTML('beforebegin',`<div id="cosmodokuAchNew">${res.ach.map(a=>`<span>★ <span><b>${cosmodokuTH('ui.erfolg',{name:a[1]})}</b><br><small>${I18n.esc(a[2])}</small></span></span>`).join('')}</div>`)}
function cosmodokuFinish(s){const g=cosmodokuG,res=g.def.mode==='tut'?{}:cosmodokuRecord(g);celebrate(COSMODOKU_CREW.map(c=>c.col),3,0);
  const mode=g.def.mode,ep=(g.def.epilog||cosmodokuT('ui.bordbericht_standard',{satz:cosmodokuAnswerLine(g.def,g.C)}))+(g.def.liar&&g.def.ask!=='luege'&&!(g.def.epilog||'').includes(cosmodokuName(g.C.liar))?' '+cosmodokuT(g.def.liar===3?'ui.luege_bericht3':'ui.luege_bericht',{person:cosmodokuName(g.C.liar)}):'');
  if(mode==='tut'){cosmodokuTutWin(s,ep);return}
  if(mode==='camp'){cosmodokuCampWin(s,res,ep);cosmodokuAchShow(s,res);cosmodokuShareBtn(s,{mode:'camp',place:COSMODOKU_PLACES.find(x=>x.id===g.def.place).name,mi:g.def.mi+1,title:g.def.title,time:g.st.time,stars:res.stars,comet:res.comet});return}if(mode==='day'||mode==='funk'||mode==='rule'){cosmodokuDayWin(s,res,ep);cosmodokuAchShow(s,res);return}
  s.innerHTML=`<div class="sh-head"><h2>${cosmodokuTH('ui.fall_geloest')}</h2></div><p class="story">${I18n.esc(ep)}</p>
   <div class="stats"><div><b>${fmt(g.st.time)}</b><span>${cosmodokuTH('ui.zeit')}</span></div><div><b>${g.st.tips}</b><span>${cosmodokuTH('ui.tipps')}</span></div><div><b>${g.st.wrong}</b><span>${cosmodokuTH('ui.fehlverdacht')}</span></div></div>
   ${res.best?`<p style="text-align:center;color:var(--amber)">${cosmodokuTH('ui.bestzeit')}</p>`:''}
   <div class="btns"><button class="ghost" id="cosmodokuHome">${cosmodokuTH('ui.startseite')}</button><button class="primary" id="cosmodokuMore">${cosmodokuTH('ui.neue_simulation')}</button></div>`;
  cosmodokuAchShow(s,res);s.querySelector('#cosmodokuHome').onclick=()=>{closeSheet();cosmodokuG=null;show('home')};s.querySelector('#cosmodokuMore').onclick=()=>{closeSheet();cosmodokuG=null;show('home');cosmodokuSimSheet()}}

/* ---------- Blätter im Spiel ---------- */
function cosmodokuHintSheet(){if(!cosmodokuG)return;const s=openSheet(`<div class="sh-head"><h2>${cosmodokuTH('ui.hinweise')}</h2><button class="ib" data-x aria-label="${cosmodokuTH('ui.schliessen')}">${I.x}</button></div>
  <p><small>${cosmodokuTH('ui.hinweise_abhaken')}</small></p><ol id="cosmodokuList"></ol><div class="btns" id="cosmodokuListBtns">${cosmodokuG.def.liar&&cosmodokuG.def.ask!=='luege'&&!cosmodokuG.st.won&&!cosmodokuG.st.lieShown?`<button class="ghost" id="cosmodokuAskPc">${cosmodokuTH('ui.luege_fragen')}</button>`:''}<button class="primary" id="cosmodokuListBack">${cosmodokuTH('ui.zurueck_plan')}</button></div>`);s.querySelector('#cosmodokuList').onclick=cosmodokuToggle;s.querySelector('#cosmodokuListBack').onclick=closeSheet;
  const ask=s.querySelector('#cosmodokuAskPc');if(ask)ask.onclick=cosmodokuAskPc;cosmodokuClues()}
/* Lügner: Der Bordcomputer kann nicht lügen und sagt, wer es tut. Das zählt wie ein Tipp. */
function cosmodokuAskPc(){const g=cosmodokuG;if(!g||g.st.won||g.st.lieShown||!g.def.liar||g.def.ask==='luege')return;if(g.rules.has('stille')){toast(cosmodokuT('ui.stille_tipp'));return}
  if(g.def.mode==='camp'&&!g.st.tips&&!(g.tipArm>Date.now()-4000)){g.tipArm=Date.now();toast(cosmodokuT('ui.tipp_kostet'),3200);return}
  g.st.lieShown=true;g.st.tips++;g.st.cur=cosmodokuLies(g.def)[0];cosmodokuStore();const b=$('#sheet #cosmodokuAskPc');if(b)b.remove();cosmodokuClues();sfx.tick();
  toast(cosmodokuT(g.def.liar===3?'ui.luege_verraten3':'ui.luege_verraten',{person:cosmodokuName(g.C.liar)}),4200)}
$('#cosmodokuHints').onclick=cosmodokuHintSheet;
function cosmodokuRulesHtml(def){const th=cosmodokuTheme(def),R=new Set(def.rules||[]);let n=0;const li=t=>`<li><i>${++n}</i><span>${t}</span></li>`;
  const base=cosmodokuTH('ui.regel_'+cosmodokuRuleKey(def));
  return`<ul class="rules">${li(base)}${li(I18n.esc(th.outRule)+' '+cosmodokuTH('ui.regel_sperren'))}${def.two?li(cosmodokuTH('ui.regel_komplizen')):''}
  ${def.shade?li(cosmodokuTH('ui.regel_funkschatten',null,null,def.theme)):''}
  ${li(cosmodokuTH('ui.regel_neben'))}
  ${COSMODOKU_SPECIAL.filter(x=>R.has(x.id)).map(x=>li(cosmodokuTH('ui.regel_sonder',{name:x.name,text:x.desc}))).join('')}${def.fog&&!R.has('nebel')?li(cosmodokuTH('ui.regel_nebel')):''}${def.liar?li(cosmodokuTH(['','ui.regel_luege','ui.regel_luege2','ui.regel_luege3'][def.liar])):''}${def.tracks&&def.tracks.length?li(cosmodokuTH(def.theme==='ares'?'ui.regel_spuren_erde':'ui.regel_spuren')):''}</ul>`}
/* Legende des aktuellen Plans: Modulfarben und Objekte, ✕ sperrt, ✓ begehbar */
function cosmodokuLegendHtml(){const g=cosmodokuG,P=g.P,def=g.def,mods=[...new Set(Object.values(P.mods))],objs=[...new Set(Object.values(P.obj))];
  return`<div id="cosmodokuLegend">${mods.map(t=>`<span><i style="background:${COSMODOKU_MODS[t].col}"></i>${COSMODOKU_MODS[t].name}</span>`).join('')}<span><i style="background:${cosmodokuTheme(def).out}"></i>${cosmodokuTheme(def).outName}</span>
   ${def.shade?`<span><i class="cosmodokuShadeKey"></i>${cosmodokuTH('ui.funkschatten')}</span>`:''}${objs.map(o=>`<span>${cosmodokuSvg(o)}${COSMODOKU_OBJS[o].name} <b style="color:${COSMODOKU_OBJS[o].block?'#ff8a80':'#7be0a8'}">${COSMODOKU_OBJS[o].block?'✕':'✓'}</b></span>`).join('')}</div>`}
function cosmodokuLegendSheet(){if(!cosmodokuG)return;openSheet(`<div class="sh-head"><h2>${cosmodokuTH('ui.legende')}</h2><button class="ib" data-x aria-label="${cosmodokuTH('ui.schliessen')}">${I.x}</button></div>
  <p>${cosmodokuTH('ui.legende_text')}</p>${cosmodokuLegendHtml()}`)}
function cosmodokuCaseSheet(){const g=cosmodokuG;if(!g)return;const C=g.C,P=g.P,def=g.def,mods=[...new Set(Object.values(P.mods))],objs=[...new Set(Object.values(P.obj))];
  const story=def.story||(def.mode==='sim'?cosmodokuT('ui.sim_logbuch',{n:P.N,stufe:cosmodokuDiffName[def.diff]}):cosmodokuT('ui.standard_logbuch'));
  const s=openSheet(`<div class="sh-head"><h2>${I18n.esc(cosmodokuHeadline(def))}</h2><button class="ib" data-x aria-label="${cosmodokuTH('ui.schliessen')}">${I.x}</button></div>
  <p class="story">${I18n.esc(story)}</p><div id="cosmodokuGoalBox">${I18n.esc(cosmodokuGoalText(def,'rule'))}</div>
  <h3>${cosmodokuTH('ui.regeln')}</h3>${cosmodokuRulesHtml(def)}
  <h3>${cosmodokuTH('ui.crew')}</h3><div id="cosmodokuCrewList">${P.crew.map(id=>`<span>${cosmodokuFace(id)}<b>${cosmodokuNameH(id)}</b><small>${I18n.esc(cosmodokuCrewBy[id].role)}${cosmodokuCrewBy[id].quirk?'. '+I18n.esc(cosmodokuCrewBy[id].quirk):''}</small></span>`).join('')}</div>
  <h3>${cosmodokuTH('ui.legende')}</h3>${cosmodokuLegendHtml()}
  <h3>${cosmodokuTH('ui.bordcomputer')}<output>${cosmodokuTH('ui.zielzeit',{zeit:fmt(g.par)})}</output></h3><div id="cosmodokuComp"><u>${cosmodokuTH('ui.computer_daten',{groesse:cosmodokuSize(def),personen:P.crew.length,hinweise:P.clues.length})}</u><br>
   ${cosmodokuTH(C.unique?'ui.eine_loesung':'ui.nicht_eindeutig')} <u>${cosmodokuTH('ui.suchschritte',{n:new Intl.NumberFormat(I18n.lang()).format(C.nodes)})}</u><br>${cosmodokuTH(C.logical?'ui.ohne_raten':'ui.braucht_raten')} <u>${cosmodokuTH('ui.logikrunden',{n:C.rounds})}</u><br>${cosmodokuTH(C.culprit?'ui.antwort_eindeutig':'ui.antwort_unklar')}</div>
  <div class="btns">${def.mode==='funk'?'':`<button class="ghost" id="cosmodokuReset">${cosmodokuTH('ui.neu_beginnen')}</button>`}<button class="primary" id="cosmodokuGo">${cosmodokuTH('ui.weiter')}</button></div>`);
  s.querySelector('#cosmodokuGo').onclick=closeSheet;const r=s.querySelector('#cosmodokuReset');let armed=false;
  if(r)r.onclick=()=>{if(!armed){armed=true;r.textContent=cosmodokuT('ui.wirklich');return}closeSheet();g.st=cosmodokuNewState(g.def);g.fb={};g.glow=-1;cosmodokuStore();cosmodokuAll()}}
$('#cosmodokuCase').onclick=cosmodokuCaseSheet;$('#cosmodokuLeg').onclick=cosmodokuLegendSheet;
$('#cosmodokuBack').innerHTML=I.back;$('#cosmodokuBack').onclick=cosmodokuLeave;
$('#cosmodokuCheckIc').innerHTML=cosmodokuIc('<path d="M5 12.5l4.5 4.5L19 7.5"/>');$('#cosmodokuTipIc').innerHTML=I.hint;
/* Pause: Uhr anhalten und Plan samt Hinweisen verdecken */
function cosmodokuPauseSet(on){const g=cosmodokuG;if(!g)return;if(on&&g.st.won)return;g.paused=on;$('#cosmodoku').classList.toggle('cosmodokuPaused',on);$('#cosmodokuPause small').textContent=cosmodokuT(on?'ui.pause_weiter':'ui.pause');if(on)sfx.tick()}
$('#cosmodokuPause').onclick=()=>cosmodokuPauseSet(!(cosmodokuG&&cosmodokuG.paused));$('#cosmodokuPauseLayer').onclick=()=>cosmodokuPauseSet(false);
if(window.ResizeObserver){let h0=0;const ro=new ResizeObserver(()=>{const h=$('#cosmodokuTicker').offsetHeight+$('#cosmodokuTray').offsetHeight+$('#cosmodokuCoach').offsetHeight+$('#cosmodoku .bar').offsetHeight;if(h!==h0&&cosmodokuG&&$('#cosmodoku').classList.contains('on')){h0=h;cosmodokuLayout()}});ro.observe($('#cosmodokuTicker'));ro.observe($('#cosmodokuTray'));ro.observe($('#cosmodokuCoach'));ro.observe($('#cosmodoku .bar'))}
$('#cosmodokuLegIc').innerHTML=cosmodokuIc('<rect x="3.5" y="4" width="7" height="7" rx="1.5"/><rect x="13.5" y="4" width="7" height="7" rx="1.5"/><rect x="3.5" y="14" width="7" height="7" rx="1.5"/><path d="M14 16h6M14 19.5h4"/>');$('#cosmodokuCaseIc').innerHTML=cosmodokuIc('<path d="M4 5.5A2 2 0 016 4h5v16H6a2 2 0 01-2-2zM20 5.5A2 2 0 0018 4h-5v16h5a2 2 0 002-2z"/>');
/* Uhr: läuft nur, solange das Spielfeld sichtbar ist und kein Blatt offen ist */
setInterval(()=>{const g=cosmodokuG;if(!g||g.st.won||g.paused||document.hidden||!$('#cosmodoku').classList.contains('on'))return;if(sheetOpen&&(g.st.time===0||document.querySelector('#sheet #cosmodokuAccuse')))return;g.st.time++;$('#cosmodokuTime').textContent=fmt(g.st.time);if(g.st.time%10===0)cosmodokuStore()},1000);
