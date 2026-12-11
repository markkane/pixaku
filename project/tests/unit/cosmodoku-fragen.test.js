/* Regeltests für die Fragen von Cosmodoku: Neben „Wer war allein mit dem Zielobjekt?“ fragt ein Fall nach einer Person auf einem Objekt,
   nach dem leeren Raum, nach der Person im selben Raum wie jemand anderes oder nach einer Anzahl. Die Antwort folgt eindeutig aus der Aufstellung,
   und kein Hinweis spricht sie direkt aus. */
const test=require('node:test'),assert=require('node:assert/strict'),path=require('path');
const G=require(path.join(__dirname,'..','..','games','cosmodoku','core.js')),{COSMODOKU_PLACES:PL}=require(path.join(__dirname,'..','..','games','cosmodoku','missions.js'));
const{valid}=require('./cosmodoku-helpers.js');

test('Antworten an einer festen Aufstellung',()=>{const def={N:4,map:['AABB','AABB','CCDD','CCDD'],mods:{A:'quartiere',B:'labor',C:'kantine',D:'werkstatt'},obj:{'0,0':'koje','1,1':'koje','2,3':'sitz'},
    crew:['Vega','Orion','Lyra','Atlas'],culpritMod:'D',clues:[]},P=G.cosmodokuPrep(def),A=[0,5,11,8];
  /* Vega und Orion auf den beiden Kojen in A, Lyra auf dem Sitz in D, Atlas in C, B bleibt leer */
  assert.equal(G.cosmodokuAnswerOf(P,{k:'obj',a:'koje'},A),null,'zwei Personen auf Kojen: keine eindeutige Antwort');
  assert.deepEqual(G.cosmodokuAnswerOf(P,{k:'obj',a:'sitz'},A),['Lyra']);assert.equal(G.cosmodokuAnswerOf(P,{k:'obj',a:'sitz'},[0,5,10,8]),null);
  assert.deepEqual(G.cosmodokuAnswerOf(P,{k:'zeuge',a:'Vega'},A),['Orion']);assert.equal(G.cosmodokuAnswerOf(P,{k:'zeuge',a:'Lyra'},A),null,'Lyra war allein');
  assert.equal(G.cosmodokuAnswerOf(P,{k:'leer'},A),'B');assert.equal(G.cosmodokuAnswerOf(P,{k:'leer'},[0,5,10,11]),null,'zwei leere Räume');
  assert.equal(G.cosmodokuAnswerOf(P,{k:'zahl',a:'A'},A),2);assert.equal(G.cosmodokuAnswerOf(P,{k:'zahl',a:'B'},A),0);
  /* Direkte Hinweise: wer auf dem Sitz war, wer mit Vega zusammen war */
  const Q=q=>Object.assign(G.cosmodokuPrep(def),{q});
  assert.ok(G.cosmodokuQDirect(Q({k:'obj',a:'sitz'}),{k:'on',a:['Lyra','sitz']},A));assert.ok(G.cosmodokuQDirect(Q({k:'zeuge',a:'Vega'}),{k:'same',a:['Orion','Vega']},A));
  assert.ok(G.cosmodokuQDirect(Q({k:'leer'}),{k:'notin',a:['Atlas','B']},A));assert.ok(!G.cosmodokuQDirect(Q({k:'leer'}),{k:'notin',a:['Atlas','A']},A))});

test('Der Generator stellt jede Frage, auch mit Decks, voller Besatzung, Eisnebel und Lügner',()=>{
  const cases=[[7,{q:{k:'obj'}}],[7,{q:{k:'obj',a:'koje'},theme:'mond',funk:true}],[7,{q:{k:'leer'}}],[7,{q:{k:'zeuge'}}],[7,{q:{k:'zahl'}}],
    [5,{q:{k:'zahl',mod:'kantine'},decks:2,theme:'orbit'}],[6,{q:{k:'zeuge'},decks:2,theme:'orbit'}],[8,{q:{k:'zeuge'},cap:2,theme:'saturn'}],
    [7,{q:{k:'obj'},fog:true,theme:'europa'}],[7,{q:{k:'zeuge'},liar:1}],[7,{q:{k:'obj'},liar:2}],[7,{q:{k:'leer'},liar:2}],[7,{q:{k:'zahl'},liar:3}],[7,{q:{k:'leer'},liar:3}]];
  for(const[N,o]of cases){let made=0;for(let s=1;s<=6&&made<2;s++){const d=G.cosmodokuGenerate(N,'mittel',s*7919,o);if(!d)continue;made++;
    const name=JSON.stringify(o)+' Seed '+s*7919,C=valid(d,name);assert.equal(d.q.k,o.q.k,name);if(o.q.a)assert.equal(d.q.a,o.q.a,name);
    if(o.q.mod)assert.equal(d.mods[d.q.a],o.q.mod,name);assert.equal(C.answer.k,G.COSMODOKU_QKIND[o.q.k],name)}
    assert.ok(made,JSON.stringify(o)+': kein Rätsel gefunden')}});

test('Ohne Frage bleibt alles beim Alten: Die Antwort ist der Täter',()=>{const d=G.cosmodokuGenerate(7,'mittel',4711),C=G.cosmodokuCheck(d);
  assert.equal(d.q,undefined);assert.deepEqual(C.answer,{k:'person',v:C.culprits})});

test('Die Kampagne stellt jede neue Frage mindestens einmal, und die Fragen folgen aus der Geschichte',()=>{const all=PL.flatMap(p=>p.missions),kinds=new Set(all.filter(m=>m.def.q).map(m=>m.def.q.k));
  assert.deepEqual([...kinds].sort(),['leer','obj','zahl','zeuge']);
  for(const m of all.filter(m=>m.def.q)){const C=G.cosmodokuCheck(m.def);assert.ok(C.answer,m.id);
    /* Der Bordbericht nennt die Antwort: den Namen, den Raum oder (bei einer Person im Raum) wer dort war */
    if(C.answer.k==='room')assert.ok(m.epilog.includes(G.COSMODOKU_MODS[m.def.mods[C.answer.v]].name),m.id+': Bordbericht nennt den leeren Raum');
    if(C.answer.k==='person')assert.ok(m.epilog.startsWith(G.cosmodokuName(C.answer.v[0])),m.id+': Bordbericht beginnt mit der Antwort');
    assert.ok(/\?$/.test(m.story),m.id+': Logbuch endet mit der Frage')}});
