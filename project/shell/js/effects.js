/* ---------- Gemeinsame Effekte: Lichtblitz und Feuerwerk über dem ganzen Bildschirm ---------- */
function celebrate(cols,n,delay){if(reduce)return;setTimeout(()=>{const f=$('#flash');f.classList.remove('go');void f.offsetWidth;f.classList.add('go');fireworks(cols,n)},delay)}
function fireworks(cols,n){
  const cv=$('#fx'),c=cv.getContext('2d'),d=Math.min(2,devicePixelRatio||1),w=innerWidth,h=innerHeight,P=[],t0=performance.now();cv.width=w*d;cv.height=h*d;
  const br=cols.filter(x=>lumOf(x)>95),pal=br.length>=2?br:['#ffc857','#4fe3c1','#ff7a59','#ffffff'];
  const bursts=[...Array(n)].map((_,i)=>({t:i*240+(i?Math.random()*90:0),x:w*(.2+.6*((i+Math.random()*.6)/n)),y:h*(.2+.2*Math.random()),col:pal[(Math.random()*pal.length)|0],done:false}));
  let last=t0;(function step(now){const el=now-t0,dt=Math.min(.04,(now-last)/1000);last=now;c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);c.globalCompositeOperation='lighter';c.lineCap='round';
    for(const b of bursts)if(!b.done&&el>=b.t){b.done=true;sfx.spark();const m=38;
      for(let i=0;i<m;i++){const a=i/m*6.283+Math.random()*.25,sp=80+Math.random()*170;P.push({x:b.x,y:b.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:0,life:.9+Math.random()*.6,col:i%4?b.col:'#ffffff',r:1.5+Math.random()*1.7})}
      P.push({x:b.x,y:b.y,t:0,life:.45,r:80,glow:1})}
    for(let i=P.length-1;i>=0;i--){const p=P[i];p.t+=dt;if(p.t>=p.life){P.splice(i,1);continue}const u=p.t/p.life;
      if(p.glow){const R=p.r*(.4+u),g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,R);g.addColorStop(0,`rgba(255,255,255,${.55*(1-u)})`);g.addColorStop(1,'rgba(255,255,255,0)');c.globalAlpha=1;c.fillStyle=g;c.beginPath();c.arc(p.x,p.y,R,0,7);c.fill();continue}
      p.vx*=1-2.1*dt;p.vy=p.vy*(1-2.1*dt)+120*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
      c.globalAlpha=(1-u)*(u>.6?.5+.5*Math.sin(now/28+i):1);c.strokeStyle=p.col;c.lineWidth=p.r;c.beginPath();c.moveTo(p.x-p.vx*.045,p.y-p.vy*.045);c.lineTo(p.x,p.y);c.stroke()}
    c.globalAlpha=1;c.globalCompositeOperation='source-over';
    if(P.length||bursts.some(b=>!b.done))requestAnimationFrame(step);else c.clearRect(0,0,w,h)})(t0)}


/* Countdown vor einem Start: drei kurze Töne, dann ein hoher Startton.
   o.note: Hinweis unter der Zahl, o.alive(): bricht ab, wenn es false liefert, o.cancel(): nach Abbruch, o.done(): beim Start,
   o.beep und o.go: [Frequenz, Dauer] der Töne, o.gap: Abstand in ms, o.goText: Text zum Start, o.goMs: wie lange der Starttext stehen bleibt, o.after(): wenn der Countdown verschwunden ist */
function countdown(o){const e=$('#cdn'),b=e.firstElementChild,s=e.lastElementChild,beep=o.beep||[440,.13],go=o.go||[880,.34];let n=3;s.textContent=o.note||'';e.hidden=false;
  const step=()=>{if(o.alive&&!o.alive()){e.hidden=true;if(o.cancel)o.cancel();return}b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');
    if(n>0){b.textContent=n;tone(beep[0],beep[1],'square',.06);n--;setTimeout(step,o.gap||850)}else{b.textContent=o.goText||'Los!';tone(go[0],go[1],'square',.07);if(o.done)o.done();setTimeout(()=>{e.hidden=true;if(o.after)o.after()},o.goMs||520)}};step()}
