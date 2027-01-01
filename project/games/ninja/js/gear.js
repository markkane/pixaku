/* ================= Ninja Gewinner 2033: Haltungen an den Geräten =================
   Gelenkpunkte der Figur an Trommeln, Rädern, Seilen, Trapez, Netz und den anderen Geräten. Gezeichnet werden die Geräte in neu/geraete.js. */
/* Haltungen der Figur an den neuen Geräten. Liefert Gelenke oder null. */
function ninjaGearPose(S,t){const N=NINJA;if(S.mode==='kante')return ninjaKantePose(S);if(S.mode==='qs'){/* an der schrägen Wand: erst beide Hände an der Kante, dann löst sich eine Hand und der Ninja dreht sich zum nächsten Sprung */
    const q=Math.min(1,(S.t-S.qsT)/N.QS_TURN),x=S.x,y=S.y,p=S.qsP,top=y+1.75,lean=(p.qs||1)*.45,ex=x+lean*.95,e=Math.min(1,q/.5),r=Math.max(0,(q-.5)/.5),sw=Math.sin(q*Math.PI);
    return{hl:[ex-.18+.1*r,top-.6*r],hr:[ex+.18*(1-e)+.45*e,top-.95*e],sh:[x+lean*.6-.15*sw,y+1.32-.05*sw],head:[x+lean*.7-.25*sw,y+1.56],hip:[x+lean*.25-.1*sw,y+.8-.1*r],fl:[x-.15,y],fr:[x+.12,y]}}
  if(S.mode==='fpole'){const x=S.x,y=S.y;return{hl:[x,y+2.05],hr:[x,y+1.8],sh:[x-.14,y+1.55],head:[x-.24,y+1.74],hip:[x-.16,y+.95],fl:[x-.02,y+.35],fr:[x+.02,y+.55]}}
  const b=S.bar>=0?S.C.bars[S.bar]:null;if(!b)return null;
  const hangAt=(hd,lean,kn)=>{const sh=[hd[0]-.03,hd[1]-.5],hip=[sh[0]-.05+lean*.3,sh[1]-.62],head=[sh[0]-.05,sh[1]+.2];return{hl:hd,hr:hd,sh,head,hip,fl:[hip[0]+.2+kn*.35,hip[1]-.85+kn*.45],fr:[hip[0]+.1+kn*.3,hip[1]-.85+kn*.4]}};
  if(S.mode==='tpole'){const a=S.pa,dir=[Math.sin(a),Math.cos(a)],pt=h=>[b.x+h*dir[0],h*dir[1]],nx=[dir[1]*.18,-dir[0]*.18],hd=pt(S.tph),sh=pt(S.tph-.45),hip=pt(S.tph-1.05),f1=pt(S.tph-1.5),f2=pt(S.tph-1.3);
    return{hl:hd,hr:pt(S.tph-.2),sh:[sh[0]-nx[0],sh[1]-nx[1]],head:[sh[0]-nx[0]*1.4+dir[0]*.22,sh[1]-nx[1]*1.4+dir[1]*.22],hip:[hip[0]-nx[0],hip[1]-nx[1]],fl:f1,fr:[f2[0]+nx[0]*.5,f2[1]+nx[1]*.5]}}
  if(S.mode==='rlog'||S.mode==='whirl')return ninjaSpinPose(S,b);
  if(S.mode==='kork')return ninjaKoPose(S,b);
  /* Am Haken oder im Hangel-Labyrinth: der Körper pendelt unter den Händen */
  const swing=(hd,a,sp,dir)=>{const g=(o,q,l)=>[o[0]+Math.sin(q)*l,o[1]-Math.cos(q)*l],sh=g(hd,a,.5),hip=g(sh,a,.62);return{hl:[hd[0]-sp*dir[0],hd[1]-sp*dir[1]],hr:[hd[0]+sp*dir[0],hd[1]+sp*dir[1]],sh,hip,head:[sh[0]-.04,sh[1]+.2],fl:g(hip,a+.1,.86),fr:g(hip,a+.25,.84)}};
  if(S.mode==='bclimb'){/* an der Zugbrücke: Hände am Griff, Füße an der Wand */const[hx,hy]=ninjaHands(S),w=S.C.bars[S.bar].x,sh=[hx-.28,hy-.42];
    return{hl:[hx,hy],hr:[hx,hy-.12],sh,head:[sh[0]-.12,sh[1]+.18],hip:[hx-.55,hy-.98],fl:[w-.1,hy-1.45],fr:[w-.1,hy-1.2]}}
  if(S.mode==='bflip'||S.mode==='blk'){const p=hangAt(ninjaHands(S),0,.25);p.hl=[p.hl[0]-.1,p.hl[1]];p.hr=[p.hr[0]+.1,p.hr[1]];return p}
  if(S.mode==='sab'){/* am Säbelzahn: ruhig hängen, der Körper neigt sich leicht gegen die Fahrtrichtung */const p=hangAt(ninjaHands(S),Math.max(-.35,Math.min(.35,-S.vx*.12)),.2);p.hl=[p.hl[0]-.08,p.hl[1]];p.hr=[p.hr[0]+.08,p.hr[1]];return p}
  if(S.mode==='hook')return swing(ninjaHands(S),S.th,S.carry==='rope'?.18:.04,[1,0]);
  if(S.mode==='hlab'){const[x0,y0,x1,y1]=b.segs[S.hj],l=Math.hypot(x1-x0,y1-y0);return swing(ninjaHands(S),S.th,.14,[(x1-x0)/l,(y1-y0)/l])}
  if(S.mode==='pizza'){/* oben am Rand: beim Schwungholen Knie hoch. Im Flug gestreckt. Nach der Drehung links und rechts an den Seiten des umgedrehten Stücks */
    const hy=ninjaPzHand(S,b),kn=S.pf?Math.max(0,Math.min(1,S.pvv/4)):S.pzt?.15:S.pc,p=hangAt([b.x,hy],0,kn),sp=S.pzt?.44:.1;p.hl=[b.x-sp,hy];p.hr=[b.x+sp,hy];return p}
  if(S.mode==='lgrip'){const x=S.x+.05,y=S.y+N.REACH-.15,w=Math.sin(S.t*14)*.03;return{hl:[x-.12,y-.1],hr:[x+.12,y-.25],sh:[x-.22,y-.45],head:[x-.3,y-.22],hip:[x-.22,y-1.05],fl:[x+.05,y-1.5+w],fr:[x-.05,y-1.7]}}
  if(S.mode==='fly'){const L=b.L,hd=[S.fbx,S.fby],a=S.th,sh=[hd[0]+Math.sin(a)*.5,hd[1]-Math.cos(a)*.5],hip=[sh[0]+Math.sin(a)*.62,sh[1]-Math.cos(a)*.62],k2=S.ff?.5:Math.max(-.4,Math.min(.4,-S.om*.08));
    return{hl:[hd[0]-.12,hd[1]],hr:[hd[0]+.12,hd[1]],sh,head:[sh[0]-Math.sin(a)*.05,sh[1]+.22],hip,fl:[hip[0]+Math.sin(a+k2)*.9,hip[1]-Math.cos(a+k2)*.9],fr:[hip[0]+Math.sin(a+k2*1.3)*.92+.06,hip[1]-Math.cos(a+k2*1.3)*.92]}}
  if(S.mode==='drip'){const[a,c2]=ninjaDripHands(S,b),mx=(a[0]+c2[0])/2,top=Math.min(a[1],c2[1]),sh=[mx,top-.5],hip=[mx-.02,top-1.1],sw=Math.sin(t*3)*.05;
    return{hl:[a[0],a[1]+.1],hr:[c2[0],c2[1]+.1],sh,head:[mx,top-.28],hip,fl:[hip[0]-.1+sw,hip[1]-.85],fr:[hip[0]+.12-sw,hip[1]-.8]}}
  if(S.mode==='glass'){const[P,E]=ninjaGlass(S,b),mx=(P[0]+E[0])/2+.12,my=(P[1]+E[1])/2-.25,dx=(P[0]-E[0])/4,dy=(P[1]-E[1])/4,sh=[mx,S.y+1.4],hip=[mx-.03,S.y+.85];
    return{hl:[mx-dx,my-dy],hr:[mx+dx*.6,my+dy*.6],sh,head:[mx-.05,S.y+1.62],hip,fl:[hip[0]-.1,hip[1]-.85],fr:[hip[0]+.1,hip[1]-.8]}}
  if(S.mode==='drum'){const hd=ninjaHands(S);return hangAt(hd,-S.dw*.05,.2+.1*Math.sin(t*4))}
  if(S.mode==='log'){/* Stehen auf dem Stamm, Arme zur Balance */const tl=S.lean*.45,f=[S.x,S.y],hip=[f[0]+Math.sin(tl)*.95,f[1]+Math.cos(tl)*.95],sh=[hip[0]+Math.sin(tl)*.55,hip[1]+Math.cos(tl)*.55],a=S.lean*.9;
    return{hip,sh,head:[sh[0]+Math.sin(tl)*.24,sh[1]+Math.cos(tl)*.24],fl:[f[0]-.2,f[1]],fr:[f[0]+.2,f[1]],hl:[sh[0]+Math.cos(a)*.62,sh[1]+Math.sin(a)*.62-.05],hr:[sh[0]-Math.cos(a)*.62,sh[1]-Math.sin(a)*.62-.05]}}
  if(S.mode==='pole'){/* An der senkrechten Stange: Hände oben, Füße klemmen, Körper schwingt */const hd=[b.x,S.py],a=S.th,sh=[hd[0]+Math.sin(a)*.5,hd[1]-Math.cos(a)*.5],hip=[sh[0]+Math.sin(a)*.6,sh[1]-Math.cos(a)*.6],tuck=Math.max(0,1-Math.abs(a)*2);
    return{hl:hd,hr:[b.x,S.py-.25],sh,head:[sh[0]-.06,sh[1]+.2],hip,fl:[b.x*tuck+(hip[0]+Math.sin(a)*.8)*(1-tuck),Math.max(b.y0,hip[1]-.55)],fr:[b.x*tuck+(hip[0]+Math.sin(a)*.85+.1)*(1-tuck),Math.max(b.y0,hip[1]-.7)]}}
  if(S.mode==='sling'){const hd=[b.x-1.6*S.sg,b.y-.35],lean=-.15-.35*S.sg,sh=[hd[0]-.15-.2*S.sg,hd[1]-.48],hip=[sh[0]-.15-.25*S.sg,sh[1]-.6];return{hl:hd,hr:hd,sh,head:[sh[0]-.08,sh[1]+.2],hip,fl:[hip[0]+.25,hip[1]-.85],fr:[hip[0]+.05,hip[1]-.85+lean*.2]}}
  if(S.mode==='chim'){/* Spreizschritt im Kamin: gestemmt sind Arme und Beine an den Wänden, gelöst ziehen sie sich zusammen */const y=S.ch,sp=S.cbr?1:.45,wl=b.x-.55,wr=b.x+.55,hip=[b.x,y+.95],sh=[b.x,y+1.5],ph=Math.floor(y/N.CHIM_STEP)%2;
    return{hip,sh,head:[b.x,y+1.74],hl:[b.x-(.55*sp),y+1.55+(ph?.15:0)],hr:[b.x+(.55*sp),y+1.55+(ph?0:.15)],fl:[b.x-(.55*sp),y+.25+(ph?0:.15)],fr:[b.x+(.55*sp),y+.25+(ph?.15:0)]}}
  if(S.mode==='monkey'){const hd=[ninjaRungX(S,b,S.rk),b.y],a=S.th,sh=[hd[0]+Math.sin(a)*.5,hd[1]-Math.cos(a)*.5],hip=[sh[0]+Math.sin(a)*.55,sh[1]-Math.cos(a)*.55],k=.6;
    return{hl:hd,hr:S.rk<b.n-1?[hd[0]+N.RUNG*(.4+.4*Math.max(0,Math.sin(a*2))),b.y-.15]:hd,sh,head:[sh[0]-.05,sh[1]+.2],hip,fl:[hip[0]+.35*k+Math.sin(a)*.3,hip[1]-.6],fr:[hip[0]+.25*k+Math.sin(a)*.3,hip[1]-.65]}}
  if(S.mode==='trap'){/* Der Körper zeigt vom Sitz zum Aufhängepunkt, die Hände halten die Seile */
    const a=S.th,ux=-Math.sin(a),uy=Math.cos(a),px=Math.cos(a),py=Math.sin(a),f=[S.x,S.y],at=(l,s)=>[f[0]+ux*l+px*s,f[1]+uy*l+py*s],hip=at(.95,0),sh=at(1.5,0);
    return{hip,sh,head:at(1.74,0),hl:at(1.3,-.45),hr:at(1.3,.45),fl:at(0,-.18),fr:at(0,.18)}}
  if(S.mode==='net'){/* Rücken zum Wasser: Hände hinten, Füße vorne im Netz, der Körper hängt dazwischen durch */const hx=b.x0+S.ns,fx=b.x0+S.nf,y=b.y,sp=fx-hx,sag=.35+.5*Math.max(0,1-sp/N.NET_MAX),
    sh=[hx+.35,y-.45-sag*.35],hip=[hx+.35+Math.max(.5,sp*.55),y-.55-sag],head=[hx+.12,y-.62-sag*.2],w=Math.sin(S.t*3)*.04;
    return{hl:[hx-.05,y],hr:[hx+.12,y+w],sh,head,hip,fl:[fx,y-.02],fr:[fx-.15,y-.05-w]}}
  if(S.mode==='crope'){const hd=[b.x,S.ch],sh=[b.x-.08,S.ch-.5],hip=[b.x-.12,S.ch-1.12],ph=Math.sin(S.ch*7)*.1;
    return{hl:[b.x,S.ch+ph],hr:[b.x,S.ch-.2-ph],sh,head:[sh[0]-.08,sh[1]+.2],hip,fl:[b.x+.05,hip[1]-.7],fr:[b.x-.25,hip[1]-.85]}}
  return null}
/* Korkenzieher: Drehung der Spindel, aus der Tiefe abgeleitet, damit sie nach dem Loslassen stehen bleibt */
function ninjaKoTurn(S,b){return S.mode==='kork'&&S.bar===b.i?S.rwa:0}
/* Gewinde als Wendel von der Seite: kurze Striche von unten nach oben, vorn oder hinten */
function ninjaKoWendel(a,h,vorn){const o=[],n=Math.max(8,Math.ceil(Math.abs(h)*26)),p=q=>{const y=h*q/n,w=y*11-a;return[Math.sin(w)*.15,y,Math.cos(w)]};for(let i=0;i<n;i++){const A=p(i),B=p(i+1);if((A[2]+B[2]>0)===vorn)o.push([A[0],A[1],B[0],B[1]])}return o}
/* Haltung am Korkenzieher: der Körper wird im Kreis nach außen gezogen, von der Seite gesehen mal links, mal rechts, mal zum Betrachter hin.
   Zu langsames Gegenkreisen lässt ihn weiter ausschlagen, die Beine hinken der Drehung hinterher. */
function ninjaKoPose(S,b){const hd=ninjaHands(S),a=S.rwa,an=Math.min(1,(S.t-S.sdT)/.6),k=S.rwe>=0?Math.exp(-(S.t-S.rwe)*4):1,al=Math.max(.05,Math.min(1.25,(.18+.085*S.rwv+.4*S.rwl)*an*k)),g=(o,w,ph,l)=>[o[0]+Math.sin(w)*Math.sin(a-ph)*l,o[1]-Math.cos(w)*l],
  sh=g(hd,al*.8,0,.5),hip=g(sh,al,.15,.62),sp=.11*Math.cos(a),zieh=S.rwe>=0?.18*(1-k):0,w=.1+.16*Math.abs(Math.cos(a)),s=Math.cos(a)<0?-1:1,fl=g(hip,al*1.12,.4,.88-zieh),fr=g(hip,al*1.05+.08,.6,.84-zieh);
  return{hl:[hd[0]+w*s,hd[1]],hr:[hd[0]-w*s,hd[1]],sh,hip,head:[sh[0]+Math.sin(al*.8)*Math.sin(a)*-.06-.03,sh[1]+.2],fl:[fl[0]+sp,fl[1]],fr:[fr[0]-sp,fr[1]]}}
/* Ort und Drehung von Rollstamm oder Wirbelrad */
function ninjaSpinNow(S,b,k){const on=S.bar===k&&S.mode===b.kind,past=!on&&S.x>b.x1-.5&&S.lastBar===k;const s=on?S.rws:past?b.x1-b.x0:0,[x,y]=ninjaSpinC(b,s);return{x,y,a:on?S.rwa:past?(b.x1-b.x0)/b.R:0,on}}
/* Haltung: am Stamm um ihn herumgeschlungen, im Rad als X mit Händen und Füßen in den Griffen. Dreht sich mit dem Gerät. */
function ninjaSpinPose(S,b){const[cx,cy]=ninjaSpinC(b,S.rws),P=(a,r)=>[cx+Math.sin(a)*r,cy+Math.cos(a)*r],a=S.rwa,R=b.R;
  if(b.kind==='rlog'){const B=a+.95;return{sh:P(B,.66),head:P(B-.36,.74),hip:P(B+.98,.66),hl:P(a-.08,R+.05),hr:P(a+.12,R+.05),fl:P(B+2.25,.52),fr:P(B+2.05,.56)}}
  return{head:P(a,.72),sh:P(a,.47),hip:P(a+Math.PI,.15),hl:P(a-.55,R*.9),hr:P(a+.55,R*.9),fl:P(a+Math.PI-.5,R*.9),fr:P(a+Math.PI+.5,R*.9)}}
