/* ================= Cosmodoku: die Kampagne als Rätselbuch =================
   Läuft in der gebauten App (dist/index.html) und ersetzt die Seite durch ein Buch im Format A4 aus Doppelseiten:
   Umschlag, Willkommen und Regeln, die Crew, je Ort eine Kapiteldoppelseite und je Auftrag eine Doppelseite
   (links Logbuch und Crew mit ihren Aussagen, rechts Stationsplan, Notizraster und Bericht), am Ende die Auflösungen.
   Die Seitenzahl ist durch vier teilbar, damit das Buch auch als Heft gedruckt werden kann.
   Aufruf über tools/cosmodoku-book.py, das die Schriften einsetzt und das PDF druckt. */
const COSMODOKU_BOOK_ACCENT={mars:'#c8673f',mond:'#5f6680',orbit:'#3d4ba0',guertel:'#8a6a45',europa:'#2f86ad',saturn:'#7a5fb0',rueckreise:'#3f9a5c'};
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
.cosmodokuBook .bkChips span b{color:#17222c;font-weight:600}.cosmodokuBook .bkChips span.bkSpec{border-color:var(--ac);color:var(--ac);font-weight:700;letter-spacing:.06em;text-transform:uppercase;background:#fff}
.cosmodokuBook .bkVerw{margin-top:2.4mm;font-size:6.2pt;letter-spacing:.06em;color:#6a7785}
.cosmodokuBook .bkNeu{display:flex;gap:2.4mm;align-items:baseline;margin-top:2.2mm;padding:1.6mm 2.4mm;border-left:.8mm solid var(--ac);background:#f6f7f9;font-size:8.4pt;line-height:1.38}.cosmodokuBook .bkNeu b{flex:none;font-size:6.4pt;letter-spacing:.12em;color:var(--ac)}
.cosmodokuBook .bkStory{font-size:10.2pt;line-height:1.55;margin:0}
/* Crew mit Aussagen */
.cosmodokuBook .bkCrew{display:grid;gap:3.4mm 3.2mm;align-items:start;flex:1;align-content:space-evenly}
.cosmodokuBook .bkBig .bkSay{font-size:9.2pt}.cosmodokuBook .bkBig .bkName{font-size:12pt}.cosmodokuBook .bkBig .bkRole{font-size:6.4pt}
.cosmodokuBook .bkCard{display:flex;flex-direction:column;gap:1.4mm;min-width:0}.cosmodokuBook .bkSilent{font:italic 400 7.6pt/1.35 'Figtree',sans-serif;color:#5d6b79;padding-left:.6mm}
.cosmodokuBook .bkWho{display:flex;flex-direction:column;align-items:center;text-align:center;gap:.8mm}
.cosmodokuBook .bkSide .bkWho{flex-direction:row;text-align:left;gap:2mm}
.cosmodokuBook .bkPor{width:var(--ps);height:var(--ps);flex:none;padding:.8mm;background:#fff;border:.25mm solid #17222c;box-shadow:.7mm .7mm 0 rgba(23,34,44,.18)}
.cosmodokuBook .bkPor div{width:100%;height:100%;overflow:hidden}
.cosmodokuBook .bkPor svg{width:100%;height:100%;display:block}
.cosmodokuBook .bkName{font:700 10.5pt/1.1 'Oxanium',sans-serif}
.cosmodokuBook .bkRole{color:#6a7785;font-size:5.8pt}
.cosmodokuBook .bkFogL{margin:3mm -4mm 0;padding:0 4mm;border-top:.3mm dashed #8f9bb0}.cosmodokuBook .bkFogL .bkPH{margin-bottom:1.5mm;border-bottom:0}
.cosmodokuBook .bkFogL.bkTight .bkFogR small{margin:.5mm 0 .2mm;font-size:6pt}.cosmodokuBook .bkFogL.bkTight .bkSay{padding:.5mm 1.6mm .6mm 1.8mm;font-size:7.6pt;line-height:1.25}.cosmodokuBook .bkFogL.bkTight .bkPH{margin-bottom:.6mm}
.cosmodokuBook .bkFogR small{display:block;font:500 6.6pt/1.3 'IBM Plex Mono',monospace;color:#4d5b69;margin:1.6mm 0 .7mm;padding-left:.4mm}.cosmodokuBook .bkFogR small::before{content:'▸ ';color:var(--ac)}
.cosmodokuBook .bkCutBox{position:relative;border:.35mm dashed #4d5b69;padding:2.5mm;margin:4.5mm 0}.cosmodokuBook .bkCutBox>.bkMono{position:absolute;top:-2.2mm;left:6mm;background:#fff;padding:0 1.5mm;font-size:6.4pt;color:#4d5b69}
.cosmodokuBook .bkIce{position:absolute;inset:0;width:100%;height:100%}.cosmodokuBook .bkCover>h2,.cosmodokuBook .bkCover>p{position:relative}
.cosmodokuBook .bkCover{position:relative;overflow:hidden;height:66mm;background:#24384c;color:#e6ebf1;display:flex;flex-direction:column;justify-content:space-between;padding:5mm 7mm}
.cosmodokuBook .bkCover h2{font-size:15pt;letter-spacing:.08em;color:#ffc857}.cosmodokuBook .bkCover p{font-size:8.6pt;line-height:1.45;margin:0;max-width:150mm}
.cosmodokuBook .bkSay{position:relative;background:#f1f4f7;border-left:.7mm solid var(--c);padding:1.2mm 2mm 1.3mm 2.2mm;font-size:8.4pt;line-height:1.38}
.cosmodokuBook .bkSay em{font:600 6pt/1 'IBM Plex Mono',monospace;font-style:normal;color:var(--ac);margin-right:1.3mm;letter-spacing:.06em}
.cosmodokuBook .bkSay small{display:block;margin-top:.8mm;font:500 5.6pt/1.2 'IBM Plex Mono',monospace;letter-spacing:.1em;text-transform:uppercase;color:#2f86ad}
.cosmodokuBook .bkRef svg{width:1.55em;height:1.55em;vertical-align:-.42em;margin-right:.4mm}
.cosmodokuBook .bkRef i{display:inline-block;width:.95em;height:.95em;border:.25mm solid #44515c;margin-right:.6mm;vertical-align:-.06em}
/* Aussagen in Spalten: oben links beginnen, jede Person mit ihren Aussagen zusammen, dann die nächste; cosmodokuBookFit wählt 2 bis 4 Spalten */
.cosmodokuBook .bkFill{flex:1;min-height:0;overflow:hidden;background:#fff;border-top:.3mm dashed #c9d0d8;margin-top:1mm;padding-top:1.6mm;color:#8994a0;font-size:6pt}.cosmodokuBook .bkFill i{display:block;height:7mm;border-bottom:.2mm solid #d6dce2;box-sizing:border-box}
.cosmodokuBook .bkCols{flex:1;min-height:0;column-count:2;column-gap:5mm;column-fill:balance;overflow:hidden}
.cosmodokuBook .bkCols .bkCard{break-inside:avoid;display:flex;flex-direction:column;gap:1.2mm;margin-bottom:3.4mm}
.cosmodokuBook .bkCols .bkWho{flex-direction:row;align-items:center;text-align:left;gap:2.2mm}
/* Druckfassung split */
.cosmodokuBook .bkText .bkCard{gap:1.2mm}.cosmodokuBook .bkText{align-content:start;gap:4mm 3.2mm}
.cosmodokuBook .bkFigs{display:flex;flex-wrap:wrap;gap:2mm 3.2mm}
.cosmodokuBook .bkFigs>div{display:flex;flex-direction:column;align-items:center;gap:.8mm;font:700 7.4pt/1 'Oxanium',sans-serif;min-width:13mm}
.cosmodokuBook .bkLeg{display:grid;gap:2mm;font-size:8pt}
.cosmodokuBook .bkLeg>span{display:flex;align-items:center;gap:2mm}
.cosmodokuBook .bkLeg svg{flex:none;border:.25mm solid var(--ln)}
/* Plan und Bericht */
.cosmodokuBook .bkBoardP{display:flex;flex-direction:column}
.cosmodokuBook .bkBoard{display:flex;justify-content:center;padding:1mm 0}
.cosmodokuBook .bkBoard svg{display:block}
.cosmodokuBook .bkRow{display:flex;gap:4.5mm;align-items:stretch}
.cosmodokuBook .bkRow>.bkP{margin-bottom:0}.cosmodokuBook .bkRowEnd>div>.bkP{margin-bottom:0}.cosmodokuBook .bkRowEnd>div>.bkP:last-child{flex:1}
.cosmodokuBook .bkRules{margin:0;padding:0;list-style:none;font-size:8.3pt;line-height:1.4}
.cosmodokuBook .bkRules li{display:flex;gap:2mm;margin-bottom:1.6mm}
.cosmodokuBook .bkRules li::before{content:"";flex:none;width:1.3mm;height:1.3mm;margin-top:1.3mm;background:var(--ac);transform:rotate(45deg)}
.cosmodokuBook .bkAsk{font:700 11.5pt/1.25 'Oxanium',sans-serif;margin-bottom:5mm}
.cosmodokuBook .bkLine{border-bottom:.3mm solid #17222c;height:7mm;margin-bottom:3mm}
.cosmodokuBook .bkWord{display:flex;align-items:center;gap:2.5mm;margin:-1mm 0 3.2mm;color:#4d5b69}
.cosmodokuBook .bkWord>span{white-space:nowrap}
.cosmodokuBook .bkWord div{flex:1;display:flex;gap:.7mm;min-width:0}
.cosmodokuBook .bkWord i{flex:0 1 5.2mm;height:6mm;border:.25mm solid #17222c;border-radius:.6mm;background:#fff;min-width:0}
.cosmodokuBook .bkSols .bkWordA{font-size:6.6pt;color:#4d5b69;margin:-.6mm 0 1.2mm;letter-spacing:.06em}
.cosmodokuBook .bkFields{display:flex;flex-wrap:wrap;gap:2mm 3mm;justify-content:space-between;align-items:flex-end;color:#4d5b69;white-space:nowrap}
.cosmodokuBook .bkFields span{display:flex;flex-direction:column;gap:1.2mm}
.cosmodokuBook .bkFields b{font:600 10pt 'IBM Plex Mono',monospace;color:#17222c;letter-spacing:.04em}
.cosmodokuBook .bkStarBox{display:flex;flex-direction:row!important;gap:1.4mm}
.cosmodokuBook .bkStarBox svg{width:6.5mm;height:6.5mm}
/* Kapitel */
.cosmodokuBook .bkHuge{font:700 46pt/0.95 'Oxanium',sans-serif;letter-spacing:.01em}
.cosmodokuBook .bkChapHead{display:flex;justify-content:space-between;align-items:center;gap:6mm}
.cosmodokuBook .bkBadge{flex:none;width:32mm;height:32mm}
.cosmodokuBook .bkNum{font:700 13pt/1 'IBM Plex Mono',monospace;color:var(--ac);letter-spacing:.12em;text-transform:uppercase}
.cosmodokuBook .bkScreen{position:relative;border:.3mm solid rgba(220,230,255,.35);padding:2.5mm;margin:6mm 0 5mm}
.cosmodokuBook .bkScreen img{width:100%;display:block}
.cosmodokuBook .bkScreen i{position:absolute;width:5mm;height:5mm;border:0 solid var(--ac)}
.cosmodokuBook .bkScreen i:nth-child(1){left:-1.2mm;top:-1.2mm;border-left-width:.7mm;border-top-width:.7mm}.cosmodokuBook .bkScreen i:nth-child(2){right:-1.2mm;top:-1.2mm;border-right-width:.7mm;border-top-width:.7mm}
.cosmodokuBook .bkScreen i:nth-child(3){left:-1.2mm;bottom:-1.2mm;border-left-width:.7mm;border-bottom-width:.7mm}.cosmodokuBook .bkScreen i:nth-child(4){right:-1.2mm;bottom:-1.2mm;border-right-width:.7mm;border-bottom-width:.7mm}
.cosmodokuBook .bkLv{display:inline-flex;gap:.7mm;vertical-align:middle;margin-right:.6mm}.cosmodokuBook .bkLv i{width:1.9mm;height:1.9mm;border-radius:50%;border:.3mm solid currentColor;box-sizing:border-box}.cosmodokuBook .bkLv i.on{background:currentColor}.cosmodokuBook .bkLv i.half{background:#8f9bb0;border-color:#8f9bb0}
.cosmodokuBook .bkData{display:grid;grid-template-columns:repeat(5,1fr);gap:3mm;border-top:.25mm solid var(--ln);padding-top:3mm}
.cosmodokuBook .bkData span{display:flex;flex-direction:column;gap:1mm;color:#8f9bb0}.cosmodokuBook .bkData .bkLv{display:inline-flex;flex-direction:row;gap:.9mm;color:inherit;margin-top:1.4mm}
.cosmodokuBook .bkData b{font:600 11pt/1.1 'Oxanium',sans-serif;color:#e9e4d8;letter-spacing:0;text-transform:none}
.cosmodokuBook .bkRoute{margin-top:auto}
.cosmodokuBook .bkTiles{display:flex;gap:2mm;flex:none}
.cosmodokuBook .bkTiles img{width:15mm;height:15mm;display:block;border:.25mm solid var(--ln)}
.cosmodokuBook .bkNew{display:grid;grid-template-columns:1fr 1fr;gap:2.4mm 4mm}
.cosmodokuBook .bkNew>div{display:flex;gap:2.6mm;align-items:flex-start;font-size:7.9pt;line-height:1.32}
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
.cosmodokuBook .bkToc li{display:flex;align-items:baseline;gap:2mm;padding:2.1mm 0;border-bottom:.25mm dashed var(--ln)}
.cosmodokuBook .bkToc li b{font:700 12pt 'Oxanium',sans-serif;min-width:30mm}
.cosmodokuBook .bkToc li span{flex:1;color:#4d5b69}
.cosmodokuBook .bkTocS li{padding:1.1mm 0;font-size:8.6pt}.cosmodokuBook .bkTocS li b{font-size:10pt}
.cosmodokuBook .bkToc li em{font:600 10pt 'IBM Plex Mono',monospace;font-style:normal}
.cosmodokuBook .bkRoster{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;gap:4.5mm;flex:1;margin-bottom:2mm}
.cosmodokuBook .bkRoster .bkP{margin:0;display:flex;gap:3.4mm;padding-top:3.4mm}
.cosmodokuBook .bkRoster p{font-size:9.6pt;line-height:1.45;margin:2mm 0 0}.cosmodokuBook .bkRoster .bkName{font-size:14pt}.cosmodokuBook .bkRoster .bkRole{font-size:6.4pt;margin-top:1mm}
/* Auflösungen */
.cosmodokuBook .bkSols{display:grid;grid-template-columns:1fr 1fr 1fr;grid-template-rows:repeat(3,1fr);gap:4mm;flex:1;min-height:0}
.cosmodokuBook .bkReps{columns:2;column-gap:7mm;flex:1;min-height:0;column-fill:auto}.cosmodokuBook .bkRep{break-inside:avoid;margin-bottom:3.6mm;border-left:.7mm solid var(--ac);padding-left:2.6mm}
.cosmodokuBook .bkRep .bkMono{font-size:6.6pt;color:#4d5b69;margin-bottom:.8mm;letter-spacing:.05em}.cosmodokuBook .bkRep .bkMono b{color:var(--ac)}.cosmodokuBook .bkReps{font-size:8.6pt}.cosmodokuBook .bkRep p{margin:0;font-size:1em;line-height:1.42}
.cosmodokuBook .bkSols .bkP{margin:0;overflow:hidden;font-size:7.5pt;line-height:1.38}
.cosmodokuBook .bkSols .bkBoard{display:flex;justify-content:center;margin:0 0 1.6mm;padding:0}
.cosmodokuBook .bkSols .bkAns{font-weight:700;color:var(--ac);margin-bottom:1.2mm}
`;
const cosmodokuBookT=(k,v)=>cosmodokuT('buch.'+k,v),cosmodokuBookH=(k,v)=>cosmodokuTH('buch.'+k,v);
const cosmodokuBookEsc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const cosmodokuBookTime=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
const cosmodokuBookPad=n=>String(n).padStart(2,'0');
/* Hinweistext mit Objektbild und Modulfarbe, Namen fett */
function cosmodokuBookClue(P,cl){const nm=x=>`<b>${I18n.esc(cosmodokuName(x))}</b>`,t=cosmodokuClueText(P,cl,nm,P.liar?'karte':undefined),q=cl.a&&cl.a[1];
  const mark=(name,pre)=>t.includes(name)?t.replace(name,`<span class="bkRef">${pre}${name}</span>`):t;
  if(!cl.own&&(cl.k==='next'||cl.k==='on'))return mark(COSMODOKU_OBJS[q].name,cosmodokuSvg(q,true));
  if(!cl.own&&(cl.k==='in'||cl.k==='notin'))return mark(COSMODOKU_MODS[P.mods[q]].name,`<i style="background:${COSMODOKU_MODS[P.mods[q]].col}"></i>`);return t}
/* Über wen spricht ein Hinweis: die erste Person darin */
function cosmodokuBookOwner(P,cl){if(cl.own){const r=I18n.parts(cl.own).find(x=>x.ref&&cosmodokuRefCrew(x.ref));if(r)return cosmodokuRefCrew(r.ref)}const sp=cl.by||(cl.a&&cl.a[0]);return P.crew.includes(sp)?sp:P.crew[0]}
/* Stationsplan als SVG, 10 Einheiten je Feld. mode: plan (Kacheln, Objekte, Raumschilder), blank (Notizraster) oder solved (Lösung mit Marken) */
function cosmodokuBookBoard(def,maxW,maxH,mode,solution,mono){const P=cosmodokuPrep(def),N=P.N,W=P.W,decks=W/N,tk=COSMODOKU_TILES[def.theme]?def.theme:'mars',T=COSMODOKU_TILES[tk];
  const small=mode!=='plan',top=decks>1?(small?9:12):(small?6:8),left=small?6:8,gapD=small?8:12,dw=left+N*10,bw=decks*dw+(decks-1)*gapD+3,bh=top+N*10+(mode==='plan'?5:3),scale=Math.min(maxW/bw,maxH/bh);
  const uid='b'+Math.random().toString(36).slice(2,8),who={};if(solution)for(const[id,c]of Object.entries(solution))who[c]=id;
  let s=`<svg viewBox="0 0 ${bw} ${bh}" width="${(bw*scale).toFixed(1)}mm" height="${(bh*scale).toFixed(1)}mm" xmlns="http://www.w3.org/2000/svg"><defs>
    <pattern id="${uid}h" width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width=".95" height="2.6" fill="rgba(26,30,78,.44)"/></pattern>
    <pattern id="${uid}d" width="2" height="2" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".28" fill="rgba(26,30,78,.45)"/></pattern>
    <pattern id="${uid}o" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width=".5" height="3" fill="rgba(23,34,44,.18)"/></pattern></defs>`;
  let pills='';const fsC=small?2.6:3.1,placed=[];
  for(let d=0;d<decks;d++){const ox=d*(dw+gapD),X0=ox+left;
    if(decks>1)s+=`<text x="${X0}" y="${small?3.2:4.2}" font-size="${small?2.6:3.2}" font-family="IBM Plex Mono,monospace" font-weight="600" letter-spacing=".5" fill="#17222c">${COSMODOKU_DECKS[d].toUpperCase()}</text>`;
    for(let x=0;x<N;x++)s+=`<text x="${X0+x*10+5}" y="${top-1.5}" font-size="${fsC}" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-weight="500" fill="#6a7785">${cosmodokuCols[x]}</text>`;
    for(let y=0;y<N;y++)s+=`<text x="${X0-1.8}" y="${top+y*10+6.1}" font-size="${fsC}" text-anchor="end" font-family="IBM Plex Mono,monospace" font-weight="500" fill="#6a7785">${y+1}</text>`;
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const c=y*W+d*N+x,m=P.map[y][d*N+x],out=m==='#',X=X0+x*10,Y=top+y*10,o=P.objAt[c];
      if(mode==='blank'){s+=`<rect x="${X}" y="${Y}" width="10" height="10" fill="${out?'#e6eaee':'#fff'}"/>`+(out?`<rect x="${X}" y="${Y}" width="10" height="10" fill="url(#${uid}o)"/>`:'')+(!out&&P.shadeOf[c]?`<rect x="${X}" y="${Y}" width="10" height="10" fill="url(#${uid}d)"/>`:'');continue}
      /* mono: ohne Kachelbilder, damit eine Schwarz-Weiß-Seite rein grau bleibt */
      if(mono)s+=out?`<rect x="${X}" y="${Y}" width="10.05" height="10.05" fill="#d4d8dc"/><rect x="${X}" y="${Y}" width="10" height="10" fill="url(#${uid}o)"/>`:`<rect x="${X}" y="${Y}" width="10.05" height="10.05" fill="${P.mods[m]==='garten'?'#dfe8d6':COSMODOKU_MODS[P.mods[m]].col}"/>`;
      else s+=out?`<image href="${cosmodokuTileUrl(tk,'out',cosmodokuTileVar(x,y))}" x="${X}" y="${Y}" width="10.05" height="10.05"/>`
        :P.mods[m]==='garten'?`<image href="${cosmodokuTileUrl('erde','out',cosmodokuTileVar(x,y))}" x="${X}" y="${Y}" width="10.05" height="10.05"/>`
        :`<rect x="${X}" y="${Y}" width="10.05" height="10.05" fill="${COSMODOKU_MODS[P.mods[m]].col}"/><image href="${cosmodokuTileUrl(tk,'floor')}" x="${X}" y="${Y}" width="10" height="10"/>`;
      if(P.tracks&&P.tracks.includes(c))s+=`<svg x="${X+1.2}" y="${Y+1.2}" width="7.6" height="7.6" viewBox="0 0 24 24">${cosmodokuArt.spur}</svg>`;
      if(P.shadeOf[c])s+=`<rect x="${X}" y="${Y}" width="10" height="10" fill="url(#${uid}h)"/>`;
      if(o){const fade=mode==='solved'?.35:1,lt=mode==='plan'&&def.letters?1.1:0;s+=(typeof cosmodokuObjSvg==='function'&&cosmodokuObjSvg(o,true,` x="${X+1.4+lt}" y="${Y+1.4+lt/3}" width="${7.2-lt}" height="${7.2-lt}" opacity="${fade}"`))||`<svg x="${X+1.4+lt}" y="${Y+1.4+lt/3}" width="${7.2-lt}" height="${7.2-lt}" viewBox="0 0 24 24" opacity="${fade}">${cosmodokuArt[o]}</svg>`;
        if(COSMODOKU_OBJS[o].block&&mode==='plan')s+=`<circle cx="${X+8.1}" cy="${Y+8.1}" r="1.1" fill="#fff" stroke="#b8392b" stroke-width=".3"/><path d="M${X+7.65} ${Y+7.65}l.9 .9m0-.9l-.9 .9" stroke="#b8392b" stroke-width=".4" stroke-linecap="round"/>`}
      /* Hilfsbuchstabe links in der Mitte des Feldes, wo weder Raumschild noch ✕ liegen */
      if(mode==='plan'&&def.letters&&def.letters[c])s+=`<text x="${X+1}" y="${Y+5.75}" font-size="2.1" font-family="IBM Plex Mono,monospace" font-weight="600" fill="#33414e" stroke="#fff" stroke-width=".55" stroke-opacity=".85" paint-order="stroke">${def.letters[c]}</text>`;
      if(mode==='solved'&&who[c]){const id=who[c];s+=`<circle cx="${X+5}" cy="${Y+5}" r="3.7" fill="${cosmodokuCrewBy[id].col}" stroke="#fff" stroke-width=".7"/><text x="${X+5}" y="${Y+6.45}" font-size="4.1" text-anchor="middle" fill="#fff" font-family="Oxanium,sans-serif" font-weight="700">${I18n.esc(cosmodokuName(id)[0])}</text>`}}
    /* feine Linien zwischen Feldern, kräftige Wände zwischen Räumen */
    const wall=mode==='blank'?'#17222c':T.wall,thin=mode==='blank'?'rgba(23,34,44,.28)':'rgba(16,34,44,.2)';let walls='';
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=X0+x*10,Y=top+y*10,m=P.map[y][d*N+x];
      if(x<N-1){const m2=P.map[y][d*N+x+1];if(m2!==m&&!(m==='#'&&m2==='#'))walls+=`M${X+10} ${Y}v10`;else s+=`<path d="M${X+10} ${Y}v10" stroke="${thin}" stroke-width=".22"/>`}
      if(y<N-1){const m2=P.map[y+1][d*N+x];if(m2!==m&&!(m==='#'&&m2==='#'))walls+=`M${X} ${Y+10}h10`;else s+=`<path d="M${X} ${Y+10}h10" stroke="${thin}" stroke-width=".22"/>`}}
    s+=`<path d="${walls}" stroke="${wall}" stroke-width="${mode==='blank'?.75:1.05}" stroke-linecap="square" fill="none"/><rect x="${X0}" y="${top}" width="${N*10}" height="${N*10}" rx=".6" fill="none" stroke="${wall}" stroke-width="${mode==='blank'?1:1.5}"/>`;
    /* Raumschilder liegen im eigenen Raum, unten in einer Reihe seiner Felder (oder hochkant am rechten Rand einer Spalte), damit klar ist, zu welchem Raum sie gehören.
       Bevorzugt werden Felder ohne Objekt, Spur oder ✕; reicht der Platz nicht, wird die Schrift kleiner. Schilder berühren einander nicht. */
    if(mode==='plan'){const fs0=N>=8?1.9:2.15,M=(xx,yy)=>P.map[yy][d*N+xx],busy=[];
      for(let y=0;y<N;y++)for(let x=0;x<N;x++){const c=y*W+d*N+x,X=X0+x*10,Y=top+y*10;if(P.objAt[c]||(P.tracks&&P.tracks.includes(c)))busy.push({x:X+1.3,y:Y+1.3,w:7.4,h:7.4})}
      const area=(a,list,g)=>list.reduce((t,b)=>t+Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)+g)*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)+g),0);
      const size=m=>{let c=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(M(x,y)===m)c++;return c};
      const rooms=[...new Set(P.map.flatMap(r=>[...r.slice(d*N,d*N+N)]))].filter(m=>m!=='#').sort((a,b)=>COSMODOKU_MODS[P.mods[b]].name.length*2-size(b)-(COSMODOKU_MODS[P.mods[a]].name.length*2-size(a)));
      for(const m of rooms){const nm=COSMODOKU_MODS[P.mods[m]].name.toUpperCase();let best=null;
        for(const f of[fs0,fs0*.88,fs0*.77,fs0*.67,fs0*.58]){const w=nm.length*f*.74+2.4,h=f*1.56;let here=null;
          for(const rot of[0,1])for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(M(x,y)!==m)continue;
            /* Läufe: waagerecht ab dem linken Ende einer Reihe, hochkant ab dem oberen Ende einer Spalte */
            if(!rot&&x>0&&M(x-1,y)===m||rot&&y>0&&M(x,y-1)===m)continue;let r=1;while(rot?y+r<N&&M(x,y+r)===m:x+r<N&&M(x+r,y)===m)r++;
            const lo=(rot?top+y*10:X0+x*10)+.6,hi=(rot?top+(y+r)*10:X0+(x+r)*10)-.6;if(hi-lo<w)continue;
            for(let t=lo+w/2;t<=hi-w/2+.01;t+=1.25){const c=rot?{x:X0+x*10+10-h-.7,y:t-w/2,w:h,h:w,cx:X0+x*10+10-h/2-.7,cy:t}:{x:t-w/2,y:top+y*10+10-h-.7,w,h,cx:t,cy:top+y*10+10-h/2-.7};
              const lab=area(c,placed,.6),obj=area(c,busy,0),pen=lab*100+obj*.6+(1-f/fs0)*60+rot*4+Math.abs(t-(lo+hi)/2)*.01;
              if(!here||pen<here.pen)here=Object.assign(c,{pen,lab,obj,rot,f,tw:w,th:h})}}
          if(here&&(!best||here.pen<best.pen))best=here}
        /* Notfall: kein Lauf im Raum ist lang genug, dann kleinste Schrift mitten auf dem Raum */
        if(!best){const cs=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(M(x,y)===m)cs.push([x,y]);const[x,y]=cs[Math.floor(cs.length/2)],f=fs0*.58,w=nm.length*f*.74+2.4,h=f*1.56;
          best={x:X0+x*10+5-w/2,y:top+y*10+10-h-.7,w,h,tw:w,th:h,cx:X0+x*10+5,cy:top+y*10+10-h/2-.7,f,rot:0}}
        placed.push({x:best.x,y:best.y,w:best.w,h:best.h});const f=best.f,pw=best.tw,ph=best.th;
        pills+=`<g${best.rot?` transform="rotate(-90 ${best.cx.toFixed(2)} ${best.cy.toFixed(2)})"`:''}><rect x="${(best.cx-pw/2).toFixed(2)}" y="${(best.cy-ph/2).toFixed(2)}" width="${pw.toFixed(2)}" height="${ph.toFixed(2)}" rx="${(f*.78).toFixed(2)}" fill="#fff" fill-opacity=".92" stroke="${T.wall}" stroke-width=".25"/><text x="${best.cx.toFixed(2)}" y="${(best.cy+f*.36).toFixed(2)}" font-size="${f.toFixed(2)}" text-anchor="middle" font-family="Oxanium,sans-serif" font-weight="600" letter-spacing=".1" fill="#17222c">${nm}</text></g>`}}}
  return s+pills+'</svg>'}
function cosmodokuBookImg(paint){const cv=document.createElement('canvas');paint(cv);return cv.toDataURL('image/png')}
/* Sternenhimmel für dunkle Seiten, mit festem Zufall */
function cosmodokuBookSky(seed){return cosmodokuBookImg(cv=>{cv.width=210;cv.height=297;const x=cv.getContext('2d');let r=seed;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
  for(let i=0;i<190;i++){const v=rnd();x.fillStyle=v>.94?'#ffc857':v>.8?'#9fb8ff':'#e9e1cf';x.globalAlpha=.2+rnd()*.7;x.fillRect(Math.floor(rnd()*210),Math.floor(rnd()*297),1,1)}})}
const cosmodokuBookStar=`<svg viewBox="0 0 24 24"><path d="M12 2.8l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 17l-5.8 3.3 1.4-6.4-4.9-4.4 6.5-.7z" fill="none" stroke="#17222c" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
/* ${cosmodokuBookH('flugroute')}, der aktuelle Ort hervorgehoben */
function cosmodokuBookRoute(cur){const P=COSMODOKU_PLACES,w=170,step=w/(P.length-1);let s=`<svg viewBox="-13 -6 ${w+26} 27" width="100%" xmlns="http://www.w3.org/2000/svg"><path d="M0 4H${w}" stroke="rgba(220,230,255,.35)" stroke-width=".5" stroke-dasharray="1.5 1.5"/>`;
  P.forEach((p,i)=>{const x=i*step,on=i===cur,done=i<cur;s+=`<circle cx="${x}" cy="4" r="${on?3:1.8}" fill="${on?COSMODOKU_BOOK_ACCENT[p.id]:done?'#9aa6ba':'#0b1322'}" stroke="${on?'#fff':'#9aa6ba'}" stroke-width=".5"/>`+
    `<text x="${x}" y="${P.length>6&&i%2?17.5:12.5}" font-size="${P.length>6?3:3.4}" text-anchor="middle" font-family="IBM Plex Mono,monospace" letter-spacing=".4" fill="${on?'#e9e4d8':'#7d889c'}">${p.name.toUpperCase()}</text>`});return s+'</svg>'}
/* Wer in welchem Kapitel neu an Bord kommt */
function cosmodokuBookNewcomers(){const seen=new Set();return COSMODOKU_PLACES.map(p=>{const n=[];for(const m of p.missions)for(const id of m.def.crew)if(!seen.has(id)){seen.add(id);n.push(id)}return n})}
const cosmodokuBookPor=(id,ps)=>`<div class="bkPor" style="--ps:${ps}mm"><div>${cosmodokuFace(id,{square:true})}</div></div>`;
/* Druckfassung „split“: Schwarz-Weiß-Seiten bekommen nur Grautöne. Jede Farbangabe im HTML (#rgb, #rrggbb, #rrggbbaa, rgb(), rgba())
   wird durch das Grau gleicher Helligkeit ersetzt, Bilder als Rastergrafik kommen auf diesen Seiten nicht vor. */
let cosmodokuBookOpt={};
const cosmodokuBookGrayHex=(r,g,b)=>{const v=Math.round(.299*r+.587*g+.114*b).toString(16).padStart(2,'0');return v+v+v};
function cosmodokuBookGray(t){return t.replace(/#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g,(m,h)=>{if(h.length===3)h=h.split('').map(c=>c+c).join('');
    const al=h.length===8?h.slice(6):'';return'#'+cosmodokuBookGrayHex(parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16))+al})
  .replace(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(,\s*[\d.]+\s*)?\)/g,(m,r,g,b,a)=>{const v=Math.round(.299*r+.587*g+.114*b);return a?`rgba(${v},${v},${v}${a})`:`rgb(${v},${v},${v})`})}
/* Dieselben Regeln wie COSMODOKU_BOOK_CSS, auf .bkBW beschränkt und in Grau */
function cosmodokuBookGrayCss(){let o='';for(const m of COSMODOKU_BOOK_CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)){const sel=m[1].trim(),body=m[2];
    if(!/#[0-9a-fA-F]{3}|rgba?\(/.test(body)||!sel.split(',').every(x=>x.trim().startsWith('.cosmodokuBook')))continue;
    o+=sel.split(',').map(x=>{const r=x.trim().replace(/^\.cosmodokuBook\s*/,''),pm=r.match(/^(\.bk(?:Page|V|R|Dark))(?![\w-])(.*)$/);return pm?`.cosmodokuBook ${pm[1]}.bkBW${pm[2]}`:`.cosmodokuBook .bkBW ${r}`}).join(',')+'{'+cosmodokuBookGray(body)+'}\n'}
  return o+'.cosmodokuBook .bkBW .bkStars{display:none}\n'}
/* Auftrag als Doppelseite der Druckfassung „split“: eine Textseite in Schwarz-Weiß (Logbuch, Aussagen, Bordregeln, Bericht)
   und eine Farbseite (Stationsplan, Figuren, Felder, Notizraster). flip legt die Farbseite nach links. */
function cosmodokuBookSplit({page,panel,head,p,def,P,k,own,say,talk,tag,A,tk,ask,flip,fogList}){
  const cols=k<=6?3:4,hd=[cosmodokuBookT('missionslog'),`${p.name} · ${p.base}`];
  /* Wer keine eigene Aussage hat, wird trotzdem genannt, damit man weiß, dass die Person mitspielt */
  const mute=P.crew.filter(id=>!own[id].length),fogSays=id=>def.fog&&P.clues.slice(def.fog).some(cl=>cosmodokuBookOwner(P,cl)===id);
  const cards=talk.map(id=>`<div class="bkCard"><div><div class="bkName">${I18n.esc(cosmodokuName(id))}</div><div class="bkRole bkMono">${I18n.esc(cosmodokuCrewBy[id].role)}</div></div>${own[id].map(say).join('')}</div>`).join(''),
    /* Wer gar nichts sagt, steht in der Kopfzeile des Kastens; wer nur im Nebel spricht, steht dort in der Liste. Auf der Farbseite sind ohnehin alle abgebildet. */
    silent=mute.filter(id=>!fogSays(id)),crewLabel=I18n.tn('cosmodoku.buch.personen',k)+(silent.length?' · '+cosmodokuBookT('ohne_aussage_kopf',{namen:silent.map(cosmodokuName).join(', ')}):'');
  const rule=cosmodokuBookH('regel_'+cosmodokuRuleKey(def)),mtk=COSMODOKU_THEMES[def.theme]?def.theme:tk;
  const rules=panel(cosmodokuBookT('bordregeln'),`<ul class="bkRules" style="font-size:8pt;line-height:1.36"><li><span>${rule}</span></li><li><span>${mtk==='erde'?I18n.esc(COSMODOKU_THEMES.erde.outRule):cosmodokuBookH('aussen_leer',{aussen:COSMODOKU_THEMES[mtk].outName})}</span></li>${def.tracks?`<li><span>${cosmodokuTH(def.theme==='ares'?'ui.regel_spuren_erde':'ui.regel_spuren')}</span></li>`:''}${def.liar?`<li><span>${cosmodokuTH(['','ui.regel_luege','ui.regel_luege2','ui.regel_luege3'][def.liar])}</span></li>`:''}<li><span>${cosmodokuBookH('regel_sperren')}</span></li>${def.fog?`<li><span>${cosmodokuBookH(cosmodokuBookIce(def)?'regel_nebel':'regel_rauschen',{n:def.fog,seite:cosmodokuBookCardPage})}</span></li>`:''}${def.shade?`<li><span>${cosmodokuBookH('regel_schatten')}</span></li>`:''}</ul>`,'',p.rule,'flex:1.25;margin-bottom:0');
  const report=panel(cosmodokuBookT('bericht'),`<div class="bkAsk">${I18n.esc(ask)}</div><div class="bkLine"></div>${def.letters?`<div class="bkWord"><span class="bkMono">${cosmodokuBookH('loesungswort')}</span><div>${'<i></i>'.repeat(k)}</div></div>`:''}<div class="bkFields bkMono"><span>${cosmodokuBookH('chip_zielzeit')}<b>${cosmodokuBookTime(def.par)}</b></span><span>${cosmodokuBookH('deine_zeit')}<b>__:__</b></span><span>${cosmodokuBookH('sterne')}<span class="bkStarBox">${cosmodokuBookStar.repeat(3)}</span></span></div>`,'',cosmodokuBookT('antwort'),'flex:1;margin-bottom:0');
  const text={bw:true,ac:A,hd,ft:tag,body:`${head}${panel(cosmodokuBookT('crew_aussagen'),`<div class="bkCols${k<=8?' bkBig':''}">${cards}</div>${fogList||''}`,'',crewLabel,'flex:1;display:flex;flex-direction:column;min-height:0')}<div class="bkRow">${rules}${report}</div>`};
  /* Farbseite: Plan, Figuren mit Namen, Legende der Felder dieses Auftrags, Notizraster */
  const big=k>8,bh=def.decks?84:big?104:122,notes=def.decks?[170,66]:big?[90,64]:[104,92];
  const figs=`<div class="bkFigs">${P.crew.map(id=>`<div>${cosmodokuBookPor(id,big?10:13)}<b>${I18n.esc(cosmodokuName(id))}</b></div>`).join('')}</div>`;
  const sw=(inner,label)=>`<span><svg viewBox="0 0 10 10" width="7mm" height="7mm">${inner}</svg><span>${label}</span></span>`;
  const out=mtk==='erde'?null:`<image href="${cosmodokuTileUrl(mtk,'out',0)}" width="10" height="10"/>`;
  const leg=[out&&sw(out,I18n.esc(COSMODOKU_THEMES[mtk].outName)),
    def.garden&&sw(`<image href="${cosmodokuTileUrl('erde','out',0)}" width="10" height="10"/>`,I18n.esc(COSMODOKU_MODS.garten.name)),
    def.shade&&sw(`<defs><pattern id="lgh${def.id}" width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width=".75" height="2.6" fill="rgba(20,28,64,.32)"/></pattern></defs><rect width="10" height="10" fill="#e8ecf2"/><rect width="10" height="10" fill="url(#lgh${def.id})"/>`,cosmodokuBookH('legende_schatten')),
    def.tracks&&def.tracks.length&&sw(`<rect width="10" height="10" fill="#efe6d6"/><svg x="1.2" y="1.2" width="7.6" height="7.6" viewBox="0 0 24 24">${cosmodokuArt.spur}</svg>`,cosmodokuBookH('legende_spur')),
    sw(`<rect width="10" height="10" fill="#fff"/><circle cx="5" cy="5" r="3" fill="#fff" stroke="#b8392b" stroke-width=".8"/><path d="M3.8 3.8l2.4 2.4m0-2.4l-2.4 2.4" stroke="#b8392b" stroke-width="1" stroke-linecap="round"/>`,cosmodokuBookH('legende_sperrt'))].filter(Boolean);
  const notesP=panel(cosmodokuBookT('notizraster'),`<div class="bkBoard" style="flex:1;align-items:center">${cosmodokuBookBoard(def,notes[0],notes[1],'blank')}</div>`,'bkNotesP',cosmodokuBookT('bleistift'),'display:flex;flex-direction:column;margin-bottom:0;flex:1');
  const legP=panel(cosmodokuBookT('felder'),`<div class="bkLeg">${leg.join('')}</div>`,'','','margin-bottom:0;flex:none;width:52mm');
  const plan={ac:A,hd,ft:tag,body:`${panel(cosmodokuBookT('stationsplan',{station:p.base}),`<div class="bkBoard">${cosmodokuBookBoard(def,174,bh,'plan')}</div>`,'bkBoardP',cosmodokuBookT('sensordaten',{fall:tag}))}
    ${panel(cosmodokuBookT('figuren'),figs,'',I18n.tn('cosmodoku.buch.personen',k))}
    <div class="bkRow" style="flex:1;min-height:0">${def.decks?notesP:`${notesP}${legP}`}</div>${def.decks?`<div style="margin-top:4.5mm">${legP.replace('width:52mm','')}</div>`:''}`};
  if(flip){page(plan);page(text)}else{page(text);page(plan)}}
/* Verteilt die Bordberichte auf Seiten: zwei Spalten, grob nach Zeichen gezählt, die erste Seite trägt die Überschrift */
function cosmodokuBookReportPages(){const ents=[];COSMODOKU_PLACES.forEach(p=>p.missions.forEach((m,mi)=>ents.push({p,mi,m,cost:m.epilog.length+200})));ents.sort((a,b)=>cosmodokuBookNr[a.m.id]-cosmodokuBookNr[b.m.id]);
  /* So viele Seiten wie nötig (höchstens etwa 7600 Zeichen je Seite, die erste trägt die Überschrift), dann gleichmäßig verteilt */
  const total=ents.reduce((a,e)=>a+e.cost,0)+1200,pages=Math.ceil(total/7600),per=total/pages,out=[[]];let used=1200;
  for(const e of ents){if(used+e.cost>per*1.04&&out[out.length-1].length&&out.length<pages){out.push([]);used=0}out[out.length-1].push(e);used+=e.cost}
  return out}
/* Karte einer Person ohne eigene Aussage: Sie steht trotzdem auf dem Plan. Spricht sie erst im Nebel, verweist die Karte auf die Liste. */
/* Schwierigkeit als fünf Punkte: bis n gefüllt, ab lo (Bereich eines Kapitels) bis n halb */
const cosmodokuBookLv=(n,lo)=>`<span class="bkLv">${[1,2,3,4,5].map(i=>`<i class="${i<=(lo||n)?'on':i<=n?'half':''}"></i>`).join('')}</span>`;
/* Sonderregeln eines Falls, die man beim Aufschlagen sehen soll */
let cosmodokuBookFirst={};
/* Auflösungen und Bordberichte stehen in gemischter Reihenfolge unter einer festen Nummer. Wer seinen Fall nachschlägt, sieht daneben nur Fälle,
   die er nicht zuordnen kann, statt der Lösung des nächsten Falls. Jeder Fall nennt im Bericht seine Nummer und die Seiten. */
const cosmodokuBookNr=(()=>{const ids=COSMODOKU_PLACES.flatMap(p=>p.missions.map(m=>m.id)),rng=mulberry32(hashStr('cosmodoku-nummern')),o={};
  cosmodokuShuffle(rng,ids.slice()).forEach((id,i)=>o[id]=i+1);return o})();
const cosmodokuBookSpecials=def=>[def.liar?'luege'+def.liar:null,def.ask==='luege'?'frage_luege':null,def.teilen&&def.cap!==2?'teilen':null,def.two?'komplizen':null,def.fog?(cosmodokuBookIce(def)?'nebel':'rauschen'):null].filter(Boolean);
const cosmodokuBookSilent=(P,def,id)=>{const fog=def.fog&&P.clues.slice(def.fog).some(cl=>cosmodokuBookOwner(P,cl)===id);
  return`<div class="bkSilent">${cosmodokuBookH(fog?(cosmodokuBookIce(def)?'ohne_aussage_nebel':'ohne_aussage_rauschen'):'ohne_aussage')}</div>`};
/* Eisnebel auf Europa, sonst (Rückreise) Sensorrauschen: gleiche Regel, anderer Name */
const cosmodokuBookIce=def=>def.theme==='europa';
/* Seite der Abdeckkarte für den Eisnebel, wird beim Bau gesetzt und in den Bordregeln der Europa-Fälle genannt */
let cosmodokuBookCardPage=0;
/* Das ganze Buch als HTML */
function cosmodokuBookHtml(){const pages=[];let n=0;const ac=pid=>COSMODOKU_BOOK_ACCENT[pid]||'#c8673f';
  const split=!!cosmodokuBookOpt.split,mono=split;
  const page=o=>{n++;const v=n%2===0,cls=['bkPage',v?'bkV':'bkR'];if(o.dark)cls.push('bkDark');
    if(split&&o.bw){cls.push('bkBW');o=Object.assign({},o,{body:cosmodokuBookGray(o.body),ac:cosmodokuBookGray(o.ac||'#c8673f'),style:cosmodokuBookGray(o.style||'')})}
    const hd=o.hd?`<div class="bkHd bkMono"><span>${v?o.hd[0]:o.hd[1]}</span><span>${v?o.hd[1]:o.hd[0]}</span></div>`:'';
    const ft=o.ft?`<div class="bkFt bkMono"><b>${cosmodokuBookPad(n)}</b><span>${o.ft}</span><i></i></div>`:'';
    pages.push(`<section class="${cls.join(' ')}" data-farbe="${split&&o.bw?'sw':'farbe'}" style="--ac:${o.ac||'#c8673f'}${o.style||''}">${o.dark?`<div class="bkStars" style="background-image:url(${cosmodokuBookSky(n*977+13)})"></div>`:''}${hd}${o.body}${ft}</section>`)};
  const panel=(head,body,cls,right,style)=>`<div class="bkP ${cls||''}"${style?` style="${style}"`:''}><div class="bkPH bkMono"><span>${head}</span><span>${right||''}</span></div>${body}</div>`;
  const newc=cosmodokuBookNewcomers(),firstAt={};newc.forEach((l,i)=>l.forEach(id=>firstAt[id]=i));
  const chapStart=i=>6+i*14,solStart=6+COSMODOKU_PLACES.length*14;
  /* Hinter den Auflösungen (neun je Seite) folgen die Bordberichte, getrennt davon, damit man beim Nachschlagen keine Geschichte vorausliest */
  const allM=COSMODOKU_PLACES.flatMap(p=>p.missions),hasFog=allM.some(m=>m.def.fog),SOLS=9,repPages=cosmodokuBookReportPages(),repStart=solStart+Math.ceil(allM.length/SOLS),
    solPage=id=>solStart+Math.floor((cosmodokuBookNr[id]-1)/SOLS),repPage=id=>repStart+repPages.findIndex(ps=>ps.some(e=>e.m.id===id));
  /* Die Abdeckkarte liegt auf der letzten Seite vor der Rückseite, damit beim Ausschneiden hinten nur Sternenhimmel verloren geht */
  const lastRep=repStart+repPages.length;let pad=0;while((lastRep+pad+2)%4)pad++;cosmodokuBookCardPage=hasFog?lastRep+pad+1:0;
  /* 1 Umschlag */
  page({dark:true,style:';padding:0',body:`<div style="position:absolute;inset:8mm;border:.3mm solid rgba(220,230,255,.25)"></div>
    <div style="padding:26mm 20mm 0"><div class="bkMono" style="color:#ffc857;font-size:8pt;margin-bottom:5mm">${cosmodokuBookH('umschlag_ueber')}</div>
      <h1 style="font-size:60pt;letter-spacing:.06em;color:#f3ecdd">COSMODOKU</h1><h2 style="font-size:17pt;font-weight:500;margin-top:4mm;color:#ffc857">${cosmodokuBookH('untertitel')}</h2></div>
    <div class="bkScreen" style="margin:18mm 14mm 0;--ac:#ffc857"><i></i><i></i><i></i><i></i><img src="${cosmodokuArtUrl('titel')}"></div>
    <div style="padding:10mm 20mm 0;max-width:165mm;font-size:11pt;line-height:1.55;color:#cfd6e2">${cosmodokuBookH('umschlag_text')}</div>
    <div class="bkMono" style="position:absolute;left:20mm;right:20mm;bottom:18mm;display:flex;justify-content:space-between;color:#8f9bb0;font-size:7pt"><span>${cosmodokuBookH('umschlag_1',{n:COSMODOKU_PLACES.reduce((a,p)=>a+p.missions.length,0)})}</span><span>${cosmodokuBookH('umschlag_2',{n:COSMODOKU_PLACES.length})}</span><span>${cosmodokuBookH('umschlag_3',{n:COSMODOKU_CREW.length})}</span><span>${cosmodokuBookH('umschlag_4')}</span></div>`});
  /* 2 Willkommen und Regeln */
  page({bw:true,hd:['Cosmodoku',cosmodokuBookT('missionskontrolle')],ft:cosmodokuBookT('willkommen'),body:`<div class="bkKick bkMono">${cosmodokuBookH('willkommen_kick')}</div><h1 class="bkTitle" style="font-size:26pt">${cosmodokuBookH('willkommen_titel')}</h1>
    <p class="bkStory" style="margin-bottom:3.5mm;font-size:9.5pt">${cosmodokuBookH('willkommen_text')}</p>
    ${panel(cosmodokuBookT('so_loesen'),`<ol class="bkSteps" style="font-size:8.8pt;gap:1.8mm">
      <li><b>1</b><span>${cosmodokuBookH('regel_1')}</span></li>
      <li><b>2</b><span>${cosmodokuBookH('regel_2')}</span></li>
      <li><b>3</b><span>${cosmodokuBookH('regel_3')}</span></li>
      <li><b>4</b><span>${cosmodokuBookH('regel_4')}</span></li>
      <li><b>5</b><span>${cosmodokuBookH('regel_5',{seite:solStart})}</span></li></ol>`,'',cosmodokuBookT('grundregeln'))}
    ${panel(cosmodokuBookT('bordhandbuch'),`<ul class="bkRules" style="font-size:8.4pt"><li><span>${cosmodokuBookH('tipp_zielzeit')}</span></li>
      <li><span>${cosmodokuBookH('tipp_sterne')}</span></li>
      <li><span>${cosmodokuBookH('tipp_hilfe')}</span></li>
      <li><span>${cosmodokuBookH('regel_wort')}</span></li></ul>`,'',cosmodokuBookT('fortgeschrittene'))}
    ${(()=>{const T=Object.assign({},COSMODOKU_TUT,{theme:'mars'}),TP=cosmodokuPrep(T);return panel(cosmodokuBookT('probeauftrag',{titel:T.title}),`<div style="display:flex;gap:5mm;align-items:flex-start"><div class="bkBoard" style="flex:none">${cosmodokuBookBoard(T,48,48,'plan',null,mono)}</div>
      <div style="flex:1"><p style="font-size:9pt">${I18n.esc(T.story)}</p>${TP.clues.map((cl,i)=>`<div class="bkSay" style="--c:${cosmodokuCrewBy[cl.a[0]].col};margin-bottom:1.4mm"><em>${cosmodokuBookPad(i+1)}</em>${cosmodokuBookClue(TP,cl)}</div>`).join('')}
      <p style="font-size:8.6pt;margin-top:2mm">${cosmodokuBookH('probe_frage')}</p><div class="bkMono" style="transform:rotate(180deg);text-align:right;color:#6a7785;margin-top:2mm">${cosmodokuBookH('probe_loesung')}</div></div></div>`,'',cosmodokuBookT('warmwerden'))})()}`});
  /* 3 Objekte, Außenflächen, Inhalt */
  page({hd:['Cosmodoku',cosmodokuBookT('bordhandbuch')],ft:cosmodokuBookT('legende'),body:`
    ${panel(cosmodokuBookT('objekte'),`<div class="bkLegend">${Object.entries(COSMODOKU_OBJS).map(([k,o])=>`<span>${cosmodokuSvg(k,true)}<span>${I18n.esc(o.name)}<small>${cosmodokuBookH(o.block?'sperrt':'begehbar')}</small></span></span>`).join('')}<span><svg viewBox="0 0 24 24">${cosmodokuArt.spur}</svg><span>${cosmodokuBookH('spur_name')}<small>${cosmodokuBookH('spur_text')}</small></span></span><span><svg viewBox="0 0 10 10"><defs><pattern id="lgh" width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width=".95" height="2.6" fill="rgba(26,30,78,.44)"/></pattern></defs><rect width="10" height="10" fill="#e9e9ec"/><rect width="10" height="10" fill="url(#lgh)"/></svg><span>${cosmodokuBookH('schatten_name')}<small>${cosmodokuBookH('schatten_text')}</small></span></span></div>`,'',cosmodokuBookT('typen',{n:Object.keys(COSMODOKU_OBJS).length}))}
    ${panel(cosmodokuBookT('aussenflaechen'),`<div class="bkLegend">${COSMODOKU_PLACES.map(p=>{const tk=COSMODOKU_TILES[p.id]?p.id:p.theme||'mars';return`<span><img src="${cosmodokuTileUrl(tk,'out',0)}" style="width:8mm;height:8mm;border:.25mm solid var(--ln)"><span>${COSMODOKU_THEMES[tk].outName}<small>${p.name}</small></span></span>`}).join('')}</div>`,'',cosmodokuBookT('dort_niemand'))}
    ${panel(cosmodokuBookT('inhalt'),`<ul class="bkToc"><li><b>${cosmodokuBookH('die_crew')}</b><span>${cosmodokuBookH('crew_unter')}</span><em>04</em></li>${COSMODOKU_PLACES.map((p,i)=>`<li><b>${p.name}</b><span>${p.base} · ${p.rule}</span><em>${cosmodokuBookPad(chapStart(i))}</em></li>`).join('')}<li><b>${cosmodokuBookH('aufloesungen')}</b><span>${cosmodokuBookH('erst_fertig')}</span><em>${solStart}</em></li><li><b>${cosmodokuBookH('bordberichte')}</b><span>${cosmodokuBookH('bordberichte_unter')}</span><em>${repStart}</em></li></ul>`,'',cosmodokuBookT('kurs'))}`});
  /* 4 und 5 Die Crew */
  const all=newc.flat();
  for(let h=0;h<2;h++)page({hd:['Cosmodoku',cosmodokuBookT('manifest')],ft:cosmodokuBookT('die_crew'),body:`${h?'':`<div class="bkKick bkMono">${cosmodokuBookH('manifest_kick')}</div><h1 class="bkTitle" style="font-size:26pt">${cosmodokuBookH('die_crew')}</h1>`}
    <div class="bkRoster">${all.slice(h*8,h*8+8).map(id=>{const c=cosmodokuCrewBy[id];return`<div class="bkP">${cosmodokuBookPor(id,26)}<div><div class="bkName">${I18n.esc(c.name)}</div><div class="bkRole bkMono">${cosmodokuBookH('an_bord_ab',{rolle:c.role,ort:COSMODOKU_PLACES[firstAt[id]].name})}</div><p>${I18n.esc(c.quirk)}.</p></div></div>`}).join('')}</div>`});
  /* Erstes Auftreten jeder Sonderregel in der Kampagne */
  cosmodokuBookFirst={};for(const p of COSMODOKU_PLACES)for(const m of p.missions)for(const x of cosmodokuBookSpecials(m.def))if(!cosmodokuBookFirst[x])cosmodokuBookFirst[x]=m.id;
  /* Kapitel und Aufträge */
  const sols=[];
  COSMODOKU_PLACES.forEach((p,pi)=>{const A=ac(p.id),tk=COSMODOKU_TILES[p.id]?p.id:'mars',crewAll=new Set(p.missions.flatMap(m=>m.def.crew));
    page({dark:true,ac:A,hd:['Cosmodoku',cosmodokuBookT('kapitel',{nr:cosmodokuBookPad(pi+1)})],ft:p.name,body:`<div class="bkChapHead"><div><div class="bkNum">${cosmodokuBookH('kapitel',{nr:cosmodokuBookPad(pi+1)})}</div><div class="bkHuge" style="margin-top:3mm">${p.name}</div>
      <div style="font:500 15pt 'Oxanium',sans-serif;color:${A};margin-top:2mm;filter:brightness(1.4)">${p.base}</div></div>${(typeof cosmodokuBadgeSvg==='function'&&cosmodokuBadgeSvg(p.id,true,' class="bkBadge"'))||''}</div>
      <div class="bkScreen"><i></i><i></i><i></i><i></i><img src="${cosmodokuArtUrl(COSMODOKU_ART_OF[p.id])}"></div>
      <div class="bkData bkMono"><span>${cosmodokuBookH('station')}<b>${I18n.esc(p.base)}</b></span><span>${cosmodokuBookH('auftraege')}<b>${p.missions.length}</b></span><span>${cosmodokuBookH('crew_an_bord')}<b>${crewAll.size}</b></span><span>${cosmodokuBookH('bordregel')}<b>${I18n.esc(p.rule)}</b></span><span>${cosmodokuBookH('schwierigkeit')}<b>${(([a,b])=>`${I18n.esc(a===b?cosmodokuBookT('stufe_von',{n:a}):cosmodokuBookT('stufen_bereich',{von:a,bis:b}))}<br>${cosmodokuBookLv(b,a)}`)([Math.min(...p.missions.map(m=>cosmodokuLevel(m.def))),Math.max(...p.missions.map(m=>cosmodokuLevel(m.def)))])}</b></span></div>
      <div class="bkRoute"><div class="bkMono" style="color:#8f9bb0;margin-bottom:2mm">${cosmodokuBookH('flugroute')}</div>${cosmodokuBookRoute(pi)}</div>`});
    page({bw:true,ac:A,hd:['Cosmodoku',`${p.name} · ${p.base}`],ft:cosmodokuBookT('briefing'),body:`<div class="bkKick bkMono">${cosmodokuBookH('briefing_kick',{nr:cosmodokuBookPad(pi+1)})}</div><h1 class="bkTitle">${new Set(p.missions.map(m=>m.def.theme)).size>1?cosmodokuBookH('aufbruch',{station:p.base}):cosmodokuBookH('ankunft',{station:p.base})}</h1>
      ${panel(cosmodokuBookT('lagebericht'),`<p class="bkStory" style="font-size:9.8pt">${I18n.esc(p.intro)}</p>`,'',p.name)}
      ${panel(cosmodokuBookT('bordregel_titel',{regel:p.rule}),`<div style="display:flex;gap:4mm;align-items:flex-start">${split?'':`<div class="bkTiles">${[0,1,2].map(v=>`<img src="${cosmodokuTileUrl(tk,'out',v)}">`).join('')}</div>`}<p style="margin:0;font-size:9pt">${I18n.esc(p.ruleText)}</p></div>`,'',cosmodokuBookT('gilt_kapitel'))}
      ${newc[pi].length?panel(cosmodokuBookT('neu_an_bord'),`<div class="bkNew">${newc[pi].map(id=>`<div>${cosmodokuBookPor(id,13)}<div><div class="bkName">${I18n.esc(cosmodokuName(id))}</div><div class="bkRole bkMono">${I18n.esc(cosmodokuCrewBy[id].role)}</div><div style="margin-top:.8mm">${I18n.esc(cosmodokuCrewBy[id].quirk)}.</div></div></div>`).join('')}</div>`,'',I18n.tn('cosmodoku.buch.personen',newc[pi].length)):''}
      ${panel(cosmodokuBookT('auftraege_kapitel'),`<ul class="bkToc bkTocS">${p.missions.map((m,mi)=>`<li><b style="min-width:9mm;color:${A}">${cosmodokuBookPad(mi+1)}</b><span><span style="color:#17222c;font-weight:600">${cosmodokuBookEsc(m.title)}</span> · ${cosmodokuBookH('auftrag_daten',{groesse:cosmodokuSize(m.def),stufe:cosmodokuBookT('stufe_von',{n:cosmodokuLevel(m.def)}),zeit:cosmodokuBookTime(m.def.par)})}</span><em>${cosmodokuBookPad(chapStart(pi)+2+mi*2)}</em></li>`).join('')}</ul>`,'',cosmodokuBookT('missionsplan'))}`});
    p.missions.forEach((m,mi)=>{const def=Object.assign({},m.def,{id:m.id,theme:m.def.theme||'mars'}),P=cosmodokuPrep(def),C=cosmodokuCheck(def),ask=cosmodokuGoalText(def,'ask');
      if(m.word)def.letters=cosmodokuLetters(P,C.solution,m.word,m.id);
      const k=P.crew.length,cols=k<=6?3:k<=8?4:k<=12?3:4,side=k>8,ps=k<=6?27:k<=8?21:k<=12?12:10.5,own={};P.crew.forEach(id=>own[id]=[]);
      /* Im Eisnebel stehen die übrigen Aussagen nicht bei den Personen, sondern der Reihe nach in einer eigenen Liste unter der Abdeckkarte */
      const fogAt=def.fog||P.clues.length;P.clues.forEach((cl,i)=>{if(i<fogAt)own[cosmodokuBookOwner(P,cl)].push(i)});
      /* Aussagen nach Person, nur wer etwas sagt, fortlaufend nummeriert in der Lesereihenfolge der Spalten, danach die Aussagen im Eisnebel */
      const talk=P.crew.filter(id=>own[id].length),nums={};let nn=0;talk.forEach(id=>own[id].forEach(i=>nums[i]=++nn));for(let i=fogAt;i<P.clues.length;i++)nums[i]=++nn;
      const say=i=>`<div class="bkSay" style="--c:${cosmodokuCrewBy[cosmodokuBookOwner(P,P.clues[i])].col}"><em>${cosmodokuBookPad(nums[i])}</em>${cosmodokuBookClue(P,P.clues[i])}</div>`;
      const fogKeys=def.fog?cosmodokuFogKeys(def):[],fogList=def.fog?`<div class="bkFogL"><div class="bkPH bkMono"><span>${cosmodokuBookH(cosmodokuBookIce(def)?'nebel_titel':'rauschen_titel')}</span><span>${cosmodokuBookH('nebel_karte')}</span></div>${fogKeys.map((id,j)=>`<div class="bkFogR"><small>${cosmodokuBookH('nebel_bedingung',{person:cosmodokuName(id)})}</small>${say(fogAt+j)}</div>`).join('')}</div>`:'';
      /* Alle Personen des Falls bekommen eine Karte, auch ohne eigene Aussage: Sonst sähe man nicht, dass sie mitspielt */
      const cards=P.crew.map(id=>`<div class="bkCard"><div class="bkWho">${cosmodokuBookPor(id,k<=8?14:11)}<div><div class="bkName">${I18n.esc(cosmodokuName(id))}</div><div class="bkRole bkMono">${I18n.esc(cosmodokuCrewBy[id].role)}</div></div></div>${own[id].length?own[id].map(say).join(''):cosmodokuBookSilent(P,def,id)}</div>`).join('');
      const tag=cosmodokuBookT('fall_tag',{ort:p.name,nr:mi+1}),lbl=cosmodokuBookT('auftrag_nr',{nr:cosmodokuBookPad(mi+1),n:cosmodokuBookPad(p.missions.length)});
      /* Sonderregeln als eigene Marke in der Kopfzeile; beim ersten Auftreten in der Kampagne steht die Regel zusätzlich hervorgehoben im Logbuch */
      const specs=cosmodokuBookSpecials(def),neu=specs.filter(x=>cosmodokuBookFirst[x]===m.id);
      const chips=`<div class="bkChips bkMono">${[['plan',cosmodokuSize(def)],['crew',k],['aussagen',P.clues.length],['stufe',null],['zielzeit',cosmodokuBookTime(def.par)]].map(([c,v])=>`<span>${cosmodokuBookH('chip_'+c)} ${v===null?cosmodokuBookLv(cosmodokuLevel(def)):`<b>${I18n.esc(v)}</b>`}</span>`).join('')}${specs.map(x=>`<span class="bkSpec">${cosmodokuBookH('sonder_'+x)}</span>`).join('')}</div>`;
      const logb=panel(cosmodokuBookT('logbuch'),`<p class="bkStory">${I18n.esc(m.story)}</p>${neu.map(x=>`<div class="bkNeu"><b class="bkMono">${cosmodokuBookH('neu')}</b><span>${cosmodokuBookH('neu_'+x)}</span></div>`).join('')}`,'',cosmodokuBookT('eintrag',{code:p.id.slice(0,3).toUpperCase()+'-'+cosmodokuBookPad(mi+1)}));
      const head=`<div class="bkKick bkMono">${I18n.esc(lbl)} · ${I18n.esc(p.base)}</div><h1 class="bkTitle">${cosmodokuBookEsc(m.title)}</h1>
        ${chips}
        ${logb}`;
      if(split){cosmodokuBookSplit({page,panel,head,p,def,P,k,own,say,talk,tag,A,tk,ask,mi,fogList,flip:cosmodokuBookOpt.split==='paare'&&mi%2===1});sols.push({p,mi,m,def,C,A});return}
      page({ac:A,hd:[cosmodokuBookT('missionslog'),`${p.name} · ${p.base}`],ft:tag,body:`<div class="bkKick bkMono">${I18n.esc(lbl)} · ${I18n.esc(p.base)}</div><h1 class="bkTitle">${cosmodokuBookEsc(m.title)}</h1>
        ${chips}
        ${logb}
        ${panel(cosmodokuBookT('crew_aussagen'),`<div class="bkCols${k<=8?' bkBig':''}">${cards}</div>${fogList}`,'',I18n.tn('cosmodoku.buch.personen',k),'flex:1;display:flex;flex-direction:column;margin-bottom:0;min-height:0')}`});
      const rule=cosmodokuBookH('regel_'+cosmodokuRuleKey(def)),mtk=COSMODOKU_THEMES[def.theme]?def.theme:tk;
      const fogRule=def.fog?`<li><span>${cosmodokuBookH(cosmodokuBookIce(def)?'regel_nebel':'regel_rauschen',{n:def.fog,seite:cosmodokuBookCardPage})}</span></li>`:'';
      /* Große Pläne bekommen mehr Platz: zwei Decks höher, ab 8×8 ein breiteres Notizraster neben schmaleren Regeln. Was nicht passt, verkleinert cosmodokuBookFit. */
      const big=def.N>=8,bh=def.decks?104:def.N>=9?138:def.liar?120:132,notes=def.decks?[172,66]:big?[118,118]:[86,92];
      const report=panel(cosmodokuBookT('bericht'),`<div class="bkAsk">${I18n.esc(ask)}</div><div class="bkLine"></div>${def.letters?`<div class="bkWord"><span class="bkMono">${cosmodokuBookH('loesungswort')}</span><div>${'<i></i>'.repeat(k)}</div></div>`:''}<div class="bkFields bkMono"><span>${cosmodokuBookH('chip_zielzeit')}<b>${cosmodokuBookTime(def.par)}</b></span><span>${cosmodokuBookH('deine_zeit')}<b>__:__</b></span><span>${cosmodokuBookH('sterne')}<span class="bkStarBox">${cosmodokuBookStar.repeat(3)}</span></span></div><div class="bkVerw bkMono">${cosmodokuBookH('verweis',{nr:cosmodokuBookNr[m.id],s1:solPage(m.id),s2:repPage(m.id)})}</div>`,'',cosmodokuBookT('antwort'),def.decks?'flex:0 0 66mm':'');
      const rules=panel(cosmodokuBookT('bordregeln'),`<ul class="bkRules"${def.liar?' style="font-size:7.7pt;line-height:1.32"':''}><li><span>${rule}</span></li><li><span>${mtk==='erde'?I18n.esc(COSMODOKU_THEMES.erde.outRule):cosmodokuBookH('aussen_leer',{aussen:COSMODOKU_THEMES[mtk].outName})}</span></li>${def.tracks?`<li><span>${cosmodokuTH(def.theme==='ares'?'ui.regel_spuren_erde':'ui.regel_spuren')}</span></li>`:''}${def.liar?`<li><span>${cosmodokuTH(['','ui.regel_luege','ui.regel_luege2','ui.regel_luege3'][def.liar])}</span></li>`:''}<li><span>${cosmodokuBookH('regel_sperren')}</span></li>${fogRule}${def.shade?`<li><span>${cosmodokuBookH('regel_schatten')}</span></li>`:''}</ul>`,'',p.rule);
      const notesP=panel(cosmodokuBookT('notizraster'),`<div class="bkBoard" style="flex:1;align-items:center">${cosmodokuBookBoard(def,notes[0],notes[1],'blank')}</div>`,'bkNotesP',cosmodokuBookT('bleistift'),'display:flex;flex-direction:column'+(big&&!def.decks?';flex:1.45 1 0':''));
      page({ac:A,hd:[cosmodokuBookT('missionslog'),`${p.name} · ${p.base}`],ft:tag,body:`${panel(cosmodokuBookT('stationsplan',{station:p.base}),`<div class="bkBoard">${cosmodokuBookBoard(def,170,bh,'plan')}</div>`,'bkBoardP',cosmodokuBookT('sensordaten',{fall:tag}))}
        ${def.decks?`${notesP}<div class="bkRow">${rules}${report}</div>`:`<div class="bkRow bkRowEnd" style="flex:1;min-height:0;margin-bottom:4.5mm">${notesP}<div class="bkRight" style="flex:1;display:flex;flex-direction:column;gap:4.5mm">${rules}${report}</div></div>`}`});
      sols.push({p,mi,m,def,C,A})})});
  /* Auflösungen, neun je Seite: Plan, Antwort, Lügner, Lösungswort */
  sols.sort((a,b)=>cosmodokuBookNr[a.m.id]-cosmodokuBookNr[b.m.id]);
  for(let i=0;i<sols.length;i+=SOLS)page({bw:true,hd:['Cosmodoku',cosmodokuBookT('aufloesungen')],ft:cosmodokuBookT('aufloesungen'),body:`${i?'':`<div class="bkKick bkMono">${cosmodokuBookH('erst_fertig')}</div><h1 class="bkTitle">${cosmodokuBookH('aufloesungen')}</h1>`}<div class="bkSols">${sols.slice(i,i+SOLS).map(x=>
    `<div class="bkP" style="--ac:${x.A}"><div class="bkPH bkMono"><span>${cosmodokuBookH('nummer',{nr:cosmodokuBookNr[x.m.id]})}</span></div><div class="bkBoard">${cosmodokuBookBoard(x.def,x.def.decks?50:38,x.def.decks?25:38,'solved',x.C.solution,mono)}</div><div class="bkAns">${I18n.esc(cosmodokuAnswerLine(x.def,x.C))}${x.def.liar&&x.def.ask!=='luege'?' '+cosmodokuBookH('luege_loesung',{person:cosmodokuName(x.C.liar)}):''}</div>${x.m.word?`<div class="bkWordA bkMono">${cosmodokuBookH('wort_aufloesung',{wort:x.m.word.toUpperCase()})}</div>`:''}</div>`).join('')}</div>`});
  /* Bordberichte, der Reihe nach in zwei Spalten */
  repPages.forEach((ents,k)=>page({bw:true,hd:['Cosmodoku',cosmodokuBookT('bordberichte')],ft:cosmodokuBookT('bordberichte'),body:`${k?'':`<div class="bkKick bkMono">${cosmodokuBookH('bordberichte_kick')}</div><h1 class="bkTitle">${cosmodokuBookH('bordberichte')}</h1>`}<div class="bkReps">${ents.map(({p,mi,m})=>
    `<div class="bkRep" style="--ac:${ac(p.id)}"><div class="bkMono"><b>${cosmodokuBookH('nummer',{nr:cosmodokuBookNr[m.id]})}</b></div><p>${I18n.esc(m.epilog)}</p></div>`).join('')}</div>`}));
  /* Das Ende der Geschichte steht nach den Bordberichten im Buch, nicht auf der Rückseite */
  {const last=COSMODOKU_PLACES[COSMODOKU_PLACES.length-1];page({bw:true,dark:true,ac:'#ffc857',body:`<div style="margin-top:60mm;max-width:150mm"><div class="bkMono" style="color:#ffc857;margin-bottom:4mm">${cosmodokuBookH('letzter_eintrag')}</div><h1 style="font-size:28pt;color:#f3ecdd">${cosmodokuBookH('schluss_titel')}</h1>
    <p class="bkStory" style="margin-top:6mm;color:#cfd6e2">${I18n.esc(last.outro)}</p></div>`})}
  /* Notizseiten, bis die Seitenzahl durch vier teilbar ist. Die letzte davon trägt die Abdeckkarte für den Eisnebel zum Ausschneiden,
     auf ihrer Rückseite (der Rückseite des Buchs) liegt an dieser Stelle nur Sternenhimmel. */
  const last=COSMODOKU_PLACES[COSMODOKU_PLACES.length-1],notesPage=()=>page({bw:true,hd:['Cosmodoku',cosmodokuBookT('notizen')],ft:cosmodokuBookT('notizen'),body:panel(cosmodokuBookT('notizen'),'','',cosmodokuBookT('missionskontrolle'),'flex:1')});
  if(hasFog){while(n+1<cosmodokuBookCardPage)notesPage();
    page({bw:true,hd:['Cosmodoku',cosmodokuBookT('abdeckkarte')],ft:cosmodokuBookT('notizen'),body:`${panel(cosmodokuBookT('notizen'),'','',cosmodokuBookT('missionskontrolle'),'flex:1;margin-bottom:0')}
      <div class="bkCutBox"><span class="bkMono">✂ ${cosmodokuBookH('ausschneiden')}</span><div class="bkCover"><svg class="bkIce" viewBox="0 0 180 66" preserveAspectRatio="none"><g fill="none" stroke="#9fc4e0" stroke-width=".35" stroke-linecap="round" opacity=".55"><path d="M0 14l22 6 9-8 18 10 14-3M40 52l6-15 17-6 5-12M120 0l-6 12 10 9 22-4 9 8 25-5M150 52l-4-12-15-5M95 30l16 4 8 11M70 8l11 7"/></g></svg><h2>${cosmodokuBookH('abdeckkarte_titel')}</h2><p>${cosmodokuBookH('abdeckkarte_text')}</p></div></div>
      ${panel(cosmodokuBookT('notizen'),'','',cosmodokuBookT('missionskontrolle'),'flex:none;height:38mm;margin-bottom:0')}`})}
  while((n+1)%4)notesPage();
  page({bw:true,dark:true,ac:'#ffc857',body:`<div style="margin-top:50mm;max-width:150mm"><div class="bkMono" style="color:#ffc857;margin-bottom:4mm">${cosmodokuBookH('umschlag_ueber')}</div><h1 style="font-size:28pt;color:#f3ecdd">${cosmodokuBookH('untertitel')}</h1>
    <p class="bkStory" style="margin-top:6mm;color:#cfd6e2">${cosmodokuBookH('rueckseite_text')}</p></div>
    <div style="margin-top:auto;max-width:150mm;color:#8f9bb0;font-size:8.6pt">${cosmodokuBookH('impressum')}</div>`});
  return pages.join('')}
/* Nach dem Laden der Schriften: Spaltenzahl der Aussagen wählen und Notizraster verkleinern, bis nichts über Rahmen oder Fußzeile ragt */
function cosmodokuBookFit(){let changed=0;
  const fits=e=>e.scrollHeight<=e.clientHeight+1&&e.scrollWidth<=e.clientWidth+1;
  const cols=c=>{for(const n of[2,3,4]){c.style.columnCount=n;if(fits(c))break}let f=1;c.style.fontSize='';while(!fits(c)&&f>.7){f-=.05;c.style.fontSize=(f*100).toFixed(0)+'%';changed++}return f};
  for(const c of document.querySelectorAll('.cosmodokuBook .bkCols')){let f=cols(c);
    /* Passen die Aussagen nicht, wird zuerst die Liste im Eisnebel enger gesetzt */
    const fl=c.nextElementSibling?.classList.contains('bkFogL')?c.nextElementSibling:null;if(!fits(c)&&fl){fl.classList.add('bkTight');f=cols(c)}
    /* Reicht das nicht, wird das Logbuch derselben Seite etwas kleiner gesetzt */
    const st=c.closest('.bkPage')?.querySelector('.bkStory');for(let g=.96;!fits(c)&&st&&g>.8;g-=.04){st.style.fontSize=(g*100).toFixed(0)+'%';f=cols(c);changed++}
    c.dataset.fit=c.style.columnCount+'/'+f.toFixed(2);if(!fits(c))console.warn('Aussagen passen nicht: '+(c.closest('.bkPage')?.querySelector('h1')?.textContent||''))
    /* Bleibt unter den Aussagen viel Platz, wird er zu Notizlinien statt zu leerem Papier */
    const top=c.getBoundingClientRect().top,used=Math.max(0,...[...c.querySelectorAll('.bkCard')].map(x=>x.getBoundingClientRect().bottom))-top,free=c.clientHeight-used,mm=96/25.4;
    /* Folgt die Liste im Eisnebel, kommen die Notizlinien erst nach ihr */
    let after=c;while(after.nextElementSibling&&after.nextElementSibling.classList.contains('bkFogL'))after=after.nextElementSibling;
    if(free>22*mm&&!after.nextElementSibling?.classList.contains('bkFill')){c.style.flex='none';c.style.height=Math.ceil(used+2*mm)+'px';after.insertAdjacentHTML('afterend',`<div class="bkFill"><span class="bkMono">${cosmodokuBookH('notizen')}</span></div>`);
      /* Notizlinien als einzelne dünne Linien, so viele wie ganz hineinpassen (ein Farbverlauf als Linienmuster wird in manchen PDF-Betrachtern farbig) */
      const fill=after.nextElementSibling,lab=fill.firstElementChild.getBoundingClientRect().height;fill.insertAdjacentHTML('beforeend','<i></i>'.repeat(Math.max(0,Math.floor((fill.clientHeight-lab-2*mm)/(7*mm)))))}}
  /* Bordberichte: Läuft eine Seite über die zweite Spalte hinaus, wird die Schrift etwas kleiner */
  for(const c of document.querySelectorAll('.cosmodokuBook .bkReps')){let f=1;while(c.scrollWidth>c.clientWidth+1&&f>.8){f-=.02;c.style.fontSize=(f*100).toFixed(0)+'%';changed++}
    if(c.scrollWidth>c.clientWidth+1)console.warn('Bordberichte passen nicht auf die Seite')}
  for(const pg of document.querySelectorAll('.cosmodokuBook .bkPage')){const ft=pg.querySelector('.bkFt'),notes=[...pg.querySelectorAll('.bkNotesP svg')],plan=pg.querySelector('.bkBoardP svg');
    const shrink=(svs,f)=>{for(const sv of svs)for(const a of['width','height'])sv.setAttribute(a,(parseFloat(sv.getAttribute(a))*f).toFixed(1)+'mm');changed++};
    for(let t=0;t<8;t++){const pr=pg.getBoundingClientRect(),pb=pr.bottom-parseFloat(getComputedStyle(pg).paddingBottom),
        lim=Math.min(ft?ft.getBoundingClientRect().top:pb,ft?pb-ft.getBoundingClientRect().height:pb)-1;
      /* Raster, das aus seinem eigenen Paneel ragt */
      let f=1;for(const sv of notes){const pr=sv.closest('.bkP').getBoundingClientRect(),r=sv.getBoundingClientRect(),pad=12;f=Math.min(f,(pr.bottom-pad-r.top)/r.height,(pr.right-pad-Math.max(r.left,pr.left+pad))/r.width)}
      if(f<.999){shrink(notes,Math.max(.4,f-.01));continue}
      /* Bordregeln und Bericht ragen unter das Notizraster: der Plan oben wird kleiner, damit beide Seiten auf derselben Höhe enden */
      const rc=pg.querySelector('.bkRight'),ov=rc?rc.scrollHeight-rc.clientHeight:0;
      if(ov>1&&plan){const h=plan.getBoundingClientRect().height;shrink([plan],Math.max(.5,(h-ov-2)/h));continue}
      /* Paneel über der Fußzeile: verkleinert wird das Raster, wenn es selbst unten liegt, sonst der Plan */
      let worst=null,over=0;for(const el of pg.querySelectorAll('.bkP')){const o=el.getBoundingClientRect().bottom-lim;if(o>over){over=o;worst=el}}
      if(over<=2)break;
      const sv=worst.classList.contains('bkNotesP')&&notes.length?notes:plan?[plan]:notes;if(!sv.length)break;
      const h=sv[0].getBoundingClientRect().height;shrink(sv,Math.max(.5,(h-over-2)/h))}}
  return changed}
function cosmodokuBookRender(opt){cosmodokuBookOpt=opt||{};document.body.className='cosmodokuBook';const st=document.createElement('style');st.textContent=COSMODOKU_BOOK_CSS+(cosmodokuBookOpt.split?cosmodokuBookGrayCss():'');document.head.appendChild(st);
  document.body.innerHTML=cosmodokuBookHtml();window.scrollTo(0,0);return document.querySelectorAll('.bkPage').length}
