/* Farbhelfer: Hexfarbe in Rot, Grün, Blau und zurück, dazu die Helligkeit einer Farbe. */
const hex2rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const rgb2hex=(r,g,b)=>'#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const lumOf=h=>{const c=hex2rgb(h);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
if(typeof module!=='undefined')module.exports={hex2rgb,rgb2hex,lumOf};
