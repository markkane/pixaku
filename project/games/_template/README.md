# Vorlage für ein neues Spiel

Diese Vorlage ist ein kleines, lauffähiges Spiel. Sie wird nie von Hand kopiert, sondern immer mit dem Werkzeug angelegt:

```
python3 tools/new-game.py <kennung> "<Name>" "<Unterzeile>"
```

Das Werkzeug kopiert die Dateien nach `games/<kennung>/`, ersetzt die Platzhalter, trägt das Spiel im Gerüst und auf der Startseite ein und legt die Regeltests an.

| Datei | Zweck |
|---|---|
| `core.js` | Spielregeln ohne Browser. Läuft in den Regeltests. |
| `js/game.js` | Bildschirm, Eingabe und Anmeldung beim Rahmen |
| `html/menu.html` | Knöpfe des Spiels auf der Startseite |
| `html/screens.html` | Eigene Bildschirme |
| `css/game.css` | Eigener Stil, jede Regel beginnt mit `#<kennung>` |
| `tests/rules.test.js` | Regeltests, landen in `tests/unit/<kennung>-rules.test.js` |

Platzhalter: `__ID__` ist die Kennung, `__NAME__` der Anzeigename, `__TAGLINE__` die Unterzeile.
