# Illustrationen von Cosmodoku

`illustrationen.vex` ist die Quelle der Vektorbilder (Titel/Saturn, Mars, Mond), geschrieben in der Sprache von
[vex](https://github.com/uilianks/vex) (MIT). Die Datei endet auf `.vex`, damit sie nicht als Spielcode gilt.

Jede Szene gibt es als Ganzes und in Ebenen (`<name>-<nr>-<art>`). Die Art sagt der App, wie sich die Ebene bewegt:
`static` steht still, `tw1`/`tw2` funkeln gegenläufig, `drift` treibt langsam, `blink` blinkt, `bob` schwebt, `fly` fliegt.

Neu bauen:

```
git clone https://github.com/uilianks/vex /tmp/vex && (cd /tmp/vex && npm install --omit=dev --ignore-scripts)
python3 tools/cosmodoku-art.py /tmp/vex
```

Das Werkzeug schreibt `games/cosmodoku/js/art.js` neu. Diese Datei wird nicht von Hand geändert.
