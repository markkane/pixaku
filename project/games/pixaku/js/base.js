/* ---------- Pixaku: Grunddaten und Zeichenhelfer, die nur dieses Spiel braucht ---------- */
const DIFFS=[
 {id:'easy',name:'Entspannt',max:6,color:true,check:true,desc:'Kleine Blöcke, farbige Zahlen, und falsch gesetzte Rechtecke werden rot markiert.'},
 {id:'normal',name:'Klassisch',max:12,color:true,check:false,desc:'Blöcke bis 12 Felder. Die farbigen Zahlen verraten, welche Farbe ein Block bekommt.'},
 {id:'hard',name:'Knifflig',max:20,color:false,check:false,desc:'Blöcke bis 20 Felder. Die Farbe zeigt sich erst, wenn ein Rechteck passt.'},
 {id:'master',name:'Meister',max:32,color:false,check:false,desc:'Blöcke bis 32 Felder, farblose Zahlen und keine Tipps.'}];
const SCENES=[{id:'pixling',name:'Pixling',gen:(S,r)=>pixling(S,S,r)},{id:'mosaik',name:'Mosaik',gen:(S,r)=>mosaic(S,S,r)},{id:'sunset',name:'Abendsee',gen:sceneSunset},
 {id:'planet',name:'Ringplanet',gen:scenePlanet},{id:'skyline',name:'Nachtstadt',gen:sceneSkyline},{id:'mandala',name:'Mandala',gen:sceneMandala},
 {id:'synth',name:'Neonsonne',gen:sceneSynth},{id:'palme',name:'Palmeninsel',gen:scenePalm},{id:'gipfel',name:'Gipfel',gen:sceneGipfel},{id:'turm',name:'Leuchtturm',gen:sceneLeuchtturm},{id:'bogen',name:'Regenbogen',gen:sceneRegenbogen},{id:'riff',name:'Riff',gen:sceneRiff},
 {id:'wueste',name:'Wüste',gen:sceneWueste},{id:'vulkan',name:'Vulkan',gen:sceneVulkan},{id:'polar',name:'Polarlicht',gen:scenePolarlicht},{id:'ballons',name:'Ballons',gen:sceneBallons},{id:'kacheln',name:'Kacheln',gen:sceneKacheln},{id:'wellen',name:'Wellen',gen:sceneWellen},
 /* Weitere Szenen aus szenen.js. Neue immer hinten anhängen, das Tagesrätsel mit Sonderregel zieht nur aus den alten */
 ...PIXAKU_SZENEN];
const SIZES=[6,8,10,12,16,20,24,32,48,64,100,150,200];
let cfg=Object.assign({motif:'katze',size:3,diff:'normal',pal:'orig'},store.get('cfg',{}));
let uploadSrc=null,seed=(Math.random()*2**32)>>>0;
const enc=c=>{let s='';for(let i=0;i<c.length;i+=8192)s+=String.fromCharCode.apply(null,Array.from(c.subarray(i,i+8192),v=>48+v));return s};
const dec=s=>{const c=new Uint8Array(s.length);for(let i=0;i<s.length;i++)c[i]=s.charCodeAt(i)-48;return c};
const inkCache={};const inkOn=h=>inkCache[h]||(inkCache[h]=lumOf(h)>150?'#0b1a24':'#ffffff');
function paintImg(cv,img){cv.width=img.W;cv.height=img.H;const c=cv.getContext('2d'),d=c.createImageData(img.W,img.H),rgb=img.colors.map(hex2rgb);
  for(let i=0;i<img.cells.length;i++){const p=rgb[img.cells[i]];d.data[i*4]=p[0];d.data[i*4+1]=p[1];d.data[i*4+2]=p[2];d.data[i*4+3]=255}c.putImageData(d,0,0);return cv}
/* Rundes Rechteck nach dem gewählten Look und ein Glasstein mit sichtbarer Vorderkante */
function rr(c,x,y,w,h,r){r*=RND;c.beginPath();if(r<=.5){c.rect(x,y,w,h);return}r=Math.min(r,w/2,h/2);c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
const shade=(h,f)=>{const c=hex2rgb(h);return rgb2hex(c[0]*f,c[1]*f,c[2]*f)};
function cubo(c,x,y,w,h,col,s,k){if(SKIN==='rund'||k<.05){glasTile(c,x,y,w,h,col,s,k,1,1);return}
  const d=Math.min(h*.3,s*.2)*k,g=Math.min(2,s*.035)*k;c.fillStyle=shade(col,.42);glasPath(c,x+g,y+h*.5,w-2*g,h*.5-g,s*.15*k);c.fill();c.fillStyle=shade(col,.8);c.fillRect(x+g+s*.12,y+h-g-Math.max(1,d*.22),w-2*g-s*.24,Math.max(.6,d*.14));glasTile(c,x,y,w,h-d,col,s,k,1,1)}
