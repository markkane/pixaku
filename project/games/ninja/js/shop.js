/* ================= Ninja Gewinner 2033: Münzen, Shop und Editor =================
   Wie viele Münzen es wofür gibt und was im Shop steht, regelt core.js (NINJA_PAY, NINJA_SHOP, ninjaEarn). */
const ninjaCoins=()=>ninjaSave.get('coins',0);
const ninjaOwned=id=>ninjaSave.get('owned',[]).includes(id);
const ninjaCoin='<i class="ninjaCoin"></i>';
/* Zahlt eine Liste von Belohnungen aus und liefert sie als Zeilen für das Ergebnisblatt */
function ninjaPay(list){const sum=ninjaSum(list);if(!sum)return'';ninjaSave.set('coins',ninjaCoins()+sum);ninjaStat(st=>st.coins+=sum);setTimeout(()=>{tone(1320,.06,'square',.04);tone(1760,.1,'square',.04,.07)},300);
  return`<div id="ninjaEarn">${list.map(([n,v])=>`<div><span>${n}</span><b>+${v} ${ninjaCoin}</b></div>`).join('')}<div class="sum"><span>Zusammen</span><b>+${sum} ${ninjaCoin}</b></div></div>`}
/* Vorschau einer Figur in einem kleinen Bild */
function ninjaThumb(cv,L,t,bust){const d=Math.min(2,devicePixelRatio||1),W=cv.clientWidth||72,H=cv.clientHeight||84;cv.width=W*d;cv.height=H*d;const c=cv.getContext('2d'),u=bust?H/1.5:H/2.85,S={C:{plat:[],bars:[],zones:[]},mode:'pick',x:0,y:0,vx:0,bar:-1,freeze:0,falls:0};
  c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H);ninjaMan(c,u,x=>W/2+x*u,bust?y=>H*.6+(1.82-y)*u:y=>H-4-y*u,S,t||0,L)}
function ninjaShop(){const own=ninjaSave.get('owned',[]),L0=ninjaLook(),groups=[['hot','Zur Weihnachtszeit'],['head','Auf dem Kopf'],['hair','Haare'],['top','Oberteile'],['shoes','Schuhe'],['extra','Extras'],['skin','Besonders']];
  const card=i=>{const has=own.includes(i.id),on=has&&(i.slot==='skin'?L0.skin===i.value:L0[i.slot]===i.id);return`<div class="ninjaItem${has?' has':''}" data-id="${i.id}"><canvas></canvas><b>${i.name}</b>
    <button class="${has?'ghost':'primary'}" data-buy="${i.id}"${!has&&ninjaCoins()<i.price?' disabled':''}>${has?(on?'Angezogen':'Anziehen'):i.price+' '+ninjaCoin}</button></div>`};
  const s=openSheet(`<div class="sh-head"><h2>Shop</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div><p id="ninjaPurse">${ninjaCoins()} ${ninjaCoin} Münzen. Du bekommst sie für neue Parcours, Medaillen, Flow, perfekte Absprünge, die Mega-Wand, Bestzeiten und jede erreichte Turnierrunde. Jeder Bonus zählt pro Parcours nur einmal.</p>
    <div id="ninjaShop">${groups.map(([g,n])=>{const it=NINJA_SHOP.filter(i=>g==='hot'?i.hot:i.slot===g&&!i.hot);return it.length?`<h3>${n}</h3><div class="ninjaItems">${it.map(card).join('')}</div>`:''}).join('')}</div>`);
  s.querySelectorAll('.ninjaItem').forEach(el=>{const i=NINJA_SHOP.find(q=>q.id===el.dataset.id),L=Object.assign({},NINJA_LOOK0,{head:'none',hair:'kurz'});if(i.slot==='skin')L.skin=i.value;else L[i.slot]=i.id;if(i.slot==='extra')L.extraC='#ff2a4a';ninjaThumb(el.querySelector('canvas'),L,1,i.slot==='head'||i.slot==='hair')});
  s.querySelector('#ninjaShop').onclick=e=>{const b=e.target.closest('[data-buy]');if(!b||b.disabled)return;const i=NINJA_SHOP.find(q=>q.id===b.dataset.buy),L=ninjaLook();
    if(!ninjaOwned(i.id)){if(ninjaCoins()<i.price)return;ninjaSave.set('coins',ninjaCoins()-i.price);ninjaSave.set('owned',ninjaSave.get('owned',[]).concat(i.id));tone(880,.08,'triangle',.06);tone(1320,.18,'triangle',.06,.08);celebrate(['#ffc857','#ffffff'],2,0)}else sfx.tick();
    if(i.slot==='skin')L.skin=i.value;else L[i.slot]=i.id;ninjaSave.set('look',L);closeSheet();setTimeout(ninjaShop,60);refreshHome()}}
/* Editor: Grundsachen plus alles, was im Shop gekauft wurde */
function ninjaEditor(){let L=ninjaLook(),raf=0;const own=NINJA_SHOP.filter(i=>ninjaOwned(i.id)),opts=k=>NINJA_PARTS[k].concat(own.filter(i=>i.slot===k).map(i=>[i.id,i.name])),
    sw=(key,cols)=>`<div class="ninjaSw" data-c="${key}">${cols.map(col=>`<button data-v="${col}" style="background:${col}" aria-label="Farbe"></button>`).join('')}</div>`,
    row=(key,label)=>`<div class="ninjaEdRow"><b>${label}</b><div class="ninjaChips" data-p="${key}">${opts(key).map(([v,n])=>`<button data-v="${v}">${n}</button>`).join('')}</div>${sw(key+'C',NINJA_COLS)}</div>`;
  const skins=NINJA_SKIN.concat(own.filter(i=>i.slot==='skin').map(i=>i.value));
  const s=openSheet(`<div class="sh-head"><h2>Mein Ninja</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div><div id="ninjaEd"><button class="ninjaSkLink" id="ninjaEdSk"><b>Fähigkeiten · Ninja-Stufe ${ninjaNinjaLevel(ninjaXp().sk)}</b><small>${ninjaXp().xp} Erfahrung${ninjaXpFree()?' · jetzt verbessern!':''}</small></button><canvas id="ninjaEdCv"></canvas>
    <div class="ninjaEdRow"><b>Haut</b>${sw('skin',skins)}</div>${row('hair','Haare')}${row('head','Auf dem Kopf')}${row('top','Oberteil')}${row('pants','Hose')}${row('shoes','Schuhe')}${own.some(i=>i.slot==='extra')?row('extra','Extras'):''}</div>
    <div class="btns"><button class="ghost" id="ninjaEdShop">Shop · ${ninjaCoins()} ${ninjaCoin}</button><button class="ghost" id="ninjaEdRnd">Zufall</button><button class="primary" id="ninjaEdOk">Fertig</button></div>`);
  const sync=()=>{s.querySelectorAll('[data-p]').forEach(g=>g.querySelectorAll('button').forEach(b=>b.classList.toggle('sel',L[g.dataset.p]===b.dataset.v)));s.querySelectorAll('[data-c]').forEach(g=>g.querySelectorAll('button').forEach(b=>b.classList.toggle('sel',L[g.dataset.c]===b.dataset.v)));ninjaSave.set('look',L)};
  s.querySelector('#ninjaEdSk').onclick=()=>{cancelAnimationFrame(raf);closeSheet();setTimeout(ninjaSkillSheet,60)};
  s.querySelector('#ninjaEd').onclick=e=>{const b=e.target.closest('button[data-v]');if(!b)return;const g=b.parentElement;L[g.dataset.p||g.dataset.c]=b.dataset.v;sfx.tick();sync()};
  s.querySelector('#ninjaEdRnd').onclick=()=>{const p=a=>a[Math.floor(Math.random()*a.length)];for(const k in NINJA_PARTS){L[k]=p(opts(k))[0];L[k+'C']=p(NINJA_COLS)}L.skin=p(skins.filter(c=>c!=='#7dffb0'&&c!=='#58e6ff'));sfx.pop();sync()};
  s.querySelector('#ninjaEdOk').onclick=()=>{cancelAnimationFrame(raf);closeSheet();refreshHome()};s.querySelector('#ninjaEdShop').onclick=()=>{cancelAnimationFrame(raf);closeSheet();setTimeout(ninjaShop,60)};sync();
  const cv=s.querySelector('#ninjaEdCv'),d=Math.min(3,devicePixelRatio||1),W=200,H=170;cv.width=W*d;cv.height=H*d;const C={plat:[{x0:-1e9,x1:1e9,y:0}],bars:[],zones:[]};
  (function f(now){if(!cv.isConnected||!sheetOpen)return;const c=cv.getContext('2d'),t=now/1000,u=52,S={C,mode:'run',x:t*3.2,y:0,vx:3.2,onBeam:false,bar:-1,freeze:0,falls:0};c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H);
    c.fillStyle='#ff7a2a';c.fillRect(20,H-16,W-40,4);ninjaMan(c,u,x=>W/2+(x-S.x)*u,y=>H-14-y*u,S,t,L);raf=requestAnimationFrame(f)})(performance.now())}
