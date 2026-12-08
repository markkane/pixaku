/* ================= Cosmodoku: Ansichten der Orte als Pixel-Art =================
   Jeder Ort bekommt eine kleine Szene (120 × 56 Pixel), die im Ortsblatt über den Aufträgen steht.
   Gemalt wird in ein ImageData, danach scharf hochskaliert. Kleine Figuren in den Farben der Crew beleben die Basis. */
function cosmodokuScene(cv,id){const W=120,H=56;cv.width=W;cv.height=H;const c=cv.getContext('2d'),img=c.createImageData(W,H),D=img.data,rng=mulberry32(hashStr('scene'+id)),
    hx=s=>[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)],mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  const put=(x,y,col,a)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*4,[r,g,b]=typeof col==='string'?hx(col):col,k=a==null?1:a;D[i]=D[i]*(1-k)+r*k;D[i+1]=D[i+1]*(1-k)+g*k;D[i+2]=D[i+2]*(1-k)+b*k;D[i+3]=255};
  const rect=(x,y,w,h,col,a)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)put(x+i,y+j,col,a)};
  const sky=(top,bot)=>{const a=hx(top),b=hx(bot);for(let y=0;y<H;y++){const col=mix(a,b,y/H);for(let x=0;x<W;x++)put(x,y,col.map(v=>v+(((x+y)&1)?2:0)))}};
  const stars=(n,maxY)=>{for(let i=0;i<n;i++){const b=rng();put(rng()*W,rng()*maxY,b>.85?'#fff3c8':'#c9d4ff',b>.5?1:.55)}};
  const ball=(cx,cy,r,lite,mid,dark,deco)=>{for(let y=Math.floor(cy-r-1);y<=cy+r+1;y++)for(let x=Math.floor(cx-r-1);x<=cx+r+1;x++){const dx=(x+.5-cx)/r,dy=(y+.5-cy)/r,d=dx*dx+dy*dy;if(d>1)continue;
      const l=-dx*.6-dy*.6+Math.sqrt(1-d)*.6;put(x,y,deco&&deco(dx,dy)||(l>.5?lite:l>.05?mid:dark))}};
  const ground=(y0,amp,f,lite,dark)=>{for(let x=0;x<W;x++){const top=Math.round(y0+Math.sin(x*f)*amp+Math.sin(x*f*2.7+1)*amp*.4);for(let y=top;y<H;y++)put(x,y,y===top?lite:(((x*7+y*3)%11)===0?lite:dark))}};
  const dome=(cx,by,r,glass,frame)=>{for(let y=by-r;y<=by;y++)for(let x=cx-r;x<=cx+r;x++){const d=Math.hypot(x-cx,(y-by)*1.15);if(d<=r)put(x,y,d>r-1?frame:glass,d>r-1?1:.75)}};
  const hab=(x,y,w,h,body,win)=>{rect(x,y,w,h,body);rect(x,y,w,1,'#ffffff',.35);rect(x,y+h-1,w,1,'#000000',.25);for(let i=x+2;i<x+w-2;i+=4)put(i,y+Math.floor(h/2),win)};
  const mast=(x,y,h,col)=>{for(let j=0;j<h;j++)put(x,y-j,col);put(x-1,y-h,col);put(x+1,y-h,col);put(x,y-h-1,'#ff6b5c')};
  const crew=(x,y,cols)=>cols.forEach((col,i)=>{const px=x+i*5;put(px,y-3,'#f1d2b8');put(px,y-2,col);put(px-1,y-2,col);put(px+1,y-2,col);put(px,y-1,col);put(px-1,y,'#24304a');put(px+1,y,'#24304a')});
  const C=COSMODOKU_CREW.map(x=>x.col);
  if(id==='mars'){sky('#e9a27a','#f6d4b0');ball(98,10,4,'#fff6e0','#f3dfb8','#e2c69a');ground(40,2,.08,'#e07a4f','#b5532f');
    for(let i=0;i<40;i++)put(rng()*W,30+rng()*10,'#f6c9a8',.5);dome(30,41,10,'#9fe0b0','#e9f4ee');for(let i=0;i<6;i++)put(25+i*2,38-(i%2),'#3f9a52');
    hab(42,34,22,7,'#eef1f6','#ffc857');hab(64,36,10,5,'#d6dbe6','#5cc8ff');mast(78,35,10,'#c9ced9');rect(88,38,9,3,'#c9ced9');put(89,41,'#24304a');put(95,41,'#24304a');crew(48,47,C.slice(0,4))}
  else if(id==='mond'){sky('#05060f','#141a33');stars(70,40);ball(96,12,7,'#8fd0ff','#3b82c8','#1d3f78',(dx,dy)=>Math.sin(dx*7+1)*Math.cos(dy*6)>.55?'#5fbf6a':null);
    ground(38,1.5,.05,'#c9cad3','#8d8f99');for(const[cx,cy,r]of[[14,46,5],[104,50,4],[60,52,3]])for(let a=0;a<30;a++){const t=a/30*Math.PI*2;put(cx+Math.cos(t)*r,cy+Math.sin(t)*r*.4,'#6c6f7c')}
    for(let x=0;x<28;x++)for(let y=30+Math.round(Math.abs(x-14)*.4);y<40;y++)put(x+86,y,'#5a5c66');hab(34,31,26,7,'#eef1f6','#ffc857');dome(46,31,6,'#b9d6ff','#eef1f6');mast(66,37,12,'#c9ced9');crew(36,46,C.slice(4,8))}
  else if(id==='orbit'){sky('#03040c','#0b1230');stars(60,30);for(let x=0;x<W;x++){const top=Math.round(40+((x-60)/60)**2*10);for(let y=top;y<H;y++){const n=Math.sin(x*.3+y*.5)*Math.cos(x*.1-y*.4);put(x,y,y===top?'#bfe6ff':n>.55?'#5fbf6a':n>.3?'#3f9a52':'#2b6fc0')}}
    rect(20,18,80,1,'#c9ced9');for(const x of[22,36,84,98])rect(x-5,10,10,17,'#3a5fb8');for(const x of[22,36,84,98])for(let j=10;j<27;j+=3)rect(x-5,j,10,1,'#7fa8ff',.6);
    hab(48,12,24,6,'#eef1f6','#ffc857');hab(48,20,24,6,'#d6dbe6','#5cc8ff');rect(59,18,2,2,'#c9ced9');crew(52,11,[C[8],C[9]]);crew(54,19,[C[10],C[11]])}
  else if(id==='guertel'){sky('#06070f','#16121f');stars(60,H);ball(84,30,16,'#b8a184','#8f7a62','#5b4c3d',(dx,dy)=>((dx+.2)**2+(dy+.3)**2<.04||(dx-.4)**2+(dy-.2)**2<.03)?'#4c3f33':null);
    for(const[x,y,r]of[[14,12,4],[30,44,3],[58,8,2.5],[110,48,3],[6,40,2]])ball(x,y,r,'#a08a72','#6f604f','#463b30');hab(44,24,26,7,'#eef1f6','#ffc857');rect(70,27,6,1,'#c9ced9');rect(66,22,3,12,'#e2733a');
    for(let i=0;i<8;i++)put(69+rng()*4,29+rng()*4,'#ffd45e');crew(48,38,[C[12],C[13]])}
  else if(id==='europa'){sky('#04050d','#15182c');stars(50,30);ball(84,4,26,'#f4d9b0','#d6a678','#8f5f3c',(dx,dy)=>{const b=Math.sin(dy*9+dx*.6);return(dx+.3)**2/.03+(dy-.45)**2/.012<1?'#c8603a':b>.6?'#e9c49a':b<-.7?'#b98460':null});
    ground(40,1,.04,'#eef6ff','#bcd6ee');for(let i=0;i<5;i++){let x=rng()*W,y=44+rng()*10;for(let k=0;k<14;k++){put(x,y,'#8fb4d8');x+=1;y+=rng()<.5?0:(rng()<.5?1:-1)}}
    for(let j=0;j<18;j++)put(26+Math.sin(j*.7),38-j,'#e9f6ff',.8-j*.03);hab(46,33,22,7,'#eef1f6','#ffc857');mast(72,40,14,'#c9ced9');rect(30,38,3,4,'#c9ced9');crew(50,47,[C[14],C[2],C[6]])}
  else{sky('#05050c','#1a1624');stars(70,H);ball(30,24,13,'#f6e2a8','#d9b56a','#8e6c32',(dx,dy)=>Math.sin(dy*8)>.75?'#c79a52':null);
    for(let a=0;a<240;a++){const t=a/240*Math.PI*2;for(const k of[0,2,4])put(30+Math.cos(t)*(30-k),24+Math.sin(t)*(7-k*.25)-Math.cos(t)*2,'#e8d6a6',Math.sin(t)>0||Math.hypot(Math.cos(t)*(30-k),Math.sin(t)*7)>13?.9:0)}
    for(let a=0;a<90;a++){const t=a/90*Math.PI*2;put(88+Math.cos(t)*16,34+Math.sin(t)*16,'#eef1f6');put(88+Math.cos(t)*15,34+Math.sin(t)*15,'#d6dbe6');if(a%6===0)put(88+Math.cos(t)*15.5,34+Math.sin(t)*15.5,'#ffc857')}
    for(let k=-14;k<=14;k++){put(88+k,34,'#c9ced9');put(88,34+k,'#c9ced9')}ball(88,34,3,'#eef1f6','#c9ced9','#8d929e');crew(76,54,C.slice(0,6))}
  c.putImageData(img,0,0)}

/* ================= Cosmodoku: Illustrationen im Vektorstil =================
   COSMODOKU_ART (js/art.js, erzeugt aus art/illustrationen.vex) liefert jede Szene in Ebenen. Jede Ebene wird einmal
   in der passenden Größe gerastert und danach nur noch verschoben oder ein- und ausgeblendet. Das hält das Zeichnen billig. */
const COSMODOKU_ART_OF={mars:'mars',mond:'mond',orbit:'orbit',guertel:'guertel',europa:'europa',saturn:'saturn'};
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
   o.fx/o.fy: welcher Teil sichtbar bleibt, wenn das Format abweicht (0..1). o.cam: Kamerafahrt mit Zoom und Parallaxe. o.drag: Ziehen schiebt die Kamera. */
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
      c.globalAlpha=1;if(!reduce)requestAnimationFrame(f)})(t0)});
  return true}
/* Ortsblatt: Illustration mit Kamerafahrt, wo es eine gibt, sonst die Pixel-Szene */
function cosmodokuSceneArt(cv,id){const a=COSMODOKU_ART_OF[id];if(!a||!COSMODOKU_ART[a])return cosmodokuScene(cv,id);cv.classList.add('cosmodokuArt');
  cosmodokuArtPlay(cv,a,()=>cv.isConnected,{fx:.15,fy:.55,cam:true,drag:true})}
