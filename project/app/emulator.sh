#!/usr/bin/env bash
# Startet die Testversion auf dem simulierten Android-Handy und prüft sie: app/emulator.sh <apk> <kennung der app> <ordner für bilder>
set -uo pipefail
APK=$1; ID=$2; OUT=$3; mkdir -p "$OUT"
# Ist das simulierte Handy weg, wartet adb sonst endlos
adb() { timeout 120 /usr/bin/env adb "$@"; }
adb install -r "$APK" || exit 1
# Der Startbildschirm des Emulators hängt manchmal, sein Hinweisfenster fängt dann alle Tasten ab. Hänger der eigenen App findet die Suche im Protokoll unten.
adb shell settings put global hide_error_dialogs 1
adb shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS > /dev/null
adb logcat -c
node app/pruefen.mjs "$ID" "$OUT" || FEHLER=1
# Ist das simulierte Handy weg, fehlen Bild und Absturzprotokoll. Das darf nicht als bestanden gelten.
adb wait-for-device || FEHLER=1
adb exec-out screencap -p > "$OUT/start.png"
adb logcat -d > "$OUT/logcat.txt"
[ -s "$OUT/start.png" ] && [ -s "$OUT/logcat.txt" ] || { echo "FEHLER Bild oder Protokoll fehlt"; FEHLER=1; }
adb shell dumpsys package "$ID" | grep -E "versionName|targetSdk" | head -2
if grep -E "FATAL EXCEPTION|ANR in $ID" "$OUT/logcat.txt"; then FEHLER=1; fi
exit "${FEHLER:-0}"
