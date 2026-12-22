/* ================= Cosmodoku: Spielregeln, Generator, Löser, Tagesdienst und Wertung =================
   Diese Datei kennt keinen Browser. Alles, was über Lösung, Eindeutigkeit, Schwierigkeit, Sterne und Erfolge entscheidet, steht hier und wird in tests/unit/cosmodoku-*.test.js geprüft.
   Das Rätsel: Ein N×N-Grundriss einer Basis mit Modulen, Objekten und Außenfeldern. N Crewmitglieder stehen so, dass in jeder Zeile und jeder Spalte genau eine Person steht.
   Niemand steht draußen oder auf einem sperrenden Objekt. Hinweise legen die Aufstellung eindeutig fest. Wer allein im Zielmodul beim Zielobjekt stand, war es.
   Felder sind Zahlen i = Zeile*N + Spalte. Ein Rätsel ist ein schlichtes Objekt, das sich als JSON speichern lässt:
   {N, map:[N Zeichenketten, '#' heißt draußen], mods:{Buchstabe:Modultyp}, obj:{"z,s":Objekttyp}, crew:[Namen], clues:[{k,a,t?}], culpritMod:Buchstabe,
    goal?:Zielschlüssel, theme?:Ort, shade?:[Felder im Funkschatten], fog?:Zahl der anfangs lesbaren Hinweise, rules?:[Sonderregeln],
    decks?:2 (zwei Decks nebeneinander, jede Zeile der Karte ist dann N*2 Zeichen lang), cap?:2 (zwei Personen pro Zeile und Spalte), noTouch?:true, two?:true (zwei Täter)}
   Bei zwei Decks gilt die Regel „eine Person pro Zeile und Spalte“ auf jedem Deck für sich. Ein Feld ist dann i = Zeile*W + Spalte mit W = N*decks. */
/* In Node (Regeltests, Werkzeuge) fehlen Rahmen und eingebettete Texte: dann hier laden */
if(typeof module!=='undefined'&&typeof I18n==='undefined'){global.I18n=require('../../shell/js/i18n.js');I18n.add('de',require('./i18n/de.json'))}
if(typeof module!=='undefined'&&typeof mulberry32==='undefined')Object.assign(global,require('../../shell/lib/rng.js'));

/* Modultypen: Anzeigename, Ortsangabe für Hinweise, Bodenfarbe und welche Objekte darin stehen können (Typ, höchstens Anzahl) */
const COSMODOKU_MODS={
  quartiere:{col:'#dccbf3',objs:[['koje',2],['spind',1]]},
  kommando:{col:'#b8d8f5',objs:[['konsole',1],['sitz',1]]},
  gewaechshaus:{col:'#c3e8c0',objs:[['beet',3]]},
  schleuse:{col:'#e9e9ec',objs:[['anzug',1]]},
  labor:{col:'#f8e39a',objs:[['mikroskop',1],['fenster',1]]},
  werkstatt:{col:'#f2b5aa',objs:[['werkbank',1]]},
  kantine:{col:'#fdce98',objs:[['tisch',2],['sitz',1]]},
  lager:{col:'#d9c7ae',objs:[['kiste',2]]},
  funkraum:{col:'#ace2dc',objs:[['funk',1],['sitz',1]]},
  kranken:{col:'#f8cbe0',objs:[['liege',1]]},
  observatorium:{col:'#a9b6ee',objs:[['teleskop',1],['fenster',1]]},
  fitness:{col:'#d6ec95',objs:[['laufband',1]]},
  /* Nur auf der Erde (Missionskontrolle): only begrenzt sie auf ein Thema, sonst landen sie nie im Vorrat des Generators */
  kontrollraum:{col:'#b8d8f5',objs:[['konsole',2],['sitz',1]],only:'erde'},
  kaffeekueche:{col:'#fdce98',objs:[['tisch',1],['sitz',1]],only:'erde'},
  garten:{col:'#bfe3a4',objs:[['bank',2],['beet',2],['baum',1]],only:'erde'}};
/* Module, die der Generator für ein Thema nimmt. Auf der Erde ersetzen Kontrollraum und Kaffeeküche Funkraum und Kantine, Schleuse und Observatorium gibt es dort nicht. */
const COSMODOKU_NOT_ON={erde:['funkraum','kantine','schleuse','observatorium']};
const cosmodokuModPool=theme=>Object.keys(COSMODOKU_MODS).filter(t=>{const m=COSMODOKU_MODS[t];if(m.only)return m.only===theme&&t!=='garten';return!(COSMODOKU_NOT_ON[theme]||[]).includes(t)});
/* Objekte: block heißt, dort kann niemand stehen. art ist der Artikel im Dativ für Meldungen, next die Wendung für „neben …“, on die Wendung für „steht darauf“ */
const COSMODOKU_OBJS={
  koje:{block:false},
  spind:{block:true},
  konsole:{block:true},
  sitz:{block:false},
  beet:{block:true},
  anzug:{block:false},
  mikroskop:{block:true},
  fenster:{block:false},
  werkbank:{block:true},
  sauerstoff:{block:true},
  tisch:{block:true},
  kiste:{block:true},
  funk:{block:true},
  liege:{block:false},
  teleskop:{block:true},
  laufband:{block:true},
  vorrat:{block:true},
  sender:{block:true},
  probe:{block:true},
  bank:{block:false},
  baum:{block:true}};
/* Was passiert ist: Zielobjekt, Zielmodul und die Texte rund um die Frage nach dem Täter */
const COSMODOKU_GOALS={
  sauerstoff:{obj:'sauerstoff',mod:'werkstatt'},
  vorrat:{obj:'vorrat',mod:'lager'},
  sender:{obj:'sender',mod:'funkraum'},
  probe:{obj:'probe',mod:'labor'}};
/* Orte: Farbe der Außenfelder, ihr Name und die Regel dazu */
const COSMODOKU_THEMES={
  mars:{out:'#c8673f'},
  mond:{out:'#7d8090'},
  orbit:{out:'#2a3160',deco:'stern',modul:1},
  guertel:{out:'#7a6652',modul:1},
  europa:{out:'#8fb9d0',deco:'eis'},
  saturn:{out:'#4b3f6b',deco:'stern',modul:1},
  ares:{out:'#151a2c',deco:'stern',modul:1},
  erde:{out:'#8cc46e'}};
const COSMODOKU_DECKS=[],COSMODOKU_DECK_KEYS=['oben','unten'];
const COSMODOKU_CREW=[
  {id:'Vega',col:'#7b6cf6'},{id:'Orion',col:'#3fa57a'},{id:'Lyra',col:'#e3a33a'},
  {id:'Atlas',col:'#d9534f'},{id:'Nova',col:'#3b8ed0'},{id:'Kepler',col:'#b061c7'},
  {id:'Juno',col:'#e0679a'},{id:'Sirius',col:'#5b6d92'},{id:'Ida',col:'#2fa3a3'},{id:'Rigel',col:'#a3843f'},
  {id:'Castor',col:'#8a5a3c'},{id:'Mira',col:'#6d8f2e'},{id:'Elara',col:'#e2733a'},{id:'Pollux',col:'#3f4fb5'},{id:'Theia',col:'#b54a8a'},{id:'Deneb',col:'#7a8794'}];
const COSMODOKU_DIFFS=['leicht','mittel','knifflig'];
const COSMODOKU_UNARY={in:1,notin:1,on:1,next:1,shade:1,lit:1,deck:1};

/* Der handgebaute erste Fall. Hinweise mit eigenem Text t nutzen {Name} als Platzhalter. */
/* Einführung: ein winziger Fall mit vier Leuten, den das Tutorial Schritt für Schritt begleitet */
const COSMODOKU_TUT={id:'tut',par:120,est:[60,150],N:4,map:['LLKK','GGKK','GGWW','GGWW'],
  mods:{L:'labor',K:'kommando',G:'gewaechshaus',W:'werkstatt'},obj:{'0,0':'mikroskop','0,3':'konsole','1,2':'sitz','3,0':'beet','2,3':'werkbank','3,3':'sauerstoff'},
  crew:['Vega','Orion','Lyra','Atlas'],culpritMod:'W',goal:'sauerstoff',
  clues:[{k:'in',a:['Vega','L']},{k:'next',a:['Orion','konsole']},{k:'in',a:['Lyra','G']}]};
const COSMODOKU_FALL1={id:'fall1',par:250,est:[153,394],N:6,
  map:['QQKKKK','QQKKK#','GGSSLL','GGSSLL','#GWWLL','##WWW#'],
  mods:{Q:'quartiere',K:'kommando',G:'gewaechshaus',S:'schleuse',L:'labor',W:'werkstatt'},
  obj:{'0,1':'spind','0,3':'konsole','0,0':'koje','1,0':'koje','1,3':'sitz','2,0':'beet','3,1':'beet','2,5':'mikroskop','3,5':'fenster','2,2':'anzug','4,3':'werkbank','5,3':'sauerstoff'},
  crew:['Vega','Orion','Lyra','Atlas','Nova','Kepler'],tracks:[18],culpritMod:'W',
  clues:[{k:'next',a:['Nova','spind'],own:'cosmodoku.fall.mars-1.hinweis.0'},{k:'in',a:['Orion','G']},{k:'north',a:['Kepler','Nova']},
    {k:'in',a:['Vega','S'],own:'cosmodoku.fall.mars-1.hinweis.3'},{k:'north',a:['Lyra','Atlas']},{k:'west',a:['Lyra','Kepler']}]};

/* Ziel und Ort eines Rätsels, mit den Vorgaben für ältere Spielstände */
const cosmodokuGoal=def=>COSMODOKU_GOALS[def.goal||'sauerstoff'];
const cosmodokuTheme=def=>COSMODOKU_THEMES[def.theme||'mars'];

/* Ergänzt ein Rätsel um Nachschlagetabellen. Das Ergebnis ist ein neues Objekt, das Original bleibt speicherbar. */
function cosmodokuPrep(def){const P=JSON.parse(JSON.stringify(def)),N=P.N,dk=P.decks||1,W=N*dk;P.W=W;P.dk=dk;P.cap=P.cap||1;P.RK=N*dk;P.CK=W;
  P.modOf=[];P.walk=[];P.objAt=[];P.free=[];P.nb=[];P.rowKey=[];P.colKey=[];P.deckOf=[];P.shadeOf=new Array(N*W).fill(false);for(const i of P.shade||[])P.shadeOf[i]=true;
  for(let r=0;r<N;r++)for(let c=0;c<W;c++){const i=r*W+c,m=P.map[r][c],o=P.obj[r+','+c]||null,d=Math.floor(c/N);P.modOf[i]=m;P.objAt[i]=o;P.deckOf[i]=d;P.rowKey[i]=d*N+r;P.colKey[i]=c;
    P.walk[i]=m!=='#'&&!(o&&COSMODOKU_OBJS[o].block);if(P.walk[i])P.free.push(i)}
  /* Spuren (Staub oder Erde an den Schuhen): Auf diesen Feldern stand sicher jemand. Bei einer Person je Zeile und Spalte bleibt der Rest von Zeile und Spalte leer. */
  /* Grundregel Raum: höchstens eine Person pro Raum, außer der Fall erlaubt geteilte Räume (def.teilen, Sonderregel). Gibt es so viele Räume wie Personen, steht in jedem genau eine. */
  P.einzeln=!P.teilen;
  if(P.tracks&&P.tracks.length){const tr=new Set(P.tracks);P.free=P.free.filter(i=>tr.has(i)||!P.tracks.some(t=>P.rowKey[t]===P.rowKey[i]||P.colKey[t]===P.colKey[i]||P.einzeln&&P.modOf[t]===P.modOf[i]))}
  P.roomList=[...new Set(P.free.map(i=>P.modOf[i]))];P.roomsFull=P.einzeln&&P.roomList.length===P.crew.length;
  for(let i=0;i<N*W;i++){const r=Math.floor(i/W),c=i%W,l=[];if(r>0)l.push(i-W);if(r<N-1)l.push(i+W);if(c%N>0)l.push(i-1);if(c%N<N-1)l.push(i+1);P.nb.push(l)}
  P.pidx={};P.crew.forEach((id,k)=>P.pidx[id]=k);return P}
/* Schwierigkeit von 1 bis 5 nach der Zielzeit des KI-Spielers (Sekunden), damit Buch und Kapitel sie einheitlich angeben */
const COSMODOKU_LEVELS=[315,525,840,1400];
const cosmodokuLevel=def=>1+COSMODOKU_LEVELS.filter(t=>(def.par||0)>t).length;
/* Farbabstand zweier Raumfarben (CIE-Lab, Delta E 76). Nachbarräume sollen sich deutlich unterscheiden, damit man die Räume nicht nur an der Wand erkennt. */
function cosmodokuLab(h){const f=c=>{c=parseInt(h.slice(c,c+2),16)/255;return c>.04045?((c+.055)/1.055)**2.4:c/12.92},r=f(1),g=f(3),b=f(5),t=v=>v>.008856?Math.cbrt(v):7.787*v+16/116,
  X=t((r*.4124+g*.3576+b*.1805)/.95047),Y=t(r*.2126+g*.7152+b*.0722),Z=t((r*.0193+g*.1192+b*.9505)/1.08883);return[116*Y-16,500*(X-Y),200*(Y-Z)]}
const cosmodokuColDist=(a,b)=>{const p=cosmodokuLab(a),q=cosmodokuLab(b);return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])};
/* Verteilt die Raumarten so um, dass benachbarte Räume möglichst verschiedene Farben haben. adj: Paare benachbarter Räume, fix: Raum, dessen Art feststeht (Zielraum),
   pool: alle erlaubten Arten. Getauscht wird mit einem anderen Raum oder einer unbenutzten Art, solange der kleinste Abstand unter Nachbarn wächst. */
function cosmodokuSpreadColors(typeOf,adj,fix,pool,unique){const col=t=>COSMODOKU_MODS[t].col,worst=()=>adj.reduce((m,[a,b])=>Math.min(m,cosmodokuColDist(col(typeOf[a]),col(typeOf[b]))),99);
  for(let it=0;it<40;it++){const w=worst();if(w>=22)break;let best=null;
    for(let q=0;q<typeOf.length;q++){if(q===fix)continue;const was=typeOf[q];
      for(const t of pool){if(t===was)continue;const other=unique?typeOf.indexOf(t):-1;if(other===fix)continue;typeOf[q]=t;if(other>=0)typeOf[other]=was;const v=worst();if(!best||v>best.v)best={q,t,other,v};typeOf[q]=was;if(other>=0)typeOf[other]=t}}
    if(!best||best.v<=w+.01)break;const was=typeOf[best.q];typeOf[best.q]=best.t;if(best.other>=0)typeOf[best.other]=was}
  return typeOf}
/* Sonderregeln eines Falls, die Buch und App beim Aufschlagen als Marke zeigen (Texte unter cosmodoku.sonder.*) */
const cosmodokuSpecials=def=>[def.liar?'luege'+def.liar:null,def.ask==='luege'?'frage_luege':null,def.teilen&&def.cap!==2?'teilen':null,def.two?'komplizen':null,def.fog?(def.theme==='europa'||!def.theme?'nebel':'rauschen'):null].filter(Boolean);
/* Welche Grundregel gilt: voll (zwei pro Zeile und Spalte), decks (zwei Decks), geteilt (Räume dürfen geteilt werden) oder basis (eine Person pro Zeile, Spalte und Raum) */
const cosmodokuRuleKey=def=>def.cap===2?'voll':def.decks?'decks':def.teilen?'geteilt':'basis';
/* Berühren sich zwei Felder, auch schräg? Nur auf demselben Deck. */
function cosmodokuTouch(P,v,w){const W=P.W;return v!==w&&P.deckOf[v]===P.deckOf[w]&&Math.abs(Math.floor(v/W)-Math.floor(w/W))<=1&&Math.abs(v%W-w%W)<=1}
/* Dürfen zwei Personen gleichzeitig auf v und w stehen? Eine Person pro Zeile und Spalte (bei voller Besatzung: nicht berühren) und, wo die Grundregel Raum gilt, nicht im selben Raum. */
function cosmodokuCompat(P,v,w){if(v===w)return false;if(P.cap===1&&(P.rowKey[v]===P.rowKey[w]||P.colKey[v]===P.colKey[w]))return false;if(P.noTouch&&cosmodokuTouch(P,v,w))return false;if(P.einzeln&&P.modOf[v]===P.modOf[w])return false;return true}
/* Hinweis über eine Person, geprüft an ihrem Feld v. „Neben“ und „schräg neben“ gelten nur im selben Raum, nie durch eine Wand hindurch. */
function cosmodokuUnary(P,cl,v){switch(cl.k){case'in':return P.modOf[v]===cl.a[1];case'notin':return P.modOf[v]!==cl.a[1];case'on':return P.objAt[v]===cl.a[1];case'next':return P.nb[v].some(n=>P.objAt[n]===cl.a[1]&&P.modOf[n]===P.modOf[v]);
  case'shade':return P.shadeOf[v];case'lit':return!P.shadeOf[v];case'deck':return P.deckOf[v]===cl.a[1]}return false}
/* Hinweis über zwei Personen an den Feldern v (erste) und w (zweite) */
function cosmodokuBinary(P,cl,v,w){const N=P.N,W=P.W;switch(cl.k){case'same':return P.modOf[v]===P.modOf[w];case'diff':return P.modOf[v]!==P.modOf[w];
  case'north':return Math.floor(v/W)<Math.floor(w/W);case'west':return v%W%N<w%W%N;case'diag':return P.deckOf[v]===P.deckOf[w]&&P.modOf[v]===P.modOf[w]&&Math.abs(Math.floor(v/W)-Math.floor(w/W))===1&&Math.abs(v%W-w%W)===1}return false}
/* Hinweis an einer vollständigen Aufstellung A (Feld je Person in Reihenfolge der Crew) */
function cosmodokuHolds(P,cl,A){const p=P.pidx[cl.a[0]];if(COSMODOKU_UNARY[cl.k])return cosmodokuUnary(P,cl,A[p]);
  if(cl.k==='alone'){const m=P.modOf[A[p]];return A.filter(x=>P.modOf[x]===m).length===1}return cosmodokuBinary(P,cl,A[p],A[P.pidx[cl.a[1]]])}

/* ---------- Aussagen, Lügen und Wahrheit ----------
   Wer spricht: by, sonst die erste Person im Hinweis. Verneinung einer Aussage als neue Aussage, wo es eine passende Form gibt, sonst null. */
const cosmodokuSpeaker=cl=>cl.by||cl.a[0];
function cosmodokuNeg(P,cl){const[a,b]=cl.a,by=cl.by?{by:cl.by}:{};switch(cl.k){
  case'in':return{k:'notin',a:[a,b],...by};case'notin':return{k:'in',a:[a,b],...by};case'shade':return{k:'lit',a:[a],...by};case'lit':return{k:'shade',a:[a],...by};
  case'same':return{k:'diff',a:[a,b],...by};case'diff':return{k:'same',a:[a,b],...by};case'deck':return P.dk===2?{k:'deck',a:[a,1-b],...by}:null;
  /* „a nördlich von b“ verneint heißt „b nördlich von a“. Die Aussage bleibt bei ihrem Sprecher. */
  case'north':case'west':return P.cap===1&&P.dk===1?{k:cl.k,a:[b,a],by:cl.by||a}:null}return null}
/* Welche Aussagen sind gelogen? lies (Liste), ältere Stände nur lie (eine Nummer) */
const cosmodokuLies=def=>def.lies||(def.lie!=null?[def.lie]:[]);
/* Was wirklich gilt: die Lügen verneint. Geht eine Verneinung nicht in Worte, fällt die Aussage weg. */
const cosmodokuTruth=(P,clues,lies)=>clues.flatMap((cl,i)=>lies.includes(i)?[cosmodokuNeg(P,cl)].filter(Boolean):[cl]);

/* Logikprüfung ohne Raten: Paarweise Verträglichkeit (Zeile, Spalte, Hinweise) und „nur eine Person kann in diese Zeile oder Spalte“.
   Liefert solved, die Restmengen D je Person, die Zahl der Runden, die Zahl der festen Personen und die Reihenfolge, in der Personen feststanden. */
function cosmodokuLogic(P,clues){const K=P.crew.length,cap=P.cap,D=[],bin=[],alone=new Array(K).fill(false);
  for(let p=0;p<K;p++){D.push(P.free.slice());bin.push([]);for(let q=0;q<K;q++)bin[p].push([])}
  for(const cl of clues){const p=P.pidx[cl.a[0]];if(COSMODOKU_UNARY[cl.k])D[p]=D[p].filter(v=>cosmodokuUnary(P,cl,v));else if(cl.k==='alone')alone[p]=true;
    else{const q=P.pidx[cl.a[1]];bin[p][q].push([cl,0]);bin[q][p].push([cl,1])}}
  const ok=(p,v,q,w)=>{if(!cosmodokuCompat(P,v,w))return false;if((alone[p]||alone[q])&&P.modOf[v]===P.modOf[w])return false;
    for(const[cl,rev]of bin[p][q])if(!(rev?cosmodokuBinary(P,cl,w,v):cosmodokuBinary(P,cl,v,w)))return false;return true};
  const order=[],fixed=new Array(K).fill(false);let rounds=0,changed=true;
  while(changed&&rounds<200){changed=false;rounds++;
    for(let p=0;p<K;p++)for(let q=0;q<K;q++){if(p===q)continue;const Dq=D[q],keep=D[p].filter(v=>Dq.some(w=>ok(p,v,q,w)));if(keep.length!==D[p].length){D[p]=keep;changed=true;if(!keep.length)return{solved:false,dead:true,D,rounds,order,fixed:order.length}}}
    /* Linienregel je Zeile und Spalte (bei zwei Decks je Deck): können nur so viele hinein, wie hinein müssen, stehen sie dort. Bei voller Besatzung zusätzlich: sind zwei sicher drin, bleibt die Linie für alle anderen zu. */
    for(let line=0;line<Math.max(P.RK,P.CK);line++)for(const ax of[0,1]){if(line>=(ax?P.CK:P.RK))continue;const key=ax?P.colKey:P.rowKey,at=v=>key[v]===line,can=[];for(let p=0;p<K;p++)if(D[p].some(at))can.push(p);
      if(can.length<cap)return{solved:false,dead:true,D,rounds,order,fixed:order.length};
      if(can.length===cap)for(const p of can){const keep=D[p].filter(at);if(keep.length!==D[p].length){D[p]=keep;changed=true}}
      if(cap>1){const must=can.filter(p=>D[p].every(at));if(must.length>cap)return{solved:false,dead:true,D,rounds,order,fixed:order.length};
        if(must.length===cap)for(const p of can){if(must.includes(p))continue;const keep=D[p].filter(v=>!at(v));if(keep.length!==D[p].length){D[p]=keep;changed=true;if(!keep.length)return{solved:false,dead:true,D,rounds,order,fixed:order.length}}}}}
    /* Raumregel: Muss jeder Raum besetzt sein und kann nur noch eine Person einen Raum erreichen, steht sie dort */
    if(P.roomsFull)for(const m of P.roomList){const can=[];for(let p=0;p<K;p++)if(D[p].some(v=>P.modOf[v]===m))can.push(p);
      if(!can.length)return{solved:false,dead:true,D,rounds,order,fixed:order.length};
      if(can.length===1){const p=can[0],keep=D[p].filter(v=>P.modOf[v]===m);if(keep.length!==D[p].length){D[p]=keep;changed=true}}}
    for(let p=0;p<K;p++)if(D[p].length===1&&!fixed[p]){fixed[p]=true;order.push(p)}}
  return{solved:D.every(d=>d.length===1),D,rounds,order,fixed:order.length}}

/* Vollständige Suche mit Zurücksetzen: zählt Lösungen bis limit. Unabhängige Gegenprobe zur Logikprüfung.
   Vorausprüfung: Für jede noch offene Person zählen nur Felder, die mit allen schon gesetzten Personen verträglich sind. Wer kein Feld mehr hat, beendet den Zweig sofort. */
function cosmodokuCount(P,clues,limit){limit=limit||2;const K=P.crew.length,cap=P.cap,D=[];for(let p=0;p<K;p++)D.push(P.free.slice());
  for(const cl of clues)if(COSMODOKU_UNARY[cl.k]){const p=P.pidx[cl.a[0]];D[p]=D[p].filter(v=>cosmodokuUnary(P,cl,v))}
  const rel=[];for(let p=0;p<K;p++)rel.push([]);const alone=new Array(K).fill(false);
  for(const cl of clues){if(COSMODOKU_UNARY[cl.k])continue;const p=P.pidx[cl.a[0]];if(cl.k==='alone'){alone[p]=true;continue}const q=P.pidx[cl.a[1]];rel[p].push([q,cl,0]);rel[q].push([p,cl,1])}
  const A=new Array(K).fill(-1),used=new Set(),rowU=new Array(P.RK).fill(0),colU=new Array(P.CK).fill(0),sols=[],placed=[];let nodes=0;
  const fits=(p,v)=>{if(used.has(v)||rowU[P.rowKey[v]]>=cap||colU[P.colKey[v]]>=cap)return false;
    for(const q of placed){const w=A[q];if(P.noTouch&&cosmodokuTouch(P,v,w))return false;if(P.einzeln&&P.modOf[v]===P.modOf[w])return false;if((alone[p]||alone[q])&&P.modOf[v]===P.modOf[w])return false}
    for(const[q,cl,rev]of rel[p]){const w=A[q];if(w<0)continue;if(!(rev?cosmodokuBinary(P,cl,w,v):cosmodokuBinary(P,cl,v,w)))return false}return true};
  (function rec(depth){if(sols.length>=limit)return;if(depth===K){sols.push(A.slice());return}
    let best=-1,bn=1e9,bv=null;for(let p=0;p<K;p++)if(A[p]<0){const vs=D[p].filter(v=>fits(p,v));if(vs.length<bn){bn=vs.length;best=p;bv=vs;if(!bn)return}}
    for(const v of bv){const r=P.rowKey[v],c=P.colKey[v];nodes++;A[best]=v;used.add(v);placed.push(best);rowU[r]++;colU[c]++;rec(depth+1);A[best]=-1;used.delete(v);placed.pop();rowU[r]--;colU[c]--;if(sols.length>=limit)return}})(0);
  return{count:sols.length,nodes,sols}}
/* Nebel: Mit den ersten fog Hinweisen plus einem weiteren je gesetzter Person muss immer mindestens eine weitere Person ohne Raten feststehen.
   Liefert true, wenn die Reihenfolge der Hinweise das garantiert. */
function cosmodokuFogOk(P,clues,fog){const m=clues.length;if(fog<1||fog>m)return false;for(let k=0;fog+k<=m;k++){const L=cosmodokuLogic(P,clues.slice(0,fog+k));if(L.dead||L.fixed<Math.min(k+1,P.crew.length))return false;if(fog+k===m&&!L.solved)return false}return true}

/* ---------- Fragen ----------
   Ohne def.q fragt ein Fall, wer allein (bei Komplizen: zu zweit) mit dem Zielobjekt im Zielmodul war. def.q stellt eine andere Frage, deren Antwort aus der eindeutigen Aufstellung folgt:
   obj   {k:'obj',a:Objekt}    Wer stand, saß oder lag auf diesem begehbaren Objekt? Genau eine Person.
   leer  {k:'leer'}            Welcher Raum war leer? Genau ein Modul ohne Person.
   zeuge {k:'zeuge',a:Person}  Wer war im selben Modul wie diese Person? Genau eine weitere Person.
   zahl  {k:'zahl',a:Modul}    Wie viele Personen waren in diesem Modul? Im Generator wählt opt.q.mod den Raum nach seiner Art. */
const COSMODOKU_QKIND={obj:'person',leer:'room',zeuge:'person',zahl:'number'};
const cosmodokuRooms=P=>Object.keys(P.mods).filter(m=>P.modOf.includes(m));
function cosmodokuAnswerOf(P,q,A){switch(q.k){
  case'obj':{const r=P.crew.filter((id,k)=>P.objAt[A[k]]===q.a);return r.length===1?r:null}
  case'leer':{const r=cosmodokuRooms(P).filter(m=>!A.some(v=>P.modOf[v]===m));return r.length===1?r[0]:null}
  case'zeuge':{const k=P.pidx[q.a];if(k==null)return null;const r=P.crew.filter((id,j)=>j!==k&&P.modOf[A[j]]===P.modOf[A[k]]);return r.length===1?r:null}
  case'zahl':return P.mods[q.a]?A.filter(v=>P.modOf[v]===q.a).length:null}return null}
/* Ein Hinweis, der die Antwort direkt ausspricht: wer auf dem Objekt war, wer im leeren Raum fehlte, wer mit der Person zusammen war, wer im gezählten Raum war */
function cosmodokuQDirect(P,cl,A){const q=P.q;if(!q)return false;const ans=cosmodokuAnswerOf(P,q,A);switch(q.k){
  /* Auch „stand neben einem Sitz“ über die Person auf dem Sitz verrät zu viel, wenn ein gleiches Objekt danebensteht */
  case'obj':return(cl.k==='on'||cl.k==='next'&&!!ans&&cl.a[0]===ans[0])&&cl.a[1]===q.a;
  case'leer':return(cl.k==='in'||cl.k==='notin')&&cl.a[1]===ans;
  case'zeuge':return cl.k==='same'&&cl.a.includes(q.a)&&!!ans&&cl.a.includes(ans[0]);
  case'zahl':return cl.k==='in'&&cl.a[1]===q.a}return false}
/* Wählt zu einer Aufstellung eine Frage der Art o.k mit eindeutiger Antwort; ohne o.a sucht sie selbst ein Objekt, eine Person oder einen Raum */
function cosmodokuQFor(P,o,A,rng){const ok=q=>cosmodokuAnswerOf(P,q,A)!=null;let opts;
  if(o.a!=null||o.k==='leer')opts=[{k:o.k,a:o.a}].map(q=>q.a==null?{k:q.k}:q);
  else if(o.k==='zahl'&&o.mod)opts=cosmodokuRooms(P).filter(m=>P.mods[m]===o.mod).map(a=>({k:'zahl',a}));
  else if(o.k==='obj')opts=[...new Set(Object.values(P.obj))].filter(t=>!COSMODOKU_OBJS[t].block).map(a=>({k:'obj',a}));
  else if(o.k==='zeuge')opts=P.crew.map(a=>({k:'zeuge',a}));
  else if(o.k==='zahl'){const n=m=>A.filter(v=>P.modOf[v]===m).length,rs=cosmodokuRooms(P).filter(m=>m!==P.culpritMod);opts=rs.filter(m=>n(m)>=2).map(a=>({k:'zahl',a}));if(!opts.length)opts=rs.filter(m=>n(m)===1).map(a=>({k:'zahl',a}))}
  return cosmodokuShuffle(rng,(opts||[]).filter(ok))[0]||null}
/* Prüft ein Rätsel vollständig: eindeutig, ohne Raten lösbar, Täter eindeutig, Nebel tragfähig. solution ist das Feld je Name. */
function cosmodokuCheck(def){const P=cosmodokuPrep(def),lies=def.liar?cosmodokuLies(def):[],truth=cosmodokuTruth(P,P.clues,lies),C=cosmodokuCount(P,truth,2),L=cosmodokuLogic(P,truth);let solution=null,culprit=null;
  const liar=lies.length?cosmodokuSpeaker(P.clues[lies[0]]):null;
  let culprits=[],answer=null;if(C.count===1){solution={};P.crew.forEach((id,k)=>solution[id]=C.sols[0][k]);
    if(def.ask==='luege'){culprits=[liar];culprit=liar}
    else if(def.q){const A=P.crew.map(id=>solution[id]),v=cosmodokuAnswerOf(P,def.q,A);if(v!=null){answer={k:COSMODOKU_QKIND[def.q.k],v};if(answer.k==='person'){culprits=v;culprit=v.join(' und ')}else culprit=String(v)}}
    else{culprits=P.crew.filter(id=>P.modOf[solution[id]]===P.culpritMod);if(culprits.length===(def.two?2:1))culprit=culprits.join(' und ');else culprits=[]}
    if(!answer&&culprit)answer={k:'person',v:culprits}}
  /* Lügner eindeutig: Jede andere Annahme, wer lügt, bricht ohne Raten zusammen.
     Stufe 1 und 2: genau eine Aussage ist falsch. Stufe 3: alle Aussagen einer Person sind falsch. */
  let liarOk=true;if(lies.length){const hyp=def.liar===3?[...new Set(P.clues.map(cosmodokuSpeaker))].filter(x=>x!==liar).map(x=>P.clues.map((c,i)=>cosmodokuSpeaker(c)===x?i:-1).filter(i=>i>=0))
      :P.clues.map((_,i)=>i).filter(i=>!lies.includes(i)).map(i=>[i]);
    liarOk=hyp.every(h=>cosmodokuLogic(P,cosmodokuTruth(P,P.clues,h)).dead)}
  return{unique:C.count===1,logical:L.solved,rounds:L.rounds,nodes:C.nodes,order:L.order.map(k=>P.crew[k]),solution,culprit,culprits,answer,liar,liarOk,fogOk:def.fog?cosmodokuFogOk(P,truth,def.fog):true}}

/* Hinweistext. nm formatiert einen Namen, zum Beispiel farbig. */
/* Text eines Hinweises aus der Sprachdatei. Ohne nm kommt reiner Text heraus. Mit nm kommt HTML heraus: nm(id) zeichnet einen Namen,
   aller übrige Text wird maskiert. ich: Ich-Form (für den Lügner), mit dem Namen davor. ich='karte': Ich-Form ohne Namen, für Karten, die den Namen schon tragen. Objekte und Module dürfen einen eigenen Satz haben, etwa hinweis.neben_objekt.koje. */
const COSMODOKU_HINT={in:'im_modul',notin:'nicht_im_modul',on:'auf_objekt',next:'neben_objekt',same:'selbes_modul',diff:'andere_module',north:'noerdlich',west:'westlich',diag:'schraeg_neben',alone:'allein',shade:'funkschatten',lit:'funkkontakt',deck:'deck'};
/* Auf Raumstationen und Schiffen heißen die Räume Module, in Basen am Boden Räume */
const cosmodokuOrt=def=>{const w=COSMODOKU_THEMES[def.theme||'mars'].modul?'modul':'raum';return{ort:cosmodokuT(`wort.${w}.ein`),orte:cosmodokuT(`wort.${w}.viele`)}};
function cosmodokuClueText(P,cl,nm,ich){const[p,q]=cl.a,M=x=>COSMODOKU_MODS[P.mods[x]],v=Object.assign({person:p},cosmodokuOrt(P));let sub=null;
  if(cl.k==='in'||cl.k==='notin'){v.modul=M(q).in;sub=P.mods[q]}else if(cl.k==='on'){v.objekt=COSMODOKU_OBJS[q].on;sub=q}else if(cl.k==='next'){v.objekt=COSMODOKU_OBJS[q].next;sub=q}
  else if(cl.k==='deck')v.deck=cosmodokuT(`deck.${COSMODOKU_DECK_KEYS[q]}.auf`);else if(q!=null)v.person2=q;
  if(ich==null)ich=!!P.liar;const sp=cl.by||p,key=cl.own||'cosmodoku.hinweis.'+(ich&&!cl.by?'ich.':'')+COSMODOKU_HINT[cl.k],
    who=part=>'ref'in part?cosmodokuRefCrew(part.ref):(part.name==='person'||part.name==='person2')?part.value:null,
    render=part=>{const id=who(part);return id?(nm?nm(id):cosmodokuName(id)):null},
    say=(k,vv)=>nm?I18n.html(k,vv,render,sub):I18n.parts(k,vv,sub).map(x=>typeof x==='string'?x:render(x)??('ref'in x?x.text:String(x.value))).join(''),t=say(key,v);
  if(!ich||cl.own||ich==='karte')return t;
  /* Ich-Form: Die erste Person im Hinweis spricht selbst, vorn steht ihr Name. Spricht jemand über eine andere Person (by), bleibt die Aussage in der Er-Form. */
  const w={person:sp,aussage:t};return nm?I18n.html('cosmodoku.hinweis.aussage',w,part=>part.name==='aussage'?t:render(part)):I18n.parts('cosmodoku.hinweis.aussage',w).map(x=>typeof x==='string'?x:render(x)??String(x.value)).join('')}

/* ---------- Generator ---------- */
const COSMODOKU_WEIGHTS={leicht:{in:4,notin:1,on:3,next:3,same:1,diff:.5,north:1,west:1,diag:.5,alone:.5,shade:3,lit:2,deck:3},
  mittel:{in:2,notin:1.5,on:2,next:2.5,same:1.5,diff:1,north:2,west:2,diag:1,alone:1,shade:3,lit:2,deck:2},
  knifflig:{in:.7,notin:2,on:1,next:2,same:2,diff:2,north:3,west:3,diag:2,alone:1.5,shade:2.5,lit:2,deck:1.5},
  knapp:{in:.15,notin:.4,on:.3,next:.6,same:2.5,diff:2,north:3,west:3,diag:2.5,alone:1,shade:1,lit:1,deck:.5}};
function cosmodokuShuffle(rng,a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const cosmodokuPick=(rng,a)=>a[Math.floor(rng()*a.length)];
/* Baut einen Grundriss mit versteckter Lösung. Liefert null, wenn der Versuch nichts taugt. */
function cosmodokuFloorplan(N,rng,goalKey,o){o=o||{};const G=COSMODOKU_GOALS[goalKey||'sauerstoff'],perm=cosmodokuShuffle(rng,[...Array(N).keys()]),keep=new Set(perm.map((c,r)=>r*N+c)),out=new Set(),want=Math.round(N*N*((o.garden?.17:.08)+rng()*.06)),
    border=[],nbs=i=>{const r=Math.floor(i/N),c=i%N;return[[r+1,c],[r-1,c],[r,c+1],[r,c-1]].filter(([a,b])=>a>=0&&b>=0&&a<N&&b<N).map(([a,b])=>a*N+b)};
  for(let i=0;i<N*N;i++){const r=Math.floor(i/N),c=i%N;if(!r||!c||r===N-1||c===N-1)border.push(i)}
  for(let g=0;out.size<want&&g<500;g++){const s=!out.size||rng()<.35?cosmodokuPick(rng,border):cosmodokuPick(rng,nbs(cosmodokuPick(rng,[...out]))),r=Math.floor(s/N),c=s%N;
    if(Math.min(r,c,N-1-r,N-1-c)>1||(keep.has(s)&&(!o.garden||o.einzeln&&[...out].some(x=>keep.has(x)))))continue;out.add(s)}
  const hab=[];for(let i=0;i<N*N;i++)if(!out.has(i))hab.push(i);const habS=new Set(hab),seen=new Set([hab[0]]),st=[hab[0]];
  while(st.length){const v=st.pop();for(const w of nbs(v))if(habS.has(w)&&!seen.has(w)){seen.add(w);st.push(w)}}if(seen.size!==hab.length)return null;
  /* Mit der Grundregel Raum wächst jeder Raum von genau einem Feld der Aufstellung aus, so steht in jedem Raum genau eine Person */
  const seeds=o.einzeln?perm.map((c,r)=>r*N+c).filter(i=>!out.has(i)):null,k=seeds?seeds.length:Math.max(5,Math.round(N*.95)),reg=new Array(N*N).fill(-1),size=new Array(k).fill(1);cosmodokuShuffle(rng,seeds||hab.slice()).slice(0,k).forEach((s,g)=>reg[s]=g);
  for(let left=hab.length-k,g=0;left>0&&g<20000;g++){const ord=[...Array(k).keys()].sort((a,b)=>size[a]-size[b]+(rng()-.5)*2.5);let grown=false;
    for(const q of ord){const fr=[];for(const i of hab)if(reg[i]===q)for(const w of nbs(i))if(habS.has(w)&&reg[w]<0)fr.push(w);if(fr.length){reg[cosmodokuPick(rng,fr)]=q;size[q]++;left--;grown=true;break}}
    if(!grown)return null;if(left===0)break}
  if(hab.some(i=>reg[i]<0)||size.some(s=>s<2))return null;
  const cand=[];for(let q=0;q<k;q++){const cs=hab.filter(i=>reg[i]===q);if(cs.length>=3&&cs.filter(i=>keep.has(i)).length===1)cand.push(q)}if(!cand.length)return null;
  const wq=cosmodokuPick(rng,cand),types=cosmodokuShuffle(rng,cosmodokuModPool(o.theme).filter(t=>t!==G.mod)),L='ABCDEFGHIJKLMNOP',typeOf=[],mods={};let ti=0;
  for(let q=0;q<k;q++){typeOf[q]=q===wq?G.mod:types[ti++];mods[L[q]]=typeOf[q]}
  {const adj=[];for(const i of hab)for(const j of nbs(i))if(j>i&&habS.has(j)&&reg[i]!==reg[j]&&!adj.some(([a,b])=>a===reg[i]&&b===reg[j]||a===reg[j]&&b===reg[i]))adj.push([reg[i],reg[j]]);
    cosmodokuSpreadColors(typeOf,adj,wq,types,true);for(let q=0;q<k;q++)mods[L[q]]=typeOf[q]}
  /* Garten (Erde, offene Türen): Die Außenflächen werden ein Raum wie jeder andere, mit Bänken, Beeten und einem Baum */
  const map=[];for(let r=0;r<N;r++){let s='';for(let c=0;c<N;c++){const i=r*N+c;s+=out.has(i)?(o.garden?'Z':'#'):L[reg[i]]}map.push(s)}
  const obj={};for(let q=0;q<k;q++){const cs=cosmodokuShuffle(rng,hab.filter(i=>reg[i]===q&&!keep.has(i)));let budget=Math.max(1,Math.round(cs.length*.45));
    const put=t=>{const s=cs.shift();obj[Math.floor(s/N)+','+s%N]=t;budget--};if(q===wq)put(G.obj);
    for(const[t,mx]of COSMODOKU_MODS[typeOf[q]].objs){let n=Math.min(mx,Math.ceil(rng()*mx));while(n-->0&&budget>0&&cs.length)put(t)}}
  if(o.garden&&out.size){mods.Z='garten';const cs=cosmodokuShuffle(rng,[...out].filter(i=>!keep.has(i)));let budget=Math.round(cs.length*.4);
    for(const[t,mx]of COSMODOKU_MODS.garten.objs){let n=mx;while(n-->0&&budget>0&&cs.length){const s=cs.shift();obj[Math.floor(s/N)+','+s%N]=t;budget--}}}
  const target=cosmodokuShuffle(rng,perm.map((c,r)=>r*N+c));
  return{def:{N,map,mods,obj,crew:COSMODOKU_CREW.slice(0,N).map(c=>c.id),culpritMod:L[wq]},target,hab}}
/* Funkschatten: ein zusammenhängendes Gebiet über etwa ein Drittel der Basis, quer durch die Module */
function cosmodokuShadeOf(N,hab,rng){const set=new Set(hab),want=Math.round(hab.length*.33),sh=new Set([cosmodokuPick(rng,hab)]);
  for(let g=0;sh.size<want&&g<2000;g++){const v=cosmodokuPick(rng,[...sh]),r=Math.floor(v/N),c=v%N,w=cosmodokuPick(rng,[[r+1,c],[r-1,c],[r,c+1],[r,c-1]]);if(w[0]<0||w[1]<0||w[0]>=N||w[1]>=N)continue;const i=w[0]*N+w[1];if(set.has(i))sh.add(i)}
  return[...sh].sort((a,b)=>a-b)}
/* Volle Besatzung: zwei Personen pro Zeile und Spalte, die sich nicht berühren, auch nicht schräg. Zufällig mit Zurücksetzen gesucht. */
function cosmodokuTwoNotTouch(N,rng){const col=new Array(N).fill(0),rows=[],pairs=[];let steps=0;for(let a=0;a<N;a++)for(let b=a+2;b<N;b++)pairs.push([a,b]);
  const rec=r=>{if(r===N)return col.every(x=>x===2);if(++steps>30000||col.some(x=>2-x>N-r))return false;
    for(const[a,b]of cosmodokuShuffle(rng,pairs.slice())){if(col[a]>=2||col[b]>=2)continue;const pr=rows[r-1];if(pr&&pr.some(c=>Math.abs(c-a)<=1||Math.abs(c-b)<=1))continue;
      col[a]++;col[b]++;rows.push([a,b]);if(rec(r+1))return true;rows.pop();col[a]--;col[b]--}return false};
  if(!rec(0))return null;const t=[];rows.forEach(([a,b],r)=>t.push(r*N+a,r*N+b));return t}
/* Grundriss für die Sonderformen der Kampagne: zwei Decks (dk 2), volle Besatzung (cap 2) und zwei Täter (two). Die einfachen Rätsel nutzen weiter cosmodokuFloorplan. */
function cosmodokuFloorplanX(N,rng,goalKey,o){const G=COSMODOKU_GOALS[goalKey||'sauerstoff'],dk=o.dk||1,W=N*dk,T=N*W,need=o.two?2:1,dc=i=>i%W%N,dOf=i=>Math.floor(i%W/N),
    nbs=i=>{const r=Math.floor(i/W),c=i%W,l=[];if(r>0)l.push(i-W);if(r<N-1)l.push(i+W);if(c%N>0)l.push(i-1);if(c%N<N-1)l.push(i+1);return l};
  let tg=[];if(o.cap>1){const t=cosmodokuTwoNotTouch(N,rng);if(!t)return null;tg=t}else for(let d=0;d<dk;d++)cosmodokuShuffle(rng,[...Array(N).keys()]).forEach((c,r)=>tg.push(r*W+d*N+c));
  const keep=new Set(tg),out=new Set(),want=Math.round(T*(.08+rng()*.06)),border=[];
  for(let i=0;i<T;i++){const r=Math.floor(i/W),c=dc(i);if(!r||!c||r===N-1||c===N-1)border.push(i)}
  for(let g=0;out.size<want&&g<800;g++){const s=!out.size||rng()<.35?cosmodokuPick(rng,border):cosmodokuPick(rng,nbs(cosmodokuPick(rng,[...out]))),r=Math.floor(s/W),c=dc(s);
    if(Math.min(r,c,N-1-r,N-1-c)>1||keep.has(s))continue;out.add(s)}
  const hab=[];for(let i=0;i<T;i++)if(!out.has(i))hab.push(i);const habS=new Set(hab);
  for(let d=0;d<dk;d++){const hd=hab.filter(i=>dOf(i)===d);if(!hd.length)return null;const seen=new Set([hd[0]]),st=[hd[0]];while(st.length){const v=st.pop();for(const w of nbs(v))if(habS.has(w)&&!seen.has(w)){seen.add(w);st.push(w)}}if(seen.size!==hd.length)return null}
  const k=Math.max(5,Math.round(W*.95)),reg=new Array(T).fill(-1),size=new Array(k).fill(1);let q0=0;
  for(let d=0;d<dk;d++){const kd=d<dk-1?Math.round(k/dk):k-q0,hd=cosmodokuShuffle(rng,hab.filter(i=>dOf(i)===d));if(hd.length<kd)return null;for(let j=0;j<kd;j++)reg[hd[j]]=q0+j;q0+=kd}
  for(let left=hab.length-k,g=0;left>0&&g<40000;g++){const ord=[...Array(k).keys()].sort((a,b)=>size[a]-size[b]+(rng()-.5)*2.5);let grown=false;
    for(const q of ord){const fr=[];for(const i of hab)if(reg[i]===q)for(const w of nbs(i))if(habS.has(w)&&reg[w]<0)fr.push(w);if(fr.length){reg[cosmodokuPick(rng,fr)]=q;size[q]++;left--;grown=true;break}}
    if(!grown)return null}
  if(hab.some(i=>reg[i]<0)||size.some(s=>s<2))return null;
  const cand=[];for(let q=0;q<k;q++){const cs=hab.filter(i=>reg[i]===q);if(cs.length>=need+2&&cs.filter(i=>keep.has(i)).length===need)cand.push(q)}if(!cand.length)return null;
  const wq=cosmodokuPick(rng,cand),types=cosmodokuShuffle(rng,cosmodokuModPool(o.theme).filter(t=>t!==G.mod)),L='ABCDEFGHIJKLMNOPQRSTUVWXYZ',typeOf=[],mods={};let ti=0;
  for(let q=0;q<k;q++){typeOf[q]=q===wq?G.mod:types[ti++%types.length];mods[L[q]]=typeOf[q]}
  {const adj=[];for(const i of hab)for(const j of nbs(i))if(j>i&&habS.has(j)&&reg[i]!==reg[j]&&!adj.some(([a,b])=>a===reg[i]&&b===reg[j]||a===reg[j]&&b===reg[i]))adj.push([reg[i],reg[j]]);
    cosmodokuSpreadColors(typeOf,adj,wq,types,false);for(let q=0;q<k;q++)mods[L[q]]=typeOf[q]}
  const map=[];for(let r=0;r<N;r++){let s='';for(let c=0;c<W;c++){const i=r*W+c;s+=out.has(i)?'#':L[reg[i]]}map.push(s)}
  const obj={};for(let q=0;q<k;q++){const cs=cosmodokuShuffle(rng,hab.filter(i=>reg[i]===q&&!keep.has(i)));let budget=Math.max(1,Math.round(cs.length*.45));
    const put=t=>{const s=cs.shift();obj[Math.floor(s/W)+','+s%W]=t;budget--};if(q===wq)put(G.obj);
    for(const[t,mx]of COSMODOKU_MODS[typeOf[q]].objs){let n=Math.min(mx,Math.ceil(rng()*mx));while(n-->0&&budget>0&&cs.length)put(t)}}
  return{def:{N,map,mods,obj,crew:COSMODOKU_CREW.slice(0,tg.length).map(c=>c.id),culpritMod:L[wq]},target:cosmodokuShuffle(rng,tg),hab}}
/* Alle Hinweise, die für die versteckte Lösung stimmen. Zielmodul und Zielobjekt werden nie direkt verraten. */
function cosmodokuCandidates(P,A){const K=P.crew.length,out=[],gob=COSMODOKU_GOALS[P.goal||'sauerstoff'].obj,types=[...new Set(Object.values(P.obj))].filter(o=>o!==gob),feats=types.filter(o=>!COSMODOKU_OBJS[o].block);
  for(let p=0;p<K;p++){const id=P.crew[p];for(const m of Object.keys(P.mods)){if(m===P.culpritMod)continue;out.push({k:'in',a:[id,m]},{k:'notin',a:[id,m]})}
    for(const f of feats)out.push({k:'on',a:[id,f]});for(const o of types)out.push({k:'next',a:[id,o]});out.push({k:'alone',a:[id]});if(P.shade)out.push({k:'shade',a:[id]},{k:'lit',a:[id]});for(let d=0;P.dk>1&&d<P.dk;d++)out.push({k:'deck',a:[id,d]});
    for(let q=0;q<K;q++){if(q===p)continue;const jd=P.crew[q];out.push({k:'north',a:[id,jd]},{k:'west',a:[id,jd]});if(p<q)for(const k of['same','diff','diag'])out.push({k,a:[id,jd]})}}
  /* Fragt der Fall, wer allein im Zielraum war, darf keine Aussage über eine Person diese allein in den Zielraum stellen (etwa „neben dem Funkgerät“, wenn es nur im Funkraum steht) */
  const pins=cl=>!P.q&&P.ask!=='luege'&&COSMODOKU_UNARY[cl.k]&&P.free.filter(v=>cosmodokuUnary(P,cl,v)).every(v=>P.modOf[v]===P.culpritMod);
  return out.filter(cl=>!(P.einzeln&&(cl.k==='alone'||cl.k==='diff'||cl.k==='same'))&&cosmodokuHolds(P,cl,A)&&!cosmodokuQDirect(P,cl,A)&&!pins(cl))}
/* Abkürzung: Legen schon zwei Aussagen (mit den Grundregeln) eine Person in den Zielraum fest, ist die Frage beantwortet, bevor das Rätsel richtig anfängt.
   Gilt für die Grundfrage „Wer war allein im …“; clues sind die wahren Aussagen. */
function cosmodokuShortcut(P,clues){const z=P.q&&P.q.k==='zeuge'?P.pidx[P.q.a]:-1;if(P.q&&z<0||P.ask==='luege')return false;
  const room=d=>d.length&&d.every(v=>P.modOf[v]===P.modOf[d[0]])?P.modOf[d[0]]:null;
  for(let i=0;i<clues.length;i++)for(let j=i;j<clues.length;j++){const L=cosmodokuLogic(P,i===j?[clues[i]]:[clues[i],clues[j]]);if(L.dead)continue;
    /* Zeugenfrage: Raum der genannten Person und eine zweite Person darin stehen schon fest */
    if(z>=0){const m=room(L.D[z]);if(m&&L.D.some((d,k)=>k!==z&&room(d)===m))return true;continue}
    if(L.D.some(d=>d.length&&d.every(v=>P.modOf[v]===P.culpritMod)))return true}
  return false}
/* Wählt Hinweise, bis die Logikprüfung die Aufstellung ohne Raten findet, und streicht danach überflüssige */
function cosmodokuPickClues(P,A,W,rng,sort){const cands=cosmodokuCandidates(P,A),clues=[];
  for(let it=0;it<60;it++){const L=cosmodokuLogic(P,clues);if(L.solved)break;const D=L.D;let best=null,bs=-1;
    for(const cl of cosmodokuShuffle(rng,cands.slice()).slice(0,70)){if(clues.includes(cl))continue;const p=P.pidx[cl.a[0]];let elim=0,tot=D[p].length;
      if(COSMODOKU_UNARY[cl.k])elim=D[p].filter(v=>!cosmodokuUnary(P,cl,v)).length;else if(cl.k==='alone')elim=.3*D[p].length;
      else{const q=P.pidx[cl.a[1]],dp=D[p],dq=D[q],fit=(v,w)=>cosmodokuCompat(P,v,w)&&cosmodokuBinary(P,cl,v,w);tot+=dq.length;
        elim=dp.filter(v=>!dq.some(w=>fit(v,w))).length+dq.filter(w=>!dp.some(v=>fit(v,w))).length}
      const fr=elim/Math.max(1,tot),s=(fr+.05)*W[cl.k]*(.6+rng()*.8);if(fr>0&&s>bs){bs=s;best=cl}}
    if(!best){const open=cands.filter(cl=>!clues.includes(cl)&&D[P.pidx[cl.a[0]]].length>1);if(!open.length)return null;best=cosmodokuPick(rng,open)}clues.push(best)}
  if(!cosmodokuLogic(P,clues).solved)return null;
  for(const cl of cosmodokuShuffle(rng,clues.slice())){const rest=clues.filter(x=>x!==cl);if(cosmodokuLogic(P,rest).solved)clues.splice(clues.indexOf(cl),1)}
  return sort?clues.sort((x,y)=>P.pidx[x.a[0]]-P.pidx[y.a[0]]||(x.k<y.k?-1:1)):clues}
/* Ordnet die Hinweise für den Nebel: immer den, der die meisten Personen festlegt. Liefert die kleinste tragfähige Zahl anfangs lesbarer Hinweise oder 0. */
function cosmodokuFogOrder(P,clues){const rest=clues.slice(),ord=[];
  while(rest.length){let best=0,bf=-1e9;rest.forEach((cl,i)=>{const L=cosmodokuLogic(P,ord.concat([cl]));const f=L.dead?-1e9:L.fixed-L.D.reduce((a,d)=>a+d.length,0)/1e4;if(f>bf){bf=f;best=i}});ord.push(rest.splice(best,1)[0])}
  clues.splice(0,clues.length,...ord);const m=clues.length;for(let f=2;f<=Math.ceil(m*.6);f++)if(cosmodokuFogOk(P,clues,f))return f;return 0}
/* Eisnebel mit Wissensbedingung: Zu jedem Hinweis im Nebel gehört eine Person, deren Feld die Hinweise davor schon sicher verraten.
   Wer weiß, wo sie stand (in der App: wer sie gesetzt hat), darf den Hinweis lesen. Gewählt wird die Person, die die Logik als nächste festlegt
   und die noch keinen Hinweis freischaltet. cosmodokuFogOk garantiert, dass es sie immer gibt. */
function cosmodokuFogKeys(def){if(!def.fog)return[];const P=cosmodokuPrep(def),used=new Set(),keys=[];
  for(let i=def.fog;i<P.clues.length;i++){const L=cosmodokuLogic(P,P.clues.slice(0,i)),id=L.order.map(k=>P.crew[k]).find(x=>!used.has(x))||null;keys.push(id);if(id)used.add(id)}
  return keys}
/* Erzeugt ein Rätsel N×N (6 bis 10) in einer Schwierigkeit. Gleicher Startwert, gleiches Rätsel.
   opt: goal (Zielschlüssel), theme (Ort), funk (Funkschatten), fog (Nebel), weights (eigene Gewichtung, etwa 'knapp'), rules (Sonderregeln der Oberfläche),
   decks (zwei Decks), cap (zwei pro Zeile und Spalte), two (zwei Täter), crew (eigene Namensliste statt der ersten Crewmitglieder) */
/* Lügner Stufe 1, direkter Widerspruch. Alle Hinweise sind Aussagen der ersten Person darin, in der Ich-Form. Zu einer wahren Paaraussage T kommt
   die Gegenrede F der zweiten Person, die genau das Gegenteil behauptet. Man sieht also, dass einer von beiden lügt, und probiert eine Seite aus:
   Die übrigen Hinweise R mit T lösen den Fall ohne Raten, R mit F bricht ohne Raten zusammen. T wird gebraucht, R allein reicht nicht.
   (Würde R allein schon zeigen, dass F nicht passt, wäre T nach der Logikprüfung immer überflüssig.)
   Der Lügner ist nie der Täter, damit die Auskunft des Bordcomputers den Fall nicht verrät. */
const COSMODOKU_LIE={same:'diff',diff:'same',north:'north',west:'west'};
const cosmodokuLieOf=cl=>({k:COSMODOKU_LIE[cl.k],a:[cl.a[1],cl.a[0]]});
/* Paare (T wahr, F Gegenrede). Paaraussage: F spricht die zweite Person. Aussage über eine Person (by): jemand anderes sagt etwas über sie, sie selbst widerspricht.
   o.liarId legt den Lügner fest, o.kinds die Form der Lüge. */
function cosmodokuLiarPairs(P,cands,culprits,o,rng){const out=[];
  for(const cl of cands){if(COSMODOKU_LIE[cl.k]){if(P.cap>1&&(cl.k==='north'||cl.k==='west'))continue;out.push([cl,cosmodokuLieOf(cl)])}
    else if(['in','notin','shade','lit','deck'].includes(cl.k)){const F=cosmodokuNeg(P,cl);if(!F)continue;const by=cosmodokuPick(rng,P.crew.filter(x=>x!==cl.a[0]));out.push([Object.assign({},cl,{by}),F])}}
  return out.filter(([,F])=>!culprits.includes(F.a[0])&&(!o.liarId||F.a[0]===o.liarId)&&(!o.kinds||o.kinds.includes(F.k)))}
function cosmodokuPickLiar(P,A,W,rng,culprits,o){o=o||{};const cands=cosmodokuCandidates(P,A),pairs=cosmodokuLiarPairs(P,cands,culprits,o,rng);if(!pairs.length)return null;
  const[T,F]=cosmodokuPick(rng,pairs),clues=[T],rest=cs=>cs.filter(x=>x!==T),
    ok=cs=>cosmodokuLogic(P,cs).solved&&cosmodokuLogic(P,rest(cs).concat([F])).dead&&!cosmodokuLogic(P,rest(cs)).solved;
  for(let it=0;it<80&&!ok(clues);it++){const L=cosmodokuLogic(P,clues),D=L.solved?cosmodokuLogic(P,rest(clues).concat([F])).D:L.D,fp=P.pidx[F.a[0]],fq=P.pidx[F.a[1]],sc=[];
    if(cosmodokuLogic(P,rest(clues)).solved)return null;
    for(const cl of cosmodokuShuffle(rng,cands.slice()).slice(0,70)){if(clues.includes(cl)||cl===T)continue;const p=P.pidx[cl.a[0]];let elim=0,tot=D[p].length;
      if(COSMODOKU_UNARY[cl.k])elim=D[p].filter(v=>!cosmodokuUnary(P,cl,v)).length;else if(cl.k==='alone')elim=.3*D[p].length;
      else{const q=P.pidx[cl.a[1]],dp=D[p],dq=D[q],fit=(v,w)=>cosmodokuCompat(P,v,w)&&cosmodokuBinary(P,cl,v,w);tot+=dq.length;
        elim=dp.filter(v=>!dq.some(w=>fit(v,w))).length+dq.filter(w=>!dp.some(v=>fit(v,w))).length}
      const fr=elim/Math.max(1,tot);if(fr>0)sc.push([(fr+.05)*W[cl.k]*(.6+rng()*.8)*(L.solved&&(p===fp||p===fq)?3:1),cl])}
    /* Sobald T mit R alles löst, nur noch Hinweise nehmen, die R allein nicht fertig machen. Sonst wäre T überflüssig. */
    sc.sort((x,y)=>y[0]-x[0]);const best=(L.solved?sc.slice(0,12).find(([,cl])=>!cosmodokuLogic(P,rest(clues).concat([cl])).solved):sc[0]);if(!best)return null;clues.push(best[1])}
  if(!ok(clues))return null;
  for(const cl of cosmodokuShuffle(rng,rest(clues))){const cs=clues.filter(x=>x!==cl);if(ok(cs))clues.splice(clues.indexOf(cl),1)}
  return{clues,T,F}}
/* Falsche Aussagen einer Person über sich selbst, in Formen, die sich verneinen lassen */
function cosmodokuFalseOf(P,A,id){const out=[];for(const m of Object.keys(P.mods)){if(m===P.culpritMod)continue;out.push({k:'in',a:[id,m]},{k:'notin',a:[id,m]})}
  if(P.shade)out.push({k:'shade',a:[id]},{k:'lit',a:[id]});if(P.dk===2)out.push({k:'deck',a:[id,0]},{k:'deck',a:[id,1]});
  if(!P.einzeln)for(const jd of P.crew)if(jd!==id)out.push({k:'same',a:[id,jd]},{k:'diff',a:[id,jd]})
  return out.filter(cl=>!cosmodokuHolds(P,cl,A))}
/* Lügner Stufe 2, versteckte Lüge: Zu den wahren Hinweisen K kommt eine falsche Aussage F, die keinem einzelnen Hinweis direkt widerspricht.
   Glaubt man F und hält stattdessen irgendeine andere Aussage für gelogen, bricht die Logik ohne Raten zusammen. */
function cosmodokuPickLiar2(P,K,A,rng,culprits,o){const ids=o.liarId?[o.liarId]:P.crew.filter(id=>!culprits.includes(id));
  for(const F of cosmodokuShuffle(rng,ids.flatMap(id=>cosmodokuFalseOf(P,A,id)).filter(F=>(!o.kinds||o.kinds.includes(F.k))&&(o.lieArg==null||F.a[1]===o.lieArg))).slice(0,80)){
    if(K.some(c=>cosmodokuLogic(P,[F,c]).dead))continue;const all=K.concat([F]);
    if(K.every((_,i)=>cosmodokuLogic(P,cosmodokuTruth(P,all,[i])).dead))return F}
  return null}
/* Lügner Stufe 3, Dauerlügner: Alle Aussagen einer Person L sind falsch, alle anderen wahr. Gezeigt wird die Verneinung ihrer wahren Aussagen.
   Hält man eine andere Person für den Lügner (oder niemanden), bricht die Logik ohne Raten zusammen. Fehlt der Widerspruch, sagt L noch etwas mehr. */
function cosmodokuPickLiar3(P,K,A,rng,culprits,o){const cands=cosmodokuCandidates(P,A),key=JSON.stringify;
  for(const L of o.liarId?[o.liarId]:cosmodokuShuffle(rng,P.crew.filter(id=>!culprits.includes(id)))){
    /* L spricht nur in Formen, deren Verneinung sich natürlich sagen lässt: keine Himmelsrichtungen */
    const plain=c=>cosmodokuNeg(P,c)&&c.k!=='north'&&c.k!=='west';if(K.some(c=>cosmodokuSpeaker(c)===L&&!plain(c)))continue;const truth=K.slice(),have=new Set(truth.map(key)),
      extra=cosmodokuShuffle(rng,cands.filter(c=>c.a[0]===L&&c.k!=='alone'&&plain(c)&&!have.has(key(c))));
    for(let n=0;n<=5;n++){if(n){if(!extra.length)break;truth.push(extra.shift())}const own=truth.map((c,i)=>cosmodokuSpeaker(c)===L?i:-1).filter(i=>i>=0);if(own.length<2)continue;
      const shown=truth.map((c,i)=>own.includes(i)?cosmodokuNeg(P,c):c),others=[...new Set(shown.map(cosmodokuSpeaker))].filter(x=>x!==L);
      if(cosmodokuLogic(P,shown).dead&&others.every(x=>cosmodokuLogic(P,cosmodokuTruth(P,shown,shown.map((c,i)=>cosmodokuSpeaker(c)===x?i:-1).filter(i=>i>=0))).dead))return{clues:shown,lies:own.map(i=>shown[i])}}}
  return null}
const cosmodokuBySpeaker=P=>(x,y)=>P.pidx[cosmodokuSpeaker(x)]-P.pidx[cosmodokuSpeaker(y)]||(x.k<y.k?-1:1)||(String(x.a[1])<String(y.a[1])?-1:1);
/* Lösungswort fürs Buch: Jedes Feld der Station bekommt einen Buchstaben. Die Felder der Lösung tragen das Wort, gelesen Deck für Deck,
   Zeile für Zeile von oben und in jeder Zeile von links. Die übrigen Felder bekommen Ablenkbuchstaben aus denselben und häufigen Buchstaben,
   damit das Wort nicht aus dem Raster springt. Gibt ein Feld-Array zurück, null für Außenfelder. Im Spiel prüft die App, im Buch das Wort. */
function cosmodokuWordCells(P,solution){return Object.values(solution).slice().sort((a,b)=>P.deckOf[a]-P.deckOf[b]||Math.floor(a/P.W)-Math.floor(b/P.W)||a%P.W-b%P.W)}
function cosmodokuLetters(P,solution,word,seed){word=String(word).toUpperCase();const cells=cosmodokuWordCells(P,solution);
  if(!/^[A-Z]+$/.test(word)||word.length!==cells.length)throw new Error('Lösungswort passt nicht: '+word+' für '+cells.length+' Personen');
  const rng=mulberry32(hashStr('wort-'+seed+'-'+word)),pool=word+word+'EEENNIIRRSSTTAADHULCGMOB',out=[];
  for(let y=0;y<P.N;y++)for(let x=0;x<P.W;x++)out[y*P.W+x]=P.map[y][x]==='#'?null:pool[Math.floor(rng()*pool.length)];
  cells.forEach((c,i)=>out[c]=word[i]);return out}
const cosmodokuReadWord=(P,letters,solution)=>cosmodokuWordCells(P,solution).map(c=>letters[c]).join('');
function cosmodokuGenerate(N,diff,seed,opt){opt=opt||{};const X=!!(opt.decks||opt.cap||opt.two);N=Math.max(X?5:6,Math.min(10,N|0));const rng=mulberry32(seed>>>0),W=COSMODOKU_WEIGHTS[opt.weights||diff]||COSMODOKU_WEIGHTS.mittel;
  /* Räume teilen dürfen Fälle mit zwei Decks, voller Besatzung oder Komplizen und die Fragen nach Zeuge, Zahl und leerem Raum, sonst gilt die Grundregel Raum */
  const teilen=!!(opt.teilen||X||opt.q&&['zeuge','zahl','leer'].includes(opt.q.k));
  for(let a=0;a<(opt.tries||200);a++){const L=X?cosmodokuFloorplanX(N,rng,opt.goal,{dk:opt.decks||1,cap:opt.cap||1,two:opt.two,theme:opt.theme}):cosmodokuFloorplan(N,rng,opt.goal,{theme:opt.theme,garden:opt.garden,einzeln:!teilen});if(!L)continue;
    if(teilen)L.def.teilen=true;const def=cosmodokuFill(L,diff,seed,opt,rng,W);if(def)return def}
  return null}
/* Füllt einen Grundriss L ({def,target,hab}) mit Frage, Hinweisen, Lügen und Nebel. Liefert das fertige Rätsel oder null, wenn dieser Versuch nicht aufgeht.
   Getrennt von cosmodokuGenerate, damit sich auch ein vorhandener Grundriss mit neuer Aufstellung füllen lässt (tools/cosmodoku-neufall.js). */
function cosmodokuFill(L,diff,seed,opt,rng,W){const N=L.def.N;
    if(opt.decks)L.def.decks=opt.decks;if(opt.cap){L.def.cap=opt.cap;L.def.noTouch=true}if(opt.two)L.def.two=true;if(opt.crew)L.def.crew=opt.crew.slice(0,L.def.crew.length);
    if(opt.goal&&opt.goal!=='sauerstoff')L.def.goal=opt.goal;if(opt.theme&&opt.theme!=='mars')L.def.theme=opt.theme;if(opt.funk)L.def.shade=cosmodokuShadeOf(N,L.hab,rng);
    /* Spuren: Felder, auf denen sicher jemand stand, nie das Feld des Täters */
    if(opt.tracks){const P0=cosmodokuPrep(L.def),cand=cosmodokuShuffle(rng,L.target.filter(v=>P0.modOf[v]!==P0.culpritMod));L.def.tracks=cand.slice(0,opt.tracks).sort((x,y)=>x-y)}
    /* Andere Frage: erst die Aufstellung, dann eine Frage mit eindeutiger Antwort, dann Hinweise, die die Antwort nicht direkt aussprechen */
    /* Objektfrage: Auf genau ein Feld der Aufstellung kommt ein begehbares Objekt, das sein Modul auch sonst hat. Sonst stehen Personen nie auf Objekten. */
    if(opt.q&&opt.q.k==='obj'){const P0=cosmodokuPrep(L.def),kinds=v=>COSMODOKU_MODS[P0.mods[P0.modOf[v]]].objs.map(([t])=>t).filter(t=>!COSMODOKU_OBJS[t].block&&(!opt.q.a||t===opt.q.a)),
        cs=cosmodokuShuffle(rng,L.target.filter(v=>P0.modOf[v]!==P0.culpritMod&&!P0.objAt[v]&&kinds(v).length));if(!cs.length)return null;
      /* Kein gleiches Objekt direkt daneben, sonst stünde die Person zugleich auf und neben ihm */
      const t=cosmodokuPick(rng,kinds(cs[0]));if(P0.nb[cs[0]].some(n=>P0.objAt[n]===t))return null;L.def.obj[Math.floor(cs[0]/P0.W)+','+cs[0]%P0.W]=t}
    if(opt.q){const q=cosmodokuQFor(cosmodokuPrep(L.def),opt.q,L.target,rng);if(!q)return null;L.def.q=q}
    const fog=opt.fog&&!opt.liar,P=cosmodokuPrep(L.def);let clues;
    if(opt.liar){const ans=L.def.q?cosmodokuAnswerOf(P,L.def.q,L.target):null,cul=opt.ask==='luege'?[]:L.def.q?(Array.isArray(ans)?ans:[]):P.crew.filter((id,k)=>P.modOf[L.target[k]]===P.culpritMod);let lies;
      if(opt.liar===1){const o=cosmodokuPickLiar(P,L.target,W,rng,cul,opt);if(!o)return null;clues=o.clues.concat([o.F]);lies=[o.F]}
      else{const K=cosmodokuPickClues(P,L.target,W,rng,false);if(!K)return null;
        if(opt.liar===2){const F=cosmodokuPickLiar2(P,K,L.target,rng,cul,opt);if(!F)return null;clues=K.concat([F]);lies=[F]}
        else{const r=cosmodokuPickLiar3(P,K,L.target,rng,cul,opt);if(!r)return null;clues=r.clues;lies=r.lies}}
      /* Bei einer anderen Frage darf auch keine Lüge und keine Verneinung einer Lüge die Antwort direkt aussprechen */
      if(L.def.q&&lies.some(c=>{const n=cosmodokuNeg(P,c);return cosmodokuQDirect(P,c,L.target)||n&&cosmodokuQDirect(P,n,L.target)}))return null;
      clues.sort(cosmodokuBySpeaker(P));L.def.liar=opt.liar;L.def.lies=lies.map(x=>clues.indexOf(x)).sort((x,y)=>x-y);if(opt.ask)L.def.ask=opt.ask}
    else clues=cosmodokuPickClues(P,L.target,W,rng,!fog);if(!clues)return null;
    if(opt.funk&&!clues.some(cl=>cl.k==='shade'||cl.k==='lit'))return null;
    if(!opt.ask&&cosmodokuShortcut(P,L.def.liar?cosmodokuTruth(P,clues,L.def.lies):clues))return null;
    if(fog){const f=cosmodokuFogOrder(P,clues);if(!f)return null;L.def.fog=f}

    const def=Object.assign(L.def,{clues,seed:seed>>>0,diff});if(opt.rules)def.rules=opt.rules.slice();return def}
/* Prüft, ob eine gesetzte Aufstellung (Name → Feld) die Lösung ist */
function cosmodokuSolved(def,placed){const C=cosmodokuCheck(def);return!!C.solution&&def.crew.every(id=>placed[id]===C.solution[id])}

/* ---------- Wertung ---------- */
/* Zielzeit in Sekunden: wächst mit Brettgröße, Zahl der Hinweise und Länge der Herleitung. Auf 5 Sekunden gerundet. */
/* ================= KI-Spieler: spielt wie ein Mensch =================
   Er liest die Hinweise einzeln, wendet sie nacheinander an, setzt eine Person, sobald für sie nur ein Feld bleibt,
   sucht Zeilen und Spalten ab, denkt erst spät in Paaren und probiert zuletzt aus. Jeder Schritt kostet Zeit,
   je schwerer der Gedanke, desto mehr. Mit kleiner Wahrscheinlichkeit verliest er einen Hinweis oder verrutscht beim Setzen.
   Merkt er den Widerspruch, prüft er, nimmt die falschen Figuren weg und denkt neu. Ergebnis: Zeit in Sekunden und was er dafür brauchte. */
/* Tempo: Mit Mark und seinem Sohn und vier Testpersonen gemessen brauchen Menschen im Mittel das 1,75-Fache der reinen Denkschritte,
   weil sie Aussagen lesen, auf dem Plan suchen und Notizen führen. Zwei Decks kosten beim Suchen noch einmal ein Drittel mehr, Lügenfälle beim Prüfen mehr als gedacht. */
const COSMODOKU_TEMPO=1.75,COSMODOKU_TEMPO_DECKS=1.3,COSMODOKU_TEMPO_LUEGE=1.8;
const COSMODOKU_HUMAN={
  schnell:{think:.6,place:1.2,misread:.025,slip:.02},
  normal:{think:1,place:1.6,misread:.015,slip:.01},
  gruendlich:{think:1.6,place:2,misread:.006,slip:.004}};
function cosmodokuHuman(def,profile,seed){const pr=COSMODOKU_HUMAN[profile||'normal'],rng=mulberry32(seed==null?7:seed),P=cosmodokuPrep(def),K=P.crew.length,cap=P.cap,
    sol=cosmodokuCheck(def).solution,truth=P.crew.map(id=>sol[id]),all=P.clues.length;if(def.liar)P.clues=cosmodokuTruth(P,P.clues,cosmodokuLies(def));const m=P.clues.length,alone=new Array(K).fill(false);
  const st={time:0,steps:{lesen:0,direkt:0,linie:0,paar:0,probe:0,luege:0},errors:0,checks:0};
  const add=(s,kind)=>{st.time+=s*pr.think;if(kind)st.steps[kind]++};
  /* Lügner: Widerspruch finden (Paare vergleichen) und mit den übrigen Hinweisen entscheiden, welche Seite nicht stimmen kann */
  /* Stufe 2 und 3 brauchen mehr Proben: Wer lügt, zeigt sich erst beim Durchspielen mehrerer Annahmen */
  if(def.liar){add(3.5);add(COSMODOKU_TEMPO_LUEGE*(def.liar===1?10+all*.8+(rng()<.5?0:20):def.liar===2?30+all*2.2+(rng()<.5?0:40):25+all*1.8+(rng()<.5?0:35)),'luege')}
  let D=P.crew.map(()=>P.free.slice()),A=new Array(K).fill(-1);
  const vis=()=>def.fog?Math.min(m,def.fog+A.filter(v=>v>=0).length):m;
  const rowN=k=>A.filter(v=>v>=0&&P.rowKey[v]===k).length,colN=k=>A.filter(v=>v>=0&&P.colKey[v]===k).length;
  const bins=p=>P.clues.slice(0,vis()).filter(cl=>!COSMODOKU_UNARY[cl.k]&&cl.k!=='alone'&&(P.pidx[cl.a[0]]===p||P.pidx[cl.a[1]]===p));
  /* Was die Person p noch haben kann, wenn man die gesetzten Figuren ansieht */
  const eff=p=>A[p]>=0?[A[p]]:D[p].filter(v=>{if(A.includes(v))return false;if(rowN(P.rowKey[v])>=cap||colN(P.colKey[v])>=cap)return false;
    for(let q=0;q<K;q++){const w=A[q];if(w<0||q===p)continue;if(P.noTouch&&cosmodokuTouch(P,v,w))return false;if(P.einzeln&&P.modOf[v]===P.modOf[w])return false;if((alone[p]||alone[q])&&P.modOf[v]===P.modOf[w])return false}
    for(const cl of bins(p)){const a=P.pidx[cl.a[0]],b=P.pidx[cl.a[1]],o=a===p?b:a;if(A[o]<0)continue;if(!(a===p?cosmodokuBinary(P,cl,v,A[o]):cosmodokuBinary(P,cl,A[o],v)))return false}return true});
  const place=(p,v)=>{if(rng()<pr.slip){const alt=P.nb[v].filter(w=>P.walk[w]&&!A.includes(w));if(alt.length)v=alt[Math.floor(rng()*alt.length)]}A[p]=v;st.time+=pr.place};
  const reset=()=>{st.errors++;st.checks++;add(25);for(let p=0;p<K;p++)if(A[p]>=0&&A[p]!==truth[p])A[p]=-1;
    D=P.crew.map(()=>P.free.slice());for(const cl of P.clues.slice(0,vis()))if(COSMODOKU_UNARY[cl.k]){const p=P.pidx[cl.a[0]];D[p]=D[p].filter(v=>cosmodokuUnary(P,cl,v))}
    for(let p=0;p<K;p++)if(A[p]>=0)D[p]=[A[p]];add(1.2*vis())};
  add(12+P.N*P.W*.25);for(const cl of P.clues.slice(0,vis())){add(3.5,'lesen');if(cl.k==='alone')alone[P.pidx[cl.a[0]]]=true}
  let guard=0;
  while(guard++<400){if(A.every(v=>v>=0)){if(A.every((v,p)=>v===truth[p]))break;reset();continue}
    for(const cl of P.clues.slice(0,vis()))if(cl.k==='alone')alone[P.pidx[cl.a[0]]]=true;
    const open=[...Array(K).keys()].filter(p=>A[p]<0),E=open.map(eff);
    if(E.some(e=>!e.length)){reset();continue}
    const s=open.findIndex((p,i)=>E[i].length===1);if(s>=0){add(2.5,'direkt');place(open[s],E[s][0]);continue}
    /* Hinweise der Reihe nach: was schließt dieser Hinweis aus? */
    let hit=false;
    for(const cl of P.clues.slice(0,vis())){if(cl.k==='alone')continue;const p=P.pidx[cl.a[0]];
      if(COSMODOKU_UNARY[cl.k]){if(A[p]>=0)continue;const before=D[p].length;add(1.5+.06*before);let keep=D[p].filter(v=>cosmodokuUnary(P,cl,v));
        if(keep.length<before&&keep.length>1&&rng()<pr.misread)keep=keep.filter(v=>v!==truth[p]);if(keep.length<before){D[p]=keep;st.steps.direkt++;hit=true;break}continue}
      const q=P.pidx[cl.a[1]];if(A[p]>=0&&A[q]>=0)continue;add(2.5);const ep=eff(p),eq=eff(q);
      const kp=A[p]>=0?null:ep.filter(v=>eq.some(w=>cosmodokuCompat(P,v,w)&&cosmodokuBinary(P,cl,v,w))),kq=A[q]>=0?null:eq.filter(w=>ep.some(v=>cosmodokuCompat(P,v,w)&&cosmodokuBinary(P,cl,v,w)));
      if(kp&&kp.length<ep.length){D[p]=kp;hit=true}if(kq&&kq.length<eq.length){D[q]=kq;hit=true}if(hit){add(3,'paar');break}}
    if(hit)continue;
    /* Zeilen und Spalten absuchen: passen nur noch so viele Personen hinein, wie hinein müssen? */
    for(const ax of[0,1]){const L=ax?P.CK:P.RK,key=ax?P.colKey:P.rowKey;for(let k=0;k<L&&!hit;k++){add(.8);const need=cap-(ax?colN(k):rowN(k));if(need<=0)continue;
        const can=open.filter((p,i)=>E[i].some(v=>key[v]===k));if(can.length===need)for(const p of can){const keep=D[p].filter(v=>key[v]===k);if(keep.length<D[p].length){D[p]=keep;hit=true}}}
      if(hit){st.steps.linie++;break}}
    if(hit)continue;
    /* Räume absuchen: Kann nur noch eine Person einen leeren Raum erreichen? */
    if(P.roomsFull)for(const m of P.roomList){if(A.some(v=>v>=0&&P.modOf[v]===m))continue;add(.8);const can=open.filter((p,i)=>E[i].some(v=>P.modOf[v]===m));
      if(can.length===1){const p=can[0],keep=D[p].filter(v=>P.modOf[v]===m);if(keep.length<D[p].length){D[p]=keep;hit=true;st.steps.linie++;break}}}
    if(hit)continue;
    /* Paare durchdenken: Welche Felder von p lassen q noch einen Platz? */
    add(15);for(let i=0;i<open.length&&!hit;i++)for(let j=0;j<open.length&&!hit;j++){if(i===j)continue;const p=open[i],q=open[j],eq=eff(q);
      const keep=eff(p).filter(v=>eq.some(w=>cosmodokuCompat(P,v,w)&&!((alone[p]||alone[q])&&P.modOf[v]===P.modOf[w])&&bins(p).every(cl=>{const a=P.pidx[cl.a[0]],b=P.pidx[cl.a[1]];if(!(a===q||b===q))return true;return a===p?cosmodokuBinary(P,cl,v,w):cosmodokuBinary(P,cl,w,v)})));
      if(keep.length<eff(p).length){D[p]=keep;hit=true;add(8,'paar')}}
    if(hit)continue;
    /* Ausprobieren: Feld annehmen und schauen, ob es kracht */
    const i0=open.reduce((b,p,i)=>E[i].length<E[b].length?i:b,0),p0=open[i0];
    for(const v of E[i0]){add(30,'probe');const T=Object.assign({},def,{clues:P.clues.slice(0,vis()).concat([{k:'in',a:[P.crew[p0],P.modOf[v]]}])}),Pt=cosmodokuPrep(T);
      const L=cosmodokuLogic(Pt,Pt.clues);const sure=A.every((w,q)=>w<0||L.D[q].includes(w));if(L.dead||!sure||!L.D[p0].includes(v)){D[p0]=D[p0].filter(x=>x!==v);hit=true;break}}
    if(!hit){add(10);place(p0,E[i0][Math.floor(rng()*E[i0].length)])}}
  add(8);st.time=Math.round(st.time*COSMODOKU_TEMPO*(P.dk>1?COSMODOKU_TEMPO_DECKS:1));st.done=A.every((v,p)=>v===truth[p]);return st}
/* Viele Durchläufe: Median und Spannweite der Zeit je Spielertyp */
function cosmodokuHumanStats(def,profile,runs){const t=[];let err=0;for(let s=0;s<(runs||15);s++){const r=cosmodokuHuman(def,profile,s+1);t.push(r.time);err+=r.errors}t.sort((a,b)=>a-b);
  return{median:t[Math.floor(t.length/2)],min:t[0],max:t[t.length-1],errors:err/t.length}}
/* Zielzeit: so lange braucht der KI-Spieler im Mittel als normaler Spieler (Median aus fünf Durchläufen), auf 5 Sekunden gerundet.
   Kampagnenfälle tragen ihre Zielzeit fertig berechnet (def.par), weil der volle Saturn auf dem Handy zu lange rechnen würde. */
const cosmodokuParMemo=new Map();
function cosmodokuPar(def){if(def.par)return def.par;const k=JSON.stringify([def.map,def.obj,def.clues,def.crew,def.fog||0]);if(cosmodokuParMemo.has(k))return cosmodokuParMemo.get(k);
  const v=Math.max(60,Math.ceil(cosmodokuHumanStats(def,'normal',5).median/5)*5);cosmodokuParMemo.set(k,v);return v}
/* Geschätzte Spanne für die Einsatzbesprechung: schneller und gründlicher Spieler */
function cosmodokuEstimate(def){if(def.est)return def.est;return[cosmodokuHumanStats(def,'schnell',5).median,cosmodokuHumanStats(def,'gruendlich',5).median]}
/* Sterne: drei ohne Tipp und Fehlverdacht in der Zielzeit, zwei mit höchstens einem Tipp und einem Fehlverdacht in der doppelten Zielzeit, sonst einer */
function cosmodokuStars(time,tips,wrong,par){if(!tips&&!wrong&&time<=par)return 3;if(tips<=1&&wrong<=1&&time<=par*2)return 2;return 1}

/* ---------- Kalender, Tagesdienst, Sternbild der Woche ---------- */
const cosmodokuDayNo=date=>{const[y,m,d]=date.split('-').map(Number);return Math.round(Date.UTC(y,m-1,d)/864e5)};
const cosmodokuDateOf=no=>new Date(no*864e5).toISOString().slice(0,10);
/* Wochentag mit Montag = 0. Der 1.1.1970 war ein Donnerstag. */
const cosmodokuWeekday=date=>(cosmodokuDayNo(date)+3)%7;
const cosmodokuWeekStart=date=>cosmodokuDateOf(cosmodokuDayNo(date)-cosmodokuWeekday(date));
/* Größe und Stufe des Falls des Tages, Montag bis Sonntag */
const COSMODOKU_DAYPLAN=[[6,'leicht'],[7,'leicht'],[7,'mittel'],[8,'mittel'],[8,'knifflig'],[9,'mittel'],[10,'knifflig']];
const COSMODOKU_SPECIAL=[
  {id:'stille'},
  {id:'ohnex'},
  {id:'knapp'},
  {id:'nebel'}];
const cosmodokuGoalOfDay=(date,salt)=>Object.keys(COSMODOKU_GOALS)[hashStr(salt+date)%4];
/* Fall des Tages: für alle gleich, Größe nach Wochentag */
function cosmodokuDaily(date){const[N,d]=COSMODOKU_DAYPLAN[cosmodokuWeekday(date)],def=cosmodokuGenerate(N,d,hashStr('cosmodoku-day-'+date),{goal:cosmodokuGoalOfDay(date,'g')});
  return Object.assign(def,{key:'day-'+date,mode:'day',date,title:cosmodokuT('tag.titel')})}
/* Funkspruch: ein kleines Brett auf Zeit */
function cosmodokuFunk(date){return Object.assign(cosmodokuGenerate(6,'mittel',hashStr('cosmodoku-funk-'+date),{goal:'sender'}),{key:'funk-'+date,mode:'funk',date,title:cosmodokuT('funk.titel')})}
const cosmodokuSpecialOf=date=>COSMODOKU_SPECIAL[cosmodokuDayNo(date)%COSMODOKU_SPECIAL.length];
/* Sonderregel des Tages: 7×7 mittel mit der Regel des Tages */
function cosmodokuSpecial(date){const sp=cosmodokuSpecialOf(date),opt={goal:cosmodokuGoalOfDay(date,'r'),rules:[sp.id]};if(sp.id==='knapp')opt.weights='knapp';if(sp.id==='nebel')opt.fog=true;
  return Object.assign(cosmodokuGenerate(7,'mittel',hashStr('cosmodoku-rule-'+date),opt),{key:'rule-'+date,mode:'rule',date,title:cosmodokuT('sonderregel.titel',{name:sp.name})})}
/* Serie: aktuelle Folge bis heute oder gestern und beste Folge aus einer Liste von Daten */
function cosmodokuStreak(dates,today){const set=new Set(dates),nos=[...set].map(cosmodokuDayNo).sort((a,b)=>a-b);let best=0,run=0,prev=null;
  for(const n of nos){run=prev!==null&&n===prev+1?run+1:1;best=Math.max(best,run);prev=n}
  const t=cosmodokuDayNo(today);let cur=0,s=set.has(today)?t:set.has(cosmodokuDateOf(t-1))?t-1:null;if(s!==null)while(set.has(cosmodokuDateOf(s-cur)))cur++;return{cur,best}}
/* Komplizen: Bei leichten Fällen verrät ein falsches Paar, wer nicht dabei war. Ab mittel muss das Paar auf einmal stimmen, sonst gibt es keinen Hinweis. */
const cosmodokuPairStrict=def=>!!def.two&&def.diff!=='leicht';
/* Text zum Teilen eines Ergebnisses, ohne Lösung: Datum, Größe, Zeit, Sterne und beim Fall des Tages der Stand des Sternbilds */
const COSMODOKU_WD=['so','mo','di','mi','do','fr','sa'];
function cosmodokuShareText(r){const T=cosmodokuT,d=r.date?new Date(r.date+'T12:00:00Z'):null,day=d?T('teilen.datum',{wt:T('wochentag.'+COSMODOKU_WD[d.getUTCDay()]),tag:d.getUTCDate(),monat:d.getUTCMonth()+1}):'',
    mm=Math.floor(r.time/60)+':'+String(r.time%60).padStart(2,'0'),size=T(r.decks?'teilen.groesse_decks':'teilen.groesse',{n:r.N}),
    stars=r.stars!=null?'★'.repeat(r.stars)+'☆'.repeat(3-r.stars):'',L=[];
  if(r.mode==='camp')L.push(T('teilen.kampagne',{ort:r.place,nr:r.mi,titel:r.title}),T(r.comet?'teilen.kampagne_zeile_komet':'teilen.kampagne_zeile',{sterne:stars,zeit:mm}));
  else if(r.mode==='funk')L.push(T('teilen.funk',{tag:day}),T('teilen.funk_zeile',{groesse:size,zeit:mm}));
  else{L.push(T(r.mode==='rule'?'teilen.regel':'teilen.tag',{tag:day}),T(r.tips?'teilen.tag_zeile':'teilen.tag_zeile_ohne_tipp',{groesse:size,stufe:r.diff?T('stufe.'+r.diff).toLowerCase():'',sterne:stars,zeit:mm}));
    if(r.lit)L.push(T('teilen.sternbild',{name:r.skyName,punkte:r.lit.map(x=>x?'●':'○').join('')}));if(r.streak>1)L.push(I18n.tn('cosmodoku.teilen.serie',r.streak))}
  if(r.url)L.push(r.url);return L.join('\n')}
/* Sternbilder der Woche: sieben Sterne, Linien zwischen ihnen und Texte. Lage stilisiert auf einer Fläche von 100 × 80, Norden oben, Osten links. Ein vierter Eintrag legt fest, wo der Name steht (siehe cosmodokuLabel).
   months: Monate, in denen das Sternbild bei uns am Abend gut zu sehen ist. see: So findest du es. myth: Sage. fact: Wissen.
   obj: ein Nebel oder Sternhaufen, der nach Vollendung als Nebelfleck erscheint. Quellen der Angaben: die deutschen Wikipedia-Artikel der Sternbilder. */
const COSMODOKU_SKY=[
  {id:'wagen',months:[1,2,3,4,5,6,7,8,9,10,11,12],stars:[[8,46,'Alkaid'],[22,34,'Mizar','T'],[35,33,'Alioth','T'],[48,36,'Megrez','B'],[50,56,'Phekda','B'],[74,58,'Merak','B'],[74,32,'Dubhe','T']],lines:[[0,1],[1,2],[2,3],[3,6],[6,5],[5,4],[4,3]]},
  {id:'kwagen',months:[1,2,3,4,5,6,7,8,9,10,11,12],stars:[[10,18,'Polarstern'],[22,26,'Yildun'],[33,35,'Epsilon'],[44,44,'Zeta'],[50,62,'Eta'],[68,60,'Pherkad'],[64,42,'Kochab']],lines:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,3]]},
  {id:'kassiopeia',months:[1,2,3,4,5,6,7,8,9,10,11,12],stars:[[10,26,'Epsilon'],[30,50,'Ruchbah'],[48,28,'Gamma'],[58,40,'Eta'],[66,54,'Schedir'],[86,30,'Caph'],[84,62,'Rho']],lines:[[0,1],[1,2],[2,4],[4,5]]},
  {id:'orion',months:[12,1,2,3],stars:[[30,14,'Beteigeuze'],[66,18,'Bellatrix'],[41,42,'Alnitak','L'],[49,40,'Alnilam','B'],[57,38,'Mintaka'],[36,68,'Saiph'],[68,66,'Rigel']],lines:[[0,1],[0,2],[1,4],[2,3],[3,4],[2,5],[4,6]],obj:[48,54,'Orionnebel']},
  {id:'stier',months:[11,12,1,2,3],stars:[[46,50,'Aldebaran','B'],[20,10,'Elnath'],[18,46,'Tien Kuan'],[60,52,'Gamma','R'],[52,40,'Delta'],[44,30,'Epsilon'],[84,18,'Plejaden']],lines:[[3,4],[4,5],[5,1],[3,0],[0,2]]},
  {id:'zwillinge',months:[12,1,2,3,4],stars:[[12,12,'Castor'],[46,22,'Mebsuta'],[76,30,'Tejat'],[22,30,'Pollux'],[44,44,'Wasat'],[58,52,'Mekbuda'],[72,64,'Alhena']],lines:[[0,1],[1,2],[0,3],[3,4],[4,5],[5,6]]},
  {id:'hund',months:[1,2,3],stars:[[44,20,'Sirius'],[32,8,'Gamma'],[66,24,'Murzim'],[36,50,'Wezen'],[48,66,'Adhara'],[14,62,'Aludra'],[64,74,'Furud']],lines:[[0,1],[0,2],[0,3],[3,4],[3,5],[4,6]],obj:[46,34,'M41']},
  {id:'loewe',months:[3,4,5],stars:[[66,60,'Regulus'],[58,30,'Algieba','L'],[62,14,'Zeta','L'],[78,10,'Rasalas','R'],[86,24,'Algenubi','B'],[32,34,'Delta','T'],[8,50,'Denebola']],lines:[[0,1],[1,2],[2,3],[3,4],[1,5],[5,6],[6,0]]},
  {id:'leier',months:[6,7,8,9,10],stars:[[34,14,'Wega','L'],[50,8,'Epsilon'],[46,26,'Zeta'],[62,40,'Delta'],[60,72,'Gamma','R'],[38,60,'Sheliak'],[80,20,'Eta']],lines:[[0,1],[0,2],[1,2],[2,3],[3,4],[4,5],[5,2]],obj:[48,66,'Ringnebel','B']},
  {id:'schwan',months:[7,8,9,10],stars:[[18,14,'Deneb'],[40,36,'Sadr'],[58,52,'Eta'],[80,70,'Albireo'],[58,18,'Delta'],[24,56,'Gienah'],[12,72,'Zeta']],lines:[[0,1],[1,2],[2,3],[4,1],[1,5],[5,6]]},
  {id:'skorpion',months:[6,7],stars:[[86,14,'Akrab'],[84,32,'Delta','B'],[64,34,'Antares','B'],[50,46,'Epsilon','L'],[40,68,'Zeta','R'],[22,72,'Theta','L'],[14,56,'Shaula']],lines:[[0,2],[1,2],[2,3],[3,4],[4,5],[5,6]]},
  {id:'pegasus',months:[9,10,11],stars:[[22,20,'Sirrah'],[58,16,'Scheat'],[58,46,'Markab','R'],[24,50,'Algenib'],[70,60,'Zeta','B'],[84,62,'Theta','T'],[94,46,'Enif']],lines:[[0,1],[1,2],[2,3],[3,0],[2,4],[4,5],[5,6]]}];
/* Sternbild einer Woche: Ab der ersten Januarwoche 2026 kommt jede Woche ein Sternbild, das in diesem Monat abends zu sehen ist.
   Gewählt wird das am längsten nicht gezeigte, nie dasselbe wie in der Woche davor. Sternbilder, die das ganze Jahr zu sehen sind, warten etwas länger. */
const COSMODOKU_SKY_MON=cosmodokuDayNo('2026-01-05'),cosmodokuSkyPlan=[];
function cosmodokuSkyOf(weekStart){const L=COSMODOKU_SKY.length,i=Math.floor((cosmodokuDayNo(weekStart)-COSMODOKU_SKY_MON)/7);
  if(i<0)return COSMODOKU_SKY[((i%L)+L)%L];
  while(cosmodokuSkyPlan.length<=i){const k=cosmodokuSkyPlan.length,m=+cosmodokuDateOf(COSMODOKU_SKY_MON+7*k+3).slice(5,7),prev=cosmodokuSkyPlan[k-1];
    const last=x=>{let j=k-1;while(j>=0&&cosmodokuSkyPlan[j]!==x.id)j--;return j+(x.months.length===12?5:0)};
    let best=null;for(const s of COSMODOKU_SKY)if(s.months.includes(m)&&s.id!==prev&&(best===null||last(s)<last(best)))best=s;cosmodokuSkyPlan.push(best.id)}
  return COSMODOKU_SKY.find(s=>s.id===cosmodokuSkyPlan[i])}

/* ---------- Kampagne: Freischaltung ---------- */
/* camp: {lv:{'<Auftrag>':{s:Sterne,t:Zeit}}}. Ein Ort öffnet, wenn im vorigen fünf Aufträge gelöst sind. Ein Auftrag öffnet nach dem vorigen. */
const cosmodokuPlaceSolved=(places,pi,camp)=>places[pi].missions.filter(m=>camp.lv[m.id]).length;
const cosmodokuPlaceOpen=(places,pi,camp)=>pi===0||(places[pi-1].missions.length>0&&cosmodokuPlaceSolved(places,pi-1,camp)>=Math.min(5,places[pi-1].missions.length));
const cosmodokuMissionOpen=(places,pi,mi,camp)=>cosmodokuPlaceOpen(places,pi,camp)&&(mi===0||!!camp.lv[places[pi].missions[mi-1].id]);
const cosmodokuCampStars=camp=>Object.values(camp.lv||{}).reduce((a,v)=>a+(v.s||0),0);

/* ---------- Erfolge ----------
   Jeder Erfolg prüft eine Zusammenfassung s der Spielstände und liefert [erreicht, nötig]. s wird in der Oberfläche aus dem Speicher gebaut:
   solved, clean (ohne Tipp und Fehlverdacht), big (10×10 gelöst), days (Daten mit Fall des Tages), streakBest, funkBest (Sekunden), specials (Liste der Sonderregeln), allToday,
   campStars, places (abgeschlossene Orte), perfectPlace, skies (vollständige Sternbilder) */
const COSMODOKU_ACH=[
  ['einstieg',[['first',0,0,s=>[s.solved,1]],['clean1',0,0,s=>[s.clean,1]],['big',0,0,s=>[s.big,1]],
    ['solved25',0,0,s=>[s.solved,25]],['solved100',0,0,s=>[s.solved,100]],['clean10',0,0,s=>[s.clean,10]]]],
  ['tagesdienst',[['day1',0,0,s=>[s.days.length,1]],['streak3',0,0,s=>[s.streakBest,3]],
    ['streak7',0,0,s=>[s.streakBest,7]],['days30',0,0,s=>[s.days.length,30]],
    ['funk60',0,0,s=>[s.funkBest&&s.funkBest<=60?1:0,1]],['specials',0,0,s=>[s.specials.length,COSMODOKU_SPECIAL.length]],
    ['alltoday',0,0,s=>[s.allToday,1]]]],
  ['kampagne',[['mars',0,0,s=>[s.places.includes('mars')?1:0,1]],['mond',0,0,s=>[s.places.includes('mond')?1:0,1]],
    ['orbit',0,0,s=>[s.places.includes('orbit')?1:0,1]],['guertel',0,0,s=>[s.places.includes('guertel')?1:0,1]],
    ['europa',0,0,s=>[s.places.includes('europa')?1:0,1]],['saturn',0,0,s=>[s.places.includes('saturn')?1:0,1]],
    ['rueckreise',0,0,s=>[s.places.includes('rueckreise')?1:0,1]],
    ['stars20',0,0,s=>[s.campStars,20]],['perfect',0,0,s=>[s.perfectPlace,1]],['comet1',0,0,s=>[s.comets||0,1]],['comet12',0,0,s=>[s.comets||0,12]]]],
  ['sternkarte',[['sky1',0,0,s=>[s.skies,1]],['sky3',0,0,s=>[s.skies,3]],['sky6',0,0,s=>[s.skyKinds||0,6]],['skyall',0,0,s=>[s.skyKinds||0,12]]]]];
const COSMODOKU_ACH_ALL=COSMODOKU_ACH.flatMap(g=>g[1]);
/* Neu erreichte Erfolge: Liste der Kennungen, die s erfüllt und got noch nicht enthält */
const cosmodokuAchNew=(s,got)=>COSMODOKU_ACH_ALL.filter(([id,,,fn])=>!got[id]&&(([a,b])=>a>=b)(fn(s))).map(a=>a[0]);

/* ---------- Texte ----------
   Alle Texte stehen in i18n/<sprache>.json (Schlüssel cosmodoku.…). Die Daten oben tragen nur Kennungen und Spieldaten;
   cosmodokuTexts füllt ihre Textfelder aus der Sprachdatei, beim Laden und nach einem Sprachwechsel. missions.js ruft es für die Orte auf. */
I18n.alias('cosmodoku',x=>'cosmodoku.crew.'+x+'.name');
const cosmodokuT=(k,v,sub)=>I18n.t('cosmodoku.'+k,v,sub);
const cosmodokuTH=(k,v,render,sub)=>I18n.html('cosmodoku.'+k,v,render,sub);
const cosmodokuName=id=>{const c=COSMODOKU_CREW.find(x=>x.id===id);return c&&c.name||id};
/* Verweis {@vega} in einem Text: zu welcher Person gehört er? */
const cosmodokuRefCrew=ref=>{const m=/^cosmodoku\.crew\.(\w+)\.name$/.exec(ref);if(!m)return null;const c=COSMODOKU_CREW.find(x=>x.id.toLowerCase()===m[1]);return c?c.id:null};
const COSMODOKU_SAY={ask:'frage',rule:'regel',accuse:'anklage',did:'tat',ask2:'frage_paar',rule2:'regel_paar',accuse2:'anklage_paar',did2:'tat_paar'};
function cosmodokuSayOf(pre){const o={};for(const[k,s]of Object.entries(COSMODOKU_SAY))if(I18n.has('cosmodoku.'+pre+'.'+s))o[k]=cosmodokuT(pre+'.'+s);return o}
function cosmodokuTexts(places){const T=cosmodokuT,has=k=>I18n.has('cosmodoku.'+k);
  for(const[k,m]of Object.entries(COSMODOKU_MODS)){m.name=T(`modul.${k}.name`);m.in=T(`modul.${k}.im`)}
  for(const[k,o]of Object.entries(COSMODOKU_OBJS)){o.name=T(`objekt.${k}.name`);o.dat=T(`objekt.${k}.dativ`);o.next=T(`objekt.${k}.neben`);if(has(`objekt.${k}.auf`))o.on=T(`objekt.${k}.auf`)}
  for(const[k,g]of Object.entries(COSMODOKU_GOALS))Object.assign(g,cosmodokuSayOf('ziel.'+k));
  for(const[k,t]of Object.entries(COSMODOKU_THEMES)){t.outName=T(`ort.${k}.aussen_name`);t.outRule=T(`ort.${k}.aussen_regel`);t.outToast=T(`ort.${k}.aussen_hinweis`)}
  COSMODOKU_DECKS.length=0;for(const d of COSMODOKU_DECK_KEYS)COSMODOKU_DECKS.push(T(`deck.${d}.name`));
  for(const c of COSMODOKU_CREW){const b='crew.'+c.id.toLowerCase();c.name=T(b+'.name');c.role=T(b+'.rolle');c.quirk=T(b+'.eigenheit')}
  for(const s of COSMODOKU_SKY){s.name=T(`sternbild.${s.id}.name`);s.see=T(`sternbild.${s.id}.sichtbar`);s.myth=T(`sternbild.${s.id}.sage`);s.fact=T(`sternbild.${s.id}.fakt`)}
  for(const g of COSMODOKU_ACH)for(const a of g[1]){a[1]=T(`erfolg.${a[0]}.name`);a[2]=T(`erfolg.${a[0]}.text`)}
  for(const s of COSMODOKU_SPECIAL){s.name=T(`sonderregel.${s.id}.name`);s.desc=T(`sonderregel.${s.id}.text`)}
  const fall=(id,m)=>{m.title=T(`fall.${id}.titel`);m.story=T(`fall.${id}.logbuch`);m.epilog=T(`fall.${id}.bordbericht`);if(has(`fall.${id}.wort`))m.word=T(`fall.${id}.wort`);const say=cosmodokuSayOf('fall.'+id);
    if(Object.keys(say).length){m.say=say;if(m.def)m.def.say=say}};
  fall('tut',COSMODOKU_TUT);fall('mars-1',COSMODOKU_FALL1);
  for(const p of places||[]){p.name=T(`ort.${p.id}.name`);p.base=T(`ort.${p.id}.station`);p.rule=T(`ort.${p.id}.regel`);p.ruleText=T(`ort.${p.id}.regeltext`);
    p.intro=T(`ort.${p.id}.einleitung`);p.outro=T(`ort.${p.id}.abschluss`);p.crawl=T(`ort.${p.id}.vorspann`).split("\n");for(const m of p.missions)fall(m.id,m)}}
cosmodokuTexts();
if(typeof module!=='undefined')module.exports={cosmodokuFogKeys,cosmodokuCandidates,COSMODOKU_QKIND,cosmodokuRooms,cosmodokuAnswerOf,cosmodokuQDirect,cosmodokuQFor,cosmodokuLetters,cosmodokuWordCells,cosmodokuReadWord,cosmodokuShareText,cosmodokuTexts,cosmodokuT,cosmodokuTH,cosmodokuName,cosmodokuRefCrew,COSMODOKU_HINT,COSMODOKU_DECK_KEYS,COSMODOKU_TUT,cosmodokuEstimate,COSMODOKU_HUMAN,cosmodokuHuman,cosmodokuHumanStats,COSMODOKU_UNARY,COSMODOKU_DECKS,cosmodokuTouch,cosmodokuCompat,COSMODOKU_MODS,COSMODOKU_OBJS,COSMODOKU_GOALS,COSMODOKU_THEMES,COSMODOKU_CREW,COSMODOKU_DIFFS,COSMODOKU_FALL1,COSMODOKU_WEIGHTS,COSMODOKU_DAYPLAN,COSMODOKU_SPECIAL,COSMODOKU_SKY,COSMODOKU_ACH,COSMODOKU_ACH_ALL,
  cosmodokuGoal,cosmodokuTheme,cosmodokuPrep,cosmodokuFill,cosmodokuSpecials,cosmodokuOrt,cosmodokuColDist,cosmodokuSpreadColors,cosmodokuShortcut,cosmodokuRuleKey,cosmodokuLevel,COSMODOKU_LEVELS,cosmodokuHolds,cosmodokuLogic,cosmodokuCount,cosmodokuFogOk,cosmodokuCheck,cosmodokuClueText,cosmodokuGenerate,cosmodokuPickLiar,cosmodokuPickLiar2,cosmodokuPickLiar3,cosmodokuFalseOf,cosmodokuNeg,cosmodokuTruth,cosmodokuLies,cosmodokuSpeaker,cosmodokuModPool,cosmodokuLieOf,COSMODOKU_LIE,cosmodokuBinary,cosmodokuCompat,cosmodokuSolved,cosmodokuPar,cosmodokuStars,
  cosmodokuPairStrict,cosmodokuDayNo,cosmodokuDateOf,cosmodokuWeekday,cosmodokuWeekStart,cosmodokuDaily,cosmodokuFunk,cosmodokuSpecialOf,cosmodokuSpecial,cosmodokuStreak,cosmodokuSkyOf,
  cosmodokuPlaceSolved,cosmodokuPlaceOpen,cosmodokuMissionOpen,cosmodokuCampStars,cosmodokuAchNew};
