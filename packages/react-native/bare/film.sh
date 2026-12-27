#!/usr/bin/env bash
# Films every scene on the running simulator or emulator. A scene that fails doesn't stop the others.
# film.sh <out> <app id>, from anywhere; Maestro has to be on the PATH.
set -uo pipefail
here=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$1" && cd "$1"
node "$here/flows.mjs" flows "$2"
failed=()
for flow in flows/*.yaml; do
  name=$(basename "$flow" .yaml)
  maestro test "$flow" > "$name.log" 2>&1 || failed+=("$name")
done
echo "Failed scenes: ${failed[*]:-none}" | tee result.txt
# The app itself has to open; the rest is for people to look at.
[[ ! " ${failed[*]:-} " == *" button "* ]]
