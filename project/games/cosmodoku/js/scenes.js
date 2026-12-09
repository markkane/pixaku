/* ================= Cosmodoku: Illustrationen im Vektorstil =================
   COSMODOKU_ART (js/art.js, erzeugt aus art/illustrationen.vex) liefert jede Szene in Ebenen. Jede Ebene wird einmal
   in der passenden Größe gerastert und danach nur noch verschoben oder ein- und ausgeblendet. Das hält das Zeichnen billig. */
const COSMODOKU_ART_OF={mars:'mars',mond:'mond',orbit:'orbit',guertel:'guertel',europa:'europa',saturn:'saturn',rueckreise:'rueckreise'};
const cosmodokuArtImgs={};
/* Ebene: [Art, Ausschnitt [x,y,b,h] in Einheiten der Szene, SVG, Tiefe in Prozent, Wert]. Tiefe 100 bewegt sich mit der Kamera, kleinere Werte liegen weiter hinten, größere davor. */
function cosmodokuArtLoad(id){return cosmodokuArtImgs[id]||(cosmodokuArtImgs[id]=Promise.all(COSMODOKU_ART[id].layers.map(([tag,box,svg,dep,arg])=>new Promise(ok=>{
  if(!svg)return ok({tag,box,im:null,dep,arg});const im=new Image();im.onload=()=>ok({tag,box,im,dep,arg});im.onerror=()=>ok(null);im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)}))).then(L=>L.filter(Boolean)))}
/* Bewegung je Art der Ebene, t in Sekunden. dx/dy in Einheiten der Szene, sc skaliert um den Punkt arg ("x_y"). */
function cosmodokuArtMove(tag,t,arg){const s=Math.sin,n=parseFloat(arg)||0;
  if(tag==='tw1')return{a:.55+.45*s(t*1.1)};
  if(tag==='tw2')return{a:.55-.45*s(t*1.1+.6)};
  if(tag==='drift')return{dx:(n||14)*s(t*.12),dy:2*s(t*.21)};
  if(tag==='blink')return{a:.2+.8*Math.max(0,s(t*2.4+n))**6};
  if(tag==='pulse')return{a:.55+.45*s(t*.8+n)};
  if(tag==='bob')return{dx:3*s(t*.35+n),dy:5*s(t*.5+n)};
  if(tag==='hop')return{dy:-(n||7)*Math.abs(s(t*(1.3+n*.07)+n))};
  if(tag==='roll')return{dx:26*s(t*.25+n),dy:.8*Math.abs(s(t*7))};
  if(tag==='fly'){const w=(n||-28)*Math.PI/180,k=14*s(t*.45);return{dx:k*Math.cos(w),dy:k*Math.sin(w),a:.9+.1*s(t*9)}}
  if(tag==='puff'){const k=(t*.35)%1;return{sc:.75+.45*k,a:Math.min(1,k*4)*(1-k)**.6*1.4}}
  return{}}
/* Meteor über dem Marshimmel: Nur wo es Luft gibt, glüht ein Meteor auf. */
function cosmodokuArtMeteor(c,t,X,Y,S){const k=t%7.3;if(k>1.1)return;const seed=Math.floor(t/7.3),x0=200+(seed*397)%800,y0=40+(seed*211)%160,l=Math.min(1,k/.5)*170,f=1-Math.max(0,(k-.7)/.4);
  const x1=x0+l*.88,y1=y0+l*.47,g=c.createLinearGradient(X(x0),Y(y0),X(x1),Y(y1));g.addColorStop(0,'rgba(255,240,200,0)');g.addColorStop(1,'rgba(255,248,230,'+f+')');
  c.strokeStyle=g;c.lineWidth=2.4*S;c.lineCap='round';c.beginPath();c.moveTo(X(x0),Y(y0));c.lineTo(X(x1),Y(y1));c.stroke()}
/* Spielt die Szene id in cv ab, solange alive() wahr ist.
   o.fx/o.fy: welcher Teil sichtbar bleibt, wenn das Format abweicht (0..1). o.cam: Kamerafahrt mit Zoom und Parallaxe. o.drag: Ziehen schiebt die Kamera.
   o.over(c,X,Y,S,t): zeichnet nach den Ebenen darüber, X/Y rechnen Einheiten der Szene in Bildpunkte um. */
function cosmodokuArtPlay(cv,id,alive,o={}){const A=COSMODOKU_ART[id];if(!A)return false;const c0=cv.getContext('2d');if(c0)c0.clearRect(0,0,cv.width,cv.height);
  const fy=o.fy==null?.5:o.fy,cam=!!o.cam&&!reduce;
  cosmodokuArtLoad(id).then(L=>{if(!alive())return;const cw=cv.clientWidth||cv.width,ch=cv.clientHeight||cv.height,d=Math.min(cam?2:2.5,devicePixelRatio||1),Z=cam?1.12:1;
    cv.width=Math.round(cw*d);cv.height=Math.round(ch*d);const c=cv.getContext('2d'),s=Math.max(cw/A.w,ch/A.h);
    const R=L.map(({tag,box,im,dep,arg})=>{const p=String(arg||'').split('_').map(Number),r={tag,x:box[0],y:box[1],bw:box[2],bh:box[3],dep:dep/100,arg,px:p[0],py:p[1]};
      if(im){const cnv=document.createElement('canvas');cnv.width=Math.ceil(r.bw*s*Z*d);cnv.height=Math.ceil(r.bh*s*Z*d);cnv.getContext('2d').drawImage(im,0,0,cnv.width,cnv.height);r.o=cnv}return r});
    /* Kamera: phi läuft gleichmäßig, die Lage pendelt weich zwischen links und rechts. Wer zieht, schiebt die Kamera selbst. */
    let phi=Math.acos(1-2*(o.fx==null?.5:o.fx)),held=null,last=-1e9,prev=performance.now();const t0=prev,pan=()=>.5-.5*Math.cos(phi);
    if(cam&&o.drag){cv.style.touchAction='pan-y';cv.onpointerdown=e=>{held={x:e.clientX,p:pan(),id:e.pointerId};cv.dataset.moved=''};
      cv.onpointermove=e=>{if(!held||held.id!==e.pointerId)return;if(Math.abs(e.clientX-held.x)>6)cv.dataset.moved='1';const span=Math.max(1,A.w*s*Z-cw),p=Math.min(.999,Math.max(.001,held.p-(e.clientX-held.x)/span));phi=Math.acos(1-2*p)*(Math.sin(phi)<0?-1:1)};
      cv.onpointerup=cv.onpointercancel=()=>{held=null}}
    /* 30 Bilder je Sekunde reichen für langsame Bewegung und schonen den Akku */
    (function f(now){if(!alive())return;if(now-last<31){requestAnimationFrame(f);return}last=now;const t=(now-t0)/1000,dt=Math.min(.1,(now-prev)/1000);prev=now;
      if(cam&&!held)phi+=dt*Math.PI*2/34;const z=cam?1+(Z-1)*(.5-.5*Math.cos(t*.16)):1,S=s*z,P=pan();
      c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,cw,ch);
      for(const r of R){const mv=reduce?{}:cosmodokuArtMove(r.tag,t,r.arg),fx=cam?Math.min(1,Math.max(0,.5+(P-.5)*Math.min(1,r.dep))):(o.fx==null?.5:o.fx),
          ox=(cw-A.w*S)*fx-(cam?(P-.5)*Math.max(0,r.dep-1)*(A.w*S-cw):0),oy=(ch-A.h*S)*fy;
        if(r.tag==='meteor'){if(!reduce)cosmodokuArtMeteor(c,t,x=>ox+x*S,y=>oy+y*S,S);continue}
        if(!r.o)continue;c.globalAlpha=mv.a==null?1:Math.max(0,Math.min(1,mv.a));const k=mv.sc||1,qx=ox+(r.px||0)*S,qy=oy+(r.py||0)*S,
          x=qx+((r.x+(mv.dx||0)-(r.px||0))*S)*k,y=qy+((r.y+(mv.dy||0)-(r.py||0))*S)*k;
        c.drawImage(r.o,x,y,r.bw*S*k,r.bh*S*k)}
      c.globalAlpha=1;if(o.over){const ox=(cw-A.w*S)*(o.fx==null?.5:o.fx),oy=(ch-A.h*S)*fy;o.over(c,x=>ox+x*S,y=>oy+y*S,S,reduce?0:t)}
      if(!reduce)requestAnimationFrame(f)})(t0)});
  return true}
/* Ortsblatt: Illustration mit Kamerafahrt */
function cosmodokuSceneArt(cv,id){const a=COSMODOKU_ART_OF[id];if(!a||!COSMODOKU_ART[a])return;cv.classList.add('cosmodokuArt');
  cosmodokuArtPlay(cv,a,()=>cv.isConnected,{fx:.15,fy:.55,cam:true,drag:true})}
/* Ganzes Bild als ein SVG, ohne Bewegung, alle Ebenen übereinander (für das Buch, scharf in jeder Druckgröße). vb wählt einen Ausschnitt. */
function cosmodokuArtSvg(id,vb){const A=COSMODOKU_ART[id];if(!A)return'';
  const body=A.layers.filter(l=>l[2]).map(([,b,svg])=>`<svg x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" viewBox="${b.join(' ')}">${svg.slice(svg.indexOf('>')+1,svg.lastIndexOf('</svg>'))}</svg>`).join('');
  return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb||'0 0 '+A.w+' '+A.h}" preserveAspectRatio="xMidYMid slice">${body}</svg>`}
const cosmodokuArtUrl=(id,vb)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(cosmodokuArtSvg(id,vb));
