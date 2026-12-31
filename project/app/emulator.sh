#!/usr/bin/env bash
# Startet die Testversion auf dem simulierten Android-Handy und prüft sie: app/emulator.sh <apk> <kennung der app> <ordner für bilder>
set -uo pipefail
APK=$1; ID=$2; OUT=$3; mkdir -p "$OUT"
adb install -r "$APK" || exit 1
adb logcat -c
node app/pruefen.mjs "$ID" || FEHLER=1
adb exec-out screencap -p > "$OUT/start.png"
adb logcat -d > "$OUT/logcat.txt"
adb shell dumpsys package "$ID" | grep -E "versionName|targetSdk" | head -2
if grep "FATAL EXCEPTION" "$OUT/logcat.txt"; then FEHLER=1; fi
exit "${FEHLER:-0}"
