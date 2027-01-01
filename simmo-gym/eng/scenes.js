const L = require('./lib'); const fsx = require('fs');
const { createCanvas, loadImage, W, H, NAVY, TAU, C, cl, lerp, P, io, out, back, pop, sin, rnd, at, fs, circ, ell, rr, poly, line, text, chip, grad, rays, dots, floor, vig, cam, shake, spark, star, heart, burst, smoke, steam, flame, drop, confetti, bubble, F, pot, pan, stove, bag, hand, cash, STAND, mix, keys, man, walk, hats, R } = L;
const WORDS = JSON.parse(fsx.readFileSync(R + '/words.json')).words.filter(w => w.text[0] !== '[');
let env = []; try { env = JSON.parse(fsx.readFileSync(R + '/env.json')); } catch (e) { }
const talk = t => cl((env[Math.round(t * 30)] || 0) * 1.15);
let FR, FRW, FRH, shineC;
async function init() { FR = await loadImage(R + '/fryer.png'); FRW = FR.width; FRH = FR.height; shineC = createCanvas(FRW, FRH); }
// product: x = centre, y = base line. h = height. Photo pixels are only scaled uniformly.
function fryer(c, x, y, h, o = {}) {
  const k = h / FRH * (o.s ?? 1); if (k <= 0) return;
  at(c, x, y, k, o.r || 0, () => {
    ell(c, 0, -70, FRW * .56, 62, 0, 'rgba(6,14,50,.20)', 0); ell(c, 0, -74, FRW * .48, 40, 0, 'rgba(6,14,50,.32)', 0);
    if (o.glow) { c.save(); c.shadowColor = o.glow; c.shadowBlur = 70 * k; c.drawImage(FR, -FRW / 2, -FRH); c.restore(); }
    c.drawImage(FR, -FRW / 2, -FRH);
    if (o.shine > 0 && o.shine < 1) { const s = shineC.getContext('2d'); s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, FRW, FRH); s.drawImage(FR, 0, 0); s.globalCompositeOperation = 'source-in'; const px = lerp(-500, FRW + 500, o.shine), g = s.createLinearGradient(px - 150, 0, px + 150, 110); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); s.fillStyle = g; s.fillRect(0, 0, FRW, FRH); c.drawImage(shineC, -FRW / 2, -FRH); }
  });
}
function tiles(c, a, b, l) { grad(c, a, b); c.save(); c.globalAlpha = .28; for (let y = 60; y < 1300; y += 130) line(c, [[-200, y], [1280, y]], 5, l); for (let y = 0; y < 10; y++) for (let x = -200; x < 1300; x += 200) line(c, [[x + (y % 2) * 100, 60 + y * 130 - 130], [x + (y % 2) * 100, 60 + y * 130]], 5, l); c.restore(); }
function counter(c, y, top, col, dk) { rr(c, -300, y + 30, 1700, 1200, 0, col, 0); c.fillStyle = dk; for (let i = 0; i < 4; i++) rr(c, -40 + i * 300, y + 130, 264, 560, 20, dk, 9); for (let i = 0; i < 4; i++) rr(c, 40 + i * 300, y + 170, 100, 20, 10, '#fff', 8); rr(c, -300, y, 1700, 62, 0, top, 12); }
function battery(c, x, y, s, lv, t) { at(c, x, y, s, 0, () => { text(c, 'SEMANGAT', 0, -92, 54, '#fff', { lw: 16 }); rr(c, 148, -28, 30, 56, 8, NAVY, 0); rr(c, -150, -56, 300, 112, 22, '#fff', 13); const col = lv > .6 ? '#22BF63' : lv > .25 ? '#FFC91F' : '#F43B47'; if (lv > .02) rr(c, -134, -40, 268 * lv, 80, 10, col, 0); text(c, Math.round(lv * 100) + '%', 0, 3, 52, NAVY, { lw: 0 }); }); }
function ghost(c, x, y, s, t, al) { c.save(); c.globalAlpha *= al; at(c, x, y, s, .1 * sin(t, .9), () => { c.beginPath(); c.arc(0, 0, 66, Math.PI, 0); c.lineTo(66, 86); for (let i = 0; i < 4; i++) c.quadraticCurveTo(66 - i * 33 - 8, 116 + 10 * sin(t, 2, i), 66 - (i + 1) * 33, 84); c.closePath(); fs(c, '#F4F8FF', 10, '#5C74B8'); circ(c, -22, -4, 9, NAVY, 0); circ(c, 22, -4, 9, NAVY, 0); ell(c, 0, 28, 10, 14, 0, NAVY, 0); ell(c, 0, -88, 42, 11, 0, null, 9, '#FFD21F'); }); c.restore(); }
// ---- gym props
function dumb(c, x, y, s, col = '#8A4BFF', r = 0) { at(c, x, y, s, r, () => { rr(c, -70, -11, 140, 22, 8, '#DCE6F5', 10); for (const d of [-1, 1]) { rr(c, d * 78 - 20, -52, 40, 104, 12, col, 11); rr(c, d * 114 - 15, -36, 30, 72, 10, col, 11); rr(c, d * 78 - 10, -38, 9, 50, 4, 'rgba(255,255,255,.5)', 0); } }); }
function barbell(c, x, y, s, r = 0) { at(c, x, y, s, r, () => { line(c, [[-290, 0], [290, 0]], 44, '#fff'); line(c, [[-290, 0], [290, 0]], 24, NAVY); line(c, [[-290, 0], [290, 0]], 10, '#DCE6F5'); for (const d of [-1, 1]) [[190, 112, '#F43B47'], [232, 90, '#FFC91F'], [268, 66, '#2F7BFF']].forEach(([q, h, k]) => { rr(c, d * q - 18, -h, 36, h * 2, 12, k, 11); rr(c, d * q - 9, -h + 14, 8, h, 4, 'rgba(255,255,255,.5)', 0); }); }); }
function fish(c, x, y, s, r = 0) { at(c, x, y, s, r, () => { ell(c, 0, 62, 175, 34, 0, '#fff', 10); ell(c, 0, 56, 130, 18, 0, '#DCE6F5', 0); poly(c, [[84, 0], [150, -52], [138, 0], [150, 50]], '#3E8FE0', 10); c.beginPath(); c.moveTo(-130, 4); c.quadraticCurveTo(-20, -92, 100, 0); c.quadraticCurveTo(-20, 84, -130, 4); fs(c, '#5FB4FF', 10); c.beginPath(); c.moveTo(-112, 10); c.quadraticCurveTo(-20, 62, 76, 8); c.quadraticCurveTo(-20, 34, -112, 10); c.fillStyle = '#CDE8FF'; c.fill(); circ(c, -84, -8, 11, '#fff', 6); circ(c, -84, -8, 4, NAVY, 0); [-34, 4, 42].forEach(q => { c.beginPath(); c.arc(q, 0, 22, -1, 1); c.lineWidth = 6; c.strokeStyle = '#2C6DB8'; c.stroke(); }); circ(c, -120, 54, 24, '#FFE34D', 8); circ(c, -120, 54, 13, '#FFF6B8', 0); }); }
function burger(c, x, y, s, r = 0) { at(c, x, y, s, r, () => { rr(c, -84, 26, 168, 36, [8, 8, 24, 24], '#F2A23A', 9); rr(c, -92, 2, 184, 28, 14, '#8A4B22', 9); poly(c, [[-90, -8], [90, -8], [60, 16], [30, -4], [0, 18], [-34, -4], [-62, 14]], '#FFD21F', 7); rr(c, -94, -22, 188, 20, 10, '#46C95B', 8); c.beginPath(); c.moveTo(-88, -24); c.bezierCurveTo(-84, -96, 84, -96, 88, -24); c.closePath(); fs(c, '#F2A23A', 9); [[-40, -54], [0, -66], [38, -52], [14, -42]].forEach(p => ell(c, p[0], p[1], 7, 4, .4, '#FFF3D0', 0)); }); }
function shaker(c, x, y, s, r = 0) { at(c, x, y, s, r, () => { c.beginPath(); c.moveTo(-56, -60); c.lineTo(56, -60); c.lineTo(44, 96); c.lineTo(-44, 96); c.closePath(); fs(c, '#E8F4FF', 11); c.beginPath(); c.moveTo(-50, -10); c.quadraticCurveTo(0, 8, 50, -10); c.lineTo(42, 90); c.lineTo(-42, 90); c.closePath(); c.fillStyle = '#9A5A2B'; c.fill(); rr(c, -64, -96, 128, 42, 12, '#2F7BFF', 11); rr(c, 8, -126, 40, 32, 8, '#FFC91F', 9); rr(c, -36, -44, 12, 110, 6, 'rgba(255,255,255,.6)', 0); }); }
function shoeI(c, x, y, s, r = 0) { at(c, x, y, s, r, () => { c.beginPath(); c.moveTo(-90, -50); c.quadraticCurveTo(-54, -24, -26, -52); c.quadraticCurveTo(14, 2, 78, 6); c.quadraticCurveTo(104, 14, 100, 40); c.lineTo(-94, 40); c.closePath(); fs(c, '#F43B47', 11); rr(c, -100, 34, 206, 28, 12, '#fff', 10); [0, 1, 2].forEach(i => line(c, [[-12 + i * 20, -26 + i * 13], [-28 + i * 20, -8 + i * 11]], 8, '#fff')); }); }
function oil(c, x, y, s, r = 0, lv = .8) { at(c, x, y, s, r, () => { rr(c, -22, -164, 44, 50, 6, '#F43B47', 10); const p = () => { c.beginPath(); c.moveTo(-20, -118); c.lineTo(20, -118); c.quadraticCurveTo(26, -76, 62, -50); c.lineTo(62, 100); c.quadraticCurveTo(62, 118, 44, 118); c.lineTo(-44, 118); c.quadraticCurveTo(-62, 118, -62, 100); c.lineTo(-62, -50); c.quadraticCurveTo(-26, -76, -20, -118); c.closePath(); }; p(); fs(c, '#FFF8DC', 11); c.save(); p(); c.clip(); c.fillStyle = '#FFC21F'; c.fillRect(-70, 118 - 210 * lv, 140, 240); c.restore(); p(); fs(c, null, 11); rr(c, -62, -10, 124, 66, 0, '#fff', 8); text(c, 'MINYAK', 0, 24, 30, '#B77900', { lw: 0 }); }); }
function salad(c, x, y, s, r = 0) { at(c, x, y, s, r, () => { [[-62, -6, '#46C95B'], [-20, -34, '#35B04B'], [34, -28, '#5ED37F'], [70, -4, '#46C95B']].forEach(p => circ(c, p[0], p[1], 40, p[2], 9)); circ(c, 2, -10, 25, '#F43B47', 8); circ(c, 50, -22, 19, '#FFD21F', 7); c.beginPath(); c.moveTo(-120, 0); c.lineTo(120, 0); c.quadraticCurveTo(108, 92, 40, 96); c.lineTo(-40, 96); c.quadraticCurveTo(-108, 92, -120, 0); fs(c, '#FF8A1F', 10); }); }
function bicep(c, x, y, s, r = 0) { at(c, x, y, s, r, () => { const p = () => { c.beginPath(); c.moveTo(-120, 70); c.bezierCurveTo(-60, 100, 50, 104, 96, 60); c.bezierCurveTo(124, 30, 92, -50, 76, -84); c.lineTo(28, -84); c.bezierCurveTo(34, -40, 46, -14, 34, 6); c.bezierCurveTo(4, -46, -66, -40, -74, 12); c.lineTo(-120, 14); c.closePath(); }; p(); fs(c, '#FFC79A', 28, '#fff'); p(); fs(c, '#FFC79A', 11); rr(c, 18, -138, 72, 64, 24, '#FFC79A', 11); [36, 54, 72].forEach(q => line(c, [[q, -134], [q, -112]], 6, NAVY)); c.beginPath(); c.arc(-22, 34, 40, -2.4, -.8); c.lineWidth = 8; c.strokeStyle = '#D98A55'; c.stroke(); }); }
const buff = k => (c, J) => { for (const [e, q] of [[J.le, -1], [J.re, 1]]) { const a = Math.atan2(e[1] - J.sh[1], e[0] - J.sh[0]); ell(c, (J.sh[0] + e[0]) / 2, (J.sh[1] + e[1]) / 2, 62, 40, a, C[k].m, 10); } ell(c, J.sh[0] - 36, J.sh[1] + 46, 46, 38, .1, C[k].m, 10); ell(c, J.sh[0] + 36, J.sh[1] + 46, 46, 38, -.1, C[k].m, 10); };
const tick = (c, x, y, s) => at(c, x, y, s, 0, () => { circ(c, 0, 0, 62, '#22BF63', 22, '#fff'); circ(c, 0, 0, 62, '#22BF63', 11); line(c, [[-28, 2], [-8, 24], [30, -22]], 17, '#fff'); });
const cross = (c, x, y, s) => at(c, x, y, s, 0, () => { circ(c, 0, 0, 62, '#F43B47', 22, '#fff'); circ(c, 0, 0, 62, '#F43B47', 11); line(c, [[-24, -24], [24, 24]], 17, '#fff'); line(c, [[24, -24], [-24, 24]], 17, '#fff'); });
function gym(c, a, b, fl, t) { grad(c, a, b); for (let i = 0; i < 4; i++) { rr(c, 30 + i * 270, 430, 210, 330, 26, 'rgba(255,255,255,.16)', 6, 'rgba(255,255,255,.35)'); } rr(c, -300, 1440, 1700, 900, 0, fl, 0); line(c, [[-300, 1440], [1400, 1440]], 14, '#FFD21F'); }
function rack(c, x, y, s) { at(c, x, y, s, 0, () => { line(c, [[-190, -270], [-190, 0]], 22, NAVY); line(c, [[190, -270], [190, 0]], 22, NAVY); [-240, -120].forEach((q, j) => { rr(c, -210, q + 30, 420, 20, 8, '#47506E', 9);[-130, 0, 130].forEach((p, i) => dumb(c, p, q, .42, ['#F43B47', '#22BF63', '#FF8A1F', '#2F7BFF'][(i + j) % 4])); }); }); }
// ================= SCENES =================
const S = []; const add = (a, tr, f) => S.push({ a, tr, f });
add(0, 'cut', (c, t) => {
  cam(c, 1.03 + t * .025, 540, 960, 0, () => {
    gym(c, '#A064FF', '#5A25C9', '#3A1396', t); rack(c, 870, 1440, 1.1);
    at(c, 540, 300, 1 + .02 * sin(t, 2), .015 * sin(t, 1), () => { line(c, [[-120, -400], [-120, -60]], 9, NAVY); line(c, [[120, -400], [120, -60]], 9, NAVY); rr(c, -210, -95, 420, 190, 34, NAVY, 32, '#fff'); rr(c, -210, -95, 420, 190, 34, NAVY, 14, '#FFD21F'); text(c, 'GYM', 0, 6, 150, '#FFD21F', { lw: 0 }); });
    const w = walk(t, 1.6), x = lerp(270, 560, cl(t / 2.3));
    man(c, x, 1620, 1.4, 'blue', { ...w, lean: -.08, tilt: .09 * sin(t, 1.6), lh: [-w.lh[0] * -1, 120], rh: [44, 118], rb: -1 }, { e: 'none', m: 'smirk', b: -.2, bh: 4 }, { t, top: null, hat: c => { for (const [a, b] of [[-20, -124], [4, -134], [28, -122]]) line(c, [[a * .5, -86], [a, b]], 11, NAVY); hats.shades(c); }, front: (c, J) => at(c, J.rh[0] + 4, J.rh[1] + 62, 1, .1 * sin(t, 1.6), () => { rr(c, -34, -62, 68, 40, 18, null, 11); rr(c, -96, -28, 192, 100, 34, '#F43B47', 11); rr(c, -96, 8, 192, 20, 0, '#fff', 0); }) });
    for (let i = 0; i < 5; i++) spark(c, x - 190 + i * 95, 640 + 90 * rnd(i), 34 * Math.abs(sin(t, 1, i)), '#FFE34D', t);
  });
});
add(2.3, 'whip', (c, t) => {
  const sk = shake(t, 3.12, .9, 14); cam(c, 1.03 + .1 * pop(t, 3.1, .25), 540 + sk[0], 940 + sk[1], 0, () => {
    grad(c, '#FFA63D', '#EE5A10'); rays(c, 540, 700, 18, t * .4, '#FFC870', .6); floor(c, 1500, 1500, '#8C2A0A', '#FFD21F');
    const up = pop(t, 2.72, .35), v = 5 * sin(t, 13), y = lerp(150, -178, up);
    man(c, 540, 1630, 1.42, 'blue', { hip: [v * .5, lerp(-190, -282, up)], lh: [-104, y + v], rh: [104, y - v], lb: up > .5 ? 1 : -1, rb: up > .5 ? -1 : 1, lf: [-110, 0], rf: [110, 0] }, { e: up > .6 ? 'squeeze' : 'n', b: .9, m: 'grit', sweat: 1 }, { t, top: (c, J) => barbell(c, J.sh[0], (J.lh[1] + J.rh[1]) / 2 - 16, 1.0, .012 * v) });
    const k = pop(t, 3.14, .25); text(c, '', 0, 0, 1, '#fff'); burst(c, 540, 330, 175, k, -.05 + .03 * sin(t, 11), 'HUARGH!', 78, '#F43B47', '#FFE34D');
  });
});
const junk = (c, t, n) => { const L = [[0, 0, 'b'], [-175, 12, 'f'], [180, 16, 'c'], [-90, -110, 'n'], [95, -108, 'b'], [0, -215, 'f']]; L.slice(0, n).forEach(([x, y, k], i) => { const e = pop(t, 4.25 + i * .09, .25); if (k === 'b') burger(c, 540 + x, 1000 + y, 1.15 * e, .05 * sin(t, 2, i)); else if (k === 'f') F.fries(c, 540 + x, 960 + y, .85 * e); else if (k === 'c') F.chicken(c, 540 + x, 985 + y, .85 * e); else F.nuggets(c, 540 + x, 975 + y, .85 * e); }); };
add(4.1, 'zoom', (c, t) => {
  const h = pop(t, 5.84, .22), sk = shake(t, 5.84, .5, 28); cam(c, 1.02 + .08 * h, 540 + sk[0], 930 + sk[1], 0, () => {
    grad(c, '#FF7D8F', '#D6224E'); rays(c, 540, 700, 20, t * .5, '#FFAAB6', .5);
    const ch = Math.abs(sin(t, 4));
    man(c, 540, 1230, 1.55, 'blue', { lh: [-100 + 60 * sin(t, 4), lerp(60, -60, ch)], rh: [100 - 60 * sin(t, 4, 1), lerp(-60, 60, ch)], lb: 1, rb: -1, tilt: .1 * sin(t, 4) }, { e: h > .5 ? 'dizzy' : 'star', m: 'laugh', o: .3 + .7 * ch }, { t, top: (c, J) => { F.drum(c, J.lh[0] - 10, J.lh[1] - 30, .62, -.8); F.nug(c, J.rh[0], J.rh[1] - 30, .8, .4); } });
    junk(c, t, 5); counter(c, 1050, '#FFF1D0', '#C2223A', '#A3152F');
    for (let i = 0; i < 9; i++) { const q = (t * 1.6 + i / 9) % 1, a = rnd(i) * TAU; c.save(); c.globalAlpha = 1 - q; circ(c, 540 + Math.cos(a) * q * 430, 620 - q * 120 + Math.sin(a) * q * 260, 12, '#FFD27A', 6); c.restore(); }
    burst(c, 800, 330, 165, h, .08 + .04 * sin(t, 11), 'NYAM!', 88, '#2F7BFF', '#FFE34D');
  });
});
add(7.3, 'whip', (c, t) => {
  cam(c, 1.02, 540, 960 + 5 * sin(t, 5), 0, () => {
    gym(c, '#35B6FF', '#1558D6', '#0A3590', t); const ck = (t - 7.3) * 16; at(c, 780, 500, pop(t, 7.35, .3) * 1.5, 0, () => { circ(c, 0, 0, 108, '#fff', 32, '#fff'); circ(c, 0, 0, 108, '#fff', 15); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(c, [[Math.cos(a) * 82, Math.sin(a) * 82], [Math.cos(a) * 92, Math.sin(a) * 92]], 7, NAVY); } line(c, [[0, 0], [Math.cos(ck) * 70, Math.sin(ck) * 70]], 10, NAVY); line(c, [[0, 0], [Math.cos(ck / 12 - 1.5) * 46, Math.sin(ck / 12 - 1.5) * 46]], 13, '#F43B47'); circ(c, 0, 0, 10, NAVY, 0); });
    const q = sin(t, 2.2); man(c, 400, 1620, 1.4, 'blue', { hip: [0, -262], lh: [-116, lerp(-50, 120, .5 + q / 2)], rh: [116, lerp(-50, 120, .5 - q / 2)], lb: 1, rb: -1, lf: [-90, 0], rf: [90, 0] }, { e: 'squeeze', m: 'grit', b: .8, sweat: 1 }, { t, top: (c, J) => { dumb(c, J.lh[0], J.lh[1], .62, '#8A4BFF'); dumb(c, J.rh[0], J.rh[1], .62, '#8A4BFF'); } });
    for (let i = 0; i < 6; i++) { const k = (t * 1.5 + i / 6) % 1; drop(c, 230 + i * 70, 800 + k * 820, 1); }
  });
});
add(8.42, 'whip', (c, t) => {
  const g = pop(t, 9.1, .35), f = io(P(t, 9.6, .9)); cam(c, 1.02 + (t - 8.42) * .03, 540, 950, 0, () => {
    tiles(c, '#FFD24A', '#FF9A1F', '#fff');
    c.save(); c.globalAlpha = .9 * g; rays(c, 620, 760, 16, t * .6, '#FFF3B0', .6); c.restore();
    man(c, 230, 1480, 1.35, 'blue', { lean: .2 * g, lh: [-44, 50], rh: [70, 44], lb: 1, rb: -1, tilt: .08 * sin(t, 2) }, { e: g > .4 ? 'heart' : 'tired', m: 'tongue', o: 1 }, { t });
    counter(c, 1040, '#FFF1D0', '#E8701A', '#CC570A');
    at(c, 690, 1040, g, 0, () => { ell(c, 0, -10, 340, 62, 0, '#fff', 13); ell(c, 0, -14, 296 * (.5 + .5 * f), 44 * (.5 + .5 * f), 0, '#FFC21F', 0);[[-150, -80, -.3], [130, -85, .25], [-10, -150, .05], [-80, -240, -.2], [90, -255, .2]].forEach((p, i) => F.drum(c, p[0], p[1], 1.55, p[2] + .03 * sin(t, 2, i)));
      for (let i = 0; i < 8; i++) { const q = (t * .9 + i / 8) % 1, x = -220 + i * 62; if (f > 0) { c.save(); c.globalAlpha = f; at(c, x, -210 + 60 * rnd(i) + q * 240, .95, 0, () => { c.beginPath(); c.moveTo(0, -26); c.bezierCurveTo(22, 4, 16, 24, 0, 24); c.bezierCurveTo(-16, 24, -22, 4, 0, -26); fs(c, '#FFC21F', 6); }); c.restore(); } } });
    if (f > 0) for (let i = 0; i < 8; i++) { const h = f * (120 + 190 * rnd(i)) * (1 + .05 * sin(t, 1, i)), x = 400 + i * 84; const w = 34 + 34 * rnd(i + 5); rr(c, x, 1052, w, h, w / 2, '#FFC21F', 9); rr(c, x + 9, 1070, 7, h * .6, 4, '#FFE98A', 0); }
    if (g > .5) steam(c, 690, 640, t, 1.5); if (t > 9.62) chip(c, 'BERMINYAK!', 690, 300, 80, '#F43B47', '#fff', pop(t, 9.64), -.06 + .03 * sin(t, 5));
  });
});
add(12.1, 'zoom', (c, t) => {
  cam(c, 1.02 + (t - 12.1) * .025, 540, 960, 0, () => {
    grad(c, '#35D07A', '#0C8F4C'); rays(c, 540, 780, 16, t * .2, '#7BEBA9', .5); floor(c, 1490, 1440, '#2F7BFF', '#fff');
    const ps = .05 * sin(t, 3); man(c, 790, 1640, 1.38, 'red', { lean: -.1 + ps, lh: [-170, 14 + 14 * sin(t, 3)], rh: [72, 104], lb: 1, rb: 1, lf: [-60, 0], rf: [70, 0] }, { e: 'n', look: [-9, 2], b: 1, m: 'laugh', o: .2 + .8 * talk(t) }, { t, front: (c, J) => { c.beginPath(); c.arc(J.sh[0], J.sh[1] + 6, 40, .3, Math.PI - .3); c.lineWidth = 8; c.strokeStyle = NAVY; c.stroke(); circ(c, J.sh[0], J.sh[1] + 52, 18, '#FFD21F', 8); } });
    man(c, 285, 1640, 1.32, 'blue', { lean: -.08, tilt: -.12, lh: [-60, 150], rh: [-30, 150], rb: -1, lb: 1, lf: [-36, 0], rf: [36, 0] }, { e: 'n', look: [-10, 8], b: -.9, bh: 4, m: 'wavy', sweat: 1, oily: 1 }, { t, back: (c, J) => { F.drum(c, J.lh[0] - 52, J.lh[1] + 10, .9, 2.6); } });
    [[200, 430, 0], [540, 320, 1], [880, 450, 2]].forEach(([x, y, i]) => at(c, x, y, pop(t, 12.3 + i * .2, .3), .2 * sin(t, 1, i), () => text(c, '?', 0, 0, 230, ['#FFD21F', '#fff', '#FFD21F'][i], { lw: 46 })));
  });
});
add(14.42, 'whip', (c, t) => {
  cam(c, 1.0 + (t - 14.42) * .02, 540, 960, 0, () => {
    grad(c, '#F4F9FF', '#BFDDFF'); dots(c, '#8DBDFF', .35, t); floor(c, 1500, 1420, '#2F7BFF', '#FFD21F');
    at(c, 540, 620, pop(t, 14.45, .35), 0, () => { rr(c, -420, -350, 840, 680, 30, '#1E8A57', 32, '#fff'); rr(c, -420, -350, 840, 680, 30, '#1E8A57', 26, '#8A4B22'); rr(c, -420, -350, 840, 680, 30, null, 8); text(c, 'NAK JAGA BADAN?', 0, -255, 74, '#fff', { lw: 0 }); line(c, [[-310, -205], [310, -205]], 7, '#FFD21F'); bicep(c, 0, 60, 1.9 * pop(t, 15.36, .35) * (1 + .04 * sin(t, 2)), .03 * sin(t, 1)); for (let i = 0; i < 6; i++) { const a = -2.7 + i * .46; line(c, [[Math.cos(a) * 285, 60 + Math.sin(a) * 215], [Math.cos(a) * 325, 60 + Math.sin(a) * 245]], 12, '#FFE34D'); } });
    man(c, 200, 1840, .78, 'yellow', { lean: .05, lh: [-70, 90], rh: [110, -70 + 12 * sin(t, 1.5)], rb: 1 }, { e: 'n', look: [5, -6], m: 'laugh', o: .15 + .85 * talk(t) }, { t, front: (c, J) => line(c, [[J.rh[0], J.rh[1]], [J.rh[0] + 100, J.rh[1] - 130]], 13, '#8A4B22'), hat: c => { for (const [a, b] of [[-20, -124], [4, -134], [28, -122]]) line(c, [[a * .5, -86], [a, b]], 11, NAVY); circ(c, -33, 0, 29, null, 8); circ(c, 33, 0, 29, null, 8); line(c, [[-6, 0], [6, 0]], 8, NAVY); } });
    [['blue', 560], ['green', 730], ['red', 900]].forEach(([k, x], i) => man(c, x, 1840, .66, k, { lh: [-60, 110], rh: i === 1 ? [70, -130] : [60, 110] }, { e: 'wide', look: [-3, -9], m: 'o', o: .5 }, { t }));
  });
});
add(17.38, 'zoom', (c, t) => {
  const d = pop(t, 17.72, .3), f = P(t, 19.72, .28), land = t > 19.98, ang = land ? .3 * (1 - back(P(t, 19.98, .55), 3)) - .0 : .3 * back(P(t, 17.95, .35)), a = -ang; const sk = shake(t, 19.98, .4, 16);
  cam(c, 1.02, 540 + sk[0], 960 + sk[1], 0, () => {
    grad(c, land ? '#FFE04A' : '#7C8FFF', land ? '#FF9F0A' : '#3545C9'); rays(c, 540, 700, 18, t * .25, '#fff', .28); floor(c, 1500, 1500, '#0F9A55', '#fff');
    rr(c, 510, 420, 60, 600, 20, '#FFC91F', 12); poly(c, [[400, 1040], [680, 1040], [610, 980], [470, 980]], '#FFC91F', 12); at(c, 540, 440, 1, a, () => { rr(c, -330, -20, 660, 40, 20, '#FFC91F', 12); circ(c, 0, 0, 38, '#F43B47', 11); });
    const ends = [-1, 1].map(s => [540 + s * 300 * Math.cos(a), 440 + s * 300 * Math.sin(a)]);
    ends.forEach(([x, y], i) => { line(c, [[x, y], [x - 130, y + 290]], 8, NAVY); line(c, [[x, y], [x + 130, y + 290]], 8, NAVY); if (!i) dumb(c, x, y + 225, 1.15 * d, '#8A4BFF'); else { const yy = y + 205 - (1 - f) * 900; if (f > 0) { salad(c, x, yy, .98); } } c.beginPath(); c.moveTo(x - 160, y + 286); c.quadraticCurveTo(x, y + 380, x + 160, y + 286); c.closePath(); fs(c, '#DCE6F5', 12); chip(c, i ? 'PEMAKANAN' : 'WORKOUT', x, y + 410, 44, i ? '#22BF63' : '#8A4BFF', '#fff', i ? pop(t, 19.76) : pop(t, 17.76)); });
    if (land) [0, 1].forEach(i => tick(c, [140, 940][i], 250, pop(t, 20.3 + i * .15)));
    [['green', 150], ['yellow', 345], ['blue', 540], ['red', 735], ['orange', 930]].forEach(([k, x], i) => { const j = land ? Math.abs(sin(t, 2, i)) * 30 : 0; man(c, x, 1830 - j, .67, k, land ? { lh: [-100, -130], rh: [100, -130], lb: 1, rb: -1, lf: [-60, j], rf: [60, j] } : { lh: [-60, 120], rh: [30, -50], rb: -1, tilt: -.12 }, land ? { e: 'happy', m: 'laugh', o: 1 } : { e: 'n', look: [-4, -10], m: 'o', o: .4, b: -.5 }, { t, hat: k === 'orange' ? hats.chef : null }); });
  });
});
add(21.9, 'whip', (c, t) => {
  cam(c, 1.0 + (t - 21.9) * .02, 540, 950, 0, () => {
    grad(c, '#28C4E8', '#0E5FC4'); dots(c, '#fff', .22, t); floor(c, 1520, 1470, '#FFC91F', '#fff'); chip(c, 'BARANG GENG GYM', 540, 235, 54, '#FFD21F', NAVY, pop(t, 21.95), -.02);
    [[290, 500, shoeI, '#FFE3E3', 1.15], [790, 500, dumb, '#EFE3FF', 1.1], [290, 870, shaker, '#FFF0D8', 1.15]].forEach(([x, y, f, bg, s], i) => at(c, x, y, pop(t, 22.0 + i * .13, .3), 0, () => { rr(c, -225, -165, 450, 330, 40, bg, 30, '#fff'); rr(c, -225, -165, 450, 330, 40, bg, 13); f === dumb ? dumb(c, 0, 0, s, '#8A4BFF', .1 * sin(t, 1)) : f(c, 0, f === shaker ? 12 : 0, s, .06 * sin(t, 1, i)); tick(c, 196, -140, .72 * pop(t, 22.3 + i * .13)); }));
    const q = pop(t, 22.6, .35), pu = 1 + .05 * sin(t, 2.5); at(c, 790, 870, q * pu, 0, () => { c.save(); c.globalAlpha = .9; rays(c, 0, 0, 14, t, '#FFF3A0', 0); c.restore(); rr(c, -225, -165, 450, 330, 40, '#FFD21F', 34, '#fff'); rr(c, -225, -165, 450, 330, 40, '#FFD21F', 16, '#F43B47'); text(c, '?', 0, 6, 250, '#fff', { lw: 44 }); });
    [['blue', 300], ['green', 780]].forEach(([k, x], i) => { const j = Math.abs(sin(t, 1.8, i)) * 22; man(c, x, 1840 - j, .76, k, { lh: [-66, 110], rh: i ? [40, -130] : [110, -130], rb: -1, lf: [-56, j], rf: [56, j] }, { e: i ? 'star' : 'wide', look: [5, -11], m: i ? 'laugh' : 'o', o: .8 }, { t }); });
  });
});
add(24.9, 'zoom', (c, t) => {
  cam(c, 1.02, 540, 960 + 5 * sin(t, 4), 0, () => {
    gym(c, '#FF9A3D', '#E8480F', '#8C2008', t); rays(c, 540, 760, 18, t * .3, '#FFC870', .4);
    const q = .5 + .5 * sin(t, 2); 
    man(c, 140, 1520, .98, 'green', { hip: [0, lerp(-290, -170, q)], lh: [-104, lerp(-120, 20, q)], rh: [104, lerp(-120, 20, q)], lb: 1, rb: -1, lf: [-100, 0], rf: [100, 0] }, { e: 'happy', m: 'laugh', o: .7, sweat: 1 }, { t });
    const w = walk(t, 2.6, 1.1); man(c, 945, 1520, .98, 'yellow', { ...w, lean: .12, lh: [-w.lh[0] * -1, 60], rh: [w.rh[0], 60] }, { e: 'n', m: 'laugh', o: .7, sweat: 1 }, { t }); rr(c, 790, 1526, 320, 40, 16, '#39415E', 11); line(c, [[1040, 1526], [1040, 1200]], 18, NAVY);
    const y = lerp(-192, -150, 1 - q); man(c, 540, 1640, 1.3, 'blue', { lh: [-104, y], rh: [104, y], lb: 1, rb: -1, lf: [-96, 0], rf: [96, 0], hip: [0, -282] }, { e: 'squeeze', m: 'laugh', o: .8, b: .5 }, { t, front: buff('blue'), top: (c, J) => barbell(c, J.sh[0], (J.lh[1] + J.rh[1]) / 2 - 14, .82) });
    for (let i = 0; i < 6; i++) { const k = (t * .8 + i / 6) % 1; c.save(); c.globalAlpha = 1 - k; star(c, 130 + i * 165, 640 - k * 380, 34, '#FFE34D', t * 2, 8); c.restore(); }
  });
});
add(26.98, 'whip', (c, t) => { cam(c, 1 + (t - 27) * .12, 540, 800, 0, () => { grad(c, '#18388F', '#070F33', 1); dots(c, '#3A67E0', .35, t); rays(c, 540, 640, 12, t * .8, '#FFE34D', .16); at(c, 540, 620, 1.1 + .15 * P(t, 27, .7), .05 * sin(t, 9), () => { circ(c, 0, 0, 210, '#FFC91F', 30, '#fff'); circ(c, 0, 0, 210, '#FFC91F', 14); text(c, '?', 0, 0, 290, '#fff', { lw: 46 }); }); [['green', 130], ['red', 335], ['blue', 540], ['yellow', 745], ['orange', 950]].forEach(([k, x], i) => man(c, x, lerp(2400, 1760, pop(t, 27 + i * .04, .25)) - Math.abs(sin(t, 3, i)) * 20, .7, k, { lh: [-96, -95], rh: [96, -95], lb: 1, rb: -1 }, { e: 'wide', look: [(540 - x) * .02, -12], m: 'o', o: 1, b: -.3, bh: 10 }, { t, hat: k === 'orange' ? hats.chef : null })); }); });
add(27.64, 'flash', (c, t) => {
  const t0 = 27.64, sk = shake(t, t0 + .22, .5, 22); cam(c, 1.0 + (t - t0) * .045, 540 + sk[0], 960 + sk[1], 0, () => {
    grad(c, '#4FA3FF', '#0E3FB8', 1); rays(c, 540, 640, 20, t * .35, '#8CC6FF', .5);
    for (let i = 0; i < 3; i++) { const q = P(t, t0 + .22 + i * .12, .7); if (q > 0 && q < 1) { c.save(); c.globalAlpha = 1 - q; circ(c, 540, 680, 200 + q * 900, null, 26 * (1 - q) + 2, '#fff'); c.restore(); } }
    const e = P(t, t0, .24), y = lerp(-300, 1060, e * e), tt = t - t0 - .24, b = tt > 0 ? Math.sin(tt * 17) * 26 * Math.exp(-tt * 7) : 0;
    fryer(c, 540, y - Math.abs(b), 900, { glow: 'rgba(255,255,255,.95)', shine: P(t, t0 + .6, .65), r: b * .0011 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .2, q = pop(t, t0 + .3 + rnd(i) * .3, .3); spark(c, 540 + Math.cos(a) * 430, 620 + Math.sin(a) * 520, 44 * q * (.55 + .45 * sin(t, 1.3, i * 2)), i % 2 ? '#FFE34D' : '#fff', t + i); }
  });
});
add(29.22, 'whip', (c, t) => {
  grad(c, '#1E49B8', '#0A1E66'); dots(c, '#4B80FF', .4, t);
  [[282, 360], [798, 360], [282, 830], [798, 830]].forEach(([x, y], i) => at(c, x, y, pop(t, 29.24 + i * .06, .28), 0, () => { c.save(); c.setLineDash([34, 30]); rr(c, -232, -204, 464, 408, 46, 'rgba(255,255,255,.12)', 10, 'rgba(255,255,255,.7)'); c.restore(); text(c, '?', 0, 6, 190, 'rgba(255,255,255,.75)', { lw: 0 }); }));
  [['red', 29.9, ['#FF7B6B', '#D92A45'], F.chicken, 'AYAM', 1.1, 282, 360], ['green', 30.46, ['#7BEBA9', '#12A457'], fish, 'IKAN', 1.1, 798, 360], ['yellow', 31.04, ['#FFE36B', '#F7A900'], F.fries, 'KENTANG', 1.0, 282, 830], ['orange', 31.68, ['#FFB35C', '#EE6A10'], F.nuggets, 'NUGGETS', 1.15, 798, 830]].forEach(([k, a, g, f, lb, s, x, y], i) => {
    at(c, x, y, Math.max(pop(t, a, .3), .001), (1 - P(t, a, .3)) * .4, () => { c.beginPath(); c.roundRect(-240, -212, 480, 424, 46); c.lineWidth = 28; c.strokeStyle = '#fff'; c.stroke(); c.save(); c.clip(); const q = c.createLinearGradient(0, -212, 0, 212); q.addColorStop(0, g[0]); q.addColorStop(1, g[1]); c.fillStyle = q; c.fillRect(-250, -220, 500, 440); rays(c, 0, 20, 14, t * .5, '#fff', .22); c.restore(); f(c, 0, 50 + 6 * sin(t, 2, i), s * (1 + .04 * sin(t, 2, i)), .05 * sin(t, 2, i)); steam(c, 0, -64 - (i === 2 ? 30 : 0), t, .8); chip(c, lb, 0, -196, 48, '#fff', NAVY, pop(t, a + .1, .25), -.03); });
    const mx = 150 + i * 260, e = pop(t, 29.24 + i * .06), up = t > a, j = Math.abs(sin(t, 2, i)) * 30; man(c, mx, lerp(2500, 1830, e) - j, .7, k, up ? { lh: [-96, -130], rh: [96, -130], lb: 1, rb: -1, lf: [-56, j], rf: [56, j] } : { lh: [-60, 110], rh: [60, 110] }, up ? { e: i % 2 ? 'star' : 'happy', m: 'laugh', o: 1 } : { e: 'wide', look: [0, -12], m: 'o', o: .4 }, { t, hat: k === 'orange' ? hats.chef : null });
  });
});
add(32.44, 'zoom', (c, t) => {
  cam(c, 1.0 + (t - 32.44) * .02, 540, 940, 0, () => {
    tiles(c, '#3FD98A', '#0FA35C', '#fff'); c.save(); c.globalAlpha = .35; circ(c, 540, 660, 430 + 10 * sin(t, 1), '#EFFFF5', 0); c.restore();
    const food = pop(t, 34.9, .35), bb = 10 * sin(t, 2);
    man(c, 170, 1420, 1.3, 'orange', { lean: .04 * sin(t, 2), lh: [-60, 120], rh: [14, 74 + bb], lb: 1, rb: -1 }, { e: 'happy', m: 'laugh', o: .6 }, { t, hat: hats.chef, front: (c, J) => { rr(c, J.rh[0] - 86, J.rh[1] - 22, 184, 24, 12, '#DCE6F5', 9);[-40, 8, 54].forEach((x, i) => i % 2 ? F.nug(c, J.rh[0] + x, J.rh[1] - 50, .8, .2) : F.drum(c, J.rh[0] + x, J.rh[1] - 54, .55, -.4)); } });
    man(c, 905, 1420, 1.3, 'blue', keys(t, [[0, { lean: -.05, lh: [-90, 60], rh: [90, 130], lb: -1 }], [33.3, { lean: -.15, lh: [-158, 46], rh: [90, 120], lb: -1 }], [34.85, { lean: .03, lh: [-110, -130], rh: [110, -130], lb: 1, rb: -1 }]]), t > 34.85 ? { e: 'star', m: 'laugh', o: 1 } : { e: 'n', look: [-10, 4], m: 'laugh', o: .2 + .8 * talk(t) }, { t });
    counter(c, 1015, '#FFF1D0', '#FFC021', '#F5A800'); fryer(c, 540, 1062, 640, { shine: P(t, 33.4, .7), glow: 'rgba(255,255,255,.9)' });
    const kn = P(t, 33.4, .9); if (kn > 0 && kn < 1) for (let i = 0; i < 3; i++) spark(c, 600 + i * 34, 440 - i * 36, 26 * Math.sin(kn * Math.PI), '#FFE34D', t * 3);
    if (food > 0) { F.nuggets(c, 185, 985, .95 * food); F.chicken(c, 885, 985, .95 * food); steam(c, 885, 905, t, .8); }
  });
});
add(35.64, 'whip', (c, t) => {
  c.save(); c.beginPath(); c.moveTo(-50, -50); c.lineTo(590, -50); c.lineTo(490, 2000); c.lineTo(-50, 2000); c.closePath(); c.clip(); grad(c, '#FF8A4A', '#C22344'); rays(c, 270, 760, 14, t * .3, '#FFB65C', .5); rr(c, -50, 1500, 700, 500, 0, '#7A1838', 0);
  flame(c, 180, 1075, 1.0, t); flame(c, 265, 1080, 1.3, t + .4); flame(c, 350, 1075, 1.0, t + .8);
  c.beginPath(); c.moveTo(60, 800); c.lineTo(470, 800); c.quadraticCurveTo(430, 980, 330, 980); c.lineTo(200, 980); c.quadraticCurveTo(100, 980, 60, 800); fs(c, '#39415E', 14); ell(c, 265, 800, 205, 46, 0, '#FFC21F', 13); for (let i = 0; i < 9; i++) { const q = (t * 2 + i / 9) % 1; circ(c, 120 + i * 36, 800 + 14 * sin(t, 2, i) - q * 40, 6 + 9 * (1 - q), '#FFE58A', 5); } F.drum(c, 200, 778 + 8 * sin(t, 2), .8, .2); F.drum(c, 330, 780 + 8 * sin(t, 2, 2), .8, -.3);
  const po = P(t, 36.3, .4); oil(c, 320, 490, 1.25, 2.1 * po * -1, lerp(.85, .35, P(t, 36.6, 2.6))); if (t > 36.55) line(c, [[150, 560], [146, 790]], 34, NAVY), line(c, [[150, 560], [146, 790]], 20, '#FFC21F');
  man(c, 190, 1830, .74, 'red', { lean: -.1, lh: [-110, -40], rh: [110, -40], lb: 1, rb: -1, tilt: .08 * sin(t, 3) }, { e: 'wide', look: [4, -12], m: 'wavy', b: -.7, sweat: 1 }, { t }); c.restore();
  c.save(); const s = 900 * (1 - out(P(t, 35.8, .3))); c.translate(s, 0); c.beginPath(); c.moveTo(590, -50); c.lineTo(1500, -50); c.lineTo(1500, 2000); c.lineTo(490, 2000); c.closePath(); c.clip(); grad(c, '#5CD0FF', '#1C62DE'); rays(c, 800, 760, 14, -t * .2, '#BDEBFF', .45); rr(c, 300, 1500, 900, 500, 0, '#0F9A55', 0); fryer(c, 810, 1040, 620, { glow: 'rgba(255,255,255,1)', shine: P(t, 37.8, .7) });
  man(c, 860, 1830, .74, 'blue', { lh: [-60, 110], rh: [90, -130], rb: -1, hip: [0, -292 - 12 * Math.abs(sin(t, 2))] }, { e: 'star', m: 'laugh', o: .8 }, { t }); c.restore(); line(c, [[590 + s, -50], [490 + s, 2000]], 18, '#fff');
  chip(c, 'GORENG BIASA', 275, 245, 46, '#fff', NAVY, pop(t, 35.95)); chip(c, 'AIR FRYER', 810, 245, 46, '#FFD21F', NAVY, pop(t, 36.05));
});
add(39.62, 'zoom', (c, t) => {
  cam(c, 1.02 + (t - 39.62) * .02, 540, 950, 0, () => {
    gym(c, '#8F6BFF', '#3F1DB8', '#250C80', t); rays(c, 730, 700, 16, t * .3, '#C9B5FF', .3);
    at(c, 745, 0, 1, 0, () => { rr(c, -265, 250, 530, 1300, 40, '#BFEBFF', 36, '#fff'); rr(c, -265, 250, 530, 1300, 40, '#BFEBFF', 28, '#FFC91F'); c.save(); c.beginPath(); c.roundRect(-252, 263, 504, 1274, 30); c.clip(); poly(c, [[-260, 700], [160, 250], [260, 250], [-260, 900]], 'rgba(255,255,255,.55)', 0); const f = 1 + .03 * sin(t, 2); man(c, 0, 1510, 1.3 * f, 'blue', { lh: [-122, -76], rh: [122, -76], lb: 1, rb: -1, lf: [-84, 0], rf: [84, 0] }, { e: 'none', m: 'smirk' }, { t, front: buff('blue'), hat: hats.shades, noShadow: 1 }); for (let i = 0; i < 5; i++) spark(c, -190 + i * 95, 420 + 120 * rnd(i), 40 * Math.abs(sin(t, 1, i)), '#FFD21F', t); c.restore(); });
    const no = t > 41.7; man(c, 235, 1650, 1.2, 'blue', { lean: .05, lh: [-112, -66 + 10 * sin(t, 3)], rh: [112, -66 - 10 * sin(t, 3)], lb: 1, rb: -1 }, { e: no ? 'n' : 'star', look: [9, -3], m: no ? 'o' : 'laugh', o: no ? .3 : 1, b: no ? -.6 : undefined }, { t });
    if (no) chip(c, 'GYM SAHAJA?', 300, 420, 58, '#F43B47', '#fff', pop(t, 42.1), -.06 + .02 * sin(t, 3));
  });
});
add(43.86, 'whip', (c, t) => {
  cam(c, 1.02 + (t - 43.86) * .02, 540, 950, 0, () => {
    grad(c, '#FFE04A', '#FF9A1F'); rays(c, 540, 760, 20, t * .3, '#FFF6C0', .7);
    const pw = pop(t, 46.0, .35);
    man(c, 540, 1440, 1.45, 'blue', mix({ lh: [-70, 90 + 12 * sin(t, 3)], rh: [84, 70 + 24 * sin(t, 3, 1)], lb: 1, rb: -1, lean: .03 * sin(t, 1.5) }, { lh: [-122, -76], rh: [122, -76], lb: 1, rb: -1 }, pw), { e: pw > .5 ? 'star' : 'happy', m: 'laugh', o: .3 + .7 * talk(t) }, { t, hat: hats.chef, front: pw > .4 ? buff('blue') : null, top: pw < .4 ? (c, J) => at(c, J.rh[0], J.rh[1], 1, .3 * sin(t, 3), () => { rr(c, -8, -130, 16, 140, 8, '#8A4B22', 8); ell(c, 0, -150, 26, 36, 0, '#DCE6F5', 9); }) : null });
    counter(c, 1030, '#FFF6E0', '#F43B47', '#C2223A'); fish(c, 200, 975, .95); salad(c, 850, 930, 1.05); steam(c, 200, 890, t, .8);
    const g = pop(t, 44.0), k = pop(t, 44.9), dx = 30 * (1 - pw); chip(c, 'GYM', 250 - dx, 260, 78, '#8A4BFF', '#fff', g, -.04); at(c, 430, 262, pw, 0, () => text(c, '+', 0, 0, 120, '#fff', { lw: 30 })); chip(c, 'DAPUR', 640 + dx, 260, 78, '#22BF63', '#fff', k, .03); bicep(c, 935, 275, .85 * pop(t, 46.3), .08 * sin(t, 2));
  });
});
add(47.3, 'zoom', (c, t) => {
  const no = t > 51.7, sk = shake(t, 51.8, .5, 18); cam(c, 1.01 + (t - 47.3) * .008, 540 + sk[0], 960 + sk[1], 0, () => {
    grad(c, '#FF8FC0', '#E0387E'); dots(c, '#fff', .25, t); floor(c, 1540, 1480, '#2F7BFF', '#fff');
    at(c, 540, 625, pop(t, 47.35, .35), -.015, () => { rr(c, -430, -430, 860, 880, 46, '#fff', 30, '#fff'); rr(c, -430, -430, 860, 880, 46, '#fff', 14); rr(c, -430, -430, 860, 140, [46, 46, 0, 0], '#FFC91F', 14); text(c, 'SENARAI BELI', 0, -356, 80, NAVY, { lw: 0 }); [['PROTEIN', 48.2, 48.84], ['DUMBBELL', 49.4, 50.04], ['AIR FRYER', 50.95, 51.8]].forEach(([s, a, b], i) => { const y = -180 + i * 235; rr(c, -385, y - 95, 770, 190, 30, ['#FFF0D8', '#EFE3FF', '#FFE3E3'][i], 9); const e = pop(t, a, .28); if (i === 0) shaker(c, -275, y + 8, .68 * e, .05 * sin(t, 2)); if (i === 1) dumb(c, -285, y, .58 * e, '#8A4BFF', .08 * sin(t, 2)); if (i === 2) at(c, -272, y, e, 0, () => { c.save(); c.setLineDash([18, 20]); rr(c, -62, -72, 124, 144, 24, null, 9, '#B98B9A'); c.restore(); text(c, '?', 0, 4, 90, '#B98B9A', { lw: 0 }); }); at(c, 20, y + 2, Math.min(1, e), 0, () => text(c, s, 0, 0, 66, NAVY, { lw: 0 })); (i < 2 ? tick : cross)(c, 290, y, .95 * pop(t, b, .25)); }); });
    man(c, 540, 1850, .86, 'green', no ? { lh: [-60, -78], rh: [60, -78], lb: 1, rb: -1, lean: .04 * sin(t, 4) } : { lh: [-100, 20], rh: [100, -110 + 20 * sin(t, 3)], lb: 1, rb: -1 }, no ? { e: 'wide', m: 'o', o: 1, b: -.9, bh: 12, sweat: 1 } : { e: 'happy', m: 'laugh', o: .2 + .8 * talk(t) }, { t });
  });
});
add(52.74, 'whip', (c, t) => {
  const k = pop(t, 54.72, .4), sk = t > 54.7 ? [3 * sin(t, 13), 3 * sin(t, 17)] : [0, 0]; cam(c, 1.02 + .05 * k, 540 + sk[0], 950 + sk[1], 0, () => {
    grad(c, '#6A3BE8', '#1C0B5E', 1); rays(c, 420, 760, 22, -t * .5, '#A98BFF', .35);
    for (let i = 0; i < 5; i++) { const q = (t * .9 + i / 5) % 1; c.save(); c.globalAlpha = (1 - q) * (.3 + .7 * k); ell(c, 420, 780, 120 + q * 480, 120 + q * 480, 0, null, 14, i % 2 ? '#FF7AE0' : '#7AF0FF'); c.restore(); }
    const fl = 20 * sin(t, .8); ell(c, 420, 1590, 210, 30, 0, 'rgba(5,2,40,.5)', 0);
    man(c, 420, 1470 + fl, 1.3, 'green', { hip: [0, -130], lh: [-72, -84], rh: [72, -84], lb: 1, rb: -1, lf: [110, -40], rf: [-110, -40], lk: 1, rk: -1 }, { e: k > .3 ? 'squeeze' : 'line', m: k > .3 ? 'grit' : 'smile', b: .9, sweat: k > .3 }, { t, noShadow: 1 });
    const cy = 420 + 30 * sin(t, 1.1) - 20 * k; c.save(); c.globalAlpha = .55; circ(c, 560, cy, 250 + 12 * sin(t, 3), '#FF9BEA', 0); c.restore(); at(c, 560, cy, 1, .14 * sin(t, 1.3) + k * .05 * sin(t, 13), () => { ell(c, 0, 0, 190, 124, 0, '#FFD3C2', 13); ell(c, -26, -46, 100, 36, -.2, '#FFEDE4', 0); for (const d of [-1, 1]) { ell(c, d * 140, 50, 72, 44, d * .6, '#FFC2AD', 12); circ(c, d * 200, 92, 20, '#fff', 9); } circ(c, -34, 10, 9, NAVY, 0); circ(c, 34, 10, 9, NAVY, 0); line(c, [[-16, 40], [16, 40]], 8, NAVY); });
    chip(c, 'KUASA MINDA', 540, 165, 72, '#FF7AE0', NAVY, pop(t, 54.76), -.03 + .02 * sin(t, 6));
    const e = pop(t, 55.1, .3); man(c, lerp(1400, 900, e), 1700 - 14 * Math.abs(sin(t, 4)), 1.05, 'red', { lh: [-150, 10], rh: [20, 110], lb: 1, rb: -1, lean: .05 * sin(t, 6) }, { e: 'squeeze', m: 'laugh', o: .8 }, { t });
  });
});
add(56.12, 'whip', (c, t) => {
  cam(c, 1.0 + (t - 56.12) * .015, 540, 960, 0, () => {
    grad(c, '#35B6FF', '#1558D6'); dots(c, '#fff', .22, t); floor(c, 1520, 1460, '#22BF63', '#fff'); chip(c, 'RUTIN MEAL PREP', 540, 240, 76, '#FFD21F', NAVY, pop(t, 56.2), -.02);
    const box = (x, y, d, f, a, i) => at(c, x, y, Math.max(.001, pop(t, a, .3)), .02 * sin(t, 1, i), () => { rr(c, -228, -160, 456, 320, 44, '#fff', 30, '#fff'); rr(c, -228, -160, 456, 320, 44, ['#FFE3E3', '#FFF3C9', '#E6FBEE', '#FFE9D1'][i], 14); rr(c, -200, -84, 400, 220, 30, '#fff', 9); f(); chip(c, d, -96, -138, 42, '#2F7BFF', '#fff'); tick(c, 192, -128, .66 * pop(t, a + .6, .25)); });
    box(285, 540, 'ISNIN', () => F.chicken(c, 0, 20, .85), 56.5, 0); box(795, 540, 'SELASA', () => fish(c, 0, 16, .85), 57.05, 1); box(285, 905, 'RABU', () => F.nuggets(c, 0, 10, .85), 57.8, 2); box(795, 905, 'KHAMIS', () => salad(c, 0, -2, .85), 58.5, 3);
    [['blue', 320], ['yellow', 760]].forEach(([k, x], i) => { const j = Math.abs(sin(t, 2, i)) * 24; man(c, x, 1840 - j, .76, k, { lh: i ? [-120, -120] : [-60, 110], rh: i ? [60, 110] : [120, -120], lb: 1, rb: -1, lf: [-56, j], rf: [56, j] }, { e: i ? 'star' : 'happy', m: 'laugh', o: i ? 1 : .3 + .7 * talk(t) }, { t }); });
  });
});
add(59.68, 'zoom', (c, t) => {
  const t0 = 59.68; cam(c, 1 + (t - t0) * .03, 540, 960, 0, () => {
    grad(c, '#FFFFFF', '#A9D4FF', 1); rays(c, 540, 640, 20, t * .18, '#fff', .6); floor(c, 1400, 1400, '#2F7BFF', '#fff');
    fryer(c, 540, 1060, 890, { s: pop(t, t0, .35), shine: P(t, 60.3, .7), glow: 'rgba(255,255,255,1)' });
    [['orange', 130, 1, 59.85], ['green', 950, -1, 59.95]].forEach(([k, x, d, a], i) => { const e = pop(t, a), b = 12 * sin(t, 2, i); man(c, lerp(x - d * 400, x, e), 1750, 1.0, k, { lean: d * .06, lh: d > 0 ? [-60, 110] : [-108 + b, -116], rh: d > 0 ? [108 + b, -116] : [60, 110], lb: 1, rb: -1 }, { e: i ? 'star' : 'happy', m: 'laugh', o: .9 }, { t, hat: i ? null : hats.chef }); });
    for (let i = 0; i < 6; i++) spark(c, [160, 920, 120, 960, 240, 850][i], [330, 260, 640, 600, 180, 160][i], 46 * Math.abs(sin(t, .8, i)), i % 2 ? '#FFC91F' : '#2F7BFF', t);
  });
});
add(61.44, 'flash', (c, T) => { const t = T - 13.92;
  const big = pop(t, 47.56, .3), sm = io(P(t, 48.95, .4)), pr = back(P(t, 49.0, .4)), fin = pop(t, 51.0, .35);
  const zz = 1 + .03 * Math.exp(-Math.max(0, t - 51) * 3) * (t > 51 ? 1 : 0);
  cam(c, zz, 540, 960, 0, () => {
    grad(c, '#3E97FF', '#0F44C4', 1); rays(c, 540, 660, 20, t * .25, '#7DBBFF', .5); floor(c, 1440, 1400, '#FFC91F', '#fff');
    confetti(c, t, 51.05, 60);
    // product always on screen, steps forward after the tap
    fryer(c, lerp(770, 540, sm), lerp(1090, 1050, sm), lerp(620, 830, sm), { glow: 'rgba(255,255,255,1)', shine: t < 50 ? P(t, 49.3, .7) : P((t - 51) % 2, .5, .8) });
    if (sm < 1) { const pu = 1 - .14 * Math.max(0, Math.sin(P(t, 48.12, .3) * Math.PI)); c.save(); const bx = lerp(310, 150, sm), by = lerp(760, 1500, sm); rays; bag(c, bx, by, lerp(1.75, .62, sm) * big * pu, .05 * sin(t, 1.6)); c.restore(); const q = P(t, 48.24, .5); if (q > 0 && q < 1) { c.save(); c.globalAlpha = 1 - q; circ(c, 310, 760, 120 + q * 330, null, 22, '#fff'); c.restore(); } if (sm < .2) hand(c, lerp(760, 350, back(P(t, 47.75, .35), 1)), lerp(1700, 800, out(P(t, 47.75, .35))) + 26 * Math.sin(P(t, 48.08, .3) * Math.PI), 1.35 * (1 - sm * 5), -.15); }
    // price / promo tags
    const tag = (x, y, s, r, col, f) => at(c, x, y, s, r, () => { const p = () => { c.beginPath(); c.moveTo(-100, -40); c.lineTo(-44, -100); c.lineTo(44, -100); c.lineTo(100, -40); c.lineTo(100, 130); c.lineTo(-100, 130); c.closePath(); }; p(); fs(c, col, 32, '#fff'); p(); fs(c, col, 13); circ(c, 0, -62, 17, '#fff', 8); f(); });
    const go = 1 - P(t, 50.95, .2);
    if (go > 0) { tag(140, 560, 1.15 * pop(t, 49.2) * go, -.12 + .08 * sin(t, 1.3), '#F43B47', () => { text(c, 'RM', 0, 10, 60, '#fff', { lw: 0 }); text(c, '?', 0, 80, 84, '#FFE34D', { lw: 0 }); }); tag(938, 560, 1.15 * pop(t, 49.65) * go, .12 + .08 * sin(t, 1.3, 1), '#22BF63', () => { text(c, '%', 0, 40, 130, '#fff', { lw: 0 }); }); chip(c, 'SEMAK HARGA & PROMOSI', 540, 155, 54, '#FFD21F', NAVY, pop(t, 49.3) * go, -.02); }
    if (fin > 0) chip(c, 'SIMMO AIR FRYER', 540, 155, 74, '#FFD21F', NAVY, fin * (1 + .02 * sin(t, 2)), -.02);
    // crew
    if (t > 47.6) { [['red', 975, 47.95, 0], ['yellow', 300, 51.05, 1], ['green', 460, 47.85, 2], ['orange', 810, 51.25, 3]].forEach(([k, x, a, i]) => { const e = pop(t, a), j = Math.abs(sin(t, 1.75, i * .7)) * 30; if (e <= 0) return; const hi = t > 51; man(c, x, lerp(2500, 1895, e) - j * .6, .49, k, hi ? { lh: [-105, -120 + 20 * sin(t, 3.5, i)], rh: [105, -120 - 20 * sin(t, 3.5, i)], lb: 1, rb: -1, lf: [-60, j], rf: [60, j * .7] } : { lh: [-120, -60], lb: 1, rh: [70, 120] }, { e: ['happy', 'star', 'happy', 'n'][i], m: 'laugh', o: .9 }, { t, hat: k === 'orange' ? hats.chef : null }); });
      const e = pop(t, 47.75), j = Math.abs(sin(t, 1.75, 2)) * 30; if (e > 0) man(c, 635, lerp(2500, 1895, e) - j * .6, .5, 'blue', { lh: [-90, 66], rh: [112, -120], lb: 1, rb: -1, lf: [-60, j], rf: [60, j] }, { e: t % 2 > 1 ? 'heart' : 'star', m: 'laugh', o: .3 + .7 * talk(T) }, { t }); }
    if (t > 51) { for (const [x, a] of [[120, 0], [955, 2], [150, 4], [935, 5]]) heart(c, x, 420 + a * 95 + 16 * sin(t, 1, a), 1.15 * pop(t, 51.25 + a * .05) * (1 + .1 * sin(t, 2, a)), a % 2 ? '#fff' : '#F43B47', .15 * sin(t, 1, a)); }
  });
  // final CTA button
  const f2 = pop(t, 52.25, .35); if (f2 > 0) { const pu = 1 + .035 * sin(t, 2); at(c, 510, 1392, f2 * pu, 0, () => { rr(c, -395, -74, 790, 148, 74, '#FFD21F', 34, '#fff'); rr(c, -395, -74, 790, 148, 74, '#FFD21F', 14); text(c, 'TEKAN BEG KUNING', 62, 3, 66, NAVY, { lw: 0 }); bag(c, -336, -6, .56, .1 * sin(t, 1.6)); }); const q = 16 * sin(t, 2); at(c, 150 - q * .5, 1590 + q, f2 * 1.1, -2.55, () => { const p = () => { c.beginPath(); c.moveTo(0, -100); c.lineTo(76, -14); c.lineTo(32, -14); c.lineTo(32, 80); c.lineTo(-32, 80); c.lineTo(-32, -14); c.lineTo(-76, -14); c.closePath(); }; p(); fs(c, '#F43B47', 34, '#fff'); p(); fs(c, '#F43B47', 13); }); }
});
// ================= SUBTITLES =================  *kuning*  _biru_  / = baris baru
const SUB = `Korang pergi *gym* / setiap hari…|angkat _dumbbell_ / *berat-berat…*|tapi bab / _makanan,_|masih main / *HENTAM* je?|Workout _dua jam,_|balik rumah|ayam goreng / *berminyak* pula|jadi menu utama.|Habis macam mana|nak _jaga / pemakanan?_|Sebenarnya,|kalau korang _serius_|nak *jaga badan,*|bukan _workout_ / sahaja|kena *konsisten.*|*Pemakanan* pun|kena _ambil berat!_|Sebab tu _air fryer_|boleh jadi salah satu|barang *berguna*|untuk korang yang / _aktif bersenam._|Kenalkan|*SIMMO / Air Fryer!*|Nak sediakan / *ayam,*|_ikan,_|*kentang*|atau _nuggets?_|Korang boleh gunakan / _air fryer_|untuk memasak / dengan *lebih mudah*|dan _mengurangkan_ / keperluan|*minyak tambahan*|berbanding kaedah / _menggoreng biasa._|Ingat, badan yang|korang *impikan*|bukan dibina dalam / _gym sahaja._|Apa yang korang buat|di *dapur* setiap hari|pun _memainkan / peranan!_|Jangan sampai / _protein_ dah beli,|_dumbbell_ dah beli…|tapi *air fryer* / pun tak ada.|Ayam nak masak|guna *KUASA / MINDA* ke?|Kalau korang tengah / _jaga pemakanan_|dan nak mudahkan / rutin *meal prep,*|boleh tengok|*SIMMO / Air Fryer* ni!|Tekan *beg kuning / SEKARANG,*|check _harga_ / dan *promosi.*|Jadikan persediaan / makanan|*lebih mudah*|bermula / _hari ini!_`;
const subs = []; { let i = 0; for (const ch of SUB.split('|')) { let m = null, lines = [[]]; for (let tok of ch.trim().split(/\s+/)) { if (tok === '/') { lines.push([]); continue; } if (tok[0] === '*' || tok[0] === '_') { m = tok[0]; tok = tok.slice(1); } let end = false; if (/[*_]$/.test(tok)) { end = true; tok = tok.slice(0, -1); } const w = WORDS[i++]; if (w.text.toLowerCase() !== tok.toLowerCase()) throw Error('sub mismatch ' + w.text + ' / ' + tok); lines[lines.length - 1].push({ s: tok, m, a: w.start, b: w.end }); if (end) m = null; } subs.push({ lines, a: lines[0][0].a, b: lines.at(-1).at(-1).b }); } if (i !== WORDS.length) throw Error('words left ' + (WORDS.length - i)); subs.forEach((s, j) => { const n = subs[j + 1]; s.end = n ? Math.min(n.a - .04, s.b + .5) : s.b + .35; s.st = s.a - .04; }); }
function drawSubs(c, t) {
  const s = subs.find(s => t >= s.st && t < s.end); if (!s) return; const sz = 84, lh = 98; c.font = `${sz}px SUB`; c.textBaseline = 'middle';
  const e = back(P(t, s.st, .2)); const cy = 1195; at(c, 540, cy, .82 + .18 * e, 0, () => {
    s.lines.forEach((ln, i) => {
      const sp = 22; c.font = `${sz}px SUB`; const ws = ln.map(w => c.measureText(w.s).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (ln.length - 1), q = Math.min(1, 860 / tot); const y = (i - (s.lines.length - 1) / 2) * lh;
      for (const pass of [0, 1]) { let x = -tot * q / 2; ln.forEach((w, j) => { const on = t >= w.a - .03, act = on && t < w.b + .06, k = q * (act ? 1 + .05 * Math.sin(P(t, w.a - .03, .26) * Math.PI) : 1); at(c, x + ws[j] * q / 2, y, k, 0, () => { c.font = `${sz}px SUB`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (!pass) { c.save(); c.shadowColor = 'rgba(16,52,150,.95)'; c.shadowBlur = 16; c.lineWidth = 19; c.strokeStyle = '#173FA6'; c.strokeText(w.s, 0, 0); c.restore(); } else { c.fillStyle = w.m ? '#FFEB2E' : '#FFFFFF'; c.fillText(w.s, 0, 0); } }); x += (ws[j] + sp) * q; }); }
    });
  });
}
// ================= COMPOSITOR =================
const DUR = 69.4; const A = createCanvas(W, H), B = createCanvas(W, H);
const sc = (cv, i, t) => { const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.save(); S[i].f(c, t); c.restore(); if (S[i].a !== 59.68) { c.save(); vig(c, .28); c.restore(); } };
function frame(c, t) {
  let i = 0; while (i + 1 < S.length && t >= S[i + 1].a) i++;
  const n = S[i + 1], TR = .16; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
  const pre = n && t > n.a - TR && (n.tr === 'whip' || n.tr === 'zoom'), post = i > 0 && t < S[i].a + TR && (S[i].tr === 'whip' || S[i].tr === 'zoom');
  if (pre || post) {
    const tr = pre ? n : S[i], k = pre ? (t - (n.a - TR)) / TR : 1 - (t - S[i].a) / TR, e = k * k; // 0 rest → 1 at cut
    sc(A, i, t);
    if (tr.tr === 'whip') { const off = (pre ? -1 : 1) * e * W, sp = e * 260 + 1; let nx = null; if (pre) { sc(B, i + 1, n.a); } else sc(B, i - 1, S[i].a - .001); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); const N = 9; for (let q = 0; q < N; q++) { const d = (q / (N - 1) - .5) * sp; c.globalAlpha = 1 / (q + 1); const o2 = pre ? -e * .5 * W : e * .5 * W; c.drawImage(A, o2 + d, 0); c.drawImage(B, o2 + d + (pre ? W : -W), 0); } c.globalAlpha = 1; }
    else { const N = 8; for (let q = 0; q < N; q++) { const z = pre ? 1 + e * (.55 + q * .05) : 1 + e * (.1 + q * .035); c.globalAlpha = 1 / (q + 1); c.drawImage(A, 540 - 540 * z, 860 - 860 * z, W * z, H * z); } c.globalAlpha = .55 * e; c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
  } else { sc(A, i, t); c.drawImage(A, 0, 0); }
  if (S[i].tr === 'flash') { const q = 1 - P(t, S[i].a, .3); if (q > 0) { c.globalAlpha = q; c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; } }
  drawSubs(c, t);
}
module.exports = { init, frame, DUR, S, subs };
if (require.main === module) { console.log(subs.map(s => s.st.toFixed(2) + '-' + s.end.toFixed(2) + ' ' + s.lines.map(l => l.map(w => w.s).join(' ')).join(' / ')).join('\n')); }
