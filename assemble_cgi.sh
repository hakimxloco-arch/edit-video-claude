#!/bin/bash
# blackfix: frame 00446 (kamera tembus dinding) diganti dgn frame 00445: ffmpeg -i 00445.png -vf gblur=sigma=45:sigmaV=2 00446.png
# assemble_cgi.sh <folder frame 3D> <folder overlay> <keluaran.mp4> : bloom + vignette + kapsyen + audio
# anime: VIG=PI/12 (vignette lembut supaya putih kekal cerah)
set -e; F=$1; O=$2; cd "$(dirname "$0")"
ffmpeg -v error -y -framerate 24 -i "$F/%05d.png" -framerate 24 -i "$O/%05d.png" -i audio/cgi_mix.wav -filter_complex \
"[0]format=gbrp,split=3[a][b][c];[b]colorlevels=rimin=.80:gimin=.80:bimin=.90,gblur=sigma=7[g1];[c]colorlevels=rimin=.80:gimin=.80:bimin=.90,gblur=sigma=26[g2];\
[a][g1]blend=all_mode=screen:all_opacity=.35[h];[h][g2]blend=all_mode=screen:all_opacity=.45,scale=1080:1920:flags=lanczos,unsharp=5:5:0.45,vignette=${VIG:-PI/6.5},eq=contrast=1.04:saturation=1.08[v0];\
[v0][1]overlay=format=auto,format=yuv420p[v];[2]loudnorm=I=-14:TP=-1.2:LRA=9,aresample=48000[s]" \
-map "[v]" -map "[s]" -c:v libx264 -crf 19 -preset slow -c:a aac -b:a 192k -movflags +faststart -shortest "$3"
