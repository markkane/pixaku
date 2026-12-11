/* Gemeinsame Prüfung für die Regeltests von Cosmodoku: alles, was für ein spielbares Rätsel gelten muss */
const assert=require('node:assert/strict'),path=require('path');
const G=require(path.join(__dirname,'..','..','games','cosmodoku','core.js'));
/* Prüft alles, was für ein spielbares Rätsel gelten muss, und liefert die Prüfung zurück */
function valid(def,name){const C=G.cosmodokuCheck(def),P=G.cosmodokuPrep(def),goal=G.cosmodokuGoal(def),cap=def.cap||1;
  assert.ok(C.unique,name+': genau eine Lösung');assert.ok(C.logical,name+': ohne Raten lösbar');assert.ok(C.culprit,name+': Täter eindeutig');assert.ok(C.fogOk,name+': Nebel trägt');
  /* Andere Frage (def.q): Die Antwort ist eindeutig, bei Personen genau eine */
  if(def.q){assert.ok(C.answer,name+': Antwort eindeutig');if(C.answer.k==='person')assert.equal(C.culprits.length,1,name+': genau eine Person')}else assert.equal(C.culprits.length,def.two?2:1,name+': Zahl der Täter');assert.equal(def.crew.length,P.RK*cap,name+': Crew passt zu Zeilen und Spalten');
  const A=def.crew.map(id=>C.solution[id]),count=(key,n)=>{const c=new Array(n).fill(0);for(const v of A)c[key[v]]++;return c};
  assert.ok(count(P.rowKey,P.RK).every(x=>x===cap),name+': richtige Zahl pro Zeile');assert.ok(count(P.colKey,P.CK).every(x=>x===cap),name+': richtige Zahl pro Spalte');
  if(def.noTouch)for(const v of A)for(const w of A)assert.ok(v===w||!G.cosmodokuTouch(P,v,w),name+': niemand berührt einen anderen');
  for(const v of A)assert.ok(P.walk[v],name+': niemand draußen oder auf einem sperrenden Objekt');/* Mit Lügner: Die Lügen stimmen nicht, ihre Verneinungen und alle übrigen Aussagen schon */
  const lies=def.liar?G.cosmodokuLies(def):[];if(def.liar)assert.ok(C.liarOk,name+': Lügner eindeutig');
  def.clues.forEach((cl,i)=>assert.equal(G.cosmodokuHolds(P,cl,A),!lies.includes(i),name+': Aussage '+(lies.includes(i)?'gelogen ':'stimmt ')+JSON.stringify(cl)));
  for(const t of def.tracks||[])assert.ok(A.includes(t),name+': auf einer Spur stand jemand');
  const goals=Object.entries(def.obj).filter(([,o])=>o===goal.obj);assert.equal(goals.length,1,name+': Zielobjekt genau einmal');
  const[gr,gc]=goals[0][0].split(',').map(Number);assert.equal(def.map[gr][gc],def.culpritMod,name+': Zielobjekt steht im Zielmodul');assert.equal(def.mods[def.culpritMod],goal.mod,name+': Zielmodul passt zum Ziel');
  assert.ok(!def.clues.some(cl=>cl.a[1]===def.culpritMod||cl.a[1]===goal.obj),name+': Zielmodul und Zielobjekt werden nicht direkt verraten');
  if(def.q){const Q=Object.assign(P,{q:def.q});assert.ok(!def.clues.some(cl=>G.cosmodokuQDirect(Q,cl,A)),name+': kein Hinweis spricht die Antwort direkt aus');
    for(const i of lies){const n=G.cosmodokuNeg(Q,def.clues[i]);assert.ok(!n||!G.cosmodokuQDirect(Q,n,A),name+': auch die Verneinung einer Lüge verrät die Antwort nicht')}}return C}
module.exports={valid};
