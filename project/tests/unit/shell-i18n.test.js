/* Regeltests für die Textfunktion des Rahmens (shell/js/i18n.js): Platzhalter, Verweise, Sonderfälle, Mehrzahl, Maskierung */
const test=require('node:test'),assert=require('node:assert/strict'),path=require('path');
const load=()=>{delete require.cache[require.resolve(path.join(__dirname,'..','..','shell','js','i18n.js'))];return require(path.join(__dirname,'..','..','shell','js','i18n.js'))};
const D={'spiel.crew.vega.name':'Vega','spiel.satz':'{person} stand neben {objekt}.','spiel.satz.koje':'{person} lag in {objekt}.','spiel.ref':'{@vega} und {@spiel.crew.vega.name}',
  'spiel.fett':'**Achtung:** {x}','spiel.zahl_one':'{n} Stern','spiel.zahl_other':'{n} Sterne','spiel.nur_de':'Nur deutsch'};
test('Platzhalter, Verweise und Kurzform',()=>{const I=load();I.add('de',D);I.alias('spiel',x=>'spiel.crew.'+x+'.name');
  assert.equal(I.t('spiel.satz',{person:'Lyra',objekt:'einer Koje'}),'Lyra stand neben einer Koje.');
  assert.equal(I.t('spiel.ref'),'Vega und Vega');
  assert.equal(I.t('spiel.satz',{person:'Lyra'}),'Lyra stand neben {objekt}.','fehlender Wert bleibt sichtbar')});
test('Sonderfall: ein speziellerer Schlüssel geht vor',()=>{const I=load();I.add('de',D);
  assert.equal(I.t('spiel.satz',{person:'A',objekt:'einer Koje'},'koje'),'A lag in einer Koje.');assert.equal(I.t('spiel.satz',{person:'A',objekt:'einem Sitz'},'sitz'),'A stand neben einem Sitz.')});
test('Mehrzahl über Intl.PluralRules',()=>{const I=load();I.add('de',D);assert.equal(I.tn('spiel.zahl',1),'1 Stern');assert.equal(I.tn('spiel.zahl',3),'3 Sterne');assert.equal(I.tn('spiel.zahl',1200),'1.200 Sterne')});
test('HTML: Text wird maskiert, nur **fett** wird zu <b>, Werte lassen sich eigens zeichnen',()=>{const I=load();I.add('de',D);
  assert.equal(I.html('spiel.fett',{x:'<script>'}),'<b>Achtung:</b> &lt;script&gt;');
  assert.equal(I.html('spiel.satz',{person:'Vega',objekt:'a&b'},p=>p.name==='person'?'<i>'+p.value+'</i>':null),'<i>Vega</i> stand neben a&amp;b.');
  assert.equal(I.t('spiel.fett',{x:'y'}),'Achtung: y','t() lässt die Sterne weg')});
test('Teile: Werte und Verweise bleiben als Objekte erkennbar',()=>{const I=load();I.add('de',D);I.alias('spiel',x=>'spiel.crew.'+x+'.name');
  const p=I.parts('spiel.ref');assert.deepEqual(p[0],{ref:'spiel.crew.vega.name',text:'Vega'});assert.equal(p[1],' und ')});
test('Rückfall auf Deutsch und fehlende Schlüssel',()=>{const I=load();I.add('de',D);I.add('en',{'spiel.satz':'{person} was next to {objekt}.'});I.setLang('en');
  assert.equal(I.t('spiel.satz',{person:'Vega',objekt:'a bunk'}),'Vega was next to a bunk.');assert.equal(I.t('spiel.nur_de'),'Nur deutsch');
  const w=console.warn;let n=0;console.warn=()=>n++;try{assert.equal(I.t('spiel.gibtsnicht'),'spiel.gibtsnicht');I.t('spiel.gibtsnicht')}finally{console.warn=w}assert.equal(n,1,'einmal gewarnt');
  assert.ok(I.has('spiel.satz')&&!I.has('spiel.gibtsnicht'))});
