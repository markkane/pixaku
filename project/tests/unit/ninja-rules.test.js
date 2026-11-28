/* Regeln von Ninja Gewinner 2033: Parcours, Physik, Bot, Wertung. */
const test=require('node:test'),assert=require('node:assert');
const N=require('../../games/ninja/core.js');
const run=(seed,inp,max=60)=>{const S=N.ninjaNew(seed);let n=0;const ev=[];while(!S.done&&n<max*120){N.ninjaTick(S,inp(S));ev.push(...S.ev);S.ev.length=0;n++}return{S,ev}};
test('ninja: Parcours hat fünf Abschnitte in lückenloser Reihenfolge',()=>{const C=N.ninjaCourse();assert.deepStrictEqual(C.zones.map(z=>z.id),['start','steps','beam','bars','wall']);
  for(let i=1;i<C.zones.length;i++)assert.strictEqual(C.zones[i].x0,C.zones[i-1].x1);for(const z of C.zones)assert.ok(N.ninjaGround(C,z.cp,0),'Rücksetzpunkt von '+z.id+' steht auf Boden')});
test('ninja: Bot schafft den Parcours mit jedem Startwert ohne Sturz',()=>{for(let s=1;s<=8;s++){const{S}=run(s,N.ninjaBot);assert.ok(S.done,'Startwert '+s);assert.strictEqual(S.falls,0);assert.ok(S.t>10&&S.t<20,'Zeit '+S.t)}});
test('ninja: gleicher Startwert ergibt gleichen Lauf',()=>{assert.strictEqual(run(3,N.ninjaBot).S.t,run(3,N.ninjaBot).S.t)});
test('ninja: Bot verbindet Stangen im Flow',()=>{const{S,ev}=run(2,N.ninjaBot);assert.ok(S.perfect>=2);assert.ok(ev.includes('flow'));assert.ok(ev.indexOf('top')<ev.indexOf('buzz'))});
test('ninja: ohne Eingabe fällt die Figur ins Wasser und startet am Abschnitt neu',()=>{const S=N.ninjaNew(1);let ev=[];for(let i=0;i<120*4&&!S.falls;i++){N.ninjaTick(S,{down:false,tap:false,ix:0});ev.push(...S.ev);S.ev.length=0}
  assert.strictEqual(S.falls,1);assert.ok(ev.includes('fall'));assert.ok(S.x<6,'steht wieder vor den Inseln');assert.ok(S.t>0,'Uhr läuft weiter')});
test('ninja: auf dem Balken ohne Gegensteuern kippt die Figur',()=>{const S=N.ninjaNew(4);const z=S.C.zones[2];S.x=z.cp+2.5;S.y=0;S.mode='run';S.zone='beam';S.lean=.2;let f=0;for(let i=0;i<120*6&&!f;i++){N.ninjaTick(S,{down:false,tap:false,ix:0});f=S.falls}assert.strictEqual(f,1)});
test('ninja: Wand ohne Sprint ist nicht zu schaffen',()=>{const S=N.ninjaNew(1);S.x=S.C.zones[4].cp;S.y=0;S.mode='run';S.zone='wall';let ev=[];for(let i=0;i<120*6;i++){N.ninjaTick(S,{down:false,tap:S.mode==='wall',ix:0});ev.push(...S.ev);S.ev.length=0}assert.ok(!ev.includes('top'));assert.ok(ev.includes('slip'))});
test('ninja: Medaillen',()=>{assert.strictEqual(N.ninjaMedal(15,0),3);assert.strictEqual(N.ninjaMedal(15,1),2);assert.strictEqual(N.ninjaMedal(40,3),1);assert.strictEqual(N.ninjaMedal(80,0),0)});
