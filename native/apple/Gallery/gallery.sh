#!/bin/bash
# Takes pictures of every component and block in Light and Dark: gallery.sh macos, or gallery.sh ios <simulator id>. With
# gallery.sh ipad <simulator id> it takes the ones that look different on iPad.
# gallery.sh macos-motion [part of a name] films the components that move, one sheet of pictures for each scene, with animations on.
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
  <key>UIDeviceFamily</key><array><integer>1</integer><integer>2</integer></array>
  <key>UIRequiresFullScreen</key><true/>
</dict></plist>
PLIST
}

if [ "$1" = macos ] || [ "$1" = macos-motion ]; then
  swift build --product LiteGallery
  app="$PWD/.build/LiteGallery-macos.app"
  bundle "$app" "$app/Contents" "$app/Contents/MacOS" "$(swift build --show-bin-path)/LiteGallery"
  extra=()
  [ "$1" = macos ] || extra=(motion ${2:+"$2"})
  open -W -n "$app" --stdout "$out/macos.log" --stderr "$out/macos.log" --args "$out" ${extra[@]+"${extra[@]}"}
  cat "$out/macos.log"
  rm "$out/macos.log"
  if [ "$1" = macos-motion ]; then
    ls "$out"/motion-*.png
    exit
  fi
  test -f "$out/macos-block-whats-new-dark.png"
else
  device=$2
  if [ "$1" = ipad ]; then
    pages=(block-list-detail block-chat-app block-assistant-panel block-record-panel block-direct-messages)
    pages+=(block-image-studio block-agent-overview block-agent-workspace block-run-trace block-book-meeting block-product-catalog)
    pages+=(block-kanban-board block-project-home block-team-calendar block-task-detail block-product-detail block-video-page)
    pages+=(block-analytics-dashboard block-goals-progress block-conversion-funnel)
    pages+=(block-note-editor block-notifications-inbox block-mail-inbox block-photo-gallery)
  else
    pages=(controls input list navigation chat-messages chat-work chat-questions chat-input chat-conversation chat-list)
    pages+=(agent-plan agent-queue agent-runs agent-code agent-errors agent-panels agent-voice agent-images agent-workflow)
    pages+=(input-fields input-tags input-pickers input-color input-emoji input-small input-sign input-keypad input-lists input-transfer input-rich-text)
    pages+=(data-timeline data-lists data-pictures data-table data-json data-media data-calendar data-week data-gantt data-kanban)
    pages+=(data-people data-files data-grid data-deck collab-comments collab-activity collab-cursors collab-versions)
    pages+=(chart-area chart-bar chart-table chart-round chart-radar chart-scatter chart-heatmap chart-funnel chart-treemap chart-candlestick)
    pages+=(nav-page nav-small nav-actions nav-swipe nav-lightbox nav-coachmark nav-notifications nav-morph nav-cropper nav-filters)
    pages+=(effect-text effect-rows effect-beams effect-backgrounds effect-globe effect-landing effect-buttons)
    # The wide tables are only for the Mac.
    wide=$(sed -n '/func isOnThisSystem/,/contains/p' Sources/LiteGallery/BlockPages.swift | grep -o 'block-[a-z-]*')
    while read -r page; do
      grep -qx "$page" <<< "$wide" || pages+=("$page")
    done < <(sed -n 's/^ *"\(block-[a-z-]*\)",$/\1/p' Sources/LiteGallery/BlockPages.swift)
  fi
  target=(--product LiteGallery --triple "$(uname -m)-apple-ios17.0-simulator" --sdk "$(xcrun --sdk iphonesimulator --show-sdk-path)" --scratch-path .build/ios)
  swift build "${target[@]}"
  app="$PWD/.build/LiteGallery-ios.app"
  bundle "$app" "$app" "$app" "$(swift build "${target[@]}" --show-bin-path)/LiteGallery"
  xcrun simctl bootstatus "$device" -b
  xcrun simctl install "$device" "$app"
  for mode in light dark; do
    xcrun simctl ui "$device" appearance "$mode"
    for page in "${pages[@]}"; do
      xcrun simctl launch --terminate-running-process "$device" "$id" "$page"
      sleep 4
      xcrun simctl io "$device" screenshot "$out/$1-$page-$mode.png"
    done
  done
fi
