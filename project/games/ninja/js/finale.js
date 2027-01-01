/* ================= Ninja Gewinner 2033: Finale am Buzzer =================
   Neun Schlussbewegungen. Buzzerton, Rauch, Licht und Feuerwerk stehen in neu/knall.js.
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

