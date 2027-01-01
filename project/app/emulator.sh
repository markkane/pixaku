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
# Bild und Protokoll legt pruefen.mjs vor den schweren Szenen ab. Danach kommt das jüngste Protokoll dazu, falls das simulierte Handy noch da ist.
[ -s "$OUT/start.png" ] && [ -s "$OUT/logcat.txt" ] || { echo "FEHLER Bild oder Protokoll fehlt"; FEHLER=1; }
if [ "$(timeout 20 /usr/bin/env adb get-state 2>/dev/null)" = device ]; then
  adb logcat -d >> "$OUT/logcat.txt"
  adb shell dumpsys package "$ID" | grep -E "versionName|targetSdk" | head -2
fi
if grep -E "FATAL EXCEPTION|ANR in $ID" "$OUT/logcat.txt"; then FEHLER=1; fi
exit "${FEHLER:-0}"
