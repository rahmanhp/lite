#!/bin/bash
# Takes pictures of every component in Light and Dark: gallery.sh macos, or gallery.sh ios <simulator id>.
# They go to native/apple/Gallery/.build/gallery.
set -euo pipefail
cd "$(dirname "$0")"
out="$PWD/.build/gallery"
id=app.vercel.litedesignsystem.gallery
mkdir -p "$out"

# bundle <app> <folder of Info.plist> <folder of the program> <program>
bundle() {
  local app=$1 plist=$2 bin=$3 program=$4
  rm -rf "$app"
  mkdir -p "$plist" "$bin"
  cp "$program" "$bin/LiteGallery"
  cat > "$plist/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>CFBundleIdentifier</key><string>$id</string>
  <key>CFBundleName</key><string>LiteGallery</string>
  <key>CFBundleExecutable</key><string>LiteGallery</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>1.0</string>
  <key>CFBundleVersion</key><string>1</string>
  <key>UILaunchScreen</key><dict/>
</dict></plist>
PLIST
}

if [ "$1" = macos ]; then
  swift build --product LiteGallery
  app="$PWD/.build/LiteGallery-macos.app"
  bundle "$app" "$app/Contents" "$app/Contents/MacOS" "$(swift build --show-bin-path)/LiteGallery"
  open -W -n "$app" --stdout "$out/macos.log" --stderr "$out/macos.log" --args "$out"
  cat "$out/macos.log"
  rm "$out/macos.log"
  test -f "$out/macos-navigation-dark.png"
else
  device=$2
  target=(--product LiteGallery --triple "$(uname -m)-apple-ios17.0-simulator" --sdk "$(xcrun --sdk iphonesimulator --show-sdk-path)" --scratch-path .build/ios)
  swift build "${target[@]}"
  app="$PWD/.build/LiteGallery-ios.app"
  bundle "$app" "$app" "$app" "$(swift build "${target[@]}" --show-bin-path)/LiteGallery"
  xcrun simctl bootstatus "$device" -b
  xcrun simctl install "$device" "$app"
  for mode in light dark; do
    xcrun simctl ui "$device" appearance "$mode"
    for page in controls input list navigation chat-messages chat-work chat-questions chat-input chat-conversation chat-list; do
      xcrun simctl launch --terminate-running-process "$device" "$id" "$page"
      sleep 4
      xcrun simctl io "$device" screenshot "$out/ios-$page-$mode.png"
    done
  done
fi
