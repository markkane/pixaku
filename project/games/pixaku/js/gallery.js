/* ---------- Galerie ---------- */
const galImg=g=>({W:g.W,H:g.H,colors:g.colors,cells:dec(g.data)});
/* Die Wand faltet sich wie ein Leporello: alle drei Reihen ein Knick, der abwechselnd nach vorn und nach hinten kippt.
   So wird die Wand nach unten nicht immer breiter, auch wenn viele Bilder hängen. */
let galPick=null;
function renderGallery(){const g=store.get('gal',[]),grid=$('#galGrid');grid.innerHTML='';$('#galEdit').hidden=!g.length;if(!g.length)galPick=null;galBar();
  if(!g.length){grid.innerHTML='<div class="glass empty" style="grid-column:1/-1">Noch hängt hier nichts. Dein erstes fertiges Bild landet automatisch an dieser Wand.</div>';return}
  const cols=Math.max(1,Math.floor((grid.clientWidth+14)/154)),per=cols*3;let host=grid,up=false;
  g.forEach((it,i)=>{if(i&&i%per===0){const seg=document.createElement('div');seg.className='gal galSeg '+(up?'galUp':'galDn');host.append(seg);host=seg;up=!up}
    const b=document.createElement('div');b.setAttribute('role','button');b.tabIndex=0;b.className='glass gi'+(galPick&&galPick.has(it.id)?' sel':'');b.dataset.id=it.id;const cv=document.createElement('canvas');cv.className='px';paintImg(cv,galImg(it));
    b.append(cv);b.insertAdjacentHTML('beforeend',`<b>${it.name}</b><span>${it.W} × ${it.H}, ${fmt(it.time)}</span><i class="galCheck"></i>`);
    b.onclick=()=>{if(!galPick)return openWork(it);galPick.has(it.id)?galPick.delete(it.id):galPick.add(it.id);b.classList.toggle('sel');PixakuKlang.knopf();galBar()};host.append(b)});
  /* Die Wand um die halbe Knicktiefe nach hinten schieben, damit sie vorn wie hinten gleich weit aus der Ebene ragt */
  const tile=grid.querySelector('.gi');grid.style.setProperty('--galZ',g.length>per&&tile?-((tile.offsetHeight+14)*3*Math.sin(Math.PI/36)/2).toFixed(1)+'px':'0px');
  grid.classList.toggle('picking',!!galPick);galFit()}
/* Die gefaltete Wand ragt optisch etwas über ihren Platz hinaus; die Hülle bekommt genau die sichtbare Höhe, damit unten kein leerer Bildlauf entsteht */
function galFit(){const w=$('#galWall'),t=[...w.querySelectorAll('.gi')];w.style.height='';w.classList.toggle('folded',!!w.querySelector('.galSeg'));if(!w.classList.contains('folded'))return;const top=w.getBoundingClientRect().top,bot=Math.max(...t.map(e=>e.getBoundingClientRect().bottom));w.style.height=Math.ceil(bot-top+18+(galPick?90:0))+'px'}
/* Aufräumen: mehrere Bilder antippen und auf einmal löschen */
function galBar(){const bar=$('#galBar'),n=galPick?galPick.size:0;bar.hidden=!galPick;$('#galEdit').textContent=galPick?'Fertig':'Aufräumen';if(!galPick)return;
  const del=$('#galDel');del.disabled=!n;del.dataset.armed='';del.textContent=n?(n===1?'1 Bild löschen':n+' Bilder löschen'):'Bilder antippen';$('#galCount').textContent=n?n+' ausgewählt':'Was soll weg?'}
$('#galEdit').onclick=()=>{galPick=galPick?null:new Set();renderGallery()};
$('#galDel').onclick=e=>{const b=e.currentTarget;if(!galPick||!galPick.size)return;if(!b.dataset.armed){b.dataset.armed='1';b.textContent='Wirklich löschen?';return}
  const n=galPick.size;store.set('gal',store.get('gal',[]).filter(x=>!galPick.has(x.id)));galPick=null;renderGallery();toast(n===1?'Bild gelöscht':n+' Bilder gelöscht')};
let galRz=0;addEventListener('resize',()=>{clearTimeout(galRz);galRz=setTimeout(()=>{if($('#gallery').classList.contains('on'))renderGallery()},200)});
function openWork(it){const img=galImg(it),d=DIFFS.find(x=>x.id===it.diff);
  const s=openSheet(`<div class="sh-head"><h2>${it.name}</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div><canvas class="px art" id="wArt"></canvas>
  <div class="stats"><div><b>${it.W} × ${it.H}</b><span>Felder</span></div><div><b>${fmt(it.time)}</b><span>Zeit</span></div><div><b>${d?d.name:''}</b><span>${it.date}</span></div></div>
  <div class="btns">${exportBtn(img,it.name)}<button class="ghost" id="wDel">Löschen</button></div>`);
  paintImg(s.querySelector('#wArt'),img).style.aspectRatio=it.W+'/'+it.H;let armed=false;
  s.querySelector('#wDel').onclick=e=>{if(!armed){armed=true;e.target.textContent='Wirklich löschen?';return}store.set('gal',store.get('gal',[]).filter(x=>x.id!==it.id));closeSheet();renderGallery()}}

