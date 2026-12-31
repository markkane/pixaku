#!/usr/bin/env bash
# Macht aus der gebauten Webseite eine App für iPhone und iPad.
# Aufruf: app/ios.sh <kennung> <test|store|hochladen>
#   test:      App für den iPhone-Simulator, ohne Unterschrift
#   store:     Archiv für echte Geräte ohne Unterschrift. Zeigt, dass die Store-Fassung baut.
#   hochladen: unterschriebenes Archiv, geht direkt zu App Store Connect. Braucht APPLE_TEAM, ASC_KEY_ID, ASC_ISSUER und die Schlüsseldatei ASC_KEY_DATEI.
# Braucht macOS mit Xcode 27, Node 24 und Python mit Pillow. Auf GitHub erledigen das .github/workflows/ios.yml und einreichen.yml.
set -euo pipefail
cd "$(dirname "$0")/.."
G=$1; ZIEL=$2; ART=store; [ "$ZIEL" = test ] && ART=test
D="dist/ios-$G"
python3 tools/build_app.py "$G" "$ART"
rm -rf "$D" && mkdir -p "$D"
cp app/package.json app/package-lock.json "$D/"
ln -s "$PWD/app/node_modules" "$D/node_modules"
python3 app/konfig.py "$G" "$ART" "$D"
(cd "$D" && npx cap add ios)
python3 app/ios.py "$G" "$ART"
[ "${NUR_VORBEREITEN:-}" ] && exit 0
E="$PWD/dist/ergebnis"; mkdir -p "$E"
cd "$D/ios/App"
B=(xcodebuild -project App.xcodeproj -scheme App -derivedDataPath "$PWD/../bau" -quiet)
case "$ZIEL" in
  test)
    "${B[@]}" -configuration Debug -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' CODE_SIGNING_ALLOWED=NO build
    rm -rf "$E/$G-simulator.app"; cp -R ../bau/Build/Products/Debug-iphonesimulator/App.app "$E/$G-simulator.app" ;;
  store)
    "${B[@]}" -configuration Release -destination 'generic/platform=iOS' -archivePath "$E/$G.xcarchive" CODE_SIGNING_ALLOWED=NO archive ;;
  hochladen)
    AUTH=(-allowProvisioningUpdates -authenticationKeyPath "$ASC_KEY_DATEI" -authenticationKeyID "$ASC_KEY_ID" -authenticationKeyIssuerID "$ASC_ISSUER")
    "${B[@]}" -configuration Release -destination 'generic/platform=iOS' -archivePath "$E/$G.xcarchive" DEVELOPMENT_TEAM="$APPLE_TEAM" CODE_SIGN_STYLE=Automatic CODE_SIGN_IDENTITY='Apple Development' "${AUTH[@]}" archive
    plutil -create xml1 export.plist
    plutil -insert method -string app-store-connect export.plist
    plutil -insert destination -string upload export.plist
    plutil -insert teamID -string "$APPLE_TEAM" export.plist
    xcodebuild -exportArchive -archivePath "$E/$G.xcarchive" -exportOptionsPlist export.plist -exportPath "$E/$G-export" "${AUTH[@]}" ;;
  *) echo "Unbekanntes Ziel: $ZIEL"; exit 1 ;;
esac
