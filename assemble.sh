#!/bin/bash
# assemble.sh <folder frame 3D> <folder overlay> <keluaran.mp4> : gabung 3D + grafik + audio
set -e; F=$1; O=$2; cd "$(dirname "$0")"
for l in "$F"/*_L.png; do r=${l/_L/_R}; o=${l/_L/}; [ -e "$o" ] || ffmpeg -v error -y -i "$l" -i "$r" -filter_complex hstack "$o" </dev/null; done
ffmpeg -v error -y -framerate 24 -i "$F/%05d.png" -framerate 24 -i "$O/%05d.png" -i audio/mix.wav -filter_complex \
"[0]scale=1080:1920:flags=lanczos,unsharp=5:5:0.45,eq=contrast=1.04:saturation=1.06[a];[a][1]overlay=format=auto,format=yuv420p[v];[2]loudnorm=I=-14:TP=-1.2:LRA=9,aresample=48000[s]" \
-map "[v]" -map "[s]" -c:v libx264 -crf 17 -preset medium -c:a aac -b:a 192k -movflags +faststart -shortest "$3"
