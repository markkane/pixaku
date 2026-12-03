/* Gemeinsame Prüfung für die Regeltests von Cosmodoku: alles, was für ein spielbares Rätsel gelten muss */
const assert=require('node:assert/strict'),path=require('path');
const G=require(path.join(__dirname,'..','..','games','cosmodoku','core.js'));
/* Prüft alles, was für ein spielbares Rätsel gelten muss, und liefert die Prüfung zurück */
function valid(def,name){const C=G.cosmodokuCheck(def),P=G.cosmodokuPrep(def),N=def.N,goal=G.cosmodokuGoal(def);
  assert.ok(C.unique,name+': genau eine Lösung');assert.ok(C.logical,name+': ohne Raten lösbar');assert.ok(C.culprit,name+': genau ein Täter im Zielmodul');assert.ok(C.fogOk,name+': Nebel trägt');
  const A=def.crew.map(id=>C.solution[id]);assert.equal(new Set(A.map(v=>Math.floor(v/N))).size,N,name+': eine Person pro Zeile');assert.equal(new Set(A.map(v=>v%N)).size,N,name+': eine Person pro Spalte');
  for(const v of A)assert.ok(P.walk[v],name+': niemand draußen oder auf einem sperrenden Objekt');for(const cl of def.clues)assert.ok(G.cosmodokuHolds(P,cl,A),name+': Hinweis stimmt '+JSON.stringify(cl));
  const goals=Object.entries(def.obj).filter(([,o])=>o===goal.obj);assert.equal(goals.length,1,name+': Zielobjekt genau einmal');
  const[gr,gc]=goals[0][0].split(',').map(Number);assert.equal(def.map[gr][gc],def.culpritMod,name+': Zielobjekt steht im Zielmodul');assert.equal(def.mods[def.culpritMod],goal.mod,name+': Zielmodul passt zum Ziel');
  assert.ok(!def.clues.some(cl=>cl.a[1]===def.culpritMod||cl.a[1]===goal.obj),name+': Zielmodul und Zielobjekt werden nicht direkt verraten');return C}

module.exports={valid};
