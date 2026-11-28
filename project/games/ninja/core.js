/* ================= Ninja Gewinner 2033: Spielregeln und Physik =================
   Diese Datei kennt keinen Browser. Eine Figur läuft in der Seitenansicht durch einen Parcours.
   Maße in Metern, x nach rechts, y nach oben, Zeit in Sekunden. Die Position der Figur ist der Punkt unter ihren Füßen.
   Eingabe pro Schritt: down = Finger liegt auf, tap = Finger wurde gerade aufgesetzt, ix = Ziehen nach links oder rechts von -1 bis 1. */
if(typeof module!=='undefined'&&typeof mulberry32==='undefined')Object.assign(global,require('../../shell/lib/rng.js'));
const NINJA={G:20,RUN:5.5,SPRINT:9.5,ACC:6,JUMP:7,REACH:1.9,ARM:1.5,PUMP:5.2,DAMP:.35,BEAM_V:2.6,BEAM_C:6,BEAM_D:1.6,
  WALL_K:.95,WALL_D:11,WALL_F:1,WALL_R:2,TRUSS:6.6,TRAMP_T:.16,TRAMP_LO:.7,TRAMP_HI:11,WATER:-2.2,H:1/120,
  /* Schwierigkeit: alle Toleranzen an einer Stelle.
     land = wie weit die Füße neben der Kante noch als Landung zählen (m), coyote = wie lange nach dem Ablaufen von der Kante ein Sprung noch gilt (s),
     buf = wie lange ein zu früher Tipp vor der Landung gemerkt wird (s), grab = Greifradius an Stange und Seil (m),
     beamK = wie stark der Balken von selbst kippt, wob = Stärke der Störung auf Balken und Walze, wallTol = wie weit die Hände unter der Wandkante greifen dürfen (m),
     tramp = Zeitfenster für den perfekten Absprung vom Trampolin (s) */
  DIFF:[{id:'leicht',name:'Leicht',land:.45,coyote:.12,buf:.15,grab:1.0,beamK:2.2,wob:.85,wallTol:.45,tramp:.2},
        {id:'normal',name:'Normal',land:.28,coyote:.08,buf:.1,grab:.88,beamK:3,wob:1.2,wallTol:.3,tramp:.14},
        {id:'profi',name:'Profi',land:.12,coyote:.04,buf:.06,grab:.76,beamK:4,wob:1.4,wallTol:.15,tramp:.09}]};
const NINJA_KINDS={steps:'Inselsprung',stairs:'Stufeninseln',beam:'Wackelbalken',roll:'Drehwalze',bars:'Hangelstangen',rope:'Seilschwung',tramp:'Trampolin',wall:'Die Wand'};
/* Baut einen Parcours aus einer Liste von Hindernissen. Jedes Hindernis beginnt mit einer Anlaufplattform und endet dort, wo die nächste beginnt. */
function ninjaBuild(list){const N=NINJA,C={plat:[],bars:[],zones:[],wall:null,buzzer:0,end:0,list};let x=0;
  const P=(x0,x1,y,o)=>C.plat.push(Object.assign({x0,x1,y},o||{}));
  list.forEach((o,i)=>{const z={id:o.k+i,type:o.k,name:o.name||NINJA_KINDS[o.k],x0:x,cp:x+(i?.6:1)};
    if(o.k==='steps'||o.k==='stairs'){const run=o.run||5;P(x,x+run,0);let e=x+run;for(const[g,w,y]of o.isl){P(e+g,e+g+w,y||0,{step:true});e+=g+w}x=e+o.gap}
    else if(o.k==='beam'||o.k==='roll'){P(x,x+3,0);P(x+3,x+3+o.len,0,{beam:true,roll:o.k==='roll'});x+=3+o.len}
    else if(o.k==='bars'){P(x,x+3,0);let bx=x+5.2;o.bars.forEach(([dx,y],j)=>{if(j)bx+=dx;C.bars.push({x:bx,y,L:N.ARM})});x=bx+o.land}
    else if(o.k==='rope'){P(x,x+3.5,0);const px=x+5.6,gy=o.gy||2.9;C.bars.push({x:px,y:N.TRUSS,L:N.TRUSS-gy+N.ARM,rope:true});x=px+o.land}
    else if(o.k==='tramp'){P(x,x+4,0);const t0=x+4+o.gap;P(t0,t0+1.4,0,{tramp:true});const l0=t0+1.4+o.gap2;P(l0,l0+o.ledge,o.h,{ledge:true});x=l0+o.ledge}
    else if(o.k==='wall'){const wx=x+o.run+N.WALL_R;P(x,wx,0);P(wx,wx+4,o.h,{top:true});C.wall={x:wx,h:o.h,r:N.WALL_R};C.buzzer=wx+2.6;C.end=wx+4;if(o.h>4.8)z.name='Die hohe Wand'}
    z.x1=o.k==='wall'?1e9:x;C.zones.push(z)});
  return C}
/* Der feste Trainingsparcours */
function ninjaTrain(){const C=ninjaBuild([{k:'steps',run:7,isl:[[2.8,1.8],[2.8,1.8],[2.8,1.8],[2.8,1.8]],gap:2.8},{k:'beam',len:12},{k:'bars',bars:[[0,3.1],[3,3.1],[3,3.1],[3,3.1]],land:2},{k:'wall',run:9,h:4.6}]);C.id='train';C.name='Training';return C}
/* Zufallsparcours aus einem Startwert. Jeder Parcours wird vom Testläufer auf der Stufe Profi geprüft, bevor er herauskommt. */
function ninjaPick(r){const pick=a=>a[Math.floor(r()*a.length)],n=4+(r()<.45?1:0),pool=['steps','stairs','beam','roll','bars','rope','tramp'],ks=[r()<.5?'steps':'stairs'];
  while(ks.length<n){const k=pick(pool);if(k===ks[ks.length-1]||ks.filter(q=>q===k).length>=(k==='steps'||k==='bars'?2:1))continue;if((k==='beam'&&ks.includes('roll'))||(k==='roll'&&ks.includes('beam'))||(k==='stairs'&&ks.includes('steps'))||(k==='steps'&&ks.includes('stairs')))continue;ks.push(k)}
  if(!ks.some(k=>k==='bars'||k==='rope'))ks[1+Math.floor(r()*(n-1))]=r()<.6?'bars':'rope';
  for(let i=1;i<ks.length;i++)if(ks[i]===ks[i-1])ks[i]=ks[i]==='bars'?'rope':'bars';
  const list=ks.map(k=>{
    if(k==='steps')return{k,run:5,isl:Array.from({length:3+Math.floor(r()*3)},()=>[2.4+r()*.7,1.4+r()*.6,0]),gap:2.4+r()*.6};
    if(k==='stairs'){let y=0;const isl=[];for(let j=0;j<4;j++){const ny=Math.max(0,Math.min(1.2,y+(r()<.6?.4:-.4)*(j===0?1:1)));isl.push([(ny>y?2.0:ny<y?2.7:2.4)+r()*.5,1.5+r()*.5,ny]);y=ny}return{k,run:5,isl,gap:(y>0?2.8:2.4)+r()*.4}}
    if(k==='beam')return{k,len:9+r()*5};
    if(k==='roll')return{k,len:8+r()*4};
    if(k==='bars')return{k,bars:Array.from({length:3+Math.floor(r()*3)},(_,j)=>[2.7+r()*.6,3.1+(j?(r()-.5)*.5:0)]),land:2};
    if(k==='rope')return{k,land:5.4+r()*1.2,gy:2.9};
    return{k,gap:2.6+r()*.5,gap2:1.3+r()*.8,h:1.6+r()*.5,ledge:2.6+r()};});
  list.push({k:'wall',run:9,h:pick([4.25,4.6,4.6,5])});return list}
function ninjaGen(seed){const r=mulberry32(seed>>>0);for(let i=0;i<40;i++){const C=ninjaBuild(ninjaPick(r));if(ninjaSolve(C,2)){C.id='s'+(seed>>>0);return C}}return ninjaTrain()}
/* Parcours des Tages: gleicher Startwert für alle an einem Datum */
function ninjaDaily(date){const C=ninjaGen(hashStr('ninja-'+date));C.id='d'+date;C.name='Parcours des Tages';return C}
function ninjaZoneI(C,x){for(let i=0;i<C.zones.length;i++)if(x>=C.zones[i].x0&&x<C.zones[i].x1)return i;return x<0?0:C.zones.length-1}
function ninjaZone(C,x){return C.zones[ninjaZoneI(C,x)]}
function ninjaNew(seed,o){o=o||{};const C=o.course||ninjaTrain(),r=mulberry32(seed>>>0),diff=o.diff===undefined?1:o.diff;
  return{C,seed:seed>>>0,diff,D:NINJA.DIFF[diff],mode:'run',x:1,y:0,vx:NINJA.RUN,vy:0,t:0,falls:0,done:false,freeze:.6,bar:-1,th:0,om:0,lean:0,lv:0,bt:0,onBeam:false,
    ph:[r()*6.28,r()*6.28,r()*6.28],ws:0,wv:0,cl:0,tc:0,big:false,vimp:0,offT:-9,offY:0,lastTap:-9,lastBar:-1,lastRel:-9,zone:'',zi:-1,ev:[],perfect:0,nails:0}}
/* Störung auf dem Wackelbalken und der Drehwalze: fest für einen Startwert */
function ninjaWobble(S){const t=S.t;return .9*Math.sin(t*2.1+S.ph[0])+.6*Math.sin(t*3.7+S.ph[1])+.4*Math.sin(t*5.9+S.ph[2])}
function ninjaRoll(S){const t=S.t;return 1.5*Math.tanh(3*Math.sin(t*1.6+S.ph[0]))+.35*Math.sin(t*4.3+S.ph[1])}
function ninjaDisturb(S,p){return S.D.wob*Math.min(1,.3+S.bt/2.5)*(p.roll?ninjaRoll(S):ninjaWobble(S))}
function ninjaGround(C,x,y){for(const p of C.plat)if(x>=p.x0&&x<=p.x1&&Math.abs(y-p.y)<.02)return p;return null}
function ninjaHands(S){return[S.x,S.y+NINJA.REACH]}
/* Greifpunkt: bei Stangen die Stange, beim Seil das untere Seilende */
function ninjaGrabPt(b){return[b.x,b.y-(b.L-NINJA.ARM)]}
function ninjaBarInReach(S,f){const[hx,hy]=ninjaHands(S),R=S.D.grab*(f||1);for(let k=0;k<S.C.bars.length;k++){if(k===S.lastBar&&S.t-S.lastRel<.3)continue;const[gx,gy]=ninjaGrabPt(S.C.bars[k]);if(Math.hypot(hx-gx,hy-gy)<R)return k}return -1}
/* Punkt auf der Wand: erst ein Viertelkreis als Rampe, dann senkrecht */
function ninjaWallPt(w,s){const A=w.r*Math.PI/2;if(s<A){const a=Math.max(0,s)/w.r;return[w.x-w.r+w.r*Math.sin(a),w.r-w.r*Math.cos(a),a]}return[w.x,Math.min(w.h,w.r+s-A),Math.PI/2]}
function ninjaFall(S,why){S.falls++;S.ev.push('fall');const z=ninjaZone(S.C,S.x);ninjaRespawn(S,z);S.why=why}
function ninjaRespawn(S,z){Object.assign(S,{x:z.cp,y:0,vx:NINJA.RUN,vy:0,mode:'run',freeze:.7,bar:-1,lean:0,lv:0,onBeam:false,lastBar:-1,offT:-9,lastTap:-9,big:false})}
function ninjaJump(S,y){S.mode='air';S.offP=null;S.vy=NINJA.JUMP;if(y!==undefined)S.y=y;S.offT=-9;S.lastTap=-9;S.ev.push('jump')}
/* Ein fester Zeitschritt */
function ninjaTick(S,inp){const N=NINJA,D=S.D,C=S.C,h=N.H;if(S.done)return;S.t+=h;if(S.freeze>0){S.freeze-=h;return}
  const zi=ninjaZoneI(C,S.x),z=C.zones[zi];if(zi!==S.zi){S.zi=zi;S.zone=z.type;S.ev.push('zone')}
  if(S.mode==='run'){const p=ninjaGround(C,S.x,S.y);
    if(!p){const q=C.plat.find(q=>Math.abs(q.y-S.y)<.02&&S.x>q.x1&&S.x-q.x1<.2);S.mode='air';S.vy=0;S.offT=S.t;S.offY=S.y;S.offP=q||null;S.onBeam=false;return}
    if(p.top){/* oben auf der Wand: zum Buzzer laufen und draufhauen */
      if(inp.tap)S.lastTap=S.t;if(S.x<C.buzzer-.5)S.x+=3*h;else if(S.t-S.lastTap<=.3){S.done=true;S.ev.push('buzz')}return}
    if(p.beam){if(!S.onBeam){S.onBeam=true;S.bt=0;S.lean=0;S.lv=0}S.bt+=h;S.vx=N.BEAM_V;const ramp=Math.min(1,.3+S.bt/2.5);
      S.lv+=(D.beamK*ramp*S.lean+ninjaDisturb(S,p)-N.BEAM_C*(inp.down?inp.ix:0)-N.BEAM_D*S.lv)*h;S.lean+=S.lv*h;S.x+=S.vx*h;if(Math.abs(S.lean)>1)ninjaFall(S,'beam');return}
    S.onBeam=false;
    if(z.type==='wall'){S.vx=Math.max(N.RUN,Math.min(N.SPRINT,S.vx+(inp.down?N.ACC:-N.ACC)*h));S.x+=S.vx*h;
      if(S.x>=C.wall.x-C.wall.r){S.mode='wall';S.ws=0;S.wv=S.vx*N.WALL_K;S.ev.push('wall')}return}
    S.vx=N.RUN;if(inp.tap){ninjaJump(S);return}S.x+=S.vx*h;return}
  if(S.mode==='air'){S.vy-=N.G*h;const y0=S.y;S.x+=S.vx*h;S.y+=S.vy*h;
    if(inp.tap){const k=ninjaBarInReach(S);if(k>=0){const b=C.bars[k];S.mode='hang';S.bar=k;S.th=Math.asin(Math.max(-.99,Math.min(.99,(S.x-b.x)/b.L)));S.om=(S.vx*Math.cos(S.th)+S.vy*Math.sin(S.th))/b.L;
        if(S.lastBar>=0&&S.lastBar!==k&&S.t-S.lastRel<1.2){S.perfect++;S.ev.push('flow')}S.ev.push('grab');return}
      if(S.t-S.offT<=D.coyote){ninjaJump(S,S.offY);return}S.lastTap=S.t}
    if(S.vy<0)for(const p of C.plat)if(p!==S.offP&&S.x>=p.x0-D.land&&S.x<=p.x1+D.land&&y0>=p.y&&S.y<=p.y){S.x=Math.max(p.x0,Math.min(p.x1-.001,S.x));S.y=p.y;S.offT=-9;S.offP=null;
      if(p.tramp){S.mode='tramp';S.tc=0;S.vimp=-S.vy;S.vy=0;S.big=S.t-S.lastTap<=D.tramp;S.ev.push('tramp');return}
      S.vy=0;S.mode='run';S.vx=N.RUN;S.ev.push('land');if(!p.beam&&!p.top&&S.t-S.lastTap<=D.buf)ninjaJump(S);return}
    if(S.y<N.WATER)ninjaFall(S,'water');return}
  if(S.mode==='tramp'){S.tc+=h;if(inp.tap&&S.tc<=D.tramp)S.big=true;
    if(S.tc>=N.TRAMP_T){S.mode='air';S.vy=S.big?N.TRAMP_HI:N.TRAMP_LO*S.vimp;S.lastTap=-9;if(S.big)S.nails++;S.ev.push(S.big?'nail':'bounce');S.big=false}return}
  if(S.mode==='hang'){const b=C.bars[S.bar],L=b.L;
    if(!inp.down){/* loslassen */const c=Math.cos(S.th),s=Math.sin(S.th);S.vx=L*S.om*c;S.vy=L*S.om*s;S.mode='air';S.offT=-9;S.lastBar=S.bar;S.lastRel=S.t;S.bar=-1;S.ev.push('release');return}
    S.om+=(-(N.G/L)*Math.sin(S.th)+N.PUMP*Math.sqrt(N.ARM/L)*inp.ix*Math.cos(S.th)-N.DAMP*S.om)*h;S.th+=S.om*h;
    if(S.th>1.4){S.th=1.4;S.om=Math.min(0,S.om)}if(S.th<-1.4){S.th=-1.4;S.om=Math.max(0,S.om)}
    S.x=b.x+L*Math.sin(S.th);S.y=b.y-L*Math.cos(S.th)-(N.REACH-N.ARM);return}
  if(S.mode==='wall'){const w=C.wall,[,,a]=ninjaWallPt(w,S.ws);S.wv-=(N.WALL_D*Math.sin(a)+N.WALL_F)*h;S.ws+=S.wv*h;const[px,py]=ninjaWallPt(w,S.ws);S.x=px;S.y=py;
    if(inp.tap&&S.y+N.REACH>=w.h-D.wallTol){S.mode='climb';S.cl=0;S.cy=S.y;S.ev.push('top');return}
    if(S.ws<=0&&S.wv<0){S.falls++;S.ev.push('slip');ninjaRespawn(S,C.zones[C.zones.length-1]);S.freeze=.6}return}
  if(S.mode==='climb'){S.cl+=h/.45;if(S.cl>=1){S.mode='run';S.x=C.wall.x+.4;S.y=C.wall.h;S.vx=N.RUN}return}}
/* Mehrere feste Schritte für die vergangene Zeit dt. tap gilt nur im ersten Schritt. */
function ninjaStep(S,inp,dt){S.acc=(S.acc||0)+Math.min(.1,dt);let first=true;while(S.acc>=NINJA.H){S.acc-=NINJA.H;ninjaTick(S,first?inp:{down:inp.down,tap:false,ix:inp.ix});first=false}return S}
/* ---------- Testläufer ----------
   Er probiert jede Entscheidung vorher in einer Kopie des Spiels aus und dient den Tests, der Prüfung neuer Parcours und der Vorführung. */
function ninjaClone(S){return Object.assign({},S,{ev:[],bot:null,acc:0})}
function ninjaAirPol(T){if(T.mode==='tramp')return{down:false,tap:!T.big,ix:0};
  if(T.mode==='air'&&T.zone!=='wall'){const k=ninjaBarInReach(T,.72);const k2=k<0&&T.vy<-1?ninjaBarInReach(T):k;if(k2>=0)return{down:true,tap:true,ix:0}}return{down:false,tap:false,ix:0}}
/* Spielt die Kopie mit der Luft-Regel weiter, bis sie landet, greift oder fällt */
function ninjaSimAir(T,max){const f0=T.falls,b0=T.bar;for(let i=0;i<max;i++){const wasAir=T.mode!=='run';ninjaTick(T,ninjaAirPol(T));
    if(T.falls>f0)return{fall:true};if(T.mode==='hang'&&T.bar!==b0)return{grab:T.bar};
    if(T.mode==='run'&&wasAir){const p=ninjaGround(T.C,T.x,T.y);return{land:p,x:T.x}}}return{none:true}}
function ninjaGood(S,o,p){if(o.grab!==undefined)return o.grab!==S.bar;if(!o.land||o.land===p||o.land.x0<(p?p.x0:S.x))return false;
  const q=o.land,m=Math.min(.5,(q.x1-q.x0)*.3);return o.x>=q.x0+m&&o.x<=q.x1-m}
function ninjaTryJump(S,p,skip){const T=ninjaClone(S);for(let i=0;i<skip;i++)ninjaTick(T,{down:false,tap:false,ix:0});if(T.mode!=='run')return null;ninjaTick(T,{down:false,tap:true,ix:0});const o=ninjaSimAir(T,360);return ninjaGood(S,o,p)?o:null}
function ninjaBot(S){const N=NINJA,C=S.C,m=S.bot||(S.bot={down:false,safe:null}),I={down:false,tap:false,ix:0};
  if(S.freeze>0||S.done)return I;
  if(S.mode==='run'){const p=ninjaGround(C,S.x,S.y);if(!p)return I;
    if(p.top){I.tap=S.x>=C.buzzer-.5;return I}
    if(p.beam){const D=S.D,ramp=Math.min(1,.3+S.bt/2.5);I.down=true;I.ix=Math.max(-1,Math.min(1,(D.beamK*ramp*S.lean+ninjaDisturb(S,p))/N.BEAM_C+1.8*S.lean+.7*S.lv));return I}
    if(S.zone==='wall'){I.down=true;return I}
    if(p.x1-S.x>3.2)return I;
    if(m.safe&&m.safe.p===p&&m.safe.ok)return I;
    if(!m.safe||m.safe.p!==p){const T=ninjaClone(S);const f0=T.falls;let ok=false;for(let i=0;i<240;i++){const air=T.mode!=='run';ninjaTick(T,{down:false,tap:false,ix:0});if(T.falls>f0)break;if(T.mode==='run'&&air){ok=true;break}}m.safe={p,ok};if(ok)return I}
    const o=ninjaTryJump(S,p,0);if(!o)return I;
    if(o.grab!==undefined){I.tap=true;return I}
    const q=o.land;if(o.x>=(q.x0+q.x1)/2-.15*(q.x1-q.x0)||!ninjaTryJump(S,p,1))I.tap=true;return I}
  if(S.mode==='air'||S.mode==='tramp'){const a=ninjaAirPol(S);if(a.tap&&m.down&&S.mode==='air')return{down:true,tap:false,ix:0};m.down=a.down;return a}
  if(S.mode==='hang'){I.down=true;I.ix=S.om>=0?1:-1;if(Math.abs(S.om)<.3&&Math.abs(S.th)<.15)I.ix=1;
    if(S.om>.3&&S.th>.15){const T=ninjaClone(S);ninjaTick(T,{down:false,tap:false,ix:0});const o=ninjaSimAir(T,300);if(ninjaGood(S,o,null)&&(o.grab===undefined||o.grab>S.bar)){I.down=false;I.ix=0}}
    m.down=I.down;return I}
  if(S.mode==='wall'){const w=C.wall;I.tap=S.y+N.REACH>=w.h-.05||(S.wv<=0&&S.y+N.REACH>=w.h-S.D.wallTol*.6);return I}
  return I}
/* Lässt den Testläufer einen Parcours ablaufen. Ergebnis: Zeit oder 0, wenn er nicht ohne Sturz ankommt. */
function ninjaSolve(C,diff){const S=ninjaNew(1,{course:C,diff:diff===undefined?1:diff});for(let i=0;i<120*90&&!S.done;i++){ninjaTick(S,ninjaBot(S));S.ev.length=0;if(S.falls)return 0}return S.done?S.t:0}
/* Bestzeit des Testläufers auf Normal: Maßstab für die Medaillen */
function ninjaRef(C){if(!C.ref)C.ref=ninjaSolve(C,1)||30;return C.ref}
function ninjaMedal(t,falls,ref){ref=ref||14.5;return t<=ref*1.4&&falls===0?3:t<=ref*2.1?2:t<=ref*3.4?1:0}
if(typeof module!=='undefined')module.exports={NINJA,NINJA_KINDS,ninjaBuild,ninjaTrain,ninjaPick,ninjaGen,ninjaDaily,ninjaZone,ninjaZoneI,ninjaNew,ninjaWobble,ninjaRoll,ninjaGround,ninjaHands,ninjaGrabPt,ninjaBarInReach,ninjaWallPt,ninjaTick,ninjaStep,ninjaBot,ninjaSolve,ninjaRef,ninjaMedal};
