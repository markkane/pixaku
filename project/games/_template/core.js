/* ================= __NAME__: Spielregeln =================
   Diese Datei kennt keinen Browser. Alles, was über Sieg, Niederlage und Punkte entscheidet, steht hier und wird in tests/unit/__ID__-rules.test.js geprüft.
   Beispielspiel: In einem Raster leuchtet ein Feld. Wer es antippt, bekommt einen Punkt und eine neue Runde. Ein falscher Tipp beendet das Spiel. */
if(typeof module!=='undefined'&&typeof mulberry32==='undefined')Object.assign(global,require('../../shell/lib/rng.js'));
const __ID___SIZE=3;
/* Neues Spiel mit festem Startwert: gleiche Folge bei gleichem Startwert */
function __ID__New(seed){const s={seed:seed>>>0,round:0,score:0,over:false,lit:0};s.lit=__ID__Lit(s);return s}
/* Welches Feld in dieser Runde leuchtet */
function __ID__Lit(s){return Math.floor(mulberry32(s.seed+s.round*7919)()*__ID___SIZE*__ID___SIZE)}
/* Ein Tipp auf Feld i. Liefert true bei einem Treffer. */
function __ID__Tap(s,i){if(s.over)return false;if(i!==s.lit){s.over=true;return false}s.score++;s.round++;s.lit=__ID__Lit(s);return true}
if(typeof module!=='undefined')module.exports={__ID___SIZE,__ID__New,__ID__Lit,__ID__Tap};
