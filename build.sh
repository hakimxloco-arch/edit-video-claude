#!/bin/bash
# Full build. Needs node+playwright, ffmpeg, python3 with numpy+scipy.
set -e; cd "$(dirname "$0")"; TMP=$(mktemp -d); mkdir -p output
${PYTHON:-python3} src/audio.py $TMP/mix.wav
node src/render.js video $TMP/v.mp4 $TMP
ffmpeg -y -v error -i $TMP/v.mp4 -i $TMP/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart -shortest output/home_vs_gym_tiktok.mp4
rm -rf $TMP
