# Illustrationen von Cosmodoku

Alle Vektorbilder (Titel, die sieben Orte, die Karte der Reise und die kleine Ares für die Karte) sind Programme, die SVG zeichnen. Sie brauchen
nur Node und keine Fremdbibliothek.

| Datei | Inhalt |
|---|---|
| `pinsel.mjs` | Zeichenwerkzeug: Pinselstriche mit wechselnder Breite, gestreute Körnung, Planeten in echter Kugelprojektion, Berge, Wolken, Felsen, Leuchten |
| `dinge.mjs` | Wiederkehrende Dinge: Module, Fenster, Kuppeln, Antennen, Figuren mit und ohne Raumanzug, die Ares |
| `szenen/*.mjs` | Je Bild eine Datei, 1200 × 800 Einheiten (Karte 600 × 1050, kleine Ares 220 × 80) |
| `kurz.mjs` | Verkürzt die Pfade, ohne dass man es sieht |
| `bauen.mjs` | Sammelt alles als JSON |

## Ebenen

Eine Szene ruft `ebene(art, tiefe, wert, ...svg)` von hinten nach vorn auf. Die Art sagt der App, wie sich die Ebene bewegt (`cosmodokuArtMove` in
`js/scenes.js`). Die Tiefe in Prozent steuert die Parallaxe bei der Kamerafahrt: 100 bewegt sich mit der Kamera, kleinere Werte liegen weiter hinten,
größere davor.

| Art | Bewegung | Wert |
|---|---|---|
| `static` | steht still | |
| `tw1`, `tw2` | Sterne funkeln gegenläufig | |
| `drift` | treibt langsam hin und her | Weite |
| `bob`, `hop`, `roll` | schwebt, hüpft, pendelt am Boden | Versatz der Phase |
| `blink`, `pulse` | blinkt, atmet | Versatz der Phase, `n_bM` sitzt auf einer Ebene `bob` mit Versatz M |
| `glow` | Licht atmet | `x_y` |
| `fly` | Schiff fliegt mit Schub, ohne zu flackern | Richtung in Grad |
| `flamme`, `glut` | Abgasstrahl züngelt, sein Widerschein glimmt | `Richtung_x_y` der Düse |
| `leine` | Raumfahrer pendelt am Haken, schwebt mit der Station | `Versatz_x_y`, `s` statt Versatz bei ruhender Station |
| `seil` | Gondel fährt am durchhängenden Seil | `x0_y0_xm_ym_x1_y1` |
| `puff`, `puff2` | quillt auf und vergeht, dampft ruhig | `x_y` |
| `sink` | Fallschirm pendelt und sinkt | Drehpunkt `x_y` |
| `wiege` | Pflanzen im Wind | Fußpunkt und Stärke `x_y_n` |
| `strudel` | dreht sich in einer schräg gesehenen Scheibe | `x_y_Neigung_Stauchung_Grad je Sekunde` |

Einige Ebenen haben keinen Inhalt, die App zeichnet sie selbst: `meteor`, `ringglanz` (glitzerndes Eis auf den Ringbahnen, `x_y_Halbmesser_Stauchung_Neigung`)
und die Teilchen `staub`, `schnee`, `funken`, `gluehen` mit dem Wert `x_y_Breite_Höhe_#Farbe_Anzahl`. Das Buch zeigt sie nicht, die Bilder müssen also
auch ohne sie vollständig sein.

## Worauf es ankommt

Das Licht kommt in jeder Szene aus einer Richtung, und die Lage der Dinge muss physikalisch stimmen (Wurfparabeln auf Europa, Schatten des Saturn auf
den Ringen, Sonnenseite der Planeten auf der Karte). Schattierung entsteht aus Körnung und Pinselzügen, Verläufe bleiben Himmel und Boden vorbehalten.
Die Himmelskörper der Karte müssen zu `COSMODOKU_MAPPOS` in `js/camp.js` passen.

Jede Szene hat genau eine Kamera. Daraus folgt für alles, was man zeichnet:

- Die Sonne wird zu Beginn der Szene festgelegt. Lichtkanten zeigen zu ihr, Schlagschatten von ihrem Fußpunkt am Horizont weg.
- Was unter dem Horizont steht, sieht man von oben, was darüber liegt, von unten. Kreise am Boden sind Ellipsen, die zum Horizont hin flacher werden.
- Ein Drehkörper hat nur ein Ellipsenverhältnis (`SICHT` bei der Ares). Sieht man hinten in die Düse, sieht man auch vom Ring die Rückseite.
- Ringplaneten zeichnet `ringplanet`. Es rechnet Ringe, Bänder, Ringschatten und Planetenschatten räumlich aus Blickwinkel und Sonnenrichtung.
- Licht wirkt nur dort, wo es hinfällt. Der Widerschein eines Triebwerks trifft nur Flächen, die nach hinten zeigen (`aresGlut`).
- Antennen hängen mit dem Rücken am Mast (`schuesselAn`), Leinen sind an beiden Enden befestigt, Gondeln hängen unter dem Seil.
- Raumfahrer kommen immer aus `astronaut`, eine neue Haltung ist ein neuer Eintrag in `HALTUNG`.
- Leute in gleicher Entfernung sind gleich groß, Türen passen zu ihnen.

## Neu bauen

```
python3 tools/cosmodoku-art.py
```

Das Werkzeug schreibt `games/cosmodoku/js/art.js` neu. Diese Datei wird nicht von Hand geändert. Eine einzelne Szene gibt
`node games/cosmodoku/art/bauen.mjs mars` als JSON aus.
