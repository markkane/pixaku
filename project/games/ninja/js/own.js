/* ================= Ninja Gewinner 2033: eigener Trainingsparcours =================
   Eine Zeitleiste mit Plätzen: Antippen wählt ein Hindernis oder tauscht es aus, × entfernt den Platz, + hängt einen neuen an.
   Am Ende steht das Ziel, der Buzzer oder ein Finale. Gespeichert wird nur die Auswahl, gebaut wird der Parcours in core.js (ninjaOwn). */
const NINJA_OWN_ENDS=[['goal','Buzzer','Gleich danach zum Buzzer'],['wall','Die Wand','Mit Wahl der Mega-Wand'],['kamin','Der Kamin','Zehn Meter im Spreizschritt'],
  ['ropeend','Das Seil','Zehn Meter am Seil'],['tower','Der Drachenturm','Zwanzig Stufen Himmelsleiter'],['rtower','Das Himmelsseil','Zwanzig Meter Seil'],['combo','Drachenturm komplett','Seil und Himmelsleiter']];
const ninjaOwnOk=k=>!!k&&!!NINJA_KINDS[k]&&!NINJA_OWN_END.includes(k);
function ninjaOwnGet(){const o=ninjaSave.get('own',null),s=o&&Array.isArray(o.s)?o.s.slice(0,NINJA_OWN_MAX).map(k=>ninjaOwnOk(k)?k:null):[null,null,null,null,null];
  return{s,e:o&&NINJA_OWN_END.includes(o.e)?o.e:'goal'}}
function ninjaOwnSet(o){ninjaSave.set('own',{s:o.s,e:o.e})}
function ninjaOwnCourse(){const o=ninjaOwnGet();return ninjaOwn(o.s,o.e)}
const ninjaOwnCat=k=>NINJA_CATS.find(g=>g.ks.includes(k));
const ninjaOwnEnd=e=>NINJA_OWN_ENDS.find(q=>q[0]===e)||NINJA_OWN_ENDS[0];
/* Die Zeitleiste, Platz für Platz in Leserichtung. focus: Platz, der sichtbar sein soll (nach dem Wählen oder Anhängen) */
function ninjaOwnSheet(focus){const o=ninjaOwnGet(),n=o.s.filter(Boolean).length,can=n>0||o.e!=='goal',end=ninjaOwnEnd(o.e);
  const slot=(k,i)=>{const g=k&&ninjaOwnCat(k);return`<div class="ninjaOS${k?'':' ninjaOSe'}" style="--c:${g?g.col:'rgba(255,255,255,.35)'}"><button class="ninjaOSb" data-i="${i}"><i>${i+1}</i><b>${k?NINJA_KINDS[k]:'Hindernis wählen'}</b></button><button class="ninjaOSx" data-del="${i}" aria-label="Platz ${i+1} entfernen">×</button></div>`};
  const s=openSheet(`<div class="sh-head"><h2>Eigener Parcours</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div>
  <p>Tippe auf einen Platz und wähle ein Hindernis. So tauschst du auch ein gewähltes aus. Mit × entfernst du einen Platz, mit + kommt einer dazu. Ganz hinten wählst du das Ziel.</p>
  <div id="ninjaOwnLine">${o.s.map(slot).join('')}${o.s.length<NINJA_OWN_MAX?'<button id="ninjaOwnAdd" aria-label="Platz hinzufügen">+</button>':''}<div class="ninjaOS end"><button class="ninjaOSb" data-end="1"><i>Ziel</i><b>${end[1]}</b></button></div></div>
  <p id="ninjaOwnSum">${n?n+(n===1?' Hindernis':' Hindernisse')+', dann '+(o.e==='goal'?'der Buzzer.':end[1]+'.'):o.e==='goal'?'Noch kein Hindernis gewählt.':'Nur das Finale: '+end[1]+'.'}${o.s.length-n>0&&n?' Leere Plätze werden übersprungen.':''}</p>
  <div class="btns"><button class="ghost" id="ninjaOwnBack">Zurück</button><button class="primary" id="ninjaOwnGo"${can?'':' disabled'}>Spielen</button></div>`);
  const line=s.querySelector('#ninjaOwnLine');
  if(focus!==undefined){const el=line.querySelector(focus==='end'?'[data-end]':`[data-i="${focus}"]`);if(el&&el.scrollIntoView)el.scrollIntoView({block:'nearest'})}
  line.onclick=e=>{const d=e.target.closest('[data-del]'),b=e.target.closest('[data-i]'),en=e.target.closest('[data-end]');
    if(d){const i=+d.dataset.del;o.s.splice(i,1);ninjaOwnSet(o);sfx.tick();ninjaOwnSheet(Math.min(i,o.s.length-1));return}
    if(b){ninjaOwnPick(+b.dataset.i);return}if(en)ninjaOwnEndPick()};
  const add=s.querySelector('#ninjaOwnAdd');if(add)add.onclick=()=>{o.s.push(null);ninjaOwnSet(o);sfx.tick();ninjaOwnPick(o.s.length-1)};
  s.querySelector('#ninjaOwnBack').onclick=()=>{closeSheet();setTimeout(ninjaTrainSheet,60)};
  s.querySelector('#ninjaOwnGo').onclick=()=>{if(!can)return;closeSheet();ninjaStart('own')}}
/* Hindernis für Platz i wählen, mit denselben Gruppen wie im Training. Finale gibt es nur am Ende. */
function ninjaOwnPick(i){const o=ninjaOwnGet(),cur=o.s[i],f0=ninjaSave.get('pracF','all'),cats=NINJA_CATS.map(g=>Object.assign({},g,{ks:g.ks.filter(ninjaOwnOk)})).filter(g=>g.ks.length);
  const s=openSheet(`<div class="sh-head"><h2>Platz ${i+1}</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div><p>${cur?'Jetzt: <b>'+NINJA_KINDS[cur]+'</b>. Wähle ein anderes Hindernis zum Austauschen.':'Wähle ein Hindernis für diesen Platz.'}</p>
  <div id="ninjaPracF"><button data-f="all">Alle</button>${cats.map(g=>`<button data-f="${g.id}" style="--c:${g.col}">${g.name}</button>`).join('')}</div>
  <div id="ninjaPrac">${cats.map(g=>`<div class="ninjaPG" data-c="${g.id}" style="--c:${g.col}"><h3>${g.name}</h3><div class="ninjaPGrid">${g.ks.slice().sort((a,b)=>NINJA_KINDS[a].localeCompare(NINJA_KINDS[b],'de')).map(k=>`<button class="ghost${k===cur?' on':''}" data-k="${k}">${NINJA_KINDS[k]}</button>`).join('')}</div></div>`).join('')}</div>
  <div class="btns"><button class="ghost" id="ninjaOwnBack">Zurück</button>${cur?'<button class="ghost" id="ninjaOwnClear">Platz leeren</button>':''}</div>`);
  const filt=f=>{s.querySelectorAll('#ninjaPracF [data-f]').forEach(b=>b.classList.toggle('on',b.dataset.f===f));s.querySelectorAll('#ninjaPrac .ninjaPG').forEach(g=>g.hidden=f!=='all'&&g.dataset.c!==f);ninjaSave.set('pracF',f)};
  filt(cats.some(g=>g.id===f0)?f0:'all');s.querySelector('#ninjaPracF').onclick=e=>{const b=e.target.closest('[data-f]');if(b)filt(b.dataset.f)};
  s.querySelector('#ninjaPrac').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;o.s[i]=b.dataset.k;ninjaOwnSet(o);sfx.tick();ninjaOwnSheet(i)};
  s.querySelector('#ninjaOwnBack').onclick=()=>ninjaOwnSheet(i);const cl=s.querySelector('#ninjaOwnClear');if(cl)cl.onclick=()=>{o.s[i]=null;ninjaOwnSet(o);ninjaOwnSheet(i)}}
/* Ziel wählen: Buzzer oder ein Finale */
function ninjaOwnEndPick(){const o=ninjaOwnGet();
  const s=openSheet(`<div class="sh-head"><h2>Ziel</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div><p>Womit soll dein Parcours enden?</p>
  <div id="ninjaOwnEnds">${NINJA_OWN_ENDS.map(([k,n,d])=>`<button class="ghost${k===o.e?' on':''}" data-e="${k}"><b>${n}</b><small>${d}</small></button>`).join('')}</div>
  <div class="btns"><button class="ghost" id="ninjaOwnBack">Zurück</button></div>`);
  s.querySelector('#ninjaOwnEnds').onclick=e=>{const b=e.target.closest('[data-e]');if(!b)return;o.e=b.dataset.e;ninjaOwnSet(o);sfx.tick();ninjaOwnSheet('end')};
  s.querySelector('#ninjaOwnBack').onclick=()=>ninjaOwnSheet('end')}
