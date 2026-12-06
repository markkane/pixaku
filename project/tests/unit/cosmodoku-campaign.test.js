/* Regeltests für die Kampagne von Cosmodoku: Jeder Auftrag ist spielbar, passt zu seiner Geschichte und zu den Regeln seines Orts. Die Freischaltung folgt festen Regeln. */
const test=require('node:test'),assert=require('node:assert/strict'),path=require('path');
const G=require(path.join(__dirname,'..','..','games','cosmodoku','core.js')),{COSMODOKU_PLACES:PL}=require(path.join(__dirname,'..','..','games','cosmodoku','missions.js'));
const{valid}=require('./cosmodoku-helpers.js');
const all=PL.flatMap(p=>p.missions.map(m=>[p,m]));

test('Sechs Orte auf der Karte, jeder mit sechs Aufträgen',()=>{assert.equal(PL.length,6);assert.deepEqual(PL.map(p=>p.missions.length),[6,6,6,6,6,6]);
  for(const p of PL){assert.ok(p.name&&p.base&&p.rule&&p.ruleText&&p.intro.length>60,p.id);if(p.missions.length)assert.ok(p.outro.length>40,p.id+': Abschlusstext')}
  const ids=all.map(([,m])=>m.id);assert.equal(new Set(ids).size,ids.length,'Kennungen eindeutig')});
test('Jeder Auftrag ist eindeutig, ohne Raten lösbar und hat genau einen Täter',()=>{for(const[p,m]of all)valid(m.def,m.id)});
test('Der Epilog nennt zuerst den Täter, bei Komplizen zuerst beide',()=>{const names=G.COSMODOKU_CREW.map(c=>c.id);for(const[,m]of all){const C=G.cosmodokuCheck(m.def),
  first=[...new Set(m.epilog.split(/[^A-Za-zÄÖÜäöüß]+/).filter(w=>names.includes(w)))].slice(0,C.culprits.length);
  assert.deepEqual(first.sort(),C.culprits.slice().sort(),m.id);assert.ok(m.title&&m.story.length>60,m.id)}});
test('Ort und Regeln passen: Mars mit Staubsturm, Mond mit Funkschatten und mindestens zwei Hinweisen dazu',()=>{for(const[p,m]of all){const def=m.def;assert.equal(def.theme||'mars',p.id,m.id);
  if(p.id==='mond'){assert.ok(def.shade&&def.shade.length>3,m.id);assert.ok(def.clues.filter(c=>c.k==='shade'||c.k==='lit').length>=2,m.id)}else assert.equal(def.shade,undefined,m.id);
  assert.equal(!!def.decks,p.id==='orbit',m.id+': zwei Decks nur im Erdorbit');if(def.decks)assert.ok(def.clues.some(c=>c.k==='deck'),m.id+': mindestens ein Hinweis zum Deck');
  assert.equal(!!def.two,p.id==='guertel',m.id+': Komplizen nur im Gürtel');assert.equal(!!def.fog,p.id==='europa',m.id+': Eisnebel nur auf Europa');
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
test('Schwierigkeitskurve: Innerhalb eines Orts wird die Zielzeit des KI-Spielers nicht deutlich kürzer',()=>{for(const p of PL){const t=p.missions.map(m=>m.def.par);
  for(let i=1;i<t.length;i++)assert.ok(t[i]>=t[i-1]*.9,p.id+' Auftrag '+(i+1)+': '+t[i]+' nach '+t[i-1])}});

test('Einführung: kleiner Fall mit eindeutiger Lösung, Atlas allein in der Werkstatt',()=>{const C=G.cosmodokuCheck(G.COSMODOKU_TUT);assert.ok(C.unique&&C.logical);assert.deepEqual(C.culprits,['Atlas']);
  assert.equal(C.solution.Vega,1);assert.equal(C.solution.Orion,7);assert.ok(!Object.values(C.solution).includes(2),'Feld 2 bleibt leer')});
