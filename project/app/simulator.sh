#!/usr/bin/env bash
# Startet die Testversion auf einem simulierten iPhone: app/simulator.sh <App.app> <kennung der app> <ordner für bilder>
set -uo pipefail
APP=$1; ID=$2; OUT=$3; mkdir -p "$OUT"
GERAET=$(xcrun simctl list devices available -j | python3 -c "import json,sys;d=json.load(sys.stdin)['devices'];import re;g=[x for k in sorted(d,reverse=True) if 'iOS' in k for x in d[k] if x['name'].startswith('iPhone')];print(next((x for x in g if re.fullmatch(r'iPhone \d+( Pro)?',x['name'])),g[0])['udid'])")
xcrun simctl bootstatus "$GERAET" -b || exit 1
xcrun simctl install "$GERAET" "$APP" || exit 1
for lauf in 1 2; do
  # Direkt nach dem Hochfahren nimmt der Simulator Starts manchmal noch nicht an, deshalb bis zu drei Versuche
  for _ in 1 2 3; do
    xcrun simctl launch --console-pty --terminate-running-process "$GERAET" "$ID" > "$OUT/protokoll-$lauf.txt" 2>&1 & P=$!
    for _ in $(seq 45); do grep -q PX_BEREIT "$OUT/protokoll-$lauf.txt" && break 2; kill -0 $P 2> /dev/null || break; sleep 2; done
    kill $P 2> /dev/null; sleep 10
  done
  sleep 3; xcrun simctl io "$GERAET" screenshot "$OUT/start-$lauf.png"
  xcrun simctl terminate "$GERAET" "$ID" 2> /dev/null; wait $P 2> /dev/null
  M=$(grep -m1 PX_BEREIT "$OUT/protokoll-$lauf.txt" | tr -d '\r'); echo "Start $lauf: ${M:-keine Meldung}"
  if [ -z "$M" ] || ! grep -q '\\*"fehler\\*":\[\]' <<< "$M"; then tail -40 "$OUT/protokoll-$lauf.txt"; FEHLER=1; fi
done
exit "${FEHLER:-0}"
