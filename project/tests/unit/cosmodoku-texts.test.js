/* Regeltests für die Texte von Cosmodoku (games/cosmodoku/i18n/de.json): jeder benutzte Schlüssel existiert, keiner liegt ungenutzt herum,
   kein Text enthält Markup, Verweise lösen sich auf, Er- und Ich-Form der Hinweise haben dieselben Platzhalter, die Oberfläche enthält keinen festen Text. */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..','..'),G=path.join(ROOT,'games','cosmodoku'),rd=p=>fs.readFileSync(p,'utf8');
const missing=[],w=console.warn;console.warn=m=>{if(/^Text fehlt/.test(m))missing.push(m);else w(m)};
const C=require(path.join(G,'core.js')),{COSMODOKU_PLACES}=require(path.join(G,'missions.js'));
const DE=JSON.parse(rd(path.join(G,'i18n','de.json'))),KEYS=Object.keys(DE);
const files=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?(e.name==='i18n'||e.name==='fonts'?[]:files(path.join(d,e.name))):/\.(js|html)$/.test(e.name)?[path.join(d,e.name)]:[]);
const SRC=files(G).map(f=>[f,rd(f)]);
/* Schlüssel, die der Code wörtlich nennt */
/* Erstes Argument eines Aufrufs bis zum ersten Komma oder zur schließenden Klammer: alle Zeichenketten darin sind Schlüssel (auch in a?'x':'y') */
const firstArg=(s,i)=>{let d=0,j=i;for(;j<s.length;j++){const c=s[j];if(c==='('||c==='['||c==='{')d++;else if(c===')'||c===']'||c==='}'){if(!d)break;d--}else if(c===','&&!d)break}return s.slice(i,j)};
const literal=new Set();for(const[,s]of SRC){for(const m of s.matchAll(/cosmodoku(T|TH|Tn|BookT|BookH)\(/g)){const pre='cosmodoku.'+(m[1].startsWith('Book')?'buch.':'');
    for(const q of firstArg(s,m.index+m[0].length).matchAll(/'([\w.\-]+)'/g))if(!q[1].endsWith('_')&&!q[1].endsWith('.')&&(m[1].startsWith('Book')||q[1].includes('.')))literal.add(pre+q[1])}
  for(const m of s.matchAll(/'((?:ui|buch|tutorial|hilfe|teilen)\.[\w.\-]+)'/g))if(!m[1].endsWith('_'))literal.add('cosmodoku.'+m[1]);
  for(const m of s.matchAll(/'(cosmodoku\.[\w.\-]+)'/g))literal.add(m[1]);for(const m of s.matchAll(/data-i18n(?:-label)?="([\w.\-]+)"/g))literal.add(m[1]);
  for(const m of s.matchAll(/\{H\("([\w.\-]+)"\)\}|\{L\("([\w.\-]+)"\)\}/g))literal.add('cosmodoku.'+(m[1]||m[2]))}
/* Familien, deren Schlüssel der Code aus Kennungen baut (Module, Objekte, Personen, Fälle …) */
const FAMILY=/^cosmodoku\.(modul|objekt|ziel|frage|ort|crew|sternbild|erfolg|sonderregel|fall|hinweis|deck|stufe|wochentag|monat)\.|^cosmodoku\.(tutorial\.\d|tutorial\.mehr_\d|hilfe\.\d|ui\.stat_|buch\.chip_|buch\.umschlag_\d|ui\.(regel|grundregel)_|buch\.regel_(basis|decks|geteilt|voll)$|buch\.(sonder|neu)_|wort\.)/;
test('Alle Texte werden beim Laden gefunden',()=>{for(const p of COSMODOKU_PLACES)for(const m of p.missions){const P=C.cosmodokuPrep(m.def);for(const cl of m.def.clues){C.cosmodokuClueText(P,cl);if(!cl.own)C.cosmodokuClueText(P,cl,null,true)}}
  assert.deepEqual(missing,[],'fehlende Schlüssel')});
test('Jeder wörtlich benutzte Schlüssel existiert',()=>{const base=k=>k.replace(/_(one|other)$/,'');const have=new Set(KEYS.flatMap(k=>[k,base(k)]));
  assert.deepEqual([...literal].filter(k=>!have.has(k)&&!/[\.]$/.test(k)).sort(),[])});
test('Kein Schlüssel liegt ungenutzt herum',()=>{const unused=KEYS.filter(k=>!literal.has(k)&&!literal.has(k.replace(/_(one|other)$/,''))&&!FAMILY.test(k));assert.deepEqual(unused,[])});
test('Familien sind vollständig: jedes Modul, Objekt, Ziel, jede Person, jeder Ort und Fall hat seine Texte',()=>{const has=k=>assert.ok('cosmodoku.'+k in DE,'fehlt: '+k);
  for(const k of Object.keys(C.COSMODOKU_MODS))['name','im'].forEach(f=>has(`modul.${k}.${f}`));
  for(const[k,o]of Object.entries(C.COSMODOKU_OBJS)){['name','neben','dativ'].forEach(f=>has(`objekt.${k}.${f}`));if(!o.block)has(`objekt.${k}.auf`)}
  for(const k of Object.keys(C.COSMODOKU_GOALS))['frage','regel','anklage','tat','frage_paar','regel_paar','anklage_paar','tat_paar'].forEach(f=>has(`ziel.${k}.${f}`));
  for(const k of Object.keys(C.COSMODOKU_QKIND))['frage','regel','anklage',k==='zahl'?'loesung_one':'loesung'].forEach(f=>has(`frage.${k}.${f}`));
  for(const c of C.COSMODOKU_CREW)['name','rolle','eigenheit'].forEach(f=>has(`crew.${c.id.toLowerCase()}.${f}`));
  /* Außentexte gehören zum Thema (Mars, Ares, Erde …), ein Ort wie die Rückreise wechselt sein Thema je Fall */
  for(const k of Object.keys(C.COSMODOKU_THEMES))['aussen_name','aussen_regel','aussen_hinweis'].forEach(f=>has(`ort.${k}.${f}`));
  for(const p of COSMODOKU_PLACES){['name','station','regel','regeltext','einleitung','abschluss','vorspann'].forEach(f=>has(`ort.${p.id}.${f}`));for(const m of p.missions)['titel','logbuch','bordbericht'].forEach(f=>has(`fall.${m.id}.${f}`))}
  for(const s of C.COSMODOKU_SKY)['name','sichtbar','sage','fakt','im','vom'].forEach(f=>has(`sternbild.${s.id}.${f}`))});
test('Kein Text enthält Markup, jeder Verweis löst sich auf',()=>{for(const[k,v]of Object.entries(DE)){assert.ok(!/[<>&]/.test(v),k+' enthält < > oder &');
  for(const m of v.matchAll(/\{@([\w.\-]+)\}/g)){const r=m[1].includes('.')?m[1]:'cosmodoku.crew.'+m[1]+'.name';assert.ok(r in DE,k+': Verweis ins Leere '+m[0])}}});
test('Er- und Ich-Form der Hinweise haben dieselben Platzhalter',()=>{const vars=s=>[...s.matchAll(/\{(\w+)\}/g)].map(m=>m[1]).filter(x=>x!=='person').sort().join();
  for(const k of Object.keys(C.COSMODOKU_HINT)){const a=DE['cosmodoku.hinweis.'+C.COSMODOKU_HINT[k]],b=DE['cosmodoku.hinweis.ich.'+C.COSMODOKU_HINT[k]];assert.ok(a&&b,k);assert.equal(vars(a),vars(b),k)}});
test('Die Oberfläche von Cosmodoku enthält keinen festen Text',()=>{for(const f of['menu.html','screens.html']){const t=rd(path.join(G,'html',f)).replace(/<!--[\s\S]*?-->/g,'').replace(/<[^>]*>/g,' ');
  assert.deepEqual(t.match(/[A-Za-zÄÖÜäöüß]{2,}/g)||[],[],f)}});
test.after(()=>{console.warn=w});
