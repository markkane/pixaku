/* Musikregeln von Pias Quest: jede Welt hat eine Vorgabe, alle Töne liegen auf ihrer Tonleiter, gleicher Startwert ergibt gleiche Musik. */
const test=require('node:test'),assert=require('node:assert/strict'),M=require('../../games/quest/klangcore.js'),fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../../games/quest/lab.js'),'utf8'),worlds=[...src.slice(0,src.indexOf('const LSTORY')).matchAll(/^ \{id:'(\w+)'/gm)].map(m=>m[1]);
const ST=[{kraft:0},{kraft:.5},{kraft:1,letzte:true},{boss:true}];
test('Jede Welt hat in derselben Reihenfolge eine eigene Musik',()=>{assert.equal(worlds.length,13);assert.deepEqual(M.LMUS.slice(0,13).map(m=>m.id),worlds);assert.equal(M.LMUS[13].id,'karte')});
test('Alle Töne liegen auf der Tonleiter und in spielbarer Lage',()=>{for(const m of M.LMUS)for(const st of ST)for(let b=0;b<32;b++)for(const[t,r,x,l,v]of M.labTakt(m,'s',b,st)){assert.ok(t>=0&&t<m.n,m.id);assert.ok(v>0&&v<=1);if(r==='beat')continue;assert.ok(M.LTON[m.ton].includes(((x-m.root)%12+12)%12),m.id+' '+r+' '+x);assert.ok(x>=28&&x<=100,m.id+' '+r+' '+x);assert.ok(t+l<=m.n+1)}});
test('Gleicher Startwert ergibt dieselbe Musik, ein anderer eine andere',()=>{const f=s=>JSON.stringify([0,1,2,3,4,5,6,7].map(b=>M.labTakt(M.LMUS[0],s,b,{kraft:.8})));assert.equal(f('a'),f('a'));assert.notEqual(f('a'),f('b'))});
test('Die Musik wird mit dem Fortschritt dichter',()=>{for(const m of M.LMUS){const n=k=>{let s=0;for(let b=0;b<16;b++)s+=M.labTakt(m,'x',b,{kraft:k}).length;return s};assert.ok(n(0)<n(.5)&&n(.5)<n(1),m.id)}});
test('Schlagmuster passen zur Taktlänge ihrer Welt',()=>{for(const m of M.LMUS)for(const r of Object.values(M.LBEAT[m.beat]))assert.ok(r.length>=m.n,m.id)});
test('Leuchtfelder klettern nach oben und bleiben auf der Tonleiter',()=>{for(const m of M.LMUS)for(const ch of [0,3,6]){let p=0;for(let i=0;i<=12;i++){const x=M.labNoteUp(m,ch,i);assert.ok(x>p,m.id);assert.ok(M.LTON[m.ton].includes(((x-m.root)%12+12)%12));p=x}}});
