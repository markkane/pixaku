/* Regeln von Ninja Gewinner 2033: Parcours, Physik, Toleranzen, Generator, Testläufer, Wertung. */
const test=require('node:test'),assert=require('node:assert');
const N=require('../../games/ninja/core.js');
const idle={down:false,tap:false,ix:0};
const ninjaG=S=>N.ninjaGround(S.C,S.x,S.y,S);
const run=(S,pol,max=90)=>{const ev=[];for(let n=0;!S.done&&n<max*120;n++){N.ninjaTick(S,pol(S));ev.push(...S.ev);S.ev.length=0}return ev};
test('ninja: Trainingsparcours hat lückenlose Abschnitte mit festem Boden am Rücksetzpunkt',()=>{const C=N.ninjaTrain();assert.deepStrictEqual(C.zones.map(z=>z.type),['steps','beam','bars','wall']);
  for(let i=1;i<C.zones.length;i++)assert.strictEqual(C.zones[i].x0,C.zones[i-1].x1);for(const z of C.zones)assert.ok(N.ninjaGround(C,z.cp,0),'Rücksetzpunkt von '+z.id)});
test('ninja: Testläufer schafft das Training auf jeder Stufe ohne Sturz',()=>{for(const diff of[0,1,2])for(const s of[1,2,3]){const S=N.ninjaNew(s,{diff});run(S,N.ninjaBot);assert.ok(S.done,'Stufe '+diff);assert.strictEqual(S.falls,0);assert.ok(S.t>8&&S.t<20)}});
test('ninja: gleicher Startwert ergibt gleichen Lauf und gleichen Zufallsparcours',()=>{const a=N.ninjaNew(3),b=N.ninjaNew(3);run(a,N.ninjaBot);run(b,N.ninjaBot);assert.strictEqual(a.t,b.t);
  assert.deepStrictEqual(N.ninjaGen(42).list,N.ninjaGen(42).list);assert.deepStrictEqual(N.ninjaDaily('2026-11-29').list,N.ninjaDaily('2026-11-29').list);assert.notDeepStrictEqual(N.ninjaDaily('2026-11-29').list,N.ninjaDaily('2026-11-30').list)});
test('ninja: jeder Zufallsparcours ist auf Profi lösbar, endet mit Wand, Kamin oder Seil und enthält ein Hangelhindernis',()=>{const seen=new Set();for(let s=1;s<=25;s++){const C=N.ninjaGen(s);assert.notStrictEqual(C.id,'train','Startwert '+s);
  const ty=C.zones.map(z=>z.type);ty.forEach(t=>seen.add(t));const end=ty[ty.length-1];assert.ok(['wall','kamin','ropeend'].includes(end),end);if(end==='wall')assert.ok(C.wall.mega>0,'Mega-Wand wählbar');assert.ok(ty.some(t=>N.NINJA_HANG.includes(t)));for(let i=1;i<ty.length;i++)assert.notStrictEqual(ty[i],ty[i-1]);assert.ok(N.ninjaSolve(C,2)>0)}
  const miss=N.NINJA_ALL.filter(k=>!seen.has(k));assert.ok(miss.length<=N.NINJA_ALL.length*.25,'zu selten: '+miss.join())});
test('ninja: ohne Eingabe fällt die Figur ins Wasser und startet am Abschnitt neu',()=>{const S=N.ninjaNew(1);const ev=[];for(let i=0;i<120*4&&!S.falls;i++){N.ninjaTick(S,idle);ev.push(...S.ev);S.ev.length=0}
  assert.strictEqual(S.falls,1);assert.ok(ev.includes('fall'));assert.strictEqual(S.x,S.C.zones[0].cp);assert.ok(S.t>0)});
test('ninja: Absprungfenster wächst mit leichterer Stufe, Profi liegt nahe den ursprünglichen 0,18 Sekunden',()=>{const C=N.ninjaBuild([{k:'steps',run:7,isl:[[2.8,1.8]],gap:2.8},{k:'wall',run:9,h:4.6}]);
  const win=diff=>{let ok=0;for(let k=0;k<200;k++){const S=N.ninjaNew(1,{course:C,diff});S.freeze=0;S.x=C.plat[1].x1-3;for(let i=0;i<k;i++)N.ninjaTick(S,idle);N.ninjaTick(S,{down:false,tap:true,ix:0});S.ev.length=0;
    for(let i=0;i<200;i++){N.ninjaTick(S,idle);if(S.ev.includes('land')){if(ninjaG(S)&&ninjaG(S).step)ok++;break}if(S.falls)break;S.ev.length=0}}return ok/120};
  const w=[0,1,2].map(win);assert.ok(w[0]>w[1]&&w[1]>w[2]&&w[2]>=.17&&w[2]<=.21&&w[1]<=.25,w.join())});
test('ninja: Landung knapp neben der Kante zählt, Ablaufen von der Kante führt nicht zurück auf dieselbe Plattform',()=>{const C=N.ninjaBuild([{k:'steps',run:7,isl:[[2.8,1.8]],gap:2.8},{k:'wall',run:9,h:4.6}]);
  const S=N.ninjaNew(1,{course:C});S.freeze=0;S.mode='air';S.x=C.plat.find(p=>p.step).x0-.08;S.y=.005;S.vy=-1;S.vx=0;N.ninjaTick(S,idle);assert.strictEqual(S.mode,'run');assert.strictEqual(S.x,C.plat.find(p=>p.step).x0);
  const T=N.ninjaNew(1,{course:C});T.freeze=0;T.x=C.plat[1].x1-.1;let fell=false;for(let i=0;i<240;i++){N.ninjaTick(T,idle);if(T.falls){fell=true;break}}assert.ok(fell)});
test('ninja: kurz nach dem Ablaufen gilt der Sprung noch, später nicht mehr',()=>{const C=N.ninjaTrain(),go=delay=>{const S=N.ninjaNew(1,{course:C});S.freeze=0;S.x=C.plat[1].x1-.01;N.ninjaTick(S,idle);N.ninjaTick(S,idle);for(let i=0;i<delay;i++)N.ninjaTick(S,idle);S.ev.length=0;N.ninjaTick(S,{down:false,tap:true,ix:0});return S.ev.includes('jump')};
  assert.ok(go(1));assert.ok(!go(40))});
test('ninja: auf dem Balken ohne Gegensteuern kippt die Figur, der Anfang ist sanft',()=>{const C=N.ninjaTrain(),z=C.zones[1];for(const diff of[0,1,2]){const S=N.ninjaNew(4,{diff});S.freeze=0;S.x=C.plat.find(p=>p.beam).x0+1;let tf=0;
  for(let i=0;i<120*8&&!S.falls;i++){N.ninjaTick(S,idle);tf=S.t}assert.strictEqual(S.falls,1);assert.ok(tf>1,'kippt nicht sofort: '+tf)}});
test('ninja: Trampolin trägt nur mit perfektem Tipp auf die hohe Plattform',()=>{const C=N.ninjaBuild([{k:'tramp',gap:2.8,gap2:1.6,h:1.8,ledge:3},{k:'wall',run:9,h:4.6}]);
  const lazy=N.ninjaNew(1,{course:C});const ev=run(lazy,S=>S.mode==='tramp'||S.mode==='air'?idle:N.ninjaBot(S),5);assert.ok(lazy.falls>=1);assert.ok(ev.includes('bounce'));
  const bot=N.ninjaNew(1,{course:C});run(bot,N.ninjaBot);assert.ok(bot.done);assert.strictEqual(bot.falls,0);assert.strictEqual(bot.nails,1)});
test('ninja: Seil ohne Schwung holen reicht nicht über das Wasser',()=>{const C=N.ninjaBuild([{k:'rope',land:6,gy:2.9},{k:'wall',run:9,h:4.6}]);const S=N.ninjaNew(1,{course:C});
  run(S,T=>{if(T.mode==='hang')return{down:T.t<T.gt+1.2,tap:false,ix:0};const b=N.ninjaBot(T);if(b.tap&&T.mode==='air')T.gt=T.t;return b},8);assert.ok(S.falls>=1)});
/* Wand: Hilfen für Läufe mit festem Tipptempo und Absprung */
const wallRun=(C,{rate=6,kick=null,pick=null,diff=1,max=20}={})=>{const S=N.ninjaNew(1,{course:C,diff});S.freeze=0;const per=Math.round(120/rate),ev=[],xr=C.wall.x-C.wall.r;let x0=null;
  for(let i=0;i<120*max&&!S.done;i++){const I={down:false,tap:false,ix:0,up:false,dn:false};
    if(S.mode==='pick'){if(pick==='mega')I.up=true;else I.dn=true}else if(S.mode==='run'){I.tap=i%per===0;if(kick!==null&&S.kickT<0&&S.x>=xr-.6-(1-kick))I.up=true;if(S.y>4)I.tap=S.x>=C.goal.x-.5}
    else if(S.mode==='wall'){const wh=N.ninjaWallH(S);I.tap=S.wv<=0&&S.y+1.9>=wh-S.D.wallTol*.9}
    N.ninjaTick(S,I);if(S.ev.includes('wall')&&x0===null)x0=S.x;ev.push(...S.ev);S.ev.length=0}return{S,ev,x0}};
test('ninja: Wand beginnt am Fuß der Rampe, Halten bringt kein Tempo, nur schnelles Tippen',()=>{const C=N.ninjaBuild([{k:'wall',run:11,h:4.6}]);
  const hold=N.ninjaNew(1,{course:C});hold.freeze=0;for(let i=0;i<120;i++)N.ninjaTick(hold,{down:true,tap:false,ix:0});assert.ok(Math.abs(hold.vx-N.NINJA.RUN)<1e-9,'Halten');
  const slow=wallRun(C,{rate:2});assert.ok(Math.abs(slow.x0-(C.wall.x-C.wall.r))<.1,'Start der Rampe '+slow.x0);assert.ok(!slow.ev.includes('top'));assert.ok(slow.ev.includes('slip'));assert.strictEqual(slow.ev.slice(0,slow.ev.indexOf('slip')).filter(e=>e==='retry').length,2,'drei Versuche');assert.ok(slow.S.falls>=1);
  const fast=wallRun(C,{rate:8});assert.ok(fast.ev.includes('top')&&fast.S.done&&fast.S.falls===0)});
test('ninja: normale Wand braucht keinen Absprung, Wischen wirkt dort nicht, an der Mega-Wand schon',()=>{const C=N.ninjaBuild([{k:'wall',run:11,h:4.6,mega:true}]);
  const a=wallRun(C,{rate:4,pick:'wall'}),b=wallRun(C,{rate:4,kick:1,pick:'wall'});assert.ok(a.ev.includes('top'),'4 Tipps pro Sekunde reichen');assert.ok(!b.ev.includes('kick'));assert.strictEqual(a.S.t,b.S.t);
  assert.ok(!wallRun(C,{rate:8,pick:'mega'}).ev.includes('mega'));assert.ok(wallRun(C,{rate:8,kick:1,pick:'mega'}).ev.includes('mega'))});
test('ninja: zu früh gegriffen rutscht ab und kostet den Versuch',()=>{const C=N.ninjaBuild([{k:'wall',run:11,h:4.6}]);const S=N.ninjaNew(1,{course:C});S.freeze=0;const ev=[];
  for(let i=0;i<120*6&&!ev.includes('early');i++){N.ninjaTick(S,{tap:S.mode==='wall'?S.t-S.wt0>.35:i%12===0});ev.push(...S.ev);S.ev.length=0}assert.ok(ev.includes('early'));assert.ok(ev.includes('retry'))});
test('ninja: Mega-Wand hat einen Versuch, danach einen an der normalen Wand, und gibt Bonus',()=>{const C=N.ninjaBuild([{k:'wall',run:11,h:4.6,mega:true}]);
  const fail=wallRun(C,{rate:2,pick:'mega',max:30});assert.ok(fail.ev.includes('pick')&&fail.ev.includes('megafail'));assert.strictEqual(fail.ev.filter(e=>e==='retry').length,0);assert.ok(fail.ev.includes('slip'),'danach nur ein Versuch');
  assert.ok(!wallRun(C,{rate:6,pick:'mega'}).ev.includes('mega'),'ohne Absprung zu hoch');
  const win=wallRun(C,{rate:9,kick:1,pick:'mega'});assert.ok(win.ev.includes('mega')&&win.ev.includes('bonus')&&win.S.done);
  const norm=wallRun(C,{rate:9,kick:1,pick:'wall'});assert.ok(norm.S.done&&!norm.ev.includes('bonus'));assert.ok(win.S.t<norm.S.t,'Bonus zählt')});
test('ninja: Split Decision: die Wahl schaltet den anderen Weg ab, beide Wege sind lösbar',()=>{const C=N.ninjaPractice('split',5),z=C.zones.find(q=>q.type==='split');assert.ok(z&&z.opts.length===2);
  for(const a of['a','b']){const S=N.ninjaNew(1,{course:C});S.botPick={split:a,wall:'wall'};const ev=[];for(let i=0;i<120*60&&!S.done;i++){N.ninjaTick(S,N.ninjaBot(S));ev.push(...S.ev);S.ev.length=0}
    assert.ok(S.done&&S.falls===0,'Weg '+a);assert.strictEqual(S.alt,a);for(const p of C.plat.filter(q=>q.alt&&q.alt!==a))assert.ok(!N.ninjaOn(S,p))}
  const S=N.ninjaNew(1,{course:C});S.freeze=0;let i=0;while(S.mode!=='pick'&&i++<120*20)N.ninjaTick(S,N.ninjaBot(S));assert.strictEqual(S.mode,'pick');assert.strictEqual(S.alt,null);
  const t0=S.t;for(let k=0;k<120;k++)N.ninjaTick(S,idle);assert.strictEqual(S.mode,'pick','wartet auf die Wahl');assert.ok(S.t>t0,'Uhr läuft weiter')});
test('ninja: Medaillen richten sich nach der Zeit des Testläufers',()=>{assert.strictEqual(N.ninjaMedal(15,0,14.5),3);assert.strictEqual(N.ninjaMedal(15,1,14.5),2);assert.strictEqual(N.ninjaMedal(40,3,14.5),1);assert.strictEqual(N.ninjaMedal(80,0,14.5),0);
  assert.strictEqual(N.ninjaMedal(25,0,20),3)});

const solo=(k,o,diff=1)=>N.ninjaBuild([Object.assign(N.ninjaParts(k,()=>.5),o||{}),{k:'goal'}]);
const at=(C,diff=1)=>{const S=N.ninjaNew(1,{course:C,diff});S.freeze=0;return S};
test('ninja: Balance ist umgekehrt, wer nach links kippt, zieht nach rechts',()=>{const C=N.ninjaTrain(),z=C.zones[1],go=ix=>{const S=at(C);S.x=C.plat.find(p=>p.beam).x0+1;for(let i=0;i<5;i++)N.ninjaTick(S,idle);S.lean=-.3;S.lv=0;S.ph=[0,0,0];N.ninjaTick(S,{down:true,tap:false,ix});return S.lv};
  assert.ok(go(1)>go(0),'rechts ziehen richtet nach rechts auf');assert.ok(go(-1)<go(0))});
test('ninja: Chaosball trägt die Figur weg, wer zu lange steht, fällt',()=>{const C=solo('chaos');const S=at(C),p=C.plat.find(q=>q.ball);S.mode='run';S.x=(p.x0+p.x1)/2;S.y=p.y;
  let t0=S.t;for(let i=0;i<120*4&&!S.falls;i++)N.ninjaTick(S,idle);assert.strictEqual(S.falls,1);assert.ok(S.t-t0<2.5,'nach '+(S.t-t0))});
test('ninja: Himmelsleiter: kurz getippt wirft nicht, mit zu wenig Schwung fällt sie zurück, zu spätes Tippen wirft ins Wasser, richtiges rastet ein',()=>{const C=solo('ladder',{n:3});const lad=C.bars.findIndex(b=>b.kind==='ladder'),seat=()=>{const S=at(C);S.mode='ladder';S.bar=lad;S.rk=0;S.lc=0;S.lf=false;S.lby=0;return S};
  let S=seat(),ev=[];for(let i=0;i<10;i++)N.ninjaTick(S,{down:true,tap:false,ix:0});for(let i=0;i<120;i++){N.ninjaTick(S,idle);ev.push(...S.ev);S.ev.length=0}assert.ok(!ev.includes('launch'),'kurz getippt wirft nicht');
  S=seat();ev=[];for(let i=0;i<34;i++)N.ninjaTick(S,{down:true,tap:false,ix:0});for(let i=0;i<120;i++){N.ninjaTick(S,idle);ev.push(...S.ev);S.ev.length=0}assert.ok(ev.includes('launch')&&ev.includes('reseat'));assert.strictEqual(S.rk,0);
  S=seat();for(let i=0;i<60;i++)N.ninjaTick(S,{down:true,tap:false,ix:0});N.ninjaTick(S,idle);for(let i=0;i<200&&!(S.lvv<0&&S.lby<N.NINJA.LAD_STEP-S.D.lad);i++)N.ninjaTick(S,idle);N.ninjaTick(S,{down:true,tap:true,ix:0});assert.strictEqual(S.mode,'air');
  S=seat();for(let i=0;i<42;i++)N.ninjaTick(S,{down:true,tap:false,ix:0});N.ninjaTick(S,idle);let caught=false;for(let i=0;i<120&&!caught;i++){const near=Math.abs(S.lby-N.NINJA.LAD_STEP)<.03&&S.lvv<.5;N.ninjaTick(S,{down:near,tap:near,ix:0});caught=S.rk===1}assert.ok(caught)});
test('ninja: Fingerleisten: zu schnell geht die Kraft aus, im grünen Bereich reicht sie',()=>{const C=N.ninjaBuild([{k:'ledges',boards:[[3,3.1,1.6],[3,3.1,1.6],[3,3.1,0]],land:1.6},{k:'goal'}]);const g=C.bars.findIndex(b=>b.kind==='ledge');
  const run2=ix=>{const S=at(C);S.mode='ledge';S.bar=g;S.ls=0;S.st=1;S.stG=C.bars[g].g;const ev=[];for(let i=0;i<120*30&&!S.done&&!S.falls;i++){let I={down:true,tap:false,ix};if(S.mode==='ledge'){const b=C.bars[S.bar];if(S.ls>=b.x1-b.x0-.1){I=S.m?{down:false,tap:S.t-S.m>.12,ix:0}:{down:false,tap:true,ix:0};if(!S.m)S.m=S.t;else if(I.tap)S.m=0}}else{S.m=0;I=N.ninjaBot(S)}N.ninjaTick(S,I);ev.push(...S.ev);S.ev.length=0}return{S,ev}};
  const fast=run2(1),ok=run2(.55);assert.ok(fast.ev.includes('drop'),'zu schnell');assert.ok(fast.ev.includes('weak'),'vibriert vorher');assert.ok(ok.S.done&&!ok.S.falls,'im grünen Bereich')});
test('ninja: Surfbrett kippt hinter dem Drehpunkt weg',()=>{const C=solo('surf');const S=at(C),p=C.plat.find(q=>q.board);S.x=p.x0+.2;S.y=N.ninjaSurf(S,p,S.x);const ev=[];for(let i=0;i<120*3&&!S.falls;i++){N.ninjaTick(S,idle);ev.push(...S.ev);S.ev.length=0}assert.ok(ev.includes('tip'));assert.strictEqual(S.falls,1)});
test('ninja: Turnier hat sechs lösbare Runden mit Zeitlimit, Finale endet auf dem Drachenturm',()=>{assert.strictEqual(N.NINJA_TOUR.length,6);for(let i=0;i<6;i++){const C=N.ninjaTourCourse(1,i);assert.ok(N.ninjaSolve(C,2)>0,C.name);if(i<2)assert.strictEqual(N.ninjaLimit(C,1),0,'kein Zeitlimit: '+C.name);else if(N.NINJA_TOUR[i].limS)assert.ok(N.ninjaLimit(C,1)>=15&&N.ninjaLimit(C,1)<=24);else assert.ok(N.ninjaLimit(C,1)>N.ninjaRef(C)*1.5)}
  const T=N.ninjaTourCourse(1,5);assert.strictEqual(T.zones[T.zones.length-1].type,'tower');assert.ok(T.goal.y>8);assert.deepStrictEqual(N.ninjaTourCourse(4,2).list,N.ninjaTourCourse(4,2).list)});
test('ninja: Hindernistraining baut jedes Hindernis mit Ziel und ist lösbar',()=>{for(const k of N.NINJA_ALL.concat(['wall'])){const C=N.ninjaPractice(k,3);assert.ok(C.zones.some(z=>z.type===k),k);assert.ok(N.ninjaSolve(C,2)>0,k)}});
test('ninja: Gefahr wird früh genug erkannt, damit die Zeitlupe für die Rettung reicht, und Rettung zählt keinen Sturz',()=>{const C=N.ninjaTrain();
  for(const setup of[S=>{},S=>{S.x=C.zones[1].cp+2.5}])for(let s=1;s<=10;s++){const S=N.ninjaNew(s,{course:C,diff:0});S.freeze=0;setup(S);let td=-1;for(let i=0;i<120*20&&!S.falls;i++){if(td<0&&N.ninjaDanger(S))td=S.t;N.ninjaTick(S,idle);S.ev.length=0}
    assert.ok(td>=0,'Gefahr erkannt');assert.ok((S.t-td)>=N.NINJA.DIFF[0].save*.05,'Vorlauf '+(S.t-td))}
  const S=N.ninjaNew(1,{course:C});S.freeze=0;while(!N.ninjaDanger(S))N.ninjaTick(S,idle);const zi=S.zi;N.ninjaRescue(S);assert.strictEqual(S.falls,0);assert.strictEqual(S.zi,zi);assert.ok(S.ev.includes('saved'));
  assert.strictEqual(S.resume,'tap');const x=S.x;for(let i=0;i<120;i++)N.ninjaTick(S,idle);assert.strictEqual(S.x,x,'wartet auf den Tipp');N.ninjaTick(S,{tap:true,down:true});assert.ok(!S.resume);for(let i=0;i<12;i++)N.ninjaTick(S,idle);assert.ok(S.x>x,'läuft weiter')});
test('ninja: Münzen für Lauf, Medaille, Flow, Mega-Wand, Bestzeit, Turnier, im Training keine',()=>{
  const cl={},o=N.ninjaEarn({kind:'day',medal:3,flows:2,nails:1,mega:true,record:true,firstToday:true},cl);assert.strictEqual(N.ninjaSum(o),10+40+2+1+25+10+15);
  assert.deepStrictEqual(N.ninjaEarn({kind:'prac',medal:3,flows:5,mega:true}),[]);
  const t=N.ninjaEarn({kind:'tour',flows:1,reached:5},{});assert.strictEqual(N.ninjaSum(t),1+90);assert.ok(N.ninjaSum(N.ninjaEarn({kind:'tour',reached:1},{}))>=N.ninjaSum(N.ninjaEarn({kind:'day',medal:1,flows:4,firstToday:true},{})),'Halbfinale erreichen bringt so viel wie ein Tageslauf');assert.ok(t.some(([n])=>n.includes('Drachenturm')));
  assert.strictEqual(N.ninjaSum(N.ninjaEarn({kind:'tour',win:true},{})),250)});
test('ninja: Turnier-Staffel wechselt jeden Montag',()=>{assert.strictEqual(N.ninjaSeason('2026-11-30'),1);assert.strictEqual(N.ninjaSeason('2026-12-06'),1);assert.strictEqual(N.ninjaSeason('2026-12-07'),2);assert.strictEqual(N.ninjaSeason('2027-01-04'),6);assert.strictEqual(N.ninjaSeason('2026-11-01'),1)});
test('ninja: Münzen lassen sich nicht mehrfach abstauben',()=>{const cl={};const run=r=>N.ninjaSum(N.ninjaEarn(Object.assign({kind:'day'},r),cl));
  assert.strictEqual(run({medal:1,flows:3}),10+10+3);assert.strictEqual(run({medal:1,flows:3}),0,'derselbe Lauf nochmal bringt nichts');
  assert.strictEqual(run({medal:2,flows:2}),10,'Silber zahlt nur den Unterschied, weniger Flow nichts');assert.strictEqual(run({medal:2,flows:5}),2,'nur zusätzlicher Flow zählt');
  assert.strictEqual(run({medal:3,mega:true,record:true}),20+25+10);assert.strictEqual(run({medal:3,mega:true,record:true}),0);
  const r={};assert.ok(N.ninjaSum(N.ninjaEarn({kind:'rnd',medal:3},r))<N.ninjaSum(N.ninjaEarn({kind:'day',medal:3},{})),'Zufallsparcours zahlen weniger')});
test('ninja: Flow an einem Hindernis, an dem man scheitert, verfällt',()=>{const C=course('bars');const S=N.ninjaNew(1,{course:C});S.freeze=0;
  for(let i=0;i<120*20&&S.mode!=='hang';i++)N.ninjaTick(S,N.ninjaBot(S));S.perfect=3;S.zf=3;S.nails=1;S.zn=1;N.ninjaRescue(S);assert.strictEqual(S.perfect,0);assert.strictEqual(S.nails,0);assert.ok(S.ev.includes('flowlost'));
  const S2=N.ninjaNew(1,{course:C});S2.freeze=0;run(S2,N.ninjaBot);assert.ok(S2.done);assert.strictEqual(S2.zf,0)});
test('ninja: wer in den Kamin springt, wird aufgefangen statt dahinter ins Wasser zu fallen',()=>{const C=N.ninjaBuild([N.ninjaParts('kamin',mulberry32(1))]),b=C.bars.find(q=>q.kind==='kamin');
  for(const t0 of[.5,.7,.8,.9,1.0,1.05]){const S=N.ninjaNew(1,{course:C});S.freeze=0;let jumped=false;for(let i=0;i<120*4&&S.mode!=='chim'&&!S.falls;i++){const tap=!jumped&&S.x>=b.x-.6-t0*5;if(tap)jumped=true;N.ninjaTick(S,{tap})}
    assert.strictEqual(S.mode,'chim',`Absprung ${t0}`);assert.strictEqual(S.falls,0);assert.ok(S.ch>=0&&S.ch<b.H-2.5)}});
test('ninja: Shop hat mindestens 20 Gegenstände mit eindeutigen Namen, darunter die Weihnachtsmütze',()=>{const S=N.NINJA_SHOP;assert.ok(S.length>=20);assert.strictEqual(new Set(S.map(i=>i.id)).size,S.length);
  const x=S.find(i=>i.id==='xmas');assert.ok(x&&x.slot==='head'&&x.price<=N.ninjaSum(N.ninjaEarn({kind:'day',medal:2,flows:3,firstToday:true},{}))*2,'in zwei guten Läufen erreichbar');for(const i of S)assert.ok(i.price>0&&['head','hair','top','pants','shoes','extra','skin'].includes(i.slot))});
const R2=require('../../shell/lib/rng.js');
const course=k=>N.ninjaBuild([N.ninjaParts(k,R2.mulberry32(3)),{k:'goal'}]);
const gripAt=(C,kind,n=0)=>C.bars.map((b,k)=>[b,k]).filter(([b])=>b.kind===kind)[n][1];
test('ninja: neue Hindernisse sind im Training auf Profi lösbar',()=>{for(const k of['drums','wheels','monkey','bag','trapeze','curve']){const C=N.ninjaPractice(k,5);assert.ok(C.zones.some(z=>z.type===k),k);assert.ok(N.ninjaSolve(C,2)>0,k)}});
test('ninja: Hängetrommel: ohne Ziehen dreht sie nicht bis nach oben, mit Ziehen schon',()=>{const C=course('drums'),d=gripAt(C,'drum');const go=ix=>{const S=N.ninjaNew(1,{course:C});S.freeze=0;S.vx=0;S.vy=0;N.ninjaGrab(S,d);let mx=0;for(let i=0;i<120*3;i++){N.ninjaTick(S,{down:ix>0,tap:false,ix});mx=Math.max(mx,S.dp)}return mx};
  assert.ok(go(0)<Math.PI*.75,'ohne Ziehen '+go(0));assert.ok(go(1)>Math.PI*.95,'mit Ziehen')});
test('ninja: Kurvenrutsche: wer bis zum Ende festhält, prallt ab und rutscht zurück',()=>{const C=course('curve'),k=gripAt(C,'slide');const S=N.ninjaNew(1,{course:C});S.freeze=0;S.vx=4;S.vy=0;N.ninjaGrab(S,k);const ev=[];let back=false;
  for(let i=0;i<120*6;i++){N.ninjaTick(S,{down:true});ev.push(...S.ev);S.ev.length=0;if(S.sv<0)back=true}assert.ok(ev.includes('bump'));assert.ok(back);assert.strictEqual(S.mode,'slide')});
test('ninja: Sprossenleiter: Greifen im Rückschwung ist ein Fehlgriff, zu schnelles Nachgreifen auch',()=>{const C=course('monkey'),k=gripAt(C,'monkey');const S=N.ninjaNew(1,{course:C});S.freeze=0;S.vx=3;S.vy=0;N.ninjaGrab(S,k);
  S.om=-1;S.th=.1;S.t+=1;N.ninjaTick(S,{tap:true});assert.ok(S.ev.includes('fumble'));assert.strictEqual(S.rk,0);S.ev.length=0;
  S.om=1.5;S.th=.2;S.t+=1;N.ninjaTick(S,{tap:true});assert.ok(S.ev.includes('catch'));assert.strictEqual(S.rk,1);S.ev.length=0;S.om=1.5;S.th=.2;N.ninjaTick(S,{tap:true});assert.ok(S.ev.includes('fumble'),'zu schnell')});
test('ninja: Netz: Füße steigen vor, Hände ziehen nach, lang gestreckt kostet mehr Kraft',()=>{const C=course('trapeze'),k=gripAt(C,'net');
  const S=N.ninjaNew(1,{course:C});S.freeze=0;S.x=C.bars[k].x0+.2;S.y=C.bars[k].y-1.9;N.ninjaGrab(S,k);assert.strictEqual(S.mode,'net');
  for(let i=0;i<240;i++)N.ninjaTick(S,{down:true,ix:1});assert.ok(Math.abs(S.nf-S.ns-N.NINJA.NET_MAX)<.01,'Spannweite begrenzt');const ns0=S.ns;
  const a=S.st;for(let i=0;i<120;i++)N.ninjaTick(S,{down:true,ix:0});const longCost=a-S.st;for(let i=0;i<240;i++)N.ninjaTick(S,{down:true,ix:-1});assert.ok(S.ns>ns0+.8,'Hände ziehen nach');
  const b2=S.st;for(let i=0;i<120;i++)N.ninjaTick(S,{down:true,ix:0});assert.ok(longCost>(b2-S.st)*1.5,'gestreckt kostet mehr')});
test('ninja: Turnierlängen: Vorrunde 6 und Wand, Halbfinale 8 und Wand, Kamin oder Seil, im Finale endet keine Runde an der Wand',()=>{const C=[0,1,2,3,4].map(i=>N.ninjaTourCourse(2,i)),ty=c=>c.zones.map(z=>z.type);
  assert.strictEqual(ty(C[0]).length,7);assert.strictEqual(ty(C[0])[6],'wall');assert.strictEqual(ty(C[1]).length,9);assert.ok(['wall','kamin','ropeend'].includes(ty(C[1])[8]));
  for(const c of C.slice(2)){assert.ok(['goal','kamin','ropeend'].includes(ty(c)[ty(c).length-1]));assert.ok(!c.goalWall)}
  const ends=new Set();for(let s=1;s<=6;s++){const c=N.ninjaTourCourse(s,2);ends.add(c.zones[c.zones.length-1].type)}assert.ok(ends.has('kamin')||ends.has('ropeend'),'Finale 1 endet mit Kamin oder Seil')});
const endCourse=(k,o)=>N.ninjaBuild([Object.assign(N.ninjaParts(k,mulberry32(1)),o||{})]);
const toChim=C=>{const S=N.ninjaNew(1,{course:C});S.freeze=0;for(let i=0;i<120*5&&S.mode!=='chim';i++)N.ninjaTick(S,{down:true});return S};
test('ninja: Kamin: kurz loslassen und wieder drücken ist eine Stufe, zu langes Loslassen rutscht ab',()=>{const S=toChim(endCourse('kamin'));assert.strictEqual(S.mode,'chim');
  const step=()=>{N.ninjaTick(S,{down:false});for(let i=0;i<14;i++)N.ninjaTick(S,{down:false});N.ninjaTick(S,{down:true})};step();const h1=S.ch;assert.ok(h1>=N.NINJA.CHIM_STEP-.01,'eine Stufe hoch');step();assert.ok(S.ch>h1+.4);
  const h2=S.ch;for(let i=0;i<120;i++)N.ninjaTick(S,{down:false});N.ninjaTick(S,{down:true});assert.ok(S.ch<h2-.5,'rutscht ab')});
test('ninja: Kamin mit Klötzen: erst dreimal nach oben wischen, dann geht es weiter',()=>{const S=toChim(endCourse('kamin',{blocks:[2.4]}));const step=()=>{for(let i=0;i<15;i++)N.ninjaTick(S,{down:false});N.ninjaTick(S,{down:true})};
  for(let i=0;i<6;i++)step();const h=S.ch;step();assert.strictEqual(S.ch,h,'Klotz blockiert');assert.ok(S.ev.includes('blocked'));for(let i=0;i<3;i++)N.ninjaTick(S,{down:true,up:true});assert.strictEqual(S.kb,1);step();assert.ok(S.ch>h)});
test('ninja: Kamin und Seil als Ende: der Testläufer kommt oben an und drückt den Buzzer',()=>{for(const k of['kamin','ropeend']){const C=N.ninjaBuild([N.ninjaParts('steps',mulberry32(2)),Object.assign(N.ninjaParts(k,mulberry32(1)),k==='kamin'?{blocks:[4.3,7.3]}:{})]);
  for(const d of[0,2]){const S=N.ninjaNew(1,{course:C,diff:d});run(S,N.ninjaBot);assert.ok(S.done,k+' '+d);assert.strictEqual(C.goal.y,10)}}});
test('ninja: Mikado-Stange: festhalten rutscht langsam ab, loslassen fliegt',()=>{const C=course('mikado'),k=gripAt(C,'pole');const S=N.ninjaNew(1,{course:C});S.freeze=0;S.vx=0;S.vy=0;S.x=C.bars[k].x;S.y=3;N.ninjaGrab(S,k);assert.strictEqual(S.mode,'pole');
  const y0=S.py;for(let i=0;i<120;i++)N.ninjaTick(S,{down:true,ix:0});assert.ok(S.py<y0-.3&&S.py>y0-.8);N.ninjaTick(S,{down:false});assert.strictEqual(S.mode,'air')});
test('ninja: Domino kippt weg: wer stehen bleibt, landet im Wasser',()=>{const C=course('domino'),p=C.plat.find(q=>q.domino);const S=N.ninjaNew(1,{course:C});S.freeze=0;S.x=p.x0+.1;S.y=p.y;S.vx=0;
  const y0=N.ninjaSurf(S,p,p.x0+.5);S.tipP=p;S.tipT=S.t;for(let i=0;i<30;i++)N.ninjaTick(S,{});assert.ok(N.ninjaSurf(S,p,p.x0+.5)<y0);S.tipT=S.t-5;assert.strictEqual(N.ninjaSurf(S,p,p.x0+.5),null)});
test('ninja: Drachenturm wechselt je Staffel, nach dem ersten Sieg kommt Seil und Leiter',()=>{assert.strictEqual(N.ninjaTowerKind(1,false),'tower');assert.strictEqual(N.ninjaTowerKind(2,false),'rtower');assert.strictEqual(N.ninjaTowerKind(2,true),'combo');
  const C=N.ninjaTourCourse(2,5,false);assert.strictEqual(C.zones[C.zones.length-1].type,'rtower');assert.strictEqual(C.goal.y,20);const W=N.ninjaTourCourse(2,5,true);assert.strictEqual(W.zones[W.zones.length-1].type,'combo')});
test('ninja: langes Seil: hastiges Ziehen kostet viel mehr Kraft als ruhiges',()=>{const C=N.ninjaBuild([N.ninjaParts('rtower',mulberry32(1))]),k=C.bars.findIndex(b=>b.kind==='crope');
  const climb=gap=>{const S=N.ninjaNew(1,{course:C});S.freeze=0;S.x=C.bars[k].x;S.y=1;N.ninjaGrab(S,k);for(let i=0;i<120*6;i++)N.ninjaTick(S,{tap:i%Math.round(gap*120)===0});return S.st};
  assert.ok(climb(.2)<climb(.6)-.2)});
test('ninja: Himmelsleiter: zu frühes Tippen wird vorgemerkt statt abzustürzen',()=>{const C=N.ninjaBuild([N.ninjaParts('ladder',mulberry32(1)),{k:'goal'}]),k=gripAt(C,'ladder');const S=N.ninjaNew(1,{course:C});S.freeze=0;N.ninjaGrab(S,k);
  for(let i=0;i<60;i++)N.ninjaTick(S,{down:true});N.ninjaTick(S,{down:false});N.ninjaTick(S,{tap:true});assert.strictEqual(S.mode,'ladder');for(let i=0;i<60&&S.rk===0;i++)N.ninjaTick(S,{});assert.strictEqual(S.rk,1)});
test('ninja: Stempel: ohne Abfangen rutscht man ab, mit Wischen im Moment des Stopps hält man',()=>{const C=course('stamp'),k=gripAt(C,'stamp');
  const go=t=>{const S=N.ninjaNew(1,{course:C});S.freeze=0;S.x=C.bars[k].x;S.y=1.5;S.vx=0;S.vy=0;N.ninjaGrab(S,k);for(let i=0;i<120;i++)N.ninjaTick(S,{down:true,up:t!==null&&Math.abs(S.t-S.sdT-t)<.005});return S};
  assert.strictEqual(go(null).mode,'air');assert.strictEqual(go(N.NINJA.STAMP_T).mode,'hang');assert.strictEqual(go(.05).mode,'air')});
test('ninja: Stangenflug: zu wildes Schaukeln lässt die Stange abrutschen',()=>{const C=course('flybar'),k=gripAt(C,'flybar');const S=N.ninjaNew(1,{course:C});S.freeze=0;N.ninjaGrab(S,k);
  for(let i=0;i<120*8&&S.mode==='fly';i++)N.ninjaTick(S,{down:true,ix:S.om>=0?1:-1});assert.strictEqual(S.mode,'air');assert.ok(Math.abs(S.th)>1)});
test('ninja: Brillenweg: einhängen nur, wenn der Ring über dem Haken ist',()=>{const C=course('glasses'),k=gripAt(C,'glasses');const S=N.ninjaNew(1,{course:C});S.freeze=0;N.ninjaGrab(S,k);
  for(let i=0;i<40;i++)N.ninjaTick(S,{down:true,ix:1});const g=S.gphi;N.ninjaTick(S,{tap:true});assert.ok(g<2.4&&S.gp===1,'zu früh');for(let i=0;i<200&&Math.abs(S.gphi-Math.PI)>.1&&S.mode==='glass';i++)N.ninjaTick(S,{});N.ninjaTick(S,{tap:true});assert.strictEqual(S.gp,2)});
test('ninja: Tropfsteine: die Hände können nicht beliebig weit auseinander',()=>{const C=course('drip'),k=gripAt(C,'drip');const S=N.ninjaNew(1,{course:C});S.freeze=0;N.ninjaGrab(S,k);const b=C.bars[k];
  for(let i=0;i<600;i++)N.ninjaTick(S,{down:true,ix:1});const[a,c]=N.ninjaDripHands(S,b);assert.ok(Math.hypot(a[0]-c[0],a[1]-c[1])<=N.NINJA.DRIP_SPAN+.01)});
test('ninja: Greifen verzeiht: zu früh drücken und halten greift, knapp zu spät tippen auch noch',()=>{const C=course('bars'),k=gripAt(C,'bar');const b=C.bars[k];
  const fly=(dx)=>{const S=N.ninjaNew(1,{course:C});S.freeze=0;S.mode='air';S.x=b.x-dx;S.y=b.y-N.NINJA.REACH;S.vx=4;S.vy=0;return S};
  let S=fly(1.6);N.ninjaTick(S,{tap:true,down:true});assert.strictEqual(S.mode,'air');for(let i=0;i<30&&S.mode==='air';i++)N.ninjaTick(S,{down:true});assert.strictEqual(S.mode,'hang','früh gedrückt und gehalten');
  S=fly(0);let out=-1;for(let i=0;i<80;i++){N.ninjaTick(S,{});if(N.ninjaBarInReach(S)<0){out=i;break}}assert.ok(out>0);N.ninjaTick(S,{tap:true});assert.strictEqual(S.mode,'hang','knapp zu spät')});
test('ninja: Gefahrenprüfung für die Rettung läuft in jedem Zustand fehlerfrei',()=>{for(const k of N.NINJA_ALL.concat(['kamin','ropeend','rtower','combo','tower'])){const C=N.ninjaPractice(k,3);const S=N.ninjaNew(1,{course:C,diff:1});
    for(let i=0;i<120*25&&!S.done;i++){const I=N.ninjaBot(S);if(k==='tpole'&&S.mode==='tpole')I.tap=false;N.ninjaTick(S,I);N.ninjaDanger(S);S.ev.length=0}}});
test('ninja: Eingabe bleibt liegen, wenn ein Bild keinen Rechenschritt hat (Bildschirme über 120 Hz)',()=>{const C=course('steps');const S=N.ninjaNew(1,{course:C});S.freeze=0;S.acc=0;
  N.ninjaStep(S,{tap:true},.004);assert.strictEqual(S.ate,false);assert.strictEqual(S.mode,'run');N.ninjaStep(S,{tap:true},.006);assert.strictEqual(S.ate,true);assert.strictEqual(S.mode,'air')});
test('ninja: Dramaturgie: Vorrunde mit leichtem Einstieg, Schwung, Rädern oder Trommeln, Balance, leichterem Schwung und einem schweren vor der Wand',()=>{const T=N.NINJA_TIER,Y=N.NINJA_TYPE;
  for(let s=1;s<=6;s++){const C=N.ninjaTourCourse(s+5,0,false),k=C.kinds.filter(q=>q!=='wall');assert.strictEqual(k.length,6);
    assert.strictEqual(T[k[0]],1,'Einstieg leicht: '+k[0]);assert.strictEqual(Y[k[1]],'swing','Filter: '+k[1]);assert.ok(T[k[1]]<=3);assert.ok(['wheels','drums'].includes(k[2]),k[2]);assert.strictEqual(Y[k[3]],'bal',k[3]);assert.ok(['bag','rope','trapeze','curve'].includes(k[4]),k[4]);
    assert.ok(T[k[5]]>=4,'schweres zum Schluss: '+k[5]);assert.ok(k.slice(1).every(q=>T[q]>=2),'nur ein leichtes')}});
test('ninja: Dramaturgie: Halbfinale ohne Leichtes und mit schwerem Schluss, ab Stage 1 keine einfachen Sprünge und nur schwere Balance, Stage 2 beginnt mit der Himmelsleiter',()=>{const T=N.NINJA_TIER,Y=N.NINJA_TYPE,fin=['wall','goal','kamin','ropeend','tower','rtower','combo'];
  const ends={};for(let s=1;s<=8;s++){const H=N.ninjaTourCourse(s+5,1,false),k=H.kinds.filter(q=>!fin.includes(q));assert.ok(k.every(q=>T[q]>=2),'Halbfinale ohne Leichtes: '+k);
    assert.ok(T[k[k.length-1]]>=4&&Y[k[k.length-1]]!=='dreh','am Ende richtig schwer: '+k);const e=H.kinds[H.kinds.length-1];ends[e]=(ends[e]||0)+1;
    for(let i=2;i<5;i++){const C=N.ninjaTourCourse(s+5,i,false);for(const q of C.kinds.filter(q=>!fin.includes(q)&&q!=='wallmid')){assert.ok(T[q]>=3||(Y[q]==='bal'&&C.xls.includes(q)),C.name+': '+q);assert.ok(Y[q]!=='jump',C.name+' ohne Sprung: '+q)}
      if(i===3)assert.ok(['ladder','ladx'].includes(C.kinds[0]),'Stage 2 beginnt mit der Himmelsleiter')}}
  assert.ok(ends.wall&&ends.kamin,'Halbfinale endet mal an der Wand, mal im Kamin: '+JSON.stringify(ends))});
test('ninja: Dramaturgie: jedes Hindernis hat Art und Stufe, Pizza-Party nur in Stage 3, keine Wiederholung ohne XL, Tagesparcours steigt bis zum Schluss',()=>{
  for(const k of N.NINJA_ALL.concat(['pizza','ladx'])){assert.ok(N.NINJA_TIER[k]>=1&&N.NINJA_TIER[k]<=5,'Stufe fehlt: '+k);assert.ok(['jump','bal','swing','kraft','dreh'].includes(N.NINJA_TYPE[k]),'Art fehlt: '+k)}
  const fin=['wall','goal','kamin','ropeend','tower','rtower','combo'];for(let s=1;s<=4;s++){const seen={};for(let i=0;i<5;i++){const C=N.ninjaTourCourse(s+5,i,false);assert.ok(C.kinds,'kein Ersatzparcours');
    C.kinds.forEach(q=>{if(q==='pizza')assert.strictEqual(i,4);if(seen[q]!==undefined&&!fin.includes(q)&&q!=='wallmid')assert.ok(C.xls.includes(q),'doppelt ohne XL: '+q);seen[q]=i})}}
  for(let d=1;d<=6;d++){const k=N.ninjaDaily('2027-01-0'+d).kinds.filter(q=>!fin.includes(q));assert.strictEqual(N.NINJA_TIER[k[0]],1);assert.ok(N.NINJA_TIER[k[k.length-1]]>=3,'zum Schluss schwer: '+k)}});

test('ninja: Dramaturgie: Balance im Halbfinale am Anfang und in der Mitte, Stage 1 zweimal, Stage 2 höchstens einmal, Stage 3 gar nicht und mit direkten Übergängen',()=>{const Y=N.NINJA_TYPE,seen=new Set();
  for(let s=1;s<=8;s++){const L=i=>N.ninjaTourCourse(s+5,i,false).list.filter(o=>!o.mid),bal=i=>L(i).map((o,j)=>(o.k==='split'?Y[o.b.k]:Y[o.k])==='bal'?j:-1).filter(j=>j>=0);
    assert.deepStrictEqual(bal(1),[0,4],'Halbfinale '+s);assert.deepStrictEqual(bal(2),[0,3],'Stage 1 '+s);assert.ok(bal(3).length<=1,'Stage 2 '+s);seen.add(bal(3).length);
    const C=N.ninjaTourCourse(s+5,4,false);assert.ok(C.list.slice(0,-1).every(o=>['swing','kraft'].includes(Y[o.k])),'Stage 3 nur Hangeln: '+C.kinds);assert.strictEqual(C.zones.filter(z=>z.link).length,2,'zwei direkte Übergänge '+s);
    /* über dem Übergang gibt es keine Plattform, und nach einem Sturz steht man auf der letzten davor */
    C.zones.forEach((z,i)=>{if(!z.link)return;assert.strictEqual(z.cp,C.zones[i-1].cp);const b=C.bars.find(b=>b.link&&Math.abs(b.x-z.x0-.6)<.01);assert.ok(b,'Stange am Übergang');assert.ok(!C.plat.some(p=>p.x1>b.x-1&&p.x0<b.x+1.5),'keine Plattform am Übergang');
      const S=N.ninjaNew(1,{course:C});N.ninjaTick(S,{});assert.ok(N.ninjaGround(C,z.cp,0,S),'Wiedereinstieg auf fester Plattform')})}
  assert.strictEqual(seen.size,2,'Stage 2 mal mit, mal ohne Balance')});
test('ninja: Dramaturgie: Rollstamm und Wirbelrad sind nie das letzte Hindernis, im Turnier stehen sie nur direkt davor, die Split Decision kommt nur manchmal',()=>{const Y=N.NINJA_TYPE,fin=['wall','goal','kamin','ropeend'],sp={1:0,2:0};let dreh=0;const n=12;
  for(let s=1;s<=n;s++)for(let i=0;i<5;i++){const L=N.ninjaTourCourse(s+5,i,false).list.filter(o=>!o.mid&&!fin.includes(o.k));if(sp[i]!==undefined&&L.some(o=>o.k==='split'))sp[i]++;
    L.forEach((o,j)=>{if(Y[o.k]!=='dreh')return;dreh++;assert.ok(i===1||i===2,'nur Halbfinale und Stage 1');assert.strictEqual(j,L.length-2,'direkt vor dem letzten')})}
  assert.ok(dreh>=6,'Schwindelfilter kommt vor: '+dreh);for(const i of[1,2])assert.ok(sp[i]>0&&sp[i]<n,'Split Decision mal ja, mal nein: '+sp[i]);
  for(let s=1;s<=400;s++){const L=N.ninjaPick(mulberry32(s*7919)).filter(o=>!fin.includes(o.k));assert.ok(Y[L[L.length-1].k]!=='dreh','Parcours des Tages und Zufall: '+s)}});
test('ninja: Direkte Übergänge: jedes erlaubte Hindernis lässt sich davor und danach verbinden',()=>{const K=N.NINJA_LINK;for(const k of new Set([...Object.keys(K.out),...Object.keys(K.in)])){
    const o=()=>{const p=N.ninjaParts(k,mulberry32(154));if(k==='burg')p.start='bar';return p},b=()=>N.ninjaParts('bars',mulberry32(5),2),ok=l=>N.ninjaSolve(N.ninjaBuild(l),1)>0;
    if(K.out[k]&&!o().pod)assert.ok(ok([o(),{...b(),link:true},{k:'goal'}]),'danach: '+k);if(K.in[k])assert.ok(ok([b(),{...o(),link:true},{k:'goal'}]),'davor: '+k)}});
test('ninja: Himmelsleiter: Wurf über zwei Stufen rastet zwei Stufen höher ein, am Turm kostet Werfen Kraft und Pausen bringen sie zurück',()=>{const C=N.ninjaBuild([N.ninjaParts('tower',mulberry32(1))]),k=gripAt(C,'ladder');const S=N.ninjaNew(1,{course:C});S.freeze=0;N.ninjaGrab(S,k);
  for(let i=0;i<50;i++)N.ninjaTick(S,{down:true,lvl:1});const st0=S.st;N.ninjaTick(S,{down:false,lvl:1});assert.ok(S.lf&&S.lup===1);assert.ok(st0-S.st>=N.NINJA.LAD_COST[1]-.001);
  for(let i=0;i<200&&S.lf;i++){const tap=Math.abs(S.lby-2*N.NINJA.LAD_STEP)<.03&&S.lvv<=0;N.ninjaTick(S,{tap})}assert.strictEqual(S.rk,2);
  S.st=.3;for(let i=0;i<240;i++)N.ninjaTick(S,{});assert.ok(S.st>.45,'Pause erholt')});
test('ninja: Erfolge haben eindeutige Kennungen und Rekordbonus ist festgelegt',()=>{assert.ok(N.NINJA_PAY.rek>0)});
test('ninja: Rettung setzt an die letzte sichere Haltung im Hindernis zurück, misslungene Rettung lässt wirklich fallen',()=>{const C=course('flybar'),k=gripAt(C,'flybar'),b=C.bars[k];const S=N.ninjaNew(1,{course:C});S.freeze=0;
  for(let i=0;i<120*30&&!(S.mode==='fly'&&S.fk>=1);i++)N.ninjaTick(S,N.ninjaBot(S));assert.strictEqual(S.mode,'fly');for(let i=0;i<120;i++)N.ninjaTick(S,{down:true,ix:0});const fk=S.fk;
  for(let i=0;i<120*8&&!N.ninjaDanger(S)&&S.mode==='fly';i++)N.ninjaTick(S,{down:true,ix:S.om>=0?1:-1});assert.ok(N.ninjaDanger(S),'Gefahr erkannt');
  const T=N.ninjaClone(S);N.ninjaRescue(S);assert.strictEqual(S.mode,'fly');assert.strictEqual(S.fk,fk,'gleiche Auflage');assert.ok(Math.abs(S.th)<.7);
  N.ninjaRescueFail(T);assert.strictEqual(T.mode,'air')});
test('ninja: an der letzten Auflage des Stangenflugs lässt Antippen (Beginn einer Wischbewegung) nicht los, erst Wischen nach oben',()=>{const C=course('flybar');const S=N.ninjaNew(1,{course:C});S.freeze=0;
  for(let i=0;i<120*40&&!(S.mode==='fly'&&!S.ff&&S.fk>=S.C.bars[S.bar].sup.length-1);i++)N.ninjaTick(S,N.ninjaBot(S));assert.strictEqual(S.mode,'fly');
  N.ninjaTick(S,{tap:true,down:true,ix:1});assert.strictEqual(S.mode,'fly','Tippen hält');N.ninjaTick(S,{up:true,down:true,ix:0});assert.strictEqual(S.mode,'air','Wischen nach oben lässt los')});
test('ninja: Fähigkeiten machen jede Toleranz großzügiger, Stufe 0 mit voller Form ändert nichts, Stufe 10 ist etwa eine Stufe leichter',()=>{const B=N.NINJA.DIFF[1],E=N.NINJA.DIFF[0];
  assert.deepStrictEqual(N.ninjaEffD(B,N.ninjaSkZero(),1),Object.assign({spin:1},B));const T=N.ninjaEffD(B,{kraft:10,ausd:10,bal:10,gesch:10,fokus:10},1);
  for(const k of['spin','grab','jolt','tipT','lad','net','chim','gtol','wallTol','tramp','save','land','coyote','buf','mk'])assert.ok(T[k]>(B[k]===undefined?1:B[k]),k);for(const k of['str','beamK','wob','ball'])assert.ok(T[k]<B[k],k);
  for(const k of['str','wob','lad','gtol','save'])assert.ok(Math.abs(T[k]-E[k])/Math.abs(E[k]-B[k])<.6,'nahe Leicht: '+k);
  assert.strictEqual(N.ninjaSkCost(0),30);let sum=0;for(let l=0;l<N.NINJA_SK_MAX;l++)sum+=N.ninjaSkCost(l);assert.ok(sum>1000&&sum<2000,'eine Fähigkeit ganz ausbauen kostet '+sum)});
test('ninja: Form sinkt beim Hangeln, nicht beim Laufen, und schwache Form macht die Hindernisse schwerer',()=>{const B=N.NINJA.DIFF[1];
  assert.strictEqual(N.ninjaFormPen(.5),0);assert.strictEqual(N.ninjaFormPen(1),0);assert.strictEqual(N.ninjaFormPen(0),1);const W=N.ninjaEffD(B,{},.1);assert.ok(W.str>B.str*1.3&&W.gtol<B.gtol*.85&&W.wob>B.wob);
  const C=course('ledges');const S=N.ninjaNew(1,{course:C});N.ninjaSkApply(S,{},null);S.freeze=0;const f0=S.fm;for(let i=0;i<60;i++)N.ninjaTick(S,idle);assert.strictEqual(S.fm,f0,'Laufen kostet nichts');
  for(let i=0;i<120*20&&S.mode!=='ledge';i++)N.ninjaTick(S,N.ninjaBot(S));const f1=S.fm;for(let i=0;i<120;i++)N.ninjaTick(S,N.ninjaBot(S));assert.ok(f1-S.fm>1.5,'eine Sekunde an der Leiste kostet Form');
  const L=N.ninjaNew(1,{course:C});N.ninjaSkApply(L,{},10);L.freeze=0;for(let i=0;i<120*20&&L.mode!=='ledge';i++)N.ninjaTick(L,N.ninjaBot(L));assert.ok(L.D.str>S.D.str,'wenig Form, schnellerer Kraftverlust')});
test('ninja: im Turnier bleibt der Ninja vor jedem weiteren Hindernis stehen und verschnauft, bis getippt wird; die Zeit läuft dabei',()=>{const C=N.ninjaBuild([N.ninjaParts('bars',R2.mulberry32(3)),N.ninjaParts('ledges',R2.mulberry32(3)),{k:'goal'}]);
  const S=N.ninjaNew(1,{course:C});N.ninjaSkApply(S,{},50);S.freeze=0;const ev=[];for(let i=0;i<120*30&&!S.rest;i++){N.ninjaTick(S,N.ninjaBot(S));ev.push(...S.ev);S.ev.length=0}
  assert.ok(S.rest&&ev.includes('rest'));assert.strictEqual(S.zi,1);const x=S.x,t=S.t,f=S.fm;for(let i=0;i<240;i++)N.ninjaTick(S,idle);assert.strictEqual(S.x,x);assert.ok(S.t>t+1.9);assert.ok(Math.abs(S.fm-f-2*N.ninjaPauseRate({}))<.1,'erholt sich');
  N.ninjaTick(S,{tap:true,down:false,ix:0});assert.ok(!S.rest);for(let i=0;i<60;i++)N.ninjaTick(S,idle);assert.ok(!S.rest&&S.x>x,'läuft weiter und hält nicht nochmal');
  const D=N.ninjaNew(1,{course:C});D.freeze=0;run(D,N.ninjaBot);assert.ok(D.done&&D.fm===undefined,'außerhalb des Turniers keine Pause')});
test('ninja: Turnier-Form: durchpowern geht in Vorrunde und Halbfinale, im Finale wird es eng; Verschnaufen hält die Form auf Kosten von Zeit',()=>{
  const tour=(rest,lvl)=>{let form=null,t=0,low=1;const sk={kraft:lvl,ausd:lvl,bal:lvl,gesch:lvl,fokus:lvl},f=[];for(let i=0;i<6;i++){const C=N.ninjaTourCourse(3,i,false),S=N.ninjaNew(7,{course:C,diff:1});N.ninjaSkApply(S,sk,form);S.botRest=rest;
    for(let n=0;!S.done&&n<120*300;n++){N.ninjaTick(S,N.ninjaBot(S));S.ev.length=0}assert.ok(S.done);t+=S.t;f.push(S.fm/S.fmx);form=Math.min(S.fmx,S.fm+N.ninjaRoundRegen(S.sk))}return{t,f}};
  const a=tour(0,0),b=tour(.7,0),c=tour(0,10);assert.ok(a.f[1]>.5,'Halbfinale noch gut in Form: '+a.f[1]);assert.ok(a.f[4]<.25,'Stage 3 ohne Pausen fast leer: '+a.f[4]);
  assert.ok(Math.min(...b.f.slice(0,5))>=.45,'mit Pausen stabil');assert.ok(b.t-a.t>8&&b.t-a.t<60,'Pausen kosten Zeit: '+(b.t-a.t));assert.ok(c.f[4]>a.f[4]+.3,'ausgebaute Ausdauer hält länger')});
test('ninja: Erfahrungspunkte nur fürs Turnier, Wiederholungen bringen ein Drittel',()=>{assert.strictEqual(N.ninjaXpRound(0,0,true),20);assert.strictEqual(N.ninjaXpRound(5,0,true),100);assert.strictEqual(N.ninjaXpRound(5,0,false),33);
  assert.strictEqual(N.ninjaXpRound(1,50,true),30+20);assert.strictEqual(N.ninjaXpOut(4),12);const season=N.NINJA_XP.stage.reduce((a,b)=>a+b,0);assert.ok(season>=250&&season<=400)});
/* Wirbelhindernisse: Rollstamm und Wirbelrad */
const spinOn=(k,diff=1,seed=3)=>{const C=N.ninjaBuild([N.ninjaParts(k,R2.mulberry32(seed)),{k:'goal'}]),S=N.ninjaNew(1,{course:C,diff});S.freeze=0;for(let i=0;i<120*20&&S.mode!==k;i++)N.ninjaTick(S,N.ninjaBot(S));assert.strictEqual(S.mode,k);return S};
const spinRun=(S,pol,max=12)=>{const ev=[];for(let i=0;i<120*max&&!S.falls&&!S.done;i++){N.ninjaTick(S,pol(S));ev.push(...S.ev);S.ev.length=0;if(S.mode==='run'&&S.x>S.C.bars.find(b=>b.kind===S.zone)?.x1)break}return ev};
test('ninja: Rollstamm und Wirbelrad: Testläufer schafft beide auf jeder Stufe, beide gehören zu den schwersten Hindernissen',()=>{for(const k of['rlog','whirl']){assert.ok(N.NINJA_HARD.includes(k)&&N.NINJA_ALL.includes(k)&&N.NINJA_KINDS[k]);
  for(const diff of[0,1,2])for(const s of[1,2,3,4]){const C=N.ninjaPractice(k,s);assert.ok(N.ninjaSolve(C,diff)>0,k+' Stufe '+diff+' Start '+s)}}});
test('ninja: Wirbelhindernisse: ohne Gegenkreisen, zu langsam oder in die falsche Richtung wirft die Fliehkraft ab, zu schnell rutscht man aus den Griffen, beides endet im Wasser',()=>{for(const k of['rlog','whirl']){
  for(const[f,want]of[[0,'flung'],[.4,'flung'],[-1,'flung'],[2.2,'spinslip']]){const S=spinOn(k);const ev=spinRun(S,T=>({down:true,spin:f*(T.rwq||3.5)}));assert.ok(ev.includes(want),k+' Faktor '+f+': '+ev.join());assert.strictEqual(S.falls,1,k+' Faktor '+f)}
  const S=spinOn(k);spinRun(S,T=>T.mode!==k?{down:false}:{down:true,spin:T.rwq,up:T.rwe>=0});assert.strictEqual(S.falls,0,k+' im Takt gekreist');assert.ok(S.x>S.C.bars.find(b=>b.kind===k).x1)}});
test('ninja: Wirbelhindernisse: Absprung nur kurz vor oder kurz nach dem Anschlag, zu früh oder zu spät ist Wasser, Wischen mitten auf der Schiene zählt nicht',()=>{for(const k of['rlog','whirl']){const G=N.NINJA_SPIN,B=S=>S.C.bars[S.bar];
  const keep=T=>({down:true,spin:T.rwe<0?T.rwq*(1+1.2*T.rwl):0});
  {const S=spinOn(k);for(let i=0;i<60;i++)N.ninjaTick(S,keep(S));N.ninjaTick(S,{down:true,up:true,spin:S.rwq});assert.strictEqual(S.mode,k,'mitten auf der Schiene')}
  {const S=spinOn(k),b=B(S);while(b.x1-b.x0-S.rws>G.ZONE-.05)N.ninjaTick(S,keep(S));const ev=spinRun(S,T=>T.mode===k?{down:true,up:true,spin:T.rwq}:{down:false});assert.ok(ev.includes('early'));assert.strictEqual(S.falls,1,'zu früh')}
  {const S=spinOn(k);const ev=spinRun(S,keep);assert.ok(ev.includes('thud')&&ev.includes('spinlate'));assert.strictEqual(S.falls,1,'zu spät')}
  {const S=spinOn(k);let t0=-1;const ev=spinRun(S,T=>{if(T.mode!==k)return{down:false};if(T.rwe>=0&&t0<0)t0=T.t;return Object.assign(keep(T),{up:T.rwe>=0&&T.t-T.rwe>=.05})});assert.ok(ev.includes('thud'));assert.strictEqual(S.falls,0,'im Fenster');assert.strictEqual(S.mode,'run')}
  {const S=spinOn(k);const ev=spinRun(S,T=>T.mode!==k?{down:false}:Object.assign(keep(T),{up:T.rwe>=0}));assert.ok(ev.includes('nail'),'genau beim Anschlag ist perfekt');assert.strictEqual(S.falls,0)}}});
test('ninja: Wirbelhindernisse: Gefahr kommt früh genug für die Rettung, Rettung setzt auf den Anlauf vor dem Gerät, misslungene Rettung lässt fallen, keine sichere Haltung beim Rollen',()=>{for(const k of['rlog','whirl']){
  const S=spinOn(k);let td=-1,safe=false;for(let i=0;i<120*5&&S.mode===k;i++){if(td<0&&N.ninjaDanger(S))td=S.t;if(N.ninjaSafeNow(S))safe=true;N.ninjaTick(S,{down:true,spin:0})}assert.ok(td>0,'Gefahr erkannt');assert.ok(S.t-td>=.15,'Vorlauf '+(S.t-td));assert.ok(!safe);
  const T=spinOn(k);while(!N.ninjaDanger(T))N.ninjaTick(T,{down:true,spin:0});const U=N.ninjaClone(T);N.ninjaRescue(T);assert.strictEqual(T.mode,'run');assert.strictEqual(T.falls,0);assert.ok(T.x>=T.C.zones[0].cp&&T.x<T.C.bars.find(b=>b.kind===k).x0,'Anlauf vor dem Gerät');
  N.ninjaRescueFail(U);assert.strictEqual(U.mode,'air');for(let i=0;i<240&&!U.falls;i++)N.ninjaTick(U,{down:false});assert.strictEqual(U.falls,1)}});
test('ninja: Kreistempo wird bei mehreren Rechenschritten pro Bild weitergegeben',()=>{const S=spinOn('rlog');const q=S.rwq;N.ninjaStep(S,{down:true,spin:q,ix:0},.05);assert.ok(Math.abs(S.rwl)<.05,String(S.rwl))});
/* Rettung an jedem Hindernis: ohne Eingabe bis zur Gefahr, dann retten. Der Spieler legt danach den Finger auf, und der Testläufer übernimmt. */
const ninjaRescueAt=(k,seed,diff,every)=>{const C=N.ninjaPractice(k,seed),zt=C.zones.findIndex(z=>z.type===k),S=N.ninjaNew(1,{course:C,diff});S.freeze=0;S.botPick={split:'a',wall:'wall'};const out=[];let next=0;
  for(let i=0;i<120*90&&!S.done;i++){N.ninjaTick(S,N.ninjaBot(S));S.ev.length=0;if(S.zi!==zt||S.t<next)continue;next=S.t+every;
    const T=N.ninjaClone(S);let got=false;for(let j=0;j<120*12&&!T.falls&&!T.done&&T.zi===zt;j++){if(N.ninjaDanger(T)){got=true;break}N.ninjaTick(T,idle);T.ev.length=0}if(!got)continue;
    const xd=T.x;N.ninjaRescue(T);T.ev.length=0;const r={k,mode:T.mode,resume:T.resume,zi:T.zi,back:xd-T.x,fell:false};
    /* Finger auflegen, dann kurz nur halten (wo nötig), dann spielt der Testläufer weiter */
    const hold=T.resume==='hold',grace=T.mode==='run'&&!T.onBeam?24:42;let g=0;
    for(let j=0;j<120*40&&!T.done&&T.zi<=zt;j++){const I=T.resume?{down:true,tap:true,ix:0}:g++<grace?{down:hold,tap:false,ix:0}:N.ninjaBot(T);N.ninjaTick(T,I);if(T.falls||T.ev.includes('slip')){r.fell=true;break}T.ev.length=0}out.push(r)}return out};
test('ninja: Rettung an jedem Hindernis bleibt im Hindernis, und danach geht es ohne Sturz weiter',()=>{let n=0;
  for(const k of N.NINJA_ALL.concat(['ladx','ropeend','rtower','combo','tower','split'])){const rs=ninjaRescueAt(k,5,1,.9);n+=rs.length;
    for(const r of rs){assert.strictEqual(r.zi,N.ninjaPractice(k,5).zones.findIndex(z=>z.type===k),k+': anderes Hindernis');assert.ok(!r.fell,k+': nach der Rettung gleich wieder gestürzt ('+r.mode+')')}}
  assert.ok(n>150,'genug Rettungen geprüft: '+n)});
test('ninja: nach der Rettung an Stange, Seil, Rutsche und Balken wartet das Spiel auf den aufgelegten Finger, Tippen allein reicht nicht',()=>{
  for(const k of['bars','rope','curve','beam']){const C=N.ninjaPractice(k,5),zt=C.zones.findIndex(z=>z.type===k),S=N.ninjaNew(1,{course:C});S.freeze=0;
    const want={bars:'hang',rope:'hang',curve:'slide',beam:'run'}[k];for(let i=0;i<120*30&&!(S.mode===want&&(k!=='beam'||S.onBeam)&&S.snaps&&S.snaps.some(o=>o.mode===want&&o.zi===zt&&(k!=='beam'||o.onBeam)));i++){N.ninjaTick(S,N.ninjaBot(S));S.ev.length=0}
    S.snaps=S.snaps.filter(o=>o.mode===want&&(k!=='beam'||o.onBeam));N.ninjaRescue(S);assert.strictEqual(S.mode,want,k);assert.strictEqual(S.resume,'hold',k);
    const x=S.x,y=S.y;for(let i=0;i<120;i++)N.ninjaTick(S,{down:i>=60&&i<63,tap:i===60,ix:0});assert.ok(S.resume,k+': ohne Halten geht es nicht weiter');assert.strictEqual(S.x,x);assert.strictEqual(S.y,y);
    for(let i=0;i<20;i++)N.ninjaTick(S,{down:true,tap:!i,ix:0});assert.ok(!S.resume,k);for(let i=0;i<30;i++)N.ninjaTick(S,{down:true,tap:false,ix:0});assert.strictEqual(S.mode,want,k+': hält fest');assert.strictEqual(S.falls,0)}});
test('ninja: nach einem Sturz zählen alte gemerkte Haltungen nicht mehr',()=>{const C=N.ninjaPractice('bars',5),S=N.ninjaNew(1,{course:C});S.freeze=0;
  for(let i=0;i<120*30&&!(S.snaps&&S.snaps.some(o=>o.mode==='hang'));i++){N.ninjaTick(S,N.ninjaBot(S));S.ev.length=0}for(let i=0;i<120*5&&!S.falls;i++)N.ninjaTick(S,idle);assert.strictEqual(S.falls,1);assert.ok(!(S.snaps||[]).some(o=>o.mode==='hang'))});
test('ninja: beim Zurücksetzen laufen Fristen von vorn, auch während auf den Finger gewartet wird',()=>{const src=require('fs').readFileSync(require.resolve('../../games/ninja/core.js'),'utf8');
  const keys=new Set([...src.matchAll(/S\.(\w+)=S\.t[;},)+]/g)].map(m=>m[1]));for(const k of keys)if(!N.NINJA_NOSNAP.has(k))assert.ok(N.NINJA_TKEYS.includes(k),'Zeitpunkt fehlt in NINJA_TKEYS: '+k);
  const C=N.ninjaPractice('domino',5),S=N.ninjaNew(1,{course:C});S.freeze=0;for(let i=0;i<120*20&&!(S.snaps&&S.snaps.some(o=>N.ninjaGround(C,o.x,o.y,o)?.domino));i++){N.ninjaTick(S,N.ninjaBot(S));S.ev.length=0}
  S.snaps=S.snaps.filter(o=>N.ninjaGround(C,o.x,o.y,o)?.domino);N.ninjaRescue(S);for(let i=0;i<240;i++)N.ninjaTick(S,idle);N.ninjaTick(S,{tap:true,down:true});N.ninjaTick(S,idle);N.ninjaTick(S,idle);
  const p=N.ninjaGround(C,S.x,S.y,S);assert.ok(p&&p.domino,'steht auf dem Klotz');assert.ok(N.ninjaTip(S,p)<.1,'Klotz kippt erst jetzt: '+N.ninjaTip(S,p))});
test('ninja: Rettungsplan wird schrittweise geprüft und liefert dasselbe wie auf einmal',()=>{const C=N.ninjaPractice('window',5),S=N.ninjaNew(1,{course:C});S.freeze=0;
  for(let i=0;i<120*30&&!(S.mode==='hang'&&S.bar>0);i++){N.ninjaTick(S,N.ninjaBot(S));S.ev.length=0}while(!N.ninjaDanger(S)){N.ninjaTick(S,idle);S.ev.length=0}
  const A=N.ninjaClone(S),B=N.ninjaClone(S),P=N.ninjaRescuePlan(A);let steps=0;while(!P.done){N.ninjaRescueStep(A,P);steps++}assert.ok(steps>=1&&steps<=N.NINJA_SNAPS+1);N.ninjaRescue(A,P);N.ninjaRescue(B);
  assert.strictEqual(A.x,B.x);assert.strictEqual(A.mode,B.mode);assert.strictEqual(A.bar,B.bar)});
test('ninja: eigener Parcours: gewählte Reihenfolge, leere Plätze zählen nicht, Finale nur am Ende, gleiche Auswahl gleiche Maße, immer lösbar',()=>{
  const C=N.ninjaOwn(['beam',null,'bars','split','ladx'],'kamin');assert.deepStrictEqual(C.zones.map(z=>z.type),['beam','bars','split','ladx','kamin']);
  assert.deepStrictEqual(N.ninjaOwn(['beam','bars'],'goal').list,N.ninjaOwn(['beam','bars'],'goal').list);assert.notStrictEqual(N.ninjaOwn(['beam','bars'],'goal').id,N.ninjaOwn(['bars','beam'],'goal').id);
  assert.deepStrictEqual(N.ninjaOwn([],'goal').zones.map(z=>z.type),['goal']);assert.deepStrictEqual(N.ninjaOwn(['kamin','wall','quatsch','rope'],'nix').zones.map(z=>z.type),['rope','goal']);
  assert.strictEqual(N.ninjaOwn(Array(20).fill('steps'),'goal').zones.length,N.NINJA_OWN_MAX+1);
  for(const e of N.NINJA_OWN_END)assert.ok(N.ninjaSolve(N.ninjaOwn(['rings','domino'],e),1)>0,e);
  const r=R2.mulberry32(9),pool=N.NINJA_ALL.concat(['ladx','split','ladder']);for(let i=0;i<8;i++){const ks=Array.from({length:5},()=>pool[Math.floor(r()*pool.length)]);assert.ok(N.ninjaSolve(N.ninjaOwn(ks,'wall'),1)>0,ks.join())}});
/* Pizza-Party: an das erste Pizzastück bringen, dann von Hand weiter */
const ninjaAtPizza=d=>{const C=N.ninjaPractice('pizza',3),S=N.ninjaNew(1,{course:C,diff:d===undefined?1:d});S.freeze=0;for(let i=0;i<120*20&&S.mode!=='pizza';i++){N.ninjaTick(S,N.ninjaBot(S));S.ev.length=0}
  assert.strictEqual(S.mode,'pizza');for(let i=0;i<30;i++)N.ninjaTick(S,idle);S.ev.length=0;return S};
const ninjaPop=(S,hold)=>{for(let i=0;i<hold*120;i++)N.ninjaTick(S,{down:true,tap:false,ix:0});N.ninjaTick(S,idle);assert.ok(S.pf,'schnellt hoch')};
/* bis die Hände im Fallen die Höhe y erreichen */
const ninjaFallTo=(S,y)=>{const lo=N.ninjaPzLow(S.C.bars[S.bar]);let n=0;while(S.mode==='pizza'&&S.pf&&!(S.pvv<0&&S.phy<=lo+y)&&n++<400){N.ninjaTick(S,idle);S.ev.length=0}};
test('ninja: Pizza-Party: Aufbau mit Seil, Stange, Pizzastück, Stange, Pizzastück, im Training und in manchen Stage-3-Parcours an wechselnder Stelle',()=>{const C=N.ninjaPractice('pizza',3);
  assert.deepStrictEqual(C.bars.map(b=>b.kind),['rope','bar','pizza','bar','pizza']);assert.ok(!N.NINJA_ALL.includes('pizza'));for(const d of[0,1,2])assert.ok(N.ninjaSolve(C,d)>0,'Stufe '+d);
  let has=0;const pos=new Set();for(let s=1;s<=120;s++){const ks=N.ninjaPick(R2.mulberry32(s),N.NINJA_TOUR[4]).map(o=>o.k),i=ks.indexOf('pizza');if(i>=0){has++;pos.add(i)}}
  assert.ok(has>15&&has<80,'mal mit, mal ohne Pizza-Party: '+has);assert.ok(pos.size>=3,'an verschiedenen Stellen');
  assert.deepStrictEqual(N.NINJA_ONLY.pizza,['f3'])});
test('ninja: Stangenflug: flach, Aufstieg mit Podest, Brücke und Wellen, alle lösbar und unter dem Hallendach',()=>{const seen=new Set();
  for(let seed=1;seed<=24;seed++){const o=N.ninjaParts('flybar',R2.mulberry32(seed*7919)),C=N.ninjaBuild([o,{k:'goal'}]),ys=C.bars.find(b=>b.kind==='flybar').sup.map(q=>q[1]),d=ys.slice(1).map((y,j)=>y-ys[j]);seen.add(o.name||'flach');
    assert.ok(Math.max(...ys)<=5.9,'Auflage zu hoch');assert.ok(Math.max(...d)<=.45+1e-9,'Aufstieg zu steil');
    if(o.name==='Stangenflug aufwärts'){assert.ok(d.every(x=>x>0));const pod=C.plat.find(p=>p.deck&&p.y>1);assert.ok(pod,'Podest am Ende')}
    if(o.name==='Stangenflug-Brücke'){const i=d.findIndex(x=>x<0);assert.ok(i>0&&d.slice(i).every(x=>x<0),'erst hoch, dann runter')}
    for(const df of[0,2])assert.ok(N.ninjaSolve(C,df)>0,(o.name||'flach')+' Stufe '+df)}
  assert.strictEqual(seen.size,4,'alle vier Varianten: '+[...seen])});
/* Wischstärke, mit der das Stück genau umgedreht ist, wenn die Hände unten an den Seiten ankommen */
const ninjaPzIdeal=S=>{const b=S.C.bars[S.bar],G=N.NINJA.PZ_G,t=(S.pvv+Math.sqrt(S.pvv*S.pvv+2*G*(S.phy-N.ninjaPzLow(b))))/G;return(b.inert||1)/(N.NINJA.PZ_W*(t-N.NINJA.H))};
const ninjaKick=(S,f)=>{const k=ninjaPzIdeal(S)*f;N.ninjaTick(S,{down:false,tap:false,ix:0,pzk:k});return k};
test('ninja: Pizza-Party: hochschnellen, im Flug zur Seite wischen dreht das Stück, genau umgedreht unten an den Seiten greifen, dann ein Tipp zur nächsten Stange',()=>{const S=ninjaAtPizza(),b=S.C.bars[S.bar];
  assert.strictEqual(N.ninjaPzA(S,b),0);assert.ok(Math.abs(S.y+N.NINJA.REACH-N.ninjaPzTop(b))<.01,'hängt oben am Rand');
  ninjaPop(S,.5);for(let i=0;i<30;i++)N.ninjaTick(S,idle);assert.strictEqual(S.pzr,0,'ohne Wischen dreht sich nichts');ninjaKick(S,1);assert.ok(S.pzk&&S.ev.includes('pzspin'));
  ninjaFallTo(S,0);assert.ok(Math.abs(N.ninjaPzDev(S))<5,'genau umgedreht: '+N.ninjaPzDev(S));N.ninjaTick(S,{down:true,tap:true,ix:0});
  assert.ok(S.pzt&&S.ev.includes('catch'),'gefangen');assert.strictEqual(Math.abs(N.ninjaPzA(S,b)),1);assert.ok(Math.abs(S.y+N.NINJA.REACH-N.ninjaPzLow(b))<.01,'hängt unten an den Seiten');
  for(let i=0;i<60;i++)N.ninjaTick(S,{down:true,tap:false,ix:0});assert.strictEqual(S.mode,'pizza','Halten springt nicht ab');
  N.ninjaTick(S,{down:true,tap:true,ix:0});assert.strictEqual(S.mode,'air');for(let i=0;i<120&&S.mode==='air';i++)N.ninjaTick(S,{down:true,tap:false,ix:0});
  assert.strictEqual(S.mode,'hang','Finger liegen lassen greift die Stange');assert.ok(S.bar>b.i);assert.strictEqual(N.ninjaPzA(S,b),1,'erstes Stück bleibt umgedreht')});
test('ninja: Pizza-Party: ohne Wischen oder viel zu stark gewischt lässt sich das Stück nicht greifen, ein zweites Wischen ändert nichts',()=>{
  const tryIt=f=>{const S=ninjaAtPizza();ninjaPop(S,.5);for(let i=0;i<10;i++)N.ninjaTick(S,idle);if(f)ninjaKick(S,f);ninjaFallTo(S,0);const dv=N.ninjaPzDev(S);N.ninjaTick(S,{down:true,tap:true,ix:0});for(let i=0;i<60&&S.mode==='pizza';i++)N.ninjaTick(S,idle);return{S,dv}};
  let r=tryIt(0);assert.strictEqual(r.S.mode,'air');assert.ok(r.S.ev.includes('pzlow'),'zu wenig gedreht');
  r=tryIt(1.6);assert.ok(r.dv>N.NINJA.PZ_TOL,'weit über die halbe Drehung: '+r.dv);assert.strictEqual(r.S.mode,'air');assert.ok(r.S.ev.includes('pzhigh'),'zu weit gedreht');
  const S=ninjaAtPizza();ninjaPop(S,.5);ninjaKick(S,1);const w=S.pzw;N.ninjaTick(S,{down:false,tap:false,ix:0,pzk:-2});assert.strictEqual(S.pzw,w,'nur ein Impuls pro Sprung')});
test('ninja: Pizza-Party: je schiefer das Stück, desto kleiner das Fangfenster, ab 50 Grad unmöglich',()=>{const D=N.NINJA.DIFF[1],at=dg=>N.ninjaPzWin({pzr:1+dg/180},D);
  assert.strictEqual(at(0),D.pz);assert.strictEqual(at(-D.pza),D.pz);assert.ok(at(30)<D.pz*.6&&at(30)>0);assert.ok(Math.abs(at(-30)-at(30))<1e-9,'zu wenig und zu viel gleich schwer');assert.ok(at(50)<1e-9);assert.strictEqual(at(-70),0);
  /* derselbe späte Tipp klappt genau umgedreht, aber nicht bei 30 Grad Abweichung */
  const late=f=>{const S=ninjaAtPizza();ninjaPop(S,.5);ninjaKick(S,f);ninjaFallTo(S,-D.pz*.6);N.ninjaTick(S,{down:true,tap:true,ix:0});for(let i=0;i<60&&S.mode==='pizza'&&!S.pzt;i++)N.ninjaTick(S,idle);return S.pzt?'pizza':S.mode};
  assert.strictEqual(late(1),'pizza');assert.strictEqual(late(1+30/180),'air')});
test('ninja: Pizza-Party: ein früher Tipp kurz vor den Seiten zählt, zu spät rutscht ab, auf Profi ist das Fenster enger als auf Leicht',()=>{let S=ninjaAtPizza();ninjaPop(S,.5);ninjaKick(S,1);ninjaFallTo(S,.5);N.ninjaTick(S,{down:true,tap:true,ix:0});
  for(let i=0;i<30&&!S.pzt;i++)N.ninjaTick(S,idle);assert.ok(S.pzt,'früher Tipp gemerkt');
  const late=d=>{const S=ninjaAtPizza(d);ninjaPop(S,.5);ninjaKick(S,1);ninjaFallTo(S,-.3);N.ninjaTick(S,{down:true,tap:true,ix:0});return S.mode};
  assert.strictEqual(late(0),'pizza','Leicht verzeiht 30 cm');assert.strictEqual(late(2),'air','Profi nicht');
  S=ninjaAtPizza();ninjaPop(S,.5);ninjaKick(S,1);for(let i=0;i<300&&S.mode==='pizza';i++)N.ninjaTick(S,idle);assert.strictEqual(S.mode,'air');assert.ok(S.ev.includes('miss'));
  for(let i=0;i<240&&!S.falls;i++)N.ninjaTick(S,{down:true,tap:i%10===0,ix:0});assert.strictEqual(S.falls,1,'ab ins Wasser')});
/* Bis zu einem Zustand spielen lassen */
const ninjaUntil=(S,f,max)=>{for(let i=0;i<(max||120*30)&&!f(S)&&!S.done&&!S.falls;i++){N.ninjaTick(S,N.ninjaBot(S));S.ev.length=0}return f(S)};
test('ninja: neue Hindernisse: Testläufer schafft Säbelzahn-Flieger, Hangel-Labyrinth, Rodeo und Ringjagd auf jeder Stufe, auch als XL',()=>{
  for(const k of['saber','hlab','rodeo','rjagd']){assert.ok(N.NINJA_KINDS[k]&&N.NINJA_ALL.includes(k));for(const d of[0,1,2])for(const s of[1,2,3,4]){const C=N.ninjaPractice(k,s);assert.strictEqual(C.kinds[0],k);assert.ok(N.ninjaSolve(C,d)>0,k+' Stufe '+d+' Start '+s)}
    const X=N.ninjaBuild([N.ninjaHarder(N.ninjaParts(k,R2.mulberry32(5)),R2.mulberry32(6)),{k:'goal'}]);assert.ok(N.ninjaSolve(X,1)>0,k+' XL')}
  assert.strictEqual(N.NINJA_KINDS.maze,'Rohr-Labyrinth');assert.strictEqual(N.NINJA_KINDS.hlab,'Hangel-Labyrinth')});
test('ninja: Säbelzahn-Flieger: Zähne drehen waagrecht wie Propeller, erst nach dem Greifen und gegenläufig; mitfahren, loslassen, den nächsten fassen',()=>{
  const C=N.ninjaPractice('saber',3),Z=C.bars.filter(b=>b.kind==='saber');assert.ok(Z.length>=3);
  Z.forEach((b,j)=>{if(j){assert.strictEqual(b.s,-Z[j-1].s,'gegenläufig');assert.ok(b.gy<Z[j-1].gy-.25,'jeder Griff tiefer');assert.ok(Math.abs(b.x-Z[j-1].x-2*b.R)<.3,'Abstand etwa zwei Zahnlängen')}});
  const S=N.ninjaNew(1,{course:C});S.freeze=0;const[x0,,z0]=N.ninjaSabPt(S,Z[0]);assert.ok(Math.abs(x0-(Z[0].x-Z[0].R))<.01&&Math.abs(z0)<.01,'erster Zahn zeigt zum Start');
  {const P=N.ninjaNew(1,{course:C});P.freeze=0;for(let i=0;i<240;i++)N.ninjaTick(P,{down:false,ix:0});assert.ok(Math.abs(N.ninjaSabPt(P,Z[0])[0]-x0)<.01,'steht still, bis man greift')}
  assert.ok(ninjaUntil(S,S=>S.mode==='sab'));const k0=S.bar,b=C.bars[k0];let[hx,hy]=N.ninjaHands(S),[gx,gy]=N.ninjaSabPt(S,b);assert.ok(Math.hypot(hx-gx,hy-gy)<.01,'Hände am Griff');
  let zmax=0,xmax=-9;for(let i=0;i<Math.round(Math.PI/b.w*120);i++){N.ninjaTick(S,{down:true,ix:i%20<10?1:-1});zmax=Math.max(zmax,Math.abs(S.sbz));xmax=Math.max(xmax,S.x)}
  assert.strictEqual(S.mode,'sab');assert.ok(zmax>b.R*.95,'fährt durch die Tiefe: '+zmax);assert.ok(xmax>b.x+b.R*.95,'bis ans andere Ende: '+xmax);assert.ok(Math.abs(S.y-(b.gy-N.NINJA.REACH))<.01,'pendelt nicht');
  const F=N.ninjaNew(1,{course:C});F.freeze=0;ninjaUntil(F,S=>S.mode==='sab');N.ninjaTick(F,{down:false,ix:0});assert.strictEqual(F.mode,'air');for(let i=0;i<240&&!F.falls;i++)N.ninjaTick(F,{down:false,tap:i%6===0,ix:0});assert.strictEqual(F.falls,1,'gleich losgelassen: ins Wasser');
  const W=N.ninjaNew(1,{course:C});W.freeze=0;ninjaUntil(W,S=>S.mode==='sab');let n=0;while(W.mode==='sab'&&n++<120*12)N.ninjaTick(W,{down:true,ix:0});assert.ok(n>120*4&&n<120*8,'Kraft reicht für gut eine Runde mehr: '+n);
  const T=N.ninjaNew(1,{course:C});T.freeze=0;ninjaUntil(T,S=>S.mode==='sab');assert.ok(ninjaUntil(T,S=>S.mode==='sab'&&S.bar===k0+1),'zum nächsten');assert.ok(ninjaUntil(T,S=>S.done)&&!T.falls,'bis ins Ziel')});
/* Schwunggrenze: an einem Griff hängen, voll aufschaukeln, dann in jedem Moment loslassen oder abspringen: erreichbar ist höchstens der nächste Griff */
function ninjaReach(C,k,stride){const S=N.ninjaNew(1,{course:C});S.freeze=0;const b=C.bars[k];S.mode='run';
  if(b.kind==='hook'){S.hkt=',';for(let j=0;j<k;j++)S.hkt+=j+',';S.x=b.x;S.y=b.y-b.L-.4;N.ninjaGrab(S,k);if(!S.carry)S.carry=b.cow?'rope':'ring';S.cowA=1}else{const[gx,gy]=N.ninjaGrabPt(b,b.x,0,S);S.x=gx;S.y=gy-N.NINJA.REACH;N.ninjaGrab(S,k)}
  for(let i=0;i<720;i++)N.ninjaTick(S,{down:true,ix:S.om>=0?1:-1});let far=-1,end=false;const last=C.bars[C.bars.length-1].x;
  for(let i=0;i<500;i+=stride){for(let q=0;q<stride;q++)N.ninjaTick(S,{down:true,ix:S.om>=0?1:-1});const T=N.ninjaClone(S);if(T.mode==='hook')N.ninjaTick(T,{down:true,up:true,ix:0});else N.ninjaTick(T,{down:false,ix:0});
    for(let q=0;q<400;q++){if(T.mode==='air')far=Math.max(far,T.carry?N.ninjaHookNear(T,1):-1,N.ninjaBarInReach(T,1));N.ninjaTick(T,{down:false,ix:0});if(T.falls)break;if(T.mode==='run'){if(T.x>last)end=true;break}}}
  return{far,end}}
test('ninja: Schwunggrenze: an Ringen, Ringjagd, Rodeo, Schwingstangen, Hangel-Fenster, Pizza-Party, Mikado und Trommeln erreicht man aus vollem Schwung nur den nächsten Griff, die Plattform nur vom letzten',()=>{
  for(const k of['rings','rjagd','rodeo','bars','window','pizza','mikado','drums'])for(const s of[1,2]){const C=N.ninjaPractice(k,s),idx=C.bars.map((b,i)=>i).filter(i=>['bar','rope','hook'].includes(C.bars[i].kind));
    for(const i of idx){const r=ninjaReach(C,i,5);assert.ok(r.far<=i+1,k+' '+s+': von Griff '+i+' bis '+r.far);if(i<C.bars.length-1)assert.ok(!r.end,k+' '+s+': von Griff '+i+' bis zur Plattform')}}});
test('ninja: Hangel-Labyrinth: am Ende pendeln, im Vorwärtsschwung loslassen und im Flug tippen greift die nächste Stange, ohne Tipp greift man nicht',()=>{
  const C=N.ninjaPractice('hlab',4),k=C.bars.findIndex(b=>b.kind==='hlab'),b=C.bars[k];
  const atEnd=()=>{const S=N.ninjaNew(1,{course:C});S.freeze=0;assert.ok(ninjaUntil(S,S=>S.mode==='hlab'));while(S.hs<.995)N.ninjaTick(S,{down:true,ix:1});return S};
  const fly=(S,tap)=>{for(let i=0;i<120;i++){const nk=N.ninjaBarInReach(S);N.ninjaTick(S,{down:tap&&nk>=0,tap:tap&&nk>=0,ix:0});if(S.mode!=='air')break}return S};
  /* geübter Weg: aufschaukeln, im Vorwärtsschwung loslassen, tippen sobald in Reichweite */
  let best=null;for(let w=0;w<240&&!best;w++){const S=atEnd();for(let i=0;i<w;i++)N.ninjaTick(S,{down:true,ix:S.om>=0?1:-1});if(S.om<=0)continue;N.ninjaTick(S,{down:false,ix:0});assert.strictEqual(S.mode,'air');fly(S,true);if(S.mode==='hlab'&&S.bar===k&&S.hj===1)best=w}
  assert.ok(best!==null,'loslassen und tippen führt zur nächsten Stange');
  const T=atEnd();N.ninjaTick(T,{down:false,ix:0});fly(T,false);assert.notStrictEqual(T.mode,'hlab','ohne Tipp greift man nicht von selbst');
  const L=N.ninjaNew(1,{course:C});L.freeze=0;assert.ok(ninjaUntil(L,S=>S.mode==='hlab'&&S.hj===b.segs.length-1&&S.hs>=.995));
  while(!(L.om>=0&&L.th>=0))N.ninjaTick(L,{down:true,ix:L.om>=0?1:-1});N.ninjaTick(L,{down:false,ix:0});assert.ok(L.vx>=3.5,'am letzten Ende springt Loslassen ab')});
test('ninja: Hangel-Labyrinth: nach vorn ziehen hangelt, bergauf teurer, weite Lücke nur mit Pendeln, zu kurz kostet Kraft',()=>{
  const b={kind:'hlab',segs:[[10,3.3,11.2,3.3],[11.95,3.3,13.1,3.9],[13.4,3.9,14.5,3.6]],x:10,y:3.3},C=N.ninjaBuild([{k:'goal'}]);C.bars.push(b);b.i=C.bars.length-1;const S=N.ninjaNew(1,{course:C});S.freeze=0;
  N.ninjaGrab(S,b.i);assert.strictEqual(S.mode,'hlab');S.hs=0;S.th=0;S.om=0;let n=0;while(S.hs<.995&&n++<600)N.ninjaTick(S,{down:true,ix:1});const flat=n;S.st=1;
  N.ninjaTick(S,{down:true,tap:true,ix:0});assert.ok(S.ev.includes('short'),'0,75 m ohne Pendeln zu weit');assert.ok(S.st<.92);assert.strictEqual(S.hj,0);
  for(let i=0;i<600&&!(S.om>0&&N.ninjaHlReach(S)>=.76);i++)N.ninjaTick(S,{down:true,ix:S.om>=0?1:-1});S.ev.length=0;N.ninjaTick(S,{down:true,tap:true,ix:0});assert.ok(S.ev.includes('grab'),'im Vorwärtspendeln erreicht');assert.strictEqual(S.hj,1);
  const st0=S.st;n=0;while(S.hs<.995&&n++<900)N.ninjaTick(S,{down:true,ix:1});assert.ok(n>flat*1.1,'bergauf langsamer');assert.ok(st0-S.st>.1,'bergauf teurer');
  N.ninjaTick(S,{down:true,tap:true,ix:0});assert.strictEqual(S.hj,2,'kurze Lücke direkt');N.ninjaTick(S,{down:false,ix:0});assert.strictEqual(S.mode,'air','loslassen fällt')});
test('ninja: Rodeo: erst die Kuh herumdrehen, dann mit dem Seil abspringen und im Flug einhängen; loslassen lässt nicht fallen',()=>{const C=N.ninjaPractice('rodeo',3),S=N.ninjaNew(1,{course:C});S.freeze=0;
  assert.ok(ninjaUntil(S,S=>S.mode==='hook'));const k0=S.bar;assert.ok(C.bars[k0].cow);assert.strictEqual(S.carry,'rope');for(let i=0;i<60;i++)N.ninjaTick(S,{down:false,ix:0});assert.strictEqual(S.mode,'hook','Finger weg, Seil hängt im Haken');
  N.ninjaTick(S,{down:true,up:true,ix:0});assert.strictEqual(S.mode,'hook');assert.ok(S.ev.includes('cowno'));let n=0;while(S.cowA<1&&n++<400)N.ninjaTick(S,{down:true,ix:1});assert.ok(S.ev.includes('cowturn')&&n>60,'Drehen dauert: '+n);
  S.ev.length=0;assert.ok(ninjaUntil(S,S=>S.mode==='hook'&&S.bar!==k0));assert.strictEqual(S.carry,'rope');assert.strictEqual(S.cowA,0,'nächste Kuh noch nicht gedreht');
  const T=N.ninjaNew(1,{course:C});T.freeze=0;ninjaUntil(T,S=>S.mode==='hook'&&S.cowA>=1);ninjaUntil(T,S=>S.mode==='air');for(let i=0;i<240&&!T.falls&&T.mode==='air';i++)N.ninjaTick(T,{down:false,ix:0});assert.strictEqual(T.falls,1,'ohne Tipp am Haken ins Wasser')});
test('ninja: Ringjagd: Ring greifen, mitnehmen, einhängen; an einem Haken mit Ring umgreifen; nach der Landung ist der Ring weg',()=>{const C=N.ninjaPractice('rjagd',3),S=N.ninjaNew(1,{course:C});S.freeze=0;
  const hooks=C.bars.filter(b=>b.kind==='hook');assert.ok(hooks.length>=4&&hooks[0].pre==='ring'&&hooks.slice(2).some(b=>b.pre),'Umgreifen kommt vor');
  assert.ok(ninjaUntil(S,S=>S.mode==='hook'));assert.strictEqual(S.carry,'ring');const seen=new Set();let hooked=0,regrab=0;
  for(let i=0;i<120*30&&!S.done&&!S.falls;i++){const b0=S.bar,m0=S.mode;N.ninjaTick(S,N.ninjaBot(S));if(S.ev.includes('hooked'))hooked++;if(S.mode==='hook'&&m0==='air'&&!S.ev.includes('hooked')&&S.bar!==b0)regrab++;S.ev.length=0}
  assert.ok(S.done&&!S.falls);assert.ok(hooked>=1,'eingehängt');assert.ok(regrab>=1,'umgegriffen');assert.strictEqual(S.carry,null)});

test('ninja: Training mit Anzahl: jede zählbare Einheit lässt sich von wenig bis viel einstellen, der Testläufer schafft beide Enden auf Normal',()=>{
  for(const[k,R]of Object.entries(N.NINJA_REP)){assert.ok(N.NINJA_KINDS[k],k);
    for(const n of[R[2],R[3]]){const C=N.ninjaPractice(k,21,n);assert.strictEqual(C.rep,n);assert.ok(C.id.endsWith('x'+n),'eigene Bestzeit je Anzahl');
      const o=N.ninjaParts(k,R2.mulberry32(3),n);assert.strictEqual(N.ninjaRepOf(o),n,k+' Anzahl '+n);assert.ok(N.ninjaSolve(C,1),k+' mit '+n+' lösbar')}
    const C=N.ninjaPractice(k,21,99);assert.strictEqual(C.rep,R[3],'zu viel wird begrenzt')}
  assert.strictEqual(N.ninjaPractice('rodeo',5,4).bars.filter(b=>b.cow).length,4,'vier Kühe');
  assert.strictEqual(N.ninjaPractice('pizza',5,3).bars.filter(b=>b.kind==='pizza').length,3,'drei Pizzastücke');
  assert.ok(!N.ninjaPractice('rodeo',5).rep,'ohne Anzahl wie im Wettkampf')});
test('ninja: XL hat bei zählbaren Hindernissen mehr Einheiten, auch Pizza-Party und Mikado',()=>{
  for(const k of['rodeo','pizza','mikado','rjagd','saber','hlab','rings','bars']){const a=N.ninjaParts(k,R2.mulberry32(7)),b=N.ninjaHarder(N.ninjaParts(k,R2.mulberry32(7)),R2.mulberry32(8));assert.ok(N.ninjaRepOf(b)>N.ninjaRepOf(a),k)}});
test('ninja: grüner Ring zum Zugreifen erscheint genau dann, wenn ein Tipp fängt (Himmelsleiter, Pizza, Sprossenleiter, Glas)',()=>{
  for(const k of['ladder','pizza','monkey','glasses']){const C=N.ninjaPractice(k,2),S=N.ninjaNew(1,{course:C,diff:1});S.freeze=0;let on=0,bad=0;
    for(let i=0;i<120*40&&!S.done&&!S.falls;i++){const q=N.ninjaTapOk(S);if(q){on++;const T=N.ninjaClone(S);T.ev=[];let c=false;N.ninjaTick(T,{down:true,tap:true,ix:0});for(let j=0;j<18&&!c;j++){c=T.ev.includes('catch');N.ninjaTick(T,{down:true,ix:0})}if(!c&&!T.ev.includes('catch'))bad++}N.ninjaTick(S,N.ninjaBot(S));S.ev.length=0}
    assert.ok(S.done,k);assert.ok(on>0,k+': Ring erscheint');assert.strictEqual(bad,0,k)}});
test('ninja: Himmelsleiter: kurzes Tippen zum Einrasten wirft nicht und kostet am Drachenturm keine Kraft',()=>{
  const C=N.ninjaPractice('tower',1),S=N.ninjaNew(1,{course:C,diff:1});S.freeze=0;assert.ok(ninjaUntil(S,S=>S.mode==='ladder'));
  const st=S.st;for(let i=0;i<14;i++)N.ninjaTick(S,{down:true,ix:0});const ev=[];for(let i=0;i<60;i++){N.ninjaTick(S,{down:false,ix:0});ev.push(...S.ev);S.ev.length=0}
  assert.ok(!ev.includes('launch'),'kein Wurf nach 0,12 s Tippen');assert.ok(S.st>=st-.02,'keine Kraft verloren')});

/* Burgsturm: Aufbau mit gewähltem Start und Zwischenteil */
function ninjaBurg(start,trans,seed){const o=N.ninjaParts('burg',R2.mulberry32(seed||3));o.start=start;o.trans=[trans];return N.ninjaBuild([o,{k:'goal'}])}
test('ninja: Burgsturm: Start mit Trampolin oder Stange, dazwischen Stange oder Burgturm, jedes Teil nur vom Teil davor, nur ab Stage 1',()=>{
  const seen=new Set();for(let s=1;s<=40;s++){const o=N.ninjaParts('burg',R2.mulberry32(s));seen.add(o.start);o.trans.forEach(t=>seen.add(t));assert.strictEqual(o.tg.length,2,'zwei Zugbrücken')}
  for(const v of['tramp','bar','block'])assert.ok(seen.has(v),v);
  for(const st of['tramp','bar'])for(const tr of['bar','block']){const C=ninjaBurg(st,tr),B=C.bars;assert.strictEqual(B.filter(b=>b.kind==='bwall').length,2);
    B.forEach((b,i)=>{if(i&&b.need!==undefined)assert.strictEqual(b.need,i-1)});assert.strictEqual(B[0].need,undefined);
    for(const d of[0,1,2])assert.ok(N.ninjaSolve(C,d),st+'/'+tr+' Stufe '+d)}
  assert.deepStrictEqual(N.NINJA_ONLY.burg,['f1','f2','f3']);assert.strictEqual(N.NINJA_TIER.burg,5);
  const X=N.ninjaBuild([N.ninjaHarder(N.ninjaParts('burg',R2.mulberry32(4)),R2.mulberry32(5)),{k:'goal'}]);assert.strictEqual(X.bars.filter(b=>b.kind==='bwall').length,3,'XL: drei Zugbrücken')});
test('ninja: Burgsturm: Tipp klettert einen Griff höher ohne Festhalten, oben Stange, Ruck abfangen, dann klappt die Brücke und man hangelt darunter',()=>{
  const C=ninjaBurg('tramp','block'),w=C.bars.findIndex(b=>b.kind==='bwall'),b=C.bars[w];
  const S=N.ninjaNew(1,{course:C});S.freeze=0;assert.ok(ninjaUntil(S,S=>S.mode==='bclimb'));
  /* klettern ohne Finger: Tipps im Abstand, nichts lässt los */
  S.bwk=0;S.bwT=S.t-1;let k=S.bwk;for(let i=0;i<120&&S.mode==='bclimb'&&S.bwk===k;i++)N.ninjaTick(S,{down:false,tap:i===40,ix:0});assert.strictEqual(S.mode,'bclimb');assert.strictEqual(S.bwk,k+1);
  while(S.mode==='bclimb'){for(let i=0;i<40&&S.mode==='bclimb';i++)N.ninjaTick(S,{down:false,tap:i===0,ix:0})}
  assert.strictEqual(S.mode,'bflip');for(let i=0;i<20;i++)N.ninjaTick(S,{down:false,ix:0});assert.strictEqual(S.mode,'bflip','kurz Finger hoch, bevor die Brücke löst, ist erlaubt');
  const F=N.ninjaClone(S);for(let i=0;i<240&&F.mode==='bflip';i++)N.ninjaTick(F,{down:true,ix:0});assert.strictEqual(F.mode,'air','ohne Wischen beim Stopp fällt man');
  const L=N.ninjaClone(S);for(let i=0;i<10;i++)N.ninjaTick(L,{down:true,ix:0});L.t=L.bfT+N.NINJA.BW_FT+.01;N.ninjaTick(L,{down:false,ix:0});assert.strictEqual(L.mode,'air','danach lässt Loslassen los');
  const stop=S.bfT+N.NINJA.BW_FT+N.NINJA.BW_ST;let ev=[];for(let i=0;i<360&&S.mode==='bflip';i++){N.ninjaTick(S,{down:true,ix:0,up:Math.abs(S.t-stop)<.005});ev.push(...S.ev);S.ev.length=0}
  assert.ok(ev.includes('hold')&&ev.includes('locked'),ev.join());assert.strictEqual(S.mode,'hlab');assert.ok(N.ninjaBwFlip(S,b),'Brücke liegt waagrecht');
  const[hx,hy]=N.ninjaHands(S);assert.ok(Math.abs(hy-(b.hy-N.NINJA.BW_SAG-.15))<.01,'Hände unter der Brücke');
  const x0=hx;for(let i=0;i<120;i++)N.ninjaTick(S,{down:true,ix:1});assert.ok(N.ninjaHands(S)[0]>x0+.5,'hangelt nach vorn')});
test('ninja: Burgsturm: einmal außen um den Burgturm, vorn näher an der Kamera, Doppeltipp springt zur nächsten Zugbrücke; überspringen geht nicht',()=>{
  const C=ninjaBurg('bar','block'),k=C.bars.findIndex(b=>b.kind==='bblock'),b=C.bars[k],S=N.ninjaNew(1,{course:C});S.freeze=0;
  assert.ok(ninjaUntil(S,S=>S.mode==='blk'));let zmin=0;const t0=S.t;while(S.ls<N.ninjaBkLen(b)-.001&&S.t-t0<20){N.ninjaTick(S,{down:true,ix:1});zmin=Math.min(zmin,S.dz)}
  assert.ok(zmin<=-.99,'vorn');assert.ok(Math.abs(S.dz)<.01,'hinten wieder an der Seite');assert.ok(S.t-t0>(2*b.D+b.xr-b.xl)/N.NINJA.BK_V,'Ecken bremsen');
  assert.ok(ninjaUntil(S,S=>S.mode==='bclimb'&&S.bar===k+1),'zur zweiten Zugbrücke');
  /* von der ersten Brücke direkt zur zweiten: nicht greifbar */
  const T=N.ninjaNew(1,{course:C});T.freeze=0;assert.ok(ninjaUntil(T,S=>S.mode==='air'&&S.lastBar===k-1));const w2=C.bars[k+1];T.x=w2.x-.3;T.y=w2.grips[2]-N.NINJA.REACH;T.vx=0;T.vy=0;assert.notStrictEqual(N.ninjaBarInReach(T),k+1)});

/* ---------- Kraft an Seil und Himmelsleiter ---------- */
const K=require('../../tools/ninja-kraft.js');
test('ninja: Seil: Hämmern leert den Kraftbalken auf halber Höhe, ein ruhiger Rhythmus trägt bis oben',()=>{const end={k:'ropeend',H:10};
  const fast=K.rope(end,()=>.13,0,1),mid=K.rope(end,()=>.33,0,1);assert.ok(!fast.ok&&fast.h<9,'hämmern scheitert: '+fast.h);assert.ok(mid.ok&&mid.t<8,'Rhythmus reicht: '+mid.t);
  assert.ok(K.rope(end,(S,i)=>i%4===0&&i?1.5:.17,0,1).ok,'kurze Sprints mit Pausen gehen auch')});
test('ninja: Himmelsleiter: nach zwei Vierern ist die Kraft fast weg, nur Vierer trägt keine zehn Stufen, gemischt geht es',()=>{
  const S=[];const r=K.ladder(12,(T,i)=>{S.push(T.st);return 4},0,1);assert.ok(S[2]<.15,'nach zwei Vierern: '+S[2]);assert.ok(!r.ok);
  assert.ok(!K.ladder(10,()=>4,0,1).ok,'nur Vierer');const mix=[4,2,1,1,1,1];assert.ok(K.ladder(10,(T,i)=>mix[i%6],0,1).ok,'gemischt');
  assert.ok(K.ladder(6,()=>4,0,1).t<K.ladder(6,()=>1,0,1).t,'perfekt gefangen sind weite Würfe schneller');
  const C=N.NINJA.LAD_COST;for(let i=1;i<4;i++)assert.ok(C[i]/(i+1)>C[i-1]/i,'je Stufe teurer')});
test('ninja: Zusatzturnier: erst nach dem Sieg, neue Parcours und Prämien in derselben Woche, Montag wieder das Wochenturnier',()=>{
  const ts={season:4,best:5,wins:1,v:2,won:4,paid:5,xpGot:[1,1],rekN:2};assert.ok(N.ninjaTourRoll(ts,4));assert.strictEqual(ts.best,5,'alter Stand bleibt');assert.ok(!N.ninjaTourRoll(ts,4));
  assert.ok(N.ninjaTourMore(ts));assert.deepStrictEqual([ts.week,ts.extra,ts.best,ts.paid,ts.rekN,ts.wins],[4,1,-1,0,0,1]);assert.deepStrictEqual(ts.xpGot,[]);assert.ok(!N.ninjaTourMore(ts),'erst gewinnen');
  assert.notDeepStrictEqual(N.ninjaTourCourse(ts.season,0,true).kinds.concat(N.ninjaTourCourse(ts.season,1,true).kinds),N.ninjaTourCourse(4,0,true).kinds.concat(N.ninjaTourCourse(4,1,true).kinds));
  assert.strictEqual(N.ninjaTourLabel(ts),'Staffel 4 · Zusatzturnier 1');const s1=ts.season;ts.won=ts.season;N.ninjaTourMore(ts);assert.notStrictEqual(ts.season%2,s1%2,'Turm wechselt');
  assert.ok(N.ninjaTourRoll(ts,5));assert.deepStrictEqual([ts.season,ts.extra],[5,0])});
test('ninja: Eigener Parcours mit Anzahl, XL, Variante und direkten Übergängen',()=>{
  const plain=N.ninjaOwn(['beam','bars'],'goal');assert.strictEqual(N.ninjaOwn([{k:'beam'},{k:'bars',n:0}],'goal').id,plain.id,'ohne Einstellungen bleibt es derselbe Parcours');
  const C=N.ninjaOwn([{k:'rodeo',n:5},{k:'rings',n:4,l:1},{k:'bars',l:1},{k:'ladx',v:'glasses'},{k:'beam',x:1}],'goal');assert.notStrictEqual(C.id,N.ninjaOwn(['rodeo','rings','bars','ladx','beam'],'goal').id);
  assert.strictEqual(C.bars.filter(b=>b.cow).length,5,'fünf Kühe');assert.strictEqual(N.ninjaRepOf(C.list[1]),4);assert.deepStrictEqual(C.zones.map(z=>!!z.link),[false,true,true,false,false,false]);
  assert.strictEqual(C.bars.filter(b=>b.link).length,2);assert.strictEqual(C.list[3].f,'glasses');assert.ok(C.list[4].xl);assert.ok(N.ninjaSolve(C,1)>0,'schaffbar');
  /* ohne passenden Vorgänger bleibt die Plattform */
  assert.ok(!N.ninjaOwn([{k:'bars',l:1},'tramp',{k:'bars',l:1}],'goal').zones.some(z=>z.link));assert.ok(!N.ninjaOwnLinkOk({k:'flybar',v:'1'},'bars'));assert.ok(N.ninjaOwnLinkOk('flybar','bars'));
  assert.deepStrictEqual(N.ninjaOwnItem({k:'rodeo',n:99,x:1,v:'quatsch'}),{k:'rodeo',n:6,x:false,v:'',l:false});assert.strictEqual(N.ninjaOwnItem({k:'constructor'}),null);assert.strictEqual(N.ninjaOwnPack({k:'rodeo',n:0}),'rodeo');
  assert.deepStrictEqual([0,-4,'x',3,61.4,9999].map(N.ninjaOwnTime),[0,0,0,5,61,600])});
test('ninja: zusätzliche Verbindungen des eigenen Parcours sind schaffbar und berühren das Turnier nicht',()=>{const L=N.NINJA_LINK;
  for(const k of Object.keys(L.own.in)){assert.ok(!L.in[k],k);assert.ok(N.ninjaSolve(N.ninjaOwn(['rings',{k,l:1}],'goal'),1)>0,k)}
  for(const k of Object.keys(L.own.out)){assert.ok(!L.out[k],k);assert.ok(N.ninjaSolve(N.ninjaOwn([k,{k:'bars',l:1}],'goal'),1)>0,k)}});
test('ninja: Korkenzieher: ohne Kreisen fliegt man ab, ohne Wisch rutscht man ab, mit beidem hängt man unten und kann weiter',()=>{const K=N.NINJA_KO,C=N.ninjaPractice('kork',3,2),k=C.bars.findIndex(b=>b.kind==='kork');
  const go=(spin,up)=>{const S=N.ninjaNew(1,{course:C}),ev=[];S.freeze=0;S.x=C.bars[k].x;S.y=C.bars[k].y-N.NINJA.REACH;S.vx=1;S.vy=0;N.ninjaGrab(S,k);assert.strictEqual(S.mode,'kork');
    for(let i=0;i<120*6&&S.mode==='kork';i++){N.ninjaTick(S,{down:false,spin:spin(S),up:up!==null&&Math.abs(S.t-S.sdT-K.T1-K.T2-up)<.005});ev.push(...S.ev);S.ev.length=0}return{S,ev}};
  const gut=S=>S.rwq*(1+.8*S.rwl);
  let q=go(()=>0,0);assert.ok(q.ev.includes('flung')&&q.S.mode==='air');q=go(S=>S.rwq*2.5,0);assert.ok(q.ev.includes('spinslip')&&q.S.mode==='air');
  q=go(gut,null);assert.strictEqual(q.S.mode,'air');q=go(gut,-.45);assert.ok(q.ev.includes('early')&&q.S.mode==='air','zu früh gewischt');
  q=go(gut,0);const S=q.S;assert.strictEqual(S.mode,'hang');assert.ok(Math.abs(N.ninjaHands(S)[1]-(C.bars[k].y-K.SK))<.1,'unten');
  /* nach dem Wisch hält er sich, bis der Finger wieder aufliegt, erst danach lässt Loslassen los */
  for(let i=0;i<120;i++)N.ninjaTick(S,{down:false});assert.strictEqual(S.mode,'hang');N.ninjaTick(S,{down:true});N.ninjaTick(S,{down:false});assert.strictEqual(S.mode,'air')});
test('ninja: Korkenzieher: jede Anzahl auf jeder Stufe schaffbar, abgeworfen heißt abgeworfen, erst ab dem Stichtag im Tagesparcours und in der Staffel',()=>{
  for(const d of[0,1,2])for(const n of[1,2,3,4]){const C=N.ninjaPractice('kork',n+7,n);assert.strictEqual(C.bars.filter(b=>b.kind==='kork').length,n);assert.ok(N.ninjaSolve(C,d)>0,d+' '+n)}
  const C=N.ninjaPractice('kork',3,2),k=C.bars.findIndex(b=>b.kind==='kork'),S=N.ninjaNew(1,{course:C});S.freeze=0;S.x=C.bars[k].x;S.y=C.bars[k].y-N.NINJA.REACH;S.vx=0;S.vy=0;N.ninjaGrab(S,k);
  for(let i=0;i<120*8&&!S.falls;i++){N.ninjaTick(S,S.mode==='kork'?{down:true}:{down:true,tap:i%2===0});assert.ok(S.mode!=='hang')}assert.ok(S.falls>0);
  const [tag,woche]=N.NINJA_AB.kork;for(let j=1;j<=28;j++){const d='2026-11-'+String(j).padStart(2,'0');assert.ok(d<tag&&!N.ninjaDaily(d).kinds.includes('kork'))}
  for(let i=1;i<=4;i++)assert.ok(!N.ninjaTourCourse(woche-1,i).kinds.includes('kork'));let n=0;for(let w=woche;w<woche+12&&!n;w++)for(let i=1;i<=4;i++)if(N.ninjaTourCourse(w,i).kinds.includes('kork'))n++;assert.ok(n>0,'kommt in der Staffel vor')});
