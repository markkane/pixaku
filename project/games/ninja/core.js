/* ================= Ninja Gewinner 2033: Spielregeln und Physik =================
   Diese Datei kennt keinen Browser. Eine Figur läuft in der Seitenansicht durch einen Parcours.
   Maße in Metern, x nach rechts, y nach oben, Zeit in Sekunden. Die Position der Figur ist der Punkt unter ihren Füßen.
   Eingabe pro Schritt: down = Finger liegt auf, tap = Finger wurde gerade aufgesetzt, ix = Ziehen nach links oder rechts von -1 bis 1. */
if(typeof module!=='undefined'&&typeof mulberry32==='undefined')Object.assign(global,require('../../shell/lib/rng.js'));
const NINJA={G:20,RUN:5.5,SPRINT:10,ACC:6,JUMP:7,REACH:1.9,ARM:1.5,PUMP:5.2,DAMP:.35,TRAP_P:1.2,TRAP_F:6,TRAP_D:.14,TRAP_IN:1,BEAM_V:2.6,BEAM_C:6,BEAM_D:1.6,
  WALL_K:.95,WALL_D:11,WALL_F:1,WALL_R:2,TRUSS:6.6,TRAMP_T:.16,TRAMP_LO:.7,TRAMP_HI:11,WATER:-2.2,H:1/120,
  /* LAD_MIN: so viel Schwung (0,2 s Halten) braucht ein Wurf an der Himmelsleiter. Wer nur zum Einrasten tippt und gleich loslässt, wirft nicht, denn jeder Wurf kostet Kraft */
  LAD_MIN:.4,LAD_STEP:.8,LAD_WIN:[1,.62,.4,.24],LAD_COST:[.05,.13,.27,.44],LAD_REST:.12,
  /* Einhaken: Normal sitzen beide Seiten. Nur wer gerade noch trifft, verhakt sich, dann sitzt eine Seite: ein zu früher Tipp, der schon länger als LAD_FRUEH der Merkzeit alt ist, oder ein später Tipp, wenn die Stange
     im Fallen fast aus dem Fenster ist (unter LAD_SPAET der halben Fensterhöhe). Danach sitzen LAD_HN Würfe sicher, am Anfang eines Laufs die ersten drei (LAD_HN0), darum trifft es höchstens etwa jeden zehnten.
     Dann muss man noch einmal kurz halten (LAD_HK Sekunden mal zwei an Schwung) und loslassen, die zweite Seite kommt in LAD_HT Sekunden nach. Das kostet Zeit und LAD_HC Kraft. */
  LAD_FRUEH:.5,LAD_SPAET:.6,LAD_HN:9,LAD_HN0:4,LAD_HK:.4,LAD_HT:.2,LAD_HC:.07,LAD_DRAIN:.025,LAD_REC:.2,LAD_G:14,LAD_MAX:1.25,LEDGE_V:1.6,LACHE_VX:4.2,LACHE_VY:3.8,GOAL_V:4,
  /* Wand: jeder Tipp gibt TAPV Tempo, ohne Tippen fällt es mit TAPK zurück. Der Absprung vor der Rampe gibt an der Mega-Wand bis zu WALL_J Schwung, an der normalen Wand gibt es WALL_AUTO ohne Absprung. Mega-Wand MEGA Meter, Bonus MEGA_BONUS Sekunden */
  TAPV:.45,TAPK:.7,WALL_J:1.3,WALL_AUTO:1.3,
  /* Trommeln, Räder, Sprossenleiter, Netz, Kletterseil */
  DRUM_R:.65,DRUM_G:6,DRUM_D:8,DRUM_C:2,WHEEL_R:.7,RUNG:.55,MK_L:.95,POLE_SLIDE:.5,CHIM_STEP:.55,QS_TURN:1.1,TP_L:5.5,TP_MAX:1.05,LG_V:3.5,LG_DROP:.18,STAMP_D:.8,STAMP_T:.4,FLY_SLIP:1.3,DRIP_V:1.4,DRIP_SPAN:1.6,GL_L:1.3,NET_BEAT:.55,NET_STEP:.5,NET_V:1.4,NET_MAX:1.7,CROPE_STEP:.45,
  /* Seilklettern: ein Zug kostet CR_A, dazu CR_B, je hastiger er auf den vorigen folgt (unter CR_G Sekunden, quadratisch). Hängen kostet CR_DR pro Sekunde,
     nach CR_WAIT Sekunden ohne Zug kommt Kraft zurück (CR_REC pro Sekunde). Ein ruhiger Rhythmus trägt weit, Hämmern leert den Balken nach wenigen Metern. */
  CR_A:.02,CR_B:.16,CR_G:.45,CR_DR:.02,CR_WAIT:.35,CR_REC:.1,
  MEGA:5.5,MEGA_BONUS:3,
  /* Pizza-Party: Drehpunkt in der Mitte des Stücks, PZ_L bis zum Rand und bis zur Spitze. Nach der halben Drehung greift man PZ_LOW über dem unteren Ende an den Seiten.
     Schwerkraft und Höhe beim Hochschnellen. Gedreht wird nur durch Wischen zur Seite im Flug: Wischstärke 1 gibt PZ_W halbe Drehungen pro Sekunde, höchstens PZ_KMAX.
     Greifen geht nur, solange das Stück höchstens PZ_TOL Grad von der halben Drehung abweicht. Kraft, Absprung zur nächsten Stange */
  /* Säbelzahn-Flieger: Länge des waagrechten Säbelzahns von der Achse bis zum Griff, Länge des Griffs unter dem Zahn, Drehtempo (Bogenmaß pro Sekunde),
     wie schnell die Kraft beim Mitfahren nachlässt (pro Sekunde). Hangel-Labyrinth: Tempo entlang einer Stange (m/s), zusätzliche Reichweite aus dem Pendeln */
  /* Burgsturm: Zugbrücke (hängende Kletterwand) mit Höhe BW_H unter dem Scharnier in BW_HY, Griffabstand BW_GAP, frühestens alle BW_T Sekunden ein Griff höher,
     Kraft pro Sekunde (BW_DR) und pro Griff (BW_STEP). Am Ende der waagrechten Brücke springt Loslassen mit dem Pendelschwung plus BW_JX, BW_JY ab (kein fester Schwung wie am Hangel-Labyrinth). Oben an der Stange: nach BW_FT löst die Brücke, sackt in BW_ST um BW_SAG ab (Ruck abfangen, Zeitfenster D.jolt mal BW_JOLT) und liegt nach BW_ROT waagrecht.
     Burgturm: umgedrehter Trapezblock, Seitentiefe BK_D, Tempo BK_V beim Umklettern, an den Ecken langsamer (BK_C). */
  BW_H:2.6,BW_HY:5,BW_GAP:.45,BW_T:.3,BW_DR:.06,BW_STEP:.035,BW_FT:.45,BW_ST:.35,BW_SAG:.5,BW_ROT:1,BW_JOLT:.4,BW_JX:2,BW_JY:1.4,BK_D:1.1,BK_V:.9,BK_C:.35,
  SAB_R:.95,SAB_G:.35,SAB_W:2.2,SAB_DR:.17,HL_V:.9,HL_SW:.55,
  /* Hangel-Labyrinth im Flug: so viel weiter als die Reichweite am Ende (D.hlr) darf die nächste Stange nach dem Loslassen weg sein, wenn man tippt */
  HL_AIR:.2,
  /* Haken (Rodeo und Ringjagd): Länge der Seilschlaufe und des Rings unter dem Haken, Schwung beim Abspringen mit dem Griff, wie schnell sich die Kuh beim Ziehen dreht (halbe Drehungen pro Sekunde), um wie viel ein Ring leichter einzuhängen ist als die Seilschlaufe */
  ROPE_L:1,RING_L:.3,HK_VX:1.4,HK_VY:3.4,COW_T:.8,RING_W:1.4,
  /* Schwunggrenze: weiter als bis zu diesem Ausschlag (Bogenmaß) lässt sich an Ringen (RING_A) und am Haken mit Ring (HK_A), mit Seil über der Kuh (HK_AR) und an festen Schwingstangen (BAR_A, vor einer deutlich höheren Stange BAR_AU) nicht aufschaukeln. Einzelne Griffe können eine eigene Grenze haben (b.amax), damit man keinen Griff überspringt */
  RING_A:.9,HK_A:.6,HK_AR:.8,SW_OD:2,BAR_A:1.15,BAR_AU:1.4,PZ_RA:.9,PZ_BA:1.25,PZ_BA2:1.4,MK_BA:1,
  PZ_L:.7,PZ_LOW:.25,PZ_G:10,PZ_H:.8,PZ_W:1.2,PZ_KMAX:2,PZ_TOL:50,PZ_DRAIN:.04,PZ_COST:.06,PZ_VX:4,PZ_VY:5.5,
  /* Schwierigkeit: alle Toleranzen an einer Stelle.
     land = wie weit die Füße neben der Kante noch als Landung zählen (m), coyote = wie lange nach dem Ablaufen von der Kante ein Sprung noch gilt (s),
     buf = wie lange ein zu früher Tipp vor der Landung gemerkt wird (s), grab = Greifradius an Stangen, Seilen und Leisten (m),
     beamK = wie stark der Balken von selbst kippt, wob = Stärke der Störung auf Balken und Walze, wallTol = wie weit die Hände unter der Wandkante greifen dürfen (m),
     tramp = Zeitfenster für den perfekten Absprung vom Trampolin (s), lad = wie genau die Himmelsleiter einrasten muss (m),
     str = wie schnell die Kraft an den Fingerleisten nachlässt, ball = wie schnell sich die Chaosbälle drehen, tipT = wie lange das Surfbrett zum Kippen braucht (s),
     lim = Faktor für das Zeitlimit im Turnier, save = Zeit für die drei Wischbewegungen der Rettung (s),
     mk = wie früh im Schwung man an der Sprossenleiter nachgreifen darf, net = Zeitfenster für den Takt am Netz (s),
     chim = wie lange man im Kamin loslassen darf, damit es ein Schritt nach oben wird (s), pz = wie genau man die Seiten des umgedrehten Pizzastücks im Fallen treffen muss (m), pza = bis zu wie viel Grad Abweichung von der halben Drehung das volle Fenster gilt, hlr = wie weit man im Hangel-Labyrinth ohne Pendeln zur nächsten Stange greift (m), hk = wie genau Seil oder Ring im Flug den Haken treffen müssen (m), sab = wie genau man den Griff des nächsten Säbelzahns trifft, auch in der Tiefe (m) */
  DIFF:[{id:'leicht',name:'Leicht',land:.3,coyote:.09,buf:.12,grab:1.0,beamK:2.2,wob:.85,wallTol:.45,tramp:.2,lad:.32,str:.75,ball:.75,tipT:.6,lim:1.25,save:3,mk:.25,net:.16,chim:.45,jolt:.3,gtol:.4,pz:.42,pza:15,hlr:.62,hk:.34,sab:.3},
        {id:'normal',name:'Normal',land:.1,coyote:.04,buf:.07,grab:.88,beamK:3,wob:1.2,wallTol:.3,tramp:.14,lad:.24,str:1,ball:1,tipT:.45,lim:1,save:2.3,mk:.1,net:.11,chim:.35,jolt:.2,gtol:.3,pz:.3,pza:10,hlr:.55,hk:.25,sab:.22},
        {id:'profi',name:'Profi',land:0,coyote:.015,buf:.04,grab:.76,beamK:4,wob:1.4,wallTol:.15,tramp:.09,lad:.16,str:1.2,ball:1.25,tipT:.35,lim:.9,save:1.7,mk:0,net:.075,chim:.27,jolt:.13,gtol:.2,pz:.2,pza:6,hlr:.5,hk:.18,sab:.19}]};
const NINJA_KINDS={steps:'Inselsprung',stairs:'Stufeninseln',chaos:'Chaosbälle',beam:'Wackelbalken',roll:'Drehwalze',tramp:'Trampolin',bars:'Hangelstangen',rope:'Seilschwung',rings:'Ringschaukel',
  ladder:'Himmelsleiter',ledges:'Fingerleisten',surf:'Surfbrett',wall:'Die Wand',goal:'Ziel',tower:'Der Drachenturm',split:'Split Decision',mega:'Mega-Wand',drums:'Hängetrommeln',monkey:'Sprossenleiter',wheels:'Räder',bag:'Boxsack und Seil',rtower:'Das Himmelsseil',ladx:'Himmelsleiter mit Anschluss',qsteps:'Schrägsprünge',tpole:'Kippstange',lgrip:'Stammrutsche',flybar:'Stangenflug',stamp:'Stempel',drip:'Tropfsteine',glasses:'Brillenweg',combo:'Seil und Himmelsleiter',trapeze:'Trapez und Netz',curve:'Kurvenrutsche',log:'Pendel-Stamm',maze:'Rohr-Labyrinth',window:'Hangel-Fenster',domino:'Domino-Weg',planks:'Planken-Gang',sling:'Schleudergang',mikado:'Hangel-Mikado',kamin:'Der Kamin',ropeend:'Das Seil',pizza:'Pizza-Party',saber:'Säbelzahn-Flieger',hlab:'Hangel-Labyrinth',rodeo:'Rodeo',rjagd:'Ringjagd',burg:'Burgsturm',kork:'Korkenzieher'};
/* Suche in der Hindernisliste: Stichworte neben dem Namen, je Hindernis was man dort tut und woraus es besteht */
const NINJA_WORTE={
  steps:'springen sprung inseln',stairs:'springen sprung treppe inseln',qsteps:'springen sprung schräge wände kante',chaos:'springen sprung kugeln bälle',domino:'springen sprung klötze kippen',tramp:'springen sprung federn',
  beam:'balancieren gleichgewicht balken',roll:'balancieren gleichgewicht rolle trommel',planks:'balancieren gleichgewicht bretter',log:'springen balancieren gleichgewicht schwingen baumstamm',tpole:'klettern hochklettern stange tippen',
  rlog:'kreisen drehen schwindel baumstamm rutschen',whirl:'kreisen drehen schwindel rad rutschen',kork:'kreisen drehen schwindel spindel schwingen',
  bars:'schwingen hangeln stangen',rope:'schwingen seil',rings:'schwingen ringe',bag:'schwingen seil klettern boxen',curve:'rutschen schiene festhalten springen',surf:'schwingen rutschen brett festhalten',
  trapeze:'schwingen netz hangeln springen',wheels:'schwingen rad drehen',pizza:'schwingen schleudern drehen seil',rjagd:'schwingen ringe haken einhängen',rodeo:'schwingen kuh kühe seil haken ring',saber:'schwingen zähne propeller drehen',
  sling:'schwingen schleudern spannen katapult',stamp:'schwingen block ruck absacken',
  drip:'hangeln kraft schlitz platten',drums:'hangeln trommeln drehen',flybar:'kraft schwingen stange springen lachs seil',glasses:'hangeln kraft haken einhängen',hlab:'hangeln kraft schräge stangen schwingen',
  ladx:'kraft klettern leiter stufen werfen',ledges:'hangeln kraft bretter finger',lgrip:'kraft rutschen baumstamm festhalten ruck',maze:'hangeln kraft rohre',mikado:'hangeln klettern seil senkrechte stangen schwingen',
  monkey:'hangeln schwingen leiter trampolin springen',window:'hangeln schwingen stangen rahmen',
  burg:'finale zugbrücke klettern hangeln trampolin turm kraft',combo:'finale turm drachenturm klettern leiter kraft',kamin:'finale klettern stemmen klotz',ladder:'kraft klettern leiter stufen werfen',ropeend:'finale klettern kraft',
  rtower:'finale turm klettern kraft',split:'finale auswahl entscheidung wählen',tower:'finale himmelsleiter klettern leiter kraft stufen',wall:'finale rennen laufen mega-wand springen'};
const ninjaGlatt=s=>s.toLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
/* Treffer für einen Teilbegriff: erst Namen, die damit beginnen, dann Namen, die ihn enthalten, dann Stichworte (wort nennt das gefundene). Mehrere Begriffe müssen alle passen. */
function ninjaSuche(q,ks){const teile=ninjaGlatt(q).split(/\s+/).filter(Boolean);if(!teile.length)return[];
  const such=T=>ks.map(k=>{const n=ninjaGlatt(NINJA_KINDS[k]),w=(NINJA_WORTE[k]||'').split(' ');let rang=0,wort='';
    for(const t of T){const i=n.indexOf(t);if(i>=0){rang=Math.max(rang,i&&n[i-1]!==' '&&n[i-1]!=='-'?1:0);continue}const g=w.find(x=>ninjaGlatt(x).startsWith(t))||w.find(x=>ninjaGlatt(x).includes(t));if(!g)return null;rang=2;wort=wort||g}
    return{k,rang,wort}}).filter(Boolean).sort((a,b)=>a.rang-b.rang||NINJA_KINDS[a.k].localeCompare(NINJA_KINDS[b.k],'de'));
  const r=such(teile);return r.length?r:such(teile.map(t=>t.replace(/ae/g,'a').replace(/oe/g,'o').replace(/ue/g,'u')))}
/* Direkte Übergänge ohne Plattform (Stage 3): vom letzten Griff des einen Hindernisses an eine Verbindungsstange, von dort an den ersten Griff des nächsten.
   out: Abstand vom letzten Griff zur Stange, in: Abstand von der Stange zum ersten Griff, Y: Höhe der Stange. Nur was hier steht, lässt sich verbinden. Ausgemessen mit dem Testläufer. */
const NINJA_LINK={Y:3.3,
  out:{bars:2.6,rings:3,window:2.7,ledges:1.7,maze:1.7,hlab:1.8,drums:2.8,wheels:2.8,stamp:2.6,kork:2.6,drip:1.2,glasses:1.1,rjagd:2.5,mikado:2.6,flybar:2.3,rodeo:3.2,monkey:2.8},
  in:{bars:2.7,rings:2.8,window:2.6,ledges:2.2,maze:2.2,hlab:2.2,drums:2.7,wheels:2.6,stamp:2.4,kork:2.4,drip:2.2,glasses:2.2,rjagd:2.5,mikado:2.4,flybar:2.4,rodeo:2.8,pizza:2.8,burg:2.7},
  /* Zusätzliche Verbindungen nur für den eigenen Parcours. Im Turnier würden sie laufende Staffeln verändern. */
  own:{out:{rope:3.2},in:{rope:2.8,bag:2.6,saber:2.2,ladder:2.4}}};
const ninjaLinkOut=k=>NINJA_LINK.out[k]||NINJA_LINK.own.out[k]||0,ninjaLinkIn=k=>NINJA_LINK.in[k]||NINJA_LINK.own.in[k]||0;
/* Baut einen Parcours aus einer Liste von Hindernissen. Jedes Hindernis beginnt mit einer Anlaufplattform und endet dort, wo die nächste beginnt.
   Alles, woran man sich festhält, steht in C.bars mit einer Art (kind): Stange, Seil, Leiter, Leiste oder Rutschgriff. */
function ninjaBuild(list){const N=NINJA,C={plat:[],bars:[],zones:[],wall:null,goal:null,list};let x=0;
  const P=(x0,x1,y,o)=>{const p=Object.assign({x0,x1,y},o||{});C.plat.push(p);return p},B=o=>{o.i=C.bars.length;C.bars.push(o)};
  const piece=(o,x,z,i)=>{
    if(o.k==='steps'||o.k==='stairs'){const run=o.run||5;P(x,x+run,0);let e=x+run;for(const[g,w,y]of o.isl){P(e+g,e+g+w,y||0,{step:true});e+=g+w}x=e+o.gap}
    else if(o.k==='chaos'){const run=o.run||5;P(x,x+run,0);let e=x+run;for(const[g,y,dir]of o.balls){P(e+g,e+g+1.6,y,{ball:true,dir});e+=g+1.6}x=e+o.gap}
    else if(o.k==='beam'||o.k==='roll'){P(x,x+3,0);P(x+3,x+3+o.len,0,{beam:true,roll:o.k==='roll'});x+=3+o.len}
    else if(o.k==='bars'){/* Schwingstangen: weite oder höhere nächste Stange erlaubt mehr Schwung, sonst die normale Grenze BAR_A */
      P(x,x+3,0);let bx=x+5.2;o.bars.forEach(([dx,y],j)=>{if(j)bx+=dx;const nx=o.bars[j+1];B({kind:'bar',x:bx,y,L:N.ARM,amax:nx&&(nx[0]>3.05||nx[1]>y+.15)?N.BAR_AU:0})});x=bx+o.land}
    else if(o.k==='rope'){P(x,x+3.5,0);const px=x+5.6,gy=o.gy||2.9;B({kind:'rope',x:px,y:N.TRUSS,L:N.TRUSS-gy+N.ARM});x=px+o.land}
    else if(o.k==='rings'){P(x,x+3.5,0);let px=x+5.6;o.rings.forEach((dx,j)=>{if(j)px+=dx;B({kind:'rope',ring:true,x:px,y:N.TRUSS,L:4.6})});x=px+o.land}
    else if(o.k==='tramp'){P(x,x+4,0);const t0=x+4+o.gap;P(t0,t0+1.4,0,{tramp:true});const l0=t0+1.4+o.gap2;P(l0,l0+o.ledge,o.h,{ledge:true});x=l0+o.ledge}
    else if(o.k==='surf'){P(x,x+3,0);const b0=x+3,b1=b0+o.len;P(b0,b1,0,{board:true,k:o.rise/o.len,pv:b0+o.len*.55});const sx=b1+o.hx;B({kind:'slide',x0:sx,y0:o.sy,x1:sx+o.rl,y1:o.sy-o.drop});x=sx+o.rl-.5}
    else if(o.k==='ladder'||o.k==='tower'){P(x,x+3.5,0);const lx=x+5.5,y0=o.y0||3,dy=y0+o.n*N.LAD_STEP;B({kind:'ladder',x:lx,y:y0,n:o.n});
      if(o.k==='tower'){P(lx+.15,lx+4.5,dy,{top:true,deck:true});C.goal={x:lx+2.6,y:dy};z.x1=1e9}else{P(lx+.15,lx+2.5,dy,{ledge:true,deck:true,pole:true});P(lx+2.5,lx+8,0);x=lx+8}}
    else if(o.k==='ladx'){/* Himmelsleiter als Einstieg: zwei, drei Stufen hoch, vom Podest direkt an Brille, Stangen oder Fingerleiste */
      P(x,x+3.5,0);const lx=x+5.5,dy=3+o.n*N.LAD_STEP;B({kind:'ladder',x:lx,y:3,n:o.n});P(lx+.15,lx+2.4,dy,{ledge:true,deck:true});let e=lx+2.4;
      if(o.f==='glasses'){const hooks=Array.from({length:4},(_,j)=>[e+1.3+j*N.GL_L,dy+1.75]);B({kind:'glasses',hooks});e=hooks[3][0]+.9}
      else if(o.f==='bars'){let bx=e+1.5;for(let j=0;j<3;j++){B({kind:'bar',x:bx,y:dy+1.8,L:N.ARM});if(j<2)bx+=2.5}e=bx+2.3}
      else{B({kind:'ledge',x0:e+1.2,x1:e+4.4,y:dy+1.9,g:i,last:true});e+=4.4+1.6}
      P(e,e+5,0);x=e+5}
    else if(o.k==='ledges'){P(x,x+3.5,0);let e=x+3.5+1.6;o.boards.forEach(([len,y,gap],j)=>{B({kind:'ledge',x0:e,x1:e+len,y,g:i,last:j===o.boards.length-1});e+=len+(j<o.boards.length-1?gap:0)});x=e+o.land}
    else if(o.k==='wall'&&o.mid){const wx=x+o.run+N.WALL_R;P(x,wx,0);P(wx,wx+3,o.h,{ledge:true,deck:true});C.wall={x:wx,h:o.h,r:N.WALL_R,mega:0,mid:true};
      const sx=wx+4.3;B({kind:'slide',x0:sx,y0:o.h+2.3,x1:sx+9,y1:2.8});x=sx+9-.5}
    else if(o.k==='wall'){const wx=x+o.run+N.WALL_R;P(x,wx,0);C.goalWall=true;P(wx,wx+4,o.h,{top:true,wt:'wall'});if(o.mega)P(wx,wx+4,N.MEGA,{top:true,wt:'mega'});C.wall={x:wx,h:o.h,r:N.WALL_R,mega:o.mega?N.MEGA:0};C.goal={x:wx+2.6,y:o.h};
      if(o.h>4.8)z.name='Die hohe Wand';if(o.mega){z.pick=true;z.opts=['mega','wall'];z.name=z.name+' oder Mega-Wand'}}
    else if(o.k==='goal'){P(x,x+7,0,{top:true});C.goal={x:x+4,y:0}}
    else if(o.k==='drums'){/* Stange, Trommeln, Stange: Trommel durch Ziehen drehen, oben umgreifen */
      P(x,x+3.5,0);const b1=x+5.6,cy=3.8,R=N.DRUM_R;B({kind:'bar',x:b1,y:3.2,L:N.ARM});let cx=b1+o.d0+R;
      for(let j=0;j<o.n;j++){B({kind:'drum',x:cx,y:cy,R});cx+=2*R+o.gap}const ex=cx-R+.05;B({kind:'bar',x:ex,y:cy,L:N.ARM});x=ex+o.land}
    else if(o.k==='wheels'){/* Räder: an einer Hand unter dem Rad durchschwingen, mit der anderen das nächste greifen */
      P(x,x+3.5,0);let cx=x+3.5+o.d0;o.cx.forEach((dx,j)=>{if(j)cx+=dx;B({kind:'wheel',x:cx,y:o.cy,R:N.WHEEL_R,L:N.WHEEL_R+N.ARM})});const ex=cx+o.dx;B({kind:'bar',x:ex,y:o.cy-.3,L:N.ARM});x=ex+o.land}
    else if(o.k==='monkey'){/* Trampolin, dann Sprossenleitern an Ketten: im Schwung nachgreifen */
      P(x,x+4,0);const t0=x+4+o.gap;P(t0,t0+1.4,0,{tramp:true});let lx=t0+.7+o.d0;
      o.lads.forEach(([n,sw],j)=>{if(j)lx+=o.lg;B({kind:'monkey',x:lx,y:o.y,n,sw,ph:j*Math.PI});lx+=(n-1)*N.RUNG});x=lx+o.land}
    else if(o.k==='bag'){/* Boxsack schwingen, ans Kletterseil greifen, hochklettern, oben aussteigen */
      P(x,x+3.5,0);const px=x+5.8;B({kind:'bag',x:px,y:N.TRUSS,L:N.TRUSS-3+N.ARM});const rx=px+o.rd;B({kind:'crope',x:rx,y0:2.4,y1:6.1,deck:5});
      P(rx+.3,rx+2.6,5,{ledge:true,deck:true,pole:true});P(rx+2.6,rx+9,0);x=rx+9}
    else if(o.k==='trapeze'){/* Auf das Trapez springen, schaukeln, nach oben wischen zum Absprung, unter dem Netz durchhangeln */
      P(x,x+3.5,0);const px=x+3.5+o.sx;B({kind:'trap',x:px,y:N.TRUSS,L:N.TRUSS-.8});const nx=px+o.nd;B({kind:'net',x0:nx,x1:nx+o.nl,y:o.ny,g:i});x=nx+o.nl-.8}
    else if(o.k==='log'){/* Pendel-Stamm: der Stamm schwingt schon, man springt im richtigen Moment drauf, balanciert und springt mit Wischen nach oben ab */
      P(x,x+3.5,0);const px=x+3.5+o.sx;B({kind:'log',x:px,y:N.TRUSS,L:N.TRUSS-.9,A:o.A,ph:o.ph,half:1.4});x=px+o.ld}
    else if(o.k==='maze'){/* Hangel-Labyrinth: ein Rohr mit Stufen nach oben und unten, nach oben kostet es doppelt Kraft */
      P(x,x+3.5,0);let e=x+3.5+1.6,y=3.1;const path=[[e,y]];for(const[dx,dy]of o.segs){if(dx)e+=dx;if(dy)y+=dy;path.push([e,y])}B({kind:'ledge',path,x0:path[0][0],x1:e,y:path[0][1],g:i});x=e+o.land}
    else if(o.k==='window'){/* Hangel-Fenster: Stangen in Rahmen, abwechselnd hoch und tief */
      P(x,x+3,0);let bx=x+5.2;o.bars.forEach(([dx,y],j)=>{if(j)bx+=dx;const nx=o.bars[j+1];B({kind:'bar',frame:true,x:bx,y,L:N.ARM,amax:nx&&nx[1]>y+.3?N.BAR_AU:0})});x=bx+o.land}
    else if(o.k==='domino'){/* Domino-Weg: schmale Klötze kippen nach vorn weg, sobald man draufsteht */
      P(x,x+5,0);let e=x+5;for(const g of o.gaps){P(e+g,e+g+1.7,.5,{domino:true});e+=g+1.7}x=e+o.gap}
    else if(o.k==='planks'){/* Planken-Gang: hängende Planken, jede stößt beim Betreten anders an */
      P(x,x+3,0);let e=x+3;o.kicks.forEach((kk,j)=>{P(e,e+2.2,0,{beam:true,plank:j+1,kick:kk});e+=2.2});x=e}
    else if(o.k==='sling'){/* Schleudergang: am Griff nach hinten ziehen spannt das Seil, loslassen schleudert auf ein Landepodest */
      P(x,x+3.5,0);const hx=x+3.5+2;B({kind:'sling',x:hx,y:3.4});P(hx+o.d,hx+o.d+2.4,0);x=hx+o.d+2.4+1.8}
    else if(o.k==='mikado'){/* Hangel-Mikado: Seil hoch, an die feste Stange, dann von senkrechter Stange zu senkrechter Stange */
      P(x,x+3.5,0);const rx=x+3.5+1.9;B({kind:'crope',x:rx,y0:2.2,y1:5.4});B({kind:'bar',x:rx+.75,y:5.5,L:N.ARM,amax:N.MK_BA});let px=rx+.75+o.p0;
      o.ps.forEach((d,j)=>{if(j)px+=d;B({kind:'pole',x:px,y0:2.5,y1:6.3})});x=px+o.land}
    else if(o.k==='kamin'){/* Kamin als Ende: im Spreizschritt hoch, oben der Buzzer */
      const cx=x+o.run+.6;P(x,cx+.6,0);B({kind:'kamin',x:cx,H:o.H,blocks:o.blocks||[]});P(cx+.6,cx+4.6,o.H,{top:true});C.goal={x:cx+3,y:o.H}}
    else if(o.k==='rtower'){/* Drachenturm als 20-Meter-Seil */P(x,x+6,0);const rx=x+7.8;B({kind:'crope',x:rx,y0:1.8,y1:o.H+1.2,deck:o.H,top:o.H+1.8});P(rx+.3,rx+4.3,o.H,{top:true});C.goal={x:rx+2.6,y:o.H};z.x1=1e9}
    else if(o.k==='combo'){/* Drachenturm komplett: erst das lange Seil, dann oben weiter die Himmelsleiter */P(x,x+6,0);const rx=x+7.8;B({kind:'crope',x:rx,y0:1.8,y1:o.H1+1.2,deck:o.H1,top:o.H1+1.8});
      P(rx+.3,rx+3.3,o.H1,{ledge:true,deck:true});const lx=rx+5.3,y0=o.H1+3,dy=y0+o.n*N.LAD_STEP;B({kind:'ladder',x:lx,y:y0,n:o.n});P(lx+.15,lx+4.5,dy,{top:true,deck:true});C.goal={x:lx+2.6,y:dy};z.x1=1e9}
    else if(o.k==='ropeend'){/* Seil als Ende: zehn Meter hoch, oben der Buzzer */
      P(x,x+6,0);const rx=x+7.8;B({kind:'crope',x:rx,y0:1.8,y1:o.H+1.2,deck:o.H,top:o.H+1.8});P(rx+.3,rx+4.3,o.H,{top:true});C.goal={x:rx+2.6,y:o.H}}
    else if(o.k==='flybar'){/* Stangenflug: Seil hoch, dann mit der losen Stange von Auflage zu Auflage springen */
      /* Varianten: flach, Aufstieg mit Landung auf einem Podest (o.pod: so weit unter der letzten Auflage), Brücke hoch und wieder runter. o.hs: Höhenversatz je Auflage */
      const y0=o.y0||5.3;P(x,x+3.5,0);const rx=x+3.5+1.9;B({kind:'crope',x:rx,y0:2.2,y1:y0-.1});let sx=rx+.8,sy=y0;const sup=[[sx,sy]];o.ds.forEach((d,j)=>{sx+=d;sy+=o.hs?o.hs[j]:0;sup.push([sx,sy])});B({kind:'flybar',sup,L:N.ARM});
      if(o.pod){const py=sy-o.pod;P(sx+1.3,sx+4.3,py,{ledge:true,deck:true,pole:true});P(sx+4.3,sx+9.5,0);x=sx+9.5}else x=sx+o.land}
    else if(o.k==='stamp'){/* Stempel: hängende Blöcke, die beim Greifen absacken */
      P(x,x+3.5,.5);let bx=x+3.5+1.8;o.ys.forEach((y,j)=>{if(j)bx+=o.ds[j-1];B({kind:'stamp',x:bx,y,L:N.ARM})});x=bx+o.land}
    else if(o.k==='drip'){/* Tropfsteine: zwei Griffe durch Schlitze führen und von Platte zu Platte umstecken */
      P(x,x+3.5,0);let px=x+3.5+1.6;const plates=o.plates.map(pl=>{let e=px+.15,y=pl.y;const path=[[e,y]];for(const[dx,dy]of pl.segs){e+=dx;y+=dy;path.push([e,y])}const r={x0:px,x1:e+.15,path};px=e+.15+pl.gap;return r});
      B({kind:'drip',plates});x=plates[plates.length-1].x1+o.land}
    else if(o.k==='glasses'){/* Brillenweg: Stange mit zwei Ringen von Haken zu Haken drehen */
      P(x,x+3.5,0);const hx=x+3.5+1.6,hooks=Array.from({length:o.n},(_,j)=>[hx+j*N.GL_L,3.7]);B({kind:'glasses',hooks});x=hooks[o.n-1][0]+o.land}
    else if(o.k==='qsteps'){/* Schrägsprünge: schräge Planken links und rechts, sofort weiterspringen verbindet, sonst erst umdrehen */
      P(x,x+3.5,0);let c=x+3.5+2.4;o.ds.forEach((d,j)=>{if(j)c+=d;P(c-.6,c+.6,.6,{qs:j%2?1:-1})});P(c+2.3,c+6,.6,{qsl:true});x=c+6}
    else if(o.k==='tpole'){/* Kippstange: an die Stange springen, hochklettern, sie kippt nach vorn auf die Schräge */
      P(x,x+3.5,0);const px=x+3.5+1.5,tx=px+N.TP_L*Math.sin(N.TP_MAX);B({kind:'tpole',x:px});P(tx-.15,tx+3.5,2.6,{ramp:true});x=tx+3.5}
    else if(o.k==='lgrip'){/* Stammrutsche: am Stamm festklammern, er rutscht die Schiene hinunter und sackt an zwei Stufen ab */
      P(x,x+3.5,1);const x0=x+3.5+1.5,path=[[x0,4],[x0+2.4,3.75],[x0+2.4,3.3],[x0+4.8,3.05],[x0+4.8,2.6],[x0+7,2.45]];B({kind:'lgrip',x0,path});P(x0+6.6,x0+10,.5);x=x0+10}
    else if(o.k==='rodeo'){/* Rodeo: an den Ring springen, dann an die Seilschlaufe, die über dem Haken einer Kuh hängt. Die Kuh halb herumdrehen, bis der Haken nach vorn zeigt,
      schwingen und mit dem Seil zur nächsten Kuh springen und einhängen. Noch einmal drehen, mit dem Seil an die Stange und ab auf die Plattform. */
      P(x,x+3.5,0);const rx=x+5.4;B({kind:'rope',ring:true,x:rx,y:N.TRUSS,L:4.6});let cx=rx;o.cows.forEach((d,j)=>{cx+=d;B({kind:'hook',cow:true,x:cx,y:4.5,Lg:N.ROPE_L,L:N.ROPE_L+N.ARM,pre:j?null:'rope'})});
      const bx=cx+o.db;B({kind:'bar',x:bx,y:3.3,L:N.ARM,amax:N.BAR_AU});x=bx+o.land}
    else if(o.k==='burg'){/* Burgsturm (Idee und Skizze vom Sohn des Spielers): an die hängende Zugbrücke springen, an den Griffen hochklettern, oben an die Stange. Dann löst die Brücke, sackt ab
      (Ruck mit Wisch nach oben abfangen) und klappt in die Waagrechte. Unter ihr nach vorn hangeln, auf eine Stange oder an den Burgturm springen und einmal außen herum klettern,
      zur nächsten Zugbrücke, am Ende über eine Stange zur Plattform. Jedes Teil lässt sich nur vom Teil davor greifen. Die Kraft gilt für eine Zugbrücke samt dem Teil danach, an der nächsten Brücke ist sie wieder voll. */
      P(x,x+3.5,0);let ax,need;
      if(o.start==='tramp'){const t0=x+3.5+o.g0;P(t0,t0+1.4,0,{tramp:true});ax=t0+1.4+o.d0}
      else{const bx=x+5.2;B({kind:'bar',x:bx,y:3.4,L:N.ARM,amax:N.BAR_AU});need=C.bars.length-1;ax=bx+o.d0}
      o.trans.concat([null]).forEach((tr,j)=>{const hy=N.BW_HY,H=N.BW_H,yu=hy-N.BW_SAG-.15;
        B({kind:'bwall',x:ax,hy,H,grips:Array.from({length:Math.round((H-.35-.45)/N.BW_GAP)+1},(_,i)=>hy-H+.35+i*N.BW_GAP),segs:[[ax+.1,yu,ax+H-.05,yu]],need,g:'burg'+i+'_'+j});
        need=C.bars.length-1;const ex=ax+H;
        if(tr==='bar'){const bx=ex+o.tg[j];B({kind:'bar',x:bx,y:3.9,L:N.ARM,need});need=C.bars.length-1;ax=bx+o.tw[j]}
        else if(tr==='block'){const xl=ex+o.tg[j]+.1,xr=xl+1.5;B({kind:'bblock',xl,xr,x:(xl+xr)/2,yr:4.3,yb:2.8,D:N.BK_D,need,g:'burg'+i+'_'+j});need=C.bars.length-1;ax=xr+o.tw[j]}
        else{const bx=ex+o.tg[j];B({kind:'bar',x:bx,y:3.9,L:N.ARM,amax:N.BAR_AU,need});P(bx+o.land,bx+o.land+5,0);x=bx+o.land+5}})}
    else if(o.k==='rjagd'){/* Ringjagd: am ersten Haken den Ring greifen, schwingen, mit dem Ring in der Hand zum nächsten Haken springen und einhängen.
      An manchen Haken hängt schon ein Ring: den greift man und lässt den eigenen fallen. Vom letzten Haken auf die Plattform. */
      P(x,x+3.5,0);let hx=x+5.2;o.hooks.forEach(([d,dy,pre],j)=>{hx+=d;B({kind:'hook',x:hx,y:3.6+dy,Lg:N.RING_L,L:N.RING_L+N.ARM,pre:pre?'ring':null})});x=hx+o.land}
    else if(o.k==='saber'){/* Säbelzahn-Flieger: drei Achsen hängen von der Decke, an jeder dreht sich ein waagrechter Säbelzahn wie ein Propeller, darunter ein Griff.
      Die Zähne stehen still, bis man den ersten greift, dann drehen alle, benachbarte gegenläufig wie Zahnräder. Der erste zeigt zum Start.
      Mitfahren bis ans andere Ende, dort im richtigen Moment loslassen und den nächsten, etwas tiefer hängenden Griff fassen. Vom letzten aufs Podest fallen lassen. */
      P(x,x+3.5,1);const sg=C.bars.length;let cx=x+3.5+o.d0+N.SAB_R,gy=3.85,p=Math.PI,sd=1;
      o.ds.forEach((d,j)=>{if(j){cx+=d;gy-=o.dy[j];p=Math.PI-p+o.dl[j];sd=-sd}B({kind:'saber',x:cx,gy,hy:gy+N.SAB_G,R:N.SAB_R,p0:p,s:sd,w:o.w||N.SAB_W,sg,g:'sab'+j})});
      const px=cx+N.SAB_R+o.pl,pod=Math.max(.3,gy-N.REACH-.3);P(px,px+3,pod,{ledge:true,deck:true,pole:true});P(px+3,px+8,0);x=px+8}
    else if(o.k==='hlab'){/* Hangel-Labyrinth: kurze Stangen in verschiedenen Winkeln und Höhen hängen an der Decke. An jeder entlanghangeln,
      am Ende zur nächsten greifen: kurze Lücken gehen direkt, weite nur mit Pendeln nach vorn. Bergauf kostet mehr Kraft. */
      P(x,x+3.5,0);let hx=x+3.5+1.5,hy=o.y0;const segs=o.segs.map(([len,a,gx,gy],j)=>{if(j){hx+=gx;hy+=gy}const sg=[hx,hy,hx+len*Math.cos(a),hy+len*Math.sin(a)];hx=sg[2];hy=sg[3];return sg});
      B({kind:'hlab',segs,x:segs[0][0],y:segs[0][1]});x=hx+o.land}
    else if(o.k==='pizza'){/* Pizza-Party: Seil, feste Schwingstange, Pizzastück an der Wand, Rand oben, Spitze unten. Hochschnellen dreht es einmal halb herum,
      im Fallen greift man unten an den Seiten des umgedrehten Stücks. Von dort ein Sprung an die nächste Stange, zum nächsten Stück, nach dem letzten auf die Landeplattform.
      o.ps: je Stück Abstand von der Stange, Höhe des Rands über der Stange, Trägheit (das zweite Stück ist etwas schwerer zu drehen) */
      P(x,x+3.5,0);const rx=x+5.6;B({kind:'rope',x:rx,y:N.TRUSS,L:N.TRUSS-2.9+N.ARM,amax:N.PZ_RA});let bx=rx+o.rb,by=o.by,cx=0,ly=0;const T=.35;
      o.ps.forEach(([bp,dy,rot],j)=>{if(j){bx=cx+N.PZ_VX*T;by=ly+N.PZ_VY*T-N.G/2*T*T}B({kind:'bar',x:bx,y:by,L:N.ARM,amax:j?N.PZ_BA2:N.PZ_BA});const top=by+dy,px=bx+bp;
        B({kind:'pizza',x:px,y:top-N.PZ_L,inert:rot,g:j});cx=px;ly=top-2*N.PZ_L+N.PZ_LOW});
      P(cx+1.6,cx+6.5,0);x=cx+6.5}
    else if(o.k==='rlog'||o.k==='whirl')x=ninjaSpinPiece(o,x,P,B);
    else if(o.k==='kork'){/* Korkenzieher: Griffe an Gewindespindeln, siehe NINJA_KO */P(x,x+3.5,1);let bx=x+3.5+1.8;o.ys.forEach((y,j)=>{if(j)bx+=o.ds[j-1];B({kind:'kork',x:bx,y,L:N.ARM})});x=bx+o.land}
    else if(o.k==='curve'){/* Kurvenrutschen: erst flach, dann steil, unten eine Senke, am Ende wieder hoch. Rechtzeitig loslassen. */
      P(x,x+3.5,0);const p0=x+3.5+1.2;P(p0,p0+3,.9);let sx=p0+3+1.6,sy=4.8;o.rails.forEach(([L,D,rise],j)=>{B({kind:'slide',curve:true,x0:sx,y0:sy,x1:sx+L,y1:sy-D*(1-rise),D,rise});const ey=sy-D*(1-rise);sx+=L+o.g;sy=ey+o.up});
      x=sx-o.g+o.land}
    return x};
  /* Teile, die nach einem Stück dazukamen, gehören zu Weg a oder b der Split Decision */
  const tag=(t,np,nb)=>{for(let j=np;j<C.plat.length;j++)C.plat[j].alt=t;for(let j=nb;j<C.bars.length;j++)C.bars[j].alt=t};
  list.forEach((o,i)=>{const z={id:o.k+i,type:o.k,name:o.name||NINJA_KINDS[o.k],x0:x,cp:x+(i?.6:1)};
    if(o.link&&i){/* ohne Plattform weiter: Verbindungsstange, dann das Hindernis ohne seinen Anlauf. Nach einem Sturz geht es an der letzten Plattform davor weiter. */
      const pv=list[i-1],pz=C.zones[i-1],bx=x-pv.land+ninjaLinkOut(pv.k);B({kind:'bar',x:bx,y:NINJA_LINK.Y,L:N.ARM,amax:N.BAR_AU,link:true});
      const np=C.plat.length,nb=C.bars.length;piece(o,0,{},i);const g=C.bars[nb],off=g.hooks?g.hooks[0][0]:g.plates?g.plates[0].path[0][0]:g.x0!==undefined?g.x0:g.x;C.plat.length=np;C.bars.length=nb;
      x=piece(o,bx+ninjaLinkIn(o.k)-off,z,i);C.plat.splice(np,1);pz.x1=z.x0=bx-.6;z.cp=pz.cp;z.link=true;z.x1=x;C.zones.push(z);return}
    /* Zusätzlicher Anlauf vor jedem Hindernis, damit man sich etwa eine Sekunde auf das nächste einstellen kann */
    const lead=['wall','goal','split','kamin','ropeend','rtower','combo'].includes(o.k)?0:i?5.5:6;if(lead){P(x,x+lead,0);x+=lead}
    if(o.k==='split'){P(x,x+4,0);z.pick=true;z.opts=[o.a.k,o.b.k];let np=C.plat.length,nb=C.bars.length;const xa=piece(o.a,x+4,{},i);tag('a',np,nb);np=C.plat.length;nb=C.bars.length;const xb=piece(o.b,x+4,{},i);tag('b',np,nb);
      const e=Math.max(xa,xb);if(xa<e)P(xa,e,0,{alt:'a'});if(xb<e)P(xb,e,0,{alt:'b'});x=e}
    else x=piece(o,x,z,i);
    if(z.x1===undefined)z.x1=((o.k==='wall'&&!o.mid)||['goal','kamin','ropeend'].includes(o.k))?1e9:x;C.zones.push(z)});
  return C}
/* Der feste Trainingsparcours */
function ninjaTrain(){const C=ninjaBuild([{k:'steps',run:7,isl:[[2.8,1.8],[2.8,1.8],[2.8,1.8],[2.8,1.8]],gap:2.8},{k:'beam',len:12},{k:'bars',bars:[[0,3.1],[3,3.1],[3,3.1],[3,3.1]],land:2},{k:'wall',run:11,h:4.6,mega:true}]);C.id='train';C.name='Trainingsparcours';return C}
/* Zufällige Maße für ein Hindernis */
function ninjaParts(k,r,n){/* n: gewünschte Anzahl der Einheiten (siehe NINJA_REP), sonst zufällig wie üblich */const cnt=d=>n||d;
  if(k==='steps')return{k,run:5,isl:Array.from({length:cnt(3+Math.floor(r()*3))},()=>[2.4+r()*.7,1.4+r()*.6,0]),gap:2.4+r()*.6};
  if(k==='stairs'){let y=0;const isl=[];for(let j=0;j<4;j++){const ny=Math.max(0,Math.min(1.2,y+(r()<.6?.4:-.4)));isl.push([(ny>y?2.0:ny<y?2.7:2.4)+r()*.5,1.5+r()*.5,ny]);y=ny}return{k,run:5,isl,gap:(y>0?2.8:2.4)+r()*.4}}
  if(k==='chaos'){/* Abstand von Ballmitte zu Ballmitte ist ungefähr die Sprungweite, damit der Zeitpunkt zählt */let y=.4;const balls=[];const n=cnt(3+Math.floor(r()*2)),fly=(a,b)=>NINJA.RUN*(NINJA.JUMP+Math.sqrt(NINJA.JUMP**2+2*NINJA.G*(a-b)))/NINJA.G;
    for(let j=0;j<n;j++){const ny=Math.max(.3,Math.min(1,y+(r()-.5)*.5));balls.push([j?fly(y,ny)-1.6+(r()-.5)*.7:2.0+r()*.5,ny,r()<.5?1:-1]);y=ny}return{k,run:5,balls,gap:2.0+r()*.6}}
  if(k==='beam')return{k,len:9+r()*5};
  if(k==='roll')return{k,len:8+r()*4};
  if(k==='bars')return{k,bars:Array.from({length:cnt(3+Math.floor(r()*3))},(_,j)=>[2.7+r()*.6,3.1+(j?(r()-.5)*.5:0)]),land:2};
  if(k==='rope')return{k,land:5.4+r()*1.2,gy:2.9};
  if(k==='rings')return{k,rings:Array.from({length:cnt(3+Math.floor(r()*2))},()=>3.4+r()*.6),land:4.6+r()*.8};
  if(k==='tramp')return{k,gap:2.6+r()*.5,gap2:1.3+r()*.8,h:1.6+r()*.5,ledge:2.6+r()};
  if(k==='surf')return{k,len:5.5,rise:1.5+r()*.3,hx:1.4+r()*.4,sy:4.7,rl:7+r()*3,drop:1.2+r()*.6};
  if(k==='ladder')return{k,n:cnt(5+Math.floor(r()*3)),y0:3};
  if(k==='ladx')return{k,n:2+Math.floor(r()*2),f:['glasses','bars','ledges'][Math.floor(r()*3)]};
  if(k==='tower')return{k,n:20,y0:3};if(k==='rtower')return{k,H:20};if(k==='combo')return{k,H1:15,n:16};
  if(k==='ledges')return{k,boards:Array.from({length:cnt(2+Math.floor(r()*2))},()=>[2.2+r()*.8,3.1+(r()-.5)*.4,1.4+r()*.5]),land:1.6};
  if(k==='wall')return{k,run:11,h:4.6,mega:true};
  if(k==='drums')return{k,n:cnt(2),d0:2.2+r()*.3,gap:.4+r()*.15,land:2.4};
  if(k==='wheels')return{k,d0:2.6+r()*.2,cy:4.1,cx:Array.from({length:cnt(3)},(_,j)=>j?2+r()*.08:0),dx:1.3+r()*.15,land:2.6};
  if(k==='monkey')return{k,gap:2.7+r()*.3,d0:2.6+r()*.3,y:4.8,lads:Array.from({length:cnt(2)},(_,j)=>[4,j?(j%2?.22+r()*.1:0):0]),lg:1.5+r()*.3,land:2.4};
  if(k==='bag')return{k,rd:3.4+r()*.4};
  if(k==="trapeze")return{k,sx:2.9,nd:4+r()*.3,nl:4.5+r()*1.5,ny:4.3};
  if(k==='curve')return{k,rails:[[7+r()*1.5,1.5+r()*.15,.3],[6.5+r()*1.5,1+r()*.1,.32]],g:1.6,up:-.1,land:.7};
  if(k==='wallmid')return{k:'wall',mid:true,run:11,h:r()<.5?4.25:4.6};
  if(k==='log')return{k,sx:3,A:.14+r()*.06,ph:r()*6.28,ld:2+r()*.3};
  if(k==='maze'){const segs=[],n=2+Math.floor(r()*2);let y=0;for(let j=0;j<n;j++){segs.push([1+r()*.4,0]);const dy=y>0?-.7:r()<.6?.7:0;y+=dy;if(dy)segs.push([0,dy])}segs.push([1.1+r()*.4,0]);return{k,segs,land:1.8}}
  if(k==='window')return{k,bars:Array.from({length:cnt(4)},(_,j)=>[2.7+r()*.3,j%2?3.6+r()*.15:3]),land:2};
  if(k==='domino')return{k,gaps:Array.from({length:cnt(4+Math.floor(r()*2))},()=>2.3+r()*.2),gap:2.3};
  if(k==='planks')return{k,kicks:Array.from({length:4},(_,j)=>(j%2?1:-1)*(.8+r()*.6))};
  if(k==='sling')return{k,d:4.6+r()*.8};
  if(k==='mikado')return{k,p0:2.3+r()*.2,ps:Array.from({length:cnt(4)},(_,j)=>j?2.2+r()*.2:0),land:2.4};
  if(k==='rodeo')return{k,cows:Array.from({length:cnt(2)},(_,j)=>j?3.7+r()*.4:2.9+r()*.3),db:2.6+r()*.3,land:3.2};
  if(k==='burg'){/* Burgsturm: Start mit Trampolin oder Schwingstange, n Zugbrücken, dazwischen Stange oder Burgturm */const n=cnt(2);
    return{k,start:r()<.5?'tramp':'bar',g0:1.2+r()*.3,d0:2.6+r()*.3,trans:Array.from({length:n-1},()=>r()<.5?'block':'bar'),tg:Array.from({length:n},()=>1.7+r()*.3),tw:Array.from({length:n},()=>1.9+r()*.3),land:2.6}}
  if(k==='rjagd'){const n=cnt(r()<.3?5:4),u=n>2?2+Math.floor(r()*(n-2)):1;return{k,hooks:Array.from({length:n},(_,j)=>[j?2.3+r()*.35:0,j?(r()-.5)*.5:0,!j||j===u||(j>1&&r()<.3)]),land:2}}
  if(k==='saber'){const n=cnt(3),dl=()=>(r()<.5?-1:1)*(.05+r()*.13);return{k,d0:1.3+r()*.3,ds:Array.from({length:n},(_,j)=>j?2+r()*.1:0),dy:Array.from({length:n},(_,j)=>j?.3+r()*.1:0),dl:Array.from({length:n},(_,j)=>j?dl():0),pl:-.04+r()*.08}}
  /* Hangel-Labyrinth: Stangen von 1 bis 1,5 m, bis 35 Grad schräg, Hände zwischen 2,9 und 4 m Höhe. Jede zweite Lücke ist weit und braucht Pendeln. */
  if(k==='hlab'){const n=cnt(4+Math.floor(r()*2)),segs=[];let y=3.3;for(let j=0;j<n;j++){const len=1+r()*.5;let a=(r()-.5)*1.2;if(y+len*Math.sin(a)>4||y+len*Math.sin(a)<2.9)a=-a;y+=len*Math.sin(a);
      const far=j%2===1,gx=j?(far?.68+r()*.17:.3+r()*.15):0,gy=j?(r()-.5)*.4:0;y+=gy;if(y>4){y-=2*gy}segs.push([len,a,gx,gy])}return{k,y0:3.3,segs,land:1.5}}
  if(k==='pizza')return{k,rb:3.6,by:3.3,ps:Array.from({length:cnt(2)},(_,j)=>[2.5+r()*.4,.15+r()*.2,1+Math.min(j,3)*.08+r()*.07])};
  /* Stangenflug in vier Varianten: flach, Aufstieg auf ein Podest, Brücke hoch und runter, Wellen auf und ab. Aufwärts höchstens 0,45 m je Auflage (der Testläufer schafft 0,5), abwärts dafür weiter. */
  if(k==='flybar'){const v=Math.floor(r()*4),n=3+Math.floor(r()*2),A=(a,b)=>a+r()*(b-a);
    if(v===1)return{k,name:'Stangenflug aufwärts',y0:4,ds:Array.from({length:n},()=>A(2.05,2.5)),hs:Array.from({length:n},()=>A(.25,.45)),pod:2.6};
    if(v===2){const up=Math.ceil(n/2),hs=Array.from({length:n},(_,j)=>j<up?A(.25,.4):-A(.35,.6));return{k,name:'Stangenflug-Brücke',y0:4.5,ds:hs.map(h=>h>0?A(2.1,2.5):A(2.4,2.9)),hs,land:2.1}}
    if(v===3){const hs=Array.from({length:n},(_,j)=>j%2?-A(.35,.55):A(.25,.4));return{k,name:'Stangenflug-Wellen',y0:4.8,ds:hs.map(h=>h>0?A(2.05,2.4):A(2.3,2.8)),hs,land:2.1}}
    return{k,ds:Array.from({length:n},()=>A(2,2.45)),land:2.1}}
  if(k==='stamp')return{k,ys:[3.7,3.4,3.1],ds:[2.3+r()*.3,2.3+r()*.3],land:2.1};
  if(k==='drip'){const plates=Array.from({length:3},(_,j)=>{const segs=[],y0=3.4+(r()-.5)*.3;let y=0;const n=2+Math.floor(r()*2);for(let q=0;q<n;q++){segs.push([.45+r()*.25,0]);const dy=y>0?-.35:r()<.5?.35:0;if(dy){segs.push([0,dy]);y+=dy}}segs.push([.35,0]);return{y:y0,segs,gap:.55+r()*.15}});return{k,plates,land:1}}
  if(k==='glasses')return{k,n:4+Math.floor(r()*2),land:.9};
  if(k==='qsteps')return{k,ds:Array.from({length:5},()=>2.5+r()*.4)};
  if(k==='tpole')return{k};if(k==='lgrip')return{k};
  if(k==='rlog'||k==='whirl')return ninjaSpinParts(k,r);
  if(k==='kork'){const n=cnt(2);return{k,ys:Array.from({length:n},(_,j)=>ninjaKoY(j)),ds:Array.from({length:n-1},()=>2.4+r()*.3),land:2.2}}
  if(k==='kamin')return{k,run:6,H:10,blocks:[]};
  if(k==='ropeend')return{k,H:10};
  if(k==='split'){const p=a=>a[Math.floor(r()*a.length)];return{k,a:ninjaParts(p(['bars','rope','rings']),r),b:ninjaParts(p(['beam','roll','chaos','domino']),r)}}return{k}}
/* Bauplan für einen Zufallsparcours: Anzahl, erlaubte Hindernisse, erstes Hindernis, Ende.
   Familien gleicher Art kommen nur einmal vor, gleiche Hindernisse nie direkt hintereinander. */
const NINJA_ALL=['burg','saber','hlab','rodeo','rjagd','steps','stairs','chaos','beam','roll','tramp','bars','rope','rings','ladder','ledges','surf','drums','monkey','wheels','bag','trapeze','curve','log','maze','window','domino','planks','sling','mikado','flybar','stamp','drip','glasses','qsteps','tpole','lgrip'];
const NINJA_FAM={steps:'jump',stairs:'jump',qsteps:'jump',beam:'bal',roll:'bal',planks:'bal',log:'swing',trapeze:'swing'};
const NINJA_HANG=['burg','rodeo','rjagd','saber','hlab','pizza','bars','rope','rings','ladder','ledges','surf','drums','monkey','wheels','bag','trapeze','curve','maze','window','sling','mikado','flybar','stamp','drip','glasses','ladx'];
/* Plätze für die Dramaturgie: Arten (mit Leerzeichen getrennt, leer heißt jede) und Schwierigkeit von bis */
const NINJA_SL=(t,a,b,o)=>Object.assign({t:t?t.split(' '):null,lv:[a,b]},o||{});
/* Parcours des Tages wie eine Vorrunde: leichter Einstieg, Filter, Balance, Kraft, manchmal noch Balance, zum Schluss ein schweres */
const NINJA_SPEC={id:'day',n:[5,6],slots:[NINJA_SL('jump',1,1),NINJA_SL('swing',2,2),NINJA_SL('bal',2,3),NINJA_SL('kraft',2,3),NINJA_SL('bal jump',2,3,{opt:.5}),NINJA_SL(null,3,5)],pool:NINJA_ALL,split:.4,end:{k:['wall','wall','wall','kamin','ropeend'],h:[4.25,4.6,4.6,5]}};
/* Einfache Hindernisse gibt es nur als Einstieg, die schwersten nur am Ende des Tagesparcours oder im Turnier ab Stage 2.
   spec.hard: 'any' überall, 'last' nur als letztes Hindernis vor dem Ziel, sonst gar nicht. spec.ex: im Turnier schon gelaufene Hindernisse. */
const NINJA_EASY=['steps','qsteps','stairs','tpole','lgrip'],NINJA_HARD=['flybar','stamp','drip','glasses','mikado','trapeze','sling'];
/* Verschärfte Fassung für Hindernisse, die im Turnier schon in einer früheren Runde vorkamen */
function ninjaHarder(o,r){const k=o.k,last=a=>a[a.length-1];
  if(k==='beam'||k==='roll')o.len+=4;else if(k==='bars')o.bars.push([2.9+r()*.3,3.1],[2.9+r()*.3,3.1+(r()-.5)*.4]);else if(k==='rings')o.rings.push(3.7,3.7);else if(k==='rope')o.land+=.5;
  else if(k==='tramp')o.gap+=.3;else if(k==='surf')o.rl+=2;else if(k==='ledges'){o.boards.push([2.6,3.1,1.6]);o.boards.forEach(b=>b[0]+=.4)}else if(k==='drums')o.n=3;
  else if(k==='wheels'){o.cx.push(2.05)}else if(k==='monkey')o.lads.push([4,.3]);else if(k==='window')o.bars.push([2.9,3],[2.9,3.65]);else if(k==='domino')o.gaps.push(2.4,2.4);
  else if(k==='planks'){o.kicks=o.kicks.map(q=>q*1.25);o.kicks.push(1.1,-1.1)}else if(k==='bag')o.rd+=.3;else if(k==='maze')o.segs.splice(-1,0,[0,.7],[1.2,0],[0,-.7]);
  else if(k==='chaos')o.balls.push([last(o.balls)[0],Math.max(.3,last(o.balls)[1]-.2),-last(o.balls)[2]]);else if(k==='log')o.A+=.04;else if(k==='curve')o.rails[1][0]+=1;
  if(k==='rlog'||k==='whirl')ninjaSpinHarder(o);else if(k==='kork'){o.ys.push(ninjaKoY(o.ys.length));o.ds.push(2.4+r()*.3)}else if(k==='rodeo')o.cows.push(3.9);else if(k==='burg'){o.trans.push(r()<.5?'block':'bar');o.tg.push(1.7);o.tw.push(2)}else if(k==='pizza'){const j=o.ps.length;o.ps.push([2.6+r()*.3,.15+r()*.2,1+Math.min(j,3)*.08+r()*.07])}else if(k==='mikado')o.ps.push(2.3);else if(k==='rjagd')o.hooks.push([2.2,.2,false],[2.1,-.2,true]);else if(k==='saber'){o.ds.push(2.05);o.dy.push(.3);o.dl.push(r()<.5?-.12:.12);o.w=NINJA.SAB_W*1.12}else if(k==='hlab'){const y=o.segs.reduce((v,[l,a,,gy])=>v+gy+l*Math.sin(a),o.y0);o.segs.push([1.3,y+.62>4?-.45:.45,.8,0])}
  o.name=(NINJA_KINDS[k]||k)+' XL';o.xl=true;return o}
/* Dramaturgie wie bei Ninja Warrior. Jedes Hindernis hat eine Art (NINJA_TYPE: jump Sprung, bal Balance, swing Schwingen, kraft Hangeln und Kraft, dreh Geschick und Schwindel)
   und eine Schwierigkeit (NINJA_TIER: 1 Einstieg, 2 Filter mit Geschick, 3 mittel, 4 schwer auf Stage-1-Niveau, 5 Finalniveau).
   Grundlage sind die Erfolgsquoten mit Probespielern (tools/ninja-probe.js, Dezember 2026, Normal, geübt/Profi): Pizza-Party 30/65 Prozent,
   Hangel-Mikado 45/45, Stempel 70/80, Hangelstangen 70/95, Surfbrett 80/90, Chaosbälle, Ringschaukel, Kurvenrutsche, Hangel-Fenster, Stangenflug 80 bis 85/90 bis 100,
   alle übrigen über 95. Neu: Hangel-Labyrinth 95/100 (vor allem Kraft). Nach Schwunggrenze und Umbau: Ringjagd 85/100, Rodeo 45/90, Säbelzahn-Flieger 100/100 (Einsteiger 85).
   Balance und Ausdauer bildet der Probespieler nur grob nach, dort zählt die Rolle im echten Parcours mehr. */
const NINJA_TYPE={steps:'jump',stairs:'jump',qsteps:'jump',tpole:'jump',domino:'jump',tramp:'jump',chaos:'jump',
  beam:'bal',roll:'bal',planks:'bal',log:'bal',rlog:'dreh',whirl:'dreh',
  surf:'swing',lgrip:'swing',saber:'swing',rodeo:'swing',rjagd:'swing',rope:'swing',trapeze:'swing',bag:'swing',rings:'swing',wheels:'swing',curve:'swing',bars:'swing',sling:'swing',stamp:'swing',kork:'swing',pizza:'swing',
  burg:'kraft',flybar:'kraft',hlab:'kraft',ladder:'kraft',ladx:'kraft',ledges:'kraft',drums:'kraft',monkey:'kraft',maze:'kraft',window:'kraft',glasses:'kraft',drip:'kraft',mikado:'kraft'};
const NINJA_TIER={steps:1,stairs:1,qsteps:1,tpole:1,domino:1,tramp:1,lgrip:1,
  chaos:2,beam:2,roll:2,planks:2,rope:2,trapeze:2,bag:2,rings:2,wheels:2,curve:2,
  log:3,surf:3,bars:3,sling:3,ladder:3,ledges:3,drums:3,monkey:3,maze:3,window:3,glasses:3,drip:3,
  hlab:3,saber:3,rlog:4,whirl:4,rjagd:4,flybar:4,stamp:4,mikado:4,ladx:4,
  pizza:5,rodeo:5,burg:5,kork:5};
/* Hindernisse, die es nur in bestimmten Runden gibt, und wie oft (Anteil der Parcours dieser Runde, in denen sie überhaupt in Frage kommen) */
const NINJA_ONLY={pizza:['f3'],burg:['f1','f2','f3']},NINJA_ONLY_P={pizza:.4,burg:.45};
/* Plätze füllen: jeder Platz sagt, welche Arten (t) und welche Schwierigkeit (lv: von, bis) er will, oder nennt Hindernisse (k).
   Erst frische Hindernisse, dann im Turnier schon gelaufene als XL. Findet sich nichts, wird der Bereich um eine Stufe geweitet, dann die Art freigegeben.
   spec.min: keine leichteren Hindernisse in dieser Runde. */
/* Rollstamm und Wirbelrad (dreh) sind ein Filter vor dem Schluss, nie selbst das letzte Hindernis.
   Ein Platz darf mit min leichtere Hindernisse zulassen als die Runde, die kommen dann als XL. */
function ninjaSlots(r,spec){const art=Object.assign({},NINJA_TYPE,spec.art),pick=a=>a[Math.floor(r()*a.length)],ex=spec.ex||[],ks=[],xl=new Set(),slots=spec.slots.filter(sl=>!sl.opt||r()<sl.opt).map(sl=>sl.or&&r()<sl.or[1]?Object.assign({},sl,{t:[sl.or[0]]}):sl),
    /* spec.fest: Balance und Sprünge nur auf Plätzen, die sie nennen, auch wenn der Vorrat knapp wird */darf=(k,sl)=>!spec.fest||!['bal','jump','dreh'].includes(art[k])||(sl.t&&sl.t.includes(art[k])),
    sw=k=>k==='ladder'&&ex.includes('ladder')?'ladx':k,fam=k=>NINJA_FAM[k]&&ks.some(q=>NINJA_FAM[q]===NINJA_FAM[k]),
    pool=Object.keys(NINJA_TIER).filter(k=>k!=='ladx'&&(!NINJA_ONLY[k]||(NINJA_ONLY[k].includes(spec.id)&&r()<(NINJA_ONLY_P[k]||1)))&&NINJA_TIER[k]>=Math.min(spec.min||1,...slots.map(sl=>sl.min||9))&&(!spec.not||!spec.not.includes(k)));
  for(const sl of slots){let got=null;
    for(let w=0;w<4&&!got;w++)for(const fresh of[true,false]){if(got)break;for(const strict of[true,false]){
      const c=(sl.k||pool).map(sw).filter(k=>{const t=NINJA_TIER[k];if(ks.includes(k)||(fresh?ex.includes(k):!ex.includes(k)||(k==='ladx'&&!sl.k)||NINJA_ONLY[k])||(strict&&fam(k))||(sl.not&&sl.not.includes(k)))return false;/* Sonderhindernisse (nur in bestimmten Runden) kommen je Turnier höchstens einmal, nie als Wiederholung */if(sl.k)return true;
        const lo=sl.lv[0]-(w===1||w===3?1:0),hi=sl.lv[1]+(w===1||w===3?1:0);return t>=Math.max(lo,sl.min||spec.min||1)&&t<=hi&&darf(k,sl)&&(w>=2||!sl.t||sl.t.includes(art[k]))});
      if(c.length){got=pick(c);if(sl===slots[slots.length-1]&&art[got]==='dreh'){const e=c.filter(k=>art[k]!=='dreh');if(!e.length){got=null;continue}got=pick(e)}if(!fresh)xl.add(got);break}}}
    if(!got){got=pick(pool.filter(k=>!ks.includes(k)&&darf(k,sl)&&NINJA_TIER[k]>=(spec.min||1)));if(ex.includes(got))xl.add(got)}if(NINJA_TIER[got]<(spec.min||1))xl.add(got);ks.push(got)}
  return{ks,xl}}
function ninjaPick(r,spec){spec=spec||NINJA_SPEC;const pick=a=>a[Math.floor(r()*a.length)],ex=spec.ex||[];let ks=[],xl=new Set(),n,fresh=[];
  if(spec.slots){({ks,xl}=ninjaSlots(r,spec));n=ks.length}else{
  const[n0,n1]=spec.n,swap=a=>a.map(k=>k==='ladder'&&ex.includes('ladder')?'ladx':k),or=(a,b)=>a.length?a:b,tier=k=>!NINJA_EASY.includes(k)&&(spec.hard==='any'||!NINJA_HARD.includes(k));n=n0+Math.floor(r()*(n1-n0+1));
  const first=swap(spec.first||spec.pool),f1=first.filter(k=>!ex.includes(k));const all=[...new Set(swap(spec.pool).filter(tier))],stale=all.filter(k=>ex.includes(k)&&k!=='ladx');fresh=all.filter(k=>!ex.includes(k));
  if(n>0){const k=pick(or(f1,first));ks.push(k);if(ex.includes(k))xl.add(k)}
  /* erst frische Hindernisse, dann verschärfte Wiederholungen, gleiche Familie möglichst nicht doppelt */
  const fam=k=>NINJA_FAM[k]&&ks.some(q=>NINJA_FAM[q]===NINJA_FAM[k]),next=()=>{for(const src of[fresh,stale])for(const strict of[true,false]){const c=src.filter(k=>!ks.includes(k)&&(!strict||!fam(k)));if(c.length)return[pick(c),src===stale]}return[pick(or(all,spec.pool)),true]};
  while(ks.length<n){const[k,st]=next();ks.push(k);if(st)xl.add(k)}
  if(n>1&&!ks.some(k=>NINJA_HANG.includes(k))){const h=fresh.filter(k=>NINJA_HANG.includes(k)&&!ks.includes(k));if(h.length)ks[1+Math.floor(r()*(n-1))]=pick(h)}
  if(spec.hard==='last'&&n>2&&r()<.55){const h=NINJA_HARD.filter(k=>!ks.includes(k)&&!ex.includes(k));if(h.length)ks[n-1]=pick(h)}
  }
  const cn=k=>spec.cnt&&spec.cnt[k],list=ks.map(k=>xl.has(k)?ninjaHarder(ninjaParts(k,r,cn(k)),r):ninjaParts(k,r,cn(k))),e=spec.end;
  /* Split Decision: ersetzt ein Hindernis in der Mitte durch die Wahl zwischen Hangeln und Balance */
  if(spec.split&&n>=3&&r()<spec.split){const sfB=!!spec.art&&spec.art.surf==='bal',mt=a=>{const f=a.filter(k=>NINJA_TIER[k]>=(spec.min||1));return f.length?f:a},A=mt(['bars','rope','rings','wheels','window','curve','trapeze','bag','ledges','monkey','sling',...(sfB?[]:['surf'])]),B=mt(['beam','roll','chaos','domino','planks',...(sfB?['surf']:[]),'log','rlog','whirl']),alt=X=>{const f=X.filter(k=>!ks.includes(k)&&!ex.includes(k));if(f.length){const q=pick(f),o=ninjaParts(q,r);return NINJA_TIER[q]<(spec.min||1)?ninjaHarder(o,r):o}const g=X.filter(k=>!ks.includes(k));if(!g.length)return null;const q=pick(g);return ex.includes(q)?ninjaHarder(ninjaParts(q,r),r):ninjaParts(q,r)};
    /* im Turnier steht sie auf dem Balance-Platz in der Mitte: wer nicht balancieren will, hangelt dort */const fx=(spec.slots||[]).findIndex(q=>q.sp),si=fx>=0?fx:1+Math.floor(r()*(n-2)),sa=alt(A),sb=alt(fx>=0?['beam','roll','planks',...(sfB?['surf']:[]),'log']:B);if(sa&&sb)list[si]={k:'split',a:sa,b:sb}}
  /* Wand zwischendurch: nur, wenn der Parcours nicht mit einer Wand endet */
  if(spec.mid&&spec.end.k!=='wall'&&n>=4&&r()<spec.mid)list.splice(2+Math.floor(r()*(n-3)),0,ninjaParts('wallmid',r));
  const ek=Array.isArray(e.k)?pick(e.k):e.k,last=ek==='wall'?{k:'wall',run:11,h:pick(e.h),mega:true}:ninjaParts(ek,r);if(ek==='kamin'&&e.blocks)last.blocks=[4.3,7.3];
  /* direkte Übergänge: zufällige Paare, die sich über eine Stange verbinden lassen */
  if(spec.link){const c=list.map((o,i)=>i).filter(i=>i&&NINJA_LINK.out[list[i-1].k]&&!list[i-1].pod&&NINJA_LINK.in[list[i].k]);for(let q=0;q<spec.link&&c.length;q++){const o=list[c.splice(Math.floor(r()*c.length),1)[0]];o.link=true;if(o.k==='burg')o.start='bar'}}
  list.push(last);return list}
function ninjaGen(seed,spec){const r=mulberry32(seed>>>0);for(let i=0;i<40;i++){const L=ninjaPick(r,spec);if(spec&&spec.link&&i<30&&L.filter(o=>o.link).length<spec.link)continue;const C=ninjaBuild(L);C.kinds=L.flatMap(o=>o.k==="split"?[o.a.k,o.b.k]:[o.k]);C.xls=L.flatMap(o=>o.k==="split"?[o.a,o.b]:[o]).filter(o=>o.xl).map(o=>o.k);if(ninjaSolve(C,2,{split:'a',wall:'wall'})&&(!C.zones.some(z=>z.type==='split')||ninjaSolve(C,2,{split:'b',wall:'wall'}))){C.id='s'+(seed>>>0);return C}}const C=ninjaTrain();C.id='s'+(seed>>>0);return C}
/* Neue Hindernisse kommen erst ab einem Datum in den Parcours des Tages und ab einer Turnierwoche in die Staffel, damit sich laufende Parcours nicht ändern: [Datum, Woche] */
const NINJA_AB={kork:['2026-12-26',5]};
/* Umgeordnete Hindernisse behalten bis zum Stichtag in der Auslosung ihre alte Art: [alte Art, Datum, Woche] */
const NINJA_ART_AB={surf:['bal','2026-12-29',6],flybar:['swing','2026-12-29',6]};
/* vor(Datum, Woche) sagt, ob ein Parcours noch vor dem Stichtag liegt */
function ninjaNeu(spec,vor){const no=Object.keys(NINJA_AB).filter(k=>vor(...NINJA_AB[k])),al=Object.keys(NINJA_ART_AB).filter(k=>vor(NINJA_ART_AB[k][1],NINJA_ART_AB[k][2])),o={};if(no.length)o.not=[...(spec.not||[]),...no];if(al.length)o.art=Object.fromEntries(al.map(k=>[k,NINJA_ART_AB[k][0]]));return no.length||al.length?Object.assign({},spec,o):spec}
/* Parcours des Tages: gleicher Startwert für alle an einem Datum */
function ninjaDaily(date){const C=ninjaGen(hashStr('ninja-'+date),ninjaNeu(NINJA_SPEC,d=>date<d));C.id='d'+date;C.name='Parcours des Tages';return C}
/* Zählbare Einheiten für das Training: wie viele Kühe, Pizzastücke, Haken usw. hintereinander, als [Einzahl, Mehrzahl, kleinste, größte, übliche Anzahl im Wettkampf].
   Die größte Anzahl ist so gewählt, dass der Testläufer es auf Normal noch schafft (Säbelzähne hängen jeweils tiefer, an Brettern geht die Kraft aus). */
const NINJA_REP={kork:['Spindel','Spindeln',1,4,'2'],rodeo:['Kuh','Kühe',1,6,'2'],burg:['Zugbrücke','Zugbrücken',1,4,'2'],pizza:['Pizzastück','Pizzastücke',1,5,'2'],rjagd:['Haken','Haken',2,8,'4 bis 5'],saber:['Säbelzahn','Säbelzähne',2,5,'3'],hlab:['Stange','Stangen',2,7,'4 bis 5'],
  rings:['Ring','Ringe',2,8,'3 bis 4'],bars:['Stange','Stangen',2,8,'3 bis 5'],window:['Stange','Stangen',2,8,'4'],mikado:['Stange','Stangen',2,7,'4'],wheels:['Rad','Räder',2,6,'3'],drums:['Trommel','Trommeln',1,5,'2'],
  monkey:['Leiter','Leitern',1,4,'2'],ledges:['Brett','Bretter',1,4,'2 bis 3'],ladder:['Stufe','Stufen',2,12,'5 bis 7'],steps:['Insel','Inseln',2,7,'3 bis 5'],chaos:['Ball','Bälle',2,6,'3 bis 4'],domino:['Klotz','Klötze',2,8,'4 bis 5']};
/* übliche Anzahl eines Hindernisses (für die Voreinstellung im Training) */
function ninjaRepOf(o){const L={kork:'ys',burg:'tg',rodeo:'cows',pizza:'ps',rjagd:'hooks',saber:'ds',hlab:'segs',rings:'rings',bars:'bars',window:'bars',mikado:'ps',wheels:'cx',monkey:'lads',ledges:'boards',steps:'isl',chaos:'balls',domino:'gaps'}[o.k];return L?o[L].length:o.n}
/* Hindernistraining: ein Hindernis und dann das Ziel */
function ninjaPractice(k,seed,n){if(n&&NINJA_REP[k]){const R=NINJA_REP[k];n=Math.max(R[2],Math.min(R[3],Math.round(n)));
    /* mit gewählter Anzahl: erst lösbare Fassungen suchen, sonst trotzdem bauen (lange Reihen können an die Kraft gehen, das ist gewollt) */
    let C=ninjaGen(seed,{n:[1,1],pool:[k],first:[k],end:{k:'goal'},cnt:{[k]:n}});if(!C.kinds||!C.kinds.includes(k)){C=ninjaBuild([ninjaParts(k,mulberry32(seed),n),{k:'goal'}]);C.kinds=[k,'goal']}
    C.id='p'+k+'x'+n;C.name='Training: '+NINJA_KINDS[k]+' ×'+n;C.rep=n;return C}
  const C=k==='wall'?ninjaBuild([{k:'wall',run:11,h:4.6,mega:true}]):['kamin','ropeend','rtower','combo','tower'].includes(k)?ninjaBuild([Object.assign(ninjaParts(k,mulberry32(seed)),k==='kamin'?{blocks:[4.3,7.3]}:{})]):k==='split'?ninjaGen(seed,{n:[3,3],pool:['steps'],first:['steps'],split:1,end:{k:'goal'}}):ninjaGen(seed,{n:[1,1],pool:[k],first:[k],end:{k:'goal'}});C.id='p'+k;C.name='Training: '+NINJA_KINDS[k];return C}
/* Eigener Trainingsparcours: Hindernisse in gewählter Reihenfolge (leere Plätze zählen nicht), am Ende Buzzer oder ein Finale.
   Gleiche Auswahl ergibt gleiche Maße, damit Bestzeit und Geisterläufer vergleichbar bleiben. */
const NINJA_OWN_END=['goal','wall','kamin','ropeend','tower','rtower','combo'],NINJA_OWN_MAX=12;
/* Einstellungen je Platz: n Anzahl (NINJA_REP), x XL-Fassung, v Variante (NINJA_OWN_VAR), l direkt über eine Stange statt über eine Plattform. Ein Platz ohne Einstellungen ist einfach die Kennung. */
const NINJA_OWN_XL=['beam','roll','rope','tramp','surf','planks','bag','maze','log','curve','rlog','whirl'];
const NINJA_OWN_VAR={ladx:[['bars','Schwingstangen'],['ledges','Fingerleiste'],['glasses','Brillenweg']],flybar:[['0','Gerade'],['1','Aufwärts'],['2','Brücke'],['3','Wellen']],burg:[['tramp','Trampolin'],['bar','Schwingstange']]};
const NINJA_OWN_TMAX=600;
const ninjaOwnTime=t=>t>0?Math.max(5,Math.min(NINJA_OWN_TMAX,Math.round(t))):0;
/* Bringt einen Platz in Form: null für leer oder unbekannt, sonst {k,n,x,v,l} mit gültigen Werten */
function ninjaOwnItem(q){const o=typeof q==='string'?{k:q}:q;if(!o||typeof o.k!=='string'||!Object.hasOwn(NINJA_KINDS,o.k)||NINJA_OWN_END.includes(o.k))return null;const R=NINJA_REP[o.k],V=NINJA_OWN_VAR[o.k];
  return{k:o.k,n:R&&o.n>0?Math.max(R[2],Math.min(R[3],Math.round(o.n))):0,x:!!o.x&&NINJA_OWN_XL.includes(o.k),v:V&&V.some(q=>q[0]===o.v)?o.v:'',l:!!o.l}}
/* Kurzform zum Speichern */
function ninjaOwnPack(q){const o=ninjaOwnItem(q);if(!o)return null;const c={k:o.k};for(const f of['n','x','v','l'])if(o[f])c[f]=o[f];return Object.keys(c).length>1?c:o.k}
/* Geht es von a direkt an einer Stange zu b weiter? Der Stangenflug aufwärts endet auf einem Podest. */
function ninjaOwnLinkOk(a,b){a=ninjaOwnItem(a);b=ninjaOwnItem(b);return!!a&&!!b&&!!ninjaLinkOut(a.k)&&!!ninjaLinkIn(b.k)&&!(a.k==='flybar'&&a.v==='1')}
/* Maße für einen Platz. Bei Chaosbällen, langen Reihen und direkten Übergängen kommen manchmal Maße heraus, die der Testläufer nicht schafft, dann wird neu gewürfelt. */
function ninjaOwnParts(q,r,noPod,prev){const make=()=>{let first=true;const vr=q.k==='flybar'&&(q.v||noPod)?()=>{if(first){first=false;const x=r();return q.v?(+q.v+.5)/4:x>=.25&&x<.5?.1:x}return r()}:r;
    const o=ninjaParts(q.k,vr,q.n);if(q.v&&q.k==='ladx')o.f=q.v;if(q.v&&q.k==='burg')o.start=q.v;if(prev){o.link=true;if(q.k==='burg')o.start='bar'}return q.x?ninjaHarder(o,r):o};
  let o=make();if(prev||['chaos','rjagd','hlab'].includes(q.k))for(let i=0;i<8&&!ninjaSolve(ninjaBuild([...(prev?[prev]:[]),o,{k:'goal'}]),1);i++)o=make();return o}
function ninjaOwn(ks,end){const it=(ks||[]).map(ninjaOwnItem).filter(Boolean).slice(0,NINJA_OWN_MAX);end=NINJA_OWN_END.includes(end)?end:'goal';
  it.forEach((q,i)=>{q.l=q.l&&i>0&&ninjaOwnLinkOk(it[i-1],q)});
  const seed=hashStr('ninja-own-'+it.map(q=>q.k).join(',')+'|'+end),r=mulberry32(seed),list=[];it.forEach((q,i)=>list.push(ninjaOwnParts(q,r,i+1<it.length&&it[i+1].l,q.l?list[i-1]:null)));
  list.push(end==='goal'?{k:'goal'}:end==='wall'?{k:'wall',run:11,h:4.6,mega:true}:Object.assign(ninjaParts(end,r),end==='kamin'?{blocks:[4.3,7.3]}:{}));
  const ext=it.map(q=>[q.n||'',q.x?'x':'',q.v,q.l?'l':''].join('')).join(',');
  const C=ninjaBuild(list);C.kinds=list.flatMap(o=>o.k==='split'?[o.a.k,o.b.k]:[o.k]);C.id='o'+(ext.replace(/,/g,'')?hashStr(seed+'|'+ext)>>>0:seed>>>0);C.name='Eigener Parcours';return C}
/* Turnier: sechs Runden am Stück mit drei Leben. Vorrunde und Halbfinale haben kein Zeitlimit (lim 0), danach läuft die Uhr. */
/* Aufbau nach den Vorgaben des Sohns (Dezember 2026), wie bei Ninja Warrior Germany:
   Vorrunde: leichter Einstieg, Schwung-Hindernis, Räder oder Trommeln, Balance, noch einmal leichterer Schwung wie Boxsack und Seil, ein richtig schweres, dann die Wand.
   Halbfinale: Balance am Anfang und einmal mittendrin (dort kann die Split Decision stehen), sonst Mittleres zum Hangeln und Schwingen, am Ende ein richtig schweres.
   Die Split Decision kommt in etwa der Hälfte der Fälle. Vor dem letzten Hindernis steht im Halbfinale meistens und in Stage 1 manchmal ein Schwindelfilter (Rollstamm oder Wirbelrad).
   Stage 1: zweimal Balance, sonst Hangeln. Stage 2: beginnt mit der Himmelsleiter, in der Hälfte der Fälle einmal Balance.
   Stage 3: nur noch Hangeln, und zwischen manchen Hindernissen gibt es keine Plattform (link: so viele direkte Übergänge über eine Stange).
   fest: Balance und Sprünge kommen nur auf Plätze, die sie ausdrücklich nennen. */
const NINJA_TOUR=[
  {id:'vor',name:'Vorrunde',n:[6,6],fest:true,slots:[NINJA_SL('jump',1,1),NINJA_SL('swing',2,2,{not:['wheels']}),{k:['wheels','drums']},NINJA_SL('bal',2,3),{k:['bag','rope','trapeze','curve']},NINJA_SL('swing kraft',4,4)],end:{k:'wall',h:[4.25]},lim:0},
  {id:'halb',name:'Halbfinale',n:[8,8],min:2,fest:true,slots:[NINJA_SL('bal',2,3),NINJA_SL('swing',2,3),NINJA_SL('kraft',3,3),NINJA_SL('swing jump',2,3),NINJA_SL('bal',2,3,{sp:true}),NINJA_SL('kraft swing',3,3),NINJA_SL('swing kraft',3,4,{or:['dreh',.75]}),NINJA_SL('swing kraft',4,5)],split:.5,
    end:{k:['wall','wall','wall','wall','kamin','kamin','kamin','kamin','ropeend'],h:[4.6],blocks:true},lim:0},
  {id:'f1',name:'Stage 1',n:[7,7],min:3,fest:true,slots:[NINJA_SL('bal',2,3,{min:2}),NINJA_SL('swing',3,3),NINJA_SL('kraft',3,4),NINJA_SL('bal',2,3,{min:2,sp:true}),NINJA_SL('swing kraft',4,4),NINJA_SL('kraft swing',4,5,{or:['dreh',.5]}),NINJA_SL('swing kraft',4,5)],split:.5,mid:.7,end:{k:['kamin','ropeend'],blocks:true},lim:1.8},
  {id:'f2',name:'Stage 2',n:[5,5],min:3,fest:true,slots:[{k:['ladder']},NINJA_SL('kraft swing',3,4),NINJA_SL('kraft',3,4,{min:2,or:['bal',.5]}),NINJA_SL('swing kraft',4,5),NINJA_SL('swing kraft',4,5)],end:{k:'goal'},lim:1.7},
  {id:'f3',name:'Stage 3',n:[5,5],min:3,fest:true,link:2,slots:[NINJA_SL('kraft swing',4,5),NINJA_SL('swing',4,5),NINJA_SL('kraft',3,5),NINJA_SL('swing kraft',4,5),NINJA_SL('swing kraft',4,5)],end:{k:'goal'},lim:1.65},
  {id:'top',name:'Der Drachenturm',n:[0,0],pool:['ledges','rings','bars','wheels'],end:{k:'tower'},lim:1.9,limS:20}];
/* Turnier-Staffeln wechseln jeden Montag. Staffel 1 begann am Montag, 30. November 2026. */
function ninjaSeason(date){const[y,m,d]=date.split('-').map(Number);return Math.max(1,Math.floor((Date.UTC(y,m-1,d)-Date.UTC(2026,10,30))/6048e5)+1)}
/* Turnierstand: week = Woche, extra = wievieltes Zusatzturnier der Woche (0 ist das Wochenturnier), season = Kennung der Parcours.
   Zusatzturniere bekommen Kennungen weit außerhalb der Wochenzählung, gerade und ungerade im Wechsel, damit auch der Turm wechselt.
   Beides setzt den Stand der Staffel zurück: Runden, Prämien, Erfahrung und Rekordbonus zählen neu. Siege und Rekord bleiben gespeichert. */
function ninjaTourReset(ts,week,extra){ts.week=week;ts.extra=extra;ts.season=week+1001*extra;ts.best=-1;ts.paid=0;ts.xpGot=[];ts.rekN=0;ts.v=2;return ts}
/* neue Woche: zurück zum Wochenturnier. Liefert true, wenn sich etwas geändert hat. */
function ninjaTourRoll(ts,week){if(ts.v===2&&ts.week===undefined&&ts.season===week){ts.week=week;ts.extra=0;return true}if(ts.week===week&&ts.v===2)return false;ninjaTourReset(ts,week,0);return true}
/* Zusatzturnier: nur, wenn das laufende gewonnen ist */
function ninjaTourMore(ts){if(ts.won!==ts.season)return false;ninjaTourReset(ts,ts.week,(ts.extra||0)+1);return true}
function ninjaTourLabel(ts){return'Staffel '+(ts.week||ts.season)+(ts.extra?' · Zusatzturnier '+ts.extra:'')}
/* Der Drachenturm wechselt mit der Staffel zwischen langer Himmelsleiter und Himmelsseil. Wer den Turm schon einmal bezwungen hat, bekommt beides hintereinander. */
function ninjaTowerKind(season,won){return won?'combo':season%2?'tower':'rtower'}
const NINJA_TMEMO={};
function ninjaTourCourse(season,i,won){const mk=season+'-'+i+(won?'w':'');if(NINJA_TMEMO[mk])return NINJA_TMEMO[mk];let st=NINJA_TOUR[i];if(st.end&&st.end.k==='tower')st=Object.assign({},st,{end:{k:ninjaTowerKind(season,won)}});
  const ex=[];for(let j=0;j<i&&NINJA_TOUR[i].n[1]>0;j++)ex.push(...(ninjaTourCourse(season,j,won).kinds||[]));if(ex.length)st=Object.assign({},st,{ex});st=ninjaNeu(st,(d,w)=>season%1001<w);
  const C=NINJA_TMEMO[mk]=ninjaGen(hashStr('ninja-tour-'+season+'-'+st.id+(won?'-w':'')),st);C.id='t'+season+st.id;C.name=st.name;C.stage=i;return C}
/* Der Drachenturm hat ein festes Zeitlimit (Leiter 20, Seil 20, beides 25 Sekunden, auf Leicht 27), Vorrunde und Halbfinale haben keins (0), die übrigen Runden richten sich nach dem Testläufer */
function ninjaLimit(C,diff){const st=NINJA_TOUR[C.stage];if(!st||(!st.lim&&!st.limS))return 0;/* Drachenturm: fast unmöglich, nur mit nahezu perfektem Rhythmus und weiten Würfen. Profi wird hier nicht knapper als Normal. */
  if(st.limS){const tk=C.zones[C.zones.length-1].type,base=tk==='rtower'?20:st.limS;if(tk==='combo')return diff?25:27;return Math.ceil(base*Math.max(1,NINJA.DIFF[diff].lim))}return Math.ceil(ninjaRef(C)*st.lim*NINJA.DIFF[diff].lim)}
function ninjaZoneI(C,x){for(let i=0;i<C.zones.length;i++)if(x>=C.zones[i].x0&&x<C.zones[i].x1)return i;return x<0?0:C.zones.length-1}
function ninjaZone(C,x){return C.zones[ninjaZoneI(C,x)]}
function ninjaNew(seed,o){o=o||{};const C=o.course||ninjaTrain(),r=mulberry32(seed>>>0),diff=o.diff===undefined?1:o.diff;
  return{C,seed:seed>>>0,diff,D:NINJA.DIFF[diff],mode:'run',x:1,y:0,vx:NINJA.RUN,vy:0,t:0,falls:0,done:false,freeze:.6,bar:-1,th:0,om:0,lean:0,lv:0,bt:0,onBeam:false,
    ph:[r()*6.28,r()*6.28,r()*6.28],ws:0,wv:0,cl:0,tc:0,big:false,vimp:0,offT:-9,offY:0,offP:null,lastTap:-9,lastBar:-1,lastRel:-9,zone:'',zi:-1,ev:[],perfect:0,nails:0,zf:0,zn:0,
    tipP:null,tipT:0,ballP:null,bb:0,rk:0,lc:0,lf:false,lby:0,lvv:0,noLad:false,ls:0,lsv:0,st:1,stG:-1,tap1:-9,su:0,sv:0,alt:null,wallType:null,wtLeft:0,kickT:-1,kq:0,megaWin:false,wt0:0}}
/* Störung auf dem Wackelbalken und der Drehwalze: fest für einen Startwert */
function ninjaWobble(S){const t=S.t;return .9*Math.sin(t*2.1+S.ph[0])+.6*Math.sin(t*3.7+S.ph[1])+.4*Math.sin(t*5.9+S.ph[2])}
function ninjaRoll(S){const t=S.t;return 1.5*Math.tanh(3*Math.sin(t*1.6+S.ph[0]))+.35*Math.sin(t*4.3+S.ph[1])}
function ninjaDisturb(S,p){return S.D.wob*Math.min(1,.3+S.bt/2.5)*(p.roll?ninjaRoll(S):ninjaWobble(S))}
/* Wie weit das Surfbrett gekippt ist: 0 waagrecht wie gebaut, 1 ganz umgekippt */
function ninjaTip(S,p){return S&&S.tipP===p?Math.min(1,(S.t-S.tipT)/(S.D.tipT*(p.domino?1.4:1))):0}
/* Höhe der Oberfläche einer Plattform an der Stelle x, oder null, wenn sie dort nicht mehr trägt */
function ninjaSurf(S,p,x){if(p.domino){const u=ninjaTip(S,p);if(u>=1)return null;return p.y-u*u*(.9+.9*(x-p.x0)/(p.x1-p.x0))}if(p.board){const u=ninjaTip(S,p);if(u>=1)return null;const py=p.y+p.k*(p.pv-p.x0);return py+p.k*(1-2*u)*(x-p.pv)}return p.y}
function ninjaOn(S,o){return(!o.alt||(S&&o.alt===S.alt))&&(!o.wt||o.wt===((S&&S.wallType)||'wall'))}
function ninjaWallH(S){return S.wallType==='mega'?S.C.wall.mega:S.C.wall.h}
function ninjaGround(C,x,y,S){for(const p of C.plat)if(x>=p.x0&&x<=p.x1&&(!S||ninjaOn(S,p))){const sy=ninjaSurf(S,p,x);if(sy!==null&&Math.abs(y-sy)<.06)return p}return null}
function ninjaHands(S){const N=NINJA,b=S.bar>=0?S.C.bars[S.bar]:null;if(b){if(S.mode==='rlog'||S.mode==='whirl')return ninjaSpinHands(S,b);if(S.mode==='hang'&&b.kind==='wheel')return[b.x+b.R*Math.sin(S.th),b.y-b.R*Math.cos(S.th)];if(S.mode==='sab'){const[x,y]=ninjaSabPt(S,b);return[x,y]}if(S.mode==='bclimb')return ninjaBwHand(S,b);if(S.mode==='bflip')return[b.x-.1,b.hy-.18-ninjaBwSag(S,b)];if(S.mode==='blk'){const[x,y]=ninjaBkPt(S,b);return[x,y]}if(S.mode==='hlab')return ninjaHlHand(b,S);if(S.mode==='hook')return[b.x+b.Lg*Math.sin(S.th),b.y-b.Lg*Math.cos(S.th)];
    if(S.mode==='drum')return[b.x-b.R*Math.cos(S.dp),b.y-b.R*Math.sin(S.dp)];if(S.mode==='pole')return[b.x,S.py];if(S.mode==='sling')return[b.x-1.6*S.sg,b.y-.35];
    if(S.mode==='ledge'&&b.path){const[x,y]=ninjaPathPt(b,S.ls);return[x,y]}if(S.mode==='tpole')return ninjaTpPt(S,b,S.tph);if(S.mode==='lgrip')return[b.x0+S.ls,ninjaLgY(b,S.ls)+S.ldy];if(S.mode==='fly')return[S.fbx,S.fby];
    if(S.mode==='drip'){const[a,c]=ninjaDripHands(S,b);return[(a[0]+c[0])/2,(a[1]+c[1])/2]}if(S.mode==='glass'){const[P,E]=ninjaGlass(S,b);return[(P[0]+E[0])/2,(P[1]+E[1])/2-.25]}
    if(S.mode==='pizza')return[b.x,ninjaPzHand(S,b)];
    if((S.mode==='hang'&&b.kind==='stamp')||b.kind==='kork')return[b.x,b.y+ninjaSink(S,b)];if(S.mode==='monkey')return[ninjaRungX(S,b,S.rk),b.y]}return[S.x,S.y+N.REACH]}
/* Schrägsprünge: Sprung zur Mitte der nächsten Planke, direkt verbunden gibt es Flow */
function ninjaQsJump(S,C,flow){const p=S.qsP;let q=null;for(const o of C.plat)if(o.x0>=p.x1-.01&&(!q||o.x0<q.x0))q=o;const tx=q.qs?(q.x0+q.x1)/2:q.x0+1.2,dy=q.y-p.y,G=NINJA.G,J=NINJA.JUMP,T=(J+Math.sqrt(Math.max(0,J*J-2*G*dy)))/G;
  ninjaJump(S);S.vx=(tx-S.x)/T;if(flow){S.perfect++;S.zf++;S.ev.push('flow')}}
/* Kippstange: Punkt auf der Stange in Höhe h */
function ninjaTpPt(S,b,h){const a=S.mode==='tpole'&&S.bar===b.i?S.pa:Math.sin(S.t*1.7)*.02;return[b.x+h*Math.sin(a),h*Math.cos(a)]}
/* Stammrutsche: Höhe der Hände über der Schiene an Stelle x, mit Absacken an den Stufen */
function ninjaLgY(b,s){const p=b.path,x=b.x0+s;for(let i=1;i<p.length;i++){const a=p[i-1],c=p[i];if(c[0]>a[0]&&x<=c[0])return a[1]+(c[1]-a[1])*(x-a[0])/(c[0]-a[0])}return p[p.length-1][1]}
/* Stempel: wie weit ein Block gerade abgesackt ist */
function ninjaStampOff(S,b){const N=NINJA;if(S.mode==='hang'&&S.bar===b.i&&S.t-S.sdT<N.STAMP_T){const q=(S.t-S.sdT)/N.STAMP_T;return -N.STAMP_D*q*q}return (S.sfs||'').includes(','+b.i+',')?-N.STAMP_D:0}
/* Stangenflug: wo die Stange gerade liegt */
function ninjaFlyPos(S,b){return S.mode==='fly'&&S.bar===b.i?[S.fbx,S.fby]:b.sup[0]}
/* Tropfsteine: Punkt eines Griffs auf seiner Platte */
function ninjaDripPt(b,p,s){return ninjaPathPt(b.plates[p],s)}
function ninjaDripHands(S,b){const a=ninjaDripPt(b,S.dap,S.das),c=ninjaDripPt(b,S.dbp,S.dbs);return[a,c]}
/* Brillenweg: Drehpunkt und bewegliches Ende */
function ninjaGlass(S,b){const P=b.hooks[S.gp],L=NINJA.GL_L,E=[P[0]-L*Math.cos(S.gphi),P[1]+L*Math.sin(S.gphi)];return[P,E]}
/* Pendel-Stamm: Winkel, solange niemand drauf steht */
function ninjaLogTh(S,b){return b.A*Math.sin(Math.sqrt(NINJA.G/b.L)*S.t+b.ph)}
/* Hangel-Labyrinth: Punkt auf dem Rohr nach Strecke s, mit Angabe, ob es dort bergauf geht */
function ninjaPathLen(b){let l=0;for(let i=1;i<b.path.length;i++)l+=Math.hypot(b.path[i][0]-b.path[i-1][0],b.path[i][1]-b.path[i-1][1]);return l}
function ninjaPathPt(b,s){let acc=0;for(let i=1;i<b.path.length;i++){const a=b.path[i-1],c=b.path[i],l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(s<=acc+l||i===b.path.length-1){const q=Math.max(0,Math.min(1,(s-acc)/(l||1)));return[a[0]+(c[0]-a[0])*q,a[1]+(c[1]-a[1])*q,c[1]-a[1]>.01]}acc+=l}return[b.path[0][0],b.path[0][1],false]}
function ninjaPathNear(b,hx,hy){let best=0,bd=1e9,acc=0;for(let i=1;i<b.path.length;i++){const a=b.path[i-1],c=b.path[i],dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy)||1e-9,q=Math.max(0,Math.min(1,((hx-a[0])*dx+(hy-a[1])*dy)/(l*l))),d=Math.hypot(a[0]+dx*q-hx,a[1]+dy*q-hy);if(d<bd){bd=d;best=acc+q*l}acc+=l}return best}
function ninjaLedgeLen(b){return b.path?ninjaPathLen(b):b.x1-b.x0}
/* Sprossenleiter an Ketten: die ganze Leiter schwingt seitlich */
function ninjaSway(S,b){return b.sw?b.sw*Math.sin(1.7*S.t+b.ph):0}
function ninjaRungX(S,b,r){return b.x+r*NINJA.RUNG+ninjaSway(S,b)}
/* Schwunggrenze: Faktor für das Aufschaukeln. Unter dem Ausschlag A voll, darüber nur noch bremsend. Liefert zusätzlich, ob weit darüber (dann wird gedämpft). */
function ninjaSwCap(L,th,om,A,pump){const N=NINJA,e=.5*L*om*om+N.G*(1-Math.cos(th)),m=N.G*(1-Math.cos(A));return[e<m||pump*om<0?1:0,e>m*1.1]}
/* Haken: hängt dort noch der Griff vom Anfang (Seilschlaufe oder Ring), den man greifen kann? */
function ninjaHookGrip(S,k){const b=S.C.bars[k];return!!b.pre&&!(S.hkt||',').includes(','+k+',')}
/* Wo der mitgenommene Griff oben ist: Ring knapp über den Händen, Seilschlaufe einen Meter darüber */
function ninjaCarryPt(S){const[hx,hy]=ninjaHands(S);return[hx,hy+(S.carry==='rope'?NINJA.ROPE_L:NINJA.RING_L)]}
/* Nächster freier Haken für den mitgenommenen Griff in Reichweite (D.hk mal f), sonst -1. Ein Haken mit noch hängendem Griff ist besetzt. */
function ninjaHookNear(S,f){const[cx,cy]=ninjaCarryPt(S),R=S.D.hk*(f||1)*(S.carry==='ring'?NINJA.RING_W:1);let best=-1,bd=1e9;
  for(let k=0;k<S.C.bars.length;k++){const b=S.C.bars[k];if(b.kind!=='hook'||ninjaHookGrip(S,k)||(k===S.hkFrom&&S.t-S.lastRel<.4)||(b.cow?'rope':'ring')!==S.carry||!ninjaOn(S,b))continue;const d=Math.hypot(b.x-cx,b.y-cy);if(d<=R&&d<bd){bd=d;best=k}}return best}
/* Am Haken hängen: grip 1 heißt den dort hängenden Griff genommen, 0 den eigenen eingehängt */
function ninjaHookOn(S,k,grip){const N=NINJA,b=S.C.bars[k];S.mode='hook';S.bar=k;S.cowA=0;S.htap=-9;if(!grip){S.ev.push('hooked');const[cx,cy]=ninjaCarryPt(S);if(Math.hypot(b.x-cx,b.y-cy)<=S.D.hk*.4)S.ev.push('nail')}
  if(S.stG!==b.g){S.stG=b.g;S.st=1}S.th=Math.asin(Math.max(-.95,Math.min(.95,(S.x-b.x)/b.L)));S.om=(S.vx*Math.cos(S.th)+S.vy*Math.sin(S.th))/b.L*.7}
/* Hangel-Labyrinth: Hände an der aktuellen Stange, und wie weit man gerade greift (nach vorn pendelnd weiter) */
/* Hangel-Labyrinth: welche Stange man im Flug greifen kann. Nach dem Loslassen an einer Stange des Labyrinths ist es die nächste (S.hlk, S.hlj), sonst die erste. */
function ninjaHlNext(S,b){return S&&S.hlk===b.i&&S.hlj>0&&S.hlj<b.segs.length?S.hlj:0}
function ninjaHlHand(b,S){const[x0,y0,x1,y1]=b.segs[S.hj||0],q=S.hs||0;return[x0+(x1-x0)*q,y0+(y1-y0)*q]}
function ninjaHlReach(S){return S.D.hlr+NINJA.HL_SW*Math.max(0,Math.sin(S.th))}
/* Pizza-Party: Drehung des Stücks in halben Drehungen mit Richtung, 0 Rand oben, ±1 Spitze oben. Ein gegriffenes umgedrehtes Stück bleibt so. */
function ninjaPzDone(S,b){return(S.mode==='pizza'&&S.bar===b.i&&S.pzt)||(S.pzd||'').includes(','+b.i+',')}
function ninjaPzA(S,b){if(!S)return 0;if(ninjaPzDone(S,b))return S.mode==='pizza'&&S.bar===b.i?S.pzdir||1:1;if(S.mode==='pizza'&&S.bar===b.i)return S.pzr*(S.pzdir||1);return 0}
/* Höhe der Hände am Pizzastück: oben am Rand, im Flug frei, nach der Drehung unten an den Seiten */
function ninjaPzTop(b){return b.y+NINJA.PZ_L}
function ninjaPzLow(b){return b.y-NINJA.PZ_L+NINJA.PZ_LOW}
function ninjaPzHand(S,b){return S.pf?S.phy:S.pzt?ninjaPzLow(b):ninjaPzTop(b)}
/* Abweichung von der halben Drehung in Grad, mit Vorzeichen: negativ zu wenig, positiv zu weit gedreht */
function ninjaPzDev(S){const r=((S.pzr%2)+2)%2;return(r-1)*180}
/* Wie groß das Fangfenster bei dieser Abweichung noch ist: voll bis D.pza Grad, dann kleiner bis null bei PZ_TOL Grad */
function ninjaPzWin(S,D){const d=Math.abs(ninjaPzDev(S)),T=NINJA.PZ_TOL;return d<=D.pza?D.pz:d>=T?0:D.pz*(1-(d-D.pza)/(T-D.pza))}
/* Anzeige „jetzt zugreifen“: Wo ein Tipp gerade etwas fängt (Sprosse der Himmelsleiter, Pizzastück, Sprossenleiter, Glas), liefert dies die Stelle für den grünen Ring.
   Geprüft wird mit einem Probelauf (Tipp jetzt, dann bis zu 0,15 s weiter), darum stimmt der Ring genau mit der Regel überein. Im Flug mit Ring oder Seil zeigt er den Haken, der gerade erreichbar ist. */
const NINJA_TAPM=['ladder','pizza','monkey','glass'];
function ninjaTapOk(S){if(S.done||S.freeze>0)return null;
  if(S.mode==='air'&&S.carry){const k=ninjaHookNear(S,1);if(k<0)return null;const b=S.C.bars[k];return[b.x,b.y]}
  if(!NINJA_TAPM.includes(S.mode)||(S.mode==='ladder'&&S.lhk))return null;const T=ninjaClone(S),m=S.mode;T.ev=[];ninjaTick(T,{down:true,tap:true,ix:0});
  /* ein früher Tipp wird kurz gemerkt (D.buf), darum zählt auch ein Fang in den nächsten Augenblicken */
  for(let i=0;i<18&&!T.ev.includes('catch')&&T.mode===m;i++)ninjaTick(T,{down:true,tap:false,ix:0});return T.ev.includes('catch')?ninjaHands(S):null}
/* Verhakte Himmelsleiter: wie weit die beiden Enden der Stange unter der Halterung hängen (vorderes, hinteres) */
function ninjaHakenEnden(S){if(!S.lhk)return[0,0];const p=S.lhp,q=NINJA.LAD_STEP*(1-p*p*(3-2*p));return S.lhk>0?[q,0]:[0,q]}
/* Greifpunkt eines Griffs für Hände an der Stelle hx */
/* Säbelzahn-Flieger: Winkel des Zahns (0 zeigt nach vorn in Laufrichtung, Sinus positiv heißt hinten), Griff als x, y und Tiefe, Tempo des Griffs in x und Tiefe.
   Die Zähne eines Hindernisses drehen erst, wenn man dort einen gegriffen hat (S.sbg ist dann der erste Zahn, S.sbc die Uhr seit dem Greifen). */
function ninjaSabA(S,b){return b.p0+b.s*b.w*(S&&S.sbg===b.sg?S.sbc:0)}
function ninjaSabPt(S,b){const a=ninjaSabA(S,b);return[b.x+b.R*Math.cos(a),b.gy,b.R*Math.sin(a)]}
function ninjaSabV(S,b){if(S.sbg!==b.sg)return[0,0];const a=ninjaSabA(S,b),w=b.s*b.w;return[-b.R*w*Math.sin(a),b.R*w*Math.cos(a)]}
/* Im Flug gegen eine hängende Zugbrücke: man prallt ab */
function ninjaBwBump(S){if(S.vx<=0)return;for(const b of S.C.bars){if(b.kind!=='bwall'||ninjaBwFlip(S,b))continue;if(S.x+.25>b.x&&S.x+.25-S.vx*NINJA.H<=b.x&&S.y+1.6>b.hy-b.H&&S.y<b.hy){S.x=b.x-.26;S.vx=-.3*S.vx;S.ev.push('bump');return}}}
/* Burgsturm: Griffe der Zugbrücke, Absacken und Kippen, Weg um den Burgturm */
function ninjaBwFlip(S,b){return(S.bwf||'').includes(','+b.i+',')}
function ninjaBwSag(S,b){if(ninjaBwFlip(S,b))return NINJA.BW_SAG;if(S.mode!=='bflip'||S.bar!==b.i)return 0;const q=Math.max(0,Math.min(1,(S.t-S.bfT-NINJA.BW_FT)/NINJA.BW_ST));return NINJA.BW_SAG*q*q}
/* Winkel der Brücke: 0 hängt senkrecht, 1 liegt waagrecht nach vorn */
function ninjaBwRot(S,b){if(ninjaBwFlip(S,b))return 1;if(S.mode!=='bflip'||S.bar!==b.i)return 0;const q=Math.max(0,Math.min(1,(S.t-S.bfT-NINJA.BW_FT)/NINJA.BW_ROT));return q*q*(3-2*q)}
function ninjaBwHand(S,b){const k=S.bwk||0,y=b.grips[k],y0=b.grips[Math.max(0,k-1)],q=Math.min(1,(S.t-(S.bwT||-9))/.18);return[b.x-.05,k&&q<1?y0+(y-y0)*q:y]}
function ninjaBkLen(b){return 2*b.D+(b.xr-b.xl)}
/* Punkt am Rand des Burgturms und Tiefe (0 Seite, -1 vorn) */
function ninjaBkPt(S,b){const s=S.ls||0,W=b.xr-b.xl;if(s<b.D)return[b.xl,b.yr,-s/b.D];if(s<b.D+W)return[b.xl+s-b.D,b.yr,-1];return[b.xr,b.yr,-1+(s-b.D-W)/b.D]}
function ninjaGrabPt(b,hx,hy,S){const N=NINJA;if(b.kind==='hook')return[b.x,b.y-b.Lg];if(b.kind==='bblock')return[b.xl,b.yr];
  if(b.kind==='bwall'){let g=b.grips[0];b.grips.forEach(y=>{if(Math.abs(y-hy)<Math.abs(g-hy))g=y});return[b.x-.05,g]}if(b.kind==='saber'){const[x,y]=ninjaSabPt(S,b);return[x,y]}if(b.kind==='hlab'){const[x0,y0,x1,y1]=b.segs[ninjaHlNext(S,b)],dx=x1-x0,dy=y1-y0,q=Math.max(0,Math.min(1,((hx-x0)*dx+((hy===undefined?y0:hy)-y0)*dy)/(dx*dx+dy*dy)));return[x0+dx*q,y0+dy*q]}if(b.kind==='rlog'||b.kind==='whirl')return ninjaSpinGrip(b);if(b.kind==='pizza')return[b.x,S&&ninjaPzDone(S,b)?ninjaPzLow(b):ninjaPzTop(b)];if(b.kind==='rope'||b.kind==='bag')return[b.x,b.y-(b.L-N.ARM)];
  if(b.kind==='drum')return[b.x-b.R,b.y];if(b.kind==='net')return[Math.max(b.x0,Math.min(b.x1,hx)),b.y];if(b.kind==='crope')return[b.x,Math.max(b.y0+.3,Math.min(b.y1-.3,hy===undefined?b.y0+1:hy))];
  if(b.kind==='pole')return[b.x,Math.max(b.y0+.4,Math.min(b.y1,hy===undefined?b.y1-1:hy))];if(b.kind==='sling')return[b.x,b.y-.35];
  if(b.kind==='tpole')return S?ninjaTpPt(S,b,Math.max(1.4,Math.min(3.4,hy===undefined?2.6:hy))):[b.x,2.6];if(b.kind==='lgrip')return b.path[0];
  if(b.kind==='stamp'||b.kind==='kork')return[b.x,b.y+(S?ninjaSink(S,b):0)];if(b.kind==='flybar')return S?ninjaFlyPos(S,b):b.sup[0];if(b.kind==='drip')return b.plates[0].path[0];
  if(b.kind==='glasses')return[(b.hooks[0][0]+b.hooks[1][0])/2,b.hooks[0][1]-.25];
  if(b.kind==='ledge'&&b.path){if(hx===undefined)return b.path[0];const[x,y]=ninjaPathPt(b,ninjaPathNear(b,hx,hy));return[x,y]}
  if(b.kind==='wheel'){if(hy===undefined)return[b.x-b.R,b.y];const a=Math.atan2(hx-b.x,b.y-hy);return[b.x+b.R*Math.sin(a),b.y-b.R*Math.cos(a)]}
  if(b.kind==='monkey'){const r=Math.max(0,Math.min(b.n-1,Math.round((hx-b.x-(S?ninjaSway(S,b):0))/N.RUNG)));return[S?ninjaRungX(S,b,r):b.x+r*N.RUNG,b.y]}if(b.kind==='ledge')return[Math.max(b.x0,Math.min(b.x1,hx===undefined?b.x0:hx)),b.y];if(b.kind==='slide')return[b.x0,b.y0-.35];return[b.x,b.y]}
function ninjaBarInReach(S,f){const[hx,hy]=ninjaHands(S),R=S.D.grab*(f||1);for(let k=0;k<S.C.bars.length;k++){const b=S.C.bars[k];
    if(b.need!==undefined&&S.lastBar!==b.need)continue;if(b.kind==='bwall'&&(ninjaBwFlip(S,b)||S.lastBar===k))continue;
    if(b.kind==='hlab'&&k!==S.bar&&ninjaHlNext(S,b)>0){if(!ninjaOn(S,b))continue;const[gx,gy]=ninjaGrabPt(b,hx,hy,S);if(Math.hypot(hx-gx,hy-gy)<(S.D.hlr+NINJA.HL_AIR)*(f||1))return k;continue}
    if(k===S.bar||b.kind==='trap'||b.kind==='log'||b.kind==='kamin'||(k===S.lastBar&&S.t-S.lastRel<(b.kind==='net'?1.2:.3)))continue;if(!ninjaOn(S,b))continue;
    if(b.kind==='ladder'&&(S.noLad||S.x>b.x))continue;if(b.kind==='hook'&&!ninjaHookGrip(S,k))continue;if(b.kind==='kork'&&S.lastBar===k)continue;/* abgeworfen heißt abgeworfen: dieselbe Spindel fängt man nicht noch einmal */if(b.kind==='pizza'&&((S.pzd||'').includes(','+k+',')||S.lastBar!==k-1))continue;/* ein Pizzastück greift man nur von der Stange davor, nicht direkt vom Seil */
    /* Säbelzahn: auch die Tiefe zählt. Ein drehender Zahn verlangt mehr Genauigkeit (D.sab) als der ruhende erste */
    if(b.kind==='saber'){const[gx,gy,gz]=ninjaSabPt(S,b);if(Math.hypot(hx-gx,hy-gy,(S.sbz||0)-gz)<(S.sbg===b.sg?S.D.sab:S.D.grab)*(f||1))return k;continue}
    const[gx,gy]=ninjaGrabPt(b,hx,hy,S);if(Math.hypot(hx-gx,hy-gy)<R)return k}return -1}
/* Punkt auf der Wand: erst ein Viertelkreis als Rampe, dann senkrecht */
function ninjaWallPt(w,s){const A=w.r*Math.PI/2;if(s<A){const a=Math.max(0,s)/w.r;return[w.x-w.r+w.r*Math.sin(a),w.r-w.r*Math.cos(a),a]}return[w.x,Math.min(w.h,w.r+s-A),Math.PI/2]}
function ninjaFall(S,why){S.falls++;S.why=why;S.ev.push('fall');const z=ninjaZone(S.C,S.x);ninjaRespawn(S,z)}
/* Wer an einem Hindernis scheitert, verliert den Flow und die perfekten Absprünge, die er dort gesammelt hat */
function ninjaDropFlow(S){if(S.zf>0){S.lostF=S.zf;S.ev.push('flowlost')}S.perfect-=S.zf||0;S.nails-=S.zn||0;S.zf=0;S.zn=0}
function ninjaRespawn(S,z){ninjaDropFlow(S);if(S.fm!==undefined)S.restZ=-1;S.snaps=[];Object.assign(S,{x:z.cp,y:0,vx:NINJA.RUN,vy:0,mode:'run',freeze:.7,resume:null,carry:null,hlk:-1,bwf:',',dz:0,sbg:-1,sbc:0,sbz:0,sbvz:0,hkt:',',hkFrom:-1,cowd:',',bar:-1,lean:0,lv:0,onBeam:false,lastBar:-1,offT:-9,offP:null,lastTap:-9,big:false,kaZ:false,
  tipP:null,ballP:null,lf:false,lc:0,pf:false,pzd:',',lby:0,noLad:false,stG:-1,st:1,tap1:-9,kickT:-1,kq:0,plankP:null,logOff:-1,sfs:','});if(z.type==='split')S.alt=null}
function ninjaJump(S,y){S.nearK=-1;S.gTap=-9;S.mode='air';S.offP=null;S.vy=NINJA.JUMP;if(y!==undefined)S.y=y;S.offT=-9;S.lastTap=-9;S.ev.push('jump')}
function ninjaLetGo(S,vx,vy,ev){S.nearK=-1;S.gTap=-9;S.mode='air';S.vx=vx;S.vy=vy;S.offT=-9;S.offP=null;S.lastBar=S.bar;S.lastRel=S.t;S.bar=-1;S.ev.push(ev)}
function ninjaClimbTo(S,x0,y0,x1,y1){S.mode='climb';S.cl=0;S.clx0=x0;S.cly0=y0;S.clx1=x1;S.cly1=y1}
/* Greifen: setzt die Art des Hängens je nach Griff. S.vx und S.vy sind die Geschwindigkeit der Hände. */
function ninjaGrab(S,k){const hlj=ninjaHlNext(S,S.C.bars[k]);S.hlk=-1;const N=NINJA,C=S.C,b=C.bars[k],flow=S.lastBar>=0&&S.lastBar!==k&&S.t-S.lastRel<1.2,[hx,hy]=ninjaHands(S);S.bar=k;if(S.carry&&b.kind!=='hook')S.carry=null;
  if(b.kind==='hook'){S.carry=b.pre;S.hkt=(S.hkt||',')+k+',';ninjaHookOn(S,k,1);return}
  if(b.kind==='ladder'){S.mode='ladder';S.rk=0;S.lc=0;S.lf=false;S.lby=0;S.lupl=0;S.lrest=S.t;S.ltap=-9;S.lhk=0;S.lhp=0;S.st=1}
  else if(b.kind==='ledge'){S.mode='ledge';S.ls=b.path?ninjaPathNear(b,hx,hy):Math.max(0,Math.min(b.x1-b.x0,S.x-b.x0));if(S.stG!==b.g){S.stG=b.g;S.st=1}S.tap1=-9}
  else if(b.kind==='pole'){S.mode='pole';S.py=Math.max(b.y0+.4,Math.min(b.y1,hy));S.th=Math.asin(Math.max(-.95,Math.min(.95,(S.x-b.x)/N.ARM)));S.om=(S.vx*Math.cos(S.th)+S.vy*Math.sin(S.th))/N.ARM}
  else if(b.kind==='sling'){S.mode='sling';S.sg=0}
  else if(b.kind==='pizza'){S.mode='pizza';S.pzr=0;S.pzt=false;S.pf=false;S.pc=0;S.phy=0;S.pvv=0;S.pzw=0;S.pzk=false;S.pzdir=1;S.ptap=-9;S.st=1}
  else if(b.kind==='flybar'){S.mode='fly';S.fk=0;S.ff=false;[S.fbx,S.fby]=b.sup[0];S.th=Math.asin(Math.max(-.9,Math.min(.9,(S.x-S.fbx)/b.L)));S.om=Math.max(-1,Math.min(1,S.vx/b.L*.5));S.fw=0}
  else if(b.kind==='tpole'){S.mode='tpole';S.tph=Math.max(1.4,Math.min(3.4,hy));S.pa=.03;S.pw=.06*Math.max(0,S.vx);S.ptT=-9}
  else if(b.kind==='lgrip'){S.mode='lgrip';S.ls=0;S.lv=1;S.ldT=-9;S.ldy=0;S.ldk=-1;S.ljolt=true}
  else if(b.kind==='rlog'||b.kind==='whirl')ninjaSpinGrab(S,b);
  else if(b.kind==='kork')ninjaKoGrab(S,b);
  else if(b.kind==='drip'){S.mode='drip';S.dap=0;S.das=0;S.dbp=0;S.dbs=Math.min(.55,ninjaPathLen(b.plates[0]));S.st=1}
  else if(b.kind==='glasses'){S.mode='glass';S.gp=1;S.gphi=0;S.gw=0;S.st=1}
  else if(b.kind==='stamp'){S.mode='hang';S.sdT=S.t;S.sjolt=false;S.th=Math.asin(Math.max(-.99,Math.min(.99,(S.x-b.x)/b.L)));S.om=(S.vx*Math.cos(S.th)+S.vy*Math.sin(S.th))/b.L*.5}
  else if(b.kind==='slide'){S.mode='slide';S.su=0;S.sv=Math.max(3,S.vx)}
  else if(b.kind==='drum'){S.mode='drum';S.dp=0;S.dw=0}
  else if(b.kind==='net'){S.mode='net';S.ns=Math.max(0,Math.min(b.x1-b.x0,hx-b.x0));S.nf=S.ns+.6;if(S.stG!==b.g){S.stG=b.g;S.st=1}}
  else if(b.kind==='crope'){S.mode='crope';S.ch=Math.max(b.y0+.3,Math.min(b.y1,hy));S.st=1;S.lzt=S.t}
  else if(b.kind==='monkey'){S.mode='monkey';S.mkT=S.t;const[gx]=ninjaGrabPt(b,hx,hy,S);S.rk=Math.max(0,Math.min(b.n-1,Math.round((gx-b.x-ninjaSway(S,b))/N.RUNG)));S.th=Math.asin(Math.max(-.9,Math.min(.9,(S.x-gx)/N.MK_L)));S.om=Math.max(.8,(S.vx*Math.cos(S.th)+S.vy*Math.sin(S.th))/N.MK_L)}
  else if(b.kind==='hlab'){const j=hlj;S.mode='hlab';S.hj=j;const[x0,y0,x1,y1]=b.segs[j],dx=x1-x0,dy=y1-y0;S.hs=Math.max(0,Math.min(.9,((hx-x0)*dx+(hy-y0)*dy)/(dx*dx+dy*dy)));S.th=0;S.om=Math.max(-1,Math.min(1,S.vx/N.ARM*.3));if(!j)S.st=1;S.hlm=-9}
  else if(b.kind==='bwall'){S.mode='bclimb';let j=0;b.grips.forEach((y,i)=>{if(Math.abs(y-hy)<Math.abs(b.grips[j]-hy))j=i});S.bwk=j;S.bwT=S.t-1;S.bwq=-9;S.vx=0;S.vy=0;if(S.stG!==b.g){S.stG=b.g;S.st=1}}
  else if(b.kind==='bblock'){S.mode='blk';S.ls=0;S.vx=0;S.vy=0;S.tap1=-9;if(S.stG!==b.g){S.stG=b.g;S.st=1}}
  else if(b.kind==='saber'){S.mode='sab';if(S.sbg!==b.sg){S.sbg=b.sg;S.sbc=0}if(S.stG!==b.g){S.stG=b.g;S.st=1}S.sbz=ninjaSabPt(S,b)[2];S.sbvz=0}
  else if(b.kind==='wheel'){S.mode='hang';const[gx,gy]=ninjaGrabPt(b,hx,hy,S);S.th=Math.atan2(gx-b.x,b.y-gy);S.om=(S.vx*Math.cos(S.th)+S.vy*Math.sin(S.th))/b.L}
  else{S.mode='hang';S.th=Math.asin(Math.max(-.99,Math.min(.99,(S.x-b.x)/b.L)));S.om=(S.vx*Math.cos(S.th)+S.vy*Math.sin(S.th))/b.L}
  if(flow){S.perfect++;S.zf++;S.ev.push('flow')}S.ev.push('grab')}
/* Geschwindigkeit der Hände im aktuellen Griff */
function ninjaVel(S){const b=S.C.bars[S.bar];if(!b)return[S.vx,S.vy];
  if(S.mode==='hang'||S.mode==='trap'){const L=S.mode==='trap'?b.L:b.L;return[L*S.om*Math.cos(S.th),L*S.om*Math.sin(S.th)]}
  if(S.mode==='monkey')return[NINJA.MK_L*S.om*Math.cos(S.th),NINJA.MK_L*S.om*Math.sin(S.th)];
  if(S.mode==='pole')return[NINJA.ARM*S.om*Math.cos(S.th),NINJA.ARM*S.om*Math.sin(S.th)];if(S.mode==='fly')return S.ff?[S.fvx,S.fvy]:[b.L*S.om*Math.cos(S.th),b.L*S.om*Math.sin(S.th)];if(S.mode==='drip'||S.mode==='glass'||S.mode==='qs')return[0,0];if(S.mode==='pizza')return[0,S.pf?S.pvv:0];if(S.mode==='hook')return[b.L*S.om*Math.cos(S.th),b.L*S.om*Math.sin(S.th)];if(S.mode==='sab')return[ninjaSabV(S,b)[0],0];if(S.mode==='bclimb'||S.mode==='bflip'||S.mode==='blk')return[0,0];if(S.mode==='hlab')return[NINJA.ARM*S.om*Math.cos(S.th),NINJA.ARM*S.om*Math.sin(S.th)];if(S.mode==='lgrip')return[S.lv,0];if(S.mode==='tpole')return[S.pw*S.tph,0];if(S.mode==='log')return[b.L*S.om*Math.cos(S.th),b.L*S.om*Math.sin(S.th)];
  if(S.mode==='drum')return[b.R*S.dw*Math.sin(S.dp),-b.R*S.dw*Math.cos(S.dp)];return[0,0]}
/* Direkt umgreifen, wenn ein anderer Griff in Reichweite ist */
function ninjaTransfer(S,f){const k=ninjaBarInReach(S,f);if(k<0)return false;const[vx,vy]=ninjaVel(S);S.vx=vx;S.vy=vy;S.lastBar=S.bar;S.lastRel=S.t;ninjaGrab(S,k);return true}
/* Ein fester Zeitschritt */
/* Rettung im Hindernis: das Spiel merkt sich laufend sichere Haltungen (fest im Griff, sicher auf dem Boden, ruhig auf dem Balken), immer die letzten NINJA_SNAPS.
   Gelingt die Rettung, geht es von der jüngsten Haltung im selben Hindernis weiter, von der aus man es noch schaffen kann (ninjaCanGo).
   Danach wartet das Spiel (S.resume): 'hold' heißt Finger auflegen und halten, weil man sonst sofort loslässt, 'tap' heißt tippen. */
const NINJA_NOSNAP=new Set(['C','D','fm','fmx','fq','sk','D0','ev','t','falls','perfect','nails','zf','zn','snaps','snapAt','snapT','kpm','resume','resT','resH','done','fin','why','acc','ate','lastTap','gTap','megaWin','bot','limit','lastUp','kk','kaT','kaE','kaS']);
/* Zeitpunkte im Zustand: beim Zurücksetzen wandern sie mit der Uhr mit, damit Fristen (Kippen, Umdrehen, Abfangen) wieder von vorn zählen. Negative Werte sind Platzhalter und bleiben. */
const NINJA_TKEYS=['bwT','bwq','bfT','htap','ptap','crel','kickT','lastRel','ldT','lrec','lrest','ltap','lzt','mkT','nearT','offT','ptT','qsT','rwe','rwt0','sdT','tap1','tipT','trapT','wt0'];
const NINJA_SNAPS=12;
/* Muss man nach der Rettung den Finger auflegen, damit die Figur nicht sofort loslässt oder vom Balken kippt? */
function ninjaNeedHold(S){const m=S.mode,b=S.bar>=0?S.C.bars[S.bar]:null;if(m==='hang')return!(b&&(b.kind==='wheel'||b.kind==='bag'));
  return m==='pole'||m==='bflip'||m==='sab'||m==='hlab'||m==='slide'||m==='chim'||m==='log'||m==='sling'||m==='lgrip'||(m==='run'&&!!S.onBeam)}
function ninjaSafeNow(S){if(S.freeze>0||S.resume||S.rest||S.done||ninjaDanger(S))return false;const m=S.mode;
  if(m==='run'){const z=S.C.zones[S.zi],p=ninjaGround(S.C,S.x,S.y,S);if(!z||z.type==='wall'||!p||p.top||p.board||p.tramp||p.qs)return false;
    if(p.domino)return ninjaTip(S,p)<.15;if(p.ball)return S.ballP!==p||S.bb<.3;return!p.beam||(Math.abs(S.lean)<.3&&Math.abs(S.lv)<.6)}
  if(m==='qs')return S.t-S.qsT>=NINJA.QS_TURN;
  /* Kamin: fest eingestemmt, mit genug Kraft und ohne halb weggeschobenen Klotz */
  if(m==='chim')return S.cbr&&S.st>=.35&&!S.kp;
  if(!NINJA_GRIP.includes(m))return false;if(S.st!==undefined&&S.st<.35)return false;
  if((m==='fly'&&S.ff)||(m==='ladder'&&S.lf)||(m==='pizza'&&S.pf)||m==='sling'||m==='tpole'||m==='lgrip')return false;
  if(m==='rlog'||m==='whirl'||m==='kork'||m==='bflip')return false;
  if(['hang','fly','monkey','trap','pole','log','hlab','hook'].includes(m)&&Math.abs(S.th||0)>.6)return false;
  if(m==='hang'&&S.C.bars[S.bar].kind==='stamp'&&!S.sjolt)return false;return true}
/* Neue Haltung merken: alle 0,35 Sekunden und sofort beim Landen oder Greifen. Die Liste wird neu angelegt, damit Kopien des Spiels sie nicht teilen. */
function ninjaKeepSafe(S){if(S.mode==='kante')return;const nm=S.mode!==S.kpm;S.kpm=S.mode;if(S.done||S.resume||(!nm&&S.t-(S.snapT||-9)<.35)||!ninjaSafeNow(S))return;const o={snapAt:S.t};for(const k in S)if(!NINJA_NOSNAP.has(k))o[k]=S[k];
  S.snaps=(S.snaps||[]).concat([o]).slice(-NINJA_SNAPS);S.snapT=S.t}
function ninjaApplySnap(S,o){const dt=S.t-o.snapAt;for(const k in o)if(k!=='snapAt')S[k]=o[k];for(const k of NINJA_TKEYS)if(typeof o[k]==='number'&&o[k]>=0)S[k]=o[k]+dt;
  if(S.om)S.om*=.3;S.lean=0;S.lv=0;S.vy=Math.min(0,S.vy||0);
  /* Auf einer Insel oder einem Domino-Klotz geht es von dessen Anfang weiter, auf einem Chaosball von der Mitte, damit nach dem Weitertippen Zeit bis zum nächsten Sprung bleibt */
  if(S.mode==='run'&&!S.onBeam){const p=ninjaGround(S.C,S.x,S.y,S);S.vx=NINJA.RUN;if(p&&(p.step||p.domino))S.x=Math.min(S.x,p.x0+.1);if(p&&p.ball){S.ballP=p;S.bb=0;S.x=(p.x0+p.x1)/2}}
  S.freeze=0;S.resume=ninjaNeedHold(S)?'hold':'tap';S.resT=0}
/* Kann man von hier aus weiter? Erst eine kurze Schonzeit, in der man nur hält, wo Halten nötig ist, dann muss der Testläufer das Hindernis ohne Sturz beenden. */
function ninjaCanGo(T,zi){const f0=T.falls,hold=T.resume==='hold',grace=T.mode==='run'&&!T.onBeam?.2:.35,bad=()=>T.falls>f0||T.ev.includes('slip');
  for(let i=0;i<36;i++)ninjaTick(T,{down:false,tap:false,ix:0});for(let i=0;i<40&&T.resume;i++)ninjaTick(T,{down:true,tap:!i,ix:0});if(T.resume)return false;T.ev.length=0;
  for(let i=0;i<grace*120;i++){ninjaTick(T,{down:hold,tap:false,ix:0});if(bad()||ninjaDanger(T))return false;T.ev.length=0}
  /* Höchstens zwölf Sekunden: wer dann noch festhängt, kommt hier nicht weiter. Nur an den langen Kletterfinals reicht es, so lange ohne Sturz durchzuhalten. */
  const long=['tower','rtower','combo','ropeend','kamin','burg'].includes(T.C.zones[zi].type);
  for(let i=0;i<120*12&&!T.done;i++){ninjaTick(T,ninjaBot(T));if(bad())return false;T.ev.length=0;if(T.zi>zi)return true}return T.done||long}
/* Nach der Rettung: warten, bis der Finger aufliegt. Der Druck selbst löst nichts aus, die Uhr läuft weiter. */
/* Beim Festhalten zählt erst ein Finger, der liegen bleibt: ein kurzer Tipp würde gleich wieder loslassen. */
function ninjaResumeTick(S,inp){const h=NINJA.H;S.t+=h;S.resT=(S.resT||0)+h;S.resH=inp.down?(S.resH||0)+h:0;
  if(S.resT>=.2&&(S.resume==='hold'?S.resH>=.12:(inp.down||inp.tap))){S.resume=null;for(const k of NINJA_TKEYS)if(typeof S[k]==='number'&&S[k]>=0)S[k]+=S.resT;S.ev.push('resume')}}
function ninjaTick(S,inp){if(S.resume){ninjaResumeTick(S,inp);return}if(S.rest){ninjaRestTick(S,inp);return}ninjaTick0(S,inp);if(S.carry&&S.mode==='run')S.carry=null;if(S.dz&&S.mode!=='blk')S.dz=0;if(S.sbz&&S.mode!=='air'&&S.mode!=='sab'){S.sbz=0;S.sbvz=0}ninjaKeepSafe(S);if(S.fm!==undefined)ninjaFormTick(S)}
/* ---------- Form und Fähigkeiten ----------
   Fähigkeiten (0 bis 10) verschieben die Toleranzen der gewählten Stufe; Stufe 10 entspricht etwa einer Schwierigkeitsstufe leichter.
   Die Form ist die Gesamtkraft des Ninjas im Turnier. Hangeln und Klettern zehren an ihr, Laufen nicht. Fällt sie unter die Hälfte,
   leert sich der Kraftbalken an den Hindernissen schneller, Balance wird wackliger und Zeitfenster werden enger. Erholung gibt es
   nur beim Verschnaufen vor einem Hindernis (die Zeit läuft weiter) und ein festes Stück zwischen zwei Runden. */
const NINJA_SKILLS=[
  {id:'kraft',name:'Kraft',info:'Der Kraftbalken an Leisten, Seilen und Leitern leert sich langsamer, du greifst sicherer zu.'},
  {id:'ausd',name:'Ausdauer',info:'Mehr Form im Turnier, und sie sinkt langsamer.'},
  {id:'bal',name:'Gleichgewicht',info:'Balken, Walzen, Bälle und Surfbrett wackeln weniger.'},
  {id:'gesch',name:'Geschick',info:'Größere Zeitfenster beim Springen, Landen, Fangen und Klettern.'},
  {id:'fokus',name:'Fokus',info:'Längere Zeitlupe bei der Rettung, schnellere Erholung beim Verschnaufen und zwischen den Runden.'}];
const NINJA_SK_MAX=10;
const NINJA_FORM={MAX:100,K:1,HEAVY:1.6,GRIP:1,LOG:.5,PAUSE:3,ROUND:12,LOW:.5,
  HEAVYM:['ladder','ledge','crope','monkey','net','chim','drip','glass','climb','wall','drum']};
/* Was eine Fähigkeitsstufe kostet: 30 Erfahrungspunkte für die erste, jede weitere 25 mehr */
function ninjaSkCost(l){return 30+25*l}
function ninjaSkZero(){const o={};for(const k of NINJA_SKILLS)o[k.id]=0;return o}
function ninjaNinjaLevel(sk){return NINJA_SKILLS.reduce((a,k)=>a+((sk&&sk[k.id])||0),0)}
/* Wie stark eine Form f (0 bis 1) schadet: über der Hälfte gar nicht, darunter immer mehr bis 1 bei leerer Form */
function ninjaFormPen(f){return f>=NINJA_FORM.LOW?0:Math.pow((NINJA_FORM.LOW-Math.max(0,f))/NINJA_FORM.LOW,1.5)}
/* Wirksame Stufe aus Grundstufe, Fähigkeiten und Form */
function ninjaEffD(base,sk,f){sk=sk||{};const L=k=>Math.max(0,Math.min(NINJA_SK_MAX,sk[k]||0)),kr=L('kraft'),ba=L('bal'),ge=L('gesch'),fo=L('fokus'),p=ninjaFormPen(f===undefined?1:f);
  const D=Object.assign({},base),easy=(k,m)=>{D[k]=base[k]*m};
  D.str=base.str*(1-.03*kr)*(1+.6*p);easy('grab',(1+.012*kr)*(1-.05*p));easy('jolt',(1+.04*kr)*(1-.3*p));
  for(const k of['beamK','wob','ball'])D[k]=base[k]*(1-.03*ba)*(1+.25*p);easy('tipT',(1+.04*ba)*(1-.3*p));D.spin=(base.spin||1)*(1+.03*ba)*(1-.3*p);
  D.land=Math.max(0,base.land+.015*ge-.05*p);D.coyote=base.coyote+.004*ge;D.buf=base.buf+.004*ge;D.mk=Math.max(0,base.mk+.012*ge-.03*p);
  for(const k of['lad','net','chim','gtol','wallTol','tramp'])easy(k,(1+.03*ge)*(1-.3*p));
  easy('save',1+.04*fo);return D}
function ninjaFormMax(sk){return NINJA_FORM.MAX*(1+.05*((sk&&sk.ausd)||0))}
/* Verbrauch pro Sekunde in einem Modus */
function ninjaFormRate(S){const F=NINJA_FORM,m=S.mode;if(S.rest||S.resume||S.freeze>0||S.done)return 0;
  const w=F.HEAVYM.includes(m)?F.HEAVY:NINJA_GRIP.includes(m)||m==='trap'||m==='pole'?F.GRIP:m==='log'?F.LOG:0;
  return w*F.K*(S.D0?S.D0.str:1)*(1-.03*((S.sk&&S.sk.ausd)||0))}
function ninjaPauseRate(sk){return NINJA_FORM.PAUSE*(1+.06*((sk&&sk.fokus)||0))}
function ninjaRoundRegen(sk){return NINJA_FORM.ROUND*(1+.05*((sk&&sk.fokus)||0))}
/* Fähigkeiten setzen (alle Modi außer Vorführung). Mit form (Zahl oder null für volle Form) läuft zusätzlich die Turnier-Form. */
function ninjaSkApply(S,sk,form){S.sk=Object.assign(ninjaSkZero(),sk||{});S.D0=S.D0||S.D;
  if(form!==undefined){S.fmx=ninjaFormMax(S.sk);S.fm=form===null?S.fmx:Math.max(0,Math.min(S.fmx,form));S.restZ=0}
  S.fq=-1;ninjaFormD(S)}
function ninjaFormD(S){const f=S.fm===undefined?1:S.fm/S.fmx,q=Math.round(f*50);if(q===S.fq)return;S.fq=q;S.D=ninjaEffD(S.D0,S.sk,q/50)}
function ninjaFormTick(S){const r=ninjaFormRate(S);if(r){const f0=S.fm/S.fmx;S.fm=Math.max(0,S.fm-r*NINJA.H);const f=S.fm/S.fmx;
    if(f0>=.5&&f<.5)S.ev.push('formlow');if(f0>=.2&&f<.2)S.ev.push('formcrit')}ninjaFormD(S);
  /* Verschnaufen: am Rücksetzpunkt eines neuen Hindernisses bleibt der Ninja stehen, bis getippt wird */
  if(S.mode==='run'&&!S.done&&S.zi>0&&S.zi!==S.restZ&&S.freeze<=0){const z=S.C.zones[S.zi];
    if(S.x>=z.cp){S.restZ=S.zi;const p=ninjaGround(S.C,S.x,S.y,S);if(S.x<z.cp+3&&p&&Math.abs(S.y-p.y)<.05&&!p.domino&&!p.board&&!p.qs&&!p.tramp&&!p.beam&&!p.roll&&!p.ball){S.rest=true;S.restT=0;S.vx=0;S.ev.push('rest')}}}}
function ninjaRestTick(S,inp){const h=NINJA.H;S.t+=h;S.restT+=h;S.fm=Math.min(S.fmx,S.fm+ninjaPauseRate(S.sk)*h);ninjaFormD(S);
  if((inp.tap||inp.up)&&S.restT>.15){S.rest=false;S.vx=NINJA.RUN;S.lastTap=-9;S.ev.push('go')}}
/* Erfahrungspunkte gibt es nur im Turnier: für jede geschaffte Runde (beim ersten Mal in der Staffel voll, danach ein Drittel), für Flows und für geschaffte Hindernisse in der Runde, in der man ausscheidet */
const NINJA_XP={stage:[20,30,40,55,70,100],flow:2,flowMax:10,zone:3,again:1/3};
function ninjaXpRound(stage,flows,first){const X=NINJA_XP;return Math.round(X.stage[stage]*(first?1:X.again))+X.flow*Math.min(X.flowMax,flows||0)}
function ninjaXpOut(zones){return NINJA_XP.zone*Math.max(0,zones||0)}
function ninjaTick0(S,inp){const N=NINJA,D=S.D,C=S.C,h=N.H;if(S.done)return;S.t+=h;if(S.freeze>0){S.freeze-=h;return}if(S.sbg>=0)S.sbc+=h;
  const zi=ninjaZoneI(C,S.x),z=C.zones[zi];if(zi!==S.zi){if(zi>S.zi){S.zf=0;S.zn=0}S.zi=zi;S.zone=z.type;S.ev.push('zone')}
  if(S.mode==='run'){const p=ninjaGround(C,S.x,S.y,S);
    if(!p){const q=C.plat.find(q=>Math.abs(q.y-S.y)<.06&&S.x>q.x1&&S.x-q.x1<.2&&!q.board);S.mode='air';S.vy=0;S.offT=S.t;S.offY=S.y;S.offP=q||null;S.onBeam=false;if(S.ballP&&!q)S.offP=S.ballP;return}
    if(p.top){/* auf dem Ziel: zum Buzzer laufen und draufhauen */
      if(inp.tap)S.lastTap=S.t;if(S.x<C.goal.x-.5)S.x+=N.GOAL_V*h;else if(S.t-S.lastTap<=.3){if(S.megaWin){S.t=Math.max(0,S.t-N.MEGA_BONUS);S.ev.push('bonus')}S.done=true;S.ev.push('buzz')}return}
    if(p.pole&&S.x>=p.x1-.12){/* oben auf dem Podest: an der Rutschstange wieder hinunter */Object.assign(S,{mode:'fpole',x:p.x1+.2,vx:0,vy:0});S.ev.push('pole');return}
    if(p.beam){if(!S.onBeam){S.onBeam=true;S.bt=0;S.lean=0;S.lv=0}if(p.plank&&S.plankP!==p){S.plankP=p;S.lv+=p.kick*S.D.wob;S.ev.push('plank')}S.bt+=h;S.vx=N.BEAM_V;const ramp=Math.min(1,.3+S.bt/2.5);
      /* Wer nach links kippt, zieht nach rechts */
      S.lv+=(D.beamK*ramp*S.lean+ninjaDisturb(S,p)+N.BEAM_C*(inp.down?inp.ix:0)-N.BEAM_D*S.lv)*h;S.lean+=S.lv*h;S.x+=S.vx*h;if(Math.abs(S.lean)>1)ninjaFall(S,'beam');return}
    S.onBeam=false;
    if(p.ball){/* Chaosball: Die Kugel dreht sich und trägt die Figur mit, immer schneller */
      if(S.ballP!==p){S.ballP=p;S.bb=0}S.bb+=h;S.vx=0;if(inp.tap){S.vx=N.RUN;ninjaJump(S);return}S.x+=p.dir*D.ball*(.5+1.3*S.bb)*h;return}
    S.ballP=null;
    if(z.pick&&S.x>=z.x0+1.2&&(z.type==='split'?S.alt===null:S.wallType===null)){S.mode='pick';S.vx=0;S.ev.push('pick');return}
    if(z.type==='wall'&&S.y<.05){if(!S.wallType){if(z.pick){S.vx=N.RUN;S.x+=S.vx*h;return}S.wallType='wall';S.wtLeft=3}
      /* Tempo nur durch schnelles Tippen, Absprung durch Wischen nach oben kurz vor der Rampe */
      const xr=C.wall.x-C.wall.r;S.vx=Math.max(N.RUN,S.vx-N.TAPK*(S.vx-N.RUN)*h);if(inp.tap)S.vx=Math.min(N.SPRINT,S.vx+N.TAPV);
      if(inp.up&&S.kickT<0&&S.wallType==='mega'){S.kickT=S.t;S.kq=Math.max(0,1-Math.abs(S.x-(xr-.6)));S.ev.push('kick')}S.x+=S.vx*h;
      if(S.x>=xr){S.mode='wall';S.ws=0;S.wv=S.vx*N.WALL_K+(S.wallType==='mega'?N.WALL_J*S.kq:N.WALL_AUTO);S.wt0=S.t;S.ev.push('wall')}return}
    if(z.type==='kamin'&&S.y<.05){const kb=C.bars.findIndex(q=>q.kind==='kamin'),b=C.bars[kb];if(S.x>=b.x-.15){Object.assign(S,{mode:'chim',bar:kb,ch:0,cv:0,st:1,cbr:!!inp.down,crel:-9,cstep:false,kb:0,kp:0,x:b.x,vx:0});S.ev.push('grab');return}}
    if(p.domino&&S.tipP!==p){S.tipP=p;S.tipT=S.t;S.ev.push('tip')}
    S.vx=N.RUN;if(inp.tap){ninjaJump(S);return}S.x+=S.vx*h;
    if(p.domino){const sy=ninjaSurf(S,p,Math.min(S.x,p.x1));if(sy!==null)S.y=sy}
    if(p.board){if(S.x>=p.pv&&S.tipP!==p){S.tipP=p;S.tipT=S.t;S.ev.push('tip')}const sy=ninjaSurf(S,p,Math.min(S.x,p.x1));if(sy!==null)S.y=sy}return}
  if(S.mode==='air'&&z.type==='kamin'){const kb=C.bars.findIndex(q=>q.kind==='kamin'),b=C.bars[kb];if(S.x>=b.x-.15&&S.y<b.H-2){
    Object.assign(S,{mode:'chim',bar:kb,ch:Math.max(0,Math.min(b.H-3,S.y)),cv:0,st:1,cbr:true,crel:-9,cstep:false,kb:0,kp:0,x:b.x,vx:0,vy:0});S.ev.push('grab');return}}
  if(S.mode==='air'){S.vy-=N.G*h;const y0=S.y;S.x+=S.vx*h;S.y+=S.vy*h;if(inp.up)S.lastUp=S.t;if(S.sbvz)S.sbz+=S.sbvz*h;ninjaBwBump(S);
    /* Mit Seil oder Ring in der Hand: tippen, wenn der Griff am nächsten Haken ist, hängt ihn ein. Ein etwas früher Tipp wird kurz gemerkt. */
    if(S.carry){if(inp.tap)S.htap=S.t;if(S.t-(S.htap||-9)<=D.buf+.05){const hk=ninjaHookNear(S,1);if(hk>=0){ninjaHookOn(S,hk,0);return}}}
    /* Greifen verzeiht etwas: wer etwas zu früh drückt und festhält, greift, sobald die Stange in Reichweite ist; wer knapp zu spät tippt, bekommt sie noch */
    {const nk=ninjaBarInReach(S);if(inp.tap){if(nk>=0){ninjaGrab(S,nk);return}if(S.nearK>=0&&S.t-S.nearT<=D.coyote+.05){ninjaGrab(S,S.nearK);return}
      if(S.t-S.offT<=D.coyote){if(S.offP&&S.offP.ball)S.vx=N.RUN;ninjaJump(S,S.offY);return}S.lastTap=S.t;S.gTap=S.t}
    else if(inp.down&&nk>=0&&S.t-S.gTap<=D.buf*2+.1){ninjaGrab(S,nk);return}
    if(nk>=0){S.nearK=nk;S.nearT=S.t}}
    if(S.vy<0)for(let k=0;k<C.bars.length;k++){const b=C.bars[k];if(b.kind!=='log'||!ninjaOn(S,b)||k===S.logOff)continue;const th=ninjaLogTh(S,b),cx=b.x+b.L*Math.sin(th),sy=b.y-b.L*Math.cos(th);
      /* Landung großzügig: die Füße zählen bis über die Stammenden hinaus, und wer schon leicht im Stamm steckt, wird oben draufgesetzt */
      if(Math.abs(S.x-cx)<b.half+.35+D.land&&y0>=sy-.3&&S.y<=sy){S.y=sy;const w=Math.sqrt(N.G/b.L);S.mode='log';S.bar=k;S.th=th;S.om=b.A*w*Math.cos(w*S.t+b.ph);S.lo=Math.max(-b.half,Math.min(b.half,S.x-cx));S.lean=0;S.lv=0;S.ev.push('land');return}}
    if(S.vy<0)for(let k=0;k<C.bars.length;k++){const b=C.bars[k];if(b.kind!=='trap'||!ninjaOn(S,b)||(k===S.lastBar&&S.t-S.lastRel<.5))continue;const sy=b.y-b.L;
      if(Math.abs(S.x-b.x)<.55&&y0>=sy&&S.y<=sy){S.mode='trap';S.bar=k;S.th=Math.asin((S.x-b.x)/b.L);S.om=S.vx/b.L*N.TRAP_IN;S.trapT=S.t;S.ev.push('land');return}}
    if(S.vy<0)for(const p of C.plat){if(p===S.offP||!ninjaOn(S,p))continue;const tol=p.ball?D.land*.5:D.land;if(S.x<p.x0-tol||S.x>p.x1+tol)continue;const cx=Math.max(p.x0,Math.min(p.x1,S.x)),sy=ninjaSurf(S,p,cx);
      if(sy===null||y0<sy||S.y>sy)continue;S.x=Math.min(p.x1-.001,cx);S.y=sy;S.offT=-9;S.offP=null;
      if(p.tramp){S.mode='tramp';S.tc=0;S.vimp=-S.vy;S.vy=0;S.big=S.t-S.lastTap<=D.tramp;S.ev.push('tramp');return}
      if(p.qs){S.mode='qs';S.qsP=p;S.qsT=S.t;S.vx=0;S.vy=0;S.x=(p.x0+p.x1)/2;S.ev.push('land');if(S.t-S.lastUp<=D.buf)ninjaQsJump(S,C,true);return}
      S.vy=0;S.mode='run';S.vx=N.RUN;S.ev.push('land');if(!p.beam&&!p.top&&S.t-S.lastTap<=D.buf){if(p.ball)S.vx=N.RUN;ninjaJump(S)}return}
    if(S.kk&&S.vy<0&&ninjaKante(S))return;
    if(S.y<N.WATER)ninjaFall(S,'water');return}
  if(S.mode==='kante'){ninjaKanteTick(S,inp);return}
  if(S.mode==='pick'){/* Wahl: nach oben wischen nimmt die erste Möglichkeit, nach unten die zweite */
    if(inp.up||inp.dn){const first=!!inp.up;if(z.type==='split'){S.alt=first?'a':'b';S.zone=z.opts[first?0:1];S.ev.push('zone')}else{S.wallType=first?'mega':'wall';S.wtLeft=first?1:3}S.mode='run';S.vx=N.RUN;S.ev.push('chose')}return}
  if(S.mode==='tramp'){S.tc+=h;if(inp.tap&&S.tc<=D.tramp)S.big=true;
    if(S.tc>=N.TRAMP_T){S.mode='air';S.vy=S.big?N.TRAMP_HI:N.TRAMP_LO*S.vimp;S.lastTap=-9;if(S.big){S.nails++;S.zn++}S.ev.push(S.big?'nail':'bounce');S.big=false}return}
  if(S.mode==='hang'&&C.bars[S.bar].kind==='stamp'&&!S.sjolt){/* Stempel sackt ab: im Moment des Stopps nach oben wischen, um den Ruck abzufangen */
    const b=C.bars[S.bar],stop=S.sdT+N.STAMP_T,y=b.y+ninjaStampOff(S,b);
    if(inp.up){if(Math.abs(S.t-stop)<=D.jolt){S.sjolt=true;S.sfs=(S.sfs||',')+b.i+',';S.ev.push('hold');if(Math.abs(S.t-stop)<=D.jolt*.4)S.ev.push('nail');}else if(S.t<stop-D.jolt)S.ev.push('early')}
    if(!S.sjolt&&S.t>stop+D.jolt){S.sfs=(S.sfs||',')+b.i+',';ninjaLetGo(S,0,-2,'drop');return}
    S.om*=.97;S.x=b.x+b.L*Math.sin(S.th);S.y=y-b.L*Math.cos(S.th)-(N.REACH-N.ARM);return}
  if(S.mode==='hang'){const b=C.bars[S.bar],L=b.L,auto=b.kind==='wheel'||b.kind==='bag',by=b.y+ninjaSink(S,b);if(S.koh&&inp.down)S.koh=false;
    if(auto){if(inp.tap&&ninjaTransfer(S,b.kind==='wheel'?1.3:1.25))return}
    else if(!inp.down&&!(S.koh&&b.kind==='kork')){const c=Math.cos(S.th),s=Math.sin(S.th);ninjaLetGo(S,L*S.om*c,L*S.om*s,'release');return}
    const cap=b.amax||(b.ring?N.RING_A:b.kind==='bar'?N.BAR_A:0),[cf,over]=cap?ninjaSwCap(L,S.th,S.om,cap,inp.ix*Math.cos(S.th)):[1,false];
    S.om+=(-(N.G/L)*Math.sin(S.th)+cf*N.PUMP*Math.sqrt(N.ARM/L)*inp.ix*Math.cos(S.th)-(over?N.SW_OD:N.DAMP)*S.om)*h;S.th+=S.om*h;
    if(S.th>1.4){S.th=1.4;S.om=Math.min(0,S.om)}if(S.th<-1.4){S.th=-1.4;S.om=Math.max(0,S.om)}
    S.x=b.x+L*Math.sin(S.th);S.y=by-L*Math.cos(S.th)-(N.REACH-N.ARM);return}
  if(S.mode==='drum'){/* Trommel: Ziehen dreht sie, das Gewicht zieht nach unten, oben auf der anderen Seite umgreifen */
    const b=C.bars[S.bar];if(inp.tap&&ninjaTransfer(S,1.15))return;
    S.dw+=(N.DRUM_G*Math.cos(S.dp)+N.DRUM_D*(inp.down?Math.max(0,inp.ix):0)-N.DRUM_C*S.dw)*h;S.dp+=S.dw*h;if(S.dp>Math.PI*1.05){S.dp=Math.PI*1.05;S.dw=Math.min(0,S.dw)}if(S.dp<-.2){S.dp=-.2;S.dw=Math.max(0,S.dw)}
    const[hx,hy]=ninjaHands(S);S.x=hx;S.y=hy-N.REACH;return}
  if(S.mode==='monkey'){/* Sprossenleiter: man schwingt von allein, tippen greift im Vorschwung die nächste Sprosse */
    const b=C.bars[S.bar],L=N.MK_L;
    if(inp.tap){if(S.rk<b.n-1){/* nur im Vorschwung und nicht schneller als ein Griff pro 0,35 s */if(S.om>0&&S.th>-D.mk&&S.t-S.mkT>=.35){S.rk++;S.mkT=S.t;S.th=Math.asin(Math.max(-.95,Math.min(.95,(L*Math.sin(S.th)-N.RUNG)/L)));S.om+=.3;S.ev.push('catch')}else{S.om*=.4;S.ev.push('fumble')}}
      else{if(ninjaTransfer(S,1.3))return;const[vx,vy]=ninjaVel(S);ninjaLetGo(S,vx+1.6,vy+2.4,'lache');return}}
    S.om+=(-(N.G/L)*Math.sin(S.th)+.9*Math.sign(S.om||1)*Math.cos(S.th)-N.DAMP*S.om)*h;S.th=Math.max(-1.3,Math.min(1.3,S.th+S.om*h));
    S.x=ninjaRungX(S,b,S.rk)+L*Math.sin(S.th);S.y=b.y-L*Math.cos(S.th)-(N.REACH-L);return}
  if(S.mode==='trap'){/* Trapez: im Stehen schaukeln, nach oben wischen springt ab */
    const b=C.bars[S.bar],L=b.L;if(inp.up){const[vx,vy]=ninjaVel(S);ninjaLetGo(S,vx+1.2,vy+5.2,'jump');S.y+=.05;return}
    /* Den Schwung vom Aufspringen kann man nur kurz halten: die Kraft zum Anschaukeln lässt nach, danach wird es immer weniger */
    const pw=N.TRAP_P*Math.max(0,1-(S.t-S.trapT)/N.TRAP_F);S.om+=(-(N.G/L)*Math.sin(S.th)+pw*(inp.down?inp.ix:0)*Math.cos(S.th)-N.TRAP_D*S.om)*h;S.th=Math.max(-1.1,Math.min(1.1,S.th+S.om*h));S.x=b.x+L*Math.sin(S.th);S.y=b.y-L*Math.cos(S.th);return}
  if(S.mode==='net'){/* Netz: Rücken zum Wasser. Nach rechts ziehen steigt mit den Füßen vor, nach links ziehen zieht die Hände nach. Lang gestreckt kostet mehr Kraft. */
    const b=C.bars[S.bar],len=b.x1-b.x0,st0=S.st,v=inp.down?N.NET_V*Math.min(1,Math.abs(inp.ix)):0;
    if(v&&inp.ix>.15)S.nf=Math.min(len+.5,S.ns+N.NET_MAX,S.nf+v*h);else if(v&&inp.ix<-.15)S.ns=Math.min(len,S.nf-.45,S.ns+v*h);
    if(inp.tap&&S.ns>=len-.05){ninjaLetGo(S,1.5,0,'release');S.x=b.x0+S.ns;return}
    const sp=S.nf-S.ns;S.st-=D.str*(.04+.1*Math.max(0,sp-1.1)/.6)*h;
    if(S.st<=0){S.st=0;ninjaLetGo(S,0,0,'drop');return}if(S.st<.3&&Math.floor(S.st*20)!==Math.floor(st0*20))S.ev.push('weak');
    S.x=b.x0+(S.ns+S.nf)/2;S.y=b.y-.9;return}
  if(S.mode==='fpole'){S.vy=Math.max(-6,S.vy-14*h);S.y+=S.vy*h;if(S.y<=0){S.y=0;S.vy=0;S.mode='run';S.vx=N.RUN;S.ev.push('land')}return}
  if(S.mode==='qs'){/* Auf der schrägen Planke: gleich weiterspringen verbindet, danach muss sich die Figur erst umdrehen, zu früh rutscht sie ab */
    /* Verbinden geht nur mit Wischen nach oben, einfaches Tippen vor dem Umdrehen lässt abrutschen */
    const p=S.qsP;S.x=(p.x0+p.x1)/2;S.y=p.y;if(inp.tap||inp.up){const dt=S.t-S.qsT;if(inp.up&&dt<=D.jolt){ninjaQsJump(S,C,true);return}if(dt>=N.QS_TURN){ninjaQsJump(S,C,false);return}
      S.ev.push('slipqs');ninjaLetGo(S,-.6,-1,'qsoff');S.y-=.05;return}return}
  if(S.mode==='tpole'){/* Kippstange: tippen klettert, die Stange kippt immer schneller, je höher man hängt */
    const b=C.bars[S.bar],L=N.TP_L;if(inp.tap&&S.t-S.ptT>=.16&&S.tph<L-.2){S.tph=Math.min(L-.2,S.tph+.38);S.ptT=S.t;S.ev.push('zug')}
    S.pw+=2.4*(.4+S.tph/L)*Math.sin(S.pa)*h;S.pa+=S.pw*h;
    if(S.pa>=N.TP_MAX){S.pa=N.TP_MAX;const[hx,hy]=ninjaTpPt(S,b,S.tph);if(S.tph>=L-1.5){ninjaClimbTo(S,hx-.2,hy-N.REACH,hx+.6,2.6);S.ev.push('deck');return}ninjaLetGo(S,1,-2,'drop');S.x=hx-.1;S.y=hy-N.REACH;S.ev.push('short');return}
    const[hx,hy]=ninjaTpPt(S,b,S.tph);S.x=hx-.1;S.y=hy-N.REACH;return}
  if(S.mode==='rlog'||S.mode==='whirl'){ninjaSpinTick(S,inp);return}
  if(S.mode==='kork'){ninjaKoTick(S,inp);return}
  if(S.mode==='lgrip'){/* Stammrutsche: festhalten, an jeder Stufe im Moment des Aufschlags nach oben wischen */
    const b=C.bars[S.bar];if(!inp.down&&S.t-S.ldT>.05){ninjaLetGo(S,S.lv,0,'release');return}
    if(S.ldk>=0&&!S.ljolt){const j=S.ldT+N.LG_DROP;if(inp.up){if(Math.abs(S.t-j)<=D.jolt){S.ljolt=true;S.ev.push('hold');if(Math.abs(S.t-j)<=D.jolt*.4){S.nails++;S.zn++;S.ev.push('nail')}}else if(S.t<j-D.jolt)S.ev.push('early')}
      if(!S.ljolt&&S.t>j+D.jolt){ninjaLetGo(S,S.lv*.5,-1,'drop');return}}
    if(S.t-S.ldT<N.LG_DROP){const q=(S.t-S.ldT)/N.LG_DROP;S.ldy=S.ldd*(1-q*q)}else{S.ldy=0;S.lv=Math.min(N.LG_V,S.lv+3*h);const s0=S.ls;S.ls+=S.lv*h;
      for(let i=1;i<b.path.length;i++){const a=b.path[i-1],c=b.path[i];if(c[0]===a[0]&&b.x0+s0<a[0]&&b.x0+S.ls>=a[0]){S.ls=a[0]-b.x0+.001;S.ldT=S.t;S.ldd=a[1]-c[1];S.ldy=S.ldd;S.ldk=i;S.ljolt=false;S.ev.push('lgdrop');break}}}
    const end=b.path[b.path.length-1][0]-b.x0;if(S.ls>=end){ninjaLetGo(S,2.2,0,'release');return}
    S.x=b.x0+S.ls-.05;S.y=ninjaLgY(b,S.ls)+S.ldy-N.REACH+.15;return}
  if(S.mode==='fly'){/* Stangenflug: schwingen, nach oben wischen springt mit der Stange, zu wilder Schwung lässt sie von der Auflage rutschen */
    const b=C.bars[S.bar],L=b.L,last=S.fk>=b.sup.length-1;
    if(!S.ff){[S.fbx,S.fby]=b.sup[S.fk];
      if(last&&inp.up){ninjaLetGo(S,L*S.om*Math.cos(S.th),L*S.om*Math.sin(S.th),'release');return}
      if(inp.up&&!last){S.ff=true;S.fvx=1.1*L*S.om*Math.cos(S.th)+.8;S.fvy=4.6+.4*L*S.om*Math.sin(S.th);S.ev.push('launch')}
      else{S.om+=(-(N.G/L)*Math.sin(S.th)+N.PUMP*.55*(inp.down?inp.ix:0)*Math.cos(S.th)-N.DAMP*S.om)*h;S.th+=S.om*h;
        if(Math.abs(S.th)>1.1&&!S.fw){S.fw=1;S.ev.push('wobble')}if(Math.abs(S.th)<.9)S.fw=0;
        if(Math.abs(S.th)>N.FLY_SLIP){S.ev.push('slipbar');ninjaLetGo(S,L*S.om*Math.cos(S.th),L*S.om*Math.sin(S.th),'drop');return}}}
    if(S.ff){const y0=S.fby;S.fbx+=S.fvx*h;S.fvy-=N.G*h;S.fby+=S.fvy*h;S.om+=(-(N.G/L)*Math.sin(S.th)-2*S.om)*h;S.th+=S.om*h;const q=b.sup[S.fk+1];
      if(q&&S.fvy<0&&y0>=q[1]&&S.fby<=q[1]&&Math.abs(S.fbx-q[0])<=.55+D.land){S.fk++;S.ff=false;S.om=S.fvx/L*.35;S.ev.push('catch');if(Math.abs(S.fbx-q[0])<.12){S.perfect++;S.zf++;S.ev.push('flow')}}
      else if(q&&(S.fby<q[1]-.5||(S.fbx>q[0]+.7&&S.fby<q[1]+.4))){/* Auflage verfehlt: die Stange schlägt an, der Ninja fällt senkrecht ins Wasser */ninjaLetGo(S,0,Math.min(0,S.fvy),'miss');return}}
    S.x=S.fbx+L*Math.sin(S.th);S.y=S.fby-L*Math.cos(S.th)-(N.REACH-N.ARM);return}
  if(S.mode==='drip'){/* Tropfsteine: nach rechts ziehen schiebt den vorderen Griff, nach links ziehen holt den hinteren nach, tippen steckt am Plattenende um */
    const b=C.bars[S.bar],st0=S.st,len=p=>ninjaPathLen(b.plates[p]),pt=(p,s)=>ninjaDripPt(b,p,s),dist=(a,c)=>Math.hypot(a[0]-c[0],a[1]-c[1]);
    const v=inp.down?N.DRIP_V*Math.min(1,Math.abs(inp.ix)):0;let up=false;
    if(v&&inp.ix>.15){const ns=Math.min(len(S.dbp),S.dbs+v*h);if(dist(pt(S.dbp,ns),pt(S.dap,S.das))<=N.DRIP_SPAN){up=ninjaPathPt(b.plates[S.dbp],ns)[2];S.dbs=ns}}
    else if(v&&inp.ix<-.15){const lim=S.dap===S.dbp?S.dbs-.3:len(S.dap);const ns=Math.min(lim,S.das+v*h);if(ns>S.das){up=ninjaPathPt(b.plates[S.dap],ns)[2];S.das=ns}}
    if(inp.tap){const aEnd=S.das>=len(S.dap)-.05,bEnd=S.dbs>=len(S.dbp)-.05;
      if(aEnd&&S.dbp>S.dap){S.dap++;S.das=0;S.ev.push('plug')}
      else if(bEnd&&S.dbp===b.plates.length-1){const[hx]=pt(S.dbp,S.dbs);ninjaLetGo(S,4,2.5,'release');S.x=hx-.2;return}
      else if(bEnd&&S.dbp===S.dap){if(dist(pt(S.dbp+1,0),pt(S.dap,S.das))<=N.DRIP_SPAN){S.dbp++;S.dbs=0;S.ev.push('plug')}else S.ev.push('far')}}
    const sp=dist(pt(S.dap,S.das),pt(S.dbp,S.dbs));S.st-=D.str*(.035+.09*Math.max(0,sp-1.1)/.5+(up?.08:0))*h;
    if(S.st<=0){S.st=0;ninjaLetGo(S,0,0,'drop');return}if(S.st<.3&&Math.floor(S.st*20)!==Math.floor(st0*20))S.ev.push('weak');
    const[a,c]=ninjaDripHands(S,b);S.x=(a[0]+c[0])/2;S.y=Math.min(a[1],c[1])-N.REACH+.05;return}
  if(S.mode==='glass'){/* Brillenweg: ziehen hebt das hintere Ende und dreht die Brille nach vorn, tippen hängt es im nächsten Haken ein */
    const b=C.bars[S.bar],st0=S.st,last=S.gp>=b.hooks.length-1;
    if(last){if(inp.tap){const[P,E]=ninjaGlass(S,b);ninjaLetGo(S,4,2.5,'release');S.x=(P[0]+E[0])/2;return}}
    else{if(inp.down&&inp.ix>.15)S.gw=2.6*inp.ix;else S.gw+=-7*Math.cos(S.gphi)*h;S.gphi+=S.gw*h;
      if(S.gphi<=0){S.gphi=0;S.gw=0}
      if(inp.tap&&S.gphi>.3){if(Math.abs(S.gphi-Math.PI)<=D.gtol){S.gp++;S.gphi=0;S.gw=0;S.st-=.05;S.ev.push('catch');if(Math.abs(S.gphi-Math.PI)<=D.gtol*.4)S.ev.push('nail')}else S.ev.push('early')}
      if(S.gphi>Math.PI+D.gtol+.15){ninjaLetGo(S,0,-1,'miss');return}}
    S.st-=D.str*(.03+(S.gphi>.05?.1:0))*h;if(S.st<=0){S.st=0;ninjaLetGo(S,0,0,'drop');return}if(S.st<.3&&Math.floor(S.st*20)!==Math.floor(st0*20))S.ev.push('weak');
    const[P,E]=ninjaGlass(S,b),mx=(P[0]+E[0])/2,my=Math.min(P[1],E[1])+Math.abs(E[1]-P[1])/2-.25;S.x=mx;S.y=my-N.REACH;return}
  if(S.mode==='log'){/* Pendel-Stamm: schwingt weiter, Balance wie auf dem Balken, nach oben wischen springt ab */
    const b=C.bars[S.bar],L=b.L;if(inp.up){const[vx,vy]=ninjaVel(S);S.logOff=S.bar;ninjaLetGo(S,vx+4.2,vy+6,"jump");S.y+=.05;return}
    S.om+=(-(N.G/L)*Math.sin(S.th)-.04*S.om)*h;S.th+=S.om*h;const dist=D.wob*(.6*Math.sin(S.t*2.3+S.ph[0])+.8*S.om);
    S.lv+=(D.beamK*.8*S.lean+dist+N.BEAM_C*(inp.down?inp.ix:0)-N.BEAM_D*S.lv)*h;S.lean+=S.lv*h;S.x=b.x+L*Math.sin(S.th)+S.lo;S.y=b.y-L*Math.cos(S.th);if(Math.abs(S.lean)>1)ninjaFall(S,'beam');return}
  if(S.mode==='pole'){/* Senkrechte Stange: halten, man rutscht langsam ab, ziehen holt Schwung, loslassen fliegt zur nächsten */
    const b=C.bars[S.bar],L=N.ARM;if(!inp.down){const[vx,vy]=ninjaVel(S);ninjaLetGo(S,vx,vy,'release');return}
    S.py-=N.POLE_SLIDE*D.str*h;if(S.py<b.y0+.1){ninjaLetGo(S,0,-1,'drop');return}
    S.om+=(-(N.G/L)*Math.sin(S.th)+N.PUMP*inp.ix*Math.cos(S.th)-N.DAMP*S.om)*h;S.th=Math.max(-1.4,Math.min(1.4,S.th+S.om*h));S.x=b.x+L*Math.sin(S.th);S.y=S.py-L*Math.cos(S.th)-(N.REACH-N.ARM);return}
  if(S.mode==='sling'){/* Schleuder: nach links ziehen spannt, loslassen schleudert */
    const b=C.bars[S.bar];if(!inp.down&&S.sg>.05){const v=4+7*S.sg,a=.61;S.x=b.x-.05;S.y=b.y-.35-N.REACH;ninjaLetGo(S,v*Math.cos(a),v*Math.sin(a),'sling');return}
    if(inp.down)S.sg=Math.max(0,Math.min(1,S.sg+.9*(-inp.ix)*h));S.x=b.x-1.6*S.sg-.05;S.y=b.y-.35-N.REACH;return}
  if(S.mode==='chim'){/* Kamin: halten stemmt, kurz loslassen und wieder drücken ist ein Schritt hoch, zu lange loslassen rutscht ab. Hindernisse mit Wischen nach oben wegschieben. */
    const b=C.bars[S.bar],st0=S.st,blk=S.kb<b.blocks.length&&S.ch+N.REACH+.6>b.blocks[S.kb];
    if(inp.down){if(!S.cbr){const rel=S.t-S.crel;S.cbr=true;S.cv=0;if(rel>=.04&&rel<=D.chim&&S.cstep){if(blk)S.ev.push('blocked');else{S.ch=Math.min(b.H,S.ch+N.CHIM_STEP);S.st-=.01;S.ev.push('zug')}}}
      S.st-=.03*D.str*h;if(inp.up&&blk){S.kp++;S.st-=.03;S.ev.push('shove');if(S.kp>=3){S.kb++;S.kp=0;S.ev.push('push')}}}
    else{if(S.cbr){S.cbr=false;S.crel=S.t;S.cstep=true}S.cv-=10*h;S.ch=Math.max(0,S.ch+S.cv*h);if(S.ch<=0)S.cv=0;if(S.t-S.crel>D.chim)S.cstep=false}
    if(S.st<=0){S.falls++;S.why='slip';S.ev.push('slip');ninjaDropFlow(S);S.ch=0;S.cv=0;S.st=1;S.freeze=.6}
    if(S.st<.3&&Math.floor(S.st*20)!==Math.floor(st0*20))S.ev.push('weak');
    if(S.ch+N.REACH>=b.H-.3){ninjaClimbTo(S,b.x,S.ch,b.x+.9,b.H);S.ev.push('top');return}S.x=b.x;S.y=S.ch;return}
  if(S.mode==='crope'){/* Kletterseil: jeder Tipp zieht höher, oben tippen steigt auf die Plattform */
    const b=C.bars[S.bar],st0=S.st;
    {/* Schnelles Ziehen kostet viel Kraft, kurze Pausen bringen sie zurück */const gap=S.t-S.lzt;S.st+=gap>N.CR_WAIT?N.CR_REC*h:-N.CR_DR*D.str*h;S.st=Math.min(1,S.st);
      if(inp.tap&&S.ch<b.y1-.05){const q=Math.max(0,N.CR_G-gap)/N.CR_G;S.st-=D.str*(N.CR_A+N.CR_B*q*q);S.lzt=S.t}}
    if(inp.tap){if(S.ch>=b.y1-.05){if(b.deck===undefined){if(ninjaTransfer(S,1.3))return}else{ninjaClimbTo(S,b.x-.1,S.y,b.x+.75,b.deck);S.ev.push(C.goal&&C.goal.y===b.deck?'top':'deck');return}}S.ch=Math.min(b.y1,S.ch+N.CROPE_STEP);S.ev.push('zug')}
    if(S.st<=0){S.st=0;ninjaLetGo(S,0,0,'drop');return}if(S.st<.3&&Math.floor(S.st*20)!==Math.floor(st0*20))S.ev.push('weak');S.x=b.x-.08;S.y=S.ch-N.REACH;return}
  if(S.mode==='ladder'){/* Himmelsleiter: halten holt Schwung, loslassen wirft die Stange eine Stufe hoch, tippen rastet sie ein.
     Für Profis: beim Loslassen nach oben wischen (oder bei gehaltener Leertaste Pfeil hoch, mehrmals) wirft sie zwei bis vier Stufen hoch.
     Je mehr Stufen, desto knapper das Fenster zum Einrasten. Jeder Wurf kostet Kraft, weite Würfe weit überproportional: Ein Vierer frisst fast den halben Balken, nach ein oder zwei davon braucht man
     Einzelstufen oder eine Pause ohne Berühren. Auch das Vormerken eines zu frühen Tipps wird bei weiten Würfen knapper. */
    const b=C.bars[S.bar],st0=S.st,lv=Math.max(0,Math.min(3,inp.lvl||0));
    const oben=()=>{if(S.rk<b.n)return false;const dy=b.y+b.n*N.LAD_STEP;ninjaClimbTo(S,b.x-.1,dy-N.REACH,b.x+.6,dy);S.ev.push(C.goal&&C.goal.y===dy?'top':'deck');return true};
    if(S.lhk){/* verhakt: eine Seite sitzt, die andere hängt noch eine Stufe tiefer */S.lrest=S.t;S.st-=N.LAD_DRAIN*D.str*h;
      if(S.lhp>0){S.lhp=Math.min(1,S.lhp+h/N.LAD_HT);if(S.lhp>=1){S.lhk=0;S.lhp=0;S.lc=0;S.ev.push('catch');if(oben())return}}
      else if(inp.down)S.lc=Math.min(1,S.lc+h/.5);else if(S.lc>=N.LAD_HK){S.lhp=.001;S.lc=0;S.st-=N.LAD_HC*D.str;S.ev.push('haken2')}else S.lc=Math.max(0,S.lc-2*h)}
    else if(!S.lf){if(inp.down&&S.t<S.lrec){/* nach einem weiten Wurf erst wieder fangen */}else if(inp.down){S.lc=Math.min(1,S.lc+h/.5);S.lupl=Math.max(S.lupl||0,lv);S.lrest=S.t}
      else if(S.lc>N.LAD_MIN){/* weite Würfe brauchen vollen Schwung und fliegen immer ein Stück über die Zielstufe hinaus, damit man sie im Flug treffen muss */const up=S.lc>=.6?Math.min(Math.max(S.lupl||0,lv),b.n-S.rk-1):0;S.lf=true;S.lup=up;S.lvv=Math.sqrt(2*N.LAD_G*(up?N.LAD_STEP*(up+1)+.35:N.LAD_MAX*S.lc));S.lc=0;S.lupl=0;S.st-=N.LAD_COST[up]*D.str;S.ev.push(up?'launchx':'launch')}
      else{S.lc=Math.max(0,S.lc-2*h);S.lupl=0}
      if(!inp.down&&S.lc===0&&S.t-S.lrest>.3)S.st=Math.min(1,S.st+N.LAD_REST*h);else S.st-=N.LAD_DRAIN*D.str*h}
    else{S.lby+=S.lvv*h;S.lvv-=N.LAD_G*h;S.st-=N.LAD_DRAIN*D.str*h;
      const maxJ=Math.min(4,b.n-S.rk);let wj=0;for(let j=S.lup?S.lup+1:1;j<=(S.lup?S.lup+1:maxJ);j++)if(Math.abs(S.lby-j*N.LAD_STEP)<=D.lad*N.LAD_WIN[j-1]){wj=j;break}
      if(inp.tap&&!wj){const below=S.lvv<0&&S.lby<N.LAD_STEP-D.lad;if(below){S.noLad=true;ninjaLetGo(S,0,Math.min(0,S.lvv),'miss');return}S.ltap=S.t;inp={...inp,tap:false}}
      if(wj&&(inp.tap||S.t-S.ltap<=(D.buf+.08)*N.LAD_WIN[S.lup||0])){const knapp=inp.tap?S.lvv<0&&wj*N.LAD_STEP-S.lby>D.lad*N.LAD_WIN[wj-1]*N.LAD_SPAET:S.t-S.ltap>(D.buf+.08)*N.LAD_WIN[S.lup||0]*N.LAD_FRUEH;S.ltap=-9;S.lhn=Math.max(0,(S.lhn===undefined?N.LAD_HN0:S.lhn)-1);S.rk+=wj;S.lby=0;S.lf=false;S.lc=0;S.lrest=S.t;S.lrec=S.t+N.LAD_REC*(wj-1);
        if(knapp&&!S.lhn){S.lhn=N.LAD_HN+1;S.lhk=S.rk%2?1:-1;S.lhp=0;S.ev.push('haken')}
        else{S.ev.push('catch');if(wj>1){S.ev.push('catch'+wj);S.perfect++;S.zf++;S.ev.push('flow')}if(oben())return}}
      else if(S.lby<=0&&S.lvv<0){S.lby=0;S.lf=false;S.lrest=S.t;S.ev.push('reseat')}}
    if(S.st<=0){S.st=0;ninjaLetGo(S,0,-1,'drop');return}if(S.st<.3&&Math.floor(S.st*20)!==Math.floor(st0*20))S.ev.push('weak');
    S.x=b.x-.1;S.y=b.y+S.rk*N.LAD_STEP+S.lby-N.REACH-(S.lf?0:.3*S.lc)-(S.lhk?.5*N.LAD_STEP*(1-S.lhp):0);return}
  if(S.mode==='bclimb'){/* Zugbrücke hochklettern: die Füße stehen an der Wand, festhalten muss man nicht. Jeder Tipp greift einen Griff höher (frühestens alle BW_T,
     ein früher Tipp wird kurz gemerkt). Vom obersten Griff greift ein Tipp die Stange oben, dann löst die Brücke. */
    const b=C.bars[S.bar],st0=S.st;S.st-=N.BW_DR*D.str*h;if(inp.tap)S.bwq=S.t;
    if(S.t-S.bwq<=D.buf+.05&&S.t-S.bwT>=N.BW_T){S.bwq=-9;S.bwT=S.t;if(S.bwk<b.grips.length-1){S.bwk++;S.st-=N.BW_STEP*D.str;S.ev.push('step')}else{S.mode='bflip';S.bfT=S.t;S.bfj=false;S.ev.push('grab');return}}
    if(S.st<=0){S.st=0;ninjaLetGo(S,-.5,0,'drop');return}if(S.st<.3&&Math.floor(S.st*20)!==Math.floor(st0*20))S.ev.push('weak');
    const[hx,hy]=ninjaBwHand(S,b);S.x=hx-.33;S.y=hy-N.REACH+.2;return}
  if(S.mode==='bflip'){/* oben an der Stange: festhalten. Die Brücke löst, sackt ab und klappt nach vorn. Im Moment des Stopps nach oben wischen fängt den Ruck ab,
     danach liegt sie waagrecht und man hangelt unter ihr nach vorn (wie am Hangel-Labyrinth) */
    const b=C.bars[S.bar],t=S.t-S.bfT,stop=N.BW_FT+N.BW_ST;S.st-=.03*D.str*h;
    /* bis die Brücke löst, darf der Finger noch einmal kurz hoch (der Tipp, mit dem man gegriffen hat), danach muss er liegen */
    if(!inp.down&&t>=N.BW_FT){ninjaLetGo(S,0,0,'release');return}
    const jw=D.jolt*N.BW_JOLT;if(!S.bfj){if(inp.up){if(Math.abs(t-stop)<=jw){S.bfj=true;S.ev.push('hold');if(Math.abs(t-stop)<=jw*.4)S.ev.push('nail')}else if(t<stop-jw)S.ev.push('early')}
      if(t>stop+jw){ninjaLetGo(S,0,-2,'drop');return}}
    if(t>=N.BW_FT+N.BW_ROT&&S.bfj){S.bwf=(S.bwf||',')+b.i+',';S.mode='hlab';S.hj=0;S.hs=0;S.th=0;S.om=.4;S.hlm=-9;S.ev.push('locked')}
    const[hx,hy]=ninjaHands(S);S.x=hx;S.y=hy-N.REACH;return}
  if(S.mode==='blk'){/* Burgturm: am oberen Rand einmal außen herum, ziehen bewegt weiter, an den Ecken langsamer. Wie an den Fingerleisten muss man nicht festhalten.
     Ein Doppeltipp springt ab (am Ende von der rechten Seite zur nächsten Zugbrücke). */
    const b=C.bars[S.bar],L=ninjaBkLen(b),W=b.xr-b.xl,cor=Math.abs(S.ls-b.D)<.15||Math.abs(S.ls-b.D-W)<.15,v=inp.down?N.BK_V*Math.max(0,inp.ix)*(cor?N.BK_C:1):0,st0=S.st;
    S.ls=Math.min(L,S.ls+v*h);S.st-=D.str*(.05+.04*v)*h;
    if(inp.tap){if(S.t-S.tap1<.35){S.st-=.04;S.tap1=-9;ninjaLetGo(S,N.LACHE_VX,N.LACHE_VY,'lache');return}S.tap1=S.t}
    if(S.st<=0){S.st=0;ninjaLetGo(S,0,0,'drop');return}if(S.st<.3&&Math.floor(S.st*20)!==Math.floor(st0*20))S.ev.push('weak');
    const[px,py,z]=ninjaBkPt(S,b);S.dz=z;S.x=px-.05;S.y=py-N.REACH;return}
  if(S.mode==='sab'){/* Säbelzahn-Flieger: festhalten und mitfahren, das kostet Kraft. Loslassen fällt mit dem Schwung des Griffs, auch in die Tiefe.
     Den nächsten Griff fasst man im Fallen mit einem Tipp (ninjaBarInReach prüft auch die Tiefe). */
    const b=C.bars[S.bar],[gx,gy,gz]=ninjaSabPt(S,b),[vx,vz]=ninjaSabV(S,b),st0=S.st;S.st-=N.SAB_DR*D.str*h;
    if(!inp.down||S.st<=0){const drop=S.st<=0;S.st=Math.max(0,S.st);ninjaLetGo(S,vx,drop?-1:0,drop?'drop':'release');S.sbz=gz;S.sbvz=vz;return}
    if(S.st<.3&&Math.floor(S.st*20)!==Math.floor(st0*20))S.ev.push('weak');S.x=gx;S.y=gy-N.REACH;S.sbz=gz;S.vx=vx;S.vy=0;return}
  if(S.mode==='hook'){/* Am Griff im Haken: Finger halten und hin und her ziehen pendelt, loslassen lässt nicht fallen, der Griff hängt ja im Haken.
     Nach oben wischen springt ab, mit dem Griff in der Hand. Eine Kuh muss erst halb herum: halten und nach vorn ziehen dreht sie, das kostet Kraft. */
    const b=C.bars[S.bar],L=b.L,st0=S.st,turn=b.cow&&S.cowA<1;S.st-=(.025+(turn&&inp.down&&inp.ix>0?.07:0))*D.str*h;
    if(turn){if(inp.down&&inp.ix>0){S.cowA=Math.min(1,S.cowA+N.COW_T*inp.ix*h);if(S.cowA>=1){S.ev.push('cowturn');S.cowd=(S.cowd||',')+S.bar+','}}if(inp.up)S.ev.push('cowno')}
    else if(inp.up){const[vx,vy]=ninjaVel(S),c=S.carry;ninjaLetGo(S,vx+N.HK_VX,vy+N.HK_VY,'jump');S.carry=c;S.hkFrom=S.lastBar;S.y+=.05;return}
    const hp=turn?0:(inp.down?inp.ix:0)*Math.cos(S.th),[cf,over]=ninjaSwCap(L,S.th,S.om,b.cow?N.HK_AR:N.HK_A,hp);
    S.om+=(-(N.G/L)*Math.sin(S.th)+cf*N.PUMP*Math.sqrt(N.ARM/L)*hp-(over?N.SW_OD:N.DAMP)*S.om)*h;S.th+=S.om*h;if(S.th>1.3){S.th=1.3;S.om=Math.min(0,S.om)}if(S.th<-1.3){S.th=-1.3;S.om=Math.max(0,S.om)}
    if(S.st<=0){S.st=0;ninjaLetGo(S,0,-1,'drop');S.carry=null;return}if(S.st<.3&&Math.floor(S.st*20)!==Math.floor(st0*20))S.ev.push('weak');
    S.x=b.x+L*Math.sin(S.th);S.y=b.y-L*Math.cos(S.th)-(N.REACH-N.ARM);return}
  if(S.mode==='hlab'){/* Hangel-Labyrinth: halten und nach vorn ziehen hangelt die Stange entlang, bergauf langsamer und teurer. Am Ende tippen greift zur nächsten:
     das geht, wenn sie in Reichweite ist (D.hlr), nach vorn pendelnd reicht man weiter. Am Ende hin und her ziehen pendelt. Zu kurz gegriffen kostet Kraft.
     Am letzten Ende springt ein Tipp ab. */
    const b=C.bars[S.bar],[x0,y0,x1,y1]=b.segs[S.hj],len=Math.hypot(x1-x0,y1-y0),sn=(y1-y0)/len,end=S.hs>=.995,last=S.hj===b.segs.length-1,st0=S.st;
    if(!inp.down){const[vx,vy]=ninjaVel(S),k=S.bar;if(end&&last){if(b.kind==='bwall')ninjaLetGo(S,vx+N.BW_JX,vy+N.BW_JY,'jump');else ninjaLetGo(S,Math.max(3.6,vx+2.8),Math.max(2.4,vy+2.2),'jump');return}
      ninjaLetGo(S,vx,vy,'release');if(!last){S.hlk=k;S.hlj=S.hj+1}return}
    S.st-=(.025+(!end&&inp.ix>0?.035+.12*Math.max(0,sn):0))*D.str*h;
    if(!end&&inp.ix>0){S.hs=Math.min(1,S.hs+N.HL_V*(1-.5*sn)*inp.ix*h/len);S.om+=.5*inp.ix*h}else if(end)S.om+=N.PUMP*.65*inp.ix*Math.cos(S.th)*h;
    S.om+=(-(N.G/N.ARM)*Math.sin(S.th)-N.DAMP*S.om)*h;S.th+=S.om*h;if(S.th>1){S.th=1;S.om=Math.min(0,S.om)}if(S.th<-1){S.th=-1;S.om=Math.max(0,S.om)}
    if(inp.tap&&end){if(last){const[vx,vy]=ninjaVel(S);if(b.kind==='bwall')ninjaLetGo(S,vx+N.BW_JX,vy+N.BW_JY,'jump');else ninjaLetGo(S,Math.max(3.6,vx+2.8),Math.max(2.4,vy+2.2),'jump');return}
      const[hx,hy]=ninjaHlHand(b,S),nx=b.segs[S.hj+1],d=Math.hypot(nx[0]-hx,nx[1]-hy);
      if(d<=ninjaHlReach(S)){S.hj++;S.hs=0;S.om*=.4;S.ev.push('grab');if(d>D.hlr)S.ev.push('nail')}else{S.st-=.1;S.om*=.3;S.ev.push('short')}}
    if(S.st<=0){S.st=0;ninjaLetGo(S,0,-1,'drop');return}if(S.st<.3&&Math.floor(S.st*20)!==Math.floor(st0*20))S.ev.push('weak');
    const[hx,hy]=ninjaHlHand(b,S);S.x=hx+N.ARM*Math.sin(S.th);S.y=hy-N.ARM*Math.cos(S.th)-(N.REACH-N.ARM);return}
  if(S.mode==='pizza'){/* Pizza-Party: halten holt Schwung, loslassen schleudert hoch. Im Flug gibt ein Wischen zur Seite dem Stück Drehschwung (inp.pzk, Stärke mit Richtung),
     es dreht mit diesem Tempo weiter, auch über die halbe Drehung hinaus. Im Fallen tippen, wenn die Hände unten an den Seiten sind: das Fenster ist umso kleiner,
     je weiter das Stück von der halben Drehung abweicht, ab PZ_TOL Grad lässt es sich nicht greifen. Umgedreht springt ein Tipp zur nächsten Stange. Hängen und Hochschnellen kosten Kraft. */
    const b=C.bars[S.bar],st0=S.st,low=ninjaPzLow(b);S.st-=N.PZ_DRAIN*D.str*h;
    if(S.pzt){if(inp.tap){S.pzd=(S.pzd||',')+b.i+',';S.x=b.x;S.y=low-N.REACH;ninjaLetGo(S,N.PZ_VX,N.PZ_VY,'lache');/* wer den Finger nach dem Absprung liegen lässt, greift die nächste Stange von selbst */S.gTap=S.t+.4;return}}
    else if(!S.pf){if(inp.down)S.pc=Math.min(1,S.pc+h/.5);else if(S.pc>.12){S.pf=true;S.phy=ninjaPzTop(b);S.pvv=Math.sqrt(2*N.PZ_G*N.PZ_H*S.pc);S.pzw=0;S.pzr=0;S.pzk=false;S.pc=0;S.st-=N.PZ_COST;S.ptap=-9;S.ev.push('launch')}else S.pc=Math.max(0,S.pc-2*h)}
    else{if(inp.pzk&&!S.pzk){S.pzk=true;S.pzdir=inp.pzk<0?-1:1;S.pzw=Math.min(N.PZ_KMAX,Math.abs(inp.pzk))*N.PZ_W/(b.inert||1);S.ev.push('pzspin')}
      S.phy+=S.pvv*h;S.pvv-=N.PZ_G*h;S.pzr+=S.pzw*h;const w=ninjaPzWin(S,D),win=S.pvv<0&&w>0&&Math.abs(S.phy-low)<=w;
      if(inp.tap&&!(S.pvv<0&&S.phy<low-D.pz))S.ptap=S.t;
      if(win&&S.t-S.ptap<=D.buf+.05){S.ev.push('catch');if(Math.abs(S.phy-low)<=D.pz*.4&&Math.abs(ninjaPzDev(S))<=D.pza)S.ev.push('nail');S.pf=false;S.pzt=true;S.pzr=1;S.ptap=-9}
      else if(S.pvv<0&&S.phy<low-D.pz){const dv=ninjaPzDev(S);if(Math.abs(dv)>D.pza)S.ev.push(dv<0?'pzlow':'pzhigh');S.x=b.x-.1;S.y=S.phy-N.REACH;ninjaLetGo(S,0,S.pvv,'miss');return}}
    if(S.st<=0){S.st=0;ninjaLetGo(S,0,-1,'drop');return}if(S.st<.3&&Math.floor(S.st*20)!==Math.floor(st0*20))S.ev.push('weak');
    S.x=b.x-.1;S.y=ninjaPzHand(S,b)-N.REACH-(S.pf||S.pzt?0:.3*S.pc);return}
  if(S.mode==='ledge'){/* Fingerleisten: ziehen bewegt nach rechts, schnelles Hangeln kostet viel Kraft, Warten kostet auch Kraft, Doppeltipp springt weiter */
    const b=C.bars[S.bar],len=ninjaLedgeLen(b),v=inp.down?N.LEDGE_V*Math.max(0,inp.ix):0;S.ls=Math.min(len,S.ls+v*h);S.lsv=v;
    const st0=S.st;S.st-=D.str*(.045+.035*v*v*v)*h*(b.path&&ninjaPathPt(b,S.ls)[2]?1.8:1);
    if(inp.tap){if(S.t-S.tap1<.35){S.st-=.04;S.tap1=-9;ninjaLetGo(S,N.LACHE_VX,N.LACHE_VY,'lache');return}S.tap1=S.t}
    if(S.st<=0){S.st=0;ninjaLetGo(S,0,0,'drop');return}
    if(S.st<.3&&Math.floor(S.st*20)!==Math.floor(st0*20))S.ev.push('weak');
    if(b.path){const[px,py]=ninjaPathPt(b,S.ls);S.x=px-.05;S.y=py-N.REACH;return}S.x=b.x0+S.ls-.05;S.y=b.y-N.REACH;return}
  if(S.mode==='slide'&&C.bars[S.bar].curve){/* Kurvenrutsche: wer bis zum Ende festhält, prallt ab und rutscht zurück */
    const b=C.bars[S.bar],Lx=b.x1-b.x0,[,,a0]=ninjaRail(b,S.su);
    if(!inp.down){ninjaLetGo(S,S.sv*Math.cos(a0),S.sv*Math.sin(a0),'release');return}
    S.sv+=(-N.G*.6*Math.sin(a0)-.5*Math.sign(S.sv))*h;S.su+=S.sv*Math.cos(a0)*h;if(S.su>=Lx){S.su=Lx;S.sv=-Math.abs(S.sv)*.35;S.ev.push('bump')}if(S.su<0){S.su=0;S.sv=Math.max(0,S.sv)}
    const[rx,ry]=ninjaRail(b,S.su);S.x=rx-.05;S.y=ry-.35-N.REACH;return}
  if(S.mode==='slide'){/* Rutschgriff: festhalten, bis die Schiene endet */
    const b=C.bars[S.bar],dx=b.x1-b.x0,dy=b.y1-b.y0,L=Math.hypot(dx,dy),c=dx/L,s=dy/L;
    if(!inp.down){ninjaLetGo(S,S.sv*c,S.sv*s,'release');return}
    S.sv=Math.max(1,S.sv+(-N.G*s*.6-1)*h);S.su=Math.min(L,S.su+S.sv*h);S.x=b.x0+c*S.su-.05;S.y=b.y0+s*S.su-.35-N.REACH;
    if(S.su>=L)ninjaLetGo(S,S.sv*c*.6,0,'stop');return}
  if(S.mode==='wall'){const w=Object.assign({},C.wall,{h:ninjaWallH(S)}),[,,a]=ninjaWallPt(w,S.ws);S.wv-=(N.WALL_D*Math.sin(a)+N.WALL_F)*h;S.ws+=S.wv*h;const[px,py]=ninjaWallPt(w,S.ws);S.x=px;S.y=py;
    if(inp.tap){if(S.y+N.REACH>=w.h-D.wallTol){ninjaClimbTo(S,w.x-.3,S.y,w.x+.4,w.h);if(S.wallType==='mega')S.megaWin=true;S.ev.push(S.wallType==='mega'?'mega':C.wall.mid?'deck':'top');return}
      /* Wer zu früh greift, rutscht ab */if(S.t-S.wt0>.3){S.ev.push('early');ninjaWallFail(S,z);return}}
    if(S.ws<=0&&S.wv<0)ninjaWallFail(S,z);return}
  if(S.mode==='climb'){S.cl+=h/.45;if(S.cl>=1){S.mode='run';S.x=S.clx1;S.y=S.cly1;S.vx=N.RUN}return}}
/* Form der Kurvenrutsche: erst flach, dann steil bis zur Senke, am Ende ein Stück hoch. Liefert x, y und Neigung. */
function ninjaRailY(b,u){const sm=q=>q*q*(3-2*q);return u<.75?b.y0-b.D*sm(u/.75):b.y0-b.D+b.D*b.rise*sm((u-.75)/.25)}
function ninjaRail(b,su){const Lx=b.x1-b.x0,u=Math.max(0,Math.min(1,su/Lx)),y=ninjaRailY(b,u),e=.004,y2=ninjaRailY(b,Math.min(1,u+e)),y1=ninjaRailY(b,Math.max(0,u-e));return[b.x0+su,y,Math.atan2(y2-y1,(Math.min(1,u+e)-Math.max(0,u-e))*Lx)]}
/* Versuch an der Wand gescheitert: Mega-Wand gibt noch einen Versuch an der normalen Wand, die normale Wand hat drei. Danach zählt es als Sturz. */
function ninjaWallFail(S,z){if(S.wallType==='mega'){S.wallType='wall';S.wtLeft=1;S.ev.push('megafail');ninjaRespawn(S,z);S.freeze=.8;return}
  S.wtLeft--;if(S.wtLeft>0){S.ev.push('retry');ninjaRespawn(S,z);S.freeze=.8;return}
  S.falls++;S.why='slip';S.ev.push('slip');ninjaRespawn(S,z);S.freeze=.6;S.wallType=null;S.wtLeft=0}
/* Steht ein Sturz kurz bevor? Dann kann das Spiel die Rettung anbieten.
   In der Luft unter Plattformhöhe, kurz vor dem Kippen vom Balken, fast ohne Kraft an den Fingerleisten oder beim Abrutschen unter der Wandkante. */
function ninjaDanger(S){if(S.done||S.freeze>0||S.resume)return false;if(S.mode==='rlog'||S.mode==='whirl'||S.mode==='kork')return S.rwe<0&&Math.abs(S.rwl)>.75&&S.rwl*S.rwlv>0;if(S.mode==='air')return S.y<-.25&&S.vy<0&&!S.kaZ&&!(S.kk&&ninjaKanteBald(S));if(S.mode==='run')return S.onBeam&&Math.abs(S.lean)>.75&&S.lean*S.lv>0;
  if(S.mode==='ledge'||S.mode==='net'||S.mode==='crope'||S.mode==='chim'||S.mode==='drip'||S.mode==='glass'||S.mode==='pizza'||S.mode==='hlab'||S.mode==='hook'||S.mode==='sab'||S.mode==='bclimb'||S.mode==='bflip'||S.mode==='blk'||S.mode==='ladder')return S.st<.05;if(S.mode==='fly')return!S.ff&&Math.abs(S.th)>1.18&&S.th*S.om>0;if(S.mode==="tpole")return S.pa>.85&&S.tph<NINJA.TP_L-1.5-.4;if(S.mode==='log')return Math.abs(S.lean)>.75&&S.lean*S.lv>0;if(S.mode==='wall')return S.wallType!=='mega'&&S.wtLeft<=1&&S.wv<0&&S.y+NINJA.REACH<ninjaWallH(S)-S.D.wallTol;return false}
/* Rettungsplan: die gemerkten Haltungen im aktuellen Hindernis, jüngste zuerst. Das Spiel prüft während der Zeitlupe pro Bild eine davon (ninjaRescueStep),
   damit nichts ruckelt. Gelingt die Rettung, geht es von der ersten bestandenen Haltung weiter, sonst vom Anfang des Hindernisses. Ein Sturz zählt nicht. */
function ninjaRescuePlan(S){const zi=S.zi;return{zi,list:(S.snaps||[]).filter(q=>q.zi===zi).reverse(),i:0,got:null,done:false}}
function ninjaRescueStep(S,P){if(P.done)return;const o=P.list[P.i++];if(!o){P.done=true;return}const T=ninjaClone(S);T.zi=P.zi;ninjaApplySnap(T,o);if(ninjaCanGo(T,P.zi)){P.got=o;P.done=true}}
function ninjaRescue(S,P){P=P||ninjaRescuePlan(S);while(!P.done)ninjaRescueStep(S,P);ninjaDropFlow(S);
  if(P.got){const keep={perfect:S.perfect,nails:S.nails,lostF:S.lostF};ninjaApplySnap(S,P.got);Object.assign(S,keep)}
  else{ninjaRespawn(S,S.C.zones[P.zi]);S.freeze=0;if(S.fm===undefined){S.resume='tap';S.resT=0}}
  S.snaps=[];S.snapT=S.t;S.ev.push('saved')}
/* Rettung misslungen: was die Gefahrenanzeige angekündigt hat, passiert jetzt auch */
function ninjaRescueFail(S){if(S.done)return;if(S.mode==='chim'||S.mode==='crope'||S.mode==='ledge'||S.mode==='net'||S.mode==='drip'||S.mode==='glass'||(S.mode==='ladder'&&S.st!==undefined)){if(S.mode==='chim'){S.st=0;return}}
  if(NINJA_GRIP.includes(S.mode)&&S.mode!=='log'){ninjaLetGo(S,0,-1,'drop');return}if(S.mode==='log'){S.lean=(S.lean>=0?1:-1)*1.2}}
/* Mehrere feste Schritte für die vergangene Zeit dt. tap gilt nur im ersten Schritt. */
/* Bildschirme mit mehr als 120 Bildern pro Sekunde haben Bilder ganz ohne Rechenschritt. S.ate sagt, ob die Eingabe dieses Bildes verarbeitet wurde, sonst bleibt der Tipp für das nächste Bild liegen. */
function ninjaStep(S,inp,dt){S.acc=(S.acc||0)+Math.min(.1,dt);let first=true;while(S.acc>=NINJA.H){S.acc-=NINJA.H;ninjaTick(S,first?inp:{down:inp.down,tap:false,ix:inp.ix,up:false,dn:false,lvl:inp.lvl,spin:inp.spin});first=false}S.ate=!first;return S}
/* ---------- Testläufer ----------
   Er probiert jede Entscheidung vorher in einer Kopie des Spiels aus und dient den Tests, der Prüfung neuer Parcours und der Vorführung. */
/* Kopien laufen ohne Rettung an der Kante: Dort geht es darum, ob etwas ohne Glück gelingt */
function ninjaClone(S){return Object.assign({},S,{ev:[],bot:null,acc:0,kk:false})}
function ninjaAirPol(T){if(T.mode==='tramp')return{down:false,tap:!T.big,ix:0};
  if(T.mode==='air'&&T.carry&&ninjaHookNear(T,.75)>=0)return{down:true,tap:true,ix:0};
  if(T.mode==='air'){const k=ninjaBarInReach(T,.72);const k2=k<0&&T.vy<-1?ninjaBarInReach(T):k;if(k2>=0)return{down:true,tap:true,ix:0}}return{down:false,tap:false,ix:0}}
const NINJA_GRIP=['bclimb','bflip','blk','sab','hook','hlab','pizza','hang','ladder','ledge','slide','drum','monkey','trap','net','crope','log','pole','sling','fly','drip','glass','tpole','lgrip'];
/* Spielt die Kopie mit der Luft-Regel weiter, bis sie landet, greift oder fällt */
function ninjaSimAir(T,max){const f0=T.falls,b0=T.bar;for(let i=0;i<max;i++){const wasAir=T.mode!=='run';ninjaTick(T,ninjaAirPol(T));
    if(T.falls>f0)return{fall:true};if(NINJA_GRIP.includes(T.mode)&&T.bar!==b0)return{grab:T.bar};
    if(T.mode==='qs'&&wasAir)return{land:T.qsP,x:T.x};if(T.mode==='run'&&wasAir){const p=ninjaGround(T.C,T.x,T.y,T);return{land:p,x:T.x}}}return{none:true}}
function ninjaGood(S,o,p){if(o.grab!==undefined)return o.grab!==S.bar;if(!o.land||o.land===p||o.land.x0<(p?p.x0:S.x))return false;
  const q=o.land,m=Math.min(.5,(q.x1-q.x0)*.3);return o.x>=q.x0+m&&o.x<=q.x1-m}
function ninjaTryJump(S,p,skip){const T=ninjaClone(S);for(let i=0;i<skip;i++)ninjaTick(T,{down:false,tap:false,ix:0});if(T.mode!=='run')return null;ninjaTick(T,{down:false,tap:true,ix:0});const o=ninjaSimAir(T,360);return ninjaGood(S,o,p)?o:null}
function ninjaBot(S){const N=NINJA,C=S.C,D=S.D,m=S.bot||(S.bot={down:false,safe:null,dbl:0}),I={down:false,tap:false,ix:0};
  if(S.freeze>0||S.done)return I;
  if(S.resume)return{down:true,tap:true,ix:0};
  if(S.rest){I.tap=S.fm>=S.fmx*(S.botRest===undefined?.6:S.botRest)||S.restT>6;return I}
  if(S.mode!=='ledge')m.dbl=0;
  if(S.mode==='pick'){const pk=S.botPick||{split:S.seed&1?'a':'b',wall:'mega'},z=C.zones[S.zi],first=z.type==='split'?pk.split==='a':pk.wall==='mega';if(first)I.up=true;else I.dn=true;return I}
  if(S.mode==='run'){const p=ninjaGround(C,S.x,S.y,S);if(!p)return I;
    if(p.top){I.tap=S.x>=C.goal.x-.5;return I}
    if(p.beam){const ramp=Math.min(1,.3+S.bt/2.5);I.down=true;I.ix=-Math.max(-1,Math.min(1,(D.beamK*ramp*S.lean+ninjaDisturb(S,p))/N.BEAM_C+1.8*S.lean+.7*S.lv));return I}
    if(S.zone==='wall'&&S.y<.05){const xr=C.wall.x-C.wall.r;I.tap=Math.round(S.t*120)%10===0;if(S.kickT<0&&S.wallType==='mega'&&S.x>=xr-.62)I.up=true;return I}
    if(S.zone==='kamin')return I;
    if(!p.ball&&p.x1-S.x>3.2)return I;
    if(m.safe&&m.safe.p===p&&m.safe.ok)return I;
    if(!m.safe||m.safe.p!==p){const T=ninjaClone(S);const f0=T.falls;let ok=false;for(let i=0;i<240;i++){const air=T.mode!=='run';ninjaTick(T,{down:false,tap:false,ix:0});if(T.falls>f0)break;if(T.mode==='run'&&air){ok=true;break}}m.safe={p,ok};if(ok)return I}
    const o=ninjaTryJump(S,p,0);if(!o)return I;
    if(o.grab!==undefined){I.tap=true;return I}
    const q=o.land;if(o.x>=(q.x0+q.x1)/2-.15*(q.x1-q.x0)||!ninjaTryJump(S,p,1))I.tap=true;return I}
  if(S.mode==='air'||S.mode==='tramp'){const a=ninjaAirPol(S);if(a.tap&&m.down&&S.mode==='air')return{down:true,tap:false,ix:0};m.down=a.down;return a}
  if(S.mode==='hang'&&C.bars[S.bar].kind==='stamp'&&!S.sjolt){I.down=true;I.up=S.t>=S.sdT+N.STAMP_T-.004;return I}
  if((S.mode==='hang'&&!['wheel','bag'].includes(C.bars[S.bar].kind))||S.mode==='pole'){I.down=true;I.ix=S.om>=0?1:-1;if(Math.abs(S.om)<.3&&Math.abs(S.th)<.15)I.ix=1;
    /* loslassen, wenn es jetzt und auch drei und sechs Takte später klappt: so liegt der Moment mitten im Fenster statt an dessen Rand */
    if(S.om>.3&&S.th>.15){const rel=X=>{const T=ninjaClone(X);ninjaTick(T,{down:false,tap:false,ix:0});const o=ninjaSimAir(T,300);return ninjaGood(X,o,null)&&(o.grab===undefined||o.grab>S.bar)};
      if(rel(S)){const T=ninjaClone(S);let ok=true;for(let q=0;q<2&&ok;q++){for(let j=0;j<3;j++)ninjaTick(T,{down:true,tap:false,ix:I.ix});if(T.mode!==S.mode||T.bar!==S.bar)break;ok=rel(T)}if(ok){I.down=false;I.ix=0}}}
    m.down=I.down;return I}
  if(S.mode==='ladder'){if(S.lhk){I.down=S.lc<.5&&!S.lhp;m.down=I.down;return I}if(!S.lf){if(S.lc<N.LAD_MIN&&(m.rest||S.st<.22)){m.rest=S.st<.55;return I}I.down=S.lc<.7;m.down=I.down;return I}if(Math.abs(S.lby-N.LAD_STEP)<=D.lad*.5&&S.lvv<=.8){I.tap=true;I.down=true}m.down=I.down;return I}
  if(S.mode==='bclimb'){const top=S.bwk>=C.bars[S.bar].grips.length-1;if(S.t-S.bwT>=N.BW_T+.02)I.tap=true;I.down=top;m.down=top;return I}
  if(S.mode==='bflip'){I.down=true;I.up=!S.bfj&&S.t-S.bfT>=N.BW_FT+N.BW_ST-.004;m.down=true;return I}
  if(S.mode==='blk'){const b=C.bars[S.bar];if(S.ls<ninjaBkLen(b)-.02&&!m.dbl){I.down=true;I.ix=1;return I}
    if(!m.dbl){m.dbl=S.t;I.tap=true}else if(S.t-m.dbl>.12){I.tap=true;m.dbl=0}return I}
  if(S.mode==='sab'){/* Säbelzahn: festhalten, auf der vorderen Hälfte prüfen, ob Loslassen jetzt und auch etwas später zum nächsten Griff oder aufs Podest führt */
    const b=C.bars[S.bar];I.down=true;if(ninjaSabPt(S,b)[0]<b.x)return I;
    const ok=q=>{const T=ninjaClone(S);for(let i=0;i<q;i++)ninjaTick(T,{down:true,tap:false,ix:0});if(T.mode!=='sab')return false;ninjaTick(T,{down:false,tap:false,ix:0});const o=ninjaSimAir(T,150);
      if(o.grab!==undefined)return C.bars[o.grab].kind==='saber'&&o.grab>S.bar;return!!(o.land&&o.land.y>.2&&o.land.x0>b.x)};
    if(ok(0)&&ok(4)){I.down=false;m.down=false}return I}
  if(S.mode==='hook'){const b=C.bars[S.bar];I.down=true;if(b.cow&&S.cowA<1){I.ix=1;return I}I.ix=Math.abs(S.th)<.5?(S.om>=0?1:-1):0;
    /* nur abspringen, wenn es auch etwas später noch klappt: ein Mensch nimmt lieber den bequemen Moment als den ersten möglichen */
    const ok=X=>{const T=ninjaClone(X);ninjaTick(T,{down:true,up:true,ix:0});const o=ninjaSimAir(T,300);return ninjaGood(X,o,null)&&(o.grab===undefined||C.bars[o.grab].x>b.x)};
    if(S.om>0&&S.th>-.4&&ok(S)){const T=ninjaClone(S);let good=true;for(let q=1;q<=2&&good;q++){for(let j=0;j<3;j++)ninjaTick(T,{down:true,ix:I.ix});good=T.mode==='hook'&&ok(T)}if(good)I.up=true}return I}
  if(S.mode==='hlab'){const b=C.bars[S.bar];I.down=true;if(S.hs<.995){I.ix=1;return I}if(S.hj===b.segs.length-1){if(b.kind==='bwall'){/* Zugbrücke: aufschaukeln und loslassen, wenn der Sprung jetzt und etwas später zum nächsten Teil führt */
      const ok=q=>{const T=ninjaClone(S);for(let i=0;i<q;i++)ninjaTick(T,{down:true,tap:false,ix:S.om>=0?1:-1});if(T.mode!=='hlab')return false;ninjaTick(T,{down:false,tap:false,ix:0});const o=ninjaSimAir(T,200);return o.grab!==undefined&&o.grab>S.bar};
      if(S.om>0&&ok(0)&&ok(4)&&ok(8)){I.down=false;m.down=false;return I}I.ix=Math.abs(S.th)<.7?(S.om>=0?1:-1):0;return I}
    I.tap=S.om>=0&&S.th>=0;I.ix=S.om>=0?0:-1;return I}
    /* wie ein Mensch: im Vorwärtsschwung loslassen und im Flug zur nächsten Stange tippen, wenn das jetzt und auch etwas später klappt */
    const ok=q=>{const T=ninjaClone(S);for(let i=0;i<q;i++)ninjaTick(T,{down:true,tap:false,ix:0});if(T.mode!=='hlab'||T.hj!==S.hj)return false;ninjaTick(T,{down:false,tap:false,ix:0});return ninjaSimAir(T,120).grab===S.bar};
    if(S.om>0&&ok(0)&&ok(3)){I.down=false;m.down=false;return I}I.ix=Math.abs(S.th)<.7?(S.om>=0?1:-1):0;return I}
  if(S.mode==='pizza'){if(S.pzt){I.tap=true;return I}if(!S.pf){I.down=S.pc<.9;m.down=I.down;return I}const b=C.bars[S.bar],lo=ninjaPzLow(b);
    if(!S.pzk){const t=(S.pvv+Math.sqrt(S.pvv*S.pvv+2*N.PZ_G*(S.phy-lo)))/N.PZ_G;I.pzk=(1-S.pzr)*(b.inert||1)/(N.PZ_W*Math.max(.05,t-N.H));return I}
    if(S.pvv<0&&Math.abs(S.phy-lo)<=ninjaPzWin(S,D)*.5){I.tap=true;I.down=true}return I}
  if(S.mode==='ledge'){const b=C.bars[S.bar];if(S.ls<ninjaLedgeLen(b)-.1&&!m.dbl){I.down=true;I.ix=.53;return I}
    if(!m.dbl){m.dbl=S.t;I.tap=true}else if(S.t-m.dbl>.12){I.tap=true;m.dbl=0}return I}
  if(S.mode==='slide'){I.down=true;const b=C.bars[S.bar];if(b.curve&&S.sv>0&&S.su>(b.x1-b.x0)*.4){const T=ninjaClone(S);ninjaTick(T,{down:false,tap:false,ix:0});const o=ninjaSimAir(T,300);if(ninjaGood(S,o,null)&&(o.grab===undefined||o.grab>S.bar))I.down=false}return I}
  /* Räder und Boxsack: Schwung holen und umgreifen, sobald der nächste Griff sicher erreichbar ist */
  if(S.mode==='hang'&&['wheel','bag'].includes(C.bars[S.bar].kind)){const b=C.bars[S.bar];I.down=true;I.ix=S.om>=0?1:-1;if(Math.abs(S.om)<.3&&Math.abs(S.th)<.15)I.ix=1;const k=ninjaBarInReach(S,(b.kind==='wheel'?1.3:1.25)*.75);if(k>S.bar)I.tap=true;return I}
  if(S.mode==='drum'){I.down=true;I.ix=1;const k=ninjaBarInReach(S,1.15*.8);if(k>S.bar)I.tap=true;return I}
  if(S.mode==='monkey'){const b=C.bars[S.bar];if(S.rk<b.n-1){I.tap=S.om>.3&&S.th>.05&&S.t-S.mkT>=.36;return I}m.mk=false;
    if(S.om>.2){const T=ninjaClone(S);ninjaTick(T,{down:false,tap:true,ix:0});const o=T.mode==='air'?ninjaSimAir(T,300):{grab:T.bar};if(ninjaGood(S,o,null)&&(o.grab===undefined||o.grab>S.bar))I.tap=true}return I}
  if(S.mode==='trap'){I.down=true;I.ix=S.om>=0?1:-1;if(Math.abs(S.om)<.2&&Math.abs(S.th)<.1)I.ix=1;
    if(S.om>.2&&S.th>.05){const T=ninjaClone(S);ninjaTick(T,{down:false,tap:false,ix:0,up:true});const o=ninjaSimAir(T,300);if(o.grab!==undefined&&o.grab!==S.bar)I.up=true}return I}
  if(S.mode==='net'){const b=C.bars[S.bar],len=b.x1-b.x0;if(S.ns>=len-.05){I.tap=!m.nt;m.nt=!m.nt;return I}I.down=true;I.ix=S.nf<Math.min(len+.5,S.ns+1.25)-.02?1:-1;return I}
  if(S.mode==='qs'){if(S.t-S.qsT<=D.jolt*.4)I.up=true;else I.tap=S.t-S.qsT>=N.QS_TURN+.02;return I}
  if(S.mode==='tpole'){I.tap=S.t-S.ptT>=.17;return I}
  if(S.mode==='rlog'||S.mode==='whirl')return ninjaSpinBot(S,I);
  if(S.mode==='kork')return ninjaKoBot(S,I);
  if(S.mode==='lgrip'){I.down=true;I.up=S.ldk>=0&&!S.ljolt&&S.t>=S.ldT+N.LG_DROP-.004;return I}
  if(S.mode==='fly'){const b=C.bars[S.bar],last=S.fk>=b.sup.length-1;I.down=true;if(S.ff)return I;
    if(last){I.ix=Math.abs(S.th)<.45?(S.om>=0?1:-1):0;if(S.om>.3){const T=ninjaClone(S);ninjaTick(T,{up:true,down:true,ix:0});const o=ninjaSimAir(T,300);if(ninjaGood(S,o,null))I.up=true}return I}
    if(S.om>.2){const T=ninjaClone(S);ninjaTick(T,{down:true,up:true});for(let q=0;q<200&&T.mode==='fly'&&T.ff;q++)ninjaTick(T,{down:true});if(T.mode==='fly'&&T.fk===S.fk+1){I.up=true;return I}}
    I.ix=Math.abs(S.th)<.5?(S.om>=0?1:-1):0;return I}
  if(S.mode==='drip'){const b=C.bars[S.bar],len=p=>ninjaPathLen(b.plates[p]),aEnd=S.das>=len(S.dap)-.05,bEnd=S.dbs>=len(S.dbp)-.05;
    if(aEnd&&S.dbp>S.dap){I.tap=Math.round(S.t*120)%6===0;return I}if(bEnd&&S.dbp===b.plates.length-1){const T=ninjaClone(S);ninjaTick(T,{tap:true});const o=ninjaSimAir(T,300);I.tap=ninjaGood(S,o,null);return I}
    if(bEnd&&S.dbp===S.dap&&Math.hypot(...[0,1].map(q=>ninjaDripPt(b,S.dbp+1,0)[q]-ninjaDripPt(b,S.dap,S.das)[q]))<=N.DRIP_SPAN){I.tap=Math.round(S.t*120)%6===0;return I}
    const T=ninjaClone(S);ninjaTick(T,{down:true,ix:1});const sp=Math.hypot(...[0,1].map(q=>ninjaDripPt(b,S.dap,S.das)[q]-ninjaDripPt(b,S.dbp,S.dbs)[q])),back=S.dap<S.dbp||S.das<S.dbs-.32;I.down=true;I.ix=T.dbs>S.dbs+1e-4&&(sp<1.25||!back)?1:-1;return I}
  if(S.mode==='glass'){const b=C.bars[S.bar];if(S.gp>=b.hooks.length-1){const T=ninjaClone(S);ninjaTick(T,{tap:true});const o=ninjaSimAir(T,300);I.tap=ninjaGood(S,o,null);return I}
    if(S.gphi<1.9&&S.gw>=0){I.down=true;I.ix=1;return I}I.tap=Math.abs(S.gphi-Math.PI)<D.gtol*.3;return I}
  if(S.mode==='crope'){const b=C.bars[S.bar],g=S.t-S.lzt;/* ruhiger Rhythmus, auf kurzen Seilen zügiger, bei wenig Kraft Pause */I.tap=S.ch>=b.y1-.05?g>.2:(S.st>.25?g>=(b.y1-b.y0<6?.3:.45):g>=1.6);return I}
  if(S.mode==='log'){const b=C.bars[S.bar],dist=D.wob*(.6*Math.sin(S.t*2.3+S.ph[0])+.8*S.om);I.down=true;I.ix=-Math.max(-1,Math.min(1,(D.beamK*.8*S.lean+dist)/N.BEAM_C+1.8*S.lean+.7*S.lv));
    if(S.om>.05){const T=ninjaClone(S);ninjaTick(T,{down:true,ix:I.ix,up:true});const o=ninjaSimAir(T,300);if(ninjaGood(S,o,null))I.up=true}return I}
  if(S.mode==='sling'){I.down=true;I.ix=-1;if(S.sg>.15){const T=ninjaClone(S);ninjaTick(T,{down:false});const o=ninjaSimAir(T,300);if(ninjaGood(S,o,null)){const q=o.land;if(o.x>=q.x0+.6)I.down=false}}return I}
  if(S.mode==='chim'){const b=C.bars[S.bar],blk=S.kb<b.blocks.length&&S.ch+N.REACH+.6>b.blocks[S.kb];m.cT=m.cT||0;
    if(blk){I.down=true;I.up=Math.round(S.t*120)%24===0;return I}if(S.cbr){I.down=S.t-S.crel<.25+.12;return I}I.down=S.t-S.crel>=.12;return I}
  if(S.mode==='wall'){const wh=ninjaWallH(S);I.tap=S.y+N.REACH>=wh-.05||(S.wv<=0&&S.y+N.REACH>=wh-D.wallTol*.6);return I}
  return I}
/* Lässt den Testläufer einen Parcours ablaufen. Ergebnis: Zeit oder 0, wenn er nicht ohne Sturz ankommt. */
function ninjaSolve(C,diff,pick){const S=ninjaNew(1,{course:C,diff:diff===undefined?1:diff});S.botPick=pick||{split:'a',wall:'wall'};for(let i=0;i<120*120&&!S.done;i++){ninjaTick(S,ninjaBot(S));S.ev.length=0;if(S.falls)return 0}return S.done?S.t:0}
/* Bestzeit des Testläufers auf Normal: Maßstab für Medaillen und Zeitlimit */
function ninjaRef(C){if(!C.ref)C.ref=Math.max(ninjaSolve(C,1,{split:'a',wall:'wall'}),C.zones.some(z=>z.type==='split')?ninjaSolve(C,1,{split:'b',wall:'wall'}):0)||30;return C.ref}
function ninjaMedal(t,falls,ref){ref=ref||14.5;return t<=ref*1.4&&falls===0?3:t<=ref*2.1?2:t<=ref*3.4?1:0}
/* ---------- Münzen und Shop ----------
   Belohnungen in Münzen. Im Hindernistraining gibt es keine, damit man dort nicht sammeln kann. */
/* Münzen. Je Parcours merkt sich das Spiel in cl, was schon bezahlt wurde: Geschafft, Medaille, Mega-Wand und Bestzeit gibt es nur einmal,
   eine bessere Medaille zahlt nur den Unterschied, Flow und perfekte Absprünge nur, was über den bisher besten Lauf hinausgeht.
   Zufallsparcours zahlen weniger, weil es davon unendlich viele gibt. */
const NINJA_PAY={done:10,medal:[0,10,20,40],flow:1,nail:1,mega:25,record:10,today:15,tour:[0,40,50,60,70,90],win:250,rek:60,rnd:{done:3,medal:[0,2,5,10]}};
function ninjaEarn(r,cl){const P=NINJA_PAY,o=[];cl=cl||{};if(r.kind==='prac')return o;const R=r.kind==='rnd'?P.rnd:P;
  if(r.kind!=='tour'){if(!cl.d){cl.d=1;o.push(['Parcours geschafft',R.done])}const m=r.medal||0,pm=cl.m||0;if(m>pm){o.push([['','Bronze','Silber','Gold'][m]+(pm?' statt '+['','Bronze','Silber'][pm]:''),R.medal[m]-R.medal[pm]]);cl.m=m}}
  const nf=(r.flows||0)-(cl.f||0),nn=(r.nails||0)-(cl.n||0);
  if(nf>0){o.push([nf+'× Flow'+(cl.f?' mehr als bisher':''),nf*P.flow]);cl.f=r.flows}if(nn>0){o.push([nn+'× perfekt gesprungen'+(cl.n?' mehr als bisher':''),nn*P.nail]);cl.n=r.nails}
  if(r.mega&&!cl.g){cl.g=1;o.push(['Mega-Wand',P.mega])}if(r.record&&!cl.r){cl.r=1;o.push(['Neue Bestzeit',P.record])}if(r.firstToday)o.push(['Erster Lauf heute',P.today]);
  if(r.reached)o.push([NINJA_TOUR[r.reached].name+' erreicht',P.tour[r.reached]]);if(r.win)o.push(['Turniersieg',P.win]);return o}
const ninjaSum=o=>o.reduce((a,[,v])=>a+v,0);
/* Shop: slot sagt, wo der Gegenstand am Ninja sitzt. value ist der Wert im Aussehen. */
const NINJA_SHOP=[
  {id:'xmas',slot:'head',name:'Weihnachtsmütze',price:50,hot:true},{id:'wichtel',slot:'head',name:'Wichtelmütze',price:60,hot:true},{id:'schal',slot:'extra',name:'Winterschal',price:60,hot:true},{id:'fell',slot:'shoes',name:'Fellstiefel',price:75,hot:true},
  {id:'geweih',slot:'head',name:'Rentiergeweih',price:90,hot:true},{id:'xmaspulli',slot:'top',name:'Weihnachtspulli',price:90,hot:true},{id:'zuckerstange',slot:'extra',name:'Zuckerstange',price:90,hot:true},{id:'sack',slot:'extra',name:'Geschenkesack',price:110,hot:true},
  {id:'nikolaus',slot:'top',name:'Nikolausmantel',price:130,hot:true},{id:'lichter',slot:'extra',name:'Lichterkette',price:180,hot:true},{id:'stern',slot:'head',name:'Weihnachtsstern',price:280,hot:true},{id:'schnee',slot:'extra',name:'Schneegestöber',price:350,hot:true},
  {id:'party',slot:'head',name:'Partyhut',price:45},{id:'pirat',slot:'head',name:'Piratentuch',price:70},{id:'maske',slot:'head',name:'Ninja-Maske',price:90},{id:'cowboy',slot:'head',name:'Cowboyhut',price:100},
  {id:'zylinder',slot:'head',name:'Zylinder',price:120},{id:'wikinger',slot:'head',name:'Wikingerhelm',price:220},{id:'halo',slot:'head',name:'Heiligenschein',price:350},
  {id:'dutt',slot:'hair',name:'Dutt',price:45},{id:'afro',slot:'hair',name:'Afro',price:60},{id:'flammen',slot:'hair',name:'Flammenhaar',price:180},
  {id:'hawaii',slot:'top',name:'Hawaiihemd',price:70},{id:'gi',slot:'top',name:'Ninja-Gi',price:130},
  {id:'flossen',slot:'shoes',name:'Schwimmflossen',price:60},{id:'leucht',slot:'shoes',name:'Leuchtschuhe',price:100},{id:'raketen',slot:'shoes',name:'Raketenschuhe',price:400},
  {id:'schwert',slot:'extra',name:'Schwert',price:150},{id:'cape',slot:'extra',name:'Umhang',price:250},{id:'glitzer',slot:'extra',name:'Glitzer',price:500},
  {id:'gold',slot:'skin',name:'Goldener Ninja',price:900,value:'#ffd34d'}];
/* ---------- Wirbelhindernisse: Rollstamm und Wirbelrad ----------
   Man klammert sich an einen Stamm oder spreizt sich mit Händen und Füßen in ein Rad. Das Gerät rollt auf einer Schiene hinunter, und die Fliehkraft will einen abwerfen.
   Gegensteuern: Kreise gegen die Drehrichtung zeichnen, inp.spin ist dieses Kreistempo in rad/s (positiv gegen den Uhrzeigersinn).
   Das richtige Tempo q0 folgt der Drehung des Geräts. S.rwl ist die Anzeige: über 0 zu langsam, die Fliehkraft gewinnt, unter 0 zu schnell, man verkrampft und rutscht aus den Griffen.
   Bei ±1 fliegt man ab ins Wasser. Ohne Fehler pendelt sich die Anzeige von selbst Richtung Mitte ein, die Störung durch das Drehen schiebt sie hin und her.
   Unten schlägt das Gerät am Anschlag an: kurz davor (PRE) bis kurz danach (POST) nach oben wischen springt auf die Plattform, zu früh oder zu spät geht es ins Wasser.
   A: wie schnell die Anzeige bei ganz falschem Tempo ausschlägt (1/s), tol: welche Abweichung vom Tempo man dauerhaft halten kann (Anteil). */
const NINJA_SPIN={rlog:{R:.45,qk:1,wob:.3,tol:1,hp:1,top:4},whirl:{R:1,qk:2.2,wob:2,tol:.65,hp:1,top:4},
  A:{leicht:1.3,normal:1.6,profi:1.9},tol:{leicht:.32,normal:.22,profi:.16},MIN:3.5,MAX:11,ACC:.32,FR:.25,ZONE:1.6,PRE:.25,POST:{leicht:.45,normal:.32,profi:.22},NAIL:.07};
NINJA_GRIP.push('rlog','whirl');NINJA_ALL.push('rlog','whirl');NINJA_HARD.push('rlog','whirl');Object.assign(NINJA_KINDS,{rlog:'Rollstamm',whirl:'Wirbelrad'});
function ninjaSpinParts(k,r){if(k==='rlog'){const len=10+r()*2,drop=2.2+r()*.4;return{k,path:[[0,0],[len,-drop]],gap:1.4}}
  /* Wirbelrad: steil, flach, steil, damit das Tempo wechselt */const a=3.2+r()*.5,b=2.4+r()*.4,c=3.2+r()*.5;return{k,path:[[0,0],[a,-1.1],[a+b,-1.15-r()*.1],[a+b+c,-1.95],[a+b+c+.8,-2]],gap:1.5}}
function ninjaSpinHarder(o){const n=o.path.length,last=o.path[n-1];if(o.k==='rlog'){o.path[1]=[last[0]+2.5,last[1]-.4]}else{o.path.splice(n-1,0,[last[0]+1.4,last[1]-.15]);o.path[n]=[last[0]+3,last[1]-.6]}return o}
function ninjaSpinPiece(o,x,P,B){const sp=NINJA_SPIN[o.k];P(x,x+3.5,sp.hp);const x0=x+3.5+1.5,y0=sp.top-sp.R,path=o.path.map(([dx,dy])=>[x0+dx,y0+dy]),e=path[path.length-1],ly=Math.max(.3,e[1]-sp.R-.6);
  const land=P(e[0]+o.gap,e[0]+o.gap+4,ly);B({kind:o.k,R:sp.R,path,x0,x1:e[0],lx:land.x0,ly});return land.x1}
/* Mittelpunkt des Geräts nach s Metern Schiene (waagrecht gemessen) und Neigung dort */
function ninjaSpinC(b,s){const p=b.path,x=b.x0+Math.max(0,s);for(let i=1;i<p.length;i++){const a=p[i-1],c=p[i];if(x<=c[0]||i===p.length-1){const q=Math.max(0,Math.min(1,(x-a[0])/((c[0]-a[0])||1)));return[a[0]+(c[0]-a[0])*q,a[1]+(c[1]-a[1])*q,(c[1]-a[1])/((c[0]-a[0])||1)]}}return[p[0][0],p[0][1],0]}
function ninjaSpinGrip(b){const[x,y]=ninjaSpinC(b,0);return[x,y+b.R*.95]}
/* Richtung vom Mittelpunkt: a=0 zeigt nach oben, wachsendes a dreht im Uhrzeigersinn wie ein nach rechts rollendes Gerät */
function ninjaSpinDir(a,r){return[Math.sin(a)*r,Math.cos(a)*r]}
function ninjaSpinHands(S,b){const[x,y]=ninjaSpinC(b,S.rws),[dx,dy]=ninjaSpinDir(S.rwa,b.R*.95);return[x+dx,y+dy]}
function ninjaSpinGrab(S,b){S.mode=b.kind;S.rws=0;S.rwv=Math.max(.6,Math.min(1.6,S.vx*.25));S.rwa=0;S.rwl=0;S.rwlv=0;S.rwe=-9;S.rwq=NINJA_SPIN.MIN;S.rwp=0;S.rwt0=S.t;ninjaSpinPos(S,b)}
function ninjaSpinPos(S,b){const[x,y]=ninjaSpinC(b,S.rws);S.x=x;S.y=y-(b.kind==='whirl'?.9:1.05)}
/* Soll-Tempo, Steifigkeit und Störung im aktuellen Moment */
function ninjaSpinGoal(S,b){const G=NINJA_SPIN,sp=G[b.kind],id=S.D.id,A=G.A[id]||1.6,om=S.rwv/sp.R;
  /* am Anfang rollt das Gerät langsam an: die Anzeige reagiert erst nach und nach voll */const ramp=Math.max(0,Math.min(1,(S.t-(S.rwt0||0)-.5)/1.2));
  return{q0:Math.max(G.MIN,Math.min(G.MAX,om*sp.qk)),A:A*ramp,K:A*ramp*(G.tol[id]||.4)*sp.tol*(S.D.spin||1),dist:sp.wob*S.D.wob*.35*Math.sin(S.rwa)*Math.min(1,om/3)}}
function ninjaSpinTick(S,inp){const N=NINJA,G=NINJA_SPIN,D=S.D,h=N.H,b=S.C.bars[S.bar],sp=G[b.kind];
  if(S.rwe<0){const[,,k]=ninjaSpinC(b,S.rws),sa=-k/Math.sqrt(1+k*k);S.rwv=Math.max(.4,S.rwv+(G.ACC*N.G*sa-G.FR*S.rwv)*h);S.rws+=S.rwv*h;S.rwa+=S.rwv/sp.R*h;
    const g=ninjaSpinGoal(S,b),q=+inp.spin||0,err=Math.max(-1.5,Math.min(2,(g.q0-q)/g.q0));S.rwq=g.q0;S.rwp+=g.q0*h;S.rwlv=g.A*err+g.dist-g.K*S.rwl;S.rwl+=S.rwlv*h;
    if(S.rws>=b.x1-b.x0){S.rws=b.x1-b.x0;S.rwe=S.t;S.rwlv=0;S.ev.push('thud')}
    ninjaSpinPos(S,b);
    if(S.rwl>=1){S.ev.push('flung');ninjaLetGo(S,.4*S.rwv,2.5,'release');return}
    if(S.rwl<=-1){S.ev.push('spinslip');ninjaLetGo(S,.3*S.rwv,0,'release');return}}
  else ninjaSpinPos(S,b);
  if(inp.up){const left=b.x1-b.x0-S.rws,tti=S.rwe>=0?S.rwe-S.t:left/Math.max(.3,S.rwv);if(S.rwe>=0||left<=G.ZONE){ninjaSpinRelease(S,b,tti);return}}
  if(S.rwe>=0&&S.t-S.rwe>(G.POST[D.id]||.42)*(D.spin||1)){/* zu lange gewartet: der Ruck am Anschlag schleudert einen nach hinten */S.ev.push('spinlate');ninjaLetGo(S,-1.2,1.2,'release')}}
/* Loslassen am Ende: im Fenster ein sicherer Sprung auf die Plattform, sonst zu kurz ins Wasser */
function ninjaSpinRelease(S,b,tti){const N=NINJA,G=NINJA_SPIN,[cx,cy]=ninjaSpinC(b,S.rws);S.x=cx;S.y=cy+b.R*.5-.4;
  if(tti<=G.PRE&&-tti<=(G.POST[S.D.id]||.42)*(S.D.spin||1)){const tx=b.lx+1.3,vy=4.2,T=(vy+Math.sqrt(vy*vy+2*N.G*Math.max(0,S.y-b.ly)))/N.G;if(Math.abs(tti)<=G.NAIL){S.nails++;S.zn++;S.ev.push('nail')}ninjaLetGo(S,(tx-S.x)/T,vy,'release');return}
  S.ev.push('early');ninjaLetGo(S,.5+.3*S.rwv,1.5,'release')}
/* Testläufer: kreist im Soll-Tempo und gleicht die Anzeige aus, springt ab, sobald der Sprung sicher landet */
function ninjaSpinBot(S,I){const b=S.C.bars[S.bar];I.down=true;if(S.rwe<0){const g=ninjaSpinGoal(S,b);I.spin=g.q0*(1+1.2*S.rwl+g.dist/g.A)}
  if(S.rwe>=0||b.x1-b.x0-S.rws<=NINJA_SPIN.ZONE){const T=ninjaClone(S);ninjaTick(T,{down:true,up:true,spin:I.spin});const o=ninjaSimAir(T,300);if(ninjaGood(S,o,null))I.up=true}return I}
/* ---------- Rettung an der Kante ----------
   Früher zählte eine Landung nur, wenn die Füße die Oberkante von oben kreuzten. Wer knapp darunter ankam, fiel durch die Plattform und startete dann trotzdem auf ihr neu.
   Jetzt gilt an der Vorderkante: höchstens STUFE zu tief heißt noch gelandet. Tiefer (bis UNTER) krallt er sich fest und rettet sich mit N richtigen Bewegungen hoch, FEHL Fehler sind frei.
   Noch tiefer prallt er an einer niedrigen Plattform ab. S.kk schaltet das ein, nur in echten Läufen, damit Testläufer und ausgeloste Parcours unverändert bleiben.
   ZU: so weit vor der Kante reichen die Arme. IN: Einflug des Pfeils, WIN: Zeit in der Mitte (mal Schwierigkeit und Fokus), PAUSE dazwischen, AUF: Aufstehen.
   S.kaP Plattform, kaI geschafft, kaM Fehler, kaV Haltung (0 bis 4), kaT Beginn des Pfeils, kaD Richtung, kaL die davor, kaE Beginn des Aufstehens, kaS letzter Fehler, kaZ abgerutscht. */
const NINJA_KA={N:4,FEHL:1,IN:.34,WIN:.6,PAUSE:.14,START:.4,AUF:.45,ZU:.55,INNEN:.7,STUFE:.14,UNTER:1.75};
function ninjaKanteWin(S){return NINJA_KA.WIN*S.D.save/NINJA.DIFF[1].save}
/* Plattform, an deren Vorderkante man bei (x, y) hängen bleiben kann */
function ninjaKantePlat(S,x,y,vx){const K=NINJA_KA,w=S.C.wall;if(vx<-.5)return null;for(const p of S.C.plat){if(p===S.offP||p.ball||p.beam||p.roll||p.tramp||p.qs||p.board||p.domino||p.plank||p.ramp||(w&&Math.abs(p.x0-w.x)<.01)||!ninjaOn(S,p))continue;
    const d=x-p.x0;if(p.y>y&&d>=-K.ZU&&d<=Math.min(K.INNEN,(p.x1-p.x0)/2))return p}return null}
/* Fliegt er gleich gegen eine Kante? Dann kommt keine Zeitlupen-Rettung dazwischen. */
function ninjaKanteBald(S){const h=1/60;let x=S.x,y=S.y,vy=S.vy;for(let i=0;i<90&&y>NINJA.WATER;i++){const p=ninjaKantePlat(S,x,y,S.vx);if(p&&p.y-y<=NINJA_KA.UNTER)return true;vy-=NINJA.G*h;x+=S.vx*h;y+=vy*h}return false}
function ninjaKante(S){const K=NINJA_KA,p=ninjaKantePlat(S,S.x,S.y,S.vx);if(!p)return false;const t=p.y-S.y,d=S.x-p.x0;
  if(t<=K.STUFE){if(d<-.12)return false;S.x=Math.max(p.x0+.02,S.x);S.y=p.y;S.vy=0;S.mode='run';S.vx=NINJA.RUN;S.offT=-9;S.offP=null;S.ev.push('land');return true}
  if(t<=K.UNTER){Object.assign(S,{mode:'kante',bar:-1,vx:0,vy:0,carry:null,kaP:p,kaI:0,kaM:0,kaV:0,kaE:0,kaS:0,kaL:'',kaD:'',kaN0:S.t});ninjaKanteNext(S,K.START);S.x=p.x0-.35;S.y=p.y-1.5;S.ev.push('kante');return true}
  if(p.y<=1.5&&d>-.3){S.x=p.x0-.3;S.vx=0}return false}
function ninjaKanteNext(S,w){S.kaC=(S.kaC||0)+1;S.kaL=S.kaD;const a=['l','r','u','d'].filter(k=>k!==S.kaL);S.kaD=a[Math.floor(mulberry32((S.seed+S.kaC*7919+Math.round(S.t*120))>>>0)()*a.length)];S.kaT=S.t+w}
function ninjaKanteTick(S,inp){const K=NINJA_KA,p=S.kaP,h=NINJA.H;S.kaV+=(S.kaI-S.kaV)*Math.min(1,h*9);S.x=p.x0-.35;S.y=p.y-1.5+.35*S.kaV;
  if(S.kaE){if(S.t-S.kaE>=K.AUF){Object.assign(S,{mode:'run',x:p.x0+.34,y:p.y,vx:NINJA.RUN,vy:0,offT:-9,offP:null,lastTap:-9});S.ev.push('land','kanteok')}return}
  const q=S.t-S.kaT;if(q<0)return;const zeit=q>K.IN+ninjaKanteWin(S),wi=q>=K.IN*.45?inp.wi:'';if(!wi&&!zeit)return;
  if(wi===S.kaD){S.kaI++;if(S.kaI>=K.N){S.kaL=S.kaD;S.kaE=S.t}else ninjaKanteNext(S,K.PAUSE);S.ev.push('kaok');return}
  S.kaM++;S.kaS=S.t;ninjaKanteNext(S,K.PAUSE+.2);if(S.kaM<=K.FEHL){S.ev.push('kamiss');return}
  S.mode='air';S.vx=-.4;S.vy=-.5;S.offP=p;S.offT=-9;S.lastTap=-9;S.kaZ=true;S.ev.push('kafail')}
/* ---------- Korkenzieher ----------
   Ein Griff hängt an einer Gewindespindel. Springt man daran, schraubt sie sich T1 Sekunden lang herunter und dreht einen dabei im Kreis, die Fliehkraft zieht nach außen.
   Gegensteuern wie im Wirbelrad: Kreise im Tempo des Punkts, S.rwl ist die Anzeige (über 0 zu langsam, unter 0 zu schnell, bei ±1 fliegt man ab).
   Dann ist das Gewinde zu Ende, und die Spindel sackt T2 Sekunden lang das letzte Stück frei ab. Beim Stopp nach oben wischen fängt den Ruck ab wie beim Stempel, Zeitfenster D.jolt mal J.
   Danach hängt man wie an einer Stange. S.koh: nach dem Wisch hält er sich so lange von selbst, bis der Finger wieder aufliegt, denn beim Kreisen und Wischen hebt man ihn ab.
   SK gesamte Tiefe, SF Anteil davon im freien Fall, wob und tol wie in NINJA_SPIN. */
const NINJA_KO={T1:3,T2:.6,SK:1,SF:.4,J:1.15,wob:2.4,tol:.5};
NINJA_GRIP.push('kork');NINJA_ALL.push('kork');NINJA_HANG.push('kork');NINJA_HARD.push('kork');
/* Höhe der Griffe: jede Spindel hängt etwas tiefer, weil man vom abgesackten Griff aus weiterspringt */
const ninjaKoY=j=>Math.max(3.3,4.2-.45*j);
function ninjaKoOff(S,b){const G=NINJA_KO;if(S.mode==='kork'&&S.bar===b.i){const q=S.t-S.sdT,a=Math.min(1,q/G.T1),f=Math.max(0,Math.min(1,(q-G.T1)/G.T2));return -G.SK*((1-G.SF)*a*(.4+.6*a)+G.SF*f*f)}return (S.sfs||'').includes(','+b.i+',')?-G.SK:0}
/* wie weit ein absackendes Gerät gerade unter seiner Ruhelage hängt */
function ninjaSink(S,b){return b.kind==='stamp'?ninjaStampOff(S,b):b.kind==='kork'?ninjaKoOff(S,b):0}
function ninjaKoGrab(S,b){S.koh=false;if((S.sfs||'').includes(','+b.i+',')){/* schon unten: einfach daran hängen */S.mode='hang';S.th=Math.asin(Math.max(-.99,Math.min(.99,(S.x-b.x)/b.L)));S.om=(S.vx*Math.cos(S.th)+S.vy*Math.sin(S.th))/b.L*.5;return}
  S.mode='kork';S.sdT=S.t;S.rwt0=S.t;S.rwa=0;S.rwv=2.5;S.rwl=0;S.rwlv=0;S.rwe=-9;S.rwq=NINJA_SPIN.MIN;S.rwp=0;S.th=0;S.om=0}
/* Drehtempo der Spindel: wird schneller und schwankt dabei */
function ninjaKoOm(S){const q=Math.min(1,(S.t-S.sdT)/NINJA_KO.T1);return 2.6+1.2*Math.min(1,q*4)+2.6*q+.8*Math.sin(q*9)}
function ninjaKoGoal(S){const G=NINJA_SPIN,K=NINJA_KO,id=S.D.id,ramp=Math.max(0,Math.min(1,(S.t-S.sdT-.35)/.9)),A=(G.A[id]||1.6)*ramp;
  return{q0:Math.max(G.MIN,Math.min(G.MAX,ninjaKoOm(S))),A,K:A*(G.tol[id]||.22)*K.tol*(S.D.spin||1),dist:K.wob*S.D.wob*.35*Math.sin(S.rwa)*ramp}}
function ninjaKoTick(S,inp){const N=NINJA,K=NINJA_KO,D=S.D,h=N.H,b=S.C.bars[S.bar],zu=S.sdT+K.T1,stop=zu+K.T2,w=D.jolt*K.J,weg=()=>{S.sfs=(S.sfs||',')+b.i+','};
  if(S.t<zu){const g=ninjaKoGoal(S),q=+inp.spin||0,err=Math.max(-1.5,Math.min(2,(g.q0-q)/g.q0));S.rwv=ninjaKoOm(S);S.rwa+=S.rwv*h;S.rwq=g.q0;S.rwp+=g.q0*h;S.rwlv=g.A*err+g.dist-g.K*S.rwl;S.rwl+=S.rwlv*h;
    if(Math.abs(S.rwl)>=1){const aus=S.rwl>0,vx=.9*Math.sign(Math.sin(S.rwa)||1);S.ev.push(aus?'flung':'spinslip');weg();ninjaLetGo(S,aus?vx:0,aus?1.5:0,'release');return}}
  else{if(S.rwe<0){S.rwe=S.t;S.rwlv=0;S.ev.push('klack')}S.rwv*=Math.exp(-5*h);S.rwa+=S.rwv*h;S.rwl*=Math.exp(-6*h);
    if(inp.up){const d=Math.abs(S.t-stop);if(d<=w){S.ev.push('hold');if(d<=w*.3){S.nails++;S.zn++;S.ev.push('nail')}weg();S.mode='hang';S.koh=!inp.down;S.th=0;S.om=1;return}if(S.t<stop)S.ev.push('early')}
    if(S.t>stop+w){weg();ninjaLetGo(S,0,-2,'drop');return}}
  S.x=b.x;S.y=b.y+ninjaKoOff(S,b)-N.REACH}
/* Testläufer: kreist im Soll-Tempo und fängt den Ruck genau beim Stopp ab */
function ninjaKoBot(S,I){const K=NINJA_KO;I.down=true;if(S.t<S.sdT+K.T1){const g=ninjaKoGoal(S);if(g.A>0)I.spin=g.q0*(1+1.2*S.rwl+g.dist/g.A)}else I.up=S.t>=S.sdT+K.T1+K.T2-.004;return I}
if(typeof module!=='undefined')module.exports={NINJA_WORTE,ninjaSuche,ninjaHakenEnden,NINJA_KA,ninjaKanteWin,ninjaKanteBald,NINJA_KO,NINJA_AB,NINJA_ART_AB,ninjaKoOff,ninjaKoGoal,ninjaKoY,ninjaSink,NINJA_LINK,ninjaLinkOut,ninjaLinkIn,NINJA_OWN_XL,NINJA_OWN_VAR,NINJA_OWN_TMAX,ninjaOwnTime,ninjaOwnItem,ninjaOwnPack,ninjaOwnLinkOk,NINJA_ONLY,ninjaTourReset,ninjaTourRoll,ninjaTourMore,ninjaTourLabel,ninjaBwFlip,ninjaBwSag,ninjaBwRot,ninjaBkLen,ninjaBkPt,NINJA_REP,ninjaRepOf,ninjaTapOk,ninjaSabA,ninjaSabPt,ninjaSabV,ninjaSwCap,NINJA_SKILLS,NINJA_SK_MAX,NINJA_FORM,NINJA_XP,ninjaSkCost,ninjaSkZero,ninjaNinjaLevel,ninjaFormPen,ninjaEffD,ninjaFormMax,ninjaFormRate,ninjaPauseRate,ninjaRoundRegen,ninjaSkApply,ninjaXpRound,ninjaXpOut,NINJA_SPIN,ninjaSpinC,ninjaSpinGoal,ninjaSpinHands,ninjaRescueFail,ninjaKeepSafe,ninjaSafeNow,ninjaNeedHold,ninjaCanGo,NINJA_TKEYS,NINJA_NOSNAP,ninjaRescuePlan,ninjaRescueStep,NINJA_SNAPS,ninjaHarder,NINJA_EASY,NINJA_HARD,ninjaTpPt,ninjaLgY,ninjaQsJump,ninjaStampOff,ninjaFlyPos,ninjaDripPt,ninjaDripHands,ninjaGlass,ninjaSeason,ninjaTowerKind,NINJA_PAY,NINJA_SHOP,ninjaEarn,ninjaSum,NINJA,NINJA_KINDS,NINJA_ALL,NINJA_TOUR,NINJA_HANG,ninjaBuild,ninjaTrain,ninjaParts,ninjaPick,ninjaGen,ninjaDaily,ninjaPractice,ninjaOwn,NINJA_OWN_END,NINJA_OWN_MAX,NINJA_TIER,NINJA_TYPE,NINJA_ONLY,ninjaSlots,ninjaHlReach,ninjaHlHand,ninjaHookNear,ninjaPzA,ninjaPzLow,ninjaPzTop,ninjaPzDev,ninjaPzWin,ninjaTourCourse,ninjaLimit,
  ninjaZone,ninjaZoneI,ninjaNew,ninjaDanger,ninjaRescue,ninjaOn,ninjaWallH,ninjaLogTh,ninjaClone,ninjaSimAir,ninjaPathPt,ninjaPathLen,ninjaLedgeLen,ninjaRail,ninjaSway,ninjaRungX,ninjaVel,ninjaGrab,ninjaWobble,ninjaRoll,ninjaTip,ninjaSurf,ninjaGround,ninjaHands,ninjaGrabPt,ninjaBarInReach,ninjaWallPt,ninjaTick,ninjaStep,ninjaBot,ninjaSolve,ninjaRef,ninjaMedal};
