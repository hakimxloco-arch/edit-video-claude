# FEX Nutrition Whey Protein – video stickman TikTok

- `output/fex-whey-tiktok-45s.mp4` – potongan 44s
- `output/fex-whey-penuh-64s.mp4` – skrip penuh

Render semula (perlu ffmpeg, Playwright, numpy, scipy, dan `assets/Aptos-Display-Bold.ttf` dari Microsoft; font tidak disertakan kerana lesen):

    python3 timeline.py
    python3 audio.py 45s build/45s.wav && node render.js 45s build/45s_v.mp4
    ffmpeg -i build/45s_v.mp4 -i build/45s.wav -c:v copy -c:a aac -shortest output/fex-whey-tiktok-45s.mp4

Ganti `45s` dengan `penuh` untuk versi penuh. Babak: `src/scenes.js`. Sari kata dan potongan: `timeline.py`.
