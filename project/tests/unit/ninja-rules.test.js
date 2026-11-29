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
  const ty=C.zones.map(z=>z.type);ty.forEach(t=>seen.add(t));assert.strictEqual(ty[ty.length-1],'wall');assert.ok(ty.some(t=>N.NINJA_HANG.includes(t)));for(let i=1;i<ty.length;i++)assert.notStrictEqual(ty[i],ty[i-1]);assert.ok(N.ninjaSolve(C,2)>0)}
  for(const k of N.NINJA_ALL)assert.ok(seen.has(k)||k==='steps'||k==='stairs','kommt vor: '+k)});
test('ninja: ohne Eingabe fällt die Figur ins Wasser und startet am Abschnitt neu',()=>{const S=N.ninjaNew(1);const ev=[];for(let i=0;i<120*4&&!S.falls;i++){N.ninjaTick(S,idle);ev.push(...S.ev);S.ev.length=0}
  assert.strictEqual(S.falls,1);assert.ok(ev.includes('fall'));assert.strictEqual(S.x,S.C.zones[0].cp);assert.ok(S.t>0)});
test('ninja: Absprungfenster wächst mit leichterer Stufe, Profi liegt nahe den ursprünglichen 0,18 Sekunden',()=>{const C=N.ninjaBuild([{k:'steps',run:7,isl:[[2.8,1.8]],gap:2.8},{k:'wall',run:9,h:4.6}]);
  const win=diff=>{let ok=0;for(let k=0;k<200;k++){const S=N.ninjaNew(1,{course:C,diff});S.freeze=0;S.x=4;for(let i=0;i<k;i++)N.ninjaTick(S,idle);N.ninjaTick(S,{down:false,tap:true,ix:0});S.ev.length=0;
    for(let i=0;i<200;i++){N.ninjaTick(S,idle);if(S.ev.includes('land')){if(S.x<12)ok++;break}if(S.falls)break;S.ev.length=0}}return ok/120};
  const w=[0,1,2].map(win);assert.ok(w[0]>w[1]&&w[1]>w[2]&&w[2]>=.17&&w[2]<=.21&&w[1]<=.25,w.join())});
test('ninja: Landung knapp neben der Kante zählt, Ablaufen von der Kante führt nicht zurück auf dieselbe Plattform',()=>{const C=N.ninjaBuild([{k:'steps',run:7,isl:[[2.8,1.8]],gap:2.8},{k:'wall',run:9,h:4.6}]);
  const S=N.ninjaNew(1,{course:C});S.freeze=0;S.mode='air';S.x=C.plat[1].x0-.08;S.y=.005;S.vy=-1;S.vx=0;N.ninjaTick(S,idle);assert.strictEqual(S.mode,'run');assert.strictEqual(S.x,C.plat[1].x0);
  const T=N.ninjaNew(1,{course:C});T.freeze=0;T.x=6.9;let fell=false;for(let i=0;i<240;i++){N.ninjaTick(T,idle);if(T.falls){fell=true;break}}assert.ok(fell)});
test('ninja: kurz nach dem Ablaufen gilt der Sprung noch, später nicht mehr',()=>{const C=N.ninjaTrain(),go=delay=>{const S=N.ninjaNew(1,{course:C});S.freeze=0;S.x=6.99;N.ninjaTick(S,idle);N.ninjaTick(S,idle);for(let i=0;i<delay;i++)N.ninjaTick(S,idle);S.ev.length=0;N.ninjaTick(S,{down:false,tap:true,ix:0});return S.ev.includes('jump')};
  assert.ok(go(1));assert.ok(!go(40))});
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

const solo=(k,o,diff=1)=>N.ninjaBuild([Object.assign(N.ninjaParts(k,()=>.5),o||{}),{k:'goal'}]);
const at=(C,diff=1)=>{const S=N.ninjaNew(1,{course:C,diff});S.freeze=0;return S};
test('ninja: Balance ist umgekehrt, wer nach links kippt, zieht nach rechts',()=>{const C=N.ninjaTrain(),z=C.zones[1],go=ix=>{const S=at(C);S.x=z.cp+2.5;for(let i=0;i<5;i++)N.ninjaTick(S,idle);S.lean=-.3;S.lv=0;S.ph=[0,0,0];N.ninjaTick(S,{down:true,tap:false,ix});return S.lv};
  assert.ok(go(1)>go(0),'rechts ziehen richtet nach rechts auf');assert.ok(go(-1)<go(0))});
test('ninja: Chaosball trägt die Figur weg, wer zu lange steht, fällt',()=>{const C=solo('chaos');const S=at(C),p=C.plat.find(q=>q.ball);S.mode='run';S.x=(p.x0+p.x1)/2;S.y=p.y;
  let t0=S.t;for(let i=0;i<120*4&&!S.falls;i++)N.ninjaTick(S,idle);assert.strictEqual(S.falls,1);assert.ok(S.t-t0<2.5,'nach '+(S.t-t0))});
test('ninja: Himmelsleiter mit zu wenig Schwung fällt zurück, falsches Tippen wirft ins Wasser, richtiges rastet ein',()=>{const C=solo('ladder',{n:3});const lad=C.bars.findIndex(b=>b.kind==='ladder'),seat=()=>{const S=at(C);S.mode='ladder';S.bar=lad;S.rk=0;S.lc=0;S.lf=false;S.lby=0;return S};
  let S=seat(),ev=[];for(let i=0;i<10;i++)N.ninjaTick(S,{down:true,tap:false,ix:0});for(let i=0;i<120;i++){N.ninjaTick(S,idle);ev.push(...S.ev);S.ev.length=0}assert.ok(ev.includes('reseat'));assert.strictEqual(S.rk,0);
  S=seat();for(let i=0;i<60;i++)N.ninjaTick(S,{down:true,tap:false,ix:0});N.ninjaTick(S,idle);N.ninjaTick(S,{down:true,tap:true,ix:0});assert.strictEqual(S.mode,'air');
  S=seat();for(let i=0;i<42;i++)N.ninjaTick(S,{down:true,tap:false,ix:0});N.ninjaTick(S,idle);let caught=false;for(let i=0;i<120&&!caught;i++){const near=Math.abs(S.lby-N.NINJA.LAD_STEP)<.03&&S.lvv<.5;N.ninjaTick(S,{down:near,tap:near,ix:0});caught=S.rk===1}assert.ok(caught)});
test('ninja: Fingerleisten: zu schnell geht die Kraft aus, im grünen Bereich reicht sie',()=>{const C=N.ninjaBuild([{k:'ledges',boards:[[3,3.1,1.6],[3,3.1,1.6],[3,3.1,0]],land:1.6},{k:'goal'}]);const g=C.bars.findIndex(b=>b.kind==='ledge');
  const run2=ix=>{const S=at(C);S.mode='ledge';S.bar=g;S.ls=0;S.st=1;S.stG=C.bars[g].g;const ev=[];for(let i=0;i<120*30&&!S.done&&!S.falls;i++){let I={down:true,tap:false,ix};if(S.mode==='ledge'){const b=C.bars[S.bar];if(S.ls>=b.x1-b.x0-.1){I=S.m?{down:false,tap:S.t-S.m>.12,ix:0}:{down:false,tap:true,ix:0};if(!S.m)S.m=S.t;else if(I.tap)S.m=0}}else{S.m=0;I=N.ninjaBot(S)}N.ninjaTick(S,I);ev.push(...S.ev);S.ev.length=0}return{S,ev}};
  const fast=run2(1),ok=run2(.55);assert.ok(fast.ev.includes('drop'),'zu schnell');assert.ok(fast.ev.includes('weak'),'vibriert vorher');assert.ok(ok.S.done&&!ok.S.falls,'im grünen Bereich')});
test('ninja: Surfbrett kippt hinter dem Drehpunkt weg',()=>{const C=solo('surf');const S=at(C),p=C.plat.find(q=>q.board);S.x=p.x0+.2;S.y=N.ninjaSurf(S,p,S.x);const ev=[];for(let i=0;i<120*3&&!S.falls;i++){N.ninjaTick(S,idle);ev.push(...S.ev);S.ev.length=0}assert.ok(ev.includes('tip'));assert.strictEqual(S.falls,1)});
test('ninja: Turnier hat sechs lösbare Runden mit Zeitlimit, Finale endet auf dem Drachenturm',()=>{assert.strictEqual(N.NINJA_TOUR.length,6);for(let i=0;i<6;i++){const C=N.ninjaTourCourse(1,i);assert.ok(N.ninjaSolve(C,2)>0,C.name);assert.ok(N.ninjaLimit(C,1)>N.ninjaRef(C)*1.5)}
  const T=N.ninjaTourCourse(1,5);assert.strictEqual(T.zones[T.zones.length-1].type,'tower');assert.ok(T.goal.y>8);assert.deepStrictEqual(N.ninjaTourCourse(4,2).list,N.ninjaTourCourse(4,2).list)});
test('ninja: Hindernistraining baut jedes Hindernis mit Ziel und ist lösbar',()=>{for(const k of N.NINJA_ALL.concat(['wall'])){const C=N.ninjaPractice(k,3);assert.ok(C.zones.some(z=>z.type===k),k);assert.ok(N.ninjaSolve(C,2)>0,k)}});
test('ninja: Gefahr wird früh genug erkannt, damit die Zeitlupe für die Rettung reicht, und Rettung zählt keinen Sturz',()=>{const C=N.ninjaTrain();
  for(const setup of[S=>{},S=>{S.x=C.zones[1].cp+2.5}])for(let s=1;s<=10;s++){const S=N.ninjaNew(s,{course:C,diff:0});S.freeze=0;setup(S);let td=-1;for(let i=0;i<120*20&&!S.falls;i++){if(td<0&&N.ninjaDanger(S))td=S.t;N.ninjaTick(S,idle);S.ev.length=0}
    assert.ok(td>=0,'Gefahr erkannt');assert.ok((S.t-td)>=N.NINJA.DIFF[0].save*.05,'Vorlauf '+(S.t-td))}
  const S=N.ninjaNew(1,{course:C});S.freeze=0;while(!N.ninjaDanger(S))N.ninjaTick(S,idle);N.ninjaRescue(S);assert.strictEqual(S.falls,0);assert.strictEqual(S.x,C.zones[0].cp);assert.ok(S.ev.includes('saved'))});
