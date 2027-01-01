/* ---------- Sieg ---------- */
function win(){G.won=true;G.winAt=performance.now();G.wSpan=A?420:Math.min(1500,520+(G.W+G.H)*26);G.wJit=A?90:170;G.wHop=A?340:440;G.winDur=G.wSpan+G.wJit+G.wHop*1.9;const fx=reduce?200:G.wSpan+260;R3.winFx();PixakuKlang.sieg({felder:G.N,dauer:(reduce?900:G.winDur)/1000});buzz([20,40,20]);$('#bubble').classList.remove('on');
  if(TUT){requestDraw();celebrate(G.puz.colors,3,fx);setTimeout(tutFinish,reduce?200:G.winDur+500);return}
  if(G.W*V.s>cw||G.H*V.s>ch-INS.top-INS.bot)tweenTo(fitTarget(),700);requestDraw();
  if(A){const z=G.W,bonus=6+z;A.score+=G.N*10+Math.round(A.time);A.time=Math.min(99,A.time+bonus);A.coll.push({W:G.W,H:G.H,colors:G.puz.colors,cells:G.puz.cells});
    showBonus(bonus);hud();celebrate(G.puz.colors,2,fx-150);setTimeout(()=>{if(A)arcadeNext()},reduce?500:G.winDur+350);return}
  dropSave(G.meta.sid);clearTimeout(saveT);recordWin();dailyWin();if(G.meta.mode!=='week'&&G.meta.mode!=='sprint')addGallery();celebrate(G.puz.colors,3,fx);setTimeout(showWin,reduce?200:G.winDur+550)}
function addGallery(){const p=G.puz,g=store.get('gal',[]),it={id:G.meta.id||('w'+Date.now()),name:G.meta.name,W:p.W,H:p.H,colors:p.colors,data:enc(p.cells),time:Math.round(G.time),hints:G.hints,diff:G.meta.diff,date:today()};
  const i=g.findIndex(x=>x.id===it.id);if(i>=0)g.splice(i,1);g.unshift(it);while(g.length>60)g.pop();while(!store.set('gal',g)&&g.length>1)g.pop()}
function exportBtn(img,name){if(!downloads)return'';setTimeout(()=>{const b=$('#bSave');if(b)b.onclick=async()=>{const k=Math.max(1,Math.floor(1200/Math.max(img.W,img.H))),cv=document.createElement('canvas');cv.width=img.W*k;cv.height=img.H*k;
    const c=cv.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(paintImg(document.createElement('canvas'),img),0,0,cv.width,cv.height);
    cv.toBlob(async bl=>{try{await downloads.save({filename:`pixaku-${name.toLowerCase().replace(/[^a-z0-9]+/g,'-')}.png`,data:bl});toast('Bild gesichert.')}catch(e){if(e&&e.code!=='declined')toast('Das Sichern hat hier nicht geklappt.')}},'image/png')}},0);
  return'<button class="ghost" id="bSave">Bild sichern</button>'}
function showWin(){if(!G||!G.won)return;if(G.meta.lv){showCampWin();return}if(G.meta.mode==='week'||G.meta.mode==='sprint'){showDayWin();return}const p=G.puz,blocks=p.rects.filter(r=>r.w*r.h>1).length;
  const s=openSheet(`<div class="sh-head"><h2>${G.meta.name} ist fertig</h2></div><canvas class="px art" id="winArt"></canvas>
  <div class="stats"><div><b>${fmt(G.time)}</b><span>Zeit</span></div><div><b>${blocks}</b><span>Blöcke</span></div><div><b>${G.hints}</b><span>Tipps</span></div></div>
  <p style="text-align:center">Das Bild hängt jetzt in deiner Galerie.</p>
  <div class="btns">${exportBtn(p,G.meta.name)}<button class="ghost" id="wHome">Zur Übersicht</button><button class="primary" id="wNext">Nächstes Bild</button></div>`,true);
  paintImg(s.querySelector('#winArt'),p).style.aspectRatio=p.W+'/'+p.H;
  s.querySelector('#wHome').onclick=()=>{closeSheet();G=null;show('home')};
  s.querySelector('#wNext').onclick=()=>{closeSheet();G=null;show('home');seed=(Math.random()*2**32)>>>0;openSetup(true)}}