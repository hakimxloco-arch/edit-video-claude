#!/bin/bash
# ./sheet.sh out.jpg t1 t2 ... : contact sheet for checking frames
cd "$(dirname "$0")"; o=$1; shift; node src/render.js stills "$@"; ffmpeg -v error -y -i build/st/%03d.jpg -vf "scale=360:-1,tile=6x2" -frames:v 1 $o
