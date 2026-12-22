/* Cosmodoku: Zielzeit und Zeitspanne der Kampagnenfälle mit dem KI-Spieler berechnen und in missions.js und core.js (erster Fall) eintragen.
   Aufruf: node tools/cosmodoku-par.js   (nach jeder Änderung am KI-Spieler oder an einem Kampagnenrätsel) */
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..','games','cosmodoku');
const G=require(path.join(root,'core.js'));Object.assign(global,G);const{COSMODOKU_PLACES}=require(path.join(root,'missions.js'));
const val=def=>{const d=Object.assign({},def);delete d.par;delete d.est;
  return{par:Math.max(60,Math.ceil(G.cosmodokuHumanStats(d,'normal',5).median/5)*5),est:[G.cosmodokuHumanStats(d,'schnell',5).median,G.cosmodokuHumanStats(d,'gruendlich',5).median]}};
let ms=fs.readFileSync(path.join(root,'missions.js'),'utf8');
for(const p of COSMODOKU_PLACES)for(const m of p.missions){const v=val(m.def);
  if(m.id==='mars-1'){let c=fs.readFileSync(path.join(root,'core.js'),'utf8');c=c.replace(/(const COSMODOKU_FALL1=\{id:'fall1',)(par:\d+,est:\[\d+,\d+\],)?/,`$1par:${v.par},est:[${v.est}],`);fs.writeFileSync(path.join(root,'core.js'),c);ms=ms.replace(/(\{id:"mars-1",def:\{id:"fall1",)(par:\d+,est:\[\d+,\d+\],)?/,`$1par:${v.par},est:[${v.est}],`)}
  else{const re=new RegExp('(\\{id:"'+m.id+'",[\\s\\S]*?def:\\{)(par:\\d+,est:\\[\\d+,\\d+\\],)?');ms=ms.replace(re,`$1par:${v.par},est:[${v.est}],`)}
  console.log(m.id.padEnd(11),'Ziel',v.par,'s  schnell',v.est[0],'s  gründlich',v.est[1],'s')}
fs.writeFileSync(path.join(root,'missions.js'),ms);
