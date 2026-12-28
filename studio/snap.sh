#!/bin/zsh
# snap.sh <film> <t,t,...> -> one contact sheet in the temp folder
cd "$(dirname "$0")/$1"; export HYPERFRAMES_NO_TELEMETRY=1
HF=$(find ~/.claude/plugins/cache/hyperframes -name plugin-cli.mjs | head -1); O="${TMPDIR:-/tmp}/film-look"; mkdir -p $O
D=$(node "$HF" snapshot --at $2 2>&1 | tee $O/$1.log | grep -oE '/Users.*snapshots/[0-9a-f-]{36}' | head -1)
grep -iE "error|warn|✗" $O/$1.log | head -8
L=("$D"/frame-*.png); ffmpeg -v error -y $(for f in $L; do printf -- '-i\n%s\n' "${f// /@@}"; done | sed 's/@@/ /g' >/dev/null) -pattern_type glob -i "$D/frame-*.png" -vf "scale=${4:-900}:-1,tile=${3:-2}x4:padding=6" -frames:v 1 $O/$1.jpg; echo $O/$1.jpg
