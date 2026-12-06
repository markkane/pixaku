/* Regeltests für den Tagesdienst von Cosmodoku: Jedes Rätsel, das an einem Tag bis Ende 2027 ausgegeben wird, muss spielbar sein.
   Fall des Tages, Funkspruch und Sonderregel sind für alle gleich und entstehen nur aus dem Datum. */
const test=require('node:test'),assert=require('node:assert/strict'),path=require('path');
const G=require(path.join(__dirname,'..','..','games','cosmodoku','core.js'));
const days=[];for(let n=G.cosmodokuDayNo('2026-12-01');n<=G.cosmodokuDayNo('2027-12-31');n++)days.push(G.cosmodokuDateOf(n));
function playable(def,name){const C=G.cosmodokuCheck(def),goal=G.cosmodokuGoal(def);assert.ok(C.unique&&C.logical&&C.culprit&&C.fogOk,name);
  assert.equal(Object.values(def.obj).filter(o=>o===goal.obj).length,1,name+': Zielobjekt genau einmal')}

test('Fall des Tages: an jedem Tag spielbar, Größe nach Wochentag',()=>{for(const d of days){const def=G.cosmodokuDaily(d);playable(def,d);assert.equal(def.N,G.COSMODOKU_DAYPLAN[G.cosmodokuWeekday(d)][0],d);assert.equal(def.key,'day-'+d)}});
test('Funkspruch: an jedem Tag ein spielbares 6×6',()=>{for(const d of days){const def=G.cosmodokuFunk(d);playable(def,'Funk '+d);assert.equal(def.N,6)}});
test('Sonderregel: an jedem Tag spielbar, Nebel trägt, die Regel wechselt reihum',()=>{for(const d of days){const def=G.cosmodokuSpecial(d),sp=G.cosmodokuSpecialOf(d);playable(def,'Regel '+d);
  assert.deepEqual(def.rules,[sp.id]);if(sp.id==='nebel')assert.ok(def.fog>=2&&def.fog<def.clues.length,d+': Nebel verdeckt etwas');else assert.equal(def.fog,undefined)}
  assert.equal(new Set(days.slice(0,4).map(d=>G.cosmodokuSpecialOf(d).id)).size,4,'vier Tage, vier Regeln')});
test('Knappe Meldung: überwiegend Hinweise über zwei Personen',()=>{let two=0,all=0;for(const d of days.slice(0,120)){if(G.cosmodokuSpecialOf(d).id!=='knapp')continue;const def=G.cosmodokuSpecial(d);all+=def.clues.length;two+=def.clues.filter(c=>c.a.length===2&&!['in','notin','on','next'].includes(c.k)).length}
  assert.ok(two/all>.5,'mehr als die Hälfte über zwei Personen: '+two+'/'+all)});
test('Tagesrätsel sind für alle gleich und an jedem Tag verschieden',()=>{assert.deepEqual(G.cosmodokuDaily('2027-03-03'),G.cosmodokuDaily('2027-03-03'));
  assert.notDeepEqual(G.cosmodokuDaily('2027-03-03').map,G.cosmodokuDaily('2027-03-10').map)});

test('Teilen: Text ohne Lösung, mit Datum, Sternen und Sternbild',()=>{const t=G.cosmodokuShareText({mode:'day',date:'2026-12-07',N:8,diff:'mittel',time:252,tips:0,stars:3,lit:[true,false,false,false,false,false,false],skyName:'Zwillinge',streak:5});
  assert.match(t,/Fall des Tages Mo 7\.12\./);assert.match(t,/★★★ in 4:12 · ohne Tipp/);assert.match(t,/Zwillinge: ●○○○○○○/);assert.match(t,/Serie: 5 Tage/);
  const c=G.cosmodokuShareText({mode:'camp',place:'Mars',mi:3,title:'Test',time:61,stars:2,comet:false});assert.match(c,/Mars 3/);assert.match(c,/★★☆ in 1:01/);
  for(const n of G.COSMODOKU_CREW.map(x=>x.id))assert.ok(!t.includes(n),'kein Name verrät die Lösung')});
