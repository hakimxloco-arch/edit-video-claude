# SIMMO Air Fryer – iklan TikTok (skrip gym)

Animasi stickman 1080x1920, 30fps. Bina semula:

    cd eng && npm i @napi-rs/canvas && cd ..
    python3 env.py && python3 audio.py
    ffmpeg -y -i mix.wav -af "acompressor=threshold=-16dB:ratio=2.5:attack=8:release=120:makeup=1.5,loudnorm=I=-14:TP=-1.2:LRA=9" -ar 48000 mixf.wav
    bash render.sh   # hasil: out.mp4

Babak dan sari kata: `eng/scenes.js`. Masa setiap perkataan: `words.json`.
