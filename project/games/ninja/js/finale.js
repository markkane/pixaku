/* ================= Ninja Gewinner 2033: Finale am Buzzer =================
   Neun Schlussbewegungen, Buzzerton, Rauch wie von einer Rauchgranate, Feuerwerk mit Raketen und Fontänen.
   Die Zeit steht schon beim Tipp auf den Buzzer fest, die Bewegung ist nur Show. */

/* Eine Pose: dx, dy verschieben die Hüfte, rot dreht den ganzen Körper vorwärts um die Hüfte, sp ist eine Drehung um die Hochachse,
   lean neigt den Oberkörper nach vorn, aL und aR sind die Armwinkel (0 hängt, π zeigt nach oben, positiv nach vorn), eL und eR beugen die Ellbogen,
   lL und lR sind die Beinwinkel, kL und kR beugen die Knie. wR, wL, wB und wF ziehen rechte Hand, linke Hand, beide Hände oder beide Füße auf den Buzzer. */
const NINJA_P0={dx:0,dy:0,rot:0,sp:0,lean:0,aL:.25,aR:-.2,eL:0,eR:0,lL:.14,lR:-.12,kL:0,kR:0,wR:0,wL:0,wB:0,wF:0};
const NINJA_PI=Math.PI;
const NINJA_MOVES=[
  {id:'faust',name:'Faustschlag',D:.75,hit:.36,keys:[[0,{}],[.22,{lean:-.25,aR:-2.7,eR:.4,aL:.5,kL:.25,kR:.15,dy:-.06}],[.36,{lean:.45,aR:.6,aL:-.5,dx:.1,kL:.2,wR:1}],[.75,{lean:.2,aR:.5,aL:-.3,dx:.1}]]},
  {id:'hammer',name:'Doppelhammer',D:.8,hit:.45,keys:[[0,{}],[.28,{lean:-.3,aL:3,aR:3.1,dy:.12,eL:.2,eR:.2}],[.45,{lean:.6,aL:.5,aR:.6,kL:.35,kR:.35,dy:-.15,wB:1}],[.8,{lean:.3,aL:.4,aR:.5,kL:.2,kR:.2}]]},
  {id:'sprung',name:'Sprungfaust',D:1,hit:.62,keys:[[0,{}],[.18,{kL:.7,kR:.7,dy:-.3,aL:-.9,aR:-.9,lean:.3}],[.42,{dy:1.2,dx:.2,aL:3,aR:3,kL:.6,kR:.6,lean:-.1}],[.62,{dy:.55,dx:.3,aL:.4,aR:.5,lean:.5,kL:.5,kR:.5,wB:1}],[.85,{dx:.3,kL:.5,kR:.5,lean:.3,aL:.3,aR:.4}],[1,{dx:.3}]]},
  {id:'rad',name:'Radschlag',D:1.1,hit:.55,keys:[[0,{}],[.15,{lean:.2,aL:2.9,aR:3,dx:-.05}],[.55,{rot:NINJA_PI,dx:.5,dy:1.25,aL:3,aR:3.1,lL:-.6,lR:.6,wB:1}],[.95,{rot:2*NINJA_PI,dx:1.15,aL:2.6,aR:2.8,lL:.2,lR:-.2}],[1.1,{rot:2*NINJA_PI,dx:1.15}]]},
  {id:'superman',name:'Superman-Faust',D:1,hit:.5,keys:[[0,{}],[.2,{kL:.6,kR:.6,dy:-.25,lean:.4,aR:-1}],[.5,{rot:1.25,dy:.5,dx:.25,aR:3.1,aL:3,lL:.05,lR:-.05,wR:1}],[.8,{dx:.35,kL:.5,kR:.5,lean:.3,aR:1,aL:-.4}],[1,{dx:.35}]]},
  {id:'ellbogen',name:'Ellbogen-Drop',D:.9,hit:.5,keys:[[0,{}],[.3,{dy:.35,aR:-3,eR:1,lean:-.2,kL:.4,kR:.1}],[.5,{dy:-.1,lean:.7,aR:.3,eR:1,kL:.5,kR:.5,wR:1}],[.9,{lean:.3,aR:.4,eR:.5}]]},
  {id:'dreh',name:'Drehschlag',D:.8,hit:.42,keys:[[0,{}],[.1,{aR:1.6}],[.42,{sp:2*NINJA_PI,aR:.7,lean:.35,dx:.08,wR:1}],[.8,{sp:2*NINJA_PI,aR:.6,lean:.2}]]},
  {id:'stampf',name:'Stampfer',D:1.1,hit:.6,keys:[[0,{}],[.18,{kL:.7,kR:.7,dy:-.3,aL:-.8,aR:-.8}],[.42,{dy:1.5,dx:.35,kL:.8,kR:.8,aL:2.6,aR:2.8}],[.6,{dy:1.05,dx:.5,kL:0,kR:.1,aL:2.9,aR:-2.9,wF:1}],[.85,{dy:.3,dx:.3,kL:.4,kR:.4,aL:2.8,aR:-2.8}],[1.1,{dx:.3}]]},
  {id:'salto',name:'Salto',D:1.25,hit:1.02,keys:[[0,{}],[.15,{kL:.6,kR:.6,dy:-.3,aL:-.8,aR:-.8}],[.4,{rot:-NINJA_PI,dy:1.4,dx:-.15,kL:.8,kR:.8,aL:1.6,aR:1.6}],[.65,{rot:-2*NINJA_PI,dx:-.25,kL:.3,kR:.3,aL:2.9,aR:2.9}],[.8,{rot:-2*NINJA_PI,dx:-.25,kL:.4,kR:.4}],[1.02,{rot:-2*NINJA_PI,dx:-.05,lean:.45,aR:.5,wR:1}],[1.25,{rot:-2*NINJA_PI,dx:-.05,lean:.2,aR:.4}]]}];
let ninjaLastMove=-1;
function ninjaPickMove(){let i;do i=Math.floor(Math.random()*NINJA_MOVES.length);while(i===ninjaLastMove&&NINJA_MOVES.length>1);ninjaLastMove=i;return NINJA_MOVES[i]}
/* Pose zur Zeit tt in einer Bewegung, mit sanftem Übergang zwischen den Schlüsselposen */
function ninjaPoseAt(m,tt){const ks=m.keys;let i=0;while(i<ks.length-1&&tt>ks[i+1][0])i++;const[a,pa]=ks[i],[b,pb]=ks[Math.min(i+1,ks.length-1)];
  let k=b>a?Math.max(0,Math.min(1,(tt-a)/(b-a))):1;k=k*k*(3-2*k);const P={};for(const f in NINJA_P0){const va=f in pa?pa[f]:NINJA_P0[f],vb=f in pb?pb[f]:NINJA_P0[f];P[f]=va+(vb-va)*k}return P}
/* Gelenke aus einer Pose, Hüfte über dem Standpunkt bx, by, Buzzer bei T */
function ninjaPoseJ(P,bx,by,T){const D=(a,l)=>[Math.sin(a)*l,-Math.cos(a)*l],fl=Math.cos(P.sp),hip=[bx+P.dx,by+.95+P.dy];
  const rel={sh:D(NINJA_PI-P.lean,.55)};rel.head=[rel.sh[0]+Math.sin(P.lean)*.24,rel.sh[1]+Math.cos(P.lean)*.24];
  const h1=D(P.aL,.62*(1-.3*P.eL)),h2=D(P.aR,.62*(1-.3*P.eR));rel.hl=[rel.sh[0]+h1[0],rel.sh[1]+h1[1]];rel.hr=[rel.sh[0]+h2[0],rel.sh[1]+h2[1]];
  rel.fl=D(P.lL,.95*(1-.4*P.kL));rel.fr=D(P.lR,.95*(1-.4*P.kR));
  const c=Math.cos(-P.rot),s=Math.sin(-P.rot),J={hip};for(const k in rel){const x=rel[k][0]*fl,y=rel[k][1];J[k]=[hip[0]+x*c-y*s,hip[1]+x*s+y*c]}
  const pull=(p,q,w)=>[p[0]+(q[0]-p[0])*w,p[1]+(q[1]-p[1])*w],wr=Math.max(P.wR,P.wB),wl=Math.max(P.wL,P.wB);
  J.hr=pull(J.hr,[T[0]+.06,T[1]+.04],wr);J.hl=pull(J.hl,[T[0]-.06,T[1]+.04],wl);J.fl=pull(J.fl,[T[0]-.12,T[1]],P.wF);J.fr=pull(J.fr,[T[0]+.12,T[1]],P.wF);return J}
/* Pose nach der Bewegung: Arme hoch und Jubelsprünge */
function ninjaCheerJ(m,tc,bx,by,T){const last=Object.assign({},NINJA_P0,m.keys[m.keys.length-1][1]),b=Math.abs(Math.sin(tc*6.5)),P=Object.assign(last,{rot:0,sp:0,lean:-.08,wR:0,wL:0,wB:0,wF:0,
    aL:2.75+Math.sin(tc*9)*.15,aR:-2.75-Math.sin(tc*9+1)*.15,eL:0,eR:0,dy:(last.dy>0&&m.id!=='rad'?0:0)+b*.38,kL:.25*(1-b),kR:.25*(1-b),lL:.18,lR:-.18});return ninjaPoseJ(P,bx,by,T)}
function ninjaFinJ(S,t){const F=S.fin,m=F.m,tt=t-F.t0,T=[S.C.goal.x,ninjaGoalY(S)+1],by=ninjaGoalY(S),bx=F.x;
  return tt<m.D?ninjaPoseJ(ninjaPoseAt(m,tt),bx,by,T):ninjaCheerJ(m,tt-m.D,bx,by,T)}

/* ---------- Buzzer, Rauch und Feuerwerk ---------- */
let ninjaBoom=[],ninjaFlash=0,ninjaShake=0;
function ninjaBuzzerSound(){tone(98,1.1,'sawtooth',.16);tone(101,1.1,'square',.11);tone(196,1.1,'square',.05);tone(49,1.1,'square',.07)}
/* Training: nur ein kurzer Buzzer und ein paar Funken, damit das große Feuerwerk etwas Besonderes bleibt */
function ninjaImpactMini(S){const gx=S.C.goal.x,gy=ninjaGoalY(S),R=Math.random;tone(98,.25,'sawtooth',.1);tone(196,.25,'square',.04);buzz(40);
  for(let i=0;i<16;i++){const a=Math.PI/2+(R()-.5)*1.6,v=3+R()*3;ninjaSpark(gx,gy+.9,Math.cos(a)*v,Math.sin(a)*v,['#ffc857','#ff7a2a','#fff6c8'][i%3],.4+R()*.3,.8)}}
function ninjaImpact(S){const gx=S.C.goal.x,gy=ninjaGoalY(S),R=Math.random;ninjaBuzzerSound();buzz([60,40,120]);ninjaFlash=1;ninjaShake=.45;
  /* Rauchgranate: dichte Schwaden, die anschwellen und langsam treiben, in der Mitte ein rotes Leuchtfeuer */
  ninjaBoom.push({k:'flare',x:gx,y:gy+.3,t:0,T:3.2});
  for(let i=0;i<34;i++){const g=200+Math.floor(R()*45),tint=R()<.3,side=R()<.5?-1:1;ninjaBoom.push({k:'smoke',x:gx+side*(.5+R()*1.4),y:gy+.2+R()*.5,vx:side*(.8+R()*2.4),vy:.6+R()*1.6,r0:.3+R()*.35,gr:1.1+R()*1.3,t:-.15-R()*1.3,T:3.4+R()*2.4,
    col:tint?`${g},${Math.floor(g*.72)},${Math.floor(g*.68)}`:`${g},${g},${g+8}`})}
  /* Raketen von beiden Seiten, über drei Sekunden verteilt */
  const cols=['#ff2a4a','#ffc857','#58e6ff','#7dffb0','#ff6bd6','#ffffff','#ff7a2a','#b06bff'];
  for(let i=0;i<14;i++){const side=i%2?1:-1;ninjaBoom.push({k:'rocket',x:gx+side*(1.6+R()*1.8),y:gy,vx:-side*(R()*1.4)+(R()-.5),vy:9+R()*4,t:-(i*.22+R()*.15),T:.75+R()*.35,col:cols[Math.floor(R()*cols.length)]})}
  /* Funkenfontänen auf der Plattform */
  for(const dx of[-2.3,2.3])ninjaBoom.push({k:'fount',x:gx+dx,y:gy,t:-.15,T:2.6});
  setTimeout(()=>{tone(523,.2,'triangle',.07);tone(659,.2,'triangle',.07,.15);tone(784,.2,'triangle',.07,.3);tone(1047,.55,'triangle',.08,.45)},950);
  celebrate(['#ffc857','#ff5a4e','#58e6ff','#7dffb0','#ffffff'],6,400)}
function ninjaSpark(x,y,vx,vy,col,T,s){ninjaBoom.push({k:'spark',x,y,px:x,py:y,vx,vy,col,t:0,T,s:s||1})}
function ninjaBoomStep(dt){const R=Math.random,add=[];ninjaFlash=Math.max(0,ninjaFlash-dt*3.2);ninjaShake=Math.max(0,ninjaShake-dt*1.2);
  for(const p of ninjaBoom){p.t+=dt;if(p.t<0)continue;
    if(p.k==='smoke'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.pow(.6,dt);p.vy=p.vy*Math.pow(.7,dt)+.12*dt}
    else if(p.k==='rocket'){p.px=p.x;p.py=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy-=9*dt;if(R()<.8)add.push(['spark',p.x,p.y,(R()-.5)*.6,-R()*1.2,'#ffd9a0',.35,.6]);
      if(p.t>=p.T){p.dead=true;tone(55+R()*30,.35,'sine',.13);tone(140+R()*60,.12,'sawtooth',.04);const n=60+Math.floor(R()*30),ring=R()<.4;
        for(let i=0;i<n;i++){const a=R()*NINJA_PI*2,v=ring?5.5+R()*.6:2+R()*4.5;add.push(['spark',p.x,p.y,Math.cos(a)*v,Math.sin(a)*v,R()<.15?'#ffffff':p.col,1.1+R()*.8,1])}}}
    else if(p.k==='fount'){if(p.t<p.T&&R()<.7)for(let i=0;i<2;i++)add.push(['spark',p.x+(R()-.5)*.2,p.y+.1,(R()-.5)*2,5.5+R()*3,R()<.7?'#ffd36a':'#ffffff',.7+R()*.4,.7])}
    else if(p.k==='spark'){p.px=p.x;p.py=p.y;const dr=Math.pow(.5,dt);p.vx*=dr;p.vy=p.vy*dr-4.5*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}}
  for(const a of add)ninjaSpark(a[1],a[2],a[3],a[4],a[5],a[6],a[7]);
  ninjaBoom=ninjaBoom.filter(p=>!p.dead&&p.t<p.T+(p.k==='fount'?2:0));if(ninjaBoom.length>2600)ninjaBoom.splice(0,ninjaBoom.length-2600)}
/* Rauch liegt über der Figur, Funken leuchten obendrauf */
function ninjaBoomDraw(c,u,X,Y,W,H){if(!ninjaBoom.length&&!ninjaFlash)return;
  for(const p of ninjaBoom){if(p.t<0)continue;
    if(p.k==='flare'){const a=Math.max(0,1-p.t/p.T),x=X(p.x),y=Y(p.y),r=u*(1.4+Math.sin(p.t*30)*.15),g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(255,90,70,${.9*a})`);g.addColorStop(1,'rgba(255,40,40,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
    else if(p.k==='smoke'){const k=p.t/p.T,a=.42*Math.min(1,p.t*2.5)*(1-k),r=u*(p.r0+p.gr*Math.sqrt(p.t)),x=X(p.x),y=Y(p.y),g=c.createRadialGradient(x,y,r*.1,x,y,r);
      g.addColorStop(0,`rgba(${p.col},${a})`);g.addColorStop(.6,`rgba(${p.col},${a*.55})`);g.addColorStop(1,`rgba(${p.col},0)`);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()}}
  c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
  for(const p of ninjaBoom){if(p.t<0)continue;
    if(p.k==='rocket'){c.strokeStyle='#fff3d0';c.lineWidth=u*.1;c.beginPath();c.moveTo(X(p.px),Y(p.py));c.lineTo(X(p.x),Y(p.y));c.stroke()}
    else if(p.k==='spark'){const a=Math.max(0,1-p.t/p.T),tw=.6+.4*Math.sin(p.t*40+p.x*9);c.globalAlpha=a*tw;c.strokeStyle=p.col;c.lineWidth=u*.07*p.s;c.beginPath();c.moveTo(X(p.px),Y(p.py));c.lineTo(X(p.x),Y(p.y));c.stroke();
      if(a>.5){c.fillStyle=p.col;c.beginPath();c.arc(X(p.x),Y(p.y),u*.05*p.s,0,7);c.fill()}}}
  c.restore();c.globalAlpha=1;
  if(ninjaFlash>0){c.fillStyle=`rgba(255,250,235,${ninjaFlash*.55})`;c.fillRect(0,0,W,H)}}
