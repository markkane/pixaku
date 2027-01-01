# Pixaku-Spielepaket: Quellcode

Dieses Verzeichnis enthält den Quellcode. Die fertige Web-App liegt im Wurzelverzeichnis des Repositorys und wird von dort ausgeliefert.

## Aufbau

| Ordner | Inhalt |
|---|---|
| `shell/` | Der Rahmen: Seitengerüst (`index.html.tpl`), Grundstil und Looks (`css/`), Startseite, Speicher, Ton, Blätter und Navigation (`js/app.js`), Schnittstelle zu den Spielen (`js/games.js`), Einstellungen (`js/settings.js`), Effekte, 3D-Bibliothek, Zufall und Farben (`lib/`), Start (`js/boot.js`) |
| `games/pixaku/` | Pixaku: Rätselgenerator (`core.js`), 3D-Brett (`r3.js`), Buntglas für 2D-Brett, Startseite und Lichtkarten (`js/glas.js`), Oberfläche in `js/`, eigene Bildschirme in `html/`, eigener Stil in `css/` |
| `games/quest/` | Pias Quest: Regeln und Generator (`labcore.js`), Spiel und 3D (`lab.js`), Bosse, Filme, eigene Bildschirme und Stil |
| `games/cosmodoku/` | Cosmodoku: Generator, Logikprüfung, vollständige Suche, Tagesdienst, Wertung und Erfolge (`core.js`), Kampagne mit fertigen Rätseln (`missions.js`), Spielfeld, Karte, Dienstplan, Logbuch und Startseite in `js/` |
| `tools/` | Bau der HTML-Datei, Bau der Web-App, Veröffentlichung |
| `games/_template/` | Vorlage für jedes neue Spiel |
| `tests/` | Regeltests (`unit/`), Spieltest im Browser (`e2e/`), Bildvergleich (`visual/`), festgehaltener Stand (`golden/`) |

Das Gerüst `shell/index.html.tpl` besteht nur aus Zeilen der Form `%%INCLUDE pfad%%`. Der Bau setzt die Dateien in dieser Reihenfolge zu einer einzigen HTML-Datei zusammen.

## Schnittstelle zwischen Rahmen und Spiel

Ein Spiel meldet sich mit `Shell.register({...})` an. Der Rahmen kennt keine Spielnamen und ruft nur diese Felder auf. Die Beschreibung steht auch in `shell/js/games.js`.

| Feld | Pflicht | Zweck |
|---|---|---|
| `id`, `name`, `tagline` | ja | Kennung, Anzeigename, Zeile unter dem Schriftzug |
| `logo(anim, run)` | ja | zeichnet den Schriftzug in `#logo` |
| `hero()` | ja | startet die Vorschau in `#hero` |
| `init()` | nein | einmal beim Start |
| `onHome()` | nein | vor jedem Anzeigen der Startseite |
| `onShow(id)` | nein | nach jedem Bildschirmwechsel |
| `onBack()` | nein | Zurück-Taste, liefert `true`, wenn behandelt |
| `onResize()`, `onWake()` | nein | Fenstergröße geändert, App aus der Pause zurück |
| `help()`, `records()` | nein | Spielregeln, Erfolge. Fehlt ein Feld, verschwindet der Knopf oben rechts |
| `onHide()`, `onSkin()` | nein | Seite wird verlassen, Look gewechselt |
| `settingsRows()`, `settingsButtons()`, `settingsBind(el)` | nein | eigene Zeilen und Knöpfe in den Einstellungen |
| `scrollScreens` | nein | eigene Bildschirme mit scrollbarem Inhalt |

Das Menü eines Spiels liegt in `games/<id>/html/menu.html`. Der Rahmen zeigt nur das Menü des gewählten Spiels.

### Ein neues Spiel anlegen

Immer mit dem Werkzeug, nie von Hand:

```
python3 tools/new-game.py <kennung> "<Name>" "<Unterzeile>"
```

Das Werkzeug kopiert die Vorlage `games/_template/` nach `games/<kennung>/`, trägt das Spiel im Gerüst und auf der Startseite ein und legt Regeltests an. Das Ergebnis ist sofort lauffähig: ein kleines Beispielspiel, das sich in der Spielauswahl anwählen lässt. Die festen Regeln stehen in `CLAUDE.md` im Wurzelverzeichnis, die Prüfung dazu in `tests/unit/architecture.test.js`.

### Was der Rahmen den Spielen bietet

`$`, `store`, `Shell.store(id)`, `show`, `openSheet`, `closeSheet`, `toast`, `tone`, `sfx`, `buzz`, Symbole in `I`, `celebrate` (Feuerwerk), `Shell3D.load()` (three.js), `mulberry32`, `hashStr`, `hex2rgb`, `rgb2hex`, `lumOf`, `fmt`, `today`, `starStr`, `openSettings`.

### Bekannte Reste

- Pixaku und Pias Quest teilen sich aus Rücksicht auf alte Spielstände noch den gemeinsamen Speicherbereich. Neue Spiele bekommen über `Shell.store(id)` einen eigenen.
- Pixaku und Pias Quest sind vor der Vorlage entstanden und halten die Namensregel nicht ein.
- Die Symbolsammlung `I` im Rahmen enthält auch Symbole, die bisher nur Pixaku nutzt.

## Befehle

```
npm install                # einmalig
npm test                   # 60 Regeltests, etwa eine halbe Minute
npm run build              # dist/index.html und dist/pwa
npm run test:browser       # Spieltest, etwa drei Minuten
npm run test:browser:alles # mit allen Bosskämpfen und Filmen, etwa 15 Minuten
npm run release            # Tests, Bau, Spieltest, dann Kopie ins Wurzelverzeichnis
```

Ändert sich der Levelgenerator absichtlich, wird der festgehaltene Stand mit `UPDATE_GOLDEN=1 npm test` erneuert.

## Texte und Sprachen

Texte stehen nicht im Code, sondern je Spiel und Sprache in einer flachen JSON-Datei: `games/<kennung>/i18n/de.json`. Schlüssel beginnen mit der Kennung, ein Schlüssel ist ein ganzer Satz. Der Bau führt alle Dateien je Sprache zusammen und schreibt sie in die Seite; `shell/js/i18n.js` liefert `t(schlüssel, werte)`, `tn()` für Mehrzahl, `I18n.html()` für maskiertes HTML mit `**fett**` und `I18n.apply()` für Elemente mit `data-i18n`. Platzhalter: `{name}` für Werte aus dem Code, `{@schlüssel}` für Verweise auf andere Texte, bei Cosmodoku kurz `{@vega}` für den Namen einer Person. Für einen Sonderfall darf eine Sprache einen spezielleren Schlüssel anlegen (`…neben_objekt.koje`), der den allgemeinen überschreibt. Cosmodoku ist umgestellt; `tests/unit/cosmodoku-texts.test.js` meldet fehlende und ungenutzte Schlüssel und Texte mit Markup. Die übrigen Spiele ziehen in ihren eigenen Chats nach.

Die Cosmodoku-Kampagne lässt sich als Rätselbuch im Format A4 drucken. Nach `npm run build` erzeugt `python3 tools/cosmodoku-book.py` die Datei `dist/cosmodoku-buch.pdf`; der Aufbau des Buchs steht in `games/cosmodoku/book/book.js`. Ändern sich Aufträge, werden vorher mit `node tools/cosmodoku-par.js` die Zielzeiten neu berechnet.

## Motivpakete und Lizenzen (Pixaku)

Die Motivpakete stehen in `games/pixaku/packs.js`. Es kommen nur Grafiken hinein, die frei genutzt werden dürfen; Urheber und Lizenz stehen bei jedem Paket und werden in der App angezeigt.

- **Retro-Hommage:** für Pixaku gezeichnet, frei erfundene Motive.
- **1-Bit-Abenteuer:** aus dem „1-Bit Pack“ von Kenney (www.kenney.nl), CC0 1.0, für Pixaku eingefärbt.
- **Tyrian:** „Remastered Tyrian Graphics“ von Daniel Cook (Lostgarden.com), CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/). Für Pixaku ausgeschnitten, verkleinert und auf höchstens acht Farben reduziert.

Eigene Sammlungen der Spieler bleiben auf dem Gerät (localStorage) und lassen sich als `.pixaku.json` teilen.

## Pixaku: Hintergründe und Klang

Jede Hintergrundszene steht in `games/pixaku/himmel/<id>.js`, der Motor mit der Beschreibung der Schnittstelle in `games/pixaku/js/himmel.js`. Neue Szenen werden in `shell/index.html.tpl` eingebunden. Ansehen mit `python3 tests/visual/himmel.py <id> <ordner>`, die kleinen Vorschaubilder der Einstellungen erzeugt `python3 tools/himmel_vorschau.py`.

Thema, Harmonien und Musik rechnet `games/pixaku/klangcore.js` ohne Browser, `games/pixaku/js/klang.js` spielt sie ab. Die `stimmung` einer Szene bestimmt auch die Musik.
