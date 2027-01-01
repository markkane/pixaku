/* Sucht für jedes Kampagnenlevel von Pias Quest den besten Versuch des Generators und schreibt games/quest/levelplan.js.
   Nötig nach jeder Änderung an labSpec oder labGenSpec. Dauert einige Minuten: node tools/quest-plan.js */
const {Worker,isMainThread,parentPort,workerData}=require('worker_threads'),fs=require('fs'),path=require('path'),os=require('os');
global.LPLAN={};
const Q=require('../games/quest/labcore.js');
if(!isMainThread){for(const n of workerData)parentPort.postMessage([n,Q.labGenPick(Q.labSpec(n),'n'+n).weg])}
else{const all=[];for(let n=1;n<=195;n++)if(n%15)all.push(n);const k=Math.max(1,Math.min(8,os.cpus().length)),out={};let left=k;
  for(let i=0;i<k;i++){const w=new Worker(__filename,{workerData:all.filter((_,q)=>q%k===i)});w.on('message',([n,v])=>{if(!v)throw new Error('Level '+n+' ohne Ergebnis');out[n]=v});
    w.on('exit',()=>{if(--left)return;if(Object.keys(out).length!==all.length)throw new Error('unvollständig');
      fs.writeFileSync(path.join(__dirname,'../games/quest/levelplan.js'),"/* Von tools/quest-plan.js erzeugt, nicht von Hand ändern. Je Kampagnenlevel: Startwert und Nummer des Versuchs, der gelungen ist */\nconst LPLAN="+JSON.stringify(Object.fromEntries(all.map(n=>[n,out[n]])))+";\nif(typeof module!=='undefined')module.exports=LPLAN;\n");console.log(all.length+' Level eingetragen')})}}
