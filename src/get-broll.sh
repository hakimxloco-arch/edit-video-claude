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
