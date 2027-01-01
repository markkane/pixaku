<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>Pixaku</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700;800&family=Pixelify+Sans:wght@500;700&display=swap" rel="stylesheet">
<style>
@font-face{font-family:'PixNum';font-weight:400 800;font-display:block;src:url(data:font/woff2;base64,__PIXNUM__) format('woff2');unicode-range:U+30-39}
%%INCLUDE shell/css/base.css%%
%%INCLUDE shell/css/skins.css%%
%%INCLUDE shell/css/selector.css%%
%%INCLUDE shell/css/shared.css%%
%%INCLUDE games/pixaku/css/pixaku.css%%
%%INCLUDE games/quest/css/level.css%%
%%INCLUDE games/quest/css/screens.css%%
%%INCLUDE games/ninja/css/game.css%%
%%INCLUDE games/cosmodoku/css/game.css%%
</style>
</head>
<body>
<div id="bg"><i></i><i></i><i></i></div>
<i id="sa" style="position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)"></i>

%%INCLUDE shell/html/home.html%%
%%INCLUDE games/pixaku/html/game.html%%
%%INCLUDE games/quest/html/screens.html%%
%%INCLUDE games/pixaku/html/screens.html%%
%%INCLUDE games/ninja/html/screens.html%%
%%INCLUDE games/cosmodoku/html/screens.html%%
<div id="scrim"></div>
<div id="sheet" class="glass" role="dialog" aria-modal="true"></div>
<div id="loader"><div class="glass"><s><u></u><u></u><u></u></s><span id="loadTxt">Rätsel wird gebaut</span></div></div>
<div id="toast" role="status"></div>
%%INCLUDE games/pixaku/html/overlays.html%%
<div id="flash"></div>
<div id="cdn" hidden><b>3</b><small></small></div>
<canvas id="fx"></canvas>

/*__I18N__*/
<script>
/*__CORE__*/
</script>
<script>
%%INCLUDE shell/js/i18n.js%%
%%INCLUDE shell/js/app.js%%
%%INCLUDE shell/js/games.js%%
%%INCLUDE shell/js/druck.js%%
%%INCLUDE shell/js/settings.js%%
%%INCLUDE shell/js/three.js%%
%%INCLUDE shell/js/effects.js%%
%%INCLUDE games/pixaku/szenen.js%%
%%INCLUDE games/pixaku/js/base.js%%
%%INCLUDE games/pixaku/klangcore.js%%
%%INCLUDE games/pixaku/js/klang.js%%
%%INCLUDE games/pixaku/packs.js%%
%%INCLUDE games/pixaku/js/glas.js%%
%%INCLUDE games/pixaku/js/motive.js%%
%%INCLUDE games/pixaku/js/setup.js%%
/*__R3__*/
%%INCLUDE games/pixaku/js/himmel.js%%
%%INCLUDE games/pixaku/himmel/nebel.js%%
%%INCLUDE games/pixaku/himmel/planet.js%%
%%INCLUDE games/pixaku/himmel/ringmond.js%%
%%INCLUDE games/pixaku/himmel/polar.js%%
%%INCLUDE games/pixaku/himmel/wolken.js%%
%%INCLUDE games/pixaku/himmel/meer.js%%
%%INCLUDE games/pixaku/himmel/herbst.js%%
%%INCLUDE games/pixaku/himmel/zug.js%%
%%INCLUDE games/pixaku/himmel/vorschau.js%%
%%INCLUDE games/pixaku/js/state.js%%
%%INCLUDE games/pixaku/js/view.js%%
%%INCLUDE games/pixaku/js/input.js%%
%%INCLUDE games/pixaku/js/campaign.js%%
%%INCLUDE games/pixaku/js/records.js%%
%%INCLUDE games/pixaku/js/tutorial.js%%
%%INCLUDE games/pixaku/js/win.js%%
%%INCLUDE games/pixaku/js/arcade.js%%
%%INCLUDE games/pixaku/js/gallery.js%%
%%INCLUDE games/pixaku/js/sammlung.js%%
%%INCLUDE shell/js/home.js%%
%%INCLUDE games/pixaku/js/home.js%%
/*__GSAP__*/
/*__LAB__*/
%%INCLUDE games/ninja/core.js%%
%%INCLUDE games/ninja/js/game.js%%
%%INCLUDE games/ninja/js/figure.js%%
%%INCLUDE games/ninja/js/gear.js%%
%%INCLUDE games/ninja/js/finale.js%%
%%INCLUDE games/ninja/js/neu/basis.js%%
%%INCLUDE games/ninja/js/neu/kulisse.js%%
%%INCLUDE games/ninja/js/neu/halle.js%%
%%INCLUDE games/ninja/js/neu/geraete.js%%
%%INCLUDE games/ninja/js/neu/figur.js%%
%%INCLUDE games/ninja/js/neu/knall.js%%
%%INCLUDE games/ninja/js/neu/show.js%%
%%INCLUDE games/ninja/js/neu/bild.js%%
%%INCLUDE games/ninja/js/shop.js%%
%%INCLUDE games/ninja/js/ach.js%%
%%INCLUDE games/ninja/js/auswahl.js%%
%%INCLUDE games/ninja/js/own.js%%
%%INCLUDE games/ninja/js/kante.js%%
%%INCLUDE games/cosmodoku/core.js%%
%%INCLUDE games/cosmodoku/missions.js%%
%%INCLUDE games/cosmodoku/js/game.js%%
%%INCLUDE games/cosmodoku/js/tiles.js%%
%%INCLUDE games/cosmodoku/js/faces.js%%
%%INCLUDE games/cosmodoku/js/objekte.js%%
%%INCLUDE games/cosmodoku/js/abzeichen.js%%
%%INCLUDE games/cosmodoku/js/tutorial.js%%
%%INCLUDE games/cosmodoku/js/camp.js%%
%%INCLUDE games/cosmodoku/js/art.js%%
%%INCLUDE games/cosmodoku/js/scenes.js%%
%%INCLUDE games/cosmodoku/js/records.js%%
%%INCLUDE games/cosmodoku/js/today.js%%
%%INCLUDE games/cosmodoku/js/home.js%%
%%INCLUDE shell/js/boot.js%%
</script>
</body>
</html>
