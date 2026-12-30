#!/usr/bin/env bash
# Startet die Testversion auf dem simulierten Handy: Bilder, Zurück-Taste, Neustart, keine Abstürze.
set -uo pipefail
APK=$1; ID=$2; OUT=$3; mkdir -p "$OUT"
adb install -r "$APK" || exit 1
adb logcat -c
adb shell monkey -p "$ID" -c android.intent.category.LAUNCHER 1 > /dev/null
sleep 25; adb exec-out screencap -p > "$OUT/1-start.png"
read -r W H < <(adb shell wm size | tail -1 | sed -E 's/.*: ([0-9]+)x([0-9]+).*/\1 \2/')
tippe() { adb shell input tap $((W * $1 / 100)) $((H * $2 / 100)); }
tippe 28 73; sleep 8; adb exec-out screencap -p > "$OUT/2-kampagne.png"
adb shell input keyevent BACK; sleep 5; adb exec-out screencap -p > "$OUT/3-zurueck.png"
adb shell pidof "$ID" > /dev/null || { echo "App läuft nach der Zurück-Taste nicht mehr"; FEHLER=1; }
adb shell input keyevent BACK; sleep 4; adb exec-out screencap -p > "$OUT/4-minimiert.png"
adb shell am force-stop "$ID"; adb shell monkey -p "$ID" -c android.intent.category.LAUNCHER 1 > /dev/null
sleep 12; adb exec-out screencap -p > "$OUT/5-neustart.png"
adb logcat -d > "$OUT/logcat.txt"
adb shell dumpsys package "$ID" | grep -E "versionName|versionCode|targetSdk" | head -4
grep -E "Capacitor/Console|chromium.*(ERROR|CONSOLE)" "$OUT/logcat.txt" | tail -20
if grep -E "FATAL EXCEPTION|Capacitor/Console: .*(Uncaught|Error)" "$OUT/logcat.txt"; then FEHLER=1; fi
exit "${FEHLER:-0}"
