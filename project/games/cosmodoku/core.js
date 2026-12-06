/* ================= Cosmodoku: Spielregeln, Generator, Löser, Tagesdienst und Wertung =================
   Diese Datei kennt keinen Browser. Alles, was über Lösung, Eindeutigkeit, Schwierigkeit, Sterne und Erfolge entscheidet, steht hier und wird in tests/unit/cosmodoku-*.test.js geprüft.
   Das Rätsel: Ein N×N-Grundriss einer Basis mit Modulen, Objekten und Außenfeldern. N Crewmitglieder stehen so, dass in jeder Zeile und jeder Spalte genau eine Person steht.
   Niemand steht draußen oder auf einem sperrenden Objekt. Hinweise legen die Aufstellung eindeutig fest. Wer allein im Zielmodul beim Zielobjekt stand, war es.
   Felder sind Zahlen i = Zeile*N + Spalte. Ein Rätsel ist ein schlichtes Objekt, das sich als JSON speichern lässt:
   {N, map:[N Zeichenketten, '#' heißt draußen], mods:{Buchstabe:Modultyp}, obj:{"z,s":Objekttyp}, crew:[Namen], clues:[{k,a,t?}], culpritMod:Buchstabe,
    goal?:Zielschlüssel, theme?:Ort, shade?:[Felder im Funkschatten], fog?:Zahl der anfangs lesbaren Hinweise, rules?:[Sonderregeln],
    decks?:2 (zwei Decks nebeneinander, jede Zeile der Karte ist dann N*2 Zeichen lang), cap?:2 (zwei Personen pro Zeile und Spalte), noTouch?:true, two?:true (zwei Täter)}
   Bei zwei Decks gilt die Regel „eine Person pro Zeile und Spalte“ auf jedem Deck für sich. Ein Feld ist dann i = Zeile*W + Spalte mit W = N*decks. */
if(typeof module!=='undefined'&&typeof mulberry32==='undefined')Object.assign(global,require('../../shell/lib/rng.js'));

/* Modultypen: Anzeigename, Ortsangabe für Hinweise, Bodenfarbe und welche Objekte darin stehen können (Typ, höchstens Anzahl) */
const COSMODOKU_MODS={
  quartiere:{name:'Quartiere',in:'in den Quartieren',col:'#ddd5f7',objs:[['koje',2],['spind',1]]},
  kommando:{name:'Kommandozentrale',in:'in der Kommandozentrale',col:'#cfe4f8',objs:[['konsole',1],['sitz',1]]},
  gewaechshaus:{name:'Gewächshaus',in:'im Gewächshaus',col:'#d3efd9',objs:[['beet',3]]},
  schleuse:{name:'Schleuse',in:'in der Schleuse',col:'#e4e3ec',objs:[['anzug',1]]},
  labor:{name:'Labor',in:'im Labor',col:'#f9ecc6',objs:[['mikroskop',1],['fenster',1]]},
  werkstatt:{name:'Werkstatt',in:'in der Werkstatt',col:'#f7d6ca',objs:[['werkbank',1]]},
  kantine:{name:'Kantine',in:'in der Kantine',col:'#fdd6a6',objs:[['tisch',2],['sitz',1]]},
  lager:{name:'Lager',in:'im Lager',col:'#e6d6c0',objs:[['kiste',2]]},
  funkraum:{name:'Funkraum',in:'im Funkraum',col:'#c4ebe3',objs:[['funk',1],['sitz',1]]},
  kranken:{name:'Krankenstation',in:'auf der Krankenstation',col:'#fbd9e4',objs:[['liege',1]]},
  observatorium:{name:'Observatorium',in:'im Observatorium',col:'#c3cbf3',objs:[['teleskop',1],['fenster',1]]},
  fitness:{name:'Fitnessraum',in:'im Fitnessraum',col:'#e6f5b8',objs:[['laufband',1]]}};
/* Objekte: block heißt, dort kann niemand stehen. art ist der Artikel im Dativ für Meldungen, next die Wendung für „neben …“, on die Wendung für „steht darauf“ */
const COSMODOKU_OBJS={
  koje:{name:'Koje',block:false,art:'der',next:'einer Koje',on:'lag in einer Koje'},
  spind:{name:'Spind',block:true,art:'dem',next:'einem Spind'},
  konsole:{name:'Steuerkonsole',block:true,art:'der',next:'einer Steuerkonsole'},
  sitz:{name:'Sitz',block:false,art:'dem',next:'einem Sitz',on:'saß auf einem Sitz'},
  beet:{name:'Pflanzbeet',block:true,art:'dem',next:'einem Pflanzbeet'},
  anzug:{name:'Anzugstation',block:false,art:'der',next:'einer Anzugstation',on:'stand an der Anzugstation'},
  mikroskop:{name:'Mikroskop',block:true,art:'dem',next:'einem Mikroskop'},
  fenster:{name:'Sichtfenster',block:false,art:'dem',next:'einem Sichtfenster',on:'stand an einem Sichtfenster'},
  werkbank:{name:'Werkbank',block:true,art:'der',next:'einer Werkbank'},
  sauerstoff:{name:'Sauerstoffanlage',block:true,art:'der',next:'der Sauerstoffanlage'},
  tisch:{name:'Tisch',block:true,art:'dem',next:'einem Tisch'},
  kiste:{name:'Vorratskiste',block:true,art:'der',next:'einer Vorratskiste'},
  funk:{name:'Funkgerät',block:true,art:'dem',next:'einem Funkgerät'},
  liege:{name:'Krankenliege',block:false,art:'der',next:'einer Krankenliege',on:'lag auf einer Krankenliege'},
  teleskop:{name:'Teleskop',block:true,art:'dem',next:'einem Teleskop'},
  laufband:{name:'Laufband',block:true,art:'dem',next:'einem Laufband'},
  vorrat:{name:'Notvorrat',block:true,art:'dem',next:'dem Notvorrat'},
  sender:{name:'Hauptsender',block:true,art:'dem',next:'dem Hauptsender'},
  probe:{name:'Probenschrank',block:true,art:'dem',next:'dem Probenschrank'}};
/* Was passiert ist: Zielobjekt, Zielmodul und die Texte rund um die Frage nach dem Täter */
const COSMODOKU_GOALS={
  sauerstoff:{obj:'sauerstoff',mod:'werkstatt',ask:'Wer war allein in der Werkstatt?',rule:'Wer zur Tatzeit als einzige Person im selben Raum wie die Sauerstoffanlage in der Werkstatt war, hat sie sabotiert.',accuse:'Wer war allein mit der Sauerstoffanlage in der Werkstatt?',did:'hat das Ventil der Sauerstoffanlage gelockert',ask2:'Wer waren die zwei in der Werkstatt?',rule2:'Diesmal waren zwei Personen zusammen mit der Sauerstoffanlage in der Werkstatt. Beide stecken dahinter.',accuse2:'Wer waren die beiden mit der Sauerstoffanlage in der Werkstatt?',did2:'haben gemeinsam das Ventil der Sauerstoffanlage gelockert'},
  vorrat:{obj:'vorrat',mod:'lager',ask:'Wer war allein im Lager?',rule:'Wer zur Tatzeit als einzige Person im selben Raum wie der Notvorrat im Lager war, hat sich daran bedient.',accuse:'Wer war allein mit dem Notvorrat im Lager?',did:'hat sich am Notvorrat bedient',ask2:'Wer waren die zwei im Lager?',rule2:'Diesmal waren zwei Personen zusammen mit dem Notvorrat im Lager. Beide stecken dahinter.',accuse2:'Wer waren die beiden mit dem Notvorrat im Lager?',did2:'haben sich gemeinsam am Notvorrat bedient'},
  sender:{obj:'sender',mod:'funkraum',ask:'Wer war allein im Funkraum?',rule:'Wer zur Tatzeit als einzige Person im selben Raum wie der Hauptsender im Funkraum war, hat ihn verstellt.',accuse:'Wer war allein mit dem Hauptsender im Funkraum?',did:'hat den Hauptsender verstellt',ask2:'Wer waren die zwei im Funkraum?',rule2:'Diesmal waren zwei Personen zusammen mit dem Hauptsender im Funkraum. Beide stecken dahinter.',accuse2:'Wer waren die beiden mit dem Hauptsender im Funkraum?',did2:'haben gemeinsam den Hauptsender verstellt'},
  probe:{obj:'probe',mod:'labor',ask:'Wer war allein im Labor?',rule:'Wer zur Tatzeit als einzige Person im selben Raum wie der Probenschrank im Labor war, hat die Probe vertauscht.',accuse:'Wer war allein mit dem Probenschrank im Labor?',did:'hat die Gesteinsproben vertauscht',ask2:'Wer waren die zwei im Labor?',rule2:'Diesmal waren zwei Personen zusammen mit dem Probenschrank im Labor. Beide stecken dahinter.',accuse2:'Wer waren die beiden mit dem Probenschrank im Labor?',did2:'haben gemeinsam die Gesteinsproben vertauscht'}};
/* Orte: Farbe der Außenfelder, ihr Name und die Regel dazu */
const COSMODOKU_THEMES={
  mars:{out:'#c8673f',outName:'Marsoberfläche',outRule:'Staubsturm: Während des Sturms war niemand draußen. Die rostroten Felder bleiben leer.',outToast:'Draußen tobt der Staubsturm. Dort war niemand.'},
  mond:{out:'#7d8090',outName:'Mondoberfläche',outRule:'Vakuum: Ohne Anzug war niemand draußen. Die grauen Felder bleiben leer.',outToast:'Draußen ist Vakuum. Dort war niemand.'},
  orbit:{out:'#2a3160',outName:'Weltraum',deco:'stern',outRule:'Weltraum: Ohne Außeneinsatz war niemand draußen. Die dunkelblauen Felder bleiben leer.',outToast:'Dort draußen ist der Weltraum. Dort war niemand.'},
  guertel:{out:'#7a6652',outName:'Asteroidengestein',outRule:'Sprengschicht: Während der Sprengungen war niemand im Gestein. Die braunen Felder bleiben leer.',outToast:'Im Gestein wird gesprengt. Dort war niemand.'},
  europa:{out:'#8fb9d0',outName:'Eisdecke',deco:'eis',outRule:'Eiswind: Draußen auf dem Eis war niemand. Die eisblauen Felder bleiben leer.',outToast:'Draußen weht der Eiswind. Dort war niemand.'},
  saturn:{out:'#4b3f6b',outName:'Ringstaub',deco:'stern',outRule:'Ringstaub: Außerhalb der Station war niemand. Die violetten Felder bleiben leer.',outToast:'Dort treibt nur Ringstaub. Dort war niemand.'}};
const COSMODOKU_DECKS=['Oberdeck','Unterdeck'];
const COSMODOKU_CREW=[
  {id:'Vega',role:'Geologin',col:'#7b6cf6',quirk:"Sie trägt einen Kiesel namens Klaus aus ihrem Vorgarten in der Hosentasche und befragt ihn vor jeder Messung"},{id:'Orion',role:'Botaniker',col:'#3fa57a',quirk:"Er spricht mit seiner Tomatenpflanze Gisela, die ihm bisher keine einzige Tomate geliefert hat"},{id:'Lyra',role:'Astrobiologin',col:'#e3a33a',quirk:"Auf die Frage, ob es hier Leben gibt, antwortet sie jedes Mal „Noch nicht“ und meint es als Versprechen"},
  {id:'Atlas',role:'Kommandant',col:'#d9534f',quirk:"Er führt Listen für alles und hakt einen Punkt erst ab, wenn ihn jemand dabei gesehen hat"},{id:'Nova',role:'Ärztin',col:'#3b8ed0',quirk:"Sie diagnostiziert jedes Problem mit „Das wird schon“ und verschreibt dagegen Tee"},{id:'Kepler',role:'Pilot',col:'#b061c7',quirk:"Vor jedem Start isst er einen Keks im Cockpit und redet mit der Ares, als wäre sie ein Pferd"},
  {id:'Juno',role:'Funkerin',col:'#e0679a',quirk:"Sie gibt jedem unbekannten Signal einen Namen und behandelt es danach wie ein Haustier"},{id:'Sirius',role:'Ingenieur',col:'#5b6d92',quirk:"Er hat für jedes Problem eine Bordlösung mit Klebeband und nennt dazu die Erfolgsaussicht in Prozent"},{id:'Ida',role:'Meteorologin',col:'#2fa3a3',quirk:"Sie gibt auch für Innenräume Wetterberichte aus, zum Beispiel „Kantine: Nudelwetter, vereinzelt Soße“"},{id:'Rigel',role:'Navigator',col:'#a3843f',quirk:"Er rechnet jede Route im Kopf nach und nennt jeden Umweg einen Umweg mit Charakter"},
  {id:'Castor',role:'Koch',col:'#8a5a3c',quirk:"Er hält Ketchup für eine persönliche Beleidigung und kocht für alle, auch wenn niemand gefragt hat"},{id:'Mira',role:'Astronomin',col:'#6d8f2e',quirk:"Sie lebt nachts, erklärt Sterne mit Küchenvergleichen und trinkt Kaffee nach einem Plan, den nur sie versteht"},{id:'Elara',role:'Bergbauleiterin',col:'#e2733a',quirk:"Sie sagt „Zeit ist Gestein“, gewinnt jedes Kartenspiel und telefoniert abends mit ihrem Sohn"},{id:'Pollux',role:'Sprengmeister',col:'#3f4fb5',quirk:"Er flüstert fast immer und strickt in den Pausen Socken"},{id:'Theia',role:'Glaziologin',col:'#b54a8a',quirk:"Sie spricht über Eis wie andere über Wein und erkennt Jahrgänge am Klang"},{id:'Deneb',role:'Techniker',col:'#4a4a4a',quirk:"Er hat vierzehn Monate allein im Observatorium gelebt und redet jetzt schnell, damit niemand wieder geht"}];
const COSMODOKU_DIFFS=['leicht','mittel','knifflig'];
const COSMODOKU_UNARY={in:1,notin:1,on:1,next:1,shade:1,lit:1,deck:1};

/* Der handgebaute erste Fall. Hinweise mit eigenem Text t nutzen {Name} als Platzhalter. */
/* Einführung: ein winziger Fall mit vier Leuten, den das Tutorial Schritt für Schritt begleitet */
const COSMODOKU_TUT={id:'tut',par:120,est:[60,150],title:'Erster Dienst',N:4,map:['LLKK','GGKK','GGWW','GGWW'],
  mods:{L:'labor',K:'kommando',G:'gewaechshaus',W:'werkstatt'},obj:{'0,0':'mikroskop','0,3':'konsole','1,2':'sitz','3,0':'beet','2,3':'werkbank','3,3':'sauerstoff'},
  crew:['Vega','Orion','Lyra','Atlas'],culpritMod:'W',goal:'sauerstoff',
  clues:[{k:'in',a:['Vega','L']},{k:'next',a:['Orion','konsole']},{k:'in',a:['Lyra','G']}],
  say:{ask:'Wer hat die Sauerstoffanlage gewartet?',rule:'Wer als einzige Person in der Werkstatt mit der Sauerstoffanlage war, hat sie gewartet.',accuse:'Wer war allein in der Werkstatt mit der Sauerstoffanlage?',did:'hat die Sauerstoffanlage gewartet'},
  story:'Dein erster Dienst in der Missionskontrolle. Auf der Ares-Basis hat jemand die Sauerstoffanlage in der Werkstatt gewartet und vergessen, sich ins Logbuch einzutragen. Die Bewegungsmelder zeigen vier Leute. Wer war allein in der Werkstatt?',
  epilog:'Atlas hat die Anlage gewartet und das Eintragen vergessen. Er trägt es jetzt nach, mit Datum, Uhrzeit und einer Entschuldigung in Schönschrift. Willkommen in der Missionskontrolle.'};
const COSMODOKU_FALL1={id:'fall1',par:180,est:[109,283],title:"Ein Ventil hört auf zu pfeifen",N:6,
  map:['QQKKKK','QQKKK#','GGSSLL','GGSSLL','#GWWLL','##WWW#'],
  mods:{Q:'quartiere',K:'kommando',G:'gewaechshaus',S:'schleuse',L:'labor',W:'werkstatt'},
  obj:{'0,1':'spind','0,3':'konsole','0,0':'koje','1,0':'koje','1,3':'sitz','2,0':'beet','3,1':'beet','2,5':'mikroskop','3,5':'fenster','2,2':'anzug','4,3':'werkbank','5,3':'sauerstoff'},
  crew:['Vega','Orion','Lyra','Atlas','Nova','Kepler'],culpritMod:'W',
  clues:[{k:'next',a:['Nova','spind'],t:'{Nova} stand direkt neben dem Spind.'},{k:'in',a:['Orion','G']},{k:'north',a:['Kepler','Nova']},
    {k:'in',a:['Vega','S'],t:'{Vega} kam gerade von draußen und war noch in der Schleuse.'},{k:'north',a:['Lyra','Atlas']},{k:'diff',a:['Lyra','Atlas']},{k:'west',a:['Lyra','Kepler']}],
  story:"Seit Sol 190 pfeift in der Werkstatt ein Ventil der Sauerstoffanlage so hoch, dass die halbe Basis davon träumt. Nach der Mittagsruhe ist es plötzlich still, und im Logbuch steht nur: „Ventil neu eingestellt, bitte in Ruhe lassen.“ Der Staubsturm hält alle drinnen, und die Bewegungsmelder haben die Positionen gespeichert, aber keine Namen. Wer war allein in der Werkstatt mit der Sauerstoffanlage?",
  epilog:"Atlas hat das Ventil repariert, das Handbuch in der einen Hand, den Schlüssel in der anderen. „Seite 212 hat geholfen“, sagt er, „Seite 213 beschreibt, was passiert, wenn man Seite 212 falsch macht.“ Jetzt, wo das Pfeifen weg ist, hört man ein leises Piepen, alle elf Minuten, und Atlas schreibt „Takt“ mit Fragezeichen auf seine Liste. Punkt 1, „Tochter Pia anrufen“, bleibt offen, solange der Privatkanal gesperrt ist."};

/* Ziel und Ort eines Rätsels, mit den Vorgaben für ältere Spielstände */
const cosmodokuGoal=def=>COSMODOKU_GOALS[def.goal||'sauerstoff'];
const cosmodokuTheme=def=>COSMODOKU_THEMES[def.theme||'mars'];

/* Ergänzt ein Rätsel um Nachschlagetabellen. Das Ergebnis ist ein neues Objekt, das Original bleibt speicherbar. */
function cosmodokuPrep(def){const P=JSON.parse(JSON.stringify(def)),N=P.N,dk=P.decks||1,W=N*dk;P.W=W;P.dk=dk;P.cap=P.cap||1;P.RK=N*dk;P.CK=W;
  P.modOf=[];P.walk=[];P.objAt=[];P.free=[];P.nb=[];P.rowKey=[];P.colKey=[];P.deckOf=[];P.shadeOf=new Array(N*W).fill(false);for(const i of P.shade||[])P.shadeOf[i]=true;
  for(let r=0;r<N;r++)for(let c=0;c<W;c++){const i=r*W+c,m=P.map[r][c],o=P.obj[r+','+c]||null,d=Math.floor(c/N);P.modOf[i]=m;P.objAt[i]=o;P.deckOf[i]=d;P.rowKey[i]=d*N+r;P.colKey[i]=c;
    P.walk[i]=m!=='#'&&!(o&&COSMODOKU_OBJS[o].block);if(P.walk[i])P.free.push(i)}
  for(let i=0;i<N*W;i++){const r=Math.floor(i/W),c=i%W,l=[];if(r>0)l.push(i-W);if(r<N-1)l.push(i+W);if(c%N>0)l.push(i-1);if(c%N<N-1)l.push(i+1);P.nb.push(l)}
  P.pidx={};P.crew.forEach((id,k)=>P.pidx[id]=k);return P}
/* Berühren sich zwei Felder, auch schräg? Nur auf demselben Deck. */
function cosmodokuTouch(P,v,w){const W=P.W;return v!==w&&P.deckOf[v]===P.deckOf[w]&&Math.abs(Math.floor(v/W)-Math.floor(w/W))<=1&&Math.abs(v%W-w%W)<=1}
/* Dürfen zwei Personen gleichzeitig auf v und w stehen? Eine Person pro Zeile und Spalte, oder bei voller Besatzung: nicht berühren. */
function cosmodokuCompat(P,v,w){if(v===w)return false;if(P.cap===1&&(P.rowKey[v]===P.rowKey[w]||P.colKey[v]===P.colKey[w]))return false;if(P.noTouch&&cosmodokuTouch(P,v,w))return false;return true}
/* Hinweis über eine Person, geprüft an ihrem Feld v */
function cosmodokuUnary(P,cl,v){switch(cl.k){case'in':return P.modOf[v]===cl.a[1];case'notin':return P.modOf[v]!==cl.a[1];case'on':return P.objAt[v]===cl.a[1];case'next':return P.nb[v].some(n=>P.objAt[n]===cl.a[1]);
  case'shade':return P.shadeOf[v];case'lit':return!P.shadeOf[v];case'deck':return P.deckOf[v]===cl.a[1]}return false}
/* Hinweis über zwei Personen an den Feldern v (erste) und w (zweite) */
function cosmodokuBinary(P,cl,v,w){const N=P.N,W=P.W;switch(cl.k){case'same':return P.modOf[v]===P.modOf[w];case'diff':return P.modOf[v]!==P.modOf[w];
  case'north':return Math.floor(v/W)<Math.floor(w/W);case'west':return v%W%N<w%W%N;case'diag':return P.deckOf[v]===P.deckOf[w]&&Math.abs(Math.floor(v/W)-Math.floor(w/W))===1&&Math.abs(v%W-w%W)===1}return false}
/* Hinweis an einer vollständigen Aufstellung A (Feld je Person in Reihenfolge der Crew) */
function cosmodokuHolds(P,cl,A){const p=P.pidx[cl.a[0]];if(COSMODOKU_UNARY[cl.k])return cosmodokuUnary(P,cl,A[p]);
  if(cl.k==='alone'){const m=P.modOf[A[p]];return A.filter(x=>P.modOf[x]===m).length===1}return cosmodokuBinary(P,cl,A[p],A[P.pidx[cl.a[1]]])}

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
    for(const q of placed){const w=A[q];if(P.noTouch&&cosmodokuTouch(P,v,w))return false;if((alone[p]||alone[q])&&P.modOf[v]===P.modOf[w])return false}
    for(const[q,cl,rev]of rel[p]){const w=A[q];if(w<0)continue;if(!(rev?cosmodokuBinary(P,cl,w,v):cosmodokuBinary(P,cl,v,w)))return false}return true};
  (function rec(depth){if(sols.length>=limit)return;if(depth===K){sols.push(A.slice());return}
    let best=-1,bn=1e9,bv=null;for(let p=0;p<K;p++)if(A[p]<0){const vs=D[p].filter(v=>fits(p,v));if(vs.length<bn){bn=vs.length;best=p;bv=vs;if(!bn)return}}
    for(const v of bv){const r=P.rowKey[v],c=P.colKey[v];nodes++;A[best]=v;used.add(v);placed.push(best);rowU[r]++;colU[c]++;rec(depth+1);A[best]=-1;used.delete(v);placed.pop();rowU[r]--;colU[c]--;if(sols.length>=limit)return}})(0);
  return{count:sols.length,nodes,sols}}
/* Nebel: Mit den ersten fog Hinweisen plus einem weiteren je gesetzter Person muss immer mindestens eine weitere Person ohne Raten feststehen.
   Liefert true, wenn die Reihenfolge der Hinweise das garantiert. */
function cosmodokuFogOk(P,clues,fog){const m=clues.length;if(fog<1||fog>m)return false;for(let k=0;fog+k<=m;k++){const L=cosmodokuLogic(P,clues.slice(0,fog+k));if(L.dead||L.fixed<Math.min(k+1,P.crew.length))return false;if(fog+k===m&&!L.solved)return false}return true}

/* Prüft ein Rätsel vollständig: eindeutig, ohne Raten lösbar, Täter eindeutig, Nebel tragfähig. solution ist das Feld je Name. */
function cosmodokuCheck(def){const P=cosmodokuPrep(def),C=cosmodokuCount(P,P.clues,2),L=cosmodokuLogic(P,P.clues);let solution=null,culprit=null;
  let culprits=[];if(C.count===1){solution={};P.crew.forEach((id,k)=>solution[id]=C.sols[0][k]);culprits=P.crew.filter(id=>P.modOf[solution[id]]===P.culpritMod);if(culprits.length===(def.two?2:1))culprit=culprits.join(' und ');else culprits=[]}
  return{unique:C.count===1,logical:L.solved,rounds:L.rounds,nodes:C.nodes,order:L.order.map(k=>P.crew[k]),solution,culprit,culprits,fogOk:def.fog?cosmodokuFogOk(P,P.clues,def.fog):true}}

/* Hinweistext. nm formatiert einen Namen, zum Beispiel farbig. */
function cosmodokuClueText(P,cl,nm){nm=nm||(x=>x);if(cl.t)return cl.t.replace(/\{(\w+)\}/g,(_,x)=>nm(x));const[p,q]=cl.a,M=x=>COSMODOKU_MODS[P.mods[x]];
  switch(cl.k){case'in':return`${nm(p)} war ${M(q).in}.`;case'notin':return`${nm(p)} war nicht ${M(q).in}.`;case'on':return`${nm(p)} ${COSMODOKU_OBJS[q].on}.`;
    case'next':return`${nm(p)} stand direkt neben ${COSMODOKU_OBJS[q].next}.`;case'same':return`${nm(p)} und ${nm(q)} waren im selben Modul.`;case'diff':return`${nm(p)} und ${nm(q)} waren in verschiedenen Modulen.`;
    case'north':return`${nm(p)} war weiter nördlich als ${nm(q)}.`;case'west':return`${nm(p)} war weiter westlich als ${nm(q)}.`;case'diag':return`${nm(p)} stand schräg neben ${nm(q)}.`;case'alone':return`${nm(p)} war allein in einem Modul.`;
    case'shade':return`${nm(p)} war im Funkschatten.`;case'lit':return`${nm(p)} hatte Funkkontakt.`;case'deck':return`${nm(p)} war auf dem ${COSMODOKU_DECKS[q]}.`}return''}

/* ---------- Generator ---------- */
const COSMODOKU_WEIGHTS={leicht:{in:4,notin:1,on:3,next:3,same:1,diff:.5,north:1,west:1,diag:.5,alone:.5,shade:3,lit:2,deck:3},
  mittel:{in:2,notin:1.5,on:2,next:2.5,same:1.5,diff:1,north:2,west:2,diag:1,alone:1,shade:3,lit:2,deck:2},
  knifflig:{in:.7,notin:2,on:1,next:2,same:2,diff:2,north:3,west:3,diag:2,alone:1.5,shade:2.5,lit:2,deck:1.5},
  knapp:{in:.15,notin:.4,on:.3,next:.6,same:2.5,diff:2,north:3,west:3,diag:2.5,alone:1,shade:1,lit:1,deck:.5}};
function cosmodokuShuffle(rng,a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const cosmodokuPick=(rng,a)=>a[Math.floor(rng()*a.length)];
/* Baut einen Grundriss mit versteckter Lösung. Liefert null, wenn der Versuch nichts taugt. */
function cosmodokuFloorplan(N,rng,goalKey){const G=COSMODOKU_GOALS[goalKey||'sauerstoff'],perm=cosmodokuShuffle(rng,[...Array(N).keys()]),keep=new Set(perm.map((c,r)=>r*N+c)),out=new Set(),want=Math.round(N*N*(.08+rng()*.06)),
    border=[],nbs=i=>{const r=Math.floor(i/N),c=i%N;return[[r+1,c],[r-1,c],[r,c+1],[r,c-1]].filter(([a,b])=>a>=0&&b>=0&&a<N&&b<N).map(([a,b])=>a*N+b)};
  for(let i=0;i<N*N;i++){const r=Math.floor(i/N),c=i%N;if(!r||!c||r===N-1||c===N-1)border.push(i)}
  for(let g=0;out.size<want&&g<500;g++){const s=!out.size||rng()<.35?cosmodokuPick(rng,border):cosmodokuPick(rng,nbs(cosmodokuPick(rng,[...out]))),r=Math.floor(s/N),c=s%N;
    if(Math.min(r,c,N-1-r,N-1-c)>1||keep.has(s))continue;out.add(s)}
  const hab=[];for(let i=0;i<N*N;i++)if(!out.has(i))hab.push(i);const habS=new Set(hab),seen=new Set([hab[0]]),st=[hab[0]];
  while(st.length){const v=st.pop();for(const w of nbs(v))if(habS.has(w)&&!seen.has(w)){seen.add(w);st.push(w)}}if(seen.size!==hab.length)return null;
  const k=Math.max(5,Math.round(N*.95)),reg=new Array(N*N).fill(-1),size=new Array(k).fill(1);cosmodokuShuffle(rng,hab.slice()).slice(0,k).forEach((s,g)=>reg[s]=g);
  for(let left=hab.length-k,g=0;left>0&&g<20000;g++){const ord=[...Array(k).keys()].sort((a,b)=>size[a]-size[b]+(rng()-.5)*2.5);let grown=false;
    for(const q of ord){const fr=[];for(const i of hab)if(reg[i]===q)for(const w of nbs(i))if(habS.has(w)&&reg[w]<0)fr.push(w);if(fr.length){reg[cosmodokuPick(rng,fr)]=q;size[q]++;left--;grown=true;break}}
    if(!grown)return null;if(left===0)break}
  if(hab.some(i=>reg[i]<0)||size.some(s=>s<2))return null;
  const cand=[];for(let q=0;q<k;q++){const cs=hab.filter(i=>reg[i]===q);if(cs.length>=3&&cs.filter(i=>keep.has(i)).length===1)cand.push(q)}if(!cand.length)return null;
  const wq=cosmodokuPick(rng,cand),types=cosmodokuShuffle(rng,Object.keys(COSMODOKU_MODS).filter(t=>t!==G.mod)),L='ABCDEFGHIJKLMNOP',typeOf=[],mods={};let ti=0;
  for(let q=0;q<k;q++){typeOf[q]=q===wq?G.mod:types[ti++];mods[L[q]]=typeOf[q]}
  const map=[];for(let r=0;r<N;r++){let s='';for(let c=0;c<N;c++){const i=r*N+c;s+=out.has(i)?'#':L[reg[i]]}map.push(s)}
  const obj={};for(let q=0;q<k;q++){const cs=cosmodokuShuffle(rng,hab.filter(i=>reg[i]===q&&!keep.has(i)));let budget=Math.max(1,Math.round(cs.length*.45));
    const put=t=>{const s=cs.shift();obj[Math.floor(s/N)+','+s%N]=t;budget--};if(q===wq)put(G.obj);
    for(const[t,mx]of COSMODOKU_MODS[typeOf[q]].objs){let n=Math.min(mx,Math.ceil(rng()*mx));while(n-->0&&budget>0&&cs.length)put(t)}}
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
  const wq=cosmodokuPick(rng,cand),types=cosmodokuShuffle(rng,Object.keys(COSMODOKU_MODS).filter(t=>t!==G.mod)),L='ABCDEFGHIJKLMNOPQRSTUVWXYZ',typeOf=[],mods={};let ti=0;
  for(let q=0;q<k;q++){typeOf[q]=q===wq?G.mod:types[ti++%types.length];mods[L[q]]=typeOf[q]}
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
  return out.filter(cl=>cosmodokuHolds(P,cl,A))}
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
/* Erzeugt ein Rätsel N×N (6 bis 10) in einer Schwierigkeit. Gleicher Startwert, gleiches Rätsel.
   opt: goal (Zielschlüssel), theme (Ort), funk (Funkschatten), fog (Nebel), weights (eigene Gewichtung, etwa 'knapp'), rules (Sonderregeln der Oberfläche),
   decks (zwei Decks), cap (zwei pro Zeile und Spalte), two (zwei Täter), crew (eigene Namensliste statt der ersten Crewmitglieder) */
function cosmodokuGenerate(N,diff,seed,opt){opt=opt||{};const X=!!(opt.decks||opt.cap||opt.two);N=Math.max(X?5:6,Math.min(10,N|0));const rng=mulberry32(seed>>>0),W=COSMODOKU_WEIGHTS[opt.weights||diff]||COSMODOKU_WEIGHTS.mittel;
  for(let a=0;a<200;a++){const L=X?cosmodokuFloorplanX(N,rng,opt.goal,{dk:opt.decks||1,cap:opt.cap||1,two:opt.two}):cosmodokuFloorplan(N,rng,opt.goal);if(!L)continue;
    if(opt.decks)L.def.decks=opt.decks;if(opt.cap){L.def.cap=opt.cap;L.def.noTouch=true}if(opt.two)L.def.two=true;if(opt.crew)L.def.crew=opt.crew.slice(0,L.def.crew.length);
    if(opt.goal&&opt.goal!=='sauerstoff')L.def.goal=opt.goal;if(opt.theme&&opt.theme!=='mars')L.def.theme=opt.theme;if(opt.funk)L.def.shade=cosmodokuShadeOf(N,L.hab,rng);
    const P=cosmodokuPrep(L.def),clues=cosmodokuPickClues(P,L.target,W,rng,!opt.fog);if(!clues)continue;
    if(opt.funk&&!clues.some(cl=>cl.k==='shade'||cl.k==='lit'))continue;
    if(opt.fog){const f=cosmodokuFogOrder(P,clues);if(!f)continue;L.def.fog=f}
    const def=Object.assign(L.def,{clues,seed:seed>>>0,diff});if(opt.rules)def.rules=opt.rules.slice();return def}
  return null}
/* Prüft, ob eine gesetzte Aufstellung (Name → Feld) die Lösung ist */
function cosmodokuSolved(def,placed){const C=cosmodokuCheck(def);return!!C.solution&&def.crew.every(id=>placed[id]===C.solution[id])}

/* ---------- Wertung ---------- */
/* Zielzeit in Sekunden: wächst mit Brettgröße, Zahl der Hinweise und Länge der Herleitung. Auf 5 Sekunden gerundet. */
/* ================= KI-Spieler: spielt wie ein Mensch =================
   Er liest die Hinweise einzeln, wendet sie nacheinander an, setzt eine Person, sobald für sie nur ein Feld bleibt,
   sucht Zeilen und Spalten ab, denkt erst spät in Paaren und probiert zuletzt aus. Jeder Schritt kostet Zeit,
   je schwerer der Gedanke, desto mehr. Mit kleiner Wahrscheinlichkeit verliest er einen Hinweis oder verrutscht beim Setzen.
   Merkt er den Widerspruch, prüft er, nimmt die falschen Figuren weg und denkt neu. Ergebnis: Zeit in Sekunden und was er dafür brauchte. */
const COSMODOKU_HUMAN={
  schnell:{think:.6,place:1.2,misread:.025,slip:.02},
  normal:{think:1,place:1.6,misread:.015,slip:.01},
  gruendlich:{think:1.6,place:2,misread:.006,slip:.004}};
function cosmodokuHuman(def,profile,seed){const pr=COSMODOKU_HUMAN[profile||'normal'],rng=mulberry32(seed==null?7:seed),P=cosmodokuPrep(def),K=P.crew.length,cap=P.cap,
    sol=cosmodokuCheck(def).solution,truth=P.crew.map(id=>sol[id]),m=P.clues.length,alone=new Array(K).fill(false);
  const st={time:0,steps:{lesen:0,direkt:0,linie:0,paar:0,probe:0},errors:0,checks:0};
  const add=(s,kind)=>{st.time+=s*pr.think;if(kind)st.steps[kind]++};
  let D=P.crew.map(()=>P.free.slice()),A=new Array(K).fill(-1);
  const vis=()=>def.fog?Math.min(m,def.fog+A.filter(v=>v>=0).length):m;
  const rowN=k=>A.filter(v=>v>=0&&P.rowKey[v]===k).length,colN=k=>A.filter(v=>v>=0&&P.colKey[v]===k).length;
  const bins=p=>P.clues.slice(0,vis()).filter(cl=>!COSMODOKU_UNARY[cl.k]&&cl.k!=='alone'&&(P.pidx[cl.a[0]]===p||P.pidx[cl.a[1]]===p));
  /* Was die Person p noch haben kann, wenn man die gesetzten Figuren ansieht */
  const eff=p=>A[p]>=0?[A[p]]:D[p].filter(v=>{if(A.includes(v))return false;if(rowN(P.rowKey[v])>=cap||colN(P.colKey[v])>=cap)return false;
    for(let q=0;q<K;q++){const w=A[q];if(w<0||q===p)continue;if(P.noTouch&&cosmodokuTouch(P,v,w))return false;if((alone[p]||alone[q])&&P.modOf[v]===P.modOf[w])return false}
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
  add(8);st.time=Math.round(st.time);st.done=A.every((v,p)=>v===truth[p]);return st}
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
  {id:'stille',name:'Funkstille',desc:'Prüfen und Tipp sind gesperrt. Erst die Beschuldigung zeigt, ob alles stimmt.'},
  {id:'ohnex',name:'Ohne Notizen',desc:'Kreuze lassen sich heute nicht setzen.'},
  {id:'knapp',name:'Knappe Meldung',desc:'Fast alle Hinweise handeln von zwei Personen.'},
  {id:'nebel',name:'Nebel',desc:'Zu Beginn ist nur ein Teil der Hinweise lesbar. Jede gesetzte Person entschlüsselt einen weiteren.'}];
const cosmodokuGoalOfDay=(date,salt)=>Object.keys(COSMODOKU_GOALS)[hashStr(salt+date)%4];
/* Fall des Tages: für alle gleich, Größe nach Wochentag */
function cosmodokuDaily(date){const[N,d]=COSMODOKU_DAYPLAN[cosmodokuWeekday(date)],def=cosmodokuGenerate(N,d,hashStr('cosmodoku-day-'+date),{goal:cosmodokuGoalOfDay(date,'g')});
  return Object.assign(def,{key:'day-'+date,mode:'day',date,title:'Fall des Tages'})}
/* Funkspruch: ein kleines Brett auf Zeit */
function cosmodokuFunk(date){return Object.assign(cosmodokuGenerate(6,'mittel',hashStr('cosmodoku-funk-'+date),{goal:'sender'}),{key:'funk-'+date,mode:'funk',date,title:'Funkspruch'})}
const cosmodokuSpecialOf=date=>COSMODOKU_SPECIAL[cosmodokuDayNo(date)%COSMODOKU_SPECIAL.length];
/* Sonderregel des Tages: 7×7 mittel mit der Regel des Tages */
function cosmodokuSpecial(date){const sp=cosmodokuSpecialOf(date),opt={goal:cosmodokuGoalOfDay(date,'r'),rules:[sp.id]};if(sp.id==='knapp')opt.weights='knapp';if(sp.id==='nebel')opt.fog=true;
  return Object.assign(cosmodokuGenerate(7,'mittel',hashStr('cosmodoku-rule-'+date),opt),{key:'rule-'+date,mode:'rule',date,title:'Sonderregel: '+sp.name})}
/* Serie: aktuelle Folge bis heute oder gestern und beste Folge aus einer Liste von Daten */
function cosmodokuStreak(dates,today){const set=new Set(dates),nos=[...set].map(cosmodokuDayNo).sort((a,b)=>a-b);let best=0,run=0,prev=null;
  for(const n of nos){run=prev!==null&&n===prev+1?run+1:1;best=Math.max(best,run);prev=n}
  const t=cosmodokuDayNo(today);let cur=0,s=set.has(today)?t:set.has(cosmodokuDateOf(t-1))?t-1:null;if(s!==null)while(set.has(cosmodokuDateOf(s-cur)))cur++;return{cur,best}}
/* Komplizen: Bei leichten Fällen verrät ein falsches Paar, wer nicht dabei war. Ab mittel muss das Paar auf einmal stimmen, sonst gibt es keinen Hinweis. */
const cosmodokuPairStrict=def=>!!def.two&&def.diff!=='leicht';
/* Text zum Teilen eines Ergebnisses, ohne Lösung: Datum, Größe, Zeit, Sterne und beim Fall des Tages der Stand des Sternbilds */
const COSMODOKU_WD=['So','Mo','Di','Mi','Do','Fr','Sa'];
function cosmodokuShareText(r){const d=r.date?new Date(r.date+'T12:00:00Z'):null,day=d?`${COSMODOKU_WD[d.getUTCDay()]} ${d.getUTCDate()}.${d.getUTCMonth()+1}.`:'',
    mm=Math.floor(r.time/60)+':'+String(r.time%60).padStart(2,'0'),size=`${r.N}×${r.N}${r.decks?' auf zwei Decks':''}`,
    stars=r.stars!=null?'★'.repeat(r.stars)+'☆'.repeat(3-r.stars):'',L=[];
  if(r.mode==='camp')L.push(`Cosmodoku · ${r.place} ${r.mi} · „${r.title}“`,`${stars} in ${mm}${r.comet?' · ☄ Kometenzeit':''}`);
  else if(r.mode==='funk')L.push(`Cosmodoku · Funkspruch ${day}`,`${size} entschlüsselt in ${mm}`);
  else{L.push(`Cosmodoku · ${r.mode==='rule'?'Sonderregel':'Fall des Tages'} ${day}`,`${size}${r.diff?' '+r.diff:''} · ${stars} in ${mm}${r.tips?'':' · ohne Tipp'}`);
    if(r.lit)L.push(`${r.skyName}: ${r.lit.map(x=>x?'●':'○').join('')}`);if(r.streak>1)L.push(`Serie: ${r.streak} Tage`)}
  if(r.url)L.push(r.url);return L.join('\n')}
/* Sternbilder der Woche: sieben Sterne, Linien zwischen ihnen und Texte. Lage stilisiert auf einer Fläche von 100 × 80, Norden oben, Osten links. Ein vierter Eintrag legt fest, wo der Name steht (siehe cosmodokuLabel).
   months: Monate, in denen das Sternbild bei uns am Abend gut zu sehen ist. see: So findest du es. myth: Sage. fact: Wissen.
   obj: ein Nebel oder Sternhaufen, der nach Vollendung als Nebelfleck erscheint. Quellen der Angaben: die deutschen Wikipedia-Artikel der Sternbilder. */
const COSMODOKU_SKY=[
  {id:'wagen',name:'Großer Wagen',months:[1,2,3,4,5,6,7,8,9,10,11,12],stars:[[8,46,'Alkaid'],[22,34,'Mizar','T'],[35,33,'Alioth','T'],[48,36,'Megrez','B'],[50,56,'Phekda','B'],[74,58,'Merak','B'],[74,32,'Dubhe','T']],lines:[[0,1],[1,2],[2,3],[3,6],[6,5],[5,4],[4,3]],
   see:'Der Wagen geht bei uns nie unter und steht in jeder klaren Nacht am Nordhimmel. Wer neben Mizar das schwache Sternchen Alkor erkennt, hat gute Augen.',
   myth:'Eine griechische Sage erzählt von der Nymphe Kallisto, die in eine Bärin verwandelt wurde. Zeus setzte sie später mit ihrem Sohn Arkas als Großen und Kleinen Bären an den Himmel.',
   fact:'Der Große Wagen ist kein eigenes Sternbild, seine sieben Sterne gehören zum Großen Bären. Verlängert man die hintere Kante von Merak über Dubhe etwa fünfmal, landet man beim Polarstern. Dubhe und Alkaid ziehen fast in die Gegenrichtung der anderen fünf Sterne, darum wird der Wagen in einigen Jahrtausenden merklich anders aussehen.'},
  {id:'kwagen',name:'Kleiner Wagen',months:[1,2,3,4,5,6,7,8,9,10,11,12],stars:[[10,18,'Polarstern'],[22,26,'Yildun'],[33,35,'Epsilon'],[44,44,'Zeta'],[50,62,'Eta'],[68,60,'Pherkad'],[64,42,'Kochab']],lines:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,3]],
   see:'Suche zuerst den Großen Wagen und verlängere seine hintere Kante. Der Stern, auf den du dann triffst, ist der Polarstern am Ende der Deichsel.',
   myth:'Der Kleine Bär ist nach der Sage Arkas, der Sohn der Kallisto. Mutter und Sohn kreisen seither gemeinsam um den Himmelspol.',
   fact:'Der Polarstern steht fast genau über dem Nordpol der Erde. Eine Linie von ihm hinunter zum Horizont zeigt ziemlich genau nach Norden. Weil die Erdachse langsam taumelt, wechselt der Polarstern im Lauf der Jahrtausende: Um 2800 vor Christus war es Thuban, im Jahr 4000 wird es Errai sein.'},
  {id:'kassiopeia',name:'Kassiopeia',months:[1,2,3,4,5,6,7,8,9,10,11,12],stars:[[10,26,'Epsilon'],[30,50,'Ruchbah'],[48,28,'Gamma'],[58,40,'Eta'],[66,54,'Schedir'],[86,30,'Caph'],[84,62,'Rho']],lines:[[0,1],[1,2],[2,4],[4,5]],
   see:'Kassiopeia steht auf der anderen Seite des Polarsterns, dem Großen Wagen gegenüber. Ihre fünf hellen Sterne bilden ein W oder ein M, die Spitze in der Mitte zeigt zum Polarstern.',
   myth:'Königin Kassiopeia hielt sich für schöner als die Meeresnymphen. Zur Strafe schickte Poseidon ein Ungeheuer, und erst der Held Perseus rettete ihre Tochter Andromeda.',
   fact:'1572 beobachtete Tycho Brahe in der Kassiopeia einen neuen, hellen Stern, eine Supernova. Gamma ändert seine Helligkeit unregelmäßig. Rho ist ein gelblicher Hyperriese mit etwa 740-fachem Sonnendurchmesser.'},
  {id:'orion',name:'Orion',months:[12,1,2,3],stars:[[30,14,'Beteigeuze'],[66,18,'Bellatrix'],[41,42,'Alnitak','L'],[49,40,'Alnilam','B'],[57,38,'Mintaka'],[36,68,'Saiph'],[68,66,'Rigel']],lines:[[0,1],[0,2],[1,4],[2,3],[3,4],[2,5],[4,6]],obj:[48,54,'Orionnebel'],
   see:'Orion steht an Winterabenden im Süden. Zuerst fallen die drei Gürtelsterne auf, die fast in einer Reihe stehen.',
   myth:'Orion war in der griechischen Sage ein riesiger Jäger. In einer Fassung schickte Hera einen Skorpion, der ihn tötete, und Zeus versetzte beide an den Himmel.',
   fact:'Unter dem Gürtel schimmert der Orionnebel, eine Gaswolke rund 1400 Lichtjahre entfernt, in der neue Sterne entstehen. Beteigeuze ist ein roter Überriese mit etwa 630-fachem Sonnendurchmesser und wird irgendwann als Supernova explodieren.'},
  {id:'stier',name:'Stier',months:[11,12,1,2,3],stars:[[46,50,'Aldebaran','B'],[20,10,'Elnath'],[18,46,'Tien Kuan'],[60,52,'Gamma','R'],[52,40,'Delta'],[44,30,'Epsilon'],[84,18,'Plejaden']],lines:[[3,4],[4,5],[5,1],[3,0],[0,2]],
   see:'Folge den Gürtelsternen des Orion nach rechts oben. Du triffst auf den rötlichen Aldebaran und etwas weiter auf das kleine Sternenknäuel der Plejaden.',
   myth:'Zeus verwandelte sich in einen Stier, um die Königstochter Europa zu entführen, und trug sie über das Meer bis nach Kreta.',
   fact:'Aldebaran ist ein Roter Riese, etwa 65 Lichtjahre entfernt. Er steht nur zufällig vor dem Sternhaufen der Hyaden, der rund 150 Lichtjahre weit weg ist. Die Plejaden heißen auch Siebengestirn. Im Stier liegt außerdem der Krebsnebel, der Rest einer Sternexplosion aus dem Jahr 1054.'},
  {id:'zwillinge',name:'Zwillinge',months:[12,1,2,3,4],stars:[[12,12,'Castor'],[46,22,'Mebsuta'],[76,30,'Tejat'],[22,30,'Pollux'],[44,44,'Wasat'],[58,52,'Mekbuda'],[72,64,'Alhena']],lines:[[0,1],[1,2],[0,3],[3,4],[4,5],[5,6]],
   see:'Links oberhalb des Orion stehen zwei helle Sterne nah beieinander. Das sind Castor und Pollux, die Köpfe der Zwillinge.',
   myth:'Kastor war sterblich, sein Zwillingsbruder Polydeukes unsterblich. Als Kastor starb, teilte Polydeukes seine Unsterblichkeit mit ihm, und seitdem wechseln die beiden zwischen Unterwelt und Olymp.',
   fact:'Pollux ist ein orangefarbener Riesenstern, etwa 34 Lichtjahre entfernt. Castor sieht aus wie ein einzelner Stern, besteht aber aus sechs Sonnen. 1930 wurde in den Zwillingen der Zwergplanet Pluto entdeckt.'},
  {id:'hund',name:'Großer Hund',months:[1,2,3],stars:[[44,20,'Sirius'],[32,8,'Gamma'],[66,24,'Murzim'],[36,50,'Wezen'],[48,66,'Adhara'],[14,62,'Aludra'],[64,74,'Furud']],lines:[[0,1],[0,2],[0,3],[3,4],[3,5],[4,6]],obj:[46,34,'M41'],
   see:'Verlängere die Gürtelsterne des Orion nach links unten. So kommst du zu Sirius, dem hellsten Stern am ganzen Nachthimmel. Der Große Hund steht bei uns tief über dem Südhorizont.',
   myth:'Die Griechen sahen in ihm einen schnellen Jagdhund, der dem Jäger Orion folgt. Die alten Ägypter verbanden das Sternbild mit der Göttin Isis.',
   fact:'Sirius ist nur 8,7 Lichtjahre entfernt. Ein kleiner Weißer Zwerg umkreist ihn in 50 Jahren einmal. In Ägypten kündigte sein Aufgang am Morgen die Nilschwemme an, und die Hundstage im Sommer sind nach ihm benannt.'},
  {id:'loewe',name:'Löwe',months:[3,4,5],stars:[[66,60,'Regulus'],[58,30,'Algieba','L'],[62,14,'Zeta','L'],[78,10,'Rasalas','R'],[86,24,'Algenubi','B'],[32,34,'Delta','T'],[8,50,'Denebola']],lines:[[0,1],[1,2],[2,3],[3,4],[1,5],[5,6],[6,0]],
   see:'Im Frühling steht der Löwe abends hoch im Süden. Sein Kopf ist eine Sichel aus Sternen, unten an der Sichel leuchtet Regulus.',
   myth:'Herakles musste den Nemeischen Löwen besiegen, dessen Fell keine Waffe durchdrang. Er bezwang ihn mit bloßen Händen und trug das Fell danach als Mantel.',
   fact:'Regulus steht fast genau auf der Bahn, auf der Sonne, Mond und Planeten über den Himmel ziehen. Deshalb schiebt sich der Mond regelmäßig vor ihn. Regulus ist etwa 78 Lichtjahre entfernt und besteht aus drei Sternen.'},
  {id:'leier',name:'Leier',months:[6,7,8,9,10],stars:[[34,14,'Wega','L'],[50,8,'Epsilon'],[46,26,'Zeta'],[62,40,'Delta'],[60,72,'Gamma','R'],[38,60,'Sheliak'],[80,20,'Eta']],lines:[[0,1],[0,2],[1,2],[2,3],[3,4],[4,5],[5,2]],obj:[48,66,'Ringnebel','B'],
   see:'Im Sommer steht Wega abends fast über deinem Kopf. Daneben bilden vier schwächere Sterne ein kleines Parallelogramm, die Saiten der Leier.',
   myth:'Mit dieser Leier spielte der Sänger Orpheus so schön, dass er den Herrscher der Unterwelt erweichte. Nach seinem Tod kam das Instrument an den Himmel.',
   fact:'Wega ist etwa 25 Lichtjahre entfernt und war 1850 der erste Stern, von dem es ein Foto gab. Epsilon ist ein doppelter Doppelstern. Zwischen Sheliak und Gamma liegt der Ringnebel, die leuchtende Hülle eines sterbenden Sterns.'},
  {id:'schwan',name:'Schwan',months:[7,8,9,10],stars:[[18,14,'Deneb'],[40,36,'Sadr'],[58,52,'Eta'],[80,70,'Albireo'],[58,18,'Delta'],[24,56,'Gienah'],[12,72,'Zeta']],lines:[[0,1],[1,2],[2,3],[4,1],[1,5],[5,6]],
   see:'Deneb bildet zusammen mit Wega und Altair das Sommerdreieck. Von Deneb aus fliegt der Schwan mit langem Hals die Milchstraße entlang, darum heißt er auch Kreuz des Nordens.',
   myth:'Eine Sage erzählt von Kyknos, der um seinen Freund Phaethon trauerte und als Schwan an den Himmel kam. Andere sehen in ihm Zeus, der sich in einen Schwan verwandelt hatte.',
   fact:'Albireo am Kopf des Schwans zeigt im Fernrohr einen orangen und einen blauen Stern. Beim schwachen Stern 61 Cygni gelang Friedrich Wilhelm Bessel 1838 die erste genaue Entfernungsmessung zu einem Stern. Das Weltraumteleskop Kepler fand im Schwan viele Planeten um fremde Sterne.'},
  {id:'skorpion',name:'Skorpion',months:[6,7],stars:[[86,14,'Akrab'],[84,32,'Delta','B'],[64,34,'Antares','B'],[50,46,'Epsilon','L'],[40,68,'Zeta','R'],[22,72,'Theta','L'],[14,56,'Shaula']],lines:[[0,2],[1,2],[2,3],[3,4],[4,5],[5,6]],
   see:'Im Sommer kriecht der Skorpion bei uns knapp über den Südhorizont. Sein rötliches Herz ist Antares, den Schwanz sieht man von Deutschland aus oft nur teilweise.',
   myth:'Nach der Sage tötete ein Skorpion den Jäger Orion. Beide stehen am Himmel so weit auseinander, dass Orion untergeht, wenn der Skorpion aufgeht.',
   fact:'Antares ist ein Überriese mit etwa 700-fachem Sonnendurchmesser. Stünde er anstelle der Sonne, reichte er über die Marsbahn hinaus. Sein Name bedeutet ungefähr Gegenmars, weil er ähnlich rot leuchtet wie der Planet.'},
  {id:'pegasus',name:'Pegasus',months:[9,10,11],stars:[[22,20,'Sirrah'],[58,16,'Scheat'],[58,46,'Markab','R'],[24,50,'Algenib'],[70,60,'Zeta','B'],[84,62,'Theta','T'],[94,46,'Enif']],lines:[[0,1],[1,2],[2,3],[3,0],[2,4],[4,5],[5,6]],
   see:'Im Herbst steht abends hoch im Süden ein großes Viereck aus vier Sternen, das Herbstviereck. Es ist der Körper des geflügelten Pferdes.',
   myth:'Das geflügelte Pferd Pegasos entsprang der Medusa, als Perseus sie besiegt hatte. Heute trägt es nach der Sage die Blitze des Zeus.',
   fact:'Die vierte Ecke des Vierecks, Sirrah, gehört offiziell schon zur Andromeda. Beim Stern 51 Pegasi wurde 1995 zum ersten Mal ein Planet um einen sonnenähnlichen Stern entdeckt. Er hat etwa die halbe Masse des Jupiter.'}];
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
  ['Einstieg',[['first','Erster Fall','Einen Fall lösen',s=>[s.solved,1]],['clean1','Saubere Arbeit','Einen Fall ohne Tipp und ohne Fehlverdacht lösen',s=>[s.clean,1]],['big','Volle Besatzung','Ein 10×10 lösen',s=>[s.big,1]],
    ['solved25','Im Dienst','25 Fälle lösen',s=>[s.solved,25]],['solved100','Legende der Basis','100 Fälle lösen',s=>[s.solved,100]],['clean10','Keine Spuren verwischt','10 Fälle ohne Tipp und ohne Fehlverdacht',s=>[s.clean,10]]]],
  ['Tagesdienst',[['day1','Erster Dienst','Einen Fall des Tages lösen',s=>[s.days.length,1]],['streak3','Drei Schichten','An 3 Tagen in Folge den Fall des Tages lösen',s=>[s.streakBest,3]],
    ['streak7','Eine Woche Dienst','An 7 Tagen in Folge den Fall des Tages lösen',s=>[s.streakBest,7]],['days30','Stammcrew','An 30 verschiedenen Tagen den Fall des Tages lösen',s=>[s.days.length,30]],
    ['funk60','Kurzer Draht','Den Funkspruch in höchstens 60 Sekunden lösen',s=>[s.funkBest&&s.funkBest<=60?1:0,1]],['specials','Für jede Lage gerüstet','Jede Sonderregel einmal schaffen',s=>[s.specials.length,COSMODOKU_SPECIAL.length]],
    ['alltoday','Voller Dienstplan','Alle drei Tagesaufgaben an einem Tag',s=>[s.allToday,1]]]],
  ['Kampagne',[['mars','Staub abgeschüttelt','Den Mars abschließen',s=>[s.places.includes('mars')?1:0,1]],['mond','Im Schatten des Kraters','Den Mond abschließen',s=>[s.places.includes('mond')?1:0,1]],
    ['orbit','Zwei Decks, ein Blick','Den Erdorbit abschließen',s=>[s.places.includes('orbit')?1:0,1]],['guertel','Komplizen gestellt','Den Asteroidengürtel abschließen',s=>[s.places.includes('guertel')?1:0,1]],
    ['europa','Durch den Eisnebel','Europa abschließen',s=>[s.places.includes('europa')?1:0,1]],['saturn','Ankunft am Ring','Den Saturn abschließen',s=>[s.places.includes('saturn')?1:0,1]],
    ['stars20','Sternenstaub','20 Sterne in der Kampagne',s=>[s.campStars,20]],['perfect','Makellose Mission','Einen Ort mit allen 18 Sternen',s=>[s.perfectPlace,1]],['comet1','Kometenschweif','Einen Auftrag in Kometenzeit lösen',s=>[s.comets||0,1]],['comet12','Kometenjäger','Zwölf Aufträge in Kometenzeit lösen',s=>[s.comets||0,12]]]],
  ['Sternkarte',[['sky1','Erstes Sternbild','Ein Sternbild der Woche vollenden',s=>[s.skies,1]],['sky3','Kleine Himmelskunde','Drei Sternbilder vollenden',s=>[s.skies,3]],['sky6','Halber Himmel','Sechs verschiedene Sternbilder vollenden',s=>[s.skyKinds||0,6]],['skyall','Sternkundig','Alle zwölf Sternbilder vollenden',s=>[s.skyKinds||0,12]]]]];
const COSMODOKU_ACH_ALL=COSMODOKU_ACH.flatMap(g=>g[1]);
/* Neu erreichte Erfolge: Liste der Kennungen, die s erfüllt und got noch nicht enthält */
const cosmodokuAchNew=(s,got)=>COSMODOKU_ACH_ALL.filter(([id,,,fn])=>!got[id]&&(([a,b])=>a>=b)(fn(s))).map(a=>a[0]);

if(typeof module!=='undefined')module.exports={cosmodokuShareText,COSMODOKU_TUT,cosmodokuEstimate,COSMODOKU_HUMAN,cosmodokuHuman,cosmodokuHumanStats,COSMODOKU_UNARY,COSMODOKU_DECKS,cosmodokuTouch,cosmodokuCompat,COSMODOKU_MODS,COSMODOKU_OBJS,COSMODOKU_GOALS,COSMODOKU_THEMES,COSMODOKU_CREW,COSMODOKU_DIFFS,COSMODOKU_FALL1,COSMODOKU_WEIGHTS,COSMODOKU_DAYPLAN,COSMODOKU_SPECIAL,COSMODOKU_SKY,COSMODOKU_ACH,COSMODOKU_ACH_ALL,
  cosmodokuGoal,cosmodokuTheme,cosmodokuPrep,cosmodokuHolds,cosmodokuLogic,cosmodokuCount,cosmodokuFogOk,cosmodokuCheck,cosmodokuClueText,cosmodokuGenerate,cosmodokuSolved,cosmodokuPar,cosmodokuStars,
  cosmodokuPairStrict,cosmodokuDayNo,cosmodokuDateOf,cosmodokuWeekday,cosmodokuWeekStart,cosmodokuDaily,cosmodokuFunk,cosmodokuSpecialOf,cosmodokuSpecial,cosmodokuStreak,cosmodokuSkyOf,
  cosmodokuPlaceSolved,cosmodokuPlaceOpen,cosmodokuMissionOpen,cosmodokuCampStars,cosmodokuAchNew};
