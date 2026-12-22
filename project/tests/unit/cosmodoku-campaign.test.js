/* Regeltests für die Kampagne von Cosmodoku: Jeder Auftrag ist spielbar, passt zu seiner Geschichte und zu den Regeln seines Orts. Die Freischaltung folgt festen Regeln. */
const test=require('node:test'),assert=require('node:assert/strict'),path=require('path');
const G=require(path.join(__dirname,'..','..','games','cosmodoku','core.js')),{COSMODOKU_PLACES:PL}=require(path.join(__dirname,'..','..','games','cosmodoku','missions.js'));
const{valid}=require('./cosmodoku-helpers.js');
const all=PL.flatMap(p=>p.missions.map(m=>[p,m]));

test('Sieben Orte auf der Karte (mit der Rückreise), jeder mit sechs Aufträgen',()=>{assert.equal(PL.length,7);assert.deepEqual(PL.map(p=>p.missions.length),[6,6,6,6,6,6,6]);
  for(const p of PL){assert.ok(p.name&&p.base&&p.rule&&p.ruleText&&p.intro.length>60,p.id);if(p.missions.length)assert.ok(p.outro.length>40,p.id+': Abschlusstext')}
  const ids=all.map(([,m])=>m.id);assert.equal(new Set(ids).size,ids.length,'Kennungen eindeutig')});
test('Jeder Auftrag ist eindeutig, ohne Raten lösbar und hat genau einen Täter',()=>{for(const[p,m]of all)valid(m.def,m.id)});
test('Der Epilog nennt zuerst den Täter, bei Komplizen zuerst beide',()=>{const names=G.COSMODOKU_CREW.map(c=>c.id);for(const[,m]of all){const C=G.cosmodokuCheck(m.def),
  first=[...new Set(m.epilog.split(/[^A-Za-zÄÖÜäöüß]+/).filter(w=>names.includes(w)))].slice(0,C.culprits.length);
  assert.deepEqual(first.sort(),C.culprits.slice().sort(),m.id);assert.ok(m.title&&m.story.length>60,m.id)}});
/* Die Rückreise mischt die Regeln der Orte, sie hat einen eigenen Test weiter unten */
const trip=all.filter(([p])=>p.id!=='rueckreise');
test('Ort und Regeln passen: Mars mit Staubsturm, Mond mit Funkschatten und mindestens zwei Hinweisen dazu',()=>{for(const[p,m]of trip){const def=m.def;assert.equal(def.theme||'mars',p.id,m.id);
  if(p.id==='mond'){assert.ok(def.shade&&def.shade.length>3,m.id);assert.ok(def.clues.filter(c=>c.k==='shade'||c.k==='lit').length>=2,m.id)}else assert.equal(def.shade,undefined,m.id);
  assert.equal(!!def.decks,p.id==='orbit',m.id+': zwei Decks nur im Erdorbit');if(def.decks)assert.ok(def.clues.some(c=>c.k==='deck'),m.id+': mindestens ein Hinweis zum Deck');
  assert.equal(!!def.two,p.id==='guertel',m.id+': Komplizen nur im Gürtel');assert.equal(!!def.fog,p.id==='europa'&&!def.liar,m.id+': Eisnebel nur auf Europa, außer wenn der Bohrer für einen Lügnerfall stillsteht');
  assert.equal(def.cap===2&&def.noTouch===true,p.id==='saturn',m.id+': volle Besatzung nur am Saturn')}});
test('Die Aufträge werden innerhalb eines Orts nicht leichter',()=>{for(const p of PL.slice(0,2)){const n=p.missions.map(m=>m.def.N);for(let i=1;i<n.length;i++)assert.ok(n[i]>=n[i-1],p.id+' Größe')}});
test('Freischaltung: Auftrag nach Auftrag, nächster Ort nach fünf von sechs',()=>{const camp={lv:{}};
  assert.ok(G.cosmodokuMissionOpen(PL,0,0,camp));assert.ok(!G.cosmodokuMissionOpen(PL,0,1,camp));assert.ok(!G.cosmodokuPlaceOpen(PL,1,camp));
  for(let i=0;i<4;i++)camp.lv[PL[0].missions[i].id]={s:2,t:100};assert.ok(G.cosmodokuMissionOpen(PL,0,4,camp));assert.ok(!G.cosmodokuMissionOpen(PL,0,5,camp));assert.ok(!G.cosmodokuPlaceOpen(PL,1,camp));
  camp.lv[PL[0].missions[4].id]={s:3,t:90};assert.ok(G.cosmodokuPlaceOpen(PL,1,camp));assert.ok(G.cosmodokuMissionOpen(PL,1,0,camp));assert.equal(G.cosmodokuCampStars(camp),11);
  assert.ok(!G.cosmodokuPlaceOpen(PL,2,camp),'der Erdorbit wartet auf den Mond')});
test('Jedes Rätsel der Kampagne lässt sich in unter einer Sekunde prüfen',()=>{for(const[,m]of all){const t=Date.now();G.cosmodokuCheck(m.def);assert.ok(Date.now()-t<1000,m.id)}});

test('Komplizen: leichte Fälle geben beim falschen Paar einen Hinweis, schwerere nicht',()=>{const two=all.filter(([,m])=>m.def.two).map(([,m])=>m.def);
  assert.ok(two.some(d=>!G.cosmodokuPairStrict(d))&&two.some(d=>G.cosmodokuPairStrict(d)));for(const d of two)assert.equal(G.cosmodokuPairStrict(d),d.diff!=='leicht');
  assert.equal(G.cosmodokuPairStrict({diff:'knifflig'}),false,'nur bei Komplizen')});
test('Schwierigkeitskurve: Innerhalb eines Orts wird die Zielzeit des KI-Spielers nicht deutlich kürzer (die Rückreise ist ein Querschnitt und folgt der Geschichte)',()=>{for(const p of PL.filter(p=>p.id!=='rueckreise')){const t=p.missions.map(m=>m.def.par);
  for(let i=1;i<t.length;i++)assert.ok(t[i]>=t[i-1]*.9,p.id+' Auftrag '+(i+1)+': '+t[i]+' nach '+t[i-1])}});

test('Einführung: kleiner Fall mit eindeutiger Lösung, Atlas allein in der Werkstatt',()=>{const C=G.cosmodokuCheck(G.COSMODOKU_TUT);assert.ok(C.unique&&C.logical);assert.deepEqual(C.culprits,['Atlas']);
  assert.equal(C.solution.Vega,1);assert.equal(C.solution.Orion,7);assert.ok(!Object.values(C.solution).includes(2),'Feld 2 bleibt leer')});

/* ---------- Rückreise: jede Station mit ihrer Regel, drei Lügnerstufen ---------- */
const R=Object.fromEntries(PL.find(p=>p.id==='rueckreise').missions.map(m=>[m.id,m.def]));
test('Rückreise: Stationen und Regeln in der Reihenfolge der Geschichte',()=>{
  assert.deepEqual(Object.values(R).map(d=>d.theme),['saturn','ares','ares','ares','orbit','erde']);
  assert.ok(R['rueck-1'].cap===2&&R['rueck-1'].noTouch&&R['rueck-1'].crew.length===16,'volle Besatzung am Saturn');
  assert.equal(R['rueck-2'].tracks.length,2,'Erdspuren');assert.ok(R['rueck-3'].shade&&R['rueck-3'].shade.length>3,'Funkschatten hinter den Wassertanks');
  assert.ok(R['rueck-4'].fog>0,'Sensorrauschen');assert.equal(R['rueck-5'].decks,2,'Hestia mit zwei Decks');
  assert.ok(R['rueck-6'].map.join('').includes('Z')&&R['rueck-6'].mods.Z==='garten'&&!R['rueck-6'].map.join('').includes('#'),'Erde: Garten statt Außenflächen');
  for(const id of ['rueck-1','rueck-6'])assert.ok(!R[id].crew.includes('Mira')||id==='rueck-1','Mira und Theia bleiben am Saturn');
  assert.ok(!R['rueck-6'].crew.includes('Theia'))});
test('Rückreise: Lügner Stufe 1, 2 und 3 mit der Frage „Wer hat gelogen?“',()=>{
  const want={'rueck-3':[1,'Pollux'],'rueck-5':[2,'Rigel'],'rueck-6':[3,'Elara']};
  for(const[id,[lvl,who]]of Object.entries(want)){const d=R[id],C=G.cosmodokuCheck(d);assert.equal(d.liar,lvl,id);assert.equal(d.ask,'luege',id);
    assert.equal(C.liar,who,id);assert.deepEqual(C.culprits,[who],id);assert.ok(C.liarOk&&C.unique&&C.logical,id)}
  const P3=G.cosmodokuPrep(R['rueck-3']),F3=R['rueck-3'].clues[R['rueck-3'].lies[0]];assert.equal(F3.k,'lit','Pollux behauptet, Funkkontakt gehabt zu haben');
  const F5=R['rueck-5'].clues[R['rueck-5'].lies[0]];assert.deepEqual([F5.k,F5.a[1]],['deck',0],'Rigel behauptet „Oberdeck“');
  const C5=G.cosmodokuCheck(R['rueck-5']),P5=G.cosmodokuPrep(R['rueck-5']);assert.equal(P5.deckOf[C5.solution.Rigel],1);assert.equal(P5.mods[P5.modOf[C5.solution.Rigel]],'lager','Rigel war im Lager auf dem Unterdeck');
  const d6=R['rueck-6'];assert.deepEqual(d6.lies,d6.clues.map((c,i)=>G.cosmodokuSpeaker(c)==='Elara'?i:-1).filter(i=>i>=0),'alle Aussagen von Elara sind gelogen');
  assert.ok(d6.lies.length>=2)});
test('Lügner unterwegs: Mond und Erdorbit Stufe 1, Gürtel und Europa Stufe 2, Saturn Stufe 3, der Mars ohne Lügen',()=>{const want={mond:1,orbit:1,guertel:2,europa:2,saturn:3};
  for(const p of PL.filter(p=>p.id!=='rueckreise')){const L=p.missions.filter(m=>m.def.liar);
    if(!want[p.id]){assert.equal(L.length,0,p.id);continue}assert.ok(L.length>=1,p.id+': ein Lügnerfall');for(const m of L){assert.equal(m.def.liar,want[p.id],m.id);
      const C=G.cosmodokuCheck(m.def);assert.ok(C.liarOk&&C.liar&&!C.culprits.includes(C.liar),m.id+': Lügner eindeutig und nicht der Täter');
      assert.ok(m.epilog.includes(G.cosmodokuName(C.liar)),m.id+': Bordbericht nennt den Lügner')}}});
test('Staubspuren auf dem Mars: Auftrag 1 und 2 zeigen frische Abdrücke, nie im Raum des Täters',()=>{const M=PL[0].missions;
  M.forEach((m,i)=>assert.equal(!!(m.def.tracks&&m.def.tracks.length),i<2,m.id));
  for(const m of M.slice(0,2)){const C=G.cosmodokuCheck(m.def),P=G.cosmodokuPrep(m.def),A=m.def.crew.map(id=>C.solution[id]);
    for(const t of m.def.tracks){assert.ok(A.includes(t),m.id+': auf der Spur stand jemand');assert.notEqual(P.modOf[t],m.def.culpritMod,m.id+': keine Spur beim Täter')}
    assert.ok(/Staub/.test(m.story),m.id+': Logbuch erklärt die Spuren')}});
test('Eisnebel mit Wissensbedingung: Jeder Hinweis im Nebel nennt eine andere Person, deren Feld die Hinweise davor schon sicher verraten',()=>{
  const fogged=all.map(([,m])=>m.def).filter(d=>d.fog).concat([G.cosmodokuSpecial('2026-12-11'),G.cosmodokuGenerate(7,'mittel',99,{fog:true})].filter(d=>d&&d.fog));assert.ok(fogged.length>=6);
  for(const d of fogged){const keys=G.cosmodokuFogKeys(d),P=G.cosmodokuPrep(d),C=G.cosmodokuCheck(d);assert.equal(keys.length,d.clues.length-d.fog);assert.equal(new Set(keys).size,keys.length,'jede Person höchstens einmal');
    keys.forEach((id,j)=>{assert.ok(id,'Bedingung vorhanden');const L=G.cosmodokuLogic(P,P.clues.slice(0,d.fog+j));const k=P.pidx[id];
      assert.equal(L.D[k].length,1,id+' liegt mit den Hinweisen davor fest');assert.equal(L.D[k][0],C.solution[id])})}});

/* ---------- Grundregel Raum: höchstens eine Person pro Raum, Ausnahmen nur mit Grund in der Geschichte ---------- */
test('Grundregel Raum: Ohne Sonderregel steht in jedem Raum höchstens eine Person, geteilt wird nur, wo die Geschichte es erklärt',()=>{
  const teilen=new Set(['mars-5','mond-5','rueck-1','rueck-5','rueck-6']);
  for(const[p,m]of all){const d=m.def,C=G.cosmodokuCheck(d),P=G.cosmodokuPrep(d),geteilt=['orbit','guertel','saturn'].includes(p.id)||teilen.has(m.id);
    assert.equal(!!d.teilen,geteilt,m.id+': Sonderregel geteilte Räume');
    if(!geteilt){const rooms=d.crew.map(id=>P.modOf[C.solution[id]]);assert.equal(new Set(rooms).size,rooms.length,m.id+': eine Person pro Raum');
      assert.ok(!d.clues.some(c=>['same','diff','alone'].includes(c.k)),m.id+': keine Raumaussagen, die die Grundregel schon beantwortet')}}});
test('Bordregel des Falls: Grundregel, geteilte Räume, zwei Decks oder volle Besatzung',()=>{
  const key=id=>G.cosmodokuRuleKey(all.find(([,m])=>m.id===id)[1].def);
  assert.equal(key('mars-1'),'basis');assert.equal(key('mars-5'),'geteilt');assert.equal(key('orbit-1'),'decks');assert.equal(key('saturn-1'),'voll');assert.equal(key('guertel-1'),'geteilt')});
test('Stufe 1 bis 5 aus der Zielzeit, jedes Kapitel hat eine Spanne',()=>{for(const[,m]of all){const l=G.cosmodokuLevel(m.def);assert.ok(l>=1&&l<=5,m.id)}
  assert.equal(G.cosmodokuLevel({par:315}),1);assert.equal(G.cosmodokuLevel({par:320}),2);assert.equal(G.cosmodokuLevel({par:1500}),5)});

test('Keine Abkürzung: Keine Aussage und kein Paar von Aussagen legt allein fest, wer im Zielraum war',()=>{for(const[,m]of all){const d=m.def,P=G.cosmodokuPrep(d),T=d.liar?G.cosmodokuTruth(P,d.clues,G.cosmodokuLies(d)):d.clues;assert.ok(!G.cosmodokuShortcut(P,T),m.id)}});
