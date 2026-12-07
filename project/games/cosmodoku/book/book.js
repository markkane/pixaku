/* ================= Cosmodoku: die Kampagne als Rätselbuch =================
   Läuft in der gebauten App (dist/index.html) und ersetzt die Seite durch ein Buch im Format A4 aus Doppelseiten:
   Umschlag, Willkommen und Regeln, die Crew, je Ort eine Kapiteldoppelseite und je Auftrag eine Doppelseite
   (links Logbuch und Crew mit ihren Aussagen, rechts Stationsplan, Notizraster und Bericht), am Ende die Auflösungen.
   Die Seitenzahl ist durch vier teilbar, damit das Buch auch als Heft gedruckt werden kann.
   Aufruf über tools/cosmodoku-book.py, das die Schriften einsetzt und das PDF druckt. */
const COSMODOKU_BOOK_ACCENT={mars:'#c8673f',mond:'#5f6680',orbit:'#3d4ba0',guertel:'#8a6a45',europa:'#2f86ad',saturn:'#7a5fb0'};
const COSMODOKU_BOOK_CSS=`
@page{size:A4;margin:0}
html,body.cosmodokuBook{background:#fff!important;color:#17222c!important;height:auto!important;overflow:visible!important;margin:0;padding:0!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.cosmodokuBook *{box-sizing:border-box}
.cosmodokuBook .bkPage{--ac:#c8673f;--pg:#f3f5f7;--ln:rgba(23,34,44,.26);width:210mm;height:297mm;position:relative;page-break-after:always;overflow:hidden;display:flex;flex-direction:column;
  background:var(--pg) radial-gradient(rgba(23,40,60,.10) .3mm,transparent .36mm) 0 0/5mm 5mm;font:400 9.6pt/1.45 'Figtree',sans-serif;color:#17222c}
.cosmodokuBook .bkV{padding:12mm 18mm 11mm 14mm}.cosmodokuBook .bkR{padding:12mm 14mm 11mm 18mm}
.cosmodokuBook .bkDark{--pg:#0b1322;--ln:rgba(220,230,255,.24);background:#0b1322;color:#e9e4d8}
.cosmodokuBook .bkStars{position:absolute;inset:0;background-size:100% 100%;image-rendering:pixelated;opacity:.9;z-index:0}
.cosmodokuBook .bkPage>*:not(.bkStars){position:relative;z-index:1}
.cosmodokuBook h1,.cosmodokuBook h2,.cosmodokuBook h3{font-family:'Oxanium',sans-serif;font-weight:700;margin:0;letter-spacing:.01em;line-height:1.08}
.cosmodokuBook p{margin:0 0 2.2mm}
.cosmodokuBook .bkMono{font:500 6.4pt/1.3 'IBM Plex Mono',monospace;letter-spacing:.14em;text-transform:uppercase}
.cosmodokuBook .bkHd{display:flex;justify-content:space-between;align-items:center;padding-bottom:1.6mm;margin-bottom:5mm;border-bottom:.25mm solid var(--ln);color:#6a7785;position:relative;flex:none}
.cosmodokuBook .bkDark .bkHd{color:#8f9bb0}
.cosmodokuBook .bkHd::after{content:"";position:absolute;bottom:-.45mm;width:16mm;height:.7mm;background:var(--ac)}
.cosmodokuBook .bkV .bkHd::after{left:0}.cosmodokuBook .bkR .bkHd::after{right:0}
.cosmodokuBook .bkFt{margin-top:auto;padding-top:3mm;display:flex;align-items:baseline;gap:3mm;color:#6a7785;flex:none}
.cosmodokuBook .bkR .bkFt{flex-direction:row-reverse}
.cosmodokuBook .bkFt b{font:700 12pt/1 'Oxanium',sans-serif;color:#17222c}.cosmodokuBook .bkDark .bkFt b{color:#e9e4d8}
.cosmodokuBook .bkFt i{flex:1;height:.25mm;background:var(--ln);align-self:center}
/* Paneele mit abgeschrägter Ecke und Eckmarke */
.cosmodokuBook .bkP{position:relative;background:#fff;border:.25mm solid var(--ln);padding:0 4mm 3.6mm;margin-bottom:4.5mm}
.cosmodokuBook .bkDark .bkP{background:rgba(255,255,255,.035)}
.cosmodokuBook .bkP::before{content:"";position:absolute;top:-.3mm;right:-.3mm;width:4.6mm;height:4.6mm;background:linear-gradient(225deg,var(--pg) 0 calc(50% - .15mm),var(--ln) calc(50% - .15mm) calc(50% + .15mm),transparent calc(50% + .15mm))}
.cosmodokuBook .bkP::after{content:"";position:absolute;left:-1mm;bottom:-1mm;width:3.2mm;height:3.2mm;border-left:.55mm solid var(--ac);border-bottom:.55mm solid var(--ac)}
.cosmodokuBook .bkPH{display:flex;justify-content:space-between;align-items:center;margin:0 -4mm 3mm;padding:1.7mm 6mm 1.5mm 4mm;border-bottom:.25mm solid var(--ln);color:#4d5b69}
.cosmodokuBook .bkDark .bkPH{color:#9aa6ba}
.cosmodokuBook .bkPH span:first-child{display:flex;align-items:center;gap:1.8mm}
.cosmodokuBook .bkPH span:first-child::before{content:"";width:1.7mm;height:1.7mm;background:var(--ac)}
.cosmodokuBook .bkKick{color:var(--ac);margin-bottom:1.8mm;font-weight:600}
.cosmodokuBook .bkTitle{font-size:22pt;margin-bottom:3.5mm}
.cosmodokuBook .bkChips{display:flex;flex-wrap:wrap;gap:1.6mm;margin-bottom:4.5mm}
.cosmodokuBook .bkChips span{border:.25mm solid var(--ln);background:#fff;padding:1.1mm 2.2mm;color:#3c4957}
.cosmodokuBook .bkChips span b{color:#17222c;font-weight:600}
.cosmodokuBook .bkStory{font-size:10.2pt;line-height:1.55;margin:0}
/* Crew mit Aussagen */
.cosmodokuBook .bkCrew{display:grid;gap:3.4mm 3.2mm;align-items:start;flex:1;align-content:space-evenly}
.cosmodokuBook .bkBig .bkSay{font-size:9.2pt}.cosmodokuBook .bkBig .bkName{font-size:12pt}.cosmodokuBook .bkBig .bkRole{font-size:6.4pt}
.cosmodokuBook .bkCard{display:flex;flex-direction:column;gap:1.4mm;min-width:0}
.cosmodokuBook .bkWho{display:flex;flex-direction:column;align-items:center;text-align:center;gap:.8mm}
.cosmodokuBook .bkSide .bkWho{flex-direction:row;text-align:left;gap:2mm}
.cosmodokuBook .bkPor{width:var(--ps);height:var(--ps);flex:none;padding:.8mm;background:#fff;border:.25mm solid #17222c;box-shadow:.7mm .7mm 0 rgba(23,34,44,.18)}
.cosmodokuBook .bkPor div{width:100%;height:100%;display:grid;place-items:end center;overflow:hidden}
.cosmodokuBook .bkPor svg{width:96%;height:96%;display:block}
.cosmodokuBook .bkName{font:700 10.5pt/1.1 'Oxanium',sans-serif}
.cosmodokuBook .bkRole{color:#6a7785;font-size:5.8pt}
.cosmodokuBook .bkSay{position:relative;background:#f1f4f7;border-left:.7mm solid var(--c);padding:1.2mm 2mm 1.3mm 2.2mm;font-size:8.4pt;line-height:1.38}
.cosmodokuBook .bkSay em{font:600 6pt/1 'IBM Plex Mono',monospace;font-style:normal;color:var(--ac);margin-right:1.3mm;letter-spacing:.06em}
.cosmodokuBook .bkSay small{display:block;margin-top:.8mm;font:500 5.6pt/1.2 'IBM Plex Mono',monospace;letter-spacing:.1em;text-transform:uppercase;color:#2f86ad}
.cosmodokuBook .bkRef svg{width:1.25em;height:1.25em;vertical-align:-.3em;margin-right:.3mm}
.cosmodokuBook .bkRef i{display:inline-block;width:.8em;height:.8em;border:.25mm solid #44515c;margin-right:.6mm;vertical-align:-.06em}
/* Plan und Bericht */
.cosmodokuBook .bkBoardP{display:flex;flex-direction:column}
.cosmodokuBook .bkBoard{display:flex;justify-content:center;padding:1mm 0}
.cosmodokuBook .bkBoard svg{display:block}
.cosmodokuBook .bkRow{display:flex;gap:4.5mm;align-items:stretch}
.cosmodokuBook .bkRow>.bkP{margin-bottom:0}
.cosmodokuBook .bkRules{margin:0;padding:0;list-style:none;font-size:8.3pt;line-height:1.4}
.cosmodokuBook .bkRules li{display:flex;gap:2mm;margin-bottom:1.6mm}
.cosmodokuBook .bkRules li::before{content:"";flex:none;width:1.3mm;height:1.3mm;margin-top:1.3mm;background:var(--ac);transform:rotate(45deg)}
.cosmodokuBook .bkAsk{font:700 11.5pt/1.25 'Oxanium',sans-serif;margin-bottom:5mm}
.cosmodokuBook .bkLine{border-bottom:.3mm solid #17222c;height:7mm;margin-bottom:3mm}
.cosmodokuBook .bkFields{display:flex;justify-content:space-between;align-items:flex-end;color:#4d5b69}
.cosmodokuBook .bkFields span{display:flex;flex-direction:column;gap:1.2mm}
.cosmodokuBook .bkFields b{font:600 10pt 'IBM Plex Mono',monospace;color:#17222c;letter-spacing:.04em}
.cosmodokuBook .bkStarBox{display:flex;flex-direction:row!important;gap:1.4mm}
.cosmodokuBook .bkStarBox svg{width:6.5mm;height:6.5mm}
/* Kapitel */
.cosmodokuBook .bkHuge{font:700 46pt/0.95 'Oxanium',sans-serif;letter-spacing:.01em}
.cosmodokuBook .bkNum{font:700 13pt/1 'IBM Plex Mono',monospace;color:var(--ac);letter-spacing:.12em}
.cosmodokuBook .bkScreen{position:relative;border:.3mm solid rgba(220,230,255,.35);padding:2.5mm;margin:6mm 0 5mm}
.cosmodokuBook .bkScreen img{width:100%;display:block;image-rendering:pixelated}
.cosmodokuBook .bkScreen i{position:absolute;width:5mm;height:5mm;border:0 solid var(--ac)}
.cosmodokuBook .bkScreen i:nth-child(1){left:-1.2mm;top:-1.2mm;border-left-width:.7mm;border-top-width:.7mm}.cosmodokuBook .bkScreen i:nth-child(2){right:-1.2mm;top:-1.2mm;border-right-width:.7mm;border-top-width:.7mm}
.cosmodokuBook .bkScreen i:nth-child(3){left:-1.2mm;bottom:-1.2mm;border-left-width:.7mm;border-bottom-width:.7mm}.cosmodokuBook .bkScreen i:nth-child(4){right:-1.2mm;bottom:-1.2mm;border-right-width:.7mm;border-bottom-width:.7mm}
.cosmodokuBook .bkData{display:grid;grid-template-columns:repeat(4,1fr);gap:3mm;border-top:.25mm solid var(--ln);padding-top:3mm}
.cosmodokuBook .bkData span{display:flex;flex-direction:column;gap:1mm;color:#8f9bb0}
.cosmodokuBook .bkData b{font:600 11pt/1.1 'Oxanium',sans-serif;color:#e9e4d8;letter-spacing:0;text-transform:none}
.cosmodokuBook .bkRoute{margin-top:auto}
.cosmodokuBook .bkTiles{display:flex;gap:2mm;flex:none}
.cosmodokuBook .bkTiles img{width:15mm;height:15mm;display:block;border:.25mm solid var(--ln)}
.cosmodokuBook .bkNew{display:grid;grid-template-columns:1fr 1fr;gap:3.2mm 4mm}
.cosmodokuBook .bkNew>div{display:flex;gap:2.6mm;align-items:flex-start;font-size:8.2pt;line-height:1.36}
.cosmodokuBook .bkNew .bkName{font-size:10pt}
/* Regeln und Inhalt */
.cosmodokuBook .bkSteps{display:grid;gap:2.6mm;margin:0;padding:0;list-style:none}
.cosmodokuBook .bkSteps li{display:flex;gap:3mm;align-items:flex-start}
.cosmodokuBook .bkSteps li>b{flex:none;width:7mm;height:7mm;display:grid;place-items:center;border:.3mm solid var(--ac);color:var(--ac);font:700 9pt 'Oxanium',sans-serif}
.cosmodokuBook .bkLegend{display:grid;grid-template-columns:repeat(3,1fr);gap:2.2mm 3mm;font-size:8.4pt}
.cosmodokuBook .bkLegend span{display:flex;align-items:center;gap:2mm}
.cosmodokuBook .bkLegend svg{width:8mm;height:8mm;flex:none;background:#f1f4f7;border:.25mm solid var(--ln);padding:.6mm}
.cosmodokuBook .bkLegend small{display:block;color:#6a7785}
.cosmodokuBook .bkToc{list-style:none;margin:0;padding:0}
.cosmodokuBook .bkToc li{display:flex;align-items:baseline;gap:2mm;padding:3.4mm 0;border-bottom:.25mm dashed var(--ln)}
.cosmodokuBook .bkToc li b{font:700 12pt 'Oxanium',sans-serif;min-width:30mm}
.cosmodokuBook .bkToc li span{flex:1;color:#4d5b69}
.cosmodokuBook .bkTocS li{padding:1.5mm 0;font-size:8.6pt}.cosmodokuBook .bkTocS li b{font-size:10pt}
.cosmodokuBook .bkToc li em{font:600 10pt 'IBM Plex Mono',monospace;font-style:normal}
.cosmodokuBook .bkRoster{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;gap:4.5mm;flex:1;margin-bottom:2mm}
.cosmodokuBook .bkRoster .bkP{margin:0;display:flex;gap:3.4mm;padding-top:3.4mm}
.cosmodokuBook .bkRoster p{font-size:9.6pt;line-height:1.45;margin:2mm 0 0}.cosmodokuBook .bkRoster .bkName{font-size:14pt}.cosmodokuBook .bkRoster .bkRole{font-size:6.4pt;margin-top:1mm}
/* Auflösungen */
.cosmodokuBook .bkSols{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(3,1fr);gap:4.5mm;flex:1;min-height:0}
.cosmodokuBook .bkSols .bkP{margin:0;overflow:hidden;font-size:7.5pt;line-height:1.38}
.cosmodokuBook .bkSols .bkBoard{float:left;margin:0 3mm 1mm 0;padding:0}
.cosmodokuBook .bkSols .bkAns{font-weight:700;color:var(--ac);margin-bottom:1.2mm}
`;
const cosmodokuBookEsc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const cosmodokuBookTime=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
const cosmodokuBookPad=n=>String(n).padStart(2,'0');
/* Hinweistext mit Objektbild und Modulfarbe, Namen fett */
function cosmodokuBookClue(P,cl){const nm=x=>`<b>${x}</b>`,t=cosmodokuClueText(P,cl,nm),q=cl.a&&cl.a[1];
  const mark=(name,pre)=>t.includes(name)?t.replace(name,`<span class="bkRef">${pre}${name}</span>`):t;
  if(!cl.t&&(cl.k==='next'||cl.k==='on'))return mark(COSMODOKU_OBJS[q].name,cosmodokuSvg(q));
  if(!cl.t&&(cl.k==='in'||cl.k==='notin'))return mark(COSMODOKU_MODS[P.mods[q]].name,`<i style="background:${COSMODOKU_MODS[P.mods[q]].col}"></i>`);return t}
/* Über wen spricht ein Hinweis: die erste Person darin */
function cosmodokuBookOwner(P,cl){if(cl.t){const m=cl.t.match(/\{(\w+)\}/);if(m&&P.crew.includes(m[1]))return m[1]}return cl.a&&P.crew.includes(cl.a[0])?cl.a[0]:P.crew[0]}
/* Stationsplan als SVG, 10 Einheiten je Feld. mode: plan (Kacheln, Objekte, Raumschilder), blank (Notizraster) oder solved (Lösung mit Marken) */
function cosmodokuBookBoard(def,maxW,maxH,mode,solution){const P=cosmodokuPrep(def),N=P.N,W=P.W,decks=W/N,tk=COSMODOKU_TILES[def.theme]?def.theme:'mars',T=COSMODOKU_TILES[tk];
  const small=mode!=='plan',top=decks>1?(small?9:12):(small?6:8),left=small?6:8,gapD=small?8:12,dw=left+N*10,bw=decks*dw+(decks-1)*gapD+3,bh=top+N*10+(mode==='plan'?5:3),scale=Math.min(maxW/bw,maxH/bh);
  const uid='b'+Math.random().toString(36).slice(2,8),who={};if(solution)for(const[id,c]of Object.entries(solution))who[c]=id;
  let s=`<svg viewBox="0 0 ${bw} ${bh}" width="${(bw*scale).toFixed(1)}mm" height="${(bh*scale).toFixed(1)}mm" xmlns="http://www.w3.org/2000/svg"><defs>
    <pattern id="${uid}h" width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width=".75" height="2.6" fill="rgba(20,28,64,.32)"/></pattern>
    <pattern id="${uid}o" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width=".5" height="3" fill="rgba(23,34,44,.18)"/></pattern></defs>`;
  let pills='';const fsC=small?2.6:3.1;
  for(let d=0;d<decks;d++){const ox=d*(dw+gapD),X0=ox+left;
    if(decks>1)s+=`<text x="${X0}" y="${small?3.2:4.2}" font-size="${small?2.6:3.2}" font-family="IBM Plex Mono,monospace" font-weight="600" letter-spacing=".5" fill="#17222c">${COSMODOKU_DECKS[d].toUpperCase()}</text>`;
    for(let x=0;x<N;x++)s+=`<text x="${X0+x*10+5}" y="${top-1.5}" font-size="${fsC}" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-weight="500" fill="#6a7785">${cosmodokuCols[x]}</text>`;
    for(let y=0;y<N;y++)s+=`<text x="${X0-1.8}" y="${top+y*10+6.1}" font-size="${fsC}" text-anchor="end" font-family="IBM Plex Mono,monospace" font-weight="500" fill="#6a7785">${y+1}</text>`;
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const c=y*W+d*N+x,m=P.map[y][d*N+x],out=m==='#',X=X0+x*10,Y=top+y*10,o=P.objAt[c];
      if(mode==='blank'){s+=`<rect x="${X}" y="${Y}" width="10" height="10" fill="${out?'#e6eaee':'#fff'}"/>`+(out?`<rect x="${X}" y="${Y}" width="10" height="10" fill="url(#${uid}o)"/>`:'');continue}
      s+=out?`<image href="${cosmodokuTileUrl(tk,'out',cosmodokuTileVar(x,y))}" x="${X}" y="${Y}" width="10.05" height="10.05"/>`
        :`<rect x="${X}" y="${Y}" width="10.05" height="10.05" fill="${COSMODOKU_MODS[P.mods[m]].col}"/><image href="${cosmodokuTileUrl(tk,'floor')}" x="${X}" y="${Y}" width="10" height="10"/>`;
      if(P.shadeOf[c])s+=`<rect x="${X}" y="${Y}" width="10" height="10" fill="url(#${uid}h)"/>`;
      if(o){const fade=mode==='solved'?.35:1;s+=`<svg x="${X+1.4}" y="${Y+1.4}" width="7.2" height="7.2" viewBox="0 0 24 24" opacity="${fade}">${cosmodokuArt[o]}</svg>`;
        if(COSMODOKU_OBJS[o].block&&mode==='plan')s+=`<circle cx="${X+8.5}" cy="${Y+8.5}" r="1.1" fill="#fff" stroke="#b8392b" stroke-width=".3"/><path d="M${X+8.05} ${Y+8.05}l.9 .9m0-.9l-.9 .9" stroke="#b8392b" stroke-width=".4" stroke-linecap="round"/>`}
      if(mode==='solved'&&who[c]){const id=who[c];s+=`<circle cx="${X+5}" cy="${Y+5}" r="3.7" fill="${cosmodokuCrewBy[id].col}" stroke="#fff" stroke-width=".7"/><text x="${X+5}" y="${Y+6.45}" font-size="4.1" text-anchor="middle" fill="#fff" font-family="Oxanium,sans-serif" font-weight="700">${id[0]}</text>`}}
    /* feine Linien zwischen Feldern, kräftige Wände zwischen Räumen */
    const wall=mode==='blank'?'#17222c':T.wall,thin=mode==='blank'?'rgba(23,34,44,.28)':'rgba(16,34,44,.2)';let walls='';
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=X0+x*10,Y=top+y*10,m=P.map[y][d*N+x];
      if(x<N-1){const m2=P.map[y][d*N+x+1];if(m2!==m&&!(m==='#'&&m2==='#'))walls+=`M${X+10} ${Y}v10`;else s+=`<path d="M${X+10} ${Y}v10" stroke="${thin}" stroke-width=".22"/>`}
      if(y<N-1){const m2=P.map[y+1][d*N+x];if(m2!==m&&!(m==='#'&&m2==='#'))walls+=`M${X} ${Y+10}h10`;else s+=`<path d="M${X} ${Y+10}h10" stroke="${thin}" stroke-width=".22"/>`}}
    s+=`<path d="${walls}" stroke="${wall}" stroke-width="${mode==='blank'?.75:1.05}" stroke-linecap="square" fill="none"/><rect x="${X0}" y="${top}" width="${N*10}" height="${N*10}" rx=".6" fill="none" stroke="${wall}" stroke-width="${mode==='blank'?1:1.5}"/>`;
    /* Raumschilder: auf der unteren Kante der breitesten Reihe des Raums, wie Türschilder */
    if(mode==='plan'){const seen=new Set(),fs=N>=8?1.9:2.15;
      for(let y=N-1;y>=0;y--)for(let x=0;x<N;x++){const m=P.map[y][d*N+x];if(m==='#'||seen.has(m))continue;seen.add(m);
        let best=null;for(let yy=N-1;yy>=0&&!best;yy--){for(let xx=0;xx<N;xx++){if(P.map[yy][d*N+xx]!==m)continue;let r=1;while(xx+r<N&&P.map[yy][d*N+xx+r]===m)r++;if(!best||r>best.r)best={x:xx,y:yy,r};xx+=r-1}}
        const nm=COSMODOKU_MODS[P.mods[m]].name.toUpperCase(),w=nm.length*fs*.74+2.4,cx=Math.max(X0+w/2+.6,Math.min(X0+N*10-w/2-.6,X0+best.x*10+best.r*5)),cy=top+best.y*10+10;
        pills+=`<rect x="${(cx-w/2).toFixed(2)}" y="${(cy-fs*.78).toFixed(2)}" width="${w.toFixed(2)}" height="${(fs*1.56).toFixed(2)}" rx="${(fs*.78).toFixed(2)}" fill="#fff" stroke="${T.wall}" stroke-width=".3"/><text x="${cx.toFixed(2)}" y="${(cy+fs*.36).toFixed(2)}" font-size="${fs}" text-anchor="middle" font-family="Oxanium,sans-serif" font-weight="600" letter-spacing=".1" fill="#17222c">${nm}</text>`}}}
  return s+pills+'</svg>'}
function cosmodokuBookImg(paint){const cv=document.createElement('canvas');paint(cv);return cv.toDataURL('image/png')}
/* Sternenhimmel für dunkle Seiten, mit festem Zufall */
function cosmodokuBookSky(seed){return cosmodokuBookImg(cv=>{cv.width=210;cv.height=297;const x=cv.getContext('2d');let r=seed;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
  for(let i=0;i<190;i++){const v=rnd();x.fillStyle=v>.94?'#ffc857':v>.8?'#9fb8ff':'#e9e1cf';x.globalAlpha=.2+rnd()*.7;x.fillRect(Math.floor(rnd()*210),Math.floor(rnd()*297),1,1)}})}
const cosmodokuBookStar=`<svg viewBox="0 0 24 24"><path d="M12 2.8l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 17l-5.8 3.3 1.4-6.4-4.9-4.4 6.5-.7z" fill="none" stroke="#17222c" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
/* Flugroute der Ares, der aktuelle Ort hervorgehoben */
function cosmodokuBookRoute(cur){const P=COSMODOKU_PLACES,w=170,step=w/(P.length-1);let s=`<svg viewBox="-8 -6 ${w+16} 24" width="100%" xmlns="http://www.w3.org/2000/svg"><path d="M0 4H${w}" stroke="rgba(220,230,255,.35)" stroke-width=".5" stroke-dasharray="1.5 1.5"/>`;
  P.forEach((p,i)=>{const x=i*step,on=i===cur,done=i<cur;s+=`<circle cx="${x}" cy="4" r="${on?3:1.8}" fill="${on?COSMODOKU_BOOK_ACCENT[p.id]:done?'#9aa6ba':'#0b1322'}" stroke="${on?'#fff':'#9aa6ba'}" stroke-width=".5"/>`+
    `<text x="${x}" y="14" font-size="3.4" text-anchor="middle" font-family="IBM Plex Mono,monospace" letter-spacing=".4" fill="${on?'#e9e4d8':'#7d889c'}">${p.name.toUpperCase()}</text>`});return s+'</svg>'}
/* Wer in welchem Kapitel neu an Bord kommt */
function cosmodokuBookNewcomers(){const seen=new Set();return COSMODOKU_PLACES.map(p=>{const n=[];for(const m of p.missions)for(const id of m.def.crew)if(!seen.has(id)){seen.add(id);n.push(id)}return n})}
const cosmodokuBookPor=(id,ps)=>`<div class="bkPor" style="--ps:${ps}mm"><div style="background:${cosmodokuCrewBy[id].col}2e">${cosmodokuFace(id)}</div></div>`;
/* Das ganze Buch als HTML */
function cosmodokuBookHtml(){const pages=[];let n=0;const ac=pid=>COSMODOKU_BOOK_ACCENT[pid]||'#c8673f';
  const page=o=>{n++;const v=n%2===0,cls=['bkPage',v?'bkV':'bkR'];if(o.dark)cls.push('bkDark');
    const hd=o.hd?`<div class="bkHd bkMono"><span>${v?o.hd[0]:o.hd[1]}</span><span>${v?o.hd[1]:o.hd[0]}</span></div>`:'';
    const ft=o.ft?`<div class="bkFt bkMono"><b>${cosmodokuBookPad(n)}</b><span>${o.ft}</span><i></i></div>`:'';
    pages.push(`<section class="${cls.join(' ')}" style="--ac:${o.ac||'#c8673f'}${o.style||''}">${o.dark?`<div class="bkStars" style="background-image:url(${cosmodokuBookSky(n*977+13)})"></div>`:''}${hd}${o.body}${ft}</section>`)};
  const panel=(head,body,cls,right,style)=>`<div class="bkP ${cls||''}"${style?` style="${style}"`:''}><div class="bkPH bkMono"><span>${head}</span><span>${right||''}</span></div>${body}</div>`;
  const newc=cosmodokuBookNewcomers(),firstAt={};newc.forEach((l,i)=>l.forEach(id=>firstAt[id]=i));
  const chapStart=i=>6+i*14,solStart=6+COSMODOKU_PLACES.length*14;
  /* 1 Umschlag */
  page({dark:true,style:';padding:0',body:`<div style="position:absolute;inset:8mm;border:.3mm solid rgba(220,230,255,.25)"></div>
    <div style="padding:26mm 20mm 0"><div class="bkMono" style="color:#ffc857;font-size:8pt;margin-bottom:5mm">Ein Rätselbuch aus der Missionskontrolle</div>
      <h1 style="font-size:60pt;letter-spacing:.06em;color:#f3ecdd">COSMODOKU</h1><h2 style="font-size:17pt;font-weight:500;margin-top:4mm;color:#ffc857">Die lange Reise der Ares</h2></div>
    <div class="bkScreen" style="margin:18mm 14mm 0;--ac:#ffc857"><i></i><i></i><i></i><i></i><img src="${cosmodokuBookImg(cv=>cosmodokuScene(cv,'saturn'))}"></div>
    <div style="padding:10mm 20mm 0;max-width:165mm;font-size:11pt;line-height:1.55;color:#cfd6e2">Sechs Orte, sechzehn Leute an Bord und ein leises Piepen, alle elf Minuten. Die Bewegungsmelder wissen, wo jemand stand, aber nicht, wer. Das findest du heraus.</div>
    <div class="bkMono" style="position:absolute;left:20mm;right:20mm;bottom:18mm;display:flex;justify-content:space-between;color:#8f9bb0;font-size:7pt"><span>36 Aufträge</span><span>6 Orte</span><span>16 Crewmitglieder</span><span>1 Bleistift</span></div>`});
  /* 2 Willkommen und Regeln */
  page({hd:['Cosmodoku','Missionskontrolle'],ft:'Willkommen',body:`<div class="bkKick bkMono">Willkommen an Bord</div><h1 class="bkTitle" style="font-size:26pt">Du sitzt in der Missionskontrolle.</h1>
    <p class="bkStory" style="margin-bottom:5mm;font-size:10.4pt">Die Ares fliegt zum Saturn, um an der Ringkante eine Messung zu machen, für die man sechzehn Fachleute braucht. Unterwegs sammelt sie die Crew ein, und unterwegs passiert eine Menge. Jedes Mal, wenn etwas schiefgeht oder jemand etwas heimlich erledigt hat, schicken dir die Stationen ihre Sensordaten. Die Bewegungsmelder haben gespeichert, auf welchen Feldern in diesem Moment jemand stand, aber keine Namen. Mit den Aussagen der Crew findest du heraus, wer wo war, und am Ende beantwortest du die Frage des Auftrags.</p>
    ${panel('So löst du einen Auftrag',`<ol class="bkSteps" style="font-size:9.4pt;gap:2.4mm">
      <li><b>1</b><span>In jeder Zeile und in jeder Spalte steht genau eine Person. Gibt es zwei Decks, gilt das auf jedem Deck. Am Saturn ist die Crew vollzählig: Dort stehen zwei Personen in jeder Zeile und Spalte, und sie berühren sich nicht, auch nicht schräg.</span></li>
      <li><b>2</b><span>Auf den Außenflächen steht niemand. Objekte mit <b style="color:#b8392b">✕</b> sperren ihr Feld, auf allen anderen Objekten kann jemand stehen, sitzen oder liegen.</span></li>
      <li><b>3</b><span>„Neben“ heißt waagerecht oder senkrecht angrenzend, „schräg neben“ diagonal. „Nördlich“ heißt weiter oben, „westlich“ weiter links. Ein Modul ist ein Raum mit dickem Rand.</span></li>
      <li><b>4</b><span>Lies alle Aussagen und trag Personen mit ihrem Anfangsbuchstaben ins Notizraster ein. Streich Felder, auf denen niemand stehen kann.</span></li>
      <li><b>5</b><span>Jeder Auftrag hat genau eine Lösung, und sie lässt sich ohne Raten finden. Die Auflösungen stehen ab Seite ${solStart}.</span></li></ol>`,'','Grundregeln')}
    ${panel('Bordhandbuch',`<ul class="bkRules" style="font-size:8.8pt"><li><span><b>Zielzeit:</b> Der Bordcomputer hat jeden Auftrag von einem gewissenhaften Testspieler lösen lassen. Schaffst du ihn schneller, verdienst du dir den dritten Stern.</span></li>
      <li><span><b>Sterne:</b> einer fürs Lösen, einer ohne falschen Verdacht, einer für die Zielzeit. Ausmalen ist ausdrücklich erlaubt.</span></li>
      <li><span><b>Hilfe:</b> Hängst du fest, such die Person mit den meisten Aussagen. Oft verrät sie den ersten Raum.</span></li></ul>`,'','Für Fortgeschrittene')}
    ${(()=>{const T=Object.assign({},COSMODOKU_TUT,{theme:'mars'}),TP=cosmodokuPrep(T);return panel('Probeauftrag · Erster Dienst',`<div style="display:flex;gap:5mm;align-items:flex-start"><div class="bkBoard" style="flex:none">${cosmodokuBookBoard(T,58,58,'plan')}</div>
      <div style="flex:1"><p style="font-size:9pt">${T.story}</p>${TP.clues.map((cl,i)=>`<div class="bkSay" style="--c:${cosmodokuCrewBy[cl.a[0]].col};margin-bottom:1.4mm"><em>${cosmodokuBookPad(i+1)}</em>${cosmodokuBookClue(TP,cl)}</div>`).join('')}
      <p style="font-size:8.6pt;margin-top:2mm">Atlas steht in keiner Aussage. Wo bleibt für ihn noch Platz?</p><div class="bkMono" style="transform:rotate(180deg);text-align:right;color:#6a7785;margin-top:2mm">Auflösung: Atlas war allein in der Werkstatt.</div></div></div>`,'','Zum Warmwerden')})()}`});
  /* 3 Objekte, Außenflächen, Inhalt */
  page({hd:['Cosmodoku','Bordhandbuch'],ft:'Legende',body:`
    ${panel('Objekte an Bord',`<div class="bkLegend">${Object.entries(COSMODOKU_OBJS).map(([k,o])=>`<span>${cosmodokuSvg(k)}<span>${o.name}<small>${o.block?'✕ sperrt das Feld':'begehbar'}</small></span></span>`).join('')}</div>`,'',`${Object.keys(COSMODOKU_OBJS).length} Typen`)}
    ${panel('Außenflächen',`<div class="bkLegend">${COSMODOKU_PLACES.map(p=>{const tk=COSMODOKU_TILES[p.id]?p.id:'mars';return`<span><img src="${cosmodokuTileUrl(tk,'out',0)}" style="width:8mm;height:8mm;border:.25mm solid var(--ln)"><span>${COSMODOKU_THEMES[tk].outName}<small>${p.name}</small></span></span>`}).join('')}</div>`,'','Dort steht niemand')}
    ${panel('Inhalt',`<ul class="bkToc"><li><b>Die Crew</b><span>Sechzehn Leute und ihre Eigenheiten</span><em>04</em></li>${COSMODOKU_PLACES.map((p,i)=>`<li><b>${p.name}</b><span>${p.base} · ${p.rule}</span><em>${cosmodokuBookPad(chapStart(i))}</em></li>`).join('')}<li><b>Auflösungen</b><span>Erst nachsehen, wenn du fertig bist</span><em>${solStart}</em></li></ul>`,'','Kurs der Ares')}`});
  /* 4 und 5 Die Crew */
  const all=newc.flat();
  for(let h=0;h<2;h++)page({hd:['Cosmodoku','Crew-Manifest'],ft:'Die Crew',body:`${h?'':`<div class="bkKick bkMono">Crew-Manifest der Ares</div><h1 class="bkTitle" style="font-size:26pt">Die Crew</h1>`}
    <div class="bkRoster">${all.slice(h*8,h*8+8).map(id=>{const c=cosmodokuCrewBy[id];return`<div class="bkP">${cosmodokuBookPor(id,26)}<div><div class="bkName">${id}</div><div class="bkRole bkMono">${c.role} · an Bord ab ${COSMODOKU_PLACES[firstAt[id]].name}</div><p>${c.quirk}.</p></div></div>`}).join('')}</div>`});
  /* Kapitel und Aufträge */
  const sols=[];
  COSMODOKU_PLACES.forEach((p,pi)=>{const A=ac(p.id),tk=COSMODOKU_TILES[p.id]?p.id:'mars',crewAll=new Set(p.missions.flatMap(m=>m.def.crew));
    page({dark:true,ac:A,hd:['Cosmodoku',`Kapitel ${cosmodokuBookPad(pi+1)}`],ft:p.name,body:`<div class="bkNum">KAPITEL ${cosmodokuBookPad(pi+1)}</div><div class="bkHuge" style="margin-top:3mm">${p.name}</div>
      <div style="font:500 15pt 'Oxanium',sans-serif;color:${A};margin-top:2mm;filter:brightness(1.4)">${p.base}</div>
      <div class="bkScreen"><i></i><i></i><i></i><i></i><img src="${cosmodokuBookImg(cv=>cosmodokuScene(cv,p.id))}"></div>
      <div class="bkData bkMono"><span>Station<b>${p.base}</b></span><span>Aufträge<b>${p.missions.length}</b></span><span>Crew an Bord<b>${crewAll.size}</b></span><span>Bordregel<b>${p.rule}</b></span></div>
      <div class="bkRoute"><div class="bkMono" style="color:#8f9bb0;margin-bottom:2mm">Flugroute der Ares</div>${cosmodokuBookRoute(pi)}</div>`});
    page({ac:A,hd:['Cosmodoku',`${p.name} · ${p.base}`],ft:'Einsatzbriefing',body:`<div class="bkKick bkMono">Einsatzbriefing · Kapitel ${cosmodokuBookPad(pi+1)}</div><h1 class="bkTitle">Ankunft: ${p.base}</h1>
      ${panel('Lagebericht',`<p class="bkStory" style="font-size:10.6pt">${p.intro}</p>`,'',p.name)}
      ${panel(`Bordregel · ${p.rule}`,`<div style="display:flex;gap:4mm;align-items:flex-start"><div class="bkTiles">${[0,1,2].map(v=>`<img src="${cosmodokuTileUrl(tk,'out',v)}">`).join('')}</div><p style="margin:0;font-size:9pt">${p.ruleText}</p></div>`,'','Gilt in diesem Kapitel')}
      ${newc[pi].length?panel('Neu an Bord',`<div class="bkNew">${newc[pi].map(id=>`<div>${cosmodokuBookPor(id,13)}<div><div class="bkName">${id}</div><div class="bkRole bkMono">${cosmodokuCrewBy[id].role}</div><div style="margin-top:.8mm">${cosmodokuCrewBy[id].quirk}.</div></div></div>`).join('')}</div>`,'',`${newc[pi].length} ${newc[pi].length>1?'Personen':'Person'}`):''}
      ${panel('Aufträge in diesem Kapitel',`<ul class="bkToc bkTocS">${p.missions.map((m,mi)=>`<li><b style="min-width:9mm;color:${A}">${cosmodokuBookPad(mi+1)}</b><span><span style="color:#17222c;font-weight:600">${cosmodokuBookEsc(m.title)}</span> · ${cosmodokuSize(m.def)} · ${cosmodokuDiffName[m.def.diff]||'Leicht'} · Zielzeit ${cosmodokuBookTime(m.def.par)}</span><em>${cosmodokuBookPad(chapStart(pi)+2+mi*2)}</em></li>`).join('')}</ul>`,'','Missionsplan')}`});
    p.missions.forEach((m,mi)=>{const def=Object.assign({},m.def,{id:m.id,theme:m.def.theme||'mars'}),P=cosmodokuPrep(def),C=cosmodokuCheck(def),ask=cosmodokuGoalText(def,'ask');
      const k=P.crew.length,cols=k<=6?3:k<=8?4:k<=12?3:4,side=k>8,ps=k<=6?27:k<=8?21:k<=12?12:10.5,own={};P.crew.forEach(id=>own[id]=[]);
      P.clues.forEach((cl,i)=>own[cosmodokuBookOwner(P,cl)].push(i));
      const say=i=>{const need=def.fog&&i>=def.fog?i-def.fog+1:0;return`<div class="bkSay" style="--c:${cosmodokuCrewBy[cosmodokuBookOwner(P,P.clues[i])].col}"><em>${cosmodokuBookPad(i+1)}</em>${cosmodokuBookClue(P,P.clues[i])}${need?`<small>Eisnebel · lesbar, wenn ${need} ${need>1?'Personen stehen':'Person steht'}</small>`:''}</div>`};
      const cards=P.crew.map(id=>`<div class="bkCard${side?' bkSide':''}"><div class="bkWho">${cosmodokuBookPor(id,ps)}<div><div class="bkName">${id}</div><div class="bkRole bkMono">${cosmodokuCrewBy[id].role}</div></div></div>${own[id].map(say).join('')}</div>`).join('');
      const tag=`${p.name} ${mi+1}`,lbl=`Auftrag ${cosmodokuBookPad(mi+1)} / ${cosmodokuBookPad(p.missions.length)}`;
      page({ac:A,hd:['Cosmodoku · Missionslog',`${p.name} · ${p.base}`],ft:tag,body:`<div class="bkKick bkMono">${lbl} · ${p.base}</div><h1 class="bkTitle">${cosmodokuBookEsc(m.title)}</h1>
        <div class="bkChips bkMono"><span>Plan <b>${cosmodokuSize(def)}</b></span><span>Crew <b>${k}</b></span><span>Aussagen <b>${P.clues.length}</b></span><span>Stufe <b>${cosmodokuDiffName[def.diff]||'Leicht'}</b></span><span>Zielzeit <b>${cosmodokuBookTime(def.par)}</b></span></div>
        ${panel('Logbuch',`<p class="bkStory">${m.story}</p>`,'',`Eintrag ${p.id.slice(0,3).toUpperCase()}-${cosmodokuBookPad(mi+1)}`)}
        ${panel('Crew-Manifest · Aussagen',`<div class="bkCrew${k<=8?' bkBig':''}" style="grid-template-columns:repeat(${cols},1fr)">${cards}</div>`,'',`${k} Personen`,'flex:1;display:flex;flex-direction:column;margin-bottom:0')}`});
      const rule=def.cap===2?'Zwei Personen pro Zeile und Spalte. Sie berühren sich nicht, auch nicht schräg.':def.decks?'Auf jedem Deck eine Person pro Zeile und Spalte.':'Eine Person pro Zeile und Spalte.';
      const fogRule=def.fog?`<li><span>Eisnebel: Zu Beginn sind ${def.fog} Aussagen lesbar. Jede gesetzte Person schaltet die nächste frei.</span></li>`:'';
      const bh=def.decks?92:def.N>=9?138:132,notes=def.decks?[150,58]:[86,92];
      const report=panel('Bericht an Quast',`<div class="bkAsk">${ask}</div><div class="bkLine"></div><div class="bkFields bkMono"><span>Zielzeit<b>${cosmodokuBookTime(def.par)}</b></span><span>Deine Zeit<b>__:__</b></span><span>Sterne<span class="bkStarBox">${cosmodokuBookStar.repeat(3)}</span></span></div>`,'','Antwort');
      const rules=panel('Bordregeln',`<ul class="bkRules"><li><span>${rule}</span></li><li><span>${COSMODOKU_THEMES[tk].outName}: Dort stand niemand.</span></li><li><span>Objekte mit ✕ sperren ihr Feld.</span></li>${fogRule}${def.shade?'<li><span>Schraffiert: Funkschatten, dort gab es keinen Funkkontakt.</span></li>':''}</ul>`,'',p.rule);
      const notesP=panel('Notizraster',`<div class="bkBoard" style="flex:1;align-items:center">${cosmodokuBookBoard(def,notes[0],notes[1],'blank')}</div>`,'','Bleistift','display:flex;flex-direction:column');
      page({ac:A,hd:['Cosmodoku · Missionslog',`${p.name} · ${p.base}`],ft:tag,body:`${panel(`Stationsplan · ${p.base}`,`<div class="bkBoard">${cosmodokuBookBoard(def,170,bh,'plan')}</div>`,'bkBoardP',`Sensordaten ${tag}`)}
        ${def.decks?`${notesP}<div class="bkRow">${rules}${report}</div>`:`<div class="bkRow" style="flex:1;min-height:0;margin-bottom:4.5mm">${notesP}<div style="flex:1;display:flex;flex-direction:column;gap:4.5mm">${rules}${report}</div></div>`}`});
      sols.push({p,mi,m,def,C,A})})});
  /* Auflösungen, sechs je Seite */
  for(let i=0;i<sols.length;i+=6)page({hd:['Cosmodoku','Auflösungen'],ft:'Auflösungen',body:`${i?'':'<div class="bkKick bkMono">Erst nachsehen, wenn du fertig bist</div><h1 class="bkTitle">Auflösungen</h1>'}<div class="bkSols">${sols.slice(i,i+6).map(x=>{
    const did=cosmodokuGoalText(x.def,'did'),cul=x.C.culprits.join(' und ');
    return`<div class="bkP" style="--ac:${x.A}"><div class="bkPH bkMono"><span>${x.p.name} ${x.mi+1}</span><span>${cosmodokuBookEsc(x.m.title)}</span></div><div class="bkBoard">${cosmodokuBookBoard(x.def,40,x.def.decks?30:40,'solved',x.C.solution)}</div><div class="bkAns">${cul} ${did}.</div>${x.m.epilog}</div>`}).join('')}</div>`});
  /* Rückseite, davor Notizseiten, bis die Seitenzahl durch vier teilbar ist */
  const last=COSMODOKU_PLACES[COSMODOKU_PLACES.length-1];
  while((n+1)%4)page({hd:['Cosmodoku','Notizen'],ft:'Notizen',body:panel('Notizen','','','Missionskontrolle','flex:1')});
  page({dark:true,ac:'#ffc857',body:`<div style="margin-top:50mm;max-width:150mm"><div class="bkMono" style="color:#ffc857;margin-bottom:4mm">Letzter Logbucheintrag</div><h1 style="font-size:28pt;color:#f3ecdd">Hier ist jemand.</h1>
    <p class="bkStory" style="margin-top:6mm;color:#cfd6e2">${last.outro}</p></div>
    <div style="margin-top:auto;max-width:150mm;color:#8f9bb0;font-size:8.6pt">Cosmodoku gehört zum Pixaku-Spielepaket. Jeder Auftrag in diesem Buch wurde vom Bordcomputer auf genau eine Lösung geprüft und von einem KI-Spieler bis zum Ende gelöst, daher stammen die Zielzeiten.</div>`});
  return pages.join('')}
function cosmodokuBookRender(){document.body.className='cosmodokuBook';const st=document.createElement('style');st.textContent=COSMODOKU_BOOK_CSS;document.head.appendChild(st);
  document.body.innerHTML=cosmodokuBookHtml();window.scrollTo(0,0);return document.querySelectorAll('.bkPage').length}
