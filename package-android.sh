#!/usr/bin/env bash
# Run from the repository root after the three Gradle checks.
set -euo pipefail
apk=luma/app/build/outputs/apk/debug/app-debug.apk
"${ANDROID_HOME:?Set ANDROID_HOME}/build-tools/34.0.0/apksigner" verify --verbose "$apk"
for file in public/bay.jpg public/item{0..5}.webp; do
  cmp "$file" "luma/app/src/main/res/drawable-nodpi/${file##*/}"
done
for file in luma/app/src/main/assets/audio/*.mp3; do
  cmp "$file" "public/audio/${file##*/}"
done
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
zip -q "$stage/source.zip" luma/{AGENTS.md,README.md,gradlew,gradlew.bat,settings.gradle.kts,gradle.properties,gradle/libs.versions.toml,gradle/wrapper/gradle-wrapper.{jar,properties},docs/*.md,app/build.gradle.kts} \
  luma/app/src/main/{AndroidManifest.xml,assets/*.json,assets/audio/*.mp3,res/drawable/*.xml,res/drawable-nodpi/*.{jpg,webp},res/xml/*.xml,java/dev/lumo/*.kt} \
  luma/app/src/test/java/dev/lumo/*.kt
unzip -tq "$stage/source.zip"
cp "$apk" public/lumo-debug.apk
mv "$stage/source.zip" public/lumo-source.zip
sha256sum public/lumo-{debug.apk,source.zip}
