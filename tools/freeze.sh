#!/bin/sh
# Make a frozen copy of the map for an application link.
# The copy lives in its own folder and is never edited again, so the
# link reviewers open shows exactly what it showed on the day you froze it.
#
# Usage: sh tools/freeze.sh 2027-01-20 path/to/summary.json
#   summary.json is what the Sheet's /exec?action=summary&days=365 address
#   returns. Open that address in a browser and save the page as a file.
set -e
DATE="$1"; DATA="$2"
[ -n "$DATE" ] && [ -f "$DATA" ] || { echo "Usage: sh tools/freeze.sh YYYY-MM-DD summary.json"; exit 1; }
OUT="pilot-$DATE"
[ -e "$OUT" ] && { echo "$OUT already exists. A frozen copy is never changed."; exit 1; }
mkdir "$OUT"
for f in index.html app.js styles.css issues-data.js mohallas.js lyari-transformation.html; do
  [ -f "$f" ] && cp "$f" "$OUT/"
done
cp "$DATA" "$OUT/data.json"
node -e 'JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")).ok||process.exit(1)' "$OUT/data.json" \
  || { echo "data.json is not a valid summary"; rm -r "$OUT"; exit 1; }
cat > "$OUT/config.js" <<CFG
window.LYARI_OPEN_MAP = {
  REPORTS_URL: "",
  MIN_REPORTS_PER_STREET: 3,
  DEFAULT_DAYS: 365,
  SNAPSHOT_DATE: "$DATE",
  SNAPSHOT_DATA: "data.json",
  LIVE_URL: "https://tajbellucci.github.io/lyari-3d-map/",
};
CFG
echo "Frozen copy made in $OUT. Commit it, then link https://tajbellucci.github.io/lyari-3d-map/$OUT/"
