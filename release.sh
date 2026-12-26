#!/usr/bin/env bash
# Builds a signed ROMO update on your own computer. Run it from the project folder: ./release.sh
# Your key and its password stay here: the password is typed hidden and never saved.
set -euo pipefail
cd "$(dirname "$0")"

# Fingerprint of the key that signed every earlier ROMO. Phones only accept updates with the same one.
EXPECTED="34d80171f3201b62b4290e6db575c190a899a5673eacdb4733f7b626580bab26"

step() { printf '\n🦦 %s\n' "$*"; }
stop() { printf '\n❌ %s\n' "$*" >&2; exit 1; }

step "Checking your tools"
command -v node >/dev/null || stop "Node.js isn't installed."
[ "$(node -p 'process.versions.node.split(".")[0]')" -ge 22 ] || stop "Node.js 22 or newer is needed. You have $(node -v)."

is_java21() { [ -x "$1/bin/javac" ] && [ "$("$1/bin/javac" -version 2>&1 | grep -oE '[0-9]+' | head -1)" -ge 21 ]; }
if ! { [ -n "${JAVA_HOME:-}" ] && is_java21 "$JAVA_HOME"; }; then
  JAVA_HOME=""
  for dir in "$HOME"/.jdks/*21* /usr/lib/jvm/*21* /opt/android-studio/jbr "$HOME"/android-studio/jbr; do
    if is_java21 "$dir"; then JAVA_HOME="$dir"; break; fi
  done
fi
[ -n "$JAVA_HOME" ] || stop "Java 21 wasn't found. Android Studio can add it under Settings > Build Tools > Gradle."
export JAVA_HOME

SDK="${ANDROID_HOME:-$(sed -n 's/^sdk\.dir=//p' android/local.properties 2>/dev/null || true)}"
[ -d "${SDK:-}" ] || stop "The Android SDK wasn't found. Open the android folder in Android Studio once, then try again."
export ANDROID_HOME="$SDK"

export ROMO_KEYSTORE="${ROMO_KEYSTORE:-$HOME/romo-release.keystore}"
[ -f "$ROMO_KEYSTORE" ] || stop "Your signing key isn't at $ROMO_KEYSTORE. If it's elsewhere, run: ROMO_KEYSTORE=/path/to/key ./release.sh"

step "Signing key password (nothing shows while you type)"
read -rsp "Password: " ROMO_STORE_PW; echo
export ROMO_STORE_PW
"$JAVA_HOME/bin/keytool" -list -keystore "$ROMO_KEYSTORE" -storepass:env ROMO_STORE_PW -alias romo >/dev/null 2>&1 \
  || stop "That password didn't open the key. Nothing was built. Run the script to try again."
read -rsp "Key password (press Enter if it's the same): " ROMO_KEY_PW; echo
export ROMO_KEY_PW="${ROMO_KEY_PW:-$ROMO_STORE_PW}"

step "Building the app (a few minutes the first time)"
npm ci --no-audit --no-fund
npm run build
npx cap sync android
(cd android && bash ./gradlew assembleRelease)

BUILT="android/app/build/outputs/apk/release/app-release.apk"
[ -f "$BUILT" ] || stop "The build finished without making an app file."

step "Checking the signature"
APKSIGNER="$(find "$SDK/build-tools" -name apksigner -type f | sort -V | tail -1)"
[ -n "$APKSIGNER" ] || stop "apksigner wasn't found, so the signature couldn't be checked."
FOUND="$("$APKSIGNER" verify --print-certs "$BUILT" | grep -m1 -i 'SHA-256 digest' | grep -oiE '[0-9a-f]{64}')"
[ "$FOUND" = "$EXPECTED" ] || stop "This was signed with a different key, so your phone would refuse it. Don't share this file."

OUT="ROMO-v$(node -p 'require("./package.json").version').apk"
cp "$BUILT" "$OUT"
step "Done! Your update is ready: $PWD/$OUT"
