const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');
const path = require('path');
const R = path.join(__dirname, '..');
GlobalFonts.registerFromPath(R + '/font/hk800.ttf', 'HK8');
GlobalFonts.registerFromPath(R + '/font/hk900.ttf', 'HK9');
GlobalFonts.registerFromPath(R + '/font/sub.otf', 'SUB');
const W = 1080, H = 1920, NAVY = '#0B1B3F', TAU = Math.PI * 2;
const C = {
  blue: { m: '#2F7BFF', d: '#1B55C4', l: '#E8F1FF' }, red: { m: '#F43B47', d: '#B81F31', l: '#FFECEC' },
  yellow: { m: '#FFC91F', d: '#D99A00', l: '#FFF8DC' }, green: { m: '#22BF63', d: '#128543', l: '#E6FBEE' },
  orange: { m: '#FF8A1F', d: '#CF5F00', l: '#FFF0E0' } };
// ---------- maths
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const P = (t, a, d = .3) => cl((t - a) / d);
const io = x => x * x * (3 - 2 * x);
const out = x => 1 - Math.pow(1 - x, 3);
const back = (x, s = 1.9) => x <= 0 ? 0 : x >= 1 ? 1 : 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
const pop = (t, a, d = .32) => back(P(t, a, d));
const sin = (t, hz, ph = 0) => Math.sin(t * hz * TAU + ph);
const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// ---------- draw helpers
function at(c, x, y, s, r, f) { if (s === 0) return; c.save(); c.translate(x, y); if (r) c.rotate(r); const a = Array.isArray(s) ? s : [s, s]; if (Math.abs(a[0]) > 1e-3 && Math.abs(a[1]) > 1e-3) { c.scale(a[0], a[1]); f(c); } c.restore(); }
function fs(c, fill, lw = 10, st = NAVY) { if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = st; c.lineJoin = c.lineCap = 'round'; c.stroke(); } }
function circ(c, x, y, r, fill, lw, st) { c.beginPath(); c.arc(x, y, Math.max(r, .01), 0, TAU); fs(c, fill, lw, st); }
function ell(c, x, y, a, b, r, fill, lw, st) { c.beginPath(); c.ellipse(x, y, Math.max(a, .01), Math.max(b, .01), r || 0, 0, TAU); fs(c, fill, lw, st); }
function rr(c, x, y, w, h, r, fill, lw, st) { c.beginPath(); c.roundRect(x, y, w, h, r); fs(c, fill, lw, st); }
function poly(c, pts, fill, lw, st) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); fs(c, fill, lw, st); }
function line(c, pts, lw, st) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.lineWidth = lw; c.strokeStyle = st; c.lineCap = c.lineJoin = 'round'; c.stroke(); }
function text(c, s, x, y, size, fill, o = {}) {
  c.font = `${size}px ${o.f || 'HK9'}`; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  if (o.lw2) { c.lineWidth = o.lw2; c.strokeStyle = o.st2; c.strokeText(s, x, y); }
  if (o.lw !== 0) { c.lineWidth = o.lw || size * .22; c.strokeStyle = o.st || NAVY; c.strokeText(s, x, y); }
  c.fillStyle = fill; c.fillText(s, x, y);
}
function chip(c, s, x, y, size, bg, fg, sc = 1, rot = 0) { at(c, x, y, sc, rot, () => { c.font = `${size}px HK9`; const w = c.measureText(s).width + size * 1.1, h = size * 1.7; rr(c, -w / 2, -h / 2, w, h, h / 3, bg, 18, '#fff'); rr(c, -w / 2, -h / 2, w, h, h / 3, bg, 8); text(c, s, 0, 2, size, fg, { lw: 0 }); }); }
// ---------- backgrounds
function grad(c, a, b, rad) { const g = rad ? c.createRadialGradient(540, 780, 50, 540, 900, 1350) : c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(-300, -300, W + 600, H + 600); }
function rays(c, cx, cy, n, rot, col, al = 1) { c.save(); c.globalAlpha *= al; c.fillStyle = col; c.translate(cx, cy); c.rotate(rot); c.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU, b = a + TAU / n / 2; c.moveTo(0, 0); c.lineTo(Math.cos(a) * 2400, Math.sin(a) * 2400); c.lineTo(Math.cos(b) * 2400, Math.sin(b) * 2400); } c.fill(); c.restore(); }
function dots(c, col, al, t = 0) { c.save(); c.globalAlpha *= al; c.fillStyle = col; const o = (t * 24) % 90; c.beginPath(); for (let y = -90; y < H + 90; y += 90) for (let x = -90; x < W + 90; x += 90) { const px = x + o + ((y / 90) % 2 ? 45 : 0), py = y + o; c.moveTo(px + 7, py); c.arc(px, py, 7, 0, TAU); } c.fill(); c.restore(); }
function floor(c, y1, y2, col, edge) { poly(c, [[-300, y1], [1380, y2], [1380, 2300], [-300, 2300]], col, 0); line(c, [[-300, y1], [1380, y2]], 16, edge); }
function vig(c, a = .3) { const g = c.createRadialGradient(540, 860, 620, 540, 960, 1300); g.addColorStop(0, 'rgba(5,10,40,0)'); g.addColorStop(1, `rgba(5,10,40,${a})`); c.fillStyle = g; c.fillRect(-300, -300, W + 600, H + 600); }
function cam(c, z, cx, cy, rot, f) { c.save(); c.translate(540, 960); c.scale(z, z); c.rotate(rot || 0); c.translate(-cx, -cy); f(); c.restore(); }
function shake(t, a, d, amp) { const k = t < a ? 0 : Math.max(0, 1 - (t - a) / d); return [Math.sin(t * 91) * amp * k, Math.cos(t * 77) * amp * k]; }
// ---------- small fx
function spark(c, x, y, r, col = '#FFE34D', rot = 0) { at(c, x, y, r, rot, () => { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, q = i % 2 ? .28 : 1; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fillStyle = col; c.fill(); }); }
function star(c, x, y, r, col, rot = 0, lw = 6) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * TAU / 10, q = i % 2 ? r * .48 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); fs(c, col, lw); }
function heart(c, x, y, s, col, rot = 0) { at(c, x, y, s, rot, () => { c.beginPath(); c.moveTo(0, 30); c.bezierCurveTo(-60, -10, -35, -50, 0, -22); c.bezierCurveTo(35, -50, 60, -10, 0, 30); fs(c, col, 7); }); }
function burst(c, x, y, r, s, rot, txt, size, f1 = '#FF8A1F', f2 = '#FFE34D', tc = '#fff') { at(c, x, y, s, rot, () => { for (const [q, col, lw] of [[1.0, f1, 14], [.78, f2, 0]]) { c.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, k = i % 2 ? .72 : 1 - .13 * rnd(i + 3); c.lineTo(Math.cos(a) * r * q * k * 1.25, Math.sin(a) * r * q * k); } c.closePath(); if (lw) fs(c, null, 30, '#fff'); fs(c, col, lw); } text(c, txt, 0, 4, size, tc, { lw: size * .26 }); }); }
function smoke(c, x, y, t, n = 5, col = '#8A8FA6', s = 1) { for (let i = 0; i < n; i++) { const k = ((t * .7 + i / n) % 1); c.save(); c.globalAlpha *= (1 - k) * .75; circ(c, x + Math.sin(k * 7 + i * 2) * 40 * s, y - k * 300 * s, (24 + k * 60) * s, col, 0); c.restore(); } }
function steam(c, x, y, t, s = 1) { c.save(); c.globalAlpha *= .85; for (let i = -1; i < 2; i++) { const pts = []; for (let k = 0; k <= 10; k++) pts.push([x + i * 42 * s + Math.sin(k * .7 + t * 7 + i) * 12 * s, y - k * 9 * s]); line(c, pts, 9 * s, '#fff'); } c.restore(); }
function flame(c, x, y, s, t) { at(c, x, y, [s * (1 + .08 * sin(t, 7)), s * (1 + .18 * sin(t, 5, x))], 0, () => { for (const [q, col, lw] of [[1, '#FF5A1F', 9], [.58, '#FFD23B', 0]]) { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-60 * q, -6, -58 * q, -70 * q, -18 * q, -95 * q); c.bezierCurveTo(-16 * q, -70 * q, 0, -80 * q, 6 * q, -140 * q); c.bezierCurveTo(50 * q, -95 * q, 66 * q, -10, 0, 0); fs(c, col, lw); } }); }
function drop(c, x, y, s, rot = 0) { at(c, x, y, s, rot, () => { c.beginPath(); c.moveTo(0, -26); c.bezierCurveTo(22, 4, 16, 24, 0, 24); c.bezierCurveTo(-16, 24, -22, 4, 0, -26); fs(c, '#7FD4FF', 5); }); }
function confetti(c, t, a, n = 70) { if (t < a) return; const cols = ['#FFD21F', '#F43B47', '#2F7BFF', '#22BF63', '#FF8A1F', '#fff']; for (let i = 0; i < n; i++) { const sp = 300 + rnd(i) * 380, y = ((t - a) * sp + rnd(i + 50) * 1900) % 2100 - 120, yy = t - a < 2 ? (t - a) * sp - rnd(i + 50) * 700 - 40 : y; const yf = ((t - a) * sp - rnd(i + 50) * 1100 - 40); const yy2 = yf % 2100; at(c, rnd(i + 9) * 1080 + Math.sin(t * 3 + i) * 30, yy2, [1, Math.cos(t * 9 + i)], i + t * 2, () => { c.fillStyle = cols[i % 6]; c.fillRect(-13, -9, 26, 18); }); } }
function bubble(c, x, y, a, b, s, tx, ty) { if (s <= 0) return; for (const [k, r] of [[.35, 16], [.68, 26]]) circ(c, lerp(tx, x, k), lerp(ty, y + b * .5, k), r * Math.min(1, s), '#fff', 9); at(c, x, y, s, 0, () => { const L = []; for (let i = 0; i < 9; i++) { const q = i / 9 * TAU; L.push([Math.cos(q) * a * .72, Math.sin(q) * b * .66, b * .46]); } c.beginPath(); L.forEach(p => { c.moveTo(p[0] + p[2], p[1]); c.arc(p[0], p[1], p[2], 0, TAU); }); fs(c, null, 20); c.beginPath(); L.forEach(p => { c.moveTo(p[0] + p[2], p[1]); c.arc(p[0], p[1], p[2], 0, TAU); }); c.fillStyle = '#fff'; c.fill(); ell(c, 0, 0, a * .9, b * .8, 0, '#fff', 0); }); }
// ---------- food
const F = {
  chicken(c, x, y, s, r = 0) { at(c, x, y, s, r, () => { ell(c, 0, 62, 175, 34, 0, '#fff', 10); ell(c, 0, 56, 130, 20, 0, '#DCE6F5', 0); [-95, -60, 92, 60].forEach((q, i) => ell(c, q, 50, 34, 16, i, '#46C95B', 6)); ell(c, 0, 0, 112, 72, 0, '#E07A1F', 10); c.beginPath(); c.ellipse(-14, -22, 74, 34, -.2, 0, TAU); c.fillStyle = '#F7A541'; c.fill(); c.beginPath(); c.ellipse(-34, -36, 30, 11, -.4, 0, TAU); c.fillStyle = '#FFD08A'; c.fill(); for (const d of [-1, 1]) at(c, d * 88, 16, [d, 1], 0, () => { at(c, 0, 0, 1, -.5, () => { rr(c, 34, -11, 50, 22, 10, '#fff', 8); circ(c, 86, -10, 13, '#fff', 8); circ(c, 86, 11, 13, '#fff', 8); ell(c, 8, 0, 48, 34, 0, '#CC6415', 10); ell(c, 2, -12, 26, 9, 0, '#F29A3C', 0); }); }); }); },
  drum(c, x, y, s, r = 0) { at(c, x, y, s, r, () => { rr(c, 30, -12, 66, 24, 12, '#fff', 8); circ(c, 98, -11, 14, '#fff', 8); circ(c, 98, 12, 14, '#fff', 8); ell(c, -8, 0, 66, 48, 0, '#DB7420', 10); ell(c, -20, -16, 34, 13, -.2, '#F8B057', 0); }); },
  fries(c, x, y, s, r = 0) { at(c, x, y, s, r, () => { for (let i = 0; i < 9; i++) at(c, -72 + i * 18, 20, 1, (i - 4) * .06, () => rr(c, -11, -118 - rnd(i) * 44, 22, 170, 4, i % 2 ? '#FFD34A' : '#FFC021', 7)); c.beginPath(); c.moveTo(-96, -14); c.quadraticCurveTo(0, 42, 96, -14); c.lineTo(72, 120); c.lineTo(-72, 120); c.closePath(); fs(c, '#F43B47', 10); star(c, 0, 66, 26, '#fff', 0, 0); }); },
  nug(c, x, y, s, r = 0) { at(c, x, y, s, r, () => { c.beginPath(); c.moveTo(-46, -8); c.bezierCurveTo(-48, -44, -10, -42, 4, -36); c.bezierCurveTo(40, -46, 58, -14, 48, 8); c.bezierCurveTo(44, 42, 8, 38, -6, 34); c.bezierCurveTo(-36, 42, -52, 18, -46, -8); fs(c, '#F0A330', 9); ell(c, -10, -16, 20, 8, -.2, '#FFD27A', 0);[[12, 8], [-18, 12], [26, -10]].forEach(p => circ(c, p[0], p[1], 4, '#C97614', 0)); }); },
  nuggets(c, x, y, s, r = 0) { at(c, x, y, s, r, () => { F.nug(c, -62, -4, 1.05, -.2); F.nug(c, 58, -8, 1.05, .3); F.nug(c, 0, -58, 1.05, .1); F.nug(c, 0, 20, 1.1, 0); c.beginPath(); c.moveTo(-140, 30); c.quadraticCurveTo(0, 66, 140, 30); c.quadraticCurveTo(110, 116, 50, 118); c.lineTo(-50, 118); c.quadraticCurveTo(-110, 116, -140, 30); fs(c, '#2F7BFF', 10); ell(c, -60, 74, 30, 8, .3, '#7FB0FF', 0); }); },
};
// ---------- kitchen
function pot(c, x, y, s, col = '#9AA6C4', r = 0) { at(c, x, y, s, r, () => { rr(c, -128, -62, 256, 26, 13, '#47506E', 8); rr(c, -92, -80, 184, 120, [8, 8, 34, 34], col, 10); rr(c, -70, -60, 18, 74, 9, 'rgba(255,255,255,.5)', 0); }); }
function pan(c, x, y, s, r = 0) { at(c, x, y, s, r, () => { rr(c, 80, -14, 150, 28, 12, '#D9434C', 9); c.beginPath(); c.moveTo(-100, -26); c.lineTo(100, -26); c.quadraticCurveTo(88, 34, 50, 34); c.lineTo(-50, 34); c.quadraticCurveTo(-88, 34, -100, -26); fs(c, '#39415E', 10); }); }
function stove(c, x, y, s, t) { at(c, x, y, s, 0, () => { rr(c, -190, 0, 380, 420, 20, '#E9EEF8', 12); rr(c, -190, 0, 380, 80, [20, 20, 0, 0], '#C2CCE2', 12); [-120, -40, 40, 120].forEach(q => { circ(c, q, 42, 20, '#39415E', 7); line(c, [[q, 42], [q + 9 * Math.cos(t * 2 + q), 42 + 9 * Math.sin(t * 2 + q)]], 6, '#fff'); }); rr(c, -140, 130, 280, 210, 18, '#39415E', 10); rr(c, -116, 156, 232, 158, 12, '#FF8A1F', 0); rr(c, -120, 104, 240, 16, 8, '#39415E', 0); }); }
function bag(c, x, y, s, r = 0) { at(c, x, y, s, r, () => { c.beginPath(); c.moveTo(-52, -70); c.bezierCurveTo(-52, -165, 52, -165, 52, -70); c.lineWidth = 44; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = 32; c.strokeStyle = NAVY; c.stroke(); c.lineWidth = 14; c.strokeStyle = '#FFE98A'; c.stroke(); c.beginPath(); c.moveTo(-112, -84); c.lineTo(112, -84); c.lineTo(132, 120); c.quadraticCurveTo(132, 138, 114, 138); c.lineTo(-114, 138); c.quadraticCurveTo(-132, 138, -132, 120); c.closePath(); fs(c, '#FFC400', 32, '#fff'); fs(c, '#FFC400', 14); c.beginPath(); c.moveTo(-96, -66); c.lineTo(-60, -66); c.lineTo(-76, 120); c.lineTo(-112, 120); c.closePath(); c.fillStyle = '#FFE061'; c.fill(); circ(c, -52, -50, 9, NAVY, 0); circ(c, 52, -50, 9, NAVY, 0); c.beginPath(); c.arc(6, 30, 46, .25, Math.PI - .25); c.lineWidth = 15; c.strokeStyle = NAVY; c.lineCap = 'round'; c.stroke(); circ(c, -26, 12, 11, NAVY, 0); circ(c, 38, 12, 11, NAVY, 0); }); }
function hand(c, x, y, s, r = 0) { at(c, x, y, s, r, () => { const p = () => { c.beginPath(); c.moveTo(-18, 0); c.bezierCurveTo(-18, -26, 18, -26, 18, 0); c.lineTo(18, 82); c.bezierCurveTo(30, 70, 50, 74, 52, 92); c.bezierCurveTo(64, 82, 84, 88, 84, 106); c.bezierCurveTo(100, 100, 114, 110, 112, 130); c.lineTo(104, 200); c.lineTo(8, 200); c.lineTo(-54, 124); c.bezierCurveTo(-62, 104, -36, 92, -18, 114); c.closePath(); }; p(); fs(c, '#fff', 30, '#fff'); p(); fs(c, '#fff', 12); line(c, [[52, 96], [52, 130]], 8, NAVY); line(c, [[84, 108], [84, 134]], 8, NAVY); rr(c, 0, 198, 112, 44, 10, '#2F7BFF', 11); }); }
function cash(c, x, y, s, r = 0) { at(c, x, y, s, r, () => { rr(c, -92, -46, 184, 92, 12, '#5ED37F', 10); rr(c, -74, -30, 148, 60, 8, null, 5, '#1E9148'); circ(c, 0, 0, 25, '#C9F5D5', 5, '#1E9148'); text(c, 'RM', 0, 1, 26, '#1E7A3E', { lw: 0 }); }); }
// ---------- stickman
const STAND = { hip: [0, -292], lean: 0, tilt: 0, lh: [-88, 150], rh: [88, 150], lf: [-58, 0], rf: [58, 0], lb: 1, rb: -1, lk: 1, rk: -1, sq: 1, hx: 0, hy: 0 };
function mix(a, b, k) { const o = {}; for (const q in STAND) { const u = a[q] ?? STAND[q], v = b[q] ?? STAND[q]; o[q] = Array.isArray(STAND[q]) ? [lerp(u[0], v[0], k), lerp(u[1], v[1], k)] : lerp(u, v, k); } return o; }
function keys(t, ks, d = .24) { let i = 0; while (i + 1 < ks.length && t >= ks[i + 1][0]) i++; const cur = ks[i][1], prev = i ? ks[i - 1][1] : cur; return mix(prev, cur, back(P(t, ks[i][0], ks[i][2] || d), 1.6)); }
function ik(a, b, l1, l2, bend) { let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; const m = (l1 + l2) * .999; if (d > m) { dx *= m / d; dy *= m / d; d = m; } const e = [a[0] + dx, a[1] + dy]; const q = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - q * q)) * bend; return [[a[0] + dx / d * q - dy / d * h, a[1] + dy / d * q + dx / d * h], e]; }
function curve(c, a, m, b) { c.moveTo(a[0], a[1]); c.quadraticCurveTo(m[0] * 1.25 - (a[0] + b[0]) * .125, m[1] * 1.25 - (a[1] + b[1]) * .125, b[0], b[1]); }
function man(c, x, y, s, col, pose, face = {}, o = {}) {
  const k = C[col], p = { ...STAND, ...pose }, t = o.t || 0, br = sin(t, .55, x) * 4;
  const rot = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
  c.save(); c.translate(x, y);
  if (!o.noShadow) ell(c, p.hip[0] * s, 8, 130 * s, 20 * s, 0, 'rgba(8,16,50,.28)', 0);
  c.scale(s * (o.flip ? -1 : 1) / Math.sqrt(p.sq), s * p.sq); if (o.rot) c.rotate(o.rot);
  const hip = p.hip, a1 = rot([0, -178 - br], p.lean), sh = [hip[0] + a1[0], hip[1] + a1[1]];
  const a2 = rot([p.hx, -106 + p.hy], p.lean * .6 + p.tilt * .5), hd = [sh[0] + a2[0], sh[1] + a2[1]];
  const LH = [sh[0] + p.lh[0], sh[1] + p.lh[1]], RH = [sh[0] + p.rh[0], sh[1] + p.rh[1]];
  const pick = (h, b, v) => { const q = ik(sh, h, 100, 100, b); if (v[1] > -45) return q; const w = ik(sh, h, 100, 100, -b); return q[0][1] >= w[0][1] ? q : w; }; const la = pick(LH, p.lb, p.lh), ra = pick(RH, p.rb, p.rh), ll = ik(hip, p.lf, 152, 152, p.lk), rl = ik(hip, p.rf, 152, 152, p.rk);
  const J = { hip, sh, hd, lh: la[1], rh: ra[1], lf: ll[1], rf: rl[1], le: la[0], re: ra[0] };
  c.lineCap = c.lineJoin = 'round';
  const nk = [hip[0], sh[1] + 0], body = arms => { c.beginPath(); c.moveTo(hip[0], hip[1]); c.quadraticCurveTo((hip[0] + sh[0]) / 2, (hip[1] + sh[1]) / 2, sh[0], sh[1]); c.lineTo(hd[0], hd[1]); curve(c, hip, ll[0], ll[1]); curve(c, hip, rl[0], rl[1]); if (arms) { curve(c, sh, la[0], la[1]); curve(c, sh, ra[0], ra[1]); } };
  const shoe = (f, d, lw, st) => { c.beginPath(); c.roundRect(f[0] - 30 + (d || 0) * 12, f[1] - 26, 62, 34, [18, 18, 8, 8]); if (lw) { c.lineWidth = lw; c.strokeStyle = st; c.stroke(); } else { c.fillStyle = k.d; c.fill(); } };
  // white sticker outline
  c.strokeStyle = '#fff'; c.lineWidth = 62; body(1); c.stroke(); shoe(ll[1], -1, 30, '#fff'); shoe(rl[1], 1, 30, '#fff'); [la[1], ra[1]].forEach(h => circ(c, h[0], h[1], 25, '#fff', 30, '#fff')); circ(c, hd[0], hd[1], 92, '#fff', 30, '#fff');
  if (o.back) o.back(c, J);
  shoe(ll[1], -1, 16, NAVY); shoe(rl[1], 1, 16, NAVY);
  c.strokeStyle = NAVY; c.lineWidth = 46; body(1); c.stroke(); c.strokeStyle = k.m; c.lineWidth = 29; body(1); c.stroke();
  shoe(ll[1], -1); shoe(rl[1], 1);
  // soft highlight on torso
  c.save(); c.globalAlpha = .35; line(c, [[hip[0] - 7, hip[1] - 10], [sh[0] - 7, sh[1] + 16]], 6, '#fff'); c.restore();
  if (o.mid) o.mid(c, J);
  // arms over torso
  const arm = (a, h) => { c.lineCap = 'round'; c.beginPath(); curve(c, sh, a[0], a[1]); c.strokeStyle = NAVY; c.lineWidth = 46; c.stroke(); c.strokeStyle = k.m; c.lineWidth = 29; c.stroke(); };
  arm(la); arm(ra);
  // head
  at(c, hd[0], hd[1], 1, p.tilt + p.lean * .5, () => {
    if (o.behindHead) o.behindHead(c);
    if (!o.hat) for (const [dx, dy] of [[-20, -124], [4, -134], [28, -122]]) line(c, [[dx * .5, -86], [dx + sin(t, 1.1, dx) * 4, dy]], 11, NAVY);
    circ(c, 0, 0, 90, k.l, 13); const g = c.createRadialGradient(-24, -30, 20, 0, 0, 92); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); circ(c, 0, 0, 83, g, 0);
    c.save(); c.beginPath(); c.arc(0, 0, 84, 0, TAU); c.clip(); c.beginPath(); c.moveTo(-95, -36); c.quadraticCurveTo(0, -72, 95, -36); c.lineTo(95, -58); c.quadraticCurveTo(0, -96, -95, -58); c.closePath(); c.fillStyle = k.m; c.fill(); if (face.soot) { c.globalAlpha = .55; ell(c, -45, 30, 30, 20, .3, '#3A3F55', 0); ell(c, 50, -30, 28, 18, -.4, '#3A3F55', 0); ell(c, 30, 62, 26, 14, 0, '#3A3F55', 0); } c.restore();
    faceDraw(c, face, t, x); if (o.hat) o.hat(c);
  });
  const glove = h => { circ(c, h[0], h[1], 24, '#fff', 11); };
  if (o.front) o.front(c, J); if (!o.noGlove) { glove(la[1]); glove(ra[1]); } if (o.top) o.top(c, J);
  c.restore(); return J;
}
function faceDraw(c, f, t, seed) {
  const e = f.e || 'n', lx = (f.look || [0, 0])[0], ly = (f.look || [0, 0])[1], bl = e === 'n' && ((t + rnd(seed) * 3) % 2.9) < .11;
  for (const d of [-1, 1]) at(c, d * 33, 0, 1, 0, () => {
    if (e === 'n' && !bl) { ell(c, lx, ly, 13, 18, 0, NAVY, 0); circ(c, lx + 4, ly - 7, 5, '#fff', 0); }
    else if (e === 'wide') { ell(c, 0, 0, 27, 31, 0, '#fff', 8); circ(c, lx, ly, 10, NAVY, 0); circ(c, lx + 3, ly - 4, 3.5, '#fff', 0); }
    else if (e === 'happy') { c.beginPath(); c.arc(0, 8, 18, Math.PI * 1.08, -Math.PI * .08); c.lineWidth = 10; c.strokeStyle = NAVY; c.stroke(); }
    else if (e === 'x') { line(c, [[-14, -14], [14, 14]], 10, NAVY); line(c, [[14, -14], [-14, 14]], 10, NAVY); }
    else if (e === 'star') star(c, 0, 0, 26 * (1 + .12 * sin(t, 3)), '#FFC400', 0, 6);
    else if (e === 'heart') heart(c, 0, 4, .62 * (1 + .12 * sin(t, 3)), '#F43B47');
    else if (e === 'tired') { ell(c, lx, 4, 15, 14, 0, NAVY, 0); c.beginPath(); c.rect(-24, -24, 48, 24); c.fillStyle = '#fff'; c.fill(); line(c, [[-20, 0], [20, 0]], 8, NAVY); c.beginPath(); c.arc(0, 12, 20, .5, Math.PI - .5); c.lineWidth = 5; c.strokeStyle = '#8A93B5'; c.stroke(); }
    else if (e === 'dizzy') { c.beginPath(); for (let i = 0; i < 40; i++) { const a = i * .36 + t * 7 * d; c.lineTo(Math.cos(a) * i * .62, Math.sin(a) * i * .62); } c.lineWidth = 6; c.strokeStyle = NAVY; c.stroke(); }
    else if (e === 'squeeze') line(c, [[-15 * d, -13], [13 * d, 0], [-15 * d, 13]], 10, NAVY);
    else line(c, [[-14, 0], [14, 0]], 9, NAVY);
    if (f.b !== undefined) { const q = -f.b * d; line(c, [[-20, -33 - (f.bh || 0) - q * 10], [20, -33 - (f.bh || 0) + q * 10]], 9, NAVY); }
  });
  c.save(); c.globalAlpha = .45; ell(c, -58, 28, 14, 9, 0, '#FF8FA3', 0); ell(c, 58, 28, 14, 9, 0, '#FF8FA3', 0); c.restore();
  const m = f.m || 'smile', o = f.o ?? 1;
  at(c, 0, 42, 1, 0, () => {
    if (m === 'smile') { c.beginPath(); c.arc(0, -12, 26, .35, Math.PI - .35); c.lineWidth = 9; c.strokeStyle = NAVY; c.lineCap = 'round'; c.stroke(); }
    else if (m === 'sad') { c.beginPath(); c.arc(0, 22, 24, Math.PI + .45, -.45); c.lineWidth = 9; c.strokeStyle = NAVY; c.lineCap = 'round'; c.stroke(); }
    else if (m === 'o') ell(c, 0, 4, 15 + 6 * o, 10 + 20 * o, 0, '#7A1530', 8);
    else if (m === 'wavy') line(c, [-28, -14, 0, 14, 28].map((q, i) => [q, (i % 2 ? -7 : 7)]), 9, NAVY);
    else if (m === 'grit') { rr(c, -32, -12, 64, 28, 10, '#fff', 8); line(c, [[-30, 2], [30, 2]], 4, NAVY);[-14, 0, 14].forEach(q => line(c, [[q, -10], [q, 14]], 4, NAVY)); }
    else if (m === 'smirk') { c.beginPath(); c.moveTo(-18, 8); c.quadraticCurveTo(10, 12, 26, -8); c.lineWidth = 9; c.strokeStyle = NAVY; c.stroke(); }
    else { // open laugh / talk / tongue / roar
      const h = (m === 'roar' ? 44 : 34) * (.25 + .75 * o), w = m === 'roar' ? 44 : 36; c.beginPath(); c.moveTo(-w, -12); c.quadraticCurveTo(0, -4, w, -12); c.bezierCurveTo(w, h * .9, w * .4, h, 0, h); c.bezierCurveTo(-w * .4, h, -w, h * .9, -w, -12); c.closePath(); c.save(); c.fillStyle = '#7A1530'; c.fill(); c.clip(); ell(c, 0, h, 24, h * .5, 0, '#FF6B81', 0);
      if (m === 'roar') { poly(c, [[-30, -14], [-12, -14], [-21, 14]], '#fff', 0); poly(c, [[30, -14], [12, -14], [21, 14]], '#fff', 0); } else { c.fillStyle = '#fff'; c.fillRect(-w, -14, 2 * w, 10); } c.restore(); c.lineWidth = 8; c.strokeStyle = NAVY; c.lineJoin = 'round'; c.stroke();
      if (m === 'tongue') { c.beginPath(); c.roundRect(-13, h - 12, 28, 40 + 5 * sin(t, 3), 14); fs(c, '#FF6B81', 7); }
    }
  });
  if (f.sweat) for (const d of [-1, 1]) { const k = (t * 1.5 + (d + 1) * .25) % 1; c.save(); c.globalAlpha = 1 - k; drop(c, d * (100 + k * 34), -56 + k * 60, .9, -d * .4); c.restore(); }
}
function walk(t, hz = 1.8, amp = 1) { const a = t * hz * TAU; const f = q => [Math.cos(a + q) * 92 * amp, -Math.max(0, Math.sin(a + q)) * 64 * amp]; return { hip: [0, -276 - Math.abs(Math.sin(a)) * 16 * amp], lf: f(0), rf: f(Math.PI), lk: -1, rk: -1, lh: [-Math.cos(a) * 100, 130], rh: [Math.cos(a) * 100, 130], lb: -1, rb: -1 }; }
const hats = {
  chef: c => { rr(c, -62, -112, 124, 50, 10, '#fff', 11); c.beginPath(); [[-52, -140, 44], [0, -164, 54], [52, -140, 44]].forEach(p => { c.moveTo(p[0] + p[2], p[1]); c.arc(p[0], p[1], p[2], 0, TAU); }); c.lineWidth = 20; c.strokeStyle = NAVY; c.stroke(); c.fillStyle = '#fff'; c.fill(); rr(c, -52, -138, 104, 70, 4, '#fff', 0); rr(c, -58, -86, 116, 20, 6, '#DCE6F5', 0); },
  pot: c => at(c, 0, -74, 1, .06, () => { rr(c, -116, -14, 232, 24, 12, '#47506E', 9); rr(c, -84, -86, 168, 92, [30, 30, 6, 6], '#9AA6C4', 11); rr(c, -60, -72, 16, 56, 8, 'rgba(255,255,255,.55)', 0); }),
  shades: c => { rr(c, -66, -18, 56, 36, 12, NAVY, 0); rr(c, 10, -18, 56, 36, 12, NAVY, 0); line(c, [[-84, -14], [84, -14]], 9, NAVY); line(c, [[-54, -8], [-40, 4]], 6, '#fff'); line(c, [[22, -8], [36, 4]], 6, '#fff'); },
  mane: (k, t, droop = 0) => c => { const n = 15; for (const [q, col, lw] of [[1, '#C4560C', 12], [.8, '#F58A1F', 0]]) { c.beginPath(); for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * TAU, r = (i % 2 ? 128 : 186 + 10 * sin(t, 4, i)) * q * k; c.lineTo(Math.cos(a) * r, Math.sin(a) * r + droop * (Math.abs(Math.cos(a)) * 90 + 30) * k); } c.closePath(); if (lw) fs(c, null, 28, '#fff'); fs(c, col, lw); } for (const d of [-1, 1]) { circ(c, d * 78 * k, (-98 + droop * 50) * k, 32 * k, '#F58A1F', 11); circ(c, d * 78 * k, (-98 + droop * 50) * k, 15 * k, '#FFD9A8', 0); } },
};
module.exports = { createCanvas, loadImage, W, H, NAVY, TAU, C, cl, lerp, P, io, out, back, pop, sin, rnd, at, fs, circ, ell, rr, poly, line, text, chip, grad, rays, dots, floor, vig, cam, shake, spark, star, heart, burst, smoke, steam, flame, drop, confetti, bubble, F, pot, pan, stove, bag, hand, cash, STAND, mix, keys, man, walk, hats, R };
