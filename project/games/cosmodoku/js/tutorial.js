/* ================= Cosmodoku: Einführung in vier Schritten =================
   Ein kleiner Fall mit vier Leuten. Jeder Schritt erklärt eine Sache, ein Feld leuchtet, und sobald man es richtig macht, geht es weiter. */
const COSMODOKU_TUT_STEPS=[
  {cur:0,cell:1,txt:'Hinweis 1 sagt: Vega war im Labor. Im Labor ist nur ein Feld frei, das andere sperrt das Mikroskop. Vega ist unten schon gewählt. Tippe zweimal schnell auf das leuchtende Feld, um sie dorthin zu setzen.',
   done:g=>g.st.place.Vega===1},
  {cur:0,cell:2,txt:'In jeder Zeile und jeder Spalte steht genau eine Person. Vegas Zeile ist also voll. Tippe einmal auf das leuchtende Feld, um dir dort ein ✕ zu merken: Hier stand niemand.',
   done:g=>!!g.st.marks[2]},
  {cur:1,cell:7,txt:'Hinweis 2: Orion stand direkt neben der Steuerkonsole. Neben ihr liegen zwei Felder, eines hast du gerade ausgeschlossen. Orion ist gewählt, setz ihn mit zwei schnellen Tipps auf das andere.',
   done:g=>g.st.place.Orion===7},
  {cur:2,cell:null,txt:'Jetzt du: Lyra und Atlas fehlen noch. Hinweis 3 hilft bei Lyra, und für Atlas bleibt am Ende nur ein Feld. Danach fragt der Fall, wer allein in der Werkstatt war.',
   done:()=>false}];
function cosmodokuTutStart(){cosmodokuSave.del('sv.tut');cosmodokuOpen('tut');cosmodokuG.tut=-1;cosmodokuTutCheck()}
function cosmodokuTutShow(){const g=cosmodokuG,k=g.tut,S=COSMODOKU_TUT_STEPS[k];
  $('#cosmodokuCoachStep').textContent=`Einführung · Schritt ${k+1} von ${COSMODOKU_TUT_STEPS.length}`;$('#cosmodokuCoachTxt').textContent=S.txt;
  g.tutCell=S.cell;g.st.cur=S.cur;cosmodokuClues();cosmodokuFocus()}
function cosmodokuTutCheck(){const g=cosmodokuG;if(!g||g.def.mode!=='tut'||g.st.won)return;let k=g.tut==null?-1:g.tut;
  if(k<0)k=0;while(k<COSMODOKU_TUT_STEPS.length-1&&COSMODOKU_TUT_STEPS[k].done(g))k++;if(k!==g.tut){g.tut=k;if(k>0)sfx.tick();cosmodokuTutShow()}}
function cosmodokuTutEnd(){cosmodokuSave.set('tut',1);$('#cosmodokuCoach').hidden=true}
function cosmodokuTutWin(s,ep){cosmodokuTutEnd();
  s.innerHTML=`<div class="sh-head"><h2>Fall gelöst</h2></div><p class="story">${ep}</p>
  <h3>Was du sonst noch brauchst</h3><ul class="rules">
  <li><i>1</i><span>„Hinweise“ zeigt alle Hinweise auf einmal. Ein Tipp auf einen Hinweis hakt ihn ab.</span></li>
  <li><i>2</i><span>„Prüfen“ zeigt dir, ob eine gesetzte Person falsch steht. Das kostet keinen Stern.</span></li>
  <li><i>3</i><span>„Tipp“ verrät zuerst den Raum einer Person und beim zweiten Mal ihr Feld. Er kostet den dritten Stern.</span></li>
  <li><i>4</i><span>„Legende“ erklärt Farben und Objekte. Ein Tipp auf die Uhr macht Pause.</span></li></ul>
  <div class="btns"><button class="primary" id="cosmodokuTutGo">Zur Kampagne</button></div>`;
  s.querySelector('#cosmodokuTutGo').onclick=()=>{closeSheet();cosmodokuG=null;cosmodokuSave.set('cur',null);$('#cosmodokuCamp').onclick()}}
$('#cosmodokuCoachSkip').onclick=()=>{cosmodokuTutEnd();cosmodokuG=null;cosmodokuSave.set('cur',null);$('#cosmodokuCamp').onclick()};
/* Wer zum ersten Mal Kampagne oder Heute öffnet, beginnt mit der Einführung */
const cosmodokuNeedTut=()=>!cosmodokuSave.get('tut',0)&&!Object.keys(cosmodokuCampGet().lv).length&&!cosmodokuStats().solved;
