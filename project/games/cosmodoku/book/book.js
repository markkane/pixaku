/* ================= Cosmodoku: Kampagne als druckbares Buch =================
   Läuft in der gebauten App (dist/index.html) und ersetzt die Seite durch ein Buch im Format A4:
   Umschlag, Spielregeln mit Legende, je Ort ein Kapitel mit Ansicht und Einleitung, je Auftrag eine Seite
   mit Geschichte, Plan, Hinweisen und Crew, am Ende die Lösungen mit Auflösung.
   Aufruf über tools/cosmodoku-book.py, das daraus ein PDF druckt. */
const COSMODOKU_BOOK_CSS=`
@page{size:A4;margin:0}
html,body.cosmodokuBook{background:#fff!important;color:#17222c!important;height:auto!important;overflow:visible!important;margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact;user-select:text}
.cosmodokuBook .bkPage{width:210mm;height:297mm;box-sizing:border-box;padding:16mm 17mm 16mm;display:flex;flex-direction:column;position:relative;page-break-after:always;overflow:hidden;font:500 10.5pt/1.45 'Figtree',system-ui,sans-serif}
.cosmodokuBook h1,.cosmodokuBook h2,.cosmodokuBook h3,.cosmodokuBook .bkDisp{font-family:'PixNum','Pixelify Sans',monospace;font-weight:700;letter-spacing:.02em;margin:0}
.cosmodokuBook .bkDark{background:#0c1424;color:#f3ecdd}
.cosmodokuBook .bkCover{display:flex;flex-direction:column;justify-content:space-between;padding:0}
.cosmodokuBook .bkCover img{width:100%;image-rendering:pixelated;display:block}
.cosmodokuBook .bkCoverTxt{padding:14mm 17mm 18mm}
.cosmodokuBook .bkCover h1{font-size:46pt;line-height:1;color:#ffc857}
.cosmodokuBook .bkCover h2{font-size:15pt;margin-top:5mm;color:#f3ecdd}
.cosmodokuBook .bkCover p{font-size:11pt;color:#b9c4d6;max-width:150mm}
.cosmodokuBook .bkFoot{position:absolute;bottom:8mm;left:17mm;right:17mm;display:flex;justify-content:space-between;font-size:8pt;color:#8a96a5}
.cosmodokuBook .bkHead{display:flex;justify-content:space-between;align-items:baseline;border-bottom:1.2pt solid #17222c;padding-bottom:2mm;margin-bottom:4mm}
.cosmodokuBook .bkHead h2{font-size:17pt}
.cosmodokuBook .bkHead span{font-size:9pt;color:#55626f}
.cosmodokuBook .bkStars{font-size:15pt;letter-spacing:2pt;color:#c9a23a}
.cosmodokuBook .bkStory{font:italic 500 10.5pt/1.5 Georgia,serif;margin:0 0 4mm}
.cosmodokuBook .bkBoard{display:flex;justify-content:center;margin:2mm 0 4mm}
.cosmodokuBook .bkBoard svg{display:block}
.cosmodokuBook .bkClues{columns:2;column-gap:8mm;margin:0;padding-left:6mm;font-size:9.8pt}
.cosmodokuBook .bkClues li{margin:0 0 1.6mm;break-inside:avoid}
.cosmodokuBook .bkClues li small{color:#6b7783}
.cosmodokuBook .bkRef svg{width:1.3em;height:1.3em;vertical-align:-.32em;margin-right:1px;background:#f1ece3;border-radius:2px}
.cosmodokuBook .bkRef i{display:inline-block;width:.85em;height:.85em;border:1pt solid #44515c;border-radius:2px;margin-right:2px;vertical-align:-.08em}
.cosmodokuBook .bkCrew{display:grid;grid-template-columns:repeat(6,1fr);gap:1.5mm 2mm;margin:3mm 0 4mm}
.cosmodokuBook .bkCrew>span{display:flex;align-items:center;gap:1.2mm;font-size:7.6pt;line-height:1.2}
.cosmodokuBook .bkCrew svg{width:8mm;height:8mm;flex:none}
.cosmodokuBook .bkAsk{margin-top:auto;border:1pt solid #17222c;border-radius:3mm;padding:3mm 4mm;display:flex;justify-content:space-between;align-items:center;font-size:10pt}
.cosmodokuBook .bkAsk b{font-size:10.5pt}
.cosmodokuBook .bkLine{display:inline-block;width:52mm;border-bottom:1pt solid #17222c;margin-left:3mm}
.cosmodokuBook .bkChapter img{width:100%;image-rendering:pixelated;border-radius:3mm;display:block;margin:6mm 0}
.cosmodokuBook .bkChapter h1{font-size:34pt;color:#17222c}
.cosmodokuBook .bkChapter .bkRule{border-left:3pt solid #ffc857;padding:2mm 4mm;background:#fbf6ea;margin-top:5mm}
.cosmodokuBook .bkRules{padding-left:0;list-style:none}
.cosmodokuBook .bkRules li{display:flex;gap:3mm;margin:0 0 2.4mm}
.cosmodokuBook .bkRules li b{flex:none;width:6mm;height:6mm;border-radius:50%;background:#17222c;color:#fff;display:grid;place-items:center;font-size:8pt}
.cosmodokuBook .bkLegend{display:grid;grid-template-columns:repeat(3,1fr);gap:2mm 4mm;margin-top:3mm;font-size:9pt}
.cosmodokuBook .bkLegend span{display:flex;align-items:center;gap:2mm}
.cosmodokuBook .bkLegend svg{width:8mm;height:8mm;background:#f1ece3;border-radius:1.5mm}
.cosmodokuBook .bkSol{display:grid;grid-template-columns:1fr 1fr;gap:6mm 8mm}
.cosmodokuBook .bkSol div{break-inside:avoid;font-size:8.6pt}
.cosmodokuBook .bkSol h3{font-size:9.5pt;margin-bottom:1.5mm}
.cosmodokuBook .bkSol p{margin:1.5mm 0 0;line-height:1.35}
.cosmodokuBook .bkToc{list-style:none;padding:0;font-size:11pt}
.cosmodokuBook .bkToc li{display:flex;justify-content:space-between;border-bottom:.6pt dotted #9aa5b1;padding:1.6mm 0}
`;
const cosmodokuBookEsc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
/* Hinweistext mit Objektbild und Modulfarbe, Namen fett */
function cosmodokuBookClue(P,cl){const nm=x=>`<b>${x}</b>`,t=cosmodokuClueText(P,cl,nm),q=cl.a&&cl.a[1];
  const mark=(name,pre)=>t.includes(name)?t.replace(name,`<span class="bkRef">${pre}${name}</span>`):t;
  if(!cl.t&&(cl.k==='next'||cl.k==='on'))return mark(COSMODOKU_OBJS[q].name,cosmodokuSvg(q));
  if(!cl.t&&(cl.k==='in'||cl.k==='notin'))return mark(COSMODOKU_MODS[P.mods[q]].name,`<i style="background:${COSMODOKU_MODS[P.mods[q]].col}"></i>`);return t}
/* Plan als SVG; Einheiten: 10 je Feld. Mit Lösung stehen farbige Marken mit Anfangsbuchstaben auf den Feldern. */
function cosmodokuBookBoard(def,maxW,maxH,solution){const P=cosmodokuPrep(def),N=P.N,W=P.W,decks=W/N,th=COSMODOKU_THEMES[def.theme||'mars']||COSMODOKU_THEMES.mars;
  const gapD=12,top=decks>1?13:8,left=8,dw=left+N*10,bw=decks*dw+(decks-1)*gapD+2,bh=top+N*10+2,scale=Math.min(maxW/bw,maxH/bh);let lab='';
  let s=`<svg viewBox="0 0 ${bw} ${bh}" width="${(bw*scale).toFixed(1)}mm" height="${(bh*scale).toFixed(1)}mm" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="bkHatch${def.id||''}" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width=".8" height="3" fill="rgba(20,28,64,.3)"/></pattern></defs>`;
  const who={};if(solution)for(const[id,c]of Object.entries(solution))who[c]=id;
  for(let d=0;d<decks;d++){const oy=0,ox=d*(dw+gapD);
    if(decks>1)s+=`<text x="${ox+left}" y="4" font-size="3.4" font-family="PixNum,monospace" font-weight="700" fill="#17222c">${COSMODOKU_DECKS[d].toUpperCase()}</text>`;
    for(let x=0;x<N;x++)s+=`<text x="${ox+left+x*10+5}" y="${oy+top-1.4}" font-size="3.2" text-anchor="middle" font-family="PixNum,monospace" fill="#55626f">${String.fromCharCode(65+x)}</text>`;
    for(let y=0;y<N;y++)s+=`<text x="${ox+left-2}" y="${oy+top+y*10+6.2}" font-size="3.2" text-anchor="end" font-family="PixNum,monospace" fill="#55626f">${y+1}</text>`;
    const seen=new Set();
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const c=y*W+d*N+x,m=P.map[y][d*N+x],out=m==='#',X=ox+left+x*10,Y=oy+top+y*10,o=P.objAt[c];
      s+=`<rect x="${X}" y="${Y}" width="10" height="10" fill="${out?th.out:COSMODOKU_MODS[P.mods[m]].col}"/>`;
      if(P.shadeOf&&P.shadeOf[c])s+=`<rect x="${X}" y="${Y}" width="10" height="10" fill="url(#bkHatch${def.id||''})"/>`;
      if(o)s+=`<svg x="${X+1.5}" y="${Y+1.5}" width="7" height="7" viewBox="0 0 24 24" opacity="${solution&&who[c]?.25:1}">${cosmodokuArt[o]}</svg>`+(COSMODOKU_OBJS[o].block?`<text x="${X+9.2}" y="${Y+9.4}" font-size="2.6" text-anchor="end" fill="#a3362a" font-weight="800">✕</text>`:'');
      else if(out&&(y*7+x*3)%4===0)s+=`<svg x="${X+2.5}" y="${Y+2.5}" width="5" height="5" viewBox="0 0 24 24" opacity=".55">${cosmodokuArt[th.deco||'fels']}</svg>`;
      if(!out&&!seen.has(m)){seen.add(m);const nm=COSMODOKU_MODS[P.mods[m]].name.toUpperCase();let run=1;while(x+run<N&&P.map[y][d*N+x+run]===m)run++;
        const fs=Math.min(2.3,(run*10-1.6)/(nm.length*.74));lab+=`<text x="${X+.8}" y="${Y+2.5}" font-size="${fs.toFixed(2)}" font-family="Figtree,sans-serif" font-weight="800" fill="#3a4650" stroke="${COSMODOKU_MODS[P.mods[m]].col}" stroke-width=".7" paint-order="stroke">${nm}</text>`}
      if(solution&&who[c]){const id=who[c];s+=`<circle cx="${X+5}" cy="${Y+5}" r="3.6" fill="${cosmodokuCrewBy[id].col}" stroke="#fff" stroke-width=".6"/><text x="${X+5}" y="${Y+6.4}" font-size="4" text-anchor="middle" fill="#fff" font-family="Figtree,sans-serif" font-weight="800">${id[0]}</text>`}}
    /* Linien: gestrichelt innerhalb eines Raums, kräftig zwischen Räumen */
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=ox+left+x*10,Y=oy+top+y*10,m=P.map[y][d*N+x];
      if(x<N-1){const m2=P.map[y][d*N+x+1],diff=m2!==m&&!(m==='#'&&m2==='#');s+=`<line x1="${X+10}" y1="${Y}" x2="${X+10}" y2="${Y+10}" stroke="${diff?'#10222c':'rgba(16,34,44,.25)'}" stroke-width="${diff?.9:.25}" ${diff?'':'stroke-dasharray="1 1"'}/>`}
      if(y<N-1){const m2=P.map[y+1][d*N+x],diff=m2!==m&&!(m==='#'&&m2==='#');s+=`<line x1="${X}" y1="${Y+10}" x2="${X+10}" y2="${Y+10}" stroke="${diff?'#10222c':'rgba(16,34,44,.25)'}" stroke-width="${diff?.9:.25}" ${diff?'':'stroke-dasharray="1 1"'}/>`}}
    s+=`<rect x="${ox+left}" y="${oy+top}" width="${N*10}" height="${N*10}" fill="none" stroke="#10222c" stroke-width="1.4"/>`}
  return s+lab+'</svg>'}
function cosmodokuBookImg(paint,w,h){const cv=document.createElement('canvas');paint(cv,w,h);return cv.toDataURL('image/png')}
function cosmodokuBookFoot(n,label){return`<div class="bkFoot"><span>Cosmodoku · Die lange Reise der Ares</span><span>${label?label+' · ':''}${n}</span></div>`}
function cosmodokuBookHtml(){let n=1,h='';const page=(cls,inner,label)=>{h+=`<section class="bkPage ${cls}">${inner}${cls.includes('bkCover')?'':cosmodokuBookFoot(n,label)}</section>`;n++};
  const scene=id=>cosmodokuBookImg(cv=>cosmodokuScene(cv,id));
  /* Umschlag */
  const sky=cosmodokuBookImg((cv,w,h)=>{cv.width=420;cv.height=600;const x=cv.getContext('2d');let r=7;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
    for(let i=0;i<260;i++){const v=rnd();x.fillStyle=v>.93?'#ffc857':v>.8?'#9fb8ff':'#e9e1cf';x.globalAlpha=.25+rnd()*.75;const z=rnd()>.9?2:1;x.fillRect(Math.floor(rnd()*420),Math.floor(rnd()*600),z,z)}});
  page('bkDark bkCover',`<div style="position:absolute;inset:0;background:url(${sky}) 0 0/100% 100%;image-rendering:pixelated"></div><img style="position:relative" src="${scene('saturn')}"><div class="bkCoverTxt" style="position:relative"><p class="bkDisp" style="color:#8a96a5;font-size:10pt;margin:0 0 4mm">Ein Rätselbuch für die ganze Missionskontrolle</p><h1>COSMODOKU</h1><h2>Die lange Reise der Ares</h2>
    <p>36 Logikrätsel zwischen den Sternen. Sechs Orte, sechzehn Leute an Bord und ein leises Piepen, alle elf Minuten. Du sitzt in der Missionskontrolle und findest heraus, wer wo war.</p></div>`);
  /* Regeln */
  const objs=Object.entries(COSMODOKU_OBJS).filter(([k])=>!['vorrat','sender','probe','sauerstoff'].includes(k)||true);
  page('',`<div class="bkHead"><h2>So geht Cosmodoku</h2><span>Willkommen in der Missionskontrolle</span></div>
    <p>Die Bewegungsmelder einer Station wissen, auf welchen Feldern die Crew in einem bestimmten Moment stand, aber nicht, wer wo war. Mit den Hinweisen findest du es heraus, und am Ende beantwortest du die Frage des Falls: Wer war allein im gesuchten Raum?</p>
    <ul class="bkRules"><li><b>1</b><span>In jeder Zeile und in jeder Spalte steht genau eine Person. Auf zwei Decks gilt das für jedes Deck, am Saturn stehen zwei Personen in jeder Zeile und Spalte, ohne sich zu berühren.</span></li>
    <li><b>2</b><span>Draußen steht niemand. Objekte mit ✕ sperren ihr Feld, auf den übrigen Objekten darf jemand stehen.</span></li>
    <li><b>3</b><span>„Neben“ heißt waagrecht oder senkrecht angrenzend, „schräg neben“ diagonal. „Nördlich“ heißt weiter oben, „westlich“ weiter links.</span></li>
    <li><b>4</b><span>Trag Personen mit ihrem Anfangsbuchstaben ein und streich Felder, auf denen niemand stehen kann. Bleistift hilft.</span></li>
    <li><b>5</b><span>Jedes Rätsel hat genau eine Lösung, die ohne Raten herauskommt. Die Lösungen stehen am Ende des Buchs.</span></li></ul>
    <h3 style="margin-top:6mm">Objekte</h3><div class="bkLegend">${objs.map(([k,o])=>`<span>${cosmodokuSvg(k)}${o.name} ${o.block?'✕':'✓'}</span>`).join('')}</div>
    <h3 style="margin-top:6mm">Inhalt</h3><ul class="bkToc">${COSMODOKU_PLACES.map(p=>`<li><span>${p.name} · ${p.base}</span><span>${p.rule}</span></li>`).join('')}<li><span>Lösungen</span><span></span></li></ul>`,'Regeln');
  /* Kapitel und Aufträge */
  const sol=[];
  COSMODOKU_PLACES.forEach((p,pi)=>{
    page('bkChapter',`<span class="bkDisp" style="color:#8a96a5">Kapitel ${pi+1}</span><h1>${p.name}</h1><h3>${p.base}</h3><img src="${scene(p.id)}"><p class="bkStory">${p.intro}</p><div class="bkRule">${p.ruleText.startsWith(p.rule)?p.ruleText.replace(p.rule+':','<b>'+p.rule+':</b>'):`<b>${p.rule}:</b> ${p.ruleText}`}</div>`,p.name);
    p.missions.forEach((m,mi)=>{const def=Object.assign({},m.def,{id:m.id,theme:m.def.theme||'mars'}),P=cosmodokuPrep(def),C=cosmodokuCheck(def),say=Object.assign({},COSMODOKU_GOALS[def.goal||'sauerstoff'],m.say||{});
      const crewRows=Math.ceil(P.crew.length/6),clueRows=Math.ceil(P.clues.length/2),storyLines=Math.ceil(m.story.length/118);
      const big=[176,Math.min(def.decks?110:150,262-14-storyLines*5.6-clueRows*6-crewRows*11.5-40)];
      const clues=P.clues.map((cl,i)=>{const need=def.fog&&i>=def.fog?i-def.fog+1:0;return`<li>${cosmodokuBookClue(P,cl)}${need?` <small>(Eisnebel: erst lesen, wenn ${need} ${need>1?'Personen stehen':'Person steht'})</small>`:''}</li>`}).join('');
      page('',`<div class="bkHead"><h2>${p.name} ${mi+1} · ${cosmodokuBookEsc(m.title)}</h2><span class="bkStars">☆☆☆</span></div>
        <p class="bkStory">${m.story}</p><div class="bkBoard">${cosmodokuBookBoard(def,big[0],big[1])}</div><ol class="bkClues">${clues}</ol>
        <div class="bkCrew">${P.crew.map(id=>`<span>${cosmodokuFace(id)}<span><b>${id}</b><br>${cosmodokuCrewBy[id].role}</span></span>`).join('')}</div>
        <div class="bkAsk"><span><b>${def.two?say.ask2||say.ask:say.ask}</b><br><small>Zielzeit ${Math.floor(def.par/60)}:${String(def.par%60).padStart(2,'0')} Minuten</small></span><span>Antwort:<span class="bkLine"></span></span></div>`,`${p.name} ${mi+1}`);
      sol.push({p,mi,m,def,C})})});
  /* Lösungen, vier je Seite */
  for(let i=0;i<sol.length;i+=4){page('',`<div class="bkHead"><h2>Lösungen</h2><span>Erst nachsehen, wenn du fertig bist</span></div><div class="bkSol">${sol.slice(i,i+4).map(x=>`<div><h3>${x.p.name} ${x.mi+1} · ${cosmodokuBookEsc(x.m.title)}</h3>${cosmodokuBookBoard(x.def,80,x.def.decks?95:70,x.C.solution)}<p>${x.m.epilog}</p></div>`).join('')}</div>`,'Lösungen')}
  page('bkDark',`<div style="margin-top:60mm"><h2 style="color:#ffc857;font-size:20pt">Hier ist jemand.</h2><p class="bkStory" style="margin-top:6mm;color:#e9e1cf">${COSMODOKU_PLACES[COSMODOKU_PLACES.length-1].outro}</p>
    <p style="color:#8a96a5;margin-top:20mm">Cosmodoku ist ein Spiel aus dem Pixaku-Spielepaket. Jedes Rätsel wurde vom Bordcomputer auf eine eindeutige Lösung geprüft und von einem KI-Spieler auf seine Zielzeit hin gelöst.</p></div>`);
  return h}
function cosmodokuBookRender(){document.body.className='cosmodokuBook';const st=document.createElement('style');st.textContent=COSMODOKU_BOOK_CSS;document.head.appendChild(st);
  document.body.innerHTML=cosmodokuBookHtml();window.scrollTo(0,0);return document.querySelectorAll('.bkPage').length}
