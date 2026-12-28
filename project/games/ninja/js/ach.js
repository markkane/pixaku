/* ---------- Ninja: Statistik, Erfolge, Rekordjagd und Bestenliste ----------
   Die Statistik liegt in ninjaSave 'stats'. Erfolge prüfen sie und merken sich in 'ach' das Datum der Freischaltung. */
/* Wer schon vor den Erfolgen gespielt hat, bekommt Siege, Mega-Wände und weiteste Runde übernommen */
function ninjaStatsSeed(){const ts=ninjaSave.get('tour',{}),o={};if(ts.wins){o.wins=ts.wins;o.tourBest=5;o.towers=['tower']}else if(ts.best>=0)o.tourBest=ts.best;const m=ninjaSave.get('megas',0);if(m)o.megas=m;return o}
function ninjaStats(){return Object.assign({prac:0,pracK:[],day:0,dayD:[],dayGold:0,dayClean:0,rnd:0,train:0,flowMax:0,flows:0,nails:0,megas:0,kinds:[],tourK:[],tourBest:-1,wins:0,winsFull:0,towers:[],rek:0,coins:0,saved:0,ghost:0,lad2:0,lad3:0,lad4:0},ninjaSave.get('stats',null)||ninjaStatsSeed())}
function ninjaStat(fn){if(ninjaAuto)return;const st=ninjaStats();fn(st);ninjaSave.set('stats',st)}
const ninjaAdd=(a,v)=>{if(!a.includes(v))a.push(v)};
/* Hindernis geschafft, egal in welchem Modus */
function ninjaDoneKind(k){if(k&&!ninjaAuto)ninjaStat(st=>ninjaAdd(st.kinds,k))}
/* Ende eines Laufs außerhalb des Turniers */
function ninjaRunStats(S,m){ninjaStat(st=>{const k=ninjaKind;if(k==='prac'){st.prac++;ninjaAdd(st.pracK,ninjaPracK)}else if(k==='day'){st.day++;ninjaAdd(st.dayD,today());if(m===3)st.dayGold++;if(!S.falls)st.dayClean++}else if(k==='rnd')st.rnd++;else if(k==='train')st.train++;else if(k==='own')st.own=(st.own||0)+1;
  if(k!=='prac'){st.flowMax=Math.max(st.flowMax,S.perfect);st.flows+=S.perfect;st.nails+=S.nails}if(S.megaWin)st.megas++});setTimeout(ninjaAchCheck,2600)}
/* Turnierrunde geschafft */
function ninjaTourStats(S,i,last){ninjaStat(st=>{st.tourBest=Math.max(st.tourBest,i);for(const k of S.C.kinds||[])ninjaAdd(st.tourK,k);st.flowMax=Math.max(st.flowMax,S.perfect);st.flows+=S.perfect;st.nails+=S.nails;if(S.megaWin)st.megas++;
  if(last){st.wins++;if(ninjaTour.lives===3)st.winsFull++;ninjaAdd(st.towers,S.C.zones[S.C.zones.length-1].type)}});setTimeout(ninjaAchCheck,1200)}
/* längste Serie aufeinanderfolgender Tage */
function ninjaStreak(ds){const set=new Set(ds);let best=0;for(const d of ds){let n=0,t=new Date(d+'T12:00:00');while(set.has(t.toLocaleDateString('sv'))){n++;t=new Date(t-864e5)}best=Math.max(best,n)}return best}
const NINJA_CAT_OF=k=>(NINJA_CATS.find(g=>g.ks.includes(k))||{}).id;
const ninjaAllIn=(have,need)=>[need.filter(k=>have.includes(k)).length,need.length];
const NINJA_ACH=[
  ['Training','',[
    ['p1','Erste Schritte','Ein Hindernis im Training schaffen',s=>[s.prac,1]],
    ['pbal','Gleichgewicht','Alle Sprung- und Balancehindernisse trainieren',s=>ninjaAllIn(s.pracK,NINJA_CATS[0].ks)],
    ['pswing','Schwungvoll','Alle Schwinghindernisse trainieren',s=>ninjaAllIn(s.pracK,NINJA_CATS[1].ks)],
    ['phang','Eiserner Griff','Alle Hangel- und Krafthindernisse trainieren',s=>ninjaAllIn(s.pracK,NINJA_CATS[2].ks)],
    ['pspec','Spezialist','Alle Spezial- und Finalhindernisse trainieren',s=>ninjaAllIn(s.pracK,NINJA_CATS[3].ks)],
    ['pall','Hallenkönig','Jedes Hindernis einmal trainieren',s=>ninjaAllIn(s.pracK,NINJA_CATS.flatMap(g=>g.ks))],
    ['p50','Trainingsfleiß','50 Trainingsläufe schaffen',s=>[s.prac,50]],
    ['ghost','Schattenboxer','Den eigenen Geisterläufer schlagen',s=>[s.ghost,1]]]],
  ['Parcours des Tages','',[
    ['d1','Tagwerk','Den Parcours des Tages schaffen',s=>[s.day,1]],
    ['dg1','Goldkind','Gold im Parcours des Tages',s=>[s.dayGold,1]],
    ['dg10','Goldsammler','10-mal Gold im Parcours des Tages',s=>[s.dayGold,10]],
    ['dclean','Trockene Füße','Den Parcours des Tages ohne Sturz',s=>[s.dayClean,1]],
    ['ds3','Dranbleiben','An 3 Tagen in Folge den Tagesparcours schaffen',s=>[ninjaStreak(s.dayD),3]],
    ['ds7','Wochenninja','An 7 Tagen in Folge den Tagesparcours schaffen',s=>[ninjaStreak(s.dayD),7]],
    ['dd30','Stammgast','An 30 verschiedenen Tagen den Tagesparcours schaffen',s=>[s.dayD.length,30]],
    ['rnd10','Abenteurer','10 Zufallsparcours schaffen',s=>[s.rnd,10]]]],
  ['Turnier','',[
    ['t1','Weiter!','Die Vorrunde überstehen',s=>[s.tourBest+1,1]],
    ['t2','Im Finale','Das Halbfinale überstehen',s=>[s.tourBest+1,2]],
    ['t4','Fast oben','Stage 2 überstehen',s=>[s.tourBest+1,4]],
    ['t5','Vor dem Turm','Stage 3 überstehen',s=>[s.tourBest+1,5]],
    ['win','Ninja Gewinner','Den Drachenturm bezwingen',s=>[s.wins,1]],
    ['wfull','Unverwundbar','Das Turnier ohne verlorenes Leben gewinnen',s=>[s.winsFull,1]],
    ['w3','Serienmeister','3 Turniersiege',s=>[s.wins,3]],
    ['wsky','Himmelsstürmer','Den Drachenturm als Himmelsseil bezwingen',s=>[s.towers.includes('rtower')?1:0,1]],
    ['wcombo','Doppelte Höhe','Den Drachenturm mit Seil und Himmelsleiter bezwingen',s=>[s.towers.includes('combo')?1:0,1]],
    ['rek','Rekordjäger','In einer gewonnenen Staffel den eigenen Turnierrekord brechen',s=>[s.rek,1]]]],
  ['Hindernisse im Turnier','',[
    ['tfly','Abgehoben','Den Stangenflug im Turnier schaffen',s=>[s.tourK.includes('flybar')?1:0,1]],
    ['tkork','Entkorkt','Den Korkenzieher im Turnier schaffen',s=>[s.tourK.includes('kork')?1:0,1]],
    ['tstamp','Stempelkissen','Den Stempel im Turnier schaffen',s=>[s.tourK.includes('stamp')?1:0,1]],
    ['tdrip','Tropfsteinhöhle','Die Tropfsteine im Turnier schaffen',s=>[s.tourK.includes('drip')?1:0,1]],
    ['tglass','Durchblick','Den Brillenweg im Turnier schaffen',s=>[s.tourK.includes('glasses')?1:0,1]],
    ['tmik','Mikado-Meister','Das Hangel-Mikado im Turnier schaffen',s=>[s.tourK.includes('mikado')?1:0,1]],
    ['ttrap','Mut zum Netz','Trapez und Netz im Turnier schaffen',s=>[s.tourK.includes('trapeze')?1:0,1]],
    ['tsling','Katapult','Den Schleudergang im Turnier schaffen',s=>[s.tourK.includes('sling')?1:0,1]],
    ['tkamin','Schornsteinfeger','Den Kamin im Turnier schaffen',s=>[s.tourK.includes('kamin')?1:0,1]]]],
  ['Können','',[
    ['lad','Himmelsleiter','Die Himmelsleiter schaffen',s=>[['ladder','ladx','tower','combo'].some(k=>s.kinds.includes(k))?1:0,1]],
    ['l2','Doppelsprosse','An der Himmelsleiter zwei Stufen auf einmal',s=>[s.lad2+s.lad3+s.lad4,1]],
    ['l3','Dreisprung','An der Himmelsleiter drei Stufen auf einmal',s=>[s.lad3+s.lad4,1]],
    ['l4','Unmöglich','An der Himmelsleiter vier Stufen auf einmal',s=>[s.lad4,1]],
    ['mega','Mega!','Die Mega-Wand bezwingen',s=>[s.megas,1]],
    ['mega10','Wandläufer','10-mal die Mega-Wand bezwingen',s=>[s.megas,10]],
    ['f10','Im Fluss','10-mal Flow in einem Lauf',s=>[s.flowMax,10]],
    ['f20','Ninja-Flow','20-mal Flow in einem Lauf',s=>[s.flowMax,20]],
    ['f500','Flow-Meister','500-mal Flow insgesamt',s=>[s.flows,500]],
    ['n100','Präzision','100 perfekte Absprünge insgesamt',s=>[s.nails,100]],
    ['kante','Auf Messers Schneide','Sich an der Kante einer Plattform hochretten',s=>[s.kante||0,1]],
    ['save','Zweite Chance','Sich mit der Zeitlupe retten',s=>[s.saved,1]],
    ['allk','Alles gesehen','Jedes Hindernis einmal schaffen',s=>ninjaAllIn(s.kinds,NINJA_ALL)]]],
  ['Sammlung','',[
    ['look','Eigener Stil','Den eigenen Ninja gestalten',s=>[Object.keys(ninjaSave.get('look',{})).length?1:0,1]],
    ['shop1','Erster Einkauf','Etwas im Shop kaufen',s=>[ninjaSave.get('owned',[]).length,1]],
    ['shop10','Kleiderschrank','10 Teile aus dem Shop besitzen',s=>[ninjaSave.get('owned',[]).length,10]],
    ['xmas','Frohe Weihnachten','Alle Weihnachtssachen besitzen',s=>ninjaAllIn(ninjaSave.get('owned',[]),NINJA_SHOP.filter(i=>i.hot).map(i=>i.id))],
    ['gold','Ganz in Gold','Den Goldenen Ninja besitzen',s=>[ninjaSave.get('owned',[]).includes('gold')?1:0,1]],
    ['c1k','Sparschwein','1000 Münzen verdienen',s=>[s.coins,1000]],
    ['c5k','Schatzmeister','5000 Münzen verdienen',s=>[s.coins,5000]]]]];
const NINJA_ACH_ALL=NINJA_ACH.flatMap(g=>g[2]);
function ninjaAchCheck(){if(ninjaAuto)return;const s=ninjaStats(),got=ninjaSave.get('ach',{}),fresh=[];for(const[id,name,,fn]of NINJA_ACH_ALL){if(got[id])continue;const[a,b]=fn(s);if(a>=b){got[id]=today();fresh.push(name)}}
  if(!fresh.length)return;ninjaSave.set('ach',got);fresh.forEach((n,i)=>setTimeout(()=>{toast('Erfolg freigeschaltet: '+n,2600);tone(784,.18,'triangle',.06);tone(1047,.3,'triangle',.06,.12)},800+i*2800))}
function ninjaRecords(){const s=ninjaStats(),got=ninjaSave.get('ach',{}),n=Object.keys(got).filter(k=>NINJA_ACH_ALL.some(a=>a[0]===k)).length;
  const tiles=[[s.prac,'Trainingsläufe'],[s.day,'Tagesparcours'],[s.wins,'Turniersiege'],[s.flows,'Flow gesamt'],[s.megas,'Mega-Wände'],[s.coins,'Münzen verdient']];
  const row=([id,name,desc,fn])=>{const[a,b]=fn(s),ok=!!got[id];return`<div class="ninjaA${ok?' on':''}"><i>${ok?'★':'☆'}</i><div><b>${name}</b><span>${desc}${ok?', am '+got[id].split('-').reverse().join('.'):b>1?` (${Math.min(a,b)} von ${b})`:''}</span>${ok||b<=1?'':`<u><s style="width:${Math.min(100,a/b*100)}%"></s></u>`}</div></div>`};
  openSheet(`<div class="sh-head"><h2>Erfolge ${n} / ${NINJA_ACH_ALL.length}</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div><div id="ninjaAch"><div class="ninjaTiles">${tiles.map(([v,l])=>`<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>
    ${NINJA_ACH.map(([t,,list])=>`<h3>${t} <small>${list.filter(a=>got[a[0]]).length} / ${list.length}</small></h3>${[...list].sort((a,b)=>(got[b[0]]?1:0)-(got[a[0]]?1:0)).map(row).join('')}`).join('')}</div>`)}
/* ---------- Rekordjagd: wer die Staffel gewonnen hat, läuft gegen die eigene Siegerzeit und gegen die Bestenliste ---------- */
const NINJA_RIVALS=['Schattenfuchs','Eisenkralle','Nebelkatze','Blitzpfote','Sturmfalke','Kieselhüpfer','Wolkenspringer','Flinke Feder','Grauer Gecko','Donnerkiesel'];
function ninjaRivals(season){const r=mulberry32(hashStr('ninja-rivals-'+season)),C=NINJA_TOUR.map((_,i)=>ninjaTourGet(season,i)),base=C.reduce((a,c,i)=>a+(NINJA_TOUR[i].limS?20:ninjaRef(c)),0),names=NINJA_RIVALS.slice();
  return Array.from({length:5},(_,j)=>{const name=names.splice(Math.floor(r()*names.length),1)[0];return{name,t:base*(1.02+j*.09+r()*.06)}}).sort((a,b)=>a.t-b.t)}
function ninjaBoardHtml(season,mine){const L=ninjaRivals(season).map(x=>({...x,me:false}));if(mine)L.push({name:'Du',t:mine,me:true});L.sort((a,b)=>a.t-b.t);
  return`<ol id="ninjaBoard">${L.map(x=>`<li${x.me?' class="me"':''}><span>${x.name}</span><b>${ninjaT(x.t)} s</b></li>`).join('')}</ol>`}
function ninjaRecDiff(t,ref){if(!ref)return'';const d=t-ref;return` <span style="font-weight:700;color:${d<=0?'#7dffb0':'#ff7a6a'}">${d<=0?'−':'+'}${ninjaT(Math.abs(d))} s</span>`}
