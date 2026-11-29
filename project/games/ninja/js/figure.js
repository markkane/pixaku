/* ================= Ninja Gewinner 2033: die Figur und ihre Kleidung =================
   ninjaBody zeichnet aus Gelenkpunkten den Körper mit allem, was man im Editor und im Shop wählen kann. */
const NINJA_COLS=['#f4f7fb','#ff2a4a','#ff7a2a','#ffc857','#7dffb0','#2bd4a0','#58e6ff','#4e7bff','#b06bff','#ff6bd6','#8a5a3c','#1c1f2e'];
const NINJA_SKIN=['#f4f7fb','#ffe0c2','#e8b48a','#b97d55','#7a4a2c','#4a2c1a','#7dffb0','#58e6ff'];
const NINJA_PARTS={hair:[['kurz','Kurz'],['stachel','Stacheln'],['zopf','Zopf'],['iro','Iro'],['locken','Locken'],['lang','Lang'],['glatze','Glatze']],
  head:[['band','Stirnband'],['cap','Kappe'],['muetze','Mütze'],['krone','Krone'],['none','Nichts']],top:[['none','Nichts'],['shirt','T-Shirt'],['tank','Top'],['anzug','Anzug']],
  pants:[['none','Nichts'],['kurz','Kurz'],['lang','Lang']],shoes:[['none','Barfuß'],['sneaker','Turnschuh'],['stiefel','Stiefel'],['clown','Clownschuh']],extra:[['none','Nichts']]};
const NINJA_LOOK0={skin:'#f4f7fb',hair:'glatze',hairC:'#1c1f2e',head:'band',headC:'#ff2a4a',top:'none',topC:'#4e7bff',pants:'none',pantsC:'#1c1f2e',shoes:'none',shoesC:'#ff7a2a',extra:'none',extraC:'#ff2a4a'};
function ninjaLook(){return Object.assign({},NINJA_LOOK0,ninjaSave.get('look',{}))}
function ninjaBody(c,u,X,Y,J,t,speed,L){const{hip,sh,head,hl,hr,fl,fr}=J,P=p=>[X(p[0]),Y(p[1])],kn=(h,f,s)=>[(h[0]+f[0])/2+s*.16,(h[1]+f[1])/2+.06],
    seg=(pts,col,w)=>{c.strokeStyle=col;c.lineWidth=u*w;c.beginPath();pts.forEach((p,i)=>{const q=P(p);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.stroke()},
    mid=(a,b,k=.5)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k],dots=(a,b,cols,n)=>{for(let i=1;i<=n;i++){const q=P(mid(a,b,i/(n+1)));c.fillStyle=cols[i%cols.length];c.beginPath();c.arc(q[0]+(i%2?u*.04:-u*.04),q[1],u*.035,0,7);c.fill()}};
  c.lineCap='round';c.lineJoin='round';const kl=kn(hip,fl,1),kr=kn(hip,fr,1),el=kn(sh,hl,-.4),er=kn(sh,hr,-.4),suit=L.top==='anzug',back=Math.min(.5,speed*.05+.12),wv=Math.sin(t*9)*.07;
  const tor=[sh[0]-hip[0],sh[1]-hip[1]],tl=Math.hypot(tor[0],tor[1])||1,up=[tor[0]/tl,tor[1]/tl];
  /* Hinter dem Körper: Umhang und Schwert */
  if(L.extra==='cape'){const[a,b]=P(sh),fl2=Math.sin(t*7)*u*.12,bk=back*u;c.fillStyle=L.extraC;c.beginPath();c.moveTo(a-u*.12,b);c.quadraticCurveTo(a-u*.6-bk,b+u*.6+fl2,a-u*.95-bk*1.6,b+u*1.35+fl2);
    c.lineTo(a-u*.35-bk*.6,b+u*1.5+fl2*.5);c.quadraticCurveTo(a-u*.1,b+u*.7,a+u*.12,b);c.fill()}
  if(L.extra==='schwert'){const s0=[hip[0]-up[1]*.2-up[0]*.1,hip[1]+up[0]*.2-up[1]*.1],s1=[sh[0]-up[1]*.25+up[0]*.55,sh[1]+up[0]*.25+up[1]*.55];seg([s0,s1],'#d8e2ee',.07);seg([mid(s0,s1,.72),s1],'#3a2440',.1);seg([mid(s0,s1,.7),mid(s0,s1,.74)],'#ffc857',.2)}
  /* Beine */
  for(const[k,f]of[[kr,fr],[kl,fl]]){seg([hip,k,f],L.skin,.12);if(suit||L.pants==='lang')seg([hip,k,f],suit?L.topC:L.pantsC,.16);else if(L.pants==='kurz')seg([hip,k],L.pantsC,.18)}
  /* Oberkörper */
  seg([hip,sh],L.skin,.12);const full=['anzug','xmaspulli','gi'].includes(L.top);
  if(L.top!=='none'){seg([hip,sh],L.top==='gi'?'#f4f7fb':L.topC,L.top==='tank'?.2:.27);
    if(L.top==='gi'){seg([mid(hip,sh,.08),mid(hip,sh,.1)],L.topC,.32);const q=P(mid(hip,sh,.85));c.strokeStyle='#1c1f2e';c.lineWidth=u*.03;c.beginPath();c.moveTo(q[0]-u*.06,q[1]-u*.06);c.lineTo(q[0],q[1]+u*.02);c.lineTo(q[0]+u*.06,q[1]-u*.06);c.stroke()}
    if(L.top==='xmaspulli')dots(hip,sh,['#f4f7fb','#ff2a4a','#7dffb0'],4);if(L.top==='hawaii')dots(hip,sh,['#ffc857','#ff6bd6','#7dffb0','#f4f7fb'],5)}
  /* Arme */
  for(const[e,hd]of[[er,hr],[el,hl]]){seg([sh,e,hd],L.skin,.12);if(full)seg([sh,e,mid(e,hd,.85)],L.top==='gi'?'#f4f7fb':L.topC,.15);else if(L.top==='shirt'||L.top==='hawaii')seg([sh,mid(sh,e)],L.topC,.17)}
  /* Schuhe */
  for(const f of[fl,fr]){const[x,y]=P(f);if(L.shoes==='none')continue;
    if(L.shoes==='flossen'){c.fillStyle=L.shoesC;c.beginPath();c.moveTo(x-u*.05,y-u*.08);c.lineTo(x+u*.55,y-u*.02);c.lineTo(x+u*.6,y+u*.06);c.lineTo(x-u*.05,y+u*.05);c.fill();continue}
    if(L.shoes==='raketen'){const fz=.7+Math.random()*.5;c.fillStyle='#ffc857';c.beginPath();c.moveTo(x-u*.12,y);c.lineTo(x-u*.02-u*.35*fz,y+u*.08);c.lineTo(x-u*.12,y+u*.14);c.fill();c.fillStyle='#ff5a2a';c.beginPath();c.moveTo(x-u*.12,y+u*.03);c.lineTo(x-u*.1-u*.2*fz,y+u*.08);c.lineTo(x-u*.12,y+u*.11);c.fill()}
    if(L.shoes==='leucht'){c.save();c.shadowColor=`hsl(${(t*120)%360},100%,60%)`;c.shadowBlur=u*.5;c.fillStyle=`hsl(${(t*120)%360},100%,70%)`;c.beginPath();c.ellipse(x+u*.07,y-u*.04,u*.2,u*.09,0,0,7);c.fill();c.restore();continue}
    const w=L.shoes==='clown'?.34:.2,hh=L.shoes==='stiefel'?.28:.13;c.fillStyle=L.shoes==='raketen'?'#c9d3e0':L.shoesC;c.beginPath();c.ellipse(x+u*w*.35,y-u*hh*.3,u*w,u*hh*.6+(L.shoes==='stiefel'?u*.05:0),0,0,7);c.fill()}
  /* Kopf: Afro und Dutt liegen hinter dem Kopf */
  const[hx,hy]=P(head),r=u*.2;c.fillStyle=L.hairC;c.strokeStyle=L.hairC;
  if(L.hair==='afro'){c.beginPath();c.arc(hx-r*.25,hy-r*.35,r*1.75,0,7);c.fill()}
  if(L.hair==='dutt'){c.beginPath();c.arc(hx-r*.55,hy-r*1.15,r*.55,0,7);c.fill()}
  c.fillStyle=L.skin;c.beginPath();c.arc(hx,hy,r,0,7);c.fill();
  if(L.head==='maske'){c.fillStyle=L.headC;c.beginPath();c.arc(hx,hy,r*1.04,0,7);c.fill();c.fillStyle=L.skin;c.fillRect(hx-r*.15,hy-r*.28,r*1.05,r*.38);c.lineWidth=u*.06;c.strokeStyle=L.headC;c.beginPath();c.moveTo(hx-r*.9,hy-r*.1);c.quadraticCurveTo(hx-r*1.7-back*u*.5,hy+wv*u,hx-r*2.1-back*u,hy+r*.4);c.stroke()}
  c.fillStyle='#1c1f2e';c.beginPath();c.arc(hx+r*.45,hy-r*.05,r*.13,0,7);c.fill();
  c.fillStyle=L.hairC;c.strokeStyle=L.hairC;
  if(!['glatze','afro'].includes(L.hair)&&L.head!=='maske'){c.beginPath();c.arc(hx,hy,r*1.04,Math.PI*1.05,Math.PI*1.95);c.lineTo(hx-r*.9,hy-r*.25);c.fill()}
  if(L.hair==='stachel')for(let i=0;i<4;i++){const a=Math.PI*(1.15+i*.23);c.beginPath();c.moveTo(hx+Math.cos(a-.2)*r,hy+Math.sin(a-.2)*r);c.lineTo(hx+Math.cos(a)*r*1.9,hy+Math.sin(a)*r*1.9);c.lineTo(hx+Math.cos(a+.2)*r,hy+Math.sin(a+.2)*r);c.fill()}
  if(L.hair==='iro')for(let i=0;i<4;i++){const a=Math.PI*(1.25+i*.17);c.beginPath();c.moveTo(hx+Math.cos(a-.12)*r,hy+Math.sin(a-.12)*r);c.lineTo(hx+Math.cos(a)*r*1.75,hy+Math.sin(a)*r*1.75);c.lineTo(hx+Math.cos(a+.12)*r,hy+Math.sin(a+.12)*r);c.fill()}
  if(L.hair==='locken')for(let i=0;i<6;i++){const a=Math.PI*(1+i*.2);c.beginPath();c.arc(hx+Math.cos(a)*r*1.05,hy+Math.sin(a)*r*1.05,r*.42,0,7);c.fill()}
  if(L.hair==='zopf'){c.lineWidth=u*.1;c.beginPath();c.moveTo(hx-r*.8,hy-r*.4);c.quadraticCurveTo(hx-r*1.8-back*u*.5,hy-r*.2+wv*u,hx-r*2.2-back*u,hy+r*.6-wv*u);c.stroke()}
  if(L.hair==='lang'){c.beginPath();c.moveTo(hx-r*.2,hy-r);c.quadraticCurveTo(hx-r*1.6-back*u*.4,hy-r*.3,hx-r*1.4-back*u*.6,hy+r*2.2+wv*u);c.lineTo(hx-r*.7,hy+r*.6);c.fill()}
  if(L.hair==='flammen'){for(let i=0;i<5;i++){const a=Math.PI*(1.1+i*.2),fz=1.6+Math.sin(t*14+i*2)*.45,bx=hx+Math.cos(a)*r*.9,by=hy+Math.sin(a)*r*.9;
    for(const[col,s]of[['#ff5a2a',1],['#ffc857',.6]]){c.fillStyle=col;c.beginPath();c.moveTo(bx-r*.28*s,by);c.quadraticCurveTo(bx-r*.2-back*u*.3,by-r*fz*s,bx-r*.35-back*u*.5,by-r*(fz+.5)*s);c.quadraticCurveTo(bx+r*.1,by-r*fz*.6*s,bx+r*.28*s,by);c.fill()}}}
  /* Kopfbedeckung */
  c.fillStyle=L.headC;c.strokeStyle=L.headC;const H=L.head;
  if(H==='band'){c.lineWidth=u*.08;c.beginPath();c.arc(hx,hy,r,-2.6,-.5);c.stroke();c.beginPath();c.moveTo(X(head[0]-.17),Y(head[1]+.1));c.quadraticCurveTo(X(head[0]-.3-back*.5),Y(head[1]+.16+wv),X(head[0]-.42-back),Y(head[1]+.02-wv));c.stroke()}
  else if(H==='cap'){c.beginPath();c.arc(hx,hy-r*.1,r*1.08,Math.PI,0);c.fill();c.fillRect(hx,hy-r*.25,r*1.7,r*.32)}
  else if(H==='muetze'){c.beginPath();c.arc(hx,hy-r*.05,r*1.1,Math.PI,0);c.fill();c.fillRect(hx-r*1.15,hy-r*.25,r*2.3,r*.35);c.fillStyle='#f4f7fb';c.beginPath();c.arc(hx-r*.2,hy-r*1.35,r*.38,0,7);c.fill()}
  else if(H==='krone'){c.fillStyle='#ffc857';c.beginPath();c.moveTo(hx-r*.9,hy-r*.6);for(let i=0;i<=4;i++)c.lineTo(hx-r*.9+i*r*.45,hy-r*(i%2?1.0:1.7));c.lineTo(hx+r*.9,hy-r*.6);c.fill()}
  else if(H==='xmas'){const sw=Math.sin(t*6)*r*.25;c.fillStyle='#e0202e';c.beginPath();c.moveTo(hx-r*1.05,hy-r*.45);c.quadraticCurveTo(hx-r*.2,hy-r*2.3,hx-r*1.7-back*u*.6,hy-r*1.6+sw);c.quadraticCurveTo(hx+r*.2,hy-r*1.4,hx+r*1.05,hy-r*.45);c.fill();
    c.fillStyle='#f4f7fb';c.fillRect(hx-r*1.15,hy-r*.75,r*2.3,r*.42);c.beginPath();c.arc(hx-r*1.7-back*u*.6,hy-r*1.6+sw,r*.35,0,7);c.fill()}
  else if(H==='geweih'){c.strokeStyle='#8a5a3c';c.lineWidth=u*.06;for(const s of[-1,1]){const bx=hx+s*r*.45,by=hy-r*.85;c.beginPath();c.moveTo(bx,by);c.lineTo(bx+s*r*.5,by-r*1.3);c.moveTo(bx+s*r*.2,by-r*.55);c.lineTo(bx+s*r*.85,by-r*.8);c.moveTo(bx+s*r*.38,by-r*1);c.lineTo(bx-s*r*.05,by-r*1.55);c.stroke()}
    c.fillStyle='#ff2a2a';c.beginPath();c.arc(hx+r*1.05,hy+r*.12,r*.2,0,7);c.fill()}
  else if(H==='cowboy'){c.fillStyle='#8a5a3c';c.beginPath();c.ellipse(hx,hy-r*.55,r*1.9,r*.32,0,0,7);c.fill();c.beginPath();c.moveTo(hx-r*.85,hy-r*.6);c.lineTo(hx-r*.7,hy-r*1.65);c.quadraticCurveTo(hx,hy-r*1.35,hx+r*.7,hy-r*1.65);c.lineTo(hx+r*.85,hy-r*.6);c.fill();c.fillStyle=L.headC;c.fillRect(hx-r*.85,hy-r*.95,r*1.7,r*.2)}
  else if(H==='zylinder'){c.fillStyle='#1c1f2e';c.fillRect(hx-r*1.4,hy-r*.85,r*2.8,r*.3);c.fillRect(hx-r*.85,hy-r*2.5,r*1.7,r*1.7);c.fillStyle=L.headC;c.fillRect(hx-r*.85,hy-r*1.15,r*1.7,r*.3)}
  else if(H==='pirat'){c.beginPath();c.arc(hx,hy-r*.05,r*1.08,Math.PI*1.02,Math.PI*1.98);c.fill();c.beginPath();c.moveTo(hx-r*.95,hy-r*.3);c.lineTo(hx-r*1.7-back*u*.5,hy+r*.1+wv*u);c.lineTo(hx-r*1.4-back*u*.4,hy+r*.5+wv*u);c.fill();
    c.fillStyle='#f4f7fb';for(let i=0;i<3;i++){c.beginPath();c.arc(hx-r*.4+i*r*.45,hy-r*.6,r*.1,0,7);c.fill()}c.fillStyle='#1c1f2e';c.beginPath();c.arc(hx+r*.45,hy-r*.05,r*.24,0,7);c.fill()}
  else if(H==='wikinger'){c.fillStyle='#8a94a4';c.beginPath();c.arc(hx,hy-r*.1,r*1.12,Math.PI,0);c.fill();c.fillStyle='#f4f7fb';for(const s of[-1,1]){c.beginPath();c.moveTo(hx+s*r*.9,hy-r*.45);c.quadraticCurveTo(hx+s*r*1.9,hy-r*.8,hx+s*r*1.7,hy-r*2);c.quadraticCurveTo(hx+s*r*1.5,hy-r*1.05,hx+s*r*.75,hy-r*.85);c.fill()}
    c.fillStyle=L.headC;c.fillRect(hx-r*1.12,hy-r*.3,r*2.24,r*.22)}
  else if(H==='halo'){c.save();c.shadowColor='#ffe08a';c.shadowBlur=u*.4;c.strokeStyle='#ffd34d';c.lineWidth=u*.06;c.beginPath();c.ellipse(hx,hy-r*1.75+Math.sin(t*3)*r*.12,r*.95,r*.3,0,0,7);c.stroke();c.restore()}
  else if(H==='party'){const tilt=-.25;c.save();c.translate(hx,hy-r*.8);c.rotate(tilt);c.fillStyle=L.headC;c.beginPath();c.moveTo(-r*.8,0);c.lineTo(0,-r*2.1);c.lineTo(r*.8,0);c.fill();c.strokeStyle='#f4f7fb';c.lineWidth=u*.04;
    c.beginPath();c.moveTo(-r*.5,-r*.6);c.lineTo(r*.5,-r*.6);c.moveTo(-r*.27,-r*1.3);c.lineTo(r*.27,-r*1.3);c.stroke();c.fillStyle='#ffc857';c.beginPath();c.arc(0,-r*2.15,r*.28,0,7);c.fill();c.restore()}
  /* Vor dem Körper: Schal und Glitzer */
  if(L.extra==='schal'){const n=P(mid(sh,head,.15));c.strokeStyle=L.extraC;c.lineWidth=u*.13;c.beginPath();c.moveTo(n[0]-u*.15,n[1]);c.lineTo(n[0]+u*.15,n[1]);c.stroke();c.lineWidth=u*.1;c.beginPath();c.moveTo(n[0]-u*.1,n[1]);
    c.quadraticCurveTo(n[0]-u*.45-back*u,n[1]+u*.05+wv*u,n[0]-u*.75-back*u*1.4,n[1]+u*.25-wv*u);c.stroke();c.strokeStyle='#f4f7fb';c.lineWidth=u*.03;c.beginPath();c.moveTo(n[0]-u*.05,n[1]-u*.05);c.lineTo(n[0]-u*.05,n[1]+u*.05);c.stroke()}
  if(L.extra==='glitzer'){const[cx,cy]=P(mid(hip,sh));for(let i=0;i<7;i++){const a=t*1.7+i*.9,rr=u*(.6+.35*Math.sin(t*2.3+i)),x=cx+Math.cos(a)*rr,y=cy+Math.sin(a*1.3)*rr*.9,s=u*.09*(.6+.4*Math.sin(t*9+i*2));
    c.fillStyle=i%2?'#fff6c8':L.extraC;c.beginPath();c.moveTo(x,y-s*2);c.lineTo(x+s*.5,y-s*.5);c.lineTo(x+s*2,y);c.lineTo(x+s*.5,y+s*.5);c.lineTo(x,y+s*2);c.lineTo(x-s*.5,y+s*.5);c.lineTo(x-s*2,y);c.lineTo(x-s*.5,y-s*.5);c.fill()}}}
