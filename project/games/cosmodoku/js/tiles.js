/* ================= Cosmodoku: Böden, Außenflächen und Wände je Ort =================
   Jeder Ort hat einen eigenen Boden, der über der Farbe des Moduls liegt, drei Varianten der Außenfläche
   und eine eigene Wandfarbe. Eine Kachel ist 40 × 40 groß. Der Plan im Spiel nutzt die Kacheln als Hintergrundbild,
   das Rätselbuch setzt sie als Bild in den Plan. drift ist eine Schicht, die im Spiel langsam über die Außenflächen zieht. */
const COSMODOKU_TILES={
  /* Mars, Ares-Basis: verschraubte Fertigplatten */
  mars:{wall:'#2b1a14',
    floor:`<path d="M1 39V1h38" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.4"/><path d="M39 1v38H1" fill="none" stroke="rgba(60,30,20,.2)" stroke-width="1.4"/>
      <g fill="rgba(60,30,20,.22)"><circle cx="5" cy="5" r="1.3"/><circle cx="35" cy="5" r="1.3"/><circle cx="5" cy="35" r="1.3"/><circle cx="35" cy="35" r="1.3"/></g>
      <path d="M20 14v12M14 20h12" stroke="rgba(60,30,20,.06)" stroke-width="1"/>`,
    out:[`<rect width="40" height="40" fill="#c8673f"/><path d="M0 12q10-6 20 0t20 0M0 27q10-6 20 0t20 0" fill="none" stroke="#e08a5c" stroke-width="2"/><path d="M0 15q10-6 20 0t20 0M0 30q10-6 20 0t20 0" fill="none" stroke="#a9512f" stroke-width="1.2" opacity=".7"/>`,
      `<rect width="40" height="40" fill="#c46340"/><path d="M0 8q10-5 20 0t20 0M0 34q10-5 20 0t20 0" fill="none" stroke="#dd8558" stroke-width="1.6"/><path d="M11 25l5-7 6-1 5 4 3 5z" fill="#8f4128"/><path d="M16 18l6-1 5 4" fill="none" stroke="#e7a079" stroke-width="1.2"/><circle cx="31" cy="12" r="1.4" fill="#8f4128"/>`,
      `<rect width="40" height="40" fill="#cb6b42"/><path d="M0 20q10-6 20 0t20 0" fill="none" stroke="#e38f60" stroke-width="2.2"/><path d="M0 23q10-6 20 0t20 0" fill="none" stroke="#a9512f" stroke-width="1.2" opacity=".7"/><g fill="#9c4a2d"><circle cx="8" cy="33" r="1.5"/><circle cx="29" cy="7" r="1.1"/><circle cx="33" cy="32" r="2"/></g>`],
    drift:`<g stroke="rgba(255,226,196,.5)" stroke-width="1.1" stroke-linecap="round"><path d="M2 6h9M22 14h12M8 25h7M27 33h9M15 38h5"/></g>`},
  /* Mond, Kraterstation Selene: gedruckter Regolithbeton in Schichten */
  mond:{wall:'#1f222b',
    floor:`<g stroke="rgba(40,44,60,.09)" stroke-width="1"><path d="M0 5h40M0 10h40M0 15h40M0 20h40M0 25h40M0 30h40M0 35h40"/></g><path d="M0 .7h40" stroke="rgba(255,255,255,.5)" stroke-width="1.4"/>
      <g fill="rgba(40,44,60,.14)"><circle cx="9" cy="13" r=".8"/><circle cx="27" cy="7" r=".7"/><circle cx="31" cy="27" r=".9"/><circle cx="14" cy="32" r=".7"/></g>`,
    out:[`<rect width="40" height="40" fill="#7d8090"/><circle cx="22" cy="21" r="10" fill="#6c6f7e"/><path d="M13 26a10 10 0 0 0 18-1" fill="none" stroke="#9fa2b0" stroke-width="2"/><path d="M14 15a10 10 0 0 1 15-2" fill="none" stroke="#5d606d" stroke-width="1.6"/><g fill="#6f7282"><circle cx="5" cy="6" r="1.2"/><circle cx="35" cy="36" r="1"/></g>`,
      `<rect width="40" height="40" fill="#7a7d8c"/><g fill="#8b8e9c"><circle cx="8" cy="9" r="1"/><circle cx="30" cy="16" r="1.3"/><circle cx="17" cy="31" r=".9"/><circle cx="34" cy="33" r="1.1"/></g><circle cx="11" cy="24" r="4.5" fill="#6a6d7b"/><path d="M7.5 26.5a4.5 4.5 0 0 0 8-.5" fill="none" stroke="#9ea1ae" stroke-width="1.3"/>`,
      `<rect width="40" height="40" fill="#80838f"/><circle cx="29" cy="11" r="6" fill="#6d707e"/><path d="M23.5 13a6 6 0 0 0 11 1" fill="none" stroke="#a0a3b0" stroke-width="1.5"/><circle cx="12" cy="30" r="3" fill="#6d707e"/><path d="M9.5 31.5a3 3 0 0 0 5.2 0" fill="none" stroke="#a0a3b0" stroke-width="1.1"/><circle cx="6" cy="10" r="1" fill="#6f7282"/>`]},
  /* Erdorbit, Station Hestia: Gitterroste über Leitungen */
  orbit:{wall:'#0e1630',
    floor:`<rect x="3" y="3" width="34" height="34" rx="2" fill="none" stroke="rgba(30,40,80,.18)" stroke-width="1.2"/><g fill="rgba(30,40,80,.1)">${[8,14,20,26,32].map(y=>[8,14,20,26,32].map(x=>`<rect x="${x-1.6}" y="${y-1.6}" width="3.2" height="3.2" rx=".6"/>`).join('')).join('')}</g><path d="M3 3h34" stroke="rgba(255,255,255,.55)" stroke-width="1.2"/>`,
    out:[`<rect width="40" height="40" fill="#232a55"/><g fill="#fff"><circle cx="7" cy="9" r=".8" opacity=".8"/><circle cx="26" cy="5" r=".6" opacity=".6"/><circle cx="33" cy="22" r=".9"/><circle cx="14" cy="28" r=".6" opacity=".7"/><circle cx="22" cy="36" r=".7" opacity=".5"/></g>`,
      `<rect width="40" height="40" fill="#262e5c"/><path d="M20 12l1.6 6.4L28 20l-6.4 1.6L20 28l-1.6-6.4L12 20l6.4-1.6z" fill="#e9ecff" opacity=".85"/><g fill="#fff" opacity=".6"><circle cx="6" cy="33" r=".7"/><circle cx="34" cy="7" r=".6"/></g>`,
      `<rect width="40" height="40" fill="#212851"/><circle cx="12" cy="14" r="11" fill="#3c3f7d" opacity=".35"/><g fill="#fff"><circle cx="30" cy="12" r=".7" opacity=".7"/><circle cx="9" cy="31" r=".9"/><circle cx="31" cy="33" r=".6" opacity=".6"/></g>`],
    drift:`<g fill="#fff" opacity=".55"><circle cx="5" cy="31" r=".6"/><circle cx="19" cy="11" r=".5"/><circle cx="33" cy="25" r=".7"/></g>`},
  /* Asteroidengürtel, Bergbauschiff Pallas: Riffelblech */
  guertel:{wall:'#24190f',
    floor:`${[[5,5,45],[15,15,-45],[25,5,-45],[35,15,45],[5,25,-45],[15,35,45],[25,25,45],[35,35,-45]].map(([x,y,a])=>`<rect x="${x-4}" y="${y-1.3}" width="8" height="2.6" rx="1.3" fill="rgba(70,50,30,.16)" transform="rotate(${a} ${x} ${y})"/><path d="M${x-3} ${y-1}h6" stroke="rgba(255,255,255,.4)" stroke-width=".7" transform="rotate(${a} ${x} ${y})"/>`).join('')}<path d="M1 39V1h38" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="1.2"/><path d="M39 1v38H1" fill="none" stroke="rgba(70,50,30,.2)" stroke-width="1.2"/>`,
    out:[`<rect width="40" height="40" fill="#6f5c49"/><path d="M0 14l12-5 10 6 18-4V0H0z" fill="#7d6a55"/><path d="M0 30l14 3 9-7 17 4v10H0z" fill="#5f4e3d"/><path d="M12 9l10 6 18-4M14 33l9-7 17 4" fill="none" stroke="#8f7a62" stroke-width="1.1"/>`,
      `<rect width="40" height="40" fill="#75614d"/><path d="M5 0l6 12-4 9 9 8-3 11M28 0l-3 10 9 7" fill="none" stroke="#4d3f31" stroke-width="1.4"/><circle cx="29" cy="30" r="3.2" fill="#4d3f31"/><circle cx="29" cy="30" r="1.4" fill="#2f261d"/>`,
      `<rect width="40" height="40" fill="#7a6652"/><path d="M0 22l9-4 8 3 9-6 14 2v23H0z" fill="#6a5643"/><path d="M0 22l9-4 8 3 9-6 14 2" fill="none" stroke="#927c63" stroke-width="1.2"/><g fill="#5a4938"><circle cx="9" cy="8" r="1.6"/><circle cx="30" cy="31" r="1.2"/></g>`],
    drift:`<g fill="rgba(240,220,190,.4)"><circle cx="6" cy="9" r=".9"/><circle cx="25" cy="22" r=".7"/><circle cx="14" cy="35" r=".8"/></g>`},
  /* Europa, Eisbohrstation Thera: gesteppte Isolierung */
  europa:{wall:'#0f2d3c',
    floor:`<path d="M0 10L10 0M0 30L30 0M10 40L40 10M30 40L40 30M0 10l30 30M0 30l10 10M10 0l30 30M30 0l10 10" stroke="rgba(30,60,80,.13)" stroke-width="1.1" fill="none"/><g fill="rgba(30,60,80,.18)"><circle cx="20" cy="0" r="1.1"/><circle cx="0" cy="20" r="1.1"/><circle cx="20" cy="20" r="1.1"/><circle cx="40" cy="20" r="1.1"/><circle cx="20" cy="40" r="1.1"/></g>`,
    out:[`<rect width="40" height="40" fill="#8fb9d0"/><path d="M0 14l9-2 6 7 9-3 7 6 9-1" fill="none" stroke="#f3fbff" stroke-width="1.3"/><path d="M15 19l-2 9 6 12M24 16l3-16" fill="none" stroke="#d8eef8" stroke-width=".9"/>`,
      `<rect width="40" height="40" fill="#93bed4"/><path d="M0 0h18L8 16 0 12z" fill="#a9cfe1"/><path d="M40 40H22l9-14 9 3z" fill="#7fadc5"/><path d="M8 16l10-16M22 40l9-14 9 3" fill="none" stroke="#f3fbff" stroke-width="1.1"/>`,
      `<rect width="40" height="40" fill="#8cb6cd"/><path d="M6 40l8-15 13-3 7-22" fill="none" stroke="#f3fbff" stroke-width="1.2"/><path d="M14 25l-14-5M27 22l13 6" fill="none" stroke="#d8eef8" stroke-width=".9"/><circle cx="32" cy="35" r="1.6" fill="#b9dbea"/>`],
    drift:`<g stroke="rgba(255,255,255,.75)" stroke-width="1" stroke-linecap="round"><path d="M3 8h5M20 18h7M9 29h4M30 35h6M31 6h3"/></g>`},
  /* Saturn, Ringobservatorium: helle Sechseckplatten mit Leuchtpunkten */
  saturn:{wall:'#1b1430',
    floor:`<path d="M10 2.7h20l10 17.3-10 17.3H10L0 20z" fill="none" stroke="rgba(40,30,80,.13)" stroke-width="1.1"/><circle cx="20" cy="20" r="1.4" fill="rgba(255,200,87,.55)"/><path d="M10 2.7h20" stroke="rgba(255,255,255,.55)" stroke-width="1.2"/>`,
    out:[`<rect width="40" height="40" fill="#463a66"/><path d="M-4 30L44 6M-4 38L44 14" stroke="#5d4f82" stroke-width="3"/><g fill="#d9cfee"><circle cx="9" cy="10" r=".8"/><circle cx="31" cy="31" r="1"/><circle cx="21" cy="21" r=".6"/></g>`,
      `<rect width="40" height="40" fill="#4b3f6b"/><path d="M-4 22L44 -2M-4 46L44 22" stroke="#5f5185" stroke-width="2.4"/><g fill="#a99ac9"><circle cx="13" cy="27" r="1.6"/><circle cx="30" cy="12" r="1.1"/><circle cx="34" cy="35" r=".8"/></g>`,
      `<rect width="40" height="40" fill="#483c68"/><path d="M-4 34L44 10" stroke="#615387" stroke-width="5" opacity=".7"/><g fill="#e9e1ff"><circle cx="7" cy="30" r=".7"/><circle cx="28" cy="7" r=".9"/></g><circle cx="22" cy="24" r="2.2" fill="#8b7db3"/>`],
    drift:`<g fill="rgba(233,225,255,.6)"><circle cx="4" cy="26" r=".8"/><circle cx="17" cy="19" r=".6"/><circle cx="31" cy="12" r=".9"/><circle cx="38" cy="8" r=".5"/></g>`},
  /* Ares, Wohnring: gebogene Bodenplatten mit Lichtleiste, draußen der schwarze Raum zwischen den Planeten */
  ares:{wall:'#10131f',
    floor:`<path d="M0 1h40" stroke="rgba(255,255,255,.55)" stroke-width="1.4"/><path d="M0 39.3h40" stroke="rgba(20,26,44,.18)" stroke-width="1.4"/>
      <path d="M0 13q20 3 40 0M0 27q20 3 40 0" fill="none" stroke="rgba(20,26,44,.09)" stroke-width="1"/><rect x="17" y="18" width="6" height="2" rx="1" fill="rgba(253,217,107,.5)"/>`,
    out:[`<rect width="40" height="40" fill="#151a2c"/><g fill="#f3e9cf"><circle cx="8" cy="9" r=".9"/><circle cx="29" cy="25" r=".6"/><circle cx="18" cy="34" r=".7"/></g>`,
      `<rect width="40" height="40" fill="#131828"/><g fill="#94aed3"><circle cx="31" cy="8" r=".8"/><circle cx="12" cy="27" r="1"/></g><path d="M22 18l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1z" fill="#fdd96b" opacity=".8"/>`,
      `<rect width="40" height="40" fill="#171c30"/><g fill="#f3e9cf"><circle cx="5" cy="31" r=".7"/><circle cx="24" cy="12" r=".9"/><circle cx="35" cy="36" r=".6"/></g><path d="M-4 30L44 22" stroke="#231742" stroke-width="5" opacity=".7"/>`],
    drift:`<g fill="rgba(243,233,207,.55)"><circle cx="6" cy="20" r=".7"/><circle cx="25" cy="7" r=".6"/><circle cx="34" cy="30" r=".8"/></g>`},
  /* Erde, Missionskontrolle: Parkett drinnen. Der Garten ist ein Raum wie jeder andere, die Außenkacheln zeigen Wiese für den Fall, dass ein Feld draußen bleibt. */
  erde:{wall:'#26301f',
    floor:`<path d="M0 10h40M0 20h40M0 30h40" stroke="rgba(90,60,30,.1)" stroke-width="1"/><path d="M14 0v10M30 10v10M8 20v10M24 30v10" stroke="rgba(90,60,30,.08)" stroke-width="1"/><path d="M0 1h40" stroke="rgba(255,255,255,.5)" stroke-width="1.4"/>`,
    out:[`<rect width="40" height="40" fill="#8cc46e"/><g stroke="#5f9e4a" stroke-width="1.4" stroke-linecap="round"><path d="M8 12l1-4M10 12l1.5-3M26 30l1-4M28 30l1.6-3M30 15l1-3"/></g>`,
      `<rect width="40" height="40" fill="#86be68"/><g stroke="#5f9e4a" stroke-width="1.4" stroke-linecap="round"><path d="M14 24l1-4M16 24l1.4-3M32 8l1-3"/></g><circle cx="9" cy="33" r="1.8" fill="#f3e9cf"/><circle cx="9" cy="33" r=".7" fill="#fdd96b"/>`,
      `<rect width="40" height="40" fill="#90c873"/><g stroke="#5f9e4a" stroke-width="1.4" stroke-linecap="round"><path d="M6 30l1-4M22 14l1-4M24 14l1.4-3M34 28l1-3"/></g>`],
    drift:`<g fill="rgba(255,255,255,.35)"><circle cx="7" cy="12" r="1"/><circle cx="27" cy="31" r=".8"/></g>`}};
const cosmodokuTileCache={};
/* Kachel als SVG-Text. kind: floor, out (mit Variante v) oder drift */
function cosmodokuTileSvg(theme,kind,v){const T=COSMODOKU_TILES[theme]||COSMODOKU_TILES.mars,b=kind==='out'?T.out[(v||0)%T.out.length]:T[kind];
  return b?`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="40" height="40">${b}</svg>`:''}
/* Kachel als Adresse für CSS-Hintergründe und Bilder */
function cosmodokuTileUrl(theme,kind,v){const k=theme+kind+(v||0);if(!(k in cosmodokuTileCache)){const s=cosmodokuTileSvg(theme,kind,v);cosmodokuTileCache[k]=s?'data:image/svg+xml,'+encodeURIComponent(s).replace(/'/g,'%27'):''}return cosmodokuTileCache[k]}
/* Welche Variante der Außenfläche ein Feld bekommt: gleichmäßig verteilt, aber ohne erkennbares Muster */
const cosmodokuTileVar=(x,y)=>(x*7+y*13+((x*y)>>1))%3;
