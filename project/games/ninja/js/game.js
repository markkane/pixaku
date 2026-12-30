/* ================= Ninja Gewinner 2033: Bildschirm, Eingabe, Zeichnen, Spielarten, Ninja-Editor =================
   Die Regeln stehen in core.js. Hier wird nur gezeichnet, Eingabe gelesen, Ton gemacht und der Ablauf der Spielarten gesteuert. */
const ninjaSave=Shell.store('ninja');
if(ninjaSave.get('best',0)&&!ninjaSave.get('btrain',0))ninjaSave.set('btrain',ninjaSave.get('best',0));
const ninjaDesk=matchMedia('(hover:hover) and (pointer:fine)').matches;
const NINJA_TXT=ninjaDesk?{steps:'Leertaste oder Klick kurz vor der Kante zum Springen.',stairs:'Springe von Insel zu Insel. Nach oben fliegst du kürzer, nach unten weiter.',
  chaos:'Die Bälle drehen sich und tragen dich weg. Mit der Leertaste schnell weiterspringen.',
  beam:'Kippst du nach links, drück Pfeil rechts. Kippst du nach rechts, drück Pfeil links.',roll:'Die Walze dreht dich zur Seite. Mit der Pfeiltaste zur anderen Seite dagegen halten.',
  bars:'Leertaste zum Greifen und halten. Pfeiltasten holen Schwung, loslassen lässt los.',rope:'Spring ans Seil und halte die Leertaste. Pfeiltasten holen Schwung, im Vorschwung loslassen.',
  rings:'Spring an den Ring und halte die Leertaste. Pfeiltasten holen Schwung, loslassen und den nächsten Ring greifen.',
  ladder:'Leertaste halten holt Schwung, loslassen wirft die Stange, auf der nächsten Stufe wieder drücken. Drückst du nicht genau auf Höhe der Halterung, hakt nur eine Seite ein: noch einmal kurz halten und loslassen. Mit Pfeil hoch beim Halten fliegt sie zwei bis vier Stufen: schwer zu fangen und sehr anstrengend. Kurze Pausen bringen Kraft zurück.',
  ledges:'Pfeil rechts halten zum Hangeln, je länger, desto schneller. Zweimal Leertaste springt zum nächsten Brett.',
  surf:'Lauf das Brett hoch. Wenn es kippt, spring an den Griff und halte die Leertaste bis zum Ende der Rutsche.',
  tramp:'Drück die Leertaste genau beim Aufkommen auf dem Trampolin.',wall:'Leertaste ganz schnell drücken für Tempo. Oben an der Wand nochmal Leertaste zum Greifen.',
  mega:'Mega-Wand: Leertaste so schnell wie möglich, in der gelben Zone Pfeil hoch. Ohne guten Absprung geht es nicht.',pick:'Deine Wahl: Pfeil hoch oder Pfeil runter.',top:'Leertaste: Hau auf den Buzzer!',
  tower:'Zwanzig Stufen Himmelsleiter. Jeder Wurf kostet Kraft, Pausen ohne Drücken bringen sie zurück. Bei gehaltener Leertaste Pfeil hoch wirft zwei bis vier Stufen weit, das geht schnell, frisst aber viel Kraft und ist schwer zu fangen.',goal:'Leertaste: Hau auf den Buzzer!',
  drums:'An die Stange springen, dann an die Trommel. Pfeil rechts dreht sie, oben auf der anderen Seite Leertaste zum Umgreifen.',
  wheels:'Ans Rad springen. Pfeiltasten holen Schwung, ganz vorne Leertaste greift das nächste Rad.',
  monkey:'Perfekt vom Trampolin abspringen. An der Leiter Leertaste, wenn der Punkt über dir grün ist. Am Ende Leertaste zum Absprung.',
  bag:'An den Boxsack springen, Pfeiltasten holen Schwung, Leertaste greift das Seil. Am Seil Leertaste zum Hochklettern.',
  trapeze:'Aufs Trapez springen und gleich beim ersten Vorschwingen mit Pfeil hoch ans Netz. Wer zögert, kann mit den Pfeiltasten nur noch kurz nachschaukeln, der Schwung lässt schnell nach. Am Netz steigst du mit Pfeil rechts mit den Füßen vor und ziehst mit Pfeil links die Hände nach. Lang gestreckt kostet mehr Kraft. Am Ende Leertaste.',
  curve:'Spring an den Griff und halte die Leertaste. Lass auf dem letzten Anstieg los, sonst rutschst du zurück.',deck:'',
  log:'Spring auf den schwingenden Stamm und halte mit den Pfeiltasten die Balance. Pfeil hoch springt ab, am besten wenn der Stamm nach vorne schwingt.',
  maze:'Pfeil rechts halten zum Hangeln. Nach oben kostet doppelt Kraft. Am Ende zweimal Leertaste zum Absprung.',
  window:'Von Stange zu Stange schwingen. Die Stangen hängen abwechselnd hoch und tief im Rahmen.',
  domino:'Die Klötze kippen weg, sobald du draufstehst. Sofort mit der Leertaste weiterspringen.',
  planks:'Jede Planke stößt dich anders an. Mit den Pfeiltasten gleich dagegen halten.',
  sling:'Spring an den Griff, halte Pfeil links zum Spannen und lass dann alle Tasten los. Mehr Spannung fliegt weiter. Die Landeplattform muss passen.',
  mikado:'Am Seil mit Leertaste hochklettern, oben an die feste Stange. An den senkrechten Stangen Leertaste halten, du rutschst langsam ab. Pfeiltasten holen Schwung, loslassen fliegt, Leertaste greift die nächste Stange.',
  kamin:'Leertaste halten stemmt dich im Kamin fest. Kurz loslassen und gleich wieder drücken ist ein Schritt nach oben. Zu lange loslassen rutscht. Ein Klotz im Weg? Mehrmals Pfeil hoch schiebt ihn weg.',
  ropeend:'Zehn Meter Seil. Jede Leertaste zieht dich hoch. Hämmern leert die Kraft auf halber Höhe, etwa drei Züge pro Sekunde tragen bis oben. Oben Leertaste für die Plattform und dann der Buzzer.',
  qsteps:'Spring an die schräge Wand und halt dich oben an der Kante fest. Sofort Pfeil hoch verbindet den nächsten Sprung und gibt Flow, die Leertaste reicht dafür nicht. Verpasst? Dann warten, bis sich der Ninja umgedreht hat, sonst rutscht er ab.',
  tpole:'Spring an die Stange und klettere mit der Leertaste schnell hoch. Sie kippt nach vorn auf die Schräge. Bist du hoch genug, kommst du oben an.',
  lgrip:'Spring an den Stamm und halte die Leertaste. An jeder Stufe sackt er ab: genau beim Aufschlag Pfeil hoch, sonst rutschst du ab.',
  rlog:'Spring an den Stamm. Er rollt die Schiene hinunter und will dich abwerfen. Drück abwechselnd Pfeil links und Pfeil rechts im Takt des kreisenden Punkts, jeder Wechsel ist eine halbe Drehung. Zu langsam wirft dich die Fliehkraft ab, zu schnell rutschst du aus dem Griff. Kurz vor oder beim Anschlag unten Pfeil hoch.',
  whirl:'Spring ins Wirbelrad. Es rollt hinunter, wird mal schneller, mal langsamer und schaukelt dich hin und her. Drück abwechselnd Pfeil links und Pfeil rechts im Takt des kreisenden Punkts und halte den weißen Punkt im Grünen. Kurz vor oder beim Anschlag unten Pfeil hoch.',
  rtower:'Zwanzig Meter Seil. Jede Leertaste zieht dich hoch, zu schnell kostet viel Kraft. Kurze Pausen bringen sie zurück, aber die Zeit läuft.',
  combo:'Erst fünfzehn Meter Seil, dann oben sechzehn Stufen Himmelsleiter. Kraft einteilen!',
  flybar:'Am Seil hoch an die lose Stange. Mit den Pfeiltasten schaukeln, Pfeil hoch springt mit der Stange zur nächsten Auflage. Nicht zu wild, sonst rutscht sie ab. Wer eine Auflage verfehlt, fällt ins Wasser. Von der letzten Auflage schwingst du dich ebenfalls mit Pfeil hoch zur Plattform, am besten ganz vorn im Schwung. Liegen die Auflagen versetzt, brauchst du nach oben vollen Schwung und springst nach unten weiter. Beim Aufstieg landest du am Ende auf einem Podest.',
  saber:'Spring an den Griff des ersten Säbelzahns und halte die Leertaste. Die Zähne drehen sich wie Propeller und tragen dich auf die andere Seite. Lass dort los, wenn der nächste Griff herankommt, und greif ihn mit der Leertaste. Vom letzten lässt du dich aufs Podest fallen.',
  hlab:'Leertaste halten und Pfeil rechts hangelt die schräge Stange entlang, bergauf kostet mehr Kraft. Am Ende pendelst du mit Pfeil links und rechts, lässt die Leertaste im Vorwärtsschwung los und drückst sie wieder, sobald an der nächsten Stange der grüne Ring erscheint. Am letzten Ende lässt du los und springst ab.',
  rodeo:'Spring an den Ring, dann an das Seil über der Kuh. Halte die Leertaste und Pfeil rechts, bis die Kuh herum ist. Dann mit Pfeilen schwingen und mit Pfeil hoch samt Seil abspringen. Drück die Leertaste, wenn das Seil am Haken der nächsten Kuh ist. Zum Schluss mit dem Seil an die Stange.',
  burg:'Burgsturm: Spring an die hängende Zugbrücke (vom Trampolin oder von der Stange). Jede Leertaste greift einen Griff höher, oben greifst du die Stange und hältst die Leertaste, bevor die Brücke löst. Die Brücke sackt ab: genau beim Stopp Pfeil hoch, dann klappt sie nach vorn. Darunter mit Pfeil rechts hangeln, am Ende pendeln und loslassen. Am Burgturm mit Pfeil rechts einmal außen herum, zweimal Leertaste springt ab.',
  rjagd:'Spring an den Ring am ersten Haken. Mit Pfeilen schwingen, mit Pfeil hoch samt Ring abspringen und die Leertaste drücken, wenn der Ring am nächsten Haken ist. Hängt dort schon ein Ring, greifst du ihn mit der Leertaste. Vom letzten Haken auf die Plattform.',
  pizza:'Seil, Stange, dann oben an den Rand des Pizzastücks. Leertaste halten holt Schwung, loslassen schleudert dich hoch. Im Flug drehst du das Stück mit Pfeil links oder rechts: je länger gedrückt, desto schneller dreht es. Steht es unten genau umgedreht, greifst du mit der Leertaste an den Seiten am leichtesten, schief wird es schwer, quer unmöglich. Dann springt die Leertaste zur nächsten Stange, gedrückt halten greift sie.',
  kork:'Spring an den Griff. Die Spindel schraubt sich herunter und schleudert dich im Kreis. Drück abwechselnd Pfeil links und Pfeil rechts im Takt des kreisenden Punkts und halte den weißen Punkt im Grünen. Dann sackt sie das letzte Stück ab: Genau beim Stopp Pfeil hoch. Danach schaukeln und mit der Leertaste loslassen.',
  stamp:'Spring an den Block, er sackt sofort ab. Genau wenn er stoppt Pfeil hoch, um den Ruck abzufangen. Dann schaukeln, loslassen und den nächsten Block greifen.',
  drip:'Pfeil rechts schiebt den vorderen Griff durch den Schlitz, Pfeil links holt den hinteren nach. Am Plattenende Leertaste zum Umstecken. Hände nicht zu weit auseinander, das kostet Kraft.',
  glasses:'Pfeil rechts hebt die Brille an und dreht sie nach vorn. Wenn der Ring über dem nächsten Haken ist, Leertaste zum Einhängen. Am Ende Leertaste zum Abspringen.'}
 :{steps:'Tippe kurz vor der Kante zum Springen.',stairs:'Springe von Insel zu Insel. Nach oben fliegst du kürzer, nach unten weiter.',
  chaos:'Die Bälle drehen sich und tragen dich weg. Tippe schnell zum Weiterspringen.',
  beam:'Kippst du nach links, zieh nach rechts. Kippst du nach rechts, zieh nach links.',roll:'Die Walze dreht dich zur Seite. Halten und zur anderen Seite ziehen.',
  bars:'Tippen zum Greifen und halten. Ziehen holt Schwung, loslassen lässt los.',rope:'Spring ans Seil, tippen und halten. Ziehen holt Schwung, im Vorschwung loslassen.',
  rings:'Spring an den Ring, tippen und halten. Ziehen holt Schwung, loslassen und den nächsten Ring greifen.',
  ladder:'Halten holt Schwung, loslassen wirft die Stange, auf der nächsten Stufe tippen. Tippst du nicht genau auf Höhe der Halterung, hakt nur eine Seite ein: noch einmal kurz halten und loslassen. Beim Loslassen hochwischen wirft zwei bis vier Stufen: schwer zu fangen und sehr anstrengend. Kurze Pausen bringen Kraft zurück.',
  ledges:'Halten und nach rechts ziehen zum Hangeln. Zu schnell kostet Kraft, zu langsam auch. Doppeltipp springt zum nächsten Brett.',
  surf:'Lauf das Brett hoch. Wenn es kippt, spring an den Griff und halte fest bis zum Ende der Rutsche.',
  tramp:'Tippe genau beim Aufkommen auf dem Trampolin.',wall:'Tippe ganz schnell für Tempo. Oben an der Wand tippen zum Greifen.',
  mega:'Mega-Wand: Tippe so schnell du kannst und wische in der gelben Zone nach oben. Ohne guten Absprung geht es nicht.',pick:'Deine Wahl: nach oben oder nach unten wischen.',top:'Hau auf den Buzzer!',
  tower:'Zwanzig Stufen Himmelsleiter. Jeder Wurf kostet Kraft, Pausen ohne Berühren bringen sie zurück. Beim Loslassen nach oben wischen wirft zwei bis vier Stufen weit, das geht schnell, frisst aber viel Kraft und ist schwer zu fangen.',goal:'Hau auf den Buzzer!',
  drums:'An die Stange springen, dann an die Trommel. Halten und nach rechts ziehen dreht sie, oben auf der anderen Seite tippen zum Umgreifen.',
  wheels:'Ans Rad springen. Ziehen holt Schwung, ganz vorne tippen greift das nächste Rad.',
  monkey:'Perfekt vom Trampolin abspringen. An der Leiter tippen, wenn der Punkt über dir grün ist. Am Ende tippen zum Absprung.',
  bag:'An den Boxsack springen, ziehen holt Schwung, tippen greift das Seil. Am Seil tippen zum Hochklettern.',
  trapeze:'Aufs Trapez springen und gleich beim ersten Vorschwingen nach oben wischen. Wer zögert, kann mit Ziehen nur noch kurz nachschaukeln, der Schwung lässt schnell nach. Am Netz ziehst du nach rechts, um mit den Füßen vorzusteigen, und nach links, um die Hände nachzuziehen. Lang gestreckt kostet mehr Kraft. Am Ende tippen.',
  curve:'Spring an den Griff und halte fest. Lass auf dem letzten Anstieg los, sonst rutschst du zurück.',deck:'',
  log:'Spring auf den schwingenden Stamm und halte die Balance mit Ziehen. Nach oben wischen springt ab, am besten wenn der Stamm nach vorne schwingt.',
  maze:'Halten und nach rechts ziehen zum Hangeln. Nach oben kostet doppelt Kraft. Am Ende Doppeltipp zum Absprung.',
  window:'Von Stange zu Stange schwingen. Die Stangen hängen abwechselnd hoch und tief im Rahmen.',
  domino:'Die Klötze kippen weg, sobald du draufstehst. Sofort weiterspringen.',
  planks:'Jede Planke stößt dich anders an. Gleich dagegen ziehen.',
  sling:'Spring an den Griff, zieh nach links zum Spannen und lass los. Mehr Spannung fliegt weiter. Die Landeplattform muss passen.',
  mikado:'Am Seil hochtippen, oben an die feste Stange. An den senkrechten Stangen festhalten, du rutschst langsam ab. Ziehen holt Schwung, loslassen fliegt, tippen greift die nächste Stange.',
  kamin:'Halten stemmt dich im Kamin fest. Kurz loslassen und gleich wieder drücken ist ein Schritt nach oben. Zu lange loslassen rutscht. Ein Klotz im Weg? Mehrmals nach oben wischen schiebt ihn weg.',
  ropeend:'Zehn Meter Seil. Jeder Tipp zieht dich hoch. Hämmern leert die Kraft auf halber Höhe, etwa drei Züge pro Sekunde tragen bis oben. Oben tippen für die Plattform und dann der Buzzer.',
  qsteps:'Spring an die schräge Wand und halt dich oben an der Kante fest. Sofort nach oben wischen verbindet den nächsten Sprung und gibt Flow, Tippen reicht dafür nicht. Verpasst? Dann warten, bis sich der Ninja umgedreht hat, sonst rutscht er ab.',
  tpole:'Spring an die Stange und tippe schnell, um hochzuklettern. Sie kippt nach vorn auf die Schräge. Bist du hoch genug, kommst du oben an.',
  lgrip:'Spring an den Stamm und halte fest. An jeder Stufe sackt er ab: genau beim Aufschlag nach oben wischen, sonst rutschst du ab.',
  rlog:'Spring an den Stamm. Er rollt die Schiene hinunter und will dich abwerfen. Zeichne mit dem Finger Kreise gegen den Uhrzeigersinn, im Takt des kreisenden Punkts. Zu langsam wirft dich die Fliehkraft ab, zu schnell rutschst du aus dem Griff. Kurz vor oder beim Anschlag unten den Finger heben und nach oben wischen.',
  whirl:'Spring ins Wirbelrad. Es rollt hinunter, wird mal schneller, mal langsamer und schaukelt dich hin und her. Zeichne Kreise gegen den Uhrzeigersinn im Takt des kreisenden Punkts und halte den weißen Punkt im Grünen. Kurz vor oder beim Anschlag unten den Finger heben und nach oben wischen.',
  rtower:'Zwanzig Meter Seil. Jeder Tipp zieht dich hoch, zu schnell kostet viel Kraft. Kurze Pausen bringen sie zurück, aber die Zeit läuft.',
  combo:'Erst fünfzehn Meter Seil, dann oben sechzehn Stufen Himmelsleiter. Kraft einteilen!',
  flybar:'Am Seil hoch an die lose Stange. Ziehen schaukelt, nach oben wischen springt mit der Stange zur nächsten Auflage. Nicht zu wild, sonst rutscht sie ab. Wer eine Auflage verfehlt, fällt ins Wasser. Von der letzten Auflage schwingst du dich ebenfalls mit Wischen nach oben zur Plattform, am besten ganz vorn im Schwung. Liegen die Auflagen versetzt, brauchst du nach oben vollen Schwung und springst nach unten weiter. Beim Aufstieg landest du am Ende auf einem Podest.',
  saber:'Spring an den Griff des ersten Säbelzahns und halte fest. Die Zähne drehen sich wie Propeller und tragen dich auf die andere Seite. Lass dort los, wenn der nächste Griff herankommt, und tipp, um ihn zu fassen. Vom letzten lässt du dich aufs Podest fallen.',
  hlab:'Halten und nach rechts ziehen hangelt die schräge Stange entlang, bergauf kostet mehr Kraft. Am Ende pendelst du mit Ziehen hin und her, lässt im Vorwärtsschwung los und tippst, sobald an der nächsten Stange der grüne Ring erscheint. Am letzten Ende loslassen springt ab.',
  rodeo:'Spring an den Ring, dann an das Seil über der Kuh. Halten und nach rechts ziehen dreht die Kuh herum. Dann hin und her ziehen zum Schwingen und nach oben wischen, um samt Seil abzuspringen. Tippe, wenn das Seil am Haken der nächsten Kuh ist. Zum Schluss mit dem Seil an die Stange.',
  burg:'Burgsturm: Spring an die hängende Zugbrücke (vom Trampolin oder von der Stange). Jeder Tipp greift einen Griff höher, oben greifst du die Stange und hältst fest, bevor die Brücke löst. Die Brücke sackt ab: genau beim Stopp nach oben wischen, dann klappt sie nach vorn. Darunter nach rechts ziehen zum Hangeln, am Ende pendeln und loslassen. Am Burgturm nach rechts ziehen, einmal außen herum, Doppeltipp springt ab.',
  rjagd:'Spring an den Ring am ersten Haken. Hin und her ziehen zum Schwingen, nach oben wischen springt samt Ring ab. Tippe, wenn der Ring am nächsten Haken ist. Hängt dort schon ein Ring, greifst du ihn mit einem Tipp. Vom letzten Haken auf die Plattform.',
  pizza:'Seil, Stange, dann oben an den Rand des Pizzastücks. Halten holt Schwung, loslassen schleudert dich hoch. Im Flug wischst du zur Seite und drehst das Stück: je schneller du wischst, desto schneller dreht es. Steht es unten genau umgedreht, greifst du mit einem Tipp an den Seiten am leichtesten, schief wird es schwer, quer unmöglich. Dann springt ein Tipp zur nächsten Stange, Finger liegen lassen greift sie.',
  kork:'Spring an den Griff. Die Spindel schraubt sich herunter und schleudert dich im Kreis. Zeichne Kreise gegen den Uhrzeigersinn im Takt des kreisenden Punkts und halte den weißen Punkt im Grünen. Dann sackt sie das letzte Stück ab: Finger heben und genau beim Stopp nach oben wischen. Danach Finger auflegen, schaukeln und loslassen.',
  stamp:'Spring an den Block, er sackt sofort ab. Genau wenn er stoppt nach oben wischen, um den Ruck abzufangen. Dann schaukeln, loslassen und den nächsten Block greifen.',
  drip:'Nach rechts ziehen schiebt den vorderen Griff durch den Schlitz, nach links ziehen holt den hinteren nach. Am Plattenende tippen zum Umstecken. Hände nicht zu weit auseinander, das kostet Kraft.',
  glasses:'Nach rechts ziehen hebt die Brille an und dreht sie nach vorn. Wenn der Ring über dem nächsten Haken ist, tippen zum Einhängen. Am Ende tippen zum Abspringen.'};
let ninjaS=null,ninjaIn={down:false,tap:false,ix:0,up:false,dn:false,lvl:0},ninjaAuto=false,ninjaRaf=0,ninjaLast=0,ninjaCam=0,ninjaCamY=0,ninjaFx=[],ninjaAcc=0,ninjaEnd=0,ninjaKind='day',ninjaC=null,ninjaDay=null,ninjaPracK='steps',ninjaTour={season:1,stage:0,lives:3},ninjaOver=false,ninjaRes={used:false,on:false},ninjaWait=false;
const ninjaDiff=()=>ninjaSave.get('diff',1);
/* Hinweise: Wer ein Hindernis einmal geschafft hat, sieht seinen Hinweis nur noch im Training */
let ninjaPrevZi=-1,ninjaPrevType='';
function ninjaMastered(k){if(ninjaAuto||!k)return;const a=ninjaSave.get('seen',[]);if(!a.includes(k)){a.push(k);ninjaSave.set('seen',a)}}
function ninjaHint(k){if(ninjaAuto)return;$('#ninjaHint').textContent=ninjaKind==='prac'||ninjaKind==='own'||!ninjaSave.get('seen',[]).includes(k)?NINJA_TXT[k]||'':''}
function ninjaToday(){const d=today();if(!ninjaDay||ninjaDay.date!==d)ninjaDay={date:d,C:ninjaDaily(d)};return ninjaDay.C}
const ninjaSeed=()=>(Math.random()*2**32)>>>0;
const ninjaTourCache={};
/* Turnierrunden werden einmal erzeugt und gemerkt, die nächste schon während des Ergebnisblatts */
function ninjaTourGet(season,i){const won=ninjaTourSave().wins>0,key=season+'-'+i+(won?'w':'');return ninjaTourCache[key]||(ninjaTourCache[key]=ninjaTourCourse(season,i,won))}
function ninjaTourPre(season,i){if(i<NINJA_TOUR.length)setTimeout(()=>ninjaTourGet(season,i),400)}
function ninjaCourseFor(kind){return kind==='train'?ninjaTrain():kind==='rnd'?ninjaGen(ninjaSeed()):kind==='prac'?ninjaPractice(ninjaPracK,ninjaSeed(),ninjaPracN):kind==='own'?ninjaOwnCourse():kind==='tour'?ninjaTourGet(ninjaTour.season,ninjaTour.stage):ninjaToday()}
function ninjaStart(kind,auto,same){ninjaKind=kind;ninjaAuto=!!auto;ninjaOver=false;if(!same||!ninjaC)ninjaC=ninjaCourseFor(kind);
  ninjaS=ninjaNew(ninjaSeed(),{course:ninjaC,diff:auto?1:ninjaDiff()});if(kind==='tour'&&!auto)ninjaS.limit=ninjaLimit(ninjaC,ninjaS.diff);if(kind==='own'&&!auto)ninjaS.limit=ninjaOwnGet().t;
  if(!auto){ninjaS.kk=true;if(kind==='tour')ninjaSkApply(ninjaS,ninjaXp().sk,ninjaTour.form===undefined?null:ninjaTour.form);else ninjaSkApply(ninjaS,ninjaXp().sk)}
  ninjaIn={down:false,tap:false,ix:0,up:false,dn:false,lvl:0};ninjaKey={hold:false,l:false,r:false,lT:0,rT:0};ninjaPtr={down:false,ix:0,sx:0,sy:0,sw:false};
  ninjaCam=ninjaS.x-3.4;ninjaCamY=0;ninjaGhostLoad(ninjaS);ninjaFx=[];ninjaAcc=0;ninjaEnd=0;show('ninja');ninjaHud();
  $('#ninjaHint').textContent=(auto?'Vorführung: ':'')+ninjaC.name+': '+ninjaC.zones.map((z,i)=>(i?z.link?' → ':', ':'')+z.name).join('')+'.'+(ninjaC.zones.some(z=>z.link)?' Der Pfeil heißt: ohne Plattform direkt weiter.':'')+(kind==='tour'&&!auto&&!ninjaS.limit?' Kein Zeitlimit, lass dir Zeit.':'')+(ninjaS.limit?' Zeitlimit '+ninjaS.limit+' Sekunden'+(kind==='tour'?', kein Sturz erlaubt.':'.'):'')+(ninjaS.fm!==undefined&&ninjaC.zones.length>1?' Vor jedem Hindernis bleibst du stehen und verschnaufst, bis du '+(ninjaDesk?'die Leertaste drückst.':'tippst.'):'');
  ninjaBoom=[];ninjaFlash=0;ninjaShake=0;ninjaCos=[];ninjaCosH=[];ninjaRes={used:false,on:false};$('#ninjaSave').hidden=true;ninjaWait=!auto;ninjaPrevZi=-1;ninjaPrevType='';
  if(!auto){const S=ninjaS;countdown({note:ninjaC.name+(kind==='tour'?' · Leben '+ninjaHearts():''),beep:[660,.15],go:[1320,.7],gap:800,
    alive:()=>ninjaS===S&&$('#ninja').classList.contains('on'),goMs:300,cancel:()=>{ninjaWait=false},after:()=>{S.freeze=0;ninjaWait=false;ninjaLast=performance.now()}})}
  cancelAnimationFrame(ninjaRaf);ninjaLast=performance.now();ninjaRaf=requestAnimationFrame(ninjaLoop)}
const ninjaHearts=()=>'♥'.repeat(Math.max(0,ninjaTour.lives))+'♡'.repeat(Math.max(0,3-ninjaTour.lives));
function ninjaStop(){ninjaKnall.stopp();ninjaBoom=[];ninjaFlash=0;ninjaShake=0;$('#ninjaSave').hidden=true;$('#ninjaGo').hidden=true;$('#ninjaPick').hidden=true;ninjaRes={used:false,on:false};cancelAnimationFrame(ninjaRaf);ninjaRaf=0;ninjaS=null}
const ninjaT=t=>t.toFixed(1).replace('.',',');
/* schreibt nur, wenn sich der Text ändert: sonst müsste der Browser die Leiste 60 Mal pro Sekunde neu setzen */
const ninjaHudT={};function ninjaSetz(id,s){if(ninjaHudT[id]!==s){ninjaHudT[id]=s;$('#'+id).textContent=s}}
function ninjaHud(){const S=ninjaS;if(!S)return;const left=S.limit?Math.max(0,S.limit-S.t):0;ninjaSetz('ninjaTime',ninjaT(S.limit?left:S.t));const low=!!S.limit&&left<10;if(low!==ninjaHudT.low){ninjaHudT.low=low;$('#ninjaTime').classList.toggle('ninjaLow',low)}
  ninjaSetz('ninjaSub',(ninjaAuto?'Vorführung':ninjaKind==='tour'?'Turnier '+ninjaHearts():NINJA.DIFF[S.diff].name)+(ninjaKind==='tour'&&!ninjaAuto?'':' · Stürze '+S.falls)+(ninjaAuto?'':ninjaRes.used?'':' · Rettung bereit')+(S.zone==='wall'&&S.wallType&&!ninjaAuto?(S.wallType==='mega'?' · Mega-Versuch':S.wtLeft===1?' · Letzter Versuch':' · Versuch '+(4-S.wtLeft)+' von 3'):'')+(S.perfect?' · Flow '+S.perfect:''));
  ninjaSetz('ninjaZone',S.zi>=0?S.C.zones[S.zi].name:'')}
function ninjaPuff(x,y,col,n,sp){for(let i=0;i<n;i++)ninjaFx.push({x,y,vx:(Math.random()-.5)*sp,vy:Math.random()*sp*.8,t:0,T:.5+Math.random()*.6,col,r:.08+Math.random()*.14})}
function ninjaWord(S,text,col){ninjaFx.push({x:S.x,y:S.y+2.6,vx:0,vy:1.2,t:0,T:1,col,text,smoke:true})}
function ninjaEvents(S){for(const e of S.ev){
    if(e==='jump'){tone(520,.08,'triangle',.05);ninjaPuff(S.x,S.y,'#cfd8e0',5,2)}
    else if(e==='land'){tone(180,.06,'sine',.05);ninjaPuff(S.x,S.y,'#cfd8e0',6,2.4)}
    else if(e==='grab'){tone(700,.06,'square',.04);buzz(6)}
    else if(e==='flowlost'){if(!ninjaAuto)ninjaWord(S,'−'+S.lostF+' Flow','#ff7a6a')}
    else if(e==='flow'){tone(880,.1,'triangle',.06);tone(1320,.14,'triangle',.05,.07);ninjaWord(S,'Flow!','#7dffb0')}
    else if(e==='release'||e==='lache')tone(420,.05,'sine',.04)
    else if(e==='tramp')tone(150,.12,'sine',.07)
    else if(e==='nail'){tone(660,.08,'triangle',.06);tone(990,.16,'triangle',.06,.06);buzz(10);ninjaPuff(S.x,S.y,'#ffc857',10,4);ninjaWord(S,'Perfekt!','#ffc857')}
    else if(e==='bounce'){tone(240,.1,'sine',.05);if(!ninjaAuto)ninjaWord(S,'Zu spät!','#ff7a6a')}
    else if(e==='tip')tone(110,.25,'sawtooth',.04)
    else if(e==='launch')tone(330,.06,'triangle',.05)
    else if(e==='catch'){tone(990,.05,'square',.05);buzz(12);if(!S.ev.some(q=>/^catch\d/.test(q)))ninjaWord(S,'Klack!','#ffc857');ninjaSnap=performance.now()/1000}
    else if(e==='haken'){tone(260,.12,'sawtooth',.05);tone(990,.04,'square',.03);buzz([15,40,25]);ninjaWord(S,'Verhakt!','#ff9a4a')}
    else if(e==='haken2')tone(420,.09,'triangle',.05);
    else if(/^catch[234]$/.test(e)){const n=+e[5];tone(1180,.08,'square',.05);if(!ninjaAuto)ninjaWord(S,n+' Stufen!',n>=4?'#ff6bd6':n>=3?'#58e6ff':'#7dffb0');ninjaStat(st=>{st['lad'+n]=(st['lad'+n]||0)+1})}
    else if(e==='launchx'){tone(300,.12,'triangle',.05)}
    else if(e==='reseat'){tone(200,.06,'square',.04);if(!ninjaAuto)ninjaWord(S,'Zu wenig Schwung','#cfd8e0')}
    else if(e==='miss'){if(!ninjaAuto)ninjaWord(S,'Daneben!','#ff7a6a')}
    else if(e==='locked'){tone(520,.08,'square',.05);buzz(10);if(!ninjaAuto)ninjaWord(S,'Zugbrücke unten!','#7dffb0')}
    else if(e==='bump'){tone(140,.08,'sawtooth',.05);buzz(12);if(!ninjaAuto)ninjaWord(S,'Abgeprallt!','#ff7a6a')}
    else if(e==='hooked'){tone(760,.06,'square',.04);buzz(6);if(!ninjaAuto)ninjaWord(S,'Eingehängt!','#7dffb0')}
    else if(e==='cowturn'){tone(520,.08,'triangle',.05);if(!ninjaAuto)ninjaWord(S,'Kuh gedreht!','#ffc857')}
    else if(e==='cowno'){if(!ninjaAuto)ninjaWord(S,'Erst die Kuh drehen!','#cfd8e0')}
    else if(e==='short'){tone(200,.06,'square',.04);if(!ninjaAuto)ninjaWord(S,'Zu kurz!','#ff7a6a')}
    else if(e==='pzlow'){if(!ninjaAuto)ninjaWord(S,'Zu wenig gedreht','#cfd8e0')}
    else if(e==='pzhigh'){if(!ninjaAuto)ninjaWord(S,'Zu weit gedreht','#cfd8e0')}
    else if(e==='pzspin'){tone(520,.05,'triangle',.04)}
    else if(e==='drop'){if(!ninjaAuto)ninjaWord(S,'Kraft weg!','#ff7a6a')}
    else if(e==='weak')buzz(25+Math.round((1-S.st)*40))
    else if(e==='fall'){sfx.bad();buzz(20);ninjaPuff(S.x,-1,'#7fd3ff',16,5);if(ninjaKind==='tour'&&!ninjaAuto&&ninjaLife(S,'Sturz'))return;if(!ninjaAuto)toast(S.why==='beam'?'Balance verloren. Nochmal ab dem Hindernis.':(ninjaStil()!=='klassisch'&&ninjaKulisseFuer(ninjaKind)==='halle'?'Plumps':'Platsch')+'! Nochmal ab dem letzten Hindernis.',1500)}
    else if(e==='slip'){sfx.bad();if(ninjaKind==='tour'&&!ninjaAuto&&ninjaLife(S,'Sturz'))return;if(!ninjaAuto)toast(S.mode==='chim'?'Abgerutscht! Kraft weg oder zu lange losgelassen. Von unten nochmal.':'Zu wenig Tempo oder zu spät gegriffen. Nochmal Anlauf nehmen.',1700)}
    else if(e==='hold'){tone(660,.08,'square',.05);buzz(20);if(!ninjaAuto)ninjaWord(S,'Abgefangen!','#7dffb0')}
    else if(e==='early'){if(!ninjaAuto)ninjaWord(S,'Zu früh','#ff7a6a')}
    else if(e==='wobble'){tone(150,.12,'sawtooth',.04);if(!ninjaAuto)ninjaWord(S,'Vorsicht, die Stange rutscht!','#ff7a6a')}
    else if(e==='flung'){sfx.bad();if(!ninjaAuto)ninjaWord(S,'Abgeworfen! Schneller kreisen','#ff7a6a')}
    else if(e==='spinslip'){sfx.bad();if(!ninjaAuto)ninjaWord(S,'Zu schnell gekreist!','#ff7a6a')}
    else if(e==='spinlate'){if(!ninjaAuto)ninjaWord(S,'Zu spät!','#ff7a6a')}
    else if(e==='klack'){tone(320,.05,'square',.06);setTimeout(()=>tone(180,.08,'square',.06),60);buzz(20)}
    else if(e==='thud'){tone(90,.16,'square',.07);buzz(25)}
    else if(e==='slipbar'){sfx.bad();if(!ninjaAuto)toast('Zu wild geschaukelt, die Stange ist von der Auflage gerutscht.',1700)}
    else if(e==='plug'){tone(820,.05,'square',.05);buzz(10);if(!ninjaAuto)ninjaWord(S,'Umgesteckt','#ffc857')}
    else if(e==='far'){if(!ninjaAuto)ninjaWord(S,'Zu weit, erst nachgreifen','#ff7a6a')}
    else if(e==='slipqs'){sfx.bad();if(!ninjaAuto)toast('Zu früh gesprungen: erst umdrehen lassen oder sofort weiterspringen.',1700)}
    else if(e==='short'){if(!ninjaAuto)toast('Nicht hoch genug geklettert, die Stange wirft dich ins Wasser.',1700)}
    else if(e==='lgdrop'){tone(120,.12,'sawtooth',.06);buzz(18)}
    else if(e==='plank'){tone(180,.08,'sine',.04)}
    else if(e==='sling'){tone(420,.15,'sawtooth',.05);buzz(15)}
    else if(e==='shove'){tone(140,.06,'square',.05);buzz(10)}
    else if(e==='push'){tone(220,.2,'sawtooth',.06);buzz(25);if(!ninjaAuto)ninjaWord(S,'Weggestemmt!','#ffc857')}
    else if(e==='blocked'){if(!ninjaAuto)ninjaWord(S,'Klotz im Weg! Nach oben wischen','#ff7a6a')}
    else if(e==='wall')tone(300,.08,'triangle',.05)
    else if(e==='top'){tone(660,.1,'triangle',.06);ninjaHint('top')}
    else if(e==='zone'){if(S.zi>ninjaPrevZi&&ninjaPrevZi>=0){ninjaMastered(ninjaPrevType);ninjaDoneKind(ninjaPrevType)}ninjaPrevZi=S.zi;ninjaPrevType=S.zone;ninjaHint(S.zone)}
    else if(e==='pick'){tone(440,.12,'triangle',.06);ninjaHint('pick')}
    else if(e==='chose'){tone(880,.08,'triangle',.06);ninjaMastered('pick');ninjaPrevType=S.wallType==='mega'?'mega':S.zone;ninjaHint(ninjaPrevType)}
    else if(e==='kick'){tone(520+S.kq*500,.1,'triangle',.06);ninjaWord(S,S.kq>=.75?'Perfekter Absprung!':S.kq>=.35?'Absprung!':'Absprung daneben','#ffc857')}
    else if(e==='early'){if(!ninjaAuto)ninjaWord(S,'Zu früh gegriffen!','#ff7a6a')}
    else if(e==='retry'){sfx.bad();if(!ninjaAuto)toast(S.wtLeft===1?'Nicht geschafft. Letzter Versuch!':'Nicht geschafft. Versuch '+(4-S.wtLeft)+' von 3.',1600)}
    else if(e==='megafail'){sfx.bad();if(!ninjaAuto)toast('Mega-Wand nicht geschafft. Noch ein Versuch an der normalen Wand.',2000)}
    else if(e==='mega'){tone(523,.1,'square',.07);tone(784,.1,'square',.07,.1);tone(1047,.3,'square',.07,.2);buzz(30);ninjaWord(S,'MEGA!','#ff7a2a');celebrate(['#ff7a2a','#ffc857','#ffffff'],3,0)}
    else if(e==='bonus'){if(!ninjaAuto)toast('Mega-Bonus: '+NINJA.MEGA_BONUS+' Sekunden weniger!',1800)}
    else if(e==='fumble'){if(!ninjaAuto)ninjaWord(S,'Daneben!','#ff7a6a')}
    else if(e==='tangle'){sfx.bad();if(!ninjaAuto)ninjaWord(S,'Verheddert!','#ff7a6a')}
    else if(e==='zug')tone(500+(S.mode==='crope'||S.mode==='chim'?S.ch*40:S.ns*20),.05,'triangle',.04)
    else if(e==='bump'){tone(160,.15,'square',.06);if(!ninjaAuto)ninjaWord(S,'Zu spät losgelassen!','#ff7a6a')}
    else if(e==='deck'){tone(660,.1,'triangle',.06)}
    else if(e==='rest'){tone(440,.12,'triangle',.05);tone(330,.18,'triangle',.05,.1)}
    else if(e==='go'||e==='resume'){tone(660,.06,'square',.04)}
    else if(e==='formlow'){if(!ninjaAuto)toast('Deine Form lässt nach. Verschnaufe vor dem nächsten Hindernis.',2200)}
    else if(e==='formcrit'){if(!ninjaAuto){toast('Kaum noch Form! Alles wird schwer.',2200);buzz(40)}}
    else if(ninjaKanteEvent(S,e)){}
    else if(e==='saved'){ninjaStat(st=>st.saved++);tone(523,.1,'triangle',.06);tone(784,.1,'triangle',.06,.08);tone(1047,.2,'triangle',.06,.16);buzz(15);ninjaWord(S,'Gerettet!','#7dffb0')}
    else if(e==='buzz')ninjaFinish(S)}
  S.ev.length=0}
/* Bestzeiten: Training und Parcours des Tages getrennt, beim Zufall und im Hindernistraining zählt nur der Lauf */
function ninjaBestKey(){return ninjaKind==='train'?'btrain':ninjaKind==='day'?'bday':ninjaKind==='own'?'bown':null}
function ninjaBest(){const k=ninjaBestKey();if(!k)return 0;const v=ninjaSave.get(k,0);if(k==='bday')return v&&v.date===today()?v.t:0;if(k==='bown')return v&&ninjaC&&v.id===ninjaC.id?v.t:0;return v}
const ninjaGoalY=S=>S.C.goalWall?ninjaWallH(S):S.C.goal.y;
function ninjaToHome(){closeSheet();ninjaStop();show('home');refreshHome()}
function ninjaFinish(S){ninjaEnd=performance.now();S.fin={m:ninjaPickMove(),t0:performance.now()/1000,x:S.x,hit:false};if(ninjaKind==='prac'&&!ninjaAuto){S.fin.quick=true;S.fin.t0-=Math.max(0,S.fin.m.hit-.12)}$('#ninjaHint').textContent='';if(ninjaAuto)return;ninjaMastered(ninjaPrevType);ninjaMastered('top');ninjaDoneKind(ninjaPrevType);
  if(ninjaKind==='tour'){S.fin.after=()=>ninjaTourNext(S);return}
  if(S.megaWin)ninjaSave.set('megas',ninjaSave.get('megas',0)+1);
  const m=ninjaMedal(S.t,S.falls,ninjaRef(S.C)),old=ninjaBest(),k=ninjaBestKey(),rec=!old||S.t<old;
  if(k&&rec)ninjaSave.set(k,k==='bday'?{date:today(),t:S.t}:k==='bown'?{id:S.C.id,t:S.t}:S.t);ninjaGhostSave(S);ninjaSave.set('medal',Math.max(ninjaSave.get('medal',0),m));
  ninjaRunStats(S,m);const cl=ninjaClaim(S.C.id),earn=ninjaEarn({kind:ninjaKind==='own'?'prac':ninjaKind,medal:m,flows:S.perfect,nails:S.nails,mega:S.megaWin,record:!!(k&&old&&S.t<old),firstToday:ninjaKind==='day'&&!old},cl);
  S.fin.after=()=>{if(!ninjaS||ninjaS!==S)return;ninjaClaimSet(S.C.id,cl);const pay=ninjaPay(earn)||(ninjaKind==='prac'||ninjaKind==='own'?'':'<p id="ninjaNoPay" style="text-align:center;opacity:.75">Hier hast du schon alles abgeräumt. Münzen gibt es nur noch für eine bessere Medaille oder mehr Flow als bisher.</p>');const sh=openSheet(`<div class="sh-head"><h2>Geschafft!</h2></div><p style="text-align:center;margin:0;opacity:.8">${S.C.name} · ${NINJA.DIFF[S.diff].name}</p><p style="text-align:center;font:700 34px var(--display);color:var(--amber);margin:6px 0">${ninjaT(S.t)} s</p>
    <p style="text-align:center">${['Parcours bezwungen.','Bronze! Schneller geht immer.','Silber! Stark gelaufen.','Gold! Fehlerfrei und pfeilschnell.'][m]} ${S.falls?S.falls+(S.falls===1?' Sturz':' Stürze'):'Kein Sturz'}${S.perfect?', '+S.perfect+'× Flow':''}${S.nails?', '+S.nails+'× perfekt gesprungen':''}.${S.megaWin?' Mega-Wand bezwungen, '+NINJA.MEGA_BONUS+' Sekunden Bonus!':''}${k?(rec?' Neue Bestzeit!':' Bestzeit: '+ninjaT(old)+' s.'):''}${ninjaKind==='own'&&S.limit?' Noch '+ninjaT(Math.max(0,S.limit-S.t))+' Sekunden übrig.':''}</p>${pay}
    <div class="btns"><button class="ghost" id="ninjaHome">Startseite</button>${ninjaKind==='rnd'?'<button class="ghost" id="ninjaNext">Neuer Parcours</button>':''}${ninjaKind==='prac'?'<button class="ghost" id="ninjaNext">Anderes Hindernis</button>':''}${ninjaKind==='own'?'<button class="ghost" id="ninjaNext">Parcours ändern</button>':''}<button class="primary" id="ninjaAgain">Nochmal</button></div>`,true);
    sh.querySelector('#ninjaAgain').onclick=()=>{closeSheet();ninjaStart(ninjaKind,false,ninjaKind!=='prac')};sh.querySelector('#ninjaHome').onclick=ninjaToHome;
    const nx=sh.querySelector('#ninjaNext');if(nx)nx.onclick=()=>{if(ninjaKind==='prac'){ninjaToHome();ninjaTrainSheet()}else if(ninjaKind==='own'){ninjaToHome();ninjaOwnSheet()}else{closeSheet();ninjaStart('rnd',false,false)}}}}
/* ---------- Turnier: sechs Runden am Stück, ein Sturz oder zu viel Zeit beendet den Lauf ---------- */
/* Was je Parcours schon bezahlt wurde, damit sich nichts mehrfach abstauben lässt. Die ältesten Einträge fallen nach 80 Parcours weg. */
function ninjaClaim(id){return Object.assign({},ninjaSave.get('claim',{})[id]||{})}
function ninjaClaimSet(id,cl){const all=ninjaSave.get('claim',{});delete all[id];all[id]=cl;const ks=Object.keys(all);for(const k of ks.slice(0,Math.max(0,ks.length-80)))delete all[k];ninjaSave.set('claim',all)}
/* Turnierstand der laufenden Woche: best = weiteste Runde, paid = bis zu welcher Runde die Rundenprämie schon bezahlt ist, won = Staffel des letzten Siegs */
function ninjaTourSave(){const now=ninjaSeason(today()),ts=ninjaSave.get('tour',{season:now,best:-1,wins:0});if(ninjaTourRoll(ts,now))ninjaSave.set('tour',ts);return ts}
/* Turnier starten, more: nach einem Sieg ein neues in derselben Woche */
function ninjaTourStart(more){const ts=ninjaTourSave();if(more&&ninjaTourMore(ts))ninjaSave.set('tour',ts);ninjaTour={season:ts.season,stage:0,lives:3,times:[]};ninjaStart('tour')}
function ninjaTourList(cur){return`<ol id="ninjaTourList">${NINJA_TOUR.map((st,i)=>`<li class="${i<cur?'ok':i===cur?'cur':''}">${st.name}</li>`).join('')}</ol>`}
/* Ein Leben weg. Liefert true, wenn das Turnier damit vorbei ist. */
function ninjaLife(S,why){ninjaTour.lives--;if(ninjaTour.lives<=0){ninjaOut(S,why);return true}toast((why==='Zeit'?'Zeit abgelaufen. ':'')+'Noch '+ninjaTour.lives+(ninjaTour.lives===1?' Leben ':' Leben ')+ninjaHearts(),1800);return false}
function ninjaOut(S,why){if(ninjaOver)return;ninjaOver=true;S.done=true;const st=NINJA_TOUR[ninjaTour.stage],ts=ninjaTourSave(),xp=ninjaXpGive(ninjaXpOut(Math.max(0,S.zi)));
  if(ninjaTour.stage-1>ts.best){ts.best=ninjaTour.stage-1;ninjaSave.set('tour',ts)}
  setTimeout(()=>{if(ninjaS!==S)return;const sh=openSheet(`<div class="sh-head"><h2>Ausgeschieden</h2></div><p style="text-align:center">Keine Leben mehr im ${st.name}. ${why==='Zeit'?'Zuletzt ist die Zeit abgelaufen.':'Zuletzt ging es ins Wasser.'} Mit drei Leben geht es wieder von der Vorrunde bis zum Drachenturm.</p>${xp?`<p style="text-align:center;color:#7dffb0;font-weight:600">+${xp} Erfahrung für geschaffte Hindernisse</p>`:''}
    ${ninjaTourList(ninjaTour.stage)}<div class="btns"><button class="ghost" id="ninjaHome">Startseite</button><button class="primary" id="ninjaAgain">Von vorn</button></div>`,true);
    sh.querySelector('#ninjaAgain').onclick=()=>{closeSheet();ninjaTour.stage=0;ninjaTour.lives=3;ninjaTour.times=[];ninjaTour.form=null;ninjaStart('tour')};sh.querySelector('#ninjaHome').onclick=ninjaToHome},900)}
function ninjaTourNext(S){const i=ninjaTour.stage,last=i===NINJA_TOUR.length-1,ts=ninjaTourSave(),paid=ts.paid||0,reach=!last&&i+1>paid?i+1:0,hunt=ts.won===ts.season,rec=ts.rec&&ts.rec.season===ts.season?ts.rec:null;
  (ninjaTour.times=ninjaTour.times||[])[i]=S.t;ninjaTourStats(S,i,last);
  const xpFirst=!(ts.xpGot&&ts.xpGot[i]);ts.xpGot=ts.xpGot||[];ts.xpGot[i]=1;const xp=ninjaXpGive(ninjaXpRound(i,S.perfect,xpFirst)),f0=S.fm!==undefined?S.fm/S.fmx:null;if(f0!==null)ninjaTour.form=Math.min(S.fmx,S.fm+ninjaRoundRegen(S.sk));
  const xpLine=`<p style="text-align:center;margin:4px 0;color:#7dffb0;font-weight:600">+${xp} Erfahrung${xpFirst?'':' (Wiederholung)'} · ${ninjaXpFree()?'<b>Fähigkeit verbessern möglich!</b>':'nächste Fähigkeit ab '+ninjaXpNext()+' Erfahrung'}</p>`,formLine=f0===null||last?'':`<p style="text-align:center;margin:4px 0">Form ${Math.round(f0*100)} %, nach der Pause bis zur nächsten Runde ${Math.round(ninjaTour.form/S.fmx*100)} %.</p>`;
  const cl=ninjaClaim(S.C.id),list=ninjaEarn({kind:'tour',flows:S.perfect,nails:S.nails,mega:S.megaWin,reached:reach,win:last&&!hunt},cl);ninjaClaimSet(S.C.id,cl);if(reach)ts.paid=reach;
  /* Rekordjagd: Gesamtzeit aller sechs Runden. Ein neuer Rekord in einer schon gewonnenen Staffel bringt bis zu dreimal einen Bonus, wenn er mindestens eine Sekunde schneller ist. */
  let total=0,newRec=false;if(last){total=ninjaTour.times.reduce((a,b)=>a+(b||0),0);if(!rec||total<rec.t){if(hunt&&rec&&total<=rec.t-1&&(ts.rekN||0)<3){ts.rekN=(ts.rekN||0)+1;list.push(['Neuer Turnierrekord',NINJA_PAY.rek]);ninjaStat(st=>st.rek++)}
    newRec=true;ts.rec={season:ts.season,t:total,times:ninjaTour.times.slice()}}}
  const pay=ninjaPay(list),cmp=rec&&rec.times[i]?`<p style="text-align:center;margin:0">Rekordlauf in dieser Runde: ${ninjaT(rec.times[i])} s ·${ninjaRecDiff(S.t,rec.times[i])}</p>`:'';
  if(last){if(ts.won!==ts.season){ts.wins++;ts.won=ts.season}ts.best=i;setTimeout(()=>celebrate(['#ffc857','#ff2a4a','#58e6ff','#ffffff'],8,0),600)}else if(i>ts.best)ts.best=i;ninjaSave.set('tour',ts);
  setTimeout(()=>{if(ninjaS!==S)return;const sh=openSheet(last?`<div class="sh-head"><h2>Ninja Gewinner!</h2></div><p style="text-align:center;font:700 22px var(--display);color:var(--amber)">${hunt?'Rekordjagd geschafft!':'Du hast den Drachenturm bezwungen.'}</p><p style="text-align:center">Alle sechs Runden in ${ninjaT(total)} s.${rec?' Dein Rekord vorher: '+ninjaT(rec.t)+' s'+ninjaRecDiff(total,rec.t)+'.':''}${newRec&&rec?' Neuer Rekord!':''} Du kannst gleich ein neues Turnier mit neuen Parcours starten oder in diesem auf Rekordjagd gehen.</p>${pay}${xpLine}<h3 style="margin:10px 0 4px">Bestenliste der Staffel</h3>${ninjaBoardHtml(ts.season,ts.rec.t)}
      <div class="btns"><button class="ghost" id="ninjaHome">Startseite</button><button class="ghost" id="ninjaAgain">Rekordjagd</button><button class="primary" id="ninjaMore">Neues Turnier</button></div>`
     :`<div class="sh-head"><h2>${NINJA_TOUR[i].name} geschafft!</h2></div><p style="text-align:center;font:700 30px var(--display);color:var(--amber);margin:4px 0">${ninjaT(S.t)} s</p><p style="text-align:center">${S.limit?'Noch '+ninjaT(S.limit-S.t)+' Sekunden übrig. ':''}Leben ${ninjaHearts()}. Weiter geht es mit: ${NINJA_TOUR[i+1].name}.</p>${formLine}${cmp}${pay}${xpLine}${ninjaTourList(i+1)}
      <div class="btns"><button class="ghost" id="ninjaHome">Aufhören</button><button class="primary" id="ninjaAgain">Weiter</button></div>`,true);
    sh.querySelector('#ninjaAgain').onclick=()=>{closeSheet();if(last){ninjaTourStart();return}ninjaTour.stage++;ninjaStart('tour')};if(last)sh.querySelector('#ninjaMore').onclick=()=>{closeSheet();ninjaTourStart(true)};
    sh.querySelector('#ninjaHome').onclick=ninjaToHome;if(!last)ninjaTourPre(ninjaTour.season,i+1)},200)}
/* Turnierblatt: Kurzbeschreibung, Runden und Knöpfe passen ohne Scrollen auf ein Handy. Regeln und Bestenliste klappen auf. */
function ninjaTourSheet() {
  const ts = ninjaTourSave(), won = ts.won === ts.season, rec = won && ts.rec && ts.rec.season === ts.season ? ts.rec : null
  const stand = [ninjaTourLabel(ts), 'Stufe ' + NINJA.DIFF[ninjaDiff()].name]
  if (!won && ts.best >= 0) stand.push('bisher bis ' + NINJA_TOUR[ts.best].name)
  if (ts.wins) stand.push(ts.wins + (ts.wins === 1 ? ' Sieg' : ' Siege'))
  const s = openSheet(`<div class="sh-head"><h2>Turnier</h2><div id="ninjaTourTop"><button class="ib" id="ninjaTourHelpBtn" aria-label="Regeln anzeigen" aria-expanded="false" aria-controls="ninjaTourHelp">?</button><button class="ib" data-x aria-label="Schließen">${I.x}</button></div></div>
  <p id="ninjaTourInfo">${stand.join(' · ')}</p>
  <p>${won ? 'Gewonnen! Starte ein neues Turnier oder jage deinen Rekord.' : 'Sechs Runden am Stück, drei Leben. Jeder Sturz kostet eins.'}</p>
  <div id="ninjaTourHelp" hidden>
    <h3>Leben und Zeit</h3><p>Vorrunde und Halbfinale haben kein Zeitlimit. Ab Stage 1 kostet auch eine abgelaufene Uhr ein Leben. In Stage 3 geht es an manchen Stellen ohne Plattform direkt weiter. Einmal pro Runde kannst du dich in Zeitlupe retten: Wische schnell die drei angezeigten Richtungen. Hängst du an einer Kante, wische die Pfeile nach, dann ziehst du dich hoch. Das kostet kein Leben.</p>
    <h3>Form</h3><p>Hangeln und Klettern zehren an deiner Form. Unter der Hälfte geht dir schneller die Kraft aus. Vor jedem Hindernis verschnaufst du, bis du tippst, die Uhr läuft aber weiter. Zwischen den Runden erholst du dich nur ein Stück.</p>
    <h3>Belohnung</h3><p>Jede Runde bringt Erfahrung für deine Fähigkeiten. Erreichst du eine Runde in einem Turnier zum ersten Mal, gibt es Münzen: ${NINJA_TOUR.slice(1).map((st, k) => st.name + ' ' + NINJA_PAY.tour[k + 1]).join(', ')}, für den Sieg ${NINJA_PAY.win}.</p>
    <h3>Neue Turniere</h3><p>Jeden Montag kommen neue Parcours. Nach einem Sieg kannst du sofort ein Zusatzturnier starten oder auf Rekordjagd gehen: Dann zählt die Gesamtzeit aller sechs Runden, und ein neuer Rekord bringt ${NINJA_PAY.rek} Münzen, bis zu dreimal pro Turnier.</p>
  </div>
  ${ninjaTourList(0)}
  ${rec ? `<button class="ghost" id="ninjaTourRec" aria-expanded="false" aria-controls="ninjaTourBoard"><span>Dein Rekord</span><b>${ninjaT(rec.t)} s</b></button><div id="ninjaTourBoard" hidden></div>` : ''}
  <div class="btns"><button class="ghost" id="ninjaTourSk">Fähigkeiten</button>${won ? '<button class="ghost" id="ninjaTourGo">Rekordjagd</button><button class="primary" id="ninjaTourMore">Neues Turnier</button>' : '<button class="primary" id="ninjaTourGo">Starten</button>'}</div>`)
  const klapp = (knopf, feld) => { const b = s.querySelector(knopf), f = s.querySelector(feld); if (b) b.onclick = () => { f.hidden = !f.hidden; b.setAttribute('aria-expanded', !f.hidden); if (!f.hidden && feld === '#ninjaTourBoard' && !f.innerHTML) f.innerHTML = ninjaBoardHtml(ts.season, rec.t); sfx.tick() } }
  klapp('#ninjaTourHelpBtn', '#ninjaTourHelp'); klapp('#ninjaTourRec', '#ninjaTourBoard')
  s.querySelector('#ninjaTourSk').onclick = () => { closeSheet(); setTimeout(ninjaSkillSheet, 60) }
  s.querySelector('#ninjaTourGo').onclick = () => { closeSheet(); ninjaTourStart() }
  const more = s.querySelector('#ninjaTourMore'); if (more) more.onclick = () => { closeSheet(); ninjaTourStart(true) }
}
/* Karten für die Wahl bei Split Decision und Mega-Wand */
const ninjaM=h=>h.toFixed(2).replace('.',',')+' m';
function ninjaPickShow(S){const el=$('#ninjaPick'),on=S.mode==='pick'&&!ninjaAuto&&!ninjaRes.on;if(el.hidden===!on)return;el.hidden=!on;if(!on)return;const z=S.C.zones[S.zi],[a,b]=el.querySelectorAll('button');
  if(z.type==='wall'){a.children[0].textContent='↑ Mega-Wand';a.children[1].textContent=ninjaM(S.C.wall.mega)+' · 1 Versuch, danach 1 an der normalen Wand · Bonus '+NINJA.MEGA_BONUS+' Sekunden';
    b.children[0].textContent='↓ '+(S.C.wall.h>4.8?'Die hohe Wand':'Die Wand');b.children[1].textContent=ninjaM(S.C.wall.h)+' · 3 Versuche'}
  else{a.children[0].textContent='↑ '+NINJA_KINDS[z.opts[0]];a.children[1].textContent='Hangeln';b.children[0].textContent='↓ '+NINJA_KINDS[z.opts[1]];b.children[1].textContent=['beam','roll'].includes(z.opts[1])?'Balance':'Springen'}}
/* ---------- Rettung: Zeitlupe und drei Wischbewegungen, einmal pro Parcours ---------- */
const NINJA_DIRS={l:'←',r:'→',u:'↑',d:'↓'};
function ninjaSaveStart(S,now){const ks=Object.keys(NINJA_DIRS),seq=[];while(seq.length<3){const k=ks[Math.floor(Math.random()*4)];if(k!==seq[seq.length-1])seq.push(k)}
  ninjaRes={used:true,on:true,seq,i:0,t0:now,win:S.D.save*1000,plan:ninjaRescuePlan(S)};ninjaPtr={down:false,ix:0,sx:0};ninjaKey={hold:false,l:false,r:false,lT:0,rT:0};
  $('#ninjaArrows').innerHTML=seq.map(k=>`<span>${NINJA_DIRS[k]}</span>`).join('');$('#ninjaSave').hidden=false;ninjaSaveShow();tone(220,.4,'sine',.07);tone(165,.5,'sine',.06,.15);buzz(30)}
function ninjaSaveShow(){[...$('#ninjaArrows').children].forEach((e,i)=>{e.className=i<ninjaRes.i?'ok':i===ninjaRes.i?'now':''})}
function ninjaSaveEnd(ok){ninjaRes.on=false;setTimeout(()=>{if(!ninjaRes.on)$('#ninjaSave').hidden=true},ok?250:450)}
function ninjaSaveTick(S,now,fell){if(!ninjaRes.on)return;const left=1-(now-ninjaRes.t0)/ninjaRes.win;$('#ninjaSaveBar').style.transform=`scaleX(${Math.max(0,left)})`;
  if(fell||left<=0){[...$('#ninjaArrows').children].forEach((e,i)=>{if(i>=ninjaRes.i)e.className='bad'});sfx.bad();ninjaSaveEnd(false);if(!fell)ninjaRescueFail(S)}}
function ninjaSwipe(k){if(!ninjaRes.on||!ninjaS)return;const want=ninjaRes.seq[ninjaRes.i];
  if(k!==want){const e=$('#ninjaArrows').children[ninjaRes.i];if(e)e.className='bad';sfx.bad();ninjaSaveEnd(false);ninjaRescueFail(ninjaS);return}
  ninjaRes.i++;tone(600+ninjaRes.i*200,.08,'triangle',.06);ninjaSaveShow();if(ninjaRes.i>=3){ninjaRescue(ninjaS,ninjaRes.plan);ninjaSaveEnd(true)}}
/* Nach der Rettung wartet das Spiel: wo man sich festhalten muss, auf den aufgelegten Finger, sonst auf einen Tipp */
function ninjaGoShow(S){const el=$('#ninjaGo'),on=!!S.resume&&!ninjaAuto&&!ninjaRes.on;if(el.hidden===!on&&el.dataset.k===(on?S.resume+S.mode:''))return;el.hidden=!on;el.dataset.k=on?S.resume+S.mode:'';if(!on)return;
  const hold=S.resume==='hold',bal=S.mode==='log'||(S.mode==='run'&&S.onBeam);
  el.querySelector('b').textContent=hold?'Festhalten!':'Bereit?';
  el.querySelector('small').textContent=hold?(ninjaDesk?(bal?'Halte die Leertaste oder eine Pfeiltaste gedrückt. Dann geht es weiter.':'Halte die Leertaste oder die Maustaste gedrückt, sonst lässt du gleich wieder los.')
    :(bal?'Leg den Finger auf den Bildschirm. Dann geht es weiter, zieh dagegen, wenn du kippst.':'Leg den Finger auf den Bildschirm und lass ihn liegen, sonst lässt du gleich wieder los.'))
    :(ninjaDesk?'Drück die Leertaste, dann geht es weiter.':'Tippe auf den Bildschirm, dann geht es weiter.');el.classList.toggle('hold',hold)}
/* Zeitlimit im Turnier: kostet ein Leben, die Runde beginnt neu */
function ninjaTimeUp(S){if(ninjaKind==='own'){ninjaOwnTimeUp(S);return}if(ninjaOver)return;if(ninjaLife(S,'Zeit'))return;ninjaOver=true;S.done=true;setTimeout(()=>{if(ninjaS===S)ninjaStart('tour',false,true)},1600)}
/* ---------- Training: ein Hindernis üben oder den Trainingsparcours laufen ---------- */
/* Hindernisse im Training nach Art gruppiert, mit Farbe und Schnellfilter, innerhalb der Gruppe alphabetisch */
const NINJA_CATS=[{id:'bal',name:'Sprung & Balance',col:'#7dffb0',ks:['beam','chaos','domino','log','planks','qsteps','rlog','roll','stairs','steps','tpole','tramp','whirl']},
  {id:'swing',name:'Schwingen',col:'#58e6ff',ks:['bag','bars','curve','kork','pizza','rings','rjagd','rodeo','rope','saber','sling','stamp','surf','trapeze','wheels']},
  {id:'hang',name:'Hangeln & Kraft',col:'#ffc857',ks:['drip','drums','flybar','glasses','hlab','ladx','ledges','lgrip','maze','mikado','monkey','window']},
  {id:'spec',name:'Spezial & Finale',col:'#ff7a6a',ks:['burg','combo','kamin','ladder','ropeend','rtower','split','tower','wall']}];
function ninjaTrainSheet(){const f0=ninjaSave.get('pracF','all'),seen=ninjaSave.get('seen',{}),rep=ninjaSave.get('rep',{});
  const s=openSheet(`<div class="sh-head"><h2>Training</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div><p>Wähle ein Hindernis zum Üben. Danach geht es direkt zum Buzzer. Bei Hindernissen mit mehreren Teilen wählst du, wie viele hintereinander kommen. Unter Eigener Parcours baust du dir einen ganzen Parcours nach deinen Regeln.</p>
  <div id="ninjaPracF"><button data-f="all">Alle</button>${NINJA_CATS.map(g=>`<button data-f="${g.id}" style="--c:${g.col}">${g.name}</button>`).join('')}</div>
  <div id="ninjaPrac">${NINJA_CATS.map(g=>`<div class="ninjaPG" data-c="${g.id}" style="--c:${g.col}"><h3>${g.name}</h3><div class="ninjaPGrid">${g.ks.slice().sort((a,b)=>NINJA_KINDS[a].localeCompare(NINJA_KINDS[b],'de')).map(k=>`<button class="ghost" data-k="${k}">${NINJA_KINDS[k]}${NINJA_REP[k]&&rep[k]?` <small>×${rep[k]}</small>`:''}</button>`).join('')}</div></div>`).join('')}</div>
  <div class="btns"><button class="ghost" id="ninjaOwnBtn">Eigener Parcours</button><button class="primary" id="ninjaCourse">Trainingsparcours</button></div>`);
  const filt=f=>{s.querySelectorAll('#ninjaPracF [data-f]').forEach(b=>b.classList.toggle('on',b.dataset.f===f));s.querySelectorAll('#ninjaPrac .ninjaPG').forEach(g=>g.hidden=f!=='all'&&g.dataset.c!==f);ninjaSave.set('pracF',f)};
  filt(NINJA_CATS.some(g=>g.id===f0)?f0:'all');s.querySelector('#ninjaPracF').onclick=e=>{const b=e.target.closest('[data-f]');if(b)filt(b.dataset.f)};
  s.querySelector('#ninjaPrac').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k;if(NINJA_REP[k]){ninjaRepSheet(k);return}closeSheet();ninjaPracK=k;ninjaPracN=0;ninjaStart('prac')};s.querySelector('#ninjaCourse').onclick=()=>{closeSheet();ninjaStart('train')};s.querySelector('#ninjaOwnBtn').onclick=()=>ninjaOwnSheet()}
/* Training mit Anzahl: wie viele Kühe, Pizzastücke, Haken usw. hintereinander. 0 heißt wie im Wettkampf (zufällig, üblich). Die Wahl bleibt je Hindernis gespeichert. */
let ninjaPracN=0;
function ninjaRepSheet(k){const R=NINJA_REP[k],all=ninjaSave.get('rep',{}),xl=ninjaRepOf(ninjaHarder(ninjaParts(k,mulberry32(7)),mulberry32(8)))-ninjaRepOf(ninjaParts(k,mulberry32(7)));let n=all[k]||0;
  const s=openSheet(`<div class="sh-head"><h2>${NINJA_KINDS[k]}</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div><p>Wie viele ${R[1]} hintereinander? Im Wettkampf sind es meist ${R[4]}${xl>0?`, in der XL-Fassung ${xl===1?'eine':xl} mehr`:''}.</p>
  <div id="ninjaRep"><button class="ghost" data-d="-1" aria-label="weniger">−</button><b></b><button class="ghost" data-d="1" aria-label="mehr">+</button></div>
  <div class="btns"><button class="ghost" id="ninjaRepBack">Zurück</button><button class="primary" id="ninjaRepGo">Spielen</button></div>`);
  const show=()=>{s.querySelector('#ninjaRep b').textContent=n?n+' '+(n===1?R[0]:R[1]):'wie im Wettkampf';s.querySelector('[data-d="-1"]').disabled=!n;s.querySelector('[data-d="1"]').disabled=n>=R[3]};show();
  s.querySelector('#ninjaRep').onclick=e=>{const b=e.target.closest('[data-d]');if(!b)return;const d=+b.dataset.d;n=d>0?(n?Math.min(R[3],n+1):R[2]):(n>R[2]?n-1:0);sfx.tick();show()};
  s.querySelector('#ninjaRepBack').onclick=()=>ninjaTrainSheet();
  s.querySelector('#ninjaRepGo').onclick=()=>{const a=ninjaSave.get('rep',{});a[k]=n;ninjaSave.set('rep',a);closeSheet();ninjaPracK=k;ninjaPracN=n;ninjaStart('prac')}}
function ninjaLoop(now){if(!ninjaS||!$('#ninja').classList.contains('on')){ninjaRaf=0;return}const S=ninjaS,dt=Math.min(.05,(now-ninjaLast)/1000);ninjaLast=now;
  if(!ninjaOver&&!ninjaWait){if(ninjaAuto){ninjaAcc+=dt;while(ninjaAcc>=NINJA.H){ninjaAcc-=NINJA.H;ninjaTick(S,ninjaBot(S))}}
    else if(ninjaRes.on){const f0=S.falls;ninjaStep(S,{down:false,tap:false,ix:0},dt*.05);if(ninjaRes.plan)ninjaRescueStep(S,ninjaRes.plan);ninjaSaveTick(S,now,S.falls>f0||S.ev.includes('slip'))}
    else{if(!ninjaRes.used&&ninjaDanger(S)){ninjaSaveStart(S,now);ninjaIn.tap=ninjaIn.up=ninjaIn.dn=false}else{ninjaRead();ninjaStep(S,ninjaIn,dt);if(S.ate){ninjaIn.tap=ninjaIn.up=ninjaIn.dn=false;ninjaIn.pzk=0;ninjaIn.wi=''}}}
    ninjaPickShow(S);ninjaGoShow(S)
    if(S.limit&&!S.done&&S.t>S.limit){S.ev.length=0;ninjaTimeUp(S)}ninjaEvents(S)}
  for(const p of ninjaFx){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(!p.smoke)p.vy-=6*dt;else p.vx*=.98}ninjaFx=ninjaFx.filter(p=>p.t<p.T);
  if(S.fin&&!S.fin.hit&&now/1000-S.fin.t0>=S.fin.m.hit){S.fin.hit=true;const neu=ninjaStil()!=='klassisch',q=S.fin.quick;if(neu)ninjaKnall.start(S,now/1000,q);else if(q)ninjaImpactMini(S);else ninjaImpact(S);if(S.fin.after)setTimeout(S.fin.after,neu?(q?800:3700):(q?450:2600))}ninjaBoomStep(dt);
  ninjaHud();const cv=$('#ninjaCv'),d=Math.min(ninjaStil()!=='klassisch'?[2,1.6,1.25,1][ninjaNB.stufe]:2,devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}
  const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);ninjaCam+=(S.x-3.4-ninjaCam)*Math.min(1,dt*6);ninjaCamY+=(Math.max(0,S.y-2.4)-ninjaCamY)*Math.min(1,dt*4);const sk=ninjaShake*.35;ninjaDraw(c,W,H,S,ninjaCam+(Math.random()-.5)*sk,now/1000,ninjaFx,true,ninjaCamY+(Math.random()-.5)*sk);
  if(ninjaAuto&&S.done&&now-ninjaEnd>5600){ninjaStop();show('home');return}ninjaRaf=requestAnimationFrame(ninjaLoop)}
/* Zeichnet Halle, Parcours und Figur. Wird auch für die Vorschau auf der Startseite benutzt. */
function ninjaDraw(c,W,H,S,cam,t,fx,full,camY){if(ninjaStil()!=='klassisch'){ninjaNeuBild(c,W,H,S,cam,t,fx,full,camY);return}const C=S.C,N=NINJA,u=Math.max(22,Math.min(46,W/11.5)),base=H*(full?.66:.74)+(camY||0)*u,X=x=>(x-cam)*u,Y=y=>base-y*u,vis=(a,b)=>X(b)>-60&&X(a)<W+60;
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0b1020');g.addColorStop(.6,'#1a1f3a');g.addColorStop(1,'#0a0e1a');c.fillStyle=g;c.fillRect(0,0,W,H);
  /* Scheinwerfer und Traverse */
  for(let k=Math.floor(cam/7)-1;k<cam/7+W/u/7+1;k++){const x=X(k*7+3.5),gr=c.createLinearGradient(x,Y(6.4),x,Y(-1));gr.addColorStop(0,'rgba(255,220,150,.22)');gr.addColorStop(1,'rgba(255,220,150,0)');c.fillStyle=gr;c.beginPath();c.moveTo(x-u*.2,Y(6.4));c.lineTo(x+u*.2,Y(6.4));c.lineTo(x+u*2.2,Y(-1));c.lineTo(x-u*2.2,Y(-1));c.fill();c.fillStyle='#ffe9b0';c.fillRect(x-u*.22,Y(6.55),u*.44,u*.16)}
  c.strokeStyle='#39406a';c.lineWidth=u*.07;c.beginPath();c.moveTo(0,Y(6.6));c.lineTo(W,Y(6.6));c.moveTo(0,Y(7));c.lineTo(W,Y(7));for(let k=Math.floor(cam)-1;k<cam+W/u+1;k++){c.moveTo(X(k),Y(6.6));c.lineTo(X(k+.5),Y(7));c.lineTo(X(k+1),Y(6.6))}c.stroke();
  c.fillStyle='rgba(255,255,255,.07)';for(let k=Math.floor(cam*.5)-2;k<cam*.5+W/u+2;k++)for(let r=0;r<3;r++){c.beginPath();c.arc((k+((r%2)*.5)-cam*.5)*u,Y(1.2+r*.55)-u*2.6,u*.16,0,7);c.fill()}
  const wy=Y(-.9);c.fillStyle='#0c3a5c';c.fillRect(0,wy,W,Math.max(0,H-wy));c.strokeStyle='rgba(140,220,255,.6)';c.lineWidth=2;c.beginPath();for(let x=0;x<=W;x+=8){const y=wy+Math.sin(x*.05+t*2)*2.5;x?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
  /* Fingerleisten-Bretter und Himmelsleiter liegen hinter der Figur */
  C.bars.forEach((b,k)=>{const al=ninjaVz(S,b);if(!al)return;c.globalAlpha=al;if(b.kind==='ledge'&&!b.path&&vis(b.x0-1,b.x1+1)){const shake=S.mode==='ledge'&&S.bar===k&&S.st<.3?Math.sin(t*60)*u*.03:0,x0=X(b.x0-.25)+shake,x1=X(b.x1+.25)+shake,y0=Y(b.y+.45),y1=Y(b.y-1.5);
      c.fillStyle='#39406a';c.fillRect((x0+x1)/2-u*.1,y1,u*.2,Math.max(0,wy-y1));c.fillStyle='#2a6fdb';c.beginPath();if(c.roundRect)c.roundRect(x0,y0,x1-x0,y1-y0,u*.5);else c.rect(x0,y0,x1-x0,y1-y0);c.fill();
      c.fillStyle='rgba(255,255,255,.12)';c.fillRect(x0+u*.25,y0+u*.25,x1-x0-u*.5,u*.08);c.fillStyle='#ffc857';c.fillRect(X(b.x0)+shake,Y(b.y)-u*.05,X(b.x1)-X(b.x0),u*.12)}
    if(b.kind==='ledge'&&b.path&&vis(b.x0-1,b.x1+1)){/* Hangel-Labyrinth: das Rohr mit Stufen */const ys=b.path.map(q=>q[1]),y0=Y(Math.max(...ys)+.45),y1=Y(Math.min(...ys)-1.5),x0=X(b.x0-.25),x1=X(b.x1+.25);
      c.fillStyle='#39406a';c.fillRect((x0+x1)/2-u*.1,y1,u*.2,Math.max(0,wy-y1));c.fillStyle='#2a6fdb';c.beginPath();if(c.roundRect)c.roundRect(x0,y0,x1-x0,y1-y0,u*.5);else c.rect(x0,y0,x1-x0,y1-y0);c.fill();
      c.strokeStyle='#ffc857';c.lineWidth=u*.12;c.lineJoin='round';c.beginPath();b.path.forEach((q,j)=>j?c.lineTo(X(q[0]),Y(q[1])):c.moveTo(X(q[0]),Y(q[1])));c.stroke();c.lineJoin='miter'}
    if(b.kind==='ladder'&&vis(b.x-1,b.x+1)){ninjaLadder(c,u,X,Y,S,b,k,wy)}c.globalAlpha=1});
  /* Plattformen */
  for(const p of C.plat){const x0=X(p.x0),x1=X(p.x1),y=Y(p.y),al=ninjaVz(S,p);if(!vis(p.x0,p.x1+.5)||!al)continue;c.globalAlpha=al;
    if(p.pole){/* Rutschstange vom Podest */const px=X(p.x1+.2);c.strokeStyle='#39406a';c.lineWidth=u*.08;c.beginPath();c.moveTo(x1-u*.05,Y(p.y+1.7));c.lineTo(px,Y(p.y+1.7));c.stroke();c.lineCap='round';c.strokeStyle='#8a94a4';c.lineWidth=u*.13;c.beginPath();c.moveTo(px,Y(p.y+1.7));c.lineTo(px,wy);c.stroke();c.strokeStyle='#e8eef2';c.lineWidth=u*.05;c.beginPath();c.moveTo(px-u*.02,Y(p.y+1.65));c.lineTo(px-u*.02,wy);c.stroke();c.lineCap='butt'}
    if(p.ramp){/* Schräge, auf die die Kippstange fällt */c.fillStyle='#2a6fdb';c.beginPath();c.moveTo(x0,y);c.lineTo(x0-u*1.1,wy);c.lineTo(x0,wy);c.fill();c.strokeStyle='#ffc857';c.lineWidth=u*.06;c.beginPath();c.moveTo(x0,y);c.lineTo(x0-u*1.1,wy);c.stroke()}
    if(p.qs){if(p.qs<0)ninjaQsWall(c,u,X,Y,p,wy)}
    else if(p.beam&&p.roll){c.fillStyle='#39406a';for(const s of[p.x0+.4,p.x1-.4])c.fillRect(X(s)-u*.08,y,u*.16,wy-y+6);const r=u*.3,cy=y+r*.2;c.fillStyle='#4ea8ff';c.fillRect(x0,cy-r,x1-x0,2*r);c.fillStyle='rgba(255,255,255,.35)';
      const off=(t*2.2*u)%(u*.8);c.save();c.beginPath();c.rect(x0,cy-r,x1-x0,2*r);c.clip();for(let sx=x0-u+off;sx<x1+u;sx+=u*.8){c.beginPath();c.moveTo(sx,cy-r);c.lineTo(sx+u*.25,cy-r);c.lineTo(sx-u*.05,cy+r);c.lineTo(sx-u*.3,cy+r);c.fill()}c.restore();c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x0,cy+r*.4,x1-x0,r*.6)}
    else if(p.plank){/* Planke an Ketten, die aktuelle wackelt mit */const a=S.plankP===p&&S.onBeam?S.lean*.12:Math.sin(t*1.7+p.plank)*.02,cx=(x0+x1)/2;c.strokeStyle='#8a94a4';c.lineWidth=u*.035;c.setLineDash([u*.08,u*.06]);
      for(const e of[x0+u*.15,x1-u*.15]){c.beginPath();c.moveTo(e,Y(N.TRUSS));c.lineTo(e,y);c.stroke()}c.setLineDash([]);c.save();c.translate(cx,y);c.rotate(a);c.fillStyle='#c98a4a';c.fillRect(x0-cx+u*.04,0,x1-x0-u*.08,u*.2);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x0-cx+u*.04,u*.14,x1-x0-u*.08,u*.06);c.restore()}
    else if(p.domino){/* Domino-Klotz: kippt nach vorn ins Wasser */const ya=ninjaSurf(S,p,p.x0),yb=ninjaSurf(S,p,p.x1);if(ya===null)continue;const ta=Y(ya),tb=Y(yb),sh=(1-ninjaTip(S,p))<1?u*ninjaTip(S,p)*.6:0;
      c.fillStyle='#e8eef2';c.beginPath();c.moveTo(x0+sh,ta);c.lineTo(x1+sh,tb);c.lineTo(x1,wy);c.lineTo(x0,wy);c.fill();c.fillStyle='#1c1f2e';for(const d of[.3,.7]){c.beginPath();c.arc(x0+(x1-x0)*d+sh*.5,(ta+tb)/2+u*.55,u*.1,0,7);c.fill()}c.fillStyle='#ff7a2a';c.beginPath();c.moveTo(x0+sh,ta);c.lineTo(x1+sh,tb);c.lineTo(x1+sh,tb+u*.1);c.lineTo(x0+sh,ta+u*.1);c.fill()}
    else if(p.beam){c.fillStyle='#39406a';for(let s=p.x0+.6;s<p.x1;s+=4)c.fillRect(X(s)-u*.08,y,u*.16,wy-y+6);c.fillStyle='#ffc857';c.fillRect(x0,y,x1-x0,u*.16);c.fillStyle='#b8781a';c.fillRect(x0,y+u*.16,x1-x0,u*.06)}
    else if(p.step){c.fillStyle='#39406a';c.fillRect((x0+x1)/2-u*.1,y,u*.2,wy-y+6);c.fillStyle='#e0403a';c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.lineTo(x1-u*.25,y+u*.45);c.lineTo(x0+u*.25,y+u*.45);c.fill();c.fillStyle='#fff6e6';c.fillRect(x0,y,x1-x0,u*.1)}
    else if(p.ball){const cx=(x0+x1)/2,r=u*.8,cy=y+r;c.fillStyle='#39406a';c.fillRect(cx-u*.1,cy,u*.2,wy-cy+6);const gr=c.createRadialGradient(cx-r*.3,cy-r*.4,r*.1,cx,cy,r);gr.addColorStop(0,'#ffb27a');gr.addColorStop(1,'#d4452a');c.fillStyle=gr;c.beginPath();c.arc(cx,cy,r,0,7);c.fill();
      const a=S.ballP===p?p.dir*S.D.ball*(.5*S.bb+.65*S.bb*S.bb)/.8:t*.4*p.dir;c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=u*.07;for(let j=0;j<3;j++){const q=a+j*2.09;c.beginPath();c.arc(cx,cy,r*.62,q,q+.9);c.stroke()}}
    else if(p.board){const u2=ninjaTip(S,p),py=p.y+p.k*(p.pv-p.x0),k=p.k*(1-2*u2),ya=py+k*(p.x0-p.pv),yb=py+k*(p.x1-p.pv);c.fillStyle='#39406a';c.beginPath();c.moveTo(X(p.pv),Y(py));c.lineTo(X(p.pv)-u*.4,wy);c.lineTo(X(p.pv)+u*.4,wy);c.fill();
      c.lineCap='round';c.strokeStyle='#58e6ff';c.lineWidth=u*.2;c.beginPath();c.moveTo(x0,Y(ya)+u*.1);c.lineTo(x1,Y(yb)+u*.1);c.stroke();c.strokeStyle='#ff2a4a';c.lineWidth=u*.05;c.beginPath();c.moveTo(x0,Y(ya)+u*.1);c.lineTo(x1,Y(yb)+u*.1);c.stroke();c.lineCap='butt'}
    else if(p.tramp){const dip=S.mode==='tramp'&&S.x>=p.x0&&S.x<=p.x1?Math.sin(Math.min(1,S.tc/N.TRAMP_T)*Math.PI)*u*.35:0;c.fillStyle='#39406a';c.fillRect(x0,y+u*.1,u*.12,wy-y);c.fillRect(x1-u*.12,y+u*.1,u*.12,wy-y);c.fillStyle='#232a4a';c.fillRect(x0,y,x1-x0,u*.14);
      c.strokeStyle='#58e6ff';c.lineWidth=u*.1;c.beginPath();c.moveTo(x0+u*.1,y);c.quadraticCurveTo((x0+x1)/2,y+dip*2,x1-u*.1,y);c.stroke()}
    else if(p.deck){c.fillStyle='#39406a';c.fillRect(x1-u*.4,y,u*.18,wy-y);c.fillStyle='#232a4a';c.fillRect(x0,y,x1-x0,u*.35);c.fillStyle='#ff7a2a';c.fillRect(x0,y,x1-x0,u*.12)}
    else{const ext=p.top&&C.wall?60:0;c.fillStyle=p.ledge?'#2a3256':'#232a4a';c.fillRect(x0,y,x1-x0+ext,H);c.fillStyle='#ff7a2a';c.fillRect(x0,y,x1-x0+ext,u*.14);if(!p.top){c.fillStyle='rgba(255,255,255,.05)';for(let s=Math.ceil(p.x0);s<p.x1;s++)c.fillRect(X(s),y+u*.14,2,u*.6)}}c.globalAlpha=1}
  /* Die Wand: Viertelkreis als Rampe, dann senkrecht bis zur Kante */
  if(C.wall&&vis(C.wall.x-C.wall.r-3,C.wall.x+5)){const w=C.wall,R=w.r*u,cx=X(w.x-w.r),cy=Y(w.r),wt=S.wallType,
      wallAt=(h,col,edge)=>{c.fillStyle=col;c.beginPath();c.moveTo(X(w.x-w.r),Y(0));c.arc(cx,cy,R,Math.PI/2,0,true);c.lineTo(X(w.x),Y(h));c.lineTo(X(w.x)+2,Y(h));c.lineTo(X(w.x)+2,Y(0));c.closePath();c.fill();
        c.strokeStyle='rgba(255,255,255,.06)';c.lineWidth=1;for(let k=1;k<6;k++){const yy=Y(w.r+(h-w.r)*k/6);c.beginPath();c.moveTo(X(w.x)-u*.5,yy);c.lineTo(X(w.x),yy);c.stroke()}
        c.strokeStyle=edge;c.lineWidth=u*.1;c.beginPath();c.arc(cx,cy,R,Math.PI/2,0,true);c.lineTo(X(w.x),Y(h));c.stroke()};
    /* Die Mega-Wand steht hinter der normalen Wand und ist vor der Wahl nur angedeutet */
    if(w.mega&&wt!=='wall'){c.globalAlpha=wt==='mega'?1:.45;wallAt(w.mega,'#3a2440','#ff2a4a');c.globalAlpha=1}if(wt!=='mega')wallAt(w.h,'#2c3560','#ff7a2a');
    /* Absprungzone auf dem Boden: am hellsten an der besten Stelle */
    if(S.zone==='wall'&&S.mode==='run'&&S.kickT<0&&S.wallType==='mega'){const xr=w.x-w.r,g2=c.createLinearGradient(X(xr-1.6),0,X(xr+.4),0);g2.addColorStop(0,'rgba(255,200,87,0)');g2.addColorStop(.5,'rgba(255,200,87,.9)');g2.addColorStop(1,'rgba(255,200,87,0)');c.fillStyle=g2;c.fillRect(X(xr-1.6),Y(0)-u*.06,X(xr+.4)-X(xr-1.6),u*.2)}}
  if(C.goal&&vis(C.goal.x-2,C.goal.x+2)){const bx=X(C.goal.x),by=Y(ninjaGoalY(S));c.fillStyle='#8a94a4';c.fillRect(bx-u*.12,by-u*.9,u*.24,u*.9);const pr=S.fin?S.fin.hit:S.done;c.fillStyle=pr?'#ffd0c8':'#ff2a2a';c.beginPath();c.arc(bx,by-u*(pr?.92:1),u*.32,Math.PI,0);c.fill();c.fillStyle='#5a0a0a';c.fillRect(bx-u*.36,by-u*(pr?.92:1),u*.72,u*.1)}
  /* Stangen, Seile, Ringe und Rutschgriff */
  const near=S.mode==='air'?ninjaBarInReach(S):-1,ring=(x,y,k)=>{if(near===k){c.strokeStyle='rgba(125,255,176,.9)';c.lineWidth=3;c.beginPath();c.arc(x,y,u*.42,0,7);c.stroke()}};
  const drawBar=(b,k)=>{if(ninjaGear(c,u,X,Y,S,t,b,k,near,ring,wy))return;if(b.kind==='ledge'||b.kind==='ladder'){if(near===k){const[gx,gy]=ninjaGrabPt(b,S.x);ring(X(gx),Y(gy),k)}return}
    if(b.kind==='slide'){if(!vis(b.x0-2,b.x1+2))return;c.strokeStyle='#39406a';c.lineWidth=u*.05;for(let j=0;j<=4;j++){const q=j/4,xx=b.x0+(b.x1-b.x0)*q,yy=b.y0+(b.y1-b.y0)*q;c.beginPath();c.moveTo(X(xx),Y(yy));c.lineTo(X(xx),Y(N.TRUSS));c.stroke()}
      c.strokeStyle='#c9d3e0';c.lineWidth=u*.14;c.beginPath();c.moveTo(X(b.x0),Y(b.y0));c.lineTo(X(b.x1),Y(b.y1));c.stroke();c.fillStyle='#ff7a2a';c.fillRect(X(b.x1)-u*.1,Y(b.y1)-u*.25,u*.2,u*.5);
      const L=Math.hypot(b.x1-b.x0,b.y1-b.y0),q=S.mode==='slide'&&S.bar===k?S.su/L:S.lastBar===k||S.x>b.x1?1:0,hx=b.x0+(b.x1-b.x0)*q,hy=b.y0+(b.y1-b.y0)*q;
      c.strokeStyle='#ffc857';c.lineWidth=u*.08;c.beginPath();c.moveTo(X(hx),Y(hy));c.lineTo(X(hx),Y(hy-.35));c.moveTo(X(hx-.22),Y(hy-.35));c.lineTo(X(hx+.22),Y(hy-.35));c.stroke();ring(X(hx),Y(hy-.35),k);return}
    if(!vis(b.x-4,b.x+4))return;const x=X(b.x),y=Y(b.y);
    if(b.kind==='rope'){const a=S.bar===k&&S.mode==='hang'?S.th:Math.sin(t*1.3+k)*.03,l=b.L-N.ARM,ex=X(b.x+l*Math.sin(a)),ey=Y(b.y-l*Math.cos(a));c.strokeStyle=b.ring?'#8a94a4':'#c9a66b';c.lineWidth=u*(b.ring?.05:.09);c.beginPath();c.moveTo(x,y);c.lineTo(ex,ey);c.stroke();
      c.fillStyle='#39406a';c.fillRect(x-u*.2,y-u*.1,u*.4,u*.2);ring(ex,ey,k);if(b.ring){c.strokeStyle=S.bar===k?'#7dffb0':'#ffc857';c.lineWidth=u*.08;c.beginPath();c.arc(ex,ey+u*.12,u*.2,0,7);c.stroke()}else{c.fillStyle=S.bar===k?'#7dffb0':'#e0b878';c.beginPath();c.arc(ex,ey,u*.13,0,7);c.fill()}return}
    c.strokeStyle='#39406a';c.lineWidth=u*.05;c.beginPath();c.moveTo(x-u*.3,Y(6.6));c.lineTo(x,y);c.lineTo(x+u*.3,Y(6.6));c.stroke();if(b.frame){c.strokeStyle='#ff7a2a';c.lineWidth=u*.1;c.strokeRect(x-u*.75,y-u*.35,u*1.5,u*2.3)}ring(x,y,k);c.fillStyle=S.bar===k?'#7dffb0':'#ffc857';c.beginPath();c.arc(x,y,u*.14,0,7);c.fill()};
  C.bars.forEach((b,k)=>{const al=ninjaVz(S,b);if(!al)return;c.globalAlpha=al;drawBar(b,k);c.globalAlpha=1});
  for(const p of fx){const a=1-p.t/p.T;c.globalAlpha=Math.max(0,a)*(p.text?1:p.smoke?.55:.9);c.fillStyle=p.col;
    if(p.text){c.font=`700 ${Math.round(u*.6)}px 'Pixelify Sans',sans-serif`;c.textAlign='center';c.lineWidth=4;c.strokeStyle='rgba(10,14,26,.8)';c.strokeText(p.text,X(p.x),Y(p.y));c.fillText(p.text,X(p.x),Y(p.y))}
    else{c.beginPath();c.arc(X(p.x),Y(p.y),u*p.r*(p.smoke?1+p.t*1.6:1),0,7);c.fill()}}c.globalAlpha=1;
  const look=ninjaLook();if(full)ninjaGhostDraw(c,u,X,Y,S,t);ninjaCosmetic(c,u,X,Y,S,t,look);{/* am Burgturm vorn ist man etwas näher an der Kamera */const k=1-.1*(S.dz||0);if(k!==1){c.save();const px=X(S.x),py=Y(S.y);c.translate(px,py);c.scale(k,k);c.translate(-px,-py)}ninjaMan(c,u,X,Y,S,t,look);if(k!==1)c.restore()}ninjaCarryDraw(c,u,X,Y,S);for(const p of S.C.plat)if(p.qs>0&&p.x1>S.x-12&&p.x0<S.x+14)ninjaQsWall(c,u,X,Y,p,wy);if(full)ninjaGhostRec(S);ninjaGauges(c,u,X,Y,S,W,H);if(full)ninjaBoomDraw(c,u,X,Y,W,H);if(full&&S.fm!==undefined)ninjaFormHud(c,u,W,H,X,Y,S,t)}
/* Sichtbarkeit: Teile des nicht gewählten Wegs verschwinden, vor der Wahl sind beide Wege angedeutet */
function ninjaVz(S,o){if(o.alt){if(S.alt===null||S.alt===undefined)return .32;return o.alt===S.alt?1:0}if(o.wt){const w=S.wallType;if(o.wt==='mega')return w==='mega'?1:w?0:.35;return w==='mega'?0:1}return 1}
/* Anzeigen über der Figur: Balance, Kraft und Tempo an den Fingerleisten, Schwung an der Himmelsleiter */
function ninjaGauges(c,u,X,Y,S,W,H){if(S.mode==='kante')ninjaKanteHud(c,u,W,H,S);const hx=X(S.x),hy=Y(S.y+2.75);if(S.mode==='rlog'||S.mode==='whirl'||S.mode==='kork')ninjaSpinGauge(c,u,X,Y,S);
  if((S.mode==='run'&&S.onBeam)||S.mode==='log'){const cx=hx,cy=hy+u*.1,r=u*.7;c.lineWidth=u*.09;c.strokeStyle='rgba(255,90,78,.8)';c.beginPath();c.arc(cx,cy,r,Math.PI*1.2,Math.PI*1.8);c.stroke();c.strokeStyle='rgba(125,255,176,.9)';c.beginPath();c.arc(cx,cy,r,Math.PI*1.38,Math.PI*1.62);c.stroke();const a=Math.PI*1.5+S.lean*.94;c.fillStyle='#fff';c.beginPath();c.arc(cx+Math.cos(a)*r,cy+Math.sin(a)*r,u*.11,0,7);c.fill()}
  if(S.mode==='net'){const b=S.C.bars[S.bar],x=X(b.x0+S.nf),y=Y(b.y+.5),full=S.nf-S.ns>=NINJA.NET_MAX-.05;c.fillStyle=full?'#ffc857':'rgba(255,255,255,.3)';c.beginPath();c.arc(x,y,u*.14,0,7);c.fill()}
  if(S.mode==='monkey'){const b=S.C.bars[S.bar],ok=S.rk<b.n-1&&S.om>0&&S.th>-S.D.mk&&S.t-S.mkT>=.35;c.fillStyle=ok?'#7dffb0':'rgba(255,255,255,.25)';c.beginPath();c.arc(X(ninjaRungX(S,b,S.rk)),Y(b.y+.55),u*.16,0,7);c.fill()}
  if(S.mode==='sling'){const w=u*1.6,x0=hx-w/2,y0=Y(S.y+2.35)-u*.6;c.fillStyle='rgba(6,16,24,.75)';c.fillRect(x0-3,y0-3,w+6,u*.26+6);c.fillStyle=S.sg>.7?'#ff7a2a':'#58e6ff';c.fillRect(x0,y0,w*S.sg,u*.26)}
  if(S.mode==='chim'){const ok=!S.cbr&&S.cstep&&S.t-S.crel<=S.D.chim,x=X(S.x),y=Y(S.y+2.1);c.fillStyle=S.cbr?'rgba(255,255,255,.25)':ok?'#7dffb0':'#ff5a4e';c.beginPath();c.arc(x+u*1.1,y,u*.16,0,7);c.fill()}
  if(S.mode==='ledge'||S.mode==='net'||S.mode==='crope'||S.mode==='chim'||S.mode==='drip'||S.mode==='glass'||S.mode==='pizza'||S.mode==='hlab'||S.mode==='hook'||S.mode==='sab'||S.mode==='bclimb'||S.mode==='bflip'||S.mode==='blk'||S.mode==='ladder'){const w=u*1.6,x0=hx-w/2,y0=Y(S.y+2.35)-u*.9;c.fillStyle='rgba(6,16,24,.75)';c.fillRect(x0-3,y0-3,w+6,u*.62+6);c.fillStyle=S.st<.3?'#ff5a4e':S.st<.6?'#ffc857':'#7dffb0';c.fillRect(x0,y0,w*Math.max(0,S.st),u*.2);
    if(S.mode==='ledge'){const v=S.lsv/NINJA.LEDGE_V,gy=y0+u*.32;c.fillStyle='rgba(255,255,255,.18)';c.fillRect(x0,gy,w,u*.22);c.fillStyle='rgba(125,255,176,.55)';c.fillRect(x0+w*.33,gy,w*.4,u*.22);c.fillStyle='#fff';c.fillRect(x0+w*Math.min(1,v)-2,gy-2,4,u*.22+4)}}
  if(S.mode==='run'&&S.zone==='wall'&&S.wallType&&S.y<.05){const w=u*1.6,x0=hx-w/2,y0=hy-u*.4,k=Math.max(0,Math.min(1,(S.vx-NINJA.RUN)/(NINJA.SPRINT-NINJA.RUN)));c.fillStyle='rgba(6,16,24,.75)';c.fillRect(x0-3,y0-3,w+6,u*.26+6);
    c.fillStyle=k>.7?'#7dffb0':k>.4?'#ffc857':'#ff7a2a';c.fillRect(x0,y0,w*k,u*.26)}
  {/* grüner Ring: jetzt tippen fängt (Himmelsleiter, Pizza, Sprossenleiter, Glas, Haken mit Ring oder Seil) */const q=ninjaTapOk(S);if(q){c.strokeStyle='rgba(125,255,176,.9)';c.lineWidth=3;c.beginPath();c.arc(X(q[0]),Y(q[1]),u*.42,0,7);c.stroke()}}
  if(S.mode==='ladder'&&!S.lf&&(S.lupl||ninjaIn.lvl)&&ninjaPtr.down+ninjaKey.hold){const n=1+Math.max(S.lupl||0,ninjaIn.lvl||0);c.fillStyle='#ffc857';c.font=`700 ${Math.round(u*.42)}px sans-serif`;c.textAlign='left';c.fillText('×'+n,hx+u*1.05,Y(S.y+2.4))}
  if(S.mode==='pizza'&&!S.pf&&!S.pzt){/* Schwunganzeige fürs Hochschnellen */const x0=hx+u*.6,y0=Y(S.y+1.6),hgt=u*1.4;c.fillStyle='rgba(6,16,24,.75)';c.fillRect(x0-3,y0-hgt-3,u*.3+6,hgt+6);c.fillStyle='#ffc857';c.fillRect(x0,y0-hgt*S.pc,u*.3,hgt*S.pc)}
  if(S.mode==='ladder'&&!S.lf){const x0=hx+u*.6,y0=Y(S.y+1.6),hgt=u*1.4;c.fillStyle='rgba(6,16,24,.75)';c.fillRect(x0-3,y0-hgt-3,u*.3+6,hgt+6);c.fillStyle='rgba(125,255,176,.55)';c.fillRect(x0,y0-hgt*.78,u*.3,hgt*.14);c.fillStyle='#ffc857';c.fillRect(x0,y0-hgt*S.lc,u*.3,hgt*S.lc)}}
/* Strichfigur: Gelenke je nach Zustand, dann Körper mit Kleidung */
function ninjaMan(c,u,X,Y,S,t,L){ninjaCur=S;const N=NINJA,C=S.C;let fx=S.x,fy=S.y,hip,sh,head,hl,hr,fl,fr,tilt=0;const ang=(o,a,l)=>[o[0]+Math.sin(a)*l,o[1]-Math.cos(a)*l],up=(b,tl)=>{hip=[b[0]+Math.sin(tl)*.95,b[1]+Math.cos(tl)*.95];sh=[hip[0]+Math.sin(tl)*.55,hip[1]+Math.cos(tl)*.55];head=[sh[0]+Math.sin(tl)*.24,sh[1]+Math.cos(tl)*.24]},
    hangFrom=(hd,a,lag)=>{hl=hr=hd;sh=ang(hd,a,.5);hip=ang(sh,a+lag*.4,.62);fl=ang(hip,a+lag,.86);fr=ang(hip,a+lag*1.5+.12,.84);head=[sh[0]-Math.sin(a)*.02-.04,sh[1]+.2]};
  if(S.fin){ninjaBodyRec(c,u,X,Y,ninjaFinJ(S,t),t,0,L);return}
  {const G=ninjaGearPose(S,t);if(G){ninjaBodyRec(c,u,X,Y,G,t,1,L);return}}
  if(S.freeze>0&&S.falls&&S.mode==='run'&&Math.floor(t*10)%2)return;
  const b=S.bar>=0?C.bars[S.bar]:null;
  if(S.mode==='hang'){const l=b.L-N.ARM,by=b.y+ninjaSink(S,b);hangFrom([b.x+l*Math.sin(S.th),by-l*Math.cos(S.th)],S.th,Math.max(-.6,Math.min(.6,-S.om*.09)))}
  else if(S.mode==='ladder'){const by=b.y+S.rk*N.LAD_STEP+S.lby-(ninjaHakenEnden(S)[0]+ninjaHakenEnden(S)[1])/2,k=S.lf?Math.max(0,Math.min(1,S.lvv/4)):S.lc;hl=hr=[b.x,by];sh=[b.x-.02,by-.5];hip=[b.x-.08,by-1.12+.15*k];head=[sh[0]-.06,sh[1]+.2];fl=[hip[0]+.25+.35*k,hip[1]-.8+.45*k];fr=[hip[0]+.15+.3*k,hip[1]-.82+.4*k]}
  else if(S.mode==='ledge'){const[hx,hy]=b.path?ninjaPathPt(b,S.ls):[b.x0+S.ls,b.y],sw=Math.sin(S.ls*7)*.12;hangFrom([hx,hy],0,0);hl=[hx-.12+sw,hy];hr=[hx+.12-sw,hy];fl=[hip[0]+.25,hip[1]-.8];fr=[hip[0]+.3,hip[1]-.7]}
  else if(S.mode==='slide'&&b.curve){/* Kurvenrutsche: Hände am Griff auf der Schiene, der Körper hängt quer zur Schiene und schwingt mit jeder Biegung mit */const[rx,ry,ra]=ninjaRail(b,S.su);hangFrom([rx,ry-.35],Math.max(-.75,Math.min(.75,ra*.8)),Math.max(-.5,Math.min(.5,ra*.5)))}
  else if(S.mode==='slide'){const dx=b.x1-b.x0,dy=b.y1-b.y0,L2=Math.hypot(dx,dy),q=S.su/L2;hangFrom([b.x0+dx*q,b.y0+dy*q-.35],-.25,.4)}
  else if(S.mode==='wall'){const w=C.wall,[,,a]=ninjaWallPt(w,S.ws),ph=S.ws*2.6,lift=Math.max(0,Math.min(1,(S.y+N.REACH-(w.h-1.2))/1.2));tilt=.22;up([fx-.45*Math.sin(a),fy],tilt);
    const f1=ninjaWallPt(w,S.ws+.28*Math.sin(ph)),f2=ninjaWallPt(w,S.ws-.28*Math.sin(ph));fl=[f1[0]-.05,f1[1]];fr=[f2[0]-.05,f2[1]];
    hl=[sh[0]+.25+.2*lift,sh[1]+(-.3+Math.sin(ph)*.25)*(1-lift)+.6*lift];hr=[sh[0]+.1+.3*lift,sh[1]+(-.3-Math.sin(ph)*.25)*(1-lift)+.62*lift]}
  else if(S.mode==='climb'){const k=S.cl,e=k*k*(3-2*k);fx=S.clx0+(S.clx1-S.clx0)*e;fy=S.cly0+(S.cly1-S.cly0)*e;tilt=.35*(1-e);up([fx,fy],tilt);hl=hr=k<.7?[S.clx1-.35,S.cly1+.02]:[sh[0]+.3,sh[1]-.3];fl=[fx+.2*(1-e),fy+.3*(1-e)];fr=[fx-.1,fy+.1*(1-e)]}
  else if(S.mode==='pick'){up([fx,fy],0);fl=[fx-.2,fy];fr=[fx+.2,fy];hl=[sh[0]-.32,sh[1]-.5];hr=[sh[0]+.32,sh[1]-.5]}
  else if(S.mode==='tramp'){const k=Math.sin(Math.min(1,S.tc/N.TRAMP_T)*Math.PI);fy=S.y-.35*k;up([fx,fy],.15);fl=[fx-.15,fy];fr=[fx+.15,fy];hl=[sh[0]-.45,sh[1]-.1-.3*k];hr=[sh[0]+.45,sh[1]-.1-.3*k]}
  else{if(S.mode==='run'&&S.zone==='wall'&&S.kickT>=0&&S.t-S.kickT<.3)fy+=Math.sin((S.t-S.kickT)/.3*Math.PI)*.35;const p=S.mode==='run'?ninjaGround(C,S.x,S.y,S):null,beam=p&&p.beam,top=p&&p.top,ball=p&&p.ball;tilt=beam?S.lean*.45:ball?Math.sin(t*9)*.08:S.mode==='run'?.16*(S.vx/N.RUN):0;up([fx,fy],tilt);
    if(S.mode==='air'){const reach=['bars','rope','rings','ledges','surf','ladder','tower','pizza'].includes(S.zone);fl=[hip[0]+.3,hip[1]-.62];fr=[hip[0]-.22,hip[1]-.7];hl=reach?[sh[0]+.08,sh[1]+.42]:[sh[0]+.42,sh[1]+.12];hr=reach?[sh[0]-.06,sh[1]+.42]:[sh[0]-.34,sh[1]+.2]}
    else if(beam||ball){const ph=beam?S.x*5:0;fl=[fx+Math.sin(ph)*.16-(ball?.18:0),fy];fr=[fx-Math.sin(ph)*.16+(ball?.18:0),fy];const a=beam?S.lean*.9:Math.sin(t*9)*.3;hl=[sh[0]+Math.cos(a)*.62,sh[1]+Math.sin(a)*.62-.05];hr=[sh[0]-Math.cos(a)*.62,sh[1]-Math.sin(a)*.62-.05]}
    else if(top&&(S.done||S.x>=C.goal.x-.55)){fl=[fx-.18,fy];fr=[fx+.18,fy];hl=S.done?[sh[0]+.3,sh[1]+.55]:[sh[0]+.5,sh[1]-.2+Math.sin(t*8)*.06];hr=S.done?[sh[0]-.3,sh[1]+.55]:[sh[0]-.2,sh[1]-.4]}
    else if(S.rest){const br=Math.sin(t*3.4)*.03;hip=[fx-.14,fy+.82];sh=[fx+.26,fy+1.22+br];head=[sh[0]+.2,sh[1]+.08+br];fl=[fx-.3,fy];fr=[fx+.18,fy];hl=[fx+.2,fy+.5];hr=[fx+.3,fy+.48]}
    else{const ph=S.x*2.7,sw=Math.min(1.25,Math.max(.6,S.vx/N.RUN));fl=[fx+Math.sin(ph)*.42*sw,fy+Math.max(0,Math.cos(ph))*.3];fr=[fx-Math.sin(ph)*.42*sw,fy+Math.max(0,-Math.cos(ph))*.3];hl=[sh[0]-Math.sin(ph)*.4*sw,sh[1]-.38];hr=[sh[0]+Math.sin(ph)*.4*sw,sh[1]-.38]}}
  ninjaBodyRec(c,u,X,Y,{hip,sh,head,hl,hr,fl,fr},t,Math.abs(S.vx||0),L)}
/* ---------- Schrägsprung-Wand: um 45 Grad geneigt auf einem Pfosten, unten ein Tritt, oben die Griffkante. Die zur Kamera geneigten Wände werden erst nach der Figur gezeichnet, so springt sie zwischen den Seiten hin und her ---------- */
function ninjaQsWall(c,u,X,Y,p,wy){const x0=X(p.x0),x1=X(p.x1),y=Y(p.y);const d=p.qs,top=Y(p.y+1.75),bot=Y(p.y-.05),sh=d*u*.45,cx=(x0+x1)/2;
      c.fillStyle='#39406a';c.fillRect(cx-u*.09,bot,u*.18,wy-bot);
      const g=c.createLinearGradient(x0,0,x1+Math.abs(sh),0);g.addColorStop(0,d>0?'#3b6fd8':'#2a52a8');g.addColorStop(1,d>0?'#2a52a8':'#3b6fd8');c.fillStyle=g;
      c.beginPath();c.moveTo(x0,bot);c.lineTo(x1,bot);c.lineTo(x1+sh,top);c.lineTo(x0+sh,top);c.closePath();c.fill();
      c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=u*.03;for(let q=1;q<5;q++){const yy=bot+(top-bot)*q/5;c.beginPath();c.moveTo(x0+sh*q/5,yy);c.lineTo(x1+sh*q/5,yy);c.stroke()}
      c.strokeStyle='#ffc857';c.lineWidth=u*.12;c.lineCap='round';c.beginPath();c.moveTo(x0+sh,top);c.lineTo(x1+sh,top);c.stroke();c.lineCap='butt';
      c.fillStyle='#ff7a2a';c.fillRect(x0-u*.05,bot-u*.02,x1-x0+u*.1,u*.12)}
/* ---------- Himmelsleiter in Schrägansicht: zwei Holme, der hintere nach rechts oben versetzt, schräge Halterungen, die Stange liegt quer dazwischen und schnappt beim Einrasten ein ---------- */
let ninjaSnap=-9;
function ninjaLadder(c,u,X,Y,S,b,k,wy){const N=NINJA,st=N.LAD_STEP,top=b.y+b.n*st,dx=.5,dz=.4,sh=-.18,on=S.mode==='ladder'&&S.bar===k,done=S.x>b.x+.2||(S.mode==='climb'&&S.cly1===top),
    sn=performance.now()/1000-ninjaSnap,bounce=on&&sn<.3?-.07*Math.sin(sn*30)*(1-sn/.3):0,yb=(on?b.y+S.rk*st+S.lby:done?top:b.y)+bounce;
  /* Holm als Kasten: Vorderfläche mit oranger Kante, Seitenfläche schräg nach hinten */
  const rail=(x,lift,dark)=>{const w=.2,x0=X(x-w/2),x1=X(x+w/2),y1=Y(top+.55+lift),ox=u*.16,oy=-u*.12,g=c.createLinearGradient(x0,0,x1,0);
    g.addColorStop(0,dark?'#1d2342':'#2c3563');g.addColorStop(.5,dark?'#2a3260':'#46519a');g.addColorStop(1,dark?'#1a1f3c':'#2a3260');
    c.fillStyle=dark?'#141936':'#1f2547';c.beginPath();c.moveTo(x1,y1);c.lineTo(x1+ox,y1+oy);c.lineTo(x1+ox,wy+oy);c.lineTo(x1,wy);c.fill();
    c.fillStyle=dark?'#242c55':'#3a4580';c.beginPath();c.moveTo(x0,y1);c.lineTo(x0+ox,y1+oy);c.lineTo(x1+ox,y1+oy);c.lineTo(x1,y1);c.fill();
    c.fillStyle=g;c.fillRect(x0,y1,x1-x0,wy-y1);c.fillStyle=dark?'#b8561c':'#ff7a2a';c.fillRect(x0,y1,u*.045,wy-y1);c.fillStyle='rgba(255,255,255,.18)';c.fillRect(x1-u*.05,y1,u*.025,wy-y1)};
  /* schräge Halterungen, beide zeigen nach links zum Athleten */
  const hooks=(x,lift,dark)=>{c.lineCap='round';c.lineJoin='round';for(let j=0;j<=b.n;j++){const y=b.y+j*st+lift,e=x-.1,last=j===b.n,col=last?'#ff7a2a':dark?'#b8902e':'#ffc857';
      const path=()=>{c.beginPath();c.moveTo(X(e),Y(y-.12));c.lineTo(X(e-.32),Y(y+.12));c.lineTo(X(e-.32),Y(y+.24));c.stroke()};
      c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=u*.13;path();c.strokeStyle=col;c.lineWidth=u*.09;path();c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=u*.025;c.beginPath();c.moveTo(X(e),Y(y-.1));c.lineTo(X(e-.3),Y(y+.13));c.stroke()}c.lineCap='butt';c.lineJoin='miter'};
  rail(b.x+dx+sh,dz/2,true);hooks(b.x+dx+sh,dz/2,true);
  /* Stange: dick, metallisch, orange Endkappen */const ax=X(b.x-dx+sh-.2),[hv,hh]=on?ninjaHakenEnden(S):[0,0],ay=Y(yb-dz/2-hv),bx2=X(b.x+dx+sh-.2),by2=Y(yb+dz/2-hh);
  c.lineCap='round';c.strokeStyle='#2a2f3e';c.lineWidth=u*.22;c.beginPath();c.moveTo(ax,ay);c.lineTo(bx2,by2);c.stroke();c.strokeStyle='#aeb8c8';c.lineWidth=u*.17;c.beginPath();c.moveTo(ax,ay);c.lineTo(bx2,by2);c.stroke();
  c.strokeStyle='#eef3fa';c.lineWidth=u*.07;c.beginPath();c.moveTo(ax,ay-u*.04);c.lineTo(bx2,by2-u*.04);c.stroke();c.lineCap='butt';
  for(const[x,y]of[[ax,ay],[bx2,by2]]){c.fillStyle='#ff7a2a';c.beginPath();c.ellipse(x,y,u*.06,u*.11,-.4,0,7);c.fill();c.fillStyle='rgba(255,255,255,.4)';c.beginPath();c.ellipse(x-u*.015,y-u*.03,u*.02,u*.04,-.4,0,7);c.fill()}
  if(on&&S.lhk&&!S.lhp)for(const[x,y,q]of[[ax,ay,hv],[bx2,by2,hh]])if(q){c.strokeStyle='rgba(255,122,42,'+(.55+.4*Math.sin(S.t*14))+')';c.lineWidth=u*.07;c.beginPath();c.arc(x,y,u*.3,0,7);c.stroke()}
  if(on&&sn<.25){const a=1-sn/.25;c.save();c.globalAlpha=a;c.strokeStyle='#fff6c8';c.lineWidth=u*.035;for(const[x,y]of[[ax,ay],[bx2,by2]])for(let q=0;q<6;q++){const w=q*Math.PI/3,r0=u*.13,r1=u*(.22+.18*(1-a));c.beginPath();c.moveTo(x+Math.cos(w)*r0,y+Math.sin(w)*r0);c.lineTo(x+Math.cos(w)*r1,y+Math.sin(w)*r1);c.stroke()}c.restore()}
  rail(b.x-dx+sh,-dz/2,false);hooks(b.x-dx+sh,-dz/2,false)}
/* ---------- Effekte der besonderen Shop-Sachen: Glitzerspur mit verblassenden Schatten, Goldfunken, Feuerstoß der Raketenschuhe ---------- */
let ninjaCos=[],ninjaCosH=[],ninjaCosT=0,ninjaCosHT=0,ninjaCur=null;
function ninjaCosmetic(c,u,X,Y,S,t,L){const dt=Math.min(.05,Math.max(0,t-ninjaCosT));ninjaCosT=t;const J=ninjaJ,sp=Math.hypot(S.vx||0,S.vy||0),mv=sp>.6&&!S.freeze,R=Math.random,
    gold=L.skin==='#ffd34d',add=(n,f)=>{for(let k=n+R();k>=1&&ninjaCos.length<180;k--)ninjaCos.push(f())},on=(a,b)=>{const q=R();return[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q]};
  if(J&&dt>0){const pts=[J.head,J.sh,J.hip,J.hl,J.hr,J.fl,J.fr],any=()=>on(pts[Math.floor(R()*7)],pts[Math.floor(R()*7)]);
    if(L.extra==='glitzer'){add(dt*(mv?34+sp*5:6),()=>{const[x,y]=any();return{k:'star',x:x+(R()-.5)*.3,y:y+(R()-.5)*.3,vx:(R()-.5)*.3,vy:(R()-.2)*.25,t:0,T:.5+R()*.7,s:.6+R()*.8,col:R()<.4?L.extraC:['#ffffff','#fff6c8','#ffd6f5','#c9f6ff'][Math.floor(R()*4)]}});
      if(mv&&t-ninjaCosHT>.06){ninjaCosHT=t;ninjaCosH.push({J:JSON.parse(JSON.stringify(J)),t});if(ninjaCosH.length>6)ninjaCosH.shift()}}
    if(gold&&mv)add(dt*(2+sp*1.2),()=>{const[x,y]=any();return{k:'glint',x,y,vx:0,vy:.15,t:0,T:.35+R()*.25,s:.7+R()*.6,col:'#fff6c8'}});
    if(L.shoes==='raketen'&&S.mode==='air'&&S.vy>-1)for(const f of[J.fl,J.fr])add(dt*45*Math.min(1,(S.vy+1)/5),()=>({k:'fire',x:f[0]-.05+(R()-.5)*.08,y:f[1]-.05,vx:-(S.vx||0)*.25+(R()-.5)*.6,vy:-2.5-R()*2,t:0,T:.25+R()*.2,s:.7+R()*.5}))}
  ninjaCosH=ninjaCosH.filter(h=>t-h.t<.45);
  if(ninjaCosH.length){const sil=Object.assign({},NINJA_LOOK0,{skin:L.extraC,hair:'glatze',head:'none',top:'none',pants:'none',shoes:'none',extra:'none'});c.save();
    ninjaCosH.forEach(h=>{c.globalAlpha=.24*(1-(t-h.t)/.45);ninjaBody(c,u,X,Y,h.J,t,0,sil)});c.restore()}
  c.save();for(const p of ninjaCos){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const a=1-p.t/p.T;if(a<=0)continue;const x=X(p.x),y=Y(p.y);
    if(p.k==='fire'){c.globalCompositeOperation='lighter';c.fillStyle=a>.8?'rgba(255,235,160,'+a+')':a>.45?'rgba(255,140,40,'+a*.9+')':'rgba(255,60,30,'+a*.8+')';c.beginPath();c.arc(x,y,u*.045*p.s*(.4+a),0,7);c.fill();continue}
    c.globalCompositeOperation='source-over';const z=u*(p.k==='glint'?.13:.11)*p.s*Math.sin(Math.PI*p.t/p.T)*(p.k==='star'?.6+.4*Math.sin(p.t*25+p.s*9):1);if(z<.4)continue;c.globalAlpha=Math.min(1,a*1.5);c.fillStyle=p.col;
    c.beginPath();c.moveTo(x,y-z);c.lineTo(x+z*.22,y-z*.22);c.lineTo(x+z,y);c.lineTo(x+z*.22,y+z*.22);c.lineTo(x,y+z);c.lineTo(x-z*.22,y+z*.22);c.lineTo(x-z,y);c.lineTo(x-z*.22,y-z*.22);c.fill()}
  c.restore();ninjaCos=ninjaCos.filter(p=>p.t<p.T)}
/* ---------- Geisterläufer: der beste eigene Lauf läuft im Training und beim Parcours des Tages als Schatten mit ---------- */
let ninjaRec=null,ninjaGhost=null,ninjaJ=null;
const NINJA_GJ=['hip','sh','head','hl','hr','fl','fr'],ninjaGLook=()=>Object.assign({},NINJA_LOOK0,{skin:'#cfe6ff',headC:'#cfe6ff',hairC:'#cfe6ff'});
function ninjaBodyRec(c,u,X,Y,J,t,v,L){ninjaJ=J;ninjaBody(c,u,X,Y,J,t,v,L,ninjaCur)}
function ninjaGhostKey(){return ninjaKind==='train'||ninjaKind==='day'||ninjaKind==='own'?ninjaKind:null}
function ninjaGhostLoad(S){const k=ninjaAuto?null:ninjaGhostKey(),g=k?ninjaSave.get('ghost',{})[k]:null;ninjaRec=k?{f:[],next:0}:null;ninjaGhost=g&&g.id===S.C.id&&g.f&&g.f.length>2?g:null;ninjaJ=null}
function ninjaGhostRec(S){if(!ninjaRec||!ninjaJ||S.fin||S.t<ninjaRec.next)return;ninjaRec.next=S.t+.1;const r=v=>Math.round(v*100)/100,f=[r(S.t)];for(const k of NINJA_GJ)f.push(r(ninjaJ[k][0]),r(ninjaJ[k][1]));ninjaRec.f.push(f)}
function ninjaGhostSave(S){const k=ninjaGhostKey();if(!k||!ninjaRec||ninjaRec.f.length<3)return;const all=ninjaSave.get('ghost',{}),g=all[k];if(g&&g.id===S.C.id&&g.t<=S.t)return;if(g&&g.id===S.C.id)ninjaStat(st=>st.ghost++);all[k]={id:S.C.id,t:S.t,f:ninjaRec.f};ninjaSave.set('ghost',all)}
function ninjaGhostDraw(c,u,X,Y,S,t){const g=ninjaGhost;if(!g)return;const f=g.f,T=Math.min(S.t,f[f.length-1][0]);let lo=0,hi=f.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(f[m][0]<=T)lo=m;else hi=m}
  const a=f[lo],b=f[hi],q=b[0]>a[0]?Math.max(0,Math.min(1,(T-a[0])/(b[0]-a[0]))):0,J={};NINJA_GJ.forEach((k,i)=>{J[k]=[a[1+2*i]+(b[1+2*i]-a[1+2*i])*q,a[2+2*i]+(b[2+2*i]-a[2+2*i])*q]});
  c.save();c.globalAlpha=S.t>g.t?.18:.32;ninjaBody(c,u,X,Y,J,t,0,ninjaGLook());c.restore()}
/* ---------- Eingabe: Finger, Maus und Tastatur ----------
   Aufsetzen oder Leertaste ist ein Tipp, Halten und Ziehen oder Pfeiltasten steuern Balance, Schwung und Hangeltempo.
   An den Fingerleisten wird eine gehaltene Pfeiltaste langsam schneller, damit man das Tempo dosieren kann. */
let ninjaKey={hold:false,l:false,r:false,lT:0,rT:0,upc:0},ninjaPtr={down:false,ix:0,sx:0,sy0:0,upMax:0},ninjaSw=null;
/* Pizza-Party: Wischen zur Seite im Flug gibt dem Stück Drehschwung. Stärke aus dem Tempo: 1,4 Bildpunkte pro Millisekunde sind Stärke 1.
   Gemessen wird, sobald der Finger 110 Bildpunkte zur Seite gewandert ist, sonst beim Loslassen ab 40 Bildpunkten. Am Computer: Pfeil links oder rechts, 0,25 s halten sind Stärke 1. */
function ninjaPzFlying(){const S=ninjaS;return!!S&&S.mode==='pizza'&&S.pf&&!S.pzk}
function ninjaPzSwipe(x,y,end){if(!ninjaPzFlying()||ninjaPtr.pk)return false;const dx=x-ninjaPtr.sx,dy=y-ninjaPtr.sy0;if(Math.abs(dx)<(end?40:110)||Math.abs(dx)<Math.abs(dy))return false;
  const ms=Math.max(30,performance.now()-ninjaPtr.t0);ninjaIn.pzk=Math.sign(dx)*Math.min(NINJA.PZ_KMAX,Math.abs(dx)/ms/1.4);ninjaPtr.pk=true;return true}
function ninjaRead(){const S=ninjaS,k=ninjaKey,arrow=k.l||k.r,now=performance.now();ninjaIn.down=ninjaPtr.down||k.hold||(arrow&&S&&S.mode!=='hang'&&S.mode!=='ladder'&&S.mode!=='pizza'&&S.mode!=='slide');
  /* Weite Würfe an der Himmelsleiter: wie weit nach oben gewischt wurde, oder wie oft Pfeil hoch bei gehaltener Leertaste */
  const um=ninjaPtr.upMax;ninjaIn.lvl=Math.max(um>=180?3:um>=110?2:um>=45?1:0,k.upc||0);
  let kx=(k.r?1:0)-(k.l?1:0);if(S&&S.mode==='ledge'&&k.r)kx=Math.min(1,(now-k.rT)/1200);ninjaIn.ix=ninjaPtr.down&&ninjaPtr.ix?ninjaPtr.ix:kx;ninjaIn.spin=ninjaSpinRate()}
/* Wirbelhindernisse: Kreise mit dem Finger oder abwechselnd Pfeil links und rechts ergeben ein Drehtempo in rad/s, positiv gegen den Uhrzeigersinn.
   Der Mittelpunkt der Kreise wird laufend aus den letzten Fingerpositionen geschätzt, darum muss man nicht an einer festen Stelle kreisen.
   Wischen nach oben zählt dort nur als frischer, gerader Strich nach dem Absetzen, damit ein Kreis nicht aus Versehen loslässt. */
let ninjaSpinP={cx:0,cy:0,a:null,t:0,rate:0,hd:null,turn:0,t0:0,x0:0,y0:0},ninjaSpinK={last:'',t:0,rate:0};
const ninjaSpinMode=()=>!!ninjaS&&(ninjaS.mode==='rlog'||ninjaS.mode==='whirl'||ninjaS.mode==='kork');
function ninjaSpinDown(x,y){const P=ninjaSpinP,now=performance.now()/1000;Object.assign(P,{cx:x,cy:y,a:null,t:now,hd:null,turn:0,t0:now,x0:x,y0:y,lx:x,ly:y,q:[[now,x,y]]})}
function ninjaSpinMove(x,y){const P=ninjaSpinP,now=performance.now()/1000,dt=Math.max(.001,now-P.t),mx=x-P.lx,my=y-P.ly;
  if(Math.hypot(mx,my)>=4){const hd=Math.atan2(my,mx);if(P.hd!==null){let d=hd-P.hd;d-=Math.round(d/(2*Math.PI))*2*Math.PI;P.turn+=Math.abs(d)}P.hd=hd;P.lx=x;P.ly=y}
  /* Mittelpunkt: Mitte des Rechtecks um die Fingerpositionen der letzten Sekunde */
  const Q=P.q||(P.q=[]);Q.push([now,x,y]);while(Q.length&&now-Q[0][0]>1)Q.shift();let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[,qx,qy]of Q){x0=Math.min(x0,qx);x1=Math.max(x1,qx);y0=Math.min(y0,qy);y1=Math.max(y1,qy)}
  P.cx=(x0+x1)/2;P.cy=(y0+y1)/2;const dx=x-P.cx,dy=y-P.cy;
  if(x1-x0>=25&&y1-y0>=25&&Math.hypot(dx,dy)>=10){const a=Math.atan2(-dy,dx);if(P.a!==null){let d=a-P.a;d-=Math.round(d/(2*Math.PI))*2*Math.PI;P.rate+=(d/dt-P.rate)*Math.min(1,dt/.25)}P.a=a}else{/* Finger liegt fast still: das Tempo klingt ab, statt weiterzuzählen */P.a=null;P.rate*=Math.exp(-dt/.2)}P.t=now}
/* gerader, frischer Strich nach oben: Loslassen am Ende */
function ninjaSpinFlick(x,y){const P=ninjaSpinP,now=performance.now()/1000,dy=y-P.y0,dx=x-P.x0;return now-P.t0<.4&&P.turn<.8&&dy<-50&&Math.abs(dx)<Math.abs(dy)*.5}
function ninjaSpinKey(c){const s=c==='ArrowLeft'||c==='a'||c==='A'?'l':c==='ArrowRight'||c==='d'||c==='D'?'r':'';if(!s)return;const K=ninjaSpinK,now=performance.now()/1000;
  if(K.last&&K.last!==s){const inst=Math.PI/Math.max(.07,now-K.t);K.rate=K.rate?K.rate+(inst-K.rate)*.6:inst}K.last=s;K.t=now}
function ninjaSpinRate(){const now=performance.now()/1000;if(ninjaPtr.down||now-ninjaSpinP.t<.3){const P=ninjaSpinP;return P.rate*Math.exp(-Math.max(0,now-P.t-.06)/.12)}
  const K=ninjaSpinK,since=now-K.t;if(!K.rate||since>1.2)return 0;return Math.min(K.rate,Math.PI/Math.max(.07,since)*1.15)}
{const el=$('#ninja');el.addEventListener('pointerdown',e=>{if(!ninjaS||ninjaAuto||e.target.closest('.bar')||(e.pointerType==='mouse'&&e.button!==0))return;e.preventDefault();if(ninjaRes.on){ninjaSw={x:e.clientX,y:e.clientY};return}
    const pb=e.target.closest('#ninjaPick button');if(pb){ninjaIn[pb.dataset.v]=true;return}ninjaPtr.sy=e.clientY;ninjaPtr.sy0=e.clientY;ninjaPtr.upMax=0;ninjaPtr.sw=false;try{el.setPointerCapture(e.pointerId)}catch(x){}ninjaPtr.down=true;ninjaPtr.ix=0;ninjaPtr.sx=e.clientX;ninjaPtr.t0=performance.now();ninjaPtr.pk=false;ninjaIn.tap=true;ninjaSpinDown(e.clientX,e.clientY)});
  el.addEventListener('pointermove',e=>{if(!ninjaPtr.down)return;if(ninjaPzSwipe(e.clientX,e.clientY,false))return;ninjaSpinMove(e.clientX,e.clientY);if(ninjaSpinMode()){if(ninjaSpinFlick(e.clientX,e.clientY)&&!ninjaPtr.sw){ninjaPtr.sw=true;ninjaIn.up=true}return}ninjaPtr.upMax=Math.max(ninjaPtr.upMax,ninjaPtr.sy0-e.clientY);ninjaPtr.ix=Math.max(-1,Math.min(1,(e.clientX-ninjaPtr.sx)/55));const dy=e.clientY-ninjaPtr.sy;
    /* Wischen nach oben oder unten: Absprung an der Wand und Wahl bei Split Decision und Mega-Wand */if(performance.now()-(ninjaPtr.swT||0)>180&&Math.abs(dy)>40&&Math.abs(dy)>Math.abs(e.clientX-ninjaPtr.sx)){/* auch mehrmals pro Berührung: danach neu verankern */ninjaPtr.swT=performance.now();ninjaPtr.sy=e.clientY;if(dy<0)ninjaIn.up=true;else ninjaIn.dn=true}});const up=()=>{ninjaPtr.down=false;ninjaPtr.ix=0};el.addEventListener('pointerup',e=>{if(ninjaPtr.down)ninjaPzSwipe(e.clientX,e.clientY,true);if(ninjaSw){const dx=e.clientX-ninjaSw.x,dy=e.clientY-ninjaSw.y;ninjaSw=null;if(Math.max(Math.abs(dx),Math.abs(dy))>30)ninjaSwipe(Math.abs(dx)>Math.abs(dy)?(dx>0?'r':'l'):(dy>0?'d':'u'))}up()});el.addEventListener('pointercancel',up);el.addEventListener('contextmenu',e=>e.preventDefault());
  const key=(e,on)=>{if(!ninjaS||ninjaAuto||sheetOpen||!el.classList.contains('on'))return;const c=e.key;let hit=true;if(on&&!e.repeat&&!ninjaRes.on)ninjaSpinKey(c);
    if(ninjaRes.on){const m={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',a:'l',d:'r',w:'u',s:'d'}[c];if(m){e.preventDefault();if(on&&!e.repeat)ninjaSwipe(m)}return}
    if(c===' '||c==='Enter'){if(on&&!e.repeat){ninjaIn.tap=true;ninjaKey.upc=0;ninjaPtr.upMax=0}ninjaKey.hold=on}
    else if(c==='ArrowUp'||c==='w'||c==='W'){if(on&&!e.repeat){ninjaIn.up=true;if(ninjaKey.hold)ninjaKey.upc=Math.min(3,ninjaKey.upc+1)}}else if(c==='ArrowDown'||c==='s'||c==='S'){if(on&&!e.repeat)ninjaIn.dn=true}
    else if(c==='ArrowLeft'||c==='a'||c==='A'){if(on&&!ninjaKey.l)ninjaKey.lT=performance.now();if(!on&&ninjaKey.l&&ninjaPzFlying())ninjaIn.pzk=-Math.min(NINJA.PZ_KMAX,(performance.now()-ninjaKey.lT)/250);ninjaKey.l=on}
    else if(c==='ArrowRight'||c==='d'||c==='D'){if(on&&!ninjaKey.r)ninjaKey.rT=performance.now();if(!on&&ninjaKey.r&&ninjaPzFlying())ninjaIn.pzk=Math.min(NINJA.PZ_KMAX,(performance.now()-ninjaKey.rT)/250);ninjaKey.r=on}
    else if(c==='Escape'&&on){ninjaStop();show('home')}else hit=false;if(hit)e.preventDefault()};
  addEventListener('keydown',e=>key(e,true));addEventListener('keyup',e=>key(e,false));addEventListener('blur',()=>{ninjaKey={hold:false,l:false,r:false,lT:0,rT:0,upc:0};up()})}
/* Schwierigkeit: eine Einstellung für alle Toleranzen */
const ninjaDiffRow=()=>`<div class="opt col"><span><b>Schwierigkeit</b><small>Wie viel Spielraum Ninja Gewinner beim Springen, Landen, Greifen und Balancieren lässt.</small></span><div class="seg s3" id="ninjaDiffSeg">${NINJA.DIFF.map((d,i)=>`<button data-v="${i}">${d.name}</button>`).join('')}</div></div>`;
function ninjaDiffBind(s){const box=s.querySelector('#ninjaDiffSeg');if(!box)return;const sync=()=>box.querySelectorAll('button').forEach(b=>b.classList.toggle('sel',+b.dataset.v===ninjaDiff()));box.onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;ninjaSave.set('diff',+b.dataset.v);sfx.tick();sync();ninjaHome()};sync()}
function ninjaHelp(){const s=openSheet(`<div class="sh-head"><h2>So geht Ninja Gewinner 2033</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div>
 <ul class="rules"><li><i>1</i><span><b>Springen:</b> Die Figur läuft von allein. Tippe kurz vor der Kante. Auf den Chaosbällen stehst du still, die Kugel trägt dich weg, also schnell weiterspringen.</span></li>
 <li><i>2</i><span><b>Balancieren:</b> Halten und ziehen. Kippst du nach links, zieh nach rechts. Halte den weißen Punkt im grünen Bereich.</span></li>
 <li><i>3</i><span><b>Schwingen:</b> Im Flug tippen, wenn Stange, Seil oder Ring grün aufleuchten, und halten. Ziehen holt Schwung, loslassen lässt los, wieder tippen greift. Schnell nachgreifen ergibt einen Flow.</span></li>
 <li><i>4</i><span><b>Himmelsleiter:</b> Halten holt Schwung, loslassen wirft die Stange hoch. Tippe genau, wenn sie die nächste Stufe erreicht, dann leuchtet der grüne Ring. Etwas daneben hakt nur eine Seite ein: Halte noch einmal kurz und lass los, das kostet Zeit und Kraft. Mit zu wenig Schwung fällt sie zurück, wer falsch tippt, fällt ins Wasser. Der grüne Strich in der Schwunganzeige ist der beste Moment zum Loslassen.</span></li>
 <li><i>5</i><span><b>Fingerleisten:</b> Halten und nach rechts ziehen zum Hangeln. Der obere Balken ist deine Kraft, der untere dein Tempo. Im grünen Bereich hält die Kraft am längsten. Ein Doppeltipp springt zum nächsten Brett. Wird die Kraft knapp, vibriert das Handy.</span></li>
 <li><i>+</i><span><b>Griffkraft:</b> An Hängetrommeln ziehst du die Trommel herum und greifst oben um. An Rädern schwingst du an einer Hand unter dem Rad durch und tippst ganz vorne für das nächste Rad. An der Sprossenleiter tippst du, wenn der Punkt über dir grün ist. Am Boxsack holst du Schwung und greifst das Seil, am Seil tippst du dich hoch. Vom Trapez wischst du nach oben ans Netz und hangelst dich im Takt durch. An der Kurvenrutsche lässt du auf dem letzten Anstieg los, sonst rutschst du zurück.</span></li>
 <li><i>+</i><span><b>Neue Hindernisse:</b> Auf dem Pendel-Stamm balancierst du und wischst nach oben zum Absprung. Am Schleudergang ziehst du nach hinten und lässt los. Beim Hangel-Mikado hältst du dich an senkrechten Stangen fest, rutschst dabei langsam ab und fliegst mit Schwung zur nächsten. Domino-Klötze kippen weg, also nicht stehen bleiben.</span></li>
 <li><i>+</i><span><b>Kamin und Seil:</b> Manche Runden enden nicht am Buzzer auf der Wand, sondern zehn Meter weiter oben. Im Kamin hältst du dich fest und kommst mit kurzem Loslassen und Wiederdrücken Stufe für Stufe hoch. Klötze im Weg schiebst du mit Wischen nach oben weg.</span></li>
 <li><i>+</i><span><b>Geisterläufer:</b> Im Training und beim Parcours des Tages läuft dein bester Lauf als Schatten mit.</span></li>
 <li><i>6</i><span><b>Surfbrett und Trampolin:</b> Am Surfbrett springst du an den Griff, wenn es kippt, und hältst fest. Am Trampolin tippst du genau beim Aufkommen.</span></li>
 <li><i>7</i><span><b>Die Wand:</b> Tippe ganz schnell, jeder Tipp gibt Tempo. Oben tippen zum Greifen, wer zu früh greift, rutscht ab. Drei Versuche.</span></li>
 <li><i>8</i><span><b>Mega-Wand und Split Decision:</b> Hier bleibst du stehen und wählst, nach oben wischen für die obere Karte, nach unten für die untere. Die Mega-Wand ist 5,50 m hoch. Zusätzlich musst du in der gelben Zone vor der Rampe nach oben wischen. Du hast einen Versuch, danach bleibt einer an der normalen Wand. Wer sie schafft, bekommt ${NINJA.MEGA_BONUS} Sekunden Bonus. Bei der Split Decision wählst du zwischen einem Hangel- und einem Balance- oder Sprunghindernis.</span></li>
 <li><i>!</i><span><b>Rettung:</b> Einmal pro Parcours, kurz bevor du stürzt, läuft das Spiel in Zeitlupe. Wische schnell die drei angezeigten Richtungen, am Computer mit den Pfeiltasten. Dann geht es ohne Sturz an einer sicheren Stelle im selben Hindernis weiter, meist kurz vor dem Fehler. Musst du dich dort festhalten, legst du erst den Finger auf, sonst tippst du zum Weitermachen.</span></li>
 <li><i>!</i><span><b>Rettung an der Kante:</b> Kommst du knapp zu tief an einer Plattform an, krallst du dich fest. Von rechts kommen Pfeile: Wische jeden in seine Richtung, solange er in der Mitte steht, am Computer mit den Pfeiltasten. Nach vier richtigen bist du oben, ein Fehler ist erlaubt.</span></li>
 <li><i>⌨</i><span><b>Am Computer:</b> Die Maus wirkt wie der Finger. Leertaste ist Tippen und Halten, Pfeil links und rechts sind das Ziehen, Pfeil hoch und runter das Wischen.</span></li>
 <li><i>10</i><span><b>Münzen und Shop:</b> Münzen gibt es für geschaffte Parcours, Medaillen, Flow, perfekte Absprünge, die Mega-Wand, Bestzeiten, den ersten Lauf des Tages und jede erreichte Turnierrunde. Jeder Bonus zählt pro Parcours nur einmal, danach bringen nur eine bessere Medaille oder mehr Flow als bisher noch etwas. Flow an einem Hindernis, an dem du scheiterst, verfällt. Zufallsparcours zahlen weniger, im Hindernistraining gibt es keine. Im Shop kaufst du damit neue Sachen für deinen Ninja.</span></li>
 <li><i>9</i><span><b>Spielarten:</b> Jeden Tag gibt es einen Parcours des Tages. Im Turnier spielst du sechs Runden am Stück mit drei Leben. Im Training übst du einzelne Hindernisse oder baust dir unter Eigener Parcours deine eigene Strecke: Plätze antippen, Hindernis wählen, mit + verlängern, mit × kürzen, hinten das Ziel festlegen.</span></li>
 <li><i>10</i><span><b>Form und Fähigkeiten:</b> Im Turnier zählt deine Form. Hangeln und Klettern kosten sie, Verschnaufen vor einem Hindernis bringt sie zurück, kostet aber Zeit. Für jede Turnierrunde bekommst du Erfahrung und verbesserst damit Kraft, Ausdauer, Gleichgewicht, Geschick und Fokus. Die Fähigkeiten helfen in allen Spielarten.</span></li></ul>${ninjaDiffRow()}`);ninjaDiffBind(s)}
/* ---------- Erfahrung und Fähigkeiten ---------- */
function ninjaXp(){const x=ninjaSave.get('xp',{xp:0,all:0,sk:ninjaSkZero()});x.sk=Object.assign(ninjaSkZero(),x.sk);return x}
function ninjaXpGive(n){if(!n||ninjaAuto)return 0;const x=ninjaXp();x.xp+=n;x.all+=n;ninjaSave.set('xp',x);return n}
function ninjaXpNext(){const x=ninjaXp();return Math.min(...NINJA_SKILLS.map(k=>x.sk[k.id]<NINJA_SK_MAX?ninjaSkCost(x.sk[k.id]):1e9))}
function ninjaXpFree(){return ninjaXp().xp>=ninjaXpNext()}
function ninjaSkillSheet(){const x=ninjaXp(),lv=ninjaNinjaLevel(x.sk);const s=openSheet(`<div class="sh-head"><h2>Fähigkeiten</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div>
  <p style="text-align:center;margin:0 0 6px"><b>Ninja-Stufe ${lv}</b> · ${x.xp} Erfahrung übrig</p><p style="font-size:13px;opacity:.8;margin:0 0 8px">Erfahrung gibt es nur im Turnier: für jede geschaffte Runde, für Flow und für Hindernisse in der Runde, in der du ausscheidest. Jede Runde bringt beim ersten Mal in der Staffel die volle Erfahrung, danach ein Drittel. Die Fähigkeiten helfen in allen Spielarten.</p>
  <div id="ninjaSk">${NINJA_SKILLS.map(k=>{const l=x.sk[k.id],max=l>=NINJA_SK_MAX,c=ninjaSkCost(l);return`<div class="ninjaSkRow"><div class="ninjaSkHead"><b>${k.name}</b><span>Stufe ${l} von ${NINJA_SK_MAX}</span></div><div class="ninjaSkBar">${'<i class="on"></i>'.repeat(l)}${'<i></i>'.repeat(NINJA_SK_MAX-l)}</div><small>${k.info}</small><button class="${max||x.xp<c?'ghost':'primary'}" data-sk="${k.id}" ${max||x.xp<c?'disabled':''}>${max?'Ausgebaut':'Verbessern · '+c}</button></div>`}).join('')}</div>`);
  s.querySelector('#ninjaSk').onclick=e=>{const b=e.target.closest('[data-sk]');if(!b||b.disabled)return;const y=ninjaXp(),id=b.dataset.sk,c=ninjaSkCost(y.sk[id]);if(y.xp<c||y.sk[id]>=NINJA_SK_MAX)return;y.xp-=c;y.sk[id]++;ninjaSave.set('xp',y);tone(784,.08,'triangle',.06);tone(1175,.14,'triangle',.06,.08);closeSheet();setTimeout(ninjaSkillSheet,60);refreshHome()}}
/* Formbalken im Turnier, beim Verschnaufen groß in der Mitte */
function ninjaFormHud(c,u,W,H,X,Y,S,t){const f=Math.max(0,S.fm/S.fmx),col=f<.2?'#ff5a4e':f<.5?'#ffc857':'#7dffb0',w=Math.min(150,W*.32),x0=14,y0=104;
  c.fillStyle='rgba(6,16,24,.7)';c.fillRect(x0-4,y0-18,w+8,32);c.fillStyle='rgba(255,255,255,.15)';c.fillRect(x0,y0,w,8);c.fillStyle=col;c.fillRect(x0,y0,w*f,8);c.fillStyle='rgba(255,255,255,.55)';c.fillRect(x0+w*NINJA_FORM.LOW-1,y0-2,2,12);
  c.fillStyle='#fff';c.font='600 12px sans-serif';c.textAlign='left';c.fillText('Form '+Math.round(f*100)+' %',x0,y0-5);
  if(!S.rest)return;const bw=Math.min(260,W*.7),bx=(W-bw)/2,by=Math.max(170,H*.24);c.fillStyle='rgba(6,16,24,.78)';c.fillRect(bx-12,by-34,bw+24,86);c.fillStyle='#fff';c.textAlign='center';c.font='700 18px sans-serif';c.fillText('Verschnaufen',W/2,by-10);
  c.fillStyle='rgba(255,255,255,.15)';c.fillRect(bx,by,bw,12);c.fillStyle=col;c.fillRect(bx,by,bw*f,12);c.font='600 13px sans-serif';c.fillStyle=Math.sin(t*5)>-.3?'#ffc857':'rgba(255,200,87,.6)';c.fillText((S.fm>=S.fmx-.05?'Volle Form! ':'+'+ninjaT(S.restT)+' s · ')+(ninjaDesk?'Leertaste zum Weiterlaufen':'Tippen zum Weiterlaufen'),W/2,by+34)}
/* Schriftzug: schräge Blockschrift mit Tempo-Streifen */
function ninjaLogo(anim,run){const cv=$('#logo'),W=HOME.col,H=Math.round(W*5/28),d=Math.min(3,devicePixelRatio||1);cv.style.width=W+'px';cv.style.height=H+'px';cv.width=W*d;cv.height=H*d;const c=cv.getContext('2d'),t0=performance.now();
  (function f(now){if(run!==logoRun)return;const k=anim&&!reduce?Math.min(1,(now-t0)/520):1,e=1-Math.pow(1-k,3);c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H);c.save();c.translate(W/2-(1-e)*W*.5,H/2);c.transform(1,0,-.2,1,0,0);
    c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';const f1=Math.round(H*.5),f2=Math.round(H*.36);
    c.fillStyle='rgba(255,122,42,.85)';for(let i=0;i<3;i++)c.fillRect(-W*.5+i*6,-H*.34+i*H*.2,W*(.2-i*.04)*e,H*.06);
    c.font=`700 ${f1}px 'Pixelify Sans',sans-serif`;c.lineWidth=H*.13;c.strokeStyle='#170a2a';c.strokeText('NINJA GEWINNER',0,-H*.16);const g=c.createLinearGradient(0,-H*.4,0,H*.1);g.addColorStop(0,'#fff6c8');g.addColorStop(.55,'#ffc21a');g.addColorStop(1,'#ff5a1a');c.fillStyle=g;c.fillText('NINJA GEWINNER',0,-H*.16);
    c.font=`700 ${f2}px 'PixNum','Pixelify Sans',sans-serif`;c.lineWidth=H*.1;c.strokeText('2033',W*.3,H*.3);c.fillStyle='#ff2a4a';c.fillText('2033',W*.3,H*.3);c.restore();if(k<1)requestAnimationFrame(f)})(t0)}
/* Vorschau auf der Startseite: Der Testläufer läuft den Parcours des Tages in Dauerschleife */
function ninjaHero(){const run=++heroRun,cv=$('#hero'),c=cv.getContext('2d'),w=HOME.col,h=HOME.hh,d=Math.min(3,devicePixelRatio||1);cv.width=w*d;cv.height=h*d;const C=ninjaToday();let S=ninjaNew(7,{course:C}),cam=S.x-3,cy=0,last=performance.now(),acc=0,hold=0;
  (function f(now){if(run!==heroRun||!$('#home').classList.contains('on'))return;const dt=Math.min(.05,(now-last)/1000);last=now;acc+=dt;while(acc>=NINJA.H){acc-=NINJA.H;ninjaTick(S,ninjaBot(S))}S.ev.length=0;if(S.done&&(hold+=dt)>1.6){S=ninjaNew(7,{course:C});hold=0;cam=S.x-3}
    cam+=(S.x-3-cam)*Math.min(1,dt*6);cy+=(Math.max(0,S.y-2)-cy)*Math.min(1,dt*4);c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);c.save();c.beginPath();c.rect(0,0,w,h);c.clip();ninjaDraw(c,w,h,S,cam,now/1000,[],false,cy);c.restore();if(!reduce)requestAnimationFrame(f)})(last)}
function ninjaHome(){const db=ninjaSave.get('bday',0),dd=db&&db.date===today()?db.t:0,C=ninjaToday(),ts=ninjaTourSave();$('#ninjaSkTag').hidden=!ninjaXpFree();
  $('#ninjaBest').textContent=[`Heute ${C.zones.length} Hindernisse`,dd?'Bestzeit heute '+ninjaT(dd)+' s':'',ts.wins?ts.wins+'× Turniersieg':'',ninjaCoins()+' Münzen',NINJA.DIFF[ninjaDiff()].name].filter(Boolean).join(' · ')}
$('#ninjaPlay').onclick=()=>ninjaStart('day');$('#ninjaTourBtn').onclick=ninjaTourSheet;$('#ninjaTrain').onclick=ninjaTrainSheet;$('#ninjaRnd').onclick=()=>ninjaStart('rnd');$('#ninjaLookBtn').onclick=ninjaEditor;$('#ninjaShopBtn').onclick=ninjaShop;$('#ninjaRules').onclick=ninjaHelp;
$('#ninjaBack').innerHTML=I.back;$('#ninjaBack').onclick=()=>{ninjaStop();show('home')};
Shell.register({id:'ninja',name:'Ninja Gewinner 2033',tagline:'Trainiere für den Parcours',logo:ninjaLogo,hero:ninjaHero,help:ninjaHelp,records:ninjaRecords,onHome:ninjaHome,
  onShow(id){if(id!=='ninja')ninjaStop()},
  onBack(){if(!$('#ninja').classList.contains('on'))return false;ninjaStop();show('home');return true},
  onResize(){},onWake(){if(ninjaS)ninjaLast=performance.now()},settingsRows:()=>ninjaDiffRow()+ninjaStilZeile(),settingsBind:s=>{ninjaDiffBind(s);ninjaStilBind(s)}});

/* Anzeige an den Wirbelhindernissen: Bogen wie beim Balken (weißer Punkt rechts heißt zu langsam, links zu schnell), daneben der Taktpunkt, der im Soll-Tempo gegen den Uhrzeigersinn kreist.
   Am Ende ein Pfeil nach oben, grün, solange der Absprung auf die Plattform klappt. */
function ninjaSpinGauge(c,u,X,Y,S){const b=S.C.bars[S.bar],G=NINJA_SPIN,kork=S.mode==='kork',[gx,gy]=kork?[b.x,b.y+1.8]:ninjaSpinC(b,S.rws),cx=X(gx),cy=Y(gy+(kork?0:b.R+1.15)),r=u*.7;
  if(kork){/* vor dem Träger: dunkles Feld dahinter, sonst geht die Anzeige unter */c.fillStyle='rgba(6,16,24,.72)';c.beginPath();if(c.roundRect)c.roundRect(cx-u*1.75,cy-u*1.02,u*3.75,u*1.55,u*.3);else c.rect(cx-u*1.75,cy-u*1.02,u*3.75,u*1.55);c.fill()}
  c.lineWidth=u*.09;c.strokeStyle='rgba(255,90,78,.8)';c.beginPath();c.arc(cx,cy,r,Math.PI*1.2,Math.PI*1.8);c.stroke();c.strokeStyle='rgba(125,255,176,.9)';c.beginPath();c.arc(cx,cy,r,Math.PI*1.38,Math.PI*1.62);c.stroke();
  const a=Math.PI*1.5+Math.max(-1,Math.min(1,S.rwl))*.94;c.fillStyle='#fff';c.beginPath();c.arc(cx+Math.cos(a)*r,cy+Math.sin(a)*r,u*.11,0,7);c.fill();
  c.font=`700 ${Math.round(u*.3)}px sans-serif`;c.textAlign='center';if(S.rwe<0&&Math.abs(S.rwl)>.3){c.fillStyle=S.rwl>0?'#ffc857':'#58e6ff';c.fillText(S.rwl>0?'schneller':'langsamer',cx,cy+u*.35)}
  const tx=cx+r+u*.75,ty=cy-r*.35,tr=u*.32,p=S.rwp||0;c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=u*.04;c.beginPath();c.arc(tx,ty,tr,0,7);c.stroke();
  c.strokeStyle='rgba(255,255,255,.5)';c.beginPath();c.arc(tx,ty,tr*1.35,-.4,-1.4,true);c.stroke();c.fillStyle='#ffc857';c.beginPath();c.arc(tx+Math.cos(p)*tr,ty-Math.sin(p)*tr,u*.09,0,7);c.fill();
  const left=kork?9:b.x1-b.x0-S.rws;if(S.rwe>=0||left<=G.ZONE){const tti=kork?S.sdT+NINJA_KO.T1+NINJA_KO.T2-S.t:S.rwe>=0?S.rwe-S.t:left/Math.max(.3,S.rwv),ok=kork?Math.abs(tti)<=S.D.jolt*NINJA_KO.J:tti<=G.PRE&&-tti<=(G.POST[S.D.id]||.42),ax=cx-r-u*.7,ay=cy-r*.2;
    c.fillStyle=ok?'#7dffb0':'rgba(255,255,255,.3)';c.beginPath();c.moveTo(ax,ay-u*.42);c.lineTo(ax+u*.28,ay-u*.08);c.lineTo(ax+u*.1,ay-u*.08);c.lineTo(ax+u*.1,ay+u*.32);c.lineTo(ax-u*.1,ay+u*.32);c.lineTo(ax-u*.1,ay-u*.08);c.lineTo(ax-u*.28,ay-u*.08);c.fill()}}
