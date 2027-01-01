#!/bin/bash
# Usage: ./build.sh          full render
#        ./build.sh audio    remix audio only (e.g. after adding audio/music.mp3)
set -e; cd "$(dirname "$0")"; mkdir -p build out
if [ "$1" != audio ]; then python3 src/timeline.py; node src/render.js info; node src/render.js video 4; fi
python3 src/music.py
python3 src/audio.py
ffmpeg -v error -y -i build/video.mp4 -i build/mix.wav -c:v copy -af loudnorm=I=-14:TP=-2.5:LRA=9 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart out/dumbbell-stickman-v4.mp4
