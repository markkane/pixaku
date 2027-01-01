/* Pixaku: Zufall, Farben, Motive und der Rätselgenerator */
const test=require('node:test'),assert=require('node:assert/strict');
const {P,sha,golden}=require('./helpers.js');
test('Zufallsgenerator liefert bei gleichem Startwert die gleiche Folge im Bereich 0 bis 1',()=>{const a=P.mulberry32(42),b=P.mulberry32(42),c=P.mulberry32(43);let diff=false;for(let i=0;i<50;i++){const x=a(),y=b();assert.equal(x,y);assert.ok(x>=0&&x<1);if(c()!==x)diff=true}assert.ok(diff)});
test('Text-Hash ist stabil',()=>{assert.equal(P.hashStr('pixaku'),P.hashStr('pixaku'));assert.notEqual(P.hashStr('a'),P.hashStr('b'))});
test('Jedes Motiv ergibt ein Bild mit gültigen Farbnummern',()=>{assert.ok(P.SPRITES.length>=20);for(const s of P.SPRITES){const img=P.spriteImage(s);assert.ok(img.W>=6&&img.H>=6);assert.equal(img.cells.length,img.W*img.H);for(const c of img.cells)assert.ok(c>=0&&c<img.colors.length)}});
test('Rätsel: Rechtecke decken das Bild lückenlos und ohne Überlappung, jedes ist einfarbig und enthält sein Zahlenfeld',async()=>{for(const k of [0,5,11,17]){for(const max of [6,12]){const img=P.spriteImage(P.SPRITES[k]),p=await P.buildPuzzle(img,max,P.mulberry32(7+k)),seen=new Uint8Array(p.W*p.H);
      for(const r of p.rects){assert.ok(r.w*r.h<=max,'zu groß');assert.ok(r.cx>=r.x&&r.cx<r.x+r.w&&r.cy>=r.y&&r.cy<r.y+r.h);const col=p.cells[r.y*p.W+r.x];for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++){const i=y*p.W+x;assert.equal(seen[i],0);seen[i]=1;assert.equal(p.cells[i],col)}}
      assert.ok(seen.every(v=>v===1))}}});
test('Rätselgenerator entspricht dem festgehaltenen Stand',async()=>{const now={};for(const k of [0,3,8,14,20]){const p=await P.buildPuzzle(P.spriteImage(P.SPRITES[k]),10,P.mulberry32(100+k));now[k]=sha(p.rects.map(r=>[r.x,r.y,r.w,r.h,r.cx,r.cy]))}assert.deepEqual(now,golden('pixaku-puzzles',now))});
test('Szenenbilder lassen sich erzeugen',()=>{for(const f of ['sceneSunset','scenePlanet','sceneSkyline','sceneMandala']){const img=P[f](16,P.mulberry32(3));assert.ok(img.W>0&&img.cells.length===img.W*img.H,f)}});
const K=require('../../games/pixaku/packs.js');
test('Motivpakete: jedes Motiv ist ein gültiges festes Bild, die Kennungen sind eindeutig, jedes Paket nennt Urheber und Lizenz',()=>{const ids=new Set(P.SPRITES.map(s=>s.id));
  assert.ok(K.PIXAKU_PACKS.length>=3);for(const p of K.PIXAKU_PACKS){assert.ok(p.name&&p.desc&&p.credit&&p.license,p.id);assert.ok(p.items.length>=8,p.id);if(/CC BY/.test(p.license))assert.ok(p.url&&p.licUrl&&p.changes,'CC BY braucht Quelle, Lizenzlink und Änderungshinweis');
    for(const s of p.items){assert.ok(!ids.has(s.id),'doppelt: '+s.id);ids.add(s.id);const W=s.rows[0].length;assert.ok(s.rows.every(r=>r.length===W),s.id);assert.ok(W>=6&&W<=40&&s.rows.length>=6&&s.rows.length<=40,s.id);
      for(const r of s.rows)for(const ch of r)assert.ok(ch in s.pal,s.id+': Farbschlüssel '+ch);const img=P.spriteImage(s);assert.ok(img.colors.length>=2&&img.colors.length<=12,s.id)}}});
test('Motivpakete: aus jedem Motiv entsteht ein Rätsel, das das Bild lückenlos mit einfarbigen Rechtecken bedeckt',async()=>{for(const p of K.PIXAKU_PACKS)for(const s of p.items){const img=P.spriteImage(s),z=await P.buildPuzzle(img,12,P.mulberry32(3)),seen=new Uint8Array(z.W*z.H);
  for(const r of z.rects){assert.ok(r.w*r.h<=12);const col=z.cells[r.y*z.W+r.x];for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++){const i=y*z.W+x;assert.equal(seen[i],0);seen[i]=1;assert.equal(z.cells[i],col)}}assert.ok(seen.every(v=>v===1),s.id);assert.equal(P.solve(z.W,z.H,z.rects).length,0,s.id+': ohne Raten lösbar')}});
test('Retro-Paletten: Bildfarben landen auf der nächsten Palettenfarbe, eigene Farbwahl hat Vorrang, gleiche Farben verschmelzen',()=>{const gb=K.PIXAKU_RETRO.find(p=>p.id==='gb').cols;
  assert.equal(K.pixakuNearest('#000000',gb),'#0f380f');assert.equal(K.pixakuNearest('#ffffff',gb),'#9bbc0f');
  const img={W:3,H:1,colors:['#010101','#020202','#fefefe'],cells:new Uint8Array([0,1,2])},r=K.pixakuRetro(img,gb);assert.equal(r.colors.length,2);assert.equal(r.cells[0],r.cells[1]);
  const o=K.pixakuRetro(img,gb,{'#fefefe':'#ff0000'});assert.ok(o.colors.includes('#ff0000'));for(const p of K.PIXAKU_RETRO)assert.ok(p.cols.every(h=>/^#[0-9a-f]{6}$/.test(h)),p.id)});

test('Fotos mit Farbkraft: kräftiger als das Foto, höchstens so viele Farben wie gewünscht, Grau bleibt grau', () => {
  const C=require('../../games/pixaku/core.js'),{hex2rgb}=require('../../shell/lib/color.js'),W=24,H=24,bunt=new Uint8ClampedArray(W*H*4),grau=new Uint8ClampedArray(W*H*4);
  for(let i=0;i<W*H;i++){const x=i%W,f=x<8?[170,90,80]:x<16?[90,130,170]:[120,150,90];for(let k=0;k<3;k++){bunt[i*4+k]=f[k]+(i*7+k)%9;grau[i*4+k]=60+x*6}bunt[i*4+3]=grau[i*4+3]=255}
  const chroma=im=>{let s=0;for(const c of im.cells){const q=C.rgb2lab(...hex2rgb(im.colors[c]));s+=Math.hypot(q[1],q[2])}return s/im.cells.length},[a,b,c]=[0,1,2].map(k=>C.quantize(bunt,W,H,8,k));
  assert.ok(chroma(b)>chroma(a)*1.15&&chroma(c)>chroma(b));
  for(const im of[a,b,c])assert.ok(im.colors.length<=8&&im.cells.every(v=>v<im.colors.length));
  assert.ok(chroma(C.quantize(grau,W,H,8,2))<.02);
});
