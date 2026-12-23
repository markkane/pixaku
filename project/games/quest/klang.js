/* ================= PIAS QUEST: KLANG =================
   Alles entsteht live im Browser, es werden keine Tondateien geladen.
   klang(name, ...) spielt ein Geräusch, klScene(...) wählt Musik und Kulisse, klTick(...) läuft einmal je Bild
   und führt Rollgeräusch, Schlünde, Lunte und die Stimmung der Musik nach. */
const KL={ac:null,m:null,roll:null,amb:null,loops:{},music:null};
const klVol=()=>Object.assign({mus:55,fx:80,on:true},store.get('lton',{}));
function klSetVol(p){const v=Object.assign(klVol(),p);store.set('lton',v);klMix()}
function klMix(){if(!KL.ac)return;const v=klVol(),t=KL.ac.currentTime;KL.master.gain.setTargetAtTime(S.sound?1:0,t,.03);KL.fx.gain.setTargetAtTime(Math.pow(v.fx/100,1.6)*1.15,t,.05);KL.mus.gain.setTargetAtTime(v.on?Math.pow(v.mus/100,1.6)*.9:0,t,.12);KL.atm.gain.setTargetAtTime(Math.pow(v.fx/100,1.6)*.8,t,.1)}
function klBoot(ac){
  KL.ac=ac;KL.peg={};const G=v=>{const g=ac.createGain();g.gain.value=v;return g};
  const len=ac.sampleRate*2,w=ac.createBuffer(1,len,ac.sampleRate),b=ac.createBuffer(1,len,ac.sampleRate),wd=w.getChannelData(0),bd=b.getChannelData(0);let l=0;for(let i=0;i<len;i++){const x=Math.random()*2-1;wd[i]=x;l=(l+.02*x)/1.02;bd[i]=l*3.4}
  /* Naht der Schleife überblenden */
  for(let i=0;i<2000;i++){const u=i/2000;bd[i]=bd[i]*u+bd[len-2000+i]*(1-u)}KL.white=w;KL.brown=b;
  const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.knee.value=12;comp.ratio.value=5;comp.attack.value=.004;comp.release.value=.18;
  KL.master=G(1);KL.master.connect(comp);comp.connect(ac.destination);KL.fx=G(1);KL.mus=G(1);KL.atm=G(1);KL.duck=G(1);
  KL.mlp=ac.createBiquadFilter();KL.mlp.type='lowpass';KL.mlp.frequency.value=12000;
  /* Nachhall: Rauschen, das in 2,4 s ausklingt und dabei dumpfer wird */
  const n=Math.floor(ac.sampleRate*2.4),ir=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let y=0;for(let i=0;i<n;i++){const u=i/n,k=.75*(1-u)+.08;y+=((Math.random()*2-1)-y)*k;d[i]=y*Math.pow(1-u,2.6)}}
  const cv=ac.createConvolver();cv.buffer=ir;KL.rev=G(1);KL.rev.connect(cv);const ro=G(.55);cv.connect(ro);ro.connect(KL.master);
  KL.fx.connect(KL.master);KL.atm.connect(KL.master);KL.duck.connect(KL.mlp);KL.mlp.connect(KL.mus);KL.mus.connect(KL.master);
  KL.fxs=G(.22);KL.fx.connect(KL.fxs);KL.fxs.connect(KL.rev);KL.ruf=G(2.4);KL.ruf.connect(KL.atm);KL.musr=G(.4);KL.mus.connect(KL.musr);KL.musr.connect(KL.rev);
  KL.master.gain.value=S.sound?1:0;const v=klVol();KL.fx.gain.value=Math.pow(v.fx/100,1.6)*1.15;KL.mus.gain.value=v.on?Math.pow(v.mus/100,1.6)*.9:0;KL.atm.gain.value=Math.pow(v.fx/100,1.6)*.8}
function klReady(){if(!S.sound)return null;try{if(!KL.ac){AC=AC||new(window.AudioContext||window.webkitAudioContext)();klBoot(AC)}if(KL.ac.state==='suspended'&&!document.hidden&&KL.ac.resume)KL.ac.resume().catch(()=>{});return KL.ac}catch(e){return null}}
/* Browser geben Ton erst nach einer Berührung frei, im Hintergrund schweigt das Spiel */
for(const e of['pointerdown','touchend','keydown'])addEventListener(e,()=>{if(KL.ac&&KL.ac.state!=='running'&&!document.hidden)KL.ac.resume().catch(()=>{})},{passive:true});
document.addEventListener('visibilitychange',()=>{if(!KL.ac||!KL.ac.suspend)return;(document.hidden?KL.ac.suspend():KL.ac.resume()).catch(()=>{})});
/* ---------- Bausteine ---------- */
function klEnv(t,d,v,a){const g=KL.ac.createGain(),k=Math.min(a===undefined?.004:a,d*.5);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(Math.max(.0002,v),t+k);g.gain.exponentialRampToValueAtTime(.0001,t+d);return g}
function klPan(x){if(!x||!KL.ac.createStereoPanner)return null;const p=KL.ac.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,x));return p}
/* Ton: f nach f2 in fd Sekunden, wahlweise durch einen Filter (lp, lp2) */
function klT(f,d,v,o){o=o||{};const ac=KL.ac,t=(o.at||ac.currentTime)+(o.w||0),s=ac.createOscillator(),g=klEnv(t,d,v,o.a);s.type=o.k||'sine';s.frequency.setValueAtTime(Math.max(20,f),t);if(o.f2)s.frequency.exponentialRampToValueAtTime(Math.max(20,o.f2),t+(o.fd||d));if(o.det)s.detune.value=o.det;
  if(o.vib){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=o.vr||5.5;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*o.vib,t+Math.min(.25,d*.5));l.connect(lg);lg.connect(s.frequency);l.start(t);l.stop(t+d+.02)}
  let x=s;if(o.lp){const q=ac.createBiquadFilter();q.type=o.ft||'lowpass';q.Q.value=o.q||.8;q.frequency.setValueAtTime(o.lp,t);if(o.lp2)q.frequency.exponentialRampToValueAtTime(o.lp2,t+(o.fd||d));x.connect(q);x=q}
  x.connect(g);const p=klPan(o.pan);if(p){g.connect(p);p.connect(o.out||KL.fx)}else g.connect(o.out||KL.fx);s.start(t);s.stop(t+d+.03);return s}
/* Rauschen durch einen Filter, der von f nach f2 wandert */
function klN(f,d,v,o){o=o||{};const ac=KL.ac,t=(o.at||ac.currentTime)+(o.w||0),s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=klEnv(t,d,v,o.a);s.buffer=o.b?KL.brown:KL.white;s.loop=true;q.type=o.ft||'bandpass';q.Q.value=o.q||1;q.frequency.setValueAtTime(f,t);if(o.f2)q.frequency.exponentialRampToValueAtTime(o.f2,t+(o.fd||d));s.connect(q);q.connect(g);const p=klPan(o.pan);if(p){g.connect(p);p.connect(o.out||KL.fx)}else g.connect(o.out||KL.fx);s.start(t,Math.random()*1.5);s.stop(t+d+.03)}
const klHz=m=>440*Math.pow(2,(m-69)/12);
/* ---------- Instrumente ---------- */
const LINST={
 kalimba(f,t,d,v,o){klT(f,.7,v*.5,{at:t,out:o});klT(f*2.99,.12,v*.16,{at:t,out:o});klN(f*3,.02,v*.12,{at:t,out:o})},
 marimba(f,t,d,v,o){klT(f,.42,v*.55,{at:t,out:o});klT(f*3.93,.09,v*.2,{at:t,out:o});klN(1400,.015,v*.12,{at:t,out:o})},
 vibra(f,t,d,v,o){klT(f,1.1,v*.42,{at:t,out:o,vib:.004,vr:6});klT(f*4,.35,v*.1,{at:t,out:o})},
 glas(f,t,d,v,o){klT(f,1.2,v*.32,{at:t,out:o,a:.006});klT(f*2.76,.6,v*.1,{at:t,out:o});klT(f*5.4,.25,v*.045,{at:t,out:o})},
 spieluhr(f,t,d,v,o){klT(f,.95,v*.32,{at:t,out:o});klT(f*2,.7,v*.13,{at:t,out:o});klT(f*6.1,.12,v*.035,{at:t,out:o})},
 harfe(f,t,d,v,o){klT(f,1,v*.42,{at:t,out:o,k:'triangle',lp:f*6,lp2:f*1.5});klT(f*2,.4,v*.09,{at:t,out:o})},
 zupf(f,t,d,v,o){klT(f,.45,v*.5,{at:t,out:o,k:'triangle',lp:f*7,lp2:f*1.4});klT(f,.18,v*.1,{at:t,out:o,k:'sawtooth',lp:f*5,lp2:f})},
 laute(f,t,d,v,o){klT(f,.6,v*.26,{at:t,out:o,k:'sawtooth',lp:f*8,lp2:f*1.2,fd:.35});klT(f*1.003,.5,v*.2,{at:t,out:o,k:'triangle'})},
 cembalo(f,t,d,v,o){klT(f,.55,v*.16,{at:t,out:o,k:'sawtooth',lp:f*3,ft:'highpass',q:.5});klT(f*2,.4,v*.1,{at:t,out:o,k:'square',lp:4200});klT(f,.4,v*.16,{at:t,out:o,k:'triangle'})},
 tremolo(f,t,d,v,o){for(let i=0;i<2;i++)klT(f/2,.12,v*.2,{at:t+i*.07,out:o,k:'sawtooth',lp:1400,a:.02})},
 floete(f,t,d,v,o){klT(f,d*1.05,v*.42,{at:t,out:o,a:.05,vib:.006});klT(f*2,d,v*.07,{at:t,out:o,a:.05});klN(f*2,d*.7,v*.05,{at:t,out:o,q:3,a:.03})},
 pfeife(f,t,d,v,o){klT(f,d,v*.26,{at:t,out:o,k:'triangle',a:.02,vib:.004});klT(f*2,d,v*.12,{at:t,out:o,a:.02});klN(f*3,.05,v*.1,{at:t,out:o,q:2})},
 akkordeon(f,t,d,v,o){for(const e of[-7,7])klT(f,d*1.1,v*.13,{at:t,out:o,k:'sawtooth',det:e,lp:f*4.5,a:.045,q:.4})},
 horn(f,t,d,v,o){klT(f/2,d*1.15,v*.3,{at:t,out:o,k:'sawtooth',lp:f*.8,lp2:f*2,fd:.12,a:.05});klT(f/2,d*1.1,v*.22,{at:t,out:o,a:.05})}};
const LPAD={streicher:['sawtooth',900,.05],akkordeon:['sawtooth',1300,.032],orgel:['square',800,.034],chor:['sawtooth',760,.055],horn:['triangle',900,.09],glasflaeche:['sine',4000,.085]};
function klPadNote(m,f,t,d,v,o){const[k,lp,g]=LPAD[m.pad];for(const e of[-6,6])klT(f,d*1.35,v*g,{at:t,out:o,k,det:e,lp,ft:m.pad==='chor'?'bandpass':'lowpass',q:m.pad==='chor'?1.6:.5,a:d*.35})}
const LDRUM={k(t,v,o){klT(125,.24,v*.75,{at:t,out:o,f2:44,fd:.11});klN(900,.02,v*.12,{at:t,out:o})},
 s(t,v,o){klN(1900,.13,v*.3,{at:t,out:o,q:.7});klT(190,.09,v*.25,{at:t,out:o,f2:130})},
 h(t,v,o){klN(8200,.04,v*.14,{at:t,out:o,ft:'highpass',q:.6})},
 w(t,v,o){klT(840,.05,v*.2,{at:t,out:o,f2:760});klN(1700,.02,v*.1,{at:t,out:o})},
 b(t,v,o){for(const f of[5200,6700,7900])klT(f,.14,v*.035,{at:t,out:o});klN(8800,.09,v*.09,{at:t,out:o,ft:'highpass'})},
 a(t,v,o){for(const f of[1240,1870,3110])klT(f,.3,v*.055,{at:t,out:o});klN(3000,.02,v*.12,{at:t,out:o})}};
function klBass(m,f,t,d,v,o){if(m.bass==='zupf')LINST.zupf(f,t,d,v*.9,o);else if(m.bass==='gluck')klT(f*1.5,.3,v*.42,{at:t,out:o,f2:f,fd:.07});else{klT(f,d*1.05,v*.4,{at:t,out:o,a:.02});klT(f*2,d*.7,v*.08,{at:t,out:o,k:'triangle'})}}
/* ---------- Musikablauf: kurz vorausplanen, damit nichts stolpert ---------- */
function klMusic(id,seed){const m=LMUS.find(x=>x.id===id);if(KL.music&&KL.music.id===id&&KL.music.seed===seed)return;klStopMusic(.6);if(!m||!klReady())return;const o=KL.ac.createGain(),t=KL.ac.currentTime;o.gain.setValueAtTime(.0001,t);o.gain.linearRampToValueAtTime(1,t+1.2);o.connect(KL.duck);
  KL.musr.gain.setTargetAtTime(m.hall,t,.2);KL.music={id,seed,m,o,bar:0,at:t+.25,st:{kraft:0},ch:0};KL.music.iv=setInterval(klPlan,80);klPlan()}
function klPlan(){const M=KL.music;if(!M||!KL.ac)return;if(M.at<KL.ac.currentTime-.5)M.at=KL.ac.currentTime+.1;while(M.at<KL.ac.currentTime+.4)klBar(M)}
function klBar(M){const m=M.m,s=15/(m.bpm*(M.st.boss?1.14:M.st.letzte?1.05:1)),o=M.o,v=klVol();
  /* Akkordstufe merken, damit die Leuchtfelder dazu passen */
  const E=labTakt(m,M.seed,M.bar,M.st);for(const e of E)if(e[1]==='bass'){M.chm=e[2];break}{let b=0;for(let d=0;d<7;d++)if((labDeg(m,d,-1)-M.chm)%12===0)b=d;M.ch=b}
  if(v.on)for(const[t,r,x,l,g]of E){const at=M.at+t*s+(r==='beat'||t%4===0?0:Math.random()*.008),d=l*s;if(r==='beat')LDRUM[x](at,g*.8,o);else if(r==='pad')klPadNote(m,klHz(x),at,d,g,o);else if(r==='bass')klBass(m,klHz(x),at,d,g,o);else if(r==='arp')LINST[m.arp](klHz(x),at,d,g*.42,o);else LINST[m.lead](klHz(x),at,d,g*.6,o)}
  M.at+=m.n*s;M.bar++}
function klStopMusic(f){const M=KL.music;if(!M)return;clearInterval(M.iv);KL.music=null;const t=KL.ac.currentTime;M.o.gain.cancelScheduledValues(t);M.o.gain.setTargetAtTime(0,t,(f||.6)/3);setTimeout(()=>{try{M.o.disconnect()}catch(e){}},(f||.6)*1000+600)}
/* Musik kurz zurücknehmen, damit ein wichtiges Geräusch Platz hat */
function klDuck(d,v){const g=KL.duck.gain,t=KL.ac.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(v===undefined?.3:v,t,.04);g.setTargetAtTime(1,t+d,.5)}
/* ---------- Dauergeräusche ---------- */
function klLoop(name,src,ft,f,q,out){let l=KL.loops[name];if(l)return l;const ac=KL.ac,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain(),p=klPan(.0001)||ac.createGain();s.buffer=src;s.loop=true;b.type=ft;b.frequency.value=f;b.Q.value=q||.7;g.gain.value=0;s.connect(b);b.connect(g);g.connect(p);p.connect(out||KL.fx);s.start(0,Math.random());return KL.loops[name]={s,b,g,p}}
const klTo=(p,v,k)=>p.setTargetAtTime(v,KL.ac.currentTime,k||.05);
/* Rollgeräusch je Bodenart: [Filterfrequenz, Güte, Lautstärke, Körnung] */
const LBODEN={laub:[1500,.7,.2,.6],holz:[420,1.4,.6,.25],stein:[720,1,.38,.35],eis:[3200,2.2,.13,.12],matsch:[520,.8,.4,.7]};
/* Kulisse: Grundrauschen [Rauschen, Filter, Frequenz, Güte, Lautstärke, Atmen] und zufällige Rufe [Name, mittlerer Abstand in s] */
const LAMBI={wald:[['w','bandpass',420,.6,.03,.5],[['grille',2.2],['eule',14],['ast',9]]],feld:[['w','bandpass',620,.5,.035,.6],[['vogel',4.5],['grille',5]]],hof:[['b','lowpass',300,.5,.05,.3],[['huhn',7],['vogel',9]]],stadt:[['b','lowpass',420,.5,.07,.3],[['glocke',22],['katze',16]]],
 hafen:[['b','lowpass',620,.5,.26,.9],[['moewe',8],['knarz',7]]],gewoelbe:[['b','bandpass',210,1.4,.12,.5],[['tropfen',6],['kette',15]]],eis:[['w','bandpass',900,1.6,.035,.9],[['klirr',6]]],berge:[['w','bandpass',560,1.1,.05,.95],[['adler',13]]],
 mine:[['b','lowpass',220,.8,.16,.3],[['tropfen',2.6],['pick',9]]],sumpf:[['w','bandpass',340,.8,.025,.5],[['frosch',3],['blase',3.5],['grille',4]]],schlacht:[['b','bandpass',260,.7,.2,.7],[['knister',.7],['kraehe',11]]],turm:[['b','bandpass',330,3,.1,.8],[['klirr',4.5],['raun',12]]]};
const LRUF={
 grille(o){const p=Math.random()*1.6-.8;for(let i=0;i<5;i++)klT(4300+Math.random()*60,.035,.012,{w:i*.055,out:o,pan:p})},
 eule(o){const p=Math.random()*1.4-.7;for(const[w,d]of[[0,.22],[.42,.14],[.6,.5]])klT(390,d,.05,{w,out:o,pan:p,f2:350,a:.05})},
 ast(o){klN(1800,.03,.09,{out:o,pan:.6});klN(1200,.05,.05,{out:o,w:.05,pan:.6})},
 vogel(o){const p=Math.random()*1.6-.8,f=2300+Math.random()*1300,n=2+(Math.random()*4|0);for(let i=0;i<n;i++)klT(f*(1+Math.random()*.2),.09,.022,{w:i*.12,out:o,pan:p,f2:f*(.8+Math.random()*.6),a:.02})},
 huhn(o){const p=Math.random()-.5;for(let i=0;i<4;i++)klT(i===3?620:430,i===3?.22:.06,.045,{w:i*.15,out:o,pan:p,k:'sawtooth',lp:1500,f2:i===3?380:400,a:.01})},
 katze(o){klT(520,.55,.03,{out:o,k:'sawtooth',lp:900,lp2:2100,f2:640,fd:.25,ft:'bandpass',q:2,a:.12,pan:-.5})},
 glocke(o){for(const[f,v]of[[392,.05],[784,.03],[1067,.016],[196,.04]])klT(f,3,v,{out:o,pan:.4})},
 moewe(o){const p=Math.random()*1.6-.8;for(let i=0;i<3;i++)klT(1500,.22,.03,{w:i*.28,out:o,pan:p,k:'triangle',f2:950,a:.04})},
 knarz(o){klT(90,.5,.05,{out:o,k:'sawtooth',lp:500,ft:'bandpass',q:4,f2:130,pan:-.4,a:.1})},
 tropfen(o){const p=Math.random()*1.6-.8,f=1100+Math.random()*900;klT(f,.09,.055,{out:o,pan:p,f2:f*1.7,fd:.05});klT(f*1.4,.05,.02,{out:o,pan:p,w:.12});klT(f,.09,.05,{out:KL.rev,f2:f*1.7,fd:.05})},
 kette(o){for(let i=0;i<5;i++)klT(2200+Math.random()*1800,.08,.016,{w:i*.07+Math.random()*.03,out:o,pan:.6,k:'triangle'})},
 klirr(o){const p=Math.random()*1.6-.8;for(let i=0;i<4;i++)klT(2600+Math.random()*2600,.7,.012,{w:i*.08,out:o,pan:p})},
 adler(o){klT(2300,.7,.022,{out:o,k:'triangle',f2:1500,a:.08,vib:.02,vr:11,pan:Math.random()*1.6-.8})},
 pick(o){for(let i=0;i<3;i++){klT(1900,.18,.02,{w:i*.42,out:o,pan:.7});klN(3200,.02,.03,{w:i*.42,out:o,pan:.7})}},
 frosch(o){const p=Math.random()*1.6-.8,f=130+Math.random()*90;for(let i=0;i<2;i++)klT(f,.16,.06,{w:i*.22,out:o,pan:p,k:'square',lp:700,ft:'bandpass',q:3,f2:f*1.25,a:.03,vib:.12,vr:38})},
 blase(o){const f=180+Math.random()*160;klT(f,.1,.07,{out:o,f2:f*2.4,pan:Math.random()*1.4-.7})},
 knister(o){for(let i=0;i<3;i++)klN(2400+Math.random()*2600,.012,.06,{w:Math.random()*.25,out:o,pan:Math.random()-.5})},
 kraehe(o){const p=Math.random()*1.4-.7;for(let i=0;i<2;i++)klT(620,.24,.04,{w:i*.34,out:o,pan:p,k:'sawtooth',lp:1300,ft:'bandpass',q:2,f2:480,vib:.08,vr:46,a:.02})},
 raun(o){for(let i=0;i<4;i++)klN(700+Math.random()*900,.3,.05,{w:i*.24,out:o,q:7,f2:600+Math.random()*1200,a:.1,pan:Math.random()*1.6-.8})}};
function klAmbient(id){const A=LAMBI[id];if(KL.amb&&KL.amb.id===id)return;if(KL.amb){const o=KL.amb;klTo(o.g.gain,0,.3);setTimeout(()=>{try{o.s.stop();o.g.disconnect()}catch(e){}},1500);KL.amb=null}if(!A||!klReady())return;
  const ac=KL.ac,[n,ft,f,q,v,br]=A[0],s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=n==='b'?KL.brown:KL.white;s.loop=true;b.type=ft;b.frequency.value=f;b.Q.value=q;g.gain.value=0;s.connect(b);b.connect(g);g.connect(KL.atm);s.start();klTo(g.gain,v,1);KL.amb={id,s,b,g,f,v,br,ruf:A[1].map(([k,d])=>({k,d,at:ac.currentTime+1+Math.random()*d}))}}
/* ---------- Szene ---------- */
function klScene(kind){if(!klReady())return;if(kind==='karte'){klAmbient(null);klMusic('karte','karte');return}if(!LB)return;const m=LMUS[LB.wi]||LMUS[0];klAmbient(m.amb);klMusic(m.id,String(LB.seed));KL.boden=m.boden;KL.combo=0}
function klStop(){if(!KL.ac)return;klStopMusic(.8);klAmbient(null);for(const k in KL.loops)klTo(KL.loops[k].g.gain,0,.08);if(KL.sog)klTo(KL.sog.gain,0,.1)}
/* Einmal je Bild */
function klTick(now){if(!KL.ac||KL.ac.state!=='running'||!LB||!S.sound)return;const L=LB.L,W=L.W,t=KL.ac.currentTime,N=LB.near||(LB.near={}),dts=Math.max(.001,(now-(KL.lt||now))/1000);KL.lt=now;
  /* Rollen: Tempo aus der Bewegung, Klang aus der Bodenart */
  const v=KL.px===undefined?0:Math.hypot(LB.bx-KL.px,LB.by-KL.py)/dts;KL.px=LB.bx;KL.py=LB.by;const sp=(LB.roll||LB.walk)&&LB.tp>.9&&v<60?Math.min(1,v/16):0;KL.sp=(KL.sp||0)+(sp-(KL.sp||0))*.35;
  const[bf,bq,bv]=LBODEN[KL.boden]||LBODEN.stein,onIce=L.arr[Math.round(LB.by)*W+Math.round(LB.bx)]>=0,r=klLoop('roll',KL.white,'bandpass',bf,bq),r2=klLoop('rumpel',KL.brown,'lowpass',150,.8);
  klTo(r.b.frequency,(onIce?3400:bf)*(.55+KL.sp*.8),.04);klTo(r.g.gain,KL.sp*bv*.34,.03);klTo(r2.g.gain,KL.sp*.5,.03);klTo(r2.b.frequency,90+KL.sp*130,.05);
  /* Schlünde: Je näher, desto lauter dröhnt und flüstert der Abgrund, aus der passenden Richtung */
  let hd=99,hx=0;if(!LB.won)for(const h of LAB.holes||[]){const d=Math.hypot(h.x-LB.bx,h.y-LB.by);if(d<hd){hd=d;hx=h.x-LB.bx}}
  const n=Math.max(0,Math.min(1,(4.6-hd)/3.6)),e=LB.dead&&!LB.burn?1:n*n*(3-2*n);LB.hell=e;
  /* Strudel: weiches Rauschen, das im Kreis um Pia zieht und sich in der Nähe schneller dreht, darunter ein leiser tiefer Ton und Gluckern. Bewusst ohne Sägezahn und ohne schnelles Zittern */
  if(!KL.sog&&e>0){const o=KL.ac.createOscillator(),g=KL.ac.createGain();o.frequency.value=52;g.gain.value=0;o.connect(g);g.connect(KL.fx);o.start();KL.sog=g}
  if(KL.sog)klTo(KL.sog.gain,e*.07,.2);
  KL.dreh=(KL.dreh||0)+Math.min(.1,dts)*(1.9+e*2.6);const dr=Math.sin(KL.dreh),st=klLoop('strudel',KL.brown,'lowpass',400,.6),wa=klLoop('wasser',KL.white,'bandpass',500,.8);
  klTo(st.b.frequency,300+e*260+190*dr*e,.08);klTo(st.g.gain,e*(.17+.075*dr),.08);klTo(wa.b.frequency,430+e*200+230*Math.sin(KL.dreh+1.2),.08);klTo(wa.g.gain,e*e*(.035+.022*Math.sin(KL.dreh+1.2)),.08);
  if(st.p.pan){const pa=Math.max(-.8,Math.min(.8,hx/5));klTo(st.p.pan,pa+.2*Math.cos(KL.dreh),.08);klTo(wa.p.pan,pa-.2*Math.cos(KL.dreh),.08)}
  if(e>.25&&t>(KL.gl||0)){KL.gl=t+.22+Math.random()*(1.1-.6*e);const f=130+Math.random()*130;klT(f,.13,.07*e,{f2:f*1.9,fd:.1,a:.02,pan:Math.max(-.8,Math.min(.8,hx/5))})}
  /* Lunte */
  const fz=(LB.fz||[]).find(x=>x),fu=klLoop('lunte',KL.white,'highpass',5200,.6);{const u=fz?1-Math.max(0,(fz-now)/3200):0;klTo(fu.g.gain,fz&&!LB.dead?.05+.1*u+.03*Math.random():0,.03);if(fz&&!LB.dead&&t>(KL.tk||0)){KL.tk=t+.42-.32*u;klT(900+u*700,.05,.13,{k:'square',lp:2600})}}
  /* Stimmung der Musik */
  const M=KL.music;if(M){const go=LB.total?1-LB.left/LB.total:0;M.st.kraft=LB.boss?1:Math.min(1,go*1.15);M.st.boss=!!LB.boss&&!LB.won;M.st.letzte=!LB.boss&&!LB.won&&LB.left>0&&LB.left<=3;const dark=Math.max(e*.9,fz?.5:0);if(t>(KL.ml||0)){KL.ml=t+.1;klTo(KL.mlp.frequency,12000*Math.pow(.045,dark),.2)}}
  /* Kulisse atmet, dazwischen Rufe */
  const A=KL.amb;if(A){if(t>(A.nx||0)){A.nx=t+.2;const b=.5+.5*Math.sin(t*.37)*Math.sin(t*.23+1);klTo(A.g.gain,A.v*(1-A.br+A.br*b*1.6),.4);klTo(A.b.frequency,A.f*(.75+.5*b),.5)}
    for(const x of A.ruf)if(t>x.at){x.at=t+x.d*(.5+Math.random());LRUF[x.k](KL.ruf)}}}
/* ---------- Geräusche ---------- */
const klM=()=>KL.music?KL.music.m:LMUS[LB?LB.wi:13]||LMUS[13],klDg=(d,o)=>klHz(labDeg(klM(),d,o));
const LKLANG={
 /* Leuchtfeld: klettert innerhalb eines Zugs die Leiter hinauf, passend zum Akkord der Musik */
 feld(n){const m=klM(),f=klHz(labNoteUp(m,KL.music?KL.music.ch:0,n));LINST[m.note](f,KL.ac.currentTime,.2,.34*(1-Math.min(.45,n*.03)),KL.fx);if(n>7)klT(f*2,.25,.03)},
 schwung(n){klN(500,.13+n*.006,.1,{f2:1500,q:.9,a:.03})},
 stups(){klT(150,.09,.2,{f2:85});klT(330,.06,.05,{f2:250,w:.02})},
 aufprall(n){const p=.55+Math.min(1,n/9)*.6,b=KL.boden;klT(135,.18,.46*p,{f2:48,fd:.09});
   if(b==='holz'){klT(310,.09,.24*p,{f2:240,k:'triangle'});klT(640,.05,.09*p);klN(900,.04,.14*p)}
   else if(b==='eis'){for(const f of[1900,2750,4100])klT(f,.16,.045*p);klN(4200,.07,.12*p)}
   else if(b==='laub'){klN(1700,.16,.2*p,{f2:700,q:.6});klT(220,.07,.12*p,{f2:140})}
   else if(b==='matsch'){klN(420,.18,.3*p,{f2:180,q:.7});klT(260,.12,.14*p,{f2:110})}
   else{klN(1300,.05,.22*p,{f2:500});klT(420,.05,.12*p,{f2:300,k:'triangle'});klN(2600,.03,.05*p,{w:.07})}
   /* Pia federt nach */
   klT(420,.13,.045*p,{f2:620,fd:.05,w:.05})},
 sanft(){klN(700,.14,.08,{f2:300});klT(520,.1,.05,{f2:360})},
 eis(){klN(5200,.22,.12,{f2:2200,q:3});for(let i=0;i<3;i++)klT(2100+i*640,.2,.03,{w:i*.035})},
 stern(){const f=klDg(4,2);[0,2,4,7].forEach((d,i)=>LINST.glas(klDg(d,2),KL.ac.currentTime+i*.055,.3,.4,KL.fx));klT(f*4,.6,.02,{w:.2})},
 schild(){klT(180,.7,.16,{f2:720,k:'triangle',lp:1800,a:.08});klN(600,.6,.12,{f2:3600,q:2,a:.2});[0,4,7].forEach((d,i)=>LINST.glas(klDg(d,1),KL.ac.currentTime+.25+i*.07,.4,.4,KL.fx))},
 schluessel(){[0,1,2,3].forEach(i=>klT(2700+Math.random()*1900,.16,.045,{w:i*.05,k:'triangle'}));[0,4,7].forEach((d,i)=>LINST.vibra(klDg(d,1),KL.ac.currentTime+.08+i*.08,.3,.5,KL.fx))},
 tor(){for(let i=0;i<2;i++){klN(2300,.03,.24,{w:i*.09});klT(430-i*110,.06,.16,{w:i*.09,k:'triangle'})}klT(75,.55,.11,{w:.16,k:'sawtooth',lp:420,ft:'bandpass',q:3,f2:125,a:.1});klN(260,.5,.3,{w:.16,b:1,ft:'lowpass',a:.08});klT(90,.16,.34,{w:.62,f2:50})},
 truhezu(){for(let i=0;i<3;i++){klT(250,.05,.18,{w:i*.1,k:'triangle',f2:200});klN(2100,.025,.13,{w:i*.1+.02})}},
 truhe(){klDuck(1.2,.4);klN(2300,.03,.24);klT(110,.6,.1,{w:.05,k:'sawtooth',lp:600,ft:'bandpass',q:5,f2:240,a:.15});for(let i=0;i<12;i++){const w=.5+i*.055+Math.random()*.03;klT(2600+Math.random()*2400,.13,.045,{w,k:'triangle'});klT(5200+Math.random()*900,.06,.02,{w})}[0,2,4,7,9].forEach((d,i)=>LINST.harfe(klDg(d,1),KL.ac.currentTime+.45+i*.07,.3,.6,KL.fx))},
 relikt(){klDuck(2,.25);[0,4,7,9,11].forEach((d,i)=>LINST.glas(klDg(d,1),KL.ac.currentTime+i*.12,.5,.6,KL.fx));for(const d of[0,2,4])klT(klDg(d,0),2,.06,{a:.5,k:'triangle',w:.3})},
 klee(){[0,2,4,5,7].forEach((d,i)=>LINST.kalimba(klDg(d,2),KL.ac.currentTime+i*.06,.2,.55,KL.fx));klT(700,.2,.05,{f2:1500,w:.3})},
 lunte(){klN(4200,.35,.22,{f2:7000,q:.8});klT(1200,.06,.08,{k:'square',lp:3000})},
 knall(){klDuck(1.4,.15);klT(150,1,.95,{f2:28,fd:.5});klT(70,.8,.5,{f2:30,k:'triangle'});klN(2600,.9,.75,{f2:120,ft:'lowpass',fd:.6});klN(3800,.06,.5);for(let i=0;i<9;i++)klN(700+Math.random()*1600,.05,.16,{w:.3+Math.random()*.7,pan:Math.random()*1.6-.8})},
 portal(){klT(260,.42,.13,{f2:1500,fd:.2,vib:.05,vr:22});klT(1500,.4,.09,{w:.19,f2:320,vib:.05,vr:22});klN(500,.4,.18,{f2:4200,q:3,a:.12});[0,4,8].forEach((d,i)=>LINST.glas(klDg(d,1),KL.ac.currentTime+.22+i*.05,.3,.28,KL.fx))},
 erwischt(){klDuck(1,.35);LRUF.kraehe(KL.fx);klT(560,.35,.14,{f2:190,k:'triangle',w:.08,vib:.04,vr:14});for(let i=0;i<5;i++)klN(700,.09,.2,{w:.12+i*.11,f2:300,a:.03,q:.7})},
 /* Sturz: Pia quiekt, der Sog reißt sie hinab, unten lacht der Zauberer */
 sturz(){klDuck(2.6,.15);klT(820,.7,.1,{f2:210,a:.03});
   /* Kreisen, das enger und schneller wird */
   let w=0,d=.3;for(let i=0;i<8;i++){klN(1150-i*105,d*1.7,.3+i*.02,{w,f2:420-i*36,q:.8,a:d*.5,pan:(i%2?1:-1)*(.6-i*.07)});w+=d*.62;d*=.86}
   klN(500,1.3,.55,{b:1,ft:'lowpass',f2:130,a:.4});
   /* Schlupp, ein paar Blasen steigen nach */
   klT(105,.2,.4,{w:1.12,f2:290,fd:.12,a:.02});for(let i=0;i<4;i++){const f=170+Math.random()*150;klT(f,.1,.13,{w:1.32+i*.1+Math.random()*.04,f2:f*1.8,a:.015})}
   klLachen(1.35,2)},
 lachen(){klLachen(0)},
 hand(){klN(240,.6,.2,{f2:620,q:.9,a:.25});klT(70,.45,.1,{f2:104,a:.15})},
 rettung(){for(const f of[1700,2500,3600,5200])klT(f,.4,.05,{f2:f*.7});klN(5200,.35,.3,{f2:1800})},
 sieg(){klDuck(2.3,.12);const t=KL.ac.currentTime,m=klM();[[0,0],[2,.13],[4,.26],[7,.42],[4,.62],[7,.75],[9,.88],[11,1.05]].forEach(([d,w])=>{LINST[m.lead](klDg(d,1),t+w,d===11?.8:.2,.62,KL.fx);LINST.harfe(klDg(d,1),t+w,.3,.4,KL.fx)});for(const d of[0,2,4,7])klPadNote(m,klDg(d,0),t+1.05,1.2,1.6,KL.fx);LDRUM.k(t,.6,KL.fx);LDRUM.k(t+1.05,.8,KL.fx);LDRUM.b(t+1.05,1,KL.fx)},
 ausgang(){klT(65,.9,.12,{k:'sawtooth',lp:400,ft:'bandpass',q:3,f2:105,a:.2});klN(400,.9,.1,{f2:3000,q:1.4,a:.4})},
 tipp(){LINST.glas(klDg(4,1),KL.ac.currentTime,.2,.4,KL.fx);LINST.glas(klDg(7,1),KL.ac.currentTime+.09,.2,.4,KL.fx)},
 klick(){klT(760,.045,.12,{f2:560});klN(2600,.014,.09)},
 nein(){klT(230,.1,.14,{k:'triangle',f2:190});klT(180,.16,.14,{k:'triangle',f2:140,w:.11})},
 kauf(){for(let i=0;i<6;i++)klT(2500+Math.random()*2200,.12,.05,{w:i*.045,k:'triangle'});[0,4,7].forEach((d,i)=>LINST.vibra(klDg(d,1),KL.ac.currentTime+.2+i*.08,.3,.5,KL.fx))},
 anziehen(){klN(1500,.13,.14,{f2:3200,a:.04});klT(520,.12,.1,{f2:880,k:'triangle',w:.07})},
 rakete(n){klN(900,.28,.13,{f2:3600,a:.05});klN(1900,.4,.3,{w:.26,f2:260,ft:'lowpass'});for(let i=0;i<5;i++)klT(1500+Math.random()*2200,.25,.03,{w:.3+Math.random()*.25})},
 treffer(){klDuck(.7,.35);klT(230,.4,.5,{f2:55,k:'triangle'});klN(1600,.22,.5,{f2:240});klT(klDg(4,1),.5,.13,{k:'sawtooth',lp:2600,lp2:500});LINST.glas(klDg(7,1),KL.ac.currentTime+.08,.4,.6,KL.fx)}};
/* Morvans Lachen: vier Silben mit Vokalfiltern, jede etwas tiefer */
function klLachen(w,g=1){[0,.21,.4,.6,.84].forEach((x,i)=>{const f=150-i*13,d=i===4?.42:.17,at=KL.ac.currentTime+w+x;for(const[q,v]of[[680,.34],[1150,.16],[2500,.05]])klT(f,d,v*g*(1-i*.08),{at,k:'sawtooth',lp:q,ft:'bandpass',q:6,f2:f*.8,a:.025});klN(1100,.05,.05,{at})})}
/* Abgleich der Lautstärken, gemessen an der lautesten Zehntelsekunde: Alltägliches bleibt leise, Seltenes und Gefährliches sticht heraus */
const LPEGEL={feld:1.25,schwung:3.2,stups:2,aufprall:1.9,sanft:3,eis:2.2,stern:.85,schluessel:.72,klee:.65,kauf:.7,truhezu:1.7,lunte:2,erwischt:2,lachen:4,hand:1,rettung:1.8,ausgang:3,klick:2.8,nein:1.4,anziehen:2,rakete:1.5,treffer:1.3,knall:1.25};
function klang(name,...a){if(!klReady())return;const fx=KL.fx;try{const k=LPEGEL[name];if(k){const L=KL.peg;if(!L[name]){L[name]=KL.ac.createGain();L[name].gain.value=k;L[name].connect(fx)}KL.fx=L[name]}LKLANG[name](...a)}catch(e){console.error('klang',name,e)}finally{KL.fx=fx}}
/* Ersatz für die einfachen Pieptöne des Rahmens in Bosskämpfen und Filmen: gleiche Angaben, aber mit Körper, Filter und Raum */
function ltone(f,d=.14,type='triangle',v=.07,w=0){if(!klReady())return;try{const g=v*2.2;
  if(type==='sine'||type==='triangle'){if(f<130)klT(f*1.5,d*1.2,g*1.6,{f2:f*.7,w});else if(d<=.06)klT(f,.05,g*.8,{w,f2:f*.92,k:'triangle'});else{klT(f,d*2.2,g*.8,{w});klT(f*2.76,d*.9,g*.16,{w});klT(f*5.4,d*.4,g*.06,{w})}}
  else if(f<=130){klT(f*2,d*1.3,g*1.9,{f2:f*.55,fd:d*.6,w});klN(f*11,d*.9,g*1.3,{f2:f*2.5,ft:'lowpass',w});klN(2400,.03,g*.5,{w})}
  else if(d<=.05)klT(f,.05,g*.8,{w,k:'triangle',f2:f*.9});
  else{klT(f,d*1.3,g*.7,{w,k:'sawtooth',lp:Math.min(6000,f*5),lp2:f*1.2,f2:f*.72,det:-6});klT(f*1.01,d*1.2,g*.4,{w,k:'triangle',f2:f*.74});klN(f*3,d*.8,g*.6,{w,f2:f*1.2})}}catch(e){}}
/* ---------- Klangblatt im Level und Zeilen in den Einstellungen ---------- */
const LTONBTN=svg('<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>');
function klRows(){const v=klVol();return`<button class="opt" id="klOn" role="switch" aria-checked="${v.on}"><span><b>Musik</b><small>Jede Welt hat ihre eigene Melodie. Sie wächst mit deinem Fortschritt.</small></span><i class="tg"></i></button>
  <label class="opt col klR"><span><b>Musik, Lautstärke</b></span><input type="range" id="klMus" min="0" max="100" step="5" value="${v.mus}" aria-label="Lautstärke der Musik"></label>
  <label class="opt col klR"><span><b>Geräusche, Lautstärke</b></span><input type="range" id="klFx" min="0" max="100" step="5" value="${v.fx}" aria-label="Lautstärke der Geräusche"></label>`}
function klBind(s){const b=s.querySelector('#klOn');if(!b)return;const sync=()=>{const v=klVol();b.classList.toggle('on',v.on);b.setAttribute('aria-checked',v.on)};b.onclick=()=>{klSetVol({on:!klVol().on});sync();klang('klick')};
  s.querySelector('#klMus').oninput=e=>klSetVol({mus:+e.target.value});const f=s.querySelector('#klFx');f.oninput=e=>klSetVol({fx:+e.target.value});f.onchange=()=>klang('stern');sync();
  const o=s.querySelector('#oSound');if(o)o.addEventListener('click',()=>setTimeout(()=>{klMix();if(S.sound&&LB&&$('#lab').classList.contains('on'))klScene()},0))}
function klSheet(){const s=openSheet(`<div class="sh-head"><h2>Klang</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div><button class="opt" id="klAll" role="switch"><span><b>Ton</b><small>Schaltet Musik und Geräusche zusammen</small></span><i class="tg"></i></button>${klRows()}`);klBind(s);
  const a=s.querySelector('#klAll'),sy=()=>{a.classList.toggle('on',S.sound);a.setAttribute('aria-checked',S.sound)};a.onclick=()=>{S.sound=!S.sound;store.set('snd',S.sound);klMix();if(S.sound){klScene();klang('klick')}else klStop();sy()};sy()}
