/* ================= Cosmodoku: Spielregeln, Generator, Löser, Tagesdienst und Wertung =================
   Diese Datei kennt keinen Browser. Alles, was über Lösung, Eindeutigkeit, Schwierigkeit, Sterne und Erfolge entscheidet, steht hier und wird in tests/unit/cosmodoku-*.test.js geprüft.
   Das Rätsel: Ein N×N-Grundriss einer Basis mit Modulen, Objekten und Außenfeldern. N Crewmitglieder stehen so, dass in jeder Zeile und jeder Spalte genau eine Person steht.
   Niemand steht draußen oder auf einem sperrenden Objekt. Hinweise legen die Aufstellung eindeutig fest. Wer allein im Zielmodul beim Zielobjekt stand, war es.
   Felder sind Zahlen i = Zeile*N + Spalte. Ein Rätsel ist ein schlichtes Objekt, das sich als JSON speichern lässt:
   {N, map:[N Zeichenketten, '#' heißt draußen], mods:{Buchstabe:Modultyp}, obj:{"z,s":Objekttyp}, crew:[Namen], clues:[{k,a,t?}], culpritMod:Buchstabe,
    goal?:Zielschlüssel, theme?:Ort, shade?:[Felder im Funkschatten], fog?:Zahl der anfangs lesbaren Hinweise, rules?:[Sonderregeln]} */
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
  sauerstoff:{obj:'sauerstoff',mod:'werkstatt',ask:'Wer war allein bei der O₂-Anlage?',rule:'Wer zur Tatzeit allein mit der Sauerstoffanlage in der Werkstatt war, hat sie sabotiert.',accuse:'Wer war allein mit der Sauerstoffanlage in der Werkstatt?',did:'hat das Ventil der Sauerstoffanlage gelockert'},
  vorrat:{obj:'vorrat',mod:'lager',ask:'Wer war allein beim Notvorrat?',rule:'Wer zur Tatzeit allein mit dem Notvorrat im Lager war, hat sich daran bedient.',accuse:'Wer war allein mit dem Notvorrat im Lager?',did:'hat sich am Notvorrat bedient'},
  sender:{obj:'sender',mod:'funkraum',ask:'Wer war allein am Hauptsender?',rule:'Wer zur Tatzeit allein mit dem Hauptsender im Funkraum war, hat ihn verstellt.',accuse:'Wer war allein mit dem Hauptsender im Funkraum?',did:'hat den Hauptsender verstellt'},
  probe:{obj:'probe',mod:'labor',ask:'Wer war allein am Probenschrank?',rule:'Wer zur Tatzeit allein mit dem Probenschrank im Labor war, hat die Probe vertauscht.',accuse:'Wer war allein mit dem Probenschrank im Labor?',did:'hat die Gesteinsproben vertauscht'}};
/* Orte: Farbe der Außenfelder, ihr Name und die Regel dazu */
const COSMODOKU_THEMES={
  mars:{out:'#c8673f',outName:'Marsoberfläche',outRule:'Staubsturm: Während des Sturms war niemand draußen. Die rostroten Felder bleiben leer.',outToast:'Draußen tobt der Staubsturm. Dort war niemand.'},
  mond:{out:'#7d8090',outName:'Mondoberfläche',outRule:'Vakuum: Ohne Anzug war niemand draußen. Die grauen Felder bleiben leer.',outToast:'Draußen ist Vakuum. Dort war niemand.'}};
const COSMODOKU_CREW=[
  {id:'Vega',role:'Geologin',col:'#7b6cf6'},{id:'Orion',role:'Botaniker',col:'#3fa57a'},{id:'Lyra',role:'Astrobiologin',col:'#e3a33a'},
  {id:'Atlas',role:'Kommandant',col:'#d9534f'},{id:'Nova',role:'Ärztin',col:'#3b8ed0'},{id:'Kepler',role:'Pilot',col:'#b061c7'},
  {id:'Juno',role:'Funkerin',col:'#e0679a'},{id:'Sirius',role:'Ingenieur',col:'#5b6d92'},{id:'Ida',role:'Meteorologin',col:'#2fa3a3'},{id:'Rigel',role:'Navigator',col:'#a3843f'}];
const COSMODOKU_DIFFS=['leicht','mittel','knifflig'];
const COSMODOKU_UNARY={in:1,notin:1,on:1,next:1,shade:1,lit:1};

/* Der handgebaute erste Fall. Hinweise mit eigenem Text t nutzen {Name} als Platzhalter. */
const COSMODOKU_FALL1={id:'fall1',title:'Stille in der Ares-Basis',N:6,
  map:['QQKKKK','QQKKK#','GGSSLL','GGSSLL','#GWWLL','##WWW#'],
  mods:{Q:'quartiere',K:'kommando',G:'gewaechshaus',S:'schleuse',L:'labor',W:'werkstatt'},
  obj:{'0,1':'spind','0,3':'konsole','0,0':'koje','1,0':'koje','1,3':'sitz','2,0':'beet','3,1':'beet','2,5':'mikroskop','3,5':'fenster','2,2':'anzug','4,3':'werkbank','5,3':'sauerstoff'},
  crew:['Vega','Orion','Lyra','Atlas','Nova','Kepler'],culpritMod:'W',
  clues:[{k:'next',a:['Nova','spind'],t:'{Nova} stand direkt neben dem Spind.'},{k:'in',a:['Orion','G']},{k:'north',a:['Kepler','Nova']},
    {k:'in',a:['Vega','S'],t:'{Vega} kam gerade von draußen und war noch in der Schleuse.'},{k:'north',a:['Lyra','Atlas']},{k:'diff',a:['Lyra','Atlas']},{k:'west',a:['Lyra','Kepler']}],
  story:'Sol 214, kurz nach drei Uhr Bordzeit. Ein Staubsturm hat die Ares-Basis eingehüllt, als plötzlich der Alarm losgeht. Jemand hat das Ventil der Sauerstoffanlage in der Werkstatt gelockert. Die Reserve reicht für zwei Tage, also bleibt genug Zeit für eine Ermittlung. Die Bewegungssensoren haben gespeichert, wo die Crew im Moment der Sabotage stand. Nur die Namen sind im Rauschen des Sturms verloren gegangen.',
  epilog:'Atlas setzt sich auf die Werkbank und seufzt. „Bei einem Sauerstoffalarm schaltet die Basis automatisch den Notfunkkanal zur Erde frei. Meine Tochter hatte heute Geburtstag, und der reguläre Funk ist seit dem Sturm tot.“ Die Crew repariert das Ventil gemeinsam. Und dann singen sechs Menschen auf dem Mars ein etwas schiefes Geburtstagslied in ein knisterndes Mikrofon.'};

/* Ziel und Ort eines Rätsels, mit den Vorgaben für ältere Spielstände */
const cosmodokuGoal=def=>COSMODOKU_GOALS[def.goal||'sauerstoff'];
const cosmodokuTheme=def=>COSMODOKU_THEMES[def.theme||'mars'];

/* Ergänzt ein Rätsel um Nachschlagetabellen. Das Ergebnis ist ein neues Objekt, das Original bleibt speicherbar. */
function cosmodokuPrep(def){const P=JSON.parse(JSON.stringify(def)),N=P.N;P.modOf=[];P.walk=[];P.objAt=[];P.free=[];P.nb=[];P.shadeOf=new Array(N*N).fill(false);for(const i of P.shade||[])P.shadeOf[i]=true;
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const i=r*N+c,m=P.map[r][c],o=P.obj[r+','+c]||null;P.modOf[i]=m;P.objAt[i]=o;P.walk[i]=m!=='#'&&!(o&&COSMODOKU_OBJS[o].block);if(P.walk[i])P.free.push(i)}
  for(let i=0;i<N*N;i++){const r=Math.floor(i/N),c=i%N,l=[];if(r>0)l.push(i-N);if(r<N-1)l.push(i+N);if(c>0)l.push(i-1);if(c<N-1)l.push(i+1);P.nb.push(l)}
  P.pidx={};P.crew.forEach((id,k)=>P.pidx[id]=k);return P}
/* Hinweis über eine Person, geprüft an ihrem Feld v */
function cosmodokuUnary(P,cl,v){switch(cl.k){case'in':return P.modOf[v]===cl.a[1];case'notin':return P.modOf[v]!==cl.a[1];case'on':return P.objAt[v]===cl.a[1];case'next':return P.nb[v].some(n=>P.objAt[n]===cl.a[1]);
  case'shade':return P.shadeOf[v];case'lit':return!P.shadeOf[v]}return false}
/* Hinweis über zwei Personen an den Feldern v (erste) und w (zweite) */
function cosmodokuBinary(P,cl,v,w){const N=P.N;switch(cl.k){case'same':return P.modOf[v]===P.modOf[w];case'diff':return P.modOf[v]!==P.modOf[w];
  case'north':return Math.floor(v/N)<Math.floor(w/N);case'west':return v%N<w%N;case'diag':return Math.abs(Math.floor(v/N)-Math.floor(w/N))===1&&Math.abs(v%N-w%N)===1}return false}
/* Hinweis an einer vollständigen Aufstellung A (Feld je Person in Reihenfolge der Crew) */
function cosmodokuHolds(P,cl,A){const p=P.pidx[cl.a[0]];if(COSMODOKU_UNARY[cl.k])return cosmodokuUnary(P,cl,A[p]);
  if(cl.k==='alone'){const m=P.modOf[A[p]];return A.filter(x=>P.modOf[x]===m).length===1}return cosmodokuBinary(P,cl,A[p],A[P.pidx[cl.a[1]]])}

/* Logikprüfung ohne Raten: Paarweise Verträglichkeit (Zeile, Spalte, Hinweise) und „nur eine Person kann in diese Zeile oder Spalte“.
   Liefert solved, die Restmengen D je Person, die Zahl der Runden, die Zahl der festen Personen und die Reihenfolge, in der Personen feststanden. */
function cosmodokuLogic(P,clues){const N=P.N,K=P.crew.length,D=[],bin=[],alone=new Array(K).fill(false);
  for(let p=0;p<K;p++){D.push(P.free.slice());bin.push([]);for(let q=0;q<K;q++)bin[p].push([])}
  for(const cl of clues){const p=P.pidx[cl.a[0]];if(COSMODOKU_UNARY[cl.k])D[p]=D[p].filter(v=>cosmodokuUnary(P,cl,v));else if(cl.k==='alone')alone[p]=true;
    else{const q=P.pidx[cl.a[1]];bin[p][q].push([cl,0]);bin[q][p].push([cl,1])}}
  const ok=(p,v,q,w)=>{if(Math.floor(v/N)===Math.floor(w/N)||v%N===w%N)return false;if((alone[p]||alone[q])&&P.modOf[v]===P.modOf[w])return false;
    for(const[cl,rev]of bin[p][q])if(!(rev?cosmodokuBinary(P,cl,w,v):cosmodokuBinary(P,cl,v,w)))return false;return true};
  const order=[],fixed=new Array(K).fill(false);let rounds=0,changed=true;
  while(changed&&rounds<200){changed=false;rounds++;
    for(let p=0;p<K;p++)for(let q=0;q<K;q++){if(p===q)continue;const Dq=D[q],keep=D[p].filter(v=>Dq.some(w=>ok(p,v,q,w)));if(keep.length!==D[p].length){D[p]=keep;changed=true;if(!keep.length)return{solved:false,dead:true,D,rounds,order,fixed:order.length}}}
    for(let line=0;line<N;line++)for(const ax of[0,1]){const at=v=>(ax?v%N:Math.floor(v/N))===line;let who=-1,cnt=0;for(let p=0;p<K;p++)if(D[p].some(at)){who=p;cnt++}
      if(cnt===1){const keep=D[who].filter(at);if(keep.length!==D[who].length){D[who]=keep;changed=true}}}
    for(let p=0;p<K;p++)if(D[p].length===1&&!fixed[p]){fixed[p]=true;order.push(p)}}
  return{solved:D.every(d=>d.length===1),D,rounds,order,fixed:order.length}}

/* Vollständige Suche mit Zurücksetzen: zählt Lösungen bis limit. Unabhängige Gegenprobe zur Logikprüfung. */
function cosmodokuCount(P,clues,limit){limit=limit||2;const N=P.N,K=P.crew.length,D=[];for(let p=0;p<K;p++)D.push(P.free.slice());
  for(const cl of clues)if(COSMODOKU_UNARY[cl.k]){const p=P.pidx[cl.a[0]];D[p]=D[p].filter(v=>cosmodokuUnary(P,cl,v))}
  const rest=clues.filter(cl=>!COSMODOKU_UNARY[cl.k]),A=new Array(K).fill(-1),rowU=new Array(N).fill(false),colU=new Array(N).fill(false),sols=[];let nodes=0;
  const fine=()=>{for(const cl of rest){const p=P.pidx[cl.a[0]];if(A[p]<0)continue;
      if(cl.k==='alone'){const m=P.modOf[A[p]];for(let q=0;q<K;q++)if(q!==p&&A[q]>=0&&P.modOf[A[q]]===m)return false;continue}
      const q=P.pidx[cl.a[1]];if(A[q]>=0&&!cosmodokuBinary(P,cl,A[p],A[q]))return false}return true};
  (function rec(depth){if(sols.length>=limit)return;if(depth===K){sols.push(A.slice());return}
    let best=-1,bn=1e9;for(let p=0;p<K;p++)if(A[p]<0){let n=0;for(const v of D[p])if(!rowU[Math.floor(v/N)]&&!colU[v%N])n++;if(n<bn){bn=n;best=p}}if(!bn)return;
    for(const v of D[best]){const r=Math.floor(v/N),c=v%N;if(rowU[r]||colU[c])continue;nodes++;A[best]=v;rowU[r]=colU[c]=true;if(fine())rec(depth+1);A[best]=-1;rowU[r]=colU[c]=false;if(sols.length>=limit)return}})(0);
  return{count:sols.length,nodes,sols}}

/* Nebel: Mit den ersten fog Hinweisen plus einem weiteren je gesetzter Person muss immer mindestens eine weitere Person ohne Raten feststehen.
   Liefert true, wenn die Reihenfolge der Hinweise das garantiert. */
function cosmodokuFogOk(P,clues,fog){const m=clues.length;if(fog<1||fog>m)return false;for(let k=0;fog+k<=m;k++){const L=cosmodokuLogic(P,clues.slice(0,fog+k));if(L.dead||L.fixed<Math.min(k+1,P.crew.length))return false;if(fog+k===m&&!L.solved)return false}return true}

/* Prüft ein Rätsel vollständig: eindeutig, ohne Raten lösbar, Täter eindeutig, Nebel tragfähig. solution ist das Feld je Name. */
function cosmodokuCheck(def){const P=cosmodokuPrep(def),C=cosmodokuCount(P,P.clues,2),L=cosmodokuLogic(P,P.clues);let solution=null,culprit=null;
  if(C.count===1){solution={};P.crew.forEach((id,k)=>solution[id]=C.sols[0][k]);const inMod=P.crew.filter(id=>P.modOf[solution[id]]===P.culpritMod);if(inMod.length===1)culprit=inMod[0]}
  return{unique:C.count===1,logical:L.solved,rounds:L.rounds,nodes:C.nodes,order:L.order.map(k=>P.crew[k]),solution,culprit,fogOk:def.fog?cosmodokuFogOk(P,P.clues,def.fog):true}}

/* Hinweistext. nm formatiert einen Namen, zum Beispiel farbig. */
function cosmodokuClueText(P,cl,nm){nm=nm||(x=>x);if(cl.t)return cl.t.replace(/\{(\w+)\}/g,(_,x)=>nm(x));const[p,q]=cl.a,M=x=>COSMODOKU_MODS[P.mods[x]];
  switch(cl.k){case'in':return`${nm(p)} war ${M(q).in}.`;case'notin':return`${nm(p)} war nicht ${M(q).in}.`;case'on':return`${nm(p)} ${COSMODOKU_OBJS[q].on}.`;
    case'next':return`${nm(p)} stand direkt neben ${COSMODOKU_OBJS[q].next}.`;case'same':return`${nm(p)} und ${nm(q)} waren im selben Modul.`;case'diff':return`${nm(p)} und ${nm(q)} waren in verschiedenen Modulen.`;
    case'north':return`${nm(p)} war weiter nördlich als ${nm(q)}.`;case'west':return`${nm(p)} war weiter westlich als ${nm(q)}.`;case'diag':return`${nm(p)} stand schräg neben ${nm(q)}.`;case'alone':return`${nm(p)} war allein in einem Modul.`;
    case'shade':return`${nm(p)} war im Funkschatten.`;case'lit':return`${nm(p)} hatte Funkkontakt.`}return''}

/* ---------- Generator ---------- */
const COSMODOKU_WEIGHTS={leicht:{in:4,notin:1,on:3,next:3,same:1,diff:.5,north:1,west:1,diag:.5,alone:.5,shade:3,lit:2},
  mittel:{in:2,notin:1.5,on:2,next:2.5,same:1.5,diff:1,north:2,west:2,diag:1,alone:1,shade:3,lit:2},
  knifflig:{in:.7,notin:2,on:1,next:2,same:2,diff:2,north:3,west:3,diag:2,alone:1.5,shade:2.5,lit:2},
  knapp:{in:.15,notin:.4,on:.3,next:.6,same:2.5,diff:2,north:3,west:3,diag:2.5,alone:1,shade:1,lit:1}};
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
/* Alle Hinweise, die für die versteckte Lösung stimmen. Zielmodul und Zielobjekt werden nie direkt verraten. */
function cosmodokuCandidates(P,A){const K=P.crew.length,out=[],gob=COSMODOKU_GOALS[P.goal||'sauerstoff'].obj,types=[...new Set(Object.values(P.obj))].filter(o=>o!==gob),feats=types.filter(o=>!COSMODOKU_OBJS[o].block);
  for(let p=0;p<K;p++){const id=P.crew[p];for(const m of Object.keys(P.mods)){if(m===P.culpritMod)continue;out.push({k:'in',a:[id,m]},{k:'notin',a:[id,m]})}
    for(const f of feats)out.push({k:'on',a:[id,f]});for(const o of types)out.push({k:'next',a:[id,o]});out.push({k:'alone',a:[id]});if(P.shade)out.push({k:'shade',a:[id]},{k:'lit',a:[id]});
    for(let q=0;q<K;q++){if(q===p)continue;const jd=P.crew[q];out.push({k:'north',a:[id,jd]},{k:'west',a:[id,jd]});if(p<q)for(const k of['same','diff','diag'])out.push({k,a:[id,jd]})}}
  return out.filter(cl=>cosmodokuHolds(P,cl,A))}
/* Wählt Hinweise, bis die Logikprüfung die Aufstellung ohne Raten findet, und streicht danach überflüssige */
function cosmodokuPickClues(P,A,W,rng,sort){const N=P.N,cands=cosmodokuCandidates(P,A),clues=[];
  for(let it=0;it<60;it++){const L=cosmodokuLogic(P,clues);if(L.solved)break;const D=L.D;let best=null,bs=-1;
    for(const cl of cosmodokuShuffle(rng,cands.slice()).slice(0,70)){if(clues.includes(cl))continue;const p=P.pidx[cl.a[0]];let elim=0,tot=D[p].length;
      if(COSMODOKU_UNARY[cl.k])elim=D[p].filter(v=>!cosmodokuUnary(P,cl,v)).length;else if(cl.k==='alone')elim=.3*D[p].length;
      else{const q=P.pidx[cl.a[1]],dp=D[p],dq=D[q],fit=(v,w)=>Math.floor(v/N)!==Math.floor(w/N)&&v%N!==w%N&&cosmodokuBinary(P,cl,v,w);tot+=dq.length;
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
   opt: goal (Zielschlüssel), theme (Ort), funk (Funkschatten), fog (Nebel), weights (eigene Gewichtung, etwa 'knapp'), rules (Sonderregeln der Oberfläche) */
function cosmodokuGenerate(N,diff,seed,opt){N=Math.max(6,Math.min(10,N|0));opt=opt||{};const rng=mulberry32(seed>>>0),W=COSMODOKU_WEIGHTS[opt.weights||diff]||COSMODOKU_WEIGHTS.mittel;
  for(let a=0;a<200;a++){const L=cosmodokuFloorplan(N,rng,opt.goal);if(!L)continue;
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
function cosmodokuPar(def){const L=cosmodokuLogic(cosmodokuPrep(def),def.clues);return Math.round((30+def.clues.length*15+def.N*def.N*1.2+L.rounds*10)/5)*5}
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
/* Sternbilder der Woche: sieben Sterne, Linien zwischen ihnen und ein kurzer Text. Lage stilisiert auf einer Fläche von 100 × 80. */
const COSMODOKU_SKY=[
  {id:'wagen',name:'Großer Wagen',stars:[[8,46,'Alkaid'],[22,34,'Mizar'],[35,33,'Alioth'],[48,36,'Megrez'],[50,56,'Phecda'],[74,58,'Merak'],[74,32,'Dubhe']],lines:[[0,1],[1,2],[2,3],[3,6],[6,5],[5,4],[4,3]],
   fact:'Der Große Wagen ist kein eigenes Sternbild. Seine sieben Sterne gehören zum Großen Bären. Verlängert man die hintere Kante des Wagenkastens von Merak über Dubhe etwa fünfmal, landet man beim Polarstern.'},
  {id:'kwagen',name:'Kleiner Wagen',stars:[[10,18,'Polarstern'],[22,26,'Yildun'],[33,35,'Epsilon'],[44,44,'Zeta'],[50,62,'Eta'],[68,60,'Pherkad'],[64,42,'Kochab']],lines:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,3]],
   fact:'Am Ende der Deichsel des Kleinen Wagens steht der Polarstern. Er steht fast genau über dem Nordpol der Erde und scheint deshalb die ganze Nacht an derselben Stelle zu bleiben.'},
  {id:'orion',name:'Orion',stars:[[30,14,'Beteigeuze'],[66,18,'Bellatrix'],[41,42,'Alnitak'],[49,40,'Alnilam'],[57,38,'Mintaka'],[36,68,'Saiph'],[68,66,'Rigel']],lines:[[0,1],[0,2],[1,4],[2,3],[3,4],[2,5],[4,6]],
   fact:'Orion ist bei uns vor allem an Winterabenden zu sehen. Die drei Gürtelsterne stehen fast in einer Reihe. Beteigeuze leuchtet rötlich, Rigel bläulich weiß.'}];
const cosmodokuSkyOf=weekStart=>COSMODOKU_SKY[Math.floor(cosmodokuDayNo(weekStart)/7)%COSMODOKU_SKY.length];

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
    ['stars20','Sternenstaub','20 Sterne in der Kampagne',s=>[s.campStars,20]],['perfect','Makellose Mission','Einen Ort mit allen 18 Sternen',s=>[s.perfectPlace,1]]]],
  ['Sternkarte',[['sky1','Erstes Sternbild','Ein Sternbild der Woche vollenden',s=>[s.skies,1]],['sky3','Kleine Himmelskunde','Drei Sternbilder vollenden',s=>[s.skies,3]]]]];
const COSMODOKU_ACH_ALL=COSMODOKU_ACH.flatMap(g=>g[1]);
/* Neu erreichte Erfolge: Liste der Kennungen, die s erfüllt und got noch nicht enthält */
const cosmodokuAchNew=(s,got)=>COSMODOKU_ACH_ALL.filter(([id,,,fn])=>!got[id]&&(([a,b])=>a>=b)(fn(s))).map(a=>a[0]);

if(typeof module!=='undefined')module.exports={COSMODOKU_MODS,COSMODOKU_OBJS,COSMODOKU_GOALS,COSMODOKU_THEMES,COSMODOKU_CREW,COSMODOKU_DIFFS,COSMODOKU_FALL1,COSMODOKU_WEIGHTS,COSMODOKU_DAYPLAN,COSMODOKU_SPECIAL,COSMODOKU_SKY,COSMODOKU_ACH,COSMODOKU_ACH_ALL,
  cosmodokuGoal,cosmodokuTheme,cosmodokuPrep,cosmodokuHolds,cosmodokuLogic,cosmodokuCount,cosmodokuFogOk,cosmodokuCheck,cosmodokuClueText,cosmodokuGenerate,cosmodokuSolved,cosmodokuPar,cosmodokuStars,
  cosmodokuDayNo,cosmodokuDateOf,cosmodokuWeekday,cosmodokuWeekStart,cosmodokuDaily,cosmodokuFunk,cosmodokuSpecialOf,cosmodokuSpecial,cosmodokuStreak,cosmodokuSkyOf,
  cosmodokuPlaceSolved,cosmodokuPlaceOpen,cosmodokuMissionOpen,cosmodokuCampStars,cosmodokuAchNew};
