/* ================= Cosmodoku: Einführung in vier Schritten =================
   Ein kleiner Fall mit vier Leuten. Jeder Schritt erklärt eine Sache, ein Feld leuchtet, und sobald man es richtig macht, geht es weiter.
   Die Texte der Schritte stehen in der Sprachdatei unter cosmodoku.tutorial.<nummer>. */
const COSMODOKU_TUT_STEPS=[
  {cur:0,cell:1,
   done:g=>g.st.place.Vega===1},
  {cur:0,cell:2,
   done:g=>!!g.st.marks[2]},
  {cur:1,cell:7,
   done:g=>g.st.place.Orion===7},
  {cur:2,cell:null,
   done:()=>false}];
function cosmodokuTutStart(){cosmodokuSave.del('sv.tut');cosmodokuOpen('tut');cosmodokuG.tut=-1;cosmodokuTutCheck()}
function cosmodokuTutShow(){const g=cosmodokuG,k=g.tut,S=COSMODOKU_TUT_STEPS[k];
  $('#cosmodokuCoachStep').textContent=cosmodokuT('tutorial.schritt',{nr:k+1,n:COSMODOKU_TUT_STEPS.length});$('#cosmodokuCoachTxt').textContent=cosmodokuT('tutorial.'+k);
  g.tutCell=S.cell;g.st.cur=S.cur;cosmodokuClues();cosmodokuFocus()}
function cosmodokuTutCheck(){const g=cosmodokuG;if(!g||g.def.mode!=='tut'||g.st.won)return;let k=g.tut==null?-1:g.tut;
  if(k<0)k=0;while(k<COSMODOKU_TUT_STEPS.length-1&&COSMODOKU_TUT_STEPS[k].done(g))k++;if(k!==g.tut){g.tut=k;if(k>0)sfx.tick();cosmodokuTutShow()}}
function cosmodokuTutEnd(){cosmodokuSave.set('tut',1);$('#cosmodokuCoach').hidden=true}
function cosmodokuTutWin(s,ep){cosmodokuTutEnd();
  s.innerHTML=`<div class="sh-head"><h2>${cosmodokuTH('ui.fall_geloest')}</h2></div><p class="story">${I18n.esc(ep)}</p>
  <h3>${cosmodokuTH('tutorial.mehr')}</h3><ul class="rules">${[1,2,3,4].map(n=>`<li><i>${n}</i><span>${cosmodokuTH('tutorial.mehr_'+n)}</span></li>`).join('')}</ul>
  <div class="btns"><button class="primary" id="cosmodokuTutGo">${cosmodokuTH('ui.zur_kampagne')}</button></div>`;
  s.querySelector('#cosmodokuTutGo').onclick=()=>{closeSheet();cosmodokuG=null;cosmodokuSave.set('cur',null);$('#cosmodokuCamp').onclick()}}
$('#cosmodokuCoachSkip').onclick=()=>{cosmodokuTutEnd();cosmodokuG=null;cosmodokuSave.set('cur',null);$('#cosmodokuCamp').onclick()};
/* Wer zum ersten Mal Kampagne oder Heute öffnet, beginnt mit der Einführung */
const cosmodokuNeedTut=()=>!cosmodokuSave.get('tut',0)&&!Object.keys(cosmodokuCampGet().lv).length&&!cosmodokuStats().solved;
