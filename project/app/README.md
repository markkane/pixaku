# Apps für Play Store und App Store

Alle vier Spiele laufen durch denselben Bau. Was eine App ausmacht, liegt in `games/<kennung>/app/`.

| Datei | Inhalt |
| --- | --- |
| `app.json` | Name, Kennung, Version, Startfarbe, eigene Schriften, Text zur Kamera |
| `info.html` | Blatt „Datenschutz und Lizenzen“ in den Optionen |
| `start.html`, `look.css`, `look.js` | eigener Look der App, gilt nicht in der Spielesammlung |
| `symbol.py` und die Bilder daraus | App-Symbol und Titelgrafik |

## Bauen

- `python3 tools/build_app.py <kennung>` baut die Webseite der App, `python3 tests/e2e/app.py <kennung>` prüft sie ohne Netz.
- `python3 tools/store_bilder.py <kennung>` macht die Bildschirmfotos für beide Stores nach `games/<kennung>/app/szenen.json`.
- `python3 tools/build_sammlung.py probe` baut die Testseite für Claude, `… web` die neue Spielesammlung als Web-App. Beide zeigen vier Kacheln, dahinter läuft jedes Spiel als eigene App. Zurück führt nur der Knopf im Hauptmenü. `tools/release.sh` legt die Web-Fassung unter `/neu/` neben die bisherige Sammlung, beide benutzen dieselben Spielstände.
- `app/android.sh <kennung> <test|store>` baut Android, `app/ios.sh <kennung> <test|store|hochladen>` baut iOS.
- GitHub baut und prüft bei jeder Änderung an den Apps (`android.yml`, `ios.yml`).
- `einreichen.yml` startet man von Hand. Es unterschreibt und lädt bei Apple gleich hoch.

Für eine neue Version die Zahl in `app.json` erhöhen. Die laufende Nummer vergibt GitHub.

## Kennungen

Sie lassen sich nach dem ersten Hochladen nie mehr ändern. Testversionen haben die Endung `.test` und liegen neben der echten App.

## Schlüssel

Schlüssel gehören nie ins Repository. `test.keystore` ist die Ausnahme: absichtlich offen und nur für Testversionen. Geheimnisse des Repositorys:

- `ANDROID_KEYSTORE_B64`, `ANDROID_KEYSTORE_PASS`: Upload-Schlüssel als Base64, Alias `upload`
- `APPLE_TEAM`: Team-ID aus dem Apple-Entwicklerkonto
- `ASC_KEY_ID`, `ASC_ISSUER`, `ASC_KEY_P8`: Schlüssel für App Store Connect mit Rolle „App Manager“ oder höher

## Spielstände

`nativ.js` schreibt beim Verlassen eine Zweitkopie aller Spielstände in eine Datei der App. Ist der Speicher der Webansicht beim Start leer, wird sie zurückgeholt.
