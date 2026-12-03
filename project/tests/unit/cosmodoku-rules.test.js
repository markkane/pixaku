/* Regeltests für Cosmodoku. Jede Regel aus core.js bekommt hier mindestens einen Test. */
const test=require('node:test'),assert=require('node:assert/strict'),path=require('path'),fs=require('fs'),crypto=require('crypto');
const G=require(path.join(__dirname,'..','..','games','cosmodoku','core.js'));
const F=G.COSMODOKU_FALL1;

test('Fall 1 hat genau eine Lösung, ist ohne Raten lösbar und Atlas war es',()=>{const C=G.cosmodokuCheck(F);
  assert.equal(C.unique,true);assert.equal(C.logical,true);assert.equal(C.culprit,'Atlas');
  assert.deepEqual(C.solution,{Vega:15,Orion:18,Lyra:28,Atlas:32,Nova:7,Kepler:5})});

test('Die Lösung von Fall 1 erfüllt jeden Hinweis und jede Grundregel',()=>{const P=G.cosmodokuPrep(F),C=G.cosmodokuCheck(F),A=P.crew.map(id=>C.solution[id]),N=P.N;
  for(const cl of P.clues)assert.ok(G.cosmodokuHolds(P,cl,A),JSON.stringify(cl));
  assert.equal(new Set(A.map(v=>Math.floor(v/N))).size,N,'eine Person pro Zeile');assert.equal(new Set(A.map(v=>v%N)).size,N,'eine Person pro Spalte');
  for(const v of A)assert.ok(P.walk[v],'niemand steht draußen oder auf einem Objekt')});

test('Ohne den letzten Hinweis ist Fall 1 nicht mehr eindeutig',()=>{const P=G.cosmodokuPrep(F);assert.ok(G.cosmodokuCount(P,P.clues.slice(0,-1),5).count>1)});

test('Außenfelder und sperrende Objekte sind nicht begehbar, Kojen und Sitze schon',()=>{const P=G.cosmodokuPrep(F);
  assert.equal(P.walk[11],false,'F2 ist draußen');assert.equal(P.walk[1],false,'Spind');assert.equal(P.walk[33],false,'Sauerstoffanlage');
  assert.equal(P.walk[0],true,'Koje');assert.equal(P.walk[9],true,'Sitz')});

test('Hinweistexte nennen Ort und Personen',()=>{const P=G.cosmodokuPrep(F);
  assert.equal(G.cosmodokuClueText(P,P.clues[1]),'Orion war im Gewächshaus.');assert.equal(G.cosmodokuClueText(P,P.clues[0]),'Nova stand direkt neben dem Spind.');
  assert.equal(G.cosmodokuClueText(P,{k:'diag',a:['Vega','Nova']}),'Vega stand schräg neben Nova.')});

test('cosmodokuSolved erkennt nur die richtige Aufstellung',()=>{const C=G.cosmodokuCheck(F);assert.equal(G.cosmodokuSolved(F,C.solution),true);
  assert.equal(G.cosmodokuSolved(F,Object.assign({},C.solution,{Vega:14})),false)});

test('Gleicher Startwert ergibt das gleiche Rätsel',()=>{assert.deepEqual(G.cosmodokuGenerate(8,'mittel',4711),G.cosmodokuGenerate(8,'mittel',4711))});

test('Erzeugte Rätsel von 6×6 bis 10×10 sind eindeutig, ohne Raten lösbar und haben genau einen Täter',()=>{
  for(const N of[6,7,8,9,10])for(const d of G.COSMODOKU_DIFFS)for(const seed of[1,2]){const def=G.cosmodokuGenerate(N,d,seed*1009+N);assert.ok(def,`${N} ${d} ${seed}`);
    const C=G.cosmodokuCheck(def);assert.equal(def.crew.length,N);assert.ok(C.unique,`${N} ${d}: eindeutig`);assert.ok(C.logical,`${N} ${d}: ohne Raten`);assert.ok(C.culprit,`${N} ${d}: Täter`);
    assert.ok(!def.clues.some(cl=>cl.a.length>1&&cl.a[1]===def.culpritMod),'Täter-Modul wird nicht direkt genannt')}});

test('Der Generator bleibt stabil (festgehaltener Stand)',()=>{const sig=d=>crypto.createHash('sha1').update(JSON.stringify(d)).digest('hex').slice(0,16);
  const now={};for(const N of[6,8,10])for(const d of G.COSMODOKU_DIFFS)now[N+'-'+d]=sig(G.cosmodokuGenerate(N,d,20261203));
  const f=path.join(__dirname,'..','golden','cosmodoku-puzzles.json');if(process.env.UPDATE_GOLDEN||!fs.existsSync(f))fs.writeFileSync(f,JSON.stringify(now,null,1));
  assert.deepEqual(now,JSON.parse(fs.readFileSync(f,'utf8')))});
