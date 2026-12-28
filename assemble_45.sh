#!/bin/bash
# assemble_45.sh <folder frame> <folder overlay> <keluaran.mp4> : bloom lembut + vignette + grafik + audio (versi 45s)
set -e; cd "$(dirname "$0")" 2>/dev/null; R=$PWD; cd "$OLDPWD"
ffmpeg -v error -y -framerate 24 -i "$1/%05d.png" -framerate 24 -i "$2/%05d.png" -i "$R/audio/v45_mix.wav" -filter_complex \
"[0]format=gbrp,split[a][b];[b]colorlevels=rimin=.78:gimin=.78:bimin=.82,gblur=sigma=20[g];[a][g]blend=all_mode=screen:all_opacity=.35,unsharp=5:5:0.35,vignette=PI/9,eq=contrast=1.03:saturation=1.06[v0];\
[v0][1]overlay=format=auto,format=yuv420p[v];[2]loudnorm=I=-14:TP=-1.2:LRA=9,aresample=48000[s]" \
-map "[v]" -map "[s]" -c:v libx264 -crf 18 -preset slow -c:a aac -b:a 192k -movflags +faststart -t 45 "$3"
