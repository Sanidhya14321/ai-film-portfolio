#!/bin/zsh
# render.sh <film> [quality]: finished film to studio/out/<film>.mp4
cd "$(dirname "$0")"; S=$PWD; mkdir -p out; export HYPERFRAMES_NO_TELEMETRY=1
if [ $1 = crumb ]; then cd crumb && npx remotion render src/index.ts main "$S/out/crumb.mp4" --codec=h264 --crf=17 --log=error
else HF=$(find ~/.claude/plugins/cache/hyperframes -name plugin-cli.mjs | head -1); cd $1 && node "$HF" render --workers ${WORKERS:-4} --quality ${2:-delivery} -o "$S/out/$1.mp4"; fi
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,duration -of csv=p=0 "$S/out/$1.mp4"
