/* Regeltests für das Lösungswort des Buchs: Jeder Auftrag hat ein Wort mit so vielen Buchstaben, wie Personen gesetzt werden,
   und die Buchstaben unter den Personen ergeben es, gelesen Deck für Deck, Zeile für Zeile, von links nach rechts. */
const test=require('node:test'),assert=require('node:assert/strict'),path=require('path');
const G=path.join(__dirname,'..','..','games','cosmodoku');
const C=require(path.join(G,'core.js')),{COSMODOKU_PLACES}=require(path.join(G,'missions.js'));
const all=COSMODOKU_PLACES.flatMap(p=>p.missions);
test('Jeder Auftrag hat ein Lösungswort aus A bis Z mit einem Buchstaben je Person',()=>{for(const m of all){
  assert.match(m.word,/^[A-Z]+$/,m.id);assert.equal(m.word.length,m.def.crew.length,m.id+': '+m.word)}});
test('Kein Lösungswort nennt die gesuchte Person',()=>{for(const m of all){const c=C.cosmodokuCheck(m.def);
  for(const id of c.culprits||[c.culprit])assert.ok(!m.word.includes(id.toUpperCase()),m.id)}});
test('Die Buchstaben unter den Personen ergeben das Wort, alle anderen Stationsfelder haben einen Buchstaben',()=>{for(const m of all){
  const P=C.cosmodokuPrep(m.def),sol=C.cosmodokuCheck(m.def).solution,L=C.cosmodokuLetters(P,sol,m.word,m.id);
  assert.equal(C.cosmodokuReadWord(P,L,sol),m.word,m.id);
  for(let y=0;y<P.N;y++)for(let x=0;x<P.W;x++){const v=L[y*P.W+x];if(P.map[y][x]==='#')assert.equal(v,null);else assert.match(v,/^[A-Z]$/)}}});
test('Lesereihenfolge: erst das Oberdeck, in jeder Zeile von links',()=>{const m=all.find(m=>m.def.decks),P=C.cosmodokuPrep(m.def),
  cells=C.cosmodokuWordCells(P,C.cosmodokuCheck(m.def).solution);
  for(let i=1;i<cells.length;i++){const a=cells[i-1],b=cells[i];const key=c=>[P.deckOf[c],Math.floor(c/P.W),c%P.W];
    assert.ok(key(a)<key(b)||String(key(a))<=String(key(b))||key(a)[0]<key(b)[0])}
  assert.ok(cells.slice(0,cells.length/2).every(c=>P.deckOf[c]===0))});
test('Gleicher Auftrag, gleiche Buchstaben; ein falsches Wort wird abgelehnt',()=>{const m=all[0],P=C.cosmodokuPrep(m.def),sol=C.cosmodokuCheck(m.def).solution;
  assert.deepEqual(C.cosmodokuLetters(P,sol,m.word,m.id),C.cosmodokuLetters(P,sol,m.word,m.id));
  assert.throws(()=>C.cosmodokuLetters(P,sol,m.word+'X',m.id))});
test('Auch erzeugte Rätsel bekommen Buchstaben',()=>{for(const seed of[1,2,3]){const def=C.cosmodokuGenerate(7,'mittel',seed),P=C.cosmodokuPrep(def),sol=C.cosmodokuCheck(def).solution;
  const w='ABCDEFGHIJKLMNOP'.slice(0,P.crew.length);assert.equal(C.cosmodokuReadWord(P,C.cosmodokuLetters(P,sol,w,seed),sol),w)}});
