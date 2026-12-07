/* ================= Texte und Sprachen =================
   Jedes Spiel legt seine Texte als flache JSON-Datei je Sprache in seinen Ordner: games/<kennung>/i18n/<sprache>.json.
   Schlüssel beginnen mit der Kennung des Spiels, zum Beispiel "cosmodoku.crew.vega.name". Ein Schlüssel ist ein ganzer Satz,
   nie ein Baustein, aus dem Code Sätze zusammensetzt.
   Der Bau schreibt die Dateien als <script type="application/json" data-i18n="de"> in die Seite; in Node lädt man sie mit add().

   Platzhalter im Text:
     {name}    Wert, den der Code beim Aufruf übergibt, etwa t('x.y', {person: 'Vega'})
     {@schlüssel}  Verweis auf einen anderen Text derselben Sprache. Ohne Punkt gilt die Kurzform des Spiels, die es mit
               I18n.alias() festlegt (bei Cosmodoku ist {@vega} der Name von Vega).
     **fett**  das einzige Markup; nur html() macht daraus <b>, t() lässt es weg.
   Sonderfälle: t(key, vars, sub) sucht zuerst key + '.' + sub, dann key. So kann eine Sprache für ein einzelnes Objekt
   einen eigenen Satz anlegen, ohne dass der Code Grammatik kennt.
   Mehrzahl: tn(key, n, vars) wählt key_one, key_other … nach Intl.PluralRules und setzt {n} mit Intl.NumberFormat ein.
   Fehlt ein Schlüssel, gilt Deutsch; fehlt er auch dort, steht der Schlüssel selbst da und die Konsole warnt einmal. */
const I18n=(()=>{
  const D={},alias={},warned=new Set();let lang='de',loaded=false;
  const add=(l,o)=>{D[l]=Object.assign(D[l]||{},o)};
  /* Texte aus der Seite holen, sobald sie zum ersten Mal gebraucht werden */
  function load(){if(loaded)return;loaded=true;if(typeof document==='undefined')return;
    for(const el of document.querySelectorAll('script[type="application/json"][data-i18n]'))add(el.dataset.i18n,JSON.parse(el.textContent))}
  function raw(key){load();const v=D[lang]&&D[lang][key];if(v!=null)return v;const d=D.de&&D.de[key];if(d!=null)return d;return null}
  function find(key,sub){if(sub!=null){const s=raw(key+'.'+sub);if(s!=null)return s}const v=raw(key);
    if(v==null&&!warned.has(key)){warned.add(key);if(typeof console!=='undefined')console.warn('Text fehlt: '+key)}return v}
  const refKey=(x,from)=>{if(x.includes('.'))return x;const f=alias[from.split('.')[0]];return f?f(x):x};
  /* Der Satz als Folge von Teilen: Text (string), Wert {name, value} oder Verweis {ref, text} */
  function parts(key,vars,sub,depth){const s=find(key,sub);if(s==null)return[key];const out=[];let last=0;
    s.replace(/\{(@?)([\w.\-]+)\}/g,(m,at,name,i)=>{if(i>last)out.push(s.slice(last,i));last=i+m.length;
      if(at){const rk=refKey(name,key);out.push({ref:rk,text:(depth||0)>4?rk:text(rk,vars,null,(depth||0)+1)})}
      else if(vars&&name in vars)out.push({name,value:vars[name]});else out.push(m);return m});
    if(last<s.length)out.push(s.slice(last));return out}
  const plain=p=>typeof p==='string'?p:'ref'in p?p.text:String(p.value);
  function text(key,vars,sub,depth){return parts(key,vars,sub,depth).map(plain).join('')}
  const t=(key,vars,sub)=>text(key,vars,sub).replace(/\*\*/g,'');
  const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  /* Für HTML-Vorlagen: Text wird maskiert, **fett** wird <b>. render(teil) darf für Werte und Verweise eigenes HTML liefern. */
  function html(key,vars,render,sub){let h=parts(key,vars,sub).map(p=>{const r=typeof p!=='string'&&render?render(p):null;return r!=null?r:esc(plain(p))}).join('');
    return h.replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>')}
  function tn(key,n,vars,sub){const v=Object.assign({},vars,{n:new Intl.NumberFormat(lang).format(n)}),form=new Intl.PluralRules(lang).select(n);
    return raw(key+'_'+form)!=null?t(key+'_'+form,v,sub):t(key+'_other',v,sub)}
  /* Statische Texte der Seite: Elemente mit data-i18n="schlüssel" bekommen ihren Text als reinen Text. Hat das Element weitere Kinder
     (Symbol, Zähler), steht der Text an der Stelle eines leeren Kommentars <!----> oder des vorhandenen Textes. data-i18n-label setzt aria-label. */
  function apply(root){if(typeof document==='undefined')return;
    for(const el of (root||document).querySelectorAll('[data-i18n]:not(script)')){const txt=t(el.dataset.i18n);
      if(!el.children.length){el.textContent=txt;continue}const n=[...el.childNodes].find(x=>x.nodeType===8||x.nodeType===3&&x.textContent.trim());
      if(n)n.replaceWith(document.createTextNode(txt));else el.append(txt)}
    for(const el of (root||document).querySelectorAll('[data-i18n-label]'))el.setAttribute('aria-label',t(el.dataset.i18nLabel))}
  return{add,t,tn,parts,html,esc,apply,has:key=>raw(key)!=null,
    alias:(ns,f)=>{alias[ns]=f},keys:l=>(load(),Object.keys(D[l||lang]||{})),
    lang:()=>lang,setLang:l=>{lang=l}}
})();
const t=I18n.t,tn=I18n.tn;
if(typeof module!=='undefined')module.exports=I18n;
