#!/usr/bin/env bash
# Films every scene on the running simulator or emulator. A scene that fails doesn't stop the others.
# film.sh <out> <app id> [scenes], from anywhere; Maestro has to be on the PATH.
set -uo pipefail
here=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$1" && cd "$1"
node "$here/flows.mjs" flows "$2" "${3:-}"
failed=()
for flow in flows/*.yaml; do
  name=$(basename "$flow" .yaml)
  maestro test --test-output-dir "$PWD/$name" "$flow" > "$name.log" 2>&1 || failed+=("$name")
done
# Where Maestro puts the films depends on its version.
cp -r "$HOME/.maestro/tests" tests 2> /dev/null || true
echo "Failed scenes: ${failed[*]:-none}" | tee result.txt
# The app itself has to open; the rest is for people to look at.
[[ ! " ${failed[*]:-} " == *" button "* ]]
