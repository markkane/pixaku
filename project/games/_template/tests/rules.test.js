/* Regeltests für __NAME__. Jede Regel aus core.js bekommt hier mindestens einen Test. */
const test=require('node:test'),assert=require('node:assert/strict'),path=require('path');
const G=require(path.join(__dirname,'..','..','games','__ID__','core.js'));
test('Gleicher Startwert ergibt das gleiche Spiel',()=>{const a=G.__ID__New(7),b=G.__ID__New(7);assert.deepEqual(a,b);assert.ok(a.lit>=0&&a.lit<G.__ID___SIZE*G.__ID___SIZE)});
test('Treffer bringt einen Punkt und eine neue Runde',()=>{const s=G.__ID__New(7);assert.equal(G.__ID__Tap(s,s.lit),true);assert.equal(s.score,1);assert.equal(s.round,1);assert.equal(s.over,false)});
test('Falscher Tipp beendet das Spiel, danach zählt nichts mehr',()=>{const s=G.__ID__New(7),w=(s.lit+1)%(G.__ID___SIZE*G.__ID___SIZE);assert.equal(G.__ID__Tap(s,w),false);assert.equal(s.over,true);assert.equal(G.__ID__Tap(s,s.lit),false);assert.equal(s.score,0)});
