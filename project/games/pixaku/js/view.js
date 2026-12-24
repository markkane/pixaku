/* ---------- Ansicht ---------- */
function resize(){const sa=getComputedStyle($('#sa'));INS.top=88+(parseFloat(sa.paddingTop)||0);INS.bot=104+(parseFloat(sa.paddingBottom)||0)+(TUT&&!$('#coach').hidden?$('#coach').offsetHeight+12:0);dpr=Math.min(3,window.devicePixelRatio||1);if(!bcv.clientWidth)return;cw=bcv.clientWidth;ch=bcv.clientHeight;boardSize();if(G){barFit();if(G.fixed)V=fitTarget();else clampView();requestDraw()}}
function barFit(){$('.bar').style.maxWidth=Math.round(Math.max(250,Math.min(cw-24,G.W*fitScale()+16)))+'px'}
addEventListener('resize',resize);
/* In 3D nimmt die Fläche nur Finger entgegen und braucht keinen eigenen Bildspeicher */
function boardSize(){const on=use3D(),w=on?1:Math.round(cw*dpr),h=on?1:Math.round(ch*dpr);if(cw&&(bcv.width!==w||bcv.height!==h)){bcv.width=w;bcv.height=h}}
const SIDE=()=>matchMedia('(pointer:coarse)').matches?36:14;
const fitScale=()=>Math.max(1,Math.min((cw-2*SIDE())/G.W,(ch-INS.top-INS.bot-20)/G.H));
function fitTarget(){const s=fitScale();return{s,ox:(cw-G.W*s)/2,oy:INS.top+(ch-INS.top-INS.bot-G.H*s)/2}}
const limits=()=>{const f=fitScale();return[Math.max(1,f*.7),Math.max(64,f)]};
function clampView(){const[a,b]=limits();V.s=Math.max(a,Math.min(b,V.s));V.ox=Math.min(cw-70,Math.max(70-G.W*V.s,V.ox));V.oy=Math.min(ch-INS.bot-70,Math.max(INS.top+70-G.H*V.s,V.oy))}
function zoomAt(px,py,f){if(G.fixed)return;const[a,b]=limits(),ns=Math.max(a,Math.min(b,V.s*f)),wx=(px-V.ox)/V.s,wy=(py-V.oy)/V.s;V.s=ns;V.ox=px-wx*ns;V.oy=py-wy*ns;clampView();requestDraw()}
function tweenTo(t,ms=450){tween={a:{...V},b:t,t0:performance.now(),ms};requestDraw()}
const cellAt=(px,py)=>{if(use3D())return R3.cell(px,py);const fx=(px-V.ox)/V.s,fy=(py-V.oy)/V.s;return{x:Math.floor(fx),y:Math.floor(fy),fx,fy}};
function requestDraw(){if(rafOn)return;rafOn=true;requestAnimationFrame(now=>{rafOn=false;if(!G)return;let again=false;
  if(tween){const t=Math.min(1,(now-tween.t0)/tween.ms),e=1-Math.pow(1-t,3);V.s=tween.a.s+(tween.b.s-tween.a.s)*e;V.ox=tween.a.ox+(tween.b.ox-tween.a.ox)*e;V.oy=tween.a.oy+(tween.b.oy-tween.a.oy)*e;if(t>=1)tween=null;else again=true}
  if(drag&&lastPtr){let dx=0,dy=0;const m=30,bw=G.W*V.s,bh=G.H*V.s;
    if(lastPtr.x<m&&V.ox<10)dx=7;else if(lastPtr.x>cw-m&&V.ox+bw>cw-10)dx=-7;
    if(lastPtr.y<INS.top+m&&V.oy<INS.top)dy=7;else if(lastPtr.y>ch-INS.bot-m&&V.oy+bh>ch-INS.bot)dy=-7;
    if(dx||dy){V.ox+=dx;V.oy+=dy;moveDrag(lastPtr);again=true}}
  if(G.won&&G.winT<1){G.winT=Math.min(1,(now-G.winAt)/(reduce?1:G.winDur));again=true}
  if(now<G.animUntil+70||(TUT&&TUT.step<4&&!G.won))again=true;
  draw(now);if(again||(use3D()&&R3.busy(now))||(drag&&glasSel.moving))requestDraw()})}

function draw(now=performance.now()){tutDraw(now);if(use3D())R3.render(now);else glasDraw(bctx,now);drawMini()}
function drawMini(){const{W,H}=G,s=V.s,ox=V.ox,oy=V.oy,bw=W*s,bh=H*s;
  const mini=$('#mini'),over=bw>cw+4||bh>ch-INS.top-INS.bot+4;
  if(mini.hidden===over)mini.hidden=!over;
  const key=[G.ver,G.meta.sid,s,ox,oy,cw,ch,over].join();if(drawMini.g===G&&drawMini.key===key)return;drawMini.g=G;drawMini.key=key;
  if(over){const m=$('#miniCv'),mw=168,mh=Math.max(20,Math.round(168*H/W));if(m.width!==mw||m.height!==mh){m.width=mw;m.height=mh}const mc=m.getContext('2d');mc.imageSmoothingEnabled=false;mc.clearRect(0,0,mw,mh);mc.drawImage(G.paint,0,0,mw,mh);
    const f=mw/W;mc.strokeStyle='#ffc857';mc.lineWidth=3;mc.strokeRect(Math.max(1.5,-ox/s*f),Math.max(1.5,(INS.top-oy)/s*f),Math.min(mw-3,cw/s*f),Math.min(mh-3,(ch-INS.top-INS.bot)/s*f))}
}

