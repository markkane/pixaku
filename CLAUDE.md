# Regeln für die Arbeit an diesem Repository

Das Repository enthält ein Spielepaket als Web-App. Im Wurzelverzeichnis liegt die gebaute App, die GitHub Pages ausliefert. Der Quellcode liegt in `project/`. Die ausführliche Beschreibung steht in `project/README.md`.

## Feste Regeln

1. **Ein neues Spiel entsteht immer aus der Vorlage.** Niemals Dateien von Hand anlegen oder ein bestehendes Spiel kopieren, sondern:
   `cd project && python3 tools/new-game.py <kennung> "<Name>" "<Unterzeile>"`
   Danach wird das Beispielspiel in `games/<kennung>/` zum eigentlichen Spiel umgebaut.
2. **Der Rahmen kennt keine Spiele.** In `shell/` steht nichts, was nur ein Spiel betrifft: kein Spielname, keine Spielfunktion, keine Stilregel für Elemente eines Spiels. Braucht der Rahmen etwas vom Spiel, bekommt die Schnittstelle in `shell/js/games.js` ein neues, beschriebenes Feld.
3. **Spiele kennen einander nicht.** Was zwei Spiele brauchen, wandert in den Rahmen (`shell/js/` oder `shell/lib/`).
4. **Alles Spieleigene liegt im Ordner des Spiels:** Regeln, Oberfläche, Menü, Bildschirme, Stil, Tutorial, Texte, Bilder.
5. **Namensregel für neue Spiele:** Jeder Name auf oberster Ebene, jede `id` und jede Stilregel beginnt mit der Kennung des Spiels. Gespeichert wird über `Shell.store('<kennung>')`.
6. **Spielregeln stehen in `core.js` ohne Browser** und haben Regeltests in `tests/unit/<kennung>-*.test.js`.
7. **Veröffentlicht wird nur über `npm run release`.** Das Skript bricht ab, wenn Regeltests oder Spieltest fehlschlagen. Danach committen, pushen und auf GitHub prüfen, dass „pages build and deployment“ erfolgreich war.
8. **Vor Umbauten am Stil** den Bildvergleich nutzen: erst `python3 tests/visual/shots.py merken`, nach der Änderung `python3 tests/visual/shots.py pruefen`.
9. **Ändert sich der Levelgenerator absichtlich,** wird der festgehaltene Stand mit `UPDATE_GOLDEN=1 npm test` erneuert und die Änderung im Commit begründet.
10. **`node_modules` und `dist` werden nie eingecheckt.**
11. **Mehrere Chats arbeiten gleichzeitig an diesem Repository.** Vor jeder neuen Aufgabe zuerst den neuesten Stand holen (`git pull` bzw. `git fetch` und vorspulen) und erst darauf aufbauen, denn andere Chats können inzwischen etwas geändert haben. Vor dem Push noch einmal holen und die eigenen Commits darauf setzen (`git rebase`). Konflikte in den gebauten Dateien im Wurzelverzeichnis (`index.html`, `sw.js`, `project/pixaku-webapp.zip`) löst man, indem man den fremden Stand nimmt und danach mit `npm run release` neu baut. Fremde Änderungen an anderen Spielen werden nicht angefasst.

Die Regeln 1 bis 6 prüft `tests/unit/architecture.test.js` bei jedem Testlauf automatisch.

## Arbeitsablauf

```
cd project
npm install            # einmalig
npm test               # Regeltests
npm run release        # Tests, Bau, Spieltest im Browser, Kopie ins Wurzelverzeichnis
```
