#!/bin/bash
# Muat turun B-roll (Mixkit Stock Video Free License) & pecahkan kepada frame.
set -e; cd "$(dirname "$0")/.."
get(){ # nama id slug mula(saat)
 mkdir -p broll/$1; url=$(curl -sL "https://mixkit.co/free-stock-video/$3-$2/" | grep -oE "https://assets.mixkit.co[^\" ]*$2[^\" ]*-720.mp4" | head -1)
 curl -sL -o broll/$1.mp4 "$url"; ffmpeg -v error -y -ss $4 -i broll/$1.mp4 -vf "fps=30,scale=-2:900" -frames:v 120 -q:v 2 broll/$1/%04d.jpg; }
get treadmill 100530 people-running-on-treadmills-at-the-gym 8
get machine 100541 man-building-strength-on-a-gym-machine 2
get vibe 4506 man-exercising-with-a-kettlebell 5
get homeroom 42898 woman-exercising-in-her-living-room 2
get homejump 42900 woman-exercising-in-her-cozy-home 1
get homedb 42899 woman-exercising-with-small-dumbbells 2
# Gambar rujukan Pinterest pilihan pemilik projek (hak milik pihak lain, bukan sebahagian lesen Mixkit)
mkdir -p broll/pins; n=0
for u in eb/3d/b6/eb3db6e010117c0a4b7781c784f6cb1c 5f/34/1e/5f341e0caef27b888a8b6973614447cc 47/2e/45/472e45e8a191d6d7482a75279824e16e 74/c2/da/74c2da6095b6c4f87337985146dc6ce3 8f/f5/b6/8ff5b696760ce7f80ff6fd8c07ab3f82; do
 n=$((n+1)); curl -sfL -o broll/pins/$n.jpg "https://i.pinimg.com/736x/$u.jpg"; done
