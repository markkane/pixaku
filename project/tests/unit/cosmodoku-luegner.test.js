/* Regeltests für den Lügner in drei Stufen.
   Stufe 1, direkter Widerspruch: Zwei Aussagen schließen sich aus, eine davon ist gelogen. Probiert man die wahre Seite, löst sich der Fall ohne Raten, mit der Lüge bricht er zusammen.
   Stufe 2, versteckte Lüge: Eine Aussage stimmt nicht, aber keine andere widerspricht ihr direkt.
   Stufe 3, Dauerlügner: Alle Aussagen einer Person sind falsch, alle anderen wahr.
   Für jede Stufe gilt: Jede andere Annahme, wer lügt, bricht ohne Raten zusammen. */
const test=require('node:test'),assert=require('node:assert/strict'),path=require('path');
const G=require(path.join(__dirname,'..','..','games','cosmodoku','core.js'));
const gen=(N,d,s,o)=>G.cosmodokuGenerate(N,d,s*7919,o);
const L1=[[6,'leicht',11],[7,'mittel',13],[8,'mittel',15]].map(([N,d,s])=>[N+' '+d,gen(N,d,s,{liar:1})]);
const L2=[[6,'mittel',3],[7,'mittel',5]].map(([N,d,s])=>[N+' '+d,gen(N,d,s,{liar:2})]);
const L3=[[6,'mittel',4],[8,'mittel',6]].map(([N,d,s])=>[N+' '+d,gen(N,d,s,{liar:3})]);
const truthOf=def=>{const P=G.cosmodokuPrep(def);return[P,G.cosmodokuTruth(P,def.clues,G.cosmodokuLies(def))]};

test('Der Generator baut Lügenfälle aller drei Stufen',()=>{for(const[lvl,list]of[[1,L1],[2,L2],[3,L3]])for(const[n,def]of list){assert.ok(def,lvl+': '+n);assert.equal(def.liar,lvl);assert.ok(def.lies.length>=1)}});

test('Mit den Lügen verneint: genau eine Lösung, ohne Raten lösbar, Lügner eindeutig',()=>{for(const[n,def]of[...L1,...L2,...L3]){const C=G.cosmodokuCheck(def);
  assert.ok(C.unique&&C.logical,n);assert.equal(C.culprits.length,1,n);assert.ok(C.liarOk,n+': Lügner eindeutig');
  const P=G.cosmodokuPrep(def),A=P.crew.map(id=>C.solution[id]);def.clues.forEach((cl,i)=>assert.equal(G.cosmodokuHolds(P,cl,A),!def.lies.includes(i),n+' Aussage '+i))}});

test('Stufe 1: Die Lüge widerspricht direkt einer wahren Aussage über dieselbe Person',()=>{for(const[n,def]of L1){const P=G.cosmodokuPrep(def),F=def.clues[def.lies[0]];
  const T=def.clues.find((cl,i)=>i!==def.lies[0]&&G.cosmodokuLogic(P,[cl,F]).dead);assert.ok(T,n+': Gegenstück fehlt')}});

test('Stufe 1: Beide Seiten ausprobieren, die wahre löst, die Lüge bricht zusammen, die wahre wird gebraucht',()=>{for(const[n,def]of L1){const P=G.cosmodokuPrep(def),F=def.clues[def.lies[0]],
  ti=def.clues.findIndex((cl,i)=>i!==def.lies[0]&&G.cosmodokuLogic(P,[cl,F]).dead),R=def.clues.filter((_,i)=>i!==def.lies[0]&&i!==ti);
  assert.ok(G.cosmodokuLogic(P,R.concat([def.clues[ti]])).solved,n);assert.ok(G.cosmodokuLogic(P,R.concat([F])).dead,n);
  assert.equal(G.cosmodokuCount(P,R.concat([F]),2).count,0,'Gegenprobe mit Suche');assert.ok(!G.cosmodokuLogic(P,R).solved,'ohne die wahre Aussage reicht es nicht')}});

test('Stufe 2: Keine einzelne Aussage widerspricht der Lüge direkt',()=>{for(const[n,def]of L2){const P=G.cosmodokuPrep(def),F=def.clues[def.lies[0]];
  def.clues.forEach((c,i)=>{if(i!==def.lies[0])assert.ok(!G.cosmodokuLogic(P,[F,c]).dead,n+': direkter Widerspruch mit '+i)})}});

test('Stufe 3: Alle Aussagen einer Person sind gelogen, mindestens zwei',()=>{for(const[n,def]of L3){const liar=G.cosmodokuSpeaker(def.clues[def.lies[0]]);
  assert.ok(def.lies.length>=2,n);assert.deepEqual(def.lies,def.clues.map((c,i)=>G.cosmodokuSpeaker(c)===liar?i:-1).filter(i=>i>=0),n)}});

test('Ohne die Frage „Wer hat gelogen?“ ist der Lügner nie der Täter, sonst würde der Bordcomputer den Fall verraten',()=>{for(const[,def]of[...L1,...L2,...L3]){const C=G.cosmodokuCheck(def);assert.ok(!C.culprits.includes(C.liar))}});

test('Mit der Frage „Wer hat gelogen?“ ist der Lügner die Antwort, auch vorgegeben',()=>{const def=gen(7,'mittel',3,{liar:1,ask:'luege',liarId:'Kepler'}),C=G.cosmodokuCheck(def);
  assert.equal(def.ask,'luege');assert.equal(C.liar,'Kepler');assert.deepEqual(C.culprits,['Kepler'])});

test('Verneinung: doppelt verneint ist wieder die Aussage, Himmelsrichtungen bleiben bei ihrem Sprecher',()=>{const P=G.cosmodokuPrep(L1[0][1]);
  for(const cl of[{k:'in',a:['Vega','A']},{k:'same',a:['Vega','Orion']},{k:'north',a:['Vega','Orion']}]){const n=G.cosmodokuNeg(P,cl);assert.equal(G.cosmodokuSpeaker(n),'Vega');
    assert.deepEqual([G.cosmodokuNeg(P,n).k,G.cosmodokuNeg(P,n).a],[cl.k,cl.a])}
  assert.equal(G.cosmodokuNeg(P,{k:'next',a:['Vega','koje']}),null,'„nicht neben“ hat keine Form')});

test('Aussagen über andere: Der Sprecher steht vorn, die Aussage bleibt in der Er-Form',()=>{const P=G.cosmodokuPrep(L1[0][1]),t=G.cosmodokuClueText(P,{k:'shade',a:['Orion'],by:'Vega'});
  assert.equal(t,G.cosmodokuName('Vega')+': „'+G.cosmodokuName('Orion')+' war im Funkschatten.“')});

test('Lügenfälle sprechen in der Ich-Form, mit dem Namen vorn, auf Karten ohne Namen',()=>{const def=L1[0][1],P=G.cosmodokuPrep(def);
  for(const cl of def.clues){const t=G.cosmodokuClueText(P,cl);assert.ok(t.startsWith(G.cosmodokuName(G.cosmodokuSpeaker(cl))+': „'),t);assert.ok(t.endsWith('“'),t)}
  const own=def.clues.find(c=>!c.by);assert.ok(!G.cosmodokuClueText(P,own,null,'karte').includes('„'),'Karte ohne Anführung');
  const plain=Object.assign({},def,{liar:0});assert.ok(!G.cosmodokuClueText(G.cosmodokuPrep(plain),own).includes('„'),'ohne Lügner bleibt die Er-Form')});

test('Der KI-Spieler löst Lügenfälle und braucht dafür länger, Stufe 2 und 3 länger als Stufe 1',()=>{const def=L1[1][1],r=G.cosmodokuHuman(def,'normal',1);assert.ok(r.done);assert.ok(r.steps.luege>0);
  const[,truth]=truthOf(def),plain=Object.assign({},def,{liar:0,lies:undefined,clues:truth});
  assert.ok(G.cosmodokuHumanStats(def,'normal',5).median>G.cosmodokuHumanStats(plain,'normal',5).median);
  for(const[,d]of[...L2,...L3])assert.ok(G.cosmodokuHuman(d,'normal',1).done)});

test('Ohne Lügner bleibt der Generator unverändert',()=>{const a=G.cosmodokuGenerate(7,'mittel',4711),b=G.cosmodokuGenerate(7,'mittel',4711,{liar:0});
  assert.deepEqual(a,b);assert.equal(a.liar,undefined)});

/* ---------- Spuren und Garten ---------- */
test('Spuren: Auf jeder Spur steht jemand, der Rest von Zeile und Spalte ist frei, nie der Täter',()=>{const def=G.cosmodokuGenerate(6,'leicht',99,{tracks:2}),C=G.cosmodokuCheck(def),P=G.cosmodokuPrep(def);
  assert.equal(def.tracks.length,2);const A=Object.values(C.solution);for(const t of def.tracks){assert.ok(A.includes(t));assert.ok(P.free.includes(t));
    assert.ok(!P.free.some(v=>v!==t&&(P.rowKey[v]===P.rowKey[t]||P.colKey[v]===P.colKey[t])))}
  assert.ok(!def.tracks.includes(C.solution[C.culprits[0]]))});
test('Garten auf der Erde: Außenflächen werden ein Raum mit Bank und Baum, dort darf jemand stehen',()=>{let hit=false;
  for(let s=1;s<=6&&!hit;s++){const def=G.cosmodokuGenerate(8,'mittel',s,{garden:true,theme:'erde'});if(!def)continue;const C=G.cosmodokuCheck(def),P=G.cosmodokuPrep(def);
    assert.equal(def.mods.Z,'garten');assert.ok(!def.map.join('').includes('#'));assert.ok(!Object.values(def.mods).some(m=>['funkraum','kantine','schleuse','observatorium'].includes(m)));
    if(Object.values(C.solution).some(v=>P.mods[P.modOf[v]]==='garten'))hit=true}
  assert.ok(hit,'in mindestens einem Fall steht jemand im Garten')});
test('Die Module der Erde tauchen nirgends sonst auf',()=>{for(let s=1;s<=10;s++){const def=G.cosmodokuGenerate(7,'mittel',s);for(const m of Object.values(def.mods))assert.ok(!G.COSMODOKU_MODS[m].only,m)}});
