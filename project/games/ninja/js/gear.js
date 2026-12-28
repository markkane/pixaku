/* ================= Ninja Gewinner 2033: Geräte zeichnen =================
   Trommeln, Räder, Sprossenleitern, Boxsack, Kletterseil, Trapez, Netz, Kurvenrutschen und Pizzastücke.
   Liefert true, wenn der Griff hier gezeichnet wurde. */
/* Seilschlaufe oder Ring zwischen Haken (hx,hy) und Händen (gx,gy), in Metern */
function ninjaGripDraw(c,u,X,Y,grip,hx,hy,gx,gy){if(grip==='rope'){c.strokeStyle='#d9b26b';c.lineWidth=u*.07;c.beginPath();c.moveTo(X(gx-.18),Y(gy));c.lineTo(X(hx),Y(hy));c.lineTo(X(gx+.18),Y(gy));c.stroke()}
  else{const cx=(hx+gx)/2,cy=(hy+gy)/2,r=Math.max(.13,Math.hypot(hx-gx,hy-gy)/2);c.strokeStyle='#ffc857';c.lineWidth=u*.07;c.beginPath();c.arc(X(cx),Y(cy),r*u,0,7);c.stroke()}}
/* Im Flug mit Seil oder Ring in der Hand: der Griff ragt über die Hände */
function ninjaCarryDraw(c,u,X,Y,S){if(!S.carry||S.mode!=='air')return;const[hx,hy]=ninjaHands(S),[cx,cy]=ninjaCarryPt(S);ninjaGripDraw(c,u,X,Y,S.carry,cx,cy,hx,hy)}
function ninjaGear(c,u,X,Y,S,t,b,k,near,ring,wy){const N=NINJA,T=Y(N.TRUSS),on=S.bar===k,line=(x0,y0,x1,y1,col,w)=>{c.strokeStyle=col;c.lineWidth=u*w;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()};
  if(b.kind==='rlog'||b.kind==='whirl'){ninjaSpinDraw(c,u,X,Y,S,t,b,k,near,ring,wy);return true}
  if(b.kind==='bwall'){/* Burgsturm, Zugbrücke: hängt an Ketten unter dem Scharnier, Griffe auf der Kletterseite, oben die Stange. Klappt um das Scharnier nach vorn in die Waagrechte. */
    const sag=ninjaBwSag(S,b),r=ninjaBwRot(S,b),a=-Math.PI/2+r*Math.PI/2,dx=Math.cos(a),dy=Math.sin(a),nx=-dy,ny=dx,px=b.x,py=b.hy-sag,P=(s,o)=>[X(px+dx*s+nx*o),Y(py+dy*s+ny*o)];
    line(X(px+.16),T,X(px+.16),Y(py+.05),'#8a94a4',.06);line(X(px+.16+(b.H-.1)*dx*r),T,...P(b.H-.1,.16),'#8a94a4',.05);
    const q=[P(0,0),P(b.H,0),P(b.H,.32),P(0,.32)];c.fillStyle='#6b4a32';c.strokeStyle='#3a2716';c.lineWidth=u*.05;c.beginPath();q.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();c.stroke();
    c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=u*.02;for(let s=.5;s<b.H;s+=.5){c.beginPath();c.moveTo(...P(s,0));c.lineTo(...P(s,.32));c.stroke()}
    const cur=on&&S.mode==='bclimb'?S.bwk:-1;b.grips.forEach((gy,j)=>{const[x,y]=P(b.hy-gy,-.07);c.fillStyle=j===cur+1&&cur>=0?'#ffe08a':'#ffc857';c.beginPath();c.arc(x,y,u*.07,0,7);c.fill()});
    {const[x,y]=P(.18,-.12);c.fillStyle='#c9d1de';c.beginPath();c.arc(x,y,u*.08,0,7);c.fill()}
    if(near===k){const[gx,gy]=ninjaGrabPt(b,S.x,S.y+N.REACH,S);ring(X(gx),Y(gy),k)}return true}
  if(b.kind==='bblock'){/* Burgsturm, Burgturm: umgedrehter Trapezblock mit Deckel und Griffkante oben, in der Mitte ein runder Griff (wie in der Skizze) */
    const yb=b.yb,yr=b.yr,ins=.35;line(X(b.xl+.2),T,X(b.xl+.2),Y(yr+.18),'#8a94a4',.06);line(X(b.xr-.2),T,X(b.xr-.2),Y(yr+.18),'#8a94a4',.06);
    c.fillStyle='#7a6a5a';c.strokeStyle='#3a2f25';c.lineWidth=u*.05;c.beginPath();c.moveTo(X(b.xl),Y(yr));c.lineTo(X(b.xr),Y(yr));c.lineTo(X(b.xr-ins),Y(yb));c.lineTo(X(b.xl+ins),Y(yb));c.closePath();c.fill();c.stroke();
    c.fillStyle='#8f7d69';c.fillRect(X(b.xl-.15),Y(yr+.18),(b.xr-b.xl+.3)*u,.18*u);c.strokeRect(X(b.xl-.15),Y(yr+.18),(b.xr-b.xl+.3)*u,.18*u);
    line(X(b.xl),Y(yr-.04),X(b.xr),Y(yr-.04),'#ffc857',.06);c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=u*.04;c.beginPath();c.ellipse(X((b.xl+b.xr)/2),Y((yr+yb)/2),u*.14,u*.18,0,0,7);c.stroke();
    if(near===k)ring(X(b.xl),Y(yr),k);return true}
  if(b.kind==='saber'){/* Säbelzahn-Flieger: Achse von der Decke, daran ein waagrechter Säbelzahn, der sich wie ein Propeller dreht. Von der Seite sieht man ihn mal lang, mal kurz,
     vorn hell, hinten dunkler. Die gestrichelte Ellipse zeigt die Bahn der Spitze, an der Spitze hängt der Griff. */
    const[gx,gy,gz]=ninjaSabPt(S,b),hx=X(b.x),hy=Y(b.hy),tx=X(gx),ex=tx-hx,front=gz<=0;line(hx,T,hx,hy,'#8a94a4',.12);
    c.save();c.setLineDash([u*.08,u*.1]);c.strokeStyle='rgba(201,209,222,.35)';c.lineWidth=u*.03;c.beginPath();c.ellipse(hx,hy,b.R*u,u*.16,0,0,7);c.stroke();c.restore();
    const grip=()=>{c.globalAlpha=front?1:.75;line(tx,hy,tx,Y(gy),'#c9d1de',.07);line(tx-u*.17,Y(gy),tx+u*.17,Y(gy),on?'#ffe08a':'#ffc857',.13);c.globalAlpha=1};
    if(!front)grip();
    c.fillStyle=front?'#f1ead2':'#bdb393';c.strokeStyle='#9d9275';c.lineWidth=u*.04;c.beginPath();c.moveTo(hx,hy-u*.17);c.quadraticCurveTo(hx+ex*.55,hy-u*.16,tx,hy+u*.1);c.quadraticCurveTo(hx+ex*.5,hy+u*.22,hx,hy+u*.17);c.closePath();c.fill();c.stroke();
    if(front){c.strokeStyle='rgba(0,0,0,.14)';c.lineWidth=u*.03;c.beginPath();c.moveTo(hx,hy);c.quadraticCurveTo(hx+ex*.55,hy+u*.02,tx,hy+u*.08);c.stroke()}
    c.fillStyle='#8a94a4';c.beginPath();c.arc(hx,hy,u*.12,0,7);c.fill();if(front)grip();
    if(near===k)ring(tx,Y(gy),k);return true}
  if(b.kind==='hlab'){/* Hangel-Labyrinth: kurze Stangen in verschiedenen Winkeln, jede an einer Stange von der Decke */
    b.segs.forEach(([x0,y0,x1,y1],j)=>{const mx=X((x0+x1)/2),my=Y((y0+y1)/2);line(mx,T,mx,my,'#5a6488',.07);line(X(x0),Y(y0),X(x1),Y(y1),on&&S.hj===j?'#ffe08a':'#c9d1de',.14);
      line(X(x0),Y(y0),X(x0+(x1-x0)*.12),Y(y0+(y1-y0)*.12),'#ffc857',.15);line(X(x1),Y(y1),X(x1-(x1-x0)*.12),Y(y1-(y1-y0)*.12),'#ffc857',.15)});
    /* am Ende einer Stange: gestrichelter Kreis zeigt, wohin es als Nächstes geht. Er wird grün, wenn die Stange gerade in Reichweite ist. Im Flug zeigt der grüne Ring den Moment zum Tippen. */
    if(on&&S.mode==='hlab'&&S.hs>=.995&&S.hj<b.segs.length-1){const[nx,ny]=b.segs[S.hj+1],[hx,hy]=ninjaHlHand(b,S),ok=Math.hypot(nx-hx,ny-hy)<=ninjaHlReach(S);
      c.save();c.setLineDash([u*.1,u*.1]);c.strokeStyle=ok?'rgba(125,255,176,.9)':'rgba(255,255,255,.55)';c.lineWidth=2.5;c.beginPath();c.arc(X(nx+(b.segs[S.hj+1][2]-nx)*.1),Y(ny+(b.segs[S.hj+1][3]-ny)*.1),u*.38,0,7);c.stroke();c.restore()}
    if(near===k){const[gx,gy]=ninjaGrabPt(b,S.x+.3,S.y+N.REACH,S);ring(X(gx),Y(gy),k)}return true}
  if(b.kind==='hook'){/* Haken an der Decke, beim Rodeo unter einer Kuh, die sich halb herumdrehen lässt. Darunter Seilschlaufe oder Ring, wenn dort einer hängt oder man daran hängt */
    const hx=X(b.x),hy=Y(b.y),here=S.mode==='hook'&&on;
    if(b.cow){const f=here?S.cowA:(S.cowd||'').includes(','+k+',')?1:0,sx=Math.cos(Math.PI*f)||.02,cy=hy-u*.55;line(hx,T,hx,cy-u*.3,'#8a94a4',.08);
      c.save();c.translate(hx,cy);c.scale(sx,1);c.fillStyle='#f4f1ea';c.strokeStyle='#3a3530';c.lineWidth=u*.05;c.beginPath();c.ellipse(0,0,u*.62,u*.3,0,0,7);c.fill();c.stroke();
      c.fillStyle='#3a3530';for(const[ex,ey,er]of[[-.25,-.05,.12],[.1,.08,.1],[.3,-.1,.07]]){c.beginPath();c.arc(ex*u,ey*u,er*u,0,7);c.fill()}
      c.fillStyle='#f4f1ea';c.beginPath();c.ellipse(-u*.72,-u*.12,u*.2,u*.16,0,0,7);c.fill();c.stroke();c.fillStyle='#e8a0a0';c.beginPath();c.ellipse(-u*.84,-u*.06,u*.09,u*.07,0,0,7);c.fill();
      line(-u*.62,-u*.28,-u*.7,-u*.42,'#d8c8a0',.05);line(-u*.5,-u*.28,-u*.42,-u*.42,'#d8c8a0',.05);c.restore();line(hx,cy+u*.3,hx,hy,'#8a94a4',.06);
      c.strokeStyle='#30364f';c.lineWidth=u*.07;c.beginPath();c.arc(hx+u*.1*sx,hy,u*.1,Math.PI*(sx>0?.5:-.5),Math.PI*(sx>0?1.5:.5),sx<0);c.stroke()}
    else{line(hx,T,hx,hy-u*.12,'#8a94a4',.06);c.strokeStyle='#30364f';c.lineWidth=u*.07;c.beginPath();c.arc(hx,hy,u*.1,-Math.PI*.5,Math.PI*.9);c.stroke()}
    const grip=here?S.carry:ninjaHookGrip(S,k)?b.pre:null;if(grip){const[gx,gy]=here?ninjaHands(S):[b.x,b.y-b.Lg];ninjaGripDraw(c,u,X,Y,grip,b.x,b.y,gx,gy)}
    if(near===k)ring(X(b.x),Y(b.y-b.Lg),k);return true}
  if(b.kind==='pizza'){/* Pizzastück an der Wand, Drehpunkt in der Mitte: erst Rand oben und Spitze unten, beim Hochschnellen dreht es einmal halb herum */
    const f=ninjaPzA(S,b),L=N.PZ_L*u,px=X(b.x),py=Y(b.y),w=Math.PI/8,top=-Math.PI/2,pw=N.PZ_L*1.35*u;
    c.fillStyle='#39406a';c.fillRect(px-u*.08,py,u*.16,Math.max(0,wy-py));c.fillStyle='#232a4e';c.fillRect(px-pw,py-pw,2*pw,2*pw);c.strokeStyle='#39406a';c.lineWidth=u*.05;c.strokeRect(px-pw,py-pw,2*pw,2*pw);
    c.save();c.translate(px,py);c.rotate(Math.PI*f);c.translate(0,L);c.fillStyle='#ffcf5a';c.beginPath();c.moveTo(0,0);c.arc(0,0,2*L,top-w,top+w);c.closePath();c.fill();
    c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.moveTo(0,0);c.arc(0,0,2*L*.85,top-w*.9,top-w*.3);c.closePath();c.fill();
    c.fillStyle='#d8432e';for(const[r,q]of[[.4,.02],[.6,-.2],[.64,.2],[.8,0]]){c.beginPath();c.arc(Math.sin(q)*2*L*r,-Math.cos(q)*2*L*r,u*.1,0,7);c.fill()}
    c.strokeStyle='#c8782e';c.lineWidth=u*.15;c.lineCap='round';c.beginPath();c.arc(0,0,2*L-u*.05,top-w,top+w);c.stroke();c.lineCap='butt';c.restore();
    c.fillStyle='#8a94a4';c.beginPath();c.arc(px,py,u*.1,0,7);c.fill();if(near===k){const[gx,gy]=ninjaGrabPt(b,0,0,S);ring(X(gx),Y(gy),k)}return true}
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
  if(b.kind==='crope'){const tp=b.top?Y(b.top):T;if(b.top){c.fillStyle='#39406a';c.fillRect(X(b.x)-u*.6,tp-u*.12,u*1.2,u*.24)}line(X(b.x),tp,X(b.x),Y(b.y0),'#c9a66b',.11);c.strokeStyle='rgba(120,80,30,.6)';c.lineWidth=u*.03;for(let yy=b.y0;yy<(b.top||N.TRUSS);yy+=.3){c.beginPath();c.moveTo(X(b.x)-u*.05,Y(yy));c.lineTo(X(b.x)+u*.05,Y(yy+.15));c.stroke()}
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
  if(b.kind==='log'){/* Pendel-Stamm an zwei Ketten */const a=on&&S.mode==='log'?S.th:ninjaLogTh(S,b),cx=b.x+b.L*Math.sin(a),cy=b.y-b.L*Math.cos(a),dx=b.half,dy=0;
    for(const s2 of[-.7,.7]){c.strokeStyle='#8a94a4';c.lineWidth=u*.04;c.setLineDash([u*.08,u*.06]);c.beginPath();c.moveTo(X(b.x+s2*b.half),T);c.lineTo(X(cx+dx*s2),Y(cy+dy*s2));c.stroke();c.setLineDash([])}
    c.lineCap='round';c.strokeStyle='#7a4a2a';c.lineWidth=u*.34;c.beginPath();c.moveTo(X(cx-dx),Y(cy-dy)+u*.17);c.lineTo(X(cx+dx),Y(cy+dy)+u*.17);c.stroke();
    c.strokeStyle='rgba(255,220,170,.25)';c.lineWidth=u*.06;c.beginPath();c.moveTo(X(cx-dx),Y(cy-dy)+u*.08);c.lineTo(X(cx+dx),Y(cy+dy)+u*.08);c.stroke();c.lineCap='butt';
    c.fillStyle='#c9925a';for(const e of[-1,1]){c.beginPath();c.arc(X(cx+dx*e),Y(cy+dy*e)+u*.17,u*.17,0,7);c.fill()}return true}
  if(b.kind==='pole'){/* Senkrechte Mikado-Stange */line(X(b.x),T,X(b.x),Y(b.y1+.2),'#39406a',.05);c.lineCap='round';line(X(b.x),Y(b.y1+.2),X(b.x),Y(b.y0),on?'#7dffb0':'#e8eef2',.12);c.lineCap='butt';
    c.fillStyle='#ff7a2a';c.fillRect(X(b.x)-u*.1,Y(b.y0)-u*.04,u*.2,u*.08);if(near===k){const[gx,gy]=ninjaGrabPt(b,S.x,S.y+N.REACH,S);ring(X(gx),Y(gy),k)}return true}
  if(b.kind==='sling'){/* Schleudergriff an Gummiseilen, nach hinten gezogen gespannt */const sg=on&&S.mode==='sling'?S.sg:0,hx=b.x-1.6*sg,hy=b.y-.35;
    c.strokeStyle=sg>.6?'#ff7a2a':'#58e6ff';c.lineWidth=u*(.07-.03*sg);for(const o2 of[-.25,.25]){c.beginPath();c.moveTo(X(b.x+o2),T);c.lineTo(X(hx),Y(hy+.1));c.stroke()}
    line(X(hx-.25),Y(hy),X(hx+.25),Y(hy),'#ffc857',.12);if(near===k)ring(X(hx),Y(hy),k);return true}
  if(b.kind==='tpole'){/* Kippstange: Sockel im Wasser, weiß-orange Stange */const L=NINJA.TP_L,[tx,ty]=ninjaTpPt(S,b,L);c.fillStyle='#39406a';c.fillRect(X(b.x)-u*.25,Y(.1),u*.5,u*.4);
    c.lineCap='round';c.strokeStyle='#e8eef2';c.lineWidth=u*.16;c.beginPath();c.moveTo(X(b.x),Y(0));c.lineTo(X(tx),Y(ty));c.stroke();c.setLineDash([u*.3,u*.3]);c.strokeStyle='#ff7a2a';c.lineWidth=u*.16;c.beginPath();c.moveTo(X(b.x),Y(0));c.lineTo(X(tx),Y(ty));c.stroke();c.setLineDash([]);c.lineCap='butt';
    if(near===k){const[gx,gy]=ninjaGrabPt(b,S.x,S.y+NINJA.REACH,S);ring(X(gx),Y(gy),k)}return true}
  if(b.kind==='lgrip'){/* Stammrutsche: Schiene mit zwei Stufen, der Stamm hängt am Schlitten */const p=b.path;c.strokeStyle='#39406a';c.lineWidth=u*.05;for(const q of[p[0],p[p.length-1]]){c.beginPath();c.moveTo(X(q[0]),T);c.lineTo(X(q[0]),Y(q[1]+.5));c.stroke()}
    c.lineJoin='round';c.strokeStyle='#8a94a4';c.lineWidth=u*.16;c.beginPath();p.forEach((q,i)=>i?c.lineTo(X(q[0]),Y(q[1]+.5)):c.moveTo(X(q[0]),Y(q[1]+.5)));c.stroke();c.strokeStyle='#ffc857';c.lineWidth=u*.05;c.stroke();c.lineJoin='miter';
    const lx=on&&S.mode==='lgrip'?b.x0+S.ls:p[0][0],ly=on&&S.mode==='lgrip'?ninjaLgY(b,S.ls)+S.ldy:p[0][1];c.fillStyle='#39406a';c.fillRect(X(lx)-u*.15,Y(ly+.55),u*.3,u*.15);
    const g=c.createLinearGradient(X(lx)-u*.2,0,X(lx)+u*.2,0);g.addColorStop(0,'#7a4a2a');g.addColorStop(.5,'#c9925a');g.addColorStop(1,'#6a3e22');c.fillStyle=g;c.fillRect(X(lx)-u*.2,Y(ly+.45),u*.4,u*2.1);
    if(near===k)ring(X(p[0][0]),Y(p[0][1]),k);return true}
  if(b.kind==='flybar'){/* Stangenflug: Auflagen als Gabeln an Seilen, die lose Stange schräg gesehen */
    for(const[sx,sy]of b.sup){c.strokeStyle='#8a94a4';c.lineWidth=u*.035;for(const o2 of[-.22,.22]){c.beginPath();c.moveTo(X(sx+o2),T);c.lineTo(X(sx+o2*.6),Y(sy+.05));c.stroke()}
      c.strokeStyle='#ff7a2a';c.lineWidth=u*.08;c.lineCap='round';c.beginPath();c.moveTo(X(sx-.28),Y(sy+.22));c.lineTo(X(sx-.2),Y(sy-.08));c.lineTo(X(sx+.2),Y(sy-.08));c.lineTo(X(sx+.28),Y(sy+.22));c.stroke();c.lineCap='butt'}
    const[fx,fy]=ninjaFlyPos(S,b),a=on&&S.mode==='fly'&&S.ff?Math.sin(S.t*20)*.15:0;c.lineCap='round';c.strokeStyle='#2a2f3e';c.lineWidth=u*.16;c.beginPath();c.moveTo(X(fx-.32),Y(fy-.1+a*.3));c.lineTo(X(fx+.32),Y(fy+.1-a*.3));c.stroke();
    c.strokeStyle='#e8eef2';c.lineWidth=u*.11;c.stroke();c.strokeStyle='#ffc857';c.lineWidth=u*.12;c.beginPath();c.moveTo(X(fx-.36),Y(fy-.11));c.lineTo(X(fx-.3),Y(fy-.09));c.moveTo(X(fx+.3),Y(fy+.09));c.lineTo(X(fx+.36),Y(fy+.11));c.stroke();c.lineCap='butt';
    if(on&&S.mode==='fly'&&!S.ff&&Math.abs(S.th)>.85){c.strokeStyle=`rgba(255,90,78,${Math.min(1,(Math.abs(S.th)-.85)*4)})`;c.lineWidth=u*.05;c.beginPath();c.arc(X(fx),Y(fy),u*.45,0,7);c.stroke()}
    if(near===k)ring(X(fx),Y(fy),k);return true}
  if(b.kind==='kork'){/* Korkenzieher: Mutter an zwei Seilen, darin eine Gewindespindel mit Quergriff */const bx=X(b.x),hy=Y(b.y+ninjaKoOff(S,b)),mt=Y(b.y+1.25),mb=Y(b.y+.8),a=ninjaKoTurn(S,b);
    c.strokeStyle='#8a94a4';c.lineWidth=u*.035;for(const o2 of[-.25,.25]){c.beginPath();c.moveTo(bx+o2*u,T);c.lineTo(bx+o2*u,mt);c.stroke()}
    for(const vorn of[false,true]){c.strokeStyle=vorn?'#e3eaf4':'#6d7690';c.lineWidth=u*(vorn?.09:.07);c.lineCap='round';c.beginPath();for(const[x0,y0,x1,y1]of ninjaKoWendel(a,(hy-mb)/u,vorn)){c.moveTo(bx+x0*u,hy-y0*u);c.lineTo(bx+x1*u,hy-y1*u)}c.stroke();c.lineCap='butt'}
    c.fillStyle='#ff7a2a';c.fillRect(bx-u*.4,mt,u*.8,mb-mt);c.fillStyle='rgba(255,255,255,.25)';c.fillRect(bx-u*.4,mt,u*.8,u*.06);
    const w=u*(.12+.2*Math.abs(Math.cos(a)));c.strokeStyle='#ffc857';c.lineWidth=u*.1;c.beginPath();c.moveTo(bx-w,hy);c.lineTo(bx+w,hy);c.stroke();
    if(on&&S.mode==='kork'&&S.rwe>=0){const q=Math.max(0,Math.min(1,(S.t-S.rwe)/NINJA_KO.T2));c.strokeStyle=`rgba(255,255,255,${.3+.5*q})`;c.lineWidth=u*.04;c.beginPath();c.arc(bx,hy,u*(1-.65*q),0,7);c.stroke()}
    if(near===k)ring(bx,hy,k);return true}
  if(b.kind==='stamp'){/* Stempel: Block an zwei Seilen, Griff unten, sackt beim Greifen ab */const off=ninjaStampOff(S,b),bx=X(b.x),top=Y(b.y+off+1.15),bot=Y(b.y+off+.2);
    c.strokeStyle='#8a94a4';c.lineWidth=u*.035;for(const o2 of[-.25,.25]){c.beginPath();c.moveTo(bx+o2*u,T);c.lineTo(bx+o2*u,top);c.stroke()}
    const g=c.createLinearGradient(bx-u*.38,0,bx+u*.38,0);g.addColorStop(0,'#c0562a');g.addColorStop(.5,'#ff7a2a');g.addColorStop(1,'#a8461f');c.fillStyle=g;c.fillRect(bx-u*.38,top,u*.76,bot-top);
    c.fillStyle='rgba(255,255,255,.25)';c.fillRect(bx-u*.38,top,u*.76,u*.06);c.fillStyle='#1c1f2e';c.fillRect(bx-u*.22,bot-u*.02,u*.44,u*.08);
    c.strokeStyle='#ffc857';c.lineWidth=u*.09;c.beginPath();c.moveTo(bx-u*.2,bot);c.lineTo(bx-u*.2,Y(b.y+off));c.lineTo(bx+u*.2,Y(b.y+off));c.lineTo(bx+u*.2,bot);c.stroke();
    if(on&&S.mode==='hang'&&!S.sjolt){const q=Math.min(1,(S.t-S.sdT)/NINJA.STAMP_T);c.strokeStyle=`rgba(255,255,255,${.3+.5*q})`;c.lineWidth=u*.04;c.beginPath();c.arc(bx,Y(b.y+off),u*(.9-.6*q),0,7);c.stroke()}
    if(near===k)ring(bx,Y(b.y+off),k);return true}
  if(b.kind==='drip'){/* Tropfsteine: Steinplatten mit Schlitzen, Löcher an den Enden */
    b.plates.forEach((pl,j)=>{const ys=pl.path.map(q=>q[1]),y0=Y(Math.max(...ys)+.5),y1=Y(Math.min(...ys)-.45),x0=X(pl.x0),x1=X(pl.x1);
      c.strokeStyle='#39406a';c.lineWidth=u*.05;c.beginPath();c.moveTo((x0+x1)/2,T);c.lineTo((x0+x1)/2,y0);c.stroke();
      const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'#8a93a8');g.addColorStop(1,'#5b6378');c.fillStyle=g;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y0);c.lineTo(x1,y1-u*.1);
      for(let q=6;q>=0;q--){const xx=x0+(x1-x0)*q/6;c.lineTo(xx,y1+(q%2?u*.25:0))}c.closePath();c.fill();c.fillStyle='rgba(255,255,255,.15)';c.fillRect(x0,y0,x1-x0,u*.06);
      c.strokeStyle='#141936';c.lineWidth=u*.13;c.lineJoin='round';c.lineCap='round';c.beginPath();pl.path.forEach((q,i)=>i?c.lineTo(X(q[0]),Y(q[1])):c.moveTo(X(q[0]),Y(q[1])));c.stroke();c.lineJoin='miter';c.lineCap='butt';
      for(const q of[pl.path[0],pl.path[pl.path.length-1]]){c.fillStyle='#141936';c.beginPath();c.arc(X(q[0]),Y(q[1]),u*.11,0,7);c.fill();c.strokeStyle='#ffc857';c.lineWidth=u*.025;c.stroke()}});
    const hs=on&&S.mode==='drip'?ninjaDripHands(S,b):[ninjaDripPt(b,0,0),ninjaDripPt(b,0,.55)];for(const[hx,hy]of hs){c.fillStyle='#ffc857';c.fillRect(X(hx)-u*.05,Y(hy)-u*.05,u*.1,u*.32);c.fillRect(X(hx)-u*.16,Y(hy)+u*.22,u*.32,u*.09)}
    if(near===k)ring(X(b.plates[0].path[0][0]),Y(b.plates[0].path[0][1]),k);return true}
  if(b.kind==='glasses'){/* Brillenweg: Haken an Stangen, die Brille mit zwei Ringen */
    for(const[hx,hy]of b.hooks){c.strokeStyle='#39406a';c.lineWidth=u*.05;c.beginPath();c.moveTo(X(hx),T);c.lineTo(X(hx),Y(hy+.35));c.stroke();c.strokeStyle='#e8eef2';c.lineWidth=u*.07;c.lineCap='round';c.beginPath();c.moveTo(X(hx),Y(hy+.35));c.lineTo(X(hx),Y(hy+.05));c.arc(X(hx)+u*.12,Y(hy+.05),u*.12,Math.PI,0,true);c.lineTo(X(hx)+u*.24,Y(hy+.15));c.stroke();c.lineCap='butt'}
    const gl=on&&S.mode==='glass',P=gl?ninjaGlass(S,b)[0]:b.hooks[1],E=gl?ninjaGlass(S,b)[1]:b.hooks[0],rr=.17;
    const ring2=(q,col)=>{c.strokeStyle=col;c.lineWidth=u*.07;c.beginPath();c.arc(X(q[0]+.12),Y(q[1]-.05),u*rr,0,7);c.stroke()};
    c.lineCap='round';c.strokeStyle='#2a2f3e';c.lineWidth=u*.15;c.beginPath();c.moveTo(X(P[0]+.12),Y(P[1]-.05-rr));c.lineTo(X(E[0]+.12),Y(E[1]-.05-rr));c.stroke();c.strokeStyle='#ff7a2a';c.lineWidth=u*.1;c.stroke();c.lineCap='butt';
    ring2(P,'#ffc857');ring2(E,gl&&S.gphi>.05?'#fff6c8':'#ffc857');
    if(gl&&S.gphi>1.6){const nx=b.hooks[S.gp+1];if(nx){const ok=Math.abs(S.gphi-Math.PI)<=S.D.gtol;c.strokeStyle=ok?'#7dffb0':'rgba(255,255,255,.35)';c.lineWidth=u*.04;c.beginPath();c.arc(X(nx[0]+.12),Y(nx[1]+.05),u*.3,0,7);c.stroke()}}
    if(near===k){const[gx,gy]=ninjaGrabPt(b);ring(X(gx),Y(gy),k)}return true}
  if(b.kind==='kamin'){/* Kamin: zwei hohe Wände, innen dunkel, Klötze als Querbalken */const xl=X(b.x-.55),xr=X(b.x+.55),yt=Y(b.H),yb=Y(0),w2=u*.3;
    c.fillStyle='#141a30';c.fillRect(xl,yt,xr-xl,yb-yt);c.fillStyle='#2c3560';c.fillRect(xl-w2,yt,w2,yb-yt+u);c.fillRect(xr,yt,w2,yb-yt+u);
    c.strokeStyle='rgba(255,255,255,.07)';c.lineWidth=1;for(let yy=1;yy<b.H;yy++){c.beginPath();c.moveTo(xl-w2,Y(yy));c.lineTo(xl,Y(yy));c.moveTo(xr,Y(yy));c.lineTo(xr+w2,Y(yy));c.stroke();c.fillStyle='rgba(255,200,87,.35)';c.font=`${Math.round(u*.28)}px sans-serif`;c.textAlign='right';if(yy%2===0)c.fillText(yy+' m',xl-w2-u*.08,Y(yy)+u*.1)}
    c.fillStyle='#ff7a2a';c.fillRect(xl-w2,yt,xr-xl+2*w2,u*.12);
    b.blocks.forEach((by,j)=>{const gone=on?j<S.kb:S.x>b.x+.5||S.y>by;if(gone)return;const sh=on&&j===S.kb?S.kp*.12:0;c.fillStyle='#8a5a3c';c.fillRect(xl+u*.05,Y(by+.25+sh),xr-xl-u*.1,u*.3);c.fillStyle='rgba(255,255,255,.2)';c.fillRect(xl+u*.05,Y(by+.25+sh),xr-xl-u*.1,u*.06)});return true}
  return false}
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
/* Wirbelhindernisse: Schiene mit Stützen und Anschlag, darauf der Rollstamm (Stirnseite mit Jahresringen) oder das Wirbelrad mit vier Griffen */
function ninjaSpinNow(S,b,k){const on=S.bar===k&&S.mode===b.kind,past=!on&&S.x>b.x1-.5&&S.lastBar===k;const s=on?S.rws:past?b.x1-b.x0:0,[x,y]=ninjaSpinC(b,s);return{x,y,a:on?S.rwa:past?(b.x1-b.x0)/b.R:0,on}}
function ninjaSpinDraw(c,u,X,Y,S,t,b,k,near,ring,wy){const p=b.path,R=b.R,e=p[p.length-1];
  /* Stützen bis ins Wasser, dann die Schiene, auf der die Achse läuft */
  c.fillStyle='#39406a';for(let x=p[0][0];x<=e[0]+.01;x+=Math.max(2.2,(e[0]-p[0][0])/4)){const[,yy]=ninjaSpinC(b,x-b.x0);c.fillRect(X(x)-u*.07,Y(yy),u*.14,Math.max(0,wy-Y(yy)))}
  c.lineCap='round';c.strokeStyle='#232a4a';c.lineWidth=u*.2;c.beginPath();p.forEach((q,j)=>j?c.lineTo(X(q[0]),Y(q[1])):c.moveTo(X(q[0]),Y(q[1])));c.stroke();
  c.strokeStyle='#c9d3e0';c.lineWidth=u*.08;c.beginPath();p.forEach((q,j)=>j?c.lineTo(X(q[0]),Y(q[1]+.04)):c.moveTo(X(q[0]),Y(q[1]+.04)));c.stroke();c.lineCap='butt';
  /* Anschlag am Ende */c.fillStyle='#ff2a4a';c.fillRect(X(e[0]+R*.55),Y(e[1]+.55),u*.26,u*.9);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(X(e[0]+R*.55),Y(e[1]+.55),u*.26,u*.1);
  const g=ninjaSpinNow(S,b,k),cx=X(g.x),cy=Y(g.y),r=R*u;c.save();c.translate(cx,cy);c.rotate(g.a);
  if(b.kind==='rlog'){const gr=c.createRadialGradient(-r*.3,-r*.3,r*.1,0,0,r);gr.addColorStop(0,'#d9a066');gr.addColorStop(1,'#8a5a3c');c.fillStyle=gr;c.beginPath();c.arc(0,0,r,0,7);c.fill();
    c.strokeStyle='#5c3a22';c.lineWidth=u*.06;c.beginPath();c.arc(0,0,r,0,7);c.stroke();c.strokeStyle='rgba(92,58,34,.55)';c.lineWidth=u*.025;for(const q of[.3,.55,.78]){c.beginPath();c.arc(r*.04,-r*.03,r*q,0,7);c.stroke()}
    c.strokeStyle='#ffc857';c.lineWidth=u*.07;c.beginPath();c.moveTo(0,-r*.2);c.lineTo(0,-r*.95);c.stroke();c.fillStyle='#39406a';c.beginPath();c.arc(0,0,u*.08,0,7);c.fill()}
  else{c.strokeStyle='#ff7a2a';c.lineWidth=u*.13;c.beginPath();c.arc(0,0,r,0,7);c.stroke();c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=u*.03;c.beginPath();c.arc(0,0,r*.93,0,7);c.stroke();
    for(let j=0;j<4;j++){const q=j*Math.PI/2+Math.PI/4;c.strokeStyle='#ffb07a';c.lineWidth=u*.05;c.beginPath();c.moveTo(0,0);c.lineTo(Math.sin(q)*r,-Math.cos(q)*r);c.stroke()}
    for(const q of[-.55,.55,Math.PI-.5,Math.PI+.5]){c.fillStyle='#ffc857';c.beginPath();c.arc(Math.sin(q)*r*.9,-Math.cos(q)*r*.9,u*.08,0,7);c.fill()}
    c.fillStyle='#39406a';c.beginPath();c.arc(0,0,u*.13,0,7);c.fill()}
  c.restore();if(near===k){const[gx,gy]=ninjaSpinGrip(b);ring(X(gx),Y(gy),k)}}
/* Haltung: am Stamm um ihn herumgeschlungen, im Rad als X mit Händen und Füßen in den Griffen. Dreht sich mit dem Gerät. */
function ninjaSpinPose(S,b){const[cx,cy]=ninjaSpinC(b,S.rws),P=(a,r)=>[cx+Math.sin(a)*r,cy+Math.cos(a)*r],a=S.rwa,R=b.R;
  if(b.kind==='rlog'){const B=a+.95;return{sh:P(B,.66),head:P(B-.36,.74),hip:P(B+.98,.66),hl:P(a-.08,R+.05),hr:P(a+.12,R+.05),fl:P(B+2.25,.52),fr:P(B+2.05,.56)}}
  return{head:P(a,.72),sh:P(a,.47),hip:P(a+Math.PI,.15),hl:P(a-.55,R*.9),hr:P(a+.55,R*.9),fl:P(a+Math.PI-.5,R*.9),fr:P(a+Math.PI+.5,R*.9)}}
