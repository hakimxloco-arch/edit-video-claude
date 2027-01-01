// Drawing toolkit: easing, camera, backgrounds, text, props and the stickman rig.
const W = 1080, H = 1920, INK = '#0c0d10', BLUE = '#1c74ff', RED = '#e0322b', YEL = '#fcd12f', GRN = '#35a853', SKY = '#7fd0f5', NAVY = '#101d38', LW = 9;
const cv = document.getElementById('c'); cv.width = W; cv.height = H;
const g = cv.getContext('2d');
const PI = Math.PI, { sin, cos, min, max, abs, floor } = Math;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const pr = (t, a, d) => clamp((t - a) / d);
const eo = k => 1 - (1 - k) ** 3, eio = k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
const back = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
const elastic = k => k <= 0 ? 0 : k >= 1 ? 1 : 2 ** (-9 * k) * sin((k * 9 - .75) * 2 * PI / 3) + 1;
const rnd = i => { const x = sin(i * 127.1 + 11.7) * 43758.5453; return x - floor(x); };
const IMG = {};
const load = (n, s) => new Promise((r, j) => { const i = new Image(); i.onload = () => { IMG[n] = i; r(); }; i.onerror = () => j(n); i.src = '../assets/' + s; });

function at(x, y, s, r, f) { g.save(); g.translate(x, y); g.rotate(r || 0); Array.isArray(s) ? g.scale(...s) : g.scale(s, s); f(); g.restore(); }
function cam(z, cx, cy, r, f) { g.save(); g.translate(W / 2, H / 2); g.rotate(r || 0); g.scale(z, z); g.translate(-cx, -cy); f(); g.restore(); }
function shp(fill, f, lw = LW, st = INK) { g.beginPath(); f(); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = st; g.lineJoin = g.lineCap = 'round'; g.stroke(); } }
const rr = (x, y, w, h, r) => g.roundRect(x, y, w, h, r);
const circ = (x, y, r) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); };
const poly = p => { g.moveTo(...p[0]); p.slice(1).forEach(q => g.lineTo(...q)); };

// ---------- text ----------
function txt(s, x, y, size, o = {}) {
  const { fill = '#fff', stroke = INK, sw = size * .2, k = 1, rot = 0, align = 'center', maxW } = o;
  if (k <= 0) return;
  g.save(); g.font = `${size}px Anton`; const w = g.measureText(s).width;
  let z = k; if (maxW && w > maxW) z *= maxW / w;
  g.translate(x, y); g.rotate(rot); g.scale(z, z); g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round';
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = sw; g.strokeText(s, 0, 6); g.strokeText(s, 0, 0); }
  g.fillStyle = fill; g.fillText(s, 0, 0); g.restore();
}
const badge = (s, x, y, size, o = {}) => txt(s, x, y, size * 1.12, { fill: YEL, maxW: 960, ...o });
const chip = (s, x, y, size, k, c = RED) => { if (k <= 0) return; g.save(); g.font = `${size}px Anton`; const w = g.measureText(s).width + size * .5; g.restore(); at(x, y, k, 0, () => { shp('#fbfdfa', () => rr(-w / 2, -size * .68, w, size * 1.36, 14), 8); txt(s, 0, size * .05, size, { fill: c, stroke: null }); }); };

// ---------- backgrounds ----------
function rays(a, b, t, cx = W / 2, cy = 900, n = 14) {
  g.fillStyle = a; g.fillRect(-400, -400, W + 800, H + 800); g.fillStyle = b;
  for (let i = 0; i < n; i++) { const q = i / n * 2 * PI + t * .22, d = PI / n; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + 2600 * cos(q), cy + 2600 * sin(q)); g.lineTo(cx + 2600 * cos(q + d), cy + 2600 * sin(q + d)); g.fill(); }
}
function room(w1, w2, fl, fy = 1290, o = {}) {
  g.fillStyle = w1; g.fillRect(-400, -400, W + 800, fy + 400); g.fillStyle = w2;
  for (let x = -400; x < W + 400; x += 180) g.fillRect(x, -400, 90, fy + 400);
  shp('#fff', () => g.rect(-420, fy - 34, W + 840, 34), 6);
  g.fillStyle = fl; g.fillRect(-400, fy, W + 800, 1100);
  g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); for (let i = -9; i < 10; i += 2) poly([[540 + i * 90, fy], [540 + (i + 1) * 90, fy], [540 + (i + 1) * 260, fy + 1000], [540 + i * 260, fy + 1000]]); g.fill();
  shp(null, () => { g.moveTo(-420, fy); g.lineTo(W + 420, fy); }, 7);
  if (o.win !== undefined) win(o.win, o.wy || 330, o.night);
}
function win(x, y, night) {
  shp(night ? '#0d1c4d' : '#8fd0ff', () => g.rect(x, y, 250, 270), 0);
  g.save(); g.beginPath(); g.rect(x, y, 250, 270); g.clip();
  if (night) { shp('#fdf3c0', () => circ(x + 180, y + 70, 34), 0); g.fillStyle = '#fff'; for (let i = 0; i < 9; i++)g.fillRect(x + rnd(i) * 250, y + rnd(i + 20) * 250, 5, 5); } else cloud(x + 100, y + 160, .6);
  g.restore(); shp(null, () => { g.rect(x, y, 250, 270); g.moveTo(x + 125, y); g.lineTo(x + 125, y + 270); g.moveTo(x, y + 135); g.lineTo(x + 250, y + 135); }, 16, '#fff');
  shp(null, () => g.rect(x - 8, y - 8, 266, 286), 7);
}
function cloud(x, y, s) { at(x, y, s, 0, () => { g.fillStyle = '#fff'; g.beginPath(); circ(-60, 0, 45); circ(0, -28, 60); circ(65, 0, 48); g.rect(-70, 0, 140, 45); g.fill(); }); }
// photo placed so image point (u,v in 0..1) sits at screen centre
function photo(n, u, v, z, o = {}) {
  const i = IMG[n], s = max(W / i.width, H / i.height) * z, w = i.width * s, h = i.height * s;
  const cx = clamp(u * w, W / 2, w - W / 2), cy = clamp(v * h, H / 2, h - H / 2);
  const X = W / 2 - cx, Y = H / 2 - cy; if (o.blur) g.filter = `blur(${o.blur}px)`;
  g.drawImage(i, X - (o.blur || 0), Y - (o.blur || 0), w + 2 * (o.blur || 0), h + 2 * (o.blur || 0)); g.filter = 'none';
  if (o.dim) { g.fillStyle = o.tint || `rgba(4,12,34,${o.dim})`; g.fillRect(0, 0, W, H); }
  return (a, b) => [X + a * w, Y + b * h];
}
function vignette(a = .5) { const q = g.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1200); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, `rgba(0,0,0,${a})`); g.fillStyle = q; g.fillRect(0, 0, W, H); }

// ---------- props ----------
function db(x, y, w, r = 0, o = {}) { const s = w / 500; at(x, y, s, r, () => { if (o.glow !== 0) { g.shadowColor = o.gc || 'rgba(255,255,255,.95)'; g.shadowBlur = o.glow || 14; } g.drawImage(IMG.db_side, -500, -228); if (o.glow !== 0 && !o.soft) g.drawImage(IMG.db_side, -500, -228); }); }
function spin(x, y, w, t, o = {}) { const i = Math.round(23.5 + 23.5 * sin(t * 1.9)); at(x, y, w / 480, o.r || 0, () => { g.shadowColor = o.gc || 'rgba(255,255,255,.9)'; g.shadowBlur = o.glow || 40; g.drawImage(IMG['s' + i], -350, -260); }); }
function hero(x, y, w, r = 0, o = {}) { at(x, y, w / 830, r, () => { g.shadowColor = o.gc || 'rgba(255,255,255,.9)'; g.shadowBlur = o.glow || 40; g.drawImage(IMG.db_hero, -562, -459); }); }
function star(x, y, r, c = '#fff', lw = 5) { shp(c, () => { for (let i = 0; i < 8; i++) { const a = i * PI / 4 - PI / 2, q = i % 2 ? r * .3 : r; g[i ? 'lineTo' : 'moveTo'](x + q * cos(a), y + q * sin(a)); } g.closePath(); }, lw); }
function sparkle(t, pts, r = 34, c) { pts.forEach((p, i) => { const k = abs(sin(t * 4 + i * 1.7)); star(p[0], p[1], r * (.35 + .75 * k), c || (i % 3 ? YEL : '#fff')); }); }
function burst(x, y, k, n = 14, r0 = 60, r1 = 330, c = '#fff') { if (k <= 0 || k >= 1) return; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + .2, q = eo(k), b = lerp(r0, r1, q), e = lerp(r0, r1, max(0, q - .22)); g.lineWidth = 18 * (1 - k) + 2; g.strokeStyle = INK; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + e * cos(a), y + e * sin(a)); g.lineTo(x + b * cos(a), y + b * sin(a)); g.stroke(); g.lineWidth *= .55; g.strokeStyle = c; g.stroke(); } }
function dust(x, y, k) { if (k <= 0 || k >= 1) return; for (let i = 0; i < 10; i++) { const d = (i - 4.5) * 50 * (1 + 1.4 * eo(k)); g.globalAlpha = 1 - k; shp('#e6edf7', () => circ(x + d, y - rnd(i) * 70 * k, (20 + 26 * rnd(i + 5)) * (1 - k * .5)), 5); } g.globalAlpha = 1; }
function sweat(x, y, t, n = 4) { for (let i = 0; i < n; i++) { const k = (t * 1.6 + i / n) % 1, a = -PI / 2 + (i - (n - 1) / 2) * .75, r = 115 + 90 * k; g.globalAlpha = 1 - k; at(x + r * cos(a), y + r * sin(a) + 60 * k * k, 1, a + PI / 2, () => shp(SKY, () => { g.moveTo(0, -20); g.quadraticCurveTo(16, 6, 0, 14); g.quadraticCurveTo(-16, 6, 0, -20); }, 4)); } g.globalAlpha = 1; }
function tick(x, y, s, k) { if (k <= 0) return; at(x, y, s * back(k), 0, () => { shp(BLUE, () => circ(0, 0, 60), 9); shp(null, () => { g.moveTo(-28, 2); g.lineTo(-6, 26); g.lineTo(32, -22); }, 17, '#fff'); }); }
function bubble(x, y, w, h, tx, ty, k, f) { if (k <= 0) return; at(x, y, back(k), 0, () => { shp('#fff', () => { rr(-w / 2, -h / 2, w, h, 50); }, 10); shp('#fff', () => poly([[tx - 26, h / 2 - 6], [tx + ty, h / 2 + 60], [tx + 30, h / 2 - 6]]), 9); g.fillStyle = '#fff'; g.fillRect(tx - 30, h / 2 - 16, 64, 14); f && f(); }); }
function basket(x, y, s, r = 0) { // TikTok-style "bakul kuning"
  at(x, y, s, r, () => { shp(null, () => { g.moveTo(-70, -30); g.quadraticCurveTo(0, -190, 70, -30); }, 34); shp(null, () => { g.moveTo(-70, -30); g.quadraticCurveTo(0, -190, 70, -30); }, 15, '#ffb300'); shp('#ffc91f', () => { g.moveTo(-125, -36); g.lineTo(125, -36); g.lineTo(96, 96); g.quadraticCurveTo(0, 116, -96, 96); g.closePath(); }, 12); shp('#ffdc5e', () => rr(-140, -58, 280, 44, 18), 11); for (let i = -2; i < 3; i++)shp(null, () => { g.moveTo(i * 40, 12); g.lineTo(i * 33, 72); }, 11, '#d98e00'); });
}

// ---------- stickman ----------
const cap = (a, b, r1, r2) => { const d = Math.atan2(b[1] - a[1], b[0] - a[0]); g.moveTo(a[0] + r1 * cos(d + PI / 2), a[1] + r1 * sin(d + PI / 2)); g.arc(...a, r1, d + PI / 2, d + PI * 1.5); g.arc(...b, r2, d - PI / 2, d + PI / 2); g.closePath(); };
function limb(segs, c = '#fff') { // merged outline
  g.fillStyle = g.strokeStyle = INK; g.lineWidth = LW * 2; g.lineJoin = 'round';
  segs.forEach(s => { g.beginPath(); cap(...s); g.fill(); g.stroke(); });
  segs.forEach(s => { g.fillStyle = s[4] || c; g.beginPath(); cap(...s); g.fill(); });
}
function ik(a, b, l1, l2, dir) { let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; const m = l1 + l2 - 2; if (d > m) { b = [a[0] + dx / d * m, a[1] + dy / d * m]; dx = b[0] - a[0]; dy = b[1] - a[1]; d = m; } const q = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), t = Math.atan2(dy, dx) + dir * q; return [[a[0] + l1 * cos(t), a[1] + l1 * sin(t)], b]; }

function face(o, t) {
  const { eyes = 'n', brow = 0, browY = 0, mouth = 'smile', talk = 0, fx = 0, fy = 0, blink = 1 } = o;
  g.save(); g.translate(fx * 22, fy * 16);
  const bl = blink && (t % 2.7) < .11 && ['n', 'wide'].includes(eyes), E = [-34, 34], ln = (f, w = 9) => shp(null, f, w);
  if (eyes === 'shades') { shp(INK, () => { rr(-78, -26, 70, 44, 14); rr(8, -26, 70, 44, 14); }, 4); shp(null, () => { g.moveTo(-10, -14); g.lineTo(10, -14); }, 9); shp(null, () => { g.moveTo(-64, -16); g.lineTo(-46, 6); g.moveTo(22, -16); g.lineTo(40, 6); }, 6, '#7ec0ff'); }
  else E.forEach((x, i) => {
    const s = i ? 1 : -1;
    if (bl || eyes === 'shut') ln(() => { g.moveTo(x - 15, 0); g.quadraticCurveTo(x, 12, x + 15, 0); });
    else if (eyes === 'happy') ln(() => { g.moveTo(x - 17, 7); g.quadraticCurveTo(x, -22, x + 17, 7); }, 10);
    else if (eyes === 'squint') ln(() => { g.moveTo(x + s * 15, -13); g.lineTo(x - s * 12, 0); g.lineTo(x + s * 15, 13); }, 10);
    else if (eyes === 'wide') { shp('#fff', () => circ(x, -4, 27), 7); shp(INK, () => circ(x + fx * 8, -4 + fy * 8, 9), 0); }
    else if (eyes === 'x') ln(() => { g.moveTo(x - 13, -13); g.lineTo(x + 13, 13); g.moveTo(x + 13, -13); g.lineTo(x - 13, 13); });
    else if (eyes === 'tired') { shp('#fff', () => g.arc(x, 0, 21, 0, PI), 6); shp(INK, () => circ(x, 9, 7), 0); ln(() => { g.moveTo(x - 24, 0); g.lineTo(x + 24, 0); }, 9); ln(() => { g.moveTo(x - 14, 31); g.quadraticCurveTo(x, 38, x + 14, 31); }, 4); }
    else shp(INK, () => g.ellipse(x, 0, 9.5, 15, 0, 0, 7), 0);
    if (eyes !== 'happy') { const by = -36 - browY - (eyes === 'wide' ? 16 : 0); ln(() => { g.moveTo(x - 20, by - s * brow * -13); g.lineTo(x + 20, by - s * brow * 13); }, 9); }
  });
  g.translate(0, 44);
  if (talk > .16 && mouth !== 'grit' && mouth !== 'O') { const h = 8 + 30 * talk; g.save(); g.beginPath(); g.ellipse(0, 0, 25 + 5 * talk, h, 0, 0, 7); g.fillStyle = '#26060b'; g.fill(); g.clip(); g.fillStyle = '#ff6b7a'; g.beginPath(); g.ellipse(0, h, 20, h * .7, 0, 0, 7); g.fill(); g.restore(); shp(null, () => g.ellipse(0, 0, 25 + 5 * talk, h, 0, 0, 7), 7); }
  else if (mouth === 'smile') ln(() => { g.moveTo(-26, -5); g.quadraticCurveTo(0, 22, 26, -5); });
  else if (mouth === 'smirk') ln(() => { g.moveTo(-18, 7); g.quadraticCurveTo(12, 14, 28, -9); });
  else if (mouth === 'sad') ln(() => { g.moveTo(-24, 13); g.quadraticCurveTo(0, -12, 24, 13); });
  else if (mouth === 'flat') ln(() => { g.moveTo(-20, 3); g.lineTo(20, 3); });
  else if (mouth === 'wob') ln(() => { g.moveTo(-28, 5); g.bezierCurveTo(-18, -12, -10, 18, 0, 3); g.bezierCurveTo(10, -12, 18, 18, 28, 3); });
  else if (mouth === 'O') { shp('#26060b', () => g.ellipse(0, 6, 19, 26, 0, 0, 7), 7); }
  else if (mouth === 'grit') { shp('#fff', () => rr(-32, -14, 64, 31, 10), 7); shp(null, () => { g.moveTo(-31, 1); g.lineTo(31, 1); [-15, 0, 15].forEach(x => { g.moveTo(x, -13); g.lineTo(x, 16); }); }, 4); }
  else if (mouth === 'laugh') { shp('#26060b', () => { g.moveTo(-36, -12); g.lineTo(36, -12); g.quadraticCurveTo(32, 32, 0, 33); g.quadraticCurveTo(-32, 32, -36, -12); }, 7); shp('#ff6b7a', () => g.ellipse(0, 22, 17, 9, 0, 0, 7), 0); shp('#fff', () => g.rect(-31, -11, 62, 9), 0); }
  g.restore();
}
/* o: belly/mus 0..1, lean (torso rotation), hip:[x,y], L/R hand targets, fL/fR feet, bL/bR elbow direction,
   dL/dR held dumbbell {w,r}, face, headR, top:'none'|'tee'|'singlet'|'office', band, helmet, hl:{part:1} muscle highlight */
function man(x, y, s, o = {}, t = 0) {
  const { belly = 0, mus = 0, lean = 0, hip = [0, -246], L = [-150, -225], R = [150, -225], fL = [-52, 0], fR = [52, 0], bL = 0, bR = 0, kL = 1, kR = -1, headR = 0, top = 'none', band, hl = {}, sh = 1, hy = 0 } = o;
  const T = 215, sw = 64 + 52 * mus + 12 * belly, rt = p => [hip[0] + p[0] * cos(lean) - p[1] * sin(lean), hip[1] + p[0] * sin(lean) + p[1] * cos(lean)];
  const br = (x) => x; // proportions stay cartoon-simple
  at(x, y, s, o.rot || 0, () => {
    if (sh) { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse((fL[0] + fR[0]) / 2, 8, 130 + 30 * mus, 18, 0, 0, 7); g.fill(); }
    const hiC = k => hl[k] ? `rgba(${o.hc || '28,140,255'},${hl[k]})` : null;
    // legs
    const tr = 27 + 15 * mus + 8 * belly, cr = 20 + 8 * mus;
    [[fL, -36, kL, -1], [fR, 36, kR, 1]].forEach(([f, hx, d, sd]) => {
      const a = rt([hx, 4]), [kn, ft] = ik(a, [f[0], f[1] - 20], 118, 112, d);
      shp('#fff', () => { g.moveTo(ft[0] - 32, ft[1] + 22); g.quadraticCurveTo(ft[0] - 30, ft[1] - 18, ft[0] + sd * 6, ft[1] - 18); g.quadraticCurveTo(ft[0] + 36 + sd * 6, ft[1] - 10, ft[0] + 36 + sd * 4, ft[1] + 22); g.closePath(); });
      limb([[a, kn, tr, cr + 2], [kn, ft, cr + 1, 15]]);
      if (hl.kaki) { g.fillStyle = hiC('kaki'); g.beginPath(); cap(kn, ft, cr + 1, 15); g.fill(); }
      const md = [lerp(a[0], kn[0], .82), lerp(a[1], kn[1], .82)]; limb([[a, md, tr + 3, cr + 8]], o.shorts || '#191b20');
      if (hl.kaki) { g.fillStyle = hiC('kaki'); g.beginPath(); cap(a, md, tr + 3, cr + 8); g.fill(); }
      else { shp(null, () => { g.moveTo(lerp(a[0], md[0], .45) + sd * tr * .55, lerp(a[1], md[1], .45)); g.lineTo(lerp(a[0], md[0], .95) + sd * tr * .45, lerp(a[1], md[1], .95)); }, 5, '#fff'); }
    });
    const SL = rt([-sw + 14, -T + 26]), SR = rt([sw - 14, -T + 26]);
    const arm = (S, h, d, hold, sd) => {
      if (!d) { const f = q => { const e = ik(S, h, 116, 110, q)[0]; return sd * e[0] + .5 * e[1]; }; d = f(1) > f(-1) ? 1 : -1; } const [e, w] = ik(S, h, 116, 110, d), r1 = 21 + 20 * mus + 5 * belly, r2 = 17 + 9 * mus, m = [lerp(S[0], e[0], .5), lerp(S[1], e[1], .5)];
      const segs = [[S, e, r1 + 3 * mus, 17 + 7 * mus], [e, w, r2 + 4 * mus, 15 + 3 * mus]]; if (mus > .3) segs.push([m, [m[0] + .1, m[1]], 24 + 25 * mus, 24 + 25 * mus], [S, [S[0] + .1, S[1]], 22 + 26 * mus, 22 + 26 * mus]);
      const sleeve = top === 'tee' || top === 'office'; limb(segs);
      if (hl.lengan) { g.fillStyle = hiC('lengan'); g.beginPath(); cap(...segs[0]); g.fill(); if (mus > .3) { g.beginPath(); circ(...m, 24 + 25 * mus); g.fill(); } }
      if (hl.bahu) { g.fillStyle = hiC('bahu'); g.beginPath(); circ(...S, 24 + 28 * mus); g.fill(); }
      if (sleeve) limb([[S, m, r1 + 7, r1 + 5]], o.topC || (top === 'office' ? '#fff' : BLUE));
      if (mus > .5) shp(null, () => { const q = Math.atan2(e[1] - S[1], e[0] - S[0]) + PI / 2; g.arc(m[0], m[1], 24 + 12 * mus, q - .5, q + .5); }, 4, '#8b93a0');
      if (band) limb([[[lerp(e[0], w[0], .72), lerp(e[1], w[1], .72)], [lerp(e[0], w[0], .88), lerp(e[1], w[1], .88)], r2 + 2, r2 + 1]], '#191b20');
      const pt = sd < 0 ? o.ptL : o.ptR; if (pt !== undefined) limb([[w, [w[0] + 58 * cos(pt), w[1] + 58 * sin(pt)], 11, 9]]);
      if (hold) db(w[0], w[1], hold.w || 250, hold.r || 0, { glow: 10 });
      shp('#fff', () => circ(w[0], w[1], 25 + 3 * mus)); shp(null, () => { g.arc(w[0], w[1] + 2, 11, -.9, .9); }, 5);
    };
    if (o.behindL) arm(SL, L, bL, o.dL, -1); if (o.behindR) arm(SR, R, bR, o.dR, 1);
    // torso
    const wa = 52 + 66 * belly + 14 * mus * (1 - belly), hw = 62 + 26 * belly;
    const path = () => { const p = (a, b) => rt([a, b]), q = (c1, c2, e) => g.bezierCurveTo(...p(...c1), ...p(...c2), ...p(...e)); g.moveTo(...p(-26, -T + 2)); q([-sw * .7, -T], [-sw, -T + 6], [-sw, -T + 44]); q([-sw + 4, -T + 100], [-wa - 22 * belly, -110], [-wa - 14 * belly, -56]); q([-wa - 8 * belly, -10], [-hw, 6], [-hw + 14, 14]); g.lineTo(...p(hw - 14, 14)); q([hw, 6], [wa + 8 * belly, -10], [wa + 14 * belly, -56]); q([wa + 22 * belly, -110], [sw - 4, -T + 100], [sw, -T + 44]); q([sw, -T + 6], [sw * .7, -T], [26, -T + 2]); g.closePath(); };
    shp('#fbfdfa', path); g.save(); g.beginPath(); path(); g.clip(); g.translate(...hip); g.rotate(lean);
    if (top === 'singlet' || top === 'tee') { g.fillStyle = o.topC || BLUE; const by = top === 'tee' ? lerp(20, -72, belly * (o.short === undefined ? 1 : o.short)) : 20; g.fillRect(-300, -T - 20, 600, T + 20 + by); if (top === 'tee') { g.fillStyle = YEL; for (let q = -T + 40; q < by - 6; q += 30) g.fillRect(-300, q, 600, 11); } else o.boltk = 1; shp(null, () => { g.moveTo(-300, by); g.quadraticCurveTo(0, by + 16 * belly, 300, by); }, 7); g.fillStyle = '#fff'; if (top === 'singlet') { shp('#fff', () => { g.ellipse(0, -T, 36, 44, 0, 0, 7); }, 7); shp('#fff', () => { g.ellipse(-sw - 12, -T + 60, 40, 62, 0, 0, 7); }, 7); shp('#fff', () => { g.ellipse(sw + 12, -T + 60, 40, 62, 0, 0, 7); }, 7); } }
    if (top === 'office') { shp(null, () => { g.moveTo(0, -T); g.lineTo(0, 10); }, 4, '#9aa3b2'); shp(BLUE, () => poly([[-13, -T], [13, -T], [8, -T + 26], [22, -96], [0, -70], [-22, -96], [-8, -T + 26], [-13, -T]]), 6); }
    if (top === 'none' || hl.dada) {
      if (hl.dada) { g.fillStyle = `rgba(150,235,255,${hl.dada})`; g.beginPath(); g.ellipse(-sw * .42, -T + 74, sw * .42, 34, 0, 0, 7); g.ellipse(sw * .42, -T + 74, sw * .42, 34, 0, 0, 7); g.fill(); }
      const c = '#5b626e'; shp(null, () => { g.moveTo(-sw * .72, -T + 84); g.quadraticCurveTo(-sw * .3, -T + 118 + 8 * mus, -4, -T + 96); g.moveTo(sw * .72, -T + 84); g.quadraticCurveTo(sw * .3, -T + 118 + 8 * mus, 4, -T + 96); }, 5, c);
      if (mus > .5) shp(null, () => { g.moveTo(0, -T + 110); g.lineTo(0, -30); [-82, -52].forEach(v => { g.moveTo(-34, v); g.lineTo(34, v); }); }, 5, c); else shp(null, () => { g.arc(0, -40 + 8 * belly, 6, 0, PI); }, 6);
      if (belly > .5) shp(null, () => { g.moveTo(-wa + 6, -14); g.quadraticCurveTo(0, 14, wa - 6, -14); }, 5, c);
    } else if (belly > .5 && top !== 'singlet') shp(null, () => g.arc(0, -34, 6, 0, PI), 6);
    if (hl.row) { g.fillStyle = `rgba(150,235,255,${hl.row})`; g.beginPath(); g.ellipse(-sw * .45, -T + 90, sw * .5, 74, .12, 0, 7); g.fill(); shp(null, () => g.ellipse(-sw * .45, -T + 90, sw * .5, 74, .12, 0, 7), 4, '#0c6bd6'); }
    if (hl.belakang) { g.fillStyle = hiC('belakang'); g.beginPath(); poly([[-sw, -T + 20], [sw, -T + 20], [40, -60], [0, -20], [-40, -60]]); g.fill(); shp(null, () => { g.moveTo(0, -T + 10); g.lineTo(0, 10); }, 5); }
    if (o.boltk && top === 'singlet') { shp('#fff', () => poly([[8, -110], [-16, -66], [-1, -66], [-9, -32], [17, -78], [2, -78], [8, -110]]), 3); }
    g.restore();
    shp(o.shorts || '#191b20', () => { poly([rt([-hw + 4, -10]), rt([hw - 4, -10]), rt([hw - 8, 26]), rt([0, 40]), rt([-hw + 8, 26])]); g.closePath(); });
    if (o.mid) o.mid(rt);
    // head
    const hc = rt([0, -T - 84 + hy]); at(hc[0], hc[1], 1, lean * .35 + headR, () => {
      shp(null, () => { const w = sin(t * 5) * 6; g.moveTo(-26, -84); g.quadraticCurveTo(-34, -118, -58, -124 + w); g.moveTo(0, -88); g.quadraticCurveTo(-4, -120, 5, -142 - w); g.moveTo(26, -84); g.quadraticCurveTo(38, -112, 60, -112 + w); }, 11);
      shp('#fff', () => circ(0, 0, 92), 10); if (belly > .6) shp(null, () => g.arc(0, 40, 40, .45, PI - .45), 4, '#8b93a0');
      if (band) { g.save(); g.beginPath(); circ(0, 0, 88); g.clip(); shp(RED, () => { g.moveTo(-100, -48); g.quadraticCurveTo(0, -70, 100, -48); g.lineTo(100, -80); g.quadraticCurveTo(0, -98, -100, -80); g.closePath(); }, 7); g.restore(); }
      if (!hl.belakang) at(0, 6, 1, 0, () => face(o.face || {}, t));
      if (o.helmet) { shp('rgba(140,200,255,.25)', () => circ(0, 0, 128), 11); shp(null, () => g.arc(0, 0, 104, -2.7, -2), 12, 'rgba(255,255,255,.9)'); }
    });
    if (!o.behindL) arm(SL, L, bL, o.dL, -1); if (!o.behindR) arm(SR, R, bR, o.dR, 1);
  });
}
