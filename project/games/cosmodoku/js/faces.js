/* ================= Cosmodoku: Porträts der Crew =================
   Einfache Gesichter aus wenigen Formen, Blickfeld 40 × 40, Hintergrund in der Farbe der Person.
   Jede Person: Hautton, Frisur, Haarfarbe, ein Erkennungszeichen und auf Wunsch dessen Farbe. Vorlage sind die Beschreibungen aus der Geschichte der Kampagne. */
const cosmodokuSkin={hell:'#f6d2b5',mittel:'#d49d74',dunkel:'#8a5638'};
const COSMODOKU_LOOK={
  Vega:['dunkel','locken','#1c1614','stirnlampe'],Orion:['hell','wuschel','#d08a4a','muetze','#7a8f5a'],Lyra:['mittel','zopf','#1d1715','brille'],Atlas:['dunkel','kurz','#b9bcc4','bart'],
  Nova:['hell','dutt','#6b4428','ohrring','#d7dbe3'],Kepler:['mittel','kurz','#6b4428','halstuch','#d9534f'],Juno:['dunkel','lang','#1a1414','headset'],Sirius:['hell','wuschel','#4a2e1c','stirnbrille'],
  Ida:['mittel','zopf','#e6cf86','muetze','#f2c14e'],Rigel:['dunkel','kurz','#151212','ohrring'],Castor:['hell','kurz','#c2552c','kochmuetze'],Mira:['mittel','locken','#1f1a1a','brille'],
  Elara:['dunkel','locken','#a9a9b3','stirnbrille'],Pollux:['hell','glatze','#c2552c','bart'],Theia:['mittel','lang','#efe6c4','muetze','#8fb4d8'],Deneb:['hell','locken','#e0c068','halstuch','#6d8f2e']};
function cosmodokuFace(id){const c=cosmodokuCrewBy[id],[sk,hs,hc,ex,xc]=COSMODOKU_LOOK[id]||['mittel','kurz','#333',''],ec=xc||c.col,s=cosmodokuSkin[sk],o='stroke="#24304a" stroke-width="1.1" stroke-linejoin="round"';
  const back={lang:`<path d="M11 18c0-8 18-8 18 0v10h-18z" fill="${hc}"/>`,zopf:`<path d="M26 20c4 2 5 7 3 11" stroke="${hc}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`,
    dutt:`<circle cx="20" cy="8" r="3.6" fill="${hc}" ${o}/>`}[hs]||'';
  const front={kurz:`<path d="M12 17c0-6 4-8.5 8-8.5s8 2.5 8 8.5c-2-3-5-4-8-4s-6 1-8 4z" fill="${hc}" ${o}/>`,
    lang:`<path d="M12 18c0-6.5 4-9.5 8-9.5s8 3 8 9.5c-1.5-3.5-4.5-5-8-5s-6.5 1.5-8 5z" fill="${hc}" ${o}/>`,
    zopf:`<path d="M12 17c0-6 4-8.5 8-8.5s8 2.5 8 8.5c-2.5-3-5-3.8-8-3.8s-5.5.8-8 3.8z" fill="${hc}" ${o}/>`,
    dutt:`<path d="M12 17c0-6 4-8.5 8-8.5s8 2.5 8 8.5c-2.5-3-5-3.8-8-3.8s-5.5.8-8 3.8z" fill="${hc}" ${o}/>`,
    locken:`<path d="M11 18c-2-3 0-6 2-6.5 0-3 3-5 5-4 1.5-2 4.5-2 5.5 0 2.5-1 5 1 5 4 2 .5 3.5 3.5 1.5 6.5-1-2-3-3.5-5-3.5-1 1-3 1.2-5 .4-2 .8-4 .6-5-.4-1.5.2-3 1.5-4 3.5z" fill="${hc}" ${o}/>`,
    wuschel:`<path d="M12 17.5c-1-4 1-8 5-9 1-1.5 4-1.5 5 0 4 .5 6.5 4.5 6 9-1-1.5-2.5-3-4-3.5l-1 1.5-1.5-2-2 2-1.5-2-1.5 1.8c-1.8.3-3.5 1.6-4.5 2.2z" fill="${hc}" ${o}/>`,glatze:''}[hs]||'';
  const extra={brille:`<g fill="none" ${o}><circle cx="17" cy="18.6" r="2.4"/><circle cx="23" cy="18.6" r="2.4"/><path d="M19.4 18.6h1.2"/></g>`,
    schutzbrille:`<rect x="13" y="16.2" width="14" height="4.6" rx="2.3" fill="#9fe3f2" ${o}/><path d="M12 18.5h1M27 18.5h1" ${o}/>`,
    bart:`<path d="M13.5 20.5c0 5 3 7.5 6.5 7.5s6.5-2.5 6.5-7.5c-1.5 1.5-3.5 2-6.5 2s-5-.5-6.5-2z" fill="${hc||'#2b211c'}" ${o}/><path d="M18 23.2q2 1.2 4 0" stroke="#24304a" stroke-width="1" fill="none" stroke-linecap="round"/>`,
    headset:`<path d="M11.5 19a8.5 8.5 0 0 1 17 0" stroke="#24304a" stroke-width="1.6" fill="none"/><rect x="10" y="17" width="3" height="5" rx="1.3" fill="${c.col}" ${o}/><path d="M11.5 22c0 3 2 4.5 5 4.5" stroke="#24304a" stroke-width="1.1" fill="none"/><circle cx="17" cy="26.5" r="1" fill="#24304a"/>`,
    kochmuetze:`<path d="M13 12.5c-3-1-3-6 .5-6.5 1-3 5-3.5 6.5-1.5 1.5-2 5.5-1.5 6.5 1.5 3.5.5 3.5 5.5.5 6.5z" fill="#fff" ${o}/><rect x="13" y="11.5" width="14" height="3" rx="1" fill="#fff" ${o}/>`,
    stirnlampe:`<path d="M12 14.5q8-3 16 0" stroke="#24304a" stroke-width="2.2" fill="none"/><rect x="17.5" y="10.6" width="5" height="3.6" rx="1.2" fill="#ffd45e" ${o}/>`,
    muetze:`<path d="M12 15c0-5 3.5-7.5 8-7.5s8 2.5 8 7.5z" fill="${ec}" ${o}/><rect x="11.5" y="13.5" width="17" height="3" rx="1.4" fill="#fff" ${o}/><circle cx="20" cy="6.8" r="1.8" fill="#fff" ${o}/>`,
    ohrring:`<circle cx="12.4" cy="22" r="1.3" fill="none" stroke="${xc||'#f2c14e'}" stroke-width="1.2"/>`,
    halstuch:`<path d="M14.5 27.2l5.5 3.8 5.5-3.8-1 3.2-4.5 2.2-4.5-2.2z" fill="${ec}" ${o}/>`,
    stirnbrille:`<rect x="14" y="11.4" width="12" height="3.8" rx="1.9" fill="#9fe3f2" ${o}/><path d="M12.5 13.4h1.5M26 13.4h1.5" ${o}/>`}[ex]||'';
  const glasses=ex==='brille'||ex==='schutzbrille';
  return`<svg viewBox="0 0 40 40" class="cosmodokuFace"><circle cx="20" cy="20" r="20" fill="${c.col}"/><g style="clip-path:circle(20px at 20px 20px)">${back}
    <path d="M6 41c0-8 6-12.5 14-12.5S34 33 34 41z" fill="#eef1f6" ${o}/><path d="M16.5 28.8l3.5 3.6 3.5-3.6" fill="${c.col}" ${o}/><rect x="17.5" y="24" width="5" height="5" fill="${s}"/>
    <circle cx="12" cy="19.5" r="1.8" fill="${s}" ${o}/><circle cx="28" cy="19.5" r="1.8" fill="${s}" ${o}/><ellipse cx="20" cy="19" rx="8" ry="8.6" fill="${s}" ${o}/>
    ${front}${glasses?'':`<circle cx="17" cy="18.8" r="1.05" fill="#24304a"/><circle cx="23" cy="18.8" r="1.05" fill="#24304a"/>`}${ex==='brille'?`<circle cx="17" cy="18.8" r=".95" fill="#24304a"/><circle cx="23" cy="18.8" r=".95" fill="#24304a"/>`:''}
    ${ex==='bart'?'':`<path d="M17.6 22.4q2.4 1.8 4.8 0" stroke="#24304a" stroke-width="1.1" fill="none" stroke-linecap="round"/>`}${extra}</g></svg>`}
