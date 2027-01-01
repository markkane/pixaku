# Designsprache der vier Apps

Der Satz, aus dem alles folgt: **Das Licht zeigt, wo es weitergeht.** Jede Startseite ist ein Ort aus dem Spiel. Darin gibt es genau eine Lichtquelle, und ihr Licht fällt auf die Hauptaktion. Alles andere liegt ruhiger daneben. Die Apps teilen dieses Verhalten, nicht ihr Aussehen.

## Was die Familie verbindet

| Regel | Umsetzung |
| --- | --- |
| Ein Ort statt eines Menüs | Kein Vorschaukasten, kein Raster gleicher Knöpfe. Die Hauptaktion ist ein Gegenstand in der Szene. |
| Ein Licht | Schatten fallen immer von dieser einen Quelle weg. Was angebracht ist, zeigt seine Befestigung. |
| Eine Hauptaktion | Ein Tipp führt ins Spiel. Sie ist die hellste Fläche im Bild und liegt in Reichweite des Daumens. |
| Fortschritt gehört ins Bild | Sterne, Runden, Münzen und Tagesaufgaben verändern die Szene oder stehen direkt beim Ziel, zu dem sie gehören. |
| Blätter kommen von dort, wo sie hingehören | Jede App hat eine eigene Bewegung für Blätter, etwa 0,3 Sekunden hinein und 0,2 hinaus. |
| Knöpfe sind Material | Finger drauf: Der Knopf gibt sofort nach und bleibt unten, solange der Finger liegt, und die Fläche um ihn herum antwortet. Finger weg: Er federt zurück, dann erst folgt nach 120 Millisekunden die Aktion. Zu jeder Phase gehört ein Klang aus dem Material des Spiels. Den Ablauf liefert `shell/js/druck.js` über die Klassen `druck` und `los`. |
| Lebendige Ruhe | Die Startseite atmet: Licht wandert, Luft bewegt sich, Figuren leben. Nichts davon drängt sich vor oder blinkt. Unter einem Blatt und im Hintergrund steht alles still, bei reduzierter Bewegung immer. |

Maße: Raster 4 px, Rand 20 px, auf dem Tablet 44 px. Tippflächen ab 44 px, wichtige ab 52 px. Fließtext überall Figtree ab 14 px, damit Regeln und Einstellungen in jeder App gleich gut lesbar sind. Die Titelschrift wechselt je Spiel. Textkontrast mindestens 4,5 zu 1. Eine Signalfarbe je App, reserviert für das, was startet oder gewählt ist.

## Ninja Gewinner: die Halle bei Nacht

Der eigene Ninja steht im Scheinwerfer auf der Startplattform, und deren Stirnseite ist der Knopf zum Parcours des Tages. Dahinter steht der Drachenturm. Für jede geschaffte Turnierrunde brennt ein Ring.

- **Form:** schräge Schnitte wie bei Startnummern, keine Rundung. Das übrige Menü sind durchgehende Bahnen mit Linien.
- **Schrift:** Saira Extra Condensed 800, schräg gestellt, sehr groß.
- **Farben:** Nacht `#0a0820`, Hallenviolett `#1a1150`, Traverse `#6b56d8`, Gold `#ffc23d` für den Start, Stirnband `#ff4b3e`.
- **Bewegung:** Blätter fahren von rechts wie eine Seitenwand herein. Ergebnisse hängen als Anzeigetafel an zwei Seilen von der Decke. Beim Start läuft der Ninja los.

## Pias Quest: schwebende Inseln

Eine schwebende Insel aus gefasten Würfeln zeigt die aktuelle Welt. Ihr Weg hat fünfzehn Felder, eins je Level. Geschaffte leuchten, Pia wartet auf dem nächsten. Die Reise reiht alle dreizehn Inseln auf. Die Bilder entstehen mit den Klötzen aus dem Spiel (`welten.py`).

- **Form:** Klötze mit sichtbarer Fase, Seitenfläche und Schlagschatten. Rundungen nur an der Kugel.
- **Schrift:** Grandstander 800, freundlich und schwer.
- **Farben:** Himmel und Klötze wechseln mit der Welt. Fest sind Pias Pink `#ff4f8b`, Kronengold `#ffd84d`, Tinte `#2a1746` und Papier `#fff7e6`.
- **Bewegung:** Tafeln werden wie ein Klotz aufgesetzt, mit einem kurzen Nachfedern.

## Cosmodoku: die Fallakte

Die Startseite ist die Titelseite des aktuellen Falls: Illustration des Orts, darunter Aktenzeichen, Titel und die Leute an Bord. Die übrigen Bereiche sind Registerreiter der Akte.

- **Form:** Druckbogen mit Eckmarken und feinen Linien, rechte Winkel, viel Luft.
- **Schrift:** Oxanium 700 für Titel, IBM Plex Mono für alles, was eine Messung oder Kennung ist.
- **Farben:** Nachtblau `#0b1233`, Papierweiß `#f3efe4`, Rost `#e2683c`, Gold `#e9b949`.
- **Bewegung:** Akten schieben sich von unten ein und liegen dann still.

## Pixaku: das Fenster über dem Leuchttisch

Das Menü ist selbst ein gelöstes Shikaku. Jede Funktion ist eine Glasscheibe in Bleifassung, ihre Größe zeigt ihre Bedeutung. Hinter dem Fenster liegt eine der Landschaften aus dem Spiel, je nach Tageszeit. Auf der hellen Leuchtscheibe setzen sich echte Steine zu einem Bild zusammen, ein angefangenes Bild liegt dort so, wie man es verlassen hat. Das nächste Fenster der Kampagne wird dabei nicht verraten.

- **Form:** Rechtecke im festen Raster, verbunden durch runde Bleiruten mit Lötpunkten. Jede Scheibe hat eine auf Gehrung geschnittene Fase, eigene Schlieren und wirft ihre Farbe auf die Rute daneben. Symbole bestehen aus Glassteinen.
- **Schrift:** Jost, geometrisch wie die Glasmalerei der zwanziger Jahre. Jeder Buchstabe des Namens sitzt auf einer eigenen Scheibe. Hinter weißer Schrift hält der Shader das Glas unter einer festen Helligkeit.
- **Farben:** Blei `#10181a`, Petrol `#2f525d` für alles Ruhige, warmes Licht `#fff4d2` bis `#f7d48c` für das, was startet oder gewählt ist. Dazu Rubin `#c22a50`, Smaragd `#11896a`, Kobalt `#2566c4`, Bernstein `#bd7410`, Türkis `#187f8f` und Amethyst `#7446ac`, je Bereich eine.
- **Druck:** Die Scheibe sinkt ein, am Rand quillt Licht aus der Fuge, die Rute wirft Schatten nach innen, unter dem Finger sammelt sich Licht. Ein Lichtring läuft durch das Fenster, die Nachbarn geben ein wenig mit. Außerhalb der Startseite gilt dasselbe in CSS, der Schein um den Finger fällt dort auf die Umgebung. Helle Knöpfe werden beim Druck satter statt heller.
- **Klang:** Auflegen ist ein satter, gedämpfter Glaston, Loslassen ein heller Nachklang. Jede Scheibe hat ihre Stufe auf der Leiter des Pixaku-Themas, die Buchstaben spielen seinen Anfang. Schalter klingen beim Einschalten höher als beim Ausschalten.
- **Bewegung:** Das Fenster baut sich in 0,8 Sekunden auf, eine Berührung beendet das sofort. Aus der gedrückten Scheibe wächst der nächste Bildschirm oder das Blatt, dessen Kopfzeile ihre Farbe als Linie behält.
- **Name:** Die Kampagne heißt überall „Fenster von Lumen“.

Gezeichnet wird in `games/pixaku/app/fenster.js` mit höchstens 30 Bildern pro Sekunde, nur während einer Berührung mit voller Rate. Ohne WebGL tragen die Knöpfe ihr Glas in CSS (`ohnegl`).

## Technik

Jeder Look liegt in `games/<kennung>/app/`. `look.js` baut die Startseite um, die Knöpfe behalten Kennung und Aufgabe. Der Rahmen bietet dafür `Shell.look` mit `layout()` und `sheet()`, beschrieben in `shell/js/games.js`. Die Spielesammlung im Web bleibt davon unberührt.
