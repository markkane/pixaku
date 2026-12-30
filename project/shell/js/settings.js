/* ---------- Einstellungen: Ton, Look, Update und Version gehören dem Rahmen. Jedes Spiel hängt eigene Zeilen und Knöpfe an. ---------- */
function openSettings(){const g=Shell.game;
  const s=openSheet(`<div class="sh-head"><h2>Optionen</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div>
  <button class="opt" id="oSound" role="switch"><span><b>Ton</b><small>Klänge beim Setzen und Lösen</small></span><i class="tg"></i></button>
  ${g.settingsRows?g.settingsRows():''}
  <div class="opt col"${BRAND.skin?' hidden':''}><span><b>Look</b><small id="oSkinTxt"></small></span><div class="seg s3" id="oSkin"><button data-s="rund">Klassisch</button><button data-s="k3">3D</button><button data-s="arc">Retro</button></div></div>
  <div class="btns">${g.help?'<button class="ghost" id="oHelp">Spielregeln</button>':''}${g.settingsButtons?g.settingsButtons():''}${BRAND.info?'<button class="ghost" id="oInfo">Datenschutz und Lizenzen</button>':''}${window.PX_CHECK?'<button class="ghost" id="oUpd">Update suchen</button>':''}</div>
  <p style="text-align:center;font-size:12px">Version ${window.PX_VER||'Vorschau in Claude'}</p>`);
  const up=s.querySelector('#oUpd');if(up)up.onclick=()=>{toast('Suche nach einer neuen Version. Sie wird beim nächsten Besuch der Startseite geladen.',3200);window.PX_CHECK()};
  const a=s.querySelector('#oSound'),sync=()=>{a.classList.toggle('on',S.sound);a.setAttribute('aria-checked',S.sound);s.querySelectorAll('#oSkin button').forEach(x=>x.classList.toggle('sel',x.dataset.s===SKIN));
    s.querySelector('#oSkinTxt').textContent={rund:'Runde Glasflächen, alles gerade.',k3:'Harte Kanten, Leuchtrand und eine gefaltete Glasbahn auf der Startseite.',arc:'Die Startseite als Spielautomat mit Leuchtschild, Bildschirm und Pult.'}[SKIN]};
  a.onclick=()=>{S.sound=!S.sound;store.set('snd',S.sound);if(S.sound)sfx.ok(4);sync()};
  s.querySelector('#oSkin').onclick=e=>{const x=e.target.closest('[data-s]');if(x){setSkin(x.dataset.s,true);sync()}};
  const oh=s.querySelector('#oHelp');if(oh)oh.onclick=()=>g.help();
  const oi=s.querySelector('#oInfo');if(oi)oi.onclick=()=>openSheet(`<div class="sh-head"><h2>Datenschutz und Lizenzen</h2><button class="ib" data-x aria-label="Schließen">${I.x}</button></div>${BRAND.info}`);
  if(g.settingsBind)g.settingsBind(s);sync()}
