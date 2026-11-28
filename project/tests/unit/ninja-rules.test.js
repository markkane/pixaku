/* Regeln von Ninja Gewinner 2033: Parcours, Physik, Toleranzen, Generator, Testläufer, Wertung. */
const test=require('node:test'),assert=require('node:assert');
const N=require('../../games/ninja/core.js');
const idle={down:false,tap:false,ix:0};
const run=(S,pol,max=90)=>{const ev=[];for(let n=0;!S.done&&n<max*120;n++){N.ninjaTick(S,pol(S));ev.push(...S.ev);S.ev.length=0}return ev};
test('ninja: Trainingsparcours hat lückenlose Abschnitte mit festem Boden am Rücksetzpunkt',()=>{const C=N.ninjaTrain();assert.deepStrictEqual(C.zones.map(z=>z.type),['steps','beam','bars','wall']);
  for(let i=1;i<C.zones.length;i++)assert.strictEqual(C.zones[i].x0,C.zones[i-1].x1);for(const z of C.zones)assert.ok(N.ninjaGround(C,z.cp,0),'Rücksetzpunkt von '+z.id)});
test('ninja: Testläufer schafft das Training auf jeder Stufe ohne Sturz',()=>{for(const diff of[0,1,2])for(const s of[1,2,3]){const S=N.ninjaNew(s,{diff});run(S,N.ninjaBot);assert.ok(S.done,'Stufe '+diff);assert.strictEqual(S.falls,0);assert.ok(S.t>10&&S.t<20)}});
test('ninja: gleicher Startwert ergibt gleichen Lauf und gleichen Zufallsparcours',()=>{const a=N.ninjaNew(3),b=N.ninjaNew(3);run(a,N.ninjaBot);run(b,N.ninjaBot);assert.strictEqual(a.t,b.t);
  assert.deepStrictEqual(N.ninjaGen(42).list,N.ninjaGen(42).list);assert.deepStrictEqual(N.ninjaDaily('2026-11-29').list,N.ninjaDaily('2026-11-29').list);assert.notDeepStrictEqual(N.ninjaDaily('2026-11-29').list,N.ninjaDaily('2026-11-30').list)});
test('ninja: jeder Zufallsparcours ist auf Profi lösbar, endet mit der Wand und enthält ein Hangelhindernis',()=>{const seen=new Set();for(let s=1;s<=25;s++){const C=N.ninjaGen(s);assert.notStrictEqual(C.id,'train','Startwert '+s);
  const ty=C.zones.map(z=>z.type);ty.forEach(t=>seen.add(t));assert.strictEqual(ty[ty.length-1],'wall');assert.ok(ty.includes('bars')||ty.includes('rope'));for(let i=1;i<ty.length;i++)assert.notStrictEqual(ty[i],ty[i-1]);assert.ok(N.ninjaSolve(C,2)>0)}
  for(const k of Object.keys(N.NINJA_KINDS))assert.ok(seen.has(k),'kommt vor: '+k)});
test('ninja: ohne Eingabe fällt die Figur ins Wasser und startet am Abschnitt neu',()=>{const S=N.ninjaNew(1);const ev=[];for(let i=0;i<120*4&&!S.falls;i++){N.ninjaTick(S,idle);ev.push(...S.ev);S.ev.length=0}
  assert.strictEqual(S.falls,1);assert.ok(ev.includes('fall'));assert.strictEqual(S.x,S.C.zones[0].cp);assert.ok(S.t>0)});
test('ninja: Absprungfenster wächst mit leichterer Stufe, vorher waren es 0,18 Sekunden',()=>{const C=N.ninjaBuild([{k:'steps',run:7,isl:[[2.8,1.8]],gap:2.8},{k:'wall',run:9,h:4.6}]);
  const win=diff=>{let ok=0;for(let k=0;k<200;k++){const S=N.ninjaNew(1,{course:C,diff});S.freeze=0;S.x=4;for(let i=0;i<k;i++)N.ninjaTick(S,idle);N.ninjaTick(S,{down:false,tap:true,ix:0});S.ev.length=0;
    for(let i=0;i<200;i++){N.ninjaTick(S,idle);if(S.ev.includes('land')){if(S.x<12)ok++;break}if(S.falls)break;S.ev.length=0}}return ok/120};
  const w=[0,1,2].map(win);assert.ok(w[0]>w[1]&&w[1]>w[2]&&w[2]>.18,w.join())});
test('ninja: Landung knapp neben der Kante zählt, Ablaufen von der Kante führt nicht zurück auf dieselbe Plattform',()=>{const C=N.ninjaBuild([{k:'steps',run:7,isl:[[2.8,1.8]],gap:2.8},{k:'wall',run:9,h:4.6}]);
  const S=N.ninjaNew(1,{course:C});S.freeze=0;S.mode='air';S.x=C.plat[1].x0-.2;S.y=.005;S.vy=-1;S.vx=0;N.ninjaTick(S,idle);assert.strictEqual(S.mode,'run');assert.strictEqual(S.x,C.plat[1].x0);
  const T=N.ninjaNew(1,{course:C});T.freeze=0;T.x=6.9;let fell=false;for(let i=0;i<240;i++){N.ninjaTick(T,idle);if(T.falls){fell=true;break}}assert.ok(fell)});
test('ninja: kurz nach dem Ablaufen gilt der Sprung noch, später nicht mehr',()=>{const C=N.ninjaTrain(),go=delay=>{const S=N.ninjaNew(1,{course:C});S.freeze=0;S.x=6.99;N.ninjaTick(S,idle);N.ninjaTick(S,idle);for(let i=0;i<delay;i++)N.ninjaTick(S,idle);S.ev.length=0;N.ninjaTick(S,{down:false,tap:true,ix:0});return S.ev.includes('jump')};
  assert.ok(go(4));assert.ok(!go(40))});
test('ninja: auf dem Balken ohne Gegensteuern kippt die Figur, der Anfang ist sanft',()=>{const C=N.ninjaTrain(),z=C.zones[1];for(const diff of[0,1,2]){const S=N.ninjaNew(4,{diff});S.freeze=0;S.x=z.cp+2.5;let tf=0;
  for(let i=0;i<120*8&&!S.falls;i++){N.ninjaTick(S,idle);tf=S.t}assert.strictEqual(S.falls,1);assert.ok(tf>1,'kippt nicht sofort: '+tf)}});
test('ninja: Trampolin trägt nur mit perfektem Tipp auf die hohe Plattform',()=>{const C=N.ninjaBuild([{k:'tramp',gap:2.8,gap2:1.6,h:1.8,ledge:3},{k:'wall',run:9,h:4.6}]);
  const lazy=N.ninjaNew(1,{course:C});const ev=run(lazy,S=>S.mode==='tramp'||S.mode==='air'?idle:N.ninjaBot(S),5);assert.ok(lazy.falls>=1);assert.ok(ev.includes('bounce'));
  const bot=N.ninjaNew(1,{course:C});run(bot,N.ninjaBot);assert.ok(bot.done);assert.strictEqual(bot.falls,0);assert.strictEqual(bot.nails,1)});
test('ninja: Seil ohne Schwung holen reicht nicht über das Wasser',()=>{const C=N.ninjaBuild([{k:'rope',land:6,gy:2.9},{k:'wall',run:9,h:4.6}]);const S=N.ninjaNew(1,{course:C});
  run(S,T=>{if(T.mode==='hang')return{down:T.t<T.gt+1.2,tap:false,ix:0};const b=N.ninjaBot(T);if(b.tap&&T.mode==='air')T.gt=T.t;return b},8);assert.ok(S.falls>=1)});
test('ninja: Wand beginnt am Fuß der Rampe und ist ohne Sprint nicht zu schaffen',()=>{const C=N.ninjaBuild([{k:'wall',run:9,h:4.25}]);const S=N.ninjaNew(1,{course:C,diff:0});let ev=[],x0=null;
  for(let i=0;i<120*6;i++){N.ninjaTick(S,{down:false,tap:S.mode==='wall',ix:0});if(S.ev.includes('wall')&&x0===null)x0=S.x;ev.push(...S.ev);S.ev.length=0}
  assert.ok(Math.abs(x0-(C.wall.x-C.wall.r))<.1,'Start der Rampe '+x0);assert.ok(!ev.includes('top'));assert.ok(ev.includes('slip'))});
test('ninja: Wandlauf folgt der Rampe ohne Sprung nach hinten',()=>{const C=N.ninjaTrain(),S=N.ninjaNew(1,{course:C});S.freeze=0;S.x=C.zones[3].cp;let px=S.x;
  for(let i=0;i<120*5&&!(S.mode==='wall'&&S.wv<0);i++){N.ninjaTick(S,{down:true,tap:false,ix:0});assert.ok(S.x>=px-.3,'kein Rücksprung');assert.ok(S.x<=C.wall.x+1e-9);px=S.x}});
test('ninja: Medaillen richten sich nach der Zeit des Testläufers',()=>{assert.strictEqual(N.ninjaMedal(15,0,14.5),3);assert.strictEqual(N.ninjaMedal(15,1,14.5),2);assert.strictEqual(N.ninjaMedal(40,3,14.5),1);assert.strictEqual(N.ninjaMedal(80,0,14.5),0);
  assert.strictEqual(N.ninjaMedal(25,0,20),3)});
