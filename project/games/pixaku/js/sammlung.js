/* ---------- Pakete und eigene Sammlungen ----------
   Pakete bringen fertige Motive mit (Daten in packs.js). Eigene Sammlungen nehmen beliebig viele Fotos oder Screenshots auf;
   jedes Bild läuft durch den Editor (Ausschnitt, Größe, Farben, Palette) und wird als festes Motiv gespeichert. */
const packsOn=()=>{const on=store.get('packs',['hommage']);return PIXAKU_PACKS.filter(p=>on.includes(p.id))};
const colls=()=>store.get('coll',[]);
function collsSave(c){if(store.set('coll',c))return true;toast('Der Speicher ist voll. Lösch ein paar Bilder oder ganze Sammlungen.',3500);return false}
const collId=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function thumbStrip(imgs){return imgs.slice(0,4).map(()=>'<canvas class="px"></canvas>').join('')}
function paintStrip(host,imgs){host.querySelectorAll('canvas').forEach((cv,i)=>paintImg(cv,imgs[i]))}

function openColl(){const C=colls(),on=store.get('packs',['hommage']);
  const s=openSheet(`<div class="sh-head"><h2>Sammlungen</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div>
  <h3>Meine Sammlungen<output>eigene Bilder</output></h3>
  <div class="pkList" id="myList">${C.map(c=>`<button class="glass pkCard" data-c="${c.id}"><span class="pkTh">${thumbStrip(c.items)}</span><b>${esc(c.name)}</b><small>${c.items.length===1?'1 Bild':c.items.length+' Bilder'}</small></button>`).join('')}
    <button class="glass pkCard pkNew" id="collNew"><span class="up">+</span><b>Neue Sammlung</b><small>Fotos oder Screenshots hinzufügen und zuschneiden</small></button></div>
  <button class="ghost" id="collImp" style="width:100%;margin-top:10px">Sammlung aus Datei laden</button>
  <h3>Pakete<output>Zusatzmotive</output></h3>
  <div class="pkList">${PIXAKU_PACKS.map(p=>`<button class="glass pkCard" data-p="${p.id}"><span class="pkTh">${thumbStrip(p.items)}</span><b>${p.name}${on.includes(p.id)?' <i class="tag info">dabei</i>':''}</b><small>${p.items.length} Motive · ${p.year}</small></button>`).join('')}</div>
  <p class="pkNote">Pakete enthalten nur Grafiken, die frei genutzt werden dürfen. Bilder aus deinen eigenen Spielen kannst du über eine eigene Sammlung selbst hinzufügen, sie bleiben auf deinem Gerät.</p>`);
  s.querySelectorAll('[data-c]').forEach(b=>paintStrip(b,C.find(c=>c.id===b.dataset.c).items.map(myImage)));
  s.querySelectorAll('[data-p]').forEach(b=>paintStrip(b,PIXAKU_PACKS.find(p=>p.id===b.dataset.p).items.map(spriteImage)));
  s.querySelector('#myList').onclick=e=>{const b=e.target.closest('[data-c]');if(b)openMy(b.dataset.c)};
  s.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>openPack(b.dataset.p));
  s.querySelector('#collNew').onclick=()=>{const c=colls(),n={id:collId('c'),name:'Sammlung '+(c.length+1),items:[]};c.push(n);if(collsSave(c))openMy(n.id,true)};
  s.querySelector('#collImp').onclick=()=>collImport()}

function openPack(pid){const p=PIXAKU_PACKS.find(x=>x.id===pid),on=store.get('packs',['hommage']).includes(pid);
  const s=openSheet(`<div class="sh-head"><button class="ib" id="pkBack" aria-label="Zurück">${I.back}</button><h2>${p.name}</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div>
  <p>${p.desc}</p><p class="pkCredit">${p.credit}. Lizenz: ${p.licUrl?`<a href="${p.licUrl}" target="_blank" rel="noopener">${p.license}</a>`:p.license}.${p.url?` <a href="${p.url}" target="_blank" rel="noopener">Quelle</a>.`:''}${p.changes?' '+p.changes:''}</p>
  <button class="${on?'ghost':'primary'}" id="pkTog" style="width:100%">${on?'Aus der Motivauswahl entfernen':'Zur Motivauswahl hinzufügen'}</button>
  <h3>Motive<output>antippen zum Spielen</output></h3><div class="pgrid" id="pkGrid"></div>`);
  const g=s.querySelector('#pkGrid');p.items.forEach(it=>{const b=document.createElement('button');b.className='mo';const cv=document.createElement('canvas');cv.className='px';paintImg(cv,spriteImage(it));b.append(cv,it.name);
    b.onclick=()=>{cfg.motif=it.id;openSetup()};g.append(b)});
  s.querySelector('#pkBack').onclick=openColl;
  s.querySelector('#pkTog').onclick=()=>{const a=store.get('packs',['hommage']).filter(x=>x!==pid);if(!on)a.push(pid);store.set('packs',a);toast(on?'Paket aus der Motivauswahl entfernt':'Paket ist jetzt in der Motivauswahl');openPack(pid)}}

let myEdit=false;
function openMy(cid,fresh){const c=colls().find(x=>x.id===cid);if(!c){openColl();return}if(fresh)myEdit=false;collTarget=cid;
  const s=openSheet(`<div class="sh-head"><button class="ib" id="myBack" aria-label="Zurück">${I.back}</button><input class="myName" id="myName" maxlength="32" value="${esc(c.name)}" aria-label="Name der Sammlung"><button class="ib" data-x aria-label="Schließen">${I.x}</button></div>
  <div class="pgrid" id="myGrid"></div>
  <div class="btns" style="margin-top:14px"><button class="primary" id="myAdd">Bilder hinzufügen</button></div>
  <div class="btns" style="margin-top:10px">${c.items.length?`<button class="ghost" id="myEd">${myEdit?'Fertig':'Bearbeiten'}</button><button class="ghost" id="myExp">Als Datei teilen</button>`:''}<button class="ghost" id="myDel">Sammlung löschen</button></div>
  ${c.items.length?'':'<p class="pkNote">Wähle ein oder mehrere Bilder aus, zum Beispiel Fotos oder Screenshots. Im Editor legst du für jedes Bild Ausschnitt, Größe und Farben fest.</p>'}`);
  const g=s.querySelector('#myGrid');c.items.forEach(it=>{const b=document.createElement('div');b.className='mo myIt';const cv=document.createElement('canvas');cv.className='px';paintImg(cv,myImage(it));
    b.append(cv,it.name);if(myEdit){const r=document.createElement('span');r.className='myAct';r.innerHTML=`<button data-e="${it.id}">Ändern</button><button data-d="${it.id}">Löschen</button>`;b.append(r)}
    else{b.setAttribute('role','button');b.tabIndex=0;b.onclick=()=>{cfg.motif=it.id;openSetup()}}g.append(b)});
  g.onclick=e=>{const ed=e.target.closest('[data-e]'),dl=e.target.closest('[data-d]');
    if(ed){const it=c.items.find(x=>x.id===ed.dataset.e);if(!it.src){toast('Für dieses Bild ist kein Original gespeichert.');return}srcFromUrl(it.src).then(src=>openEditor(src,Object.assign({name:it.name},it.ed||{}),r=>{const a=colls(),cc=a.find(x=>x.id===cid),k=cc.items.findIndex(x=>x.id===it.id);cc.items[k]=Object.assign(r,{id:it.id});if(collsSave(a))toast('Bild geändert');openMy(cid)},()=>openMy(cid)))}
    if(dl){if(dl.dataset.armed){const a=colls(),cc=a.find(x=>x.id===cid);cc.items=cc.items.filter(x=>x.id!==dl.dataset.d);collsSave(a);openMy(cid)}else{dl.dataset.armed='1';dl.textContent='Wirklich?'}}};
  s.querySelector('#myName').onchange=e=>{const a=colls(),cc=a.find(x=>x.id===cid);cc.name=e.target.value.trim()||cc.name;collsSave(a)};
  s.querySelector('#myBack').onclick=openColl;
  s.querySelector('#myAdd').onclick=()=>{collTarget=cid;$('#file').click()};
  if(s.querySelector('#myEd'))s.querySelector('#myEd').onclick=()=>{myEdit=!myEdit;openMy(cid)};
  if(s.querySelector('#myExp'))s.querySelector('#myExp').onclick=()=>collExport(cid);
  s.querySelector('#myDel').onclick=e=>{const b=e.currentTarget;if(!b.dataset.armed){b.dataset.armed='1';b.textContent='Wirklich löschen?';return}collsSave(colls().filter(x=>x.id!==cid));toast('Sammlung gelöscht');openColl()}}

/* Dateien einlesen: jedes Bild nacheinander durch den Editor */
let collTarget=null;
async function srcFromFile(f){let im=null;if(window.createImageBitmap){try{im=await createImageBitmap(f)}catch(_){}}
  if(!im)im=await new Promise((res,rej)=>{const fr=new FileReader();fr.onerror=rej;fr.onload=()=>{const x=new Image();x.onload=()=>res(x);x.onerror=rej;x.src=fr.result};fr.readAsDataURL(f)});
  const src=srcFromImage(im);if(im.close)im.close();return src}
function srcFromUrl(u){return new Promise((res,rej)=>{const x=new Image();x.onload=()=>res(srcFromImage(x));x.onerror=rej;x.src=u})}
function srcFromImage(im){const k=Math.min(1,480/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(im.width*k));cv.height=Math.max(1,Math.round(im.height*k));
  const c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,cv.width,cv.height);c.drawImage(im,0,0,cv.width,cv.height);const px=c.getImageData(0,0,cv.width,cv.height);
  const t=document.createElement('canvas'),kk=Math.min(1,360/Math.max(cv.width,cv.height));t.width=Math.round(cv.width*kk);t.height=Math.round(cv.height*kk);t.getContext('2d').drawImage(cv,0,0,t.width,t.height);
  return{width:cv.width,height:cv.height,data:new Uint8ClampedArray(px.data),url:t.toDataURL('image/jpeg',.82)}}
$('#file').multiple=true;
$('#file').onchange=async e=>{const inp=e.target,fs=[...(inp.files||[])],cid=collTarget;inp.value='';if(!fs.length||!cid)return;
  const next=async k=>{if(k>=fs.length){openMy(cid);return}let src;try{src=await srcFromFile(fs[k])}catch(_){toast(`„${fs[k].name}“ konnte der Browser nicht lesen.`,3000);next(k+1);return}
    openEditor(src,{name:fs[k].name.replace(/\.[^.]+$/,'').slice(0,28)||'Bild',left:fs.length-k-1},r=>{const a=colls(),cc=a.find(x=>x.id===cid);if(!cc)return;cc.items.push(Object.assign(r,{id:collId('my-')}));if(!collsSave(a)){openMy(cid);return}next(k+1)},()=>next(k+1))};
  next(0)};

/* Teilen und Laden: eine Sammlung als kleine Datei */
function collExport(cid){const c=colls().find(x=>x.id===cid);const data={pixaku:'sammlung',v:1,name:c.name,items:c.items.map(i=>({name:i.name,W:i.W,H:i.H,colors:i.colors,data:i.data}))};
  const b=new Blob([JSON.stringify(data)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=c.name.replace(/[^\wäöüÄÖÜß -]/g,'').trim()+'.pixaku.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
function collImport(){const inp=document.createElement('input');inp.type='file';inp.accept='.json,application/json';
  inp.onchange=async()=>{const f=inp.files[0];if(!f)return;try{const d=JSON.parse(await f.text());const c=collParse(d);const a=colls();a.push(c);if(collsSave(a)){toast(`„${c.name}“ mit ${c.items.length} Bildern geladen`);openMy(c.id)}}
    catch(_){toast('Diese Datei ist keine Pixaku-Sammlung.',3000)}};inp.click()}
function collParse(d){if(!d||d.pixaku!=='sammlung'||!Array.isArray(d.items))throw 0;
  const items=d.items.filter(i=>i&&i.W>=4&&i.H>=4&&i.W<=64&&i.H<=64&&Array.isArray(i.colors)&&i.colors.length>=1&&i.colors.length<=16&&i.colors.every(h=>/^#[0-9a-f]{6}$/i.test(h))&&typeof i.data==='string'&&i.data.length===i.W*i.H&&[...i.data].every(ch=>ch.charCodeAt(0)-48>=0&&ch.charCodeAt(0)-48<i.colors.length))
    .slice(0,60).map(i=>({id:collId('my-'),name:String(i.name||'Bild').slice(0,28),W:i.W,H:i.H,colors:i.colors.map(h=>h.toLowerCase()),data:i.data}));
  if(!items.length)throw 0;return{id:collId('c'),name:String(d.name||'Geladene Sammlung').slice(0,32),items}}

/* ---------- Bildeditor: Ausschnitt, Größe, Farben, Palette ---------- */
const ED_SIZES=[8,10,12,14,16,20,24,28,32,40,48];
function openEditor(src,init,done,skip){const st=Object.assign({crop:{x:0,y:0,w:1,h:1},size:24,n:12,kraft:init&&init.n&&init.kraft===undefined?0:1,pal:'orig',over:{},name:'Bild'},init||{});st.over=Object.assign({},st.over);let img=null,raw=null;
  const s=openSheet(`<div class="sh-head"><h2>Bild einrichten</h2><button class="ib" id="edX" aria-label="Abbrechen">${I.x}</button></div>
  ${init&&init.left?`<p class="pkNote">Danach noch ${init.left===1?'ein Bild':init.left+' Bilder'}.</p>`:''}
  <div class="edWrap"><div class="edSrc"><canvas id="edCv"></canvas></div><div class="edOut"><canvas class="px" id="edPv"></canvas><small id="edInfo"></small></div></div>
  <p class="pkNote">Ziehe den Rahmen auf das Motiv, an den Ecken änderst du seine Größe.</p>
  <h3><label for="edSize">Größe</label><output id="edSizeO"></output></h3><input type="range" id="edSize" min="0" max="${ED_SIZES.length-1}" step="1">
  <h3><label for="edN">Farben</label><output id="edNO"></output></h3><input type="range" id="edN" min="2" max="16" step="1">
  <h3>Farbkraft</h3><div class="seg s3" id="edKraft">${FARBKRAFT.map((k,i)=>`<button data-k="${i}">${k.name}</button>`).join('')}</div>
  <h3>Palette</h3><div class="edPals" id="edPals">${[{id:'orig',name:'Original'}].concat(PIXAKU_RETRO).map(p=>`<button data-p="${p.id}">${p.name}</button>`).join('')}</div>
  <h3>Farben anpassen<output>antippen zum Ändern</output></h3><div class="edSw" id="edSw"></div>
  <h3><label for="edName">Name</label></h3><input class="myName" id="edName" maxlength="28">
  <div class="btns" style="margin-top:16px">${init&&init.left!==undefined?'<button class="ghost" id="edSkip">Überspringen</button>':''}<button class="primary" id="edOk">Speichern</button></div>`,true);
  const cv=s.querySelector('#edCv'),pv=s.querySelector('#edPv'),sw=s.querySelector('#edSw');
  const full=document.createElement('canvas');full.width=src.width;full.height=src.height;full.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(src.data),src.width,src.height),0,0);
  const fitCv=()=>{const box=s.querySelector('.edSrc').clientWidth||300,k=Math.min(box/src.width,260/src.height);cv.width=Math.round(src.width*k);cv.height=Math.round(src.height*k);drawCrop()};
  function drawCrop(){const c=cv.getContext('2d'),W=cv.width,H=cv.height,r=st.crop;c.drawImage(full,0,0,W,H);c.fillStyle='rgba(4,10,18,.55)';
    c.fillRect(0,0,W,r.y*H);c.fillRect(0,(r.y+r.h)*H,W,H);c.fillRect(0,r.y*H,r.x*W,r.h*H);c.fillRect((r.x+r.w)*W,r.y*H,W,r.h*H);
    c.strokeStyle='#ffc857';c.lineWidth=2;c.strokeRect(r.x*W+1,r.y*H+1,r.w*W-2,r.h*H-2);c.fillStyle='#ffc857';
    for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])c.fillRect((r.x+a*r.w)*W-6,(r.y+b*r.h)*H-6,12,12)}
  function compute(){const r=st.crop,sx=Math.round(r.x*src.width),sy=Math.round(r.y*src.height),sw_=Math.max(1,Math.round(r.w*src.width)),sh_=Math.max(1,Math.round(r.h*src.height)),a=sw_/sh_,Z=st.size;
    const W=Math.max(4,Math.round(a>=1?Z:Z*a)),H=Math.max(4,Math.round(a>=1?Z/a:Z)),sub=full.getContext('2d').getImageData(sx,sy,sw_,sh_);
    const keep=uploadSrc;uploadSrc={width:sw_,height:sh_,data:sub.data};const px=uploadPixels(W,H);uploadSrc=keep;raw=quantize(px,W,H,st.n,st.kraft);
    const P=PIXAKU_RETRO.find(p=>p.id===st.pal);img=pixakuRetro(raw,P?P.cols:null,st.over);paintImg(pv,img);pv.style.aspectRatio=W+'/'+H;
    s.querySelector('#edInfo').textContent=`${W} × ${H} Felder, ${img.colors.length} Farben`;
    sw.innerHTML='';raw.colors.forEach(h=>{const fin=st.over[h]||(P?pixakuNearest(h,P.cols):h),b=document.createElement('label');b.className='edC';b.style.background=fin;b.title='Farbe ändern';
      const i=document.createElement('input');i.type='color';i.value=fin;i.oninput=()=>{st.over[h]=i.value;b.style.background=i.value;const PP=PIXAKU_RETRO.find(p=>p.id===st.pal);img=pixakuRetro(raw,PP?PP.cols:null,st.over);paintImg(pv,img);s.querySelector('#edInfo').textContent=`${img.W} × ${img.H} Felder, ${img.colors.length} Farben`};b.append(i);sw.append(b)})}
  const sync=()=>{s.querySelector('#edSize').value=ED_SIZES.indexOf(st.size)<0?6:ED_SIZES.indexOf(st.size);s.querySelector('#edSizeO').textContent='längste Seite '+st.size;s.querySelector('#edN').value=st.n;s.querySelector('#edNO').textContent=st.n;
    s.querySelectorAll('#edKraft button').forEach(b=>b.classList.toggle('sel',+b.dataset.k===st.kraft));
    s.querySelectorAll('#edPals [data-p]').forEach(b=>b.classList.toggle('sel',b.dataset.p===st.pal));compute()};
  let raf=0;const later=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;st.over={};compute()})};
  /* Rahmen ziehen: innen verschieben, an den Ecken skalieren */
  let drag=null;cv.addEventListener('pointerdown',e=>{const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height,r=st.crop,tol=22/b.width,tolY=22/b.height;
    let mode='move';for(const[a,bb]of[[0,0],[1,0],[0,1],[1,1]])if(Math.abs(x-(r.x+a*r.w))<tol&&Math.abs(y-(r.y+bb*r.h))<tolY)mode=[a,bb];
    if(mode==='move'&&!(x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h)){st.crop={x:Math.max(0,Math.min(1-r.w,x-r.w/2)),y:Math.max(0,Math.min(1-r.h,y-r.h/2)),w:r.w,h:r.h}}
    drag={mode,x,y,r:Object.assign({},st.crop)};cv.setPointerCapture(e.pointerId);drawCrop();later();e.preventDefault()});
  cv.addEventListener('pointermove',e=>{if(!drag)return;const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height,dx=x-drag.x,dy=y-drag.y,r0=drag.r,m=.06;let r;
    if(drag.mode==='move')r={x:Math.max(0,Math.min(1-r0.w,r0.x+dx)),y:Math.max(0,Math.min(1-r0.h,r0.y+dy)),w:r0.w,h:r0.h};
    else{let x0=r0.x,y0=r0.y,x1=r0.x+r0.w,y1=r0.y+r0.h;if(drag.mode[0])x1=Math.min(1,Math.max(x0+m,x1+dx));else x0=Math.max(0,Math.min(x1-m,x0+dx));if(drag.mode[1])y1=Math.min(1,Math.max(y0+m,y1+dy));else y0=Math.max(0,Math.min(y1-m,y0+dy));r={x:x0,y:y0,w:x1-x0,h:y1-y0}}
    st.crop=r;drawCrop();later()});
  const up=()=>{drag=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  s.querySelector('#edSize').oninput=e=>{st.size=ED_SIZES[+e.target.value];st.over={};sync()};
  s.querySelector('#edN').oninput=e=>{st.n=+e.target.value;st.over={};sync()};
  s.querySelector('#edKraft').onclick=e=>{const b=e.target.closest('[data-k]');if(b){st.kraft=+b.dataset.k;st.over={};sync()}};
  s.querySelector('#edPals').onclick=e=>{const b=e.target.closest('[data-p]');if(b){st.pal=b.dataset.p;st.over={};sync()}};
  const nm=s.querySelector('#edName');nm.value=st.name;
  s.querySelector('#edX').onclick=()=>{closeSheet();if(skip)skip()};
  if(s.querySelector('#edSkip'))s.querySelector('#edSkip').onclick=()=>skip();
  s.querySelector('#edOk').onclick=()=>{if(!img)return;const big=src.url;done({name:(nm.value.trim()||'Bild').slice(0,28),W:img.W,H:img.H,colors:img.colors,data:enc(img.cells),src:big,ed:{crop:st.crop,size:st.size,n:st.n,kraft:st.kraft,pal:st.pal,over:st.over}})};
  requestAnimationFrame(fitCv);sync()}
