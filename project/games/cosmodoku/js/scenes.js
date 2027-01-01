/* ================= Cosmodoku: Illustrationen im Vektorstil =================
   COSMODOKU_ART (js/art.js, erzeugt aus art/szenen) liefert jede Szene in Ebenen. Jede Ebene wird einmal
   in der passenden Größe gerastert und danach nur noch verschoben oder ein- und ausgeblendet. Das hält das Zeichnen billig. */
const COSMODOKU_ART_OF={mars:'mars',mond:'mond',orbit:'orbit',guertel:'guertel',europa:'europa',saturn:'saturn',rueckreise:'rueckreise'};
const cosmodokuArtImgs={};
/* Ebene: [Art, Ausschnitt [x,y,b,h] in Einheiten der Szene, SVG, Tiefe in Prozent, Wert]. Tiefe 100 bewegt sich mit der Kamera, kleinere Werte liegen weiter hinten, größere davor. */
function cosmodokuArtLoad(id){return cosmodokuArtImgs[id]||(cosmodokuArtImgs[id]=Promise.all(COSMODOKU_ART[id].layers.map(([tag,box,svg,dep,arg])=>new Promise(ok=>{
  if(!svg)return ok({tag,box,im:null,dep,arg});const im=new Image();im.onload=()=>ok({tag,box,im,dep,arg});im.onerror=()=>ok(null);im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)}))).then(L=>L.filter(Boolean)))}
/* Bewegung je Art der Ebene, t in Sekunden. dx/dy in Einheiten der Szene. sc skaliert, rot dreht (Grad) und schub neigt um den Punkt arg ("x_y").
   flach: Drehung in einer schräg gesehenen Scheibe, [Neigung in Grad, Stauchung]. */
function cosmodokuArtMove(tag,t,arg){const s=Math.sin,n=parseFloat(arg)||0;
  if(tag==='tw1')return{a:.55+.45*s(t*1.1)};
  if(tag==='tw2')return{a:.55-.45*s(t*1.1+.6)};
  if(tag==='drift')return{dx:(n||14)*s(t*.12),dy:2*s(t*.21)};
  /* Positionslicht, "n_bM": sitzt auf einer Ebene, die mit Versatz M schwebt */
  if(tag==='blink'){const m=String(arg).split('_b')[1];return{...(m==null?{}:cosmodokuArtMove('bob',t,m)),a:.2+.8*Math.max(0,s(t*2.4+n))**6}}
  if(tag==='pulse')return{a:.55+.45*s(t*.8+n)};
  if(tag==='bob')return{dx:3*s(t*.35+n),dy:5*s(t*.5+n)};
  if(tag==='hop')return{dy:-(n||7)*Math.abs(s(t*(1.3+n*.07)+n))};
  if(tag==='roll')return{dx:26*s(t*.25+n),dy:.8*Math.abs(s(t*7))};
  /* Schiff mit Schub. Es bewegt sich nur, flackern dürfen allein der Strahl (flamme) und sein Widerschein (glut), beide mit "Winkel_x_y" der Düse */
  if(tag==='fly'){const w=(n||-28)*Math.PI/180,k=14*s(t*.45);return{dx:k*Math.cos(w),dy:k*Math.sin(w)}}
  if(tag==='flamme'||tag==='glut'){const m=cosmodokuArtMove('fly',t,arg),k=.6*s(t*13)+.4*s(t*21.7+1);return tag==='glut'?{...m,a:.84+.1*k}:{...m,zug:[n,1+.07*k,1+.025*s(t*17+2)]}}
  /* Raumfahrer an der Leine: schwebt mit seiner Station (Versatz n, "s": Station ruht) und pendelt um den Haken x,y */
  if(tag==='leine')return{...(String(arg)[0]==='s'?{}:cosmodokuArtMove('bob',t,n)),rot:3.2*s(t*.33+n)};
  /* Gondel: "x0_y0_xm_ym_x1_y1" beschreibt das durchhängende Seil, gezeichnet ist sie für die Seilmitte. An den Enden macht sie Pause. */
  if(tag==='seil'){const p=String(arg).split('_').map(Number),e=Math.min(1,Math.max(0,.5-.68*Math.cos(t*.17+1.4))),k=.1+.7*e,q=(u,a)=>(1-u)**2*p[a]+2*u*(1-u)*p[a+2]+u*u*p[a+4];return{dx:q(k,0)-q(.5,0),dy:q(k,1)-q(.5,1)}}
  if(tag==='puff'){const k=(t*.35)%1;return{sc:.75+.45*k,a:Math.min(1,k*4)*(1-k)**.6*1.4}}
  if(tag==='puff2')return{sc:1+.035*s(t*.9),a:.86+.14*s(t*1.7)};
  if(tag==='glow')return{sc:1+.05*s(t*.7),a:.94+.06*s(t*1.3)};
  if(tag==='sink')return{dx:9*s(t*.4),dy:16*s(t*.17),rot:2.6*s(t*.8)};
  if(tag==='wiege'){const w=String(arg).split('_');return{schub:.014*(+w[2]||1)*(s(t*.9)+.5*s(t*2.1+1))}}
  if(tag==='strudel'){const w=String(arg).split('_').map(Number);return{rot:-t*w[4],flach:[w[2],w[3]]}}
  return{}}
/* Teilchen, die die App selbst zeichnet. arg "x_y_b_h_#Farbe_n": Feld, Farbe und Anzahl (bei staub und schnee das Vorzeichen der Richtung).
   Jedes Teilchen ist eine reine Funktion der Zeit, es gibt also keinen Zustand, den die Szene mitführen müsste. */
const cosmodokuArtZ=(i,k)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)};
function cosmodokuArtTeilchen(c,tag,arg,t,X,Y,S){const w=String(arg).split('_'),[x,y,b,h]=w.map(Number),n=+w[5]||30,N=Math.min(90,Math.abs(n)),z=cosmodokuArtZ,s=Math.sin;c.fillStyle=c.strokeStyle=w[4];c.lineCap='round';
  for(let i=0;i<N;i++){const p=z(i,1),q=z(i,2),g=z(i,3),v=z(i,4);let u,o,a,r;
    if(tag==='staub'){const k=(p+t*(.012+.03*g)*(n<0?-1:1)+9e3)%1;u=x+k*b;o=y+q*h+s(t*.5+i)*9;a=s(k*Math.PI)*(.25+.5*v);r=.7+g*1.7}
    else if(tag==='schnee'){const k=(p+t*(.02+.03*g))%1;u=x+((q*b+t*(6+12*v)*(n<0?-1:1))%b+b)%b;o=y+k*h;a=s(k*Math.PI)*(.35+.6*Math.max(0,s(t*2.2+i*1.9)));r=.7+g*1.5}
    else if(tag==='gluehen'){u=x+p*b+26*s(t*(.2+.2*g)+i);o=y+q*h+15*s(t*(.31+.2*v)+i*2.1);a=Math.max(0,s(t*(.7+.6*g)+i*1.7))**2;r=1.5+g}
    else{u=x+p*b;o=y+q*h;a=Math.max(0,s(t*(1.1+1.6*g)+i*2.3))**5;r=.8+g*1.3}
    if(a<.03)continue;const R=Math.max(.5,r*S),U=X(u),O=Y(o);
    if(tag==='gluehen'){c.globalAlpha=a*.22;c.beginPath();c.arc(U,O,R*4,0,7);c.fill()}
    c.globalAlpha=Math.min(1,a);
    if(tag==='funken'&&g>.55){const l=R*4*a;c.lineWidth=Math.max(.5,R*.5);c.beginPath();c.moveTo(U-l,O);c.lineTo(U+l,O);c.moveTo(U,O-l);c.lineTo(U,O+l);c.stroke()}
    c.beginPath();c.arc(U,O,R,0,7);c.fill()}
  c.globalAlpha=1}
/* Glitzern der Eisbrocken im Ring, sie laufen auf ihren Bahnen um den Planeten. arg "Mitte x_y_Halbmesser_Stauchung_Neigung" */
function cosmodokuArtRingglanz(c,arg,t,X,Y,S){const[mx,my,r,fl,ne]=String(arg).split('_').map(Number),n=ne*Math.PI/180,z=cosmodokuArtZ;c.fillStyle='#fffaf0';
  for(let i=0;i<80;i++){const q=1.5+z(i,1)*.78;if(q>1.93&&q<2.03)continue;const w=z(i,2)*6.283-t*.16/q**1.5,x=Math.cos(w)*q*r,y=Math.sin(w)*q*r*fl,u=x*Math.cos(n)-y*Math.sin(n),v=x*Math.sin(n)+y*Math.cos(n);
    if(Math.sin(w)<0&&(u*u+v*v<r*r||u>r*.8))continue;const a=Math.max(0,Math.sin(t*(1+z(i,3))+i*2))**4;if(a<.05)continue;
    c.globalAlpha=a;c.beginPath();c.arc(X(mx+u),Y(my+v),Math.max(.6,(1+z(i,4)*1.6)*S),0,7);c.fill()}
  c.globalAlpha=1}
const COSMODOKU_ART_FREI={meteor:(c,arg,t,X,Y,S)=>cosmodokuArtMeteor(c,t,X,Y,S),ringglanz:cosmodokuArtRingglanz};
for(const k of['staub','schnee','gluehen','funken'])COSMODOKU_ART_FREI[k]=(c,arg,t,X,Y,S)=>cosmodokuArtTeilchen(c,k,arg,t,X,Y,S);
/* Meteor über dem Marshimmel: Nur wo es Luft gibt, glüht ein Meteor auf. */
function cosmodokuArtMeteor(c,t,X,Y,S){const k=t%7.3;if(k>1.1)return;const seed=Math.floor(t/7.3),x0=200+(seed*397)%800,y0=40+(seed*211)%160,l=Math.min(1,k/.5)*170,f=1-Math.max(0,(k-.7)/.4);
  const x1=x0+l*.88,y1=y0+l*.47,g=c.createLinearGradient(X(x0),Y(y0),X(x1),Y(y1));g.addColorStop(0,'rgba(255,240,200,0)');g.addColorStop(1,'rgba(255,248,230,'+f+')');
  c.strokeStyle=g;c.lineWidth=2.4*S;c.lineCap='round';c.beginPath();c.moveTo(X(x0),Y(y0));c.lineTo(X(x1),Y(y1));c.stroke()}
/* Spielt die Szene id in cv ab, solange alive() wahr ist.
   o.fx/o.fy: welcher Teil sichtbar bleibt, wenn das Format abweicht (0..1). o.cam: Kamerafahrt mit Zoom und Parallaxe. o.drag: Ziehen schiebt die Kamera.
   o.over(c,X,Y,S,t): zeichnet nach den Ebenen darüber, X/Y rechnen Einheiten der Szene in Bildpunkte um. */
/* Gerasterte Ebenen der letzten Bilder. Wer ein Blatt wieder öffnet, wartet nicht noch einmal. Mehr als drei bleiben nicht liegen,
   weil Telefone nur begrenzt Speicher für Leinwände haben. */
const cosmodokuArtCache=new Map();
async function cosmodokuArtRaster(id,k){const key=id+'|'+k.toFixed(3),da=cosmodokuArtCache.get(key);if(da){cosmodokuArtCache.delete(key);cosmodokuArtCache.set(key,da);return da}
  const R=(async()=>{const L=await cosmodokuArtLoad(id),aus=[];let t=performance.now();
    for(const {tag,box,im,dep,arg} of L){const p=String(arg||'').split('_').map(Number),v=tag==='flamme'||tag==='glut'||tag==='leine'?1:0,r={tag,x:box[0],y:box[1],bw:box[2],bh:box[3],dep:dep/100,arg,px:p[v],py:p[v+1]};
      /* Weiche ferne Flächen und die drehenden Spiralarme brauchen keine volle Schärfe */
      if(im){const f=k*(tag==='strudel'?.7:tag==='static'&&dep<=12?.75:1),cnv=document.createElement('canvas');cnv.width=Math.ceil(r.bw*f);cnv.height=Math.ceil(r.bh*f);cnv.getContext('2d').drawImage(im,0,0,cnv.width,cnv.height);r.o=cnv}
      aus.push(r);
      /* Zwischendurch Luft lassen, damit Tippen und Blättern nicht stocken */
      if(performance.now()-t>12){await new Promise(ok=>setTimeout(ok,0));t=performance.now()}}
    return aus})();
  cosmodokuArtCache.set(key,R);while(cosmodokuArtCache.size>3)cosmodokuArtCache.delete(cosmodokuArtCache.keys().next().value);
  return R}
/* Wie schwer tut sich das Gerät? 0 volle Schärfe mit 30 Bildern je Sekunde, 1 einfache Auflösung, 2 dazu nur 12 Bilder, 3 das Bild ruht.
   Gilt für alle Szenen, bis die App neu startet. Kommen Bilder wiederholt deutlich zu spät, geht es eine Stufe weiter. */
let cosmodokuArtStufe=0,cosmodokuArtGemessen=false
const COSMODOKU_ART_TAKT=[31,31,80,80]
function cosmodokuArtPlay(cv,id,alive,o={}){const A=COSMODOKU_ART[id];if(!A)return false;const c0=cv.getContext('2d');if(c0)c0.clearRect(0,0,cv.width,cv.height);
  const fy=o.fy==null?.5:o.fy,cam=!!o.cam&&!reduce,cw=cv.clientWidth||cv.width,ch=cv.clientHeight||cv.height,dicht=()=>cosmodokuArtStufe?1:Math.min(2,devicePixelRatio||1),Z=cam?1.12:1,s=Math.max(cw/A.w,ch/A.h);
  let d=dicht();cosmodokuArtRaster(id,s*Z*d).then(R=>{if(!alive())return;
    cv.width=Math.round(cw*d);cv.height=Math.round(ch*d);const c=cv.getContext('2d');
    /* Kamera: phi läuft gleichmäßig, die Lage pendelt weich zwischen links und rechts. Wer zieht, schiebt die Kamera selbst. */
    let bild=0,phi=Math.acos(1-2*(o.fx==null?.5:o.fx)),held=null,last=-1e9,prev=performance.now(),sicht=true;const t0=prev,pan=()=>.5-.5*Math.cos(phi);
    if(cam&&o.drag){cv.style.touchAction='pan-y';cv.onpointerdown=e=>{held={x:e.clientX,p:pan(),id:e.pointerId};cv.dataset.moved=''};
      cv.onpointermove=e=>{if(!held||held.id!==e.pointerId)return;if(Math.abs(e.clientX-held.x)>6)cv.dataset.moved='1';const span=Math.max(1,A.w*s*Z-cw),p=Math.min(.999,Math.max(.001,held.p-(e.clientX-held.x)/span));phi=Math.acos(1-2*p)*(Math.sin(phi)<0?-1:1)};
      cv.onpointerup=cv.onpointercancel=()=>{held=null}}
    /* Aus dem Bild gescrollt wird nicht gezeichnet */
    const io=!reduce&&typeof IntersectionObserver==='function'?new IntersectionObserver(e=>{sicht=e[e.length-1].isIntersecting}):null;if(io)io.observe(cv);
    const lage=(r,S,P)=>{const fx=cam?Math.min(1,Math.max(0,.5+(P-.5)*Math.min(1,r.dep))):(o.fx==null?.5:o.fx);return[(cw-A.w*S)*fx-(cam?(P-.5)*Math.max(0,r.dep-1)*(A.w*S-cw):0),(ch-A.h*S)*fy]};
    /* Eine Ebene zeichnen, m: Rand außerhalb des Bildes, der mitgezeichnet wird */
    const male=(c,r,t,S,P,m)=>{const[ox,oy]=lage(r,S,P),frei=COSMODOKU_ART_FREI[r.tag];if(frei){if(!reduce)frei(c,r.arg,t,x=>ox+x*S,y=>oy+y*S,S);return}
      if(!r.o)return;const mv=reduce?{}:cosmodokuArtMove(r.tag,t,r.arg),a=mv.a==null?1:Math.max(0,Math.min(1,mv.a)),dx=(mv.dx||0)*S,dy=(mv.dy||0)*S,x=ox+r.x*S,y=oy+r.y*S,w=r.bw*S,h=r.bh*S;
      if(a<.01)return;c.globalAlpha=a;
      if(!mv.sc&&!mv.rot&&!mv.schub&&!mv.zug){const X=x+dx,Y=y+dy;if(X<cw+m&&Y<ch+m&&X+w>-m&&Y+h>-m)c.drawImage(r.o,X,Y,w,h);return}
      /* Alles, was dreht, neigt oder skaliert, tut das um den Punkt px,py */
      const qx=ox+(r.px||0)*S,qy=oy+(r.py||0)*S,g=Math.PI/180;c.save();c.translate(qx+dx,qy+dy);if(mv.sc)c.scale(mv.sc,mv.sc);
      if(mv.flach){c.rotate(mv.flach[0]*g);c.scale(1,mv.flach[1]);c.rotate(mv.rot*g);c.scale(1,1/mv.flach[1]);c.rotate(-mv.flach[0]*g)}
      else if(mv.rot)c.rotate(mv.rot*g);
      if(mv.schub)c.transform(1,0,-mv.schub,1,0,0);
      if(mv.zug){c.rotate(mv.zug[0]*g);c.scale(mv.zug[1],mv.zug[2]);c.rotate(-mv.zug[0]*g)}
      c.translate(-qx,-qy);c.drawImage(r.o,x,y,w,h);c.restore()};
    /* Himmel, Sterne und Galaxie ganz hinten ändern sich langsam. Sie kommen gemeinsam in einen Puffer, der nur jedes sechste Mal neu entsteht
       und dazwischen mit der Kamera verschoben wird. */
    const M=12;let nf=0,fern=null,f0=null,lahm=0,mittel=31,gezeigt=0;while(nf<R.length&&R[nf].dep<=.2&&!COSMODOKU_ART_FREI[R[nf].tag])nf++;
    if(nf>2&&!reduce){fern=document.createElement('canvas');fern.width=Math.ceil((cw+2*M)*d);fern.height=Math.ceil((ch+2*M)*d)}
    /* Ein Stau in der Grafik ist an den Bildabständen nicht zu sehen. Deshalb einmal je Start ein ganzes Bild auf eine eigene Fläche zeichnen und warten,
       bis es wirklich fertig ist. Das erste Mal räumt nur den Stau ab, das zweite zählt. */
    const messen=(t,S,P)=>{cosmodokuArtGemessen=true;const q=document.createElement('canvas');q.width=cv.width;q.height=cv.height;const b=q.getContext('2d');let ms=0;
      for(let n=0;n<2;n++){const ab=performance.now();b.setTransform(d,0,0,d,0,0);for(const r of R)male(b,r,t,S,P,0);b.getImageData(0,0,1,1);ms=performance.now()-ab;if(ms>400)break}
      q.width=q.height=0;if(ms<=24)return;const einfach=ms/(d*d);stufe(Math.max(cosmodokuArtStufe,einfach<=24?1:einfach<=70?2:3))};
    const stufe=n=>{cosmodokuArtStufe=n;mittel=COSMODOKU_ART_TAKT[n];lahm=0;const neu=dicht();if(neu===d)return;
      d=neu;cv.width=Math.round(cw*d);cv.height=Math.round(ch*d);if(fern){fern.width=Math.ceil((cw+2*M)*d);fern.height=Math.ceil((ch+2*M)*d);bild=0}};
    /* 30 Bilder je Sekunde reichen für langsame Bewegung und schonen den Akku */
    (function f(now){if(!alive()){if(io)io.disconnect();return}if(now-last<COSMODOKU_ART_TAKT[cosmodokuArtStufe]||!sicht){if(!sicht)prev=now;requestAnimationFrame(f);return}
      const luecke=now-last;last=now;
      /* Gleitendes Mittel der Abstände, weil jedes sechste Bild mehr Arbeit macht als die anderen */
      if(luecke<4000){mittel+=(luecke-mittel)*.08;lahm++;
        if(lahm>18&&mittel>COSMODOKU_ART_TAKT[cosmodokuArtStufe]*1.55&&!reduce&&cosmodokuArtStufe<3)stufe(cosmodokuArtStufe+1)}
      const t=(now-t0)/1000,dt=Math.min(.1,(now-prev)/1000);prev=now;
      if(cam&&!held)phi+=dt*Math.PI*2/34;const z=cam?1+(Z-1)*(.5-.5*Math.cos(t*.16)):1,S=s*z,P=pan();
      if(!reduce&&!cosmodokuArtGemessen&&++gezeigt===5)messen(t,S,P);
      c.setTransform(d,0,0,d,0,0);let i=0;
      if(fern){const r=R[0],[ox,oy]=lage(r,S,P);
        if(bild++%6===0){const b=fern.getContext('2d');b.setTransform(d,0,0,d,M*d,M*d);for(let k=0;k<nf;k++)male(b,R[k],t,S,P,M);b.globalAlpha=1;f0=[ox,oy,S]}
        const k=S/f0[2];c.drawImage(fern,ox-(f0[0]+M)*k,oy-(f0[1]+M)*k,(cw+2*M)*k,(ch+2*M)*k);i=nf}
      else c.clearRect(0,0,cw,ch);
      for(;i<R.length;i++)male(c,R[i],t,S,P,0);
      c.globalAlpha=1;if(o.over){const ox=(cw-A.w*S)*(o.fx==null?.5:o.fx),oy=(ch-A.h*S)*fy;o.over(c,x=>ox+x*S,y=>oy+y*S,S,reduce?0:t)}
      if(!reduce&&(cosmodokuArtStufe<3||held))requestAnimationFrame(f)})(t0)});
  return true}
/* Ortsblatt: Illustration mit Kamerafahrt */
function cosmodokuSceneArt(cv,id){const a=COSMODOKU_ART_OF[id];if(!a||!COSMODOKU_ART[a])return;cv.classList.add('cosmodokuArt');
  cosmodokuArtPlay(cv,a,()=>cv.isConnected,{fx:.15,fy:.55,cam:true,drag:true})}
/* Ganzes Bild als ein SVG, ohne Bewegung, alle Ebenen übereinander (für das Buch, scharf in jeder Druckgröße). vb wählt einen Ausschnitt. */
function cosmodokuArtSvg(id,vb){const A=COSMODOKU_ART[id];if(!A)return'';
  const body=A.layers.filter(l=>l[2]).map(([,b,svg])=>`<svg x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" viewBox="${b.join(' ')}">${svg.slice(svg.indexOf('>')+1,svg.lastIndexOf('</svg>'))}</svg>`).join('');
  return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb||'0 0 '+A.w+' '+A.h}" preserveAspectRatio="xMidYMid slice">${body}</svg>`}
const cosmodokuArtUrl=(id,vb)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(cosmodokuArtSvg(id,vb));
