#!/usr/bin/env bash
# Macht aus der gebauten Webseite eine Android-App.
# Aufruf: app/android.sh <kennung> <test|store>
#   test:  APK zum direkten Installieren, eigene Kennung mit Endung .test, unterschrieben mit dem offenen Testschlüssel app/test.keystore
#   store: AAB für den Play Store, absichtlich ohne Unterschrift. Der Schlüssel dafür liegt nie im Repository.
# Braucht Node 24, Python mit Pillow, Java 21 und das Android SDK. Auf GitHub erledigt das .github/workflows/android.yml.
set -euo pipefail
cd "$(dirname "$0")/.."
G=$1; ART=$2
python3 tools/build_app.py "$G" "$ART"
rm -rf dist/android-$G && mkdir -p dist/android-$G
cp app/package.json app/package-lock.json dist/android-$G/
ln -s "$PWD/app/node_modules" dist/android-$G/node_modules
python3 app/konfig.py "$G" "$ART" "dist/android-$G"
(cd dist/android-$G && npx cap add android)
python3 app/android.py "$G" "$ART"
[ "${NUR_VORBEREITEN:-}" ] && exit 0
cd dist/android-$G/android
mkdir -p ../../ergebnis
if [ "$ART" = test ]; then
  ./gradlew --no-daemon assembleRelease
  cp app/build/outputs/apk/release/app-release.apk "../../ergebnis/$G-test.apk"
else
  ./gradlew --no-daemon bundleRelease
  cp app/build/outputs/bundle/release/app-release.aab "../../ergebnis/$G-store-ohne-unterschrift.aab"
fi
