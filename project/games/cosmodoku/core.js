/* ================= Cosmodoku: Spielregeln, Generator und Löser =================
   Diese Datei kennt keinen Browser. Alles, was über Lösung, Eindeutigkeit und Schwierigkeit entscheidet, steht hier und wird in tests/unit/cosmodoku-rules.test.js geprüft.
   Das Rätsel: Ein N×N-Grundriss einer Basis mit Modulen, Objekten und Außenfeldern. N Crewmitglieder stehen so, dass in jeder Zeile und jeder Spalte genau eine Person steht.
   Niemand steht draußen oder auf einem sperrenden Objekt. Hinweise legen die Aufstellung eindeutig fest. Wer allein im Täter-Modul steht, war es.
   Felder sind Zahlen i = Zeile*N + Spalte. Ein Rätsel ist ein schlichtes Objekt, das sich als JSON speichern lässt:
   {N, map:[N Zeichenketten, '#' heißt draußen], mods:{Buchstabe:Modultyp}, obj:{"z,s":Objekttyp}, crew:[Namen], clues:[{k,a,t?}], culpritMod:Buchstabe} */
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
  laufband:{name:'Laufband',block:true,art:'dem',next:'einem Laufband'}};
const COSMODOKU_CREW=[
  {id:'Vega',role:'Geologin',col:'#7b6cf6'},{id:'Orion',role:'Botaniker',col:'#3fa57a'},{id:'Lyra',role:'Astrobiologin',col:'#e3a33a'},
  {id:'Atlas',role:'Kommandant',col:'#d9534f'},{id:'Nova',role:'Ärztin',col:'#3b8ed0'},{id:'Kepler',role:'Pilot',col:'#b061c7'},
  {id:'Juno',role:'Funkerin',col:'#e0679a'},{id:'Sirius',role:'Ingenieur',col:'#5b6d92'},{id:'Ida',role:'Meteorologin',col:'#2fa3a3'},{id:'Rigel',role:'Navigator',col:'#a3843f'}];
const COSMODOKU_DIFFS=['leicht','mittel','knifflig'];
const COSMODOKU_UNARY={in:1,notin:1,on:1,next:1};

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

/* Ergänzt ein Rätsel um Nachschlagetabellen. Das Ergebnis ist ein neues Objekt, das Original bleibt speicherbar. */
function cosmodokuPrep(def){const P=JSON.parse(JSON.stringify(def)),N=P.N;P.modOf=[];P.walk=[];P.objAt=[];P.free=[];P.nb=[];
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const i=r*N+c,m=P.map[r][c],o=P.obj[r+','+c]||null;P.modOf[i]=m;P.objAt[i]=o;P.walk[i]=m!=='#'&&!(o&&COSMODOKU_OBJS[o].block);if(P.walk[i])P.free.push(i)}
  for(let i=0;i<N*N;i++){const r=Math.floor(i/N),c=i%N,l=[];if(r>0)l.push(i-N);if(r<N-1)l.push(i+N);if(c>0)l.push(i-1);if(c<N-1)l.push(i+1);P.nb.push(l)}
  P.pidx={};P.crew.forEach((id,k)=>P.pidx[id]=k);return P}
/* Hinweis über eine Person, geprüft an ihrem Feld v */
function cosmodokuUnary(P,cl,v){switch(cl.k){case'in':return P.modOf[v]===cl.a[1];case'notin':return P.modOf[v]!==cl.a[1];case'on':return P.objAt[v]===cl.a[1];case'next':return P.nb[v].some(n=>P.objAt[n]===cl.a[1])}return false}
/* Hinweis über zwei Personen an den Feldern v (erste) und w (zweite) */
function cosmodokuBinary(P,cl,v,w){const N=P.N;switch(cl.k){case'same':return P.modOf[v]===P.modOf[w];case'diff':return P.modOf[v]!==P.modOf[w];
  case'north':return Math.floor(v/N)<Math.floor(w/N);case'west':return v%N<w%N;case'diag':return Math.abs(Math.floor(v/N)-Math.floor(w/N))===1&&Math.abs(v%N-w%N)===1}return false}
/* Hinweis an einer vollständigen Aufstellung A (Feld je Person in Reihenfolge der Crew) */
function cosmodokuHolds(P,cl,A){const p=P.pidx[cl.a[0]];if(COSMODOKU_UNARY[cl.k])return cosmodokuUnary(P,cl,A[p]);
  if(cl.k==='alone'){const m=P.modOf[A[p]];return A.filter(x=>P.modOf[x]===m).length===1}return cosmodokuBinary(P,cl,A[p],A[P.pidx[cl.a[1]]])}

/* Logikprüfung ohne Raten: Paarweise Verträglichkeit (Zeile, Spalte, Hinweise) und „nur eine Person kann in diese Zeile oder Spalte“.
   Liefert solved, die Restmengen D je Person, die Zahl der Runden und die Reihenfolge, in der Personen feststanden. */
function cosmodokuLogic(P,clues){const N=P.N,K=P.crew.length,D=[],bin=[],alone=new Array(K).fill(false);
  for(let p=0;p<K;p++){D.push(P.free.slice());bin.push([]);for(let q=0;q<K;q++)bin[p].push([])}
  for(const cl of clues){const p=P.pidx[cl.a[0]];if(COSMODOKU_UNARY[cl.k])D[p]=D[p].filter(v=>cosmodokuUnary(P,cl,v));else if(cl.k==='alone')alone[p]=true;
    else{const q=P.pidx[cl.a[1]];bin[p][q].push([cl,0]);bin[q][p].push([cl,1])}}
  const ok=(p,v,q,w)=>{if(Math.floor(v/N)===Math.floor(w/N)||v%N===w%N)return false;if((alone[p]||alone[q])&&P.modOf[v]===P.modOf[w])return false;
    for(const[cl,rev]of bin[p][q])if(!(rev?cosmodokuBinary(P,cl,w,v):cosmodokuBinary(P,cl,v,w)))return false;return true};
  const order=[],fixed=new Array(K).fill(false);let rounds=0,changed=true;
  while(changed&&rounds<200){changed=false;rounds++;
    for(let p=0;p<K;p++)for(let q=0;q<K;q++){if(p===q)continue;const Dq=D[q],keep=D[p].filter(v=>Dq.some(w=>ok(p,v,q,w)));if(keep.length!==D[p].length){D[p]=keep;changed=true;if(!keep.length)return{solved:false,D,rounds,order}}}
    for(let line=0;line<N;line++)for(const ax of[0,1]){const at=v=>(ax?v%N:Math.floor(v/N))===line;let who=-1,cnt=0;for(let p=0;p<K;p++)if(D[p].some(at)){who=p;cnt++}
      if(cnt===1){const keep=D[who].filter(at);if(keep.length!==D[who].length){D[who]=keep;changed=true}}}
    for(let p=0;p<K;p++)if(D[p].length===1&&!fixed[p]){fixed[p]=true;order.push(p)}}
  return{solved:D.every(d=>d.length===1),D,rounds,order}}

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

/* Prüft ein Rätsel vollständig: eindeutig, ohne Raten lösbar, Täter eindeutig. solution ist das Feld je Name. */
function cosmodokuCheck(def){const P=cosmodokuPrep(def),C=cosmodokuCount(P,P.clues,2),L=cosmodokuLogic(P,P.clues);let solution=null,culprit=null;
  if(C.count===1){solution={};P.crew.forEach((id,k)=>solution[id]=C.sols[0][k]);const inMod=P.crew.filter(id=>P.modOf[solution[id]]===P.culpritMod);if(inMod.length===1)culprit=inMod[0]}
  return{unique:C.count===1,logical:L.solved,rounds:L.rounds,nodes:C.nodes,order:L.order.map(k=>P.crew[k]),solution,culprit}}

/* Hinweistext. nm formatiert einen Namen, zum Beispiel farbig. */
function cosmodokuClueText(P,cl,nm){nm=nm||(x=>x);if(cl.t)return cl.t.replace(/\{(\w+)\}/g,(_,x)=>nm(x));const[p,q]=cl.a,M=x=>COSMODOKU_MODS[P.mods[x]];
  switch(cl.k){case'in':return`${nm(p)} war ${M(q).in}.`;case'notin':return`${nm(p)} war nicht ${M(q).in}.`;case'on':return`${nm(p)} ${COSMODOKU_OBJS[q].on}.`;
    case'next':return`${nm(p)} stand direkt neben ${COSMODOKU_OBJS[q].next}.`;case'same':return`${nm(p)} und ${nm(q)} waren im selben Modul.`;case'diff':return`${nm(p)} und ${nm(q)} waren in verschiedenen Modulen.`;
    case'north':return`${nm(p)} war weiter nördlich als ${nm(q)}.`;case'west':return`${nm(p)} war weiter westlich als ${nm(q)}.`;case'diag':return`${nm(p)} stand schräg neben ${nm(q)}.`;case'alone':return`${nm(p)} war allein in einem Modul.`}return''}

/* ---------- Generator ---------- */
const COSMODOKU_WEIGHTS={leicht:{in:4,notin:1,on:3,next:3,same:1,diff:.5,north:1,west:1,diag:.5,alone:.5},
  mittel:{in:2,notin:1.5,on:2,next:2.5,same:1.5,diff:1,north:2,west:2,diag:1,alone:1},
  knifflig:{in:.7,notin:2,on:1,next:2,same:2,diff:2,north:3,west:3,diag:2,alone:1.5}};
function cosmodokuShuffle(rng,a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const cosmodokuPick=(rng,a)=>a[Math.floor(rng()*a.length)];
/* Baut einen Grundriss mit versteckter Lösung. Liefert null, wenn der Versuch nichts taugt. */
function cosmodokuFloorplan(N,rng){const perm=cosmodokuShuffle(rng,[...Array(N).keys()]),keep=new Set(perm.map((c,r)=>r*N+c)),out=new Set(),want=Math.round(N*N*(.08+rng()*.06)),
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
  const wq=cosmodokuPick(rng,cand),types=cosmodokuShuffle(rng,Object.keys(COSMODOKU_MODS).filter(t=>t!=='werkstatt')),L='ABCDEFGHIJKLMNOP',typeOf=[],mods={};let ti=0;
  for(let q=0;q<k;q++){typeOf[q]=q===wq?'werkstatt':types[ti++];mods[L[q]]=typeOf[q]}
  const map=[];for(let r=0;r<N;r++){let s='';for(let c=0;c<N;c++){const i=r*N+c;s+=out.has(i)?'#':L[reg[i]]}map.push(s)}
  const obj={};for(let q=0;q<k;q++){const cs=cosmodokuShuffle(rng,hab.filter(i=>reg[i]===q&&!keep.has(i)));let budget=Math.max(1,Math.round(cs.length*.45));
    const put=t=>{const s=cs.shift();obj[Math.floor(s/N)+','+s%N]=t;budget--};if(typeOf[q]==='werkstatt')put('sauerstoff');
    for(const[t,mx]of COSMODOKU_MODS[typeOf[q]].objs){let n=Math.min(mx,Math.ceil(rng()*mx));while(n-->0&&budget>0&&cs.length)put(t)}}
  const target=cosmodokuShuffle(rng,perm.map((c,r)=>r*N+c));
  return{def:{N,map,mods,obj,crew:COSMODOKU_CREW.slice(0,N).map(c=>c.id),culpritMod:L[wq]},target}}
/* Alle Hinweise, die für die versteckte Lösung stimmen. Das Täter-Modul wird nie direkt verraten. */
function cosmodokuCandidates(P,A){const K=P.crew.length,out=[],types=[...new Set(Object.values(P.obj))].filter(o=>o!=='sauerstoff'),feats=types.filter(o=>!COSMODOKU_OBJS[o].block);
  for(let p=0;p<K;p++){const id=P.crew[p];for(const m of Object.keys(P.mods)){if(m===P.culpritMod)continue;out.push({k:'in',a:[id,m]},{k:'notin',a:[id,m]})}
    for(const f of feats)out.push({k:'on',a:[id,f]});for(const o of types)out.push({k:'next',a:[id,o]});out.push({k:'alone',a:[id]});
    for(let q=0;q<K;q++){if(q===p)continue;const jd=P.crew[q];out.push({k:'north',a:[id,jd]},{k:'west',a:[id,jd]});if(p<q)for(const k of['same','diff','diag'])out.push({k,a:[id,jd]})}}
  return out.filter(cl=>cosmodokuHolds(P,cl,A))}
/* Wählt Hinweise, bis die Logikprüfung die Aufstellung ohne Raten findet, und streicht danach überflüssige */
function cosmodokuPickClues(P,A,diff,rng){const W=COSMODOKU_WEIGHTS[diff]||COSMODOKU_WEIGHTS.mittel,N=P.N,cands=cosmodokuCandidates(P,A),clues=[];
  for(let it=0;it<60;it++){const L=cosmodokuLogic(P,clues);if(L.solved)break;const D=L.D;let best=null,bs=-1;
    for(const cl of cosmodokuShuffle(rng,cands.slice()).slice(0,70)){if(clues.includes(cl))continue;const p=P.pidx[cl.a[0]];let elim=0,tot=D[p].length;
      if(COSMODOKU_UNARY[cl.k])elim=D[p].filter(v=>!cosmodokuUnary(P,cl,v)).length;else if(cl.k==='alone')elim=.3*D[p].length;
      else{const q=P.pidx[cl.a[1]],dp=D[p],dq=D[q],fit=(v,w)=>Math.floor(v/N)!==Math.floor(w/N)&&v%N!==w%N&&cosmodokuBinary(P,cl,v,w);tot+=dq.length;
        elim=dp.filter(v=>!dq.some(w=>fit(v,w))).length+dq.filter(w=>!dp.some(v=>fit(v,w))).length}
      const fr=elim/Math.max(1,tot),s=(fr+.05)*W[cl.k]*(.6+rng()*.8);if(fr>0&&s>bs){bs=s;best=cl}}
    if(!best){const open=cands.filter(cl=>!clues.includes(cl)&&D[P.pidx[cl.a[0]]].length>1);if(!open.length)return null;best=cosmodokuPick(rng,open)}clues.push(best)}
  if(!cosmodokuLogic(P,clues).solved)return null;
  for(const cl of cosmodokuShuffle(rng,clues.slice())){const rest=clues.filter(x=>x!==cl);if(cosmodokuLogic(P,rest).solved)clues.splice(clues.indexOf(cl),1)}
  return clues.sort((x,y)=>P.pidx[x.a[0]]-P.pidx[y.a[0]]||(x.k<y.k?-1:1))}
/* Erzeugt ein Rätsel N×N (6 bis 10) in einer Schwierigkeit. Gleicher Startwert, gleiches Rätsel. */
function cosmodokuGenerate(N,diff,seed){N=Math.max(6,Math.min(10,N|0));const rng=mulberry32(seed>>>0);
  for(let a=0;a<200;a++){const L=cosmodokuFloorplan(N,rng);if(!L)continue;const P=cosmodokuPrep(L.def),clues=cosmodokuPickClues(P,L.target,diff,rng);if(!clues)continue;
    return Object.assign(L.def,{clues,seed:seed>>>0,diff})}
  return null}
/* Prüft, ob eine gesetzte Aufstellung (Name → Feld) die Lösung ist */
function cosmodokuSolved(def,placed){const C=cosmodokuCheck(def);return!!C.solution&&def.crew.every(id=>placed[id]===C.solution[id])}

if(typeof module!=='undefined')module.exports={COSMODOKU_MODS,COSMODOKU_OBJS,COSMODOKU_CREW,COSMODOKU_DIFFS,COSMODOKU_FALL1,cosmodokuPrep,cosmodokuHolds,cosmodokuLogic,cosmodokuCount,cosmodokuCheck,cosmodokuClueText,cosmodokuGenerate,cosmodokuSolved};
