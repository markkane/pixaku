/* ================= Cosmodoku: Bildschirm, Eingabe, Anmeldung beim Rahmen =================
   Regeln für diese Datei:
   - Jeder Name auf oberster Ebene beginnt mit der Kennung cosmodoku.
   - Kein Zugriff auf Funktionen anderer Spiele. Erlaubt ist nur, was der Rahmen bietet.
   - Gespeichert wird über Shell.store('cosmodoku'): 'cur' ist das laufende Rätsel mit Stand, 'stats' die Zähler, 'sim' die letzte Wahl für Simulationen.
   Bedienung: Einmal tippen setzt oder entfernt ein ✕. Doppelt tippen setzt die gewählte Person oder nimmt sie wieder weg. */
const cosmodokuSave=Shell.store('cosmodoku');
const cosmodokuCrewBy={};COSMODOKU_CREW.forEach(c=>cosmodokuCrewBy[c.id]=c);
const cosmodokuCols='ABCDEFGHIJ',cosmodokuDiffName={leicht:'Leicht',mittel:'Mittel',knifflig:'Knifflig'};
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
  anzug:`<path d="M6 12a6 6 0 0 1 12 0v4H6z" fill="#fff" ${cosmodokuSt}/><path d="M8.5 12a3.5 3.5 0 0 1 7 0v1.5h-7z" fill="#f2c14e" ${cosmodokuSt}/><path d="M5 19h14" ${cosmodokuSt}/>`,
  werkbank:`<rect x="3" y="9" width="18" height="3" rx="1" fill="#e8b48f" ${cosmodokuSt}/><path d="M5 12v8M19 12v8" ${cosmodokuSt} fill="none"/><path d="M7 9V5.5h5V9" fill="#c9c2e8" ${cosmodokuSt}/><path d="M14 9l3-4" ${cosmodokuSt}/>`,
  sauerstoff:`<rect x="7" y="4" width="10" height="16" rx="5" fill="#bfe8f7" ${cosmodokuSt}/><text x="12" y="15" text-anchor="middle" font-family="Figtree,sans-serif" font-size="6.5" font-weight="800" fill="#24304a">O₂</text><path d="M10 4V2.5h4V4" ${cosmodokuSt} fill="none"/>`,
  tisch:`<ellipse cx="12" cy="9" rx="8" ry="3.2" fill="#f2c79a" ${cosmodokuSt}/><path d="M12 12v8M8 20h8" ${cosmodokuSt}/>`,
  kiste:`<rect x="4" y="7" width="16" height="13" rx="1.5" fill="#d9b48a" ${cosmodokuSt}/><path d="M4 11h16M10 7v4M14 7v4" ${cosmodokuSt}/>`,
  funk:`<rect x="4" y="9" width="16" height="11" rx="2" fill="#b7e3e3" ${cosmodokuSt}/><circle cx="9" cy="14.5" r="2.5" fill="#fff" ${cosmodokuSt}/><path d="M14 13h3M14 16h3M15 9l3-6" ${cosmodokuSt}/>`,
  liege:`<path d="M3 15h18M5 15v4M19 15v4" ${cosmodokuSt}/><rect x="4" y="11" width="16" height="4" rx="1.5" fill="#fbd0dc" ${cosmodokuSt}/><path d="M12 4v5M9.5 6.5h5" stroke="#d9534f" stroke-width="2" stroke-linecap="round"/>`,
  teleskop:`<rect x="4" y="6" width="13" height="5" rx="2" transform="rotate(-20 10 8.5)" fill="#c9c2e8" ${cosmodokuSt}/><path d="M11 12l-4 8M11 12l4 8M11 12v8" ${cosmodokuSt}/>`,
  laufband:`<rect x="3" y="14" width="18" height="5" rx="2.5" fill="#cfe6b5" ${cosmodokuSt}/><path d="M17 14V6h2" ${cosmodokuSt} fill="none"/><circle cx="6.5" cy="16.5" r="1" fill="#24304a"/><circle cx="17.5" cy="16.5" r="1" fill="#24304a"/>`,
  fels:`<path d="M4 18l3-6 4-2 3 3 3-1 3 6z" fill="#9e4c2d" stroke="#7a3820" stroke-width="1.2" stroke-linejoin="round"/>`};
const cosmodokuSvg=n=>`<svg viewBox="0 0 24 24">${cosmodokuArt[n]}</svg>`;
const cosmodokuIc=p=>`<svg viewBox="0 0 24 24">${p}</svg>`;
/* Laufendes Spiel: def ist das speicherbare Rätsel, P die Nachschlagetabellen, C die Prüfung mit Lösung, st der Stand */
let cosmodokuG=null,cosmodokuLast=null;

/* ---------- Start, Speichern ---------- */
function cosmodokuNewState(def){return{place:{},marks:{},done:{},cur:0,sel:def.crew[0],time:0,tips:0,checks:0,wrong:0,won:false}}
function cosmodokuStart(def,st){const P=cosmodokuPrep(def),C=cosmodokuCheck(def);
  cosmodokuG={def,P,C,st:st||cosmodokuNewState(def),fb:{},glow:-1};if(!P.crew.includes(cosmodokuG.st.sel))cosmodokuG.st.sel=P.crew[0];
  $('#cosmodokuTitle').textContent=def.id==='fall1'?'Fall 1 · '+def.title:def.title;cosmodokuStore();show('cosmodoku');
  if(!st&&def.story)setTimeout(cosmodokuCaseSheet,250)}
function cosmodokuStore(){if(cosmodokuG)cosmodokuSave.set('cur',{def:cosmodokuG.def,st:cosmodokuG.st})}
function cosmodokuStats(){return Object.assign({solved:0,sims:0,fall1:0,best:{}},cosmodokuSave.get('stats',null)||{})}
function cosmodokuSimStart(N,diff){loader(true,'Bordcomputer rechnet');setTimeout(()=>{const seed=(Math.random()*2**32)>>>0,def=cosmodokuGenerate(N,diff,seed);loader(false);
  if(!def){toast('Das hat nicht geklappt. Bitte noch einmal versuchen.');return}
  def.id='sim';def.title=`Simulation ${N}×${N} · ${cosmodokuDiffName[diff]}`;cosmodokuStart(def)},30)}

/* ---------- Brett ---------- */
function cosmodokuLayout(){const g=cosmodokuG;if(!g)return;const N=g.P.N,s=$('#cosmodokuStage'),cs=Math.max(26,Math.min(78,Math.floor(Math.min((s.clientWidth-34)/N,(s.clientHeight-34)/N))));
  const r=$('#cosmodoku').style;r.setProperty('--cosmodoku-cs',cs+'px');r.setProperty('--cosmodoku-n',N);g.cs=cs;
  $('#cosmodokuColH').innerHTML=[...Array(N)].map((_,c)=>`<span>${cosmodokuCols[c]}</span>`).join('');$('#cosmodokuRowH').innerHTML=[...Array(N)].map((_,r)=>`<span>${r+1}</span>`).join('');
  g.labels={};for(const m of Object.keys(g.P.mods)){let best=null;for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(g.def.map[y][x]!==m)continue;let run=0;while(x+run<N&&g.def.map[y][x+run]===m)run++;if(!best||run>best.run)best={i:y*N+x,run}}g.labels[best.i]={m,run:best.run}}}
const cosmodokuWho=i=>cosmodokuG.P.crew.find(id=>cosmodokuG.st.place[id]===i);
const cosmodokuCell=i=>cosmodokuCols[i%cosmodokuG.P.N]+(Math.floor(i/cosmodokuG.P.N)+1);
function cosmodokuClashes(){const g=cosmodokuG,N=g.P.N,bad=new Set(),ids=Object.keys(g.st.place);
  for(let a=0;a<ids.length;a++)for(let b=a+1;b<ids.length;b++){const x=g.st.place[ids[a]],y=g.st.place[ids[b]];if(Math.floor(x/N)===Math.floor(y/N)||x%N===y%N){bad.add(ids[a]);bad.add(ids[b])}}return bad}
function cosmodokuDraw(){const g=cosmodokuG;if(!g)return;const{P,st}=g,N=P.N,bad=cosmodokuClashes(),edge='2.5px solid #10222c',thin='1px dashed rgba(16,34,44,.22)';let h='';
  for(let i=0;i<N*N;i++){const y=Math.floor(i/N),x=i%N,m=P.map[y][x],out=m==='#',o=P.objAt[i],id=cosmodokuWho(i),cls=['cosmodokuCell'];let css='',in_='';
    if(out)cls.push('cosmodokuOut');else css+=`background:${COSMODOKU_MODS[P.mods[m]].col};`;
    if(y<N-1){const m2=P.map[y+1][x];css+=`border-bottom:${m2!==m&&!(out&&m2==='#')?edge:thin};`}if(x<N-1){const m2=P.map[y][x+1];css+=`border-right:${m2!==m&&!(out&&m2==='#')?edge:thin};`}
    const L=g.labels[i];if(L)in_+=`<span class="cosmodokuLbl" style="max-width:${L.run*g.cs-6}px">${COSMODOKU_MODS[P.mods[L.m]].name}</span>`;
    if(o){in_+=cosmodokuSvg(o);if(!COSMODOKU_OBJS[o].block)cls.push('cosmodokuWalk')}else if(out&&(y*7+x*3)%4===0)in_+=cosmodokuSvg('fels');
    if(id){cls.push('cosmodokuHas');const f=g.fb[id]||(bad.has(id)?'cosmodokuClash':'');in_+=`<i class="cosmodokuTok ${f}" style="background:${cosmodokuCrewBy[id].col}">${id[0]}</i>`}
    else if(st.marks[i])in_+='<b class="cosmodokuX">✕</b>';
    if(g.glow===i)cls.push('cosmodokuGlow');
    h+=`<div class="${cls.join(' ')}" style="${css}" data-i="${i}" aria-label="${cosmodokuCell(i)} ${out?'Marsoberfläche':COSMODOKU_MODS[P.mods[m]].name}${o?' '+COSMODOKU_OBJS[o].name:''}${id?' '+id:''}">${in_}</div>`}
  $('#cosmodokuBoard').innerHTML=h}
function cosmodokuTray(){const g=cosmodokuG,t=$('#cosmodokuTray');
  t.innerHTML=g.P.crew.map(id=>`<button data-id="${id}" class="${g.st.sel===id?'cosmodokuSel':''}"><i style="background:${cosmodokuCrewBy[id].col}">${id[0]}</i>${id}${g.st.place[id]!=null?` <small>${cosmodokuCell(g.st.place[id])}</small>`:''}</button>`).join('');
  const s=t.querySelector('.cosmodokuSel');if(s)s.scrollIntoView({block:'nearest',inline:'nearest'});
  $('#cosmodokuHow').innerHTML=`Tippen: <b>✕</b> setzen oder entfernen · Doppeltippen: <b style="color:${cosmodokuCrewBy[g.st.sel].col}">${g.st.sel}</b> setzen`}
const cosmodokuNm=id=>`<span class="cosmodokuName" style="color:${cosmodokuCrewBy[id].col}">${id}</span>`;
const cosmodokuText=cl=>cosmodokuClueText(cosmodokuG.P,cl,cosmodokuNm);
function cosmodokuClues(){const g=cosmodokuG,n=g.P.clues.length,i=g.st.cur%n,list=g.P.clues.map((cl,k)=>`<li data-k="${k}" class="${g.st.done[k]?'cosmodokuDone':''}${k===i?' cosmodokuCur':''}"><span>${cosmodokuText(cl)}</span></li>`).join('');
  $('#cosmodokuClue').className='glass'+(g.st.done[i]?' cosmodokuDone':'');$('#cosmodokuClue').innerHTML=`<em>${i+1}/${n}</em><span>${cosmodokuText(g.P.clues[i])}</span>`;
  $('#cosmodokuSideList').innerHTML=list;const sl=$('#sheet #cosmodokuList');if(sl)sl.innerHTML=list;
  $('#cosmodokuHints').querySelector('span').innerHTML=cosmodokuIc('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2"/><circle cx="4.5" cy="12" r="1.2"/><circle cx="4.5" cy="18" r="1.2"/>')+`<em>${n}</em>`}
function cosmodokuAll(){cosmodokuDraw();cosmodokuTray();cosmodokuClues();$('#cosmodokuTime').textContent=fmt(cosmodokuG.st.time)}

/* ---------- Eingabe ---------- */
$('#cosmodokuBoard').addEventListener('click',e=>{const el=e.target.closest('[data-i]'),g=cosmodokuG;if(!el||!g||g.st.won)return;const i=+el.dataset.i,now=performance.now(),L=cosmodokuLast;
  if(L&&L.i===i&&now-L.t<340){/* Doppeltippen: Wirkung des ersten Tippens zurücknehmen, dann setzen */cosmodokuLast=null;if(L.mark)g.st.marks[i]=true;else delete g.st.marks[i];g.st.sel=L.sel;cosmodokuPlace(i);return}
  cosmodokuLast={i,t:now,mark:!!g.st.marks[i],sel:g.st.sel};cosmodokuTap(i)});
function cosmodokuTap(i){const g=cosmodokuG;g.fb={};g.glow=-1;const id=cosmodokuWho(i);
  if(id){g.st.sel=id;cosmodokuTray();cosmodokuDraw();return}
  if(!g.P.walk[i])return;if(g.st.marks[i])delete g.st.marks[i];else g.st.marks[i]=true;sfx.tick();cosmodokuStore();cosmodokuDraw()}
function cosmodokuPlace(i){const g=cosmodokuG,P=g.P,o=P.objAt[i];
  if(P.modOf[i]==='#'){cosmodokuShake(i);toast('Draußen tobt der Staubsturm. Dort war niemand.');cosmodokuDraw();return}
  if(o&&COSMODOKU_OBJS[o].block){cosmodokuShake(i);toast(`Auf ${COSMODOKU_OBJS[o].art} ${COSMODOKU_OBJS[o].name} kann niemand stehen.`);cosmodokuDraw();return}
  const here=cosmodokuWho(i),sel=g.st.sel;let put=false;if(here===sel)delete g.st.place[sel];else{if(here)delete g.st.place[here];g.st.place[sel]=i;delete g.st.marks[i];sfx.pop();buzz(6);put=true}
  cosmodokuStore();cosmodokuDraw();if(put)cosmodokuAnim(`#cosmodokuBoard [data-i="${i}"] .cosmodokuTok`,[{transform:'scale(.4)'},{transform:'scale(1)'}],{duration:200,easing:'ease-out'});cosmodokuTray();cosmodokuWinCheck()}
/* Kleine Bewegungen über Web Animations, weil der Stil keine eigenen Keyframes hat */
function cosmodokuAnim(sel,frames,opt){if(reduce)return;requestAnimationFrame(()=>{const el=$(sel);if(el&&el.animate)el.animate(frames,opt)})}
function cosmodokuShake(i){sfx.bad();cosmodokuAnim(`#cosmodokuBoard [data-i="${i}"]`,[{transform:'none'},{transform:'translateX(-3px)'},{transform:'translateX(3px)'},{transform:'none'}],{duration:320})}
$('#cosmodokuTray').onclick=e=>{const b=e.target.closest('[data-id]');if(!b||!cosmodokuG)return;cosmodokuG.st.sel=b.dataset.id;sfx.tick();cosmodokuStore();cosmodokuTray()};
function cosmodokuStep(d){const g=cosmodokuG,n=g.P.clues.length;g.st.cur=((g.st.cur+d)%n+n)%n;cosmodokuStore();cosmodokuClues()}
$('#cosmodokuPrev').onclick=()=>cosmodokuStep(-1);$('#cosmodokuNext').onclick=()=>cosmodokuStep(1);
$('#cosmodokuClue').onclick=cosmodokuHintSheet;
{let x0=null;const c=$('#cosmodokuClue');c.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});
  c.addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>40){e.preventDefault();cosmodokuStep(dx<0?1:-1)}})}
/* Hinweis abhaken, in der Liste der Seitenleiste und im Blatt */
function cosmodokuToggle(e){const li=e.target.closest('[data-k]');if(!li||!cosmodokuG)return;const k=+li.dataset.k,st=cosmodokuG.st;st.done[k]=!st.done[k];if(!st.done[k])delete st.done[k];st.cur=k;sfx.tick();cosmodokuStore();cosmodokuClues()}
$('#cosmodokuSideList').onclick=cosmodokuToggle;

/* ---------- Prüfen, Tipp, Sieg ---------- */
const cosmodokuRight=id=>cosmodokuG.C.solution&&cosmodokuG.st.place[id]===cosmodokuG.C.solution[id];
function cosmodokuWinCheck(){const g=cosmodokuG,n=Object.keys(g.st.place).length;if(!g.C.solution||n!==g.P.crew.length)return;
  if(g.P.crew.every(cosmodokuRight)){g.P.crew.forEach(id=>g.fb[id]='cosmodokuGood');cosmodokuDraw();sfx.win();setTimeout(cosmodokuAccuse,550)}
  else if(!cosmodokuClashes().size)toast('Alle stehen. Passt alles zu den Hinweisen? Tippe auf Prüfen.')}
$('#cosmodokuCheckB').onclick=()=>{const g=cosmodokuG;if(!g||g.st.won)return;const ids=Object.keys(g.st.place);if(!ids.length){toast('Noch niemand gesetzt. Doppeltippe ein Feld, um die gewählte Person zu setzen.');return}
  g.fb={};g.st.checks++;let ok=0;for(const id of ids){const r=cosmodokuRight(id);g.fb[id]=r?'cosmodokuGood':'cosmodokuBad';if(r)ok++}cosmodokuStore();cosmodokuDraw();
  const bad=ids.length-ok;if(bad)sfx.bad();else sfx.ok(4);toast(bad?`${ok} richtig, ${bad} noch nicht. Rot umrandet heißt falsch.`:`${ok} von ${g.P.crew.length} stehen richtig.`);
  if(!bad&&ids.length===g.P.crew.length)setTimeout(cosmodokuAccuse,550)};
$('#cosmodokuTip').onclick=()=>{const g=cosmodokuG;if(!g||g.st.won||!g.C.solution)return;g.fb={};g.glow=-1;
  const w=g.P.crew.find(id=>g.st.place[id]!=null&&!cosmodokuRight(id));if(w){g.fb[w]='cosmodokuBad';g.st.tips++;cosmodokuStore();cosmodokuDraw();toast(`${w} steht noch nicht an der richtigen Stelle.`);return}
  const id=g.C.order.find(x=>g.st.place[x]==null);if(!id){toast('Alles richtig gesetzt.');return}
  g.st.tips++;g.glow=g.C.solution[id];g.st.sel=id;const k=g.P.clues.findIndex(cl=>cl.a.includes(id));if(k>=0)g.st.cur=k;cosmodokuStore();cosmodokuAll();
  cosmodokuAnim(`#cosmodokuBoard [data-i="${g.glow}"]`,[{filter:'brightness(1)'},{filter:'brightness(1.25)'},{filter:'brightness(1)'}],{duration:900,iterations:4});
  toast(`Tipp: ${id} stand auf ${cosmodokuCell(g.C.solution[id])}. Doppeltippe das leuchtende Feld.`,3200)};
function cosmodokuAccuse(){const g=cosmodokuG;if(!g||g.st.won||!$('#cosmodoku').classList.contains('on'))return;
  const s=openSheet(`<div class="sh-head"><h2>Wer war es?</h2></div><p>Alle stehen an ihrem Platz. Wer war allein mit der Sauerstoffanlage in der Werkstatt?</p>
   <div id="cosmodokuAccuse">${g.P.crew.map(id=>`<button data-id="${id}"><i style="background:${cosmodokuCrewBy[id].col}">${id[0]}</i>${id}</button>`).join('')}</div><div id="cosmodokuVerdict"></div>`,true);
  s.querySelector('#cosmodokuAccuse').onclick=e=>{const b=e.target.closest('[data-id]');if(!b)return;const id=b.dataset.id;
    if(id!==g.C.culprit){g.st.wrong++;cosmodokuStore();sfx.bad();s.querySelector('#cosmodokuVerdict').innerHTML=`<p>${cosmodokuNm(id)} war zur Tatzeit ${COSMODOKU_MODS[g.P.mods[g.P.modOf[g.C.solution[id]]]].in}, also nicht bei der Sauerstoffanlage. Versuch es noch einmal.</p>`;return}
    cosmodokuWon(s)}}
function cosmodokuWon(s){const g=cosmodokuG,st=g.st,S=cosmodokuStats(),key=g.def.id==='fall1'?'fall1':g.P.N+'-'+g.def.diff,first=!st.won;
  if(first){st.won=true;S.solved++;if(g.def.id==='fall1')S.fall1++;else S.sims++;if(!st.tips&&(!S.best[key]||st.time<S.best[key]))S.best[key]=st.time;cosmodokuSave.set('stats',S);cosmodokuStore()}
  celebrate(COSMODOKU_CREW.map(c=>c.col),3,0);
  const ep=g.def.epilog||`${g.C.culprit} war allein mit der Sauerstoffanlage und hat das Ventil gelockert. Der Bordcomputer trägt den Fall in dein Ermittlungslogbuch ein.`;
  s.innerHTML=`<div class="sh-head"><h2>Fall gelöst</h2></div><p class="story">${ep}</p>
   <div class="stats"><div><b>${fmt(st.time)}</b><span>Zeit</span></div><div><b>${st.tips}</b><span>Tipps</span></div><div><b>${st.wrong}</b><span>Fehlverdacht</span></div></div>
   <div class="btns"><button class="ghost" id="cosmodokuHome">Startseite</button><button class="primary" id="cosmodokuMore">Neue Simulation</button></div>`;
  s.querySelector('#cosmodokuHome').onclick=()=>{closeSheet();cosmodokuSave.del('cur');cosmodokuG=null;show('home')};
  s.querySelector('#cosmodokuMore').onclick=()=>{closeSheet();cosmodokuSave.del('cur');cosmodokuSimSheet()}}

/* ---------- Blätter ---------- */
function cosmodokuHintSheet(){if(!cosmodokuG)return;const s=openSheet(`<div class="sh-head"><h2>Hinweise</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div>
  <ol id="cosmodokuList"></ol><p>Tippe einen Hinweis an, um ihn abzuhaken. Tippe daneben, um zum Spielfeld zurückzukehren.</p>`);s.querySelector('#cosmodokuList').onclick=cosmodokuToggle;cosmodokuClues()}
$('#cosmodokuHints').onclick=cosmodokuHintSheet;
function cosmodokuRulesHtml(){return`<ul class="rules"><li><i>1</i><span>In jeder Zeile und in jeder Spalte stand genau eine Person.</span></li>
  <li><i>2</i><span>Niemand stand draußen auf den rostroten Feldern, dort tobt der Staubsturm. Auf sperrenden Objekten wie Konsole, Spind oder Pflanzbeet stand auch niemand. Kojen, Sitze, Sichtfenster und Anzugstation darf man betreten.</span></li>
  <li><i>3</i><span>„Neben“ heißt waagrecht oder senkrecht angrenzend, „schräg neben“ diagonal. „Nördlich“ heißt weiter oben, „westlich“ weiter links.</span></li>
  <li><i>4</i><span>Wähle unten eine Person. Einmal tippen setzt oder entfernt ein ✕, doppelt tippen setzt die Person oder nimmt sie wieder weg.</span></li>
  <li><i>5</i><span>Über dem Brett blätterst du mit ‹ › durch die Hinweise. Ein Tipp auf den Hinweis zeigt alle auf einmal.</span></li></ul>`}
function cosmodokuCaseSheet(){const g=cosmodokuG;if(!g)return;const C=g.C,P=g.P,mods=[...new Set(Object.values(P.mods))],objs=[...new Set(Object.values(P.obj))];
  const s=openSheet(`<div class="sh-head"><h2>${g.def.id==='fall1'?'Fall 1':'Simulation'}</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div>
  <p class="story">${g.def.story||`Trainingssimulation ${P.N}×${P.N}, Stufe ${cosmodokuDiffName[g.def.diff]}. Der Bordcomputer hat einen Sabotagefall in einer zufälligen Basis durchgespielt. ${P.crew.length} Crewmitglieder, gleiche Regeln wie im Ernstfall.`}</p>
  <div id="cosmodokuGoalBox">Wer zur Tatzeit allein mit der Sauerstoffanlage in der Werkstatt war, hat sie sabotiert.</div>
  <h3>Regeln</h3>${cosmodokuRulesHtml()}
  <h3>Legende</h3><div id="cosmodokuLegend">${mods.map(t=>`<span><i style="background:${COSMODOKU_MODS[t].col}"></i>${COSMODOKU_MODS[t].name}</span>`).join('')}<span><i style="background:#c8673f"></i>Marsoberfläche</span>
   ${objs.map(o=>`<span>${cosmodokuSvg(o)}${COSMODOKU_OBJS[o].name} <b style="color:${COSMODOKU_OBJS[o].block?'#ff8a80':'#7be0a8'}">${COSMODOKU_OBJS[o].block?'✕':'✓'}</b></span>`).join('')}</div>
  <h3>Bordcomputer</h3><div id="cosmodokuComp"><u>${P.N}×${P.N}, ${P.crew.length} Personen, ${P.clues.length} Hinweise${g.def.seed!=null?', Startwert '+g.def.seed:''}</u><br>
   ${C.unique?'✓ Genau eine Lösung':'✕ Nicht eindeutig'} <u>(${C.nodes.toLocaleString('de-DE')} Suchschritte)</u><br>${C.logical?'✓ Ohne Raten lösbar':'✕ Braucht Raten'} <u>(${C.rounds} Logikrunden)</u><br>${C.culprit?'✓ Täter eindeutig':'✕ Täter nicht eindeutig'}</div>
  <div class="btns"><button class="ghost" id="cosmodokuReset">Neu beginnen</button><button class="primary" id="cosmodokuGo">Weiter</button></div>`);
  s.querySelector('#cosmodokuGo').onclick=closeSheet;const r=s.querySelector('#cosmodokuReset');let armed=false;
  r.onclick=()=>{if(!armed){armed=true;r.textContent='Wirklich?';return}closeSheet();g.st=cosmodokuNewState(g.def);g.fb={};g.glow=-1;cosmodokuStore();cosmodokuAll()}}
$('#cosmodokuCase').onclick=cosmodokuCaseSheet;
function cosmodokuSimSheet(){const pick=Object.assign({N:8,d:'mittel'},cosmodokuSave.get('sim',{})),best=cosmodokuStats().best;
  const s=openSheet(`<div class="sh-head"><h2>Simulation</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div>
  <p>Der Bordcomputer erzeugt einen neuen Sabotagefall. Jeder ist geprüft: genau eine Lösung, ohne Raten lösbar.</p>
  <h3>Größe</h3><div class="seg" id="cosmodokuSegN">${[6,7,8,9,10].map(n=>`<button data-n="${n}">${n}×${n}</button>`).join('')}</div>
  <h3>Schwierigkeit<output id="cosmodokuBest"></output></h3><div class="seg" id="cosmodokuSegD">${COSMODOKU_DIFFS.map(d=>`<button data-d="${d}">${cosmodokuDiffName[d]}</button>`).join('')}</div>
  <button class="primary" id="cosmodokuGen">Simulation starten</button>`);
  const sync=()=>{for(const b of s.querySelectorAll('#cosmodokuSegN button'))b.classList.toggle('sel',+b.dataset.n===pick.N);for(const b of s.querySelectorAll('#cosmodokuSegD button'))b.classList.toggle('sel',b.dataset.d===pick.d);
    const t=best[pick.N+'-'+pick.d];s.querySelector('#cosmodokuBest').textContent=t?'Bestzeit '+fmt(t):''};sync();
  s.querySelector('#cosmodokuSegN').onclick=e=>{const b=e.target.closest('[data-n]');if(b){pick.N=+b.dataset.n;sync()}};
  s.querySelector('#cosmodokuSegD').onclick=e=>{const b=e.target.closest('[data-d]');if(b){pick.d=b.dataset.d;sync()}};
  s.querySelector('#cosmodokuGen').onclick=()=>{cosmodokuSave.set('sim',pick);closeSheet();cosmodokuSimStart(pick.N,pick.d)}}
function cosmodokuHelp(){openSheet(`<div class="sh-head"><h2>So geht Cosmodoku</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div>
  <p>Auf einer Marsbasis wurde die Sauerstoffanlage sabotiert. Die Sensoren wissen, wo die Crew stand, aber nicht, wer wo war. Finde mit den Hinweisen heraus, wer allein mit der Anlage in der Werkstatt war.</p>${cosmodokuRulesHtml()}
  <p>Jedes Rätsel hat genau eine Lösung und lässt sich ohne Raten herleiten.</p>`)}

/* ---------- Startseite ---------- */
function cosmodokuHome(){const cur=cosmodokuSave.get('cur',null),S=cosmodokuStats(),run=cur&&cur.def&&!cur.st.won;
  $('#cosmodokuPlayT').textContent=run?'Weiterspielen':S.fall1?'Fall 1 nochmal':'Fall 1';
  $('#cosmodokuPlayInfo').textContent=run?`${cur.def.id==='fall1'?'Fall 1':cur.def.N+'×'+cur.def.N+' '+cosmodokuDiffName[cur.def.diff]}, ${Object.keys(cur.st.place).length} von ${cur.def.crew.length} gesetzt`:'Stille in der Ares-Basis';
  $('#cosmodokuStat').textContent=S.solved?`${S.solved} ${S.solved===1?'Fall':'Fälle'} gelöst`:''}
$('#cosmodokuPlay').onclick=()=>{const cur=cosmodokuSave.get('cur',null);if(cur&&cur.def&&!cur.st.won)cosmodokuStart(cur.def,cur.st);else cosmodokuStart(COSMODOKU_FALL1)};
$('#cosmodokuSim').onclick=cosmodokuSimSheet;$('#cosmodokuRules').onclick=cosmodokuHelp;
$('#cosmodokuBack').innerHTML=I.back;$('#cosmodokuBack').onclick=()=>{cosmodokuStore();cosmodokuG=null;show('home')};
$('#cosmodokuCheckIc').innerHTML=cosmodokuIc('<path d="M5 12.5l4.5 4.5L19 7.5"/>');$('#cosmodokuTipIc').innerHTML=I.hint;
$('#cosmodokuCaseIc').innerHTML=cosmodokuIc('<path d="M4 5.5A2 2 0 016 4h5v16H6a2 2 0 01-2-2zM20 5.5A2 2 0 0018 4h-5v16h5a2 2 0 002-2z"/>');
/* Uhr: läuft nur, solange der Bildschirm sichtbar ist und kein Blatt offen ist */
setInterval(()=>{const g=cosmodokuG;if(!g||g.st.won||document.hidden||sheetOpen||!$('#cosmodoku').classList.contains('on'))return;g.st.time++;$('#cosmodokuTime').textContent=fmt(g.st.time);if(g.st.time%10===0)cosmodokuStore()},1000);

/* Schriftzug: Name in Pixelbuchstaben mit kleinem Mars davor */
function cosmodokuLogo(anim,run){const cv=$('#logo'),W=HOME.col,H=Math.round(W*5/28),d=Math.min(3,devicePixelRatio||1);cv.style.width=W+'px';cv.style.height=H+'px';cv.width=W*d;cv.height=H*d;
  const c=cv.getContext('2d'),t0=performance.now(),fs=Math.round(H*.62),r=H*.3;
  (function f(now){if(run!==logoRun)return;const k=anim&&!reduce?Math.min(1,(now-t0)/700):1,e=1-Math.pow(1-k,3);c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H);
    c.font=`700 ${fs}px 'Pixelify Sans',sans-serif`;c.textBaseline='middle';const tw=c.measureText('COSMODOKU').width,x0=(W-tw-r*2.6)/2+r*2.6,cx=x0-r*1.5,cy=H/2;
    const gr=c.createRadialGradient(cx-r*.35,cy-r*.4,r*.1,cx,cy,r);gr.addColorStop(0,'#ffc8a0');gr.addColorStop(.6,'#e07a4f');gr.addColorStop(1,'#9c4026');
    c.globalAlpha=e;c.fillStyle=gr;c.beginPath();c.arc(cx,cy+(1-e)*8,r,0,7);c.fill();c.fillStyle='rgba(150,60,30,.6)';c.beginPath();c.arc(cx-r*.3,cy-r*.2,r*.22,0,7);c.arc(cx+r*.35,cy+r*.35,r*.16,0,7);c.fill();
    c.fillStyle='#2a0f3a';c.fillText('COSMODOKU',x0+2,cy+3);const tg=c.createLinearGradient(x0,0,x0+tw,0);tg.addColorStop(0,'#ffdc80');tg.addColorStop(1,'#ff8a5c');c.fillStyle=tg;c.fillText('COSMODOKU',x0,cy);c.globalAlpha=1;
    if(k<1)requestAnimationFrame(f)})(t0)}
/* Vorschau: der Grundriss von Fall 1, die Crew taucht nacheinander auf, darüber funkeln Sterne */
function cosmodokuHero(){const run=++heroRun,cv=$('#hero'),c=cv.getContext('2d'),w=HOME.col,h=HOME.hh,d=Math.min(3,devicePixelRatio||1);cv.width=w*d;cv.height=h*d;
  const F=COSMODOKU_FALL1,P=cosmodokuPrep(F),C=cosmodokuCheck(F),N=6,s=Math.floor(Math.min(w,h)*.8/N),x0=(w-N*s)/2,y0=(h-N*s)/2,stars=[...Array(40)].map(()=>[Math.random()*w,Math.random()*h,Math.random()*6]),t0=performance.now();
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

Shell.register({id:'cosmodoku',name:'Cosmodoku',tagline:'Logikrätsel zwischen den Sternen',logo:cosmodokuLogo,hero:cosmodokuHero,help:cosmodokuHelp,onHome:cosmodokuHome,
  /* Bildschirm gewechselt: Brett an die Größe anpassen */
  onShow(id){if(id==='cosmodoku'&&cosmodokuG)requestAnimationFrame(()=>{cosmodokuLayout();cosmodokuAll()})},
  onResize(){if(cosmodokuG&&$('#cosmodoku').classList.contains('on')){cosmodokuLayout();cosmodokuDraw()}},
  onHide(){cosmodokuStore()},
  /* Zurück-Taste des Geräts im laufenden Spiel */
  onBack(){if(!$('#cosmodoku').classList.contains('on'))return false;cosmodokuStore();cosmodokuG=null;show('home');return true}});
