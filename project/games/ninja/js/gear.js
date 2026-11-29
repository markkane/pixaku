/* ================= Ninja Gewinner 2033: Geräte zeichnen =================
   Trommeln, Räder, Sprossenleitern, Boxsack, Kletterseil, Trapez, Netz und Kurvenrutschen.
   Liefert true, wenn der Griff hier gezeichnet wurde. */
function ninjaGear(c,u,X,Y,S,t,b,k,near,ring,wy){const N=NINJA,T=Y(N.TRUSS),on=S.bar===k,line=(x0,y0,x1,y1,col,w)=>{c.strokeStyle=col;c.lineWidth=u*w;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()};
  if(b.kind==='drum'){const x=X(b.x),y=Y(b.y),R=b.R*u,a=on&&S.mode==='drum'?S.dp:S.lastBar===k||S.x>b.x+1?Math.PI:0;line(x,T,x,y,'#39406a',.08);
    const g=c.createRadialGradient(x-R*.3,y-R*.3,R*.1,x,y,R);g.addColorStop(0,'#5a8cff');g.addColorStop(1,'#26449e');c.fillStyle=g;c.beginPath();c.arc(x,y,R,0,7);c.fill();
    c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=u*.05;c.beginPath();c.arc(x,y,R*.62,0,7);c.stroke();
    for(let j=0;j<8;j++){const q=Math.PI+a+j*Math.PI/4,hx=x+Math.cos(q)*R*1.12,hy=y-Math.sin(q)*R*1.12;c.fillStyle='#ffc857';c.beginPath();c.arc(hx,hy,u*.07,0,7);c.fill()}
    c.fillStyle='#39406a';c.beginPath();c.arc(x,y,u*.1,0,7);c.fill();if(near===k)ring(X(b.x-b.R),y,k);return true}
  if(b.kind==='wheel'){const x=X(b.x),y=Y(b.y),R=b.R*u,a=on&&S.mode==='hang'?S.th:0;line(x,T,x,y,'#39406a',.08);c.strokeStyle='#ff7a2a';c.lineWidth=u*.1;c.beginPath();c.arc(x,y,R,0,7);c.stroke();
    for(let j=0;j<6;j++){const q=a+j*Math.PI/3;line(x,y,x+Math.sin(q)*R,y+Math.cos(q)*R,'#ffb07a',.04);c.fillStyle='#ffc857';c.beginPath();c.arc(x+Math.sin(q)*R*1.08,y+Math.cos(q)*R*1.08,u*.07,0,7);c.fill()}
    c.fillStyle='#39406a';c.beginPath();c.arc(x,y,u*.12,0,7);c.fill();if(near===k){const[gx,gy]=ninjaGrabPt(b,S.x,S.y+N.REACH,S);ring(X(gx),Y(gy),k)}return true}
  if(b.kind==='monkey'){const x0=X(ninjaRungX(S,b,0)),x1=X(ninjaRungX(S,b,b.n-1)),y=Y(b.y);for(const xe of[x0-u*.15,x1+u*.15]){c.strokeStyle=b.sw?'#8a94a4':'#39406a';c.lineWidth=u*(b.sw?.04:.07);if(b.sw)c.setLineDash([u*.08,u*.06]);c.beginPath();c.moveTo(X(b.x+(xe===x0-u*.15?0:(b.n-1)*N.RUNG)),T);c.lineTo(xe,y);c.stroke();c.setLineDash([])}
    line(x0-u*.2,y-u*.06,x1+u*.2,y-u*.06,'#c9d3e0',.08);for(let r=0;r<b.n;r++){const rx=X(ninjaRungX(S,b,r));c.fillStyle=on&&S.mode==='monkey'&&S.rk===r?'#7dffb0':'#ffc857';c.beginPath();c.arc(rx,y,u*.1,0,7);c.fill()}
    if(near===k){const[gx,gy]=ninjaGrabPt(b,S.x,S.y+N.REACH,S);ring(X(gx),Y(gy),k)}return true}
  if(b.kind==='bag'){const a=on&&S.mode==='hang'?S.th:Math.sin(t*1.1+k)*.02,l=b.L-N.ARM,ex=b.x+l*Math.sin(a),ey=b.y-l*Math.cos(a);line(X(b.x),T,X(ex+Math.sin(a)*.7),Y(ey+Math.cos(a)*.7),'#c9a66b',.06);
    c.save();c.translate(X(ex),Y(ey));c.rotate(a);c.fillStyle='#b8322e';c.beginPath();if(c.roundRect)c.roundRect(-u*.32,-u*.75,u*.64,u*1.45,u*.25);else c.rect(-u*.32,-u*.75,u*.64,u*1.45);c.fill();
    c.fillStyle='rgba(255,255,255,.18)';c.fillRect(-u*.2,-u*.6,u*.1,u*1.15);c.fillStyle='#1c1f2e';c.fillRect(-u*.33,-u*.1,u*.66,u*.12);c.restore();if(near===k)ring(X(ex),Y(ey),k);return true}
  if(b.kind==='crope'){line(X(b.x),T,X(b.x),Y(b.y0),'#c9a66b',.11);c.strokeStyle='rgba(120,80,30,.6)';c.lineWidth=u*.03;for(let yy=b.y0;yy<N.TRUSS;yy+=.3){c.beginPath();c.moveTo(X(b.x)-u*.05,Y(yy));c.lineTo(X(b.x)+u*.05,Y(yy+.15));c.stroke()}
    c.fillStyle='#8a5a3c';c.beginPath();c.arc(X(b.x),Y(b.y0),u*.12,0,7);c.fill();if(near===k){const[gx,gy]=ninjaGrabPt(b,S.x,S.y+N.REACH,S);ring(X(gx),Y(gy),k)}return true}
  if(b.kind==='trap'){const a=on&&S.mode==='trap'?S.th:0,sx=b.x+b.L*Math.sin(a),sy=b.y-b.L*Math.cos(a),dx=Math.cos(a)*.5,dy=Math.sin(a)*.5;
    line(X(b.x-.12),T,X(sx-dx),Y(sy-dy),'#c9d3e0',.04);line(X(b.x+.12),T,X(sx+dx),Y(sy+dy),'#c9d3e0',.04);line(X(sx-dx),Y(sy-dy),X(sx+dx),Y(sy+dy),'#ffc857',.13);return true}
  if(b.kind==='net'){const x0=X(b.x0),x1=X(b.x1),y=Y(b.y),sag=u*.25;line(x0,T,x0,y,'#39406a',.05);line(x1,T,x1,y,'#39406a',.05);c.strokeStyle='rgba(230,220,190,.85)';c.lineWidth=u*.035;
    const cols=Math.round((b.x1-b.x0)/.35);for(let r=0;r<3;r++){c.beginPath();for(let i=0;i<=cols;i++){const q=i/cols,xx=x0+(x1-x0)*q,yy=y-u*.45+r*u*.22+Math.sin(q*Math.PI)*sag;i?c.lineTo(xx,yy):c.moveTo(xx,yy)}c.stroke()}
    for(let i=0;i<=cols;i++){const q=i/cols,xx=x0+(x1-x0)*q;c.beginPath();c.moveTo(xx,y-u*.45+Math.sin(q*Math.PI)*sag);c.lineTo(xx+u*.1,y+Math.sin(q*Math.PI)*sag);c.stroke()}
    if(near===k){const[gx,gy]=ninjaGrabPt(b,S.x,S.y+N.REACH,S);ring(X(gx),Y(gy),k)}return true}
  if(b.kind==='slide'&&b.curve){c.strokeStyle='#39406a';c.lineWidth=u*.05;for(let x=b.x0;x<=b.x1+.01;x+=(b.x1-b.x0)/4){const[,ry]=ninjaRail(b,x-b.x0);c.beginPath();c.moveTo(X(x),Y(ry));c.lineTo(X(x),T);c.stroke()}
    c.strokeStyle='#c9d3e0';c.lineWidth=u*.14;c.beginPath();for(let i=0;i<=40;i++){const[rx,ry]=ninjaRail(b,(b.x1-b.x0)*i/40);i?c.lineTo(X(rx),Y(ry)):c.moveTo(X(rx),Y(ry))}c.stroke();
    const[ex,ey]=ninjaRail(b,b.x1-b.x0);c.fillStyle='#ff2a4a';c.fillRect(X(ex)-u*.1,Y(ey)-u*.25,u*.2,u*.5);
    const su=on&&S.mode==='slide'?S.su:S.lastBar===k||S.x>b.x1?b.x1-b.x0:0,[hx,hy]=ninjaRail(b,su);
    c.strokeStyle='#ffc857';c.lineWidth=u*.08;c.beginPath();c.moveTo(X(hx),Y(hy));c.lineTo(X(hx),Y(hy-.35));c.moveTo(X(hx-.22),Y(hy-.35));c.lineTo(X(hx+.22),Y(hy-.35));c.stroke();ring(X(hx),Y(hy-.35),k);return true}
  return false}
/* Haltungen der Figur an den neuen Geräten. Liefert Gelenke oder null. */
function ninjaGearPose(S,t){const N=NINJA,b=S.bar>=0?S.C.bars[S.bar]:null;if(!b)return null;
  const hangAt=(hd,lean,kn)=>{const sh=[hd[0]-.03,hd[1]-.5],hip=[sh[0]-.05+lean*.3,sh[1]-.62],head=[sh[0]-.05,sh[1]+.2];return{hl:hd,hr:hd,sh,head,hip,fl:[hip[0]+.2+kn*.35,hip[1]-.85+kn*.45],fr:[hip[0]+.1+kn*.3,hip[1]-.85+kn*.4]}};
  if(S.mode==='drum'){const hd=ninjaHands(S);return hangAt(hd,-S.dw*.05,.2+.1*Math.sin(t*4))}
  if(S.mode==='monkey'){const hd=[ninjaRungX(S,b,S.rk),b.y],a=S.th,sh=[hd[0]+Math.sin(a)*.5,hd[1]-Math.cos(a)*.5],hip=[sh[0]+Math.sin(a)*.55,sh[1]-Math.cos(a)*.55],k=.6;
    return{hl:hd,hr:S.rk<b.n-1?[hd[0]+N.RUNG*(.4+.4*Math.max(0,Math.sin(a*2))),b.y-.15]:hd,sh,head:[sh[0]-.05,sh[1]+.2],hip,fl:[hip[0]+.35*k+Math.sin(a)*.3,hip[1]-.6],fr:[hip[0]+.25*k+Math.sin(a)*.3,hip[1]-.65]}}
  if(S.mode==='trap'){/* Der Körper zeigt vom Sitz zum Aufhängepunkt, die Hände halten die Seile */
    const a=S.th,ux=-Math.sin(a),uy=Math.cos(a),px=Math.cos(a),py=Math.sin(a),f=[S.x,S.y],at=(l,s)=>[f[0]+ux*l+px*s,f[1]+uy*l+py*s],hip=at(.95,0),sh=at(1.5,0);
    return{hip,sh,head:at(1.74,0),hl:at(1.3,-.45),hr:at(1.3,.45),fl:at(0,-.18),fr:at(0,.18)}}
  if(S.mode==='net'){const hx=b.x0+S.ns,y=b.y,st=Math.sin((S.t-S.nt0)/N.NET_BEAT*Math.PI*2)*.08,sh=[hx-.3,y-.42],hip=[hx-.95,y-.55],head=[hx-.05,y-.62];
    return{hl:[hx+st,y],hr:[hx-.1-st,y],sh,head,hip,fl:[hx-1.55,y-.02],fr:[hx-1.45+st,y-.05]}}
  if(S.mode==='crope'){const hd=[b.x,S.ch],sh=[b.x-.08,S.ch-.5],hip=[b.x-.12,S.ch-1.12],ph=Math.sin(S.ch*7)*.1;
    return{hl:[b.x,S.ch+ph],hr:[b.x,S.ch-.2-ph],sh,head:[sh[0]-.08,sh[1]+.2],hip,fl:[b.x+.05,hip[1]-.7],fr:[b.x-.25,hip[1]-.85]}}
  return null}
