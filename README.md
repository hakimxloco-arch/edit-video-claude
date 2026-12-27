# edit-video-claude

Home Gym vs Gym Membership: video TikTok 60 saat (1080x1920, 30 fps).

`output/preview.mp4` ialah preview pertama tanpa suara. Siluet ialah tempat untuk footage talking-head sebenar. `src/render.js` menghasilkan `output/preview-v2.mp4`, yang tidak disimpan dalam repo kerana mengandungi gambar Pinterest milik pihak lain.

## Bina semula
1. `bash src/get-broll.sh` (muat turun B-roll)
2. `node src/render.js` (perlu Playwright dan ffmpeg)

Skrip, kapsyen dan masa ada dalam `src/timeline.js`.

Footage sebenar: pecahkan kepada `footage/frames/0001.jpg`, `0002.jpg`... (30 fps, 1080x1920), kemudian render semula. Audio belum dicantum oleh `render.js`.

## Kredit
- B-roll: Mixkit, Stock Video Free License (100530, 100541, 4506, 42898, 42900, 42899)
- Font: Anton dan Inter, SIL Open Font License (`fonts/`)
