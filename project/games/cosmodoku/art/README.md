# Illustrationen von Cosmodoku

`illustrationen.vex` ist die Quelle aller Vektorbilder (Titel, die sechs Orte, die Karte der Reise und die kleine Ares für die Karte), geschrieben in der Sprache von
[vex](https://github.com/uilianks/vex) (MIT). Die Datei endet auf `.vex`, damit sie nicht als Spielcode gilt.

Jede Szene gibt es als Ganzes und in Ebenen (`<name>-<nr>-<art>`). Die Art sagt der App, wie sich die Ebene bewegt:
Der Name einer Ebene lautet `<Art>@<Tiefe>@<Wert>`. Arten: `static` steht still, `tw1`/`tw2` funkeln gegenläufig, `drift` treibt langsam,
`blink` blinkt, `pulse` atmet, `bob` schwebt, `hop` hüpft, `roll` pendelt, `fly` fliegt (Wert: Richtung in Grad), `puff` quillt aus dem Punkt `x_y` auf,
`meteor` ist leer und lässt die App einen Meteor zeichnen. Die Tiefe in Prozent steuert die Parallaxe bei der Kamerafahrt: 100 bewegt sich mit der Kamera,
kleinere Werte liegen weiter hinten, größere davor.

Die App zeigt die Bilder auf der Startseite, im Ortsblatt (mit Kamerafahrt) und als Karte der Reise. Das Buch setzt alle Ebenen zu einem
ruhenden SVG zusammen (`cosmodokuArtSvg`).

Neu bauen:

```
git clone https://github.com/uilianks/vex /tmp/vex && (cd /tmp/vex && npm install --omit=dev --ignore-scripts)
python3 tools/cosmodoku-art.py /tmp/vex
```

Das Werkzeug schreibt `games/cosmodoku/js/art.js` neu. Diese Datei wird nicht von Hand geändert.
