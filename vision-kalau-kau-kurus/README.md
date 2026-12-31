# Vision Di Sebalik Kalau Kau Kurus

Video stickman 2D menegak (1080x1920, 30 fps, 59.5 s), dilukis sepenuhnya dengan kod.

- `vision-di-sebalik-kalau-kau-kurus.mp4`: video siap
- `...-subtitle.mp4`: versi bersubtitle, `CAP=1 node render.js` (teks dalam `captions.js`)
- `...-fullcolor-subtitle.mp4`: warna sebenar untuk setiap objek (`PAL=full CAP=1 node render.js`)
- `...-mood-subtitle.mp4`: warna bertukar ikut babak. Warna lain: `PAL=oren CAP=1 node render.js` (oren, hijau, merah, ungu, teal, kuning, royal, mood)
- `rig.js` watak, `backdrop.js` latar dan rona biru royal + putih, `scenes*.js` babak, `timeline.json` masa suara
- `audio.py`: muzik dan kesan bunyi (disintesis sendiri) + suara latar ElevenLabs

Render semula (perlu ffmpeg, numpy, Playwright):

    python3 audio.py && node render.js

Buka `index.html` untuk pratonton tanpa bunyi.
