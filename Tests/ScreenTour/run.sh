#!/bin/bash
# CI only: prepares the source for the tour (prepare), or runs the built app through it (tour).
set -euo pipefail
if [ "$1" = prepare ]; then
  cp Tests/ScreenTour/ScreenTour.swift TrueLife/App/ScreenTour.swift
  sed -i '' 's/RootView()/TourView()/' TrueLife/App/TrueLifeApp.swift
  exit 0
fi
APP=$2; OUT=$3; ID=com.example.truelife
DEV=$(xcrun simctl list devices available | grep -E "iPhone" | head -1 | grep -oE "[0-9A-F-]{36}")
[ "${TOUR_SMALL:-}" = true ] && DEV=$(xcrun simctl create "Small iPhone" com.apple.CoreSimulator.SimDeviceType.iPhone-SE-3rd-generation)
xcrun simctl list devices available | grep "$DEV"
xcrun simctl bootstatus "$DEV" -b >/dev/null
xcrun simctl install "$DEV" "$APP"
D=$(xcrun simctl get_app_container "$DEV" $ID data)/Documents/tour
next=0; crashes=0; mkdir -p "$OUT"
while :; do
  SIMCTL_CHILD_TOUR=1 SIMCTL_CHILD_TOUR_START=$next xcrun simctl launch --terminate-running-process "$DEV" $ID
  last=""; same=0
  while [ $same -lt 25 ]; do
    sleep 1; now=$(tail -1 "$D/log.txt" 2>/dev/null || true)
    case "$now" in DONE*) break 2;; esac
    if [ "$now" = "$last" ]; then same=$((same+1)); else same=0; last=$now; fi
  done
  echo "STUCK OR CRASHED at step: $last"; crashes=$((crashes+1))
  [ -n "$last" ] && next=$(( ${last%% *} + 1 )) || true
  [ $crashes -lt 25 ] || break
done
cp -R "$D/." "$OUT/"
find ~/Library/Logs/DiagnosticReports -name "TrueLife*" -exec cp {} "$OUT/" \; 2>/dev/null || true
for f in "$OUT"/TrueLife*.ips; do [ -e "$f" ] && grep -oE '"(symbol|sourceFile|sourceLine)" ?: ?[^,}]*' "$f" | head -24 && echo ---; done || true
tail -2 "$OUT/log.txt"; echo "Pictures: $(ls "$OUT" | grep -c jpg); crashes: $crashes"
