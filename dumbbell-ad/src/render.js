// node render.js stills 1.2 3.4 ...  |  node render.js video [workers]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { spawn, execFileSync } = require('child_process');
const R = path.join(__dirname, '..'), url = 'file://' + __dirname + '/index.html';
const open = async b => { const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto(url); await p.waitForFunction('window.READY', null, { timeout: 30000 }); return p; };
const grab = (p, t, q) => p.evaluate(([t, q]) => { draw(t); return cv.toDataURL('image/jpeg', q); }, [t, q]).then(s => Buffer.from(s.split(',')[1], 'base64'));
(async () => {
  const [mode, ...a] = process.argv.slice(2), b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  if (mode === 'stills') { const p = await open(b); fs.mkdirSync(R + '/build/st', { recursive: true }); for (const f of fs.readdirSync(R + '/build/st')) fs.unlinkSync(R + '/build/st/' + f); let i = 0; for (const t of a) fs.writeFileSync(`${R}/build/st/${String(i++).padStart(3, '0')}.jpg`, await grab(p, +t, .8)); }
  else if (mode === 'info') { const p = await open(b); const d = await p.evaluate(() => ({ fx: FX, beats: B.map(b => b.a) })); fs.writeFileSync(R + '/build/fx.json', JSON.stringify(d.fx)); console.log(d.beats.map(x => x.toFixed(2)).join(' ')); }
  else { const n = +a[0] || 4, N = JSON.parse(fs.readFileSync(R + '/build/tl.json')).frames;
    await Promise.all([...Array(n)].map(async (_, w) => { const p = await open(b), s = Math.floor(N * w / n), e = Math.floor(N * (w + 1) / n);
      const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', '30', '-i', '-', '-vf', 'lutrgb=r=val*1.02:g=val*1.02:b=val*1.02,scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-threads', '1', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', `${R}/build/seg${w}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
      for (let f = s; f < e; f++) { const j = await grab(p, f / 30, .95); if (!ff.stdin.write(j)) await new Promise(r => ff.stdin.once('drain', r)); } ff.stdin.end(); await new Promise(r => ff.on('close', r)); }));
    fs.writeFileSync(R + '/build/segs.txt', [...Array(n)].map((_, w) => `file seg${w}.mp4`).join('\n')); execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-i', R + '/build/segs.txt', '-c', 'copy', R + '/build/video.mp4']); }
  await b.close();
})();
