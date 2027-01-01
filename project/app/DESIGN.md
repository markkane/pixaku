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
- **Bewegung:** Blätter fahren von rechts wie eine Seitenwand herein. Ergebnisse hängen als Anzeigetafel an zwei Seilen von der Decke.
- **Drücken:** Alles ist Tafel mit Dicke. Die Startplatte fährt 9 px in ihren Sockel, die Plattform sinkt mit, der Ninja geht in die Hocke und springt beim Loslassen ab. Danach wächst die Platte über das Bild und fährt als Tor nach oben weg. Auf einer Bahn geht unter dem Finger Licht an, die Scheinwerfer schwenken dorthin, der Ninja zeigt hinunter, beim Turnier gehen die Ringe des Turms an. Die Anzeigetafel schwingt an ihren Seilen zur gedrückten Seite.
- **Klang:** dumpfer Schlag auf Tatami und Holz, am Startknopf dazu gedämpftes Metall und beim Absprung ein leiser Gong.
- **Ruhe:** Staub im Lichtkegel, wiegende Leuchtstäbe, alle neun Sekunden macht sich der Ninja warm.

## Pias Quest: schwebende Inseln

Eine schwebende Insel aus gefasten Würfeln zeigt die aktuelle Welt. Ihr Weg hat fünfzehn Felder, eins je Level. Geschaffte leuchten, Pia wartet auf dem nächsten. Die Reise reiht alle dreizehn Inseln auf. Die Bilder entstehen mit den Klötzen aus dem Spiel (`welten.py`).

- **Form:** Klötze mit sichtbarer Fase, Seitenfläche und Schlagschatten. Rundungen nur an der Kugel.
- **Schrift:** Grandstander 800, freundlich und schwer.
- **Farben:** Himmel und Klötze wechseln mit der Welt. Fest sind Pias Pink `#ff4f8b`, Kronengold `#ffd84d`, Tinte `#2a1746` und Papier `#fff7e6`.
- **Bewegung:** Tafeln springen als Klotz aus dem Knopf, der sie gerufen hat. Vor Level und Reise wächst aus dem gedrückten Klotz eine Wand aus Klötzen und sackt dahinter wieder weg.
- **Drücken:** Der Klotz fährt fast ganz in den Boden, seine Seitenfläche verschwindet, die Fasen tauschen hell und dunkel. Die Insel sackt ab und kippt zur gedrückten Seite, die Brocken darunter fallen ein Stück. Pia schaut zum Finger. Am Startknopf und auf der Insel selbst duckt sie sich und springt beim Loslassen.
- **Klang:** hohler Klotz beim Auflegen, Plopp beim Loslassen, beides über den Regler für Geräusche.
- **Ruhe:** Die Insel schwebt, Brocken treiben, Wolken ziehen, Pia sieht sich um und hüpft ab und zu.

## Cosmodoku: die Fallakte

Die Startseite ist die Titelseite des aktuellen Falls: Illustration des Orts, darunter Aktenzeichen, Titel und die Leute an Bord. Die übrigen Bereiche sind Registerreiter der Akte.

- **Form:** Druckbogen mit Eckmarken und feinen Linien, rechte Winkel, viel Luft.
- **Schrift:** Oxanium 700 für Titel, IBM Plex Mono für alles, was eine Messung oder Kennung ist.
- **Farben:** Nachtblau `#0b1233`, Papierweiß `#f3efe4`, Rost `#e2683c`, Gold `#e9b949`.
- **Bewegung:** Akten schieben sich von unten ein und liegen dann still. Ihr oberer Rand trägt die Farbe des Registers, aus dem sie kommen. Vor einem Fall wächst aus dem Knopf ein Aktenblatt, der Stempel „Freigegeben“ knallt darauf, dann klappt es nach oben auf. Die Reise öffnet sich ebenso aus ihrem Register.
- **Drücken:** Register rutschen hinter die Akte, Tasten verlieren ihre Kante, Linientasten schlagen auf Papierweiß um, Zeilen und Aufträge auf Gold. Die Akte rückt mit, ihre Eckmarken springen auf wie ein Sucher, der Schein der Schreibtischlampe springt zum Finger, die Crew duckt sich. Auf dem Plan handelt jeder Tipp ohne Verzögerung.
- **Klang:** Karton für Register und Karten, Schalterklick für Tasten, Bleistift auf dem Plan, Stempelschlag beim Öffnen eines Falls.
- **Ruhe:** Kamerafahrt im Bild, der Lampenschein wandert über die Akte, die Crew bewegt sich leicht.

## Pixaku: das Fenster über dem Leuchttisch

Das Menü ist selbst ein gelöstes Shikaku. Jede Funktion ist eine Glasscheibe in Bleifassung, ihre Größe zeigt ihre Bedeutung. Nur die Scheibe, mit der es weitergeht, wird voll durchleuchtet.

- **Form:** Rechtecke im festen Raster, verbunden durch Bleiruten mit Lötpunkten. Glas mit Schlieren, Glanzkante oben links.
- **Schrift:** Jost, geometrisch wie die Glasmalerei der zwanziger Jahre. Jeder Buchstabe des Namens sitzt auf einer eigenen Scheibe.
- **Farben:** Werkstatt `#0e1416`, Blei `#2a3033`, Rauchglas in Blaugrün, dazu Rubin, Bernstein, Smaragd und Kobalt, immer nur wenig auf einmal.
- **Bewegung:** Scheiben leuchten auf, Blätter gleiten wie eine Glastafel über den Tisch.

## Technik

Jeder Look liegt in `games/<kennung>/app/`. `look.js` baut die Startseite um, die Knöpfe behalten Kennung und Aufgabe. Der Rahmen bietet dafür `Shell.look` mit `layout()` und `sheet()`, beschrieben in `shell/js/games.js`. Die Spielesammlung im Web bleibt davon unberührt.
