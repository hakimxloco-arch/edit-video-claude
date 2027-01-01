set -e; cd "$(dirname "$0")/eng"; pids=(); for k in 0 1 2 3; do node render.js $k 4 & pids+=($!); done; for p in ${pids[@]}; do wait $p; done; cd ..
printf "file part%d.mp4\n" 0 1 2 3 > l.txt
ffmpeg -y -v error -f concat -i l.txt -i mixf.wav -c:v libx264 -preset medium -crf 20 -maxrate 14M -bufsize 20M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -shortest -movflags +faststart out.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration:format=size -of compact out.mp4; echo RENDERED
