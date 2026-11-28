/* ================= Ninja Gewinner 2033: Spielregeln und Physik =================
   Diese Datei kennt keinen Browser. Eine Figur läuft in der Seitenansicht durch einen Parcours.
   Maße in Metern, x nach rechts, y nach oben, Zeit in Sekunden. Die Position der Figur ist der Punkt unter ihren Füßen.
   Eingabe pro Schritt: down = Finger liegt auf, tap = Finger wurde gerade aufgesetzt, ix = Ziehen nach links oder rechts von -1 bis 1. */
if(typeof module!=='undefined'&&typeof mulberry32==='undefined')Object.assign(global,require('../../shell/lib/rng.js'));
const NINJA={G:20,RUN:5.5,SPRINT:9.5,ACC:6,JUMP:7,REACH:1.9,ARM:1.5,GRAB:.75,PUMP:5.2,DAMP:.35,BEAM_V:2.6,WALL_K:.95,WALL_D:11,WATER:-2.2,H:1/120};
/* Der Demo-Parcours: vier Hindernisse und der Buzzer */
function ninjaCourse(){const isl=[[9.8,11.6],[14.4,16.2],[19,20.8],[23.6,25.4]];
  return{plat:[{x0:0,x1:7,y:0},...isl.map(([a,b])=>({x0:a,x1:b,y:0,step:true})),{x0:28.2,x1:31,y:0},{x0:31,x1:39,y:0,beam:true},{x0:39,x1:42,y:0},{x0:55.2,x1:66,y:0},{x0:66,x1:70,y:4.6,top:true}],
    bars:[44.2,47.2,50.2,53.2].map(x=>({x,y:3.1})),wall:{x:66,h:4.6},buzzer:68.6,end:70,
    zones:[{id:'start',name:'Start',x0:0,x1:5,cp:1},{id:'steps',name:'Inselsprung',x0:5,x1:28.2,cp:1},{id:'beam',name:'Wackelbalken',x0:28.2,x1:39.6,cp:28.8},{id:'bars',name:'Hangelstangen',x0:39.6,x1:55.2,cp:39.8},{id:'wall',name:'Die Wand',x0:55.2,x1:99,cp:55.8}]}}
function ninjaZone(C,x){return C.zones.find(z=>x>=z.x0&&x<z.x1)||C.zones[C.zones.length-1]}
function ninjaNew(seed){const C=ninjaCourse(),r=mulberry32(seed>>>0);return{C,seed:seed>>>0,mode:'run',x:1,y:0,vx:NINJA.RUN,vy:0,t:0,falls:0,done:false,freeze:.6,bar:-1,th:0,om:0,lean:0,lv:0,ph:[r()*6.28,r()*6.28,r()*6.28],wallH:0,wallV:0,lastBar:-1,lastRel:-9,zone:'start',ev:[],perfect:0}}
/* Störung auf dem Wackelbalken: fest für einen Startwert */
function ninjaWobble(S){const t=S.t;return .9*Math.sin(t*2.1+S.ph[0])+.6*Math.sin(t*3.7+S.ph[1])+.4*Math.sin(t*5.9+S.ph[2])}
function ninjaGround(C,x,y){for(const p of C.plat)if(x>=p.x0&&x<=p.x1&&Math.abs(y-p.y)<.02)return p;return null}
function ninjaHands(S){return[S.x,S.y+NINJA.REACH]}
function ninjaBarInReach(S){const[hx,hy]=ninjaHands(S);for(let k=0;k<S.C.bars.length;k++){const b=S.C.bars[k];if(k===S.lastBar&&S.t-S.lastRel<.3)continue;if(Math.hypot(hx-b.x,hy-b.y)<NINJA.GRAB)return k}return -1}
function ninjaFall(S,why){S.falls++;S.ev.push('fall');const z=ninjaZone(S.C,Math.max(0,Math.min(S.x,65.9)));S.x=z.cp;S.y=0;S.vx=NINJA.RUN;S.vy=0;S.mode='run';S.freeze=.7;S.bar=-1;S.lean=0;S.lv=0;S.lastBar=-1;S.why=why}
/* Ein fester Zeitschritt */
function ninjaTick(S,inp){const N=NINJA,C=S.C,h=N.H;if(S.done)return;S.t+=h;if(S.freeze>0){S.freeze-=h;return}
  const z=ninjaZone(C,S.x);if(z.id!==S.zone){S.zone=z.id;S.ev.push('zone')}
  if(S.mode==='run'){const p=ninjaGround(C,S.x,S.y);if(!p){S.mode='air';S.vy=0;return}
    if(p.top){/* oben auf der Wand: zum Buzzer laufen und draufhauen */
      if(S.x<C.buzzer-.5)S.x+=3*h;else if(inp.tap){S.done=true;S.ev.push('buzz')}return}
    if(p.beam){S.vx=N.BEAM_V;S.lv+=(6*S.lean+1.5*ninjaWobble(S)-9*(inp.down?inp.ix:0)-1.2*S.lv)*h;S.lean+=S.lv*h;S.x+=S.vx*h;if(Math.abs(S.lean)>1)ninjaFall(S,'beam');if(S.x>p.x1){S.lean=0;S.lv=0}return}
    if(z.id==='wall'){S.vx=Math.max(N.RUN,Math.min(N.SPRINT,S.vx+(inp.down?N.ACC:-N.ACC)*h));S.x+=S.vx*h;if(S.x>=C.wall.x){S.x=C.wall.x;S.mode='wall';S.wallH=0;S.wallV=S.vx*N.WALL_K;S.ev.push('wall')}return}
    S.vx=N.RUN;if(inp.tap){S.mode='air';S.vy=N.JUMP;S.ev.push('jump');return}S.x+=S.vx*h;return}
  if(S.mode==='air'){S.vy-=N.G*h;const y0=S.y;S.x+=S.vx*h;S.y+=S.vy*h;
    if(inp.tap){const k=ninjaBarInReach(S);if(k>=0){const b=C.bars[k];S.mode='hang';S.bar=k;S.th=Math.asin(Math.max(-.99,Math.min(.99,(S.x-b.x)/N.ARM)));S.om=(S.vx*Math.cos(S.th)+S.vy*Math.sin(S.th))/N.ARM;if(S.lastBar>=0&&S.t-S.lastRel<1.2){S.perfect++;S.ev.push('flow')}S.ev.push('grab');return}}
    if(S.vy<0)for(const p of C.plat)if(S.x>=p.x0&&S.x<=p.x1&&y0>=p.y&&S.y<=p.y){S.y=p.y;S.vy=0;S.mode='run';S.vx=N.RUN;S.ev.push('land');return}
    if(S.y<N.WATER)ninjaFall(S,'water');return}
  if(S.mode==='hang'){const b=C.bars[S.bar];if(!inp.down){/* loslassen */const c=Math.cos(S.th),s=Math.sin(S.th);S.x=b.x+N.ARM*s;S.y=b.y-N.ARM*c-(N.REACH-N.ARM);S.vx=N.ARM*S.om*c;S.vy=N.ARM*S.om*s;S.mode='air';S.lastBar=S.bar;S.lastRel=S.t;S.bar=-1;S.ev.push('release');return}
    S.om+=(-(N.G/N.ARM)*Math.sin(S.th)+N.PUMP*inp.ix*Math.cos(S.th)-N.DAMP*S.om)*h;S.th+=S.om*h;if(S.th>1.4){S.th=1.4;S.om=Math.min(0,S.om)}if(S.th<-1.4){S.th=-1.4;S.om=Math.max(0,S.om)}
    S.x=b.x+N.ARM*Math.sin(S.th);S.y=b.y-N.ARM*Math.cos(S.th)-(N.REACH-N.ARM);return}
  if(S.mode==='wall'){S.wallV-=N.WALL_D*h;S.wallH+=S.wallV*h;S.y=Math.max(0,S.wallH);
    if(inp.tap&&S.wallH+N.REACH>=C.wall.h-.15){S.mode='run';S.x=C.wall.x+.4;S.y=C.wall.h;S.vx=N.RUN;S.ev.push('top');return}
    if(S.wallH<=0&&S.wallV<0){S.falls++;S.ev.push('slip');S.x=ninjaZone(C,S.x-.1).cp;S.y=0;S.vx=N.RUN;S.mode='run';S.freeze=.6}return}}
/* Mehrere feste Schritte für die vergangene Zeit dt. tap gilt nur im ersten Schritt. */
function ninjaStep(S,inp,dt){S.acc=(S.acc||0)+Math.min(.1,dt);let first=true;while(S.acc>=NINJA.H){S.acc-=NINJA.H;ninjaTick(S,first?inp:{down:inp.down,tap:false,ix:inp.ix});first=false}return S}
/* Ein Bot, der den Parcours sauber läuft. Er dient den Tests und der Vorführung im Spiel. */
function ninjaBot(S){const N=NINJA,C=S.C,I={down:false,tap:false,ix:0},m=S.bot||(S.bot={down:false});const press=on=>{I.tap=on&&!m.down;I.down=on;m.down=on};
  if(S.freeze>0||S.done){press(false);return I}
  if(S.mode==='run'){const p=ninjaGround(C,S.x,S.y);if(!p){press(false);return I}
    if(p.top){press(S.x>=C.buzzer-.5&&!m.down);if(!I.tap)m.down=false;return I}
    if(p.beam){I.down=true;m.down=true;I.ix=Math.max(-1,Math.min(1,1.6*S.lean+.5*S.lv+.17*ninjaWobble(S)));return I}
    if(S.zone==='wall'){I.down=true;m.down=true;return I}
    /* springen, wenn der Sprung auf der nächsten Insel oder Plattform landet, oder zur ersten Stange */
    const fl=2*N.JUMP/N.G,lx=S.x+N.RUN*fl,nx=C.plat.find(q=>q.x0>p.x1-.01&&q!==p&&q.y===0);
    if(S.zone==='bars'){press(S.x>=p.x1-.75);if(!I.tap)m.down=false;return I}
    press(!!nx&&nx.x0-p.x1>.5&&lx>=nx.x0+.25&&lx<=nx.x1-.1);if(!I.tap)m.down=false;return I}
  if(S.mode==='air'){const k=ninjaBarInReach(S);if(k>=0&&S.zone==='bars'){const b=C.bars[k],[hx,hy]=ninjaHands(S);if(Math.hypot(hx-b.x,hy-b.y)<N.GRAB*.72||S.vy<-1){press(true);return I}}press(false);return I}
  if(S.mode==='hang'){const last=S.bar===C.bars.length-1,E=.5*S.om*S.om+(N.G/N.ARM)*(1-Math.cos(S.th)),need=last?5.2:6.4;
    if(S.th>(last?.5:.62)&&S.om>.6&&E>=need*.82){press(false);return I}I.down=true;m.down=true;I.ix=S.om>=0?1:-1;if(Math.abs(S.om)<.3&&Math.abs(S.th)<.15)I.ix=1;return I}
  if(S.mode==='wall'){press(S.wallH+N.REACH>=C.wall.h-.1&&!m.down);if(!I.tap&&S.wallH+N.REACH<C.wall.h-.1){I.down=false;m.down=false}return I}
  return I}
/* Medaille für eine Zeit */
function ninjaMedal(t,falls){return t<=20&&falls===0?3:t<=30?2:t<=50?1:0}
if(typeof module!=='undefined')module.exports={NINJA,ninjaCourse,ninjaZone,ninjaNew,ninjaWobble,ninjaGround,ninjaHands,ninjaBarInReach,ninjaTick,ninjaStep,ninjaBot,ninjaMedal};
