/* Regeltests für den Lügner, Stufe 1 (direkter Widerspruch): Zwei Aussagen widersprechen sich, genau eine davon ist gelogen.
   Probiert man die wahre Seite, löst sich der Fall ohne Raten. Probiert man die Lüge, bricht er ohne Raten zusammen. */
const test=require('node:test'),assert=require('node:assert/strict'),path=require('path');
const G=require(path.join(__dirname,'..','..','games','cosmodoku','core.js'));
const SIZES=[[6,'leicht',11],[6,'mittel',12],[7,'mittel',13],[8,'mittel',14],[8,'knifflig',15]];
const cases=SIZES.map(([N,d,s])=>[N,d,G.cosmodokuGenerate(N,d,s*7919,{liar:1})]);

test('Der Generator baut Lügenfälle in allen Größen',()=>{for(const[N,d,def]of cases){assert.ok(def,N+' '+d);assert.equal(def.liar,1);assert.ok(def.lie>=0&&def.lie<def.clues.length)}});

test('Ohne die Lüge: genau eine Lösung, ohne Raten lösbar, genau ein Täter',()=>{for(const[N,d,def]of cases){const C=G.cosmodokuCheck(def);
  assert.ok(C.unique&&C.logical,N+' '+d);assert.equal(C.culprits.length,1);assert.ok(C.liarOk,N+' '+d+': Lügner eindeutig')}});

test('Die Lüge widerspricht direkt einer wahren Aussage über dieselben zwei Personen',()=>{for(const[N,d,def]of cases){const F=def.clues[def.lie],
  T=def.clues.find((cl,i)=>i!==def.lie&&cl.a[0]===F.a[1]&&cl.a[1]===F.a[0]&&G.COSMODOKU_LIE[cl.k]===F.k);
  assert.ok(T,N+' '+d+': Gegenstück fehlt');const P=G.cosmodokuPrep(def),sol=G.cosmodokuCheck(def).solution,A=P.crew.map(id=>sol[id]);
  assert.ok(G.cosmodokuHolds(P,T,A),'T stimmt');assert.ok(!G.cosmodokuHolds(P,F,A),'F stimmt nicht');
  for(const v of P.free)for(const w of P.free)if(G.cosmodokuCompat(P,v,w))assert.ok(!(G.cosmodokuBinary(P,T,v,w)&&G.cosmodokuBinary(P,F,w,v)),'T und F schließen sich aus')}});

test('Beide Seiten ausprobieren: die wahre löst, die Lüge bricht zusammen, und die wahre wird gebraucht',()=>{for(const[N,d,def]of cases){const P=G.cosmodokuPrep(def),F=def.clues[def.lie],
  ti=def.clues.findIndex((cl,i)=>i!==def.lie&&cl.a[0]===F.a[1]&&cl.a[1]===F.a[0]),R=def.clues.filter((_,i)=>i!==def.lie&&i!==ti);
  assert.ok(G.cosmodokuLogic(P,R.concat([def.clues[ti]])).solved,N+' '+d);assert.ok(G.cosmodokuLogic(P,R.concat([F])).dead,N+' '+d);
  assert.equal(G.cosmodokuCount(P,R.concat([F]),2).count,0,'Gegenprobe mit Suche');assert.ok(!G.cosmodokuLogic(P,R).solved,'ohne die wahre Aussage reicht es nicht')}});

test('Der Lügner ist nie der Täter, sonst würde der Bordcomputer den Fall verraten',()=>{for(const[,,def]of cases){const C=G.cosmodokuCheck(def);assert.ok(!C.culprits.includes(C.liar))}});

test('Lügenfälle sprechen in der Ich-Form, mit dem Namen vorn',()=>{const def=cases[0][2],P=G.cosmodokuPrep(def);
  for(const cl of def.clues){const t=G.cosmodokuClueText(P,cl);assert.ok(t.startsWith(G.cosmodokuName(cl.a[0])+': „'),t);assert.ok(t.endsWith('“'),t)}
  const html=G.cosmodokuClueText(P,def.clues[0],id=>'<b>'+id+'</b>');assert.ok(html.startsWith('<b>'+def.clues[0].a[0]+'</b>'),html);
  const plain=Object.assign({},def,{liar:0});assert.ok(!G.cosmodokuClueText(G.cosmodokuPrep(plain),def.clues[0]).includes('„'),'ohne Lügner bleibt die Er-Form')});

test('Der KI-Spieler löst Lügenfälle und braucht dafür länger',()=>{const def=cases[2][2],r=G.cosmodokuHuman(def,'normal',1);assert.ok(r.done);assert.ok(r.steps.luege>0);
  const plain=Object.assign({},def,{liar:0,lie:undefined,clues:def.clues.filter((_,i)=>i!==def.lie)});
  assert.ok(G.cosmodokuHumanStats(def,'normal',5).median>G.cosmodokuHumanStats(plain,'normal',5).median)});

test('Ohne Lügner bleibt der Generator unverändert',()=>{const a=G.cosmodokuGenerate(7,'mittel',4711),b=G.cosmodokuGenerate(7,'mittel',4711,{liar:0});
  assert.deepEqual(a,b);assert.equal(a.liar,undefined)});
