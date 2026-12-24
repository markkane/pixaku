/* Vergleicht für jedes Gerät und jede Plattform das vorgezeichnete Bild mit dem direkt gezeichneten.
   Fehlt im vorgezeichneten Bild etwas, war sein Ausschnitt zu klein und das Gerät im Spiel ganz oder teilweise unsichtbar. */
()=>{const Z=ninjaNB,bad={},u=30,cs=[];let n=0;const alt=ninjaSave.get('stil');ninjaSave.set('stil','neu')
for(const k of Object.keys(NINJA_KINDS))for(let s=1;s<=(k==='ladx'?8:1);s++){try{const C=ninjaPractice(k,s,s%4);if(C)cs.push([k,C])}catch(e){}}
for(let st=0;st<6;st++)for(let s=1;s<=1;s++){try{cs.push(['tour'+st,ninjaTourCourse(st,s,false)])}catch(e){}}
const cv=document.createElement('canvas');cv.width=900;cv.height=1500;const c=cv.getContext('2d',{willReadFrequently:true});Z.d=1
for(const [name,C] of cs){const S=ninjaNew(5,{course:C});S.freeze=0;S.bar=-1
 const od=[...C.bars.map((b,k)=>['bar',b,k]),...C.plat.map(p=>['plat',p,0])]
 for(const [typ,o,k] of od){if(o.qs>0)continue;const x0=(typ==='bar'?ninjaNeuBild.spanne(o)[0]:o.x0)-6
  const yb=Math.max(0,(o.y||o.y0||o.yb||0)-8),X=x=>Math.round((x-x0)*u),Y=y=>Math.round(1100-(y-yb)*u)
  const XX=x=>(x-x0)*u,YY=y=>1100-(y-yb)*u
  const G={c,u,W:900,H:1500,S,cam:x0,camY:yb,t:3,X:XX,Y:YY,b0:1100,wy:YY(-.9),T:YY(NINJA.TRUSS),near:-1},r=[]
  for(const d of [true,false]){Z.direkt=d;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.clearRect(0,0,900,1500);c.save();try{if(typ==='plat')ninjaGeraete.plattform(G,o);else{if(o.kind==='ledge')ninjaGeraete.tafel(G,o,k);if(o.kind==='ladder')ninjaGeraete.leiter(G,o,k);ninjaGeraete.geraet(G,o,k)}}catch(e){(bad['FEHLER '+e.message]=bad['FEHLER '+e.message]||new Set).add(name)}c.restore()
   const wy=Math.max(0,Math.min(1500,Math.floor(YY(-.9))));const im=wy?c.getImageData(0,0,900,wy).data:[];let q=0;const z=new Uint32Array(1500);for(let i=3;i<im.length;i+=4)if(im[i]>40){q++;z[(i/3600)|0]++}r.push([q,z])}
  Z.direkt=false;n++
  let diff=0;for(let i=0;i<1500;i++)diff+=Math.max(0,r[0][1][i]-Math.max(r[1][1][i],i?r[1][1][i-1]:0,r[1][1][i+1]||0)-3)
  if(diff>12+r[0][0]*.01||(r[0][0]===0&&YY(o.y||0)>0)){const id=typ+' '+(o.kind||Object.keys(o).filter(q=>o[q]===true||q==='ramp'||q==='pole').join('+')),e=bad[id]=bad[id]||{n:0,wo:new Set,max:0};e.n++;e.wo.add(name);e.max=Math.max(e.max,diff/(r[0][0]||1))}}}
ninjaSave.set('stil',alt||'klassisch');return {n,bad:Object.entries(bad).map(([k,v])=>v.n?[k,v.n,+v.max.toFixed(2),[...v.wo].join(' ')]:[k,[...v].join(' ')])}}
