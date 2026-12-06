/* Pias Quest: Kronentaler, Schatztruhen, Relikte und die Garderobe.
   Taler gibt es für Fortschritte (jeweils nur beim ersten Mal) und für Truhen. In der Garderobe kauft man damit Kopfschmuck, Muster, Leuchtfarben und Rollspuren.
   Manche Teile gibt es nicht zu kaufen, sie kommen mit den Relikten. */
const LREL=[['Goldene Eichel','Mondmoos','Eulenfeder'],['Krähenfeder','Silberne Sichel','Sonnenähre'],['Glückshufeisen','Goldenes Ei','Kupferglocke'],
  ['Stadtschlüssel','Bunter Glasstein','Spieluhr'],['Flaschenpost','Perlmuttmuschel','Kompass'],['Wappenschild','Turnierfeder','Bronzehelm'],
  ['Wappenring','Kerzenhalter','Königssiegel'],['Eiskristall','Schneeglöckchen','Polarstern'],['Bergkristall','Edelweiß','Adlerfeder'],
  ['Goldnugget','Grubenlampe','Rubin'],['Irrlicht im Glas','Froschkrone','Nebelperle'],['Kriegshorn','Siegelbanner','Schildbuckel'],['Sternenlinse','Zauberstab','Mondsichel']];
const LREL_J=[2,6,11];
/* Preise nach dem Vorbild des Ninja-Shops: ein paar Teile sind nach wenigen Leveln drin, die großen Stücke brauchen eine Weile, die Goldene Pia ist das Prunkstück.
   Alle käuflichen Teile kosten zusammen gut 5300 Taler, die Kampagne bringt beim ersten Durchspielen etwa das Anderthalbfache.
   Saisonteile (season = Monat, 11 ist Dezember) stehen nur in dieser Zeit im Regal, wer sie gekauft hat, behält sie. */
const LGARB=[
  {id:'krone',slot:'kopf',name:'Krone',price:0,c:['#ffd84d','#ff4f8b']},
  {id:'party',slot:'kopf',name:'Partyhut',price:45,c:['#5ad8ff','#ff4f8b']},
  {id:'kranz',slot:'kopf',name:'Blütenkranz',price:60,c:['#ff8ac4','#fff3a8']},
  {id:'zylinder',slot:'kopf',name:'Zylinder',price:120,c:['#24242c','#e8283c']},
  {id:'hexe',slot:'kopf',name:'Hexenhut',price:150,c:['#6a3fb8','#ffd84d']},
  {id:'wiking',slot:'kopf',name:'Wikingerhelm',price:220,c:['#a9b4c2','#fff4dc']},
  {id:'diadem',slot:'kopf',name:'Diadem',price:350,c:['#e8eef8','#5ad8ff']},
  {id:'xmas',slot:'kopf',name:'Weihnachtsmütze',price:50,season:11,c:['#e8283c','#ffffff']},
  {id:'geweih',slot:'kopf',name:'Rentiergeweih',price:90,season:11,c:['#8a5a2e','#e8283c']},
  {id:'sternkrone',slot:'kopf',name:'Sternenkrone',relics:9,c:['#fff0a0','#ffb020']},
  {id:'klassik',slot:'muster',name:'Klassisch',price:0,c:['#ff4f8b','#ffffff']},
  {id:'sterne',slot:'muster',name:'Sternchen',price:45,c:['#3a5cff','#fff6b0']},
  {id:'streifen',slot:'muster',name:'Streifen',price:60,c:['#2fd3a0','#ffffff']},
  {id:'kaefer',slot:'muster',name:'Marienkäfer',price:100,c:['#e8282b','#151515']},
  {id:'fussball',slot:'muster',name:'Fußball',price:120,c:['#ffffff','#151515']},
  {id:'galaxie',slot:'muster',name:'Galaxie',price:450,c:['#1a1450','#ff6ad8']},
  {id:'goldpia',slot:'muster',name:'Goldene Pia',price:1200,c:['#ffd34d','#fff3b0']},
  {id:'lebkuchen',slot:'muster',name:'Lebkuchen',price:75,season:11,c:['#a8642e','#ffffff']},
  {id:'drache',slot:'muster',name:'Drachenschuppen',relics:21,c:['#2f9a4a','#c8ff6a']},
  {id:'welt',slot:'farbe',name:'Farbe der Welt',price:0,c:['#6dffb0','#35b8ff']},
  {id:'gold',slot:'farbe',name:'Gold',price:150,c:['#ffcf3a','#ffe9a0']},
  {id:'lava',slot:'farbe',name:'Lava',price:200,c:['#ff5a1a','#ffc040']},
  {id:'sternenstaub',slot:'farbe',name:'Sternenstaub',price:300,c:['#d6c4ff','#ffffff']},
  {id:'regenbogen',slot:'farbe',name:'Regenbogen',price:600,c:['#ff5a5a','#5ab4ff']},
  {id:'funkeln',slot:'spur',name:'Funkeln',price:0,c:['#ffffff','#ff4f8b']},
  {id:'blaetter',slot:'spur',name:'Blätter',price:60,c:['#5ac85a','#ffa03a']},
  {id:'blasen',slot:'spur',name:'Seifenblasen',price:120,c:['#a8ecff','#ffffff']},
  {id:'konfetti',slot:'spur',name:'Konfetti',price:180,c:['#ff4f8b','#5ad8ff']},
  {id:'schnee',slot:'spur',name:'Schneeflocken',price:70,season:11,c:['#ffffff','#cfe8ff']},
  {id:'komet',slot:'spur',name:'Kometenschweif',relics:39,c:['#ffb020','#ff5a2a']},
  {id:'huepfer',slot:'tanz',name:'Hüpfer',price:0,c:['#ffd84d','#ffffff']},
  {id:'pirouette',slot:'tanz',name:'Pirouette',price:80,c:['#ff8ac4','#ffffff']},
  {id:'salto',slot:'tanz',name:'Salto',price:150,c:['#5ad8ff','#ffffff']},
  {id:'feuerwerk',slot:'tanz',name:'Feuerwerk',price:300,c:['#ff5a2a','#ffd84d']}];
const LSLOT=[['kopf','Kopf'],['muster','Muster'],['farbe','Leuchtfarbe'],['spur','Rollspur'],['tanz','Siegestanz']];
/* Auszahlung in Kronentalern, an einer Stelle abstimmbar wie NINJA_PAY. Truhe: Grundbetrag plus Betrag je Welt. */
const LPAY={done:8,boss:40,goal:6,clean:4,stars:4,chest:[8,1],key:10,set:60,rnd:{done:3,clean:2,chest:8}};
const labWallet=()=>{const w=store.get('lwal',null)||{};return{coins:w.coins||0,own:w.own||['krone','klassik','welt','funkeln','huepfer'],wear:Object.assign({kopf:'krone',muster:'klassik',farbe:'welt',spur:'funkeln',tanz:'huepfer'},w.wear),chest:w.chest||[],rel:w.rel||[],pay:w.pay||{},clover:!!w.clover}};
const labWalletSave=w=>store.set('lwal',w);
const labWear=slot=>labWallet().wear[slot]||'huepfer';
const labRelicIdx=L=>L&&L.relic&&L.spec?L.spec.w*3+LREL_J.indexOf(L.spec.j):-1;

/* Auszahlung am Levelende: jede Leistung nur beim ersten Mal, im Zufallslevel jedes Mal ein kleiner Betrag. Ein Glücksklee verdoppelt den Betrag einmal. */
function labPayout(r){if(!LB||LB.tut!==undefined)return 0;const w=labWallet(),P=LPAY;let n=0;
  if(LB.rnd)n=P.rnd.done+(LB.deaths?0:P.rnd.clean);
  else{let f=w.pay[LB.n]||0;const add=(bit,v)=>{if(!(f&bit)){f|=bit;n+=v}};add(1,LB.boss?P.boss:P.done);if(!LB.boss){if(LB.moves<=r.goal)add(2,P.goal);if(r.all&&LB.stars.length)add(8,P.stars)}if(!LB.deaths)add(4,P.clean);w.pay[LB.n]=f}
  LB.lucky=false;if(w.clover&&n&&!LB.cloverHere){n*=2;w.clover=false;LB.lucky=true}
  w.coins+=n;labWalletSave(w);return n}

/* Silberschlüssel und Glücksklee aufheben */
function labKeyPick(){LB.skey=true;tone(988,.1,'triangle',.05);tone(1319,.16,'triangle',.05,.08);labSpark(LB.L.skey,'#e8f0ff',16,3);toast('Silberschlüssel! Damit geht die verschlossene Truhe auf.',2600)}
function labCloverPick(){const w=labWallet();LB.cloverHere=true;w.clover=true;labWalletSave(w);tone(784,.1,'sine',.05);tone(1175,.18,'sine',.05,.09);labSpark(LB.L.clover,'#5aff7a',18,3);toast('Glücksklee! Im nächsten Level gibt es doppelt so viele Taler.',3200)}

/* Truhe öffnen: Taler beim ersten Mal, dazu das Relikt, wenn eines darin liegt. Eine volle Reliktreihe einer Welt bringt Taler extra. Liegt im Level ein Silberschlüssel, bleibt die Truhe ohne ihn zu. */
function labChestOpen(){const L=LB.L;if(L.skey>=0&&!LB.skey){if(!LB.lockT||performance.now()-LB.lockT>2500){LB.lockT=performance.now();tone(180,.12,'square',.04);toast('Die Truhe ist verschlossen. Irgendwo liegt ein Silberschlüssel.',2400)}return}
  const w=labWallet();LB.chestOpen=true;tone(523,.12,'triangle',.06);tone(784,.16,'triangle',.06,.1);tone(1047,.24,'triangle',.05,.22);labSpark(L.chest,'#ffd84d',26,4);labSpark(L.chest,'#fff6c8',12,2);
  let n=0,msg='';const ri=labRelicIdx(L);
  if(LB.rnd)n=LPAY.rnd.chest;else if(!w.chest.includes(LB.n)){n=LPAY.chest[0]+LB.wi*LPAY.chest[1]+(L.skey>=0?LPAY.key:0);w.chest.push(LB.n)}
  if(ri>=0&&!LB.rnd&&!w.rel.includes(ri)){w.rel.push(ri);const wi=Math.floor(ri/3),set=[0,1,2].every(k=>w.rel.includes(wi*3+k));msg=`Relikt gefunden: ${LREL[wi][ri%3]}!`;if(set){n+=LPAY.set;msg+=` Alle drei aus ${LTH[wi].name}, dafür gibt es ${LPAY.set} Taler extra.`}
    const un=LGARB.filter(g=>g.relics===w.rel.length);for(const g of un){w.own.push(g.id);msg+=` Neu in der Garderobe: ${g.name}.`}}
  w.coins+=n;labWalletSave(w);toast(msg?(n?`Schatztruhe, +${n} Kronentaler. `:'')+msg:n?`Schatztruhe, +${n} Kronentaler!`:'Die Truhe kennst du schon, sie ist leer.',msg?4200:2200)}

/* Garderobe mit Reitern für jede Stelle und einem Reiter für die Relikte */
function labWardrobe(tab){const w=labWallet(),mon=new Date().getMonth();tab=tab||'kopf';
  const sw=g=>`<i class="lgSw" style="background:linear-gradient(135deg,${g.c[0]} 55%,${g.c[1]} 55%)"></i>`;
  let body='';
  if(tab==='rel')body=`<div class="lgRel">${LREL.map((r,wi)=>`<div class="lgRw"><b>${LTH[wi].name}</b><span>${r.map((nm,k)=>w.rel.includes(wi*3+k)?`<em>${nm}</em>`:'<em class="no">???</em>').join('')}</span></div>`).join('')}</div>
    <p class="lgNote">Relikte liegen in Schatztruhen in den Leveln 3, 7 und 12 jeder Welt. Ab 9, 21 und 39 Relikten gibt es eigene Stücke für die Garderobe.</p>`;
  else{const items=LGARB.filter(g=>g.slot===tab&&(!g.season||g.season===mon||w.own.includes(g.id)));
    body=`<div class="lgGrid">${items.map(g=>{const own=w.own.includes(g.id),on=w.wear[tab]===g.id;
      const act=on?'<span class="lgOn">Trägt Pia</span>':own?`<button class="ghost" data-wear="${g.id}">Anziehen</button>`:g.relics?`<span class="lgLock">ab ${g.relics} Relikten</span>`:`<button class="${w.coins>=g.price?'primary':'ghost'}" data-buy="${g.id}">${g.price} Taler</button>`;
      return`<div class="lgIt${on?' on':''}">${sw(g)}<b>${g.name}</b>${g.season?'<small>Weihnachtszeit</small>':''}${act}</div>`}).join('')}</div>`}
  const s=openSheet(`<div class="sh-head"><h2>Garderobe</h2><b class="lgCoin">${w.coins} Kronentaler</b></div>
    <div class="lgTabs">${LSLOT.concat([['rel','Relikte']]).map(([k,n])=>`<button data-tab="${k}" class="${k===tab?'on':''}">${n}</button>`).join('')}</div>${body}
    <div class="btns"><button class="primary" id="lgClose">Fertig</button></div>`);
  s.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{closeSheet();labWardrobe(b.dataset.tab)});
  s.querySelectorAll('[data-wear]').forEach(b=>b.onclick=()=>{const x=labWallet();x.wear[tab]=b.dataset.wear;labWalletSave(x);sfx.tick();closeSheet();labWardrobe(tab)});
  s.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const x=labWallet(),g=LGARB.find(i=>i.id===b.dataset.buy);if(x.coins<g.price){toast(`Dafür fehlen noch ${g.price-x.coins} Kronentaler.`,1800);sfx.bad();return}
    x.coins-=g.price;x.own.push(g.id);x.wear[tab]=g.id;labWalletSave(x);tone(660,.1,'triangle',.06);tone(990,.18,'triangle',.06,.08);closeSheet();labWardrobe(tab)});
  s.querySelector('#lgClose').onclick=()=>{closeSheet();if(typeof labCamp==='function'&&$('#lcamp').classList.contains('on'))labCampCoins()}}
function labCampCoins(){const e=$('#lcCoins');if(e)e.textContent=labWallet().coins+' Taler'}

/* Kopfschmuck für Pia. Die Gruppe sitzt dort, wo bisher die Krone saß. */
function labHat(id,dark){const T=THREE,G=LAB.geo,c=new T.Group(),M=(col,e,ei)=>labMat(col,e?{emissive:e,emissiveIntensity:ei}:undefined),add=(geo,m,sx,sy,sz,x,y,z,rx,rz)=>{const o=new T.Mesh(G[geo],m);o.scale.set(sx,sy,sz);o.position.set(x,y,z);if(rx)o.rotation.x=rx;if(rz)o.rotation.z=rz;c.add(o);return o};
  if(id==='kranz'){const lf=M('#4fb04a');add('tor',lf,.44,.5,.44,0,-.02,0);for(let k=0;k<8;k++){const a=k*.785;add('sph',M(k%2?'#ff8ac4':'#fff3a8',k%2?'#ff5aa8':'#ffe060',dark?.5:.15),.11,.09,.11,Math.cos(a)*.2,.03,Math.sin(a)*.2)}}
  else if(id==='hexe'){const m=M('#6a3fb8','#4a1f98',dark?.5:.1);add('cyl',m,.62,.04,.62,0,-.03,0);const h=add('cone',m,.34,.5,.34,0,.24,0);h.rotation.z=.18;add('cyl',M('#ffd84d','#ffb000',dark?.7:.2),.36,.06,.36,0,.03,0)}
  else if(id==='wiking'){const m=M('#a9b4c2');add('sph',m,.42,.24,.42,0,0,0);add('cyl',M('#7a5232'),.44,.06,.44,0,-.04,0);for(const s of[-1,1])add('cone',M('#fff4dc'),.09,.28,.09,s*.24,.12,0,0,-s*.7)}
  else if(id==='diadem'){const m=M('#e8eef8','#a8c8ff',dark?.6:.15);add('tor',m,.4,.3,.4,0,-.04,0);add('oct',M('#5ad8ff','#5ad8ff',.9),.09,.14,.07,0,.1,.19);for(const s of[-1,1])add('oct',M('#ff7ad8','#ff7ad8',.8),.06,.08,.05,s*.12,.05,.16)}
  else if(id==='xmas'){const r=M('#e8283c','#a01020',dark?.4:.1),wt=M('#ffffff','#ffffff',dark?.3:.05);add('tor',wt,.44,.6,.44,0,-.03,0);const h=add('cone',r,.36,.42,.36,.05,.2,0);h.rotation.z=-.5;add('sph',wt,.1,.1,.1,.24,.32,0)}
  else if(id==='party'){const h=add('cone',M('#5ad8ff','#2a98d8',dark?.5:.1),.3,.46,.3,0,.2,0);add('tor',M('#ff4f8b'),.32,.4,.32,0,.0,0);add('sph',M('#ffd84d','#ffb000',.7),.08,.08,.08,0,.45,0);for(let k=0;k<3;k++)add('sph',M(['#ff4f8b','#ffd84d','#5aff7a'][k]),.05,.05,.05,Math.cos(k*2.1)*.1,.12+k*.08,Math.sin(k*2.1)*.1+.06)}
  else if(id==='zylinder'){const m=M('#24242c','#000000',0);add('cyl',m,.5,.04,.5,0,-.02,0);add('cyl',m,.32,.36,.32,0,.18,0);add('cyl',M('#e8283c','#a01020',dark?.4:.05),.335,.07,.335,0,.05,0)}
  else if(id==='geweih'){const m=M('#8a5a2e');for(const s of[-1,1]){add('cyl',m,.05,.3,.05,s*.14,.12,0,0,-s*.35);add('cyl',m,.04,.16,.04,s*.24,.24,.04,0,-s*1.1);add('cyl',m,.04,.14,.04,s*.18,.3,-.03,0,s*.3)}add('sph',M('#e8283c','#ff2030',dark?.9:.4),.08,.08,.08,0,-.06,.24)}
  else if(id==='sternkrone'){const gm=M('#fff0a0','#ffb020',dark?1.1:.5);add('cyl',gm,.42,.1,.42,0,0,0);for(let k=0;k<5;k++){const a=k*1.257;add('oct',M('#fff6c8','#ffd040',1),.1,.16,.1,Math.cos(a)*.17,.16,Math.sin(a)*.17)}}
  else{const gm=M('#ffd84d','#ffb000',dark?1:.35);add('cyl',gm,.42,.12,.42,0,0,0);for(let k=0;k<5;k++)add('cone',gm,.13,.2,.13,Math.cos(k*1.257)*.16,.14,Math.sin(k*1.257)*.16);add('oct',M('#ff4f8b','#ff4f8b',.8),.09,.09,.09,0,.02,.2);
    add('tor',gm,.44,.5,.44,0,-.05,0);for(let k=0;k<5;k++)add('sph',M('#fffbe8','#fff0b0',.6),.07,.07,.07,Math.cos(k*1.257)*.16,.26,Math.sin(k*1.257)*.16)}
  c.traverse(o=>{if(o.isMesh)o.castShadow=true});return c}

/* Muster der Kugel auf einer Leinwand von 128 mal 64 Punkten. Klassisch ist das bisherige Band mit Punkten in der Farbe der Welt. */
function labBallPaint(tx,id,base){const W=128,H=64,dot=(x,y,r,col)=>{tx.fillStyle=col;tx.beginPath();tx.arc(x,y,r,0,7);tx.fill()},star=(x,y,r,col)=>{tx.fillStyle=col;tx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;tx.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}tx.closePath();tx.fill()};
  const shade=()=>{const gr=tx.createLinearGradient(0,0,0,H);gr.addColorStop(0,'rgba(255,255,255,.45)');gr.addColorStop(.2,'rgba(255,255,255,0)');gr.addColorStop(.85,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.35)');tx.fillStyle=gr;tx.fillRect(0,0,W,H)};
  if(id==='sterne'){tx.fillStyle='#3a5cff';tx.fillRect(0,0,W,H);for(let k=0;k<14;k++)star((k*37)%W+6,(k*23)%H+5,k%3?4:6,'#fff6b0');shade()}
  else if(id==='streifen'){for(let k=0;k<8;k++){tx.fillStyle=k%2?'#ffffff':'#2fd3a0';tx.fillRect(0,k*8,W,8)}shade()}
  else if(id==='kaefer'){tx.fillStyle='#e8282b';tx.fillRect(0,0,W,H);tx.fillStyle='#151515';tx.fillRect(62,0,4,H);for(const[x,y,r]of[[20,14,7],[44,40,6],[86,18,7],[108,44,6],[30,50,5],[96,52,4]])dot(x,y,r,'#151515');shade()}
  else if(id==='galaxie'){const gr=tx.createLinearGradient(0,0,W,H);gr.addColorStop(0,'#1a1450');gr.addColorStop(.5,'#3b1a6e');gr.addColorStop(1,'#0e2a5a');tx.fillStyle=gr;tx.fillRect(0,0,W,H);tx.globalAlpha=.45;dot(40,30,18,'#ff6ad8');dot(92,22,14,'#5ad8ff');tx.globalAlpha=1;for(let k=0;k<40;k++)dot((k*53)%W,(k*29)%H,k%5?1:2,'#ffffff')}
  else if(id==='lebkuchen'){tx.fillStyle='#a8642e';tx.fillRect(0,0,W,H);tx.strokeStyle='#ffffff';tx.lineWidth=3;tx.beginPath();for(let x=0;x<=W;x+=8)tx.lineTo(x,x%16?22:16);tx.stroke();tx.beginPath();for(let x=0;x<=W;x+=8)tx.lineTo(x,x%16?48:42);tx.stroke();for(let k=0;k<6;k++)dot(10+k*22,32,3,'#ff4f6a');shade()}
  else if(id==='fussball'){tx.fillStyle='#ffffff';tx.fillRect(0,0,W,H);const pent=(x,y,r)=>{tx.fillStyle='#151515';tx.beginPath();for(let i=0;i<5;i++){const a=-Math.PI/2+i*1.2566;tx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}tx.closePath();tx.fill()};for(const[x,y]of[[16,32],[48,10],[48,54],[80,32],[112,10],[112,54]])pent(x,y,9);tx.strokeStyle='#888';tx.lineWidth=1;for(const[x,y]of[[16,32],[48,10],[48,54],[80,32],[112,10],[112,54]]){tx.beginPath();tx.moveTo(x,y);tx.lineTo(x+32,y>32?y-22:y+22);tx.stroke()}shade()}
  else if(id==='goldpia'){const gr=tx.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#fff6c8');gr.addColorStop(.3,'#ffd34d');gr.addColorStop(.6,'#e0a020');gr.addColorStop(1,'#a06a10');tx.fillStyle=gr;tx.fillRect(0,0,W,H);tx.fillStyle='rgba(255,255,255,.85)';for(let k=0;k<6;k++)star(10+k*22,k%2?16:46,4,'#fffbe0');tx.fillStyle='#fff6c8';tx.fillRect(0,30,W,3)}
  else if(id==='drache'){tx.fillStyle='#2f9a4a';tx.fillRect(0,0,W,H);tx.strokeStyle='#c8ff6a';tx.lineWidth=2;for(let y=0;y<H+8;y+=8)for(let x=(y/8)%2*6;x<W+12;x+=12){tx.beginPath();tx.arc(x,y,6,0,Math.PI);tx.stroke()}shade()}
  else{const gr=tx.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#ffffff');gr.addColorStop(.18,base);gr.addColorStop(.82,base);gr.addColorStop(1,'#00000066');tx.fillStyle=base;tx.fillRect(0,0,W,H);tx.globalAlpha=.55;tx.fillStyle=gr;tx.fillRect(0,0,W,H);tx.globalAlpha=1;
    tx.fillStyle='rgba(255,255,255,.95)';tx.fillRect(0,26,W,12);tx.fillStyle='#ffd84d';tx.fillRect(0,24,W,2.5);tx.fillRect(0,37.5,W,2.5);tx.fillStyle='rgba(255,255,255,.75)';for(let k=0;k<8;k++){tx.beginPath();tx.arc(8+k*16,k%2?11:53,4.5,0,7);tx.fill()}}}

/* Leuchtfarbe eines erleuchteten Felds: Farbe der Welt, Gold, Sternenstaub oder ein Regenbogen quer übers Level */
function labPaintCol(c,th,W){const f=LAB.farbe||'welt';if(f==='gold')return'#ffcf3a';if(f==='lava')return'#ff6a1e';if(f==='sternenstaub')return'#d9c8ff';if(f==='regenbogen'){const x=c%W,y=(c/W)|0;return'#'+new THREE.Color().setHSL(((x+y)*.045)%1,.85,.62).getHexString()}return th.paint}

/* Rollspur: Teilchen hinter Pia, solange sie rollt */
const LSPUR={konfetti:{c:['#ff4f8b','#5ad8ff','#ffd84d','#5aff7a','#b07aff'],fl:0,vy:1.8},blaetter:{c:['#5ac85a','#ffa03a','#e8c23a'],fl:0,vy:1.2},blasen:{c:['#a8ecff','#ffffff','#d0f4ff'],fl:1,vy:.9},schnee:{c:['#ffffff','#e8f4ff'],fl:1,vy:-.25},komet:{c:['#ffb020','#ff5a2a','#fff0a0'],fl:1,vy:.4}};
function labSpurEmit(x,y,z){const s=LSPUR[LAB.spur];if(!s)return;const k=new THREE.Color(s.c[(Math.random()*s.c.length)|0]);LAB.parts.push({x:x+(Math.random()-.5)*.3,y:y+(Math.random()-.3)*.3,z:z+(Math.random()-.5)*.3,vx:(Math.random()-.5)*.6,vy:s.vy+Math.random()*.4,vz:(Math.random()-.5)*.6,t:0,l:.5+Math.random()*.35,c:k,s:LAB.spur==='blasen'?.12+Math.random()*.08:.07+Math.random()*.05,fl:s.fl})}

/* Siegestanz, bevor Pia zum Ausgang rollt. u: Sekunden seit dem Sieg. Gibt Höhe, Drehung um die Hochachse und Überschlag zurück. */
const LDANCE_T=.95;
function labDance(id,u,x,y,z){const e=Math.max(0,1-u/LDANCE_T),r={y:0,spin:0,flip:0};if(u>LDANCE_T)return r;
  if(id==='pirouette'){r.y=Math.sin(Math.min(1,u/LDANCE_T)*Math.PI)*.35;r.spin=Math.min(1,u/LDANCE_T)*Math.PI*4}
  else if(id==='salto'){const k=Math.min(1,u/LDANCE_T);r.y=Math.sin(k*Math.PI)*1.1;r.flip=k<.15?0:Math.min(1,(k-.15)/.7)*Math.PI*2}
  else{r.y=Math.abs(Math.sin(u*7))*.7*e;if(id==='feuerwerk'){LB.fw=LB.fw||0;const due=[.1,.4,.7].filter(q=>u>=q).length;while(LB.fw<due){LB.fw++;const col=new THREE.Color(['#ff5a2a','#ffd84d','#5ad8ff','#ff4f8b'][LB.fw%4]),cx=x+(Math.random()-.5)*1.6,cz=z+(Math.random()-.5)*1.2;
      for(let k=0;k<26;k++){const a=k/26*Math.PI*2,v=1.6+Math.random()*.8;LAB.parts.push({x:cx,y:y+1.8,z:cz,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.6+.8,vz:Math.sin(a*1.7)*v*.5,t:0,l:.7+Math.random()*.3,c:col,s:.09,fl:1})}tone(300+LB.fw*120,.18,'triangle',.04)}}}
  return r}
