/* ================= PIAS QUEST: MUSIKREGELN =================
   Ohne Browser. Aus einer Vorgabe je Welt und einem Startwert entstehen Takt für Takt Noten.
   Den Klang dazu erzeugt klang.js. Alle Töne liegen auf der Tonleiter der Welt, starke Zählzeiten auf Akkordtönen. */
if(typeof module!=='undefined'&&typeof mulberry32==='undefined'){const C=require('../../shell/lib/rng.js');global.mulberry32=C.mulberry32;global.hashStr=C.hashStr}
const LTON={dur:[0,2,4,5,7,9,11],moll:[0,2,3,5,7,8,10],dor:[0,2,3,5,7,9,10],mixo:[0,2,4,5,7,9,10],lyd:[0,2,4,6,7,9,11],harm:[0,2,3,5,7,8,11],phryg:[0,1,3,5,7,8,10]};
/* bpm Tempo, n Sechzehntel je Takt (12 = Dreiertakt), root Grundton (MIDI), ton Tonleiter, prog Akkordfolgen als Stufen,
   lead/arp/pad/bass Instrumente, beat Schlagmuster, hall Anteil Nachhall, amb Geräuschkulisse, boden Rollgeräusch, note Klang der Leuchtfelder */
const LMUS=[
 {id:'wald',bpm:76,n:16,root:50,ton:'dor',prog:[[0,3,0,6],[0,5,3,4]],lead:'floete',arp:'harfe',pad:'streicher',bass:'zupf',beat:'sacht',hall:.5,amb:'wald',boden:'laub',note:'kalimba'},
 {id:'feld',bpm:112,n:16,root:55,ton:'dur',prog:[[0,3,0,4],[0,5,3,4]],lead:'pfeife',arp:'laute',pad:'akkordeon',bass:'zupf',beat:'polka',hall:.22,amb:'feld',boden:'laub',note:'marimba'},
 {id:'hof',bpm:104,n:12,root:53,ton:'mixo',prog:[[0,0,6,3],[0,3,6,0]],lead:'laute',arp:'zupf',pad:'akkordeon',bass:'zupf',beat:'walzer',hall:.2,amb:'hof',boden:'holz',note:'marimba'},
 {id:'stadt',bpm:92,n:12,root:57,ton:'moll',prog:[[0,3,4,0],[0,5,2,6]],lead:'akkordeon',arp:'zupf',pad:'streicher',bass:'zupf',beat:'walzer',hall:.3,amb:'stadt',boden:'stein',note:'vibra'},
 {id:'hafen',bpm:84,n:12,root:52,ton:'dor',prog:[[0,6,0,3],[0,2,6,0]],lead:'akkordeon',arp:'laute',pad:'orgel',bass:'zupf',beat:'shanty',hall:.3,amb:'hafen',boden:'holz',note:'vibra'},
 {id:'burghof',bpm:100,n:16,root:50,ton:'mixo',prog:[[0,6,3,0],[0,3,6,4]],lead:'pfeife',arp:'laute',pad:'horn',bass:'zupf',beat:'marsch',hall:.3,amb:'feld',boden:'stein',note:'harfe'},
 {id:'schloss',bpm:72,n:16,root:48,ton:'harm',prog:[[0,3,4,0],[0,5,3,4]],lead:'cembalo',arp:'cembalo',pad:'orgel',bass:'tief',beat:'sacht',hall:.65,amb:'gewoelbe',boden:'stein',note:'cembalo'},
 {id:'eis',bpm:80,n:16,root:53,ton:'lyd',prog:[[0,1,0,4],[0,4,1,0]],lead:'spieluhr',arp:'glas',pad:'glasflaeche',bass:'tief',beat:'schellen',hall:.6,amb:'eis',boden:'eis',note:'glas'},
 {id:'berge',bpm:88,n:16,root:52,ton:'dur',prog:[[0,4,3,0],[0,5,3,4]],lead:'horn',arp:'harfe',pad:'streicher',bass:'tief',beat:'weit',hall:.55,amb:'berge',boden:'stein',note:'harfe'},
 {id:'mine',bpm:96,n:16,root:45,ton:'moll',prog:[[0,0,5,6],[0,3,0,6]],lead:'marimba',arp:'marimba',pad:'chor',bass:'tief',beat:'hammer',hall:.6,amb:'mine',boden:'stein',note:'marimba'},
 {id:'sumpf',bpm:78,n:16,root:49,ton:'phryg',prog:[[0,1,0,6],[0,5,1,0]],lead:'floete',arp:'kalimba',pad:'glasflaeche',bass:'gluck',beat:'schleich',hall:.5,amb:'sumpf',boden:'matsch',note:'kalimba'},
 {id:'schlacht',bpm:108,n:16,root:50,ton:'moll',prog:[[0,5,6,0],[0,3,5,4]],lead:'horn',arp:'tremolo',pad:'streicher',bass:'tief',beat:'krieg',hall:.35,amb:'schlacht',boden:'stein',note:'harfe'},
 {id:'turm',bpm:90,n:12,root:54,ton:'harm',prog:[[0,5,3,4],[0,1,4,0]],lead:'spieluhr',arp:'glas',pad:'chor',bass:'tief',beat:'uhr',hall:.65,amb:'turm',boden:'stein',note:'glas'},
 {id:'karte',bpm:88,n:12,root:55,ton:'dur',prog:[[0,3,4,0],[0,5,3,4]],lead:'spieluhr',arp:'harfe',pad:'streicher',bass:'zupf',beat:'sacht',hall:.4,amb:null,boden:'stein',note:'harfe'}];
/* Schlagmuster je Takt: k Trommel, s Schlag, h hell, w Holz, b Schellen, a Amboss. Ziffern sind die Lautstärke, Punkte Pausen */
const LBEAT={
 sacht:{h:'..2...2...2...3.'},
 polka:{k:'6...5...6...5...',h:'..4...4...4...4.',w:'......3.......32'},
 walzer:{k:'6...........',h:'....4...4...',w:'..........2.'},
 shanty:{k:'7.....5.....',s:'......4.....',h:'....2.....2.'},
 marsch:{k:'6.......5.......',s:'....4..2....4.22',h:'..2...2...2...2.'},
 schellen:{b:'5...3...4...3...',h:'..1...1...1...1.'},
 weit:{k:'7.........4.....',h:'....2.......2...'},
 hammer:{k:'6.....4.6.......',a:'....5.......4...',h:'..2...2...2...2.'},
 schleich:{k:'5......3..4.....',w:'...3....2..3....'},
 krieg:{k:'8..4..6.8..4.65.',s:'....5.......5.33'},
 uhr:{w:'4..2..4..2..',b:'......2.....'},
 boss:{k:'8.4.6.4.8.4.6.65',s:'....6.......6..4',h:'3.3.3.3.3.3.3.3.'},
 boss3:{k:'8.4.6.8.4.6.',s:'......6...45',h:'3.3.3.3.3.3.'}};
/* Pias Thema: Tonstufen über dem Akkordgrundton. Es kehrt in jeder Welt wieder, nur Tonart, Takt und Instrument wechseln */
const LTHEMA={16:[[0,0,3],[3,2,1],[4,4,4],[8,5,2],[10,4,2],[12,2,4]],12:[[0,0,3],[3,2,1],[4,4,4],[8,5,2],[10,4,2]]};
/* Tonstufe zu MIDI-Ton: Stufe 7 ist eine Oktave höher */
function labDeg(m,d,oct){const s=LTON[m.ton],k=((d%7)+7)%7;return m.root+s[k]+12*(Math.floor(d/7)+(oct||0))}
/* Leuchtfelder klettern eine fünftönige Leiter hinauf, passend zum gerade klingenden Akkord */
function labNoteUp(m,ch,n){const p=[0,1,2,4,5],k=Math.min(n,12);return labDeg(m,ch+p[k%5]+7*Math.floor(k/5),1)}
/* Ein Takt. st: kraft 0 bis 1 (Fortschritt), boss, letzte (nur noch wenige Felder). Liefert [Sechzehntel, Rolle, Ton, Länge, Stärke] */
function labTakt(m,seed,bar,st){const n=m.n,rng=mulberry32(hashStr(seed+'/'+bar)),form=mulberry32(hashStr(seed+'/form/'+(bar>>3))),pr=m.prog[form()<.6?0:1],ch=pr[bar%4],q=bar%8,E=[],add=(t,r,d,l,v,o)=>E.push([t,r,labDeg(m,d,o),l,v]),k=st.boss?1:st.kraft||0;
  for(const i of[0,2,4])add(0,'pad',ch+i,n,.5,0);
  if(st.boss)for(let t=0;t<n;t+=2)add(t,'bass',ch+(t%8===6?4:0),2,t%4?.6:.85,-1);
  else{add(0,'bass',ch,n/2,.8,-1);if(k>.12)add(n===12?8:8,'bass',ch+4,4,.55,-1)}
  /* Begleitung wird mit dem Fortschritt dichter */
  if(k>.05||q>=4){const fig=n===12?[0,2,4,7,4,2]:[0,2,4,7,9,7,4,2],step=2;for(let i=0;i*step<n;i++){if(k<.45&&i%2&&rng()<.55)continue;add(i*step,'arp',ch+fig[i%fig.length],2,i%2?.4:.55,1)}}
  /* Melodie: Thema, Antwort, Thema, Schluss, danach vier Takte Luft, in denen bei hoher Kraft eine zweite Stimme spielt */
  const mel=(ab,o,v)=>{const T=LTHEMA[n];
      if(ab===3){add(0,'lead',ch+4,4,v,o);add(4,'lead',ch+2,2,v*.8,o);add(6,'lead',ch+1,2,v*.7,o);add(8,'lead',ch,n-8,v,o);return}
      const neu=ab===1,sh=neu?(rng()<.5?2:-1):0;let last=ch;for(const[t,d,l]of T){let x=ch+d+(neu?-Math.sign(d-2)*(rng()<.5?1:0):0);if(neu&&t===10&&rng()<.4)continue;
        /* starke Zählzeiten auf den nächsten Akkordton */
        if(t%4===0){let b=x,bd=99;for(const c of[-3,0,2,4,7])if(Math.abs(ch+c-x)<bd){bd=Math.abs(ch+c-x);b=ch+c}x=b}
        if(neu&&t===0&&sh===2)x=ch+2;add(t,'lead',x,l,t%4?v*.8:v,o);last=x}
      if(rng()<.3)add(n-1,'lead',last+1,1,v*.55,o)};
  if(q<4)mel(q,1,.8);else if(k>.6||st.boss)mel(q-4,k>.6&&!st.boss?0:1,.5);
  const B=LBEAT[st.boss?(n===12?'boss3':'boss'):m.beat];if(st.boss||k>.25||m.beat==='sacht')for(const r in B)for(let t=0;t<n;t++){const c=B[r][t];if(c&&c!=='.')E.push([t,'beat',r,1,+c/9*(st.boss?1:.55+.45*k)])}
  /* Kurz vor Schluss treibt eine leise Zählung an */
  if(st.letzte&&!st.boss)for(let t=0;t<n;t+=2)E.push([t,'beat','w',1,t%4?.18:.32]);
  return E}
if(typeof module!=='undefined')module.exports={LMUS,LTON,LBEAT,LTHEMA,labDeg,labNoteUp,labTakt};
