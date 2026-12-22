/* Regeltests für Cosmodoku: Regeln, Löser, Generator, Wertung, Kalender und Erfolge. Jede Regel aus core.js bekommt hier mindestens einen Test. */
const test=require('node:test'),assert=require('node:assert/strict'),path=require('path'),fs=require('fs'),crypto=require('crypto');
const G=require(path.join(__dirname,'..','..','games','cosmodoku','core.js'));
const F=G.COSMODOKU_FALL1;
const{valid}=require('./cosmodoku-helpers.js');

test('Fall 1 hat genau eine Lösung, ist ohne Raten lösbar und Atlas war es',()=>{const C=valid(F,'Fall 1');assert.equal(C.culprit,'Atlas');
  assert.deepEqual(C.solution,{Vega:15,Orion:18,Lyra:28,Atlas:32,Nova:7,Kepler:5})});
test('Ohne den letzten Hinweis ist Fall 1 nicht mehr eindeutig',()=>{const P=G.cosmodokuPrep(F);assert.ok(G.cosmodokuCount(P,P.clues.slice(0,-1),5).count>1)});
test('Außenfelder und sperrende Objekte sind nicht begehbar, Kojen und Sitze schon',()=>{const P=G.cosmodokuPrep(F);
  assert.equal(P.walk[11],false,'F2 ist draußen');assert.equal(P.walk[1],false,'Spind');assert.equal(P.walk[33],false,'Sauerstoffanlage');assert.equal(P.walk[0],true,'Koje');assert.equal(P.walk[9],true,'Sitz')});
test('Hinweistexte nennen Ort, Objekt, Personen und Funkschatten',()=>{const P=G.cosmodokuPrep(F);
  assert.equal(G.cosmodokuClueText(P,P.clues[1]),'Orion war im Gewächshaus.');assert.equal(G.cosmodokuClueText(P,P.clues[0]),'Nova stand direkt neben dem Spind.');
  assert.equal(G.cosmodokuClueText(P,{k:'diag',a:['Vega','Nova']}),'Vega stand schräg neben Nova.');assert.equal(G.cosmodokuClueText(P,{k:'shade',a:['Lyra']}),'Lyra war im Funkschatten.');
  assert.equal(G.cosmodokuClueText(P,{k:'lit',a:['Lyra']}),'Lyra hatte Funkkontakt.');assert.equal(G.cosmodokuClueText(P,{k:'notin',a:['Vega','G']}),'Vega war nicht im Gewächshaus.');
  for(const k of['in','notin','on','next','same','diff','north','west','diag','alone','shade','lit'])assert.ok(G.cosmodokuClueText(P,{k,a:['Vega',k==='on'?'koje':k==='next'?'spind':['in','notin'].includes(k)?'G':'Nova']}).length>10,k)});
test('Funkschatten: shade und lit gelten genau für die schraffierten Felder',()=>{const P=G.cosmodokuPrep(Object.assign({},F,{shade:[0,1,6]}));
  assert.ok(G.cosmodokuHolds(P,{k:'shade',a:['Vega']},[6,0,0,0,0,0]));assert.ok(!G.cosmodokuHolds(P,{k:'lit',a:['Vega']},[6,0,0,0,0,0]));assert.ok(G.cosmodokuHolds(P,{k:'lit',a:['Vega']},[7,0,0,0,0,0]))});
test('cosmodokuSolved erkennt nur die richtige Aufstellung',()=>{const C=G.cosmodokuCheck(F);assert.equal(G.cosmodokuSolved(F,C.solution),true);assert.equal(G.cosmodokuSolved(F,Object.assign({},C.solution,{Vega:14})),false)});
test('Gleicher Startwert ergibt das gleiche Rätsel, auch mit Funkschatten und Nebel',()=>{assert.deepEqual(G.cosmodokuGenerate(8,'mittel',4711),G.cosmodokuGenerate(8,'mittel',4711));
  const o={goal:'probe',theme:'mond',funk:true,fog:true};assert.deepEqual(G.cosmodokuGenerate(7,'mittel',99,o),G.cosmodokuGenerate(7,'mittel',99,o))});
test('Simulationen von 6×6 bis 10×10 in jeder Stufe sind spielbar',()=>{for(const N of[6,7,8,9,10])for(const d of G.COSMODOKU_DIFFS)for(const seed of[1,2,3]){const def=G.cosmodokuGenerate(N,d,seed*1009+N);assert.ok(def,`${N} ${d}`);assert.equal(def.crew.length,N);valid(def,`${N}×${N} ${d} ${seed}`)}});
test('Jedes Ziel und jeder Ort lässt sich erzeugen',()=>{for(const goal of Object.keys(G.COSMODOKU_GOALS))for(const theme of Object.keys(G.COSMODOKU_THEMES)){const def=G.cosmodokuGenerate(7,'mittel',31,{goal,theme,funk:theme==='mond'});
  valid(def,goal+' '+theme);if(theme==='mond'){assert.ok(def.shade.length>3,'Funkschatten vorhanden');assert.ok(def.shade.every(i=>def.map[Math.floor(i/7)][i%7]!=='#'),'Funkschatten nur in der Basis')}}});
test('Nebel: die Reihenfolge trägt bis zum Schluss, mit weniger lesbaren Hinweisen als insgesamt',()=>{for(const seed of[5,6,7,8]){const def=G.cosmodokuGenerate(7,'mittel',seed,{fog:true});
  assert.ok(def.fog>=2&&def.fog<def.clues.length,'Nebel verdeckt etwas');valid(def,'Nebel '+seed);const P=G.cosmodokuPrep(def);
  for(let k=0;def.fog+k<=def.clues.length;k++)assert.ok(G.cosmodokuLogic(P,def.clues.slice(0,def.fog+k)).fixed>=Math.min(k+1,7),'Stufe '+k)}});
test('Die Logikprüfung behauptet nie eine Lösung, wo es mehrere gibt',()=>{/* Gegenprobe: Hinweise weglassen, dann muss logisch gelöst immer auch eindeutig heißen */
  for(const seed of[11,12,13,14,15,16]){const def=G.cosmodokuGenerate(7+seed%3,'mittel',seed),P=G.cosmodokuPrep(def);
    for(let i=0;i<def.clues.length;i++){const less=def.clues.filter((_,j)=>j!==i),L=G.cosmodokuLogic(P,less),C=G.cosmodokuCount(P,less,2);if(L.solved)assert.equal(C.count,1,'logisch gelöst heißt eindeutig');assert.ok(C.count>=1,'die echte Lösung bleibt erhalten')}}});
test('Neue Rätselarten: zwei Decks, Komplizen und volle Besatzung sind in jeder Stufe spielbar',()=>{
  for(const d of G.COSMODOKU_DIFFS)for(const seed of[1,2]){valid(G.cosmodokuGenerate(5+seed%2,d,seed,{decks:2}),'Decks '+d+seed);valid(G.cosmodokuGenerate(7+seed,d,seed,{two:true}),'Komplizen '+d+seed);valid(G.cosmodokuGenerate(8,d,seed,{cap:2}),'Voll '+d+seed)}});
test('Volle Besatzung: zwei pro Zeile und Spalte, ohne Berührung, und die Gegenprobe erkennt eine Berührung',()=>{const def=G.cosmodokuGenerate(8,'leicht',4,{cap:2}),P=G.cosmodokuPrep(def);
  assert.equal(def.crew.length,16);assert.ok(G.cosmodokuTouch(P,0,P.W+1),'schräg berührt');assert.ok(!G.cosmodokuTouch(P,0,2),'zwei Felder Abstand berührt nicht');assert.ok(G.cosmodokuCompat(P,0,2),'gleiche Zeile ist erlaubt')});
test('Zwei Decks: Zeilen und Spalten gelten je Deck, Hinweise nennen das Deck',()=>{const def=G.cosmodokuGenerate(5,'leicht',9,{decks:2}),P=G.cosmodokuPrep(def);
  assert.equal(P.W,10);assert.equal(def.map[0].length,10);assert.ok(G.cosmodokuCompat(P,0,6),'gleiche Zeile, anderes Deck');assert.ok(!G.cosmodokuCompat(P,0,3),'gleiche Zeile, gleiches Deck');
  assert.equal(G.cosmodokuClueText(P,{k:'deck',a:['Vega',1]}),'Vega war auf dem Unterdeck.')});
test('Zielzeit wächst mit der Brettgröße, Sterne folgen Zeit, Tipps und Fehlverdacht',()=>{const a=G.cosmodokuPar(G.cosmodokuGenerate(6,'mittel',3)),b=G.cosmodokuPar(G.cosmodokuGenerate(10,'mittel',3));
  assert.ok(b>a,'10×10 dauert länger');assert.equal(a%5,0);assert.equal(G.cosmodokuStars(100,0,0,120),3);assert.equal(G.cosmodokuStars(130,0,0,120),2);assert.equal(G.cosmodokuStars(100,1,0,120),2);
  assert.equal(G.cosmodokuStars(100,0,1,120),2);assert.equal(G.cosmodokuStars(250,0,0,120),1);assert.equal(G.cosmodokuStars(100,2,0,120),1)});
test('Kalender: Wochentag, Wochenbeginn und Datumsrechnung',()=>{assert.equal(G.cosmodokuWeekday('2026-12-07'),0,'Montag');assert.equal(G.cosmodokuWeekday('2026-12-13'),6,'Sonntag');
  assert.equal(G.cosmodokuWeekStart('2026-12-10'),'2026-12-07');assert.equal(G.cosmodokuWeekStart('2027-01-03'),'2026-12-28');assert.equal(G.cosmodokuDateOf(G.cosmodokuDayNo('2028-02-29')+1),'2028-03-01')});
test('Serie zählt Tage am Stück, auch über Monats- und Jahreswechsel',()=>{const d=['2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-05'];
  assert.deepEqual(G.cosmodokuStreak(d,'2027-01-01'),{cur:4,best:4});assert.deepEqual(G.cosmodokuStreak(d,'2027-01-02'),{cur:4,best:4});assert.deepEqual(G.cosmodokuStreak(d,'2027-01-03'),{cur:0,best:4});
  assert.deepEqual(G.cosmodokuStreak(d,'2027-01-05'),{cur:1,best:4});assert.deepEqual(G.cosmodokuStreak([],'2027-01-05'),{cur:0,best:0})});
test('Sternbilder: zwölf mit sieben Sternen, Linien im Bild, Texte vollständig',()=>{assert.equal(G.COSMODOKU_SKY.length,12);const ids=new Set();
  for(const s of G.COSMODOKU_SKY){assert.ok(!ids.has(s.id),s.id);ids.add(s.id);assert.equal(s.stars.length,7,s.name);assert.equal(new Set(s.stars.map(x=>x[2])).size,7,s.name+': Namen eindeutig');
    for(const[a,b]of s.lines)assert.ok(a>=0&&a<7&&b>=0&&b<7&&a!==b,s.name);for(const[x,y]of s.stars.concat(s.obj?[s.obj]:[]))assert.ok(x>=0&&x<=100&&y>=0&&y<=80,s.name);
    assert.ok(s.months.length>=2&&s.months.every(m=>m>=1&&m<=12),s.name);for(const k of['see','myth','fact'])assert.ok(s[k].length>60&&!/[–—]/.test(s[k]),s.name+' '+k)}});
test('Sternbilder: jede Woche ein anderes, passend zur Jahreszeit, alle kommen vor',()=>{let prev=null;const seen={};
  for(let d=G.cosmodokuDayNo('2026-01-05');d<G.cosmodokuDayNo('2031-01-01');d+=7){const ws=G.cosmodokuDateOf(d),s=G.cosmodokuSkyOf(ws),m=+G.cosmodokuDateOf(d+3).slice(5,7);
    assert.ok(s.months.includes(m),ws+' '+s.id);assert.notEqual(s.id,prev,ws);prev=s.id;seen[s.id]=(seen[s.id]||0)+1}
  for(const s of G.COSMODOKU_SKY)assert.ok(seen[s.id]>=5,s.id);
  assert.equal(G.cosmodokuSkyOf('2027-01-04').id,G.cosmodokuSkyOf('2027-01-04').id);assert.ok(G.cosmodokuSkyOf('2025-06-02'),'auch vor 2026 gibt es eines')});
test('Erfolge: neue Erfolge werden einmal erkannt, die Fortschritte bleiben im Rahmen',()=>{const s={solved:1,clean:0,big:0,days:['2027-01-01'],streakBest:1,funkBest:55,specials:['nebel'],allToday:0,campStars:3,places:[],perfectPlace:0,skies:0,skyKinds:0};
  const fresh=G.cosmodokuAchNew(s,{});assert.deepEqual(fresh.sort(),['day1','first','funk60']);assert.deepEqual(G.cosmodokuAchNew(s,{first:1,day1:1,funk60:1}),[]);
  const ids=G.COSMODOKU_ACH_ALL.map(a=>a[0]);assert.equal(new Set(ids).size,ids.length,'Kennungen eindeutig');for(const a of G.COSMODOKU_ACH_ALL){const[h,n]=a[3](s);assert.ok(Number.isFinite(h)&&n>=1,a[0])}});
test('Der Generator bleibt stabil (festgehaltener Stand)',()=>{const sig=d=>crypto.createHash('sha1').update(JSON.stringify(d)).digest('hex').slice(0,16);
  const now={};for(const N of[6,8,10])for(const d of G.COSMODOKU_DIFFS)now[N+'-'+d]=sig(G.cosmodokuGenerate(N,d,20261203));
  now.funk=sig(G.cosmodokuGenerate(7,'mittel',20261203,{goal:'probe',theme:'mond',funk:true}));now.decks=sig(G.cosmodokuGenerate(5,'mittel',20261203,{decks:2}));now.two=sig(G.cosmodokuGenerate(8,'mittel',20261203,{two:true}));now.voll=sig(G.cosmodokuGenerate(8,'mittel',20261203,{cap:2}));now.nebel=sig(G.cosmodokuGenerate(7,'mittel',20261203,{fog:true,goal:'vorrat'}));
  const f=path.join(__dirname,'..','golden','cosmodoku-puzzles.json');if(process.env.UPDATE_GOLDEN||!fs.existsSync(f))fs.writeFileSync(f,JSON.stringify(now,null,1));
  assert.deepEqual(now,JSON.parse(fs.readFileSync(f,'utf8')))});

test('KI-Spieler löst wie ein Mensch: jeder Kampagnenfall wird fertig, schneller Spieler ist schneller als gründlicher',()=>{const{COSMODOKU_PLACES}=require('../../games/cosmodoku/missions.js');
  for(const p of COSMODOKU_PLACES)for(const m of p.missions.slice(0,3)){const d=Object.assign({},m.def,{par:0});const r=G.cosmodokuHuman(d,'normal',2);assert.ok(r.done,m.id);assert.ok(r.time>30,m.id);
    assert.ok(G.cosmodokuHumanStats(d,'schnell',3).median<G.cosmodokuHumanStats(d,'gruendlich',3).median,m.id)}});
test('KI-Spieler: Zielzeit der Kampagne ist eingetragen und passt zum KI-Spieler',()=>{const{COSMODOKU_PLACES}=require('../../games/cosmodoku/missions.js');
  for(const p of COSMODOKU_PLACES)for(const m of p.missions){assert.ok(m.def.par>=60&&m.def.par%5===0,m.id);assert.ok(m.def.est[0]<m.def.par&&m.def.par<m.def.est[1],m.id)}
  const m=COSMODOKU_PLACES[1].missions[2],d=Object.assign({},m.def);delete d.par;assert.equal(G.cosmodokuPar(d),m.def.par,'Neu gerechnet ergibt dieselbe Zielzeit: node tools/cosmodoku-par.js')});
test('KI-Spieler: Fälle des Tages bekommen eine Zielzeit ohne Vorberechnung',()=>{for(const day of['2026-12-07','2026-12-12','2026-12-13']){const d=G.cosmodokuDaily(day),t=Date.now(),par=G.cosmodokuPar(d);
  assert.ok(par>=60&&par%5===0,day);assert.ok(Date.now()-t<3000,'schnell genug')}});

test('Grundregel Raum im Generator: jeder Raum genau eine Person, zwei Decks, volle Besatzung und Komplizen teilen Räume',()=>{
  for(let s=1;s<=8;s++){const d=G.cosmodokuGenerate(7,'mittel',s);const C=G.cosmodokuCheck(d),P=G.cosmodokuPrep(d);assert.ok(!d.teilen&&P.einzeln);
    const rooms=d.crew.map(id=>P.modOf[C.solution[id]]);assert.equal(new Set(rooms).size,rooms.length,'eine Person pro Raum');assert.equal(G.cosmodokuRooms(P).length,rooms.length,'jeder Raum besetzt')}
  for(const o of[{decks:2},{cap:2},{two:true},{q:{k:'zeuge'}}]){const d=G.cosmodokuGenerate(o.cap?8:6,'mittel',3,o);if(d)assert.ok(d.teilen,JSON.stringify(o))}});
test('Grundregel Raum in der Logik: Zwei im selben Raum gibt es nicht, und wer als Einziger einen Raum erreicht, steht dort',()=>{
  const d=G.cosmodokuGenerate(6,'mittel',5),P=G.cosmodokuPrep(d),C=G.cosmodokuCheck(d),[a,b]=d.crew,v=C.solution[a];
  const w=P.free.find(x=>x!==v&&P.modOf[x]===P.modOf[v]&&P.rowKey[x]!==P.rowKey[v]&&P.colKey[x]!==P.colKey[v]);if(w!=null)assert.ok(!G.cosmodokuCompat(P,v,w));
  const L=G.cosmodokuLogic(P,[]);assert.ok(!L.dead);
  const T=Object.assign({},d,{teilen:true}),PT=G.cosmodokuPrep(T);assert.ok(!PT.einzeln);if(w!=null)assert.ok(G.cosmodokuCompat(PT,v,w))});
